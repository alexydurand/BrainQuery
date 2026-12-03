# Cahier des charges v3 — BrainQuery : QCM Data sourcés, synchronisés et mis à jour

> Remplace la v2. Rédigé le 2 décembre 2026. Prêt pour démarrer le développement. Les points marqués **[à confirmer]** attendent une réponse de l'auteur.

## 0. Décisions prises

| Sujet | Décision | Pourquoi |
| --- | --- | --- |
| Domaines | **7**, ceux du programme (section 3) | Choix de l'auteur |
| Qui écrit les questions | **Claude Code**, y compris les révisions. Pas de relecture humaine obligatoire | Choix de l'auteur. Compensé par des contrôles automatiques renforcés et un bouton « Signaler » (sections 5 et 7) |
| Nature de l'application | Web app **installable** (PWA) sur téléphone et ordinateur, qui marche aussi hors connexion | Même usage que PokéValeur |
| Connexion | **Obligatoire, un seul utilisateur** (inscriptions fermées), pour synchroniser la progression entre appareils et empêcher d'autres personnes d'utiliser l'application | Choix de l'auteur, détaillé en section 7 |
| Dépôt | **Public** (portfolio), réutilisable par d'autres, qui l'installent avec leur propre compte | Les questions sont publiques de toute façon (voir section 7.1) |
| Stack | Fixée en section 2 | Mêmes services que PokéValeur, tous gratuits |

## 1. Vision et principes

**Objectif.** Un outil d'apprentissage personnel pour progresser en Data & BI : programme ordonné de 22 concepts, fiche à lire pour chacun, puis questions et répétition espacée. Chaque question est **sourcée, datée et contrôlée**, et le contenu **signale lui-même quand il risque d'être périmé**.

**Principes non négociables.**

1. **L'IA travaille à la construction, jamais à la visite.** Aucun appel à un modèle depuis l'application. Aucune clé d'IA dans le dépôt.
2. **Pas de preuve, pas de question.** Toute question a une source (page officielle ouverte pendant la session, citation exacte copiée, date) ou un contrôle exécutable (SQL). En cas de désaccord entre une question et sa page source, la page a raison.
3. **Durable ou périssable.** Une question durable ne vieillit pas (SQL, modélisation). Une question périssable dépend d'un outil et a une date de revue obligatoire (90 jours par défaut).
4. **Aucune question n'entre sans passer tous les contrôles automatiques** (section 5), dont un contrôle de réponse indépendant. Aucun humain ne relit : l'application l'affiche honnêtement sur chaque question (section 7.8) et permet de signaler une erreur.
5. **Ce qu'une machine peut vérifier, elle le vérifie.**
6. **0 €.** Aucun service payant ni demandant une carte bancaire.

**Qui fait quoi.** Claude Code n'agit que dans une session ouverte par l'auteur : il ne tourne jamais en arrière-plan. Les tâches planifiées (veilleur, vérifications nocturnes) sont des scripts sans IA.

| Tâche | Qui |
| --- | --- |
| Approuver le programme, utiliser l'application, signaler les erreurs | L'auteur |
| Créer les comptes et saisir les secrets (GitHub, Supabase, Cloudflare), ouvrir les sessions Claude Code | L'auteur, avec les étapes détaillées par Claude Code |
| Écrire le code, les fiches, les questions et leurs révisions | Claude Code |
| Contrôler le format, le SQL, les citations, les liens, la péremption | Scripts (CI et tâche planifiée), sans IA |
| Servir l'application | Cloudflare Pages |

## 2. Stack et hébergement (fixés)

| Élément | Choix |
| --- | --- |
| Application | React, TypeScript, Vite, Tailwind CSS, PWA avec `vite-plugin-pwa`, tests avec Vitest |
| Comptes et synchronisation | Supabase (authentification + PostgreSQL), offre gratuite |
| Hébergement | Cloudflare Pages |
| Outils (validation, veilleur, génération des données du site) | Python : `duckdb`, `jsonschema`, `pyyaml`, `feedparser`, `pytest` |
| Automatisation | GitHub Actions |
| Versions | Les plus récentes stables à l'initialisation, notées dans `.nvmrc` et `.python-version` |

Règles : toute dépendance supplémentaire est gratuite, open source, justifiée en une ligne et soumise à l'accord de l'auteur. La seule clé côté site est la clé publique Supabase, protégée par la sécurité par ligne (RLS). Code, noms et commentaires en anglais ; interface et contenu en français (termes techniques en anglais). Licence : code MIT, contenu CC BY 4.0 **[à confirmer]**.

## 3. Domaines et programme

Les 7 domaines sont les 7 blocs du programme (`PROGRAMME.md`, devenu `docs/PROGRAMME.md` dans le dépôt).

| Identifiant | Libellé | Concepts | Type |
| --- | --- | --- | --- |
| `sql-analytique` | SQL analytique | 1 à 5 | durable |
| `modelisation-qualite` | Modélisation et qualité | 6 à 10 | durable |
| `python-fichiers` | Python et fichiers | 11 à 12 | durable |
| `cloud-ingenierie` | Outils cloud et ingénierie | 13 à 18 | périssable |
| `bi-restitution` | BI et restitution | 19 | durable (DAX et Power BI : revue annuelle) |
| `machine-learning` | Machine learning | 20 à 21 | durable |
| `ia-appliquee` | IA appliquée à la donnée | 22 | périssable |

Un concept a un identifiant `cNN-mot-clé` (par exemple `c02-fenetres-classement`). Le programme fixe l'ordre d'apprentissage.

**Fiche de concept** (`concepts/<id>.md`) : en-tête (id, domaine, ordre, type, sources), ce qu'on saura faire, résumé de 5 à 10 lignes tiré de la page officielle avec ses citations, liens, un exemple. À lire **avant** les questions.

**Progression dans le programme** (valeurs par défaut, regroupées dans un fichier de configuration) :
- Une séance prend d'abord les questions dues, puis des nouvelles du **concept en cours** : le premier, dans l'ordre du programme, qui n'est pas terminé.
- Un concept est **terminé** quand au moins 80 % de ses questions ont été réussies une fois.
- Une question est **maîtrisée** quand son intervalle de révision atteint 21 jours.
- Tout concept peut aussi être ouvert à la main depuis l'écran « Programme ».

## 4. Modèle de contenu

Une question = un fichier YAML dans `questions/`, validé par `schema/question.schema.json`.

```yaml
id: c02-fenetres-classement-001   # unique, stable
concept: c02-fenetres-classement  # doit exister dans concepts/
domain: sql-analytique            # l'un des 7 identifiants
kind: durable                     # durable | perissable
difficulty: intermediaire         # intermediaire | avance (niveau BUT3, junior)
format: conceptuelle              # conceptuelle | debug | mise-en-situation
question: "…"
code:                             # optionnel
  language: sql                   # sql | python | dax
  text: "…"
options: ["…", "…", "…", "…"]     # 4 propositions distinctes et plausibles
correct_index: 2                  # 0 à 3
explanation: "Pourquoi la bonne réponse est correcte, et pourquoi chacune des autres est inadaptée."
key_takeaway: "Une règle d'or en une phrase."
sources:                          # obligatoire, sauf si la question a un bloc check
  - url: https://…
    quote: "…"                    # mot pour mot, 25 mots au plus, copié depuis la page ouverte
    retrieved_on: 2026-12-03      # date réelle de l'ouverture de la page
tool: bigquery                    # périssable seulement
tech_status: ga                   # ga | preview | deprecated (périssable seulement)
verified_on: 2026-12-03
review_after: 2027-03-03          # obligatoire si périssable
check:                            # optionnel : SQL exécutable avec DuckDB uniquement
  dataset: datasets/ventes.csv
  query: "…"
  expected_result: "…"            # doit correspondre à l'option correcte, et à aucune autre
independent_check:                # obligatoire, sauf si la question a un bloc check
  result: pass                    # pass | fail
  on: 2026-12-03
```

**Règles de rédaction** (Claude Code les applique à chaque question) :
- Une seule réponse défendable. Pas de « toutes les réponses » ni de double négation.
- Chaque mauvaise option est plausible et l'explication dit pourquoi elle est fausse.
- Un extrait de code est le plus court possible. Mélanger les trois formats.
- Cinq questions par concept : trois intermédiaires, deux avancées.
- **Jamais de question sur une page non ouverte pendant la session. Jamais de citation reconstituée de mémoire : elle est copiée de la page.**

**Ce que l'exécution ne peut pas vérifier** : le DAX, et le SQL propre à BigQuery, Snowflake ou Databricks. Ces questions n'ont pas de bloc `check` et reposent sur leur source et sur le contrôle indépendant.

**Contrôle de réponse indépendant.** Claude Code lance un sous-agent neuf, qui ne voit que la question, les options et la citation (jamais la réponse attendue). S'il choisit une autre option, ou s'il juge la citation insuffisante pour trancher, la question est réécrite. Le résultat est inscrit dans `independent_check`. Ce contrôle est utile mais **n'est pas une garantie** : il ne remplace ni l'exécution SQL ni le signalement.

## 5. Contrôles automatiques

| Contrôle | Quand | Bloque la fusion ? |
| --- | --- | --- |
| Le fichier respecte le schéma ; le domaine est l'un des 7 ; le concept existe ; la fiche du concept existe | pull request | oui |
| 4 options distinctes, une seule correcte | pull request | oui |
| Pas de doublon (texte normalisé) | pull request | oui |
| Question sans source ni `check`, ou périssable sans `review_after` | pull request | oui |
| `independent_check.result` = `pass`, sauf si la question a un bloc `check` | pull request | oui |
| Le résultat de `check.query` correspond à l'option correcte et à aucune autre | pull request | oui |
| La citation existe mot pour mot dans la page source | pull request (questions modifiées) et chaque nuit | oui sur PR ; ouvre une demande la nuit |
| Les liens des sources répondent | chaque nuit | non : ouvre une demande |
| `review_after` dépassée | chaque nuit | non : ouvre une demande |
| Le build produit des fichiers de données valides et l'application compile | pull request | oui |

Les tests couvrent le validateur, le calcul de la bonne réponse SQL, le planificateur SM-2 et la synchronisation.

## 6. Veilleur de péremption et traitement des demandes

**Veilleur** (GitHub Actions, une exécution par jour, sans IA) :

1. Lit `sources/feeds.yml` : pour chaque outil suivi, un flux de nouveautés ou une page, et son type (`rss`, `atom`, `page`).
2. Récupère les nouvelles entrées depuis la dernière exécution (état dans `state/seen.json`, versionné).
3. **Associe chaque entrée aux questions concernées** : même `tool`, et un mot-clé de `sources/keywords.yml` (question → mots-clés) dans le titre ou le résumé. Priorité à la précision.
4. **Ouvre une demande GitHub** par question touchée, étiquette `péremption`, sans doublon.
5. Publie chaque semaine une demande « nouveautés non rattachées » pour enrichir les mots-clés.
6. Fait les contrôles de citation et de liens (section 5).

**Flux à utiliser** (relevés le 2 décembre 2026, **à revérifier par un vrai appel avant de coder**) :
- BigQuery : `https://docs.cloud.google.com/feeds/bigquery-release-notes.xml`.
- Databricks : RSS `https://docs.databricks.com/aws/en/feed.xml`.
- dbt : flux Atom des versions GitHub (`…/dbt-labs/dbt-core/releases.atom`).
- Snowflake : pas de flux trouvé ; comparer la liste des entrées datées de la page des nouveautés (hacher les entrées, pas la page entière).

**Collecte polie** : respecter `robots.txt`, une requête par seconde au plus, un `User-Agent` qui identifie le projet, `ETag`, jamais de contournement d'une protection anti-robot.

**Signalements de l'auteur.** Le bouton « Signaler » ouvre une demande GitHub préremplie (identifiant de la question, commentaire), étiquette `signalement`. Pas de clé, pas de serveur. Les demandes `péremption` et `signalement` forment **une seule file de travail**.

**Traitement des demandes** (Claude Code, quand l'auteur ouvre une session et dit « traite les demandes ») :

1. Lister les demandes ouvertes.
2. Pour chacune, **rouvrir la page source** dans la session.
3. Si la question reste juste : mettre à jour `verified_on` (et `review_after`), commenter, fermer.
4. Sinon : réviser la question avec la nouvelle citation, rejouer tous les contrôles (dont le contrôle indépendant), puis committer selon le régime git (section 10).
5. Si le doute persiste : le dire dans la demande et la laisser ouverte.

Les questions concernées par une demande ouverte sont retirées des séances jusqu'à traitement (`stale.json` produit au build). L'application affiche leur nombre.

## 7. Application

### 7.1 Connexion

- Supabase Auth, e-mail et mot de passe. **Inscriptions désactivées** : le compte unique est créé par l'auteur dans le tableau de bord Supabase (étapes dans le README, comme PokéValeur).
- Sans session valide, l'application n'affiche que l'écran de connexion. La session est conservée sur l'appareil.
- **Ce que la connexion protège** : la progression et le journal de l'auteur (sécurité par ligne), et le quota gratuit de Supabase. **Elle ne cache pas les questions** : elles sont dans le dépôt public et dans les fichiers de données du site. Si l'auteur veut des questions privées, il faut un dépôt privé, ce qui retire une grande partie de la valeur du portfolio.
- Un tiers peut installer son propre exemplaire (son dépôt dérivé, son projet Supabase). Le README l'explique.

### 7.2 Données Supabase

Fichier `supabase/migrations/0001_events.sql` :

```sql
create table public.events (
  id uuid primary key,                              -- généré par le client : idempotence
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ts timestamptz not null,                          -- moment de la réponse, côté client
  received_at timestamptz not null default now(),   -- curseur de synchronisation
  question_id text not null,
  concept_id text not null,
  correct boolean not null,
  confidence text not null check (confidence in ('sur', 'hesitant', 'hasard')),
  response_ms integer check (response_ms >= 0),
  session_id uuid
);
alter table public.events enable row level security;
create policy events_select_own on public.events for select using (user_id = auth.uid());
create policy events_insert_own on public.events for insert with check (user_id = auth.uid());
grant select, insert on public.events to authenticated;
create index events_user_received on public.events (user_id, received_at);
-- ni update ni delete : le journal est en écriture seule
```

Réglages du projet Supabase : API de données activée ; « exposer automatiquement les nouvelles tables » **désactivé** (les droits sont écrits en SQL) ; sécurité par ligne automatique **activée** ; inscriptions **désactivées**.

### 7.3 Local d'abord, synchronisé ensuite

- L'application lit et écrit **dans IndexedDB** : journal local, file d'envoi (`outbox`), curseur de synchronisation. Une séance marche donc hors connexion.
- **Envoi** : après chaque séance, au démarrage et au retour de la connexion, les événements non envoyés partent en lot (`insert … on conflict (id) do nothing`).
- **Réception** : on lit les événements dont `received_at` dépasse le curseur, par pages, jusqu'à épuisement.
- **Aucun conflit possible** : le journal est en écriture seule et chaque événement a un identifiant unique. L'état des révisions (SM-2) est **dérivé** en rejouant les événements triés par `ts`, puis `id`. L'état local n'est qu'un cache reconstructible.
- Export JSON et CSV du journal depuis les réglages.

### 7.4 Application installable (PWA)

Manifeste (nom, icônes, mode autonome, couleur), service worker qui met en cache l'interface et les fichiers de données, invite de mise à jour quand de nouvelles questions sont publiées. Installable sur iPhone (« Sur l'écran d'accueil ») et sur Mac et Chrome. Test obligatoire sur téléphone avec la version de production.

### 7.5 Écrans

- **Accueil** : révisions dues, nouvelles questions, concept en cours, bouton « Séance du jour », « Séance libre », « Revoir les erreurs ».
- **Séance** : 10 questions par défaut (réglable). Voir 7.6.
- **Bilan** : score, temps, réussite par concept, relecture des erreurs avec leurs sources.
- **Programme** : les 7 domaines et 22 concepts, avancement, accès aux fiches.
- **Fiche de concept** : lecture, sources, bouton « Commencer les questions ».
- **Statistiques** : maîtrise par domaine et par concept, nombre de réponses.
- **Réglages** : taille de séance, thème, export, déconnexion.

### 7.6 Séance et répétition espacée

- Réponse au clic ou au clavier (`1-4` ou `A-D`, `Entrée` pour valider). Niveau de certitude : *sûr* (par défaut), *hésitant*, *au hasard*.
- Après validation : vert ou rouge, explication, règle d'or, **bloc source** (lien, citation, date de vérification) et lien vers la fiche.
- **SM-2**, un état par question : facilité initiale 2,5 ; la facilité ne descend pas sous 1,3 ; intervalles de 1 jour, 6 jours, puis intervalle précédent × facilité.
- Qualité envoyée à SM-2 : juste et *sûr* = 5 ; juste et *hésitant* = 4 ; juste et *au hasard* = 3 ; faux = 1 ; **faux et *sûr* = 0** (erreur confiante, la plus utile à repérer : le concept est aussi marqué à revoir).

### 7.7 Qualité

Mobile d'abord (iPhone), mode sombre, navigation au clavier, contraste suffisant, aucune information portée par la seule couleur. Coloration syntaxique SQL, Python et DAX avec une bibliothèque légère (vérifier la prise en charge de DAX ; sinon afficher en texte).

### 7.8 Ce que l'application affiche sur chaque question

« Source ✓ · Exécution SQL ✓ (si applicable) · Réponse indépendante ✓ · Vérifiée le … · **Non relue par un humain** », et un lien « Signaler une erreur ». Une question périssable affiche son outil, son statut (disponibilité générale, préversion, dépréciée) et sa date de revue.

## 8. Structure du dépôt

```
questions/            une question par fichier YAML
concepts/             une fiche par concept
schema/               schéma JSON des questions
datasets/             petits CSV pour les vérifications SQL
sources/              feeds.yml, concepts.yml
state/                seen.json (état du veilleur)
supabase/migrations/  0001_events.sql
tools/                validate, check_sql, check_quotes, watch_feeds, build_site_data (Python)
site/                 application React (PWA)
docs/                 PROGRAMME.md, DECISIONS.md, avancement.md
.github/workflows/    ci.yml, watch.yml
CLAUDE.md             règles de travail du dépôt (section 10)
README.md  CONTRIBUTING.md  LICENSE
```

`build_site_data` transforme les fichiers YAML et Markdown en JSON pour le site (`questions.json`, `concepts.json`, `stale.json`). Le site ne lit jamais de YAML.

## 9. Feuille de route

| Version | Contenu | Terminé quand |
| --- | --- | --- |
| **0.1 Fondations** | Dépôt, `CLAUDE.md`, schéma, validateur, CI, concept 1 avec ses 5 questions (sources, citation vérifiée, contrôle indépendant) et 1 question avec exécution SQL | Une question invalide fait échouer la CI, une question correcte la passe |
| **1.0 Application** | PWA, connexion, journal local et synchronisation, SM-2, séance, bilan, programme, fiches, export, déploiement, **lot de contenu 1** | L'auteur l'installe sur son iPhone et son Mac, suit une séance hors connexion, puis voit les événements sur l'autre appareil |
| **1.1 Veilleur** | Flux, citations, liens, demandes automatiques, `stale.json`, bouton « Signaler » | Une vraie nouveauté d'un flux ouvre une demande sur la bonne question, de bout en bout |
| **1.2 Traitement des demandes** | Procédure documentée dans `CLAUDE.md` | Une demande est traitée dans une session, avec contrôles et clôture |
| **1.3 Séance hebdomadaire** | « Ce qui a changé » : 5 questions bâties sur les nouveautés de la semaine | Une séance est publiée à partir d'une vraie semaine de nouveautés |
| **2.0 (option)** | Analyse du journal : DuckDB, dbt, tableau de bord de progression | À décider |

**Lots de contenu** (fiches et questions, concept par concept, en suivant le programme) :
- **Lot 1** : concepts 1 à 5 (SQL analytique), environ 25 questions, toutes vérifiables par exécution.
- **Lot 2** : concepts 6 à 10 ; **Lot 3** : concepts 11 à 18 ; **Lot 4** : concepts 19 à 22.
- Chaque lot est publié séparément, sans attendre une version de l'application.

Si le temps manque, **s'arrêter à la 1.1** : c'est déjà la valeur ajoutée.

## 10. Façon de travailler (reprise dans `CLAUDE.md` du dépôt)

1. **Une version à la fois** : plan court, accord de l'auteur, code, tests. Les lots de contenu avancent sans demander d'accord à chaque question, dans le cadre du programme.
2. **Avant de coder contre une API, un flux ou une page externe, vérifier son format réel du jour.** Les adresses du cahier sont des pistes datées, pas des garanties.
3. L'auteur crée les comptes et saisit les secrets lui-même. Claude Code donne les étapes clic par clic, puis attend la confirmation.
4. Aucun secret dans le dépôt. Jamais lire ni afficher un fichier `.env`. Seule la clé publique Supabase est côté site.
5. Toute nouvelle dépendance : gratuite, open source, justifiée en une ligne, avec l'accord de l'auteur.
6. Tenir `docs/avancement.md` (où on en est) et `docs/DECISIONS.md` (décisions et raisons) à jour à chaque étape.
7. Commits petits, messages en anglais. **Aucun `Co-Authored-By` ni mention de Claude dans les commits.**
8. **Régime git** : Claude Code commite quand l'auteur le demande ; le push reste soumis à son accord.
9. Faire simple : rien qui ne soit pas dans la version en cours.

## 11. Critères de réussite (portfolio)

Le dépôt se lit en cinq minutes :
- Un README qui pose le problème (les questions vieillissent), montre un **schéma d'architecture** et explique comment installer son propre exemplaire.
- Un **exemple de bout en bout** : une nouveauté détectée, la demande ouverte, la révision, la clôture.
- Des tests, un badge CI vert, une capture d'écran de l'application sur téléphone.
- Une section « Limites » honnête : association nouveauté / question imprécise, contrôle indépendant non garanti, aucune relecture humaine.
- Un `CONTRIBUTING.md` qui permet à un inconnu de proposer une question.

## 12. Hors périmètre

Appel à un modèle depuis l'application, plusieurs utilisateurs, inscription libre, notifications push, classement entre utilisateurs, série de jours, paiement.

## 13. Points à vérifier avant de coder

- [ ] Les flux de la section 6 répondent et leur format est celui attendu (appel réel).
- [ ] Les pages de documentation citées sont lisibles sans JavaScript ; `robots.txt` et conditions de chaque éditeur respectés.
- [ ] Supabase, offre gratuite : limites actuelles, **mise en pause d'un projet inactif**, e-mails d'authentification ; si une pause existe, prévoir un appel quotidien depuis la tâche planifiée.
- [ ] iPhone : la progression locale d'une application installée n'est pas purgée par le navigateur (sinon la synchronisation devient indispensable, ce qu'elle est déjà).
- [ ] Cloudflare Pages : paramètres de construction pour Vite et pour le repli des routes de l'application.
- [ ] GitHub Actions : gratuité pour un dépôt public, fréquence réelle des tâches planifiées, désactivation après une longue inactivité du dépôt.
- [ ] Coloration du DAX dans la bibliothèque choisie.
- [ ] Licence du contenu (CC BY 4.0) et règles de citation des documentations officielles.
- [ ] Volume : combien de fiches et de questions ton accès à Claude Code permet de produire par session.
- [ ] Une automatisation « sans l'auteur » des révisions (Claude Code lancé par GitHub Actions) demanderait une clé ou un compte et sortirait du 0 € : **non prévue**.

## 14. Premières tâches (pour démarrer)

1. **L'auteur** : créer le dépôt GitHub public (nom choisi), le projet Supabase (réglages de la section 7.2) et le projet Cloudflare Pages. Claude Code guide chaque étape.
2. **Claude Code** : initialiser le dépôt (`.nvmrc`, `.python-version`, `README.md`, `CLAUDE.md`, `LICENSE`, `docs/`), copier `PROGRAMME.md` dans `docs/`.
3. **Claude Code** : `schema/question.schema.json`, `tools/validate`, tests, workflow `ci.yml`.
4. **Claude Code** : fiche du concept 1, ses 5 questions, un jeu de données de vérification, `tools/check_sql`.
5. **Ensemble** : première séance de test en local, puis version 0.1 validée.
