import { useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  CalendarOff,
  UserX,
  Clock,
  AlertTriangle,
  Home,
  TrendingUp,
  Building2,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import RealTimeDashboard from '@/components/RealTimeDashboard';
import { WeeklyAttendanceChart, MonthlyTrendChart, StatusPieChart, CheckInDistributionChart } from '@/components/DashboardCharts';
import { dashboardStats, employees, attendanceRecords } from '@/lib/mock-data';

const departments = ['All', 'Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Sales'];

export default function AdminDashboard() {
  const [deptFilter, setDeptFilter] = useState('All');

  const todayRecords = attendanceRecords.filter((r) => r.date === '2026-02-07');
  const filteredEmployees = deptFilter === 'All' ? employees : employees.filter((e) => e.department === deptFilter);
  const filteredRecords = deptFilter === 'All'
    ? todayRecords
    : todayRecords.filter((r) => {
        const emp = employees.find((e) => e.id === r.employeeId);
        return emp?.department === deptFilter;
      });

  const stats = useMemo(() => {
    const total = filteredEmployees.length;
    const present = filteredEmployees.filter((e) => e.status === 'checked-in').length;
    const checkedOut = filteredEmployees.filter((e) => e.status === 'checked-out').length;
    const onLeave = filteredEmployees.filter((e) => e.status === 'on-leave').length;
    const absent = filteredEmployees.filter((e) => e.status === 'absent').length;
    const late = filteredRecords.filter((r) => r.status === 'late').length;
    const remote = 2;
    const ratio = total > 0 ? Math.round(((present + checkedOut) / total) * 100) : 0;
    return { total, present, checkedOut, onLeave, absent, late, remote, ratio };
  }, [filteredEmployees, filteredRecords]);

  const summaryCards = [
    { label: 'Total', value: stats.total, icon: Users, color: 'text-foreground', bg: 'bg-muted/40' },
    { label: 'Present', value: stats.present, icon: UserCheck, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Absent', value: stats.absent, icon: UserX, color: 'text-destructive', bg: 'bg-destructive/10' },
    { label: 'Late', value: stats.late, icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'On Leave', value: stats.onLeave, icon: CalendarOff, color: 'text-info', bg: 'bg-info/10' },
    { label: 'Remote', value: stats.remote, icon: Home, color: 'text-primary', bg: 'bg-accent' },
    { label: 'Out', value: stats.checkedOut, icon: Clock, color: 'text-muted-foreground', bg: 'bg-muted/40' },
    { label: 'Ratio', value: `${stats.ratio}%`, icon: TrendingUp, color: 'text-foreground', bg: 'bg-muted/40' },
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
              Attendance overview · February 7, 2026
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-md border bg-background px-3 py-1.5 text-sm"
            >
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Stats - scrollable on small mobile */}
        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
          {summaryCards.map((card) => (
            <div key={card.label} className={`rounded-xl p-3 sm:p-4 text-center ${card.bg} transition-all`}>
              <card.icon className={`w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-1 ${card.color}`} />
              <p className={`text-lg sm:text-2xl font-bold ${card.color}`}>{card.value}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <WeeklyAttendanceChart />
          <MonthlyTrendChart />
          <StatusPieChart />
          <CheckInDistributionChart />
        </div>

        {/* Real-Time Dashboard */}
        <RealTimeDashboard />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Attendance Table */}
          <div className="lg:col-span-2 teams-card">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold text-sm sm:text-base">Today's Attendance</h2>
              <span className="text-xs text-muted-foreground">{filteredRecords.length} records</span>
            </div>

            {/* Mobile attendance cards */}
            <div className="md:hidden divide-y">
              {filteredRecords.map((record) => {
                const emp = employees.find((e) => e.id === record.employeeId);
                return (
                  <div key={record.id} className="p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full teams-gradient flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
                      {emp?.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{record.employeeName}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{record.checkIn !== '-' ? record.checkIn : '—'}</span>
                        <span>→</span>
                        <span>{record.checkOut !== '-' ? record.checkOut : '—'}</span>
                      </div>
                    </div>
                    <StatusBadge status={record.status} />
                  </div>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="overflow-x-auto hidden md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-medium text-muted-foreground">Employee</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Check In</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Check Out</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Duration</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => {
                    const emp = employees.find((e) => e.id === record.employeeId);
                    return (
                      <tr key={record.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full teams-gradient flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
                              {emp?.avatar}
                            </div>
                            <div>
                              <p className="font-medium">{record.employeeName}</p>
                              <p className="text-xs text-muted-foreground">{emp?.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          {record.checkIn !== '-' ? (
                            <span className="text-success font-medium">{record.checkIn}</span>
                          ) : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="p-3 text-muted-foreground">{record.checkOut !== '-' ? record.checkOut : '—'}</td>
                        <td className="p-3 text-muted-foreground">{record.duration !== '-' ? record.duration : '—'}</td>
                        <td className="p-3"><StatusBadge status={record.status} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Employee Status List */}
          <div className="teams-card">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold text-sm sm:text-base">Employee Status</h2>
              <span className="text-xs text-muted-foreground">{filteredEmployees.length}</span>
            </div>
            <div className="p-2 space-y-0.5 max-h-[400px] overflow-y-auto">
              {filteredEmployees.map((emp) => (
                <div key={emp.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/30 transition-colors">
                  <div className="w-8 h-8 rounded-full teams-gradient flex items-center justify-center text-xs font-semibold text-primary-foreground shrink-0">
                    {emp.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.position}</p>
                  </div>
                  <StatusBadge status={emp.status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Department breakdown */}
        <div className="teams-card">
          <div className="p-4 border-b">
            <h2 className="font-semibold text-sm sm:text-base">Department Breakdown</h2>
          </div>
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {departments.filter((d) => d !== 'All').map((dept) => {
              const deptEmps = employees.filter((e) => e.department === dept);
              const present = deptEmps.filter((e) => e.status === 'checked-in' || e.status === 'checked-out').length;
              return (
                <div key={dept} className="rounded-lg bg-muted/30 p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">{dept}</p>
                  <p className="text-lg font-bold">{present}<span className="text-muted-foreground font-normal text-sm">/{deptEmps.length}</span></p>
                  <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                    <div
                      className="bg-primary rounded-full h-1.5 transition-all"
                      style={{ width: `${deptEmps.length > 0 ? (present / deptEmps.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
