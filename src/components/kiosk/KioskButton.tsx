import { soundButtonPress } from '@/lib/haptics';

export interface KioskButtonProps {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  onClick: () => void;
  variant?: 'default' | 'success' | 'info' | 'accent';
}

export default function KioskButton({ icon: Icon, title, subtitle, onClick, variant = 'default' }: KioskButtonProps) {
  const bgMap = {
    default: 'teams-gradient',
    success: 'bg-success/10',
    info: 'bg-info/10',
    accent: 'bg-accent',
  };
  const iconColorMap = {
    default: 'text-primary-foreground',
    success: 'text-success',
    info: 'text-info',
    accent: 'text-accent-foreground',
  };

  return (
    <button
      onClick={() => { soundButtonPress(); onClick(); }}
      className="w-full flex items-center gap-5 p-5 sm:p-6 rounded-2xl border bg-card hover:shadow-lg hover:border-primary/20 active:scale-[0.97] transition-all touch-manipulation shadow-sm"
    >
      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${bgMap[variant]} flex items-center justify-center shrink-0 shadow-sm`}>
        <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${iconColorMap[variant]}`} />
      </div>
      <div className="text-left">
        <p className="font-bold text-lg sm:text-xl">{title}</p>
        <p className="text-sm sm:text-base text-muted-foreground">{subtitle}</p>
      </div>
    </button>
  );
}
