import { useState, useRef, useCallback } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  X,
  Download,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { zkDevices, getDeviceModelLabel, type ZKEmployeeMapping } from '@/lib/zkteco-sdk';
import { employees } from '@/lib/mock-data';

interface CsvRow {
  mydeEmployeeId: string;
  deviceEmployeeId: string;
  deviceId: string;
}

interface ParseResult {
  valid: CsvRow[];
  errors: { row: number; message: string }[];
}

interface CsvBulkImportProps {
  existingMappings: ZKEmployeeMapping[];
  onImport: (newMappings: ZKEmployeeMapping[]) => void;
  onClose: () => void;
}

function parseCsv(text: string): ParseResult {
  const lines = text.trim().split('\n');
  if (lines.length < 2) {
    return { valid: [], errors: [{ row: 0, message: 'CSV must have a header row and at least one data row' }] };
  }

  const header = lines[0].toLowerCase().replace(/\r/g, '');
  const cols = header.split(',').map(c => c.trim());

  const mydeIdx = cols.findIndex(c => c === 'myde_employee_id' || c === 'employee_id' || c === 'myde_id');
  const deviceUserIdx = cols.findIndex(c => c === 'device_user_id' || c === 'device_employee_id');
  const deviceIdx = cols.findIndex(c => c === 'device_id');

  if (mydeIdx === -1 || deviceUserIdx === -1 || deviceIdx === -1) {
    return {
      valid: [],
      errors: [{ row: 1, message: `Missing required columns. Expected: myde_employee_id, device_user_id, device_id. Got: ${cols.join(', ')}` }],
    };
  }

  const valid: CsvRow[] = [];
  const errors: { row: number; message: string }[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].replace(/\r/g, '').trim();
    if (!line) continue;

    const values = line.split(',').map(v => v.trim());
    const mydeId = values[mydeIdx] || '';
    const deviceUserId = values[deviceUserIdx] || '';
    const deviceId = values[deviceIdx] || '';

    if (!mydeId || !deviceUserId || !deviceId) {
      errors.push({ row: i + 1, message: 'Missing required field(s)' });
      continue;
    }

    if (!employees.find(e => e.id === mydeId)) {
      errors.push({ row: i + 1, message: `Employee "${mydeId}" not found in system` });
      continue;
    }

    if (!zkDevices.find(d => d.id === deviceId)) {
      errors.push({ row: i + 1, message: `Device "${deviceId}" not found` });
      continue;
    }

    valid.push({ mydeEmployeeId: mydeId, deviceEmployeeId: deviceUserId, deviceId });
  }

  return { valid, errors };
}

export default function CsvBulkImport({ existingMappings, onImport, onClose }: CsvBulkImportProps) {
  const [dragOver, setDragOver] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [importing, setImporting] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a .csv file');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = parseCsv(text);

      // Filter out duplicates with existing mappings
      const filtered = result.valid.filter(
        r => !existingMappings.some(m => m.mydeEmployeeId === r.mydeEmployeeId && m.deviceId === r.deviceId)
      );
      const dupeCount = result.valid.length - filtered.length;
      if (dupeCount > 0) {
        result.errors.push({ row: 0, message: `${dupeCount} duplicate mapping(s) skipped` });
      }
      result.valid = filtered;
      setParseResult(result);
    };
    reader.readAsText(file);
  }, [existingMappings]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleImport = () => {
    if (!parseResult?.valid.length) return;
    setImporting(true);
    // Simulate processing delay
    setTimeout(() => {
      const newMappings: ZKEmployeeMapping[] = parseResult.valid.map(r => ({
        mydeEmployeeId: r.mydeEmployeeId,
        deviceEmployeeId: r.deviceEmployeeId,
        deviceId: r.deviceId,
        enrolledFingerprints: 0,
        enrolledFaces: 0,
        hasCard: false,
        hasPin: false,
      }));
      onImport(newMappings);
      toast.success(`${newMappings.length} employee mapping(s) imported successfully!`);
      setImporting(false);
      onClose();
    }, 800);
  };

  const downloadTemplate = () => {
    const header = 'myde_employee_id,device_user_id,device_id';
    const exampleRows = [
      `EMP001,001,${zkDevices[0]?.id || 'zk-001'}`,
      `EMP002,002,${zkDevices[0]?.id || 'zk-001'}`,
    ];
    const csv = [header, ...exampleRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_mapping_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="teams-card p-5 border-l-4 border-l-primary animate-slide-up space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Bulk Import from CSV</h3>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-muted">
          <X className="w-4 h-4" />
        </button>
      </div>

      {!parseResult ? (
        <>
          {/* Drop zone */}
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
              dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium">Drop CSV file here or click to browse</p>
            <p className="text-xs text-muted-foreground mt-1">
              Required columns: myde_employee_id, device_user_id, device_id
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
          </div>

          <Button variant="outline" size="sm" onClick={downloadTemplate} className="w-full">
            <Download className="w-4 h-4 mr-1.5" /> Download CSV Template
          </Button>
        </>
      ) : (
        <>
          {/* Parse results */}
          <div className="flex items-center gap-2 text-sm">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">{fileName}</span>
            <button onClick={() => { setParseResult(null); setFileName(''); }} className="text-xs text-primary hover:underline ml-auto">
              Change file
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-success/10 p-3 text-center">
              <CheckCircle2 className="w-5 h-5 text-success mx-auto mb-1" />
              <p className="text-xl font-bold text-success">{parseResult.valid.length}</p>
              <p className="text-xs text-muted-foreground">Ready to import</p>
            </div>
            <div className="rounded-lg bg-destructive/10 p-3 text-center">
              <AlertTriangle className="w-5 h-5 text-destructive mx-auto mb-1" />
              <p className="text-xl font-bold text-destructive">{parseResult.errors.length}</p>
              <p className="text-xs text-muted-foreground">Errors / Warnings</p>
            </div>
          </div>

          {/* Preview valid rows */}
          {parseResult.valid.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-muted/30 px-3 py-2 text-xs font-medium text-muted-foreground">
                Preview ({Math.min(parseResult.valid.length, 5)} of {parseResult.valid.length})
              </div>
              <div className="divide-y text-xs">
                {parseResult.valid.slice(0, 5).map((row, i) => {
                  const emp = employees.find(e => e.id === row.mydeEmployeeId);
                  const device = zkDevices.find(d => d.id === row.deviceId);
                  return (
                    <div key={i} className="px-3 py-2 flex items-center justify-between">
                      <span className="font-medium">{emp?.name || row.mydeEmployeeId}</span>
                      <span className="text-muted-foreground">→ {row.deviceEmployeeId} on {device ? getDeviceModelLabel(device.model) : row.deviceId}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Errors */}
          {parseResult.errors.length > 0 && (
            <div className="border border-destructive/20 rounded-lg overflow-hidden">
              <div className="bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive">
                Issues
              </div>
              <div className="divide-y text-xs max-h-32 overflow-y-auto">
                {parseResult.errors.map((err, i) => (
                  <div key={i} className="px-3 py-2 text-muted-foreground">
                    {err.row > 0 && <span className="font-medium text-foreground">Row {err.row}: </span>}
                    {err.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleImport}
              disabled={parseResult.valid.length === 0 || importing}
              className="flex-1 teams-gradient text-primary-foreground border-0"
            >
              {importing ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Upload className="w-4 h-4 mr-1.5" />}
              Import {parseResult.valid.length} Mapping{parseResult.valid.length !== 1 ? 's' : ''}
            </Button>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
          </div>
        </>
      )}
    </div>
  );
}
