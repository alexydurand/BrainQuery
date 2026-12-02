import { MASTERED_INTERVAL_DAYS, type Card } from "./sm2";
import type { Concept, Question } from "./types";

export const DEFAULT_SESSION_SIZE = 10;
export const CONCEPT_DONE_RATIO = 0.8;

/** A concept is done when at least 80 % of its questions were answered right at least once. */
export function isConceptDone(conceptId: string, questions: Question[], cards: Map<string, Card>): boolean {
  const qs = questions.filter((q) => q.concept === conceptId);
  if (qs.length === 0) return false;
  return qs.filter((q) => cards.get(q.id)?.everCorrect).length >= CONCEPT_DONE_RATIO * qs.length;
}

/** First concept in programme order that has questions and is not done. */
export function currentConcept(concepts: Concept[], questions: Question[], cards: Map<string, Card>): Concept | undefined {
  return [...concepts]
    .sort((a, b) => a.order - b.order)
    .find((c) => questions.some((q) => q.concept === c.id) && !isConceptDone(c.id, questions, cards));
}

export function dueQuestions(questions: Question[], cards: Map<string, Card>, now: number): Question[] {
  return questions
    .filter((q) => (cards.get(q.id)?.due ?? Infinity) <= now)
    .sort((a, b) => cards.get(a.id)!.due - cards.get(b.id)!.due);
}

export function newQuestions(questions: Question[], cards: Map<string, Card>, conceptId?: string): Question[] {
  return questions.filter((q) => !cards.has(q.id) && (conceptId === undefined || q.concept === conceptId));
}

/** Daily session: due reviews first (oldest first), then new questions of the current concept. */
export function dailySession(
  concepts: Concept[],
  questions: Question[],
  cards: Map<string, Card>,
  now: number,
  size = DEFAULT_SESSION_SIZE,
): Question[] {
  const current = currentConcept(concepts, questions, cards);
  const fresh = current ? newQuestions(questions, cards, current.id) : [];
  return [...dueQuestions(questions, cards, now), ...fresh].slice(0, size);
}

/** "Revoir les erreurs": questions whose last answer was wrong. */
export function errorQuestions(questions: Question[], cards: Map<string, Card>): Question[] {
  return questions.filter((q) => cards.get(q.id)?.lastCorrect === false);
}

export function isMastered(card: Card | undefined): boolean {
  return (card?.interval ?? 0) >= MASTERED_INTERVAL_DAYS;
}

/** Concepts with a confident error (wrong + "sur") on the last answer of one of their questions. */
export function conceptsToReview(questions: Question[], cards: Map<string, Card>): Set<string> {
  return new Set(questions.filter((q) => cards.get(q.id)?.confidentError).map((q) => q.concept));
}
