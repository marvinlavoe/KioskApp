import { useState } from 'react';
import {
  Fingerprint,
  ScanFace,
  CreditCard,
  Keyboard,
  Wifi,
  WifiOff,
  RefreshCw,
  Plus,
  Settings,
  X,
  Zap,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Server,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  zkDevices as initialDevices,
  zkSyncLogs,
  zkRecentRecords,
  getDeviceModelLabel,
  getVerifyModeLabel,
  getInOutLabel,
  getConnectionModeLabel,
  zktecoClient,
  type ZKDeviceConfig,
  type ZKDeviceModel,
  type ZKConnectionMode,
  type ZKVerifyMode,
} from '@/lib/zkteco-sdk';
import { accessPoints } from '@/lib/kiosk-data';
import EmployeeDeviceMapping from '@/components/EmployeeDeviceMapping';
const verifyModeIcons: Record<ZKVerifyMode, typeof Fingerprint> = {
  fingerprint: Fingerprint,
  face: ScanFace,
  card: CreditCard,
  pin: Keyboard,
  'multi-factor': Zap,
};

export default function ZKTecoDevicesPage() {
  const [devices] = useState(initialDevices);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<ZKDeviceConfig | null>(null);

  const connectedCount = devices.filter(d => d.isConnected).length;

  const handleSync = async (deviceId: string) => {
    setSyncingId(deviceId);
    try {
      const result = await zktecoClient.syncAttendance(deviceId);
      toast.success(`Synced ${result.records} records successfully`);
    } catch (err: any) {
      toast.error(err.message || 'Sync failed');
    } finally {
      setSyncingId(null);
    }
  };

  const handleTest = async (device: ZKDeviceConfig) => {
    setTestingId(device.id);
    try {
      const result = await zktecoClient.testConnection(device.ipAddress, device.port);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Connection test failed');
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">ZKTeco Devices</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage biometric terminals and automatic attendance sync
            </p>
          </div>
          <Button className="teams-gradient text-primary-foreground border-0" onClick={() => toast.info('Device registration requires backend integration')}>
            <Plus className="w-4 h-4 mr-1.5" /> Register Device
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold">{devices.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total Devices</p>
          </div>
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold text-success">{connectedCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Connected</p>
          </div>
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold text-destructive">{devices.length - connectedCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Disconnected</p>
          </div>
          <div className="teams-card p-4 text-center">
            <p className="text-2xl font-bold text-info">{devices.reduce((s, d) => s + d.totalTransactions, 0)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total Records</p>
          </div>
        </div>

        <Tabs defaultValue="devices">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="devices">Devices ({devices.length})</TabsTrigger>
            <TabsTrigger value="mappings">Mappings</TabsTrigger>
            <TabsTrigger value="sync-log">Sync Log</TabsTrigger>
            <TabsTrigger value="records">Records</TabsTrigger>
          </TabsList>

          {/* ── Devices Tab ── */}
          <TabsContent value="devices" className="mt-4 space-y-3">
            {devices.map(device => {
              const ap = accessPoints.find(a => a.id === device.accessPointId);
              const isSyncing = syncingId === device.id;
              const isTesting = testingId === device.id;
              return (
                <div key={device.id} className="teams-card p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        device.isConnected ? 'bg-success/10' : 'bg-destructive/10'
                      }`}>
                        <Server className={`w-6 h-6 ${device.isConnected ? 'text-success' : 'text-destructive'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-semibold">{getDeviceModelLabel(device.model)}</h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            device.isConnected
                              ? 'text-success bg-success/10'
                              : 'text-destructive bg-destructive/10'
                          }`}>
                            {device.isConnected ? 'Connected' : 'Disconnected'}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          S/N: {device.serialNumber} · {device.ipAddress}:{device.port}
                        </p>
                        {ap && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Linked to: <span className="font-medium text-foreground">{ap.name}</span> ({ap.location})
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2 mt-2">
                          {device.verifyModes.map(mode => {
                            const Icon = verifyModeIcons[mode];
                            return (
                              <span key={mode} className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground flex items-center gap-1">
                                <Icon className="w-3 h-3" /> {getVerifyModeLabel(mode)}
                              </span>
                            );
                          })}
                        </div>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{device.totalUsers} users</span>
                          <span>{device.totalFingerprints} FP</span>
                          <span>{device.totalFaces} faces</span>
                          <span>{device.totalTransactions} records</span>
                        </div>
                        {device.lastSyncAt && (
                          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Last sync: {new Date(device.lastSyncAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                            {device.lastSyncStatus === 'success' && <CheckCircle2 className="w-3 h-3 text-success" />}
                            {device.lastSyncStatus === 'error' && <AlertTriangle className="w-3 h-3 text-destructive" />}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!device.isConnected || isSyncing}
                        onClick={() => handleSync(device.id)}
                      >
                        {isSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isTesting}
                        onClick={() => handleTest(device)}
                      >
                        {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wifi className="w-3.5 h-3.5" />}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setSelectedDevice(device)}>
                        <Settings className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </TabsContent>

          {/* ── Employee Mappings Tab ── */}
          <TabsContent value="mappings" className="mt-4">
            <EmployeeDeviceMapping />
          </TabsContent>

          {/* ── Sync Log Tab ── */}
          <TabsContent value="sync-log" className="mt-4">
            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold">Sync History</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Device</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Time</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Records</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zkSyncLogs.map(log => (
                      <tr key={log.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-medium">{log.deviceName}</td>
                        <td className="p-3 text-muted-foreground">
                          {new Date(log.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        <td className="p-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            log.status === 'success' ? 'bg-success/10 text-success' :
                            log.status === 'error' ? 'bg-destructive/10 text-destructive' :
                            'bg-warning/10 text-warning'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-medium">{log.recordsProcessed}</span>
                          <span className="text-muted-foreground">/{log.recordsFetched}</span>
                          {log.recordsFailed > 0 && (
                            <span className="text-destructive ml-1">({log.recordsFailed} failed)</span>
                          )}
                        </td>
                        <td className="p-3 text-xs text-muted-foreground max-w-[250px] truncate">
                          {log.errorMessage || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ── Recent Records Tab ── */}
          <TabsContent value="records" className="mt-4">
            <div className="teams-card">
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="font-semibold">Recent Attendance Records</h2>
                <span className="text-xs text-muted-foreground">{zkRecentRecords.length} records</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Employee</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Time</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Action</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Method</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Synced</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zkRecentRecords.map(record => {
                      const VerifyIcon = verifyModeIcons[record.verifyMode];
                      return (
                        <tr key={record.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="p-3">
                            {record.employeeName ? (
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full teams-gradient flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
                                  {record.employeeName.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                  <p className="font-medium">{record.employeeName}</p>
                                  <p className="text-xs text-muted-foreground">{record.employeeId}</p>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-warning/10 flex items-center justify-center">
                                  <AlertTriangle className="w-3.5 h-3.5 text-warning" />
                                </div>
                                <div>
                                  <p className="font-medium text-warning">Unmapped</p>
                                  <p className="text-xs text-muted-foreground">Device ID: {record.employeeDeviceId}</p>
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-muted-foreground">
                            {new Date(record.timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="p-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              record.inOutStatus.includes('in')
                                ? 'bg-success/10 text-success'
                                : 'bg-info/10 text-info'
                            }`}>
                              {getInOutLabel(record.inOutStatus)}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className="text-xs px-2 py-0.5 rounded bg-muted flex items-center gap-1 w-fit">
                              <VerifyIcon className="w-3 h-3" /> {getVerifyModeLabel(record.verifyMode)}
                            </span>
                          </td>
                          <td className="p-3">
                            {record.synced ? (
                              <CheckCircle2 className="w-4 h-4 text-success" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-warning" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Device Detail Panel */}
      {selectedDevice && (
        <DeviceDetailPanel device={selectedDevice} onClose={() => setSelectedDevice(null)} />
      )}
    </div>
  );
}

function DeviceDetailPanel({ device, onClose }: { device: ZKDeviceConfig; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-foreground/20" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card border-l shadow-xl overflow-y-auto animate-slide-up">
        <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-card z-10">
          <h2 className="font-semibold">Device Configuration</h2>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-muted">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Device Info</h3>
            <DetailRow label="Model" value={getDeviceModelLabel(device.model)} />
            <DetailRow label="Serial Number" value={device.serialNumber} />
            <DetailRow label="Firmware" value={device.firmwareVersion} />
            <DetailRow label="Registered" value={device.registeredAt} />
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Connection</h3>
            <DetailRow label="IP Address" value={`${device.ipAddress}:${device.port}`} />
            <DetailRow label="Protocol" value={getConnectionModeLabel(device.connectionMode)} />
            <DetailRow label="Sync Interval" value={`Every ${device.syncIntervalMinutes} min`} />
            <DetailRow label="Status" value={device.isConnected ? 'Connected' : 'Disconnected'} />
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Verification</h3>
            <div className="flex flex-wrap gap-2">
              {device.verifyModes.map(mode => {
                const Icon = verifyModeIcons[mode];
                return (
                  <span key={mode} className="text-xs px-2.5 py-1 rounded-lg bg-accent text-accent-foreground flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" /> {getVerifyModeLabel(mode)}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Capacity</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold">{device.totalUsers}</p>
                <p className="text-xs text-muted-foreground">Users</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold">{device.totalFingerprints}</p>
                <p className="text-xs text-muted-foreground">Fingerprints</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold">{device.totalFaces}</p>
                <p className="text-xs text-muted-foreground">Face Templates</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold">{device.totalTransactions}</p>
                <p className="text-xs text-muted-foreground">Transactions</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-border/50">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[60%]">{value}</span>
    </div>
  );
}
