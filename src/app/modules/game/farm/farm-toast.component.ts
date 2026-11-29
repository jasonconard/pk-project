import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/** « +2 Lunelle » at the top of the screen after a harvest (design/main-view.pen, Cultures · Récolter). */
@Component({
  selector: "game-farm-toast",
  template: `
    <div
      class="toast"
      role="status"
      animate.enter="toast-in">
      @if (pic()) {
        <img
          [src]="pic()"
          alt="" />
      }
      <span>
        <b>{{ text() }}</b>
        <small>Dans le sac</small>
      </span>
    </div>
  `,
  styles: `
    /* A slate and gold plaque, like the rest of the game (core/_pixel.scss) */
    .toast {
      position: fixed;
      top: calc(76px + var(--safe-top, 0px));
      left: 50%;
      translate: -50% 0;
      z-index: 950;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 6px 14px 8px 8px;
      border: 3px solid #d9b45a;
      background: #1c2338;
      box-shadow:
        inset 0 0 0 2px #8a6a2c,
        0 3px 0 #0e122099;
      color: #f3ecd6;
      font-family: "Pixelify Sans", Roboto, sans-serif;
      white-space: nowrap;
      pointer-events: none;
    }

    img {
      width: 36px;
      height: 36px;
      image-rendering: pixelated;
    }

    span {
      display: flex;
      flex-direction: column;
    }

    /* (it may hold a number: never bold) */
    b {
      font-size: 17px;
      font-weight: 500;
      color: #5fd68a;
    }

    small {
      font-size: 12px;
      color: #b9c0d8;
    }

    .toast-in {
      animation: toast-in 200ms steps(4);
    }

    @keyframes toast-in {
      from {
        opacity: 0;
        translate: -50% -12px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .toast-in {
        animation-duration: 1ms;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FarmToastComponent {
  readonly text = input.required<string>();
  readonly pic = input<string>();
}
