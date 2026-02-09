export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  avatar: string;
  status: 'checked-in' | 'checked-out' | 'on-leave' | 'absent';
  checkInTime?: string;
  checkOutTime?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  duration: string;
  status: 'present' | 'late' | 'half-day' | 'absent' | 'on-leave';
}

export type LeaveType = 'annual' | 'sick' | 'personal' | 'unpaid' | 'maternity' | 'paternity' | 'bereavement' | 'study';

export type RequestCategory = 'leave' | 'absence' | 'overtime' | 'shift-change' | 'work-from-home' | 'expense' | 'training';

export interface LeaveRequest {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

export interface EmployeeRequest {
  id: string;
  category: RequestCategory;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  metadata?: Record<string, string>;
}

export const employees: Employee[] = [
  { id: 'EMP001', name: 'Sarah Johnson', email: 'sarah.j@company.com', department: 'Engineering', position: 'Senior Developer', avatar: 'SJ', status: 'checked-in', checkInTime: '08:45 AM' },
  { id: 'EMP002', name: 'Michael Chen', email: 'michael.c@company.com', department: 'Design', position: 'UI/UX Designer', avatar: 'MC', status: 'checked-in', checkInTime: '09:02 AM' },
  { id: 'EMP003', name: 'Emily Davis', email: 'emily.d@company.com', department: 'Marketing', position: 'Marketing Manager', avatar: 'ED', status: 'on-leave' },
  { id: 'EMP004', name: 'James Wilson', email: 'james.w@company.com', department: 'Engineering', position: 'DevOps Engineer', avatar: 'JW', status: 'checked-in', checkInTime: '08:30 AM' },
  { id: 'EMP005', name: 'Lisa Park', email: 'lisa.p@company.com', department: 'HR', position: 'HR Specialist', avatar: 'LP', status: 'absent' },
  { id: 'EMP006', name: 'David Brown', email: 'david.b@company.com', department: 'Finance', position: 'Financial Analyst', avatar: 'DB', status: 'checked-out', checkInTime: '07:55 AM', checkOutTime: '04:00 PM' },
  { id: 'EMP007', name: 'Anna Martinez', email: 'anna.m@company.com', department: 'Engineering', position: 'Frontend Developer', avatar: 'AM', status: 'checked-in', checkInTime: '09:15 AM' },
  { id: 'EMP008', name: 'Robert Taylor', email: 'robert.t@company.com', department: 'Sales', position: 'Sales Director', avatar: 'RT', status: 'checked-in', checkInTime: '08:50 AM' },
];

export const attendanceRecords: AttendanceRecord[] = [
  { id: '1', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-02-07', checkIn: '08:45 AM', checkOut: '05:30 PM', duration: '8h 45m', status: 'present' },
  { id: '2', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-02-06', checkIn: '08:50 AM', checkOut: '05:15 PM', duration: '8h 25m', status: 'present' },
  { id: '3', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-02-05', checkIn: '09:20 AM', checkOut: '06:00 PM', duration: '8h 40m', status: 'late' },
  { id: '4', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-02-04', checkIn: '08:30 AM', checkOut: '01:00 PM', duration: '4h 30m', status: 'half-day' },
  { id: '5', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-02-03', checkIn: '08:40 AM', checkOut: '05:20 PM', duration: '8h 40m', status: 'present' },
  { id: '6', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-01-31', checkIn: '-', checkOut: '-', duration: '-', status: 'on-leave' },
  { id: '7', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-01-30', checkIn: '-', checkOut: '-', duration: '-', status: 'absent' },
  { id: '8', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-01-29', checkIn: '08:55 AM', checkOut: '05:45 PM', duration: '8h 50m', status: 'present' },
  { id: '9', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-01-28', checkIn: '08:35 AM', checkOut: '05:10 PM', duration: '8h 35m', status: 'present' },
  { id: '10', employeeId: 'EMP001', employeeName: 'Sarah Johnson', date: '2026-01-27', checkIn: '09:15 AM', checkOut: '05:50 PM', duration: '8h 35m', status: 'late' },
  { id: '11', employeeId: 'EMP002', employeeName: 'Michael Chen', date: '2026-02-07', checkIn: '09:02 AM', checkOut: '06:00 PM', duration: '8h 58m', status: 'present' },
  { id: '12', employeeId: 'EMP004', employeeName: 'James Wilson', date: '2026-02-07', checkIn: '08:30 AM', checkOut: '05:15 PM', duration: '8h 45m', status: 'present' },
  { id: '13', employeeId: 'EMP005', employeeName: 'Lisa Park', date: '2026-02-07', checkIn: '-', checkOut: '-', duration: '-', status: 'absent' },
  { id: '14', employeeId: 'EMP006', employeeName: 'David Brown', date: '2026-02-07', checkIn: '07:55 AM', checkOut: '04:00 PM', duration: '8h 05m', status: 'present' },
  { id: '15', employeeId: 'EMP007', employeeName: 'Anna Martinez', date: '2026-02-07', checkIn: '09:15 AM', checkOut: '-', duration: '-', status: 'late' },
  { id: '16', employeeId: 'EMP008', employeeName: 'Robert Taylor', date: '2026-02-07', checkIn: '08:50 AM', checkOut: '-', duration: '-', status: 'present' },
  { id: '17', employeeId: 'EMP003', employeeName: 'Emily Davis', date: '2026-02-07', checkIn: '-', checkOut: '-', duration: '-', status: 'on-leave' },
];

export const leaveRequests: LeaveRequest[] = [
  { id: '1', type: 'annual', startDate: '2026-02-15', endDate: '2026-02-20', reason: 'Family vacation', status: 'pending', submittedAt: '2026-02-05' },
  { id: '2', type: 'sick', startDate: '2026-01-28', endDate: '2026-01-29', reason: 'Flu symptoms', status: 'approved', submittedAt: '2026-01-28' },
  { id: '3', type: 'personal', startDate: '2026-01-15', endDate: '2026-01-15', reason: 'Personal appointment', status: 'approved', submittedAt: '2026-01-13' },
  { id: '4', type: 'maternity', startDate: '2026-03-01', endDate: '2026-05-30', reason: 'Maternity leave', status: 'pending', submittedAt: '2026-02-01' },
];

export const employeeRequests: EmployeeRequest[] = [
  { id: 'r1', category: 'absence', title: 'Late arrival notice', description: 'Doctor appointment in the morning, will arrive by 11 AM', startDate: '2026-02-10', status: 'approved', submittedAt: '2026-02-08', metadata: { arrivalTime: '11:00 AM' } },
  { id: 'r2', category: 'overtime', title: 'Project deadline overtime', description: 'Need to work extra hours to meet sprint deadline', startDate: '2026-02-12', endDate: '2026-02-13', status: 'pending', submittedAt: '2026-02-07', metadata: { estimatedHours: '4' } },
  { id: 'r3', category: 'shift-change', title: 'Shift swap request', description: 'Swap Thursday shift with Friday due to personal commitment', startDate: '2026-02-13', endDate: '2026-02-14', status: 'pending', submittedAt: '2026-02-06' },
  { id: 'r4', category: 'work-from-home', title: 'WFH - Internet installation', description: 'Waiting for technician at home for internet setup', startDate: '2026-02-11', status: 'approved', submittedAt: '2026-02-05' },
  { id: 'r5', category: 'expense', title: 'Conference registration fee', description: 'React Summit 2026 conference registration', startDate: '2026-03-15', status: 'pending', submittedAt: '2026-02-04', metadata: { amount: 'GHS 2,500' } },
  { id: 'r6', category: 'training', title: 'AWS Certification course', description: 'Request to enroll in AWS Solutions Architect certification', startDate: '2026-03-01', endDate: '2026-04-30', status: 'approved', submittedAt: '2026-01-20', metadata: { provider: 'AWS Training', cost: 'GHS 1,800' } },
];

export const dashboardStats = {
  totalEmployees: 48,
  presentToday: 35,
  onLeave: 5,
  absent: 8,
  averageCheckIn: '08:52 AM',
  lateArrivals: 3,
};
