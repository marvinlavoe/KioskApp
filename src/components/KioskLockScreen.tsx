import { useState, useEffect, useCallback } from 'react';
import { Lock, Shield } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import { hapticLight, hapticError, hapticSuccess, soundError, soundSuccess } from '@/lib/haptics';

interface KioskLockScreenProps {
  onUnlock: () => void;
  settingsPin: string;
}

export default function KioskLockScreen({ onUnlock, settingsPin }: KioskLockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const pinLength = settingsPin.length || 4;

  const handleDigit = useCallback((digit: string) => {
    hapticLight();
    setError(false);
    setPin(prev => {
      const next = prev + digit;
      if (next.length >= pinLength) {
        if (next === settingsPin) {
          hapticSuccess();
          soundSuccess();
          setTimeout(onUnlock, 200);
        } else {
          hapticError();
          soundError();
          setError(true);
          setTimeout(() => { setPin(''); setError(false); }, 800);
        }
      }
      return next.length <= pinLength ? next : prev;
    });
  }, [settingsPin, pinLength, onUnlock]);

  const handleDelete = () => {
    hapticLight();
    setPin(prev => prev.slice(0, -1));
  };

  // Prevent back/navigation
  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault();
    const preventKey = (e: KeyboardEvent) => {
      // Block F5, Ctrl+R, Ctrl+W, Alt+F4, etc.
      if (e.key === 'F5' || (e.ctrlKey && ['r', 'w', 'l'].includes(e.key.toLowerCase())) || (e.altKey && e.key === 'F4')) {
        e.preventDefault();
      }
    };
    window.addEventListener('contextmenu', prevent);
    window.addEventListener('keydown', preventKey);
    // Push a history state to prevent back navigation
    window.history.pushState(null, '', window.location.href);
    const popHandler = () => window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', popHandler);

    return () => {
      window.removeEventListener('contextmenu', prevent);
      window.removeEventListener('keydown', preventKey);
      window.removeEventListener('popstate', popHandler);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center p-6 select-none">
      <div className="animate-slide-up text-center space-y-8 w-full max-w-xs">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl teams-gradient flex items-center justify-center shadow-lg">
            <Lock className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Kiosk Locked</h2>
            <p className="text-sm text-muted-foreground mt-1">Enter settings PIN to unlock</p>
          </div>
        </div>

        {/* PIN dots */}
        <div className="flex justify-center gap-3">
          {Array.from({ length: pinLength }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-all duration-200 ${
                error
                  ? 'bg-destructive scale-110'
                  : i < pin.length
                    ? 'bg-primary scale-110'
                    : 'bg-muted border border-border'
              }`}
            />
          ))}
        </div>

        {error && <p className="text-sm text-destructive font-medium animate-slide-up">Incorrect PIN</p>}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3">
          {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((key, i) => {
            if (key === '') return <div key={i} />;
            if (key === '⌫') {
              return (
                <button
                  key={i}
                  onClick={handleDelete}
                  className="h-16 rounded-xl bg-card border hover:bg-muted active:scale-95 transition-all touch-manipulation flex items-center justify-center text-muted-foreground"
                >
                  ⌫
                </button>
              );
            }
            return (
              <button
                key={i}
                onClick={() => handleDigit(key)}
                className="h-16 rounded-xl bg-card border hover:bg-muted active:scale-95 transition-all touch-manipulation text-2xl font-semibold"
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
