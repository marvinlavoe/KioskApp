import {
  CheckCircle2,
  CalendarDays,
  Clock,
  Wifi,
  FileText,
  AlertCircle,
  Home,
  TrendingUp,
} from 'lucide-react';
import StatsCard from '@/components/StatsCard';
import StatusBadge from '@/components/StatusBadge';

const leaveBalances = [
  { type: 'Annual', used: 9, total: 21, color: 'bg-primary' },
  { type: 'Sick', used: 2, total: 10, color: 'bg-warning' },
  { type: 'Personal', used: 1, total: 5, color: 'bg-info' },
  { type: 'Study', used: 0, total: 10, color: 'bg-accent-foreground' },
];

const pendingRequests = [
  { id: '1', type: 'Leave', title: 'Annual Leave', date: 'Feb 15 – Feb 20', status: 'pending' },
  { id: '2', type: 'Overtime', title: 'Project deadline overtime', date: 'Feb 12 – Feb 13', status: 'pending' },
  { id: '3', type: 'Expense', title: 'Conference registration', date: 'Mar 15', status: 'pending' },
];

export default function EmployeeDashboard() {
  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full teams-gradient flex items-center justify-center text-lg font-semibold text-primary-foreground">
            SJ
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Welcome, Sarah</h1>
            <p className="text-muted-foreground text-sm">Senior Developer · Engineering</p>
          </div>
          {/* Remote status indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-medium">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            In Office
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatsCard title="Today's Status" value="Checked In" icon={CheckCircle2} variant="success" trend="08:45 AM" />
          <StatsCard title="This Month" value="5 / 22" icon={CalendarDays} variant="info" trend="Days present" />
          <StatsCard title="Remote Days" value="3 / 3" icon={Wifi} variant="default" trend="Used this week" />
          <StatsCard title="Pending Requests" value="3" icon={FileText} variant="warning" trend="Awaiting approval" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Leave Balances */}
          <div className="teams-card">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2">
                <CalendarDays className="w-4 h-4" /> Leave Balances
              </h2>
              <span className="text-xs text-muted-foreground">2026</span>
            </div>
            <div className="p-4 space-y-4">
              {leaveBalances.map((leave) => {
                const remaining = leave.total - leave.used;
                const pct = (leave.used / leave.total) * 100;
                return (
                  <div key={leave.type}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium">{leave.type}</span>
                      <span className="text-sm">
                        <span className="font-semibold">{remaining}</span>
                        <span className="text-muted-foreground"> / {leave.total} days left</span>
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`${leave.color} rounded-full h-2 transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pending Requests */}
          <div className="teams-card">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Pending Requests
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning font-medium">
                {pendingRequests.length} pending
              </span>
            </div>
            <div className="divide-y">
              {pendingRequests.map((req) => (
                <div key={req.id} className="p-4 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 rounded bg-muted font-medium">{req.type}</span>
                        <p className="text-sm font-medium">{req.title}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{req.date}</p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Overview */}
        <div className="teams-card p-5">
          <h2 className="font-semibold mb-3">Quick Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <OverviewBlock icon={Clock} label="Last Check-In" value="Today, 08:45 AM" />
            <OverviewBlock icon={TrendingUp} label="This Week Hours" value="35h 20m" />
            <OverviewBlock icon={Home} label="Remote This Month" value="6 days" />
            <OverviewBlock icon={CalendarDays} label="Next Leave" value="Feb 15 – Feb 20" />
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewBlock({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-muted/30">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
