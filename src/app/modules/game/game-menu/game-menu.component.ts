import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from "@angular/core";
import { currentParty } from "../../database-editor/shared/party";
import { AgendaComponent } from "../agenda/agenda.component";
import { BagComponent } from "../bag/bag.component";
import { MapPlanComponent } from "../map-plan/map-plan.component";
import { MapHelper } from "../shared/model/MapHelper";
import { LinksComponent } from "../links/links.component";
import { GameSettingsComponent } from "../game-settings/game-settings.component";
import { captureMenuKeys } from "../shared/menu-keys";
import { MenuTeamComponent } from "./menu-team/menu-team.component";

/** A rubric of the menu. */
export type MenuAction =
  "team" | "bag" | "links" | "agenda" | "plan" | "saves" | "settings";

interface Rubric {
  action: MenuAction;
  label: string;
  /** Its picture (assets/game/ui/, drawn with PixelLab). */
  icon: string;
  /** The line of help at the bottom of its page. */
  hint: string;
}

const RUBRICS: Rubric[] = [
  {
    action: "team",
    label: "Équipe",
    icon: "team",
    hint: "Toucher un membre : sa fiche",
  },
  {
    action: "bag",
    label: "Sac",
    icon: "bag",
    hint: "Toucher un objet pour l'utiliser",
  },
  {
    action: "links",
    label: "Liens",
    icon: "links",
    hint: "Les liens noués, le plus fort d'abord",
  },
  {
    action: "agenda",
    label: "Agenda",
    icon: "agenda",
    hint: "Le mois, la journée, les jours à venir",
  },
  {
    action: "plan",
    label: "Carte",
    icon: "map",
    hint: "Glisser le plan pour le déplacer",
  },
  { action: "saves", label: "Sauver", icon: "save", hint: "" },
  {
    action: "settings",
    label: "Paramètres",
    icon: "settings",
    hint: "Réglages propres à cet appareil",
  },
];

/** The rubrics that are a page of the menu; the others still open their own window (until they are redrawn). */
const PAGES = new Set<MenuAction>([
  "team",
  "bag",
  "links",
  "agenda",
  "plan",
  "settings",
]);

/**
 * The game's menu (the Menu button, or Escape), like an RPG's (design/main-view.pen, Menu RPG): the whole screen, in
 * the fight's slate and gold. At the top the seven rubrics as pictures, the open one framed in gold with its name on
 * a gold label, the money and the date; the rubric's page under them, sliding in from the side it comes from; a line
 * of help and Retour at the bottom. Left / right arrows change the rubric. Nothing of the engine is here.
 */
@Component({
  selector: "game-menu",
  imports: [
    AgendaComponent,
    BagComponent,
    GameSettingsComponent,
    LinksComponent,
    MapPlanComponent,
    MenuTeamComponent,
  ],
  templateUrl: "./game-menu.component.html",
  styleUrl: "./game-menu.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameMenuComponent {
  /** The rubric it opens on. */
  readonly start = input<MenuAction>("team");
  /** « Lun. 1er printemps » and « Matin ». */
  readonly dateText = input("");
  readonly momentText = input("");
  /** The map the player is on, for the plan. */
  readonly mapHelper = input<MapHelper | null>();
  /** Installed version (package.json), for the settings. */
  readonly version = input.required<string>();

  readonly closed = output<void>();
  /** A rubric that has its own window was chosen. */
  readonly opened = output<MenuAction>();
  /** A member of the team was chosen: its sheet. */
  readonly member = output<string>();
  readonly releaseNotes = output<void>();

  protected readonly rubrics = RUBRICS;
  protected readonly rubric = linkedSignal(() => this.start());
  protected readonly current = computed(
    () => RUBRICS.find((r) => r.action === this.rubric()) ?? RUBRICS[0]
  );
  /** The page comes from the right (a rubric further in the bar) or from the left. */
  protected readonly back = signal(false);
  protected readonly money = currentParty().money;

  constructor() {
    captureMenuKeys(() => this.closed.emit());
    // Left / right: the rubric before / after (not while a slider has the keys)
    const onKeyDown = (ev: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
      if (!step || ev.target instanceof HTMLInputElement) {
        return;
      }
      const pages = RUBRICS.filter((r) => PAGES.has(r.action));
      const at = pages.findIndex((r) => r.action === this.rubric());
      const next = pages[at + step];
      if (next) {
        this.pick(next.action);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    inject(DestroyRef).onDestroy(() =>
      window.removeEventListener("keydown", onKeyDown, true)
    );
  }

  /** A rubric of the bar: its page slides in, or its own window opens. */
  protected pick(action: MenuAction): void {
    if (!PAGES.has(action)) {
      this.opened.emit(action);
      return;
    }
    const order = (a: MenuAction) => RUBRICS.findIndex((r) => r.action === a);
    this.back.set(order(action) < order(this.rubric()));
    this.rubric.set(action);
  }
}
