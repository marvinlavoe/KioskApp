import {
  Users,
  Briefcase,
  Package,
  Wrench,
  Building2,
  PackageCheck,
  User,
} from 'lucide-react';
import { getOfflineQueue } from '@/lib/offline-store';
import { findEmployeeById } from '@/lib/employee-store';

export const visitPurposes = [
  { value: 'meeting', label: 'Meeting', icon: Users },
  { value: 'interview', label: 'Interview', icon: Briefcase },
  { value: 'delivery', label: 'Delivery', icon: Package },
  { value: 'maintenance', label: 'Maintenance', icon: Wrench },
  { value: 'official-visit', label: 'Official Visit', icon: Building2 },
  { value: 'pickup', label: 'Pickup', icon: PackageCheck },
  { value: 'other', label: 'Other', icon: User },
];

export function normalizeLookupValue(value?: string | null): string {
  return (value || '').trim().toLowerCase();
}

export function isValidPhoneNumber(phone: string, required = false): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return !required;
  if (!/^\+?[0-9()\-\s]+$/.test(trimmed)) return false;
  const digitCount = (trimmed.match(/\d/g) || []).length;
  return digitCount >= 7 && digitCount <= 15;
}

export function extractFaceMatchField(
  payload: unknown,
  candidateKeys: string[]
): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined;

  for (const key of candidateKeys) {
    const value = (payload as Record<string, unknown>)[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }

  const nestedKeys = ['employee', 'person', 'match', 'data', 'result'];
  for (const nestedKey of nestedKeys) {
    const nestedValue = (payload as Record<string, unknown>)[nestedKey];
    const nestedResult = extractFaceMatchField(nestedValue, candidateKeys);
    if (nestedResult) return nestedResult;
  }

  return undefined;
}

export function resolveFaceMatchEmployee(payload: unknown): {
  employeeId?: string;
  employeeName?: string;
} {
  const employeeId = extractFaceMatchField(payload, ['employeeId', 'employee_id', 'id']);
  const matchedEmployee = employeeId ? findEmployeeById(employeeId) : null;

  if (matchedEmployee?.name) {
    return {
      employeeId,
      employeeName: matchedEmployee.name,
    };
  }

  const employeeName = extractFaceMatchField(payload, [
    'personName',
    'employeeName',
    'name',
    'fullName',
  ]);

  return {
    employeeId,
    employeeName,
  };
}

export function sanitizeGuestRegistrationId(
  guestRegistrationId?: string,
  badgeCode?: string
): string | undefined {
  const normalizedRegistrationId = (guestRegistrationId || '').trim();
  const normalizedBadgeCode = (badgeCode || '').trim();

  if (!normalizedRegistrationId) return undefined;
  if (normalizedBadgeCode && normalizedRegistrationId === normalizedBadgeCode) return undefined;

  // Historical local records stored badge/QR values like `MYDE-...` in guestRegistrationId.
  // Those values are not valid backend registration ids and must not be reused on checkout.
  if (/^MYDE-/i.test(normalizedRegistrationId)) return undefined;

  return normalizedRegistrationId;
}

export function getLatestEmployeeAttendanceRecord(params: {
  employeeId?: string;
  pin?: string;
  personName?: string;
}) {
  const normalizedPin = params.pin?.trim();
  const normalizedName = normalizeLookupValue(params.personName);

  return getOfflineQueue()
    .filter((record) => record.personType === 'employee')
    .filter((record) => {
      if (params.employeeId && record.employeeId === params.employeeId) return true;
      if (normalizedPin && record.pin === normalizedPin) return true;
      if ((params.employeeId || normalizedPin) && normalizedName && normalizeLookupValue(record.personName) === normalizedName) return true;
      return false;
    })
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .at(-1);
}

export function getLatestGuestAttendanceRecord(params: {
  guestRegistrationId?: string;
  badgeCode?: string;
  personName?: string;
}) {
  const normalizedName = normalizeLookupValue(params.personName);
  const normalizedBadgeCode = (params.badgeCode || '').trim();

  return getOfflineQueue()
    .filter((record) => record.personType === 'guest')
    .filter((record) => {
      if (params.guestRegistrationId && record.guestRegistrationId === params.guestRegistrationId) return true;
      if (normalizedBadgeCode && (record.badgeCode || '').trim() === normalizedBadgeCode) return true;
      if (normalizedName && normalizeLookupValue(record.personName) === normalizedName) return true;
      return false;
    })
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .at(-1);
}
