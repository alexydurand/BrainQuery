import { conceptsToReview, currentConcept, isConceptDone } from "../core/session";
import { block, Header, Matrix } from "../ui";
import type { ScreenProps } from "./props";

export function Programme({ content, cards, go }: ScreenProps) {
  const { questions, concepts, domains } = content;
  const current = currentConcept(concepts, questions, cards);
  const toReview = conceptsToReview(questions, cards);

  return (
    <>
      <Header title="Programme" />
      <p className="-mt-3 mb-8 max-w-[65ch] text-lg text-muted">22 concepts dans l'ordre d'apprentissage. Un point par question : plus il est gros, mieux tu la maîtrises. Cercle vide : dernière réponse fausse.</p>
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
        {domains.map((d) => {
          const list = concepts.filter((c) => c.domain === d.id);
          const done = list.filter((c) => c.question_count > 0 && isConceptDone(c.id, questions, cards)).length;
          const review = list.filter((c) => toReview.has(c.id));
          return (
            <section key={d.id} className={block}>
              <h2 className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-bold">{d.label}</span>
                <span className="shrink-0 text-sm text-muted">
                  {d.kind === "durable" ? "durable" : "périssable"} · {done}/{list.length} terminés
                </span>
              </h2>
              <Matrix concepts={list} questions={questions} cards={cards} currentId={current?.id} onOpen={(conceptId) => go({ name: "sheet", conceptId })} />
              {review.length > 0 && <p className="mt-1 text-sm font-semibold">À revoir : {review.map((c) => c.title).join(", ")}</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
