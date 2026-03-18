/**
 * Guest data store — syncs guest registrations from the admin server
 * and caches them in localStorage for offline QR validation.
 */

export interface GuestPreRegistration {
    id: string;
    guestName: string;
    guestEmail?: string;
    guestCompany?: string;
    guestPhone?: string;
    purpose: string;
    hostEmployeeId: string;
    hostEmployeeName: string;
    visitDate: string;
    visitEndDate?: string;
    notes?: string;
    qrCode: string;
    qrType: 'one-time' | 'short-term' | 'continuous';
    usesRemaining?: number;
    status: 'active' | 'used' | 'expired' | 'cancelled';
}

const GUEST_STORE_KEY = 'myde-guest-store';
const LAST_SYNC_KEY = 'myde-guest-last-sync';
const SYNC_INTERVAL = 5 * 60_000; // 5 minutes

let syncTimer: ReturnType<typeof setInterval> | null = null;

export function getLocalGuests(): GuestPreRegistration[] {
    try {
        const raw = localStorage.getItem(GUEST_STORE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function saveLocalGuests(guests: GuestPreRegistration[]): void {
    localStorage.setItem(GUEST_STORE_KEY, JSON.stringify(guests));
    localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
}

export function validateGuestQrCode(code: string): GuestPreRegistration | null {
    const guests = getLocalGuests();
    const normalizedCode = code.trim().toUpperCase();
    const today = new Date().toISOString().split('T')[0];

    return guests.find(g => {
        if (g.qrCode.toUpperCase() !== normalizedCode) return false;
        if (g.status !== 'active') return false;

        // Date validation
        if (g.visitDate > today) return false; // Not started yet
        if (g.visitEndDate && g.visitEndDate < today) return false; // Expired

        // Usage validation (only for one-time or short-term with limits if any)
        if (g.qrType === 'one-time' && (g.usesRemaining || 0) <= 0) return false;

        return true;
    }) || null;
}

export async function syncGuestsFromServer(
    serverUrl: string,
    apiKey: string
): Promise<{ success: boolean; count: number; error?: string }> {
    try {
        const response = await fetch(`${serverUrl}/api/hr/attendance/integrations/devices/guests`, {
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
        const registrations: GuestPreRegistration[] = data.registrations || data;
        saveLocalGuests(registrations);
        return { success: true, count: registrations.length };
    } catch (error) {
        console.error('Guest sync failed:', error);
        return {
            success: false,
            count: 0,
            error: error instanceof Error ? error.message : 'Server unreachable',
        };
    }
}

export function startGuestSync(
    serverUrl: string,
    apiKey: string,
    onSync?: (result: { success: boolean; count: number }) => void
): void {
    stopGuestSync();
    // Initial sync
    syncGuestsFromServer(serverUrl, apiKey).then(result => onSync?.(result));
    // Periodic sync
    syncTimer = setInterval(async () => {
        if (!navigator.onLine) return;
        const result = await syncGuestsFromServer(serverUrl, apiKey);
        onSync?.(result);
    }, SYNC_INTERVAL);
}

export function stopGuestSync(): void {
    if (syncTimer) {
        clearInterval(syncTimer);
        syncTimer = null;
    }
}
