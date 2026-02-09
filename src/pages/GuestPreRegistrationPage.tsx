import { useState } from 'react';
import {
  QrCode,
  UserPlus,
  Copy,
  Share2,
  Calendar,
  Clock,
  RotateCcw,
  Zap,
  Infinity,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import EmployeeSearch from '@/components/EmployeeSearch';
import QrCodeDisplay from '@/components/QrCodeDisplay';
import {
  guestRegistrations,
  generateQrCode,
  getQrTypeLabel,
  getQrTypeDescription,
  type QrCodeType,
  type GuestPreRegistration,
} from '@/lib/guest-registration';
import { employees } from '@/lib/mock-data';
import { toast } from 'sonner';

const qrTypes: { value: QrCodeType; icon: typeof Zap }[] = [
  { value: 'one-time', icon: Zap },
  { value: 'short-term', icon: Calendar },
  { value: 'continuous', icon: Infinity },
];

const purposeOptions = [
  { value: 'meeting', label: 'Meeting' },
  { value: 'interview', label: 'Interview' },
  { value: 'delivery', label: 'Delivery / Pickup' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'other', label: 'Other' },
];

export default function GuestPreRegistrationPage() {
  const [tab, setTab] = useState<'register' | 'manage'>('register');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestCompany, setGuestCompany] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [purpose, setPurpose] = useState('meeting');
  const [hostId, setHostId] = useState('');
  const [hostName, setHostName] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitEndDate, setVisitEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [qrType, setQrType] = useState<QrCodeType>('one-time');
  const [generatedReg, setGeneratedReg] = useState<GuestPreRegistration | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const code = generateQrCode();
    const reg: GuestPreRegistration = {
      id: `gr-${Date.now()}`,
      guestName,
      guestEmail: guestEmail || undefined,
      guestCompany: guestCompany || undefined,
      guestPhone: guestPhone || undefined,
      purpose,
      hostEmployeeId: hostId,
      hostEmployeeName: hostName,
      visitDate,
      visitEndDate: visitEndDate || undefined,
      notes: notes || undefined,
      qrCode: code,
      qrType,
      usesRemaining: qrType === 'one-time' ? 1 : undefined,
      status: 'active',
      createdAt: new Date().toISOString(),
      createdBy: 'EMP001', // current user
    };
    setGeneratedReg(reg);
    toast.success('QR code generated! Share it with your guest.');
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard!');
  };

  const resetForm = () => {
    setGuestName('');
    setGuestEmail('');
    setGuestCompany('');
    setGuestPhone('');
    setPurpose('meeting');
    setHostId('');
    setHostName('');
    setVisitDate('');
    setVisitEndDate('');
    setNotes('');
    setQrType('one-time');
    setGeneratedReg(null);
  };

  const allRegistrations = [...guestRegistrations];

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Guest Pre-Registration</h1>
          <p className="text-muted-foreground text-sm mt-1">Register expected guests and generate QR codes for fast kiosk check-in</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted/50 rounded-lg p-1 w-fit">
          <button
            onClick={() => setTab('register')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              tab === 'register' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserPlus className="w-4 h-4 inline mr-1.5" />
            Register Guest
          </button>
          <button
            onClick={() => setTab('manage')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              tab === 'manage' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <QrCode className="w-4 h-4 inline mr-1.5" />
            My QR Codes ({allRegistrations.length})
          </button>
        </div>

        {tab === 'register' && !generatedReg && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Registration Form */}
            <div className="lg:col-span-2 teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold">Guest Details</h2>
              </div>
              <form onSubmit={handleGenerate} className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Guest Name *</label>
                    <Input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Full name" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Guest Email</label>
                    <Input type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} placeholder="email@example.com" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Company</label>
                    <Input value={guestCompany} onChange={(e) => setGuestCompany(e.target.value)} placeholder="Company name" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Phone</label>
                    <Input type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} placeholder="Phone number" />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">Purpose of Visit *</label>
                  <div className="flex flex-wrap gap-2">
                    {purposeOptions.map(p => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPurpose(p.value)}
                        className={`px-3 py-1.5 rounded-lg border text-sm transition-all ${
                          purpose === p.value ? 'border-primary bg-accent text-accent-foreground' : 'border-border hover:bg-muted/30'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">Host Employee *</label>
                  <EmployeeSearch
                    value={hostId}
                    onChange={(id, name) => { setHostId(id); setHostName(name); }}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Visit Date *</label>
                    <Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} required />
                  </div>
                  {(qrType === 'short-term' || qrType === 'continuous') && (
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">End Date</label>
                      <Input type="date" value={visitEndDate} onChange={(e) => setVisitEndDate(e.target.value)} />
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">Notes</label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional information..." rows={2} />
                </div>

                <Button type="submit" className="w-full teams-gradient text-primary-foreground border-0">
                  <QrCode className="w-4 h-4 mr-2" /> Generate QR Code
                </Button>
              </form>
            </div>

            {/* QR Type Selector */}
            <div className="space-y-4">
              <div className="teams-card">
                <div className="p-4 border-b">
                  <h2 className="font-semibold">QR Code Type</h2>
                </div>
                <div className="p-3 space-y-2">
                  {qrTypes.map(t => (
                    <button
                      key={t.value}
                      onClick={() => setQrType(t.value)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        qrType === t.value ? 'border-primary bg-accent' : 'border-border hover:bg-muted/30'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <t.icon className={`w-4 h-4 ${qrType === t.value ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className="text-sm font-medium">{getQrTypeLabel(t.value)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 ml-6.5">{getQrTypeDescription(t.value)}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Success - Show generated QR */}
        {tab === 'register' && generatedReg && (
          <div className="teams-card max-w-lg mx-auto">
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-xl font-bold">QR Code Generated!</h2>
              <p className="text-sm text-muted-foreground">Share this with {generatedReg.guestName} for fast kiosk check-in</p>

              <QrCodeDisplay code={generatedReg.qrCode} size="lg" />

              <div className="flex items-center justify-center gap-2">
                <span className="text-xs px-2 py-1 rounded-full bg-accent text-accent-foreground font-medium">
                  {getQrTypeLabel(generatedReg.qrType)}
                </span>
                <span className="text-xs text-muted-foreground">· Visit: {generatedReg.visitDate}</span>
              </div>

              <div className="flex gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => handleCopy(generatedReg.qrCode)}>
                  <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy Code
                </Button>
                <Button variant="outline" size="sm" onClick={() => toast.info('Share functionality would open native share dialog')}>
                  <Share2 className="w-3.5 h-3.5 mr-1.5" /> Share
                </Button>
              </div>

              <Button variant="ghost" onClick={resetForm} className="w-full mt-2">
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Register Another Guest
              </Button>
            </div>
          </div>
        )}

        {/* Manage tab */}
        {tab === 'manage' && (
          <div className="space-y-3">
            {allRegistrations.map(reg => (
              <div key={reg.id} className="teams-card">
                <div className="p-4 flex items-center gap-4">
                  <QrCodeDisplay code={reg.qrCode} size="sm" showCode={false} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold">{reg.guestName}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        reg.status === 'active' ? 'bg-success/10 text-success' :
                        reg.status === 'used' ? 'bg-muted text-muted-foreground' :
                        reg.status === 'expired' ? 'bg-warning/10 text-warning' :
                        'bg-destructive/10 text-destructive'
                      }`}>
                        {reg.status}
                      </span>
                    </div>
                    {reg.guestCompany && <p className="text-xs text-muted-foreground">{reg.guestCompany}</p>}
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {reg.visitDate}
                        {reg.visitEndDate && ` — ${reg.visitEndDate}`}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-accent text-accent-foreground text-[10px] font-medium">
                        {getQrTypeLabel(reg.qrType)}
                      </span>
                      <span>Host: {reg.hostEmployeeName}</span>
                    </div>
                    <p className="font-mono text-xs mt-1 text-foreground/70">{reg.qrCode}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => handleCopy(reg.qrCode)}>
                      <Copy className="w-3 h-3" />
                    </Button>
                    {reg.status === 'active' && (
                      <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => toast.info('Registration cancelled')}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
