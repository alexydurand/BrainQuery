---
id: c06-schema-etoile
domain: modelisation-qualite
order: 6
kind: durable
sources:
  - url: https://learn.microsoft.com/en-us/power-bi/guidance/star-schema
    retrieved_on: 2026-12-03
  - url: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/
    retrieved_on: 2026-12-03
  - url: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/additive-semi-additive-non-additive-fact/
    retrieved_on: 2026-12-03
---

# Schéma en étoile

## Ce que tu sauras faire

Distinguer faits et dimensions, fixer la granularité d'une table de faits et savoir quelles mesures s'additionnent.

## Résumé

- Une **table de faits** enregistre des événements ou des observations (ventes, stocks). Elle contient des clés vers les dimensions et des mesures : « A fact table contains dimension key columns that relate to dimension tables, and numeric measure columns. »
- Une **dimension** décrit une entité (produit, client, date) et sert à filtrer et grouper. Dessinées autour des faits, les dimensions forment l'étoile.
- La **granularité** (grain) dit ce que représente une ligne de la table de faits. Elle se fixe en premier : « The grain must be declared before choosing dimensions or facts ». Une table de faits n'en a qu'une seule.
- Une mesure **additive** s'additionne partout (un montant). Une mesure **semi-additive** s'additionne partout sauf dans le temps (un solde, un stock). Une mesure **non additive** ne s'additionne pas (un ratio) : on additionne ses composantes, puis on divise.
- Un **flocon** (snowflake) découpe une dimension en plusieurs tables, par exemple produit, sous-catégorie et catégorie. Dans Power BI, une seule table par dimension est en général préférable.

## Exemple

```sql
-- grain : une ligne = un produit vendu dans un magasin, un jour
SELECT p.categorie, SUM(f.montant) AS ca
FROM faits_ventes f
JOIN dim_produit p ON p.produit_key = f.produit_key
GROUP BY p.categorie;
```

## Liens

- [Microsoft Learn : schéma en étoile](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema)
- [Kimball : granularité](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/)
- [Kimball : mesures additives, semi-additives et non additives](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/additive-semi-additive-non-additive-fact/)
