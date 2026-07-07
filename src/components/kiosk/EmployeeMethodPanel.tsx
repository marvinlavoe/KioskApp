import PinPad from '@/components/PinPad';
import QrScanner from '@/components/QrScanner';
import FaceCamera from '@/components/FaceCamera';

type FlowMode = 'check-in' | 'check-out';
type CheckMethod = 'qr' | 'face' | 'pin';

interface EmployeeMethodPanelProps {
  method: CheckMethod;
  mode: FlowMode;
  employeeError: string;
  faceSubmitting: boolean;
  pinError: string;
  pinLength?: number;
  onQrScanned: (code: string) => void;
  onFaceCaptured: (imageData: string) => void;
  onPinSubmit: (pin: string) => void;
  onPinBack: () => void;
}

export default function EmployeeMethodPanel({
  method,
  mode,
  employeeError,
  faceSubmitting,
  pinError,
  pinLength,
  onQrScanned,
  onFaceCaptured,
  onPinSubmit,
  onPinBack,
}: EmployeeMethodPanelProps) {
  return (
    <div className="animate-slide-up space-y-8">
      {method === 'qr' && (
        <div className="text-center space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold">Scan QR Code</h2>
          <QrScanner onScan={onQrScanned} />
          <p className="text-sm text-muted-foreground">Position your QR code in the camera frame</p>
          {employeeError && (
            <p className="text-center text-sm text-destructive font-medium animate-slide-up">{employeeError}</p>
          )}
        </div>
      )}
      {method === 'face' && (
        <div className="text-center space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold">Facial Recognition</h2>
          <p className="text-sm text-muted-foreground">
            Position your face in the circle. Check-in only succeeds after the server recognizes the face.
          </p>
          <FaceCamera onCapture={onFaceCaptured} />
          {faceSubmitting && (
            <p className="text-center text-sm text-muted-foreground font-medium animate-slide-up">
              Verifying face with server...
            </p>
          )}
          {employeeError && (
            <p className="text-center text-sm text-destructive font-medium animate-slide-up">{employeeError}</p>
          )}
        </div>
      )}
      {method === 'pin' && (
        <div className="space-y-2">
          <PinPad
            onSubmit={onPinSubmit}
            onBack={onPinBack}
            submitLabel={mode === 'check-in' ? 'Check In' : 'Check Out'}
            maxLength={pinLength || 6}
            minLength={pinLength || 4}
          />
          {pinError && (
            <p className="text-center text-sm text-destructive font-medium animate-slide-up">{pinError}</p>
          )}
        </div>
      )}
    </div>
  );
}
