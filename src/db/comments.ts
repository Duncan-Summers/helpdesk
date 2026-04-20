import { sql } from './client';
import type { Comment, CreateCommentInput } from '../types';

export async function createComment(input: CreateCommentInput): Promise<Comment> {
  const { ticket_id, author_id, body, internal = false } = input;

  const result = await sql`
    INSERT INTO comments (ticket_id, author_id, body, internal)
    VALUES (${ticket_id}, ${author_id}, ${body}, ${internal})
    RETURNING *
  `;

  await sql`
    INSERT INTO ticket_events (ticket_id, actor_id, event_type, new_value)
    VALUES (${ticket_id}, ${author_id}, 'comment_added', ${body.slice(0, 100)})
  `;

  return result.rows[0] as Comment;
}

export async function getCommentsByTicket(ticket_id: string, include_internal = false): Promise<Comment[]> {
  const result = await sql`
    SELECT * FROM comments
    WHERE ticket_id = ${ticket_id}
      AND (${include_internal}::boolean = true OR internal = false)
    ORDER BY created_at ASC
  `;
  return result.rows as Comment[];
}

export async function deleteComment(id: string): Promise<boolean> {
  const result = await sql`DELETE FROM comments WHERE id = ${id}`;
  return (result.rowCount ?? 0) > 0;
}
