import { useEffect, useRef, useState } from "react";
import type { AnswerEvent, Confidence, Question } from "../core/types";
import { btn, card, CodeBlock, Header, shuffle, Sources, Verification } from "../ui";
import type { ScreenProps } from "./props";

type Result = { q: Question; correct: boolean; confidence: Confidence };

const CONFIDENCE: { value: Confidence; label: string }[] = [
  { value: "sur", label: "Sûr" },
  { value: "hesitant", label: "Hésitant" },
  { value: "hasard", label: "Au hasard" },
];
const LETTERS = ["A", "B", "C", "D"];

type Props = ScreenProps & { sessionId: string; title: string; questions: Question[]; onAnswer: (e: AnswerEvent) => Promise<void>; onFinish: () => void };

export function Session({ content, go, sessionId, title, questions, onAnswer, onFinish }: Props) {
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null); // index in displayed order
  const [confidence, setConfidence] = useState<Confidence>("sur");
  const [validated, setValidated] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [startedAt] = useState(Date.now);
  const shownAt = useRef(Date.now());
  const q = questions[i];
  // displayed position -> original option index; kept in state so it can never be reshuffled mid-question
  const [order, setOrder] = useState(() => shuffle([0, 1, 2, 3]));
  const finished = validated && i === questions.length - 1;
  const saving = useRef(false); // Enter pressed twice must not record two answers
  const [showBilan, setShowBilan] = useState(false);

  const validate = async () => {
    if (choice === null || validated || saving.current) return;
    saving.current = true;
    const correct = order[choice] === q.correct_index;
    try {
      await onAnswer({
        id: crypto.randomUUID(),
        ts: new Date().toISOString(),
        question_id: q.id,
        concept_id: q.concept,
        correct,
        confidence,
        response_ms: Date.now() - shownAt.current,
        session_id: sessionId,
      });
      setResults((r) => [...r, { q, correct, confidence }]);
      setValidated(true);
    } finally {
      saving.current = false;
    }
  };

  const next = () => {
    if (finished) {
      onFinish(); // send this session's answers (cahier 7.3: after each session)
      return setShowBilan(true);
    }
    setI(i + 1);
    setOrder(shuffle([0, 1, 2, 3]));
    setChoice(null);
    setConfidence("sur");
    setValidated(false);
    shownAt.current = Date.now();
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showBilan || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      const pos = "1234".includes(k) ? Number(k) - 1 : LETTERS.indexOf(k);
      if (!validated && pos >= 0 && k.length === 1) setChoice(pos);
      else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        if (validated) next();
        else validate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const quit = () => go({ name: "home" });

  if (questions.length === 0)
    return (
      <>
        <Header title={title} onBack={quit} />
        <p className={card}>Aucune question pour cette séance. Reviens plus tard ou lance une séance libre.</p>
      </>
    );

  if (showBilan) return <Bilan content={content} go={go} title={title} results={results} seconds={Math.round((Date.now() - startedAt) / 1000)} />;

  const conceptTitle = content.concepts.find((c) => c.id === q.concept)?.title ?? q.concept;
  const last = results[results.length - 1];

  return (
    <>
      <Header
        title={title}
        onBack={quit}
        right={
          <span className="text-sm text-slate-500" aria-label={`Question ${i + 1} sur ${questions.length}`}>
            {i + 1} / {questions.length}
          </span>
        }
      />
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full bg-indigo-600 transition-[width] dark:bg-indigo-400" style={{ width: `${((i + (validated ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <article className={card}>
        <p className="mb-1 text-xs font-medium tracking-wide text-slate-500 uppercase">{conceptTitle}</p>
        <h2 className="text-lg leading-snug font-semibold">{q.question}</h2>
        {q.code && <CodeBlock code={q.code} />}

        <fieldset className="mt-4 space-y-2" disabled={validated}>
          <legend className="sr-only">Réponses</legend>
          {order.map((optIndex, pos) => {
            const selected = choice === pos;
            const isRight = optIndex === q.correct_index;
            let state = selected ? "border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950" : "border-slate-200 dark:border-slate-700";
            let mark = "";
            if (validated && isRight) [state, mark] = ["border-emerald-600 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950", "✓ Bonne réponse"];
            else if (validated && selected) [state, mark] = ["border-rose-600 bg-rose-50 dark:border-rose-500 dark:bg-rose-950", "✗ Ta réponse"];
            return (
              <button
                key={optIndex}
                onClick={() => setChoice(pos)}
                aria-pressed={selected}
                className={`flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left ${state} ${validated ? "" : "hover:border-indigo-400"}`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-200 text-sm font-semibold dark:bg-slate-700">{LETTERS[pos]}</span>
                <span className="flex-1">
                  {q.options[optIndex]}
                  {mark && <span className="mt-1 block text-sm font-semibold">{mark}</span>}
                </span>
              </button>
            );
          })}
        </fieldset>

        {!validated && (
          <>
            <div className="mt-4" role="radiogroup" aria-label="Certitude">
              <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">Certitude</p>
              <div className="grid grid-cols-3 gap-2">
                {CONFIDENCE.map((c) => (
                  <button
                    key={c.value}
                    role="radio"
                    aria-checked={confidence === c.value}
                    onClick={() => setConfidence(c.value)}
                    className={`rounded-lg border py-2 text-sm ${confidence === c.value ? "border-indigo-600 bg-indigo-600 font-semibold text-white dark:border-indigo-400 dark:bg-indigo-400 dark:text-slate-950" : "border-slate-300 dark:border-slate-700"}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <button className={`${btn.primary} mt-4 w-full`} disabled={choice === null} onClick={validate}>
              Valider
            </button>
            <p className="mt-2 hidden text-center text-xs text-slate-500 sm:block">Clavier : 1-4 ou A-D pour choisir, Entrée pour valider</p>
          </>
        )}
      </article>

      {validated && last && (
        <section className={`${card} mt-4 space-y-3`} aria-live="polite">
          <p className={`text-lg font-bold ${last.correct ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
            {last.correct ? "✓ Bonne réponse" : "✗ Mauvaise réponse"}
          </p>
          <p className="leading-relaxed">{q.explanation}</p>
          <p className="rounded-lg bg-amber-50 p-3 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
            <strong>Règle d'or :</strong> {q.key_takeaway}
          </p>
          {q.sources && <Sources sources={q.sources} />}
          <Verification q={q} />
          <button className={btn.link + " text-sm"} onClick={() => go({ name: "sheet", conceptId: q.concept })}>
            Voir la fiche « {conceptTitle} » (quitte la séance)
          </button>
          <button className={`${btn.primary} w-full`} onClick={next}>
            {finished ? "Voir le bilan" : "Question suivante"}
          </button>
        </section>
      )}
    </>
  );
}

function Bilan({ content, go, title, results, seconds }: Pick<ScreenProps, "content" | "go"> & { title: string; results: Result[]; seconds: number }) {
  const score = results.filter((r) => r.correct).length;
  const byConcept = new Map<string, { ok: number; total: number }>();
  for (const r of results) {
    const s = byConcept.get(r.q.concept) ?? { ok: 0, total: 0 };
    byConcept.set(r.q.concept, { ok: s.ok + (r.correct ? 1 : 0), total: s.total + 1 });
  }
  const errors = results.filter((r) => !r.correct);
  const title_ = (id: string) => content.concepts.find((c) => c.id === id)?.title ?? id;

  return (
    <>
      <Header title={`Bilan — ${title}`} />
      <section className={`${card} text-center`}>
        <p className="text-4xl font-bold">
          {score} / {results.length}
        </p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          en {Math.floor(seconds / 60)} min {seconds % 60} s
        </p>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="mb-2 font-semibold">Par concept</h2>
        <ul className="space-y-1">
          {[...byConcept].map(([id, s]) => (
            <li key={id} className="flex justify-between gap-2">
              <span>{title_(id)}</span>
              <span className="font-medium tabular-nums">
                {s.ok} / {s.total}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {errors.length > 0 && (
        <section className="mt-4 space-y-3">
          <h2 className="font-semibold">Tes erreurs</h2>
          {errors.map(({ q, confidence }) => (
            <article key={q.id} className={`${card} space-y-2`}>
              <p className="font-medium">{q.question}</p>
              {q.code && <CodeBlock code={q.code} />}
              <p>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">✓ Bonne réponse :</span> {q.options[q.correct_index]}
              </p>
              {confidence === "sur" && <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">Erreur faite en étant sûr : concept à revoir.</p>}
              <p className="text-sm leading-relaxed">{q.explanation}</p>
              {q.sources && <Sources sources={q.sources} />}
              <button className={btn.link + " text-sm"} onClick={() => go({ name: "sheet", conceptId: q.concept })}>
                Relire la fiche « {title_(q.concept)} »
              </button>
            </article>
          ))}
        </section>
      )}

      <button className={`${btn.primary} mt-6 w-full`} onClick={() => go({ name: "home" })}>
        Retour à l'accueil
      </button>
    </>
  );
}
