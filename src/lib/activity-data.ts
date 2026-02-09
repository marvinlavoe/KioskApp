export type ActivityType = 'employee-check-in' | 'employee-check-out' | 'guest-check-in' | 'guest-check-out' | 'remote-check-in' | 'remote-check-out';

export interface ActivityLogEntry {
  id: string;
  type: ActivityType;
  personName: string;
  personType: 'employee' | 'guest';
  timestamp: string;
  date: string;
  department?: string;
  method?: 'qr' | 'face' | 'pin' | 'form' | 'remote';
  // Guest-specific
  guestCompany?: string;
  guestPurpose?: string;
  hostEmployeeId?: string;
  hostEmployeeName?: string;
  hostDepartment?: string;
  notes?: string;
  // Employee-specific
  employeeId?: string;
  position?: string;
  location?: string;
}

export interface EmployeeNotification {
  id: string;
  type: 'guest-arrival' | 'guest-departure' | 'request-update' | 'policy-change' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  metadata?: Record<string, string>;
}

export const activityLog: ActivityLogEntry[] = [
  {
    id: 'a1', type: 'employee-check-in', personName: 'Sarah Johnson', personType: 'employee',
    timestamp: '08:45 AM', date: '2026-02-08', department: 'Engineering', method: 'pin',
    employeeId: 'EMP001', position: 'Senior Developer',
  },
  {
    id: 'a2', type: 'guest-check-in', personName: 'John Mensah', personType: 'guest',
    timestamp: '09:00 AM', date: '2026-02-08', method: 'form',
    guestCompany: 'TechCorp Ghana', guestPurpose: 'Meeting',
    hostEmployeeId: 'EMP001', hostEmployeeName: 'Sarah Johnson', hostDepartment: 'Engineering',
    notes: 'Discussing API integration partnership',
  },
  {
    id: 'a3', type: 'employee-check-in', personName: 'Michael Chen', personType: 'employee',
    timestamp: '09:02 AM', date: '2026-02-08', department: 'Design', method: 'qr',
    employeeId: 'EMP002', position: 'UI/UX Designer',
  },
  {
    id: 'a4', type: 'remote-check-in', personName: 'Anna Martinez', personType: 'employee',
    timestamp: '09:15 AM', date: '2026-02-08', department: 'Engineering', method: 'remote',
    employeeId: 'EMP007', position: 'Frontend Developer', location: 'Home',
  },
  {
    id: 'a5', type: 'guest-check-in', personName: 'Ama Owusu', personType: 'guest',
    timestamp: '09:30 AM', date: '2026-02-08', method: 'form',
    guestCompany: 'Design Studio Accra', guestPurpose: 'Interview',
    hostEmployeeId: 'EMP002', hostEmployeeName: 'Michael Chen', hostDepartment: 'Design',
  },
  {
    id: 'a6', type: 'employee-check-in', personName: 'James Wilson', personType: 'employee',
    timestamp: '08:30 AM', date: '2026-02-08', department: 'Engineering', method: 'face',
    employeeId: 'EMP004', position: 'DevOps Engineer',
  },
  {
    id: 'a7', type: 'employee-check-in', personName: 'Robert Taylor', personType: 'employee',
    timestamp: '08:50 AM', date: '2026-02-08', department: 'Sales', method: 'qr',
    employeeId: 'EMP008', position: 'Sales Director',
  },
  {
    id: 'a8', type: 'guest-check-in', personName: 'Kwame Asante', personType: 'guest',
    timestamp: '10:00 AM', date: '2026-02-08', method: 'form',
    guestCompany: 'ACME Solutions', guestPurpose: 'Delivery',
    hostEmployeeId: 'EMP008', hostEmployeeName: 'Robert Taylor', hostDepartment: 'Sales',
    notes: 'Hardware delivery for Q1',
  },
  {
    id: 'a9', type: 'employee-check-out', personName: 'David Brown', personType: 'employee',
    timestamp: '04:00 PM', date: '2026-02-07', department: 'Finance', method: 'pin',
    employeeId: 'EMP006', position: 'Financial Analyst',
  },
  {
    id: 'a10', type: 'guest-check-out', personName: 'Efua Boateng', personType: 'guest',
    timestamp: '03:30 PM', date: '2026-02-07', method: 'form',
    guestCompany: 'Legal Associates', guestPurpose: 'Meeting',
    hostEmployeeId: 'EMP005', hostEmployeeName: 'Lisa Park', hostDepartment: 'HR',
  },
  {
    id: 'a11', type: 'employee-check-in', personName: 'David Brown', personType: 'employee',
    timestamp: '07:55 AM', date: '2026-02-07', department: 'Finance', method: 'pin',
    employeeId: 'EMP006', position: 'Financial Analyst',
  },
  {
    id: 'a12', type: 'guest-check-in', personName: 'Efua Boateng', personType: 'guest',
    timestamp: '10:15 AM', date: '2026-02-07', method: 'form',
    guestCompany: 'Legal Associates', guestPurpose: 'Meeting',
    hostEmployeeId: 'EMP005', hostEmployeeName: 'Lisa Park', hostDepartment: 'HR',
    notes: 'Contract review meeting',
  },
];

export const employeeNotifications: EmployeeNotification[] = [
  {
    id: 'n1', type: 'guest-arrival', title: 'Guest Arrived',
    message: 'John Mensah from TechCorp Ghana has checked in to see you. Purpose: Meeting.',
    timestamp: '2026-02-08T09:00:00', read: false,
    metadata: { guestName: 'John Mensah', company: 'TechCorp Ghana', purpose: 'Meeting' },
  },
  {
    id: 'n2', type: 'guest-arrival', title: 'Guest Arrived',
    message: 'Kwame Asante from ACME Solutions has checked in. Purpose: Delivery — Hardware delivery for Q1.',
    timestamp: '2026-02-08T10:00:00', read: false,
    metadata: { guestName: 'Kwame Asante', company: 'ACME Solutions', purpose: 'Delivery' },
  },
  {
    id: 'n3', type: 'request-update', title: 'Leave Request Approved',
    message: 'Your annual leave request for Feb 15–20 has been approved by your manager.',
    timestamp: '2026-02-07T14:30:00', read: true,
    actionUrl: '/employee/requests',
  },
  {
    id: 'n4', type: 'guest-departure', title: 'Guest Departed',
    message: 'Efua Boateng from Legal Associates has checked out.',
    timestamp: '2026-02-07T15:30:00', read: true,
    metadata: { guestName: 'Efua Boateng', company: 'Legal Associates' },
  },
  {
    id: 'n5', type: 'policy-change', title: 'Policy Update',
    message: 'Remote work policy updated: Maximum remote days changed to 3 per week for Engineering.',
    timestamp: '2026-02-06T11:00:00', read: true,
  },
  {
    id: 'n6', type: 'system', title: 'Reminder',
    message: 'Please submit your timesheet for the week ending Feb 7.',
    timestamp: '2026-02-07T09:00:00', read: true,
  },
];
