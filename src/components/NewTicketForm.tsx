'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createTicketAction } from '@/actions/tickets';
import type { TicketPriority } from '@/types';

export function NewTicketForm({ requesterId }: { requesterId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createTicketAction(formData);
      if (result.error) {
        setError(result.error);
      } else if (result.ticketId) {
        router.push(`/tickets/${result.ticketId}`);
      }
    });
  }

  return (
    <form action={onSubmit} className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
      <input type="hidden" name="requester_id" value={requesterId} />

      <div>
        <label htmlFor="title" className="block text-sm font-medium">Title</label>
        <input
          id="title" name="title" required
          className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          placeholder="Short summary of the issue"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium">Description</label>
        <textarea
          id="description" name="description" rows={5}
          className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          placeholder="What happened, what you expected, steps to reproduce..."
        />
      </div>

      <div>
        <label htmlFor="priority" className="block text-sm font-medium">Priority</label>
        <select
          id="priority" name="priority" defaultValue="medium"
          className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
        >
          {(['low', 'medium', 'high', 'critical'] as TicketPriority[]).map(p => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit" disabled={isPending}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? 'Submitting…' : 'Submit ticket'}
      </button>
    </form>
  );
}
