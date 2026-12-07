/*
 * Ajrakh Night: the map. Not a picture of streets: a printed cloth seen from straight above, six print-blocks across
 * and three down, joined by a dotted road. Each place is the block nearest its own spot in the town; an open place is
 * a filled block with its one light on, a place not yet open is the block's outline only, and the blocks between
 * carry the star repeat. The blocks are laid out by the look's style sheet so the cloth fits a short phone on its
 * side, a fold and a laptop; this module only says what is in each block.
 */
import { ink, n, g, circle, path, pic, dots, paintOf } from "./ink.js";
import { medallion, moon, scatter, waves, spark, star } from "./motifs.js";
import { placeScene, ART } from "./places.js";


export const COLS = 6;
export const ROWS = 3;
/** The tallest a block's picture can be asked to show (a block is never taller than this for its width). */
const TALL = 134;

/** The block each place sits in: the one nearest its spot; a block already taken sends the next place to its neighbour. */
export function blocksOf(places) {
  const taken = new Map();
  const at = {};
  for (const p of places) {
    const col = Math.max(0, Math.min(COLS - 1, Math.floor(p.x * COLS)));
    const row = Math.max(0, Math.min(ROWS - 1, Math.floor(p.y * ROWS)));
    let cell = row * COLS + col;
    for (let step = 1; taken.has(cell) && step < COLS * ROWS; step++) cell = (row * COLS + col + step) % (COLS * ROWS);
    taken.set(cell, p.id);
    at[p.id] = cell;
  }
  return { at, taken };
}

/** The print in an empty block: one of three cousins of the star, chosen by where the block is. */
const blank = (cell) => pic(ART.w, 80, medallion(56, 40, 15 + (cell % 3 === 1 ? 2 : 0), cell % 3), { name: "blank" });

/** The moon in its roundel with a few sparks round it: the cloth's own light. */
export const moonPrint = () => pic(120, 120, scatter(4, 4, 112, 112, 7, 11, ink.mid) + moon(60, 60, 24), { name: "moon" });

/** Rows of printed waves for the sea's edge of the cloth. */
const seaPrint = () => pic(60, 150, waves(-4, 12, 68, 132, { r: 6, rowGap: 12, stroke: ink.line, width: 1.3 }), { name: "sea", fit: "xMinYMax slice" });

/**
 * The sky above the town on a taller screen, as two prints that are never cropped: the moon with its sparks, kept to
 * the right under the purse, and a field of sparks kept to the left.
 */
const skyPrint = () =>
  pic(320, 200, scatter(10, 14, 300, 160, 14, 5, ink.mid) + star(120, 64, 8, { fill: "none", stroke: ink.mid, "stroke-width": 1.2 }) + star(250, 130, 6, { fill: "none", stroke: ink.line, "stroke-width": 1.2 }), { name: "stars", fit: "xMinYMid meet" }) +
  pic(250, 200, scatter(4, 16, 70, 160, 5, 9, ink.mid) + g({ transform: "translate(160 104)" }, moon(0, 0, 52)), { name: "moonlit", fit: "xMaxYMid meet" });

/**
 * The map's arrangement (the contract's layouts.map): the same places, the same taps, as a cloth of blocks.
 * `m.places` gives each place's spot and state; `tools.place` gives the wired control for one.
 */
export function clothMap(m, tools) {
  const { at } = blocksOf(m.places);
  const byCell = new Map(m.places.map((p) => [at[p.id], p]));
  const extra = Object.fromEntries((m.extras || []).map((x) => [x.id, x.picture]));
  // (a bought kite flies in the block above the house; a bought bicycle stands in the block below it)
  const house = at.house == null ? -1 : at.house;
  const extraAt = { [house - COLS]: extra.kite, [house + COLS]: extra.bicycle };
  let cells = "";
  for (let cell = 0; cell < COLS * ROWS; cell++) {
    const p = byCell.get(cell);
    const where = `style="grid-column:${(cell % COLS) + 1};grid-row:${Math.floor(cell / COLS) + 1}"`;
    if (!p) {
      const thing = !byCell.has(cell) && extraAt[cell];
      cells += `<span class="aj-block aj-blank${thing ? " aj-holds" : ""}" ${where}>${thing ? tools.pic(thing, "aj-extra") : blank(cell)}</span>`;
      continue;
    }
    const scene = pic(ART.w, TALL, placeScene(p.id, { tall: TALL, look: p.id === "house" && m.paint ? { door: paintOf(m.paint) } : {} }), { name: "scene", fit: "xMidYMax slice" });
    const inside = `${scene}${p.badge || ""}${p.bell ? `<span class="sh-pic sh-bell">${tools.draw("bell")}</span>` : ""}`;
    cells += `<span class="aj-cell" ${where}>${tools.place(p.id, inside, "aj-block")}</span>`;
  }
  return `<div class="aj-cloth"><div class="aj-weave">
      <div class="aj-sky">${skyPrint()}</div>
      <div class="aj-field"><div class="aj-grid">${cells}</div></div>
      <span class="aj-side aj-side-sea">${seaPrint()}</span>
      <span class="aj-side aj-side-moon">${moonPrint()}</span>
    </div></div>`;
}

/**
 * The town's ground as one picture (the art list's map.ground), for wherever the shell shows it outside this look's
 * own arrangement: the bare cloth, its lattice of dotted roads and the moon.
 */
export function clothGround() {
  const w = 950;
  const h = 290;
  const cw = w / COLS;
  const ch = h / ROWS;
  let out = `<rect class="soft" width="${w}" height="${h}" fill="${ink.night}"/>`;
  for (let r = 1; r < ROWS; r++) out += dots(0, r * ch, w, r * ch, { stroke: r === 2 ? ink.mid : ink.line, gap: 8 });
  for (let c = 1; c < COLS; c++) out += dots(c * cw, 0, c * cw, h, { stroke: ink.line, gap: 8 });
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) out += medallion(c * cw + cw / 2, r * ch + ch / 2, 15, (r * COLS + c) % 3, ink.line);
  return out + g({ transform: `translate(${n(w - 70)} 60)` }, moon(0, 0, 22)) + spark(40, 30, 4, { fill: ink.mid }) + circle(120, 250, 1.4, { fill: ink.mid }) + path("M0 0", { fill: "none" });
}
