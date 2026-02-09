import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar";
import EmployeeSidebar from "./components/EmployeeSidebar";
import { NotificationProvider } from "./contexts/NotificationContext";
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

const queryClient = new QueryClient();

const AdminLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-screen overflow-hidden">
    <AdminSidebar />
    {children}
  </div>
);

const EmployeeLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-screen overflow-hidden">
    <EmployeeSidebar />
    {children}
  </div>
);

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
            <Route path="/employee" element={<EmployeeLayout><EmployeeDashboard /></EmployeeLayout>} />
            <Route path="/employee/attendance" element={<EmployeeLayout><EmployeeAttendancePage /></EmployeeLayout>} />
            <Route path="/employee/leave" element={<EmployeeLayout><EmployeeLeavePage /></EmployeeLayout>} />
            <Route path="/employee/remote" element={<EmployeeLayout><EmployeeRemoteCheckIn /></EmployeeLayout>} />
            <Route path="/employee/requests" element={<EmployeeLayout><EmployeeRequestsPage /></EmployeeLayout>} />
            <Route path="/employee/notifications" element={<EmployeeLayout><EmployeeNotificationsPage /></EmployeeLayout>} />
            <Route path="/employee/guest-registration" element={<EmployeeLayout><GuestPreRegistrationPage /></EmployeeLayout>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
