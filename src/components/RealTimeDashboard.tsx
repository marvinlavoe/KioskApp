import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  AlertTriangle,
  RefreshCw,
  Wifi,
  WifiOff,
  Bell,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { employees, attendanceRecords } from '@/lib/mock-data';
import { zkDevices, type ZKDeviceConfig } from '@/lib/zkteco-sdk';
import { toast } from 'sonner';

function useAutoRefresh(intervalMs: number) {
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, paused]);
  return { tick, paused, setPaused, refresh: () => setTick((t) => t + 1) };
}

function LiveCounter({ label, value, icon: Icon, color, animate }: {
  label: string; value: number | string; icon: React.ElementType; color: string; animate: boolean;
}) {
  return (
    <div className={`rounded-xl p-4 bg-card border text-center transition-all duration-300 ${animate ? 'scale-105 shadow-lg' : ''}`}>
      <Icon className={`w-5 h-5 mx-auto mb-1.5 ${color}`} />
      <p className={`text-3xl font-bold tabular-nums ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function DeviceSyncStatus({ device }: { device: ZKDeviceConfig }) {
  const isOnline = device.isConnected;
  const syncAge = device.lastSyncAt
    ? Math.round((Date.now() - new Date(device.lastSyncAt).getTime()) / 60000)
    : null;

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${isOnline ? 'bg-success animate-pulse' : 'bg-destructive'}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{device.model}</p>
        <p className="text-xs text-muted-foreground">{device.ipAddress}</p>
      </div>
      <div className="text-right shrink-0">
        {isOnline ? (
          <span className="flex items-center gap-1 text-xs text-success">
            <Wifi className="w-3 h-3" /> Online
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs text-destructive">
            <WifiOff className="w-3 h-3" /> Offline
          </span>
        )}
        {syncAge !== null && (
          <p className="text-xs text-muted-foreground">{syncAge < 60 ? `${syncAge}m ago` : `${Math.floor(syncAge / 60)}h ago`}</p>
        )}
      </div>
    </div>
  );
}

export default function RealTimeDashboard() {
  const { tick, paused, setPaused, refresh } = useAutoRefresh(30000);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [animateCounters, setAnimateCounters] = useState(false);
  const [lateNotified, setLateNotified] = useState<Set<string>>(new Set());

  // Simulate live counters recalculating on each tick
  const todayRecords = attendanceRecords.filter((r) => r.date === '2026-02-07');
  const present = employees.filter((e) => e.status === 'checked-in').length;
  const absent = employees.filter((e) => e.status === 'absent').length;
  const onLeave = employees.filter((e) => e.status === 'on-leave').length;
  const checkedOut = employees.filter((e) => e.status === 'checked-out').length;
  const lateArrivals = todayRecords.filter((r) => r.status === 'late');
  const onlineDevices = zkDevices.filter((d) => d.isConnected).length;

  // Late arrival notification simulation
  useEffect(() => {
    lateArrivals.forEach((r) => {
      if (!lateNotified.has(r.id)) {
        toast.warning(`Late arrival: ${r.employeeName}`, {
          description: `Checked in at ${r.checkIn} — marked as late`,
          duration: 5000,
        });
        setLateNotified((prev) => new Set(prev).add(r.id));
      }
    });
  }, [tick]); // Re-check on each refresh

  useEffect(() => {
    setLastRefresh(new Date());
    setAnimateCounters(true);
    const t = setTimeout(() => setAnimateCounters(false), 600);
    return () => clearTimeout(t);
  }, [tick]);

  const handleManualRefresh = useCallback(() => {
    refresh();
    toast.success('Dashboard refreshed');
  }, [refresh]);

  return (
    <div className="teams-card">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          <h2 className="font-semibold">Real-Time Overview</h2>
          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${paused ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${paused ? 'bg-warning' : 'bg-success animate-pulse'}`} />
            {paused ? 'Paused' : 'Live'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:inline">
            Updated {lastRefresh.toLocaleTimeString()}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setPaused(!paused)} className="text-xs">
            {paused ? 'Resume' : 'Pause'}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleManualRefresh} className="h-8 w-8">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Live counters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <LiveCounter label="Present" value={present} icon={UserCheck} color="text-success" animate={animateCounters} />
          <LiveCounter label="Absent" value={absent} icon={UserX} color="text-destructive" animate={animateCounters} />
          <LiveCounter label="Late" value={lateArrivals.length} icon={AlertTriangle} color="text-warning" animate={animateCounters} />
          <LiveCounter label="On Leave" value={onLeave} icon={Clock} color="text-info" animate={animateCounters} />
          <LiveCounter label="Checked Out" value={checkedOut} icon={Users} color="text-muted-foreground" animate={animateCounters} />
          <LiveCounter label="Devices Online" value={`${onlineDevices}/${zkDevices.length}`} icon={Wifi} color="text-primary" animate={animateCounters} />
        </div>

        {/* Device sync status */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" /> Device Sync Status
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {zkDevices.map((device) => (
              <DeviceSyncStatus key={device.id} device={device} />
            ))}
          </div>
        </div>

        {/* Late arrivals alert */}
        {lateArrivals.length > 0 && (
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <p className="text-sm font-medium text-warning">Late Arrivals Today</p>
            </div>
            <div className="space-y-1">
              {lateArrivals.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <span>{r.employeeName}</span>
                  <span className="text-muted-foreground">{r.checkIn}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
