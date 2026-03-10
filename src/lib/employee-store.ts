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

// ── Validation ──

export function validatePin(pin: string): SyncedEmployee | null {
  const employees = getLocalEmployees();
  return employees.find(e => e.pin === pin) || null;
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
    // If server is unreachable, fall back to mock data for demo
    const { employees: mockEmployees } = await import('@/lib/mock-data');
    const synced: SyncedEmployee[] = mockEmployees.map(emp => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      department: emp.department,
      position: emp.position,
      avatar: emp.avatar,
      pin: emp.id.replace('EMP', ''), // Demo: EMP001 → PIN 001
      qrCode: `MYDE-${emp.id}`,
      faceEnrolled: false,
    }));
    saveLocalEmployees(synced);
    return {
      success: true,
      count: synced.length,
      error: 'Used demo data (server unreachable)',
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
