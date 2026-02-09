import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Fingerprint,
  ScanFace,
  CreditCard,
  Keyboard,
  AlertTriangle,
  Link2,
  Unlink,
  X,
  Server,
  Clock,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  zkEmployeeMappings,
  zkDevices,
  getDeviceModelLabel,
  type ZKEmployeeMapping,
} from '@/lib/zkteco-sdk';
import { employees } from '@/lib/mock-data';
import CsvBulkImport from '@/components/CsvBulkImport';

export default function EmployeeDeviceMapping() {
  const [mappings, setMappings] = useState<ZKEmployeeMapping[]>(zkEmployeeMappings);
  const [search, setSearch] = useState('');
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [newMydeId, setNewMydeId] = useState('');
  const [newDeviceUserId, setNewDeviceUserId] = useState('');
  const [newDeviceId, setNewDeviceId] = useState(zkDevices[0]?.id || '');

  // Build enriched mapping list
  const enrichedMappings = useMemo(() => {
    return mappings.map(m => {
      const emp = employees.find(e => e.id === m.mydeEmployeeId);
      const device = zkDevices.find(d => d.id === m.deviceId);
      return { ...m, employeeName: emp?.name || 'Unknown', department: emp?.department || '—', deviceName: device ? getDeviceModelLabel(device.model) : 'Unknown' };
    });
  }, [mappings]);

  // Unmapped employees
  const mappedIds = new Set(mappings.map(m => m.mydeEmployeeId));
  const unmappedEmployees = employees.filter(e => !mappedIds.has(e.id));

  const filtered = useMemo(() => {
    if (!search) return enrichedMappings;
    const q = search.toLowerCase();
    return enrichedMappings.filter(m =>
      m.employeeName.toLowerCase().includes(q) ||
      m.mydeEmployeeId.toLowerCase().includes(q) ||
      m.deviceEmployeeId.toLowerCase().includes(q)
    );
  }, [enrichedMappings, search]);

  const handleAdd = () => {
    if (!newMydeId || !newDeviceUserId) {
      toast.error('Please fill in both employee and device user ID');
      return;
    }
    if (mappings.some(m => m.mydeEmployeeId === newMydeId && m.deviceId === newDeviceId)) {
      toast.error('This employee is already mapped to this device');
      return;
    }
    setMappings(prev => [...prev, {
      mydeEmployeeId: newMydeId,
      deviceEmployeeId: newDeviceUserId,
      deviceId: newDeviceId,
      enrolledFingerprints: 0,
      enrolledFaces: 0,
      hasCard: false,
      hasPin: false,
    }]);
    toast.success('Employee mapped successfully!');
    setNewMydeId('');
    setNewDeviceUserId('');
    setShowAddPanel(false);
  };

  const handleRemove = (mydeId: string, deviceId: string) => {
    setMappings(prev => prev.filter(m => !(m.mydeEmployeeId === mydeId && m.deviceId === deviceId)));
    toast.success('Mapping removed');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, employee ID, or device ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => { setShowBulkImport(!showBulkImport); setShowAddPanel(false); }}
          >
            <Upload className="w-4 h-4 mr-1.5" /> Bulk CSV
          </Button>
          <Button
            onClick={() => { setShowAddPanel(!showAddPanel); setShowBulkImport(false); }}
            className="teams-gradient text-primary-foreground border-0"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Map Employee
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="teams-card p-3 text-center">
          <p className="text-2xl font-bold text-success">{mappings.length}</p>
          <p className="text-xs text-muted-foreground">Mapped</p>
        </div>
        <div className="teams-card p-3 text-center">
          <p className="text-2xl font-bold text-warning">{unmappedEmployees.length}</p>
          <p className="text-xs text-muted-foreground">Unmapped</p>
        </div>
        <div className="teams-card p-3 text-center">
          <p className="text-2xl font-bold">{employees.length}</p>
          <p className="text-xs text-muted-foreground">Total Employees</p>
        </div>
      </div>

      {/* Add Mapping Panel */}
      {showAddPanel && (
        <div className="teams-card p-4 border-l-4 border-l-primary animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Link Employee to Device</h3>
            <button onClick={() => setShowAddPanel(false)} className="p-1 rounded-md hover:bg-muted">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">MYDE Employee *</label>
              <select
                value={newMydeId}
                onChange={e => setNewMydeId(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">Select employee...</option>
                {unmappedEmployees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                ))}
                {/* Also allow already-mapped employees for multi-device */}
                <optgroup label="Already mapped (multi-device)">
                  {employees.filter(e => mappedIds.has(e.id)).map(emp => (
                    <option key={`mapped-${emp.id}`} value={emp.id}>{emp.name} ({emp.id})</option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Device *</label>
              <select
                value={newDeviceId}
                onChange={e => setNewDeviceId(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {zkDevices.map(d => (
                  <option key={d.id} value={d.id}>{getDeviceModelLabel(d.model)} ({d.ipAddress})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Device User ID *</label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. 007"
                  value={newDeviceUserId}
                  onChange={e => setNewDeviceUserId(e.target.value)}
                />
                <Button onClick={handleAdd} className="shrink-0">
                  <Link2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Panel */}
      {showBulkImport && (
        <CsvBulkImport
          existingMappings={mappings}
          onImport={(newMappings) => setMappings(prev => [...prev, ...newMappings])}
          onClose={() => setShowBulkImport(false)}
        />
      )}

      {/* Unmapped employees alert */}
      {unmappedEmployees.length > 0 && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-warning/10 text-sm">
          <AlertTriangle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-warning">
              {unmappedEmployees.length} employee{unmappedEmployees.length > 1 ? 's' : ''} not linked to any device
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {unmappedEmployees.slice(0, 3).map(e => e.name).join(', ')}
              {unmappedEmployees.length > 3 && ` and ${unmappedEmployees.length - 3} more`}
            </p>
          </div>
        </div>
      )}

      {/* Mappings Table */}
      <div className="teams-card">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold">{filtered.length} Mapping{filtered.length !== 1 ? 's' : ''}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left p-3 font-medium text-muted-foreground">Employee</th>
                <th className="text-left p-3 font-medium text-muted-foreground">MYDE ID</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Device ID</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Device</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Enrolled</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Last Verified</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No mappings found
                  </td>
                </tr>
              )}
              {filtered.map(m => (
                <tr key={`${m.mydeEmployeeId}-${m.deviceId}`} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full teams-gradient flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
                        {m.employeeName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium">{m.employeeName}</p>
                        <p className="text-xs text-muted-foreground">{m.department}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-mono text-xs">{m.mydeEmployeeId}</td>
                  <td className="p-3 font-mono text-xs">{m.deviceEmployeeId}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <Server className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-xs">{m.deviceName}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      {m.enrolledFingerprints > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted flex items-center gap-0.5" title={`${m.enrolledFingerprints} fingerprints`}>
                          <Fingerprint className="w-3 h-3" /> {m.enrolledFingerprints}
                        </span>
                      )}
                      {m.enrolledFaces > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted flex items-center gap-0.5" title={`${m.enrolledFaces} faces`}>
                          <ScanFace className="w-3 h-3" /> {m.enrolledFaces}
                        </span>
                      )}
                      {m.hasCard && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted flex items-center gap-0.5" title="RFID Card">
                          <CreditCard className="w-3 h-3" />
                        </span>
                      )}
                      {m.hasPin && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted flex items-center gap-0.5" title="PIN">
                          <Keyboard className="w-3 h-3" />
                        </span>
                      )}
                      {!m.enrolledFingerprints && !m.enrolledFaces && !m.hasCard && !m.hasPin && (
                        <span className="text-xs text-warning">Not enrolled</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {m.lastVerifiedAt ? (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(m.lastVerifiedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => handleRemove(m.mydeEmployeeId, m.deviceId)}
                      className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors"
                      title="Remove mapping"
                    >
                      <Unlink className="w-3.5 h-3.5 text-destructive" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
