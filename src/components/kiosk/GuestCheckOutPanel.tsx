import GuestList from '@/components/GuestList';
import type { PeopleGuest } from '@/lib/api';

interface GuestCheckOutPanelProps {
  guestSignOutError: string;
  serverUrl?: string;
  apiKey?: string;
  onCheckOut: (guest: PeopleGuest) => void;
}

export default function GuestCheckOutPanel({ guestSignOutError, serverUrl, apiKey, onCheckOut }: GuestCheckOutPanelProps) {
  return (
    <div className="animate-slide-up">
      <div className="bg-card rounded-2xl border shadow-sm">
        <div className="p-5 border-b">
          <h2 className="font-bold text-lg">Guest Sign Out</h2>
          <p className="text-sm text-muted-foreground">Search and select your name to sign out</p>
        </div>
        <div className="p-5 space-y-4">
          {guestSignOutError && (
            <p className="text-sm text-destructive font-medium text-center">{guestSignOutError}</p>
          )}
          <GuestList
            serverUrl={serverUrl}
            apiKey={apiKey}
            onCheckOut={onCheckOut}
          />
        </div>
      </div>
    </div>
  );
}
