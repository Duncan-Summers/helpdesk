import { sql } from './client';
import type { Ticket, CreateTicketInput, UpdateTicketInput, TicketWithRelations } from '../types';
import { computeDueAt } from '../lib/sla';

export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const { title, description, priority = 'medium', category_id, asset_id, requester_id } = input;

  const sla = await sql`
    SELECT id, resolution_hours FROM sla_policies WHERE priority = ${priority} LIMIT 1
  `;
  const slaRow = sla.rows[0];
  const due_at = slaRow ? computeDueAt(slaRow.resolution_hours) : null;

  const result = await sql`
    INSERT INTO tickets (title, description, priority, category_id, asset_id, requester_id, sla_policy_id, due_at)
    VALUES (${title}, ${description ?? null}, ${priority}, ${category_id ?? null}, ${asset_id ?? null}, ${requester_id}, ${slaRow?.id ?? null}, ${due_at?.toISOString() ?? null})
    RETURNING *
  `;
  return result.rows[0] as Ticket;
}

export async function getTicketById(id: string): Promise<TicketWithRelations | null> {
  const result = await sql`
    SELECT
      t.*,
      row_to_json(r) AS requester,
      row_to_json(a) AS assignee,
      row_to_json(c) AS category,
      row_to_json(ast) AS asset
    FROM tickets t
    LEFT JOIN users r   ON r.id = t.requester_id
    LEFT JOIN users a   ON a.id = t.assigned_to
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN assets ast   ON ast.id = t.asset_id
    WHERE t.id = ${id}
  `;
  return (result.rows[0] as TicketWithRelations) ?? null;
}

export async function listTickets(filters: {
  status?: string;
  assigned_to?: string;
  requester_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Ticket[]> {
  const { status, assigned_to, requester_id, limit = 50, offset = 0 } = filters;

  const result = await sql`
    SELECT * FROM tickets
    WHERE
      (${status ?? null}::text IS NULL OR status = ${status ?? null}::text)
      AND (${assigned_to ?? null}::uuid IS NULL OR assigned_to = ${assigned_to ?? null}::uuid)
      AND (${requester_id ?? null}::uuid IS NULL OR requester_id = ${requester_id ?? null}::uuid)
    ORDER BY created_at DESC
    LIMIT ${limit}::int OFFSET ${offset}::int
  `;
  return result.rows as Ticket[];
}

export async function updateTicket(id: string, input: UpdateTicketInput, actor_id?: string): Promise<Ticket | null> {
  const current = await sql`SELECT * FROM tickets WHERE id = ${id}`;
  if (!current.rows[0]) return null;

  const prev = current.rows[0] as Ticket;
  const {
    title = prev.title,
    description = prev.description,
    status = prev.status,
    priority = prev.priority,
    assigned_to = prev.assigned_to,
    category_id = prev.category_id,
    asset_id = prev.asset_id,
  } = input;

  const resolved_at = status === 'resolved' && prev.status !== 'resolved'
    ? new Date().toISOString()
    : prev.resolved_at?.toISOString() ?? null;

  const result = await sql`
    UPDATE tickets SET
      title        = ${title},
      description  = ${description ?? null},
      status       = ${status},
      priority     = ${priority},
      assigned_to  = ${assigned_to ?? null},
      category_id  = ${category_id ?? null},
      asset_id     = ${asset_id ?? null},
      resolved_at  = ${resolved_at},
      updated_at   = now()
    WHERE id = ${id}
    RETURNING *
  `;

  // Log audit events for key field changes
  const events: Array<{ type: string; old: string; new: string }> = [];
  if (input.status && input.status !== prev.status)
    events.push({ type: 'status_change', old: prev.status, new: input.status });
  if (input.assigned_to !== undefined && input.assigned_to !== prev.assigned_to)
    events.push({ type: 'assigned', old: prev.assigned_to ?? '', new: input.assigned_to ?? '' });
  if (input.priority && input.priority !== prev.priority)
    events.push({ type: 'priority_change', old: prev.priority, new: input.priority });

  for (const e of events) {
    await sql`
      INSERT INTO ticket_events (ticket_id, actor_id, event_type, old_value, new_value)
      VALUES (${id}, ${actor_id ?? null}, ${e.type}, ${e.old}, ${e.new})
    `;
  }

  return (result.rows[0] as Ticket) ?? null;
}

export async function deleteTicket(id: string): Promise<boolean> {
  const result = await sql`DELETE FROM tickets WHERE id = ${id}`;
  return (result.rowCount ?? 0) > 0;
}
