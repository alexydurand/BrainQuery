---
id: c10-gouvernance-rgpd
domain: modelisation-qualite
order: 10
kind: durable
sources:
  - url: https://www.ibm.com/think/topics/data-catalog
    retrieved_on: 2026-12-03
  - url: https://www.ibm.com/think/topics/data-lineage
    retrieved_on: 2026-12-03
  - url: https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2
    retrieved_on: 2026-12-03
  - url: https://www.cnil.fr/fr/technologies/lanonymisation-de-donnees-personnelles
    retrieved_on: 2026-12-03
---

# Gouvernance, lignage et RGPD

## Ce que tu sauras faire

Expliquer le catalogue et le lignage, et ce que le RGPD impose à un projet data.

## Résumé

- Le **catalogue** est l'inventaire des données : « A data catalog is a detailed inventory of data assets within an organization. » Il dit ce qui existe, ce que cela signifie et qui en est responsable.
- Le **lignage** suit la donnée de sa source à ses usages. Vers l'aval, il montre ce qu'un changement va toucher ; vers l'amont, d'où vient une erreur.
- Le RGPD (article 5) demande notamment : un **but déterminé** et pas de réutilisation incompatible, la **minimisation** (seulement les données nécessaires), l'exactitude, une **durée de conservation** limitée et la sécurité.
- Tout traitement de données personnelles a besoin d'une **base légale** (article 6) : consentement, contrat, obligation légale, intérêt légitime, etc.
- **Pseudonymiser** (remplacer un nom par un numéro) est réversible : les données restent personnelles. **Anonymiser** est irréversible : le RGPD ne s'applique plus.

## Exemple

```sql
-- minimisation : seulement les colonnes utiles au tableau de bord par région
SELECT c.region, SUM(v.montant) AS ca
FROM ventes v
JOIN clients c ON c.client_id = v.client_id
GROUP BY c.region;
```

## Liens

- [IBM : catalogue de données](https://www.ibm.com/think/topics/data-catalog)
- [IBM : lignage des données](https://www.ibm.com/think/topics/data-lineage)
- [CNIL : RGPD, chapitre 2 (principes)](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2)
- [CNIL : anonymisation](https://www.cnil.fr/fr/technologies/lanonymisation-de-donnees-personnelles)
