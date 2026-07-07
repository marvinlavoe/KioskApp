import { useState, useEffect, useCallback } from 'react';
import AppLogo from '@/components/AppLogo';
import KioskActivityPanel from '@/components/KioskActivityPanel';
import SyncDashboard from '@/components/SyncDashboard';
import SettingsPinGate from '@/components/SettingsPinGate';
import type { GuestBadgeData } from '@/components/GuestBadge';
import LiveClock from '@/components/kiosk/LiveClock';
import { KioskTopBar, KioskBackButton } from '@/components/kiosk/KioskTopBar';
import KioskSuccessScreen from '@/components/kiosk/KioskSuccessScreen';
import UserTypeStep from '@/components/kiosk/UserTypeStep';
import EmployeeModeStep from '@/components/kiosk/EmployeeModeStep';
import EmployeeMethodStep from '@/components/kiosk/EmployeeMethodStep';
import EmployeeMethodPanel from '@/components/kiosk/EmployeeMethodPanel';
import GuestModeStep from '@/components/kiosk/GuestModeStep';
import GuestCheckInMethodStep from '@/components/kiosk/GuestCheckInMethodStep';
import GuestQrCheckIn from '@/components/kiosk/GuestQrCheckIn';
import GuestCheckInForm from '@/components/kiosk/GuestCheckInForm';
import GuestCheckOutPanel from '@/components/kiosk/GuestCheckOutPanel';
import { findGuestPreRegistration } from '@/lib/guest-registration';
import { addCheckIn, getOfflineQueue, requestSync, startAutoSync, stopAutoSync } from '@/lib/offline-store';
import { getDeviceConfig, getEffectiveServerUrl } from '@/lib/device-config';
import { soundCheckIn, soundCheckOut, soundError } from '@/lib/haptics';
import { notifyHostOfGuestArrival } from '@/lib/host-notification';
import { recognizeFace, type PeopleGuest, type GuestAccount } from '@/lib/api';
import {
  validatePin,
  validateQrCode,
  startEmployeeSync,
  stopEmployeeSync,
  getLocalEmployees,
} from '@/lib/employee-store';
import {
  resolveFaceMatchEmployee,
  sanitizeGuestRegistrationId,
  getLatestEmployeeAttendanceRecord,
  getLatestGuestAttendanceRecord,
  isValidPhoneNumber,
} from '@/lib/kiosk-helpers';

type UserType = null | 'employee' | 'guest';
type CheckMethod = null | 'qr' | 'face' | 'pin';
type FlowMode = 'check-in' | 'check-out';
type GuestCheckInMethod = null | 'qr' | 'form';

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
  const [badgeData, setBadgeData] = useState<GuestBadgeData | null>(null);

  // Guest flow
  const [guestCheckInMethod, setGuestCheckInMethod] = useState<GuestCheckInMethod>(null);
  const [guestQrInput, setGuestQrInput] = useState('');
  const [guestQrError, setGuestQrError] = useState('');
  const [guestQrScannerKey, setGuestQrScannerKey] = useState(0);
  const [guestCheckInError, setGuestCheckInError] = useState('');
  const [guestPhoneError, setGuestPhoneError] = useState('');
  const [guestSignOutError, setGuestSignOutError] = useState('');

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
    setGuestPhoneError('');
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

  const handleReturningGuestSelect = useCallback((account: GuestAccount) => {
    setGuestName(account.name);
    setGuestEmail(account.email || '');
    setGuestCompany(account.company || '');
    setGuestPhone(account.phone || '');
    setGuestPhoneError('');
    setGuestCheckInError('');
    if (account.purpose) setGuestPurpose(account.purpose);
    if (account.hostEmployeeId) setGuestHost(account.hostEmployeeId);
    setGuestHostName(account.hostEmployeeName || '');
  }, []);

  const handleGuestCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setGuestCheckInError('');
    setGuestQrError('');

    if (!isValidPhoneNumber(guestPhone)) {
      soundError();
      setGuestPhoneError('Please enter a valid phone number.');
      return;
    }
    setGuestPhoneError('');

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
      guestEmail,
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

  const handleBack = () => {
    setPinError('');
    setEmployeeError('');
    setGuestCheckInError('');
    setGuestQrError('');
    if (method) setMethod(null);
    else if (guestCheckInMethod) setGuestCheckInMethod(null);
    else if (mode) setMode(null);
    else setUserType(null);
  };

  // ── Success screen ──
  if (success) {
    return (
      <KioskSuccessScreen
        successMode={successMode}
        successName={successName}
        successIsGuest={successIsGuest}
        redirectSeconds={redirectSeconds}
        badgeData={badgeData}
        showBadge={showBadge}
        onShowBadge={() => setShowBadge(true)}
        onBadgeClose={handleBadgeClose}
      />
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background p-6 sm:p-10 md:p-14 lg:p-16 relative safe-area-top safe-area-bottom">
      <KioskTopBar
        visible={!userType && !mode && !method}
        onOpenSync={() => setSyncOpen(true)}
        onOpenSettings={onOpenSettings ? handleOpenSettings : undefined}
      />

      <KioskBackButton
        visible={Boolean(userType || mode || method || guestCheckInMethod)}
        onBack={handleBack}
      />

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="mb-8 sm:mb-10 flex justify-center">
          <AppLogo size="xl" showText={false} className="justify-center" floating />
        </div>

        <div className="w-full max-w-lg mx-auto space-y-8 px-2 sm:px-0">
          <LiveClock />

          {/* Step 0: Employee or Guest */}
          {!userType && (
            <UserTypeStep
              welcomeMessage={config.welcomeMessage}
              enableGuestFlow={config.enableGuestFlow}
              onSelectEmployee={() => setUserType('employee')}
              onSelectGuest={() => setUserType('guest')}
            />
          )}

          {/* ── EMPLOYEE FLOW ── */}
          {userType === 'employee' && !mode && (
            <EmployeeModeStep onSelectMode={setMode} />
          )}

          {userType === 'employee' && mode && !method && (
            <EmployeeMethodStep
              mode={mode}
              enableFace={config.enableFace}
              enablePin={config.enablePin}
              enableQr={config.enableQr}
              onSelectMethod={setMethod}
            />
          )}

          {userType === 'employee' && mode && method && (
            <EmployeeMethodPanel
              method={method}
              mode={mode}
              employeeError={employeeError}
              faceSubmitting={faceSubmitting}
              pinError={pinError}
              pinLength={config.pinLength}
              onQrScanned={handleQrScanned}
              onFaceCaptured={handleFaceCaptured}
              onPinSubmit={handlePinSubmit}
              onPinBack={() => { setMethod(null); setPinError(''); }}
            />
          )}

          {/* ── GUEST FLOW ── */}
          {userType === 'guest' && !mode && (
            <GuestModeStep onSelectMode={setMode} />
          )}

          {userType === 'guest' && mode === 'check-in' && !guestCheckInMethod && (
            <GuestCheckInMethodStep onSelectManualEntry={() => setGuestCheckInMethod('form')} />
          )}

          {/* Guest QR Check-In */}
          {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'qr' && (
            <GuestQrCheckIn
              scannerKey={guestQrScannerKey}
              onScan={handleGuestQrScanned}
              qrInput={guestQrInput}
              onQrInputChange={(value) => { setGuestQrInput(value); setGuestQrError(''); setGuestCheckInError(''); }}
              qrError={guestQrError}
              onVerify={handleGuestQrScan}
              onSwitchToForm={() => setGuestCheckInMethod('form')}
            />
          )}

          {/* Guest Manual Check-In Form */}
          {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'form' && (
            <GuestCheckInForm
              serverUrl={effectiveServerUrl}
              apiKey={config.apiKey}
              guestName={guestName}
              guestEmail={guestEmail}
              guestCompany={guestCompany}
              guestPhone={guestPhone}
              guestPurpose={guestPurpose}
              guestHost={guestHost}
              guestNotes={guestNotes}
              guestCheckInError={guestCheckInError}
              guestPhoneError={guestPhoneError}
              onSelectReturningGuest={handleReturningGuestSelect}
              onNameChange={(value) => { setGuestName(value); setGuestCheckInError(''); }}
              onEmailChange={setGuestEmail}
              onCompanyChange={setGuestCompany}
              onPhoneChange={(value) => { setGuestPhone(value); setGuestPhoneError(''); }}
              onPurposeChange={setGuestPurpose}
              onHostChange={(id, name) => { setGuestHost(id); setGuestHostName(name); }}
              onNotesChange={setGuestNotes}
              onSubmit={handleGuestCheckIn}
            />
          )}

          {/* Guest Check-Out */}
          {userType === 'guest' && mode === 'check-out' && (
            <GuestCheckOutPanel
              guestSignOutError={guestSignOutError}
              serverUrl={effectiveServerUrl}
              apiKey={config.apiKey}
              onCheckOut={handleGuestCheckOutFromList}
            />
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
