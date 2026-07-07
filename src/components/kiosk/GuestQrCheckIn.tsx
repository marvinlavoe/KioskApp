import { QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import QrScanner from '@/components/QrScanner';

interface GuestQrCheckInProps {
  scannerKey: number;
  onScan: (code: string) => void;
  qrInput: string;
  onQrInputChange: (value: string) => void;
  qrError: string;
  onVerify: () => void;
  onSwitchToForm: () => void;
}

export default function GuestQrCheckIn({
  scannerKey,
  onScan,
  qrInput,
  onQrInputChange,
  qrError,
  onVerify,
  onSwitchToForm,
}: GuestQrCheckInProps) {
  return (
    <div className="animate-slide-up space-y-6">
      <div className="text-center space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold">Scan or Enter QR Code</h2>
        <QrScanner key={scannerKey} onScan={onScan} />

        <div className="text-muted-foreground text-sm font-medium">— or enter code manually —</div>
        <Input
          placeholder="Enter QR code (e.g. MYDE-GR1-2026)"
          value={qrInput}
          onChange={(e) => onQrInputChange(e.target.value)}
          className="text-center text-lg font-mono tracking-wider h-14 rounded-xl"
        />
        {qrError && (
          <p className="text-sm text-destructive font-medium">{qrError}</p>
        )}
        <Button onClick={onVerify} size="lg" className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold">
          <QrCode className="w-5 h-5 mr-2" /> Verify & Check In
        </Button>
        <button onClick={onSwitchToForm} className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">
          Don't have a QR code? Sign in manually →
        </button>
      </div>
    </div>
  );
}
