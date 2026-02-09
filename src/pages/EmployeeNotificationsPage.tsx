import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  UserPlus,
  UserMinus,
  FileText,
  Shield,
  Info,
  Check,
  CheckCheck,
  Trash2,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNotifications } from '@/contexts/NotificationContext';
import type { EmployeeNotification } from '@/lib/activity-data';

const typeConfig: Record<EmployeeNotification['type'], { icon: typeof Bell; color: string; bg: string; label: string }> = {
  'guest-arrival': { icon: UserPlus, color: 'text-primary', bg: 'bg-accent', label: 'Guest Arrival' },
  'guest-departure': { icon: UserMinus, color: 'text-muted-foreground', bg: 'bg-muted', label: 'Guest Departure' },
  'request-update': { icon: FileText, color: 'text-success', bg: 'bg-success/10', label: 'Request Update' },
  'policy-change': { icon: Shield, color: 'text-warning', bg: 'bg-warning/10', label: 'Policy Change' },
  'system': { icon: Info, color: 'text-info', bg: 'bg-info/10', label: 'System' },
};

export default function EmployeeNotificationsPage() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread' | EmployeeNotification['type']>('all');

  const filtered = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  const guestNotifs = notifications.filter((n) => n.type === 'guest-arrival' || n.type === 'guest-departure');
  const unreadGuests = guestNotifs.filter((n) => !n.read).length;

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    const now = new Date('2026-02-08T12:00:00');
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              Notifications
              {unreadCount > 0 && (
                <span className="text-sm px-2.5 py-0.5 rounded-full bg-destructive text-destructive-foreground">
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Guest arrivals, request updates, and alerts
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="w-4 h-4 mr-1.5" /> Mark all read
            </Button>
          )}
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="teams-card p-3 text-center">
            <p className="text-2xl font-bold text-primary">{unreadCount}</p>
            <p className="text-xs text-muted-foreground">Unread</p>
          </div>
          <div className="teams-card p-3 text-center">
            <p className="text-2xl font-bold text-warning">{unreadGuests}</p>
            <p className="text-xs text-muted-foreground">Guest Alerts</p>
          </div>
          <div className="teams-card p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{notifications.length}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'all' as const, label: 'All' },
            { value: 'unread' as const, label: `Unread (${unreadCount})` },
            ...Object.entries(typeConfig).map(([key, cfg]) => ({
              value: key as EmployeeNotification['type'],
              label: cfg.label,
            })),
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                filter === f.value
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card border-border hover:bg-muted'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Notification list */}
        <div className="teams-card divide-y">
          {filtered.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No notifications match this filter
            </div>
          )}
          {filtered.map((notif) => {
            const cfg = typeConfig[notif.type];
            const isGuest = notif.type === 'guest-arrival' || notif.type === 'guest-departure';
            return (
              <div
                key={notif.id}
                className={`p-4 transition-colors cursor-pointer ${
                  !notif.read ? 'bg-accent/30 hover:bg-accent/50' : 'hover:bg-muted/20'
                }`}
                onClick={() => {
                  markAsRead(notif.id);
                  if (notif.actionUrl) navigate(notif.actionUrl);
                }}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg mt-0.5 ${cfg.bg}`}>
                    <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-semibold ${!notif.read ? '' : 'text-muted-foreground'}`}>
                        {notif.title}
                      </p>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${cfg.bg} ${cfg.color} font-medium`}>
                        {cfg.label}
                      </span>
                      {!notif.read && (
                        <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{notif.message}</p>

                    {/* Guest arrival card */}
                    {isGuest && notif.metadata && (
                      <div className="mt-2 p-2.5 rounded-lg bg-muted/30 border border-border/50">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-semibold text-accent-foreground">
                            {(notif.metadata.guestName || '??').split(' ').map((n: string) => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-xs font-semibold">{notif.metadata.guestName}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {notif.metadata.company}
                              {notif.metadata.purpose ? ` · ${notif.metadata.purpose}` : ''}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground mt-1.5">{formatTime(notif.timestamp)}</p>
                  </div>
                  {!notif.read && (
                    <button
                      onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                      className="p-1.5 rounded-md hover:bg-muted transition-colors shrink-0"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4 text-muted-foreground" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
