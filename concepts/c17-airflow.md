---
id: c17-airflow
domain: cloud-ingenierie
order: 17
kind: perissable
sources:
  - url: https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html
    retrieved_on: 2026-12-03
  - url: https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html
    retrieved_on: 2026-12-03
  - url: https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html
    retrieved_on: 2026-12-03
  - url: https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html
    retrieved_on: 2026-12-03
---

# Orchestration avec Airflow

## Ce que tu sauras faire

Décrire un DAG, ses dépendances et ses reprises, et expliquer pourquoi une tâche doit être idempotente.

## Résumé

- Un **DAG** décrit des tâches, leur ordre et leur planification. `a >> b` signifie que `b` attend `a`.
- Par défaut, une tâche attend le succès de tous ses parents directs. Si l'un échoue, elle passe à `upstream_failed` sans s'exécuter.
- `retries` relance une tâche en échec. Elle doit donc être **idempotente** : « the tasks should produce the same outcome on every re-run. »
- Remplacer `INSERT` par un UPSERT, ou réécrire toute la partition du jour.
- Ne pas utiliser `datetime.now()` : une reprise tardive traiterait le mauvais jour. Prendre la date de l'exécution, comme `data_interval_start`.
- Depuis Airflow 3, les exécutions manquées ne sont pas rattrapées par défaut. Pour traiter le passé : `catchup=True` ou un **backfill**.

## Exemple

```python
from datetime import datetime
from airflow.sdk import dag, task

@dag(schedule="0 23 * * *", start_date=datetime(2026, 1, 1), default_args={"retries": 2})
def ventes():
    @task
    def charger(data_interval_start=None):
        jour = data_interval_start.date()  # même valeur à chaque reprise
        print(f"remplacer les ventes du {jour}")

    charger()

ventes()
```

## Liens

- [Airflow : DAG](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html)
- [Airflow : tâches](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html)
- [Airflow : exécutions d'un DAG](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html)
- [Airflow : bonnes pratiques](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html)
