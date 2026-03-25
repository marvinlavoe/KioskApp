import { useState, useEffect, useCallback } from 'react';
import {
  Cloud,
  CloudOff,
  RefreshCw,
  CheckCircle2,
  Clock,
  Trash2,
  X,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import {
  getOfflineQueue,
  requestSync,
  clearSyncedRecords,
  type OfflineCheckIn,
} from '@/lib/offline-store';
import { getDeviceConfig, getEffectiveServerUrl } from '@/lib/device-config';
import { hapticMedium, soundSuccess } from '@/lib/haptics';

interface SyncDashboardProps {
  open: boolean;
  onClose: () => void;
}

export default function SyncDashboard({ open, onClose }: SyncDashboardProps) {
  const online = useOnlineStatus();
  const [records, setRecords] = useState<OfflineCheckIn[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<{ synced: number; failed: number } | null>(null);

  const refresh = useCallback(() => {
    setRecords(getOfflineQueue());
  }, []);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  const pendingCount = records.filter(r => !r.synced).length;
  const syncedCount = records.filter(r => r.synced).length;

  const handleSync = async () => {
    setSyncing(true);
    hapticMedium();
    const config = getDeviceConfig();
    const url = getEffectiveServerUrl(config);
    const result = await requestSync(url, config.apiKey, config.deviceId, { debounceMs: 0, source: 'manual' });
    setLastResult(result);
    if (result.synced > 0) soundSuccess();
    refresh();
    setSyncing(false);
  };

  const handleClearSynced = () => {
    clearSyncedRecords();
    refresh();
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-50" onClick={onClose} />
      <div className="fixed inset-x-4 top-[10%] bottom-[10%] sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[28rem] z-50 bg-card rounded-2xl border shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            {online ? (
              <Cloud className="w-5 h-5 text-success" />
            ) : (
              <CloudOff className="w-5 h-5 text-warning" />
            )}
            <div>
              <h2 className="font-bold text-lg">Sync Status</h2>
              <p className="text-xs text-muted-foreground">
                {online ? 'Connected' : 'Offline'} · {pendingCount} pending · {syncedCount} synced
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors touch-manipulation">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-2 p-4 border-b">
          <Button
            onClick={handleSync}
            disabled={syncing || pendingCount === 0}
            className="flex-1 teams-gradient text-primary-foreground border-0 h-11 rounded-xl font-semibold touch-manipulation"
          >
            {syncing ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Syncing...</>
            ) : (
              <><RefreshCw className="w-4 h-4 mr-2" /> Sync Now ({pendingCount})</>
            )}
          </Button>
          {syncedCount > 0 && (
            <Button
              variant="outline"
              onClick={handleClearSynced}
              className="h-11 rounded-xl touch-manipulation"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>

        {lastResult && (
          <div className="mx-4 mt-3 p-3 rounded-xl bg-success/10 text-success text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Synced {lastResult.synced}, {lastResult.failed} failed
          </div>
        )}

        {/* Records list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {records.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Cloud className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No records yet</p>
            </div>
          ) : (
            records.map((record) => (
              <div
                key={record.id}
                className={`p-3 rounded-xl border text-sm transition-all ${
                  record.synced ? 'bg-muted/30 border-border' : 'bg-warning/5 border-warning/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold truncate">{record.personName}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {record.synced ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-warning" />
                    )}
                    <span className="text-xs text-muted-foreground">
                      {record.synced
                        ? (record.syncSource === 'manual' ? 'Synced (manual)' : 'Synced (auto)')
                        : 'Pending'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <span className="capitalize">{record.type.replace(/-/g, ' ')}</span>
                  <span>·</span>
                  <span>{record.method}</span>
                  <span>·</span>
                  <span>{new Date(record.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
