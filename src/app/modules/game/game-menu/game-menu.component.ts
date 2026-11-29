import { ChangeDetectionStrategy, Component, output } from "@angular/core";
import {
  LucideBackpack,
  LucideCalendarDays,
  LucideDynamicIcon,
  LucideHeartHandshake,
  LucideIcon,
  LucideMap,
  LucideSave,
  LucideSettings,
  LucideUsers,
  LucideX,
} from "@lucide/angular";
import { captureMenuKeys } from "../shared/menu-keys";

/** What a menu entry opens. */
export type MenuAction =
  "team" | "bag" | "links" | "agenda" | "plan" | "saves" | "settings";

interface MenuEntry {
  icon: LucideIcon;
  label: string;
  /** What it is, for the tooltip. */
  hint: string;
  action: MenuAction;
}

const ENTRIES: MenuEntry[] = [
  {
    icon: LucideUsers,
    label: "Équipe",
    hint: "La fiche de chaque membre et son équipement",
    action: "team",
  },
  {
    icon: LucideBackpack,
    label: "Sac",
    hint: "Les objets portés",
    action: "bag",
  },
  {
    icon: LucideHeartHandshake,
    label: "Liens",
    hint: "Les liens noués et ce qu'ils apportent",
    action: "links",
  },
  {
    icon: LucideCalendarDays,
    label: "Agenda",
    hint: "Le calendrier et les jours à venir",
    action: "agenda",
  },
  {
    icon: LucideMap,
    label: "Carte",
    hint: "Le plan du lieu",
    action: "plan",
  },
  {
    icon: LucideSave,
    label: "Sauver",
    hint: "Les parties sauvegardées",
    action: "saves",
  },
  {
    icon: LucideSettings,
    label: "Paramètres",
    hint: "Plein écran, son, qualité graphique, nouveautés",
    action: "settings",
  },
];

/**
 * The game's menu (the Menu button, or Escape): the player's seven entries, nothing of the engine. Each one closes
 * the menu and opens its window (see game.component). A sheet from the bottom on phones in portrait, a panel on the
 * right otherwise.
 */
@Component({
  selector: "game-menu",
  imports: [LucideDynamicIcon, LucideX],
  templateUrl: "./game-menu.component.html",
  styleUrl: "./game-menu.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameMenuComponent {
  readonly closed = output<void>();
  /** An entry was chosen. */
  readonly opened = output<MenuAction>();

  protected readonly entries = ENTRIES;

  constructor() {
    captureMenuKeys(() => this.closed.emit());
  }
}
