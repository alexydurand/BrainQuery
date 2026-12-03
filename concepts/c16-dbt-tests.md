---
id: c16-dbt-tests
domain: cloud-ingenierie
order: 16
kind: perissable
sources:
  - url: https://docs.getdbt.com/docs/build/data-tests
    retrieved_on: 2026-12-03
  - url: https://docs.getdbt.com/docs/build/documentation
    retrieved_on: 2026-12-03
---

# dbt : tests et documentation

## Ce que tu sauras faire

Écrire les quatre tests de base de dbt, un test sur mesure, et documenter un modèle.

## Résumé

- Un test est une requête qui cherche les erreurs : « If the data test returns zero failing rows, it passes, and your assertion has been validated. »
- Quatre tests fournis : `unique`, `not_null`, `accepted_values` (liste de valeurs permises) et `relationships` (la valeur existe dans un autre modèle).
- Piège : `unique` ignore les `NULL`. Une clé primaire a besoin de `unique` **et** de `not_null`.
- **Test singulier** : un fichier `.sql` dans `tests/`, pour une règle propre à un modèle.
- **Test générique** : une requête paramétrée, écrite une fois et déclarée sur autant de colonnes que voulu.
- La **documentation** se trouve au même endroit : la clé `description` dans le YAML du modèle.

## Exemple

```yaml
models:
  - name: commandes
    description: Une ligne par commande payée.
    columns:
      - name: commande_id
        data_tests: [unique, not_null]
      - name: client_id
        data_tests:
          - relationships:
              arguments:
                to: ref('clients')
                field: client_id
```

## Liens

- [dbt : tests de données](https://docs.getdbt.com/docs/build/data-tests)
- [dbt : documentation](https://docs.getdbt.com/docs/build/documentation)
