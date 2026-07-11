import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getGuestAccountsFromServer, type GuestAccount } from '@/lib/api';
import { toUserFriendlyError } from './error-messages';

interface ReturningGuestSearchStepProps {
  serverUrl?: string | null;
  apiKey?: string | null;
  onSelect: (account: GuestAccount) => void;
  onManualSignIn: () => void;
  onBack: () => void;
}

function formatLastVisit(lastVisitAt?: string): string | null {
  if (!lastVisitAt) return null;
  const date = new Date(lastVisitAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function normalizePhone(value: string): string {
  return value.replace(/\D/g, '');
}

export default function ReturningGuestSearchStep({
  serverUrl,
  apiKey,
  onSelect,
  onManualSignIn,
  onBack,
}: ReturningGuestSearchStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [accounts, setAccounts] = useState<GuestAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!serverUrl || !apiKey) {
      setError("We couldn't load returning visitor records. You can still sign in manually.");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    void getGuestAccountsFromServer(serverUrl, apiKey).then((response) => {
      if (cancelled) return;
      if (!response.success || !response.data) {
        setError(toUserFriendlyError(response.error || 'Unable to load returning guests.'));
        return;
      }
      setAccounts(response.data);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [serverUrl, apiKey]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const phoneQuery = normalizePhone(q);

    return accounts
      .filter((account) => {
        const nameMatch = account.name.toLowerCase().includes(q);
        const phoneMatch = phoneQuery.length >= 3
          && normalizePhone(account.phone || '').includes(phoneQuery);
        return nameMatch || phoneMatch;
      })
      .slice(0, 8);
  }, [accounts, query]);

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-6 sm:p-8 space-y-5">
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold">Find Your Record</h2>
        <p className="text-sm sm:text-base text-muted-foreground font-medium">
          Search by name or phone number
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" aria-hidden="true" />
        <Input
          ref={inputRef}
          placeholder="Search your name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-12 h-14 sm:h-16 text-base sm:text-lg rounded-xl"
          aria-label="Search returning visitors by name or phone number"
          autoComplete="name"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive font-medium text-center" role="alert">{error}</p>
      )}
      {loading && (
        <p className="text-sm text-muted-foreground font-medium text-center">Loading records…</p>
      )}

      {query.trim() && matches.length === 0 && !loading && !error && (
        <p className="text-sm text-muted-foreground font-medium text-center">
          No match found. Try a different search or sign in manually.
        </p>
      )}

      {matches.length > 0 && (
        <div className="rounded-xl border divide-y overflow-hidden max-h-[40vh] overflow-y-auto" role="listbox" aria-label="Search results">
          {matches.map((account) => {
            const lastVisit = formatLastVisit(account.lastVisitAt);
            return (
              <button
                key={account.id}
                type="button"
                role="option"
                onClick={() => { onSelect(account); setQuery(''); }}
                className="w-full text-left p-4 bg-card hover:bg-muted/30 active:bg-accent/40 transition-colors flex items-center gap-4 touch-manipulation min-h-[72px]"
              >
                <div className="w-11 h-11 rounded-full teams-gradient flex items-center justify-center text-primary-foreground font-bold shrink-0 text-lg">
                  {account.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-base truncate">{account.name}</div>
                  <div className="text-sm text-muted-foreground font-medium truncate">
                    {[account.company, lastVisit ? `Last visit ${lastVisit}` : null].filter(Boolean).join(' • ')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-semibold touch-manipulation"
        >
          Back
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onManualSignIn}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-semibold touch-manipulation"
        >
          Sign in manually
        </Button>
      </div>
    </div>
  );
}
