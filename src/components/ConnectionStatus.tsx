import { Wifi, WifiOff, Cloud, CloudOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { getPendingCount } from '@/lib/offline-store';
import { useState, useEffect } from 'react';

export default function ConnectionStatus() {
  const online = useOnlineStatus();
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const check = () => setPending(getPendingCount());
    check();
    const t = setInterval(check, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center gap-2">
      {online ? (
        <div className="flex items-center gap-1.5 text-success">
          <Wifi className="w-4 h-4" />
          <span className="text-xs font-medium">Online</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-warning">
          <WifiOff className="w-4 h-4" />
          <span className="text-xs font-medium">Offline</span>
        </div>
      )}
      {pending > 0 && (
        <div className="flex items-center gap-1 text-warning">
          <CloudOff className="w-3.5 h-3.5" />
          <span className="text-xs">{pending} pending</span>
        </div>
      )}
    </div>
  );
}
