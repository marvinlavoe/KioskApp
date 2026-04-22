import { useState, useEffect, useCallback } from 'react';
import {
  QrCode,
  ScanFace,
  Keyboard,
  ArrowLeft,
  CheckCircle2,
  LogIn,
  LogOut,
  UserPlus,
  User,
  Building2,
  Briefcase,
  Users,
  Settings,
  Cloud,
  Printer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AppLogo from '@/components/AppLogo';
import PinPad from '@/components/PinPad';
import KioskActivityPanel from '@/components/KioskActivityPanel';
import EmployeeSearch from '@/components/EmployeeSearch';
import ConnectionStatus from '@/components/ConnectionStatus';
import QrScanner from '@/components/QrScanner';
import FaceCamera from '@/components/FaceCamera';
import SyncDashboard from '@/components/SyncDashboard';
import SettingsPinGate from '@/components/SettingsPinGate';
import GuestBadge from '@/components/GuestBadge';
import GuestList from '@/components/GuestList';
import { guestRegistrations, findGuestPreRegistration, type GuestPreRegistration, type GuestRegistrationCheckInRequest } from '@/lib/guest-registration';
import { addCheckIn, getOfflineQueue, requestSync, startAutoSync, stopAutoSync } from '@/lib/offline-store';
import { getDeviceConfig, getEffectiveServerUrl } from '@/lib/device-config';
import { soundButtonPress, soundCheckIn, soundCheckOut, soundError, hapticLight } from '@/lib/haptics';
import { notifyHostOfGuestArrival } from '@/lib/host-notification';
import { getGuestByBadgeFromServer, recognizeFace, type PeopleGuest } from '@/lib/api';
import {
  validatePin,
  validateQrCode,
  startEmployeeSync,
  stopEmployeeSync,
  getLocalEmployees,
  findEmployeeById,
} from '@/lib/employee-store';

type UserType = null | 'employee' | 'guest';
type CheckMethod = null | 'qr' | 'face' | 'pin';
type FlowMode = 'check-in' | 'check-out';
type GuestCheckInMethod = null | 'qr' | 'form';

function normalizeLookupValue(value?: string | null): string {
  return (value || '').trim().toLowerCase();
}

function extractFaceMatchField(
  payload: unknown,
  candidateKeys: string[]
): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined;

  for (const key of candidateKeys) {
    const value = (payload as Record<string, unknown>)[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }

  const nestedKeys = ['employee', 'person', 'match', 'data', 'result'];
  for (const nestedKey of nestedKeys) {
    const nestedValue = (payload as Record<string, unknown>)[nestedKey];
    const nestedResult = extractFaceMatchField(nestedValue, candidateKeys);
    if (nestedResult) return nestedResult;
  }

  return undefined;
}

function resolveFaceMatchEmployee(payload: unknown): {
  employeeId?: string;
  employeeName?: string;
} {
  const employeeId = extractFaceMatchField(payload, ['employeeId', 'employee_id', 'id']);
  const matchedEmployee = employeeId ? findEmployeeById(employeeId) : null;

  if (matchedEmployee?.name) {
    return {
      employeeId,
      employeeName: matchedEmployee.name,
    };
  }

  const employeeName = extractFaceMatchField(payload, [
    'personName',
    'employeeName',
    'name',
    'fullName',
  ]);

  return {
    employeeId,
    employeeName,
  };
}

function sanitizeGuestRegistrationId(
  guestRegistrationId?: string,
  badgeCode?: string
): string | undefined {
  const normalizedRegistrationId = (guestRegistrationId || '').trim();
  const normalizedBadgeCode = (badgeCode || '').trim();

  if (!normalizedRegistrationId) return undefined;
  if (normalizedBadgeCode && normalizedRegistrationId === normalizedBadgeCode) return undefined;

  // Historical local records stored badge/QR values like `MYDE-...` in guestRegistrationId.
  // Those values are not valid backend registration ids and must not be reused on checkout.
  if (/^MYDE-/i.test(normalizedRegistrationId)) return undefined;

  return normalizedRegistrationId;
}

function getLatestEmployeeAttendanceRecord(params: {
  employeeId?: string;
  pin?: string;
  personName?: string;
}) {
  const normalizedPin = params.pin?.trim();
  const normalizedName = normalizeLookupValue(params.personName);

  return getOfflineQueue()
    .filter((record) => record.personType === 'employee')
    .filter((record) => {
      if (params.employeeId && record.employeeId === params.employeeId) return true;
      if (normalizedPin && record.pin === normalizedPin) return true;
      if ((params.employeeId || normalizedPin) && normalizedName && normalizeLookupValue(record.personName) === normalizedName) return true;
      return false;
    })
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .at(-1);
}

function getLatestGuestAttendanceRecord(params: {
  guestRegistrationId?: string;
  badgeCode?: string;
  personName?: string;
}) {
  const normalizedName = normalizeLookupValue(params.personName);
  const normalizedBadgeCode = (params.badgeCode || '').trim();

  return getOfflineQueue()
    .filter((record) => record.personType === 'guest')
    .filter((record) => {
      if (params.guestRegistrationId && record.guestRegistrationId === params.guestRegistrationId) return true;
      if (normalizedBadgeCode && (record.badgeCode || '').trim() === normalizedBadgeCode) return true;
      if (normalizedName && normalizeLookupValue(record.personName) === normalizedName) return true;
      return false;
    })
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .at(-1);
}

const visitPurposes = [
  { value: 'meeting', label: 'Meeting', icon: Users },
  { value: 'interview', label: 'Interview', icon: Briefcase },
  { value: 'delivery', label: 'Delivery / Pickup', icon: Building2 },
  { value: 'maintenance', label: 'Maintenance', icon: Building2 },
  { value: 'other', label: 'Other', icon: User },
];

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-center">
      <p className="text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tight whitespace-nowrap tabular-nums">
        {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
      </p>
      <p className="text-muted-foreground text-base sm:text-lg mt-2 font-medium">
        {time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
    </div>
  );
}

function KioskButton({ icon: Icon, title, subtitle, onClick, variant = 'default' }: {
  icon: React.ElementType; title: string; subtitle: string; onClick: () => void;
  variant?: 'default' | 'success' | 'info' | 'accent';
}) {
  const bgMap = {
    default: 'teams-gradient',
    success: 'bg-success/10',
    info: 'bg-info/10',
    accent: 'bg-accent',
  };
  const iconColorMap = {
    default: 'text-primary-foreground',
    success: 'text-success',
    info: 'text-info',
    accent: 'text-accent-foreground',
  };

  return (
    <button
      onClick={() => { soundButtonPress(); onClick(); }}
      className="w-full flex items-center gap-5 p-5 sm:p-6 rounded-2xl border bg-card hover:shadow-lg hover:border-primary/20 active:scale-[0.97] transition-all touch-manipulation shadow-sm"
    >
      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${bgMap[variant]} flex items-center justify-center shrink-0 shadow-sm`}>
        <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${iconColorMap[variant]}`} />
      </div>
      <div className="text-left">
        <p className="font-bold text-lg sm:text-xl">{title}</p>
        <p className="text-sm sm:text-base text-muted-foreground">{subtitle}</p>
      </div>
    </button>
  );
}

interface KioskPageProps {
  onOpenSettings?: () => void;
}

export default function KioskPage({ onOpenSettings }: KioskPageProps) {
  const [userType, setUserType] = useState<UserType>(null);
  const [mode, setMode] = useState<FlowMode | null>(null);
  const [method, setMethod] = useState<CheckMethod>(null);
  const [success, setSuccess] = useState(false);
  const [successMode, setSuccessMode] = useState<FlowMode>('check-in');
  const [successName, setSuccessName] = useState('');
  const [successIsGuest, setSuccessIsGuest] = useState(false);
  const [redirectSeconds, setRedirectSeconds] = useState<number | null>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [settingsGateOpen, setSettingsGateOpen] = useState(false);
  const [pinError, setPinError] = useState('');
  const [employeeError, setEmployeeError] = useState('');
  const [faceSubmitting, setFaceSubmitting] = useState(false);

  // Guest badge
  const [showBadge, setShowBadge] = useState(false);
  const [badgeData, setBadgeData] = useState<{
    guestName: string; company?: string; phone?: string;
    purpose?: string; hostName?: string; checkInTime: string; date: string;
    badgeCode: string;
  } | null>(null);

  // Guest flow
  const [guestCheckInMethod, setGuestCheckInMethod] = useState<GuestCheckInMethod>(null);
  const [guestQrInput, setGuestQrInput] = useState('');
  const [guestQrError, setGuestQrError] = useState('');
  const [guestQrScannerKey, setGuestQrScannerKey] = useState(0);
  const [guestCheckInError, setGuestCheckInError] = useState('');
  const [guestSignOutError, setGuestSignOutError] = useState('');
  const [guestSignOutScannerKey, setGuestSignOutScannerKey] = useState(0);

  // Guest form state
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestCompany, setGuestCompany] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestPurpose, setGuestPurpose] = useState('meeting');
  const [guestHost, setGuestHost] = useState('');
  const [guestHostName, setGuestHostName] = useState('');
  const [guestNotes, setGuestNotes] = useState('');

  const config = getDeviceConfig();
  const effectiveServerUrl = getEffectiveServerUrl(config);

  const trySyncCheckIns = useCallback(() => {
    if (!effectiveServerUrl || !config.apiKey) return;
    void requestSync(effectiveServerUrl, config.apiKey, config.deviceId);
  }, [effectiveServerUrl, config.apiKey, config.deviceId]);

  const logCheckIn = useCallback((record: Parameters<typeof addCheckIn>[0]) => {
    addCheckIn(record);
    trySyncCheckIns();
  }, [trySyncCheckIns]);

  // Auto-sync check-ins when online (and once on mount)
  useEffect(() => {
    if (!effectiveServerUrl || !config.apiKey) return;
    startAutoSync(effectiveServerUrl, config.apiKey, config.deviceId, undefined, {
      intervalMs: 0,
      syncOnOnline: true,
      syncImmediately: true,
    });
    return () => stopAutoSync();
  }, [effectiveServerUrl, config.apiKey, config.deviceId]);

  // Helper: notify host after guest check-in
  const sendHostNotification = useCallback((params: {
    guestName: string; company?: string; phone?: string;
    purpose?: string; hostId?: string; hostName?: string; badgeCode?: string;
  }) => {
    notifyHostOfGuestArrival({
      guestName: params.guestName,
      guestCompany: params.company,
      guestPhone: params.phone,
      purpose: params.purpose,
      hostEmployeeId: params.hostId,
      hostEmployeeName: params.hostName,
      checkInTime: new Date().toISOString(),
      badgeCode: params.badgeCode,
    }).catch(() => { /* queued for later */ });
  }, []);

  // Helper: register guest with server API
  // Note: Guest check-ins are stored locally first and then auto-synced.
  // Manual "Sync Now" is only needed if the network/backend is down.


  // Start employee sync on mount
  useEffect(() => {
    const url = getEffectiveServerUrl(config);
    if (url && config.apiKey) {
      startEmployeeSync(url, config.apiKey);
    }
    return () => stopEmployeeSync();
  }, []);

  const resetAll = useCallback(() => {
    setUserType(null);
    setMode(null);
    setMethod(null);
    setSuccess(false);
    setPinError('');
    setEmployeeError('');
    setFaceSubmitting(false);
    setGuestCheckInMethod(null);
    setGuestQrInput('');
    setGuestQrError('');
    setGuestQrScannerKey((k) => k + 1);
    setGuestCheckInError('');
    setGuestName('');
    setGuestCompany('');
    setGuestPhone('');
    setGuestPurpose('meeting');
    setGuestHost('');
    setGuestHostName('');
    setGuestNotes('');
    setShowBadge(false);
    setBadgeData(null);
    setRedirectSeconds(null);
    setGuestSignOutError('');
    setGuestSignOutScannerKey((k) => k + 1);
  }, []);

  // Auto-reset timer (don't reset if badge is showing)
  useEffect(() => {
    if (!success || showBadge) {
      setRedirectSeconds(null);
      return;
    }

    const seconds = Math.max(1, Math.round(config.autoResetSeconds || 3));
    setRedirectSeconds(seconds);

    const interval = setInterval(() => {
      setRedirectSeconds((s) => (s === null ? s : Math.max(0, s - 1)));
    }, 1000);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      setRedirectSeconds(null);
      resetAll();
    }, seconds * 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [success, showBadge, config.autoResetSeconds, resetAll]);

  const handleEmployeeSuccess = useCallback((
    employeeName: string,
    methodUsed: 'qr' | 'face' | 'pin',
    extras?: { employeeId?: string; pin?: string; faceImageData?: string }
  ) => {
    if (!mode) return;
    const lastRecord = getLatestEmployeeAttendanceRecord({
      employeeId: extras?.employeeId,
      pin: extras?.pin,
      personName: employeeName,
    });

    if (mode === 'check-in' && (extras?.employeeId || extras?.pin)) {
      if (lastRecord?.type === 'employee-check-in') {
        soundError();
        const message = 'Employee is already checked in.';
        if (methodUsed === 'pin') setPinError(message);
        else setEmployeeError(message);
        return;
      }
    }

    if (mode === 'check-out') {
      if (!lastRecord || lastRecord.type !== 'employee-check-in') {
        soundError();
        const message = lastRecord?.type === 'employee-check-out'
          ? 'Employee is already checked out.'
          : 'Employee is not currently checked in.';
        if (methodUsed === 'pin') setPinError(message);
        else setEmployeeError(message);
        return;
      }
    }

    setEmployeeError('');
    if (methodUsed === 'pin') setPinError('');
    logCheckIn({
      type: mode === 'check-in' ? 'employee-check-in' : 'employee-check-out',
      personName: employeeName,
      personType: 'employee',
      method: methodUsed,
      employeeId: extras?.employeeId,
      pin: extras?.pin,
      faceImageData: extras?.faceImageData,
    });
    setSuccessName(employeeName);
    setSuccessIsGuest(false);
    setSuccessMode(mode!);
    setSuccess(true);
    if (mode === 'check-in') soundCheckIn(); else soundCheckOut();
  }, [mode, logCheckIn]);

  const handlePinSubmit = async (pin: string) => {
    setEmployeeError('');
    const employee = await validatePin(pin);
    if (employee) {
      setPinError('');
      handleEmployeeSuccess(employee.name, 'pin', { employeeId: employee.id, pin });
    } else {
      // Fallback: check if any employees are synced
      const localEmps = getLocalEmployees();
      if (localEmps.length === 0) {
        // No data synced yet — allow with generic name
        handleEmployeeSuccess('Employee (PIN)', 'pin', { pin });
      } else {
        soundError();
        setPinError('Invalid PIN. Please try again.');
      }
    }
  };

  const handleQrScanned = useCallback(async (code: string) => {
    setEmployeeError('');
    // Employee QR scan - skip guest check
    const employee = validateQrCode(code);
    if (employee) {
      handleEmployeeSuccess(employee.name, 'qr', { employeeId: employee.id });
      return;
    }
    // Fallback for employee
    handleEmployeeSuccess('Employee (QR)', 'qr');
  }, [handleEmployeeSuccess]);

  const handleGuestQrScanned = useCallback(async (code: string): Promise<boolean> => {
    try {
      setGuestQrError('');
      setGuestCheckInError('');
      const normalized = code.trim();
      const guestReg = findGuestPreRegistration(code);
      const now = new Date();
      // If this is a known pre-registration QR, keep the same code on the printed badge
      // so check-out scanning matches what the backend expects.
      // Otherwise, generate a fresh badge code and use it as the identifier.
      const badgeCode = guestReg ? normalized : `MYDE-B${Date.now().toString(36).toUpperCase()}`;
      const name = guestReg?.guestName || 'Guest (QR)';

      const lastRecord = getLatestGuestAttendanceRecord({
        guestRegistrationId: guestReg?.id,
        badgeCode,
        personName: name,
      });
      if (lastRecord?.type === 'guest-check-in') {
        soundError();
        setGuestQrError('Guest is already checked in.');
        setGuestQrScannerKey((k) => k + 1);
        return false;
      }

      logCheckIn({
        type: 'guest-check-in',
        personName: name,
        personType: 'guest',
        method: 'qr',
        guestRegistrationId: guestReg?.id,
        badgeCode,
        guestCompany: guestReg?.guestCompany,
        guestPhone: guestReg?.guestPhone,
        guestPurpose: guestReg?.purpose,
        hostEmployeeId: guestReg?.hostEmployeeId,
        hostEmployeeName: guestReg?.hostEmployeeName,
      });

      setSuccessName(name);
      setSuccessIsGuest(true);
      setSuccessMode('check-in');
      setSuccess(true);
      soundCheckIn();

      setBadgeData({
        guestName: name,
        company: guestReg?.guestCompany,
        hostName: guestReg?.hostEmployeeName,
        checkInTime: now.toLocaleTimeString(),
        date: now.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }),
        badgeCode: badgeCode,
      });
      setShowBadge(true);

      if (guestReg) {
        sendHostNotification({
          guestName: guestReg.guestName,
          company: guestReg.guestCompany,
          hostId: guestReg.hostEmployeeId,
          hostName: guestReg.hostEmployeeName,
          badgeCode,
        });
      } else {
        sendHostNotification({ guestName: name, badgeCode });
      }
      return true;
    } catch {
      soundError();
      setGuestQrError('Unable to process QR scan. Please try again.');
      setGuestQrScannerKey((k) => k + 1);
      return false;
    }
  }, [logCheckIn, sendHostNotification]);

  const handleFaceCaptured = useCallback((imageData: string) => {
    void (async () => {
      if (!mode) return;
      if (!effectiveServerUrl || !config.apiKey) {
        soundError();
        setEmployeeError('Facial recognition requires a configured server connection.');
        return;
      }
      if (!navigator.onLine) {
        soundError();
        setEmployeeError('Facial recognition requires an online connection.');
        return;
      }
      if (faceSubmitting) return;

      setFaceSubmitting(true);
      setEmployeeError('');

      try {
        const response = await recognizeFace(effectiveServerUrl, config.apiKey, {
          deviceId: config.deviceId,
          faceImageData: imageData,
        });

        if (!response.success) {
          soundError();
          setEmployeeError(response.error || 'Face not recognized. Please try again.');
          return;
        }

        const { employeeId, employeeName } = resolveFaceMatchEmployee(response.data);

        if (!employeeId) {
          soundError();
          setEmployeeError('Face was accepted, but the server did not return an employee ID.');
          return;
        }

        handleEmployeeSuccess(employeeName || 'Employee', 'face', {
          employeeId,
          faceImageData: imageData.slice(0, 100),
        });
      } finally {
        setFaceSubmitting(false);
      }
    })();
  }, [config.apiKey, config.deviceId, effectiveServerUrl, faceSubmitting, handleEmployeeSuccess, mode]);

  const handleGuestQrScan = async () => {
    const ok = await handleGuestQrScanned(guestQrInput);
    if (ok) setGuestQrInput('');
  };

  const handleGuestCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setGuestCheckInError('');
    setGuestQrError('');

    const lastRecord = getLatestGuestAttendanceRecord({ personName: guestName });
    if (lastRecord?.type === 'guest-check-in') {
      soundError();
      setGuestCheckInError('Guest is already checked in.');
      return;
    }
    
    const now = new Date();
    const badgeCode = `MYDE-B${Date.now().toString(36).toUpperCase()}`;
    
    // Always log locally
    logCheckIn({
      type: 'guest-check-in',
      personName: guestName,
      personType: 'guest',
      method: 'form',
      badgeCode,
      guestCompany,
      guestPhone,
      guestPurpose,
      hostEmployeeId: guestHost,
      hostEmployeeName: guestHostName,
      notes: guestNotes,
    });
    
    setSuccessName(guestName);
    setSuccessIsGuest(true);
    setSuccessMode('check-in');
    setSuccess(true);
    soundCheckIn();
    setBadgeData({
      guestName,
      company: guestCompany || undefined,
      phone: guestPhone || undefined,
      purpose: guestPurpose,
      hostName: guestHostName || undefined,
      checkInTime: now.toLocaleTimeString(),
      date: now.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }),
      badgeCode: badgeCode,
    });
    setShowBadge(true);
    sendHostNotification({ 
      guestName, 
      company: guestCompany, 
      phone: guestPhone, 
      purpose: guestPurpose, 
      hostId: guestHost, 
      hostName: guestHostName, 
      badgeCode: badgeCode 
    });
  };

  const handleGuestCheckOut = (e: React.FormEvent) => {
    e.preventDefault();
    const name = guestName.trim();
    if (!name) return;

    // Only allow manual check-out if there is a corresponding local check-in.
    const queue = getOfflineQueue();
    const lastEventForName = queue
      .filter((r) => r.personType === 'guest' && r.personName.trim().toLowerCase() === name.toLowerCase())
      .slice()
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .at(-1);

    if (!lastEventForName || lastEventForName.type !== 'guest-check-in') {
      soundError();
      setGuestSignOutError(
        lastEventForName?.type === 'guest-check-out'
          ? 'This guest is already checked out.'
          : 'No check-in found for that name. Please check in first.'
      );
      return;
    }

    logCheckIn({
      type: 'guest-check-out',
      personName: name,
      personType: 'guest',
      method: 'form',
      guestRegistrationId: sanitizeGuestRegistrationId(
        lastEventForName.guestRegistrationId,
        lastEventForName.badgeCode
      ),
      badgeCode: lastEventForName.badgeCode,
      guestCompany: lastEventForName.guestCompany,
      guestPhone: lastEventForName.guestPhone,
      guestPurpose: lastEventForName.guestPurpose,
      hostEmployeeId: lastEventForName.hostEmployeeId,
      hostEmployeeName: lastEventForName.hostEmployeeName,
    });
    setSuccessName(name);
    setSuccessIsGuest(true);
    setSuccessMode('check-out');
    setSuccess(true);
    soundCheckOut();
  };

  const handleGuestCheckOutFromList = useCallback((guest: PeopleGuest) => {
    setGuestSignOutError('');

    // Extra safety: prevent local double check-outs (e.g. if not yet reflected in server list).
    const queue = getOfflineQueue();
    const matchingEvents = queue
      .filter((r) => {
        if (r.personType !== 'guest') return false;
        const sameBadge = guest.badgeNumber && ((r.badgeCode || r.guestRegistrationId) === guest.badgeNumber);
        const sameName = r.personName.trim().toLowerCase() === guest.name.trim().toLowerCase();
        return Boolean(sameBadge || sameName);
      })
      .slice()
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    const lastEvent = matchingEvents.at(-1);

    if (lastEvent?.type === 'guest-check-out') {
      soundError();
      setGuestSignOutError('This guest is already checked out.');
      return;
    }

    logCheckIn({
      type: 'guest-check-out',
      personName: guest.name,
      personType: 'guest',
      method: 'form',
      guestRegistrationId: sanitizeGuestRegistrationId(
        lastEvent?.guestRegistrationId,
        lastEvent?.badgeCode || guest.badgeNumber
      ),
      badgeCode: guest.badgeNumber || lastEvent?.badgeCode || lastEvent?.guestRegistrationId,
      guestCompany: guest.company || lastEvent?.guestCompany,
      guestPhone: guest.phone || lastEvent?.guestPhone,
      guestPurpose: guest.purpose || lastEvent?.guestPurpose,
      hostEmployeeId: guest.hostEmployeeId || lastEvent?.hostEmployeeId,
      hostEmployeeName: guest.hostEmployeeName || lastEvent?.hostEmployeeName,
    });

    setSuccessName(guest.name);
    setSuccessIsGuest(true);
    setSuccessMode('check-out');
    setSuccess(true);
    soundCheckOut();
  }, [logCheckIn]);

  const handleGuestSignOutQrScanned = useCallback((code: string) => {
    void (async () => {
      try {
        setGuestSignOutError('');
        const normalized = code.trim();

        // Require a local check-in for this badge code and prevent double check-outs.
        const queue = getOfflineQueue();
        const eventsForBadge = queue
          .filter((r) => r.personType === 'guest' && ((r.badgeCode || r.guestRegistrationId) === normalized))
          .slice()
          .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
        const lastEvent = eventsForBadge.at(-1);

        if (!lastEvent) {
          soundError();
          setGuestSignOutError('No check-in found for this badge. Please check in first.');
          setGuestSignOutScannerKey((k) => k + 1);
          return;
        }

        if (lastEvent.type === 'guest-check-out') {
          soundError();
          setGuestSignOutError('This badge is already checked out.');
          setGuestSignOutScannerKey((k) => k + 1);
          return;
        }

        // If online, try to confirm on the backend before showing a success screen.
        if (navigator.onLine && effectiveServerUrl && config.apiKey) {
          // First attempt to sync pending check-ins so the server can recognize this badge.
          await requestSync(effectiveServerUrl, config.apiKey, config.deviceId, { debounceMs: 0, source: 'auto' });

          const remote = await getGuestByBadgeFromServer(effectiveServerUrl, config.apiKey, normalized);
          const status = remote.data?.status;
          if (!remote.success || !remote.data || status !== 'checked-in') {
            soundError();
            setGuestSignOutError('Guest not checked in on the server for this badge. Please check in first.');
            setGuestSignOutScannerKey((k) => k + 1);
            return;
          }
        }

        const guestReg = findGuestPreRegistration(code);
        const name = lastEvent.personName || guestReg?.guestName || 'Guest';

        setShowBadge(false);
        setBadgeData(null);
        setRedirectSeconds(null);

        logCheckIn({
          type: 'guest-check-out',
          personName: name,
          personType: 'guest',
          method: 'qr',
          guestRegistrationId: sanitizeGuestRegistrationId(
            lastEvent.guestRegistrationId,
            lastEvent.badgeCode || normalized
          ),
          badgeCode: normalized,
          guestCompany: lastEvent.guestCompany || guestReg?.guestCompany,
          guestPhone: lastEvent.guestPhone || guestReg?.guestPhone,
          guestPurpose: lastEvent.guestPurpose || guestReg?.purpose,
          hostEmployeeId: lastEvent.hostEmployeeId || guestReg?.hostEmployeeId,
          hostEmployeeName: lastEvent.hostEmployeeName || guestReg?.hostEmployeeName,
        });

        setSuccessName(name);
        setSuccessIsGuest(true);
        setSuccessMode('check-out');
        setSuccess(true);
        soundCheckOut();
      } catch {
        soundError();
        setGuestSignOutError('Unable to process QR scan. Please try again.');
        setGuestSignOutScannerKey((k) => k + 1);
      }
    })();
  }, [config.apiKey, config.deviceId, effectiveServerUrl, logCheckIn]);

  const handleOpenSettings = () => {
    if (config.settingsPin) {
      setSettingsGateOpen(true);
    } else {
      onOpenSettings?.();
    }
  };

  const handleBadgeClose = () => {
    setShowBadge(false);
    setBadgeData(null);
    // Now allow auto-reset
  };

  // ── Success screen ──
  if (success) {
    const isOut = successMode === 'check-out';
    return (
      <div className="h-screen flex items-center justify-center bg-background p-6 sm:p-10 lg:p-16">
        <div className="text-center animate-slide-up">
          <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg ${isOut ? 'bg-info/10' : 'bg-success/10'}`}>
            <CheckCircle2 className={`w-14 h-14 sm:w-16 sm:h-16 ${isOut ? 'text-info' : 'text-success'}`} />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            {isOut ? 'Check-Out Successful!' : 'Check-In Successful!'}
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl mt-3 font-medium">
            {isOut ? 'Goodbye' : 'Welcome'}, {successName}
          </p>
          {successIsGuest && (
            <span className="inline-block mt-3 text-sm px-4 py-1.5 rounded-full bg-accent text-accent-foreground font-semibold">
              Guest {isOut ? 'checked out' : 'visitor'}
            </span>
          )}
          <p className="text-base text-muted-foreground mt-3">
            {new Date().toLocaleTimeString()}
          </p>
          {redirectSeconds !== null && (
            <p className="text-sm text-muted-foreground mt-2 font-medium">
              Returning to start in {redirectSeconds}s…
            </p>
          )}
          {/* Print badge button for guests who checked in */}
          {successIsGuest && !isOut && badgeData && !showBadge && (
            <Button
              onClick={() => setShowBadge(true)}
              className="mt-6 teams-gradient text-primary-foreground border-0 h-12 rounded-xl font-bold touch-manipulation shadow-lg"
            >
              <Printer className="w-4 h-4 mr-2" /> Print Visitor Badge
            </Button>
          )}
        </div>

        {/* Guest badge overlay */}
        {showBadge && badgeData && (
          <GuestBadge data={badgeData} onClose={handleBadgeClose} />
        )}
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background p-6 sm:p-10 md:p-14 lg:p-16 relative safe-area-top safe-area-bottom">
      {/* Top bar */}
      {!userType && !mode && !method && (
        <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between z-10">
          <ConnectionStatus />
          <div className="flex items-center gap-2">
            <button
              onClick={() => { hapticLight(); setSyncOpen(true); }}
              className="p-3 rounded-xl bg-card/80 backdrop-blur border text-muted-foreground hover:text-foreground transition-all touch-manipulation shadow-sm"
              aria-label="Sync status"
            >
              <Cloud className="w-5 h-5" />
            </button>
            {onOpenSettings && (
              <button
                onClick={handleOpenSettings}
                className="p-3 rounded-xl bg-card/80 backdrop-blur border text-muted-foreground hover:text-foreground transition-all touch-manipulation shadow-sm"
                aria-label="Device settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Back button */}
      {(userType || mode || method || guestCheckInMethod) && (
        <button
          onClick={() => {
            hapticLight();
            setPinError('');
            setEmployeeError('');
            setGuestCheckInError('');
            setGuestQrError('');
            if (method) setMethod(null);
            else if (guestCheckInMethod) setGuestCheckInMethod(null);
            else if (mode) setMode(null);
            else setUserType(null);
          }}
          className="absolute top-4 left-4 sm:top-6 sm:left-6 md:top-8 md:left-8 flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground bg-card/80 backdrop-blur border rounded-xl px-4 py-2.5 transition-all touch-manipulation z-10 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      )}

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="mb-8 sm:mb-10 flex justify-center">
          <AppLogo size="xl" showText={false} className="justify-center" floating />
        </div>

        <div className="w-full max-w-lg mx-auto space-y-8 px-2 sm:px-0">
          <LiveClock />

          {/* Step 0: Employee or Guest */}
          {!userType && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">{config.welcomeMessage || 'Welcome!'}</h2>
              <KioskButton icon={User} title="Employee" subtitle="Check in or out as staff" onClick={() => setUserType('employee')} variant="default" />
              {config.enableGuestFlow && (
                <KioskButton icon={UserPlus} title="Guest / Visitor" subtitle="Sign in as a visitor" onClick={() => setUserType('guest')} variant="accent" />
              )}
            </div>
          )}

          {/* ── EMPLOYEE FLOW ── */}
          {userType === 'employee' && !mode && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">What would you like to do?</h2>
              <KioskButton icon={LogIn} title="Check In" subtitle="Start your work day" onClick={() => setMode('check-in')} variant="success" />
              <KioskButton icon={LogOut} title="Check Out" subtitle="End your work day" onClick={() => setMode('check-out')} variant="info" />
            </div>
          )}

          {userType === 'employee' && mode && !method && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">
                Choose {mode === 'check-in' ? 'Check-In' : 'Check-Out'} Method
              </h2>
              {config.enableQr && (
                <KioskButton icon={QrCode} title="QR Code" subtitle="Scan your personal QR code" onClick={() => setMethod('qr')} />
              )}
              {config.enableFace && (
                <KioskButton icon={ScanFace} title="Facial Recognition" subtitle="Use camera for face ID" onClick={() => setMethod('face')} />
              )}
              {config.enablePin && (
                <KioskButton icon={Keyboard} title="PIN Entry" subtitle="Enter your numeric PIN" onClick={() => setMethod('pin')} />
              )}
            </div>
          )}

          {userType === 'employee' && mode && method && (
            <div className="animate-slide-up space-y-8">
              {method === 'qr' && (
                <div className="text-center space-y-6">
                  <h2 className="text-xl sm:text-2xl font-bold">Scan QR Code</h2>
                  <QrScanner onScan={handleQrScanned} />
                  <p className="text-sm text-muted-foreground">Position your QR code in the camera frame</p>
                  {employeeError && (
                    <p className="text-center text-sm text-destructive font-medium animate-slide-up">{employeeError}</p>
                  )}
                </div>
              )}
              {method === 'face' && (
                <div className="text-center space-y-6">
                  <h2 className="text-xl sm:text-2xl font-bold">Facial Recognition</h2>
                  <p className="text-sm text-muted-foreground">
                    Position your face in the circle. Check-in only succeeds after the server recognizes the face.
                  </p>
                  <FaceCamera onCapture={handleFaceCaptured} />
                  {faceSubmitting && (
                    <p className="text-center text-sm text-muted-foreground font-medium animate-slide-up">
                      Verifying face with server...
                    </p>
                  )}
                  {employeeError && (
                    <p className="text-center text-sm text-destructive font-medium animate-slide-up">{employeeError}</p>
                  )}
                </div>
              )}
              {method === 'pin' && (
                <div className="space-y-2">
                  <PinPad
                    onSubmit={handlePinSubmit}
                    onBack={() => { setMethod(null); setPinError(''); }}
                    submitLabel={mode === 'check-in' ? 'Check In' : 'Check Out'}
                    maxLength={config.pinLength || 6}
                    minLength={config.pinLength || 4}
                  />
                  {pinError && (
                    <p className="text-center text-sm text-destructive font-medium animate-slide-up">{pinError}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── GUEST FLOW ── */}
          {userType === 'guest' && !mode && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">Guest Visit</h2>
              <KioskButton icon={LogIn} title="Guest Sign In" subtitle="Register your visit" onClick={() => setMode('check-in')} variant="success" />
              <KioskButton icon={LogOut} title="Guest Sign Out" subtitle="End your visit" onClick={() => setMode('check-out')} variant="info" />
            </div>
          )}

          {userType === 'guest' && mode === 'check-in' && !guestCheckInMethod && (
            <div className="space-y-4 animate-slide-up">
              {/* <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">How would you like to sign in?</h2> */}
              {/* <KioskButton icon={QrCode} title="QR Code" subtitle="I have a pre-registration QR code" onClick={() => setGuestCheckInMethod('qr')} /> */}
              <KioskButton icon={Keyboard} title="Manual Entry" subtitle="Fill in your details manually" onClick={() => setGuestCheckInMethod('form')} />
            </div>
          )}

          {/* Guest QR Check-In */}
          {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'qr' && (
            <div className="animate-slide-up space-y-6">
              <div className="text-center space-y-6">
                <h2 className="text-xl sm:text-2xl font-bold">Scan or Enter QR Code</h2>
                <QrScanner key={guestQrScannerKey} onScan={handleGuestQrScanned} />

                <div className="text-muted-foreground text-sm font-medium">— or enter code manually —</div>
                <Input
                  placeholder="Enter QR code (e.g. MYDE-GR1-2026)"
                  value={guestQrInput}
                  onChange={(e) => { setGuestQrInput(e.target.value); setGuestQrError(''); setGuestCheckInError(''); }}
                  className="text-center text-lg font-mono tracking-wider h-14 rounded-xl"
                />
                {guestQrError && (
                  <p className="text-sm text-destructive font-medium">{guestQrError}</p>
                )}
                <Button onClick={handleGuestQrScan} size="lg" className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold">
                  <QrCode className="w-5 h-5 mr-2" /> Verify & Check In
                </Button>
                <button onClick={() => setGuestCheckInMethod('form')} className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">
                  Don't have a QR code? Sign in manually →
                </button>
              </div>
            </div>
          )}

          {/* Guest Manual Check-In Form */}
          {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'form' && (
            <div className="animate-slide-up">
              <div className="bg-card rounded-2xl border shadow-sm max-h-[60vh] overflow-y-auto">
                <div className="p-5 border-b">
                  <h2 className="font-bold text-lg">Guest Sign In</h2>
                  <p className="text-sm text-muted-foreground">Please fill in your details</p>
                </div>
                <form onSubmit={handleGuestCheckIn} className="p-5 space-y-4">
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Full Name *</label>
                    <Input placeholder="Your full name" value={guestName} onChange={(e) => { setGuestName(e.target.value); setGuestCheckInError(''); }} required className="text-base h-12 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Email Address</label>
                    <Input type="email" placeholder="Email (optional)" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} className="text-base h-12 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Company / Organization</label>
                    <Input placeholder="Company name" value={guestCompany} onChange={(e) => setGuestCompany(e.target.value)} className="text-base h-12 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Phone Number</label>
                    <Input type="tel" placeholder="Phone number" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} className="text-base h-12 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-2 block">Purpose of Visit *</label>
                    <div className="grid grid-cols-2 gap-2">
                      {visitPurposes.map((p) => (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setGuestPurpose(p.value)}
                          className={`flex items-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-all touch-manipulation ${
                            guestPurpose === p.value
                              ? 'border-primary bg-accent text-accent-foreground shadow-sm'
                              : 'border-border hover:bg-muted/30'
                          }`}
                        >
                          <p.icon className="w-4 h-4" />
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Person You're Visiting *</label>
                    <EmployeeSearch value={guestHost} onChange={(id, name) => { setGuestHost(id); setGuestHostName(name); }} required placeholder="Search by name..." />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Additional Notes</label>
                    <Textarea placeholder="Any additional information..." value={guestNotes} onChange={(e) => setGuestNotes(e.target.value)} rows={2} className="rounded-xl" />
                  </div>
                  {guestCheckInError && (
                    <p className="text-sm text-destructive font-medium text-center">{guestCheckInError}</p>
                  )}
                  <Button type="submit" size="lg" className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold">
                    <LogIn className="w-5 h-5 mr-2" /> Sign In as Guest
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* Guest Check-Out */}
          {userType === 'guest' && mode === 'check-out' && (
            <div className="animate-slide-up">
              <div className="bg-card rounded-2xl border shadow-sm">
                <div className="p-5 border-b">
                  <h2 className="font-bold text-lg">Guest Sign Out</h2>
                  <p className="text-sm text-muted-foreground">Search and select your name to sign out</p>
                </div>
                <div className="p-5 space-y-4">
                  {guestSignOutError && (
                    <p className="text-sm text-destructive font-medium text-center">{guestSignOutError}</p>
                  )}
                  {/* <QrScanner key={guestSignOutScannerKey} onScan={handleGuestSignOutQrScanned} />

                  Full Name sign-out (disabled in favor of QR camera scan) */}
                  {/* <form onSubmit={handleGuestCheckOut} className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold mb-1.5 block">Full Name *</label>
                      <Input
                        placeholder="Enter the name you signed in with"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        required
                        className="text-base h-12 rounded-xl"
                      />
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold"
                    >
                      <LogOut className="w-5 h-5 mr-2" /> Sign Out
                    </Button>
                  </form>
                  */}

                  <GuestList
                    serverUrl={effectiveServerUrl}
                    apiKey={config.apiKey}
                    onCheckOut={handleGuestCheckOutFromList}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity panel */}
      <KioskActivityPanel />

      {/* Sync dashboard */}
      <SyncDashboard open={syncOpen} onClose={() => setSyncOpen(false)} />

      {/* Settings PIN gate */}
      {settingsGateOpen && config.settingsPin && (
        <SettingsPinGate
          settingsPin={config.settingsPin}
          onUnlocked={() => { setSettingsGateOpen(false); onOpenSettings?.(); }}
          onCancel={() => setSettingsGateOpen(false)}
        />
      )}
    </div>
  );
}
