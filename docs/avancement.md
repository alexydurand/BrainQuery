# Avancement

## Version 0.1 — Fondations (terminée, 2026-12-02)

Fait :
- Dépôt local (`git init`), Python 3.14 + `uv`, dépendances `duckdb`, `jsonschema`, `pyyaml`, `pytest`.
- `schema/question.schema.json`, `tools/validate.py`, `tools/check_sql.py`, 23 tests `pytest`.
- `.github/workflows/ci.yml` (tests, validation, contrôles SQL).
- Concept 1 `c01-cte` : fiche + 5 questions (3 intermédiaires, 2 avancées). Citations vérifiées mot pour mot sur la page PostgreSQL ouverte le 2026-12-02. Contrôle indépendant réussi pour les 4 questions sans `check` ; `c01-cte-002` est vérifiée par exécution sur `datasets/ventes.csv`.

- Dépôt public https://github.com/alexydurand/BrainQuery, CI verte sur `main`.
- Preuve : la PR #1 (question sans source ni `check`) a fait échouer la CI à « Validate questions », puis a été fermée sans fusion.

Reporté depuis la 0.1 : `check_quotes` (1.1).

## Version 1.0 — Application (en cours)

Plan validé le 2026-12-02 : 1. données du site, 2. squelette, 3. cœur hors connexion, 4. écrans, 5. Supabase, 6. déploiement ; lot de contenu 1 en parallèle.

- Étape 1 faite : `concepts/programme.yml`, `tools/build_site_data.py` (→ `site/public/data/questions.json`, `concepts.json`), tests, étape CI.
- Étape 2 faite : `site/` (Vite 8, React 19, TypeScript 7, Tailwind 4, `vite-plugin-pwa` 2, Vitest 5), Node 26 (`.nvmrc`), icônes, invite de mise à jour, CI (tests + build du site). Service worker non testé dans le navigateur intégré (il refuse les service workers) : à vérifier sur téléphone à l'étape 6.
- Étape 3 faite : `site/src/core/` — SM-2 et rejeu du journal (`sm2.ts`), choix des questions (`session.ts` : séance du jour, concept en cours, erreurs, maîtrise), IndexedDB (`db.ts` : journal, file d'envoi, curseur). 14 tests Vitest (`fake-indexeddb` pour IndexedDB).
- Étape 4 faite : écrans Accueil, Séance (clavier 1-4/A-D + Entrée, certitude, options mélangées, explication, règle d'or, sources, bandeau 7.8), Bilan, Programme, Fiche, Statistiques, Réglages (taille de séance, thème, export JSON/CSV). Coloration SQL/Python avec `prism-react-renderer`. Testé dans le navigateur intégré en taille mobile, thèmes clair et sombre. Déconnexion : étape 5.
