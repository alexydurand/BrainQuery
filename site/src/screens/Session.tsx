import { useEffect, useRef, useState } from "react";
import type { AnswerEvent, Confidence, Question } from "../core/types";
import { block, btn, CodeBlock, Header, Icon, shuffle, Sources, Verification } from "../ui";
import type { ScreenProps } from "./props";

type Result = { q: Question; correct: boolean; confidence: Confidence };

const CONFIDENCE: { value: Confidence; label: string }[] = [
  { value: "sur", label: "Sûr" },
  { value: "hesitant", label: "Hésitant" },
  { value: "hasard", label: "Au hasard" },
];
const LETTERS = ["A", "B", "C", "D"];

// GitHub opens the form prefilled: the author only types a comment
const reportUrl = (id: string) =>
  `https://github.com/alexydurand/BrainQuery/issues/new?${new URLSearchParams({ labels: "signalement", title: `Signalement : ${id}`, body: `Question : questions/${id}.yaml\n\nCommentaire : ` })}`;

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
        <p className="text-lg">Aucune question pour cette séance. Reviens plus tard ou lance une séance libre.</p>
      </>
    );

  if (showBilan) return <Bilan content={content} go={go} title={title} results={results} seconds={Math.round((Date.now() - startedAt) / 1000)} />;

  const concept = content.concepts.find((c) => c.id === q.concept);
  const conceptTitle = concept?.title ?? q.concept;
  const last = results[results.length - 1];

  return (
    <>
      <Header title={title} subtitle={concept ? `${String(concept.order).padStart(2, "0")} · ${conceptTitle}` : conceptTitle} onBack={quit} right={
          <span className="font-mono text-sm text-muted">
            {i + 1} / {questions.length}
          </span>
        } />
      <ol className="-mt-3 mb-6 flex gap-1.5" aria-label={`Question ${i + 1} sur ${questions.length}`}>
        {questions.map((_, k) => {
          const r = results[k];
          const tone = r ? (r.correct ? "bg-ok" : "bg-accent") : k === i ? "bg-ink" : "bg-rule";
          return <li key={k} className={`h-1.5 flex-1 rounded-full ${tone}`} />;
        })}
      </ol>

      <article>
        <h2 className="text-2xl leading-snug font-bold tracking-tight">{q.question}</h2>
        {q.code && <CodeBlock code={q.code} />}

        <fieldset className="mt-5 space-y-2.5" disabled={validated}>
          <legend className="sr-only">Réponses</legend>
          {order.map((optIndex, pos) => {
            const selected = choice === pos;
            const isRight = optIndex === q.correct_index;
            const verdict = validated && isRight ? "right" : validated && selected ? "wrong" : null;
            const frame = verdict === "right" ? "border-ok" : verdict === "wrong" ? "border-accent" : selected ? "border-ink" : "border-rule";
            const letter = verdict === "right" ? "bg-ok text-paper" : verdict === "wrong" ? "bg-accent text-on-accent" : selected ? "bg-ink text-paper" : "bg-faint";
            return (
              <button
                key={optIndex}
                onClick={() => setChoice(pos)}
                aria-pressed={selected}
                className={`flex w-full items-start gap-3 rounded border-2 p-3.5 text-left ${frame} ${validated ? "" : "hover:border-ink"} ${validated && !verdict ? "opacity-60" : ""}`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm font-mono text-xs font-semibold ${letter}`}>
                  {verdict ? <Icon name={verdict === "right" ? "check" : "cross"} className="h-4 w-4" /> : LETTERS[pos]}
                </span>
                <span className="flex-1 leading-snug">
                  {q.options[optIndex]}
                  {verdict && <span className={`mt-1 block text-sm font-bold ${verdict === "right" ? "text-ok" : "text-accent"}`}>{verdict === "right" ? "Bonne réponse" : "Ta réponse"}</span>}
                </span>
              </button>
            );
          })}
        </fieldset>

        {!validated && (
          <>
            <div className="mt-6" role="radiogroup" aria-labelledby="confidence-label">
              <p id="confidence-label" className="mb-2 font-semibold">
                Certitude
              </p>
              <div className="grid grid-cols-3 gap-1 rounded border-2 border-ink p-1">
                {CONFIDENCE.map((c) => (
                  <button
                    key={c.value}
                    role="radio"
                    aria-checked={confidence === c.value}
                    onClick={() => setConfidence(c.value)}
                    className={`rounded-sm px-2 py-2 ${confidence === c.value ? "bg-ink font-semibold text-paper" : "hover:bg-faint"}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <button className={`${btn.primary} mt-4 w-full text-lg`} disabled={choice === null} onClick={validate}>
              Valider
            </button>
            <p className="mt-3 hidden text-center text-sm text-muted sm:block">Clavier : 1-4 ou A-D pour choisir, Entrée pour valider</p>
          </>
        )}
      </article>

      {validated && last && (
        <section className={`${block} mt-8 space-y-4`} aria-live="polite">
          <p className={`text-2xl font-extrabold tracking-tight ${last.correct ? "text-ok" : "text-accent"}`}>{last.correct ? "Bonne réponse" : "Mauvaise réponse"}</p>
          <p className="leading-relaxed">{q.explanation}</p>
          <div className="border-y border-rule py-3">
            <p className="font-bold">Règle d'or</p>
            <p className="mt-1 text-lg leading-snug">{q.key_takeaway}</p>
          </div>
          {q.sources && <Sources sources={q.sources} />}
          <Verification q={q} />
          <a className={btn.link + " block"} href={reportUrl(q.id)} target="_blank" rel="noreferrer">
            Signaler cette question
          </a>
          <button className={btn.link} onClick={() => go({ name: "sheet", conceptId: q.concept })}>
            Voir la fiche « {conceptTitle} » (quitte la séance)
          </button>
          <button className={`${btn.primary} w-full text-lg`} onClick={next}>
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
      <section className="flex items-baseline gap-4">
        <p className="text-6xl font-extrabold tracking-tight">
          {score}
          <span className="text-muted"> / {results.length}</span>
        </p>
        <p className="text-muted">
          en {Math.floor(seconds / 60)} min {seconds % 60} s
        </p>
      </section>

      <section className={`${block} mt-6`}>
        <h2 className="mb-2 text-lg font-bold">Par concept</h2>
        <ul className="space-y-1">
          {[...byConcept].map(([id, s]) => (
            <li key={id} className="flex justify-between gap-3 py-2">
              <span>{title_(id)}</span>
              <span className="font-mono text-sm font-semibold">
                {s.ok} / {s.total}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {errors.length > 0 && (
        <section className="mt-8 space-y-8">
          <h2 className="text-lg font-bold">Tes erreurs</h2>
          {errors.map(({ q, confidence }) => (
            <article key={q.id} className={`${block} space-y-3`}>
              <p className="text-lg font-semibold">{q.question}</p>
              {q.code && <CodeBlock code={q.code} />}
              <p className="flex gap-2">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-ok" />
                <span>
                  <span className="font-bold text-ok">Bonne réponse : </span>
                  {q.options[q.correct_index]}
                </span>
              </p>
              {confidence === "sur" && <p className="font-bold text-accent">Erreur faite en étant sûr : concept à revoir.</p>}
              <p className="leading-relaxed">{q.explanation}</p>
              {q.sources && <Sources sources={q.sources} />}
              <button className={btn.link} onClick={() => go({ name: "sheet", conceptId: q.concept })}>
                Relire la fiche « {title_(q.concept)} »
              </button>
            </article>
          ))}
        </section>
      )}

      <button className={`${btn.primary} mt-8 w-full text-lg`} onClick={() => go({ name: "home" })}>
        Retour à l'accueil
      </button>
    </>
  );
}
