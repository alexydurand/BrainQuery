import { btn, card, Header } from "../ui";
import { session, type ScreenProps } from "./props";

export function Sheet({ content, cards, settings, go, conceptId }: ScreenProps & { conceptId: string }) {
  const concept = content.concepts.find((c) => c.id === conceptId);
  if (!concept) return <Header title="Concept introuvable" onBack={() => go({ name: "programme" })} />;

  // Unanswered questions first, then the ones due soonest.
  const questions = content.questions
    .filter((q) => q.concept === conceptId)
    .sort((a, b) => (cards.get(a.id)?.due ?? -Infinity) - (cards.get(b.id)?.due ?? -Infinity))
    .slice(0, settings.sessionSize);

  return (
    <>
      <Header title={`${concept.order}. ${concept.title}`} onBack={() => go({ name: "programme" })} />
      {concept.sheet ? (
        <>
          {/* HTML built from the repo's Markdown, raw HTML escaped by tools/build_site_data */}
          <article className={`${card} sheet`} dangerouslySetInnerHTML={{ __html: concept.sheet.html }} />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Sources consultées le {[...new Set(concept.sheet.sources.map((s) => s.retrieved_on))].join(", ")}.
          </p>
        </>
      ) : (
        <p className={card}>La fiche de ce concept arrive avec son lot de contenu.</p>
      )}
      {questions.length > 0 && (
        <button className={`${btn.primary} mt-4 w-full`} onClick={() => go(session(concept.title, questions))}>
          Commencer les questions ({questions.length})
        </button>
      )}
    </>
  );
}
