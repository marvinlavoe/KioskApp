import { useState } from 'react';
import {
  Monitor,
  QrCode,
  ScanFace,
  Keyboard,
  Save,
  Plus,
  MapPin,
  Wifi,
  WifiOff,
  Wrench,
  Trash2,
  Edit,
  X,
  DoorOpen,
  UserPlus,
  Fingerprint,
  Laptop,
  Smartphone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import {
  accessPoints as initialAccessPoints,
  getAccessPointTypeLabel,
  getStatusColor,
  type AccessPoint,
} from '@/lib/kiosk-data';

type EditingAP = AccessPoint | null;

export default function KioskConfigPage() {
  const [accessPointsList, setAccessPointsList] = useState<AccessPoint[]>(initialAccessPoints);
  const [editing, setEditing] = useState<EditingAP>(null);
  const [isNew, setIsNew] = useState(false);

  const statusIcons = {
    online: Wifi,
    offline: WifiOff,
    maintenance: Wrench,
  };

  const typeIcons = {
    kiosk: Monitor,
    turnstile: DoorOpen,
    gate: DoorOpen,
    'biometric-terminal': Fingerprint,
    'desktop-client': Laptop,
    'mobile-reader': Smartphone,
  };

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `ap-${Date.now()}`,
      name: '',
      location: '',
      type: 'kiosk',
      status: 'online',
      enableQr: true,
      enableFace: true,
      enablePin: true,
      enableGuestFlow: true,
      autoResetSeconds: 3,
      pinLength: 4,
      showClock: true,
      welcomeMessage: 'Welcome to MYDE Ghana',
      lastHeartbeat: new Date().toISOString(),
      createdAt: new Date().toISOString().split('T')[0],
    });
  };

  const openEdit = (ap: AccessPoint) => {
    setIsNew(false);
    setEditing({ ...ap });
  };

  const handleSave = () => {
    if (!editing) return;
    if (!editing.name.trim()) {
      toast.error('Please enter a name for the access point.');
      return;
    }
    if (isNew) {
      setAccessPointsList(prev => [...prev, editing]);
      toast.success(`"${editing.name}" added successfully!`);
    } else {
      setAccessPointsList(prev => prev.map(ap => ap.id === editing.id ? editing : ap));
      toast.success(`"${editing.name}" updated!`);
    }
    setEditing(null);
    setIsNew(false);
  };

  const handleDelete = (id: string) => {
    setAccessPointsList(prev => prev.filter(ap => ap.id !== id));
    toast.success('Access point removed.');
  };

  const update = (key: keyof AccessPoint, value: unknown) => {
    if (!editing) return;
    setEditing({ ...editing, [key]: value } as AccessPoint);
  };

  const onlineCount = accessPointsList.filter(a => a.status === 'online').length;
  const totalCount = accessPointsList.length;

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Access Points</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Configure kiosks, turnstiles, gates, biometric terminals, and other devices
            </p>
          </div>
          <Button onClick={openNew} className="teams-gradient text-primary-foreground border-0">
            <Plus className="w-4 h-4 mr-1.5" /> Add Access Point
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold">{totalCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total Points</p>
          </div>
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold text-success">{onlineCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Online</p>
          </div>
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold text-warning">
              {accessPointsList.filter(a => a.status === 'maintenance').length}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">Maintenance</p>
          </div>
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold text-destructive">
              {accessPointsList.filter(a => a.status === 'offline').length}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">Offline</p>
          </div>
        </div>

        {/* Access Points List */}
        <div className="space-y-3">
          {accessPointsList.map(ap => {
            const StatusIcon = statusIcons[ap.status];
            const TypeIcon = typeIcons[ap.type];
            const statusClasses = getStatusColor(ap.status);
            return (
              <div key={ap.id} className="teams-card p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shrink-0">
                      <TypeIcon className="w-6 h-6 text-accent-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold">{ap.name}</h3>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusClasses}`}>
                          {ap.status}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                          {getAccessPointTypeLabel(ap.type)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {ap.location}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {ap.enableQr && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground flex items-center gap-1">
                            <QrCode className="w-3 h-3" /> QR
                          </span>
                        )}
                        {ap.enableFace && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground flex items-center gap-1">
                            <ScanFace className="w-3 h-3" /> Face ID
                          </span>
                        )}
                        {ap.enablePin && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground flex items-center gap-1">
                            <Keyboard className="w-3 h-3" /> PIN
                          </span>
                        )}
                        {ap.enableGuestFlow && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground flex items-center gap-1">
                            <UserPlus className="w-3 h-3" /> Guest
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => openEdit(ap)}>
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(ap.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit / Add Slide-out */}
      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-foreground/20" onClick={() => { setEditing(null); setIsNew(false); }} />
          <div className="relative w-full max-w-lg bg-card border-l shadow-xl overflow-y-auto animate-slide-up">
            <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-card z-10">
              <h2 className="font-semibold">{isNew ? 'Add Access Point' : 'Edit Access Point'}</h2>
              <button onClick={() => { setEditing(null); setIsNew(false); }} className="p-1.5 rounded-md hover:bg-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-5">
              {/* General */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">General</h3>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Name *</label>
                  <Input value={editing.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Main Lobby Kiosk" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Location</label>
                  <Input value={editing.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Ground Floor, East Wing" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Type</label>
                  <div className="flex flex-wrap gap-2">
                    {(['kiosk', 'turnstile', 'gate', 'biometric-terminal', 'desktop-client', 'mobile-reader'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => update('type', t)}
                        className={`px-3 py-1.5 rounded-lg border text-sm transition-all ${
                          editing.type === t ? 'border-primary bg-accent text-accent-foreground' : 'border-border hover:bg-muted/30'
                        }`}
                      >
                        {getAccessPointTypeLabel(t)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Welcome Message</label>
                  <Input value={editing.welcomeMessage} onChange={e => update('welcomeMessage', e.target.value)} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Show Clock</p>
                    <p className="text-xs text-muted-foreground">Display time on screen</p>
                  </div>
                  <Switch checked={editing.showClock} onCheckedChange={v => update('showClock', v)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Auto-Reset Timer (s)</label>
                  <Input type="number" min={1} max={30} value={editing.autoResetSeconds} onChange={e => update('autoResetSeconds', Number(e.target.value))} className="w-24" />
                </div>
              </div>

              {/* Auth Methods */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Authentication</h3>
                {([
                  { key: 'enableQr' as const, icon: QrCode, label: 'QR Code Scanning', desc: 'Scan QR codes to check in' },
                  { key: 'enableFace' as const, icon: ScanFace, label: 'Facial Recognition', desc: 'Camera-based face ID' },
                  { key: 'enablePin' as const, icon: Keyboard, label: 'PIN Entry', desc: 'Numeric PIN input' },
                  { key: 'enableGuestFlow' as const, icon: UserPlus, label: 'Guest Flow', desc: 'Allow guest sign-in/out' },
                ]).map(m => (
                  <div key={m.key} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
                        <m.icon className="w-4 h-4 text-accent-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{m.label}</p>
                        <p className="text-xs text-muted-foreground">{m.desc}</p>
                      </div>
                    </div>
                    <Switch checked={editing[m.key]} onCheckedChange={v => update(m.key, v)} />
                  </div>
                ))}
                {editing.enablePin && (
                  <div className="pl-12">
                    <label className="text-sm font-medium mb-1.5 block">PIN Length</label>
                    <Input type="number" min={4} max={6} value={editing.pinLength} onChange={e => update('pinLength', Number(e.target.value))} className="w-24" />
                  </div>
                )}
              </div>

              <Button onClick={handleSave} size="lg" className="w-full teams-gradient text-primary-foreground border-0">
                <Save className="w-4 h-4 mr-2" /> {isNew ? 'Add Access Point' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
