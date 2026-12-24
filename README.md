# CTF — challenges liés à mes projets

Plateforme CTFd et challenges inspirés de mes projets (Social140, The Libre Book),
autour du XSS et des failles Next.js.

## Structure

- `ctfd/` — déploiement de la plateforme CTFd (Docker Compose : CTFd + MariaDB + Redis)
- `challenges/xss/` — challenges XSS
- `challenges/nextjs/` — challenges failles Next.js

Chaque challenge contient :
- l'application vulnérable et son `docker-compose.yml` (à déployer dans Dokploy)
- `challenge.md` — la fiche CTFd (nom, catégorie, description, points, indices)
- `solution.md` — la solution (privé, ne jamais publier)
- le zip nettoyé pour les joueurs, sans flag ni secret

## Règles

- Repo privé : les solutions y vivent.
- Les vrais flags ne sont jamais dans le repo : variables d'environnement Dokploy uniquement.
  Le repo ne contient que des flags factices d'exemple.
- Chaque challenge tourne dans son propre conteneur, base factice, aucun secret réel.
- CTFd présente les challenges, reçoit les flags, donne les points. Il ne lance pas les challenges.

Bricoler, apprendre, partager.
