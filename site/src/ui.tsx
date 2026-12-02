import { Highlight, themes } from "prism-react-renderer";
import type { ReactNode } from "react";
import type { Question } from "./core/types";

export const btn = {
  primary:
    "rounded-xl bg-indigo-700 px-4 py-3 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-40 dark:bg-indigo-500 dark:text-slate-950 dark:hover:bg-indigo-400",
  secondary:
    "rounded-xl border border-slate-300 bg-white px-4 py-3 font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
  link: "text-indigo-700 underline underline-offset-2 dark:text-indigo-300",
};

export const card = "rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900";

export function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="mb-4 flex items-center gap-3">
      {onBack && (
        <button onClick={onBack} className="rounded-lg px-2 py-1 text-lg hover:bg-slate-200 dark:hover:bg-slate-800" aria-label="Retour">
          ←
        </button>
      )}
      <h1 className="flex-1 text-xl font-bold">{title}</h1>
      {right}
    </header>
  );
}

const PRISM_LANG = { sql: "sql", python: "python" } as const;

/** SQL and Python are highlighted; DAX is not supported by Prism, so it stays plain text. */
export function CodeBlock({ code }: { code: NonNullable<Question["code"]> }) {
  const lang = PRISM_LANG[code.language as keyof typeof PRISM_LANG];
  const text = code.text.trimEnd();
  const pre = "my-3 overflow-x-auto rounded-lg p-3 text-sm leading-relaxed";
  if (!lang) return <pre className={`${pre} bg-slate-900 text-slate-100`}>{text}</pre>;
  return (
    <Highlight theme={themes.vsDark} code={text} language={lang}>
      {({ style, tokens, getLineProps, getTokenProps }) => (
        <pre className={pre} style={style}>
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
    <p className="text-xs text-slate-600 dark:text-slate-400">
      {parts.join(" · ")} · <strong>Non relue par un humain</strong>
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
    <ul className="space-y-2">
      {sources.map((s, i) => (
        <li key={i} className="text-sm">
          <blockquote className="border-l-4 border-indigo-300 pl-3 italic dark:border-indigo-700">« {s.quote} »</blockquote>
          <a className={btn.link} href={s.url} target="_blank" rel="noreferrer">
            {new URL(s.url).hostname}
          </a>{" "}
          <span className="text-slate-500">· consultée le {s.retrieved_on}</span>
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
