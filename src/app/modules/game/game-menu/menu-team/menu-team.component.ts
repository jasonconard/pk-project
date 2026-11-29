import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { cachedDatabase } from "../../../database-editor/shared/database-storage";
import { memberProgress } from "../../../database-editor/shared/party";
import { teamMembers } from "../../shared/model/bag";
import { memberCard } from "../../shared/model/team";
import { MenuMemberComponent } from "../menu-member/menu-member.component";

/** How many members a team holds: the free places are shown. */
const TEAM_SIZE = 4;

/**
 * The menu's Équipe page (design/main-view.pen, Menu RPG · Équipe): a card for each member — portrait, level, PV and
 * PM, how it is, what it wears — and the free places. Touching a member shows its sheet in the cards' place
 * (menu-member), the cards are read again when it comes back (its equipment may have changed).
 */
@Component({
  selector: "game-menu-team",
  imports: [MenuMemberComponent],
  templateUrl: "./menu-team.component.html",
  styleUrl: "./menu-team.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuTeamComponent {
  /** The member whose sheet is shown (its character id; none: the cards). */
  protected readonly member = signal<string | null>(null);
  protected readonly cards = signal(this.read());

  protected free(): number[] {
    return Array.from(
      { length: Math.max(0, TEAM_SIZE - this.cards().length) },
      (_, i) => i
    );
  }

  /** Back from a member's sheet. */
  protected backToTeam(): void {
    this.cards.set(this.read());
    this.member.set(null);
  }

  private read() {
    const db = cachedDatabase();
    return teamMembers(db).map((c) => {
      const card = memberCard(c, db);
      const states = memberProgress(c)
        .states.map((id) => db.states.find((s) => s.id === id)?.name)
        .filter(Boolean);
      return {
        ...card,
        hpPercent: card.hpMax ? (100 * card.hp) / card.hpMax : 0,
        mpPercent: card.mpMax ? (100 * card.mp) / card.mpMax : 0,
        down: card.hp <= 0,
        states: states.join(", "),
        worn: card.slots.filter((s) => s.item?.icon),
      };
    });
  }
}
