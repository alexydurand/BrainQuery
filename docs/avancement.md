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

## Version 1.0 — Application (terminée, 2026-12-02)

Plan validé le 2026-12-02 : 1. données du site, 2. squelette, 3. cœur hors connexion, 4. écrans, 5. Supabase, 6. déploiement ; lot de contenu 1 en parallèle.

- Étape 1 faite : `concepts/programme.yml`, `tools/build_site_data.py` (→ `site/public/data/questions.json`, `concepts.json`), tests, étape CI.
- Étape 2 faite : `site/` (Vite 8, React 19, TypeScript 7, Tailwind 4, `vite-plugin-pwa` 2, Vitest 5), Node 26 (`.nvmrc`), icônes, invite de mise à jour, CI (tests + build du site). Service worker non testé dans le navigateur intégré (il refuse les service workers) : à vérifier sur téléphone à l'étape 6.
- Étape 3 faite : `site/src/core/` — SM-2 et rejeu du journal (`sm2.ts`), choix des questions (`session.ts` : séance du jour, concept en cours, erreurs, maîtrise), IndexedDB (`db.ts` : journal, file d'envoi, curseur). 14 tests Vitest (`fake-indexeddb` pour IndexedDB).
- Étape 4 faite : écrans Accueil, Séance (clavier 1-4/A-D + Entrée, certitude, options mélangées, explication, règle d'or, sources, bandeau 7.8), Bilan, Programme, Fiche, Statistiques, Réglages (taille de séance, thème, export JSON/CSV). Coloration SQL/Python avec `prism-react-renderer`. Testé dans le navigateur intégré en taille mobile, thèmes clair et sombre. Déconnexion : étape 5.
- Étape 5, code fait : `supabase/migrations/0001_events.sql`, écran de connexion obligatoire, déconnexion et « Synchroniser maintenant » dans Réglages, synchronisation (`core/sync.ts` : envoi de la file par lots, réception par pages avec curseur (received_at, id)) au démarrage, au retour du réseau et en fin de séance. 3 tests de synchronisation (18 tests Vitest). Écran de connexion testé dans le navigateur avec une adresse factice.

Reste à faire pour la 1.0 :
- [x] Étape 5, Supabase (2026-12-02) : projet `brainquery` créé par l'auteur (offre gratuite), migration appliquée, inscriptions fermées, compte unique. Test réel dans Chrome en local : connexion, 3 réponses, « 3 envoyées, 3 reçues », lignes visibles dans `events`.
- [x] Étape 6, déploiement : site en ligne sur https://brainquery.pages.dev (2026-12-02). Projet Cloudflare Pages relié à GitHub (le menu « Create application » mène à Workers : passer par `dash.cloudflare.com/?to=/:account/pages/new`), preset None, build `pip install uv && cd site && npm ci && npm run build`, sortie `site/dist`, variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY`. Test de l'auteur réussi : installation sur iPhone et Mac, séance hors connexion, réponses visibles sur l'autre appareil (critère de fin de la 1.0).
- [x] Lot de contenu 1 (2026-12-02) : fiches et 5 questions pour les concepts 2 à 5 (25 questions avec le concept 1). Concepts 2 à 4 : 15 questions vérifiées par exécution DuckDB (jeux `salaires`, `ca_mensuel`, `clients`, `commandes`). Concept 5 : 5 questions sur sources + contrôle indépendant (EXPLAIN et index ne s'exécutent pas avec DuckDB). Citations vérifiées mot pour mot sur les pages PostgreSQL ouvertes le 2026-12-02.
- [x] Refonte graphique (2026-12-02, demande de l'auteur) : direction « Sémiologie graphique », matrice de maîtrise, 60/30/10, texte à 18 px, thème clair/sombre avec bouton lune/soleil, barre du haut (ordinateur) et barre flottante (mobile), logo loupe. `PRODUCT.md` et brief dans `.impeccable/`. Icônes de l'app refaites (loupe et point d'interrogation rouge sur fond sombre, version maskable avec marge) et `theme_color` à `#121214`.
- [x] README (2026-12-02) : problème posé, schéma d'architecture (Mermaid), installer son propre exemplaire, section « Limites ». Capture d'écran sur téléphone, exemple de bout en bout et `CONTRIBUTING.md` : après la 1.1.

- [x] Retouches après test sur iPhone (2026-12-02, demande de l'auteur) : l'app passe sous la barre d'état et sa couleur suit le thème ; texte à 17 px ; traits de séparation supprimés ; navigation Accueil · Cours · Progrès · Réglages. L'accueil montre une seule « prochaine étape » (lire le cours → QCM → réviser) avec un bouton ; l'écran Cours liste les 22 cours (lu ✓, à lire, à relire, bientôt) ; Progrès fusionne Programme et Statistiques. Vérifié en captures à 390 px (Chrome sans interface), pas encore sur iPhone.

**Version 1.0 terminée.**

## Versions suivantes

- [ ] 1.1 Veilleur (code fait le 2026-12-03) : `watch_feeds`, `check_quotes`, `watch.yml`, `stale.json`, bouton « Signaler », appel quotidien à Supabase. Preuve : l'entrée Airflow 3.0.0 du vrai flux, rejouée comme nouvelle, a ouvert 4 demandes, dont `c17-airflow-005` (valeur par défaut de `catchup`) ; aucun doublon au second passage.
  - En ligne depuis le 2026-12-03 (commit `d3d7554`, CI verte). Premier passage de `watch.yml` sur GitHub, lancé à la main : 54 pages contrôlées, 0 problème. Seule l'étape Supabase échoue, faute de variables.
  - [ ] Auteur : créer `SUPABASE_URL` et `SUPABASE_KEY` dans GitHub (Settings → Secrets and variables → Actions → onglet Variables), avec les valeurs de `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY` de Cloudflare. Puis relancer : `gh workflow run watch.yml`. Sans elles, chaque passage est marqué en échec et rien n'empêche la pause de Supabase.
  - [ ] Décider du sort des demandes #2 à #5, ouvertes par la démonstration : elles retirent `c17-airflow-001`, `003`, `004` et `005` des séances. Les sources de ces questions ont été lues le 2026-12-03, après la sortie d'Airflow 3.0.0. Une fois fermées, les questions reviennent au passage suivant.
  - [ ] **Le passage planifié du 2026-12-04 (4 h 17 UTC) n'avait pas eu lieu à 12 h 56 UTC**, cause inconnue : workflow actif, `cron` présent sur `main`. À revérifier avec `gh run list --workflow watch.yml` ; s'il manque encore le lendemain, chercher la cause (GitHub peut retarder ou sauter une tâche planifiée).
  - [ ] Vérifier le redéploiement du site après un commit du robot (il n'a encore rien eu à committer) et un clic réel sur « Signaler cette question ».
- [ ] 1.2 Traitement des demandes : procédure dans `CLAUDE.md`.
- [ ] 1.3 Séance hebdomadaire « Ce qui a changé ».
- [ ] 2.0 (option) : analyse du journal avec DuckDB et dbt, tableau de bord de progression.
- [x] Lot de contenu 2 (2026-12-03) : fiches et 5 questions pour les concepts 6 à 10 (50 questions au total). 8 questions vérifiées par exécution DuckDB, 17 par le contrôle indépendant (2 questions réécrites après ce contrôle). Citations retrouvées mot pour mot dans les pages ouvertes le 2026-12-03.
- [x] Lot de contenu 3 (2026-12-03) : fiches et 5 questions pour les concepts 11 à 18 (90 questions au total). 3 questions vérifiées par exécution DuckDB, 37 par le contrôle indépendant (9 questions réécrites, puis recontrôlées par un autre sous-agent neuf). Citations retrouvées mot pour mot dans les pages ouvertes le 2026-12-03.
- [ ] Lot de contenu 4 (concepts 19-22, vérifier le DAX).

À confirmer par l'auteur : identifiants des concepts 11 à 22 dans `programme.yml`.
