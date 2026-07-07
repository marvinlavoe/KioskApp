export type QrCodeType = 'one-time' | 'short-term' | 'continuous';

export interface GuestPreRegistration {
  id: string;
  guestName: string;
  guestEmail?: string;
  guestCompany?: string;
  guestPhone?: string;
  purpose: string;
  department?: string;
  hostEmployeeId: string;
  hostEmployeeName: string;
  visitDate: string;
  visitEndDate?: string;
  notes?: string;
  qrCode: string; // unique code for scanning
  qrType: QrCodeType;
  qrExpiresAt?: string;
  usesRemaining?: number; // for one-time = 1
  status: 'active' | 'used' | 'expired' | 'cancelled';
  createdAt: string;
  createdBy: string; // employee or admin ID
}

// Guest checkin request type (re-export for convenience)
export type { GuestRegistrationCheckInRequest } from './api';


// Mock pre-registrations (fallback/server sync placeholder)
export const guestRegistrations: GuestPreRegistration[] = [
  {
    id: 'gr1',
    guestName: 'Kofi Agyeman',
    guestEmail: 'kofi@techventures.gh',
    guestCompany: 'Tech Ventures Ghana',
    guestPhone: '+233 20 123 4567',
    purpose: 'meeting',
    department: 'Engineering',
    hostEmployeeId: 'EMP001',
    hostEmployeeName: 'Sarah Johnson',
    visitDate: '2026-02-10',
    notes: 'Partnership discussion for Q2',
    qrCode: 'MYDE-GR1-2026',
    qrType: 'one-time',
    usesRemaining: 1,
    status: 'active',
    createdAt: '2026-02-08T10:00:00',
    createdBy: 'EMP001',
  },
  {
    id: 'gr2',
    guestName: 'Ama Serwaa',
    guestEmail: 'ama@designhub.com',
    guestCompany: 'DesignHub',
    purpose: 'interview',
    department: 'Design',
    hostEmployeeId: 'EMP002',
    hostEmployeeName: 'Michael Chen',
    visitDate: '2026-02-09',
    qrCode: 'MYDE-GR2-2026',
    qrType: 'one-time',
    usesRemaining: 1,
    status: 'active',
    createdAt: '2026-02-07T14:30:00',
    createdBy: 'EMP002',
  },
  {
    id: 'gr3',
    guestName: 'Daniel Ofori',
    guestCompany: 'CleanTech Services',
    purpose: 'maintenance',
    hostEmployeeId: 'EMP004',
    hostEmployeeName: 'James Wilson',
    visitDate: '2026-02-08',
    visitEndDate: '2026-02-28',
    qrCode: 'MYDE-GR3-2026',
    qrType: 'continuous',
    status: 'active',
    createdAt: '2026-02-06T09:00:00',
    createdBy: 'EMP004',
  },
  {
    id: 'gr4',
    guestName: 'Abena Mensah',
    guestCompany: 'Legal Pro',
    purpose: 'meeting',
    department: 'HR',
    hostEmployeeId: 'EMP005',
    hostEmployeeName: 'Lisa Park',
    visitDate: '2026-02-08',
    visitEndDate: '2026-02-12',
    qrCode: 'MYDE-GR4-2026',
    qrType: 'short-term',
    status: 'active',
    createdAt: '2026-02-07T11:00:00',
    createdBy: 'EMP005',
  },
  {
    id: 'gr5',
    guestName: 'Yaw Boateng',
    guestCompany: 'ACME Solutions',
    purpose: 'delivery',
    hostEmployeeId: 'EMP008',
    hostEmployeeName: 'Robert Taylor',
    visitDate: '2026-02-07',
    qrCode: 'MYDE-GR5-2026',
    qrType: 'one-time',
    usesRemaining: 0,
    status: 'used',
    createdAt: '2026-02-06T16:00:00',
    createdBy: 'EMP008',
  },
];

export function generateQrCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'MYDE-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * Find pre-registration by QR code (mock fallback, replace with API call)
 */
export function findGuestPreRegistration(qrCode: string): GuestPreRegistration | null {
  return guestRegistrations.find(r => 
    r.qrCode.toUpperCase() === qrCode.trim().toUpperCase() && 
    r.status === 'active' &&
    (!r.usesRemaining || r.usesRemaining > 0)
  ) || null;
}


export function getQrTypeLabel(type: QrCodeType): string {
  switch (type) {
    case 'one-time': return 'One-Time Use';
    case 'short-term': return 'Short-Term';
    case 'continuous': return 'Continuous';
  }
}

export function getQrTypeDescription(type: QrCodeType): string {
  switch (type) {
    case 'one-time': return 'Valid for a single visit only';
    case 'short-term': return 'Valid for a date range (e.g. a week)';
    case 'continuous': return 'Reusable until manually revoked';
  }
}
