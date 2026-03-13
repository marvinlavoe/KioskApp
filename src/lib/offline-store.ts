/**
 * Offline-first check-in/out storage.
 * Records are saved to localStorage immediately and synced to the server when online.
 */

import { postIntegrationCheckIn, type IntegrationCheckInRequest } from './api';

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
  guestRegistrationId?: string;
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
 * In production this POSTs to the integrations check-ins endpoint.
 */
export async function syncToServer(
  serverUrl: string,
  apiKey: string,
  deviceId?: string
): Promise<{ synced: number; failed: number }> {
  const queue = getOfflineQueue();
  const pending = queue.filter(r => !r.synced);

  if (pending.length === 0) return { synced: 0, failed: 0 };

  if (!serverUrl) return { synced: 0, failed: pending.length };
  if (!apiKey) return { synced: 0, failed: pending.length };

  let synced = 0;
  let failed = 0;

  for (const record of pending) {
    try {
      const { synced: _synced, ...rest } = record;
      const payload: IntegrationCheckInRequest = {
        ...rest,
        deviceId,
      };

      const res = await postIntegrationCheckIn(serverUrl, apiKey, payload);
      if (!res.success) throw new Error(res.error || 'Server error');
      record.synced = true;
      synced++;
    } catch {
      failed++;
    }
  }

  saveQueue(queue);
  return { synced, failed };
}

export function startAutoSync(
  serverUrl: string,
  apiKey: string,
  deviceId?: string,
  onSync?: (result: { synced: number; failed: number }) => void
): void {
  stopAutoSync();
  syncTimer = setInterval(async () => {
    if (!navigator.onLine) return;
    const result = await syncToServer(serverUrl, apiKey, deviceId);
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
