import { useState, useEffect } from 'react';
import {
  LogIn,
  LogOut,
  UserPlus,
  Wifi,
  PanelRightOpen,
  PanelRightClose,
  Building2,
  User,
} from 'lucide-react';
import { fetchDeviceActivityFeed, type ActivityFeedItem } from '@/lib/attendance-service';

const iconMap: Record<string, typeof LogIn> = {
  'employee-check-in': LogIn,
  'employee-check-out': LogOut,
  'guest-check-in': UserPlus,
  'guest-check-out': UserPlus,
  'remote-check-in': Wifi,
  'remote-check-out': Wifi,
};

const colorMap: Record<string, string> = {
  'employee-check-in': 'text-success',
  'employee-check-out': 'text-info',
  'guest-check-in': 'text-primary',
  'guest-check-out': 'text-muted-foreground',
  'remote-check-in': 'text-warning',
  'remote-check-out': 'text-muted-foreground',
};

const bgMap: Record<string, string> = {
  'employee-check-in': 'bg-success/10',
  'employee-check-out': 'bg-info/10',
  'guest-check-in': 'bg-primary/10',
  'guest-check-out': 'bg-muted/30',
  'remote-check-in': 'bg-warning/10',
  'remote-check-out': 'bg-muted/30',
};

const labelMap: Record<string, string> = {
  'employee-check-in': 'Checked In',
  'employee-check-out': 'Checked Out',
  'guest-check-in': 'Guest Sign In',
  'guest-check-out': 'Guest Sign Out',
  'remote-check-in': 'Remote Check In',
  'remote-check-out': 'Remote Check Out',
};

export default function KioskActivityPanel() {
  const [open, setOpen] = useState(false);
  const [recentItems, setRecentItems] = useState<ActivityFeedItem[]>([]);

  const loadActivities = async () => {
    const data = await fetchDeviceActivityFeed(20);
    if (data && data.items) {
      setRecentItems(data.items);
    }
  };

  useEffect(() => {
    loadActivities();

    const interval = setInterval(() => {
      loadActivities();
    }, 30000); // Auto-refresh every 30s

    const handleRefresh = () => loadActivities();
    window.addEventListener('kiosk-activity-refresh', handleRefresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener('kiosk-activity-refresh', handleRefresh);
    };
  }, []);

  return (
    <>
      {/* Toggle button - bottom right */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed right-4 bottom-4 z-50 p-3 rounded-xl bg-card border shadow-lg hover:shadow-xl active:scale-95 transition-all touch-manipulation"
        aria-label={open ? 'Close activity panel' : 'Open activity panel'}
      >
        {open ? (
          <PanelRightClose className="w-5 h-5 text-foreground" />
        ) : (
          <div className="relative">
            <PanelRightOpen className="w-5 h-5 text-foreground" />
            {recentItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                {recentItems.length}
              </span>
            )}
          </div>
        )}
      </button>

      {/* Backdrop */}
      {open && (
        <div className="fixed inset-0 bg-black/20 z-40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      )}

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 bottom-0 z-40 w-80 sm:w-96 bg-card border-l shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-lg">Recent Activity</h2>
              <p className="text-xs text-muted-foreground">{recentItems.length} events today</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <PanelRightClose className="w-4 h-4" />
            </button>
          </div>

          {/* Activity list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {recentItems.map((entry) => {
              const Icon = iconMap[entry.eventType] || LogIn;
              const typeClass = bgMap[entry.eventType] || 'bg-muted/10';
              const colorClass = colorMap[entry.eventType] || 'text-foreground';
              const label = labelMap[entry.eventType] || entry.eventType;

              // Format date nicely
              const occurredDate = new Date(entry.occurredAt);
              const timeString = occurredDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div
                  key={entry.eventId}
                  className={`rounded-xl p-3 ${typeClass} transition-all`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${typeClass}`}>
                      <Icon className={`w-4 h-4 ${colorClass}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold truncate">{entry.personName}</p>
                        <span className="text-[11px] text-muted-foreground shrink-0">{timeString}</span>
                      </div>
                      <p className={`text-xs font-medium ${colorClass}`}>
                        {label}
                      </p>
                      {entry.personType === 'guest' && (
                        <div className="mt-1.5 space-y-0.5">
                          {entry.hostEmployeeName && (
                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <User className="w-3 h-3" />
                              <span>Host: {entry.hostEmployeeName}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {recentItems.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">No activity yet today</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
