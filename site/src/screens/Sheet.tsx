import { useEffect } from "react";
import { btn, Header } from "../ui";
import { session, type ScreenProps } from "./props";

export function Sheet({ content, cards, settings, go, conceptId, onRead }: ScreenProps & { conceptId: string; onRead: (id: string) => void }) {
  useEffect(() => onRead(conceptId), [conceptId, onRead]);
  const concept = content.concepts.find((c) => c.id === conceptId);
  if (!concept) return <Header title="Concept introuvable" onBack={() => go({ name: "courses" })} />;

  // Unanswered questions first, then the ones due soonest.
  const questions = content.questions
    .filter((q) => q.concept === conceptId)
    .sort((a, b) => (cards.get(a.id)?.due ?? -Infinity) - (cards.get(b.id)?.due ?? -Infinity))
    .slice(0, settings.sessionSize);

  return (
    <>
      <Header title={concept.title} onBack={() => go({ name: "courses" })} />
      <p className="-mt-4 mb-6 font-mono text-xs text-muted">Cours {String(concept.order).padStart(2, "0")} / {content.concepts.length}</p>
      {concept.sheet ? (
        <>
          {/* HTML built from the repo's Markdown, raw HTML escaped by tools/build_site_data */}
          <article className="sheet" dangerouslySetInnerHTML={{ __html: concept.sheet.html }} />
          <p className="mt-6 text-sm text-muted">
            Sources consultées le {[...new Set(concept.sheet.sources.map((s) => s.retrieved_on))].join(", ")}.
          </p>
        </>
      ) : (
        <p className="text-lg">La fiche de ce concept arrive avec son lot de contenu.</p>
      )}
      {questions.length > 0 && (
        <button className={`${btn.primary} mt-6 w-full text-lg`} onClick={() => go(session(concept.title, questions))}>
          Passer au QCM ({questions.length} questions)
        </button>
      )}
    </>
  );
}
