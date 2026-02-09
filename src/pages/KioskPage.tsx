import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AppLogo from '@/components/AppLogo';
import PinPad from '@/components/PinPad';
import KioskActivityPanel from '@/components/KioskActivityPanel';
import EmployeeSearch from '@/components/EmployeeSearch';
import QrCodeDisplay from '@/components/QrCodeDisplay';
import { employees } from '@/lib/mock-data';
import { guestRegistrations } from '@/lib/guest-registration';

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
      <p className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight whitespace-nowrap">
        {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
      </p>
      <p className="text-muted-foreground text-lg sm:text-xl mt-2">
        {time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
    </div>
  );
}

function MethodButton({ icon: Icon, title, subtitle, onClick }: { icon: React.ElementType; title: string; subtitle: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-5 p-5 sm:p-6 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
    >
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl teams-gradient flex items-center justify-center shrink-0">
        <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-primary-foreground" />
      </div>
      <div className="text-left">
        <p className="font-semibold text-lg sm:text-xl">{title}</p>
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
  const [successName, setSuccessName] = useState('Sarah Johnson');
  const [successIsGuest, setSuccessIsGuest] = useState(false);

  // Guest flow
  const [guestCheckInMethod, setGuestCheckInMethod] = useState<GuestCheckInMethod>(null);
  const [guestQrInput, setGuestQrInput] = useState('');
  const [guestQrError, setGuestQrError] = useState('');

  // Guest form state
  const [guestName, setGuestName] = useState('');
  const [guestCompany, setGuestCompany] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestPurpose, setGuestPurpose] = useState('meeting');
  const [guestHost, setGuestHost] = useState('');
  const [guestHostName, setGuestHostName] = useState('');
  const [guestNotes, setGuestNotes] = useState('');

  const resetAll = () => {
    setUserType(null);
    setMode(null);
    setMethod(null);
    setSuccess(false);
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
  };

  const handleEmployeeSuccess = () => {
    setSuccessName('Sarah Johnson');
    setSuccessIsGuest(false);
    setSuccessMode(mode!);
    setSuccess(true);
    setTimeout(resetAll, 3000);
  };

  const handleGuestQrScan = () => {
    const found = guestRegistrations.find(
      r => r.qrCode.toUpperCase() === guestQrInput.trim().toUpperCase() && r.status === 'active'
    );
    if (found) {
      setSuccessName(found.guestName);
      setSuccessIsGuest(true);
      setSuccessMode('check-in');
      setSuccess(true);
      setTimeout(resetAll, 3000);
    } else {
      setGuestQrError('Invalid or expired QR code. Please try again or sign in manually.');
    }
  };

  const handleGuestCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessName(guestName);
    setSuccessIsGuest(true);
    setSuccessMode('check-in');
    setSuccess(true);
    setTimeout(resetAll, 3000);
  };

  const handleGuestCheckOut = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessName(guestName);
    setSuccessIsGuest(true);
    setSuccessMode('check-out');
    setSuccess(true);
    setTimeout(resetAll, 3000);
  };

  // ── Success screen ──
  if (success) {
    const isOut = successMode === 'check-out';
    return (
      <div className="h-screen flex items-center justify-center bg-background p-6 sm:p-10 lg:p-16">
        <div className="text-center animate-slide-up">
          <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center mx-auto mb-6 ${isOut ? 'bg-info/10' : 'bg-success/10'}`}>
            <CheckCircle2 className={`w-12 h-12 sm:w-14 sm:h-14 ${isOut ? 'text-info' : 'text-success'}`} />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold">
            {isOut ? 'Check-Out Successful!' : 'Check-In Successful!'}
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl mt-3">
            {isOut ? 'Goodbye' : 'Welcome'}, {successName}
          </p>
          {successIsGuest && (
            <span className="inline-block mt-2 text-sm px-3 py-1 rounded-full bg-accent text-accent-foreground">
              Guest {isOut ? 'checked out' : 'visitor'}
            </span>
          )}
          <p className="text-base text-muted-foreground mt-2">
            {new Date().toLocaleTimeString()}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background p-6 sm:p-10 md:p-14 lg:p-16 relative safe-area-top safe-area-bottom">
      {/* Settings gear — top right, only on home screen */}
      {!userType && !mode && !method && onOpenSettings && (
        <button
          onClick={onOpenSettings}
          className="absolute top-6 right-6 sm:top-8 sm:right-8 p-2.5 rounded-xl bg-card/80 backdrop-blur border text-muted-foreground hover:text-foreground transition-all touch-manipulation z-10"
          aria-label="Device settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      )}
      {/* Top-left Back button — visible when navigated past home */}
      {(userType || mode || method || guestCheckInMethod) && (
        <button
          onClick={() => {
            if (method) setMethod(null);
            else if (guestCheckInMethod) setGuestCheckInMethod(null);
            else if (mode) setMode(null);
            else setUserType(null);
          }}
          className="absolute top-6 left-6 sm:top-8 sm:left-8 md:top-10 md:left-10 flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground bg-card/80 backdrop-blur border rounded-lg px-3 py-2 transition-all touch-manipulation z-10"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      )}

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="mb-8 sm:mb-10 flex justify-center">
          <AppLogo size="xl" showText={false} className="justify-center" />
        </div>

        <div className="w-full max-w-lg mx-auto space-y-10 px-2 sm:px-0">
          <LiveClock />

        {/* Step 0: Employee or Guest */}
        {!userType && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-center text-xl sm:text-2xl font-semibold mb-6">Welcome! Who are you?</h2>
            <button
              onClick={() => setUserType('employee')}
              className="w-full flex items-center gap-5 p-6 sm:p-7 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
            >
              <div className="w-16 h-16 rounded-xl teams-gradient flex items-center justify-center shrink-0">
                <User className="w-8 h-8 sm:w-9 sm:h-9 text-primary-foreground" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-xl sm:text-2xl">Employee</p>
                <p className="text-sm sm:text-base text-muted-foreground">Check in or out as staff</p>
              </div>
            </button>
            <button
              onClick={() => setUserType('guest')}
              className="w-full flex items-center gap-5 p-6 sm:p-7 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
            >
              <div className="w-16 h-16 rounded-xl bg-accent flex items-center justify-center shrink-0">
                <UserPlus className="w-8 h-8 sm:w-9 sm:h-9 text-accent-foreground" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-xl sm:text-2xl">Guest / Visitor</p>
                <p className="text-sm sm:text-base text-muted-foreground">Sign in as a visitor</p>
              </div>
            </button>
          </div>
        )}

        {/* ── EMPLOYEE FLOW ── */}
        {userType === 'employee' && !mode && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-center text-xl sm:text-2xl font-semibold mb-6">What would you like to do?</h2>
            <button
              onClick={() => setMode('check-in')}
              className="w-full flex items-center gap-5 p-6 sm:p-7 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
            >
              <div className="w-16 h-16 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                <LogIn className="w-8 h-8 sm:w-9 sm:h-9 text-success" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-xl sm:text-2xl">Check In</p>
                <p className="text-sm sm:text-base text-muted-foreground">Start your work day</p>
              </div>
            </button>
            <button
              onClick={() => setMode('check-out')}
              className="w-full flex items-center gap-5 p-6 sm:p-7 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
            >
              <div className="w-16 h-16 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
                <LogOut className="w-8 h-8 sm:w-9 sm:h-9 text-info" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-xl sm:text-2xl">Check Out</p>
                <p className="text-sm sm:text-base text-muted-foreground">End your work day</p>
              </div>
            </button>
          </div>
        )}

        {userType === 'employee' && mode && !method && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-center text-xl sm:text-2xl font-semibold mb-6">
              Choose {mode === 'check-in' ? 'Check-In' : 'Check-Out'} Method
            </h2>
            <MethodButton icon={QrCode} title="QR Code" subtitle="Scan your personal QR code" onClick={() => setMethod('qr')} />
            <MethodButton icon={ScanFace} title="Facial Recognition" subtitle="Use camera for face ID" onClick={() => setMethod('face')} />
            <MethodButton icon={Keyboard} title="PIN Entry" subtitle="Enter your numeric PIN" onClick={() => setMethod('pin')} />
          </div>
        )}

        {userType === 'employee' && mode && method && (
          <div className="animate-slide-up space-y-8">
            {method === 'qr' && (
              <>
                <div className="text-center space-y-6">
                  <h2 className="text-xl sm:text-2xl font-semibold">Scan QR Code</h2>
                  <div className="w-64 h-64 sm:w-80 sm:h-80 mx-auto rounded-2xl border-2 border-dashed border-primary/30 flex items-center justify-center bg-muted/30 kiosk-glow">
                    <div className="text-center">
                      <QrCode className="w-20 h-20 sm:w-24 sm:h-24 text-primary/40 mx-auto animate-pulse-glow" />
                      <p className="text-base text-muted-foreground mt-4">Position QR code in frame</p>
                    </div>
                  </div>
                  <Button onClick={handleEmployeeSuccess} size="lg" className="teams-gradient text-primary-foreground border-0 text-lg px-10 py-6 rounded-xl touch-manipulation">
                    Simulate Scan
                  </Button>
                </div>
              </>
            )}
            {method === 'face' && (
              <>
                <div className="text-center space-y-6">
                  <h2 className="text-xl sm:text-2xl font-semibold">Facial Recognition</h2>
                  <div className="w-64 h-64 sm:w-80 sm:h-80 mx-auto rounded-full border-2 border-dashed border-primary/30 flex items-center justify-center bg-muted/30 kiosk-glow">
                    <div className="text-center">
                      <ScanFace className="w-20 h-20 sm:w-24 sm:h-24 text-primary/40 mx-auto animate-pulse-glow" />
                      <p className="text-base text-muted-foreground mt-4">Look at the camera</p>
                    </div>
                  </div>
                  <Button onClick={handleEmployeeSuccess} size="lg" className="teams-gradient text-primary-foreground border-0 text-lg px-10 py-6 rounded-xl touch-manipulation">
                    Simulate Recognition
                  </Button>
                </div>
              </>
            )}
            {method === 'pin' && (
              <PinPad
                onSubmit={() => handleEmployeeSuccess()}
                onBack={() => setMethod(null)}
                submitLabel={mode === 'check-in' ? 'Check In' : 'Check Out'}
              />
            )}
          </div>
        )}

        {/* ── GUEST FLOW ── */}
        {userType === 'guest' && !mode && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-center text-xl sm:text-2xl font-semibold mb-6">Guest Visit</h2>
            <button
              onClick={() => setMode('check-in')}
              className="w-full flex items-center gap-5 p-6 sm:p-7 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
            >
              <div className="w-16 h-16 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                <LogIn className="w-8 h-8 sm:w-9 sm:h-9 text-success" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-xl sm:text-2xl">Guest Sign In</p>
                <p className="text-sm sm:text-base text-muted-foreground">Register your visit</p>
              </div>
            </button>
            <button
              onClick={() => setMode('check-out')}
              className="w-full flex items-center gap-5 p-6 sm:p-7 rounded-2xl border bg-card hover:shadow-lg active:scale-[0.98] transition-all touch-manipulation"
            >
              <div className="w-16 h-16 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
                <LogOut className="w-8 h-8 sm:w-9 sm:h-9 text-info" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-xl sm:text-2xl">Guest Sign Out</p>
                <p className="text-sm sm:text-base text-muted-foreground">End your visit</p>
              </div>
            </button>
          </div>
        )}

        {/* Guest Check-In: choose QR or Manual */}
        {userType === 'guest' && mode === 'check-in' && !guestCheckInMethod && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-center text-xl sm:text-2xl font-semibold mb-6">How would you like to sign in?</h2>
            <MethodButton icon={QrCode} title="QR Code" subtitle="I have a pre-registration QR code" onClick={() => setGuestCheckInMethod('qr')} />
            <MethodButton icon={Keyboard} title="Manual Entry" subtitle="Fill in your details manually" onClick={() => setGuestCheckInMethod('form')} />
          </div>
        )}

        {/* Guest QR Check-In */}
        {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'qr' && (
          <div className="animate-slide-up space-y-6">
            <div className="text-center space-y-6">
              <h2 className="text-xl sm:text-2xl font-semibold">Scan or Enter QR Code</h2>
              <div className="w-64 h-64 sm:w-72 sm:h-72 mx-auto rounded-2xl border-2 border-dashed border-primary/30 flex items-center justify-center bg-muted/30 kiosk-glow">
                <div className="text-center">
                  <QrCode className="w-20 h-20 sm:w-24 sm:h-24 text-primary/40 mx-auto animate-pulse-glow" />
                  <p className="text-base text-muted-foreground mt-4">Position QR code in frame</p>
                </div>
              </div>
              <div className="text-muted-foreground text-sm">— or enter code manually —</div>
              <Input
                placeholder="Enter QR code (e.g. MYDE-GR1-2026)"
                value={guestQrInput}
                onChange={(e) => { setGuestQrInput(e.target.value); setGuestQrError(''); }}
                className="text-center text-lg font-mono tracking-wider py-4"
              />
              {guestQrError && (
                <p className="text-sm text-destructive">{guestQrError}</p>
              )}
              <Button onClick={handleGuestQrScan} size="lg" className="w-full teams-gradient text-primary-foreground border-0 text-lg py-6 rounded-xl touch-manipulation">
                <QrCode className="w-5 h-5 mr-2" /> Verify & Check In
              </Button>
              <button onClick={() => setGuestCheckInMethod('form')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Don't have a QR code? Sign in manually →
              </button>
            </div>
          </div>
        )}

        {/* Guest Manual Check-In Form */}
        {userType === 'guest' && mode === 'check-in' && guestCheckInMethod === 'form' && (
          <div className="animate-slide-up">

            <div className="teams-card max-h-[60vh] overflow-y-auto">
              <div className="p-4 border-b">
                <h2 className="font-semibold text-lg">Guest Sign In</h2>
                <p className="text-sm text-muted-foreground">Please fill in your details</p>
              </div>
              <form onSubmit={handleGuestCheckIn} className="p-4 space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Full Name *</label>
                  <Input
                    placeholder="Your full name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="text-base py-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Company / Organization</label>
                  <Input
                    placeholder="Company name"
                    value={guestCompany}
                    onChange={(e) => setGuestCompany(e.target.value)}
                    className="text-base py-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
                  <Input
                    type="tel"
                    placeholder="Phone number"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="text-base py-3"
                  />
                </div>

                {/* Purpose of visit */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Purpose of Visit *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {visitPurposes.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setGuestPurpose(p.value)}
                        className={`flex items-center gap-2 p-3 rounded-lg border text-sm transition-all touch-manipulation ${
                          guestPurpose === p.value
                            ? 'border-primary bg-accent text-accent-foreground'
                            : 'border-border hover:bg-muted/30'
                        }`}
                      >
                        <p.icon className="w-4 h-4" />
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Host employee with search */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Person You're Visiting *</label>
                  <EmployeeSearch
                    value={guestHost}
                    onChange={(id, name) => { setGuestHost(id); setGuestHostName(name); }}
                    required
                    placeholder="Search by name..."
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">Additional Notes</label>
                  <Textarea
                    placeholder="Any additional information..."
                    value={guestNotes}
                    onChange={(e) => setGuestNotes(e.target.value)}
                    rows={2}
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full teams-gradient text-primary-foreground border-0 text-lg py-6 rounded-xl touch-manipulation"
                >
                  <LogIn className="w-5 h-5 mr-2" /> Sign In as Guest
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Guest Check-Out */}
        {userType === 'guest' && mode === 'check-out' && (
          <div className="animate-slide-up">
            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold text-lg">Guest Sign Out</h2>
                <p className="text-sm text-muted-foreground">Enter your name to check out</p>
              </div>
              <form onSubmit={handleGuestCheckOut} className="p-4 space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Full Name *</label>
                  <Input
                    placeholder="Enter the name you signed in with"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="text-base py-3"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full teams-gradient text-primary-foreground border-0 text-lg py-6 rounded-xl touch-manipulation"
                >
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
    </div>
  );
}
