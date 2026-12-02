# BrainQuery

[![CI](https://github.com/alexydurand/BrainQuery/actions/workflows/ci.yml/badge.svg)](https://github.com/alexydurand/BrainQuery/actions/workflows/ci.yml)

QCM Data & BI **sourcés, datés et contrôlés** : chaque question cite une page officielle (citation mot pour mot) ou se vérifie en exécutant du SQL. Version 0.1 : fondations (schéma, validateur, CI) et concept 1.

## Lancer les contrôles

Il faut [uv](https://docs.astral.sh/uv/).

```bash
uv sync
uv run pytest -q
uv run python -m tools.validate
uv run python -m tools.check_sql
uv run python -m tools.build_site_data   # -> site/public/data/*.json
```

## Lancer le site

Il faut Node (version dans `.nvmrc`) et uv.

```bash
cd site
npm install
npm run dev
```

## Contenu du dépôt

- `questions/` : une question par fichier YAML, au format de `schema/question.schema.json`
- `concepts/` : une fiche par concept, à lire avant les questions
- `datasets/` : petits CSV pour les vérifications SQL (`datasets/ventes.csv` = table `ventes`)
- `tools/` : `validate` (format et règles), `check_sql` (exécute les requêtes avec DuckDB), `build_site_data` (JSON du site)
- `concepts/programme.yml` : les 7 domaines et 22 concepts, dans l'ordre d'apprentissage
- `site/` : l'application (React, Vite, PWA)
- `docs/` : cahier des charges, programme, avancement, décisions

## Licence

Code : MIT. Contenu (`questions/`, `concepts/`, `datasets/`) : CC BY 4.0. Voir `LICENSE`.
