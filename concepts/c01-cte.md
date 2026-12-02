---
id: c01-cte
domain: sql-analytique
order: 1
kind: durable
sources:
  - url: https://www.postgresql.org/docs/current/queries-with.html
    retrieved_on: 2026-12-02
---

# Requêtes en étapes (CTE)

## Ce que tu sauras faire

Écrire et lire une requête découpée avec `WITH`, et savoir quand une CTE aide.

## Résumé

- Une clause `WITH` définit des requêtes auxiliaires nommées, les **CTE** (Common Table Expressions). Elles se comportent comme des tables temporaires qui n'existent que le temps d'une seule requête : « can be thought of as defining temporary tables that exist just for one query ».
- Leur intérêt de base : découper une requête compliquée en étapes simples, « to break down complicated queries into simpler parts ». Sans `WITH`, on empilerait des sous-requêtes imbriquées.
- Une CTE peut lire une CTE définie avant elle dans le même `WITH`, et la requête principale peut lire toutes les CTE.
- En PostgreSQL, une CTE est normalement calculée **une seule fois** par exécution, même si on la lit plusieurs fois.
- Si elle est lue **une seule fois** (et sans effet de bord), PostgreSQL l'intègre à la requête principale (*folding*) et peut donc utiliser les index. Si elle est lue **plusieurs fois**, elle est matérialisée : une copie temporaire, sans index.
- `MATERIALIZED` et `NOT MATERIALIZED` forcent l'un ou l'autre comportement.
- `WITH RECURSIVE` permet à une CTE de lire sa propre sortie (données hiérarchiques). C'est un sujet à part, pas l'objet de ce concept.

## Exemple

```sql
WITH total_region AS (
  SELECT region, SUM(montant) AS total
  FROM ventes
  GROUP BY region
), grandes_regions AS (
  SELECT region
  FROM total_region
  WHERE total > (SELECT AVG(total) FROM total_region)
)
SELECT region FROM grandes_regions;
```

Étape 1 : total par région. Étape 2 : régions au-dessus de la moyenne. Requête principale : on les affiche.

## Lien

- [PostgreSQL : 7.8. WITH Queries (Common Table Expressions)](https://www.postgresql.org/docs/current/queries-with.html)
