import { useCallback, useState } from 'react';
import type { GuestAccount } from '@/lib/api';
import { isValidPhoneNumber } from '@/lib/kiosk-helpers';
import { soundError } from '@/lib/haptics';
import WelcomeStep from './WelcomeStep';
import ReturningGuestSearchStep from './ReturningGuestSearchStep';
import PersonalInfoStep from './PersonalInfoStep';
import ContactInfoStep from './ContactInfoStep';
import VisitDetailsStep from './VisitDetailsStep';
import SuccessScreen from './SuccessScreen';
import { toUserFriendlyError } from './error-messages';
import {
  initialFormData,
  type GuestSignInFormData,
  type GuestSignInSuccessData,
  type WizardStep,
} from './types';

export type { GuestSignInFormData, GuestSignInSuccessData };

interface SignInWizardProps {
  serverUrl?: string | null;
  apiKey?: string | null;
  onSignIn: (data: GuestSignInFormData) => { error?: string } | GuestSignInSuccessData;
  onDone: () => void;
  onBack?: () => void;
}

function buildNotes(data: GuestSignInFormData): string | undefined {
  const parts = [
    data.vehicleRegistration.trim() ? `Vehicle: ${data.vehicleRegistration.trim()}` : '',
    data.notes.trim(),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join('\n') : undefined;
}

export default function SignInWizard({
  serverUrl,
  apiKey,
  onSignIn,
  onDone,
  onBack,
}: SignInWizardProps) {
  const [step, setStep] = useState<WizardStep>('welcome');
  const [formData, setFormData] = useState<GuestSignInFormData>(initialFormData);
  const [isReturningGuest, setIsReturningGuest] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<GuestSignInSuccessData | null>(null);
  const [transitionKey, setTransitionKey] = useState(0);

  const goToStep = useCallback((next: WizardStep) => {
    setTransitionKey((k) => k + 1);
    setStep(next);
  }, []);

  const updateForm = useCallback((patch: Partial<GuestSignInFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReturningGuestSelect = useCallback((account: GuestAccount) => {
    setIsReturningGuest(true);
    updateForm({
      name: account.name,
      email: account.email || '',
      company: account.company || '',
      phone: account.phone || '',
      purpose: account.purpose || 'meeting',
      hostId: account.hostEmployeeId || '',
      hostName: account.hostEmployeeName || '',
    });
    setPhoneError('');
    setSubmitError('');
    goToStep('visit-details');
  }, [goToStep, updateForm]);

  const handleContactContinue = () => {
    if (!isValidPhoneNumber(formData.phone, true)) {
      soundError();
      setPhoneError('Please enter a valid phone number.');
      return;
    }
    setPhoneError('');
    goToStep('visit-details');
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.purpose || !formData.hostId) return;

    if (!isReturningGuest && !isValidPhoneNumber(formData.phone, true)) {
      soundError();
      setSubmitError('Please enter a valid phone number.');
      goToStep('contact-info');
      setPhoneError('Please enter a valid phone number.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    const payload: GuestSignInFormData = {
      ...formData,
      notes: buildNotes(formData) || formData.notes,
      isReturningGuest,
    };

    const result = onSignIn(payload);

    setIsSubmitting(false);

    if ('error' in result && result.error) {
      soundError();
      setSubmitError(toUserFriendlyError(result.error));
      return;
    }

    if ('badgeCode' in result) {
      setSuccessData(result);
      goToStep('success');
    }
  };

  const handleBackFromVisitDetails = () => {
    if (isReturningGuest) {
      goToStep('returning-search');
      return;
    }
    goToStep('contact-info');
  };

  const handleBackFromContact = () => goToStep('personal-info');
  const handleBackFromPersonal = () => {
    setIsReturningGuest(false);
    goToStep('welcome');
  };
  const handleBackFromReturning = () => goToStep('welcome');

  const handleWelcomeReturning = () => goToStep('returning-search');
  const handleWelcomeFirstVisit = () => {
    setIsReturningGuest(false);
    goToStep('personal-info');
  };
  const handleManualSignIn = () => {
    setIsReturningGuest(false);
    updateForm(initialFormData);
    goToStep('personal-info');
  };

  return (
    <div key={transitionKey} className="animate-slide-up w-full">
      {step === 'welcome' && (
        <WelcomeStep
          onSelectReturning={handleWelcomeReturning}
          onSelectFirstVisit={handleWelcomeFirstVisit}
        />
      )}

      {step === 'returning-search' && (
        <ReturningGuestSearchStep
          serverUrl={serverUrl}
          apiKey={apiKey}
          onSelect={handleReturningGuestSelect}
          onManualSignIn={handleManualSignIn}
          onBack={handleBackFromReturning}
        />
      )}

      {step === 'personal-info' && (
        <PersonalInfoStep
          name={formData.name}
          onNameChange={(value) => {
            updateForm({ name: value });
            setSubmitError('');
          }}
          onContinue={() => goToStep('contact-info')}
          onBack={() => {
            if (onBack) onBack();
            else handleBackFromPersonal();
          }}
        />
      )}

      {step === 'contact-info' && (
        <ContactInfoStep
          phone={formData.phone}
          email={formData.email}
          phoneError={phoneError}
          onPhoneChange={(value) => {
            updateForm({ phone: value });
            setPhoneError('');
            setSubmitError('');
          }}
          onEmailChange={(value) => updateForm({ email: value })}
          onContinue={handleContactContinue}
          onBack={handleBackFromContact}
        />
      )}

      {step === 'visit-details' && (
        <VisitDetailsStep
          isReturningGuest={isReturningGuest}
          purpose={formData.purpose}
          hostId={formData.hostId}
          company={formData.company}
          vehicleRegistration={formData.vehicleRegistration}
          notes={formData.notes}
          submitError={submitError}
          isSubmitting={isSubmitting}
          onPurposeChange={(value) => updateForm({ purpose: value })}
          onHostChange={(id, name) => updateForm({ hostId: id, hostName: name })}
          onCompanyChange={(value) => updateForm({ company: value })}
          onVehicleChange={(value) => updateForm({ vehicleRegistration: value })}
          onNotesChange={(value) => updateForm({ notes: value })}
          onSubmit={handleSubmit}
          onBack={handleBackFromVisitDetails}
        />
      )}

      {step === 'success' && successData && (
        <SuccessScreen data={successData} onDone={onDone} />
      )}
    </div>
  );
}
