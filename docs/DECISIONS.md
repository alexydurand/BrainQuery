# Décisions

| Date | Décision | Pourquoi |
| --- | --- | --- |
| 2026-12-02 | Outils Python gérés avec `uv` (`pyproject.toml` + `uv.lock`), lancés en `python -m tools.<nom>` | Installation reproductible en une commande, en local comme en CI |
| 2026-12-02 | Le fichier d'une question s'appelle `<id>.yaml` | L'unicité des id est garantie par le système de fichiers |
| 2026-12-02 | Le domaine d'une question doit être celui de son concept (remplacé plus bas : la référence est `programme.yml`) | Évite une question rangée dans le mauvais domaine |
| 2026-12-02 | Le YAML est lu en ne gardant que `true`/`false` comme booléens | En YAML 1.1, la clé `on:` de `independent_check` devenait `true` |
| 2026-12-02 | `check_sql` : `datasets/<nom>.csv` est exposé comme table `<nom>` ; le résultat est rendu une ligne par ligne, valeurs séparées par ` \| `, puis comparé (espaces et casse ignorés) à `expected_result` et aux options | Règle simple et déterministe pour « correspond à l'option correcte et à aucune autre » |
| 2026-12-02 | Doublons : texte de la question + code, normalisés | Deux questions au même énoncé mais au code différent restent distinctes |
| 2026-12-02 | Une citation fait 25 mots au plus (contrôlé par le schéma) | Règle de la section 4 du cahier |
| 2026-12-02 | Licence : code MIT, contenu CC BY 4.0 | Proposition du cahier, à confirmer par l'auteur |
| 2026-12-02 | Stack de la 1.0 conservée (celle du cahier) | Le cœur du portfolio est la partie données ; Supabase fournit connexion et RLS sans code. Svelte écarté |
| 2026-12-02 | `concepts/programme.yml` liste les 7 domaines et 22 concepts ; `validate` exige que chaque question et chaque fiche y figurent avec le bon domaine | L'écran Programme a besoin des 22 concepts, alors que les fiches arrivent au fil des lots |
| 2026-12-02 | Les fiches sont converties en HTML par `build_site_data` (paquet Python `markdown`), le HTML brut y est échappé | Rien à ajouter au site ; aucun script injecté depuis une fiche |
| 2026-12-02 | `site/public/data/` est généré (CI et build), jamais commité | Une seule source : les YAML et Markdown |
| 2026-12-02 | Site écrit à la main (pas de gabarit `create-vite`), sans routeur : un état d'écran suffit | Moins de fichiers et de dépendances |
| 2026-12-02 | `npm run dev` et `npm run build` régénèrent d'abord les données (`tools.build_site_data`) | Le site ne peut pas partir avec des données périmées |
| 2026-12-02 | Le service worker met en cache l'interface et `data/*.json` ; `registerType: prompt` affiche « Nouvelle version disponible » | Hors connexion complet, et mise à jour visible quand des questions sont publiées |
| 2026-12-02 | Icône : `site/public/icons/icon.svg` (Q sur fond indigo), PNG générés une fois par un script Python sans dépendance, non conservé | Pas d'outil d'image à installer ; à refaire si l'icône change |
| 2026-12-02 | SM-2 : l'intervalle se calcule avec la facilité d'avant la réponse, puis la facilité est mise à jour (SM-2 d'origine) ; une erreur remet la série à zéro (intervalle 1 jour) | Fidèle à l'algorithme publié, déterministe |
| 2026-12-02 | Rejeu trié par `Date.parse(ts)` puis `id` (comparaison binaire, pas `localeCompare`) | Même résultat sur tous les appareils, quel que soit le format de date renvoyé par le serveur |
| 2026-12-02 | Concept en cours = le premier, dans l'ordre du programme, qui a des questions et n'est pas terminé | Un concept encore sans questions bloquerait toute la progression |
| 2026-12-02 | Séance du jour : révisions dues (la plus en retard d'abord), puis nouvelles questions du concept en cours, coupé à la taille de séance | Règle du cahier (7.2 « Progression »), sans aléatoire pour rester testable |
| 2026-12-02 | IndexedDB sans bibliothèque ; une connexion ouverte et refermée par opération | Moins de 80 lignes, aucune dépendance, et chaque test repart d'une base vide |
| 2026-12-02 | `fake-indexeddb` (dépendance de développement) pour tester IndexedDB sous Node | Accord de l'auteur ; absent du site publié |
| 2026-12-02 | `prism-react-renderer` pour colorer SQL et Python ; le DAX reste en texte brut | Accord de l'auteur ; DAX absent de Prism, à revoir au lot 4 |
| 2026-12-02 | Les 4 options sont mélangées à chaque affichage ; l'ordre est gardé dans l'état de l'écran | Évite d'apprendre la position de la bonne réponse ; jamais remélangé en cours de question |
| 2026-12-02 | Réglages (taille de séance, thème) dans `localStorage`, propres à l'appareil | Préférences non critiques, pas besoin de les synchroniser |
| 2026-12-02 | « Séance libre » = questions tirées au hasard parmi toutes ; « Revoir les erreurs » = questions dont la dernière réponse est fausse ; la fiche lance les questions du concept, jamais vues d'abord | Le cahier ne précise pas ; règles simples |
| 2026-12-02 | `validate` exige exactement `order, id, domain, title` pour chaque concept de `programme.yml` | Une virgule non protégée dans `{…}` coupait 3 titres sans erreur |
| 2026-12-02 | Offre gratuite Supabase vérifiée : pause après 7 jours de faible activité ; e-mails intégrés limités à 2/h | Compte créé dans le tableau de bord, connexion par mot de passe : aucun e-mail envoyé. Appel quotidien prévu en 1.1 |
| 2026-12-02 | Réception paginée par curseur (received_at, id) et index `(user_id, received_at, id)` au lieu de `(user_id, received_at)` | Toutes les lignes d'un même envoi ont le même `now()` : un curseur sur received_at seul en perdrait en bordure de page |
| 2026-12-02 | `sync.ts` dépend d'une interface `Remote` (insert, fetchAfter), Supabase n'est branché que dans `supabase.ts` | Synchronisation testable sans réseau |
| 2026-12-02 | La déconnexion garde le journal local de l'appareil | Un seul utilisateur ; aucune réponse non envoyée perdue. À revoir si plusieurs comptes partagent un appareil |
| 2026-12-02 | Raccourci : un envoi encore en cours côté serveur au moment d'une lecture peut recevoir un received_at plus ancien que le curseur | Risque négligeable pour un seul utilisateur ; à revoir si des réponses manquent sur un appareil |
| 2026-12-02 | 4 alertes `npm audit` moyennes laissées (glob/minimatch via `workbox-build`) | Outil de build uniquement, rien n'est livré au site ; le correctif proposé rétrograde `vite-plugin-pwa` |
| 2026-12-02 | `check_sql` charge tous les `datasets/*.csv` comme tables ; `check.dataset` reste le jeu principal | Les questions de jointure lisent deux tables |
| 2026-12-02 | Source du concept 4 : pages PostgreSQL « Joined Tables » et « Subquery Expressions » | Le programme indiquait « à retrouver » |
| 2026-12-02 | Lot 1 : une question « que renvoie cette requête ? » sert aussi aux pièges (rang après WHERE, NOT IN et NULL, filtre après LEFT JOIN) | Garder ces questions vérifiables par exécution |
| 2026-12-02 | Pas d'envoi après chaque réponse : la file part au démarrage, au retour du réseau et en fin de séance | Une séance interrompue (page fermée) n'est envoyée qu'à la réouverture de l'app ; acceptable pour un seul utilisateur, à revoir si une réponse manque sur l'autre appareil |
| 2026-12-02 | `[tool.setuptools] packages = []` dans `pyproject.toml` | L'image de build Cloudflare lance `pip install .` dès qu'elle voit un `pyproject.toml` ; sans ça, setuptools refuse le dépôt (plusieurs dossiers à la racine) |
| 2026-12-02 | Refonte graphique « Sémiologie graphique » (Bertin) choisie par l'auteur avec le skill impeccable | Progression dessinée en matrice (un point par question, taille = maîtrise) ; couleurs 60/30/10 : papier, encre, rouge réservé à l'action et au concept en cours |
| 2026-12-02 | Polices Public Sans et Martian Mono via `@fontsource-variable/public-sans` et `@fontsource/martian-mono` (OFL), précachées par le service worker | Rendu identique sur iPhone et Mac, même hors connexion ; accord de l'auteur |
| 2026-12-02 | Taille de base 18 px (`html { font-size: 112.5% }`), thème clair/sombre par bouton lune/soleil | Demande de l'auteur : texte plus confortable |
| 2026-12-02 | Navigation : barre en haut sur ordinateur ; barre flottante à icônes sur mobile, qui rétrécit au défilement vers le bas | Demande de l'auteur (modèle : barre d'Instagram) |
| 2026-12-02 | Icônes PNG produites avec Chrome sans interface (capture d'une page contenant le SVG) | Aucune nouvelle dépendance ; reprend le logo de `ui.tsx` |
| 2026-12-02 | Licences confirmées par l'auteur : MIT pour le code, CC BY 4.0 pour le contenu | Réutilisation libre ; le contenu exige de citer l'auteur |
| 2026-12-02 | iPhone : barre d'état `black-translucent`, la barre du haut de l'app s'étend sous l'heure ; point d'interrogation réduit (blanc sur l'icône, rouge dans l'app) ; barre mobile plus petite | Demande de l'auteur : app plus immersive. En thème clair, un point blanc serait invisible dans le logo de l'app |
| 2026-12-02 | Parcours « Cours → QCM → Réviser » : accueil réduit à la prochaine étape ; onglet Cours séparé ; Programme fusionné dans Progrès | L'auteur se perdait : trop d'informations éparpillées |
| 2026-12-02 | « Cours lu » = ouvert sur cet appareil (localStorage) ou au moins une question répondue (synchronisé via le journal) | Pas de nouvelle table Supabase ; sur un autre appareil, un cours ouvert sans réponse réapparaît « à lire » |
| 2026-12-02 | `theme-color` mis à jour à chaque changement de thème | La barre d'état et le navigateur suivent le fond de l'app |
| 2026-12-03 | Sources des concepts 8 à 10 (« À retrouver » au programme) : Microsoft Learn et AWS (ETL/ELT, streaming), cadre qualité du gouvernement britannique (dimensions DAMA UK), IBM (catalogue, lignage), CNIL (RGPD) | Pages publiques, stables et lisibles sans compte. Page Microsoft Purview écartée : produit en cours de retrait |
| 2026-12-03 | Pas de question sur le délai de notification ni sur le registre du RGPD | Seuils susceptibles de changer ; les principes de l'article 5 sont durables |
| 2026-12-03 | Sources des concepts 11 à 18 (« À retrouver » au programme) : documentations officielles de pandas, Apache Parquet, DuckDB, BigQuery, dbt, Airflow, Docker, Git et pip | Pages publiques, lisibles sans compte |
| 2026-12-03 | DuckDB : citer l'adresse versionnée (`/docs/2.0/`) | L'adresse `stable` redirige en JavaScript : un script n'y trouverait pas la citation. À mettre à jour à la prochaine version majeure |
| 2026-12-03 | `tool` vaut `bigquery`, `dbt`, `airflow`, `docker` ou `git` | Le Veilleur (1.1) rattachera les nouveautés aux questions avec cette valeur |
| 2026-12-03 | Veilleur : mots-clés par question (`sources/keywords.yml`), et non par concept | Accord de l'auteur. Une nouveauté retirerait sinon jusqu'à 5 questions des séances |
| 2026-12-03 | Sections de corrections de bugs et préversions ignorées | Elles contiennent les mots-clés sans périmer les questions |
| 2026-12-03 | Airflow : lecture de `RELEASE_NOTES.rst` ; Git : aucun flux | Le flux GitHub d'Airflow ne montre que des `providers` ; celui de Git n'a pas de notes. La question Git reste couverte par sa citation et `review_after` |
| 2026-12-03 | Le robot committe `state/` sur `main` quand l'état change | Accord de l'auteur. Mémorise ce qui a été vu ; le push doit aussi redéployer le site |
| 2026-12-03 | `stale.json` vient des demandes ouvertes étiquetées `péremption` ou `signalement` ; il est mis à jour une fois par jour | Les étiquettes sont réservées aux personnes ayant des droits sur le dépôt : un inconnu ne peut pas retirer une question. Un signalement prend effet au passage suivant |
| 2026-12-03 | Lien mort : demande `lien`, sans retirer les questions ; réponses 403 et 429 seulement notées dans le journal | Une panne de site ou un refus des robots ne rend pas une question fausse |
| 2026-12-03 | Appel quotidien à Supabase sans compte : la réponse attendue est « permission refusée » (42501) | Elle vient de PostgreSQL, donc la base est active, sans ouvrir aucun droit. À confirmer : que cet appel suffit à éviter la pause |
