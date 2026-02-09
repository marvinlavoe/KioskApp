import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Clock,
  Wifi,
  Bell,
  QrCode,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import AppLogo from './AppLogo';
import { useNotifications } from '@/contexts/NotificationContext';

const navItems = [
  { label: 'My Dashboard', icon: LayoutDashboard, path: '/employee' },
  { label: 'My Attendance', icon: Clock, path: '/employee/attendance' },
  { label: 'Leave Requests', icon: CalendarOff, path: '/employee/leave' },
  { label: 'Remote Check-In', icon: Wifi, path: '/employee/remote' },
  { label: 'My Requests', icon: FileText, path: '/employee/requests' },
  { label: 'Guest Registration', icon: QrCode, path: '/employee/guest-registration' },
  { label: 'Notifications', icon: Bell, path: '/employee/notifications', hasBadge: true },
];

export default function EmployeeSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useNotifications();

  return (
    <aside
      className={`flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex items-center gap-3 px-4 h-14 border-b border-sidebar-border">
        <AppLogo size="sm" showText={!collapsed} className="text-sidebar-foreground" />
      </div>

      <nav className="flex-1 py-3 space-y-1 px-2">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          const showBadge = item.hasBadge && unreadCount > 0;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors relative ${
                active
                  ? 'bg-sidebar-accent text-sidebar-primary-foreground'
                  : 'hover:bg-sidebar-accent/50 text-sidebar-foreground'
              }`}
            >
              <div className="relative shrink-0">
                <item.icon className="w-4 h-4" />
                {showBadge && collapsed && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              {!collapsed && (
                <span className="truncate flex-1">{item.label}</span>
              )}
              {showBadge && !collapsed && (
                <span className="ml-auto px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold min-w-[18px] text-center">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center h-10 border-t border-sidebar-border hover:bg-sidebar-accent/50 transition-colors"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
}
