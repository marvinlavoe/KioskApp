import { useState } from 'react';
import { ChevronDown, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import EmployeeSearch from '@/components/EmployeeSearch';
import ProgressIndicator from './ProgressIndicator';
import PurposeSelector from './PurposeSelector';

interface VisitDetailsStepProps {
  isReturningGuest: boolean;
  purpose: string;
  hostId: string;
  company: string;
  vehicleRegistration: string;
  notes: string;
  submitError: string;
  isSubmitting: boolean;
  onPurposeChange: (value: string) => void;
  onHostChange: (id: string, name: string) => void;
  onCompanyChange: (value: string) => void;
  onVehicleChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
}

export default function VisitDetailsStep({
  isReturningGuest,
  purpose,
  hostId,
  company,
  vehicleRegistration,
  notes,
  submitError,
  isSubmitting,
  onPurposeChange,
  onHostChange,
  onCompanyChange,
  onVehicleChange,
  onNotesChange,
  onSubmit,
  onBack,
}: VisitDetailsStepProps) {
  const [additionalOpen, setAdditionalOpen] = useState(false);
  const canSubmit = Boolean(purpose && hostId);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canSubmit && !isSubmitting) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto" onKeyDown={handleKeyDown}>
      {!isReturningGuest && <ProgressIndicator currentStep={3} totalSteps={3} />}

      <div className="space-y-3">
        <p className="text-base sm:text-lg font-bold">Purpose of Visit *</p>
        <PurposeSelector value={purpose} onChange={onPurposeChange} />
      </div>

      <div className="space-y-2">
        <label className="text-base sm:text-lg font-bold block">Who are you visiting? *</label>
        <EmployeeSearch
          value={hostId}
          onChange={onHostChange}
          required
          placeholder="Search employee name..."
          variant="kiosk"
        />
      </div>

      <Collapsible open={additionalOpen} onOpenChange={setAdditionalOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left font-semibold text-base hover:bg-muted/30 transition-colors touch-manipulation min-h-[48px]"
            aria-expanded={additionalOpen}
          >
            Additional Information
            <ChevronDown className={`w-5 h-5 transition-transform ${additionalOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-4">
          <div>
            <label htmlFor="guest-company" className="text-sm font-semibold mb-2 block">Company / Organization</label>
            <Input
              id="guest-company"
              placeholder="Company name"
              value={company}
              onChange={(e) => onCompanyChange(e.target.value)}
              className="text-base h-14 rounded-xl"
              autoComplete="organization"
            />
          </div>
          <div>
            <label htmlFor="guest-vehicle" className="text-sm font-semibold mb-2 block">Vehicle Registration</label>
            <Input
              id="guest-vehicle"
              placeholder="Vehicle plate number"
              value={vehicleRegistration}
              onChange={(e) => onVehicleChange(e.target.value)}
              className="text-base h-14 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="guest-notes" className="text-sm font-semibold mb-2 block">Additional Notes</label>
            <Textarea
              id="guest-notes"
              placeholder="Any additional information..."
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              rows={3}
              className="rounded-xl text-base min-h-[96px]"
            />
          </div>
        </CollapsibleContent>
      </Collapsible>

      {submitError && (
        <p className="text-sm text-destructive font-medium text-center" role="alert">{submitError}</p>
      )}

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-semibold touch-manipulation"
        >
          Back
        </Button>
        <Button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit || isSubmitting}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-bold touch-manipulation teams-gradient text-primary-foreground border-0 shadow-lg disabled:opacity-50"
        >
          <LogIn className="w-5 h-5 mr-2" aria-hidden="true" />
          {isSubmitting ? 'Signing In…' : 'Sign In'}
        </Button>
      </div>
    </div>
  );
}
