# Fiche CTFd — XSS 01

- Nom : La bio qui parle trop
- Catégorie : XSS
- Points : 100
- Description :
  Mini140, le réseau des messages courts. Crée ton profil, écris ta bio,
  et fais en sorte que l'admin, en visitant ton profil signalé, te laisse
  un petit souvenir dans ta boîte de réception.
  Lien du challenge : <URL du conteneur déployé>
- Fichier à joindre : le zip nettoyé du code (sans flag)
- Indices :
  1. Ta bio est affichée telle quelle sur ta page profil. (gratuit)
  2. L'admin visite les profils signalés, avec son cookie. (10 points)
  3. Un script dans ta bio peut envoyer document.cookie vers /collect. (25 points)
- Flag : coller ici le flag réel défini dans Dokploy (jamais dans le repo)
