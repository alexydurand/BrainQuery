import type { AnswerEvent, Confidence } from "./types";

const DAY_MS = 86_400_000;
export const MASTERED_INTERVAL_DAYS = 21;

export type Card = {
  ease: number;
  interval: number; // days
  reps: number; // consecutive successful reviews
  due: number; // epoch ms
  lastCorrect: boolean;
  confidentError: boolean; // last answer was wrong while "sur": the concept must be reviewed
  everCorrect: boolean;
};

/** SM-2 quality (cahier 7.6): right+sure 5, right+hesitant 4, right+guess 3, wrong 1, wrong+sure 0. */
export function quality(correct: boolean, confidence: Confidence): number {
  if (!correct) return confidence === "sur" ? 0 : 1;
  return { sur: 5, hesitant: 4, hasard: 3 }[confidence];
}

/** One SM-2 step. The interval uses the ease before this answer, then the ease is updated (original SM-2). */
export function review(card: Card | undefined, event: AnswerEvent): Card {
  const q = quality(event.correct, event.confidence);
  const ease = card?.ease ?? 2.5;
  const prev = card ?? { interval: 0, reps: 0, everCorrect: false };
  const reps = q >= 3 ? prev.reps + 1 : 0;
  const interval = reps <= 1 ? 1 : reps === 2 ? 6 : Math.round(prev.interval * ease);
  return {
    ease: Math.max(1.3, ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
    interval,
    reps,
    due: Date.parse(event.ts) + interval * DAY_MS,
    lastCorrect: event.correct,
    confidentError: q === 0,
    everCorrect: prev.everCorrect || event.correct,
  };
}

/** Review state is derived, never stored: replay the log sorted by ts, then id, so every device gets the same result. */
export function replay(events: AnswerEvent[]): Map<string, Card> {
  // Date.parse, not string order: the server may format ts differently (+00:00 vs Z).
  const sorted = [...events].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const cards = new Map<string, Card>();
  for (const e of sorted) cards.set(e.question_id, review(cards.get(e.question_id), e));
  return cards;
}
