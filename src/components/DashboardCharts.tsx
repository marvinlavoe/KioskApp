import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { weeklyAttendance, monthlyAttendance, checkInDistribution } from '@/lib/chart-data';
import { employees } from '@/lib/mock-data';

const COLORS = ['hsl(142, 71%, 45%)', 'hsl(7, 64%, 49%)', 'hsl(38, 92%, 50%)', 'hsl(235, 72%, 70%)'];

const statusData = [
  { name: 'Present', value: employees.filter((e) => e.status === 'checked-in').length },
  { name: 'Absent', value: employees.filter((e) => e.status === 'absent').length },
  { name: 'Late', value: 2 },
  { name: 'On Leave', value: employees.filter((e) => e.status === 'on-leave').length },
];

export function WeeklyAttendanceChart() {
  return (
    <div className="teams-card">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Weekly Attendance</h3>
      </div>
      <div className="p-4 h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyAttendance} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="present" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="late" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="absent" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MonthlyTrendChart() {
  return (
    <div className="teams-card">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Monthly Attendance Rate</h3>
      </div>
      <div className="p-4 h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyAttendance}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis domain={[80, 100]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Line type="monotone" dataKey="rate" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(var(--primary))' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatusPieChart() {
  return (
    <div className="teams-card">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Today's Status</h3>
      </div>
      <div className="p-4 h-[250px] flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
              labelLine={false}
            >
              {statusData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CheckInDistributionChart() {
  return (
    <div className="teams-card">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Check-In Distribution</h3>
      </div>
      <div className="p-4 h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={checkInDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="count" fill="hsl(var(--info))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
