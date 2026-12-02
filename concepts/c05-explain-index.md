---
id: c05-explain-index
domain: sql-analytique
order: 5
kind: durable
sources:
  - url: https://www.postgresql.org/docs/current/using-explain.html
    retrieved_on: 2026-12-02
  - url: https://www.postgresql.org/docs/current/indexes-intro.html
    retrieved_on: 2026-12-02
  - url: https://www.postgresql.org/docs/current/indexes-types.html
    retrieved_on: 2026-12-02
---

# Plan d'exécution et index

## Ce que tu sauras faire

Lire un `EXPLAIN`, comprendre pourquoi une requête est lente et choisir un index.

## Résumé

- `EXPLAIN requête` affiche le **plan** choisi par PostgreSQL, sans exécuter la requête. Chaque nœud (Seq Scan, Index Scan, Hash Join…) affiche `(cost=démarrage..total rows=… width=…)`.
- Les coûts sont des **estimations**, dans une unité arbitraire : « The costs are measured in arbitrary units determined by the planner's cost parameters ». Le premier nombre est le coût avant la première ligne, le second le coût pour lire toutes les lignes.
- `EXPLAIN ANALYZE` **exécute vraiment** la requête et ajoute le nombre réel de lignes et le temps réel. Sur un `UPDATE` ou un `DELETE`, les modifications ont donc lieu : on l'entoure de `BEGIN; … ROLLBACK;`.
- Sans index, trouver quelques lignes oblige à lire toute la table (Seq Scan). Un index (B-tree par défaut) permet de les trouver en descendant quelques niveaux d'un arbre. C'est au développeur de prévoir les index utiles : PostgreSQL n'en crée pas tout seul pour les colonnes filtrées.
- Un B-tree sert pour `<`, `<=`, `=`, `>=`, `>`, `BETWEEN`, `IN`, `IS NULL`, et pour `LIKE 'debut%'` (motif ancré au début), pas pour `LIKE '%fin'`.
- Le planificateur peut ignorer un index s'il pense qu'une lecture complète coûte moins cher, par exemple quand la requête renvoie une grande partie de la table.

## Exemple

```sql
CREATE INDEX commandes_client_idx ON commandes (client_id);
EXPLAIN SELECT * FROM commandes WHERE client_id = 42;
-- Index Scan using commandes_client_idx on commandes  (cost=0.29..8.31 rows=1 width=…)
```

## Liens

- [PostgreSQL : 14.1. Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
- [PostgreSQL : 11.1. Indexes, Introduction](https://www.postgresql.org/docs/current/indexes-intro.html)
- [PostgreSQL : 11.2. Index Types](https://www.postgresql.org/docs/current/indexes-types.html)
