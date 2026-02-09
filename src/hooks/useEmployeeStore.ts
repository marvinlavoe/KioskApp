import { useState, useCallback } from 'react';
import { type Employee, employees as initialEmployees } from '@/lib/mock-data';

export function useEmployeeStore() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);

  const addEmployee = useCallback((employee: Omit<Employee, 'id' | 'avatar'>) => {
    const id = `EMP${String(employees.length + 1).padStart(3, '0')}`;
    const avatar = employee.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    setEmployees((prev) => [...prev, { ...employee, id, avatar }]);
  }, [employees.length]);

  const updateEmployee = useCallback((id: string, updates: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== id) return emp;
        const updated = { ...emp, ...updates };
        if (updates.name) {
          updated.avatar = updates.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
        }
        return updated;
      })
    );
  }, []);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
  }, []);

  return { employees, addEmployee, updateEmployee, deleteEmployee };
}
