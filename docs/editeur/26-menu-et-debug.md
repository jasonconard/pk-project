# Le menu du jeu, les Paramètres et le Debug

Le jeu et le moteur sont séparés. En jouant, on ne voit que des écrans de joueur. Tous les outils (météo, tests, projet) sont du côté du moteur, dans le mode **Créer**.

## L'écran de jeu

L'écran de jeu est en ardoise et or, comme l'interface de combat.

- **L'horloge**, en haut à gauche : la date, le moment, l'heure, la température. Elle se lit, elle ne se touche pas : en jeu, on ne change ni la météo ni l'heure. La météo vient de la carte, du donjon, du calendrier et des événements.
- **Menu** (ou Échap) : le menu du jeu.
- **Créer** (ou B) : la porte du moteur, l'éditeur de cartes. Le bouton est petit et hors du thème du jeu.
- **Sur écran tactile** : le **stick** sous le pouce est une plaque à huit pans (un rond dessiné en pixels) avec un pouce doré ; **Courir** (la botte, à maintenir) et le bouton d'**action** (« Parler · Bernard », « Frapper · Araignée de quartz ») sont en bas à droite. Un bouton appuyé s'enfonce et s'éclaire.
- **Au clavier** : l'action possible s'affiche au-dessus du joueur, avec la touche **E** sur un carré doré.
- **Dans un donjon** : le bandeau du donjon sous l'horloge et la mini-carte en haut à droite ont le même cadre.

## Les dialogues et les messages

Un message du jeu (action d'événement « Message », voir [09](09-evenements.md)) s'affiche en bas de l'écran, dans une boîte ardoise et or.

- **Qui parle** : son portrait à gauche, son nom sur une étiquette dorée à cheval sur le bord du haut.
- **Le texte s'écrit lettre par lettre.** Un toucher ou une touche l'affiche d'un coup ; un second passe au message suivant. Une petite flèche dorée clignote quand on peut passer.
- **Les choix** arrivent à droite, au-dessus de la boîte, une fois la question écrite. Le choix visé est doré, avec une flèche ; les flèches haut et bas changent de choix, la touche d'action valide, ou on le touche.
- Avec le réglage « réduire les animations » de l'appareil, le texte s'affiche d'un coup.

## La boutique

Une boutique ouverte par un événement prend tout l'écran, dans le même style que le menu ([16](16-boutiques.md)).

## Les petites fenêtres et les annonces

Elles sont toutes en ardoise et or.

- **Offrir un cadeau** et **Planter quoi ?** : une petite fenêtre en bas de l'écran sur téléphone, au milieu ailleurs, avec son titre sur une étiquette dorée. Échap ou la croix ferme sans rien faire.
- **Le lien monte** : une carte avec le portrait, le niveau (le nouveau clignote), la barre des points et ce que le niveau apporte.
- **La récolte** : une plaque en haut, avec l'image de ce qui va dans le sac.
- **« Le soir tombe »** : un bandeau en travers de l'écran, entre deux lignes dorées, qui s'ouvre et se referme depuis sa ligne du milieu.

## Le menu du jeu

Le menu prend **tout l'écran**, comme dans un RPG.

- **En haut, les sept rubriques** en icônes : Équipe, Sac, Liens, Agenda, Carte, Sauver, Paramètres. Celle qui est ouverte a un cadre doré ; son nom est écrit dessous sur une étiquette dorée, avec l'argent et la date à droite.
- **Dessous, la page de la rubrique.** On change de rubrique d'un toucher, sans revenir au jeu ; les flèches gauche et droite passent d'une page à l'autre.
- **En bas** : une ligne d'aide et **Retour** (Échap). En paysage et sur ordinateur, tout tient sur la barre du haut.
- **Les transitions** : le menu s'ouvre comme un volet, les pages glissent du côté d'où elles viennent, les cartes arrivent l'une après l'autre. Avec le réglage « réduire les animations » de l'appareil, tout est immédiat.

| Rubrique | Ce qu'elle montre |
|---|---|
| **Équipe** | une carte par membre : portrait, niveau, PV, PM, son état, ce qu'il porte ; les places libres. Toucher un membre montre sa fiche : stats, équipement à changer, éléments, armes, compétences ([24](24-menu-equipe.md)) |
| **Sac** | les objets portés ([23](23-sac.md)) |
| **Liens** | une carte par lien noué, le plus fort d'abord : portrait, nom, niveau, points vers le niveau suivant, ce que le lien apporte |
| **Agenda** | le mois (aujourd'hui en doré, un petit carré de couleur sous chaque jour spécial ; les flèches changent de mois), les moments de la journée avec celui en cours, et les prochains jours spéciaux |
| **Carte** | le plan du lieu ([25](25-carte.md)) |
| **Sauver** | trois emplacements : où était le joueur, la date, l'heure, la météo et quand la partie a été sauvée. **Sauver ici**, **Charger**, **Écraser**, **Supprimer** ; ces trois derniers demandent un second appui (le bouton devient rouge) |
| **Paramètres** | les réglages du joueur, ci-dessous |

Le menu s'ouvre sur Équipe. Les sept rubriques sont des pages du menu : plus aucune fenêtre à part. Dans Équipe, Échap remonte d'un cran à la fois (la liste d'une place, la fiche, les cartes) avant de fermer le menu.

Tant que le menu ou une de ses fenêtres est ouvert, le jeu attend.

## Paramètres

- **Plein écran**.
- **Son** : couper ou remettre tous les sons, le volume des **bruitages**, le volume de la **musique**.
- **Qualité graphique** : Auto, Haute, Moyenne, Économie ; le **rendu rétro** (de gros pixels), la **caméra glissante**, les **vibrations** (sur téléphone).
- **Nouveautés** : les notes de la version installée.

Ces réglages restent propres à chaque appareil.

## Le Debug (dans le moteur)

En mode Créer, le bouton **Debug** de la barre (l'insecte ; sur téléphone, dans **⋮**) ouvre les outils qui ne sont pas pour le joueur :

| Outil | À quoi il sert |
|---|---|
| **Paramètres du jeu** | le menu du jeu, ouvert sur sa page Paramètres |
| **L'équipe me suit** | les autres membres marchent derrière le héros, ou non ([18](18-equipe.md)) |
| **Console de diagnostic** | images par seconde et détails du rendu, sous la barre |
| **Projet de jeu** | exporter, importer, tout remettre à zéro ([05](05-sauvegarde-export.md)) |
| **Mode test** | essayer une scène sans jouer depuis le début ([14](14-mode-test.md)) |
| **Simuler un combat** | un groupe, une carte, une équipe choisie ([10](10-base-de-donnees.md)) |
| **Essayer un donjon** | entrer tout de suite à l'étage choisi ([12](12-donjons.md)) |
| **Test des variables** | voir et changer leur valeur ([08](08-variables.md)) |

Un outil qui essaie le jeu (combat simulé, donjon, variables, test) quitte l'éditeur tout seul en s'ouvrant.

**L'ambiance** (météo, heure, vent, nuages) se règle aussi en mode Créer, avec son bouton dans la barre. Les raccourcis M, H, W, N et V ne font plus rien en jeu.

## Dans le code

- `game/game-menu/` : le menu plein écran (les rubriques, le titre, l'argent, les transitions) ; `menu-team/` sa page Équipe. `game/game-settings/` : sa page Paramètres. `game/bag/` : sa page Sac. `game/links/` : sa page Liens. `game/agenda/` : sa page Agenda. `game/map-plan/` : sa page Carte. `game/game-saves/` : sa page Sauver. `menu-member/` : la fiche d'un membre, dans la page Équipe.
- `core/_pixel.scss` : le thème ardoise et or (police, panneau), commun au combat et au jeu. Chiffres jamais en gras.
- `assets/game/ui/` : les icônes des rubriques, dessinées avec PixelLab.
- `game/debug-panel/` : le Debug, avec `game/shared/_menu-sheet.scss` ; `game/shared/menu-keys.ts` : le clavier pris par un menu ouvert.
- `core/message/` : les dialogues et messages (le texte lettre par lettre, les choix).
- `weather-panel` avec `gameMode` : l'horloge seule, sans outils ni raccourcis.

## Les cinématiques, le chargement, la pause

- **Une cinématique** ([13](13-cinematiques.md)) : les bulles au-dessus des personnages sont de petits carrés blancs au bord sombre ; le titre est en lettres dorées ; **Passer** (à maintenir : il se remplit d'or) et l'avance rapide sont des plaques ardoise et or, et remontent au-dessus d'un message.
- **Chargement** et **Pause** : en lettres dorées, avec trois points qui arrivent l'un après l'autre pendant le chargement.

## Ce qui garde le look du moteur

Le bandeau d'un test en cours, et tout ce qui s'ouvre depuis le mode Créer (éditeurs, base de données, Debug).
