import { useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getPeopleGuestsFromServer, type PeopleGuest } from '@/lib/api';
import { getOfflineQueue } from '@/lib/offline-store';

function buildCheckedInGuestsFromQueue(): PeopleGuest[] {
  const queue = getOfflineQueue();
  const latestByKey = new Map<string, ReturnType<typeof getOfflineQueue>[number]>();

  for (const record of queue) {
    if (record.personType !== 'guest') continue;

    const badgeCode = (record.badgeCode || record.guestRegistrationId || '').trim();
    const key = badgeCode || record.personName.trim().toLowerCase();
    if (!key) continue;

    const previous = latestByKey.get(key);
    if (!previous || record.timestamp > previous.timestamp) {
      latestByKey.set(key, record);
    }
  }

  return Array.from(latestByKey.values())
    .filter((record) => record.type === 'guest-check-in')
    .map((record) => {
      const badgeNumber = (record.badgeCode || record.guestRegistrationId || '').trim() || undefined;
      const id = badgeNumber || `guest-${record.personName.trim().toLowerCase()}`;

      return {
        id,
        name: record.personName,
        status: 'checked-in',
        checkedIn: true,
        checkedOut: false,
        checkedInAt: record.timestamp,
        badgeNumber,
        company: record.guestCompany,
        phone: record.guestPhone,
        hostEmployeeId: record.hostEmployeeId,
        hostEmployeeName: record.hostEmployeeName,
        purpose: record.guestPurpose,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function mergeGuests(serverGuests: PeopleGuest[], localGuests: PeopleGuest[]): PeopleGuest[] {
  const merged = new Map<string, PeopleGuest>();

  for (const guest of serverGuests) {
    const key = (guest.badgeNumber || guest.id || guest.name).trim().toLowerCase();
    if (!key) continue;
    merged.set(key, guest);
  }

  for (const guest of localGuests) {
    const key = (guest.badgeNumber || guest.id || guest.name).trim().toLowerCase();
    if (!key || merged.has(key)) continue;
    merged.set(key, guest);
  }

  return Array.from(merged.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export default function GuestList({
  serverUrl,
  apiKey,
  onCheckOut,
}: {
  serverUrl: string | null | undefined;
  apiKey: string | null | undefined;
  onCheckOut: (guest: PeopleGuest) => Promise<void> | void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [guests, setGuests] = useState<PeopleGuest[]>([]);
  const [query, setQuery] = useState('');
  const [checkingOutId, setCheckingOutId] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      setError('');
      const localGuests = buildCheckedInGuestsFromQueue();

      if (!serverUrl || !apiKey) {
        setGuests(localGuests);
        return;
      }

      const response = await getPeopleGuestsFromServer(serverUrl, apiKey);
      if (!response.success || !response.data) {
        setGuests(localGuests);
        setError(response.error || 'Unable to load guests from backend.');
        return;
      }

      setGuests(mergeGuests(response.data, localGuests));
    } catch {
      setGuests(buildCheckedInGuestsFromQueue());
      setError('Unable to load guests from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverUrl, apiKey]);

  const checkedInGuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guests
      .filter((g) => (q ? g.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [guests, query]);

  const handleCheckOut = async (guest: PeopleGuest) => {
    setCheckingOutId(guest.id);
    setError('');
    try {
      await onCheckOut(guest);
      setGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch {
      setError('Unable to check out guest. Please try again.');
    } finally {
      setCheckingOutId(null);
    }
  };

  if (!serverUrl || !apiKey) {
    return (
      <div className="text-center text-sm text-muted-foreground font-medium">
        Kiosk is not configured to sync guests.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search guest name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 h-12 rounded-xl"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={refresh}
          disabled={loading}
          className="h-12 rounded-xl px-4"
          aria-label="Refresh guests"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {error && (
        <p className="text-sm text-destructive font-medium text-center">{error}</p>
      )}

      <div className="bg-muted/20 rounded-2xl border">
        <ScrollArea className="max-h-[48vh]">
          <div className="p-2">
            {checkedInGuests.length === 0 && !loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground font-medium">
                No guests currently checked in.
              </div>
            ) : (
              <div className="space-y-2">
                {checkedInGuests.map((guest) => {
                  const disabled = checkingOutId === guest.id;
                  return (
                    <div
                      
                      className="w-full flex items-center justify-between gap-4 p-4 rounded-xl bg-card border hover:border-primary/30 hover:shadow-sm transition-all touch-manipulation disabled:opacity-60 disabled:pointer-events-none"
                    >
                      <div className="text-left">
                        <div className="font-bold">{guest.name}</div>
                        {(guest.hostEmployeeName || guest.purpose) && (
                          <div className="text-xs text-muted-foreground font-medium">
                            {guest.purpose ? `Purpose: ${guest.purpose}` : ''}
                            {guest.purpose && guest.hostEmployeeName ? ' • ' : ''}
                            {guest.hostEmployeeName ? `Host: ${guest.hostEmployeeName}` : ''}
                          </div>
                        )}
                      </div>
                      <button
                        key={guest.id}
                        onClick={() => void handleCheckOut(guest)}
                        disabled={disabled}
                      >
                      <div className="flex items-center gap-2 text-info font-semibold">
                        <LogOut className="w-4 h-4" />
                        {disabled ? 'Checking out…' : 'Check out'}
                      </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
