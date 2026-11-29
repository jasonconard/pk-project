import { DestroyRef, inject } from "@angular/core";
import { EscapeService } from "../../../core/shared/service/escape.service";
import { KeyService } from "../../../core/shared/service/key.service";
import { isTyping } from "../../../core/shared/typing";

/**
 * A menu sheet over the game takes the keyboard while it lives (call it in the component's constructor): the held
 * keys are let go (their keyup would not reach the game), Escape closes it, and the game's keys do not reach the
 * game under it.
 */
export function captureMenuKeys(close: () => void): void {
  inject(KeyService).clearKeys();
  // Capture phase: before the game, which also uses Escape
  inject(EscapeService).whileAlive(close);
  const onKeyDown = (ev: KeyboardEvent) => {
    if (!(ev.target instanceof HTMLButtonElement || isTyping(ev))) {
      ev.stopPropagation();
    }
  };
  const onKeyUp = (ev: KeyboardEvent) => ev.stopPropagation();
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);
  inject(DestroyRef).onDestroy(() => {
    window.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("keyup", onKeyUp, true);
  });
}
