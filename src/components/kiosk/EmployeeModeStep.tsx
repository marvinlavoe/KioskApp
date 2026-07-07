import { LogIn, LogOut } from 'lucide-react';
import KioskButton from '@/components/kiosk/KioskButton';

type FlowMode = 'check-in' | 'check-out';

interface EmployeeModeStepProps {
  onSelectMode: (mode: FlowMode) => void;
}

export default function EmployeeModeStep({ onSelectMode }: EmployeeModeStepProps) {
  return (
    <div className="space-y-4 animate-slide-up">
      <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">What would you like to do?</h2>
      <KioskButton icon={LogIn} title="Check In" subtitle="Start your work day" onClick={() => onSelectMode('check-in')} variant="success" />
      <KioskButton icon={LogOut} title="Check Out" subtitle="End your work day" onClick={() => onSelectMode('check-out')} variant="info" />
    </div>
  );
}
