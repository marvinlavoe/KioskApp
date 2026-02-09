import { useState } from 'react';
import {
  Save,
  Building2,
  CalendarDays,
  Clock,
  Home,
  Shield,
  FileText,
  Receipt,
  GraduationCap,
  ArrowLeftRight,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

const departments = ['Organization-wide', 'Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Sales'];

interface PolicyConfig {
  // Attendance
  workStartTime: string;
  workEndTime: string;
  lateThresholdMinutes: number;
  halfDayThresholdHours: number;
  autoCheckoutEnabled: boolean;
  autoCheckoutTime: string;
  // Remote work
  remoteWorkEnabled: boolean;
  maxRemoteDaysPerWeek: number;
  requireLocationTracking: boolean;
  requireDailyNotes: boolean;
  breakTrackingEnabled: boolean;
  // Leave
  annualLeaveDays: number;
  sickLeaveDays: number;
  personalLeaveDays: number;
  maternityLeaveDays: number;
  paternityLeaveDays: number;
  bereavementLeaveDays: number;
  studyLeaveDays: number;
  carryOverEnabled: boolean;
  maxCarryOverDays: number;
  // Request types enabled
  enableAbsenceReports: boolean;
  enableOvertimeRequests: boolean;
  enableShiftChangeRequests: boolean;
  enableExpenseClaims: boolean;
  enableTrainingRequests: boolean;
  // Approval
  autoApproveLeaveUnderDays: number;
  requireManagerApproval: boolean;
  requireHrApproval: boolean;
}

const defaultPolicy: PolicyConfig = {
  workStartTime: '09:00',
  workEndTime: '17:00',
  lateThresholdMinutes: 15,
  halfDayThresholdHours: 5,
  autoCheckoutEnabled: false,
  autoCheckoutTime: '18:00',
  remoteWorkEnabled: true,
  maxRemoteDaysPerWeek: 3,
  requireLocationTracking: true,
  requireDailyNotes: false,
  breakTrackingEnabled: true,
  annualLeaveDays: 21,
  sickLeaveDays: 10,
  personalLeaveDays: 5,
  maternityLeaveDays: 90,
  paternityLeaveDays: 14,
  bereavementLeaveDays: 5,
  studyLeaveDays: 10,
  carryOverEnabled: true,
  maxCarryOverDays: 5,
  enableAbsenceReports: true,
  enableOvertimeRequests: true,
  enableShiftChangeRequests: true,
  enableExpenseClaims: true,
  enableTrainingRequests: true,
  autoApproveLeaveUnderDays: 1,
  requireManagerApproval: true,
  requireHrApproval: false,
};

export default function AdminPoliciesPage() {
  const [selectedDept, setSelectedDept] = useState('Organization-wide');
  const [policy, setPolicy] = useState<PolicyConfig>(defaultPolicy);

  const update = <K extends keyof PolicyConfig>(key: K, value: PolicyConfig[K]) =>
    setPolicy((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    const scope = selectedDept === 'Organization-wide' ? 'organization' : selectedDept;
    toast.success(`Policies saved for ${scope}!`);
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Policies & Configuration</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage attendance, remote work, leave, and request policies
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="rounded-md border bg-background px-3 py-1.5 text-sm"
            >
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedDept !== 'Organization-wide' && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-info/10 text-info text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Department policies override organization-wide defaults for {selectedDept}
          </div>
        )}

        <Tabs defaultValue="attendance">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="attendance" className="text-xs sm:text-sm">Attendance</TabsTrigger>
            <TabsTrigger value="remote" className="text-xs sm:text-sm">Remote Work</TabsTrigger>
            <TabsTrigger value="leave" className="text-xs sm:text-sm">Leave</TabsTrigger>
            <TabsTrigger value="requests" className="text-xs sm:text-sm">Requests</TabsTrigger>
          </TabsList>

          {/* ── Attendance ── */}
          <TabsContent value="attendance" className="mt-4 space-y-4">
            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Working Hours
                </h2>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Start Time</label>
                    <Input type="time" value={policy.workStartTime} onChange={(e) => update('workStartTime', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">End Time</label>
                    <Input type="time" value={policy.workEndTime} onChange={(e) => update('workEndTime', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Late Threshold (minutes after start)</label>
                  <Input type="number" min={0} max={60} value={policy.lateThresholdMinutes} onChange={(e) => update('lateThresholdMinutes', Number(e.target.value))} className="w-32" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Half-Day Threshold (hours)</label>
                  <Input type="number" min={1} max={8} value={policy.halfDayThresholdHours} onChange={(e) => update('halfDayThresholdHours', Number(e.target.value))} className="w-32" />
                </div>
                <ToggleRow label="Auto Check-Out" description="Automatically check out employees at a set time" checked={policy.autoCheckoutEnabled} onChange={(v) => update('autoCheckoutEnabled', v)} />
                {policy.autoCheckoutEnabled && (
                  <div className="pl-6">
                    <label className="text-sm font-medium mb-1.5 block">Auto Check-Out Time</label>
                    <Input type="time" value={policy.autoCheckoutTime} onChange={(e) => update('autoCheckoutTime', e.target.value)} className="w-40" />
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ── Remote Work ── */}
          <TabsContent value="remote" className="mt-4 space-y-4">
            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <Home className="w-4 h-4" /> Remote Work Policy
                </h2>
              </div>
              <div className="p-4 space-y-4">
                <ToggleRow label="Enable Remote Work" description="Allow employees to check in remotely" checked={policy.remoteWorkEnabled} onChange={(v) => update('remoteWorkEnabled', v)} />
                {policy.remoteWorkEnabled && (
                  <>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Max Remote Days Per Week</label>
                      <Input type="number" min={0} max={5} value={policy.maxRemoteDaysPerWeek} onChange={(e) => update('maxRemoteDaysPerWeek', Number(e.target.value))} className="w-32" />
                    </div>
                    <ToggleRow label="Require Location Tracking" description="Employees must specify their work location" checked={policy.requireLocationTracking} onChange={(v) => update('requireLocationTracking', v)} />
                    <ToggleRow label="Require Daily Notes" description="Employees must add work notes when checking in" checked={policy.requireDailyNotes} onChange={(v) => update('requireDailyNotes', v)} />
                    <ToggleRow label="Break Tracking" description="Allow employees to log breaks during remote work" checked={policy.breakTrackingEnabled} onChange={(v) => update('breakTrackingEnabled', v)} />
                  </>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ── Leave ── */}
          <TabsContent value="leave" className="mt-4 space-y-4">
            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <CalendarDays className="w-4 h-4" /> Leave Entitlements (days per year)
                </h2>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {([
                    ['annualLeaveDays', 'Annual Leave'],
                    ['sickLeaveDays', 'Sick Leave'],
                    ['personalLeaveDays', 'Personal Leave'],
                    ['maternityLeaveDays', 'Maternity Leave'],
                    ['paternityLeaveDays', 'Paternity Leave'],
                    ['bereavementLeaveDays', 'Bereavement Leave'],
                    ['studyLeaveDays', 'Study Leave'],
                  ] as const).map(([key, label]) => (
                    <div key={key}>
                      <label className="text-sm font-medium mb-1.5 block">{label}</label>
                      <Input type="number" min={0} value={policy[key]} onChange={(e) => update(key, Number(e.target.value))} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Carry Over & Approval
                </h2>
              </div>
              <div className="p-4 space-y-4">
                <ToggleRow label="Allow Leave Carry Over" description="Unused leave days carry over to next year" checked={policy.carryOverEnabled} onChange={(v) => update('carryOverEnabled', v)} />
                {policy.carryOverEnabled && (
                  <div className="pl-6">
                    <label className="text-sm font-medium mb-1.5 block">Max Carry Over Days</label>
                    <Input type="number" min={0} value={policy.maxCarryOverDays} onChange={(e) => update('maxCarryOverDays', Number(e.target.value))} className="w-32" />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Auto-Approve Leave Under (days)</label>
                  <Input type="number" min={0} max={5} value={policy.autoApproveLeaveUnderDays} onChange={(e) => update('autoApproveLeaveUnderDays', Number(e.target.value))} className="w-32" />
                  <p className="text-xs text-muted-foreground mt-1">Leave requests of this length or shorter are auto-approved. Set to 0 to disable.</p>
                </div>
                <ToggleRow label="Require Manager Approval" description="Leave requests need direct manager sign-off" checked={policy.requireManagerApproval} onChange={(v) => update('requireManagerApproval', v)} />
                <ToggleRow label="Require HR Approval" description="Leave requests also need HR approval" checked={policy.requireHrApproval} onChange={(v) => update('requireHrApproval', v)} />
              </div>
            </div>
          </TabsContent>

          {/* ── Request Types ── */}
          <TabsContent value="requests" className="mt-4 space-y-4">
            <div className="teams-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Available Request Types
                </h2>
                <p className="text-xs text-muted-foreground mt-1">Choose which request types employees can submit</p>
              </div>
              <div className="p-4 space-y-4">
                <ToggleRow icon={AlertCircle} label="Absence Reports" description="Late arrivals, early departures, planned absences" checked={policy.enableAbsenceReports} onChange={(v) => update('enableAbsenceReports', v)} />
                <ToggleRow icon={Clock} label="Overtime Requests" description="Extra hours and overtime compensation" checked={policy.enableOvertimeRequests} onChange={(v) => update('enableOvertimeRequests', v)} />
                <ToggleRow icon={ArrowLeftRight} label="Shift Change Requests" description="Shift swaps and schedule adjustments" checked={policy.enableShiftChangeRequests} onChange={(v) => update('enableShiftChangeRequests', v)} />
                <ToggleRow icon={Receipt} label="Expense Claims" description="Reimbursements and expense reports" checked={policy.enableExpenseClaims} onChange={(v) => update('enableExpenseClaims', v)} />
                <ToggleRow icon={GraduationCap} label="Training Requests" description="Courses, certifications, and development" checked={policy.enableTrainingRequests} onChange={(v) => update('enableTrainingRequests', v)} />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <Button onClick={handleSave} size="lg" className="teams-gradient text-primary-foreground border-0">
          <Save className="w-4 h-4 mr-2" /> Save Policies for {selectedDept}
        </Button>
      </div>
    </div>
  );
}

/* ── Toggle Row Component ── */

function ToggleRow({
  icon: Icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon?: typeof Clock;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
            <Icon className="w-4 h-4 text-accent-foreground" />
          </div>
        )}
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
