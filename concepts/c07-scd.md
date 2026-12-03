---
id: c07-scd
domain: modelisation-qualite
order: 7
kind: durable
sources:
  - url: https://learn.microsoft.com/en-us/power-bi/guidance/star-schema
    retrieved_on: 2026-12-03
  - url: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-1/
    retrieved_on: 2026-12-03
  - url: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/
    retrieved_on: 2026-12-03
  - url: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-3/
    retrieved_on: 2026-12-03
---

# Dimensions à évolution lente

## Ce que tu sauras faire

Choisir entre les types 1, 2 et 3, et décrire une dimension de type 2.

## Résumé

- Une dimension **à évolution lente** (slowly changing dimension, SCD) gère les changements occasionnels de ses membres : un client déménage, un vendeur change de région.
- **Type 1 : écraser.** Simple, mais « this technique destroys history ». À choisir quand l'ancienne valeur n'intéresse personne.
- **Type 2 : ajouter une ligne.** Chaque version a sa clé de substitution, une date de début, une date de fin et un indicateur de version courante. L'historique reste juste : les anciens faits gardent l'ancienne version.
- **Type 3 : ajouter une colonne.** L'ancienne valeur est gardée à côté de la nouvelle, pour comparer les deux. Peu utilisé.
- Piège du type 2 : le même client a plusieurs lignes. Une jointure sur son seul identifiant métier duplique les faits.
- La clé à mettre dans un fait se cherche avec la **date du fait** : « related facts must use a time-based lookup to retrieve the dimension key value relevant to the fact date. »

## Exemple

```sql
-- client_key | client_id | ville | debut      | fin
--          1 |         1 | Lyon  | 2025-01-01 | 2025-07-01
--          2 |         1 | Paris | 2025-07-01 | 9999-12-31
SELECT d.client_key
FROM dim_clients d
WHERE d.client_id = 1
  AND DATE '2025-03-10' >= d.debut
  AND DATE '2025-03-10' < d.fin;  -- 1 (Lyon)
```

## Liens

- [Microsoft Learn : dimensions à évolution lente](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema#slowly-changing-dimensions)
- [Kimball : type 1](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-1/)
- [Kimball : type 2](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/)
- [Kimball : type 3](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-3/)
