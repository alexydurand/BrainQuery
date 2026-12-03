import { currentConcept, dailySession, dueQuestions, errorQuestions } from "../core/session";
import { btn, Icon, shuffle } from "../ui";
import { session, type ScreenProps } from "./props";

export function Home({ content, cards, settings, read, go }: ScreenProps) {
  const { questions, concepts, staleCount } = content;
  const now = Date.now();
  const current = currentConcept(concepts, questions, cards);
  const due = dueQuestions(questions, cards, now);
  const daily = dailySession(concepts, questions, cards, now, settings.sessionSize);
  const errors = errorQuestions(questions, cards);
  const qs = current ? questions.filter((q) => q.concept === current.id) : [];
  const answered = qs.filter((q) => cards.has(q.id)).length;
  const courseRead = !current || read.has(current.id);

  // one path, in order: read the course, answer its questions, then review
  const steps = [
    { label: "Lire le cours", detail: courseRead ? "lu" : "", done: courseRead },
    { label: "Répondre au QCM", detail: `${answered}/${qs.length}`, done: qs.length > 0 && answered === qs.length },
    { label: "Réviser", detail: due.length ? `${due.length} à revoir` : "rien pour l'instant", done: answered > 0 && due.length === 0 },
  ];
  const active = steps.findIndex((s) => !s.done);

  const next =
    current && !courseRead
      ? { label: "Lire le cours", run: () => go({ name: "sheet", conceptId: current.id }) }
      : daily.length > 0
        ? { label: answered < qs.length ? `Faire le QCM (${daily.length} questions)` : `Réviser (${daily.length} questions)`, run: () => go(session("Séance du jour", daily)) }
        : null;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-4xl leading-none font-extrabold tracking-tight">{new Date().getHours() >= 18 ? "Bonsoir." : "Bonjour."}</h1>
      <p className="mt-3 text-lg text-muted">Voici ta prochaine étape.</p>

      <section className="mt-8 rounded-lg bg-surface p-5 shadow-[0_1px_3px_rgb(0_0_0/0.08)] dark:shadow-none">
        {current ? (
          <>
            <p className="font-mono text-sm text-accent">Cours {String(current.order).padStart(2, "0")} / {concepts.length}</p>
            <h2 className="mt-1 text-2xl leading-tight font-extrabold tracking-tight">{current.title}</h2>
            <ol className="mt-5 space-y-3">
              {steps.map((s, i) => (
                <li key={s.label} className="flex items-center gap-3">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-sm ${s.done ? "bg-ink text-paper" : i === active ? "bg-accent text-on-accent" : "bg-faint text-muted"}`}>
                    {s.done ? <Icon name="check" className="h-4 w-4" /> : i + 1}
                  </span>
                  <span className={i === active ? "font-semibold" : s.done ? "" : "text-muted"}>{s.label}</span>
                  <span className="ml-auto text-sm text-muted">{s.detail}</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <h2 className="text-xl font-bold">Tous les cours disponibles sont terminés. Bravo !</h2>
        )}
        <button className={`${btn.primary} mt-6 w-full text-lg`} disabled={!next} onClick={next?.run}>
          {next?.label ?? "Rien à faire aujourd'hui"}
        </button>
      </section>

      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <button className={btn.link} onClick={() => go(session("Séance libre", shuffle(questions).slice(0, settings.sessionSize)))}>
          Séance libre
        </button>
        {errors.length > 0 && (
          <button className={btn.link} onClick={() => go(session("Revoir les erreurs", errors.slice(0, settings.sessionSize)))}>
            Revoir mes erreurs ({errors.length})
          </button>
        )}
      </p>
      {staleCount > 0 && <p className="mt-4 text-sm text-muted">{staleCount === 1 ? "1 question en cours de révision, retirée" : `${staleCount} questions en cours de révision, retirées`} des séances.</p>}
    </div>
  );
}
