/**
 * Sends a push notification to the host employee when their guest checks in.
 * Falls back gracefully when the server is unreachable (offline mode).
 */

import { getDeviceConfig, getEffectiveServerUrl } from '@/lib/device-config';
import { createAuthHeaders } from '@/lib/auth';

export interface GuestArrivalNotification {
  guestName: string;
  guestCompany?: string;
  guestPhone?: string;
  purpose?: string;
  hostEmployeeId?: string;
  hostEmployeeName?: string;
  checkInTime: string;
  badgeCode?: string;
}

/**
 * Notify the host employee via the admin server API.
 * POST /api/hr/attendance/integrations/notifications/guest-arrival
 */
export async function notifyHostOfGuestArrival(
  notification: GuestArrivalNotification
): Promise<{ sent: boolean; error?: string }> {
  const config = getDeviceConfig();
  const serverUrl = getEffectiveServerUrl(config);

  if (!serverUrl || !config.apiKey) {
    return { sent: false, error: 'Server not configured' };
  }

  try {
    const baseUrl = serverUrl.replace(/\/$/, '');
    let url = `${baseUrl}/api/hr/attendance/integrations/notifications/guest-arrival`;
    if (import.meta.env.DEV && !url.startsWith('/api-proxy')) url = `/api-proxy/${url}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...createAuthHeaders(config.apiKey),
      },
      body: JSON.stringify({
        deviceName: config.deviceName,
        deviceLocation: config.deviceLocation,
        ...notification,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    return { sent: true };
  } catch (error) {
    console.warn('[HostNotification] Failed to notify host, will retry on sync:', error);
    // Queue for later delivery
    queueNotification(notification);
    return { sent: false, error: 'Server unreachable — notification queued' };
  }
}

// ── Offline queue for notifications ──

const NOTIFICATION_QUEUE_KEY = 'myde-notification-queue';

interface QueuedNotification {
  id: string;
  notification: GuestArrivalNotification;
  queuedAt: string;
  sent: boolean;
}

function getNotificationQueue(): QueuedNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATION_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveNotificationQueue(queue: QueuedNotification[]): void {
  localStorage.setItem(NOTIFICATION_QUEUE_KEY, JSON.stringify(queue));
}

function queueNotification(notification: GuestArrivalNotification): void {
  const queue = getNotificationQueue();
  queue.unshift({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    notification,
    queuedAt: new Date().toISOString(),
    sent: false,
  });
  saveNotificationQueue(queue);
}

/**
 * Retry sending queued notifications — called during sync cycles.
 */
export async function syncPendingNotifications(): Promise<number> {
  const config = getDeviceConfig();
  const serverUrl = getEffectiveServerUrl(config);
  if (!serverUrl || !config.apiKey) return 0;

  const queue = getNotificationQueue();
  const pending = queue.filter(n => !n.sent);
  let sent = 0;

  for (const item of pending) {
    try {
      const baseUrl = serverUrl.replace(/\/$/, '');
      let url = `${baseUrl}/api/hr/attendance/integrations/notifications/guest-arrival`;
      if (import.meta.env.DEV && !url.startsWith('/api-proxy')) url = `/api-proxy/${url}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...createAuthHeaders(config.apiKey),
        },
        body: JSON.stringify({
          deviceName: config.deviceName,
          deviceLocation: config.deviceLocation,
          ...item.notification,
        }),
      });

      if (response.ok) {
        item.sent = true;
        sent++;
      }
    } catch {
      // Will retry next cycle
    }
  }

  saveNotificationQueue(queue);
  return sent;
}
