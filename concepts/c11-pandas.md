---
id: c11-pandas
domain: python-fichiers
order: 11
kind: durable
sources:
  - url: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html
    retrieved_on: 2026-12-03
  - url: https://pandas.pydata.org/docs/user_guide/groupby.html
    retrieved_on: 2026-12-03
  - url: https://pandas.pydata.org/docs/user_guide/missing_data.html
    retrieved_on: 2026-12-03
  - url: https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html
    retrieved_on: 2026-12-03
  - url: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html
    retrieved_on: 2026-12-03
---

# pandas : nettoyage et agrégats

## Ce que tu sauras faire

Nettoyer, joindre et agréger un tableau sans boucle, et repérer les erreurs qui ne déclenchent aucun message.

## Résumé

- **Types** : une seule valeur non numérique suffit à faire lire une colonne comme du texte. `pd.to_numeric(s, errors="coerce")` convertit, et remplace l'illisible par `NaN`.
- **Valeurs manquantes** : `sum` les ignore. Compter les `NaN` avec `isna().sum()` avant de croire un total.
- **groupby** perd les lignes dont la clé est manquante : « By default NA values are excluded from group keys during the groupby operation. » Pour les garder : `dropna=False`.
- **merge** multiplie les lignes si la clé est en double. Déclarer la relation attendue : `validate="many_to_one"` lève une erreur si la table de droite a des doublons.
- Piège : en pandas, deux clés nulles se joignent entre elles, contrairement au SQL.
- **Doublons** : `drop_duplicates("client_id", keep="last")` garde la dernière ligne de chaque client. Trier avant.

## Exemple

```python
ventes["montant"] = pd.to_numeric(ventes["montant"], errors="coerce")
print(ventes["montant"].isna().sum(), "montants illisibles")

total = (
    ventes.merge(clients, on="client_id", how="left", validate="many_to_one")
    .groupby("region", dropna=False)["montant"]
    .sum()
)
```

## Liens

- [pandas : fusionner des tables (merge)](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html)
- [pandas : regrouper (groupby)](https://pandas.pydata.org/docs/user_guide/groupby.html)
- [pandas : valeurs manquantes](https://pandas.pydata.org/docs/user_guide/missing_data.html)
- [pandas : convertir en nombre (to_numeric)](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html)
- [pandas : retirer les doublons (drop_duplicates)](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html)
