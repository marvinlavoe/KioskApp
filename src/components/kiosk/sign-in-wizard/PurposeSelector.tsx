import { visitPurposes } from '@/lib/kiosk-helpers';
import { soundButtonPress } from '@/lib/haptics';

interface PurposeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function PurposeSelector({ value, onChange }: PurposeSelectorProps) {
  return (
    <div
      className="grid grid-cols-2 gap-2.5"
      role="radiogroup"
      aria-label="Purpose of visit"
    >
      {visitPurposes.map((purpose) => {
        const selected = value === purpose.value;
        const Icon = purpose.icon;

        return (
          <button
            key={purpose.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              soundButtonPress();
              onChange(purpose.value);
            }}
            className={`flex items-center gap-2.5 p-4 rounded-xl border-2 text-sm sm:text-base font-semibold transition-all touch-manipulation min-h-[56px] ${
              selected
                ? 'border-primary bg-accent text-accent-foreground shadow-sm'
                : 'border-border hover:bg-muted/30 hover:border-primary/20'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-left">{purpose.label}</span>
          </button>
        );
      })}
    </div>
  );
}
