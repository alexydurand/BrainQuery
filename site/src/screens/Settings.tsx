import { download, toCsv } from "../core/export";
import type { Settings, Theme } from "../settings";
import { btn, Header, Icon, panel } from "../ui";
import type { ScreenProps } from "./props";

const THEMES: { value: Theme; label: string }[] = [
  { value: "system", label: "Système" },
  { value: "light", label: "Clair" },
  { value: "dark", label: "Sombre" },
];

type Props = ScreenProps & { onChange: (s: Settings) => void; syncStatus: string; onSync: () => void; onLogout: () => void };

export function SettingsScreen({ events, settings, onChange, syncStatus, onSync, onLogout }: Props) {
  const day = new Date().toISOString().slice(0, 10);
  const select = "w-full appearance-none rounded border-2 border-ink bg-paper py-3 pr-10 pl-3 font-sans";
  const chevron = <Icon name="chevron" className="pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2" />;

  return (
    <>
      <Header title="Réglages" />
      <div className="grid gap-5 md:grid-cols-2">
        <section className={`${panel} space-y-5`}>
          <label className="block">
            <span className="font-semibold">Questions par séance</span>
            <span className="relative mt-2 block">
              <select className={select} value={settings.sessionSize} onChange={(e) => onChange({ ...settings, sessionSize: Number(e.target.value) })}>
                {[5, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              {chevron}
            </span>
          </label>
          <label className="block">
            <span className="font-semibold">Thème</span>
            <span className="relative mt-2 block">
              <select className={select} value={settings.theme} onChange={(e) => onChange({ ...settings, theme: e.target.value as Theme })}>
                {THEMES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              {chevron}
            </span>
          </label>
        </section>

        <section className={panel}>
          <h2 className="text-lg font-bold">Synchronisation</h2>
          <p className="mt-1 mb-4 text-muted" role="status">
            {syncStatus}
          </p>
          <button className={`${btn.secondary} w-full`} onClick={onSync}>
            Synchroniser maintenant
          </button>
        </section>

        <section className={panel}>
          <h2 className="text-lg font-bold">Exporter mon journal</h2>
          <p className="mt-1 mb-4 text-muted">{events.length} réponses enregistrées sur cet appareil.</p>
          <div className="grid grid-cols-2 gap-3">
            <button className={btn.secondary} onClick={() => download(`brainquery-${day}.json`, JSON.stringify(events, null, 2), "application/json")}>
              JSON
            </button>
            <button className={btn.secondary} onClick={() => download(`brainquery-${day}.csv`, toCsv(events), "text/csv")}>
              CSV
            </button>
          </div>
        </section>

        <section className={`${panel} flex flex-col justify-between gap-4`}>
          <div>
            <h2 className="text-lg font-bold">Compte</h2>
            <p className="mt-1 text-muted">Tes réponses restent sur cet appareil et sur le serveur après déconnexion.</p>
          </div>
          <button className={`${btn.secondary} w-full`} onClick={onLogout}>
            Se déconnecter
          </button>
        </section>
      </div>
    </>
  );
}
