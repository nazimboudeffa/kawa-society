# Kawa Society — CTF d'apprentissage

CTF d'apprentissage, ouvert toute l'année (pas juste un week-end).
Plateforme CTFd et challenges inspirés de mes projets (Social140, The Libre Book),
autour du XSS et des failles Next.js.

Repo public, solutions assumées : si tu bloques, lis la solution, comprends, apprends.
Le classement est un jeu entre honnêtes gens.
Un éventuel CTF privé sera basé sur ces challenges, avec des variantes.

## Structure

- `docker-compose.yml` — déploiement Dokploy : site eFrance + CTFd + MariaDB + Redis + challenges
- `site/` — vitrine efrance.net, site de démarches fictif, sans faille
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

## Variables d'environnement dans Dokploy

Les secrets et les domaines se règlent dans Dokploy, jamais dans le repo.
Dans l'application Compose Kawa Society, onglet **Environment**, une variable
par ligne au format `NOM=valeur`, puis enregistrer et redéployer
(bouton **Deploy**) pour qu'elles prennent effet :

- `SECRET_KEY` : longue valeur aléatoire, obligatoire dès que CTFd tourne
  avec plusieurs workers.
- `DB_PASSWORD`, `DB_ROOT_PASSWORD` : mots de passe de MariaDB.
  Attention : une fois la base créée, les changer ici ne change pas le mot de
  passe dans la base, ça casse juste la connexion. Les définir une fois,
  au premier déploiement, et ne plus y toucher.
- `FLAG_XSS_01` : le flag réel du challenge XSS 01, format `FLAG{...}`.
  La même valeur doit être collée dans le champ flag du challenge dans CTFd.
  Sans cette variable, le challenge retombe sur le flag factice public.
- `DOMAIN_SITE` : domaine de la vitrine eFrance
  (défaut dans le compose : `efrance.net`, `www.` redirigé vers la racine).
- `DOMAIN_CTF` : domaine de CTFd
  (défaut dans le compose : `kawasociety.efrance.net`).
- `DOMAIN_XSS_01` : domaine du challenge XSS 01
  (défaut dans le compose : `xss01.efrance.net`).

Pour changer un domaine : créer d'abord l'enregistrement DNS A du nouveau
sous-domaine vers l'IP du VPS, mettre à jour la variable dans Dokploy,
puis redéployer. Traefik demande le certificat HTTPS tout seul.
Ne pas ajouter ces domaines dans l'onglet Domains de Dokploy en plus des
labels Traefik du compose, ça fait double.

Guide complet : `DEPLOY.md`.

Bricoler, apprendre, partager.
