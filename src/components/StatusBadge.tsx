import type { TicketStatus } from '@/types';

const styles: Record<TicketStatus, string> = {
  open:         'bg-blue-100 text-blue-800',
  in_progress:  'bg-amber-100 text-amber-800',
  pending:      'bg-purple-100 text-purple-800',
  resolved:     'bg-green-100 text-green-800',
  closed:       'bg-slate-200 text-slate-700',
};

const labels: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  pending: 'Pending',
  resolved: 'Resolved',
  closed: 'Closed',
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
