---
id: c13-bigquery-facturation
domain: cloud-ingenierie
order: 13
kind: perissable
sources:
  - url: https://docs.cloud.google.com/bigquery/docs/storage_overview
    retrieved_on: 2026-12-03
  - url: https://cloud.google.com/bigquery/pricing
    retrieved_on: 2026-12-03
  - url: https://docs.cloud.google.com/bigquery/docs/best-practices-costs
    retrieved_on: 2026-12-03
  - url: https://docs.cloud.google.com/bigquery/docs/cached-results
    retrieved_on: 2026-12-03
---

# BigQuery : fonctionnement et facturation

## Ce que tu sauras faire

Expliquer comment BigQuery stocke les données et facture une requête, et estimer un coût avant de payer.

## Résumé

- BigQuery range les données **par colonnes** : une requête ne lit que les colonnes dont elle a besoin.
- **À la demande** (par défaut), on paie les données lues. « By default, queries are billed using the on-demand (per TiB) pricing model, where you pay for the data scanned by your queries. »
- **À la capacité**, on paie la puissance de calcul réservée, en slots.
- `LIMIT` ne réduit pas le coût sur une table non clusterisée. Éviter `SELECT *` et lister les colonnes utiles.
- Chaque table citée compte pour 10 Mo au minimum.
- Avant de lancer : **dry run**, ou l'estimation affichée par l'éditeur. Pour se protéger : **maximum bytes billed**, qui fait échouer la requête trop grosse.
- Un résultat lu dans le **cache** (environ 24 h) est gratuit. `CURRENT_DATE()` empêche la mise en cache.

## Exemple

```bash
# estimer sans exécuter
bq query --use_legacy_sql=false --dry_run 'SELECT client_id, montant FROM boutique.ventes'

# refuser toute requête au-delà de 1 Go
bq query --use_legacy_sql=false --maximum_bytes_billed=1000000000 'SELECT client_id, montant FROM boutique.ventes'
```

## Liens

- [BigQuery : stockage](https://docs.cloud.google.com/bigquery/docs/storage_overview)
- [BigQuery : tarifs](https://cloud.google.com/bigquery/pricing)
- [BigQuery : estimer et maîtriser les coûts](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)
- [BigQuery : résultats en cache](https://docs.cloud.google.com/bigquery/docs/cached-results)
