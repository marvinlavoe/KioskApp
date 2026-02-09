import { QrCode } from 'lucide-react';

interface QrCodeDisplayProps {
  code: string;
  size?: 'sm' | 'md' | 'lg';
  showCode?: boolean;
}

/**
 * Renders a mock QR code visual with the code text.
 * In production this would use a real QR library.
 */
export default function QrCodeDisplay({ code, size = 'md', showCode = true }: QrCodeDisplayProps) {
  const sizeMap = {
    sm: { container: 'w-32 h-32', icon: 'w-10 h-10', text: 'text-xs' },
    md: { container: 'w-48 h-48', icon: 'w-16 h-16', text: 'text-sm' },
    lg: { container: 'w-64 h-64', icon: 'w-20 h-20', text: 'text-base' },
  };

  const s = sizeMap[size];

  // Generate a deterministic grid from the code
  const cells: boolean[] = [];
  for (let i = 0; i < 64; i++) {
    const charCode = code.charCodeAt(i % code.length);
    cells.push((charCode * (i + 1)) % 3 !== 0);
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`${s.container} rounded-xl border-2 border-primary/20 bg-card p-3 flex flex-col items-center justify-center relative overflow-hidden`}>
        {/* Simulated QR grid */}
        <div className="grid grid-cols-8 gap-0.5 absolute inset-3 opacity-20">
          {cells.map((filled, i) => (
            <div key={i} className={`rounded-[1px] ${filled ? 'bg-foreground' : 'bg-transparent'}`} />
          ))}
        </div>
        <QrCode className={`${s.icon} text-primary relative z-10`} />
      </div>
      {showCode && (
        <p className={`${s.text} font-mono font-bold tracking-wider text-foreground`}>{code}</p>
      )}
    </div>
  );
}
