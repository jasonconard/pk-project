import {
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { KeyService } from "../shared/service/key.service";
import { KeyCode, PressedKey } from "../shared/model/PressedKey";
import { SequenceService } from "../../modules/game/shared/services/sequence.service";

/** A letter every so many milliseconds. */
const LETTER_MS = 22;

/**
 * A message or a line of dialogue of the game, at the bottom of the screen, in the game's slate and gold: the
 * speaker's portrait and name (on a gold label), the text written letter by letter, a blinking mark when it can be
 * passed, and the choices on its right once it is all written. A touch or a key first shows the whole text, then
 * passes it; the arrows and the action key pick a choice.
 */
@Component({
  selector: "core-message",
  templateUrl: "./message.component.html",
  styleUrl: "./message.component.scss",
})
export class MessageComponent {
  private readonly sequenceService = inject(SequenceService);
  private readonly keyService = inject(KeyService);

  protected readonly message = this.sequenceService.message;
  /** How many letters are written so far. */
  private readonly written = signal(0);
  protected readonly text = computed(() =>
    (this.message()?.text ?? "").slice(0, this.written())
  );
  /** The whole text is written. */
  protected readonly done = computed(
    () => this.written() >= (this.message()?.text ?? "").length
  );
  /** The choices come once the question is written. */
  protected readonly choices = computed(() =>
    this.done() ? (this.message()?.choices ?? []) : []
  );
  protected readonly choiceId = linkedSignal<number>(() =>
    this.choices().length > 0 ? 0 : -1
  );

  constructor() {
    this.keyService.pressedState
      .pipe(takeUntilDestroyed())
      .subscribe((keys) => this.onKeysPressed(keys));
    // A new message: its letters come one by one (all at once when animations are reduced)
    effect((onCleanup) => {
      const length = this.message()?.text.length ?? 0;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.written.set(still ? length : 0);
      if (still || length === 0) {
        return;
      }
      const timer = setInterval(() => {
        this.written.update((n) => n + 1);
        if (this.written() >= length) {
          clearInterval(timer);
        }
      }, LETTER_MS);
      onCleanup(() => clearInterval(timer));
    });
  }

  private onKeysPressed(keys: PressedKey[]): void {
    if (keys.length === 0 || !this.message()) {
      return;
    }
    if (!this.done()) {
      // (a key while it is being written: the whole text at once)
      this.keyService.clearPressedKey();
      this.finishWriting();
      return;
    }
    const choices = this.choices();
    if (choices.length === 0) {
      this.keyService.clearPressedKey();
      this.closeMessage();
      return;
    }

    const codes = this.keyService.pressedCodes;
    if (codes.includes(KeyCode.confirm)) {
      this.setChoice(choices[this.choiceId()].key);
    } else if (codes.includes(KeyCode.up) && this.choiceId() > 0) {
      this.choiceId.update((id) => id - 1);
    } else if (
      codes.includes(KeyCode.down) &&
      this.choiceId() < choices.length - 1
    ) {
      this.choiceId.update((id) => id + 1);
    }
    this.keyService.clearPressedKey();
  }

  private finishWriting(): void {
    this.written.set(this.message()?.text.length ?? 0);
  }

  protected selectChoice(event: Event, index: number): void {
    event.stopPropagation();
    this.choiceId.set(index);
  }

  protected confirmChoice(event: Event, key: string): void {
    event.stopPropagation();
    this.setChoice(key);
  }

  private setChoice(key: string): void {
    this.sequenceService.closeMessage(key);
  }

  /** A touch on the screen: the whole text first, then the message is passed (not while a choice is asked). */
  protected closeMessage(): void {
    const message = this.message();
    if (!message) {
      return;
    }
    if (!this.done()) {
      this.finishWriting();
      return;
    }
    if ((message.choices ?? []).length > 0) {
      return;
    }
    this.sequenceService.closeMessage();
  }
}
