import { LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import EmployeeSearch from '@/components/EmployeeSearch';
import ReturningGuestSearch from '@/components/kiosk/ReturningGuestSearch';
import { visitPurposes } from '@/lib/kiosk-helpers';
import type { GuestAccount } from '@/lib/api';

interface GuestCheckInFormProps {
  serverUrl?: string | null;
  apiKey?: string | null;
  guestName: string;
  guestEmail: string;
  guestCompany: string;
  guestPhone: string;
  guestPurpose: string;
  guestHost: string;
  guestNotes: string;
  guestCheckInError: string;
  guestPhoneError: string;
  onSelectReturningGuest: (account: GuestAccount) => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onCompanyChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onPurposeChange: (value: string) => void;
  onHostChange: (id: string, name: string) => void;
  onNotesChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function GuestCheckInForm({
  serverUrl,
  apiKey,
  guestName,
  guestEmail,
  guestCompany,
  guestPhone,
  guestPurpose,
  guestHost,
  guestNotes,
  guestCheckInError,
  guestPhoneError,
  onSelectReturningGuest,
  onNameChange,
  onEmailChange,
  onCompanyChange,
  onPhoneChange,
  onPurposeChange,
  onHostChange,
  onNotesChange,
  onSubmit,
}: GuestCheckInFormProps) {
  return (
    <div className="animate-slide-up space-y-4">
      <ReturningGuestSearch serverUrl={serverUrl} apiKey={apiKey} onSelect={onSelectReturningGuest} />
      <div className="bg-card rounded-2xl border shadow-sm max-h-[60vh] overflow-y-auto">
        <div className="p-5 border-b">
          <h2 className="font-bold text-lg">Sign In</h2>
          <p className="text-sm text-muted-foreground">Please fill in your details</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-sm font-semibold mb-1.5 block">Full Name *</label>
            <Input placeholder="Your full name" value={guestName} onChange={(e) => onNameChange(e.target.value)} required className="text-base h-12 rounded-xl" />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block">Email Address</label>
            <Input type="email" placeholder="Email (optional)" value={guestEmail} onChange={(e) => onEmailChange(e.target.value)} className="text-base h-12 rounded-xl" />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block">Company / Organization</label>
            <Input placeholder="Company name" value={guestCompany} onChange={(e) => onCompanyChange(e.target.value)} className="text-base h-12 rounded-xl" />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block">Phone Number</label>
            <Input
              type="tel"
              inputMode="tel"
              placeholder="Phone number"
              value={guestPhone}
              onChange={(e) => onPhoneChange(e.target.value.replace(/[^0-9+\-()\s]/g, ''))}
              className="text-base h-12 rounded-xl"
              required
              aria-invalid={Boolean(guestPhoneError)}
            />
            {guestPhoneError && (
              <p className="text-sm text-destructive font-medium mt-1.5">{guestPhoneError}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-semibold mb-2 block">Purpose of Visit *</label>
            <div className="grid grid-cols-2 gap-2">
              {visitPurposes.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => onPurposeChange(p.value)}
                  className={`flex items-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-all touch-manipulation ${
                    guestPurpose === p.value
                      ? 'border-primary bg-accent text-accent-foreground shadow-sm'
                      : 'border-border hover:bg-muted/30'
                  }`}
                >
                  <p.icon className="w-4 h-4" />
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block">Person You're Visiting *</label>
            <EmployeeSearch value={guestHost} onChange={onHostChange} required placeholder="Search by name..." />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block">Additional Notes</label>
            <Textarea placeholder="Any additional information..." value={guestNotes} onChange={(e) => onNotesChange(e.target.value)} rows={2} className="rounded-xl" />
          </div>
          {guestCheckInError && (
            <p className="text-sm text-destructive font-medium text-center">{guestCheckInError}</p>
          )}
          <Button type="submit" size="lg" className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold">
            <LogIn className="w-5 h-5 mr-2" /> Sign In as Guest
          </Button>
        </form>
      </div>
    </div>
  );
}
