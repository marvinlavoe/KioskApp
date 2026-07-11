import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ProgressIndicator from './ProgressIndicator';

interface ContactInfoStepProps {
  phone: string;
  email: string;
  phoneError: string;
  onPhoneChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export default function ContactInfoStep({
  phone,
  email,
  phoneError,
  onPhoneChange,
  onEmailChange,
  onContinue,
  onBack,
}: ContactInfoStepProps) {
  const phoneRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    phoneRef.current?.focus();
  }, []);

  const handleContinue = () => {
    onContinue();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleContinue();
    }
  };

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-6 sm:p-8 space-y-6">
      <ProgressIndicator currentStep={2} totalSteps={3} />

      <div className="space-y-4">
        <div>
          <label htmlFor="guest-phone" className="text-base sm:text-lg font-bold block mb-2">
            Phone Number *
          </label>
          <Input
            id="guest-phone"
            ref={phoneRef}
            type="tel"
            inputMode="numeric"
            placeholder="Your phone number"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value.replace(/[^0-9+\-()\s]/g, ''))}
            onKeyDown={handleKeyDown}
            className="text-base sm:text-lg h-14 sm:h-16 rounded-xl"
            required
            aria-required="true"
            aria-invalid={Boolean(phoneError)}
            aria-describedby={phoneError ? 'phone-error' : undefined}
            autoComplete="tel"
          />
          {phoneError && (
            <p id="phone-error" className="text-sm text-destructive font-medium mt-2" role="alert">
              {phoneError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="guest-email" className="text-base sm:text-lg font-bold block mb-2">
            Email Address <span className="text-muted-foreground font-medium text-sm">(Optional)</span>
          </label>
          <Input
            id="guest-email"
            type="email"
            inputMode="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className="text-base sm:text-lg h-14 sm:h-16 rounded-xl"
            autoComplete="email"
          />
        </div>
      </div>

      <div className="flex gap-3">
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
          onClick={handleContinue}
          disabled={!phone.trim()}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-bold touch-manipulation teams-gradient text-primary-foreground border-0 shadow-lg disabled:opacity-50"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
