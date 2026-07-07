import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { getGuestAccountsFromServer, type GuestAccount } from '@/lib/api';

interface ReturningGuestSearchProps {
  serverUrl?: string | null;
  apiKey?: string | null;
  onSelect: (account: GuestAccount) => void;
}

function formatLastVisit(lastVisitAt?: string): string | null {
  if (!lastVisitAt) return null;
  const date = new Date(lastVisitAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });
}

export default function ReturningGuestSearch({ serverUrl, apiKey, onSelect }: ReturningGuestSearchProps) {
  const [expanded, setExpanded] = useState(true);
  const [accounts, setAccounts] = useState<GuestAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!serverUrl || !apiKey) return;
    let cancelled = false;

    setLoading(true);
    setError('');
    void getGuestAccountsFromServer(serverUrl, apiKey).then((response) => {
      if (cancelled) return;
      if (!response.success || !response.data) {
        setError(response.error || 'Unable to load returning guests.');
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
    return accounts
      .filter((a) => a.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [accounts, query]);

  if (!serverUrl || !apiKey) return null;

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-4">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm">Returning Guest?</span>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-sm font-semibold text-primary underline underline-offset-2"
        >
          {expanded ? 'Hide' : 'Show'}
        </button>
      </div>

      {expanded && (
        <div className="pt-3 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search your name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 h-12 rounded-xl"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive font-medium">{error}</p>
          )}
          {loading && (
            <p className="text-sm text-muted-foreground font-medium">Loading returning guests…</p>
          )}

          {query.trim() && matches.length === 0 && !loading && (
            <p className="text-sm text-muted-foreground font-medium">No match found. Fill in your details below.</p>
          )}

          {matches.length > 0 && (
            <div className="rounded-xl border divide-y overflow-hidden">
              {matches.map((account) => {
                const lastVisit = formatLastVisit(account.lastVisitAt);
                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => { onSelect(account); setQuery(''); }}
                    className="w-full text-left p-3.5 bg-card hover:bg-muted/30 transition-colors flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold shrink-0">
                      {account.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{account.name}</div>
                      <div className="text-xs text-muted-foreground font-medium">
                        {[account.company, lastVisit ? `Last visit ${lastVisit}` : null].filter(Boolean).join(' • ')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
