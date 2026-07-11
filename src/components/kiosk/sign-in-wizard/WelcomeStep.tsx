import { Check } from 'lucide-react';
import { soundButtonPress } from '@/lib/haptics';

interface WelcomeStepProps {
  onSelectReturning: () => void;
  onSelectFirstVisit: () => void;
}

export default function WelcomeStep({ onSelectReturning, onSelectFirstVisit }: WelcomeStepProps) {
  const handleSelect = (action: () => void) => {
    soundButtonPress();
    action();
  };

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-6 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Welcome</h2>
        <p className="text-base sm:text-lg text-muted-foreground font-medium">
          Let&apos;s get you signed in
        </p>
      </div>

      <div>
        <p className="text-center text-lg font-semibold mb-4">Have you visited before?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelect(onSelectReturning)}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-border bg-card hover:border-primary/40 hover:bg-accent/30 active:scale-[0.98] transition-all touch-manipulation min-h-[120px]"
            aria-label="Yes, I've visited before"
          >
            <div className="w-12 h-12 rounded-full teams-gradient flex items-center justify-center shadow-sm">
              <Check className="w-6 h-6 text-primary-foreground" aria-hidden="true" />
            </div>
            <div className="text-center">
              <p className="font-bold text-lg">Yes</p>
              <p className="text-sm text-muted-foreground font-medium">I&apos;ve visited before</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelect(onSelectFirstVisit)}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-border bg-card hover:border-primary/40 hover:bg-accent/30 active:scale-[0.98] transition-all touch-manipulation min-h-[120px]"
            aria-label="No, this is my first visit"
          >
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-sm">
              <Check className="w-6 h-6 text-accent-foreground" aria-hidden="true" />
            </div>
            <div className="text-center">
              <p className="font-bold text-lg">No</p>
              <p className="text-sm text-muted-foreground font-medium">This is my first visit</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
