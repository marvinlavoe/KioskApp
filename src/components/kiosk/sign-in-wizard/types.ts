export type WizardStep =
  | 'welcome'
  | 'returning-search'
  | 'personal-info'
  | 'contact-info'
  | 'visit-details'
  | 'success';

export interface GuestSignInFormData {
  name: string;
  email: string;
  company: string;
  phone: string;
  purpose: string;
  hostId: string;
  hostName: string;
  notes: string;
  vehicleRegistration: string;
  isReturningGuest?: boolean;
}

export interface GuestSignInSuccessData {
  guestName: string;
  hostName?: string;
  checkInTime: string;
  date: string;
  badgeCode: string;
}

export const initialFormData: GuestSignInFormData = {
  name: '',
  email: '',
  company: '',
  phone: '',
  purpose: 'meeting',
  hostId: '',
  hostName: '',
  notes: '',
  vehicleRegistration: '',
};
