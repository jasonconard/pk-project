import {
  LucideArrowLeft,
  LucideCircleOff,
  LucidePackage,
  LucidePlus,
} from "@lucide/angular";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { EscapeService } from "../../../../core/shared/service/escape.service";
import { EquipSlot } from "../../../database-editor/shared/database";
import { loadDatabase } from "../../../database-editor/shared/database-storage";
import { equip } from "../../../database-editor/shared/party";
import { teamMembers } from "../../shared/model/bag";
import {
  EquipChoice,
  equipChoices,
  itemBrings,
  memberCard,
  memberSheet,
} from "../../shared/model/team";
import { playSound } from "../../shared/services/sfx";

/**
 * A member's sheet, in the menu's Équipe page (design/main-view.pen, Menu Équipe, in the menu's slate and gold): who
 * it is, its bars and experience, its stats, what it wears, its levels in elements and weapon types, the skills it
 * knows. A slot touched lists in its place what the bag holds for it, with what each item changes; Équiper wears it.
 * Escape (or ← Équipe) goes back to the team.
 */
@Component({
  selector: "game-menu-member",
  imports: [LucideArrowLeft, LucideCircleOff, LucidePackage, LucidePlus],
  templateUrl: "./menu-member.component.html",
  styleUrl: "./menu-member.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuMemberComponent {
  /** The member shown (its character id). */
  readonly id = input.required<string>();
  /** Back to the team's cards. */
  readonly back = output<void>();

  private readonly db = loadDatabase();
  /** The slot being changed. */
  protected readonly slot = signal<EquipSlot | null>(null);
  /** The item touched in the slot's list (its id, "" for « take off »). */
  protected readonly picked = signal<string | null>(null);
  /** Changes after each change of equipment (the bag and the member are read again). */
  private readonly version = signal(0);
  protected readonly notice = signal("");

  protected readonly card = computed(() => {
    this.version();
    const c = teamMembers(this.db).find((m) => m.id === this.id());
    return c ? memberCard(c, this.db) : null;
  });
  protected readonly sheet = computed(() => {
    this.version();
    const card = this.card();
    return card ? memberSheet(card.c, this.db) : null;
  });
  /** The slot being changed, as the member wears it. */
  protected readonly worn = computed(() =>
    this.card()?.slots.find((s) => s.slot === this.slot())
  );
  protected readonly choices = computed(() => {
    this.version();
    const card = this.card();
    const slot = this.slot();
    return card && slot ? equipChoices(card.c, slot, this.db) : [];
  });

  constructor() {
    // (registered after the menu: Escape leaves the slot's list, then the sheet, before the menu itself)
    inject(EscapeService).whileAlive(() => this.leave());
  }

  /** One step back: the slot's list → the sheet → the team. */
  protected leave(): void {
    if (this.slot()) {
      this.slot.set(null);
    } else {
      this.back.emit();
    }
  }

  protected openSlot(slot: EquipSlot): void {
    this.slot.set(slot);
    this.picked.set(null);
    this.notice.set("");
  }

  protected pick(choice: EquipChoice): void {
    const id = choice.item?.id ?? "";
    this.picked.set(this.picked() === id ? null : id);
  }

  protected brings(choice: EquipChoice): string {
    return choice.item ? itemBrings(choice.item, this.db) : "";
  }

  /** Wears the item (none: takes off what is worn), then back to the sheet. */
  protected wear(choice: EquipChoice): void {
    const card = this.card();
    const slot = this.slot();
    if (!card || !slot || !equip(card.c, slot, choice.item?.id ?? null)) {
      playSound("error");
      this.notice.set(
        "Le sac est plein de cet objet : impossible de l'y ranger."
      );
      return;
    }
    playSound("item");
    const label = this.worn()?.label ?? "Objet";
    this.version.update((v) => v + 1);
    this.notice.set(
      choice.item
        ? `${card.c.name} porte ${choice.item.name}`
        : `${label} retiré`
    );
    this.slot.set(null);
  }

  protected signed(n: number): string {
    return n < 0 ? `−${-n}` : `+${n}`;
  }
}
