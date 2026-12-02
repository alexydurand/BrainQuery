# Programme — 22 concepts à apprendre (proposition du 2 décembre 2026)

À corriger par toi avant de commencer. Une fois approuvé, ce fichier devient `docs/PROGRAMME.md` du dépôt, et chaque concept reçoit sa fiche (`concepts/<id>.md`) puis ses questions.

## Comment lire ce programme

- **Ordre** : du plus durable et vérifiable (SQL, modélisation) vers les outils qui changent vite. Les outils reposent sur les bases : dbt et BigQuery n'ont de sens que si le schéma en étoile et le SQL sont acquis.
- **Type** : *durable* (ne vieillit pas) ou *périssable* (lié à un outil, avec date de revue).
- **Départ supposé** : estimé d'après tes TD et ton stage (Oracle SQL, pandas et Seaborn, Power BI, Neo4j, Git). *À consolider* = déjà vu, à approfondir. *Nouveau* = je pense que tu ne l'as pas encore pratiqué. **Corrige-moi si je me trompe.**
- **Source** : la page officielle que tu liras pour ce concept. Les liens ont été ouverts le 2 décembre 2026. « À retrouver » = pas encore de page choisie ; elle sera trouvée et vérifiée au moment d'écrire la fiche.
- **Rythme proposé** : un à deux concepts par semaine, soit trois à cinq mois. C'est une estimation, pas une mesure : à adapter à ta SAÉ et aux examens.

## A. SQL analytique — domaine `sql-analytique`, durable

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 1 | Requêtes en étapes (CTE) | écrire et lire une requête découpée avec `WITH`, savoir quand une CTE aide | À consolider | [PostgreSQL : requêtes WITH](https://www.postgresql.org/docs/current/queries-with.html) |
| 2 | Fonctions de fenêtre : classement et cumul | utiliser `ROW_NUMBER`, `RANK`, `SUM() OVER` avec `PARTITION BY` et `ORDER BY` | Nouveau | [PostgreSQL : tutoriel fonctions de fenêtre](https://www.postgresql.org/docs/current/tutorial-window.html) |
| 3 | Fonctions de fenêtre : comparaison et cadres | comparer une ligne à la précédente (`LAG`, `LEAD`), choisir un cadre de fenêtre | Nouveau | [PostgreSQL : liste des fonctions de fenêtre](https://www.postgresql.org/docs/current/functions-window.html) |
| 4 | Jointures et pièges | repérer les doublons créés par une jointure, gérer `NULL`, écrire une anti-jointure | À consolider | [PostgreSQL : tables jointes](https://www.postgresql.org/docs/current/queries-table-expressions.html) et [expressions de sous-requête](https://www.postgresql.org/docs/current/functions-subquery.html) |
| 5 | Plan d'exécution et index | lire un `EXPLAIN`, comprendre pourquoi une requête est lente, choisir un index | Nouveau | [PostgreSQL : utiliser EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) et [chapitre Index](https://www.postgresql.org/docs/current/indexes.html) (sommaire) |

## B. Modélisation et qualité — domaine `modelisation-qualite`, durable

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 6 | Schéma en étoile | distinguer faits et dimensions, fixer la granularité d'une table de faits | Nouveau | [Microsoft Learn : schéma en étoile](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema) |
| 7 | Dimensions à évolution lente | choisir entre les types 1, 2 et 3, décrire une dimension de type 2 (nouvelle ligne, dates de validité) | Nouveau | [Kimball : type 2](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/) |
| 8 | ETL, ELT, lots et temps réel | expliquer la différence et choisir selon un cas d'usage | À consolider | À retrouver |
| 9 | Qualité des données | décrire les dimensions de la qualité et écrire des contrôles (unicité, valeurs nulles, valeurs acceptées, intégrité référentielle, volumes) | Nouveau | À retrouver |
| 10 | Gouvernance, lignage et RGPD | expliquer le lignage, le catalogage et ce que le RGPD impose à un projet data | Nouveau | À retrouver |

## C. Python et fichiers — domaine `python-fichiers`, durable

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 11 | pandas : nettoyage et agrégats | nettoyer, joindre et agréger sans boucle, repérer les erreurs silencieuses (types, doublons) | À consolider | À retrouver |
| 12 | Fichiers (CSV, Parquet) et DuckDB | expliquer le stockage en colonnes, interroger un fichier en SQL avec DuckDB (l'outil qui servira à vérifier les questions du projet) | Nouveau | À retrouver (le lien « stable » de DuckDB redirige vers une adresse versionnée, à vérifier) |

## D. Outils cloud et ingénierie — domaine `cloud-ingenierie`, périssable

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 13 | BigQuery : fonctionnement et facturation | expliquer le stockage en colonnes et la facturation à la requête, estimer le coût d'une requête | Nouveau | À retrouver |
| 14 | BigQuery : partitionnement et clustering | choisir une partition et un clustering pour réduire le coût et le temps | Nouveau | [BigQuery : tables partitionnées](https://docs.cloud.google.com/bigquery/docs/partitioned-tables) |
| 15 | dbt : modèles et matérialisations | écrire un modèle, choisir entre vue, table et incrémental | Nouveau | À retrouver |
| 16 | dbt : tests et documentation | écrire les quatre tests de base (`unique`, `not_null`, `accepted_values`, `relationships`) et un test sur mesure | Nouveau | [dbt : tests de données](https://docs.getdbt.com/docs/build/data-tests) |
| 17 | Orchestration avec Airflow | décrire un DAG, les dépendances, les reprises, et pourquoi une tâche doit être idempotente | Nouveau | [Airflow : DAGs](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html) |
| 18 | Docker et Git pour la reproductibilité | expliquer une image, un conteneur, et rendre un traitement reproductible | À consolider | À retrouver |

## E. BI et restitution — domaine `bi-restitution`

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 19 | Power BI : modèle sémantique et DAX | construire un modèle propre, comprendre le contexte de filtre, écrire une mesure simple | À consolider | [Microsoft Learn : présentation de DAX](https://learn.microsoft.com/en-us/dax/dax-overview) et [schéma en étoile](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema) |

## F. Machine learning — domaine `machine-learning`, durable

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 20 | Bases de l'apprentissage | distinguer supervisé et non supervisé, repérer le sur-apprentissage, utiliser la validation croisée, éviter la fuite de données | À consolider | À retrouver |
| 21 | Métriques et interprétation | choisir entre précision, rappel, F1 et RMSE selon le coût d'une erreur, lire une matrice de confusion | À consolider | [scikit-learn : évaluation d'un modèle](https://scikit-learn.org/stable/modules/model_evaluation.html) |

## G. IA appliquée à la donnée — domaine `ia-appliquee`, périssable

| # | Concept | Tu sauras… | Départ | Source |
| --- | --- | --- | --- | --- |
| 22 | Interroger les données en langage naturel | expliquer le rôle de la couche sémantique, les limites du text-to-SQL, comment évaluer les réponses d'un agent d'analyse | Nouveau | [Microsoft Learn : Copilot dans Power BI](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-introduction) (les pages Snowflake et Databricks sont à retrouver) |

## Volontairement laissés pour plus tard

Spark et Databricks, Snowflake, Terraform, Kafka, AWS ou Azure. Ils comptent, mais tu les verras surtout en M2 ou en alternance, et chaque entreprise en utilise un seul. **Hadoop est à ignorer.**

## Statut

Approuvé par l'auteur le 2 décembre 2026 : les 7 domaines et les 22 concepts sont conservés, aucun concept retiré. Les concepts déjà maîtrisés se repèrent pendant l'apprentissage : la répétition espacée les espace d'elle-même.

Identifiant d'un concept : `c` + numéro sur deux chiffres + mot-clé (par exemple `c02-fenetres-classement`). Pour démarrer, les concepts 1, 2 et 3 : leurs questions se vérifient par exécution SQL, ce qui permet de tester toute la chaîne du projet.
