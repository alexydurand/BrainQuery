export type Confidence = "sur" | "hesitant" | "hasard";

/** One answer, as stored locally and in Supabase `public.events` (user_id and received_at are set by the server). */
export type AnswerEvent = {
  id: string; // client-generated uuid: makes sync idempotent
  ts: string; // ISO date of the answer, client side
  question_id: string;
  concept_id: string;
  correct: boolean;
  confidence: Confidence;
  response_ms: number | null;
  session_id: string | null;
  received_at?: string; // set once the event is on the server
};

export type Question = {
  id: string;
  concept: string;
  domain: string;
  kind: "durable" | "perissable";
  difficulty: "intermediaire" | "avance";
  format: "conceptuelle" | "debug" | "mise-en-situation";
  question: string;
  code?: { language: "sql" | "python" | "dax"; text: string };
  options: string[];
  correct_index: number;
  explanation: string;
  key_takeaway: string;
  sources?: { url: string; quote: string; retrieved_on: string }[];
  tool?: string;
  tech_status?: "ga" | "preview" | "deprecated";
  verified_on: string;
  review_after?: string;
  check?: { dataset: string; query: string; expected_result: string };
  independent_check?: { result: "pass" | "fail"; on: string };
};

export type Domain = { id: string; label: string; kind: "durable" | "perissable" };

/** `questions` leaves out the `staleCount` questions waiting for a review. */
export type Content = { questions: Question[]; staleCount: number; concepts: Concept[]; domains: Domain[] };

export type Concept = {
  order: number;
  id: string;
  domain: string;
  title: string;
  question_count: number;
  sheet: { html: string; sources: { url: string; retrieved_on: string }[] } | null;
};
