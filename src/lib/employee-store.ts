/**
 * Employee data store — syncs employee records from the admin server
 * and caches them in localStorage for offline PIN/QR validation.
 */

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

// ── Helpers ──

export async function sha256(message: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Validation ──

export async function validatePin(pin: string): Promise<SyncedEmployee | null> {
  const employees = getLocalEmployees();
  const hash = await sha256(pin);
  return employees.find(e => e.pin === hash) || null;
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
    const response = await fetch(`${serverUrl}/api/hr/attendance/integrations/devices/employees`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const data = await response.json();
    const employees: SyncedEmployee[] = data.employees || data;
    saveLocalEmployees(employees);
    return { success: true, count: employees.length };
  } catch (error) {
    console.error('Sync failed:', error);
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
