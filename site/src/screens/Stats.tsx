import { isMastered } from "../core/session";
import { block, Header, Matrix } from "../ui";
import type { ScreenProps } from "./props";

export function Stats({ content, cards, events, go }: ScreenProps) {
  const { questions, concepts, domains } = content;
  const right = events.filter((e) => e.correct).length;
  const mastery = (ids: string[]) => {
    const qs = questions.filter((q) => ids.includes(q.concept));
    return { mastered: qs.filter((q) => isMastered(cards.get(q.id))).length, seen: qs.filter((q) => cards.has(q.id)).length, total: qs.length };
  };
  const all = mastery(concepts.map((c) => c.id));

  return (
    <>
      <Header title="Statistiques" />
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="lg:sticky lg:top-24">
          <dl className="grid grid-cols-3 gap-2 border-t-2 border-b border-t-ink border-b-rule py-4 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-rule lg:py-0">
            <div className="flex flex-col-reverse lg:py-4">
              <dt className="text-sm text-muted">réponses</dt>
              <dd className="text-3xl font-extrabold tracking-tight md:text-4xl">{events.length}</dd>
            </div>
            <div className="flex flex-col-reverse lg:py-4">
              <dt className="text-sm text-muted">réussite</dt>
              <dd className="text-3xl font-extrabold tracking-tight md:text-4xl">{events.length ? Math.round((right / events.length) * 100) : 0} %</dd>
            </div>
            <div className="flex flex-col-reverse lg:py-4">
              <dt className="text-sm text-muted">maîtrisées</dt>
              <dd className="text-3xl font-extrabold tracking-tight md:text-4xl">
                {all.mastered}
                <span className="text-lg text-muted">/{all.total}</span>
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">Un point par question : plus il est gros, mieux tu la maîtrises. Cercle vide : dernière réponse fausse. Une question est maîtrisée quand son intervalle de révision atteint 21 jours.</p>
        </div>

        <div className="space-y-10">
          {domains.map((d) => {
            const domainConcepts = concepts.filter((c) => c.domain === d.id && c.question_count > 0);
            if (domainConcepts.length === 0) return null;
            const m = mastery(domainConcepts.map((c) => c.id));
            return (
              <section key={d.id} className={block}>
                <h2 className="flex items-baseline justify-between gap-3">
                  <span className="text-lg font-bold">{d.label}</span>
                  <span className="text-sm text-muted">
                    {m.mastered} maîtrisées · {m.seen} vues / {m.total}
                  </span>
                </h2>
                <Matrix concepts={domainConcepts} questions={questions} cards={cards} onOpen={(conceptId) => go({ name: "sheet", conceptId })} />
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
