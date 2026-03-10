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

// Mock employees data for demo/offline mode
export const employees: Employee[] = [
  {
    id: 'EMP001',
    name: 'John Doe',
    email: 'john.doe@myde.com',
    department: 'Engineering',
    position: 'Software Engineer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    status: 'checked-out',
  },
  {
    id: 'EMP002',
    name: 'Jane Smith',
    email: 'jane.smith@myde.com',
    department: 'Marketing',
    position: 'Marketing Manager',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
    status: 'checked-in',
    checkInTime: '08:30 AM',
  },
  {
    id: 'EMP003',
    name: 'Michael Brown',
    email: 'michael.brown@myde.com',
    department: 'Sales',
    position: 'Sales Representative',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    status: 'absent',
  },
  {
    id: 'EMP004',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@myde.com',
    department: 'Human Resources',
    position: 'HR Specialist',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    status: 'checked-in',
    checkInTime: '09:00 AM',
  },
  {
    id: 'EMP005',
    name: 'David Lee',
    email: 'david.lee@myde.com',
    department: 'Engineering',
    position: 'Tech Lead',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    status: 'on-leave',
  },
];
