# XSS 02 à 04 — trois niveaux simples

Trois petits challenges XSS en progression, pour donner envie de rester.
Isolés par joueur, solutions publiques.

| Niveau | Nom CTFd | Points | URL |
|---|---|---|---|
| 1 | Le reflet | 50 | https://basique.efrance.net/reflet |
| 2 | L'attribut | 100 | https://basique.efrance.net/attribut |
| 3 | Le lien | 100 | https://basique.efrance.net/lien |

Le challenge historique « La bio qui parle trop » (xss01, 100 pts) reste le niveau boss.

Flags réels : variables Dokploy `FLAG_REFLET`, `FLAG_ATTRIBUT`, `FLAG_LIEN`, jamais dans le repo.


## Le HTML — 25 points
https://basique.efrance.net/html — faire apparaître un champ de texte supplémentaire dans ton message.

## Le textarea — 150 points
https://basique.efrance.net/textarea — sortir de la zone de texte de ta signature et faire exécuter une alert().

## L'image — 100 points
https://basique.efrance.net/image — faire exécuter une alert() quand ton avatar ne charge pas.

## Le titre — 150 points
https://basique.efrance.net/titre — sortir du titre de la page et faire exécuter une alert().
