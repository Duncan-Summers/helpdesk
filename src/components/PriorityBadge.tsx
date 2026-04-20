import type { TicketPriority } from '@/types';

const styles: Record<TicketPriority, string> = {
  low:      'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:ring-slate-600',
  medium:   'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:ring-blue-700',
  high:     'bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-900 dark:text-orange-200 dark:ring-orange-700',
  critical: 'bg-red-50 text-red-700 ring-red-300 dark:bg-red-900 dark:text-red-200 dark:ring-red-700',
};

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[priority]}`}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
}
