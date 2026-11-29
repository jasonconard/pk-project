# Le menu Équipe

La rubrique **Équipe** du menu du jeu ([26](26-menu-et-debug.md)) montre les membres de l'équipe, leur fiche, et permet de changer leur équipement. C'est la page sur laquelle le menu s'ouvre, en ardoise et or comme le reste. Maquette : `design/main-view.pen` (Menu RPG · Équipe).

(Pour l'équipe qui marche derrière le joueur sur la carte, voir [L'équipe qui suit](18-equipe.md).)

## L'équipe

Une carte par membre : son portrait, son niveau, comment il va (« En forme », ses états, « K.-O. »), ses barres de **PV** et de **PM**, et les images de ce qu'il porte. Les places libres de l'équipe sont montrées après. Toucher un membre montre sa fiche à la place des cartes.

## La fiche d'un membre

La fiche défile. **← Équipe** en haut, ou Échap, ramène aux cartes. En paysage et sur ordinateur, la fiche est sur deux colonnes : le membre, ses stats et son équipement à gauche, ce qu'il a appris à droite.

- **PV, PM et expérience**, avec ce qu'il manque avant le niveau suivant (« encore 340 »).
- **Stats** : Force, Magie, Endurance, Agilité, Chance. Sous une stat, ce que l'équipement lui ajoute (en vert) ou lui enlève (en rouge).
- **Équipement** : les trois places, Arme, Armure et Accessoire, avec ce que l'objet porté apporte (bonus de stats, résistances, élément qui progresse plus vite). Toucher une place permet de la changer.
- **Éléments et armes** : le niveau du membre dans chaque élément et type d'arme où il a commencé à progresser, avec une barre vers le niveau suivant.
- **Compétences** : celles qu'il connaît, avec leur coût en PM.

## Changer un équipement

Toucher une place montre, à la place de l'équipement, les objets du **sac** qui vont dans cette place et que ce membre peut porter. La flèche, ou Échap, revient à l'équipement.

- À droite de chaque objet, ce qu'il change par rapport à l'objet porté : en vert c'est mieux, en rouge c'est moins bien (« Magie +6 », « Force −1 »).
- Toucher un objet, puis **Équiper** : le membre le porte, et l'objet qu'il portait retourne dans le sac.
- **Retirer** vide la place et remet l'objet dans le sac.
- Un objet réservé à d'autres personnages (« Qui peut le porter » dans sa fiche) n'est pas listé.
- Si les PV ou les PM dépassent leur nouveau maximum, ils y sont ramenés.

L'équipement porté fait partie de la partie : il est gardé dans les sauvegardes, et compté en combat. Au début d'une partie, chaque membre porte l'équipement de départ de sa fiche (Base de données → Personnages). Une [simulation de combat](10-base-de-donnees.md) utilise toujours l'équipement de départ.

## Dans le code

- `game/game-menu/menu-team/` : la page Équipe (les cartes). `game/game-menu/menu-member/` : la fiche d'un membre et le changement d'équipement.
- `game/shared/model/team.ts` : la carte d'un membre (`memberCard`), sa fiche (`memberSheet`), les choix d'une place (`equipChoices`).
- `party.ts` : `MemberProgress.equipment` (ce qui est porté dans la partie), `asWorn` (le personnage avec cet équipement), `equip` (échange avec le sac).
