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

