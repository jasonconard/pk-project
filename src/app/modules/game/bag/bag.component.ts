import { LucideMinus, LucidePackage, LucidePlus } from "@lucide/angular";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from "@angular/core";
import { DbItem, ItemKind } from "../../database-editor/shared/database";
import { loadDatabase } from "../../database-editor/shared/database-storage";
import { memberProgress } from "../../database-editor/shared/party";
import {
  bagLines,
  canDrop,
  dropItem,
  fieldUsable,
  onWholeTeam,
  previewUse,
  teamMembers,
  useItem,
} from "../shared/model/bag";
import { playSound } from "../shared/services/sfx";

/** Why an item has no « Utiliser » button, said under its buttons. */
function useHint(item: DbItem): string {
  if (item.kind === "equipment") {
    return "S'équipe depuis le menu Équipe.";
  }
  if (item.kind === "gift") {
    return "S'offre à un habitant avec l'action Offrir.";
  }
  if (item.kind === "key") {
    return "Objet clé : il ne se jette pas.";
  }
  return item.use === "fight"
    ? "Ne s'utilise qu'en combat."
    : "S'utilise sur la carte, pas depuis le sac.";
}

/**
 * The menu's Sac page (design/main-view.pen, Menu RPG · Sac): the items carried, in four tabs by kind, and under the
 * list (beside it in landscape) the item touched — what it is, the team with what it would give each member (a
 * consumable that heals or makes one grow, outside a fight), Utiliser and Jeter (how many; never a key item).
 */
@Component({
  selector: "game-bag",
  imports: [LucideMinus, LucidePackage, LucidePlus],
  templateUrl: "./bag.component.html",
  styleUrl: "./bag.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BagComponent {
  private readonly db = loadDatabase();
  protected readonly tabs: { id: ItemKind; label: string }[] = [
    { id: "consumable", label: "Objets" },
    { id: "equipment", label: "Équipement" },
    { id: "key", label: "Clés" },
    { id: "gift", label: "Cadeaux" },
  ];
  protected readonly tab = signal<ItemKind>("consumable");
  /** The item touched (its id). */
  protected readonly selected = signal<string | null>(null);
  /** Throwing the touched item away: how many. */
  protected readonly dropping = signal(false);
  protected readonly count = signal(1);
  /** The member chosen for the item touched (its id). */
  protected readonly target = signal<string | null>(null);
  /** Changes after each use or throw (the bag and the team are read again). */
  private readonly version = signal(0);
  protected readonly notice = signal("");

  protected readonly lines = computed(() => {
    this.version();
    return bagLines(this.db, this.tab()).map(({ item, count }) => ({
      item,
      count,
      usable: fieldUsable(item),
      droppable: canDrop(item),
      hint: fieldUsable(item) ? "" : useHint(item),
    }));
  });
  /** The item touched, as its line of the list. */
  protected readonly line = computed(
    () => this.lines().find((l) => l.item.id === this.selected()) ?? null
  );
  /** The item touched when it can be used from the bag. */
  private readonly using = computed(() => {
    const line = this.line();
    return line?.usable ? line.item : null;
  });
  /** The team for the item touched: each member's bars before and after, and whether it needs it. */
  protected readonly members = computed(() => {
    this.version();
    const item = this.using();
    if (!item) {
      return [];
    }
    return teamMembers(this.db).map((c) => ({
      c,
      level: memberProgress(c).level,
      preview: previewUse(item, c, this.db),
    }));
  });
  protected readonly whole = computed(() => {
    const item = this.using();
    return !!item && onWholeTeam(item);
  });
  /** The members the item would be used on now (the chosen one, or the whole team), those it is useful to. */
  protected readonly aimed = computed(() =>
    this.members().filter(
      (m) => m.preview.useful && (this.whole() || m.c.id === this.target())
    )
  );

  protected setTab(tab: ItemKind): void {
    this.tab.set(tab);
    this.selected.set(null);
    this.dropping.set(false);
    this.notice.set("");
  }

  protected select(id: string): void {
    this.selected.set(this.selected() === id ? null : id);
    this.dropping.set(false);
    this.count.set(1);
    this.notice.set("");
    this.aimFirst();
  }

  /** The first member who needs the item touched is chosen. */
  private aimFirst(): void {
    this.target.set(this.members().find((m) => m.preview.useful)?.c.id ?? null);
  }

  protected step(delta: number, max: number): void {
    this.count.update((n) => Math.min(max, Math.max(1, n + delta)));
  }

  protected drop(item: DbItem, max: number): void {
    const count = Math.min(this.count(), max);
    dropItem(item, count);
    playSound("bip");
    this.notice.set(`Jeté : ${item.name} ×${count}`);
    this.dropping.set(false);
    this.count.set(1);
    this.version.update((v) => v + 1);
    if (!this.lines().some((l) => l.item.id === item.id)) {
      this.selected.set(null);
    }
  }

  protected use(): void {
    const item = this.using();
    const targets = this.aimed().map((m) => m.c);
    const told = item ? useItem(item, targets, this.db) : "";
    if (!item || !told) {
      playSound("error");
      return;
    }
    playSound("heal");
    this.notice.set(told);
    this.version.update((v) => v + 1);
    if (!this.line()) {
      // (the last one was used)
      this.selected.set(null);
      return;
    }
    if (this.aimed().length === 0) {
      this.aimFirst();
    }
  }

  /** The bar's filled part, in %. */
  protected percent(value: number, max: number): number {
    return max > 0 ? Math.min(100, (100 * value) / max) : 0;
  }
}
