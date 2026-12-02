import { conceptsToReview, currentConcept } from "../core/session";
import { block, Header } from "../ui";
import type { ScreenProps } from "./props";

export function Courses({ content, cards, read, go }: ScreenProps) {
  const { questions, concepts, domains } = content;
  const current = currentConcept(concepts, questions, cards);
  const toReview = conceptsToReview(questions, cards);

  return (
    <>
      <Header title="Cours" />
      <p className="-mt-3 mb-6 text-lg text-muted">Lis un cours, puis passe à son QCM.</p>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        {domains.map((d) => (
          <section key={d.id} className={block}>
            <h2 className="mb-1 text-lg font-bold">{d.label}</h2>
            <ol>
              {concepts
                .filter((c) => c.domain === d.id)
                .map((c) => {
                  const state = !c.sheet ? "bientôt" : toReview.has(c.id) ? "à relire" : read.has(c.id) ? "lu ✓" : "à lire";
                  const hot = c.sheet && (toReview.has(c.id) || (c.id === current?.id && !read.has(c.id)));
                  return (
                    <li key={c.id}>
                      <button
                        disabled={!c.sheet}
                        onClick={() => go({ name: "sheet", conceptId: c.id })}
                        className="group flex w-full items-baseline gap-3 py-2 text-left disabled:cursor-default"
                      >
                        <span className={`w-6 shrink-0 font-mono text-xs ${hot ? "text-accent" : "text-muted"}`}>{String(c.order).padStart(2, "0")}</span>
                        <span className={`min-w-0 flex-1 leading-snug ${c.sheet ? "group-hover:underline" : "text-muted"} ${hot ? "font-bold" : ""}`}>{c.title}</span>
                        <span className={`shrink-0 text-sm ${hot ? "font-semibold text-accent" : "text-muted"}`}>{state}</span>
                      </button>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
