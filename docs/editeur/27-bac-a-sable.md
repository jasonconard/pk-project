# Le bac à sable (la carte du monde fournie)

La carte du monde livrée avec le jeu est un **bac à sable** : chaque fonction du jeu y a un endroit pour l'essayer, sans rien préparer. On y arrive en lançant une partie neuve.

Le **panneau devant le point d'arrivée** résume tout ce qui suit.

## Les postes

| Où | Ce qu'on y fait | Ce que ça teste |
|---|---|---|
| **Boîte aux lettres de gauche** | Prendre un colis : des soins, de l'équipement, de quoi cultiver, ou des cadeaux et 500 pièces | Le sac, l'équipement, l'argent |
| **Boîte aux lettres de droite** | Écouter les sons des combats, rangés par famille (coups, éléments, magie) | Les sons |
| **Bernard**, devant la maison de droite | Voir sa boutique, lui offrir un cadeau, discuter (le lien monte) | Les dialogues à choix, la boutique, les cadeaux, les liens |
| **Pancarte de bois**, à gauche | Un combat d'entraînement : Gluants de la forêt, Nuée, Gluants des neiges, ou plus fort (Gluants cristallins, Golem, Gardien de cristal) | Les combats, l'arène, la victoire, la défaite, la fuite |
| **Feu de camp** | Se soigner, dormir jusqu'au matin, attendre le soir ou la nuit | Le soin, le temps qui passe, les moments de la journée |
| **Moulin**, en bas | Changer la météo : pluie, orage, neige, brume, canicule, lucioles, beau temps | La météo |
| **Panneau du bas** | Jason rejoint ou quitte l'équipe ; une fois dans l'équipe, s'entraîner avec lui fait monter son lien | L'équipe, l'équipe qui suit, les liens |
| **Lampadaire du haut** | L'allumer ou l'éteindre | Les lumières |
| **Carré de terre**, en bas à droite | Labourer, planter, arroser, récolter | Les cultures |
| **Entrée de grotte**, en bas à gauche | Entrer dans la Grotte de cristal | Les donjons, la mini-carte |

Le menu (Équipe, Sac, Liens, Agenda, Carte, Sauver, Paramètres) se teste partout.

## Un parcours pour tout voir

1. Lire le panneau du milieu.
2. Prendre les quatre colis à la boîte aux lettres de gauche, puis ouvrir le **Sac**.
3. Faire entrer Jason dans l'équipe au panneau du bas, puis ouvrir **Équipe** et changer un équipement.
4. Parler à Bernard : acheter, offrir un cadeau, discuter ; regarder **Liens**.
5. Faire un combat d'entraînement, puis se soigner au feu de camp.
6. Labourer et planter au potager, dormir au feu de camp, arroser le lendemain.
7. Changer la météo au moulin, attendre la nuit, allumer le lampadaire.
8. Entrer dans la grotte.

## Bon à savoir

- Une partie neuve commence avec Hugo seul, sans objet et sans argent : les colis et Jason sont là pour ça.
- Pour retrouver l'équipe blessée et empoisonnée d'un coup (pour essayer une potion ou un remède), lancer le test **Tout pour tester** ([14](14-mode-test.md)).
- Le jeu n'a pas encore de cinématique fournie : c'est la seule fonction sans poste.
- Ce bac à sable est la carte du jeu fourni. Une carte du monde enregistrée dans le navigateur la remplace : pour le voir, vider les données de l'appareil (**Créer → Debug → Projet de jeu → Tout remettre à zéro**).

## Dans le code

- `src/assets/map/world/world.ts` : la carte, au format d'export de l'éditeur. Chaque poste est un événement d'objet ordinaire, modifiable dans l'éditeur (touche B, puis la fenêtre d'événement de l'objet).
- Bernard est l'objet `npc-bernard-1` ; le potager est peint en terrain `farmland` sur le morceau du milieu.
