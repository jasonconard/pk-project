import { ChangeDetectionStrategy, Component, output } from "@angular/core";
import { cachedDatabase } from "../../../database-editor/shared/database-storage";
import { memberProgress } from "../../../database-editor/shared/party";
import { teamMembers } from "../../shared/model/bag";
import { memberCard } from "../../shared/model/team";

/** How many members a team holds: the free places are shown. */
const TEAM_SIZE = 4;

/**
 * The menu's Équipe page (design/main-view.pen, Menu RPG · Équipe): a card for each member — portrait, level, PV and
 * PM, how it is, what it wears — and the free places. Touching a member opens its sheet.
 */
@Component({
  selector: "game-menu-team",
  templateUrl: "./menu-team.component.html",
  styleUrl: "./menu-team.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuTeamComponent {
  /** A member was chosen (its character id). */
  readonly member = output<string>();

  protected readonly cards = this.read();
  protected readonly free = Array.from(
    { length: Math.max(0, TEAM_SIZE - this.cards.length) },
    (_, i) => i
  );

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
