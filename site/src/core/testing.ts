import type { AnswerEvent, Confidence } from "./types";

let n = 0;
/** Test helper: an answer event; concept_id is the question id without its "-NNN" suffix. */
export function ev(question_id: string, ts: string, correct: boolean, confidence: Confidence = "sur", id?: string): AnswerEvent {
  return { id: id ?? `e${String(++n).padStart(4, "0")}`, ts, question_id, concept_id: question_id.slice(0, -4), correct, confidence, response_ms: 1000, session_id: null };
}
