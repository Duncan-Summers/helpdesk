import { NextRequest, NextResponse } from 'next/server';
import { getTicketById, updateTicket, deleteTicket } from '@/db/tickets';
import { notifyStatusChanged } from '@/lib/notify';
import { getUserById } from '@/db/users';
import type { UpdateTicketInput, TicketStatus } from '@/types';

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const ticket = await getTicketById(params.id);
  if (!ticket) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(ticket);
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const body = (await req.json()) as UpdateTicketInput & { actor_id?: string };
  const { actor_id, ...input } = body;

  const prev = await getTicketById(params.id);
  if (!prev) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const updated = await updateTicket(params.id, input, actor_id);
  if (!updated) return NextResponse.json({ error: 'Update failed' }, { status: 500 });

  if (input.status && input.status !== prev.status) {
    const requester = await getUserById(updated.requester_id);
    if (requester) await notifyStatusChanged(updated, requester, prev.status as TicketStatus);
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const deleted = await deleteTicket(params.id);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
