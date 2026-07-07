import { Keyboard } from 'lucide-react';
import KioskButton from '@/components/kiosk/KioskButton';

interface GuestCheckInMethodStepProps {
  onSelectManualEntry: () => void;
}

export default function GuestCheckInMethodStep({ onSelectManualEntry }: GuestCheckInMethodStepProps) {
  return (
    <div className="space-y-4 animate-slide-up">
      <KioskButton icon={Keyboard} title="Manual Entry" subtitle="Fill in your details manually" onClick={onSelectManualEntry} />
    </div>
  );
}
