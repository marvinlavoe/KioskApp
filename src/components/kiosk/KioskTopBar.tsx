import { ArrowLeft, Cloud, Settings } from 'lucide-react';
import ConnectionStatus from '@/components/ConnectionStatus';
import { hapticLight } from '@/lib/haptics';

interface KioskTopBarProps {
  visible: boolean;
  onOpenSync: () => void;
  onOpenSettings?: () => void;
}

export function KioskTopBar({ visible, onOpenSync, onOpenSettings }: KioskTopBarProps) {
  if (!visible) return null;

  return (
    <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between z-10">
      <ConnectionStatus />
      <div className="flex items-center gap-2">
        <button
          onClick={() => { hapticLight(); onOpenSync(); }}
          className="p-3 rounded-xl bg-card/80 backdrop-blur border text-muted-foreground hover:text-foreground transition-all touch-manipulation shadow-sm"
          aria-label="Sync status"
        >
          <Cloud className="w-5 h-5" />
        </button>
        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="p-3 rounded-xl bg-card/80 backdrop-blur border text-muted-foreground hover:text-foreground transition-all touch-manipulation shadow-sm"
            aria-label="Device settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

interface KioskBackButtonProps {
  visible: boolean;
  onBack: () => void;
}

export function KioskBackButton({ visible, onBack }: KioskBackButtonProps) {
  if (!visible) return null;

  return (
    <button
      onClick={() => { hapticLight(); onBack(); }}
      className="absolute top-4 left-4 sm:top-6 sm:left-6 md:top-8 md:left-8 flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground bg-card/80 backdrop-blur border rounded-xl px-4 py-2.5 transition-all touch-manipulation z-10 shadow-sm"
    >
      <ArrowLeft className="w-4 h-4" /> Back
    </button>
  );
}
