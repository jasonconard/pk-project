import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from "@angular/core";
import { drawMiniMap } from "../shared/model/dungeon-map";
import { DungeonMapService } from "../shared/services/dungeon-map.service";

/** The mini-map's side on the screen (css px), and a cell's. */
const SIDE = 110;
const CELL = 6;

/**
 * The dungeon's mini-map, in the top right corner while playing (design/main-view.pen, Mini-carte): the ways seen
 * around the player (an orange arrow, the map stays centered on it), the exits and chests seen. Touched: Menu →
 * Carte, the explored map in large.
 */
@Component({
  selector: "game-dungeon-map",
  template: `
    @if (playing() && dungeonMap.view()) {
      <button
        type="button"
        aria-label="Ouvrir la carte du donjon"
        animate.enter="anim-fade-in"
        animate.leave="anim-fade-out"
        (click)="opened.emit()">
        <canvas #canvas></canvas>
      </button>
    }
  `,
  styles: `
    :host {
      position: absolute;
      right: calc(10px + var(--safe-right, 0px));
      top: calc(74px + var(--safe-top, 0px));
      z-index: 40;
    }
    button {
      display: block;
      width: 110px;
      height: 110px;
      padding: 0;
      overflow: hidden;
      /* (a slate and gold frame, like the clock and the dungeon's plaque) */
      border: 3px solid #d9b45a;
      background: #0e1220e6;
      box-shadow:
        inset 0 0 0 2px #8a6a2c,
        0 3px 0 #0e122099;
      cursor: pointer;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DungeonMapComponent {
  readonly playing = input(false);
  readonly opened = output<void>();
  protected readonly dungeonMap = inject(DungeonMapService);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>("canvas");

  constructor() {
    effect(() => {
      const view = this.dungeonMap.view();
      const canvas = this.canvas()?.nativeElement;
      if (!view || !canvas) {
        return;
      }
      const ratio = Math.max(1, Math.round(window.devicePixelRatio || 1));
      if (canvas.width !== SIDE * ratio) {
        canvas.width = SIDE * ratio;
        canvas.height = SIDE * ratio;
      }
      drawMiniMap(canvas, view, {
        unit: CELL * ratio,
        center: view.player,
        tones: ["stairs", "door", "save", "exit", "chest"],
        player: true,
      });
    });
  }
}
