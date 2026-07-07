/**
 * Employee data store — syncs employee records from the admin server
 * and caches them in localStorage for offline PIN/QR validation.
 */

import { createAuthHeaders } from './auth';

export interface SyncedEmployee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  avatar: string;
  pin?: string;        // hashed or plain PIN for offline validation
  qrCode?: string;     // personal QR code identifier
  faceEnrolled?: boolean;
}

const EMPLOYEE_STORE_KEY = 'myde-employee-store';
const LAST_SYNC_KEY = 'myde-employee-last-sync';
const SYNC_INTERVAL = 5 * 60_000; // 5 minutes

let syncTimer: ReturnType<typeof setInterval> | null = null;

// ── Local Storage ──

export function getLocalEmployees(): SyncedEmployee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEE_STORE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalEmployees(employees: SyncedEmployee[]): void {
  localStorage.setItem(EMPLOYEE_STORE_KEY, JSON.stringify(employees));
  localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
}

export function getLastSyncTime(): string | null {
  return localStorage.getItem(LAST_SYNC_KEY);
}

// ── Validation ──

async function sha256Hex(input: string): Promise<string> {
  if (!globalThis.crypto?.subtle) return '';
  const data = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function validatePin(pin: string): Promise<SyncedEmployee | null> {
  const employees = getLocalEmployees();
  const normalized = pin.trim();
  const hashed = await sha256Hex(normalized);

  return employees.find(e => {
    if (!e.pin) return false;
    return e.pin === normalized || (hashed ? e.pin === hashed : false);
  }) || null;
}

export function validateQrCode(code: string): SyncedEmployee | null {
  const employees = getLocalEmployees();
  return employees.find(
    e => e.qrCode && e.qrCode.toUpperCase() === code.trim().toUpperCase()
  ) || null;
}

export function findEmployeeById(id: string): SyncedEmployee | null {
  const employees = getLocalEmployees();
  return employees.find(e => e.id === id) || null;
}

// ── Server Sync ──

export async function syncEmployeesFromServer(
  serverUrl: string,
  apiKey: string
): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    // Use the correct integrations endpoint
    const baseUrl = serverUrl.replace(/\/$/, '');
    let url = `${baseUrl}/api/hr/attendance/integrations/devices/employees`;
    
    // Use proxy in development to avoid CORS issues
    if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
      url = `/api-proxy/${url}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...createAuthHeaders(apiKey),
      },
    });

    // Handle authentication errors specifically
    if (response.status === 401 || response.status === 403) {
      let errorDetails = 'Authentication failed';
      try {
        const errorData = await response.json();
        errorDetails = errorData.detail || errorData.message || JSON.stringify(errorData);
      } catch {
        // Ignore parse errors
      }
      return {
        success: false,
        count: 0,
        error: `Authentication error: ${errorDetails}. Please re-register the device.`,
      };
    }

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const data = await response.json();
    const employees: SyncedEmployee[] = data.employees || data;
    saveLocalEmployees(employees);
    return { success: true, count: employees.length };
  } catch (error) {
    return {
      success: false,
      count: 0,
      error: error instanceof Error ? error.message : 'Server unreachable',
    };
  }
}

export function startEmployeeSync(
  serverUrl: string,
  apiKey: string,
  onSync?: (result: { success: boolean; count: number }) => void
): void {
  stopEmployeeSync();
  // Initial sync
  syncEmployeesFromServer(serverUrl, apiKey).then(result => onSync?.(result));
  // Periodic sync
  syncTimer = setInterval(async () => {
    if (!navigator.onLine) return;
    const result = await syncEmployeesFromServer(serverUrl, apiKey);
    onSync?.(result);
  }, SYNC_INTERVAL);
}

export function stopEmployeeSync(): void {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
}
