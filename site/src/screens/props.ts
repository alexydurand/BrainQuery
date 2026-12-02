import type { Card } from "../core/sm2";
import type { AnswerEvent, Content, Question } from "../core/types";
import type { Settings } from "../settings";

export type Screen =
  | { name: "home" | "courses" | "stats" | "settings" }
  | { name: "sheet"; conceptId: string }
  | { name: "session"; id: string; title: string; questions: Question[] };

export type ScreenProps = {
  content: Content;
  cards: Map<string, Card>;
  events: AnswerEvent[];
  settings: Settings;
  /** Courses read: opened on this device, or with at least one answered question. */
  read: Set<string>;
  go: (s: Screen) => void;
};

export const session = (title: string, questions: Question[]): Screen => ({ name: "session", id: crypto.randomUUID(), title, questions });
