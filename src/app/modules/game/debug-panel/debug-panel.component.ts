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
  LucideDownload,
  LucideDoorOpen,
  LucideFlaskConical,
  LucideFolderArchive,
  LucideGauge,
  LucideRotateCcw,
  LucideSettings,
  LucideShare2,
  LucideSwords,
  LucideUpload,
  LucideUsers,
  LucideVariable,
  LucideX,
} from "@lucide/angular";
import { captureMenuKeys } from "../shared/menu-keys";
import { GameService } from "../shared/services/game.service";
import { cachedDatabase } from "../../database-editor/shared/database-storage";
import { currentParty } from "../../database-editor/shared/party";
import { FOLLOWERS_MAX } from "../shared/model/team-followers";
import {
  applyProject,
  collectProject,
  projectFileBlob,
  ProjectFile,
  readProjectFile,
  resetEverything,
  SHARES_PROJECT,
  shareProjectFile,
  summarize,
} from "../shared/services/project-file";
import { downloadFile } from "../shared/util/ts-source";

/**
 * The engine's debug panel (the editor's bar → Debug): what tests the game without playing it from the start — the
 * test mode, a simulated fight, a dungeon's floor, the variables' values — the team following or not, the diagnostics
 * console, and the game project (export / import every creation as a `.pk` file, forget everything). The game's own
 * settings are a row of it. Never shown to a player: the game has its menu (game-menu) and its settings
 * (game-settings). A sheet from the bottom on phones in portrait, a panel on the right otherwise.
 */
@Component({
  selector: "game-debug-panel",
  imports: [
    LucideDoorOpen,
    LucideFlaskConical,
    LucideX,
    LucideGauge,
    LucideChevronRight,
    LucideChevronDown,
    LucideFolderArchive,
    LucideDownload,
    LucideShare2,
    LucideUpload,
    LucideRotateCcw,
    LucideSettings,
    LucideSwords,
    LucideVariable,
    LucideUsers,
  ],
  templateUrl: "./debug-panel.component.html",
  styleUrl: "./debug-panel.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DebugPanelComponent {
  private readonly gameService = inject(GameService);

  /** Installed version (package.json). */
  readonly version = input.required<string>();
  readonly closed = output<void>();
  /** The game's settings (full screen, sound, graphics, what's new). */
  readonly settings = output<void>();
  /** The variables test panel: the menu closes, the panel opens. */
  readonly variablesTest = output<void>();
  readonly battleSim = output<void>();
  /** Debug → Mode test: the named tests. */
  readonly testMode = output<void>();
  /** Debug → Essayer un donjon: straight into a floor. */
  readonly dungeonTry = output<void>();

  protected readonly hud = this.gameService.hud;
  /** The game project's actions are unfolded. */
  protected readonly projectOpen = signal(false);
  /** Android app: the project is sent with the share sheet instead of downloaded. */
  protected readonly sharesProject = SHARES_PROJECT;
  protected readonly projectBusy = signal(false);
  protected readonly projectMessage = signal("");
  /** A project file read, waiting for the player to confirm it replaces every creation. */
  protected readonly pendingImport = signal<{
    project: ProjectFile;
    label: string;
  } | null>(null);
  /** « Tout remettre à zéro » asked: waiting for the player to confirm. */
  protected readonly pendingReset = signal(false);
  /** What this device holds (« 3 cartes · 12 modèles · 4 musiques · 85 ko »), read when the project unfolds. */
  protected readonly deviceSummary = signal("");

  constructor() {
    captureMenuKeys(() => this.closed.emit());
  }

  /** The other members walk behind the leader on the map. */
  protected readonly teamFollows = this.gameService.teamFollows;
  /** « Jason marche derrière vous sur la carte ». */
  protected readonly followersLabel = computed(() => {
    const db = cachedDatabase();
    const names = currentParty()
      .team.slice(1, 1 + FOLLOWERS_MAX)
      .map((id) => db.characters.find((c) => c.id === id)?.name)
      .filter(Boolean);
    if (names.length === 0) {
      return "Personne d'autre dans l'équipe pour l'instant";
    }
    const who =
      names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join(", ")} et ${names.at(-1)}`;
    return `${who} ${names.length > 1 ? "marchent" : "marche"} derrière vous sur la carte`;
  });

  protected toggleTeamFollows(): void {
    this.gameService.setTeamFollows(!this.teamFollows());
  }

  protected toggleDiagnostics(): void {
    this.gameService.setDiagnostics(!this.hud()?.diagnosticsOpen);
  }

  protected toggleProject(): void {
    this.projectOpen.set(!this.projectOpen());
    if (this.projectOpen()) {
      void this.readDeviceSummary();
    }
  }

  private async readDeviceSummary(): Promise<void> {
    try {
      const project = await collectProject(this.version());
      const { blob } = await projectFileBlob(project);
      this.deviceSummary.set(
        `${projectLabel(project, false)} · ${sizeLabel(blob)}`
      );
    } catch {
      this.deviceSummary.set("");
    }
  }

  protected async exportProject(): Promise<void> {
    this.projectBusy.set(true);
    this.projectMessage.set("");
    try {
      const project = await collectProject(this.version());
      const { name, blob } = await projectFileBlob(project);
      if (SHARES_PROJECT) {
        if (!(await shareProjectFile(name, blob))) {
          this.projectMessage.set("Envoi annulé.");
          return;
        }
      } else {
        downloadFile(name, blob);
      }
      this.projectMessage.set(
        `${SHARES_PROJECT ? "Envoyé" : "Exporté"} : ${name} (${projectLabel(project, false)}, ${sizeLabel(blob)})`
      );
    } catch {
      this.projectMessage.set("L'export a échoué.");
    } finally {
      this.projectBusy.set(false);
    }
  }

  protected async pickProject(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ""; // the same file can be picked again
    if (!file) {
      return;
    }
    this.projectMessage.set("");
    try {
      const project = await readProjectFile(file);
      this.pendingImport.set({
        project,
        label: `${projectLabel(project)} · ${sizeLabel(file)}`,
      });
    } catch (e) {
      this.projectMessage.set((e as Error).message);
    }
  }

  protected async confirmImport(): Promise<void> {
    const pending = this.pendingImport();
    if (!pending) {
      return;
    }
    this.projectBusy.set(true);
    try {
      await applyProject(pending.project);
      this.projectMessage.set("Projet importé, le jeu redémarre…");
      location.reload(); // every service holds the old project
    } catch (e) {
      this.projectMessage.set((e as Error).message);
      this.pendingImport.set(null);
      this.projectBusy.set(false);
    }
  }

  /** Forgets everything kept on this device, then restarts as on a first visit. */
  protected async confirmReset(): Promise<void> {
    this.projectBusy.set(true);
    try {
      await resetEverything();
      this.projectMessage.set("Tout est effacé, le jeu redémarre…");
      location.reload();
    } catch (e) {
      this.projectMessage.set((e as Error).message);
      this.pendingReset.set(false);
      this.projectBusy.set(false);
    }
  }
}

/** « 3 cartes · 12 modèles · 4 musiques » (+ « · du 19/11/2026 »). */
function projectLabel(project: ProjectFile, withDate = true): string {
  const s = summarize(project);
  const count = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;
  const date = new Date(s.savedAt).toLocaleDateString("fr-FR");
  const label = `${count(s.maps, "carte")} · ${count(s.models, "modèle")} · ${count(s.songs, "musique")} · ${count(s.variables, "variable")}${s.database ? " · base de données" : ""}`;
  return withDate ? `${label} · du ${date}` : label;
}

/** Size of a `.pk` file: « 85 ko », « 1,2 Mo ». */
function sizeLabel(blob: Blob): string {
  const ko = blob.size / 1024;
  return ko < 1000
    ? `${Math.max(1, Math.round(ko))} ko`
    : `${(ko / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}
