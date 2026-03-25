import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';

interface QrScannerProps {
  onScan: (code: string) => void;
  active?: boolean;
}

export default function QrScanner({ onScan, active = true }: QrScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannedRef = useRef(false);

  useEffect(() => {
    if (!active || !containerRef.current) return;

    let cancelled = false;
    const scannerId = `qr-scanner-${Date.now()}`;
    const div = document.createElement('div');
    div.id = scannerId;
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(div);

    const scanner = new Html5Qrcode(scannerId);
    scannerRef.current = scanner;
    scannedRef.current = false;

    let stopPromise: Promise<void> | null = null;
    const safeStopAndClear = async () => {
      if (stopPromise) return stopPromise;
      stopPromise = (async () => {
        // `html5-qrcode` methods can throw synchronously depending on state/platform.
        try {
          await scanner.stop();
        } catch {
          // ignore
        }
        try {
          // Best-effort DOM cleanup; avoids leftover video overlay on some webviews.
          // `clear()` may throw if start never completed.
          await scanner.clear();
        } catch {
          // ignore
        }
      })();
      return stopPromise;
    };

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (decodedText) => {
        if (!scannedRef.current) {
          scannedRef.current = true;
          onScan(decodedText);
          void safeStopAndClear();
        }
      },
      () => {},
    ).then(() => {
      if (cancelled) return;
      setScanning(true);
      setError(null);
    }).catch((err: any) => {
      if (cancelled) return;
      setError(err?.message || 'Camera not available');
      setScanning(false);
    });

    return () => {
      cancelled = true;
      void safeStopAndClear();
      scannerRef.current = null;
    };
  }, [active, onScan]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 p-8 rounded-2xl border-2 border-dashed border-destructive/30 bg-destructive/5">
        <CameraOff className="w-12 h-12 text-destructive/50" />
        <p className="text-sm text-destructive text-center">{error}</p>
        <p className="text-xs text-muted-foreground text-center">Please allow camera access and try again</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="w-64 h-64 sm:w-80 sm:h-80 mx-auto rounded-2xl overflow-hidden bg-muted/30"
      />
      {!scanning && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Camera className="w-12 h-12 text-primary/40 animate-pulse" />
        </div>
      )}
      {scanning && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-4 border-2 border-primary/50 rounded-xl" />
          <div className="absolute bottom-2 left-0 right-0 text-center">
            <span className="text-xs bg-background/80 backdrop-blur px-3 py-1 rounded-full text-foreground font-medium">
              Scanning...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
