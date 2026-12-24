# Déployer CTFd dans Dokploy

1. Créer une application Docker Compose dans Dokploy, pointer sur ce repo, dossier `ctfd/`.
2. Définir les variables d'environnement dans Dokploy :
   - `SECRET_KEY` : valeur aléatoire longue (ex. `head -c 64 /dev/urandom | base64`)
   - `DB_PASSWORD`, `DB_ROOT_PASSWORD` : mots de passe forts, uniques.
3. Ajouter le domaine (ex. `kawasociety.codewithadu.de`) dans Dokploy, port 8000, HTTPS activé.
4. Déployer, ouvrir le domaine, créer le compte admin au premier accès.
5. Ajouter les challenges : panneau admin → Challenges → +, avec la fiche `challenge.md`
   de chaque challenge. Le flag réel se colle là, jamais dans le repo.

Ressources : minimum 2 cœurs / 1 Go de RAM, recommandé 4 cœurs / 2 Go
(https://docs.ctfd.io/docs/deployment/installation).
