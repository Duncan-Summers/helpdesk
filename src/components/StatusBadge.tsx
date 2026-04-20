import type { TicketStatus } from '@/types';

const styles: Record<TicketStatus, string> = {
  open:        'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  in_progress: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  pending:     'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  resolved:    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  closed:      'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

const labels: Record<TicketStatus, string> = {
  open: 'Open', in_progress: 'In Progress', pending: 'Pending', resolved: 'Resolved', closed: 'Closed',
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
