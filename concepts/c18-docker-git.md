---
id: c18-docker-git
domain: cloud-ingenierie
order: 18
kind: perissable
sources:
  - url: https://docs.docker.com/learn/content/what-is-a-container/
    retrieved_on: 2026-12-03
  - url: https://docs.docker.com/engine/storage/
    retrieved_on: 2026-12-03
  - url: https://docs.docker.com/build/cache/
    retrieved_on: 2026-12-03
  - url: https://docs.docker.com/build/building/best-practices/
    retrieved_on: 2026-12-03
  - url: https://git-scm.com/docs/gitignore
    retrieved_on: 2026-12-03
  - url: https://pip.pypa.io/en/stable/topics/repeatable-installs/
    retrieved_on: 2026-12-03
---

# Docker et Git pour la reproductibilité

## Ce que tu sauras faire

Expliquer une image et un conteneur, et rendre un traitement reproductible sur une autre machine.

## Résumé

- Une **image** est un paquet figé : système, langage, bibliothèques et code. Un **conteneur** est un processus isolé, lancé à partir d'une image.
- « Data written to the container layer doesn't persist when the container is destroyed. » Pour garder un résultat : un **volume** ou un **bind mount**.
- Chaque instruction du Dockerfile crée une couche. Si l'une change, toutes les suivantes sont refaites : copier le code en dernier.
- Un **tag** peut désigner une autre image plus tard. Un **digest** (`@sha256:…`) désigne toujours la même.
- Fixer aussi les bibliothèques avec `==`. `pip freeze` donne la liste complète.
- **Git** garde l'historique du code, du Dockerfile et de `requirements.txt`. `.gitignore` n'agit pas sur un fichier déjà suivi : utiliser `git rm --cached`.

## Exemple

```dockerfile
# pour une reconstruction identique, ajouter @sha256:… après le tag
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "traitement.py"]
```

## Liens

- [Docker : qu'est-ce qu'un conteneur ?](https://docs.docker.com/learn/content/what-is-a-container/)
- [Docker : stockage](https://docs.docker.com/engine/storage/)
- [Docker : cache de construction](https://docs.docker.com/build/cache/)
- [Docker : bonnes pratiques](https://docs.docker.com/build/building/best-practices/)
- [Git : gitignore](https://git-scm.com/docs/gitignore)
- [pip : installations reproductibles](https://pip.pypa.io/en/stable/topics/repeatable-installs/)
