import type { Ticket, User, TicketStatus } from '../types';

export interface NotifyPayload {
  ticket: Ticket;
  recipient: User;
  event: 'created' | 'status_changed' | 'assigned' | 'comment_added';
  meta?: Record<string, string>;
}

// Swap in SendGrid, Resend, or your SMTP provider here
async function sendEmail(to: string, subject: string, body: string): Promise<void> {
  // TODO: wire up email provider
  console.log(`[notify] TO: ${to} | SUBJECT: ${subject}\n${body}`);
}

// Swap in your C2 webhook endpoint here
async function postWebhook(payload: NotifyPayload): Promise<void> {
  const endpoint = process.env.C2_WEBHOOK_URL;
  if (!endpoint) return;

  await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function notifyTicketCreated(ticket: Ticket, requester: User): Promise<void> {
  const subject = `[Helpdesk #${ticket.id.slice(0, 8)}] Ticket received: ${ticket.title}`;
  const body = `Hi ${requester.name},\n\nYour ticket has been received and is being reviewed.\n\nPriority: ${ticket.priority}\nStatus: ${ticket.status}`;
  await sendEmail(requester.email, subject, body);
  await postWebhook({ ticket, recipient: requester, event: 'created' });
}

export async function notifyStatusChanged(ticket: Ticket, recipient: User, oldStatus: TicketStatus): Promise<void> {
  const subject = `[Helpdesk #${ticket.id.slice(0, 8)}] Status update: ${ticket.title}`;
  const body = `Hi ${recipient.name},\n\nYour ticket status changed from "${oldStatus}" to "${ticket.status}".`;
  await sendEmail(recipient.email, subject, body);
  await postWebhook({ ticket, recipient, event: 'status_changed', meta: { old_status: oldStatus } });
}

export async function notifyAssigned(ticket: Ticket, agent: User): Promise<void> {
  const subject = `[Helpdesk #${ticket.id.slice(0, 8)}] Assigned to you: ${ticket.title}`;
  const body = `Hi ${agent.name},\n\nTicket "${ticket.title}" (${ticket.priority}) has been assigned to you.`;
  await sendEmail(agent.email, subject, body);
}
