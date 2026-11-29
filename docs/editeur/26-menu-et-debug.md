# Le menu du jeu, les Paramètres et le Debug

Le jeu et le moteur sont séparés. En jouant, on ne voit que des écrans de joueur. Tous les outils (météo, tests, projet) sont du côté du moteur, dans le mode **Créer**.

## L'écran de jeu

- **L'horloge**, en haut à gauche : la date, le moment, l'heure, la température. Elle se lit, elle ne se touche pas : en jeu, on ne change ni la météo ni l'heure. La météo vient de la carte, du donjon, du calendrier et des événements.
- **Menu** (ou Échap) : le menu du jeu.
- **Créer** (ou B) : la porte du moteur, l'éditeur de cartes.

## Le menu du jeu

Sept entrées, rien d'autre :

| Entrée | Ce qu'elle ouvre |
|---|---|
| **Équipe** | la fiche de chaque membre et son équipement ([24](24-menu-equipe.md)) |
| **Sac** | les objets portés ([23](23-sac.md)) |
| **Liens** | les liens noués et ce qu'ils apportent |
| **Agenda** | le calendrier et les jours à venir |
| **Carte** | le plan du lieu ([25](25-carte.md)) |
| **Sauver** | les parties sauvegardées |
| **Paramètres** | les réglages du joueur, ci-dessous |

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
| **Paramètres du jeu** | la même fenêtre que Menu → Paramètres |
| **L'équipe me suit** | les autres membres marchent derrière le héros, ou non ([18](18-equipe.md)) |
| **Console de diagnostic** | images par seconde et détails du rendu, sous la barre |
| **Projet de jeu** | exporter, importer, tout remettre à zéro ([05](05-sauvegarde-export.md)) |
| **Mode test** | essayer une scène sans jouer depuis le début ([14](14-mode-test.md)) |
| **Simuler un combat** | un groupe, une carte, une équipe choisie ([10](10-base-de-donnees.md)) |
| **Essayer un donjon** | entrer tout de suite à l'étage choisi ([12](12-donjons.md)) |
| **Test des variables** | voir et changer leur valeur ([08](08-variables.md)) |

**L'ambiance** (météo, heure, vent, nuages) se règle aussi en mode Créer, avec son bouton dans la barre. Les raccourcis M, H, W, N et V ne font plus rien en jeu.

## Dans le code

- `game/game-menu/` : le menu du jeu (7 entrées). `game/game-settings/` : Paramètres. `game/debug-panel/` : le Debug.
- `game/shared/_menu-sheet.scss` : la feuille commune aux trois ; `game/shared/menu-keys.ts` : le clavier pris par une feuille ouverte.
- `weather-panel` avec `gameMode` : l'horloge seule, sans outils ni raccourcis.

## À venir

Les écrans du jeu passeront en pixel art, comme l'interface de combat : l'écran de jeu et le menu d'abord, puis chaque fenêtre.
