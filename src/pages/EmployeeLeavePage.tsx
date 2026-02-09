import { useState } from 'react';
import { Send } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { leaveRequests } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function EmployeeLeavePage() {
  const [leaveType, setLeaveType] = useState('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Leave request submitted successfully!');
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Leave Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">Submit and track your leave requests</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Leave Request Form */}
          <div className="teams-card">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Request Leave</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="annual">Annual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal Leave</option>
                  <option value="unpaid">Unpaid Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Start Date</label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">End Date</label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Reason</label>
                <Textarea
                  placeholder="Brief reason for leave..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  required
                />
              </div>
              <Button type="submit" className="w-full teams-gradient text-primary-foreground border-0">
                <Send className="w-4 h-4 mr-2" /> Submit Request
              </Button>
            </form>
          </div>

          {/* Leave History */}
          <div className="teams-card">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Leave History</h2>
            </div>
            <div className="divide-y">
              {leaveRequests.map((req) => (
                <div key={req.id} className="p-4 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm capitalize">{req.type} Leave</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {req.startDate} → {req.endDate}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{req.reason}</p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
