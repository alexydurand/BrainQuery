import { useState, type FormEvent } from "react";
import type { supabase } from "../supabase";
import { btn, Logo } from "../ui";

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

  const input = "mt-2 w-full rounded border-2 border-ink bg-paper p-3";

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5">
      <Logo className="mb-5 h-14 w-14" />
      <h1 className="text-4xl leading-none font-extrabold tracking-tight">BrainQuery</h1>
      <p className="mt-3 mb-8 text-lg text-muted">QCM Data & BI sourcés, datés et contrôlés.</p>
      <form onSubmit={submit} className={`border-t-2 border-ink pt-6 space-y-5`}>
        <label className="block">
          <span className="font-semibold">E-mail</span>
          <input className={input} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="font-semibold">Mot de passe</span>
          <input className={input} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && (
          <p role="alert" className="font-semibold text-accent">
            {error}
          </p>
        )}
        <button className={`${btn.primary} w-full text-lg`} disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">Application personnelle : les inscriptions sont fermées.</p>
    </main>
  );
}
