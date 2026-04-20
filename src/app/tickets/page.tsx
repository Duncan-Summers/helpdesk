import { listTickets } from '@/db/tickets';
import { TicketRow } from '@/components/TicketRow';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/currentUser';
import { requireAgent } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const user = await getCurrentUser();
  requireAgent(user);

  const status = searchParams.status;
  const tickets = await listTickets({ status, limit: 100 });

  const tabs = [
    { label: 'All',         value: undefined },
    { label: 'Open',        value: 'open' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Pending',     value: 'pending' },
    { label: 'Resolved',    value: 'resolved' },
    { label: 'Closed',      value: 'closed' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tickets</h1>
      </div>

      <nav className="flex gap-2 border-b">
        {tabs.map(t => {
          const active = t.value === status;
          const href = t.value ? `/tickets?status=${t.value}` : '/tickets';
          return (
            <Link
              key={t.label} href={href}
              className={`border-b-2 px-3 py-2 text-sm ${active ? 'border-blue-600 font-medium text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      <div className="overflow-hidden rounded-lg border bg-white">
        {tickets.length === 0
          ? <div className="px-4 py-6 text-sm text-slate-500">No tickets.</div>
          : tickets.map(t => <TicketRow key={t.id} ticket={t} />)}
      </div>
    </div>
  );
}
