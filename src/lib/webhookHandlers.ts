import { createTicket, updateTicket } from '@/db/tickets';
import { createComment } from '@/db/comments';
import { upsertUser, getUserByEmail } from '@/db/users';
import type { CreateTicketInput, UpdateTicketInput, UserRole } from '@/types';

export type WebhookEventType = 'ticket.create' | 'ticket.update' | 'comment.add' | 'user.sync';

export interface HandlerResult {
  related_id?: string;
  summary: string;
}

// --- ticket.create ---
// Payload: { requester_email, title, description?, priority?, category_id?, asset_id? }
// Looks up requester by email (must already exist) or creates a shell requester.
async function handleTicketCreate(payload: any): Promise<HandlerResult> {
  if (!payload.requester_email || !payload.title) {
    throw new Error('requester_email and title are required');
  }

  let requester = await getUserByEmail(payload.requester_email);
  if (!requester) {
    requester = await upsertUser({
      email: payload.requester_email,
      name: payload.requester_name ?? payload.requester_email,
      role: 'requester',
      department: payload.requester_department ?? null,
    });
  }

  const input: CreateTicketInput = {
    title: payload.title,
    description: payload.description,
    priority: payload.priority ?? 'medium',
    category_id: payload.category_id,
    asset_id: payload.asset_id,
    requester_id: requester.id,
  };

  const ticket = await createTicket(input);
  return { related_id: ticket.id, summary: `Created ticket ${ticket.id}` };
}

// --- ticket.update ---
// Payload: { ticket_id, ...UpdateTicketInput, actor_email? }
async function handleTicketUpdate(payload: any): Promise<HandlerResult> {
  if (!payload.ticket_id) throw new Error('ticket_id is required');

  const { ticket_id, actor_email, ...rest } = payload;
  const input: UpdateTicketInput = rest;

  let actor_id: string | undefined;
  if (actor_email) {
    const actor = await getUserByEmail(actor_email);
    actor_id = actor?.id;
  }

  const updated = await updateTicket(ticket_id, input, actor_id);
  if (!updated) throw new Error(`Ticket ${ticket_id} not found`);

  return { related_id: updated.id, summary: `Updated ticket ${updated.id}` };
}

// --- comment.add ---
// Payload: { ticket_id, author_email, body, internal? }
async function handleCommentAdd(payload: any): Promise<HandlerResult> {
  if (!payload.ticket_id || !payload.author_email || !payload.body) {
    throw new Error('ticket_id, author_email, and body are required');
  }

  const author = await getUserByEmail(payload.author_email);
  if (!author) throw new Error(`Author ${payload.author_email} not found`);

  const comment = await createComment({
    ticket_id: payload.ticket_id,
    author_id: author.id,
    body: payload.body,
    internal: payload.internal === true,
  });
  return { related_id: comment.id, summary: `Added comment ${comment.id}` };
}

// --- user.sync ---
// Payload: { email, name, role?, department? }
async function handleUserSync(payload: any): Promise<HandlerResult> {
  if (!payload.email || !payload.name) {
    throw new Error('email and name are required');
  }

  const user = await upsertUser({
    email: payload.email,
    name: payload.name,
    role: (payload.role as UserRole) ?? 'requester',
    department: payload.department ?? null,
  });
  return { related_id: user.id, summary: `Synced user ${user.email}` };
}

const handlers: Record<WebhookEventType, (payload: any) => Promise<HandlerResult>> = {
  'ticket.create': handleTicketCreate,
  'ticket.update': handleTicketUpdate,
  'comment.add':   handleCommentAdd,
  'user.sync':     handleUserSync,
};

export function isKnownEvent(type: string): type is WebhookEventType {
  return type in handlers;
}

export async function dispatch(eventType: WebhookEventType, payload: any): Promise<HandlerResult> {
  return handlers[eventType](payload);
}
