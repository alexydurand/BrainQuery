import { describe, expect, it } from "vitest";
import { conceptsToReview, currentConcept, dailySession, errorQuestions, isConceptDone, masteryLevel, streakDays } from "./session";
import { replay } from "./sm2";
import { ev } from "./testing";
import type { Concept, Question } from "./types";

const concept = (order: number, id: string): Concept => ({ order, id, domain: "sql-analytique", title: id, question_count: 0, sheet: null });
const question = (id: string): Question =>
  ({ id, concept: id.slice(0, -4), options: ["a", "b", "c", "d"], correct_index: 0 }) as Question;

const concepts = [concept(2, "c02-b"), concept(1, "c01-a"), concept(3, "c03-empty"), concept(4, "c04-d")];
const questions = [
  ...["001", "002", "003", "004", "005"].map((n) => question(`c01-a-${n}`)),
  ...["001", "002"].map((n) => question(`c02-b-${n}`)),
  question("c04-d-001"),
];
const NOW = Date.parse("2026-12-10T12:00:00Z");

describe("concept progress", () => {
  it("is done at 80 % of questions answered right once", () => {
    const right = (ids: string[]) => replay(ids.map((n) => ev(`c01-a-${n}`, "2026-12-01T10:00:00Z", true)));
    expect(isConceptDone("c01-a", questions, right(["001", "002", "003"]))).toBe(false);
    expect(isConceptDone("c01-a", questions, right(["001", "002", "003", "004"]))).toBe(true);
  });

  it("current concept follows programme order and skips concepts without questions", () => {
    expect(currentConcept(concepts, questions, new Map())!.id).toBe("c01-a");
    const c01done = replay(["001", "002", "003", "004"].map((n) => ev(`c01-a-${n}`, "2026-12-01T10:00:00Z", true)));
    const c02done = replay([...c01done.keys(), "c02-b-001", "c02-b-002"].map((id) => ev(id, "2026-12-01T10:00:00Z", true)));
    expect(currentConcept(concepts, questions, c01done)!.id).toBe("c02-b");
    expect(currentConcept(concepts, questions, c02done)!.id).toBe("c04-d");
  });
});

describe("dailySession", () => {
  it("starts with due reviews, oldest first, then new questions of the current concept", () => {
    const cards = replay([
      ev("c01-a-002", "2026-12-05T10:00:00Z", true), // due 12-06
      ev("c01-a-001", "2026-12-03T10:00:00Z", true), // due 12-04
      ev("c01-a-003", "2026-12-10T10:00:00Z", true), // due tomorrow: not in the session
    ]);
    expect(dailySession(concepts, questions, cards, NOW).map((q) => q.id)).toEqual(["c01-a-001", "c01-a-002", "c01-a-004", "c01-a-005"]);
  });

  it("respects the session size", () => {
    expect(dailySession(concepts, questions, new Map(), NOW, 2)).toHaveLength(2);
  });
});

describe("errors", () => {
  it("lists questions whose last answer was wrong, and concepts with a confident error", () => {
    const cards = replay([
      ev("c01-a-001", "2026-12-01T10:00:00Z", false, "sur"),
      ev("c02-b-001", "2026-12-01T10:00:00Z", false, "hasard"),
      ev("c02-b-002", "2026-12-01T10:00:00Z", false, "sur"),
      ev("c02-b-002", "2026-12-02T10:00:00Z", true, "sur"),
    ]);
    expect(errorQuestions(questions, cards).map((q) => q.id)).toEqual(["c01-a-001", "c02-b-001"]);
    expect([...conceptsToReview(questions, cards)]).toEqual(["c01-a"]);
  });
});

describe("home matrix and streak", () => {
  it("grades a card from unseen to mastered", () => {
    const base = { ease: 2.5, reps: 1, due: 0, confidentError: false, everCorrect: true };
    expect(masteryLevel(undefined)).toBe(0);
    expect(masteryLevel({ ...base, interval: 1, lastCorrect: false })).toBe(1);
    expect(masteryLevel({ ...base, interval: 1, lastCorrect: true })).toBe(2);
    expect(masteryLevel({ ...base, interval: 8, lastCorrect: true })).toBe(3);
    expect(masteryLevel({ ...base, interval: 21, lastCorrect: true })).toBe(4);
  });

  it("counts consecutive days and keeps the streak alive until tonight", () => {
    const at = (d: number) => ({ ts: new Date(2026, 11, d, 12).toISOString() });
    const now = new Date(2026, 11, 10, 9);
    expect(streakDays([at(7), at(8), at(9)], now)).toBe(3);
    expect(streakDays([at(8), at(9), at(10)], now)).toBe(3);
    expect(streakDays([at(7), at(8)], now)).toBe(0);
    expect(streakDays([], now)).toBe(0);
  });
});
