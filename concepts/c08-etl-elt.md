---
id: c08-etl-elt
domain: modelisation-qualite
order: 8
kind: durable
sources:
  - url: https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl
    retrieved_on: 2026-12-03
  - url: https://aws.amazon.com/compare/the-difference-between-etl-and-elt/
    retrieved_on: 2026-12-03
  - url: https://aws.amazon.com/what-is/streaming-data/
    retrieved_on: 2026-12-03
---

# ETL, ELT, lots et temps réel

## Ce que tu sauras faire

Expliquer la différence entre ETL et ELT, entre lots et temps réel, et choisir selon le besoin.

## Résumé

- **ETL** : extraire, transformer dans un moteur séparé, puis charger. **ELT** : extraire, charger les données brutes, puis transformer dans l'entrepôt. La différence tient au lieu : « Extract, load, transform (ELT) differs from ETL solely in where the transformation takes place. »
- Choisir l'**ELT** quand la cible est puissante et qu'on veut garder les données brutes, pour les retransformer plus tard.
- Choisir l'**ETL** quand la cible doit être soulagée, ou quand les données doivent être contrôlées avant d'y entrer.
- **Par lots** (batch) : un ensemble de données traité à intervalles réguliers, avec un délai de quelques minutes à quelques jours.
- **En continu** (streaming) : chaque événement traité à son arrivée, en secondes ou moins. À réserver aux cas urgents : fraude, alertes, surveillance de machines.
- Un chargement doit être **idempotent** : le relancer après une panne ne doit pas créer de doublons.

## Exemple

```sql
-- chargement relançable : on remplace le jour au lieu de l'ajouter
BEGIN;
DELETE FROM ventes WHERE jour = DATE '2026-12-01';
INSERT INTO ventes SELECT * FROM source_ventes WHERE jour = DATE '2026-12-01';
COMMIT;
```

## Liens

- [Microsoft Learn : ETL, ELT et streaming](https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl)
- [AWS : différence entre ETL et ELT](https://aws.amazon.com/compare/the-difference-between-etl-and-elt/)
- [AWS : données en continu et traitement par lots](https://aws.amazon.com/what-is/streaming-data/)
