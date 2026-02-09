import { useEffect, useState } from 'react';
import { useCamera } from '@/hooks/useCamera';
import { Camera, CameraOff, CircleDot } from 'lucide-react';

interface FaceCameraProps {
  onCapture: (imageData: string) => void;
  autoCapture?: boolean;
  autoCaptureDelay?: number;
}

export default function FaceCamera({ onCapture, autoCapture = true, autoCaptureDelay = 3000 }: FaceCameraProps) {
  const { videoRef, active, error, start, capturePhoto } = useCamera({ facingMode: 'user', width: 480, height: 480 });
  const [countdown, setCountdown] = useState<number | null>(null);
  const [captured, setCaptured] = useState(false);

  useEffect(() => {
    start();
  }, [start]);

  useEffect(() => {
    if (!active || !autoCapture || captured) return;

    const seconds = Math.ceil(autoCaptureDelay / 1000);
    setCountdown(seconds);

    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const timeout = setTimeout(() => {
      const photo = capturePhoto();
      if (photo) {
        setCaptured(true);
        onCapture(photo);
      }
    }, autoCaptureDelay);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [active, autoCapture, autoCaptureDelay, capturePhoto, onCapture, captured]);

  const handleManualCapture = () => {
    const photo = capturePhoto();
    if (photo) {
      setCaptured(true);
      onCapture(photo);
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 p-8 rounded-full w-64 h-64 sm:w-80 sm:h-80 mx-auto border-2 border-dashed border-destructive/30 bg-destructive/5 justify-center">
        <CameraOff className="w-12 h-12 text-destructive/50" />
        <p className="text-sm text-destructive text-center">Camera not available</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border-4 border-primary/30 kiosk-glow">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          autoPlay
        />
        {/* Overlay ring */}
        {active && !captured && (
          <div className="absolute inset-0 border-4 border-primary/40 rounded-full animate-pulse-glow" />
        )}
        {/* Countdown */}
        {countdown !== null && countdown > 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full">
            <span className="text-6xl font-bold text-primary-foreground drop-shadow-lg">{countdown}</span>
          </div>
        )}
        {!active && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
            <Camera className="w-12 h-12 text-primary/40 animate-pulse" />
          </div>
        )}
      </div>
      {active && !captured && (
        <button
          onClick={handleManualCapture}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-base active:scale-95 transition-all touch-manipulation shadow-lg"
        >
          <CircleDot className="w-5 h-5" />
          Capture Now
        </button>
      )}
      {active && !captured && (
        <p className="text-sm text-muted-foreground">Position your face in the circle</p>
      )}
    </div>
  );
}
