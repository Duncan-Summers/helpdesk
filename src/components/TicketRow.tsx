import Link from 'next/link';
import type { Ticket } from '@/types';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { isSlaBreached } from '@/lib/sla';

export function TicketRow({ ticket }: { ticket: Ticket }) {
  const breached = isSlaBreached(ticket.due_at ? new Date(ticket.due_at) : null);

  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 last:border-0"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 dark:text-slate-500">#{ticket.id.slice(0, 8)}</span>
          <span className="truncate font-medium">{ticket.title}</span>
          {breached && ticket.status !== 'resolved' && ticket.status !== 'closed' && (
            <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900 dark:text-red-300">SLA breach</span>
          )}
        </div>
        <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          Created {new Date(ticket.created_at).toLocaleString()}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <PriorityBadge priority={ticket.priority} />
        <StatusBadge status={ticket.status} />
      </div>
    </Link>
  );
}
