import { useState, useMemo } from 'react';
import {
  Clock,
  CalendarDays,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Timer,
  TrendingUp,
  Download,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/StatusBadge';
import { attendanceRecords } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function EmployeeAttendancePage() {
  const [activeTab, setActiveTab] = useState<'today' | 'history'>('today');
  const [startDate, setStartDate] = useState('2026-01-27');
  const [endDate, setEndDate] = useState('2026-02-07');

  // Current employee records (mock: Sarah Johnson - EMP001)
  const myRecords = attendanceRecords.filter((r) => r.employeeId === 'EMP001');

  const filteredRecords = useMemo(() => {
    return myRecords
      .filter((r) => r.date >= startDate && r.date <= endDate)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [startDate, endDate]);

  // Summary stats
  const stats = useMemo(() => {
    const total = filteredRecords.length;
    const present = filteredRecords.filter((r) => r.status === 'present').length;
    const absent = filteredRecords.filter((r) => r.status === 'absent').length;
    const late = filteredRecords.filter((r) => r.status === 'late').length;
    const onLeave = filteredRecords.filter((r) => r.status === 'on-leave').length;
    const halfDay = filteredRecords.filter((r) => r.status === 'half-day').length;
    const ratio = total > 0 ? Math.round(((present + halfDay * 0.5) / total) * 100) : 0;
    return { total, present, absent, late, onLeave, halfDay, ratio };
  }, [filteredRecords]);

  // Today's record
  const todayRecord = myRecords.find((r) => r.date === '2026-02-07');

  const summaryItems = [
    { label: 'Total Days', value: stats.total, color: 'text-foreground' },
    { label: 'Present', value: stats.present, color: 'text-success' },
    { label: 'Absent', value: stats.absent, color: 'text-destructive' },
    { label: 'Late', value: stats.late, color: 'text-warning' },
    { label: 'On Leave', value: stats.onLeave, color: 'text-info' },
    { label: 'Ratio', value: `${stats.ratio}%`, color: 'text-foreground' },
  ];

  const handleExport = () => {
    toast.success('Attendance report exported!');
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Attendance</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your daily attendance and history
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1.5" /> Export
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'today' | 'history')}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="today" className="gap-2">
              <Clock className="w-4 h-4" /> Today
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <CalendarDays className="w-4 h-4" /> History
            </TabsTrigger>
          </TabsList>

          {/* ── Today Tab ── */}
          <TabsContent value="today" className="mt-4 space-y-4">
            {todayRecord ? (
              <TodayView record={todayRecord} />
            ) : (
              <div className="teams-card p-8 text-center text-muted-foreground">
                No attendance recorded for today
              </div>
            )}
          </TabsContent>

          {/* ── History Tab ── */}
          <TabsContent value="history" className="mt-4 space-y-4">
            {/* Date range filters */}
            <div className="teams-card p-4">
              <div className="flex flex-wrap items-end gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    From
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-40"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    To
                  </label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-40"
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Showing <span className="font-semibold text-foreground">{filteredRecords.length}</span> records
                </div>
              </div>
            </div>

            {/* Summary stats bar */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {summaryItems.map((item) => (
                <div key={item.label} className="teams-card p-3 text-center">
                  <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>

            {/* Attendance table */}
            <div className="teams-card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Check In</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Check Out</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Duration</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-muted-foreground">
                          No records found for the selected period
                        </td>
                      </tr>
                    )}
                    {filteredRecords.map((record) => (
                      <tr
                        key={record.id}
                        className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                      >
                        <td className="p-3">
                          <div className="font-medium">{formatDate(record.date)}</div>
                          <div className="text-xs text-muted-foreground">{getDayName(record.date)}</div>
                        </td>
                        <td className="p-3">
                          {record.checkIn !== '-' ? (
                            <span className="text-success font-medium">{record.checkIn}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="p-3">
                          {record.checkOut !== '-' ? (
                            <span className="text-muted-foreground">{record.checkOut}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="p-3">
                          {record.duration !== '-' ? (
                            <span className="font-medium">{record.duration}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="p-3">
                          <StatusBadge status={record.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

/* ── Today's Attendance View ── */

function TodayView({ record }: { record: (typeof attendanceRecords)[number] }) {
  const isCheckedIn = record.checkIn !== '-';
  const isCheckedOut = record.checkOut !== '-';

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Current status card */}
      <div className="teams-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div
            className={`p-3 rounded-xl ${
              isCheckedIn ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
            }`}
          >
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">
              {isCheckedOut ? 'Day Complete' : isCheckedIn ? 'Currently Checked In' : 'Not Checked In'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {formatDate(record.date)} · {getDayName(record.date)}
            </p>
          </div>
          <div className="ml-auto">
            <StatusBadge status={record.status} />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <TimeBlock
            icon={CheckCircle2}
            label="Check In"
            value={record.checkIn}
            variant="success"
            active={isCheckedIn}
          />
          <TimeBlock
            icon={XCircle}
            label="Check Out"
            value={isCheckedOut ? record.checkOut : 'Pending'}
            variant={isCheckedOut ? 'default' : 'muted'}
            active={isCheckedOut}
          />
          <TimeBlock
            icon={Timer}
            label="Duration"
            value={record.duration !== '-' ? record.duration : 'In progress'}
            variant="info"
            active={record.duration !== '-'}
          />
          <TimeBlock
            icon={TrendingUp}
            label="Status"
            value={record.status === 'present' ? 'On Time' : record.status === 'late' ? 'Late' : record.status}
            variant={record.status === 'present' ? 'success' : record.status === 'late' ? 'warning' : 'default'}
            active
          />
        </div>
      </div>

      {/* Weekly snapshot */}
      <div className="teams-card p-5">
        <h3 className="font-semibold mb-3">This Week</h3>
        <div className="flex gap-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => {
            const statuses = ['present', 'present', 'late', 'half-day', 'present'];
            const status = i <= 4 ? statuses[i] : undefined;
            return (
              <div
                key={day}
                className={`flex-1 rounded-lg p-3 text-center transition-all ${
                  i === 4
                    ? 'ring-2 ring-primary bg-accent'
                    : 'bg-muted/30'
                }`}
              >
                <p className="text-xs text-muted-foreground mb-1">{day}</p>
                <div className="flex justify-center">
                  {status === 'present' && <CheckCircle2 className="w-5 h-5 text-success" />}
                  {status === 'late' && <AlertCircle className="w-5 h-5 text-warning" />}
                  {status === 'half-day' && <Clock className="w-5 h-5 text-warning" />}
                  {status === 'absent' && <XCircle className="w-5 h-5 text-destructive" />}
                  {!status && <div className="w-5 h-5 rounded-full bg-muted" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── Time Block ── */

function TimeBlock({
  icon: Icon,
  label,
  value,
  variant,
  active,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
  variant: 'success' | 'warning' | 'info' | 'default' | 'muted';
  active: boolean;
}) {
  const bgMap = {
    success: 'bg-success/10',
    warning: 'bg-warning/10',
    info: 'bg-info/10',
    default: 'bg-muted/30',
    muted: 'bg-muted/20',
  };

  return (
    <div className={`rounded-lg p-4 ${bgMap[variant]}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${active ? 'text-foreground' : 'text-muted-foreground'}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className={`text-lg font-semibold ${active ? '' : 'text-muted-foreground'}`}>{value}</p>
    </div>
  );
}

/* ── Helpers ── */

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getDayName(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}
