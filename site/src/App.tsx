import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

type Concepts = { concepts: { id: string; title: string; question_count: number }[] };

export default function App() {
  const [data, setData] = useState<Concepts | null>(null);
  const [error, setError] = useState(false);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    fetch("/data/concepts.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setData, () => setError(true));
  }, []);

  const questions = data?.concepts.reduce((n, c) => n + c.question_count, 0) ?? 0;

  return (
    <main className="mx-auto max-w-xl p-4">
      {needRefresh && (
        <div role="status" className="mb-4 flex items-center justify-between gap-2 rounded-lg bg-indigo-100 p-3 text-indigo-950 dark:bg-indigo-900 dark:text-indigo-50">
          <span>Nouvelle version disponible (nouvelles questions).</span>
          <button className="rounded-md bg-indigo-700 px-3 py-1 font-medium text-white" onClick={() => updateServiceWorker(true)}>
            Recharger
          </button>
        </div>
      )}
      <h1 className="text-2xl font-bold">BrainQuery</h1>
      {error && <p className="mt-2">Impossible de charger les données.</p>}
      {data && (
        <p className="mt-2">
          {data.concepts.length} concepts, {questions} questions.
        </p>
      )}
    </main>
  );
}
