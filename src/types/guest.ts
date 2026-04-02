export interface GuestRegistrationCheckInRequest {
  id: string;
  type: 'guest-check-in';
  personName: string;
  personType: 'guest';
  method: 'qr' | 'form' | 'manual';
  timestamp: string;
  deviceId?: string;
  guestCompany?: string;
  guestPhone?: string;
  guestPurpose?: string;
  hostEmployeeId?: string;
  hostEmployeeName?: string;
  guestRegistrationId?: string;
  badgeCode?: string;
  notes?: string;
}
