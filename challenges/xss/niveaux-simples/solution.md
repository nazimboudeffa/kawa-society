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
