---
id: c03-fenetres-comparaison
domain: sql-analytique
order: 3
kind: durable
sources:
  - url: https://www.postgresql.org/docs/current/functions-window.html
    retrieved_on: 2026-12-02
  - url: https://www.postgresql.org/docs/current/sql-expressions.html
    retrieved_on: 2026-12-02
---

# Fonctions de fenêtre : comparaison et cadres

## Ce que tu sauras faire

Comparer une ligne à la précédente ou à la suivante (`LAG`, `LEAD`) et choisir un cadre de fenêtre (`ROWS BETWEEN …`).

## Résumé

- `LAG(valeur, n, défaut)` lit la valeur `n` lignes **avant** la ligne courante, dans l'ordre de `ORDER BY` ; `LEAD` lit `n` lignes **après**. Par défaut `n` vaut 1 et, s'il n'y a pas de ligne, le résultat est `NULL` : « If omitted, offset defaults to 1 and default to NULL ».
- Usage typique : l'évolution d'un mois à l'autre, `ca - LAG(ca) OVER (ORDER BY mois)`.
- Le **cadre** (*frame*) est le sous-ensemble de la partition sur lequel travaillent les agrégats et `FIRST_VALUE`, `LAST_VALUE`, `NTH_VALUE`. Il se choisit avec `ROWS`, `RANGE` ou `GROUPS`.
- `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` : la ligne courante et les deux précédentes. C'est la moyenne mobile sur 3 lignes.
- Cadre par défaut avec `ORDER BY` : du début de la partition jusqu'au dernier ex æquo de la ligne courante. Conséquence : `LAST_VALUE` renvoie la ligne courante (ou son dernier ex æquo), pas la dernière de la partition ; la documentation prévient que c'est « likely to give unhelpful results for last_value ». Il faut alors écrire `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

## Exemple

```sql
SELECT mois, ca,
       ca - LAG(ca) OVER (ORDER BY mois) AS evolution,
       AVG(ca) OVER (ORDER BY mois ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moyenne_3_mois
FROM ca_mensuel;
```

## Liens

- [PostgreSQL : 9.23. Window Functions (LAG, LEAD, LAST_VALUE…)](https://www.postgresql.org/docs/current/functions-window.html)
- [PostgreSQL : 4.2.8. Window Function Calls (cadres)](https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS)
