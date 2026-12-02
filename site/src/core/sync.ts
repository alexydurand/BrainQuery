import { getCursor, markSent, mergeRemote, pendingEvents, setCursor } from "./db";
import type { AnswerEvent } from "./types";

/** Position in the server log: (received_at, id). Rows inserted together share received_at, so id breaks ties. */
export type Cursor = { received_at: string; id: string };

/** What sync needs from the server; implemented with Supabase in supabase.ts, faked in tests. */
export type Remote = {
  /** insert … on conflict (id) do nothing */
  insert(events: AnswerEvent[]): Promise<void>;
  /** events strictly after the cursor, ordered by (received_at, id) */
  fetchAfter(cursor: Cursor | null, limit: number): Promise<AnswerEvent[]>;
};

export const PAGE_SIZE = 500;

/** Push the outbox, then pull everything new. Safe to run again at any time: both sides are idempotent. */
export async function sync(remote: Remote): Promise<{ sent: number; received: number }> {
  const pending = await pendingEvents();
  for (let i = 0; i < pending.length; i += PAGE_SIZE) {
    // received_at is local-only metadata; the server sets it
    const batch = pending.slice(i, i + PAGE_SIZE).map(({ received_at: _, ...e }) => e);
    await remote.insert(batch);
    await markSent(batch.map((e) => e.id));
  }

  const stored = await getCursor();
  let cursor: Cursor | null = stored ? JSON.parse(stored) : null;
  let received = 0;
  for (;;) {
    const page = await remote.fetchAfter(cursor, PAGE_SIZE);
    if (page.length === 0) break;
    await mergeRemote(page);
    const last = page[page.length - 1];
    cursor = { received_at: last.received_at!, id: last.id };
    await setCursor(JSON.stringify(cursor));
    received += page.length;
    if (page.length < PAGE_SIZE) break;
  }
  return { sent: pending.length, received };
}
