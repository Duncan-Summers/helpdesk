'use server';

import { revalidatePath } from 'next/cache';
import { createTicket, updateTicket } from '@/db/tickets';
import { createComment } from '@/db/comments';
import { getUserById } from '@/db/users';
import { notifyTicketCreated, notifyStatusChanged } from '@/lib/notify';
import type { TicketPriority, TicketStatus, UpdateTicketInput } from '@/types';

export async function createTicketAction(formData: FormData): Promise<{ ticketId?: string; error?: string }> {
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || undefined;
  const priority = (formData.get('priority') as TicketPriority) || 'medium';
  const requester_id = String(formData.get('requester_id') ?? '');

  if (!title) return { error: 'Title is required' };
  if (!requester_id) return { error: 'Requester is required' };

  try {
    const ticket = await createTicket({ title, description, priority, requester_id });
    const requester = await getUserById(requester_id);
    if (requester) await notifyTicketCreated(ticket, requester);

    revalidatePath('/dashboard');
    revalidatePath('/tickets');
    return { ticketId: ticket.id };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

export async function updateTicketAction(input: UpdateTicketInput & { id: string; actor_id?: string }): Promise<{ error?: string }> {
  const { id, actor_id, ...rest } = input;

  try {
    const { getTicketById } = await import('@/db/tickets');
    const prev = await getTicketById(id);
    if (!prev) return { error: 'Ticket not found' };

    const updated = await updateTicket(id, rest, actor_id);
    if (!updated) return { error: 'Update failed' };

    if (rest.status && rest.status !== prev.status) {
      const requester = await getUserById(updated.requester_id);
      if (requester) await notifyStatusChanged(updated, requester, prev.status as TicketStatus);
    }

    revalidatePath(`/tickets/${id}`);
    revalidatePath('/dashboard');
    revalidatePath('/tickets');
    return {};
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

export async function addCommentAction(formData: FormData): Promise<{ error?: string }> {
  const ticket_id = String(formData.get('ticket_id') ?? '');
  const author_id = String(formData.get('author_id') ?? '');
  const body = String(formData.get('body') ?? '').trim();
  const internal = formData.get('internal') === 'true';

  if (!ticket_id || !author_id || !body) return { error: 'Missing required fields' };

  try {
    await createComment({ ticket_id, author_id, body, internal });
    revalidatePath(`/tickets/${ticket_id}`);
    return {};
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' };
  }
}
