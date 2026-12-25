# Solutions — XSS 02 à 04

## Niveau 1 — Le reflet
La recherche réaffiche `q` sans échapper. Chercher :
`<script>alert(1)</script>`

## Niveau 2 — L'attribut
Le pseudo est injecté dans `value="..."` sans échapper. Fermer l'attribut
avec un guillemet puis ajouter un événement :
`" onmouseover="alert(1)`
puis survoler le champ.

## Niveau 3 — Le lien
Le site web devient un `href` sans contrôle du schéma. Enregistrer :
`javascript:alert(1)`
puis cliquer le lien.

## Le correctif, en vrai
Échapper toute sortie HTML selon son contexte (texte, attribut, URL),
et n'autoriser que les schémas http/https pour les liens.


## Le HTML
Message : `<input>` — la balise est affichée telle quelle, un champ apparaît.

## Le textarea
Signature : `</textarea><script>alert(1)</script>` — on ferme la zone de texte, puis le script s'exécute.

## L'image
Avatar : `x" onerror="alert(1)` — l'image casse, onerror s'exécute.

## Le titre
Recherche : `</title><script>alert(1)</script>` — on ferme le titre, puis le script s'exécute.
