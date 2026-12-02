---
id: c02-fenetres-classement
domain: sql-analytique
order: 2
kind: durable
sources:
  - url: https://www.postgresql.org/docs/current/tutorial-window.html
    retrieved_on: 2026-12-02
  - url: https://www.postgresql.org/docs/current/functions-window.html
    retrieved_on: 2026-12-02
---

# Fonctions de fenêtre : classement et cumul

## Ce que tu sauras faire

Utiliser `ROW_NUMBER`, `RANK`, `DENSE_RANK` et `SUM() OVER` avec `PARTITION BY` et `ORDER BY`.

## Résumé

- Une fonction de fenêtre calcule sur un ensemble de lignes liées à la ligne courante, **sans les regrouper** : « the rows retain their separate identities ». Une requête avec `AVG(...) OVER (...)` garde donc toutes ses lignes, contrairement à `GROUP BY`.
- `OVER (...)` suit toujours le nom de la fonction. `PARTITION BY` découpe les lignes en groupes ; `ORDER BY` dans `OVER` fixe l'ordre de calcul dans chaque groupe.
- Classement : `ROW_NUMBER` numérote 1, 2, 3… (ordre arbitraire entre ex æquo) ; `RANK` donne le même rang aux ex æquo **avec des trous** (1, 2, 2, 4) ; `DENSE_RANK` **sans trous** (1, 2, 2, 3).
- Cumul : avec `ORDER BY` dans `OVER`, `SUM` porte du début de la partition jusqu'à la ligne courante, **ex æquo compris**.
- Les fonctions de fenêtre s'exécutent **après** `WHERE`, `GROUP BY` et `HAVING` : une ligne retirée par `WHERE` n'est vue par aucune fenêtre, et on ne peut pas filtrer sur une fenêtre dans `WHERE`. Pour filtrer (par exemple, les 2 premiers par service), on passe par une sous-requête ou une CTE.

## Exemple

```sql
SELECT service, employe, salaire,
       RANK()       OVER (PARTITION BY service ORDER BY salaire DESC) AS rang,
       DENSE_RANK() OVER (PARTITION BY service ORDER BY salaire DESC) AS rang_dense,
       SUM(salaire) OVER (PARTITION BY service ORDER BY salaire DESC) AS cumul
FROM salaires;
```

Avec deux salaires égaux en 2e position : `rang` donne 1, 2, 2, 4 et `rang_dense` 1, 2, 2, 3.

## Liens

- [PostgreSQL : 3.5. Window Functions (tutoriel)](https://www.postgresql.org/docs/current/tutorial-window.html)
- [PostgreSQL : 9.23. Window Functions (liste des fonctions)](https://www.postgresql.org/docs/current/functions-window.html)
