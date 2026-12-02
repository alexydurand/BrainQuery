# Avancement

## Version 0.1 — Fondations (en cours, 2026-12-02)

Fait :
- Dépôt local (`git init`), Python 3.14 + `uv`, dépendances `duckdb`, `jsonschema`, `pyyaml`, `pytest`.
- `schema/question.schema.json`, `tools/validate.py`, `tools/check_sql.py`, 23 tests `pytest`.
- `.github/workflows/ci.yml` (tests, validation, contrôles SQL).
- Concept 1 `c01-cte` : fiche + 5 questions (3 intermédiaires, 2 avancées). Citations vérifiées mot pour mot sur la page PostgreSQL ouverte le 2026-12-02. Contrôle indépendant réussi pour les 4 questions sans `check` ; `c01-cte-002` est vérifiée par exécution sur `datasets/ventes.csv`.

Reste pour clore la 0.1 :
- L'auteur crée le dépôt GitHub public ; premier push avec son accord.
- Preuve sur GitHub : une PR avec une question invalide échoue, une PR correcte passe.

Reporté : site, Supabase, Cloudflare, `.nvmrc` (1.0) ; `check_quotes` (1.1).
