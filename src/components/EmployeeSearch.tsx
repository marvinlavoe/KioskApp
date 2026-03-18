import { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';
import { employees as mockEmployees } from '@/lib/mock-data';
import { getLocalEmployees, type SyncedEmployee } from '@/lib/employee-store';

interface EmployeeSearchProps {
  value: string;
  onChange: (employeeId: string, employeeName: string) => void;
  department?: string;
  placeholder?: string;
  required?: boolean;
}

export default function EmployeeSearch({ value, onChange, department, placeholder = 'Search employee name...', required }: EmployeeSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Prefer synced employees, fallback to mock
  const syncedEmployees = getLocalEmployees();
  const employees = syncedEmployees.length > 0
    ? syncedEmployees.map(e => ({ ...e, status: 'checked-out' as const }))
    : mockEmployees;

  const selectedEmployee = employees.find(e => e.id === value);

  const filtered = employees.filter(emp => {
    const matchesDept = !department || emp.department === department;
    const matchesQuery = !query || emp.name.toLowerCase().includes(query.toLowerCase()) || emp.position.toLowerCase().includes(query.toLowerCase());
    return matchesDept && matchesQuery;
  });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          placeholder={selectedEmployee ? `${selectedEmployee.name} — ${selectedEmployee.position}` : placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className="w-full rounded-md border bg-background pl-9 pr-3 py-2.5 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          required={required && !value}
        />
      </div>
      {open && (
        <div className="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border bg-popover shadow-lg">
          {filtered.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">No employees found</p>
          ) : (
            filtered.map(emp => (
              <button
                key={emp.id}
                type="button"
                onClick={() => {
                  onChange(emp.id, emp.name);
                  setQuery('');
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 p-3 text-left hover:bg-muted/50 transition-colors ${value === emp.id ? 'bg-accent' : ''}`}
              >
                <div className="w-7 h-7 rounded-full teams-gradient flex items-center justify-center text-[10px] font-semibold text-primary-foreground shrink-0">
                  {emp.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{emp.name}</p>
                  <p className="text-xs text-muted-foreground">{emp.position} · {emp.department}</p>
                </div>
              </button>
            ))
          )}
        </div>
      )}
      {required && <input type="hidden" value={value} required />}
    </div>
  );
}
