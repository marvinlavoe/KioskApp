import { User, UserPlus } from 'lucide-react';
import KioskButton from '@/components/kiosk/KioskButton';

interface UserTypeStepProps {
  welcomeMessage?: string;
  enableGuestFlow?: boolean;
  onSelectEmployee: () => void;
  onSelectGuest: () => void;
}

export default function UserTypeStep({ welcomeMessage, enableGuestFlow, onSelectEmployee, onSelectGuest }: UserTypeStepProps) {
  return (
    <div className="space-y-4 animate-slide-up">
      <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">{welcomeMessage || 'Welcome!'}</h2>
      <KioskButton icon={User} title="Employee" subtitle="Check in or out as staff" onClick={onSelectEmployee} variant="default" />
      {enableGuestFlow && (
        <KioskButton icon={UserPlus} title="Guest / Visitor" subtitle="Sign in as a visitor" onClick={onSelectGuest} variant="accent" />
      )}
    </div>
  );
}
