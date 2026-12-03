import { useCallback, useEffect, useMemo, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { allEvents, recordAnswer } from "./core/db";
import { replay } from "./core/sm2";
import { sync } from "./core/sync";
import type { AnswerEvent, Content, Question } from "./core/types";
import { Courses } from "./screens/Courses";
import { Home } from "./screens/Home";
import { Login } from "./screens/Login";
import type { Screen } from "./screens/props";
import { Session } from "./screens/Session";
import { SettingsScreen } from "./screens/Settings";
import { Sheet } from "./screens/Sheet";
import { Stats } from "./screens/Stats";
import { applyTheme, loadRead, loadSettings, saveRead, saveSettings, type Settings } from "./settings";
import { supabase, supabaseRemote } from "./supabase";
import { btn, Icon, Logo, panel } from "./ui";

async function loadContent(): Promise<Content> {
  const get = (f: string) => fetch(`/data/${f}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
  const [all, { concepts, domains }, stale]: [Question[], Pick<Content, "concepts" | "domains">, string[]] = await Promise.all([get("questions.json"), get("concepts.json"), get("stale.json")]);
  const questions = all.filter((q) => !stale.includes(q.id));
  return { questions, staleCount: all.length - questions.length, concepts, domains };
}

const TABS = [
  { name: "home", label: "Accueil" },
  { name: "courses", label: "Cours" },
  { name: "stats", label: "Progrès" },
  { name: "settings", label: "Réglages" },
] as const;

export default function App() {
  const [content, setContent] = useState<Content | null>(null);
  const [events, setEvents] = useState<AnswerEvent[]>([]);
  const [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [opened, setOpened] = useState<string[]>(loadRead);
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
  const markRead = useCallback((id: string) => setOpened((prev) => (prev.includes(id) ? prev : [...prev, id])), []);
  useEffect(() => saveRead(opened), [opened]);

  // the phone tab bar shrinks while the user scrolls down, and grows back as soon as they scroll up
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      if (Math.abs(scrollY - last) < 6) return;
      setCompact(scrollY > last && scrollY > 48);
      last = scrollY;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setCompact(false), [screen]);

  const answer = async (e: AnswerEvent) => {
    await recordAnswer(e);
    setEvents((prev) => [...prev, e]);
  };

  if (!supabase) return <p className="p-6">Configuration manquante : renseigne VITE_SUPABASE_URL et VITE_SUPABASE_KEY (voir site/.env.example).</p>;
  if (auth === "loading") return <p className="p-6 text-muted">Chargement…</p>;
  const client = supabase; // narrowed: usable inside callbacks below
  if (auth === "out") return <Login client={client} />;
  if (failed) return <p className="p-6">Impossible de charger les questions. Vérifie ta connexion puis recharge la page.</p>;
  if (!content) return <p className="p-6 text-muted">Chargement…</p>;

  const read = new Set([...opened, ...content.questions.filter((q) => cards.has(q.id)).map((q) => q.concept)]);
  const props = { content, cards, events, settings, read, go: setScreen };
  const inSession = screen.name === "session";
  const dark = settings.theme === "dark" || (settings.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = (
    <button
      onClick={() => setSettings({ ...settings, theme: dark ? "light" : "dark" })}
      className="rounded-full p-2.5 hover:bg-faint"
      aria-label={dark ? "Passer en thème clair" : "Passer en thème sombre"}
    >
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
  const isActive = (name: string) => screen.name === name || (name === "courses" && screen.name === "sheet");

  return (
    <>
      {!inSession && (
        <header className="sticky top-0 z-20 -mt-[env(safe-area-inset-top)] pt-[env(safe-area-inset-top)] bg-paper/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:px-8">
            <button onClick={() => setScreen({ name: "home" })} className="flex items-center gap-2.5" aria-label="BrainQuery, accueil">
              <Logo />
              <span className="text-xl font-extrabold tracking-tight">BrainQuery</span>
            </button>
            <nav className="ml-auto hidden md:block" aria-label="Navigation principale">
              <ul className="flex gap-1">
                {TABS.map((t) => (
                  <li key={t.name}>
                    <button
                      onClick={() => setScreen({ name: t.name })}
                      aria-current={isActive(t.name) ? "page" : undefined}
                      className={`rounded-full px-4 py-2 ${isActive(t.name) ? "bg-ink font-semibold text-paper" : "text-muted hover:bg-faint hover:text-ink"}`}
                    >
                      {t.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="ml-auto md:ml-0">{toggleTheme}</div>
          </div>
        </header>
      )}

      <main className={`mx-auto px-5 pt-6 md:px-8 md:pt-10 ${inSession || screen.name === "sheet" ? "max-w-3xl" : "max-w-6xl"} ${inSession ? "pb-12" : "pb-36 md:pb-16"}`}>
        {needRefresh && (
          <div role="status" className={`${panel} mb-6 flex items-center justify-between gap-3`}>
            <span>Nouvelles questions disponibles.</span>
            <button className={btn.primary + " py-2"} onClick={() => updateServiceWorker(true)}>
              Recharger
            </button>
          </div>
        )}

        {screen.name === "home" && <Home {...props} />}
        {screen.name === "courses" && <Courses {...props} />}
        {screen.name === "sheet" && <Sheet {...props} conceptId={screen.conceptId} onRead={markRead} />}
        {screen.name === "stats" && <Stats {...props} />}
        {screen.name === "settings" && <SettingsScreen {...props} onChange={setSettings} syncStatus={syncStatus} onSync={runSync} onLogout={() => client.auth.signOut()} />}
        {screen.name === "session" && (
          <Session key={screen.id} {...props} sessionId={screen.id} title={screen.title} questions={screen.questions} onAnswer={answer} onFinish={runSync} />
        )}
      </main>

      {!inSession && (
        // phone only: a floating bar that shrinks while scrolling down and comes back on the way up
        <nav
          aria-label="Navigation principale"
          className={`fixed inset-x-0 z-20 mx-auto w-fit origin-bottom transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${compact ? "scale-[0.82]" : ""}`}
          style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
        >
          <ul className="flex gap-1 rounded-full border border-rule bg-surface/90 p-1 shadow-[0_2px_6px_rgb(0_0_0/0.08),0_16px_40px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md">
            {TABS.map((t) => (
              <li key={t.name}>
                <button
                  onClick={() => setScreen({ name: t.name })}
                  aria-current={isActive(t.name) ? "page" : undefined}
                  aria-label={t.label}
                  className={`flex h-12 w-[3.75rem] items-center justify-center rounded-full ${isActive(t.name) ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
                >
                  <Icon name={t.name} className="h-[1.35rem] w-[1.35rem]" />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
