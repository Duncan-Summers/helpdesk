'use client';

import { useTransition } from 'react';
import { updateTicketAction } from '@/actions/tickets';
import type { TicketStatus } from '@/types';

const OPTIONS: TicketStatus[] = ['open', 'in_progress', 'pending', 'resolved', 'closed'];

export function StatusControl({
  ticketId,
  currentStatus,
  actorId,
}: {
  ticketId: string;
  currentStatus: TicketStatus;
  actorId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextStatus = e.target.value as TicketStatus;
    startTransition(async () => {
      await updateTicketAction({
        id: ticketId,
        status: nextStatus,
        actor_id: actorId,
      });
    });
  }

  return (
    <select
      defaultValue={currentStatus}
      onChange={onChange}
      disabled={isPending}
      className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
    >
      {OPTIONS.map(s => (
        <option key={s} value={s}>{s.replace('_', ' ')}</option>
      ))}
    </select>
  );
}
