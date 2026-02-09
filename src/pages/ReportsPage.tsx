import { useState } from 'react';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { weeklyAttendance, monthlyAttendance, departmentBreakdown, checkInDistribution } from '@/lib/chart-data';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const COLORS = {
  present: 'hsl(142, 71%, 45%)',
  late: 'hsl(38, 92%, 50%)',
  absent: 'hsl(0, 72%, 51%)',
  onLeave: 'hsl(199, 89%, 48%)',
  primary: 'hsl(243, 40%, 52%)',
  area: 'hsl(243, 40%, 52%)',
};

const DEPARTMENTS = ['All Departments', 'Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Sales'];

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState<Date | undefined>(new Date(2026, 1, 1));
  const [dateTo, setDateTo] = useState<Date | undefined>(new Date(2026, 1, 8));
  const [department, setDepartment] = useState('All Departments');

  const filteredDeptData = department === 'All Departments'
    ? departmentBreakdown
    : departmentBreakdown.filter(d => d.department === department);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Attendance Reports</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Trends and analytics for attendance data
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-[150px] justify-start text-left text-sm font-normal", !dateFrom && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, "MMM d, yyyy") : "From"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus className="p-3 pointer-events-auto" />
              </PopoverContent>
            </Popover>
            <span className="text-muted-foreground text-sm">–</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-[150px] justify-start text-left text-sm font-normal", !dateTo && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, "MMM d, yyyy") : "To"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus className="p-3 pointer-events-auto" />
              </PopoverContent>
            </Popover>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger className="w-[170px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.map(d => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Attendance */}
          <div className="teams-card p-5">
            <h2 className="font-semibold mb-4">Weekly Attendance</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyAttendance} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(214, 20%, 90%)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="present" fill={COLORS.present} radius={[4, 4, 0, 0]} name="Present" />
                  <Bar dataKey="late" fill={COLORS.late} radius={[4, 4, 0, 0]} name="Late" />
                  <Bar dataKey="absent" fill={COLORS.absent} radius={[4, 4, 0, 0]} name="Absent" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Trend */}
          <div className="teams-card p-5">
            <h2 className="font-semibold mb-4">Monthly Attendance Rate</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyAttendance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[75, 100]} tick={{ fontSize: 12 }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(214, 20%, 90%)',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [`${value}%`, 'Rate']}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke={COLORS.primary}
                    fill={COLORS.area}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Breakdown */}
          <div className="teams-card p-5">
            <h2 className="font-semibold mb-4">Department Breakdown</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredDeptData} layout="vertical" barGap={1}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="department" type="category" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(214, 20%, 90%)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="present" stackId="a" fill={COLORS.present} name="Present" />
                  <Bar dataKey="late" stackId="a" fill={COLORS.late} name="Late" />
                  <Bar dataKey="absent" stackId="a" fill={COLORS.absent} name="Absent" />
                  <Bar dataKey="onLeave" stackId="a" fill={COLORS.onLeave} name="On Leave" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Filtered department data info */}
          {department !== 'All Departments' && (
            <div className="lg:col-span-2 text-sm text-muted-foreground">
              Showing data filtered for: <span className="font-medium text-foreground">{department}</span>
              {dateFrom && dateTo && <> • {format(dateFrom, "MMM d")} – {format(dateTo, "MMM d, yyyy")}</>}
            </div>
          )}

          {/* Check-in Distribution */}
          <div className="teams-card p-5">
            <h2 className="font-semibold mb-4">Check-In Time Distribution</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={checkInDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(214, 20%, 90%)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill={COLORS.primary} radius={[4, 4, 0, 0]} name="Employees">
                    {checkInDistribution.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={
                          entry.time >= '9:00'
                            ? COLORS.late
                            : COLORS.primary
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
