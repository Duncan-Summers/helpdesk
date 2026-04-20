import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/db/client';
import { verifySignature } from '@/lib/webhookAuth';
import { dispatch, isKnownEvent } from '@/lib/webhookHandlers';

const SOURCE = 'c2';

export async function POST(req: NextRequest) {
  const secret = process.env.C2_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'Server missing C2_WEBHOOK_SECRET' }, { status: 500 });
  }

  // Read the raw body once so we can verify the signature against it.
  const rawBody = await req.text();
  const signature = req.headers.get('x-c2-signature');
  const eventType = req.headers.get('x-c2-event');
  const deliveryId = req.headers.get('x-c2-delivery-id');

  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  if (!eventType || !deliveryId) {
    return NextResponse.json({ error: 'Missing X-C2-Event or X-C2-Delivery-Id header' }, { status: 400 });
  }

  if (!isKnownEvent(eventType)) {
    return NextResponse.json({ error: `Unknown event type: ${eventType}` }, { status: 400 });
  }

  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Idempotency check + insert in one shot via ON CONFLICT
  const existing = await sql`
    INSERT INTO webhook_events (source, delivery_id, event_type, payload)
    VALUES (${SOURCE}, ${deliveryId}, ${eventType}, ${JSON.stringify(payload)}::jsonb)
    ON CONFLICT (source, delivery_id) DO NOTHING
    RETURNING id
  `;

  if (existing.rows.length === 0) {
    // Duplicate delivery — return 200 so the sender doesn't retry
    return NextResponse.json({ accepted: true, duplicate: true }, { status: 200 });
  }

  const eventId = existing.rows[0].id as string;

  try {
    const result = await dispatch(eventType, payload);
    await sql`
      UPDATE webhook_events
      SET status = 'processed', processed_at = now(), related_id = ${result.related_id ?? null}::uuid
      WHERE id = ${eventId}::uuid
    `;
    return NextResponse.json({ accepted: true, event_id: eventId, result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    await sql`
      UPDATE webhook_events
      SET status = 'failed', processed_at = now(), error = ${message}
      WHERE id = ${eventId}::uuid
    `;
    return NextResponse.json({ accepted: true, event_id: eventId, error: message }, { status: 422 });
  }
}
