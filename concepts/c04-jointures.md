---
id: c04-jointures
domain: sql-analytique
order: 4
kind: durable
sources:
  - url: https://www.postgresql.org/docs/current/queries-table-expressions.html
    retrieved_on: 2026-12-02
  - url: https://www.postgresql.org/docs/current/functions-subquery.html
    retrieved_on: 2026-12-02
---

# Jointures et pièges

## Ce que tu sauras faire

Repérer les doublons créés par une jointure, gérer `NULL` et écrire une anti-jointure (les lignes **sans** correspondance).

## Résumé

- `INNER JOIN` : une ligne par **couple** qui vérifie la condition. Un client avec 2 commandes apparaît 2 fois : « the joined table has a row for each row in T2 that satisfies the join condition with R1 ». Compter les lignes après une jointure ne compte donc pas les clients : il faut `COUNT(DISTINCT client_id)`.
- `LEFT JOIN` garde toutes les lignes de la table de gauche ; celles sans correspondance reçoivent des `NULL` à droite : « the joined table always has at least one row for each row in T1 ».
- Anti-jointure (les clients sans commande) : `LEFT JOIN … WHERE droite.cle IS NULL`, ou `NOT EXISTS (…)`.
- Piège de `NOT IN` : si la sous-requête renvoie un seul `NULL`, `NOT IN` ne renvoie jamais vrai, donc aucune ligne. Préférer `NOT EXISTS`.
- Piège du `WHERE` après un `LEFT JOIN` : un filtre sur la table de droite dans `WHERE` élimine les lignes complétées par `NULL` et transforme le `LEFT JOIN` en jointure interne. La documentation résume : « a restriction placed in the ON clause is processed before the join, while a restriction placed in the WHERE clause is processed after the join ».

## Exemple

```sql
-- clients sans aucune commande
SELECT cl.nom
FROM clients cl
LEFT JOIN commandes co ON co.client_id = cl.client_id
WHERE co.commande_id IS NULL;
```

## Liens

- [PostgreSQL : 7.2.1.1. Joined Tables](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN)
- [PostgreSQL : 9.25. Subquery Expressions (EXISTS, NOT IN)](https://www.postgresql.org/docs/current/functions-subquery.html)
