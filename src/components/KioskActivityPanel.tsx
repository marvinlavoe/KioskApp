import { useState, useMemo } from 'react';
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

const bgMap: Record<ActivityType, string> = {
  'employee-check-in': 'bg-success/10',
  'employee-check-out': 'bg-info/10',
  'guest-check-in': 'bg-primary/10',
  'guest-check-out': 'bg-muted/30',
  'remote-check-in': 'bg-warning/10',
  'remote-check-out': 'bg-muted/30',
};

const labelMap: Record<ActivityType, string> = {
  'employee-check-in': 'Checked In',
  'employee-check-out': 'Checked Out',
  'guest-check-in': 'Guest Sign In',
  'guest-check-out': 'Guest Sign Out',
  'remote-check-in': 'Remote Check In',
  'remote-check-out': 'Remote Check Out',
};

export default function KioskActivityPanel() {
  const [open, setOpen] = useState(false);

  // Get today's date in YYYY-MM-DD format
  const today = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  // Get recent records from offline store
  const recentRecords = useMemo(() => {
    return getRecentRecords(50);
  }, [open]);

  // Filter for today's items and format for display
  const todayItems = useMemo(() => {
    return recentRecords
      .filter((r) => r.timestamp.startsWith(today))
      .map((r) => ({
        id: r.id,
        type: r.type as ActivityType,
        personName: r.personName,
        personType: r.personType,
        timestamp: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
        date: today,
        employeeId: r.employeeId,
        department: undefined as string | undefined,
        position: undefined as string | undefined,
        guestCompany: r.guestCompany,
        hostEmployeeName: r.hostEmployeeName,
        hostDepartment: undefined as string | undefined,
        guestPurpose: r.guestPurpose,
      }));
  }, [recentRecords, today]);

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
            {todayItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                {todayItems.length}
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
        className={`fixed right-0 top-0 bottom-0 z-40 w-80 sm:w-96 bg-card border-l shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-lg">Recent Activity</h2>
              <p className="text-xs text-muted-foreground">{todayItems.length} events today</p>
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
            {todayItems.map((entry) => {
              const Icon = iconMap[entry.type];
              return (
                <div
                  key={entry.id}
                  className={`rounded-xl p-3 ${bgMap[entry.type]} transition-all`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${bgMap[entry.type]}`}>
                      <Icon className={`w-4 h-4 ${colorMap[entry.type]}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold truncate">{entry.personName}</p>
                        <span className="text-[11px] text-muted-foreground shrink-0">{entry.timestamp}</span>
                      </div>
                      <p className={`text-xs font-medium ${colorMap[entry.type]}`}>
                        {labelMap[entry.type]}
                      </p>
                      {/* Extra details for guests */}
                      {entry.personType === 'guest' && (
                        <div className="mt-1.5 space-y-0.5">
                          {entry.guestCompany && (
                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Building2 className="w-3 h-3" />
                              <span>{entry.guestCompany}</span>
                            </div>
                          )}
                          {entry.hostEmployeeName && (
                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <User className="w-3 h-3" />
                              <span>Host: {entry.hostEmployeeName}</span>
                              {entry.hostDepartment && <span>· {entry.hostDepartment}</span>}
                            </div>
                          )}
                          {entry.guestPurpose && (
                            <span className="inline-block text-[10px] px-1.5 py-0.5 rounded bg-accent text-accent-foreground mt-1">
                              {entry.guestPurpose}
                            </span>
                          )}
                        </div>
                      )}
                      {/* Extra details for employees */}
                      {entry.personType === 'employee' && entry.department && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {entry.position} · {entry.department}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {todayItems.length === 0 && (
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
