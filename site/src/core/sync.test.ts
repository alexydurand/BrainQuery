import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it } from "vitest";
import { allEvents, pendingEvents, recordAnswer } from "./db";
import { PAGE_SIZE, sync, type Cursor, type Remote } from "./sync";
import { ev } from "./testing";
import type { AnswerEvent } from "./types";

/** In-memory server: one shared log, received_at given per insert call (same value for a whole batch, like now()). */
function fakeServer() {
  const log: AnswerEvent[] = [];
  let clock = 0;
  const after = (e: AnswerEvent, c: Cursor | null) =>
    !c || e.received_at! > c.received_at || (e.received_at === c.received_at && e.id > c.id);
  const remote: Remote = {
    async insert(events) {
      const received_at = `2026-12-02T10:00:${String(clock++).padStart(2, "0")}.000000+00:00`;
      for (const e of events) if (!log.some((x) => x.id === e.id)) log.push({ ...e, received_at });
    },
    async fetchAfter(cursor, limit) {
      return log
        .filter((e) => after(e, cursor))
        .sort((a, b) => (a.received_at! < b.received_at! ? -1 : a.received_at! > b.received_at! ? 1 : a.id < b.id ? -1 : 1))
        .slice(0, limit);
    },
  };
  return { log, remote };
}

const device = () => {
  globalThis.indexedDB = new IDBFactory();
};

beforeEach(device);

describe("sync", () => {
  it("sends the outbox once and empties it", async () => {
    const { log, remote } = fakeServer();
    await recordAnswer(ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", "e1"));
    expect(await sync(remote)).toEqual({ sent: 1, received: 1 });
    expect(await pendingEvents()).toEqual([]);
    expect(await sync(remote)).toEqual({ sent: 0, received: 0 });
    expect(log).toHaveLength(1);
  });

  it("brings answers from another device, across pages, even when a batch shares one received_at", async () => {
    const { log, remote } = fakeServer();
    // phone: answers offline, then syncs one big batch (same received_at for all rows)
    const n = PAGE_SIZE + 7;
    for (let i = 0; i < n; i++) await recordAnswer(ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", `p${String(i).padStart(4, "0")}`));
    await sync(remote);
    expect(log).toHaveLength(n);

    device(); // mac: empty local store
    expect(await sync(remote)).toEqual({ sent: 0, received: n });
    expect(await allEvents()).toHaveLength(n);

    // a later answer on the phone reaches the mac on its next sync, nothing duplicated
    log.push({ ...ev("c01-a-002", "2026-12-03T10:00:00Z", false, "sur", "late"), received_at: "2026-12-03T10:00:00.000000+00:00" });
    expect(await sync(remote)).toEqual({ sent: 0, received: 1 });
    expect(await allEvents()).toHaveLength(n + 1);
  });

  it("keeps the outbox if the server is unreachable", async () => {
    const { remote } = fakeServer();
    remote.insert = () => Promise.reject(new Error("offline"));
    await recordAnswer(ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", "e1"));
    await expect(sync(remote)).rejects.toThrow("offline");
    expect((await pendingEvents()).map((e) => e.id)).toEqual(["e1"]);
  });
});
