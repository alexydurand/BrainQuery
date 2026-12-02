# CLAUDE.md — BrainQuery

PWA personnelle de QCM Data & BI : 22 concepts, fiches, questions **sourcées, datées et contrôlées**, répétition espacée (SM-2), synchronisation entre appareils.

**Sources de vérité** (à lire en début de session) : `docs/CAHIER_DES_CHARGES.md`, `docs/PROGRAMME.md`, `docs/avancement.md`, `docs/DECISIONS.md`. En cas de doute, le cahier des charges a raison.

## Mode ponytail (obligatoire)

À **chaque demande**, appliquer le skill `ponytail:ponytail` (niveau `full`) : le plus petit changement qui résout entièrement la demande, réponse courte. Seule exception : l'auteur dit le contraire dans sa demande (« sans ponytail », « stop ponytail », « normal mode »), et seulement pour cette demande.

## Façon de travailler

1. **Une version à la fois** (feuille de route : section 9 du cahier) : plan court → accord de l'auteur → code → tests. Les lots de contenu avancent sans accord question par question, dans le cadre du programme.
2. Avant de coder contre une API, un flux ou une page externe : vérifier son format réel du jour.
3. L'auteur crée les comptes et saisit les secrets. Donner les étapes clic par clic, puis attendre sa confirmation.
4. Aucun secret dans le dépôt. **Ne jamais lire ni afficher un `.env`.** Seule la clé publique Supabase est côté site (protégée par RLS).
5. Nouvelle dépendance : gratuite, open source, justifiée en une ligne, avec l'accord de l'auteur.
6. Mettre à jour `docs/avancement.md` et `docs/DECISIONS.md` à chaque étape.
7. **Git** : commit seulement quand l'auteur le demande ; push seulement avec son accord. Commits petits, messages en anglais. **Jamais de `Co-Authored-By` ni de mention de Claude** (commits et PR).
8. Rien qui ne soit pas dans la version en cours.

## Principes non négociables

- Aucun appel à un modèle d'IA depuis l'application, aucune clé d'IA dans le dépôt.
- **Pas de preuve, pas de question** : source (page ouverte pendant la session, citation copiée mot pour mot ≤ 25 mots, date réelle) ou bloc `check` SQL exécutable avec DuckDB. Si la question et la page divergent, la page a raison.
- Jamais de citation reconstituée de mémoire, jamais de question sur une page non ouverte.
- Questions périssables : `review_after` obligatoire (90 jours par défaut).
- Aucune question n'entre sans passer tous les contrôles (section 5), dont le **contrôle indépendant** : un sous-agent neuf ne voit que question, options et citation (jamais la réponse) ; s'il diverge ou juge la citation insuffisante, réécrire la question.
- 0 € : aucun service payant ou demandant une carte bancaire.

## Contenu

- Une question = un YAML dans `questions/`, validé par `schema/question.schema.json` (modèle : section 4 du cahier).
- 5 questions par concept (3 intermédiaires, 2 avancées), 4 options plausibles, une seule défendable, explication de chaque mauvaise option, formats mélangés (conceptuelle, debug, mise en situation).
- Le site ne lit jamais de YAML : `tools/build_site_data` produit `questions.json`, `concepts.json`, `stale.json`.

## Stack et conventions

- Site (`site/`) : React, TypeScript, Vite, Tailwind, `vite-plugin-pwa`, Vitest. Hébergé sur Cloudflare Pages.
- Comptes et sync : Supabase (auth + PostgreSQL, un seul utilisateur, inscriptions fermées).
- Outils (`tools/`) : Python avec `duckdb`, `jsonschema`, `pyyaml`, `feedparser`, `pytest`. CI : GitHub Actions.
- Versions notées dans `.nvmrc` et `.python-version`.
- Code, noms et commentaires en **anglais** ; interface et contenu en **français** (termes techniques en anglais).
