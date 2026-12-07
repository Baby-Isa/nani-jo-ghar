/*
 * Limewash Morning, the town's ground: the picture the nine places stand on. A soft meadow lit from the upper left,
 * the sea down the left edge with the beach's bay at the bottom, one cream road with a lane up to each place's door,
 * fields in rows at the right, far hills along the top, and trees set wherever nothing else is.
 *
 * It is drawn for the room it is given (a wide phone, a laptop, an open folding phone), because a town stretched to
 * another shape has oval trees: the places keep their shares of the width, the town sits lower when the screen is
 * tall, and the extra height is sky and far sea.
 *
 *   townOnce({ places, road }) -> page markup: the ground sent once, for a screen of any shape (the map's arrangement)
 *   ground({ w, h, top, places, road, tag }) -> markup in w by h units (one picture, for the art list's map.ground)
 *       top: the share of the height given to sky above the town (0 on a wide phone)
 *       places, road: as the shell's data gives them (shares of the town); tag: a name for this picture's own paints
 *   spot(place, w, h, top) -> [x, y] in the picture's units           the middle of a place
 *   UNIT: one of a place's small units as a share of the picture's width (a place's picture is 0.15 of the width)
 */
import { n, palette, poly, rect, circ, ell, path, curve, op, DX, DY, plane, tree, cypress, palm, bush } from "./parts.js";
import { SEAT } from "./places.js";

/** A place's picture is this share of the town's width, on every screen; so a place's small unit is UNIT of the width. */
export const SIDE = 0.15;
export const UNIT = (SIDE * 1.5) / 200;

/** The town as the design gives it, used when the ground is drawn without being handed the data. */
const PLACES = [
  { id: "house", x: 0.43, y: 0.46 }, { id: "kitchen", x: 0.55, y: 0.5 }, { id: "stall", x: 0.27, y: 0.62 }, { id: "library", x: 0.33, y: 0.2 }, { id: "clinic", x: 0.68, y: 0.22 },
  { id: "bazaar", x: 0.74, y: 0.58 }, { id: "farm", x: 0.9, y: 0.42 }, { id: "school", x: 0.16, y: 0.28 }, { id: "beach", x: 0.08, y: 0.7 },
];
const ROAD = [[0.02, 0.8], [0.3, 0.76], [0.62, 0.78], [0.98, 0.66]];

/** Where each place's door meets the ground, in its own small units from its middle: a lane runs from here to the road. */
const FOOT = { house: [-4, 53], kitchen: [12, 41], stall: [-4, 31], library: [-5, 33], clinic: [-4, 31], bazaar: [-2, 36], farm: [-29, 29], school: [-6, 29] };
/** The lane from a top-row place leans a little, to pass between the places below it. */
const LEAN = { clinic: -0.05, library: 0.012, school: 0.02, farm: -0.02 };

export const spot = (p, w, h, top = 0) => [p.x * w, (top + (1 - top) * p.y) * h];

/** A small steady chance: the same town every time it is drawn. */
function chance(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A line of points made smooth and cut into short steps, so it can be both drawn and asked "how high are you at x". */
function steps(list, each = 12) {
  const out = [];
  for (let i = 0; i < list.length - 1; i++) {
    const [p0, p1, p2, p3] = [list[Math.max(0, i - 1)], list[i], list[i + 1], list[Math.min(list.length - 1, i + 2)]];
    for (let s = 0; s < each; s++) {
      const t = s / each;
      const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(list[list.length - 1]);
  return out;
}
const along = (list, x, k = 0) => {
  // the other coordinate where the line passes x (k: 0 gives y for an x, 1 gives x for a y)
  for (let i = 0; i < list.length - 1; i++) {
    const [a, b] = [list[i], list[i + 1]];
    if ((a[k] - x) * (b[k] - x) <= 0 && a[k] !== b[k]) return a[1 - k] + ((b[1 - k] - a[1 - k]) * (x - a[k])) / (b[k] - a[k]);
  }
  return x < list[0][k] === list[0][k] < list[list.length - 1][k] ? list[0][1 - k] : list[list.length - 1][1 - k];
};
const stroke = curve;
const trace = (list) => "M" + list.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L");

/** A field in rows, lying on the ground: x, y its front left, w wide, d deep. */
function field(x, y, w, d, K, u, a = K.crop, b = K.leaf) {
  let s = plane(x, y, w, 0, d, a.b);
  for (let dd = 2.5 * u; dd < d - 2 * u; dd += 7 * u) s += plane(x, y, w, dd, dd + 2.8 * u, b.l, op(0.8));
  return s;
}

/**
 * Where everything is for a town of one shape, in that shape's own units: the shore, the road and its lanes, the
 * fields, and taken(x, y, r): whether a tree of that size at that spot would stand in something's way.
 */
function plan({ w, h, top, places, road }) {
  const u = w * UNIT;
  const hz = (top * 0.8 + 0.03) * h; // the far edge of the land
  const at = (x, y) => [x * w, (top + (1 - top) * y) * h];
  const where = Object.fromEntries(places.map((p) => [p.id, spot(p, w, h, top)]));
  const local = (pid, lx, ly) => {
    const [cx, cy, k] = SEAT[pid];
    return [where[pid][0] + ((cx - 100) / 200) * SIDE * w + ((lx * k) / 1.5) * u, where[pid][1] + ((cy - 100) / 200) * SIDE * w + ((ly * k) / 1.5) * u];
  };
  const [bx, by] = where.beach || at(0.08, 0.7);
  const mid = (t) => hz + (by - hz) * t;

  // ---- the shore: the sea's edge and the sand's, down the left and round the bay ----
  const shore = steps([[0.05 * w, hz - 4], [0.036 * w, mid(0.34)], [0.022 * w, mid(0.66)], [bx - 34 * u, by - 8 * u], [bx - 16 * u, by + 22 * u], [bx, by + 42 * u], [bx + 22 * u, Math.max(by + 64 * u, h + 12)]], 8);
  const dune = steps([[0.05 * w + 9 * u, hz - 4], [0.036 * w + 10 * u, mid(0.34)], [0.022 * w + 18 * u, mid(0.6)], [bx + 4 * u, by - 46 * u], [bx + 46 * u, by - 27 * u], [bx + 62 * u, by + 6 * u], [bx + 68 * u, by + 36 * u], [bx + 80 * u, Math.max(by + 66 * u, h + 12)]], 8);
  const wave = (off) => shore.map(([x, y]) => [x - off, y + off * 0.25]);

  // ---- the road, and a lane from each door down (or up) to it ----
  const last = road[road.length - 1];
  // (the road leaves the picture at the right: it goes on to places not yet drawn)
  const main = steps(road.map(([x, y]) => at(x, y)).concat([at(last[0] + 0.1, last[1] - 0.03)]), 14);
  const lanes = [];
  for (const p of places) {
    if (!FOOT[p.id]) continue;
    const [fx, fy] = local(p.id, ...FOOT[p.id]);
    const tx = fx + (LEAN[p.id] || 0) * w;
    const ty = along(main, tx);
    lanes.push([[fx, fy], [fx + (tx - fx) * 0.15, fy + (ty - fy) * 0.45], [tx, ty]]);
  }
  const laneD = (l) => `M${n(l[0][0])} ${n(l[0][1])} Q${n(l[1][0])} ${n(l[1][1])} ${n(l[2][0])} ${n(l[2][1])}`;

  // ---- fields at the right: one beyond the farm, one below the road ----
  const fields = [];
  const roadRight = along(main, 0.9 * w);
  if (where.farm) fields.push([where.farm[0] - 70 * u, where.farm[1] - 52 * u, 150 * u, Math.min(46 * u, Math.max(0, where.farm[1] - 52 * u - hz - 6 * u) / DY)]);
  fields.push([0.79 * w, Math.max(roadRight + 62 * u, h * 0.9), 0.26 * w, 40 * u]);

  // ---- trees: wherever nothing else is ----
  const taken = (x, y, r) => {
    for (const p of places) {
      const [px, py] = where[p.id];
      const wide = p.id === "house" ? 60 : p.id === "beach" ? 0 : 64;
      if (Math.abs(x - px) < wide * u + r && y > py - 46 * u && y < py + (p.id === "house" ? 78 : 62) * u) return true;
    }
    // (nothing grows in the yard between the house and its kitchen, where the porch runs)
    if (where.house && where.kitchen && x > where.house[0] && x < where.kitchen[0] && y > where.house[1] - 46 * u && y < where.kitchen[1] + 70 * u) return true;
    if (Math.abs(y - along(main, x)) < 13 * u || (y > along(main, x) && y - along(main, x) < r * 3.2)) return true;
    for (const l of lanes) if (y > Math.min(l[0][1], l[2][1]) - 4 * u && y < Math.max(l[0][1], l[2][1]) + r * 3 && Math.abs(x - (l[0][0] + ((l[2][0] - l[0][0]) * (y - l[0][1])) / (l[2][1] - l[0][1] || 1))) < 9 * u + r) return true;
    if (y > hz - 4 && x < along(dune, Math.min(Math.max(y, dune[0][1]), dune[dune.length - 1][1]), 1) + 8 * u + r) return true;
    for (const [fx, fy, fw, fd] of fields) if (x > fx - r && x < fx + fw + fd * DX + r && y > fy - fd * DY - 2 * u && y < fy + r * 3) return true;
    return y < hz + 16 * u;
  };
  return { u, hz, at, where, local, bx, by, shore, dune, wave, main, lanes, laneD, fields, taken };
}

export function ground({ w = 950, h = 290, top = 0, places = PLACES, road = ROAD, tag = "wide" } = {}) {
  const K = palette(false);
  const id = `limewash-town-${tag}`;
  const { u, hz, where, local, bx, by, shore, dune, wave, main, lanes, laneD, fields, taken } = plan({ w, h, top, places, road });
  const rnd = chance(top > 0.2 ? 41 : top > 0 ? 23 : 7);
  const green = [];
  const [cw, ch] = top > 0 ? [66 * u, 50 * u] : [58 * u, 40 * u]; // (a taller picture is planted more thinly: lighter to send, calmer to look at)
  for (let gy = hz; gy < h + ch; gy += ch)
    for (let gx = 0; gx < w; gx += cw) {
      const [x, y, r, kind] = [gx + rnd() * cw, gy + rnd() * ch, (6.4 + rnd() * 3.4) * u, rnd()];
      if (y > h + 4 * u || taken(x, y, r) || rnd() < 0.2) continue;
      if (kind < 0.12) green.push([y, cypress(x, y, r * 0.62, K)]);
      else if (kind < 0.3) green.push([y, bush(x, y, r * 0.6, K) + bush(x + r * 1.1, y + r * 0.3, r * 0.42, K, K.leafDeep)]);
      else {
        const c = kind < 0.52 ? K.leafDeep : kind < 0.82 ? K.leaf : K.olive;
        green.push([y, tree(x, y, r, K, c)]);
        if (rnd() < 0.4 && !taken(x + r * 1.5, y + r * 0.5, r * 0.7)) green.push([y + r * 0.5, tree(x + r * 1.5, y + r * 0.5, r * 0.72, K, c === K.leaf ? K.leafDeep : K.leaf)]);
      }
    }
  green.sort((a, b) => a[0] - b[0]);

  // ---- the picture, far to near ----
  let s = `<defs><linearGradient id="${id}-land" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${K.grass.l}"/><stop offset="1" stop-color="${K.grass.b}"/></linearGradient>`;
  s += `<linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K.sky.b}"/><stop offset="1" stop-color="${K.page.l}"/></linearGradient>`;
  s += `<radialGradient id="${id}-sun" cx="0.12" cy="0.02" r="0.75"><stop offset="0" stop-color="#FFF8E4" stop-opacity="0.6"/><stop offset="1" stop-color="#FFF8E4" stop-opacity="0"/></radialGradient></defs>`;
  s += rect(0, 0, w, hz + 2, `url(#${id}-sky)`);
  if (top > 0.05) {
    // a tall screen's sky: a pale sun, two clouds, the far sea, a sail
    const cloud = (cx, cy, k) => ell(cx, cy, 30 * k, 8 * k, K.white.l, op(0.9)) + circ(cx - 9 * k, cy - 6 * k, 9 * k, K.white.l, op(0.9)) + circ(cx + 7 * k, cy - 9 * k, 12 * k, K.white.l, op(0.9));
    s += circ(0.16 * w, hz * 0.34, 15 * u, "#FFF6DC", op(0.9)) + circ(0.16 * w, hz * 0.34, 26 * u, "#FFF6DC", op(0.35));
    s += cloud(0.4 * w, hz * 0.4, u * 1.5) + cloud(0.78 * w, hz * 0.26, u * 1.1) + cloud(0.93 * w, hz * 0.62, u * 0.8);
    s += rect(0, hz - 15 * u, w, 16 * u, K.sea.l) + rect(0, hz - 9 * u, w, 10 * u, K.sea.b, 0, op(0.6));
    s += poly([[0.25 * w, hz - 10 * u], [0.25 * w + 5 * u, hz - 10 * u], [0.25 * w, hz - 20 * u]], K.white.b) + rect(0.25 * w - 4 * u, hz - 10 * u, 11 * u, 2 * u, K.walnut.b, u);
  }
  // far hills along the top, the nearer ones darker
  const hills = (base, hi, colour, shift) => {
    let d = `M${n(-20)} ${n(base + 4)}`;
    for (let i = 0; i <= 8; i++) d += ` Q${n(((i + 0.5 + shift) / 8) * w * 1.1 - 20)} ${n(base - hi * (0.55 + 0.45 * Math.sin(i * 2.3 + shift * 9)))} ${n(((i + 1 + shift) / 8) * w * 1.1 - 20)} ${n(base + 4)}`;
    return path(d + ` V${n(base + 6)} H-20z`, colour);
  };
  s += hills(hz, 26 * u, K.hill.l, 0.3) + hills(hz + 2, 15 * u, K.hill.b, 0);
  s += rect(0, hz, w, h - hz, `url(#${id}-land)`);
  // soft darker and lighter meadows, so the ground is not one sheet
  const patches = chance(11);
  for (let i = 0; i < 9; i++) s += ell(patches() * w, hz + patches() * (h - hz), (70 + patches() * 90) * u, (16 + patches() * 16) * u, i % 3 ? K.meadow.l : K.grass.l, op(i % 3 ? 0.4 : 0.7));
  for (const [fx, fy, fw, fd] of fields) if (fd > 8 * u) s += field(fx, fy, fw, fd, K, u);
  // the yard the house and its kitchen share
  if (where.house && where.kitchen) {
    const [a, b] = [local("house", -48, 50), local("kitchen", 34, 38)];
    s += plane(a[0], Math.max(a[1], b[1]) + 5 * u, b[0] - a[0], 0, 22 * u, K.road.l, op(0.9));
  }
  for (const l of lanes) s += stroke(laneD(l), K.roadEdge.b, 8.4 * u);
  s += stroke(trace(main), K.roadEdge.b, 14.5 * u);
  for (const l of lanes) s += stroke(laneD(l), K.road.b, 6.2 * u);
  s += stroke(trace(main), K.road.b, 11.6 * u) + stroke(trace(main.map(([x, y]) => [x, y - 3.4 * u])), K.road.l, 2.6 * u, op(0.8));
  // the sand, the sea and its two lines of foam
  const far = Math.max(by + 66 * u, h + 12);
  s += path(`${trace(dune)} L${n(-10)} ${n(far)} L-10 ${n(hz - 4)}z`, K.sand.b) + path(`${trace(dune.map(([x, y]) => [x - 9 * u, y + 3 * u]))} L-10 ${n(far)} L-10 ${n(hz - 4)}z`, K.sand.l);
  s += path(`${trace(shore)} L-10 ${n(far)} L-10 ${n(hz - 4)}z`, K.sea.b) + path(`${trace(wave(13 * u))} L-10 ${n(far)} L-10 ${n(hz - 4)}z`, K.seaDeep.b, op(0.55));
  s += stroke(trace(shore), K.foam.b, 2.2 * u) + stroke(trace(wave(7 * u)), K.foam.b, 1 * u, op(0.45));
  s += palm(bx + 52 * u, by + 26 * u, 8 * u, K) + palm(bx - 4 * u, by - 34 * u, 7 * u, K);
  s += green.map((g) => g[1]).join("");
  // the morning sun across it all
  s += rect(0, 0, w, h, `url(#${id}-sun)`);
  return s;
}

/** The three shapes a screen may be: a wide phone, a laptop, an open folding phone (the style sheet shows which). */
const SHAPES = [{ w: 950, h: 290, top: 0 }, { w: 1280, h: 665, top: 0.14 }, { w: 880, h: 740, top: 0.25 }];
const band = (d, colour, vw) => `<path class="ln" d="${d}" fill="none" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-width:${vw}vw"/>`;
const set = (cls, x, y, size, box, inner) => `<svg class="${cls}" style="--x:${n(x * 1000) / 1000};--y:${n(y * 1000) / 1000};--s:${n(size * 100) / 100}" viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`;

/**
 * The town's ground, sent once for every shape of screen (page markup, not one picture). What can stretch with the
 * screen is one stretched picture: the meadow, the fields, the road and its lanes (their widths held to the screen's
 * width, so a stretched road is never fat one way and thin the other). What cannot is set on it at its own size:
 * the bay, anchored to the beach; the sky's sun, clouds and sail; every tree, each a small picture of one of five
 * kinds. A tree is planted for the tallest screen and shown on a shorter one only where nothing is in its way there
 * (lw-t0: every screen; lw-t1: a laptop and taller; lw-t2: a tall screen only). The sizes are the style sheet's.
 */
export function townOnce({ places = PLACES, road = ROAD } = {}) {
  const K = palette(false);
  const plans = SHAPES.map((g) => plan({ ...g, places, road }));
  const beach = places.find((p) => p.id === "beach") || { x: 0.08, y: 0.7 };
  // ---- the stretched ground: a thousand units each way for the town, and a little more above it for the far meadow ----
  let land = `<defs><linearGradient id="limewash-land" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${K.grass.l}"/><stop offset="1" stop-color="${K.grass.b}"/></linearGradient><radialGradient id="limewash-land-sun" cx="0.12" cy="0.02" r="0.75"><stop offset="0" stop-color="#FFF8E4" stop-opacity="0.6"/><stop offset="1" stop-color="#FFF8E4" stop-opacity="0"/></radialGradient></defs>`;
  land += rect(0, -60, 1000, 1060, "url(#limewash-land)");
  const patches = chance(11);
  for (let i = 0; i < 9; i++) land += ell(patches() * 1000, patches() * 1000, 80 + patches() * 100, 50 + patches() * 60, i % 3 ? K.meadow.l : K.grass.l, op(i % 3 ? 0.4 : 0.7));
  const farm = places.find((p) => p.id === "farm");
  if (farm) land += field(farm.x * 1000 - 75, farm.y * 1000 - 205, 170, 150, K, 3.6);
  land += field(790, 985, 260, 150, K, 3.6);
  const main = steps(road.map(([x, y]) => [x * 1000, y * 1000]).concat([[(road[road.length - 1][0] + 0.1) * 1000, (road[road.length - 1][1] - 0.03) * 1000]]), 10);
  const lanes = places.filter((p) => FOOT[p.id]).map((p) => {
    const [cx, , k] = SEAT[p.id];
    const fx = (p.x + ((cx - 100) / 200) * SIDE + ((FOOT[p.id][0] * k) / 1.5) * UNIT) * 1000;
    const tx = fx + (LEAN[p.id] || 0) * 1000;
    const ty = along(main, tx);
    return `M${n(fx)} ${n(p.y * 1000)} Q${n(fx + (tx - fx) * 0.15)} ${n(p.y * 1000 + (ty - p.y * 1000) * 0.5)} ${n(tx)} ${n(ty)}`;
  });
  land += lanes.map((d) => band(d, K.roadEdge.b, 0.95)).join("") + band(trace(main), K.roadEdge.b, 1.63) + lanes.map((d) => band(d, K.road.b, 0.7)).join("") + band(trace(main), K.road.b, 1.3);
  land += rect(0, -60, 1000, 1060, "url(#limewash-land-sun)");
  let s = `<svg class="lw-land" viewBox="0 -60 1000 1060" preserveAspectRatio="none" aria-hidden="true" focusable="false">${land}</svg>`;

  // ---- the bay, in the places' own small units about the beach's middle: the sea down the left edge and round the sand ----
  const [bx, far, near] = [beach.x / UNIT, -420, 180];
  const shore = steps([[44, far], [40, -300], [30, -170], [19.6, -70], [bx - 34, -8], [bx - 16, 22], [bx, 42], [bx + 22, 66], [bx + 54, 120], [bx + 80, near]], 6);
  const dune = steps([[53, far], [50, -300], [42, -170], [38, -92], [bx + 4, -46], [bx + 46, -27], [bx + 62, 6], [bx + 68, 36], [bx + 80, 66], [bx + 108, 120], [bx + 134, near]], 6);
  const shut = ` L-10 ${near} L-10 ${far}z`;
  const off = (list, d) => list.map(([x, y]) => [x - d, y + d * 0.25]);
  let bay = path(trace(dune) + shut, K.sand.b) + path(trace(off(dune, 9)) + shut, K.sand.l) + path(trace(shore) + shut, K.sea.b) + path(trace(off(shore, 13)) + shut, K.seaDeep.b, op(0.55));
  bay += curve(trace(shore), K.foam.b, 2.2) + curve(trace(off(shore, 7)), K.foam.b, 1, op(0.45)) + palm(bx + 52, 26, 8, K) + palm(bx - 4, -34, 7, K);
  s += `<svg class="lw-bay" style="--by:${beach.y}" viewBox="0 ${far} 210 ${near - far}" aria-hidden="true" focusable="false">${bay}</svg>`;

  // ---- the sky: a stretched band (the far sea, the hills along its foot), and on a taller screen a sun, clouds, a sail ----
  let sky = `<defs><linearGradient id="limewash-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K.sky.b}"/><stop offset="1" stop-color="${K.page.l}"/></linearGradient></defs>` + rect(0, 0, 1000, 100, "url(#limewash-sky)") + rect(0, 86, 1000, 14, K.sea.l) + rect(0, 92, 1000, 8, K.sea.b, 0, op(0.6));
  const hills = (hi, colour, shift) => {
    let d = "M-20 104";
    for (let i = 0; i <= 8; i++) d += ` Q${n(((i + 0.5 + shift) / 8) * 1100 - 20)} ${n(100 - hi * (0.55 + 0.45 * Math.sin(i * 2.3 + shift * 9)))} ${n(((i + 1 + shift) / 8) * 1100 - 20)} 104`;
    return path(d + " V106 H-20z", colour);
  };
  sky += hills(26, K.hill.l, 0.3) + hills(15, K.hill.b, 0);
  const cloud = ell(0, 0, 30, 8, K.white.l, op(0.9)) + circ(-9, -6, 9, K.white.l, op(0.9)) + circ(7, -9, 12, K.white.l, op(0.9));
  s += `<div class="lw-sky"><svg class="lw-sky-band" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${sky}</svg>`;
  s += set("lw-high", 0.16, 0.36, 6, "-27 -27 54 54", circ(0, 0, 26, "#FFF6DC", op(0.35)) + circ(0, 0, 15, "#FFF6DC", op(0.9))) + set("lw-high", 0.4, 0.44, 10, "-32 -22 64 32", cloud) + set("lw-high", 0.78, 0.3, 7.4, "-32 -22 64 32", cloud) + set("lw-high", 0.93, 0.62, 5.4, "-32 -22 64 32", cloud);
  s += set("lw-high", 0.25, 0.9, 1.3, "-5 -11 12 13", poly([[0, 0], [5, 0], [0, -10]], K.white.b) + rect(-4, 0, 11, 2, K.walnut.b, 1)) + "</div>";

  // ---- the trees: five kinds drawn once, each tree a small picture that uses one ----
  const kinds = [tree(0, 0, 10, K, K.leafDeep), tree(0, 0, 10, K, K.leaf), tree(0, 0, 10, K, K.olive), cypress(0, 0, 6.2, K), bush(0, 0, 6, K) + bush(6.6, 1.8, 4.2, K, K.leafDeep)];
  s += `<svg class="lw-kinds" width="0" height="0" aria-hidden="true" focusable="false"><defs>${kinds.map((k, i) => `<g id="limewash-tree-${i}">${k}</g>`).join("")}</defs></svg>`;
  const [wide, mid, tall] = plans;
  const T = SHAPES[2];
  const rnd = chance(41);
  const green = [];
  const [cw, ch] = [62 * tall.u, 46 * tall.u];
  for (let gy = tall.hz; gy < T.h + ch; gy += ch)
    for (let gx = 0; gx < T.w; gx += cw) {
      const [x, y, r, kind] = [gx + rnd() * cw, gy + rnd() * ch, (6.4 + rnd() * 3.4) * tall.u, rnd()];
      if (y > T.h + 4 * tall.u || tall.taken(x, y, r) || rnd() < 0.2) continue;
      // (the same spot on each shorter screen, as shares of the town: is anything in its way there?)
      const [xs, ys] = [x / T.w, (y / T.h - T.top) / (1 - T.top)];
      const free = (pl, g) => !pl.taken(xs * g.w, (g.top + (1 - g.top) * ys) * g.h, (r / T.w) * g.w);
      const tier = !free(mid, SHAPES[1]) ? 2 : !free(wide, SHAPES[0]) ? 1 : 0;
      green.push([ys, set(`lw-tree lw-t${tier}`, xs, ys, (300 * r) / T.w, "-13 -29 30 34", `<use href="#limewash-tree-${kind < 0.12 ? 3 : kind < 0.3 ? 4 : kind < 0.52 ? 0 : kind < 0.82 ? 1 : 2}"/>`)]);
    }
  green.sort((a, b) => a[0] - b[0]);
  return s + green.map((g) => g[1]).join("");
}

/** The town very small, for the framed map on the wall at home: the same shore, road and places as plain marks. */
export function tiny(w, h, K) {
  const at = (x, y) => [x * w, y * h];
  const road = steps(ROAD.map(([x, y]) => at(x, y)), 6);
  let s = rect(0, 0, w, h, K.grass.l) + path(`M0 ${n(h * 0.3)} Q${n(w * 0.07)} ${n(h * 0.5)} ${n(w * 0.16)} ${n(h * 0.58)} Q${n(w * 0.26)} ${n(h * 0.8)} ${n(w * 0.26)} ${n(h)} H0z`, K.sand.b) + path(`M0 ${n(h * 0.42)} Q${n(w * 0.05)} ${n(h * 0.6)} ${n(w * 0.1)} ${n(h * 0.74)} Q${n(w * 0.15)} ${n(h * 0.9)} ${n(w * 0.16)} ${n(h)} H0z`, K.sea.b);
  s += stroke(trace(road), K.road.b, h * 0.06);
  const marks = { house: K.lime, kitchen: K.terra, stall: K.maroon, library: K.slate, clinic: K.white, bazaar: K.marigold, farm: K.barn, school: K.terra, beach: K.marigold };
  for (const p of PLACES) {
    const [x, y] = at(p.x, p.y);
    const k = h * (p.id === "house" ? 0.1 : 0.075);
    s += rect(x - k, y - k * 0.7, k * 2, k * 1.4, marks[p.id].b, k * 0.25) + rect(x - k, y - k * 0.7, k * 2, k * 0.5, marks[p.id].s, k * 0.25);
  }
  for (const [x, y] of [[0.2, 0.44], [0.5, 0.2], [0.62, 0.52], [0.84, 0.74], [0.4, 0.9], [0.8, 0.18]]) s += circ(x * w, y * h, h * 0.045, K.leaf.b);
  return s;
}

