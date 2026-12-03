---
id: c09-qualite-donnees
domain: modelisation-qualite
order: 9
kind: durable
sources:
  - url: https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework
    retrieved_on: 2026-12-03
---

# Qualité des données

## Ce que tu sauras faire

Décrire les dimensions de la qualité et écrire les contrôles de base : unicité, valeurs nulles, valeurs acceptées, intégrité référentielle, volumes.

## Résumé

- Des données de qualité sont adaptées à leur usage. DAMA UK retient six dimensions :
- **Complétude** : toutes les lignes et valeurs essentielles sont présentes. **Unicité** : pas de doublon.
- **Cohérence** : les valeurs ne se contredisent pas. **Actualité** : les données sont à jour.
- **Validité** : le format et la plage sont ceux attendus. **Exactitude** : « Accuracy describes the degree to which data matches reality. » Une valeur peut être valide et fausse.
- Un contrôle s'écrit comme une requête qui cherche les anomalies : **zéro ligne renvoyée = contrôle réussi**.
- Piège : `NOT IN ('a', 'b')` ne signale pas les `NULL`. Il faut un contrôle de valeurs nulles à part.
- Les contrôles ligne par ligne ne voient pas les lignes manquantes : comparer aussi le volume à celui des jours précédents.

## Exemple

```sql
-- unicité
SELECT inscription_id FROM inscriptions GROUP BY inscription_id HAVING COUNT(*) > 1;

-- intégrité référentielle : factures d'un client inexistant
SELECT f.facture_id
FROM factures f
LEFT JOIN clients c ON c.client_id = f.client_id
WHERE f.client_id IS NOT NULL AND c.client_id IS NULL;
```

## Liens

- [Gouvernement britannique : cadre de qualité des données](https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework)
