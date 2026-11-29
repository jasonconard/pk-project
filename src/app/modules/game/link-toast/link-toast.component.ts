import { LucideArrowRight, LucideHeart, LucideSparkles } from "@lucide/angular";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from "@angular/core";
import { SequenceService } from "../shared/services/sequence.service";
import { LinkGain } from "../../database-editor/shared/links";

const SHOWN_MS = 3800;

/**
 * « Lien avec Bernard · Niv. 3 → 4 » (design/main-view.pen, Liens · Jeu · Le lien monte): shown a moment when an
 * event gives points to a social link, with what the new level brings.
 */
@Component({
  selector: "game-link-toast",
  imports: [LucideArrowRight, LucideHeart, LucideSparkles],
  template: `
    @if (gain(); as g) {
      <div
        class="card"
        role="status"
        animate.enter="toast-in"
        animate.leave="toast-out">
        <div class="head">
          @if (g.portrait) {
            <img
              [src]="g.portrait"
              alt="" />
          }
          <div class="texts">
            <b>Lien avec {{ g.name }}</b>
            <span class="levels">
              <svg lucideHeart></svg>
              @if (g.after !== g.before) {
                Niv. {{ g.before }} <svg lucideArrowRight></svg>
                <strong>Niv. {{ g.after }}</strong>
              } @else {
                Niv. {{ g.after }}
              }
            </span>
          </div>
        </div>
        <div class="bar">
          <i [style.width.%]="g.next ? (100 * g.into) / g.next : 100"></i>
        </div>
        <small
          >{{ g.points > 0 ? "+" : "" }}{{ g.points }} points
          @if (g.next) {
            · {{ g.into }} / {{ g.next }} vers le niveau {{ g.after + 1 }}
          } @else {
            · niveau maximum
          }
        </small>
        @if (g.gained) {
          <p class="gained">
            <svg lucideSparkles></svg> Nouveau : {{ g.gained }}
          </p>
        }
      </div>
    }
  `,
  styles: `
    /* A slate and gold card, like the rest of the game (core/_pixel.scss); the link's own colour is its pink */
    :host {
      position: absolute;
      left: 50%;
      bottom: 22%;
      z-index: 720;
      width: min(340px, calc(100vw - 40px));
      transform: translateX(-50%);
      pointer-events: none;
    }
    .card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px 12px;
      border: 3px solid #d9b45a;
      background: #1c2338;
      box-shadow:
        inset 0 0 0 2px #8a6a2c,
        0 3px 0 #0e122099;
      color: #f3ecd6;
      font-family: "Pixelify Sans", Roboto, sans-serif;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 12px;
      img {
        width: 52px;
        height: 52px;
        border: 2px solid #8a6a2c;
        object-fit: cover;
        image-rendering: pixelated;
      }
    }
    .texts {
      display: flex;
      flex-direction: column;
      gap: 2px;
      b {
        font-size: 17px;
        font-weight: 700;
      }
    }
    /* (numbers are never bold: the pixel font's bold 2 and 3 read as 8) */
    .levels {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 14px;
      color: #b9c0d8;
      svg {
        width: 13px;
        height: 13px;
      }
      svg:first-child {
        color: #ff7a90;
        fill: #ff7a90;
      }
      strong {
        color: #ffe9a8;
        font-size: 16px;
        font-weight: 500;
        animation: level 0.5s steps(2, jump-none) 4;
      }
    }
    .bar {
      height: 8px;
      overflow: hidden;
      background: #0e1220;
      i {
        display: block;
        height: 100%;
        background: #ff7a90;
        transition: width 0.8s steps(8);
      }
    }
    small {
      font-size: 13px;
      color: #b9c0d8;
    }
    .gained {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      padding: 6px 10px 8px;
      background: #141a2c;
      box-shadow: inset 3px 0 0 #d9b45a;
      color: #ffe9a8;
      font-size: 14px;
      svg {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
      }
    }
    .toast-in {
      animation: toast 0.25s steps(4);
    }
    .toast-out {
      animation: toast 0.3s steps(4) reverse;
    }
    @keyframes toast {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
    @keyframes level {
      50% {
        color: #fff;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .toast-in,
      .toast-out,
      .levels strong {
        animation-duration: 1ms;
        animation-iteration-count: 1;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkToastComponent {
  protected readonly gain = signal<LinkGain | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    const sub = inject(SequenceService).link$.subscribe((gain) => {
      this.gain.set(gain);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.gain.set(null), SHOWN_MS);
    });
    inject(DestroyRef).onDestroy(() => {
      sub.unsubscribe();
      clearTimeout(this.timer);
    });
  }
}
