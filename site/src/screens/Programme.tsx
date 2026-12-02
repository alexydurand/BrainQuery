import { conceptsToReview, currentConcept, isConceptDone } from "../core/session";
import { card, Header } from "../ui";
import type { ScreenProps } from "./props";

export function Programme({ content, cards, go }: ScreenProps) {
  const { questions, concepts, domains } = content;
  const current = currentConcept(concepts, questions, cards);
  const toReview = conceptsToReview(questions, cards);

  const status = (id: string, count: number) => {
    if (count === 0) return "Questions à venir";
    const right = questions.filter((q) => q.concept === id && cards.get(q.id)?.everCorrect).length;
    const label = isConceptDone(id, questions, cards) ? "Terminé ✓" : id === current?.id ? "En cours" : "À faire";
    return `${label} · ${right}/${count} réussies${toReview.has(id) ? " · À revoir" : ""}`;
  };

  return (
    <>
      <Header title="Programme" />
      <div className="space-y-4">
        {domains.map((d) => (
          <section key={d.id} className={card}>
            <h2 className="font-semibold">
              {d.label} <span className="text-xs font-normal text-slate-500">· {d.kind === "durable" ? "durable" : "périssable"}</span>
            </h2>
            <ol className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
              {concepts
                .filter((c) => c.domain === d.id)
                .map((c) => (
                  <li key={c.id}>
                    <button className="flex w-full items-baseline gap-3 py-2 text-left hover:text-indigo-700 dark:hover:text-indigo-300" onClick={() => go({ name: "sheet", conceptId: c.id })}>
                      <span className="w-6 shrink-0 text-right text-sm text-slate-500 tabular-nums">{c.order}</span>
                      <span className="flex-1">
                        <span className={c.id === current?.id ? "font-semibold" : ""}>{c.title}</span>
                        <span className="block text-xs text-slate-500">{status(c.id, c.question_count)}</span>
                      </span>
                    </button>
                  </li>
                ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
