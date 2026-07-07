import { CheckCircle2, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GuestBadge, { type GuestBadgeData } from '@/components/GuestBadge';

type FlowMode = 'check-in' | 'check-out';

interface KioskSuccessScreenProps {
  successMode: FlowMode;
  successName: string;
  successIsGuest: boolean;
  redirectSeconds: number | null;
  badgeData: GuestBadgeData | null;
  showBadge: boolean;
  onShowBadge: () => void;
  onBadgeClose: () => void;
}

export default function KioskSuccessScreen({
  successMode,
  successName,
  successIsGuest,
  redirectSeconds,
  badgeData,
  showBadge,
  onShowBadge,
  onBadgeClose,
}: KioskSuccessScreenProps) {
  const isOut = successMode === 'check-out';

  return (
    <div className="h-screen flex items-center justify-center bg-background p-6 sm:p-10 lg:p-16">
      <div className="text-center animate-slide-up">
        <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg ${isOut ? 'bg-info/10' : 'bg-success/10'}`}>
          <CheckCircle2 className={`w-14 h-14 sm:w-16 sm:h-16 ${isOut ? 'text-info' : 'text-success'}`} />
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold">
          {isOut ? 'Check-Out Successful!' : 'Check-In Successful!'}
        </h2>
        <p className="text-muted-foreground text-lg sm:text-xl mt-3 font-medium">
          {isOut ? 'Goodbye' : 'Welcome'}, {successName}
        </p>
        {successIsGuest && (
          <span className="inline-block mt-3 text-sm px-4 py-1.5 rounded-full bg-accent text-accent-foreground font-semibold">
            Guest {isOut ? 'checked out' : 'visitor'}
          </span>
        )}
        <p className="text-base text-muted-foreground mt-3">
          {new Date().toLocaleTimeString()}
        </p>
        {redirectSeconds !== null && (
          <p className="text-sm text-muted-foreground mt-2 font-medium">
            Returning to start in {redirectSeconds}s…
          </p>
        )}
        {/* Print badge button for guests who checked in */}
        {successIsGuest && !isOut && badgeData && !showBadge && (
          <Button
            onClick={onShowBadge}
            className="mt-6 teams-gradient text-primary-foreground border-0 h-12 rounded-xl font-bold touch-manipulation shadow-lg"
          >
            <Printer className="w-4 h-4 mr-2" /> Print Visitor Badge
          </Button>
        )}
      </div>

      {/* Guest badge overlay */}
      {showBadge && badgeData && (
        <GuestBadge data={badgeData} onClose={onBadgeClose} />
      )}
    </div>
  );
}
