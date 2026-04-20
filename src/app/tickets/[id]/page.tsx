import { notFound } from 'next/navigation';
import { getTicketById } from '@/db/tickets';
import { getCommentsByTicket } from '@/db/comments';
import { getCurrentUser } from '@/lib/currentUser';
import { isAgent as isAgentRole, canViewTicket } from '@/lib/auth';
import { StatusBadge } from '@/components/StatusBadge';
import { PriorityBadge } from '@/components/PriorityBadge';
import { StatusControl } from '@/components/StatusControl';
import { CommentThread } from '@/components/CommentThread';
import { isSlaBreached, minutesUntilBreach } from '@/lib/sla';

export const dynamic = 'force-dynamic';

export default async function TicketDetailPage({ params }: { params: { id: string } }) {
  const ticket = await getTicketById(params.id);
  if (!ticket) notFound();

  const currentUser = await getCurrentUser();
  if (!canViewTicket(currentUser, ticket)) notFound();

  const isAgent = isAgentRole(currentUser);
  const comments = await getCommentsByTicket(params.id, isAgent);

  const due = ticket.due_at ? new Date(ticket.due_at) : null;
  const breached = isSlaBreached(due);
  const minsLeft = minutesUntilBreach(due);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400 dark:text-slate-500">#{ticket.id.slice(0, 8)}</div>
          <h1 className="text-2xl font-semibold">{ticket.title}</h1>
          <div className="mt-2 flex items-center gap-2">
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
            {due && (
              <span className={`text-xs ${breached ? 'font-semibold text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                {breached
                  ? `SLA breached ${Math.abs(minsLeft ?? 0)} min ago`
                  : `SLA in ${Math.floor((minsLeft ?? 0) / 60)}h ${(minsLeft ?? 0) % 60}m`}
              </span>
            )}
          </div>
        </div>
        {isAgent && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Status:</span>
            <StatusControl ticketId={ticket.id} currentStatus={ticket.status} actorId={currentUser.id} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Description</h2>
            <div className="mt-2 whitespace-pre-wrap text-sm">
              {ticket.description || <span className="text-slate-400 dark:text-slate-500">No description provided.</span>}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <h2 className="mb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Comments</h2>
            <CommentThread
              ticketId={ticket.id}
              comments={comments}
              authorId={currentUser.id}
              canMarkInternal={isAgent}
            />
          </div>
        </div>

        <aside className="space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm dark:border-slate-700 dark:bg-slate-800">
          <Row k="Requester" v={(ticket as any).requester?.name ?? '—'} />
          <Row k="Assignee"  v={(ticket as any).assignee?.name ?? 'Unassigned'} />
          <Row k="Category"  v={(ticket as any).category?.name ?? '—'} />
          <Row k="Asset"     v={(ticket as any).asset?.name ?? '—'} />
          <Row k="Created"   v={new Date(ticket.created_at).toLocaleString()} />
          <Row k="Updated"   v={new Date(ticket.updated_at).toLocaleString()} />
          {ticket.resolved_at && <Row k="Resolved" v={new Date(ticket.resolved_at).toLocaleString()} />}
        </aside>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 py-1 last:border-0 dark:border-slate-700">
      <span className="text-slate-500 dark:text-slate-400">{k}</span>
      <span className="text-right font-medium">{v}</span>
    </div>
  );
}
