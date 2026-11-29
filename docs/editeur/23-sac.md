# Le sac

Le sac montre les objets que l'équipe porte. C'est la rubrique **Sac** du menu du jeu ([26](26-menu-et-debug.md)), en ardoise et or comme le reste du menu. Maquette : `design/main-view.pen` (Menu RPG · Sac).

## La page

- Quatre onglets, un par sorte d'objet : **Objets** (les consommables), **Équipement**, **Clés** (les objets clés) et **Cadeaux**.
- La liste : l'image de chaque objet, son nom et combien on en a.
- Toucher un objet le montre **sous la liste** (à côté, en paysage et sur ordinateur) : son image, son nom, sa description, puis ce qu'on peut en faire.
- L'argent est en haut du menu, à côté de la date.

## Utiliser un objet

Un consommable réglé sur « Hors combat » ou « Les deux » dans sa fiche, qui vise l'équipe et qui soigne ou fait progresser, montre l'équipe dès qu'on le touche.

- Chaque membre a ses barres de PV et de PM.
- La partie claire d'une barre, qui clignote doucement, et « 60 → 115 » montrent ce que l'objet rendrait à ce membre.
- Un membre qui n'en a pas besoin est grisé, avec la raison : « PV au maximum », « Rien à guérir »…
- Le premier membre qui en a besoin est choisi d'office. On en touche un autre si on veut, puis **Utiliser sur …**. Un objet réglé sur « Toute l'équipe » sert à tous ceux qui en ont besoin d'un coup.
- Ce qui s'est passé s'écrit sous la page (« Hugo : +55 PV »). Quand il n'en reste plus, l'objet quitte la liste.

Ce que font les effets hors combat :

| Effet de la fiche | Dans le sac |
|---|---|
| Soin (PV ou PM) | Rend puissance ÷ 10 × la Magie du membre soigné, sans hasard |
| Guérir un état | Enlève cet état au membre |
| Stat pour toujours | Monte la stat du membre pour toute la partie (gardé dans la sauvegarde) |
| Expérience d'élément ou d'arme | Donne les points au membre, selon son affinité ; rien s'il ne progresse jamais dans cet élément |

Les autres effets (dégâts, donner un état, bonus de quelques tours) ne servent qu'en combat.

Un objet sans bouton Utiliser dit pourquoi : il ne s'utilise qu'en combat, il s'utilise sur la carte (les graines), il s'équipe depuis le [menu Équipe](24-menu-equipe.md), ou il s'offre à un habitant.

## Jeter un objet

**Jeter** ouvre un compteur (− et +) et le bouton rouge **Jeter N** ; le cadre de l'objet devient rouge. **Annuler** referme sans rien jeter. Un objet jeté est perdu. Les objets clés ne se jettent jamais.

## Dans le code

- `game/bag/` : la page du menu.
- `game/shared/model/bag.ts` : les objets portés par sorte, ce qu'un objet ferait à un membre (`previewUse`), l'utiliser (`useItem`), jeter (`dropItem`).
- `game/shared/_item-sheet.scss` : l'apparence de la boutique et du menu Équipe (le sac a son propre style, en pixel art).
- Les stats montées pour toujours sont dans `MemberProgress.statUps` (`party.ts`), ajoutées par `characterStats`.
