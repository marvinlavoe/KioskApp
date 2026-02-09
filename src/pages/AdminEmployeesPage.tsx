import { useState } from 'react';
import { Users, Plus, Search, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import EmployeeFormDialog from '@/components/EmployeeFormDialog';
import { useEmployeeStore } from '@/hooks/useEmployeeStore';
import type { Employee } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function AdminEmployeesPage() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployeeStore();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [mode, setMode] = useState<'add' | 'edit'>('add');

  const filtered = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.email.toLowerCase().includes(search.toLowerCase()) ||
      emp.department.toLowerCase().includes(search.toLowerCase()) ||
      emp.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    setEditingEmployee(null);
    setMode('add');
    setDialogOpen(true);
  };

  const handleEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setMode('edit');
    setDialogOpen(true);
  };

  const handleSave = (data: Omit<Employee, 'id' | 'avatar'>) => {
    if (mode === 'add') {
      addEmployee(data);
      toast.success('Employee added successfully');
    } else if (editingEmployee) {
      updateEmployee(editingEmployee.id, data);
      toast.success('Employee updated successfully');
    }
  };

  const handleDelete = (emp: Employee) => {
    deleteEmployee(emp.id);
    toast.success(`${emp.name} removed`);
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Employee Management</h1>
            <p className="text-muted-foreground text-sm mt-0.5">{employees.length} employees</p>
          </div>
          <Button onClick={handleAdd} size="sm" className="gap-1.5 self-start sm:self-auto">
            <Plus className="w-4 h-4" /> Add Employee
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Mobile cards */}
        <div className="space-y-3 md:hidden">
          {filtered.map((emp) => (
            <div key={emp.id} className="teams-card p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full teams-gradient flex items-center justify-center text-xs font-semibold text-primary-foreground shrink-0">
                  {emp.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{emp.name}</p>
                  <p className="text-xs text-muted-foreground">{emp.email}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-xs px-2 py-0.5 rounded bg-muted">{emp.department}</span>
                    <span className="text-xs text-muted-foreground">{emp.position}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <StatusBadge status={emp.status} />
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(emp)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(emp)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="teams-card hidden md:block">
          <div className="p-4 border-b flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-semibold">All Employees</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-medium text-muted-foreground">Employee</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Department</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Position</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp) => (
                  <tr key={emp.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full teams-gradient flex items-center justify-center text-xs font-semibold text-primary-foreground shrink-0">
                          {emp.avatar}
                        </div>
                        <div>
                          <p className="font-medium">{emp.name}</p>
                          <p className="text-xs text-muted-foreground">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{emp.id}</td>
                    <td className="p-3 text-muted-foreground">{emp.department}</td>
                    <td className="p-3 text-muted-foreground">{emp.position}</td>
                    <td className="p-3"><StatusBadge status={emp.status} /></td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(emp)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(emp)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <EmployeeFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          employee={editingEmployee}
          onSave={handleSave}
          mode={mode}
        />
      </div>
    </div>
  );
}
