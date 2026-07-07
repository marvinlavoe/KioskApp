import { useMemo } from 'react';
import {
  LogIn,
  LogOut,
  UserPlus,
  Wifi,
} from 'lucide-react';
import { getRecentRecords } from '@/lib/offline-store';
import type { ActivityType } from '@/lib/activity-data';

const iconMap: Record<ActivityType, typeof LogIn> = {
  'employee-check-in': LogIn,
  'employee-check-out': LogOut,
  'guest-check-in': UserPlus,
  'guest-check-out': UserPlus,
  'remote-check-in': Wifi,
  'remote-check-out': Wifi,
};

const colorMap: Record<ActivityType, string> = {
  'employee-check-in': 'text-success',
  'employee-check-out': 'text-info',
  'guest-check-in': 'text-primary',
  'guest-check-out': 'text-muted-foreground',
  'remote-check-in': 'text-warning',
  'remote-check-out': 'text-muted-foreground',
};

const labelMap: Record<ActivityType, string> = {
  'employee-check-in': 'checked in',
  'employee-check-out': 'checked out',
  'guest-check-in': 'signed in as guest',
  'guest-check-out': 'signed out',
  'remote-check-in': 'checked in remotely',
  'remote-check-out': 'checked out remotely',
};

interface KioskActivityTickerProps {
  maxItems?: number;
}

export default function KioskActivityTicker({ maxItems = 5 }: KioskActivityTickerProps) {
  // Get today's date in YYYY-MM-DD format
  const today = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  // Get recent records from offline store and filter for today
  const recentItems = useMemo(() => {
    const records = getRecentRecords(20);
    return records
      .filter((r) => r.timestamp.startsWith(today))
      .slice(0, maxItems)
      .map((r) => ({
        id: r.id,
        type: r.type as ActivityType,
        personName: r.personName,
        timestamp: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      }));
  }, [today, maxItems]);

  if (recentItems.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-sm border-t p-3">
      <div className="max-w-2xl mx-auto">
        <p className="text-xs text-muted-foreground mb-2 font-medium">Recent Activity</p>
        <div className="flex flex-col gap-1.5">
          {recentItems.map((entry) => {
            const Icon = iconMap[entry.type];
            return (
              <div key={entry.id} className="flex items-center gap-2 text-sm">
                <Icon className={`w-3.5 h-3.5 shrink-0 ${colorMap[entry.type]}`} />
                <span className="font-medium">{entry.personName}</span>
                <span className="text-muted-foreground">{labelMap[entry.type]}</span>
                <span className="text-xs text-muted-foreground ml-auto">{entry.timestamp}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
