import { useState, type FormEvent } from "react";
import type { supabase } from "../supabase";
import { btn, card } from "../ui";

export function Login({ client }: { client: NonNullable<typeof supabase> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await client.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (!error) return;
    if (error.code === "invalid_credentials") setError("E-mail ou mot de passe incorrect.");
    else if (!navigator.onLine) setError("Pas de connexion internet : la première connexion doit se faire en ligne.");
    else setError("Serveur injoignable pour le moment. Réessaie dans un instant.");
  };

  const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-950";

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4">
      <img src="/icons/icon.svg" alt="" className="mx-auto mb-4 h-16 w-16" />
      <h1 className="mb-6 text-center text-2xl font-bold">BrainQuery</h1>
      <form onSubmit={submit} className={`${card} space-y-4`}>
        <label className="block">
          <span className="text-sm font-medium">E-mail</span>
          <input className={input} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Mot de passe</span>
          <input className={input} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && (
          <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
        <button className={`${btn.primary} w-full`} disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-slate-500">Application personnelle : les inscriptions sont fermées.</p>
    </main>
  );
}
