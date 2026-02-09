interface StatusBadgeProps {
  status: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  'checked-in': { label: 'Checked In', className: 'bg-success/10 text-success' },
  'checked-out': { label: 'Checked Out', className: 'bg-muted text-muted-foreground' },
  'on-leave': { label: 'On Leave', className: 'bg-info/10 text-info' },
  'absent': { label: 'Absent', className: 'bg-destructive/10 text-destructive' },
  'present': { label: 'Present', className: 'bg-success/10 text-success' },
  'late': { label: 'Late', className: 'bg-warning/10 text-warning' },
  'half-day': { label: 'Half Day', className: 'bg-warning/10 text-warning' },
  'pending': { label: 'Pending', className: 'bg-warning/10 text-warning' },
  'approved': { label: 'Approved', className: 'bg-success/10 text-success' },
  'rejected': { label: 'Rejected', className: 'bg-destructive/10 text-destructive' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'bg-muted text-muted-foreground' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}
