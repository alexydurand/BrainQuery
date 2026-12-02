import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it } from "vitest";
import { allEvents, getCursor, markSent, mergeRemote, pendingEvents, recordAnswer, setCursor } from "./db";
import { ev } from "./testing";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory(); // fresh, empty database for each test
});

describe("local store", () => {
  it("records an answer in the log and the outbox", async () => {
    await recordAnswer(ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", "e1"));
    expect((await allEvents()).map((e) => e.id)).toEqual(["e1"]);
    expect((await pendingEvents()).map((e) => e.id)).toEqual(["e1"]);
  });

  it("empties the outbox once sent, and keeps the log", async () => {
    await recordAnswer(ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", "e1"));
    await recordAnswer(ev("c01-a-002", "2026-12-01T10:01:00Z", true, "sur", "e2"));
    await markSent(["e1"]);
    expect((await pendingEvents()).map((e) => e.id)).toEqual(["e2"]);
    expect(await allEvents()).toHaveLength(2);
  });

  it("merges remote events idempotently, without queuing them for sending", async () => {
    await recordAnswer(ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", "e1"));
    const remote = [
      { ...ev("c01-a-001", "2026-12-01T10:00:00Z", true, "sur", "e1"), received_at: "2026-12-01T10:00:05Z" },
      ev("c01-a-003", "2026-12-01T09:00:00Z", false, "sur", "e9"),
    ];
    await mergeRemote(remote);
    await mergeRemote(remote);
    expect((await allEvents()).map((e) => e.id).sort()).toEqual(["e1", "e9"]);
    expect((await pendingEvents()).map((e) => e.id)).toEqual(["e1"]);
  });

  it("stores the sync cursor", async () => {
    expect(await getCursor()).toBeUndefined();
    await setCursor("2026-12-01T10:00:05Z");
    expect(await getCursor()).toBe("2026-12-01T10:00:05Z");
  });
});
