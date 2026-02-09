import { useState, useMemo } from 'react';
import {
  LogIn,
  LogOut,
  UserPlus,
  User,
  Wifi,
  Building2,
  Search,
  Download,
  Filter,
  Eye,
  X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StatusBadge from '@/components/StatusBadge';
import { activityLog, type ActivityLogEntry, type ActivityType } from '@/lib/activity-data';
import { toast } from 'sonner';

const typeConfig: Record<ActivityType, { label: string; icon: typeof LogIn; color: string; bg: string }> = {
  'employee-check-in': { label: 'Check In', icon: LogIn, color: 'text-success', bg: 'bg-success/10' },
  'employee-check-out': { label: 'Check Out', icon: LogOut, color: 'text-info', bg: 'bg-info/10' },
  'guest-check-in': { label: 'Guest In', icon: UserPlus, color: 'text-primary', bg: 'bg-accent' },
  'guest-check-out': { label: 'Guest Out', icon: UserPlus, color: 'text-muted-foreground', bg: 'bg-muted' },
  'remote-check-in': { label: 'Remote In', icon: Wifi, color: 'text-warning', bg: 'bg-warning/10' },
  'remote-check-out': { label: 'Remote Out', icon: Wifi, color: 'text-muted-foreground', bg: 'bg-muted' },
};

const departments = ['All', 'Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Sales'];

export default function AdminActivityLogPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'employee' | 'guest'>('all');
  const [deptFilter, setDeptFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<ActivityLogEntry | null>(null);

  const filtered = useMemo(() => {
    return activityLog.filter((entry) => {
      if (typeFilter === 'employee' && entry.personType !== 'employee') return false;
      if (typeFilter === 'guest' && entry.personType !== 'guest') return false;
      if (deptFilter !== 'All') {
        const dept = entry.department || entry.hostDepartment;
        if (dept !== deptFilter) return false;
      }
      if (dateFilter && entry.date !== dateFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          entry.personName.toLowerCase().includes(q) ||
          entry.guestCompany?.toLowerCase().includes(q) ||
          entry.hostEmployeeName?.toLowerCase().includes(q) ||
          entry.notes?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, typeFilter, deptFilter, dateFilter]);

  const stats = useMemo(() => {
    const today = activityLog.filter((e) => e.date === '2026-02-08');
    return {
      totalToday: today.length,
      employeesIn: today.filter((e) => e.type === 'employee-check-in').length,
      guestsIn: today.filter((e) => e.type === 'guest-check-in').length,
      remoteIn: today.filter((e) => e.type === 'remote-check-in').length,
    };
  }, []);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Activity Log</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Complete record of all check-ins, check-outs, and guest visits
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => toast.success('Activity log exported!')}>
            <Download className="w-4 h-4 mr-1.5" /> Export
          </Button>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Today's Activity", value: stats.totalToday, color: 'text-foreground', bg: 'bg-muted/40' },
            { label: 'Employees In', value: stats.employeesIn, color: 'text-success', bg: 'bg-success/10' },
            { label: 'Guests In', value: stats.guestsIn, color: 'text-primary', bg: 'bg-accent' },
            { label: 'Remote In', value: stats.remoteIn, color: 'text-warning', bg: 'bg-warning/10' },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 text-center ${s.bg}`}>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="teams-card p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Name, company, notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | 'employee' | 'guest')}
                className="rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="all">All Types</option>
                <option value="employee">Employees Only</option>
                <option value="guest">Guests Only</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded-md border bg-background px-3 py-2 text-sm"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Date</label>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-40"
              />
            </div>
          </div>
        </div>

        {/* Log table */}
        <div className="teams-card">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold">
              {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-medium text-muted-foreground">Time</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Person</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Department</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Method</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Details</th>
                  <th className="text-left p-3 font-medium text-muted-foreground w-10"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => {
                  const cfg = typeConfig[entry.type];
                  return (
                    <tr key={entry.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="p-3">
                        <div className="font-medium">{entry.timestamp}</div>
                        <div className="text-xs text-muted-foreground">{entry.date}</div>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                          <cfg.icon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${
                            entry.personType === 'guest' ? 'bg-accent text-accent-foreground' : 'teams-gradient text-primary-foreground'
                          }`}>
                            {entry.personName.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-medium">{entry.personName}</p>
                            {entry.personType === 'guest' && entry.guestCompany && (
                              <p className="text-xs text-muted-foreground">{entry.guestCompany}</p>
                            )}
                            {entry.personType === 'employee' && entry.position && (
                              <p className="text-xs text-muted-foreground">{entry.position}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {entry.department || entry.hostDepartment || '—'}
                      </td>
                      <td className="p-3">
                        <span className="text-xs px-2 py-0.5 rounded bg-muted capitalize">{entry.method}</span>
                      </td>
                      <td className="p-3 text-muted-foreground text-xs max-w-[200px] truncate">
                        {entry.personType === 'guest' ? (
                          <>
                            {entry.guestPurpose}
                            {entry.hostEmployeeName ? ` · Host: ${entry.hostEmployeeName}` : ''}
                          </>
                        ) : entry.location ? (
                          `Remote: ${entry.location}`
                        ) : '—'}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedEntry(entry)}
                          className="p-1.5 rounded-md hover:bg-muted transition-colors"
                        >
                          <Eye className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {selectedEntry && (
        <DetailPanel entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
      )}
    </div>
  );
}

function DetailPanel({ entry, onClose }: { entry: ActivityLogEntry; onClose: () => void }) {
  const cfg = typeConfig[entry.type];
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-foreground/20" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card border-l shadow-xl overflow-y-auto animate-slide-up">
        <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-card z-10">
          <h2 className="font-semibold">Activity Details</h2>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-muted">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-5">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold ${
              entry.personType === 'guest' ? 'bg-accent text-accent-foreground' : 'teams-gradient text-primary-foreground'
            }`}>
              {entry.personName.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <p className="font-semibold text-lg">{entry.personName}</p>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                <cfg.icon className="w-3 h-3" /> {cfg.label}
              </span>
            </div>
          </div>

          {/* Details grid */}
          <div className="space-y-3">
            <DetailRow label="Date" value={entry.date} />
            <DetailRow label="Time" value={entry.timestamp} />
            <DetailRow label="Type" value={entry.personType === 'guest' ? 'Guest / Visitor' : 'Employee'} />
            <DetailRow label="Method" value={entry.method || '—'} />

            {entry.personType === 'employee' && (
              <>
                <DetailRow label="Employee ID" value={entry.employeeId || '—'} />
                <DetailRow label="Position" value={entry.position || '—'} />
                <DetailRow label="Department" value={entry.department || '—'} />
                {entry.location && <DetailRow label="Remote Location" value={entry.location} />}
              </>
            )}

            {entry.personType === 'guest' && (
              <>
                <DetailRow label="Company" value={entry.guestCompany || '—'} />
                <DetailRow label="Purpose" value={entry.guestPurpose || '—'} />
                <DetailRow label="Host" value={entry.hostEmployeeName || '—'} />
                <DetailRow label="Host Department" value={entry.hostDepartment || '—'} />
                {entry.notes && <DetailRow label="Notes" value={entry.notes} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-border/50">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[60%] capitalize">{value}</span>
    </div>
  );
}
