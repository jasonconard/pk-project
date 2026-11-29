import * as THREE from "three";
import { MapPlan, PLAN_SCALE, PlanPassage } from "./map-plan";
import { TILE_SIZE } from "./Terrain";

/**
 * A dungeon's mini-map (design/main-view.pen, Mini-carte): a simplified map on the ground's grid, one square per
 * cell. Only the shape of where the team can walk, found by the game, and only what was seen: it fills in as the
 * team explores. The exits seen are marked.
 */

/** What a mark stands for: the stairs down, a room door, the save point (the way out too), a passage, a chest. */
export type MiniTone = "stairs" | "door" | "save" | "exit" | "chest";

export interface MiniMark {
  tone: MiniTone;
  /** Where it stands (world). */
  x: number;
  z: number;
  /** A passage: the map it leads to. */
  map?: string;
}

/** The mini-map now: a new object each time something changes. */
export interface MiniMapView {
  /** Cells (`col,row`, world cells) the team can walk on, and those seen so far. */
  walk: ReadonlySet<string>;
  seen: ReadonlySet<string>;
  /** The marks seen. */
  marks: MiniMark[];
  /** The player (world), and the way it last moved. */
  player: { x: number; z: number };
  facing: { x: number; z: number };
}

/** How far the team sees, in cells. */
const SIGHT = 5.5;
/** An object smaller than this on the ground (world units²) does not close a cell: one walks around it. */
const SMALL_BLOCK = 120;
const SIDES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

export function cellOf(x: number, z: number): [number, number] {
  return [Math.floor(x / TILE_SIZE), Math.floor(z / TILE_SIZE)];
}

/** What the ground tells of a cell (null: outside the map). */
export interface CellReader {
  (col: number, row: number): { level: number; stairs: boolean } | null;
}

/**
 * The cells reached on foot from a cell, added to `walk`: the same level, one level by stairs, or a step down a
 * ledge; not the cells an object closes.
 */
export function addWalkable(
  walk: Set<string>,
  from: [number, number],
  read: CellReader,
  blocks: THREE.Box3[]
): void {
  const big = blocks.filter(
    (b) => (b.max.x - b.min.x) * (b.max.z - b.min.z) > SMALL_BLOCK
  );
  const closed = (col: number, row: number) => {
    const x = (col + 0.5) * TILE_SIZE;
    const z = (row + 0.5) * TILE_SIZE;
    return big.some(
      (b) =>
        x > b.min.x - 2 && x < b.max.x + 2 && z > b.min.z - 2 && z < b.max.z + 2
    );
  };
  const start = read(from[0], from[1]);
  if (!start) {
    return;
  }
  const known = new Map([[from.join(","), start]]);
  const queue: [number, number][] = [from];
  for (let i = 0; i < queue.length; i++) {
    const [col, row] = queue[i];
    const here = known.get(`${col},${row}`)!;
    walk.add(`${col},${row}`);
    for (const [dc, dr] of SIDES) {
      const key = `${col + dc},${row + dr}`;
      if (known.has(key)) {
        continue;
      }
      const next = read(col + dc, row + dr);
      if (!next || closed(col + dc, row + dr)) {
        continue;
      }
      const byStairs =
        (here.stairs || next.stairs) && Math.abs(next.level - here.level) <= 1;
      if (next.level <= here.level || byStairs) {
        known.set(key, next);
        queue.push([col + dc, row + dr]);
      }
    }
  }
}

/**
 * What is seen from a cell, added to `seen`: the walkable cells around, reached without going through a wall.
 * Returns whether something new was seen.
 */
export function reveal(
  seen: Set<string>,
  walk: ReadonlySet<string>,
  from: [number, number]
): boolean {
  let added = false;
  const steps = new Map([[from.join(","), 0]]);
  const queue: [number, number][] = [from];
  for (let i = 0; i < queue.length; i++) {
    const [col, row] = queue[i];
    const key = `${col},${row}`;
    if (!seen.has(key)) {
      seen.add(key);
      added = true;
    }
    const step = steps.get(key)!;
    for (const [dc, dr] of SIDES) {
      const c = col + dc;
      const r = row + dr;
      const next = `${c},${r}`;
      if (
        walk.has(next) &&
        !steps.has(next) &&
        step < SIGHT + 2 &&
        Math.hypot(c - from[0], r - from[1]) <= SIGHT
      ) {
        steps.set(next, step + 1);
        queue.push([c, r]);
      }
    }
  }
  return added;
}

/** Is a mark seen: one of the cells around it is. */
export function markSeen(mark: MiniMark, seen: ReadonlySet<string>): boolean {
  const [col, row] = cellOf(mark.x, mark.z);
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (seen.has(`${col + dc},${row + dr}`)) {
        return true;
      }
    }
  }
  return false;
}

export const MINI_COLORS = {
  floor: "#cdd6f0",
  fade: "rgba(205, 214, 240, 0.43)",
  edge: "#161a2c",
  ink: "#0e101e",
  player: "#ff8c46",
} as const;

export const TONE_COLORS: Record<MiniTone, string> = {
  stairs: "#f0c450",
  door: "#c58af0",
  save: "#60d0ff",
  exit: "#7fe0c0",
  chest: "#b07040",
};

/** Small pictures of the marks, one letter per pixel (k: ink, c: the tone's colour, w: white, g: gold). */
const ICONS: Record<MiniTone, string[]> = {
  stairs: [
    "kkkkkkkkk",
    "kccccccck",
    "kccckccck",
    "kcckkkcck",
    "kckkkkkck",
    "kccckccck",
    "kccckccck",
    "kccccccck",
    "kkkkkkkkk",
  ],
  door: [
    ".kkkkkkk.",
    "kkccccckk",
    "kccccccck",
    "kccccccck",
    "kcccccwck",
    "kccccccck",
    "kccccccck",
    "kccccccck",
    "kkkkkkkkk",
  ],
  save: [
    "...kkk...",
    "..kccck..",
    ".kccwcck.",
    "kccwcccck",
    "kccccccck",
    ".kccccck.",
    "..kccck..",
    "...kkk...",
  ],
  exit: [
    "kkkkkkkkk",
    "kccccccck",
    "kcckcccck",
    "kckkkkkck",
    "kcckcccck",
    "kccccccck",
    "kkkkkkkkk",
  ],
  chest: [
    "kkkkkkkkk",
    "kccccccck",
    "kccccccck",
    "kkkkgkkkk",
    "kcccgccck",
    "kccccccck",
    "kkkkkkkkk",
  ],
};

/** How a drawing looks at the map: `unit` canvas pixels per cell, the world point at the canvas's center. */
export interface MiniMapFrame {
  unit: number;
  center: { x: number; z: number };
  /** Which marks are drawn as small pictures (the others are left to the caller), and the player's arrow. */
  tones: MiniTone[];
  player: boolean;
}

/** Draws the mini-map on a canvas (cleared first). */
export function drawMiniMap(
  canvas: HTMLCanvasElement,
  view: MiniMapView,
  frame: MiniMapFrame
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }
  const u = frame.unit;
  const edge = Math.max(1, Math.round(u / 6));
  // (canvas px of a world point)
  const px = (x: number) =>
    Math.round(canvas.width / 2 + ((x - frame.center.x) / TILE_SIZE) * u);
  const pz = (z: number) =>
    Math.round(canvas.height / 2 + ((z - frame.center.z) / TILE_SIZE) * u);
  const left = px(0);
  const top = pz(0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cells: [number, number, number, number][] = [];
  for (const key of view.seen) {
    const [col, row] = key.split(",").map(Number);
    const x = left + col * u;
    const y = top + row * u;
    if (
      x > -2 * u &&
      y > -2 * u &&
      x < canvas.width + u &&
      y < canvas.height + u
    ) {
      cells.push([col, row, x, y]);
    }
  }
  ctx.fillStyle = MINI_COLORS.floor;
  for (const [, , x, y] of cells) {
    ctx.fillRect(x, y, u, u);
  }
  // The sides: a wall is a dark line, a way not seen yet fades out in dots
  const faded = new Set<string>();
  for (const [col, row, x, y] of cells) {
    for (const [dc, dr] of SIDES) {
      const key = `${col + dc},${row + dr}`;
      if (view.seen.has(key)) {
        continue;
      }
      if (view.walk.has(key)) {
        if (!faded.has(key)) {
          faded.add(key);
          ctx.fillStyle = MINI_COLORS.fade;
          for (let j = 0; j < u; j += edge) {
            for (
              let i = (j / edge) % 2 === 0 ? 0 : edge;
              i < u;
              i += 2 * edge
            ) {
              ctx.fillRect(x + dc * u + i, y + dr * u + j, edge, edge);
            }
          }
        }
        continue;
      }
      ctx.fillStyle = MINI_COLORS.edge;
      if (dc === 0) {
        ctx.fillRect(x - edge, dr > 0 ? y + u : y - edge, u + 2 * edge, edge);
      } else {
        ctx.fillRect(dc > 0 ? x + u : x - edge, y - edge, edge, u + 2 * edge);
      }
    }
  }
  // (a wall's line drawn over a neighbour's floor is put back)
  ctx.fillStyle = MINI_COLORS.floor;
  for (const [, , x, y] of cells) {
    ctx.fillRect(x, y, u, u);
  }
  const dot = Math.max(1, Math.round(u / 6));
  for (const mark of view.marks) {
    if (!frame.tones.includes(mark.tone)) {
      continue;
    }
    const rows = ICONS[mark.tone];
    const x0 = px(mark.x) - Math.round((rows[0].length * dot) / 2);
    const y0 = pz(mark.z) - Math.round((rows.length * dot) / 2);
    const colors: Record<string, string> = {
      k: MINI_COLORS.ink,
      c: TONE_COLORS[mark.tone],
      w: "#ffffff",
      g: TONE_COLORS.stairs,
    };
    for (const [j, line] of rows.entries()) {
      for (const [i, letter] of [...line].entries()) {
        if (letter !== ".") {
          ctx.fillStyle = colors[letter];
          ctx.fillRect(x0 + i * dot, y0 + j * dot, dot, dot);
        }
      }
    }
  }
  if (frame.player) {
    const size = dot * 4.5;
    ctx.save();
    ctx.translate(px(view.player.x), pz(view.player.z));
    ctx.rotate(Math.atan2(view.facing.x, -view.facing.z));
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.85, size * 0.8);
    ctx.lineTo(0, size * 0.35);
    ctx.lineTo(-size * 0.85, size * 0.8);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineWidth = dot * 2;
    ctx.strokeStyle = MINI_COLORS.ink;
    ctx.stroke();
    ctx.fillStyle = MINI_COLORS.player;
    ctx.fill();
    ctx.restore();
  }
}

/** The explored map as a plan for Menu → Carte: what was seen, the chests on it, the exits seen as passages. */
export function exploredPlan(view: MiniMapView): MapPlan {
  const cells = [...view.seen].map((key) => key.split(",").map(Number));
  const cols = cells.map((c) => c[0]);
  const rows = cells.map((c) => c[1]);
  // (two cells of margin around what was seen)
  const from = { col: Math.min(...cols) - 2, row: Math.min(...rows) - 2 };
  const wide = Math.max(...cols) - from.col + 3;
  const high = Math.max(...rows) - from.row + 3;
  const unit = TILE_SIZE * PLAN_SCALE;
  const canvas = document.createElement("canvas");
  canvas.width = wide * unit;
  canvas.height = high * unit;
  drawMiniMap(canvas, view, {
    unit,
    center: {
      x: (from.col + wide / 2) * TILE_SIZE,
      z: (from.row + high / 2) * TILE_SIZE,
    },
    tones: ["chest"],
    player: false,
  });
  const passages: PlanPassage[] = view.marks.flatMap((mark) =>
    mark.tone === "chest"
      ? []
      : [{ x: mark.x, z: mark.z, map: mark.map ?? "", tone: mark.tone }]
  );
  return {
    canvas,
    scale: PLAN_SCALE,
    origin: { x: from.col * TILE_SIZE, z: from.row * TILE_SIZE },
    passages,
  };
}
