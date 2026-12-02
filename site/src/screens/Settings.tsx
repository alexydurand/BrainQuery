import { download, toCsv } from "../core/export";
import type { Settings, Theme } from "../settings";
import { btn, card, Header } from "../ui";
import type { ScreenProps } from "./props";

const THEMES: { value: Theme; label: string }[] = [
  { value: "system", label: "Système" },
  { value: "light", label: "Clair" },
  { value: "dark", label: "Sombre" },
];

type Props = ScreenProps & { onChange: (s: Settings) => void; syncStatus: string; onSync: () => void; onLogout: () => void };

export function SettingsScreen({ events, settings, onChange, syncStatus, onSync, onLogout }: Props) {
  const day = new Date().toISOString().slice(0, 10);
  const select = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900";

  return (
    <>
      <Header title="Réglages" />
      <section className={`${card} space-y-4`}>
        <label className="block">
          <span className="text-sm font-medium">Questions par séance</span>
          <select className={select} value={settings.sessionSize} onChange={(e) => onChange({ ...settings, sessionSize: Number(e.target.value) })}>
            {[5, 10, 15, 20].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium">Thème</span>
          <select className={select} value={settings.theme} onChange={(e) => onChange({ ...settings, theme: e.target.value as Theme })}>
            {THEMES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold">Synchronisation</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400" role="status">
          {syncStatus}
        </p>
        <button className={`${btn.secondary} w-full`} onClick={onSync}>
          Synchroniser maintenant
        </button>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold">Exporter mon journal</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{events.length} réponses enregistrées sur cet appareil.</p>
        <div className="grid grid-cols-2 gap-3">
          <button className={btn.secondary} onClick={() => download(`brainquery-${day}.json`, JSON.stringify(events, null, 2), "application/json")}>
            JSON
          </button>
          <button className={btn.secondary} onClick={() => download(`brainquery-${day}.csv`, toCsv(events), "text/csv")}>
            CSV
          </button>
        </div>
      </section>

      <button className={`${btn.secondary} mt-4 w-full`} onClick={onLogout}>
        Se déconnecter
      </button>
    </>
  );
}
