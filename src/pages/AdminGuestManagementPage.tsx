import { useMemo, useState } from 'react';
import {
  UserPlus,
  Search,
  Download,
  Eye,
  X,
  Building2,
  Clock,
  Users,
  Briefcase,
  TrendingUp,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Copy,
  Share2,
  Calendar,
  Zap,
  Infinity,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { activityLog, type ActivityLogEntry } from '@/lib/activity-data';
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
import { toast } from 'sonner';

// Extract only guest entries
const guestEntries = activityLog.filter((e) => e.personType === 'guest');

// Build unique guest visit records (pair check-in with check-out)
interface GuestVisit {
  id: string;
  guestName: string;
  company: string;
  purpose: string;
  hostName: string;
  hostDepartment: string;
  checkInTime: string;
  checkOutTime: string | null;
  date: string;
  notes?: string;
  isActive: boolean;
}

function buildVisits(): GuestVisit[] {
  const checkIns = guestEntries.filter((e) => e.type === 'guest-check-in');
  const checkOuts = guestEntries.filter((e) => e.type === 'guest-check-out');

  return checkIns.map((ci) => {
    const co = checkOuts.find(
      (o) => o.personName === ci.personName && o.date === ci.date
    );
    return {
      id: ci.id,
      guestName: ci.personName,
      company: ci.guestCompany || '—',
      purpose: ci.guestPurpose || '—',
      hostName: ci.hostEmployeeName || '—',
      hostDepartment: ci.hostDepartment || '—',
      checkInTime: ci.timestamp,
      checkOutTime: co?.timestamp || null,
      date: ci.date,
      notes: ci.notes,
      isActive: !co,
    };
  });
}

const purposeIcons: Record<string, typeof Users> = {
  Meeting: Users,
  Interview: Briefcase,
  Delivery: Building2,
  Maintenance: Building2,
  Other: UserPlus,
};

const departments = ['All', 'Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Sales'];

export default function AdminGuestManagementPage() {
  const visits = useMemo(() => buildVisits(), []);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedVisit, setSelectedVisit] = useState<GuestVisit | null>(null);

  const activeVisitors = visits.filter((v) => v.isActive);

  const filtered = useMemo(() => {
    return visits.filter((v) => {
      if (deptFilter !== 'All' && v.hostDepartment !== deptFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          v.guestName.toLowerCase().includes(q) ||
          v.company.toLowerCase().includes(q) ||
          v.hostName.toLowerCase().includes(q) ||
          v.purpose.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [visits, search, deptFilter]);

  // Analytics
  const stats = useMemo(() => {
    const today = visits.filter((v) => v.date === '2026-02-08');
    const purposes: Record<string, number> = {};
    const depts: Record<string, number> = {};
    visits.forEach((v) => {
      purposes[v.purpose] = (purposes[v.purpose] || 0) + 1;
      depts[v.hostDepartment] = (depts[v.hostDepartment] || 0) + 1;
    });
    const topPurpose = Object.entries(purposes).sort((a, b) => b[1] - a[1])[0];
    const topDept = Object.entries(depts).sort((a, b) => b[1] - a[1])[0];
    return {
      totalVisits: visits.length,
      activeNow: activeVisitors.length,
      todayVisits: today.length,
      topPurpose: topPurpose ? topPurpose[0] : '—',
      topDept: topDept ? topDept[0] : '—',
      avgPerDay: (visits.length / 2).toFixed(1), // mock: 2 days of data
    };
  }, [visits]);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Guest Management</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track visitors, manage active guests, and view analytics
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => toast.success('Guest report exported!')}>
            <Download className="w-4 h-4 mr-1.5" /> Export
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Active Now', value: stats.activeNow, color: 'text-success', bg: 'bg-success/10', icon: CheckCircle2 },
            { label: 'Today', value: stats.todayVisits, color: 'text-primary', bg: 'bg-accent', icon: CalendarDays },
            { label: 'Total Visits', value: stats.totalVisits, color: 'text-foreground', bg: 'bg-muted/40', icon: Users },
            { label: 'Avg/Day', value: stats.avgPerDay, color: 'text-info', bg: 'bg-info/10', icon: TrendingUp },
            { label: 'Top Purpose', value: stats.topPurpose, color: 'text-warning', bg: 'bg-warning/10', icon: Briefcase },
            { label: 'Top Dept', value: stats.topDept, color: 'text-primary', bg: 'bg-accent', icon: Building2 },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 text-center ${s.bg}`}>
              <s.icon className={`w-5 h-5 mx-auto mb-1.5 ${s.color}`} />
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="active">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="active">
              Active ({activeVisitors.length})
            </TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="pre-register">Pre-Register</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* ── Active Visitors ── */}
          <TabsContent value="active" className="mt-4 space-y-3">
            {activeVisitors.length === 0 ? (
              <div className="teams-card p-8 text-center text-muted-foreground">
                No active visitors at the moment
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeVisitors.map((visit) => {
                  const PurposeIcon = purposeIcons[visit.purpose] || UserPlus;
                  return (
                    <div key={visit.id} className="teams-card p-4 border-l-4 border-l-success">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-sm font-semibold text-accent-foreground">
                            {visit.guestName.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-semibold">{visit.guestName}</p>
                            <p className="text-xs text-muted-foreground">{visit.company}</p>
                          </div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success font-medium flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                          Active
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="p-2 rounded-md bg-muted/30">
                          <p className="text-xs text-muted-foreground">Purpose</p>
                          <p className="font-medium flex items-center gap-1 mt-0.5">
                            <PurposeIcon className="w-3.5 h-3.5" /> {visit.purpose}
                          </p>
                        </div>
                        <div className="p-2 rounded-md bg-muted/30">
                          <p className="text-xs text-muted-foreground">Checked In</p>
                          <p className="font-medium mt-0.5">{visit.checkInTime}</p>
                        </div>
                        <div className="p-2 rounded-md bg-muted/30">
                          <p className="text-xs text-muted-foreground">Host</p>
                          <p className="font-medium mt-0.5">{visit.hostName}</p>
                        </div>
                        <div className="p-2 rounded-md bg-muted/30">
                          <p className="text-xs text-muted-foreground">Department</p>
                          <p className="font-medium mt-0.5">{visit.hostDepartment}</p>
                        </div>
                      </div>
                      {visit.notes && (
                        <p className="text-xs text-muted-foreground mt-2 italic">"{visit.notes}"</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── Visit History ── */}
          <TabsContent value="history" className="mt-4 space-y-4">
            <div className="teams-card p-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[200px]">
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Guest, company, host..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
                  <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-md border bg-background px-3 py-2 text-sm">
                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="teams-card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Guest</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Company</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Purpose</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Host</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Check In</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Check Out</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                      <th className="p-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((visit) => (
                      <tr key={visit.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-[10px] font-semibold text-accent-foreground shrink-0">
                              {visit.guestName.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <span className="font-medium">{visit.guestName}</span>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground">{visit.company}</td>
                        <td className="p-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-muted">{visit.purpose}</span>
                        </td>
                        <td className="p-3">
                          <div>
                            <p className="font-medium">{visit.hostName}</p>
                            <p className="text-xs text-muted-foreground">{visit.hostDepartment}</p>
                          </div>
                        </td>
                        <td className="p-3">
                          <div>
                            <p className="font-medium text-success">{visit.checkInTime}</p>
                            <p className="text-xs text-muted-foreground">{visit.date}</p>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {visit.checkOutTime || '—'}
                        </td>
                        <td className="p-3">
                          {visit.isActive ? (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success font-medium">Active</span>
                          ) : (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">Completed</span>
                          )}
                        </td>
                        <td className="p-3">
                          <button onClick={() => setSelectedVisit(visit)} className="p-1.5 rounded-md hover:bg-muted transition-colors">
                            <Eye className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ── Pre-Registration ── */}
          <TabsContent value="pre-register" className="mt-4">
            <AdminPreRegistrationTab />
          </TabsContent>

          {/* ── Analytics ── */}
          <TabsContent value="analytics" className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* By Purpose */}
              <div className="teams-card p-5">
                <h3 className="font-semibold mb-4">Visits by Purpose</h3>
                {(() => {
                  const purposes: Record<string, number> = {};
                  visits.forEach((v) => { purposes[v.purpose] = (purposes[v.purpose] || 0) + 1; });
                  const total = visits.length;
                  return Object.entries(purposes)
                    .sort((a, b) => b[1] - a[1])
                    .map(([purpose, count]) => {
                      const PIcon = purposeIcons[purpose] || UserPlus;
                      return (
                        <div key={purpose} className="mb-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm flex items-center gap-1.5">
                              <PIcon className="w-3.5 h-3.5 text-muted-foreground" /> {purpose}
                            </span>
                            <span className="text-sm font-semibold">{count} <span className="text-muted-foreground font-normal">({Math.round((count / total) * 100)}%)</span></span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div className="bg-primary rounded-full h-2 transition-all" style={{ width: `${(count / total) * 100}%` }} />
                          </div>
                        </div>
                      );
                    });
                })()}
              </div>

              {/* By Department */}
              <div className="teams-card p-5">
                <h3 className="font-semibold mb-4">Visits by Department</h3>
                {(() => {
                  const depts: Record<string, number> = {};
                  visits.forEach((v) => { depts[v.hostDepartment] = (depts[v.hostDepartment] || 0) + 1; });
                  const total = visits.length;
                  return Object.entries(depts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([dept, count]) => (
                      <div key={dept} className="mb-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-muted-foreground" /> {dept}
                          </span>
                          <span className="text-sm font-semibold">{count} <span className="text-muted-foreground font-normal">({Math.round((count / total) * 100)}%)</span></span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-info rounded-full h-2 transition-all" style={{ width: `${(count / total) * 100}%` }} />
                        </div>
                      </div>
                    ));
                })()}
              </div>

              {/* Recent frequent visitors */}
              <div className="teams-card p-5 sm:col-span-2">
                <h3 className="font-semibold mb-4">Frequent Visitors</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(() => {
                    const guestCounts: Record<string, { count: number; company: string; lastVisit: string }> = {};
                    visits.forEach((v) => {
                      if (!guestCounts[v.guestName]) {
                        guestCounts[v.guestName] = { count: 0, company: v.company, lastVisit: v.date };
                      }
                      guestCounts[v.guestName].count++;
                      if (v.date > guestCounts[v.guestName].lastVisit) {
                        guestCounts[v.guestName].lastVisit = v.date;
                      }
                    });
                    return Object.entries(guestCounts)
                      .sort((a, b) => b[1].count - a[1].count)
                      .slice(0, 6)
                      .map(([name, data]) => (
                        <div key={name} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                          <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-xs font-semibold text-accent-foreground shrink-0">
                            {name.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{name}</p>
                            <p className="text-xs text-muted-foreground">{data.company} · {data.count} visit{data.count > 1 ? 's' : ''}</p>
                          </div>
                        </div>
                      ));
                  })()}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Detail Slide-out */}
      {selectedVisit && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-foreground/20" onClick={() => setSelectedVisit(null)} />
          <div className="relative w-full max-w-md bg-card border-l shadow-xl overflow-y-auto animate-slide-up">
            <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-card z-10">
              <h2 className="font-semibold">Visit Details</h2>
              <button onClick={() => setSelectedVisit(null)} className="p-1.5 rounded-md hover:bg-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-sm font-semibold text-accent-foreground">
                  {selectedVisit.guestName.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <p className="font-semibold text-lg">{selectedVisit.guestName}</p>
                  <p className="text-sm text-muted-foreground">{selectedVisit.company}</p>
                </div>
              </div>
              <div className="space-y-3">
                <DetailRow label="Date" value={selectedVisit.date} />
                <DetailRow label="Check In" value={selectedVisit.checkInTime} />
                <DetailRow label="Check Out" value={selectedVisit.checkOutTime || 'Still on premises'} />
                <DetailRow label="Status" value={selectedVisit.isActive ? '🟢 Active' : '✅ Completed'} />
                <DetailRow label="Purpose" value={selectedVisit.purpose} />
                <DetailRow label="Host" value={selectedVisit.hostName} />
                <DetailRow label="Department" value={selectedVisit.hostDepartment} />
                {selectedVisit.notes && <DetailRow label="Notes" value={selectedVisit.notes} />}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-border/50">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[60%]">{value}</span>
    </div>
  );
}

// ── Admin Pre-Registration Tab ──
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

function AdminPreRegistrationTab() {
  const [view, setView] = useState<'list' | 'form' | 'success'>('list');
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

  const allRegistrations = [...guestRegistrations];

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
      createdBy: 'ADMIN',
    };
    setGeneratedReg(reg);
    setView('success');
    toast.success('QR code generated for guest!');
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied!');
  };

  const resetForm = () => {
    setGuestName(''); setGuestEmail(''); setGuestCompany(''); setGuestPhone('');
    setPurpose('meeting'); setHostId(''); setHostName('');
    setVisitDate(''); setVisitEndDate(''); setNotes('');
    setQrType('one-time'); setGeneratedReg(null); setView('list');
  };

  if (view === 'success' && generatedReg) {
    return (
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
            <Button variant="outline" size="sm" onClick={() => toast.info('Share dialog would open')}>
              <Share2 className="w-3.5 h-3.5 mr-1.5" /> Share
            </Button>
          </div>
          <Button variant="ghost" onClick={resetForm} className="w-full mt-2">
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Register Another Guest
          </Button>
        </div>
      </div>
    );
  }

  if (view === 'form') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 teams-card">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold">Guest Details</h2>
            <Button variant="ghost" size="sm" onClick={() => setView('list')}>Cancel</Button>
          </div>
          <form onSubmit={handleGenerate} className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Guest Name *</label>
                <Input value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Full name" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Guest Email</label>
                <Input type="email" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} placeholder="email@example.com" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Company</label>
                <Input value={guestCompany} onChange={e => setGuestCompany(e.target.value)} placeholder="Company name" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Phone</label>
                <Input type="tel" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} placeholder="Phone number" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Purpose of Visit *</label>
              <div className="flex flex-wrap gap-2">
                {purposeOptions.map(p => (
                  <button key={p.value} type="button" onClick={() => setPurpose(p.value)}
                    className={`px-3 py-1.5 rounded-lg border text-sm transition-all ${
                      purpose === p.value ? 'border-primary bg-accent text-accent-foreground' : 'border-border hover:bg-muted/30'
                    }`}
                  >{p.label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Host Employee *</label>
              <EmployeeSearch value={hostId} onChange={(id, name) => { setHostId(id); setHostName(name); }} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Visit Date *</label>
                <Input type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)} required />
              </div>
              {(qrType === 'short-term' || qrType === 'continuous') && (
                <div>
                  <label className="text-sm font-medium mb-1.5 block">End Date</label>
                  <Input type="date" value={visitEndDate} onChange={e => setVisitEndDate(e.target.value)} />
                </div>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Notes</label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional information..." rows={2} />
            </div>
            <Button type="submit" className="w-full teams-gradient text-primary-foreground border-0">
              <QrCode className="w-4 h-4 mr-2" /> Generate QR Code
            </Button>
          </form>
        </div>
        <div className="space-y-4">
          <div className="teams-card">
            <div className="p-4 border-b"><h2 className="font-semibold">QR Code Type</h2></div>
            <div className="p-3 space-y-2">
              {qrTypes.map(t => (
                <button key={t.value} onClick={() => setQrType(t.value)}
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
    );
  }

  // List view
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{allRegistrations.length} pre-registrations</p>
        <Button onClick={() => setView('form')} className="teams-gradient text-primary-foreground border-0">
          <UserPlus className="w-4 h-4 mr-1.5" /> Pre-Register Guest
        </Button>
      </div>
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
                  }`}>{reg.status}</span>
                </div>
                {reg.guestCompany && <p className="text-xs text-muted-foreground">{reg.guestCompany}</p>}
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {reg.visitDate}{reg.visitEndDate && ` — ${reg.visitEndDate}`}</span>
                  <span className="px-1.5 py-0.5 rounded bg-accent text-accent-foreground text-[10px] font-medium">{getQrTypeLabel(reg.qrType)}</span>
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
    </div>
  );
}
