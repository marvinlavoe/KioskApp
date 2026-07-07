import { ScanFace, Keyboard, QrCode } from 'lucide-react';
import KioskButton from '@/components/kiosk/KioskButton';

type FlowMode = 'check-in' | 'check-out';
type CheckMethod = 'qr' | 'face' | 'pin';

interface EmployeeMethodStepProps {
  mode: FlowMode;
  enableFace?: boolean;
  enablePin?: boolean;
  enableQr?: boolean;
  onSelectMethod: (method: CheckMethod) => void;
}

export default function EmployeeMethodStep({ mode, enableFace, enablePin, enableQr, onSelectMethod }: EmployeeMethodStepProps) {
  return (
    <div className="space-y-4 animate-slide-up">
      <h2 className="text-center text-xl sm:text-2xl font-bold mb-6">
        Choose {mode === 'check-in' ? 'Check-In' : 'Check-Out'} Method
      </h2>
      {enableFace && (
        <KioskButton icon={ScanFace} title="Facial Recognition" subtitle="Use camera for face ID" onClick={() => onSelectMethod('face')} />
      )}
      {enablePin && (
        <KioskButton icon={Keyboard} title="PIN Entry" subtitle="Enter your numeric PIN" onClick={() => onSelectMethod('pin')} />
      )}
      {enableQr && (
        <KioskButton icon={QrCode} title="QR Code" subtitle="Scan your personal QR code" onClick={() => onSelectMethod('qr')} />
      )}
    </div>
  );
}
