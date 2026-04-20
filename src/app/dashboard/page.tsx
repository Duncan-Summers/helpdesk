import { listTickets } from '@/db/tickets';
import { TicketRow } from '@/components/TicketRow';
import { isSlaBreached } from '@/lib/sla';
import { getCurrentUser } from '@/lib/currentUser';
import { requireAgent } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  requireAgent(user);

  const [open, inProgress, pending, recentResolved] = await Promise.all([
    listTickets({ status: 'open', limit: 100 }),
    listTickets({ status: 'in_progress', limit: 100 }),
    listTickets({ status: 'pending', limit: 100 }),
    listTickets({ status: 'resolved', limit: 10 }),
  ]);

  const allActive = [...open, ...inProgress, ...pending];
  const breached = allActive.filter(t => isSlaBreached(t.due_at ? new Date(t.due_at) : null));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">Operational view of active tickets</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard label="Open"         value={open.length} />
        <StatCard label="In Progress"  value={inProgress.length} />
        <StatCard label="Pending"      value={pending.length} />
        <StatCard label="SLA breached" value={breached.length} tone="danger" />
      </div>

      <Section title="Needs attention (SLA breached)" tickets={breached} empty="No breached tickets 🎉" />
      <Section title="Open" tickets={open} />
      <Section title="In Progress" tickets={inProgress} />
      <Section title="Recently Resolved" tickets={recentResolved} />
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone?: 'danger' }) {
  return (
    <div className={`rounded-lg border bg-white p-4 shadow-sm dark:bg-slate-800 ${tone === 'danger' && value > 0 ? 'border-red-300 dark:border-red-700' : 'border-slate-200 dark:border-slate-700'}`}>
      <div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</div>
      <div className={`mt-1 text-3xl font-semibold ${tone === 'danger' && value > 0 ? 'text-red-600 dark:text-red-400' : ''}`}>{value}</div>
    </div>
  );
}

function Section({ title, tickets, empty }: { title: string; tickets: any[]; empty?: string }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-medium">{title}</h2>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        {tickets.length === 0
          ? <div className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400">{empty ?? 'None'}</div>
          : tickets.map(t => <TicketRow key={t.id} ticket={t} />)}
      </div>
    </section>
  );
}
