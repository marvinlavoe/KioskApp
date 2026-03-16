import { useState } from 'react';
import { Delete, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PinPadProps {
  onSubmit: (pin: string) => void;
  onBack: () => void;
  submitLabel?: string;
  maxLength?: number;
  minLength?: number;
}

export default function PinPad({ onSubmit, onBack, submitLabel = 'Submit', maxLength = 6, minLength = 4 }: PinPadProps) {
  const [pin, setPin] = useState('');

  const handleDigit = (digit: string) => {
    if (pin.length < maxLength) setPin(prev => prev + digit);
  };

  const handleDelete = () => setPin(prev => prev.slice(0, -1));
  const handleClear = () => setPin('');
  const canSubmit = pin.length >= minLength;

  return (
    <div className="space-y-6 md:space-y-8 animate-slide-up mb-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-base text-muted-foreground hover:text-foreground transition-colors touch-manipulation"
      >
        <ArrowLeft className="w-5 h-5" /> Back
      </button>

      <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-center">Enter Your PIN</h2>

      {/* PIN Display */}
      <div className="flex justify-center gap-3 md:gap-4">
        {Array.from({ length: maxLength }).map((_, i) => (
          <div
            key={i}
            className={`w-12 h-14 sm:w-14 sm:h-16 md:w-16 md:h-[4.5rem] rounded-xl border-2 flex items-center justify-center text-2xl sm:text-3xl font-bold transition-all ${
              i < pin.length
                ? 'border-primary bg-accent text-foreground'
                : i === pin.length
                ? 'border-primary/50 bg-background'
                : 'border-border bg-muted/30'
            }`}
          >
            {i < pin.length ? '●' : ''}
          </div>
        ))}
      </div>

      <p className="text-center text-sm md:text-base text-muted-foreground">
        {pin.length < minLength
          ? `Enter at least ${minLength} digits`
          : `${pin.length}/${maxLength} digits`}
      </p>

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-xs md:max-w-sm mx-auto">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit => (
          <button
            key={digit}
            onClick={() => handleDigit(digit)}
            className="h-16 sm:h-18 md:h-20 text-2xl sm:text-3xl md:text-4xl font-semibold rounded-xl border bg-card hover:bg-accent active:scale-95 transition-all touch-manipulation"
          >
            {digit}
          </button>
        ))}
        <button
          onClick={handleClear}
          className="h-16 sm:h-18 md:h-20 text-sm md:text-base font-medium rounded-xl border bg-card hover:bg-accent active:scale-95 transition-all touch-manipulation text-muted-foreground"
        >
          Clear
        </button>
        <button
          onClick={() => handleDigit('0')}
          className="h-16 sm:h-18 md:h-20 text-2xl sm:text-3xl md:text-4xl font-semibold rounded-xl border bg-card hover:bg-accent active:scale-95 transition-all touch-manipulation"
        >
          0
        </button>
        <button
          onClick={handleDelete}
          className="h-16 sm:h-18 md:h-20 rounded-xl border bg-card hover:bg-accent active:scale-95 transition-all touch-manipulation flex items-center justify-center"
        >
          <Delete className="w-6 h-6 md:w-7 md:h-7 text-muted-foreground" />
        </button>
      </div>

      <Button
        onClick={() => canSubmit && onSubmit(pin)}
        disabled={!canSubmit}
        size="lg"
        className="w-full max-w-xs md:max-w-sm mx-auto flex items-center justify-center teams-gradient text-primary-foreground border-0 text-lg md:text-xl py-6 md:py-7 rounded-xl touch-manipulation disabled:opacity-40"
      >
        {submitLabel}
      </Button>
    </div>
  );
}
