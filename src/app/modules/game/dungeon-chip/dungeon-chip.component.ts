import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from "@angular/core";
import { LucideCastle, LucideClock, LucideSkull } from "@lucide/angular";
import { DungeonService } from "../shared/services/dungeon.service";

/**
 * The chip of the dungeon the team is in (design/main-view.pen, Donjons · Jeu · Étage en exploration): its name and
 * floor, when it closes, the enemies left on the floor. Only while playing.
 */
@Component({
  selector: "game-dungeon-chip",
  imports: [LucideCastle, LucideClock, LucideSkull],
  template: `
    @if (playing() && dungeon.chip(); as c) {
      <div
        class="chip"
        role="status"
        animate.enter="anim-fade-in"
        animate.leave="anim-fade-out">
        <p class="name">
          <svg lucideCastle></svg>{{ c.name }} · <b>{{ c.floor }}</b>
        </p>
        <p class="info">
          <svg lucideClock></svg>{{ c.closes }} <svg lucideSkull></svg
          >{{ c.foes }}
          {{ c.foes > 1 ? "ennemis" : "ennemi" }}
        </p>
      </div>
    }
  `,
  styles: `
    :host {
      position: absolute;
      left: calc(10px + var(--safe-left, 0px));
      top: calc(74px + var(--safe-top, 0px));
      z-index: 40;
      pointer-events: none;
    }
    /* A slate and gold plaque, like the clock over it (core/_pixel.scss) */
    .chip {
      padding: 4px 10px 6px;
      border: 3px solid #d9b45a;
      background: #1c2338;
      box-shadow:
        inset 0 0 0 2px #8a6a2c,
        0 3px 0 #0e122099;
      color: #f3ecd6;
      font:
        14px/1.35 "Pixelify Sans",
        Roboto,
        sans-serif;
    }
    p {
      display: flex;
      align-items: center;
      gap: 5px;
      margin: 0;
    }
    /* (numbers are never bold: the pixel font's bold 2 and 3 read as 8) */
    b {
      font-weight: 500;
      color: #ffe9a8;
    }
    .info {
      color: #b9c0d8;
      font-size: 13px;
    }
    svg {
      width: 13px;
      height: 13px;
      color: #d9b45a;
    }
    .info svg:last-of-type {
      margin-left: 6px;
      color: #ff9a8a;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DungeonChipComponent {
  readonly playing = input(false);
  protected readonly dungeon = inject(DungeonService);
}
