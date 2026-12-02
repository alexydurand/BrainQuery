import { conceptsToReview, currentConcept, dailySession, dueQuestions, errorQuestions, newQuestions } from "../core/session";
import { btn, card, shuffle } from "../ui";
import { session, type ScreenProps } from "./props";

export function Home({ content, cards, settings, go }: ScreenProps) {
  const { questions, concepts } = content;
  const now = Date.now();
  const current = currentConcept(concepts, questions, cards);
  const due = dueQuestions(questions, cards, now);
  const fresh = current ? newQuestions(questions, cards, current.id) : [];
  const daily = dailySession(concepts, questions, cards, now, settings.sessionSize);
  const errors = errorQuestions(questions, cards);
  const toReview = concepts.filter((c) => conceptsToReview(questions, cards).has(c.id));

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">BrainQuery</h1>

      <section className={card}>
        <dl className="grid grid-cols-2 gap-3 text-center">
          <div>
            <dt className="text-sm text-slate-600 dark:text-slate-400">Révisions dues</dt>
            <dd className="text-3xl font-bold tabular-nums">{due.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-600 dark:text-slate-400">Nouvelles questions</dt>
            <dd className="text-3xl font-bold tabular-nums">{fresh.length}</dd>
          </div>
        </dl>
        {current ? (
          <p className="mt-4 text-sm">
            Concept en cours : <strong>{current.title}</strong>{" "}
            <button className={btn.link} onClick={() => go({ name: "sheet", conceptId: current.id })}>
              lire la fiche
            </button>
          </p>
        ) : (
          <p className="mt-4 text-sm">Tous les concepts disponibles sont terminés. Bravo !</p>
        )}
      </section>

      <div className="mt-4 grid gap-3">
        <button className={btn.primary} disabled={daily.length === 0} onClick={() => go(session("Séance du jour", daily))}>
          Séance du jour {daily.length > 0 ? `(${daily.length})` : "— rien à faire"}
        </button>
        <button className={btn.secondary} onClick={() => go(session("Séance libre", shuffle(questions).slice(0, settings.sessionSize)))}>
          Séance libre
        </button>
        <button className={btn.secondary} disabled={errors.length === 0} onClick={() => go(session("Revoir les erreurs", errors.slice(0, settings.sessionSize)))}>
          Revoir les erreurs ({errors.length})
        </button>
      </div>

      {toReview.length > 0 && (
        <section className={`${card} mt-4`}>
          <h2 className="font-semibold">À revoir</h2>
          <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">Erreur faite en étant sûr : relis la fiche.</p>
          <ul className="space-y-1">
            {toReview.map((c) => (
              <li key={c.id}>
                <button className={btn.link} onClick={() => go({ name: "sheet", conceptId: c.id })}>
                  {c.title}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
