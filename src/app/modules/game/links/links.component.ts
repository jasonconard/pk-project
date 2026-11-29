import { LucideHeart } from "@lucide/angular";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { loadDatabase } from "../../database-editor/shared/database-storage";
import {
  linkState,
  linkSummary,
  linkTargets,
} from "../../database-editor/shared/links";

/**
 * The menu's Liens page (design/main-view.pen, Liens · Jeu · Menu Liens, in the menu's slate and gold): a card for each
 * social link met (level 1 or more) — the portrait, the name and what the person is, the level, the points to the
 * next one, what the link brings now — the strongest first.
 */
@Component({
  selector: "game-links",
  imports: [LucideHeart],
  template: `
    <p class="intro">
      Passer du temps avec quelqu'un fait monter votre lien. À chaque niveau,
      une scène et un bonus.
    </p>
    <ul class="links">
      @for (l of links; track l.id; let i = $index) {
        <li [style.--i]="i">
          @if (l.portrait) {
            <img
              class="portrait"
              [src]="l.portrait"
              alt="" />
          } @else {
            <span class="portrait none"></span>
          }
          <div class="texts">
            <div class="top">
              <strong>{{ l.name }}</strong>
              <span class="level"
                ><svg lucideHeart></svg> Niv. {{ l.level }}</span
              >
            </div>
            <small class="role">{{ l.role }}</small>
            <div class="gauge">
              <span class="track"
                ><i [style.width.%]="l.next ? (100 * l.into) / l.next : 100"></i
              ></span>
              <span class="value">{{
                l.next ? l.into + " / " + l.next : "max"
              }}</span>
            </div>
            @if (l.summary) {
              <small class="brings">{{ l.summary }}</small>
            }
          </div>
        </li>
      } @empty {
        <li class="empty">
          Aucun lien pour l'instant : parlez aux habitants, passez du temps avec
          l'équipe.
        </li>
      }
    </ul>
  `,
  styleUrl: "./links.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinksComponent {
  private readonly db = loadDatabase();
  protected readonly links = linkTargets(this.db)
    .map((t) => {
      const state = linkState(t.id, this.db);
      return {
        ...t,
        ...state,
        summary: linkSummary(t.id, state.level, this.db),
      };
    })
    .filter((l) => l.level > 0)
    .sort((a, b) => b.level - a.level || b.points - a.points);
}
