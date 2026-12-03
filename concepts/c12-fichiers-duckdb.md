---
id: c12-fichiers-duckdb
domain: python-fichiers
order: 12
kind: durable
sources:
  - url: https://parquet.apache.org/docs/overview/
    retrieved_on: 2026-12-03
  - url: https://duckdb.org/docs/2.0/data/parquet/overview.html
    retrieved_on: 2026-12-03
  - url: https://duckdb.org/docs/2.0/data/csv/auto_detection.html
    retrieved_on: 2026-12-03
  - url: https://duckdb.org/docs/2.0/guides/performance/file_formats.html
    retrieved_on: 2026-12-03
---

# Fichiers (CSV, Parquet) et DuckDB

## Ce que tu sauras faire

Expliquer le stockage en colonnes, choisir entre CSV et Parquet, et interroger un fichier en SQL avec DuckDB.

## Résumé

- **CSV** : du texte, rangé par lignes, sans description. Le séparateur et les types doivent être devinés.
- **Parquet** : un fichier binaire, compressé, rangé par colonnes, qui contient ses types.
- Avantage des colonnes : « when querying a Parquet file, only the columns required for the query are read. »
- **DuckDB** interroge un fichier comme une table, sans serveur ni import : `FROM 'ventes/*.parquet'` lit tous les fichiers du dossier.
- Piège du CSV : une valeur comme « - » fait lire toute la colonne en texte. `MAX` et les tris suivent alors l'ordre des caractères. Vérifier les types avec `DESCRIBE`.
- Lecture ponctuelle : interroger le Parquet directement. Requêtes répétées avec jointures : le charger dans une table DuckDB.

## Exemple

```sql
-- vérifier les types devinés
DESCRIBE SELECT * FROM 'stocks.csv';

-- convertir ; TRY_CAST rend NULL si la valeur n'est pas un nombre
SELECT MAX(TRY_CAST(quantite AS INTEGER)) FROM 'stocks.csv';

-- passer du CSV au Parquet
COPY (SELECT * FROM 'ventes.csv') TO 'ventes.parquet' (FORMAT parquet);
```

## Liens

- [Apache Parquet : présentation](https://parquet.apache.org/docs/overview/)
- [DuckDB : fichiers Parquet](https://duckdb.org/docs/2.0/data/parquet/overview.html)
- [DuckDB : détection automatique des CSV](https://duckdb.org/docs/2.0/data/csv/auto_detection.html)
- [DuckDB : choisir un format de fichier](https://duckdb.org/docs/2.0/guides/performance/file_formats.html)
