import Link from 'next/link';
import { listTickets } from '@/db/tickets';
import { getCurrentUser } from '@/lib/currentUser';
import { TicketRow } from '@/components/TicketRow';

export const dynamic = 'force-dynamic';

export default async function MyTicketsPage() {
  const user = await getCurrentUser();
  const tickets = await listTickets({ requester_id: user.id, limit: 100 });

  const active = tickets.filter(t => t.status !== 'closed' && t.status !== 'resolved');
  const done = tickets.filter(t => t.status === 'closed' || t.status === 'resolved');

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My tickets</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">Tickets you've submitted to IT</p>
        </div>
        <Link href="/tickets/new" className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700">
          New ticket
        </Link>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-medium">Active ({active.length})</h2>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          {active.length === 0
            ? <div className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400">No active tickets. If you need help, submit a new one.</div>
            : active.map(t => <TicketRow key={t.id} ticket={t} />)}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-medium">Resolved / Closed ({done.length})</h2>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          {done.length === 0
            ? <div className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400">None.</div>
            : done.map(t => <TicketRow key={t.id} ticket={t} />)}
        </div>
      </section>
    </div>
  );
}
