import { isMastered } from "../core/session";
import { card, Header } from "../ui";
import type { ScreenProps } from "./props";

export function Stats({ content, cards, events }: ScreenProps) {
  const { questions, concepts, domains } = content;
  const right = events.filter((e) => e.correct).length;
  const mastery = (ids: string[]) => {
    const qs = questions.filter((q) => ids.includes(q.concept));
    return { mastered: qs.filter((q) => isMastered(cards.get(q.id))).length, seen: qs.filter((q) => cards.has(q.id)).length, total: qs.length };
  };

  return (
    <>
      <Header title="Statistiques" />
      <section className={card}>
        <dl className="grid grid-cols-2 gap-3 text-center">
          <div>
            <dt className="text-sm text-slate-600 dark:text-slate-400">Réponses</dt>
            <dd className="text-3xl font-bold tabular-nums">{events.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-600 dark:text-slate-400">Réussite</dt>
            <dd className="text-3xl font-bold tabular-nums">{events.length ? Math.round((right / events.length) * 100) : 0} %</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-slate-500">Une question est maîtrisée quand son intervalle de révision atteint 21 jours.</p>
      </section>

      <div className="mt-4 space-y-4">
        {domains.map((d) => {
          const domainConcepts = concepts.filter((c) => c.domain === d.id && c.question_count > 0);
          if (domainConcepts.length === 0) return null;
          const m = mastery(domainConcepts.map((c) => c.id));
          return (
            <section key={d.id} className={card}>
              <h2 className="flex justify-between font-semibold">
                <span>{d.label}</span>
                <span className="tabular-nums">
                  {m.mastered} / {m.total} maîtrisées
                </span>
              </h2>
              <ul className="mt-2 space-y-2">
                {domainConcepts.map((c) => {
                  const cm = mastery([c.id]);
                  return (
                    <li key={c.id}>
                      <div className="flex justify-between gap-2 text-sm">
                        <span>{c.title}</span>
                        <span className="text-slate-600 tabular-nums dark:text-slate-400">
                          {cm.mastered} maîtrisées · {cm.seen} vues / {cm.total}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="img" aria-label={`${cm.mastered} sur ${cm.total} maîtrisées`}>
                        <div className="h-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${(cm.mastered / cm.total) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
