import { LogIn, LogOut } from 'lucide-react';
import KioskButton from '@/components/kiosk/KioskButton';

type FlowMode = 'check-in' | 'check-out';

interface GuestModeStepProps {
  onSelectMode: (mode: FlowMode) => void;
}

export default function GuestModeStep({ onSelectMode }: GuestModeStepProps) {
  return (
    <div className="space-y-4 animate-slide-up">
      <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">Guest Visit</h2>
      <KioskButton icon={LogIn} title="Guest Sign In" subtitle="Register your visit" onClick={() => onSelectMode('check-in')} variant="success" />
      <KioskButton icon={LogOut} title="Guest Sign Out" subtitle="End your visit" onClick={() => onSelectMode('check-out')} variant="info" />
    </div>
  );
}
