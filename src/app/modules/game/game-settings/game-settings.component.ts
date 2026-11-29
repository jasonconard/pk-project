import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import {
  LucideChevronDown,
  LucideChevronRight,
  LucideGauge,
  LucideMaximize,
  LucideMinimize,
  LucideMusic,
  LucideSparkles,
  LucideVolume2,
  LucideVolumeX,
  LucideX,
} from "@lucide/angular";
import {
  hapticsEnabled,
  hapticsSupported,
  setHapticsEnabled,
} from "../../../core/shared/haptics";
import { CoreService } from "../../../core/shared/service/core.service";
import { captureMenuKeys } from "../shared/menu-keys";
import { QUALITY_CHOICES, QualityMode } from "../shared/model/Quality";
import { GameService } from "../shared/services/game.service";

/**
 * The game's settings (Menu → Paramètres): full screen, the sounds' and the music's volume, the graphics quality
 * (with the retro rendering, the camera's glide, the vibrations), what's new. A sheet from the bottom on phones in
 * portrait, a panel on the right otherwise.
 */
@Component({
  selector: "game-settings",
  imports: [
    LucideChevronDown,
    LucideChevronRight,
    LucideGauge,
    LucideMaximize,
    LucideMinimize,
    LucideMusic,
    LucideSparkles,
    LucideVolume2,
    LucideVolumeX,
    LucideX,
  ],
  templateUrl: "./game-settings.component.html",
  styleUrl: "./game-settings.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameSettingsComponent {
  private readonly gameService = inject(GameService);
  private readonly coreService = inject(CoreService);

  /** Installed version (package.json). */
  readonly version = input.required<string>();
  readonly closed = output<void>();
  /** What's new: the settings close, the notes open. */
  readonly releaseNotes = output<void>();

  protected readonly hud = this.gameService.hud;
  protected readonly fullScreened = this.coreService.fullScreened;
  protected readonly fullScreenSupported = this.coreService.fullScreenSupported;
  protected readonly soundVolume = this.gameService.soundVolume;
  protected readonly soundMuted = this.gameService.soundMuted;
  protected readonly musicVolume = this.gameService.musicVolume;
  protected readonly soundPercent = computed(() =>
    Math.round(this.soundVolume() * 100)
  );
  protected readonly musicPercent = computed(() =>
    Math.round(this.musicVolume() * 100)
  );
  protected readonly quality = this.gameService.quality;
  protected readonly retro = this.gameService.retro;
  protected readonly smoothCamera = this.gameService.smoothCamera;
  protected readonly qualityChoices = QUALITY_CHOICES;
  protected readonly qualityLabel = computed(
    () => QUALITY_CHOICES.find((q) => q.mode === this.quality())?.label ?? ""
  );
  /** The graphics settings are unfolded. */
  protected readonly qualityOpen = signal(false);
  protected readonly hapticsSupported = hapticsSupported;
  protected readonly hapticsEnabled = hapticsEnabled;

  constructor() {
    captureMenuKeys(() => this.closed.emit());
  }

  protected toggleFullScreen(): void {
    this.coreService.toggleFullScreen();
  }

  protected toggleMute(): void {
    this.gameService.setSound(this.soundVolume(), !this.soundMuted());
  }

  /** The sounds' volume (0 to 100): moving it gives the sound back. */
  protected setSoundVolume(event: Event): void {
    const percent = Number((event.target as HTMLInputElement).value);
    this.gameService.setSound(percent / 100, false);
  }

  protected setMusicVolume(event: Event): void {
    const percent = Number((event.target as HTMLInputElement).value);
    this.gameService.setMusicVolume(percent / 100);
  }

  protected setQuality(mode: QualityMode): void {
    this.gameService.setQuality(mode);
  }

  /** Retro rendering: big pixels like a handheld console. */
  protected setRetro(event: Event): void {
    this.gameService.setRetro((event.target as HTMLInputElement).checked);
  }

  /** The camera follows the player with a lag, or stays locked on it. */
  protected setSmoothCamera(event: Event): void {
    this.gameService.setSmoothCamera(
      (event.target as HTMLInputElement).checked
    );
  }

  protected setHaptics(event: Event): void {
    setHapticsEnabled((event.target as HTMLInputElement).checked);
  }
}
