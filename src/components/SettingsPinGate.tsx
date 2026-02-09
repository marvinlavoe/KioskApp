import { useState } from 'react';
import { Lock } from 'lucide-react';
import { hapticLight, hapticError, hapticSuccess, soundError, soundSuccess } from '@/lib/haptics';

interface SettingsPinGateProps {
  settingsPin: string;
  onUnlocked: () => void;
  onCancel: () => void;
}

export default function SettingsPinGate({ settingsPin, onUnlocked, onCancel }: SettingsPinGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const pinLength = settingsPin.length || 4;

  const handleDigit = (digit: string) => {
    hapticLight();
    setError(false);
    const next = pin + digit;
    if (next.length >= pinLength) {
      if (next === settingsPin) {
        hapticSuccess();
        soundSuccess();
        setTimeout(onUnlocked, 200);
      } else {
        hapticError();
        soundError();
        setError(true);
        setTimeout(() => { setPin(''); setError(false); }, 800);
      }
    }
    if (next.length <= pinLength) setPin(next);
  };

  const handleDelete = () => {
    hapticLight();
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-50" onClick={onCancel} />
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-80 z-50 bg-card rounded-2xl border shadow-2xl p-6 animate-slide-up">
        <div className="text-center space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-xl teams-gradient flex items-center justify-center">
              <Lock className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Enter Settings PIN</h3>
              <p className="text-xs text-muted-foreground">Required to access device settings</p>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            {Array.from({ length: pinLength }).map((_, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                  error ? 'bg-destructive' : i < pin.length ? 'bg-primary scale-110' : 'bg-muted border border-border'
                }`}
              />
            ))}
          </div>

          {error && <p className="text-xs text-destructive font-medium">Incorrect PIN</p>}

          <div className="grid grid-cols-3 gap-2">
            {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((key, i) => {
              if (key === '') return <div key={i} />;
              if (key === '⌫') {
                return (
                  <button key={i} onClick={handleDelete} className="h-14 rounded-xl bg-muted/50 border hover:bg-muted active:scale-95 transition-all touch-manipulation text-muted-foreground">⌫</button>
                );
              }
              return (
                <button key={i} onClick={() => handleDigit(key)} className="h-14 rounded-xl bg-muted/50 border hover:bg-muted active:scale-95 transition-all touch-manipulation text-xl font-semibold">{key}</button>
              );
            })}
          </div>

          <button onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </>
  );
}
