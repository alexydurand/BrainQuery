import { describe, expect, it } from "vitest";
import { quality, replay, review } from "./sm2";
import { ev } from "./testing";

describe("quality", () => {
  it("maps answer and confidence as in cahier 7.6", () => {
    expect(quality(true, "sur")).toBe(5);
    expect(quality(true, "hesitant")).toBe(4);
    expect(quality(true, "hasard")).toBe(3);
    expect(quality(false, "hesitant")).toBe(1);
    expect(quality(false, "hasard")).toBe(1);
    expect(quality(false, "sur")).toBe(0);
  });
});

describe("review", () => {
  it("gives intervals of 1, 6, then previous x ease", () => {
    const c1 = review(undefined, ev("c01-x-001", "2026-12-01T10:00:00Z", true));
    const c2 = review(c1, ev("c01-x-001", "2026-12-02T10:00:00Z", true));
    const c3 = review(c2, ev("c01-x-001", "2026-12-08T10:00:00Z", true));
    expect([c1.interval, c2.interval, c3.interval]).toEqual([1, 6, Math.round(6 * c2.ease)]);
    expect(c1.ease).toBeCloseTo(2.6);
    expect(c1.due).toBe(Date.parse("2026-12-02T10:00:00Z"));
  });

  it("resets on a wrong answer and flags a confident error", () => {
    const c1 = review(undefined, ev("c01-x-001", "2026-12-01T10:00:00Z", true));
    const c2 = review(c1, ev("c01-x-001", "2026-12-02T10:00:00Z", false, "sur"));
    expect([c2.reps, c2.interval, c2.lastCorrect, c2.confidentError, c2.everCorrect]).toEqual([0, 1, false, true, true]);
    expect(review(c2, ev("c01-x-001", "2026-12-03T10:00:00Z", false, "hasard")).confidentError).toBe(false);
  });

  it("never lets ease drop below 1.3", () => {
    let card = undefined;
    for (let d = 1; d <= 9; d++) card = review(card, ev("c01-x-001", `2026-12-0${d}T10:00:00Z`, false, "sur"));
    expect(card!.ease).toBe(1.3);
  });
});

describe("replay", () => {
  it("sorts by ts then id, whatever the input order or ts format", () => {
    const events = [
      ev("c01-x-001", "2026-12-02T10:00:00+00:00", false, "sur", "b"),
      ev("c01-x-001", "2026-12-01T10:00:00.000Z", true, "sur", "z"),
      ev("c01-x-001", "2026-12-02T10:00:00Z", true, "sur", "a"),
    ];
    const forward = replay(events).get("c01-x-001");
    expect(replay([...events].reverse()).get("c01-x-001")).toEqual(forward);
    expect(forward!.lastCorrect).toBe(false); // "b" comes after "a" at the same instant
  });
});
