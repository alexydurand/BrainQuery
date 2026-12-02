import { useCallback, useEffect, useMemo, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { allEvents, recordAnswer } from "./core/db";
import { replay } from "./core/sm2";
import { sync } from "./core/sync";
import type { AnswerEvent, Content } from "./core/types";
import { Home } from "./screens/Home";
import { Login } from "./screens/Login";
import { Programme } from "./screens/Programme";
import type { Screen } from "./screens/props";
import { Session } from "./screens/Session";
import { SettingsScreen } from "./screens/Settings";
import { Sheet } from "./screens/Sheet";
import { Stats } from "./screens/Stats";
import { applyTheme, loadSettings, saveSettings, type Settings } from "./settings";
import { supabase, supabaseRemote } from "./supabase";
import { btn } from "./ui";

async function loadContent(): Promise<Content> {
  const get = (f: string) => fetch(`/data/${f}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
  const [questions, { concepts, domains }] = await Promise.all([get("questions.json"), get("concepts.json")]);
  return { questions, concepts, domains };
}

const TABS = [
  { name: "home", label: "Accueil" },
  { name: "programme", label: "Programme" },
  { name: "stats", label: "Statistiques" },
  { name: "settings", label: "Réglages" },
] as const;

export default function App() {
  const [content, setContent] = useState<Content | null>(null);
  const [events, setEvents] = useState<AnswerEvent[]>([]);
  const [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [auth, setAuth] = useState<"loading" | "in" | "out">("loading");
  const [syncStatus, setSyncStatus] = useState("Pas encore synchronisé.");
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    Promise.all([loadContent(), allEvents()]).then(([c, e]) => {
      setContent(c);
      setEvents(e);
    }, () => setFailed(true));
  }, []);

  useEffect(() => {
    applyTheme(settings.theme);
    saveSettings(settings);
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme(settings.theme);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [settings]);

  useEffect(() => {
    if (!supabase) return;
    // the session is kept on the device by supabase-js, so this also works offline once logged in
    supabase.auth.getSession().then(({ data }) => setAuth(data.session ? "in" : "out"));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setAuth(session ? "in" : "out"));
    return () => data.subscription.unsubscribe();
  }, []);

  const runSync = useCallback(async () => {
    if (!supabase || !navigator.onLine) return setSyncStatus("Hors connexion : les réponses partiront au retour du réseau.");
    try {
      const { sent, received } = await sync(supabaseRemote(supabase));
      setEvents(await allEvents());
      setSyncStatus(`Synchronisé à ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} (${sent} envoyées, ${received} reçues).`);
    } catch {
      setSyncStatus("Échec de la synchronisation : nouvel essai au prochain démarrage ou retour du réseau.");
    }
  }, []);

  // sync at startup (once logged in) and whenever the network comes back
  useEffect(() => {
    if (auth !== "in") return;
    runSync();
    window.addEventListener("online", runSync);
    return () => window.removeEventListener("online", runSync);
  }, [auth, runSync]);

  const cards = useMemo(() => replay(events), [events]);

  const answer = async (e: AnswerEvent) => {
    await recordAnswer(e);
    setEvents((prev) => [...prev, e]);
  };

  if (!supabase) return <p className="p-4">Configuration manquante : renseigne VITE_SUPABASE_URL et VITE_SUPABASE_KEY (voir site/.env.example).</p>;
  if (auth === "loading") return <p className="p-4 text-slate-500">Chargement…</p>;
  const client = supabase; // narrowed: usable inside callbacks below
  if (auth === "out") return <Login client={client} />;
  if (failed) return <p className="p-4">Impossible de charger les questions. Vérifie ta connexion puis recharge la page.</p>;
  if (!content) return <p className="p-4 text-slate-500">Chargement…</p>;

  const props = { content, cards, events, settings, go: setScreen };
  const inSession = screen.name === "session";

  return (
    <div className={`mx-auto max-w-2xl px-4 pt-4 ${inSession ? "pb-8" : "pb-24"}`}>
      {needRefresh && (
        <div role="status" className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-indigo-100 p-3 text-indigo-950 dark:bg-indigo-950 dark:text-indigo-50">
          <span>Nouvelles questions disponibles.</span>
          <button className={btn.primary + " py-1.5"} onClick={() => updateServiceWorker(true)}>
            Recharger
          </button>
        </div>
      )}

      {screen.name === "home" && <Home {...props} />}
      {screen.name === "programme" && <Programme {...props} />}
      {screen.name === "sheet" && <Sheet {...props} conceptId={screen.conceptId} />}
      {screen.name === "stats" && <Stats {...props} />}
      {screen.name === "settings" && <SettingsScreen {...props} onChange={setSettings} syncStatus={syncStatus} onSync={runSync} onLogout={() => client.auth.signOut()} />}
      {screen.name === "session" && (
        <Session key={screen.id} {...props} sessionId={screen.id} title={screen.title} questions={screen.questions} onAnswer={answer} onFinish={runSync} />
      )}

      {!inSession && (
        <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
          <ul className="mx-auto flex max-w-2xl">
            {TABS.map((t) => {
              const active = screen.name === t.name || (t.name === "programme" && screen.name === "sheet");
              return (
                <li key={t.name} className="flex-1">
                  <button
                    onClick={() => setScreen({ name: t.name })}
                    aria-current={active ? "page" : undefined}
                    className={`w-full py-3 text-sm ${active ? "font-semibold text-indigo-700 dark:text-indigo-300" : "text-slate-600 dark:text-slate-400"}`}
                  >
                    {t.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
