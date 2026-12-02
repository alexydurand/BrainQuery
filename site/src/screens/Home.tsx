import { conceptsToReview, currentConcept, dailySession, dueQuestions, errorQuestions, isMastered, newQuestions, streakDays } from "../core/session";
import { block, btn, Matrix, shuffle } from "../ui";
import { session, type ScreenProps } from "./props";

const WEEK_MS = 7 * 86_400_000;

export function Home({ content, cards, events, settings, go }: ScreenProps) {
  const { questions, concepts, domains } = content;
  const now = Date.now();
  const current = currentConcept(concepts, questions, cards);
  const due = dueQuestions(questions, cards, now);
  const fresh = current ? newQuestions(questions, cards, current.id) : [];
  const daily = dailySession(concepts, questions, cards, now, settings.sessionSize);
  const errors = errorQuestions(questions, cards);
  const toReview = concepts.filter((c) => conceptsToReview(questions, cards).has(c.id));
  const domain = domains.find((d) => d.id === current?.domain) ?? domains[0];
  const week = events.filter((e) => now - Date.parse(e.ts) < WEEK_MS);
  const rate = week.length ? `${Math.round((week.filter((e) => e.correct).length / week.length) * 100)} %` : "—";
  const streak = streakDays(events);
  const mastered = questions.filter((q) => isMastered(cards.get(q.id))).length;
  const open = (conceptId: string) => go({ name: "sheet", conceptId });

  return (
    <>
      <h1 className="text-4xl leading-none font-extrabold tracking-tight md:text-5xl">{new Date().getHours() >= 18 ? "Bonsoir." : "Bonjour."}</h1>
      <p className="mt-3 text-lg text-muted">
        {due.length} révision{due.length > 1 ? "s" : ""} due{due.length > 1 ? "s" : ""}, {fresh.length} nouvelle{fresh.length > 1 ? "s" : ""} question{fresh.length > 1 ? "s" : ""}.
      </p>

      {/* phone: action, matrix, numbers; desktop: matrix on the left, action and numbers on the right */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-x-10">
        <section className="lg:col-start-2 lg:row-start-1 lg:rounded-lg lg:border lg:border-rule lg:bg-surface lg:p-6">
          {current ? (
            <>
              <h2 className="text-2xl leading-tight font-extrabold tracking-tight">
                <span className="mr-2 font-mono text-base font-semibold text-accent">{String(current.order).padStart(2, "0")}</span>
                {current.title}
              </h2>
              <button className={`${btn.link} mt-2`} onClick={() => open(current.id)}>
                Lire la fiche
              </button>
            </>
          ) : (
            <h2 className="text-xl font-bold">Tous les concepts disponibles sont terminés. Bravo !</h2>
          )}
          <button className={`${btn.primary} mt-5 w-full text-lg`} disabled={daily.length === 0} onClick={() => go(session("Séance du jour", daily))}>
            {daily.length > 0 ? `Séance du jour (${daily.length})` : "Rien à faire aujourd'hui"}
          </button>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button className={`${btn.secondary} px-2 text-[0.9rem] whitespace-nowrap`} onClick={() => go(session("Séance libre", shuffle(questions).slice(0, settings.sessionSize)))}>
              Séance libre
            </button>
            <button className={`${btn.secondary} px-2 text-[0.9rem] whitespace-nowrap`} disabled={errors.length === 0} onClick={() => go(session("Revoir les erreurs", errors.slice(0, settings.sessionSize)))}>
              Erreurs ({errors.length})
            </button>
          </div>
        </section>

        <div className="space-y-8 lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <section className={block} aria-labelledby="matrix-title">
            <h2 id="matrix-title" className="text-xl font-bold">
              {domain.label}
            </h2>
            <Matrix concepts={concepts.filter((c) => c.domain === domain.id)} questions={questions} cards={cards} currentId={current?.id} onOpen={open} />
            <p className="mt-3 text-sm text-muted">Un point par question : plus il est gros, mieux tu la maîtrises. Cercle vide : dernière réponse fausse. En rouge : le concept en cours.</p>
          </section>

          {toReview.length > 0 && (
            <section className={block}>
              <h2 className="text-xl font-bold">À revoir</h2>
              <p className="text-muted">Erreur faite en étant sûr : relis la fiche.</p>
              <ul className="mt-2 space-y-1">
                {toReview.map((c) => (
                  <li key={c.id}>
                    <button className={btn.link} onClick={() => open(c.id)}>
                      {c.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <dl className="grid grid-cols-3 gap-2 border-t-2 border-b border-t-ink border-b-rule py-4 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-col-reverse">
            <dt className="text-sm text-muted">réussite 7 j</dt>
            <dd className="text-3xl font-extrabold tracking-tight">{rate}</dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-sm text-muted">série</dt>
            <dd className="text-3xl font-extrabold tracking-tight">
              {streak}
              <span className="text-lg text-muted"> j</span>
            </dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-sm text-muted">maîtrisées</dt>
            <dd className="text-3xl font-extrabold tracking-tight">
              {mastered}
              <span className="text-lg text-muted">/{questions.length}</span>
            </dd>
          </div>
        </dl>
      </div>
    </>
  );
}
