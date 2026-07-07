/**
 * Offline-first check-in/out storage.
 * Records are saved to localStorage immediately and synced to the server when online.
 */

import { postIntegrationCheckIn, type IntegrationCheckInRequest } from './api';

function sanitizeGuestRegistrationId(
  guestRegistrationId?: string,
  badgeCode?: string
): string | undefined {
  const normalizedRegistrationId = (guestRegistrationId || '').trim();
  const normalizedBadgeCode = (badgeCode || '').trim();

  if (!normalizedRegistrationId) return undefined;
  if (normalizedBadgeCode && normalizedRegistrationId === normalizedBadgeCode) return undefined;
  if (/^MYDE-/i.test(normalizedRegistrationId)) return undefined;

  return normalizedRegistrationId;
}

export interface OfflineCheckIn {
  id: string;
  type: 'employee-check-in' | 'employee-check-out' | 'guest-check-in' | 'guest-check-out';
  personName: string;
  personType: 'employee' | 'guest';
  method: 'qr' | 'face' | 'pin' | 'form';
  timestamp: string;
  synced: boolean;
  // Sync metadata (local-only; never sent to server)
  syncedAt?: string;
  syncSource?: 'auto' | 'manual';
  // Employee fields
  employeeId?: string;
  pin?: string;
  // Guest fields
  guestRegistrationId?: string;
  // Local badge/QR identifier used by the kiosk for guest checkout flows.
  badgeCode?: string;
  guestCompany?: string;
  guestPhone?: string;
  guestEmail?: string;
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
let onlineListener: (() => void) | null = null;
let syncInFlight: Promise<{ synced: number; failed: number }> | null = null;
let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let syncDebouncedPromise: Promise<{ synced: number; failed: number }> | null = null;
let syncDebouncedResolve: ((result: { synced: number; failed: number }) => void) | null = null;
let syncRerunRequested = false;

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

export function addSyncedCheckIn(
  record: Omit<OfflineCheckIn, 'id' | 'synced' | 'timestamp' | 'syncedAt'>,
  options?: { syncedAt?: string; syncSource?: 'auto' | 'manual' }
): OfflineCheckIn {
  const entry: OfflineCheckIn = {
    ...record,
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    synced: true,
    syncedAt: options?.syncedAt ?? new Date().toISOString(),
    syncSource: options?.syncSource ?? 'manual',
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
  deviceId?: string,
  options?: { source?: 'auto' | 'manual' }
): Promise<{ synced: number; failed: number }> {
  const queue = getOfflineQueue();
  // Sync oldest-first so dependent events (e.g. guest check-out after check-in) arrive in order.
  const pending = queue
    .filter(r => !r.synced)
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  if (pending.length === 0) return { synced: 0, failed: 0 };

  if (!serverUrl) return { synced: 0, failed: pending.length };
  if (!apiKey) return { synced: 0, failed: pending.length };

  let synced = 0;
  let failed = 0;
  const source = options?.source ?? 'auto';

  for (const record of pending) {
    try {
      const {
        synced: _synced,
        syncedAt: _syncedAt,
        syncSource: _syncSource,
        badgeCode: _badgeCode,
        ...rest
      } = record;
      const guestRegistrationId = record.personType === 'guest'
        ? sanitizeGuestRegistrationId(record.guestRegistrationId, record.badgeCode)
        : record.guestRegistrationId;
      const payload: IntegrationCheckInRequest = {
        ...rest,
        guestRegistrationId,
        deviceId,
      };

      const res = await postIntegrationCheckIn(serverUrl, apiKey, payload);
      const detail = typeof res.data === 'object'
        && res.data !== null
        && 'detail' in res.data
        && typeof res.data.detail === 'string'
        ? res.data.detail
        : undefined;
      const isAlreadyHandledConflict = Boolean(detail && /already checked (in|out)/i.test(detail));

      if (!res.success && !isAlreadyHandledConflict) throw new Error(res.error || 'Server error');
      record.synced = true;
      record.syncedAt = new Date().toISOString();
      record.syncSource = source;
      synced++;
    } catch {
      failed++;
    }
  }

  saveQueue(queue);
  return { synced, failed };
}

/**
 * Request a sync run (debounced + single-flight).
 * Safe to call after every check-in/out; failures keep records pending.
 */
export function requestSync(
  serverUrl: string,
  apiKey: string,
  deviceId?: string,
  options?: { debounceMs?: number; source?: 'auto' | 'manual' }
): Promise<{ synced: number; failed: number }> {
  const debounceMs = options?.debounceMs ?? 250;
  const source = options?.source ?? 'auto';

  if (!navigator.onLine) {
    return Promise.resolve({ synced: 0, failed: getPendingCount() });
  }

  if (!serverUrl || !apiKey) {
    return Promise.resolve({ synced: 0, failed: getPendingCount() });
  }

  if (syncInFlight) {
    syncRerunRequested = true;
    return syncInFlight;
  }

  if (!syncDebouncedPromise) {
    syncDebouncedPromise = new Promise((resolve) => {
      syncDebouncedResolve = resolve;
    });
  }

  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);

  syncDebounceTimer = setTimeout(async () => {
    syncDebounceTimer = null;

    const resolve = syncDebouncedResolve;
    const promise = syncDebouncedPromise;
    syncDebouncedResolve = null;
    syncDebouncedPromise = null;

    if (!resolve || !promise) return;

    if (syncInFlight) {
      syncRerunRequested = true;
      resolve(await syncInFlight);
      return;
    }

    const run = async (): Promise<{ synced: number; failed: number }> => {
      return syncToServer(serverUrl, apiKey, deviceId, { source });
    };

    syncInFlight = (async () => {
      let lastResult = await run();
      while (syncRerunRequested) {
        syncRerunRequested = false;
        const next = await run();
        lastResult = { synced: lastResult.synced + next.synced, failed: next.failed };
        if (next.synced === 0) break;
      }
      return lastResult;
    })();

    try {
      resolve(await syncInFlight);
    } finally {
      syncInFlight = null;
    }
  }, debounceMs);

  return syncDebouncedPromise;
}

export function startAutoSync(
  serverUrl: string,
  apiKey: string,
  deviceId?: string,
  onSync?: (result: { synced: number; failed: number }) => void,
  options?: { intervalMs?: number; syncOnOnline?: boolean; syncImmediately?: boolean }
): void {
  stopAutoSync();

  const intervalMs = options?.intervalMs ?? SYNC_INTERVAL;
  const syncOnOnline = options?.syncOnOnline ?? true;
  const syncImmediately = options?.syncImmediately ?? true;

  const syncOnce = async () => {
    const result = await requestSync(serverUrl, apiKey, deviceId, { debounceMs: 500, source: 'auto' });
    if (result.synced > 0) onSync?.(result);
  };

  if (syncImmediately) void syncOnce();

  if (syncOnOnline) {
    onlineListener = () => void syncOnce();
    window.addEventListener('online', onlineListener);
  }

  if (intervalMs > 0) {
    syncTimer = setInterval(() => {
      if (!navigator.onLine) return;
      void syncOnce();
    }, intervalMs);
  }
}

export function stopAutoSync(): void {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
  if (onlineListener) {
    window.removeEventListener('online', onlineListener);
    onlineListener = null;
  }
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
  }
  syncDebouncedPromise = null;
  syncDebouncedResolve = null;
  syncRerunRequested = false;
}

export function clearSyncedRecords(): void {
  const queue = getOfflineQueue().filter(r => !r.synced);
  saveQueue(queue);
}
