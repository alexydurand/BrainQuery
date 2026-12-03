# BrainQuery

[![CI](https://github.com/alexydurand/BrainQuery/actions/workflows/ci.yml/badge.svg)](https://github.com/alexydurand/BrainQuery/actions/workflows/ci.yml)

QCM Data & BI **sourcés, datés et contrôlés** : chaque question cite une page officielle (citation mot pour mot) ou se vérifie en exécutant du SQL. 
**Le problème** : les QCM techniques vieillissent sans prévenir (une fonction change, une page de doc bouge) et beaucoup affirment des choses que personne n'a vérifiées. Ici, pas de preuve, pas de question : chaque question porte sa source et sa date, et une question périssable a une date de revue.

Application en ligne (usage personnel, compte unique) : https://brainquery.pages.dev — PWA installable, utilisable hors connexion, répétition espacée (SM-2), synchronisation entre appareils.

Version 1.0 : application et concepts 1 à 18 (90 questions). Suite : `docs/avancement.md`.

## Architecture

```mermaid
flowchart LR
  Y[questions/*.yml<br>concepts/*.md] -->|validate, check_sql<br>DuckDB| CI[GitHub Actions]
  Y -->|build_site_data| J[questions.json<br>concepts.json]
  J --> P[PWA React<br>Cloudflare Pages]
  P <-->|journal local| I[(IndexedDB)]
  I <-->|sync : file d'envoi + curseur| S[(Supabase<br>table events, RLS)]
```

Le site ne lit jamais de YAML et n'appelle aucun modèle d'IA. La progression est un journal de réponses en écriture seule : chaque appareil le rejoue pour recalculer SM-2.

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

## Installer son propre exemplaire

1. Forker le dépôt.
2. Configurer Supabase (section ci-dessus).
3. Cloudflare Pages : `dash.cloudflare.com/?to=/:account/pages/new` (le menu « Create application » mène à Workers), relier le fork, preset *None*, commande de build `pip install uv && cd site && npm ci && npm run build`, dossier de sortie `site/dist`, variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY`.
4. Ouvrir l'adresse `*.pages.dev`, se connecter, puis « Ajouter à l'écran d'accueil » (iPhone) ou « Installer » (Chrome).

Tout tient dans les offres gratuites, sans carte bancaire.

## Limites

- **Aucune relecture humaine** en dehors de l'auteur : les questions sont rédigées avec Claude Code puis passent des contrôles automatiques.
- **Le contrôle indépendant n'est pas une garantie** : un sous-agent qui ne voit pas la réponse doit la retrouver depuis la citation, mais deux modèles peuvent se tromper de la même façon. Les questions avec bloc `check` (exécutées par DuckDB) sont plus sûres que celles qui reposent sur une citation.
- **Pas encore de veille** (version 1.1) : rien ne détecte aujourd'hui qu'une page citée a changé ; seule la date `review_after` signale une question périssable à revoir.
- **Un seul utilisateur** : inscriptions fermées, pas de gestion de comptes.
- Les concepts 19 à 22 du programme n'ont pas encore de questions.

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
