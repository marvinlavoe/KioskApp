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
