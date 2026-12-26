# Solutions Next.js

## Les notes
La route /api/notes renvoie les notes de tout le monde sans vérifier qui demande : ouvrir https://next.efrance.net/api/notes suffit, la note de l'admin contient le flag.

## Le profil
La route /api/profil fait confiance à l'id du corps de la requête : envoyer {"id":1,"nom":"x"} en POST modifie le profil de l'admin et renvoie le flag.
