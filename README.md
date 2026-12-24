# Kawa Society — CTF d'apprentissage

CTF d'apprentissage, ouvert toute l'année (pas juste un week-end).
Plateforme CTFd et challenges inspirés de mes projets (Social140, The Libre Book),
autour du XSS et des failles Next.js.

Repo public, solutions assumées : si tu bloques, lis la solution, comprends, apprends.
Le classement est un jeu entre honnêtes gens.
Un éventuel CTF privé sera basé sur ces challenges, avec des variantes.

## Structure

- `docker-compose.yml` — déploiement Dokploy : CTFd + MariaDB + Redis + challenges
- `DEPLOY.md` — guide de déploiement
- `challenges/xss/` — challenges XSS
- `challenges/nextjs/` — challenges failles Next.js

Chaque challenge contient :
- l'application vulnérable et son `docker-compose.yml` (à déployer dans Dokploy)
- `challenge.md` — la fiche CTFd (nom, catégorie, description, points, indices)
- `solution.md` — la solution, publique, pour apprendre quand on bloque
- le zip nettoyé pour les joueurs, sans flag ni secret

## Règles

- Les vrais flags ne sont jamais dans le repo : variables d'environnement Dokploy uniquement.
  Le repo ne contient que des flags factices d'exemple.
- Chaque challenge tourne dans son propre conteneur, base factice, aucun secret réel.
- CTFd présente les challenges, reçoit les flags, donne les points. Il ne lance pas les challenges.

Bricoler, apprendre, partager.
