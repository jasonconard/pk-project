import {
  LucideMoon,
  LucideSun,
  LucideSunrise,
  LucideSunset,
} from "@lucide/angular";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from "@angular/core";
import { DAY_TIMES, DayTime } from "../../database-editor/shared/database";
import { GameService } from "../shared/services/game.service";
import {
  dateLabel,
  gameCalendar,
  MOMENT_TITLES,
} from "../shared/model/game-calendar";

/** How long the banner stays (ms). */
const SHOWN_MS = 3200;

/**
 * The banner when a moment of the day starts (« Le soir tombe », design/main-view.pen, Temps · Jeu · Le soir tombe):
 * the moment, the date and the four moments of the day. Only while playing, not when the game starts.
 */
@Component({
  selector: "game-time-banner",
  imports: [LucideSunrise, LucideSun, LucideSunset, LucideMoon],
  template: `
    @if (shown(); as s) {
      <div
        class="banner"
        role="status"
        animate.enter="banner-in"
        animate.leave="banner-out">
        <p class="title">
          @switch (s.moment) {
            @case ("morning") {
              <svg lucideSunrise></svg>
            }
            @case ("afternoon") {
              <svg lucideSun></svg>
            }
            @case ("evening") {
              <svg lucideSunset></svg>
            }
            @default {
              <svg lucideMoon></svg>
            }
          }
          {{ s.title }}
        </p>
        <p class="date">{{ s.date }}</p>
        <p class="moments">
          @for (t of times; track t.id) {
            <span [class.on]="t.id === s.moment">{{ t.label }}</span>
          }
        </p>
      </div>
    }
  `,
  styles: `
    /* A slate band across the screen between two gold lines, like the rest of the game (core/_pixel.scss) */
    :host {
      position: absolute;
      left: 0;
      right: 0;
      top: 22%;
      z-index: 700;
      pointer-events: none;
    }
    .banner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 12px 0 14px;
      border-block: 3px solid #d9b45a;
      background: #1c2338e6;
      box-shadow:
        inset 0 2px 0 #8a6a2c,
        inset 0 -2px 0 #8a6a2c;
      color: #f3ecd6;
      font-family: "Pixelify Sans", Roboto, sans-serif;
      text-align: center;
    }
    p {
      margin: 0;
    }
    .title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 26px;
      font-weight: 700;
      color: #ffe9a8;
      svg {
        width: 22px;
        height: 22px;
        color: #d9b45a;
      }
    }
    /* (it holds the day's number: never bold) */
    .date {
      font-size: 14px;
      color: #b9c0d8;
    }
    .moments {
      display: flex;
      gap: 4px;
      padding-top: 6px;
      span {
        padding: 2px 8px 4px;
        background: #141a2c;
        font-size: 12px;
        color: #b9c0d8;
      }
      .on {
        background: #d9b45a;
        color: #0e1220;
        font-weight: 700;
      }
    }
    /* It opens from its middle line, in a few steps, and closes the same way */
    .banner-in {
      animation: in 0.4s steps(6) both;
    }
    .banner-out {
      animation: in 0.4s steps(6) reverse both;
    }
    @keyframes in {
      from {
        clip-path: inset(50% 0 50% 0);
        opacity: 0.5;
      }
      to {
        clip-path: inset(0);
        opacity: 1;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .banner-in,
      .banner-out {
        animation-duration: 1ms;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeBannerComponent {
  /** Playing on the map (not the editor, a fight, a loading). */
  readonly playing = input(false);

  private readonly gameService = inject(GameService);
  protected readonly times = DAY_TIMES;
  protected readonly shown = signal<{
    moment: DayTime;
    title: string;
    date: string;
  } | null>(null);
  private last: DayTime | null = null;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const moment = this.gameService.moment();
      const playing = this.playing();
      untracked(() => this.changed(moment, playing));
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private changed(moment: DayTime, playing: boolean): void {
    const before = this.last;
    this.last = moment;
    if (!playing || before === null || before === moment) {
      return;
    }
    const calendar = gameCalendar();
    this.shown.set({
      moment,
      title: MOMENT_TITLES[moment],
      date: dateLabel(this.gameService.date(), calendar, true),
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.shown.set(null), SHOWN_MS);
  }
}
