/**
 * Offline-first check-in/out storage.
 * Records are saved to localStorage immediately and synced to the server when online.
 */

export interface OfflineCheckIn {
  id: string;
  type: 'employee-check-in' | 'employee-check-out' | 'guest-check-in' | 'guest-check-out';
  personName: string;
  personType: 'employee' | 'guest';
  method: 'qr' | 'face' | 'pin' | 'form';
  timestamp: string;
  synced: boolean;
  // Employee fields
  employeeId?: string;
  pin?: string;
  // Guest fields
  guestCompany?: string;
  guestPhone?: string;
  guestPurpose?: string;
  hostEmployeeId?: string;
  hostEmployeeName?: string;
  notes?: string;
  // Photo data for face recognition
  faceImageData?: string;
}

const QUEUE_KEY = 'myde-offline-queue';
const SYNC_INTERVAL = 30_000; // 30s

let syncTimer: ReturnType<typeof setInterval> | null = null;

export function getOfflineQueue(): OfflineCheckIn[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveQueue(queue: OfflineCheckIn[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function addCheckIn(record: Omit<OfflineCheckIn, 'id' | 'synced' | 'timestamp'>): OfflineCheckIn {
  const entry: OfflineCheckIn = {
    ...record,
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    synced: false,
  };
  const queue = getOfflineQueue();
  queue.unshift(entry);
  saveQueue(queue);
  return entry;
}

export function getPendingCount(): number {
  return getOfflineQueue().filter(r => !r.synced).length;
}

export function getRecentRecords(limit = 20): OfflineCheckIn[] {
  return getOfflineQueue().slice(0, limit);
}

/**
 * Attempt to sync unsynced records to the server.
 * In production this would POST to the admin server API.
 */
export async function syncToServer(serverUrl: string, apiKey: string): Promise<{ synced: number; failed: number }> {
  const queue = getOfflineQueue();
  const pending = queue.filter(r => !r.synced);

  if (pending.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;

  for (const record of pending) {
    try {
      const endpoint = record.personType === 'employee' 
        ? `${serverUrl}/api/hr/attendance/integrations/checkins/employees`
        : `${serverUrl}/api/hr/attendance/integrations/checkins/guests`;
        
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(record),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Sync failed for record:', record.id, errorData);
        failed++;
        continue;
      }

      record.synced = true;
      synced++;
    } catch (err) {
      console.error('Network error during sync:', err);
      failed++;
    }
  }

  saveQueue(queue);
  return { synced, failed };
}

export function startAutoSync(serverUrl: string, apiKey: string, onSync?: (result: { synced: number; failed: number }) => void): void {
  stopAutoSync();
  syncTimer = setInterval(async () => {
    if (!navigator.onLine) return;
    const result = await syncToServer(serverUrl, apiKey);
    if (result.synced > 0) onSync?.(result);
  }, SYNC_INTERVAL);
}

export function stopAutoSync(): void {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
}

export function clearSyncedRecords(): void {
  const queue = getOfflineQueue().filter(r => !r.synced);
  saveQueue(queue);
}

export function clearAllRecords(): void {
  saveQueue([]);
}
