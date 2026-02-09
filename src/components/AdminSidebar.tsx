import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Users,
  Shield,
  Monitor,
  ScrollText,
  UserPlus,
  Fingerprint,
} from 'lucide-react';
import AppLogo from './AppLogo';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Employees', icon: Users, path: '/admin/employees' },
  { label: 'Guest Management', icon: UserPlus, path: '/admin/guests' },
  { label: 'Activity Log', icon: ScrollText, path: '/admin/activity-log' },
  { label: 'Reports', icon: CalendarDays, path: '/admin/reports' },
  { label: 'Policies', icon: Shield, path: '/admin/policies' },
  { label: 'Access Points', icon: Monitor, path: '/admin/kiosk-config' },
  { label: 'ZKTeco Devices', icon: Fingerprint, path: '/admin/zkteco' },
];

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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
          const active = location.pathname === item.path || (item.path === '/' && location.pathname === '/');
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                active
                  ? 'bg-sidebar-accent text-sidebar-primary-foreground'
                  : 'hover:bg-sidebar-accent/50 text-sidebar-foreground'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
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
