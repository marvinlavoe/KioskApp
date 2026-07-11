import { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';
import { getLocalEmployees, type SyncedEmployee } from '@/lib/employee-store';

interface EmployeeSearchProps {
  value: string;
  onChange: (employeeId: string, employeeName: string) => void;
  department?: string;
  placeholder?: string;
  required?: boolean;
  variant?: 'default' | 'kiosk';
}

export default function EmployeeSearch({
  value,
  onChange,
  department,
  placeholder = 'Search employee name...',
  required,
  variant = 'default',
}: EmployeeSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Use synced employees from localStorage (populated via API)
  const syncedEmployees = getLocalEmployees();
  const employees = syncedEmployees.length > 0
    ? syncedEmployees.map(e => ({ ...e, status: 'checked-out' as const }))
    : [];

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

  const isKiosk = variant === 'kiosk';

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none ${isKiosk ? 'w-5 h-5 left-4' : 'w-4 h-4'}`} />
        <input
          type="text"
          placeholder={selectedEmployee ? `${selectedEmployee.name} — ${selectedEmployee.position}` : placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className={`w-full rounded-xl border bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
            isKiosk
              ? 'pl-12 pr-4 py-4 text-base sm:text-lg h-14 sm:h-16'
              : 'pl-9 pr-3 py-2.5 text-base rounded-md'
          }`}
          required={required && !value}
          aria-label="Search for employee"
        />
      </div>
      {open && (
        <div className={`absolute z-50 mt-1 w-full overflow-y-auto rounded-xl border bg-popover shadow-lg ${isKiosk ? 'max-h-56' : 'max-h-48 rounded-lg'}`}>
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
                className={`w-full flex items-center gap-3 text-left hover:bg-muted/50 transition-colors touch-manipulation ${
                  isKiosk ? 'p-4 min-h-[56px]' : 'p-3'
                } ${value === emp.id ? 'bg-accent' : ''}`}
              >
                <div className={`rounded-full teams-gradient flex items-center justify-center text-primary-foreground shrink-0 ${
                  isKiosk ? 'w-9 h-9 text-xs font-semibold' : 'w-7 h-7 text-[10px] font-semibold'
                }`}>
                  {emp.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${isKiosk ? 'text-base' : 'text-sm'}`}>{emp.name}</p>
                  <p className={`text-muted-foreground ${isKiosk ? 'text-sm' : 'text-xs'}`}>{emp.position} · {emp.department}</p>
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
