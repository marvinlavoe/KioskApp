import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '@/components/ui/button';
import type { GuestSignInSuccessData } from './types';

interface SuccessScreenProps {
  data: GuestSignInSuccessData;
  onDone: () => void;
}

export default function SuccessScreen({ data, onDone }: SuccessScreenProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void QRCode.toDataURL(data.badgeCode, {
      width: 200,
      margin: 1,
      errorCorrectionLevel: 'M',
    }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    }).catch(() => {
      if (!cancelled) setQrDataUrl(null);
    });
    return () => { cancelled = true; };
  }, [data.badgeCode]);

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-6 sm:p-10 space-y-6 text-center animate-slide-up">
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-success/10 flex items-center justify-center mx-auto shadow-sm">
        <CheckCircle2 className="w-14 h-14 sm:w-16 sm:h-16 text-success" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-extrabold">You&apos;re Signed In</h2>
        <p className="text-lg sm:text-xl font-bold text-foreground">{data.guestName}</p>
      </div>

      <div className="rounded-xl bg-muted/40 p-4 space-y-2 text-left max-w-sm mx-auto">
        {data.hostName && (
          <div className="flex justify-between gap-4 text-sm sm:text-base">
            <span className="text-muted-foreground font-medium">Host</span>
            <span className="font-semibold text-right">{data.hostName}</span>
          </div>
        )}
        <div className="flex justify-between gap-4 text-sm sm:text-base">
          <span className="text-muted-foreground font-medium">Time</span>
          <span className="font-semibold">{data.checkInTime}</span>
        </div>
        <div className="flex justify-between gap-4 text-sm sm:text-base">
          <span className="text-muted-foreground font-medium">Visit ID</span>
          <span className="font-mono font-bold tracking-wide">{data.badgeCode}</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR code for visit ${data.badgeCode}`}
            className="w-40 h-40 sm:w-44 sm:h-44 rounded-xl border bg-white p-2"
          />
        ) : (
          <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-xl border bg-muted/30 flex items-center justify-center">
            <span className="text-sm text-muted-foreground font-medium">Generating QR…</span>
          </div>
        )}
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
          Scan to check out
        </p>
      </div>

      <Button
        type="button"
        onClick={onDone}
        className="w-full h-12 sm:h-14 rounded-xl text-base sm:text-lg font-bold touch-manipulation teams-gradient text-primary-foreground border-0 shadow-lg"
      >
        Done
      </Button>
    </div>
  );
}
