import { useState } from 'react';
import {
  Send,
  CalendarOff,
  Clock,
  ArrowLeftRight,
  Home,
  Receipt,
  GraduationCap,
  CalendarDays,
  FileText,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  leaveRequests,
  employeeRequests,
  type RequestCategory,
  type LeaveType,
} from '@/lib/mock-data';
import { toast } from 'sonner';

const requestCategories: {
  value: RequestCategory;
  label: string;
  icon: typeof CalendarDays;
  description: string;
}[] = [
  { value: 'leave', label: 'Leave', icon: CalendarDays, description: 'Annual, sick, maternity & other leave types' },
  { value: 'absence', label: 'Absence Report', icon: CalendarOff, description: 'Late arrivals, early departures, planned absences' },
  { value: 'overtime', label: 'Overtime', icon: Clock, description: 'Extra hours & overtime compensation' },
  { value: 'shift-change', label: 'Shift Change', icon: ArrowLeftRight, description: 'Shift swaps & schedule adjustments' },
  { value: 'work-from-home', label: 'Work from Home', icon: Home, description: 'Remote work requests' },
  { value: 'expense', label: 'Expense Claim', icon: Receipt, description: 'Reimbursements & expense reports' },
  { value: 'training', label: 'Training', icon: GraduationCap, description: 'Courses, certifications & development' },
];

const leaveTypes: { value: LeaveType; label: string }[] = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'personal', label: 'Personal Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'bereavement', label: 'Bereavement Leave' },
  { value: 'study', label: 'Study Leave' },
];

const categoryIcons: Record<RequestCategory, typeof CalendarDays> = {
  leave: CalendarDays,
  absence: CalendarOff,
  overtime: Clock,
  'shift-change': ArrowLeftRight,
  'work-from-home': Home,
  expense: Receipt,
  training: GraduationCap,
};

export default function EmployeeRequestsPage() {
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [selectedCategory, setSelectedCategory] = useState<RequestCategory | null>(null);

  // Form state
  const [leaveType, setLeaveType] = useState<LeaveType>('annual');
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const resetForm = () => {
    setTitle('');
    setStartDate('');
    setEndDate('');
    setDescription('');
    setAmount('');
    setSelectedCategory(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cat = requestCategories.find((c) => c.value === selectedCategory);
    toast.success(`${cat?.label || 'Request'} submitted successfully!`);
    resetForm();
  };

  const allHistory: Array<{
    id: string;
    category: RequestCategory;
    title: string;
    description: string;
    startDate: string;
    endDate?: string;
    status: 'pending' | 'approved' | 'rejected';
    submittedAt: string;
    metadata?: Record<string, string>;
  }> = [
    ...leaveRequests.map((r) => ({
      id: r.id,
      category: 'leave' as RequestCategory,
      title: `${r.type.charAt(0).toUpperCase() + r.type.slice(1)} Leave`,
      description: r.reason,
      startDate: r.startDate,
      endDate: r.endDate,
      status: r.status,
      submittedAt: r.submittedAt,
    })),
    ...employeeRequests,
  ].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const [historyFilter, setHistoryFilter] = useState<RequestCategory | 'all'>('all');
  const filteredHistory = historyFilter === 'all' ? allHistory : allHistory.filter((r) => r.category === historyFilter);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">Submit and track all your workplace requests</p>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'new' | 'history')}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="new">New Request</TabsTrigger>
            <TabsTrigger value="history">Request History</TabsTrigger>
          </TabsList>

          {/* ── New Request Tab ── */}
          <TabsContent value="new" className="mt-4">
            {!selectedCategory ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {requestCategories.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedCategory(cat.value)}
                    className="teams-card p-5 text-left hover:border-primary/40 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <cat.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{cat.label}</p>
                        <p className="text-xs text-muted-foreground mt-1">{cat.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <RequestForm
                category={selectedCategory}
                leaveType={leaveType}
                setLeaveType={setLeaveType}
                title={title}
                setTitle={setTitle}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                description={description}
                setDescription={setDescription}
                amount={amount}
                setAmount={setAmount}
                onSubmit={handleSubmit}
                onBack={resetForm}
              />
            )}
          </TabsContent>

          {/* ── History Tab ── */}
          <TabsContent value="history" className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setHistoryFilter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  historyFilter === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:bg-muted'
                }`}
              >
                All
              </button>
              {requestCategories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setHistoryFilter(cat.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    historyFilter === cat.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:bg-muted'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="teams-card divide-y">
              {filteredHistory.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-sm">No requests found</div>
              )}
              {filteredHistory.map((req) => {
                const Icon = categoryIcons[req.category];
                return (
                  <div key={`${req.category}-${req.id}`} className="p-4 hover:bg-muted/20 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="p-1.5 rounded-md bg-accent text-accent-foreground mt-0.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{req.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {req.startDate}
                            {req.endDate && req.endDate !== req.startDate ? ` → ${req.endDate}` : ''}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{req.description}</p>
                          {req.metadata && (
                            <div className="flex flex-wrap gap-2 mt-1.5">
                              {Object.entries(req.metadata).map(([k, v]) => (
                                <span key={k} className="text-xs bg-muted px-2 py-0.5 rounded">
                                  {k}: {v}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

/* ── Request Form Sub-component ── */

interface RequestFormProps {
  category: RequestCategory;
  leaveType: LeaveType;
  setLeaveType: (v: LeaveType) => void;
  title: string;
  setTitle: (v: string) => void;
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  amount: string;
  setAmount: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
}

function RequestForm({
  category,
  leaveType,
  setLeaveType,
  title,
  setTitle,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  description,
  setDescription,
  amount,
  setAmount,
  onSubmit,
  onBack,
}: RequestFormProps) {
  const cat = requestCategories.find((c) => c.value === category)!;
  const showEndDate = ['leave', 'overtime', 'shift-change', 'training'].includes(category);
  const showAmount = ['expense'].includes(category);
  const showTitle = category !== 'leave';

  return (
    <div className="max-w-lg animate-slide-up">
      <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
        ← Back to request types
      </button>

      <div className="teams-card">
        <div className="p-4 border-b flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent text-accent-foreground">
            <cat.icon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold">{cat.label} Request</h2>
            <p className="text-xs text-muted-foreground">{cat.description}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="p-4 space-y-4">
          {category === 'leave' && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Leave Type</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {leaveTypes.map((lt) => (
                  <option key={lt.value} value={lt.value}>
                    {lt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showTitle && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                placeholder={`Brief title for your ${cat.label.toLowerCase()} request`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          )}

          <div className={showEndDate ? 'grid grid-cols-2 gap-3' : ''}>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                {category === 'expense' ? 'Expense Date' : 'Start Date'}
              </label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            {showEndDate && (
              <div>
                <label className="text-sm font-medium mb-1.5 block">End Date</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </div>
            )}
          </div>

          {showAmount && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Amount (GHS)</label>
              <Input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
          )}

          <div>
            <label className="text-sm font-medium mb-1.5 block">
              {category === 'leave' ? 'Reason' : 'Description'}
            </label>
            <Textarea
              placeholder={`Provide details for your ${cat.label.toLowerCase()} request...`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
            />
          </div>

          <Button type="submit" className="w-full teams-gradient text-primary-foreground border-0">
            <Send className="w-4 h-4 mr-2" /> Submit {cat.label} Request
          </Button>
        </form>
      </div>
    </div>
  );
}
