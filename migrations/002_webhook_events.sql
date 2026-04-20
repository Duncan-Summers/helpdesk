CREATE TABLE IF NOT EXISTS webhook_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source        TEXT NOT NULL,          -- 'c2' etc.
  delivery_id   TEXT NOT NULL,          -- sender-provided unique ID for dedupe
  event_type    TEXT NOT NULL,          -- 'ticket.create', 'ticket.update', 'comment.add', 'user.sync'
  payload       JSONB NOT NULL,
  status        TEXT NOT NULL DEFAULT 'received'
                  CHECK (status IN ('received', 'processed', 'failed', 'duplicate')),
  error         TEXT,
  related_id    UUID,                   -- ticket_id, user_id, etc. — set after processing
  received_at   TIMESTAMPTZ DEFAULT now(),
  processed_at  TIMESTAMPTZ,
  UNIQUE (source, delivery_id)
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_received ON webhook_events(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_events_status   ON webhook_events(status);
