import { NextRequest, NextResponse } from 'next/server';
import { createTicket, listTickets } from '@/db/tickets';
import { notifyTicketCreated } from '@/lib/notify';
import { getUserById } from '@/db/users';
import type { CreateTicketInput } from '@/types';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const tickets = await listTickets({
    status: sp.get('status') ?? undefined,
    assigned_to: sp.get('assigned_to') ?? undefined,
    requester_id: sp.get('requester_id') ?? undefined,
    limit: Number(sp.get('limit') ?? 50),
    offset: Number(sp.get('offset') ?? 0),
  });
  return NextResponse.json(tickets);
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as CreateTicketInput;
  if (!body.title || !body.requester_id) {
    return NextResponse.json({ error: 'title and requester_id are required' }, { status: 400 });
  }
  const ticket = await createTicket(body);
  const requester = await getUserById(ticket.requester_id);
  if (requester) await notifyTicketCreated(ticket, requester);
  return NextResponse.json(ticket, { status: 201 });
}
