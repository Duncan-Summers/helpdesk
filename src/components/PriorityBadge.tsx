import type { TicketPriority } from '@/types';

const styles: Record<TicketPriority, string> = {
  low:      'bg-slate-100 text-slate-700 ring-slate-200',
  medium:   'bg-blue-50 text-blue-700 ring-blue-200',
  high:     'bg-orange-50 text-orange-700 ring-orange-200',
  critical: 'bg-red-50 text-red-700 ring-red-300',
};

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[priority]}`}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
}
