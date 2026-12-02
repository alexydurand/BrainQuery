import { Highlight, themes } from "prism-react-renderer";
import type { ReactNode } from "react";
import { masteryLevel } from "./core/session";
import type { Card } from "./core/sm2";
import type { Concept, Question } from "./core/types";

const base = "rounded px-5 py-3.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";
export const btn = {
  primary: `${base} bg-accent text-on-accent hover:brightness-110`,
  secondary: `${base} border-2 border-ink hover:bg-faint`,
  link: "underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink",
};

/** Spacing between sections: no rules, white space separates them. */
export const block = "pt-2";

/** A card, kept for what deserves its own box: the next action, key numbers, a group of settings. */
export const panel = "rounded-lg border border-rule bg-surface p-5 md:p-6";

const ICONS = {
  back: "M15 18l-6-6 6-6",
  check: "M5 12.5l4.5 4.5L19 7",
  cross: "M6 6l12 12M18 6L6 18",
  sun: "M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
  chevron: "M6 9l6 6 6-6",
  // navigation icons drawn after Lucide (ISC licence), same 2px stroke as the rest
  home: "M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM15 21v-7a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v7",
  courses: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  stats: "M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3",
  settings: "M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4",
};

/** BrainQuery's mark: a magnifier (the query) holding a question mark in the accent colour. */
export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="14" cy="14" r="10.5" stroke="currentColor" />
      <path d="M21.5 21.5L29 29" stroke="currentColor" />
      <g transform="translate(14 14) scale(0.75) translate(-14 -14)">
        <path d="M10.6 10.8a3.5 3.5 0 1 1 4.9 3.2c-.9.4-1.5 1.1-1.5 2v.6" stroke="var(--accent)" strokeWidth={2.6} />
      <circle cx="14" cy="20.2" r="1.5" fill="var(--accent)" />
      </g>
    </svg>
  );
}

export function Icon({ name, className = "h-6 w-6" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Header({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="mb-6 flex min-h-11 items-center gap-2">
      {onBack && (
        <button onClick={onBack} className="-ml-2 rounded p-2 hover:bg-faint" aria-label="Retour">
          <Icon name="back" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl leading-tight font-extrabold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

// size only grows with mastery; a wrong last answer is a hollow ring at the unseen size
const DOT = ["h-1.5 w-1.5 bg-rule", "h-2 w-2 border-2 border-muted", "h-3.5 w-3.5", "h-[18px] w-[18px]", "h-[22px] w-[22px]"];
const LEVEL = ["pas encore vue", "dernière réponse fausse", "réussie", "réussie, revue dans une semaine ou plus", "maîtrisée"];

/** Bertin-style matrix: one row per concept, one dot per question, dot size = mastery. */
export function Matrix({ concepts, questions, cards, currentId, onOpen }: { concepts: Concept[]; questions: Question[]; cards: Map<string, Card>; currentId?: string; onOpen: (id: string) => void }) {
  const width = Math.max(5, ...concepts.map((c) => c.question_count));
  return (
    <ol>
      {concepts.map((c) => {
        const qs = questions.filter((q) => q.concept === c.id);
        const current = c.id === currentId;
        return (
          <li key={c.id}>
            <button onClick={() => onOpen(c.id)} className="group grid w-full grid-cols-[1.75rem_minmax(0,1fr)] items-baseline gap-x-2.5 py-2 text-left sm:flex sm:gap-3">
              <span className={`w-7 shrink-0 font-mono text-xs ${current ? "text-accent" : "text-muted"}`}>{String(c.order).padStart(2, "0")}</span>
              <span className={`min-w-0 flex-1 leading-snug group-hover:underline sm:max-w-72 ${current ? "font-bold" : ""}`}>{c.title}</span>
              {qs.length === 0 ? (
                <span className="col-start-2 text-sm text-muted sm:ml-auto sm:shrink-0">à venir</span>
              ) : (
                <span className="col-start-2 -ml-1.5 flex shrink-0 sm:ml-0" role="img" aria-label={qs.map((q, i) => `Question ${i + 1} : ${LEVEL[masteryLevel(cards.get(q.id))]}`).join(", ")}>
                  {Array.from({ length: width }, (_, i) => {
                    const level = i < qs.length ? masteryLevel(cards.get(qs[i].id)) : null;
                    return (
                      <span key={i} className="grid h-7 w-7 place-items-center">
                        {level !== null && <span className={`rounded-full ${DOT[level]} ${level >= 2 ? (current ? "bg-accent" : "bg-ink") : ""}`} />}
                      </span>
                    );
                  })}
                </span>
              )}
            </button>
          </li>
        );
      })}
      {concepts.some((c) => c.question_count > 0) && (
        <li aria-hidden="true" className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2.5 sm:flex sm:gap-3">
          <span className="col-start-2 -ml-1.5 flex sm:order-last sm:ml-0">
            {Array.from({ length: width }, (_, i) => (
              <span key={i} className="w-7 text-center font-mono text-[0.6rem] text-muted">
                Q{i + 1}
              </span>
            ))}
          </span>
          <span className="hidden w-7 sm:block" />
          <span className="hidden min-w-0 flex-1 sm:block sm:max-w-72" />
        </li>
      )}
    </ol>
  );
}

const PRISM_LANG = { sql: "sql", python: "python" } as const;

/** SQL and Python are highlighted; DAX is not supported by Prism, so it stays plain text. */
export function CodeBlock({ code }: { code: NonNullable<Question["code"]> }) {
  const lang = PRISM_LANG[code.language as keyof typeof PRISM_LANG];
  const text = code.text.trimEnd();
  const pre = "my-4 overflow-x-auto rounded p-4 font-mono text-[0.8rem] leading-relaxed max-sm:break-all max-sm:whitespace-pre-wrap dark:border dark:border-rule"; // phones wrap long lines: the value a question asks about must be visible
  if (!lang) return <pre className={`${pre} bg-[#1c1c1e] text-[#ededE8]`}>{text}</pre>;
  return (
    <Highlight theme={themes.vsDark} code={text} language={lang}>
      {({ style, tokens, getLineProps, getTokenProps }) => (
        <pre className={pre} style={{ ...style, background: "#1c1c1e" }}>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })}>
              {line.map((token, j) => (
                <span key={j} {...getTokenProps({ token })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}

const STATUS = { ga: "disponibilité générale", preview: "préversion", deprecated: "dépréciée" };

/** What the app says about every question (cahier 7.8). */
export function Verification({ q }: { q: Question }) {
  const parts = [
    q.sources?.length ? "Source ✓" : null,
    q.check ? "Exécution SQL ✓" : null,
    q.independent_check?.result === "pass" ? "Réponse indépendante ✓" : null,
    `Vérifiée le ${q.verified_on}`,
  ].filter(Boolean);
  return (
    <p className="text-sm text-muted">
      {parts.join(" · ")} · <strong className="text-ink">Non relue par un humain</strong>
      {q.kind === "perissable" && (
        <>
          <br />
          Outil : {q.tool} · {STATUS[q.tech_status!]} · À revoir après le {q.review_after}
        </>
      )}
    </p>
  );
}

export function Sources({ sources }: { sources: NonNullable<Question["sources"]> }) {
  return (
    <ul className="space-y-3">
      {sources.map((s, i) => (
        <li key={i}>
          <blockquote className="border-l border-rule pl-4 italic">« {s.quote} »</blockquote>
          <p className="mt-1 pl-4 text-sm text-muted">
            <a className={btn.link + " text-ink"} href={s.url} target="_blank" rel="noreferrer">
              {new URL(s.url).hostname}
            </a>{" "}
            · consultée le {s.retrieved_on}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
