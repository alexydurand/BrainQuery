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

## Configurer Supabase (une fois)

1. Créer un projet sur [supabase.com](https://supabase.com) (offre gratuite). Options de sécurité : API de données activée, exposition automatique des nouvelles tables **désactivée**, RLS automatique **activée**.
2. *SQL Editor* : coller et exécuter `supabase/migrations/0001_events.sql`.
3. *Authentication > Sign In / Providers* : désactiver « Allow new users to sign up ».
4. *Authentication > Users > Add user > Create new user* : ton e-mail et un mot de passe, en cochant « Auto Confirm User ».
5. *Project Settings > API Keys* : copier l'URL du projet (`https://xxxx.supabase.co`, sans `/rest/v1/`) et la clé publique (*publishable* ou *anon*) dans `site/.env.local`, à partir de `site/.env.example`. Ce fichier n'est jamais commité.

Un projet gratuit se met en pause après 7 jours sans activité : l'utiliser régulièrement suffit.

## Contenu du dépôt

- `questions/` : une question par fichier YAML, au format de `schema/question.schema.json`
- `concepts/` : une fiche par concept, à lire avant les questions
- `datasets/` : petits CSV pour les vérifications SQL (`datasets/ventes.csv` = table `ventes`)
- `tools/` : `validate` (format et règles), `check_sql` (exécute les requêtes avec DuckDB), `build_site_data` (JSON du site)
- `concepts/programme.yml` : les 7 domaines et 22 concepts, dans l'ordre d'apprentissage
- `site/` : l'application (React, Vite, PWA)
- `supabase/migrations/` : la table `events` (journal des réponses, en écriture seule, protégé par RLS)
- `docs/` : cahier des charges, programme, avancement, décisions

## Licence

Code : MIT. Contenu (`questions/`, `concepts/`, `datasets/`) : CC BY 4.0. Voir `LICENSE`.
