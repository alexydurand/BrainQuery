# Décisions

| Date | Décision | Pourquoi |
| --- | --- | --- |
| 2026-12-02 | Outils Python gérés avec `uv` (`pyproject.toml` + `uv.lock`), lancés en `python -m tools.<nom>` | Installation reproductible en une commande, en local comme en CI |
| 2026-12-02 | Le fichier d'une question s'appelle `<id>.yaml` | L'unicité des id est garantie par le système de fichiers |
| 2026-12-02 | Le domaine d'une question doit être celui de la fiche du concept (en-tête YAML de `concepts/<id>.md`) | Évite une question rangée dans le mauvais domaine |
| 2026-12-02 | Le YAML est lu en ne gardant que `true`/`false` comme booléens | En YAML 1.1, la clé `on:` de `independent_check` devenait `true` |
| 2026-12-02 | `check_sql` : `datasets/<nom>.csv` est exposé comme table `<nom>` ; le résultat est rendu une ligne par ligne, valeurs séparées par ` \| `, puis comparé (espaces et casse ignorés) à `expected_result` et aux options | Règle simple et déterministe pour « correspond à l'option correcte et à aucune autre » |
| 2026-12-02 | Doublons : texte de la question + code, normalisés | Deux questions au même énoncé mais au code différent restent distinctes |
| 2026-12-02 | Une citation fait 25 mots au plus (contrôlé par le schéma) | Règle de la section 4 du cahier |
| 2026-12-02 | Licence : code MIT, contenu CC BY 4.0 | Proposition du cahier, à confirmer par l'auteur |
