# Déployer Kawa Society sur Dokploy (automatique)

Une seule application Docker Compose à la racine du repo : vitrine eFrance
(`site/`, nginx statique) + CTFd + MariaDB + Redis + chaque challenge.
Un push sur `main` redéploie tout.

## Première fois

1. Dokploy → Create Application → Docker Compose → GitHub `nazimboudeffa/kawasociety`,
   branche `main`, chemin du compose : `docker-compose.yml` (racine).
2. Variables d'environnement dans Dokploy :
   - `SECRET_KEY` : aléatoire long (`head -c 64 /dev/urandom | base64`)
   - `DB_PASSWORD`, `DB_ROOT_PASSWORD` : mots de passe forts, uniques
   - `FLAG_XSS_01` : le flag réel du challenge XSS 01, format `FLAG{...}`
   - `DOMAIN_SITE`, `DOMAIN_CTF`, `DOMAIN_XSS_01` : domaines (défauts dans le compose)
3. DNS : enregistrements A des domaines vers l'IP du VPS,
   racine `efrance.net` et `www.efrance.net` compris
   (www est redirigé vers la racine par Traefik).
4. Activer le déploiement automatique : Dokploy → application → Auto Deploy
   (webhook GitHub). Chaque push sur `main` redéploie.
5. Deploy, ouvrir le domaine CTFd, créer le compte admin.
6. Créer les challenges dans CTFd avec les fiches `challenge.md`,
   en collant le flag réel défini dans Dokploy.

## Ajouter un challenge

1. Nouveau dossier dans `challenges/<catégorie>/<numéro-nom>/`
   (application, Dockerfile, challenge.md, solution.md).
2. Ajouter le service au `docker-compose.yml` racine, avec sa variable `FLAG_...`
   et son domaine.
3. Push sur `main` : Dokploy redéploie automatiquement.
4. Créer le challenge dans le panneau admin CTFd.

## Notes

- Les labels Traefik du compose gèrent domaine et HTTPS (Let's Encrypt),
  comme la redirection www de The Libre Book. Ne pas ajouter ces domaines
  dans l'onglet Domains de Dokploy en double.
- Sauvegarder le volume `ctfd-db` régulièrement (comptes, scores).
