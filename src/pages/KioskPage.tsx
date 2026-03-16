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
import { guestRegistrations, findGuestPreRegistration, type GuestPreRegistration, type GuestRegistrationCheckInRequest } from '@/lib/guest-registration';
import { addCheckIn } from '@/lib/offline-store';
import { getDeviceConfig, getEffectiveServerUrl } from '@/lib/device-config';
import { registerAndCheckInGuest } from '@/lib/api';
import { soundButtonPress, soundCheckIn, soundCheckOut, soundError, hapticLight } from '@/lib/haptics';
import { notifyHostOfGuestArrival } from '@/lib/host-notification';
import {
  validatePin,
  validateQrCode,
  startEmployeeSync,
  stopEmployeeSync,
  getLocalEmployees,
} from '@/lib/employee-store';

type UserType = null | 'employee' | 'guest';
type CheckMethod = null | 'qr' | 'face' | 'pin';
type FlowMode = 'check-in' | 'check-out';
type GuestCheckInMethod = null | 'qr' | 'form';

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
  const [syncOpen, setSyncOpen] = useState(false);
  const [settingsGateOpen, setSettingsGateOpen] = useState(false);
  const [pinError, setPinError] = useState('');

  // Guest badge
  const [showBadge, setShowBadge] = useState(false);
  const [badgeData, setBadgeData] = useState<{
    guestName: string; company?: string; phone?: string;
    purpose?: string; hostName?: string; checkInTime: string; date: string;
    badgeCode?: string;
  } | null>(null);

  // Guest flow
  const [guestCheckInMethod, setGuestCheckInMethod] = useState<GuestCheckInMethod>(null);
  const [guestQrInput, setGuestQrInput] = useState('');
  const [guestQrError, setGuestQrError] = useState('');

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
  const registerGuestWithServer = useCallback(async (guestData: {
    guestName: string;
    guestEmail?: string;
    guestCompany?: string;
    guestPhone?: string;
    guestPurpose: string;
    hostEmployeeId?: string;
    hostEmployeeName?: string;
    qrCode?: string;
    notes?: string;
  }, method: 'qr' | 'form'): Promise<boolean> => {
    if (!config.serverUrl || !config.apiKey) return false;

    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const checkInData: any = {
      guestName: guestData.guestName,
      guestEmail: guestData.guestEmail || '',
      visitDate: today,
      visitEndDate: tomorrow,
      personName: guestData.guestName,
      personType: 'guest',
      method,
      timestamp: new Date().toISOString(),
      deviceId: config.deviceId,
      guestCompany: guestData.guestCompany,
      guestPhone: guestData.guestPhone,
      guestPurpose: guestData.guestPurpose,
      hostEmployeeId: guestData.hostEmployeeId,
      hostEmployeeName: guestData.hostEmployeeName,
      guestRegistrationId: guestData.qrCode ? findGuestPreRegistration(guestData.qrCode || '')?.id : undefined,
      notes: guestData.notes,
    };

    const result = await registerAndCheckInGuest(config.serverUrl, config.apiKey, checkInData);
    if (result.success) {
      // console.log('Guest registration successful:', result.data);
      return true;
    } else {
      console.error('Guest registration failed:', result.error);
      soundError();
      return false;
    }
  }, [config]);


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
    setGuestCheckInMethod(null);
    setGuestQrInput('');
    setGuestQrError('');
    setGuestName('');
    setGuestCompany('');
    setGuestPhone('');
    setGuestPurpose('meeting');
    setGuestHost('');
    setGuestHostName('');
    setGuestNotes('');
  }, []);

  // Auto-reset timer (don't reset if badge is showing)
  useEffect(() => {
    if (!success || showBadge) return;
    const t = setTimeout(resetAll, (config.autoResetSeconds || 3) * 1000);
    return () => clearTimeout(t);
  }, [success, showBadge, config.autoResetSeconds, resetAll]);

  const handleEmployeeSuccess = (
    employeeName: string,
    methodUsed: 'qr' | 'face' | 'pin',
    extras?: { employeeId?: string; pin?: string }
  ) => {
    addCheckIn({
      type: mode === 'check-in' ? 'employee-check-in' : 'employee-check-out',
      personName: employeeName,
      personType: 'employee',
      method: methodUsed,
      employeeId: extras?.employeeId,
      pin: extras?.pin,
    });
    setSuccessName(employeeName);
    setSuccessIsGuest(false);
    setSuccessMode(mode!);
    setSuccess(true);
    if (mode === 'check-in') soundCheckIn(); else soundCheckOut();
  };

  const handlePinSubmit = async (pin: string) => {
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
    // Check guest registrations first
    const guestReg = findGuestPreRegistration(code);
    if (guestReg) {
      const now = new Date();
      const badgeCode = `MYDE-B${Date.now().toString(36).toUpperCase()}`;
      
      // Try server registration
      await registerGuestWithServer({
        guestName: guestReg.guestName,
        guestCompany: guestReg.guestCompany,
        guestPhone: guestReg.guestPhone,
        guestPurpose: guestReg.purpose,
        hostEmployeeId: guestReg.hostEmployeeId,
        hostEmployeeName: guestReg.hostEmployeeName,
        qrCode: code,
      }, 'qr');
      
      // Always log locally
      addCheckIn({
        type: 'guest-check-in',
        personName: guestReg.guestName,
        personType: 'guest',
        method: 'qr',
        guestRegistrationId: guestReg.id,
        guestCompany: guestReg.guestCompany,
        hostEmployeeName: guestReg.hostEmployeeName,
      });
      
      setSuccessName(guestReg.guestName);
      setSuccessIsGuest(true);
      setSuccessMode('check-in');
      setSuccess(true);
      soundCheckIn();
      setBadgeData({
        guestName: guestReg.guestName,
        company: guestReg.guestCompany,
        hostName: guestReg.hostEmployeeName,
        checkInTime: now.toLocaleTimeString(),
        date: now.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }),
        badgeCode: badgeCode,
      });
      setShowBadge(true);
      sendHostNotification({ 
        guestName: guestReg.guestName, 
        company: guestReg.guestCompany, 
        hostId: guestReg.hostEmployeeId, 
        hostName: guestReg.hostEmployeeName, 
        badgeCode 
      });
      return;
    }

    // Check employee QR codes
    const employee = validateQrCode(code);
    if (employee) {
      handleEmployeeSuccess(employee.name, 'qr', { employeeId: employee.id });
    } else {
      handleEmployeeSuccess('Employee (QR)', 'qr');
    }
  }, [mode, registerGuestWithServer, config.deviceId]);

  const handleFaceCaptured = useCallback((imageData: string) => {
    addCheckIn({
      type: mode === 'check-in' ? 'employee-check-in' : 'employee-check-out',
      personName: 'Employee (Face ID)',
      personType: 'employee',
      method: 'face',
      faceImageData: imageData.slice(0, 100),
    });
    setSuccessName('Employee (Face ID)');
    setSuccessIsGuest(false);
    setSuccessMode(mode!);
    setSuccess(true);
    if (mode === 'check-in') soundCheckIn(); else soundCheckOut();
  }, [mode]);

  const handleGuestQrScan = async () => {
    const found = findGuestPreRegistration(guestQrInput);
    if (found) {
      const now = new Date();
      const badgeCode = `MYDE-B${Date.now().toString(36).toUpperCase()}`;
      
      // Try server registration
      await registerGuestWithServer({
        guestName: found.guestName,
        guestCompany: found.guestCompany,
        guestPhone: found.guestPhone,
        guestPurpose: found.purpose,
        hostEmployeeId: found.hostEmployeeId,
        hostEmployeeName: found.hostEmployeeName,
        qrCode: guestQrInput,
      }, 'qr');
      
      // Always log locally
      addCheckIn({
        type: 'guest-check-in',
        personName: found.guestName,
        personType: 'guest',
        method: 'qr',
        guestRegistrationId: found.id,
        guestCompany: found.guestCompany,
        hostEmployeeName: found.hostEmployeeName,
      });
      
      setSuccessName(found.guestName);
      setSuccessIsGuest(true);
      setSuccessMode('check-in');
      setSuccess(true);
      soundCheckIn();
      setBadgeData({
        guestName: found.guestName,
        company: found.guestCompany,
        hostName: found.hostEmployeeName,
        checkInTime: now.toLocaleTimeString(),
        date: now.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }),
        badgeCode: badgeCode,
      });
      setShowBadge(true);
      sendHostNotification({ 
        guestName: found.guestName, 
        company: found.guestCompany, 
        hostId: found.hostEmployeeId, 
        hostName: found.hostEmployeeName, 
        badgeCode 
      });
    } else {
      setGuestQrError('Invalid or expired QR code. Please try again or sign in manually.');
      soundError();
    }
  };

  const handleGuestCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    
    const now = new Date();
    const badgeCode = `MYDE-B${Date.now().toString(36).toUpperCase()}`;
    
    // Try server registration
    await registerGuestWithServer({
      guestName,
      guestEmail,
      guestCompany: guestCompany || undefined,
      guestPhone: guestPhone || undefined,
      guestPurpose,
      hostEmployeeId: guestHost || undefined,
      hostEmployeeName: guestHostName || undefined,
      notes: guestNotes,
    }, 'form');
    
    // Always log locally
    addCheckIn({
      type: 'guest-check-in',
      personName: guestName,
      personType: 'guest',
      method: 'form',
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
    addCheckIn({
      type: 'guest-check-out',
      personName: guestName,
      personType: 'guest',
      method: 'form',
    });
    setSuccessName(guestName);
    setSuccessIsGuest(true);
    setSuccessMode('check-out');
    setSuccess(true);
    soundCheckOut();
  };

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
                </div>
              )}
              {method === 'face' && (
                <div className="text-center space-y-6">
                  <h2 className="text-xl sm:text-2xl font-bold">Facial Recognition</h2>
                  <FaceCamera onCapture={handleFaceCaptured} />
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
              <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">How would you like to sign in?</h2>
              <KioskButton icon={QrCode} title="QR Code" subtitle="I have a pre-registration QR code" onClick={() => setGuestCheckInMethod('qr')} />
              <KioskButton icon={Keyboard} title="Manual Entry" subtitle="Fill in your details manually" onClick={() => setGuestCheckInMethod('form')} />
            </div>
          )}

          {/* Guest QR Check-In */}
          {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'qr' && (
            <div className="animate-slide-up space-y-6">
              <div className="text-center space-y-6">
                <h2 className="text-xl sm:text-2xl font-bold">Scan or Enter QR Code</h2>
                <QrScanner onScan={handleQrScanned} />

                <div className="text-muted-foreground text-sm font-medium">— or enter code manually —</div>
                <Input
                  placeholder="Enter QR code (e.g. MYDE-GR1-2026)"
                  value={guestQrInput}
                  onChange={(e) => { setGuestQrInput(e.target.value); setGuestQrError(''); }}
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
                    <Input placeholder="Your full name" value={guestName} onChange={(e) => setGuestName(e.target.value)} required className="text-base h-12 rounded-xl" />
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
                  <p className="text-sm text-muted-foreground">Enter your name to check out</p>
                </div>
                <form onSubmit={handleGuestCheckOut} className="p-5 space-y-4">
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Full Name *</label>
                    <Input placeholder="Enter the name you signed in with" value={guestName} onChange={(e) => setGuestName(e.target.value)} required className="text-base h-12 rounded-xl" />
                  </div>
                  <Button type="submit" size="lg" className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold">
                    <LogOut className="w-5 h-5 mr-2" /> Sign Out
                  </Button>
                </form>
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
