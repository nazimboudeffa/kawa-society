# eFrance — site vitrine

Page d'accueil statique d'efrance.net : présentation d'un site de démarches
en général, dans le style des sites publics français.

Site fictif, sans lien avec l'administration, et sans faille : les challenges
vulnérables vivent sur leurs sous-domaines (xss01.efrance.net, etc.).
Le bandeau annonce le CTF Kawa Society, ouvert toute l'année,
sur kawasociety.efrance.net.

Déployé par le service `site` du `docker-compose.yml` racine (nginx statique),
en même temps que CTFd et les challenges. Domaine réglé par la variable
`DOMAIN_SITE` dans Dokploy (défaut : `efrance.net`), avec redirection
de `www.efrance.net` vers le domaine principal.
