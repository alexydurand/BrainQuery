---
id: c15-dbt-modeles
domain: cloud-ingenierie
order: 15
kind: perissable
sources:
  - url: https://docs.getdbt.com/docs/build/materializations
    retrieved_on: 2026-12-03
  - url: https://docs.getdbt.com/docs/build/incremental-models
    retrieved_on: 2026-12-03
  - url: https://docs.getdbt.com/reference/dbt-jinja-functions/ref
    retrieved_on: 2026-12-03
---

# dbt : modèles et matérialisations

## Ce que tu sauras faire

Écrire un modèle dbt et choisir entre vue, table et incrémental.

## Résumé

- Un **modèle** est un fichier `.sql` qui contient un `SELECT`. dbt se charge de créer l'objet dans l'entrepôt.
- `{{ ref('autre_modele') }}` relie deux modèles : dbt en déduit l'ordre de construction et le bon schéma.
- **Vue** (par défaut) : rien n'est stocké, les données sont toujours à jour, mais la lecture est lente si le calcul est lourd.
- **Table** : rapide à lire, mais figée jusqu'au prochain `dbt run`.
- **Incrémental** : seules les lignes nouvelles ou modifiées sont traitées. « Use incremental models when your dbt runs are becoming too slow (i.e. don't start with incremental models) »
- Piège : sans `unique_key`, les lignes relues sont ajoutées en double.
- Formule modifiée : `dbt run --full-refresh --select marges` reconstruit tout l'historique.

## Exemple

```sql
{{ config(materialized='incremental', unique_key='vente_id') }}

SELECT vente_id, client_id, montant, maj
FROM {{ ref('stg_ventes') }}
{% if is_incremental() %}
WHERE maj >= (SELECT MAX(maj) FROM {{ this }})
{% endif %}
```

## Liens

- [dbt : matérialisations](https://docs.getdbt.com/docs/build/materializations)
- [dbt : modèles incrémentaux](https://docs.getdbt.com/docs/build/incremental-models)
- [dbt : fonction ref](https://docs.getdbt.com/reference/dbt-jinja-functions/ref)
