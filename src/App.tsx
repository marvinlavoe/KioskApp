import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar";
import EmployeeSidebar from "./components/EmployeeSidebar";
import MobileBottomNav from "./components/MobileBottomNav";
import MobileHeader from "./components/MobileHeader";
import { NotificationProvider, useNotifications } from "./contexts/NotificationContext";
import AdminDashboard from "./pages/AdminDashboard";
import AdminEmployeesPage from "./pages/AdminEmployeesPage";
import ReportsPage from "./pages/ReportsPage";
import KioskConfigPage from "./pages/KioskConfigPage";
import AdminPoliciesPage from "./pages/AdminPoliciesPage";
import AdminActivityLogPage from "./pages/AdminActivityLogPage";
import AdminGuestManagementPage from "./pages/AdminGuestManagementPage";
import ZKTecoDevicesPage from "./pages/ZKTecoDevicesPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import EmployeeLeavePage from "./pages/EmployeeLeavePage";
import EmployeeAttendancePage from "./pages/EmployeeAttendancePage";
import EmployeeRemoteCheckIn from "./pages/EmployeeRemoteCheckIn";
import EmployeeRequestsPage from "./pages/EmployeeRequestsPage";
import EmployeeNotificationsPage from "./pages/EmployeeNotificationsPage";
import GuestPreRegistrationPage from "./pages/GuestPreRegistrationPage";
import KioskPage from "./pages/KioskPage";
import NotFound from "./pages/NotFound";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ScrollText,
  CalendarDays,
  Shield,
  Monitor,
  Fingerprint,
  Clock,
  CalendarOff,
  Wifi,
  FileText,
  Bell,
  QrCode,
} from "lucide-react";
import type { NavItem } from "./components/MobileBottomNav";

const queryClient = new QueryClient();

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Employees', icon: Users, path: '/admin/employees' },
  { label: 'Guests', icon: UserPlus, path: '/admin/guests' },
  { label: 'Activity', icon: ScrollText, path: '/admin/activity-log' },
  { label: 'Reports', icon: CalendarDays, path: '/admin/reports' },
  { label: 'Policies', icon: Shield, path: '/admin/policies' },
  { label: 'Access Points', icon: Monitor, path: '/admin/kiosk-config' },
  { label: 'Devices', icon: Fingerprint, path: '/admin/zkteco' },
];

const employeeNavItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/employee' },
  { label: 'Attendance', icon: Clock, path: '/employee/attendance' },
  { label: 'Leave', icon: CalendarOff, path: '/employee/leave' },
  { label: 'Remote', icon: Wifi, path: '/employee/remote' },
  { label: 'Requests', icon: FileText, path: '/employee/requests' },
  { label: 'Guest Reg.', icon: QrCode, path: '/employee/guest-registration' },
  { label: 'Notifications', icon: Bell, path: '/employee/notifications' },
];

const AdminLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-screen overflow-hidden">
    <div className="hidden md:flex">
      <AdminSidebar />
    </div>
    <div className="flex-1 flex flex-col overflow-hidden">
      <MobileHeader items={adminNavItems} />
      <div className="flex-1 overflow-auto pb-16 md:pb-0">
        {children}
      </div>
    </div>
    <MobileBottomNav items={adminNavItems} />
  </div>
);

const EmployeeLayoutInner = ({ children }: { children: React.ReactNode }) => {
  const { unreadCount } = useNotifications();
  const navWithBadges = employeeNavItems.map((item) =>
    item.path === '/employee/notifications' ? { ...item, badge: unreadCount } : item
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="hidden md:flex">
        <EmployeeSidebar />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <MobileHeader items={navWithBadges} />
        <div className="flex-1 overflow-auto pb-16 md:pb-0">
          {children}
        </div>
      </div>
      <MobileBottomNav items={navWithBadges} />
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <NotificationProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Standalone Kiosk */}
            <Route path="/kiosk" element={<KioskPage />} />

            {/* Admin Panel */}
            <Route path="/" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
            <Route path="/admin/employees" element={<AdminLayout><AdminEmployeesPage /></AdminLayout>} />
            <Route path="/admin/reports" element={<AdminLayout><ReportsPage /></AdminLayout>} />
            <Route path="/admin/kiosk-config" element={<AdminLayout><KioskConfigPage /></AdminLayout>} />
            <Route path="/admin/policies" element={<AdminLayout><AdminPoliciesPage /></AdminLayout>} />
            <Route path="/admin/activity-log" element={<AdminLayout><AdminActivityLogPage /></AdminLayout>} />
            <Route path="/admin/guests" element={<AdminLayout><AdminGuestManagementPage /></AdminLayout>} />
            <Route path="/admin/zkteco" element={<AdminLayout><ZKTecoDevicesPage /></AdminLayout>} />

            {/* Employee Panel */}
            <Route path="/employee" element={<EmployeeLayoutInner><EmployeeDashboard /></EmployeeLayoutInner>} />
            <Route path="/employee/attendance" element={<EmployeeLayoutInner><EmployeeAttendancePage /></EmployeeLayoutInner>} />
            <Route path="/employee/leave" element={<EmployeeLayoutInner><EmployeeLeavePage /></EmployeeLayoutInner>} />
            <Route path="/employee/remote" element={<EmployeeLayoutInner><EmployeeRemoteCheckIn /></EmployeeLayoutInner>} />
            <Route path="/employee/requests" element={<EmployeeLayoutInner><EmployeeRequestsPage /></EmployeeLayoutInner>} />
            <Route path="/employee/notifications" element={<EmployeeLayoutInner><EmployeeNotificationsPage /></EmployeeLayoutInner>} />
            <Route path="/employee/guest-registration" element={<EmployeeLayoutInner><GuestPreRegistrationPage /></EmployeeLayoutInner>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
