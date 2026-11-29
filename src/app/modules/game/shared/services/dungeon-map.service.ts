import { Service, signal } from "@angular/core";
import * as THREE from "three";
import { MapHelper } from "../model/MapHelper";
import { passageOf } from "../model/Passage";
import { TILE_SIZE } from "../model/Terrain";
import {
  addWalkable,
  cellOf,
  markSeen,
  MiniMapView,
  MiniMark,
  MiniTone,
  reveal,
} from "../model/dungeon-map";
import { dungeonKindOf } from "../model/dungeon-object";
import {
  dungeonLook,
  exploredCells,
  isOpened,
  saveExploredCells,
} from "../model/dungeon-state";

/** The player moved this far (world units): the mini-map is drawn again. */
const MOVED = 1.5;

/**
 * The mini-map of the dungeon the team is in (see dungeon-map.ts), kept up by DungeonService: where the team can
 * walk on the map built, what it has seen (kept in the dungeon's state), the marks seen.
 */
@Service()
export class DungeonMapService {
  private readonly viewState = signal<MiniMapView | null>(null);
  /** The mini-map now (null: not in a dungeon). */
  readonly view = this.viewState.asReadonly();

  private mapHelper?: MapHelper;
  private blocks: THREE.Box3[] = [];
  private walk = new Set<string>();
  private seen = new Set<string>();
  private marks: MiniMark[] = [];
  private cell = "";
  private drawn = { x: Number.NaN, z: Number.NaN };
  private facing = { x: 0, z: 1 };

  /** A dungeon's map is built (or what blocks the way changed): the ways are found again. Null: out of a dungeon. */
  start(mapHelper: MapHelper | null, blocks: THREE.Box3[] = []): void {
    this.mapHelper = mapHelper ?? undefined;
    this.blocks = blocks;
    this.walk = new Set();
    this.cell = "";
    if (!mapHelper) {
      this.viewState.set(null);
      return;
    }
    this.seen = new Set(exploredCells(mapHelper.sceneMap.id));
    this.takeMarks();
  }

  /** Each step in a dungeon: what the player sees from where it stands. */
  update(sprite: THREE.Object3D): void {
    const mapHelper = this.mapHelper;
    if (!mapHelper) {
      return;
    }
    const { x, z } = sprite.position;
    const at = cellOf(x, z);
    const key = at.join(",");
    let changed = false;
    if (key !== this.cell) {
      this.cell = key;
      if (!this.walk.has(key)) {
        addWalkable(this.walk, at, this.reader(mapHelper), this.blocks);
        changed = true;
      }
      if (reveal(this.seen, this.walk, at)) {
        saveExploredCells(mapHelper.sceneMap.id, this.seen);
        changed = true;
      }
    }
    const dx = x - this.drawn.x;
    const dz = z - this.drawn.z;
    const moved = Math.hypot(dx, dz);
    if (moved >= MOVED) {
      this.facing = { x: dx / moved, z: dz / moved };
    }
    if (changed || !(moved < MOVED)) {
      this.drawn = { x, z };
      this.viewState.set({
        walk: this.walk,
        seen: this.seen,
        marks: this.marks.filter((mark) => markSeen(mark, this.seen)),
        player: { x, z },
        facing: this.facing,
      });
    }
  }

  /** The marks are read again (a chest was opened, a door unlocked). */
  takeMarks(): void {
    const mapHelper = this.mapHelper;
    if (!mapHelper) {
      return;
    }
    const mapId = mapHelper.sceneMap.id;
    const marks: MiniMark[] = [];
    for (const chunk of mapHelper.sceneMap.chunks) {
      for (const building of chunk.buildings) {
        const kind = dungeonKindOf(building.modelId)?.kind;
        const passage = passageOf(building);
        let tone: MiniTone | undefined;
        switch (kind) {
          case "stairs":
          case "save": {
            tone = kind;

            break;
          }
          case "room-door": {
            tone = dungeonLook(mapId, building, false).gone
              ? undefined
              : "door";

            break;
          }
          case "chest": {
            tone = isOpened(mapId, building) ? undefined : "chest";

            break;
          }
          default:
            if (passage) {
              tone = "exit";
            }
        }
        if (tone) {
          marks.push({
            tone,
            x: chunk.pos.x + building.pos.x,
            z: chunk.pos.z + building.pos.z,
            ...(passage && tone === "exit" ? { map: passage.map } : {}),
          });
        }
      }
    }
    this.marks = marks;
    // (drawn again at the next step)
    this.drawn = { x: Number.NaN, z: Number.NaN };
  }

  private reader(mapHelper: MapHelper) {
    return (col: number, row: number) => {
      const x = (col + 0.5) * TILE_SIZE;
      const z = (row + 0.5) * TILE_SIZE;
      return mapHelper.chunkAt(x, z)
        ? {
            level: mapHelper.levelAtWorld(x, z),
            stairs: mapHelper.isStairsAt(x, z),
          }
        : null;
    };
  }
}
