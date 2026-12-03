---
id: c14-bigquery-partitionnement
domain: cloud-ingenierie
order: 14
kind: perissable
sources:
  - url: https://docs.cloud.google.com/bigquery/docs/partitioned-tables
    retrieved_on: 2026-12-03
  - url: https://docs.cloud.google.com/bigquery/docs/clustered-tables
    retrieved_on: 2026-12-03
  - url: https://docs.cloud.google.com/bigquery/docs/querying-partitioned-tables
    retrieved_on: 2026-12-03
---

# BigQuery : partitionnement et clustering

## Ce que tu sauras faire

Choisir une partition et un clustering pour réduire le coût et le temps d'une requête, et écrire un filtre qui en profite.

## Résumé

- **Partition** : la table est découpée en segments, souvent un par jour. « If a query uses a qualifying filter on the value of the partitioning column, BigQuery can scan the partitions that match the filter and skip the rest. »
- **Clustering** : les données sont triées dans des blocs, selon quatre colonnes au plus. Les blocs inutiles sont sautés.
- Une seule colonne de partition. On combine souvent : partition sur la date, clustering sur un identifiant à nombreuses valeurs.
- Le clustering profite aux filtres qui commencent par sa première colonne.
- Laisser la colonne de partition seule : `ts > CURRENT_TIMESTAMP() - INTERVAL 1 DAY`, et non `ts + INTERVAL 1 DAY > CURRENT_TIMESTAMP()`.
- Piège : un `OR` avec une autre colonne oblige à lire toutes les partitions.
- Coût connu avant l'exécution avec une partition ; avec un clustering, l'estimation est un maximum.

## Exemple

```sql
CREATE TABLE boutique.ventes
PARTITION BY date_vente
CLUSTER BY client_id
OPTIONS (require_partition_filter = TRUE)
AS SELECT * FROM boutique.ventes_brutes;

-- une seule partition lue, et quelques blocs
SELECT SUM(montant)
FROM boutique.ventes
WHERE date_vente = '2026-03-28' AND client_id = 1234;
```

## Liens

- [BigQuery : tables partitionnées](https://docs.cloud.google.com/bigquery/docs/partitioned-tables)
- [BigQuery : tables clusterisées](https://docs.cloud.google.com/bigquery/docs/clustered-tables)
- [BigQuery : interroger une table partitionnée](https://docs.cloud.google.com/bigquery/docs/querying-partitioned-tables)
