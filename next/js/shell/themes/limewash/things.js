/*
 * Limewash Morning, the small things: pocket money (the coin, the purse), the story's bell, a level of tea as glasses
 * on a tray, the word books' topic pictures, what the room and the family are given, and the stall's shelf of stock.
 * Each is one thing in three flat values with a soft shadow, lit from the upper left; nothing is written on anything.
 */
import { n, palette, mix, poly, rect, circ, ell, path, line, curve, op, star, seat } from "./parts.js";
import { goat, hen } from "./places.js";
import { bigPot, bicycle, kite } from "./home.js";

const under = (cx, cy, rx, ry = rx * 0.14, a = 0.14) => ell(cx, cy, rx, ry, "#4B3317", op(a));

/** The brass coin: a plain disc with the star tile stamped on it; no sign of any real money. */
export const coin = (cx, cy, r, K) =>
  circ(cx, cy + r * 0.07, r, K.brass.d) + circ(cx, cy, r, K.brass.b) + circ(cx, cy, r * 0.8, K.brass.l) + circ(cx, cy, r * 0.72, mix(K.brass.l, K.brass.b, 0.45)) + star(cx, cy, r * 0.5, K.brass.s) + star(cx, cy, r * 0.24, K.brass.l) +
  curve(`M${n(cx - r * 0.62)} ${n(cy - r * 0.2)} A${n(r * 0.66)} ${n(r * 0.66)} 0 0 1 ${n(cx - r * 0.1)} ${n(cy - r * 0.65)}`, "#FFF6D8", r * 0.12, op(0.8));

/** A small glass of tea, as the game serves it: x, y its foot's middle. */
const tea = (x, y, k, K) =>
  path(`M${n(x - 9 * k)} ${n(y - 27 * k)} h${n(18 * k)} l${n(-2.6 * k)} ${n(27 * k)} h${n(-12.8 * k)}z`, "#F3F0E6", op(0.9)) + path(`M${n(x - 8.2 * k)} ${n(y - 20 * k)} h${n(16.4 * k)} l${n(-1.9 * k)} ${n(18.6 * k)} h${n(-12.6 * k)}z`, K.tea.b) + path(`M${n(x)} ${n(y - 20 * k)} h${n(8.2 * k)} l${n(-1.9 * k)} ${n(18.6 * k)} h${n(-6.3 * k)}z`, K.tea.s) +
  ell(x, y - 20 * k, 8.2 * k, 1.9 * k, K.tea.l) + rect(x - 6.6 * k, y - 25 * k, 1.8 * k, 21 * k, "#FFFFFF", k, op(0.55)) + rect(x - 6.4 * k, y - 1.6 * k, 12.8 * k, 1.6 * k, "#E2DED2", 0.8 * k);
const wisp = (x, y, k) => curve(`M${n(x)} ${n(y)} q${n(-4 * k)} ${n(-5 * k)} 0 ${n(-10 * k)} q${n(4 * k)} ${n(-5 * k)} 0 ${n(-10 * k)}`, "#FFFFFF", 2.2 * k, op(0.8));
/** The walnut tray with its raised edge, seen from the front and above. */
const tray = (x, y, w, K) => rect(x, y - 1, w, 13, K.walnut.s, 6) + rect(x, y - 7, w, 15, K.walnut.l, 7) + rect(x + 4, y - 5, w - 8, 10, K.walnut.b, 5) + rect(x + 4, y - 3.4, w - 8, 8.4, mix(K.walnut.b, K.walnut.l, 0.62), 4.2);
/** A jar with a walnut lid; fill = what is in it. */
const jar = (x, y, w, h, fill, K) => rect(x, y - h, w, h, "#EEF1EA", w * 0.22, op(0.92)) + rect(x + 1.4, y - h * 0.74, w - 2.8, h * 0.74 - 1.4, fill.b, w * 0.16) + rect(x + w * 0.5, y - h * 0.74, w * 0.5 - 1.4, h * 0.74 - 1.4, fill.s, w * 0.16) + rect(x + 2.6, y - h + 3, 1.8, h - 7, "#FFFFFF", 1, op(0.6)) + rect(x - 1, y - h - 4.4, w + 2, 6, K.walnut.b, 2) + rect(x - 1, y - h - 4.4, w + 2, 2, K.walnut.l, 1);

/** A face for a round frame: nobody in particular. cover: a cap, a scarf, or hair. */
function face(cx, cy, r, K, skin, kind) {
  let s = circ(cx, cy, r, K.brass.b) + circ(cx, cy, r - 1.8, K.sagePale.b);
  const R = r - 1.8;
  // the shoulders fill the foot of the frame: a slice of its own circle, so nothing needs cutting off
  let b = path(`M${n(cx - R * 0.893)} ${n(cy + R * 0.45)} Q${n(cx)} ${n(cy + R * 0.12)} ${n(cx + R * 0.893)} ${n(cy + R * 0.45)} A${n(R)} ${n(R)} 0 0 1 ${n(cx - R * 0.893)} ${n(cy + R * 0.45)}z`, kind === "scarf" ? K.maroon.b : kind === "cap" ? K.cloth.b : K.indigo.b);
  if (kind === "scarf") b += circ(cx, cy - r * 0.06, r * 0.62, K.maroon.b) + ell(cx, cy + r * 0.02, r * 0.42, r * 0.47, skin);
  else b += circ(cx, cy - r * 0.02, r * 0.46, skin) + (kind === "cap" ? path(`M${n(cx - r * 0.46)} ${n(cy - r * 0.14)} a${n(r * 0.46)} ${n(r * 0.46)} 0 0 1 ${n(r * 0.92)} 0z`, K.white.b) + path(`M${n(cx - r * 0.34)} ${n(cy + r * 0.2)} q${n(r * 0.34)} ${n(r * 0.42)} ${n(r * 0.68)} 0 q${n(-r * 0.34)} ${n(r * 0.14)} ${n(-r * 0.68)} 0z`, K.white.b) : path(`M${n(cx - r * 0.5)} ${n(cy)} a${n(r * 0.5)} ${n(r * 0.52)} 0 0 1 ${n(r)} 0 q${n(-r * 0.3)} ${n(-r * 0.42)} ${n(-r)} 0z`, K.walnutDark.b));
  b += circ(cx - r * 0.17, cy + r * 0.02, r * 0.05, K.ink.b) + circ(cx + r * 0.17, cy + r * 0.02, r * 0.05, K.ink.b) + curve(`M${n(cx - r * 0.12)} ${n(cy + r * 0.2)} q${n(r * 0.12)} ${n(r * 0.1)} ${n(r * 0.24)} 0`, K.ink.b, r * 0.05, op(0.7));
  return s + b;
}

/** An open hand, palm out, with a cuff: the picture of the body, and (with its little arcs) of hello. */
const hand = (K, wave) =>
  (wave ? curve("M9 20 q-4 6 -2 13 M15 14 q-3 4 -3 8 M55 14 q4 5 4 12", K.brass.b, 2.2) : "") +
  seat(
    rect(-9, 12, 18, 12, K.maroon.b, 3) + rect(0, 12, 9, 12, K.maroon.s, 3) + rect(-10, 10, 20, 4, K.maroon.l, 2) +
      path("M-9 12 V-4 L-15 -11 a3 3 0 0 1 5 -3.4 L-5.6 -9 V-22 a2.6 2.6 0 0 1 5.2 0 V-11 V-25 a2.6 2.6 0 0 1 5.2 0 V-11 V-22.6 a2.6 2.6 0 0 1 5.2 0 V-9 V-17 a2.4 2.4 0 0 1 4.8 0 V2 q0 6 -4 10z", K.skin.b) +
      path("M4.8 -11 V-22.6 a2.6 2.6 0 0 1 5.2 0 V-9 V-17 a2.4 2.4 0 0 1 4.8 0 V2 q0 6 -4 10 H4.8z", K.skin.s) + curve("M-4 2 q5 4 10 0", K.skin.d, 1, op(0.6)),
    32, 36, wave ? 1.05 : 1.12, wave ? " rotate(-12)" : ""
  );

/** A folded cloth: a soft block with its fold at the front. */
const fold = (x, y, w, h, c) => rect(x, y, w, h, c.b, h * 0.3) + rect(x, y + h * 0.56, w, h * 0.44, c.s, h * 0.22) + rect(x + 3, y + 2, w * 0.4, h * 0.2, c.l, h * 0.1, op(0.7));

/** The brass lamp with its cloth shade; lit: the shade glows and throws a soft light. */
const lamp = (K, lit) =>
  under(25, 116, 17, 3.2) + (lit ? circ(25, 30, 30, "#FFE9B0", op(0.35)) + circ(25, 30, 20, "#FFE9B0", op(0.35)) : "") + rect(23.2, 46, 3.6, 58, K.brass.b) + rect(25, 46, 1.8, 58, K.brass.s) + circ(25, 62, 4, K.brass.b) + circ(24, 61, 1.6, K.brass.l) +
  path("M11 114 q14 -12 28 0 v2 h-28z", K.brass.b) + path("M25 108 q8 0 14 6 v2 h-14z", K.brass.s) + poly([[9, 46], [15, 12], [35, 12], [41, 46]], lit ? "#FBE3A0" : K.cloth.b) + poly([[25, 12], [35, 12], [41, 46], [25, 46]], lit ? "#F3CF7C" : K.cloth.s) + rect(9, 43, 32, 3.4, lit ? "#E8B95A" : K.stone.s, 1.4) + rect(15, 11, 20, 2.6, lit ? "#E8B95A" : K.stone.s, 1.2);

/** Flowers in a brass vase. */
const flowers = (K) =>
  under(25, 66, 15, 2.8) + curve("M25 44 V20 M21 44 L14 25 M29 44 L37 24 M24 44 L20 16", K.leafDeep.b, 1.8) + ell(18, 34, 5, 2.2, K.leaf.b, ` transform="rotate(-40 18 34)"`) + ell(33, 34, 5, 2.2, K.leaf.l, ` transform="rotate(40 33 34)"`) +
  [[25, 17, 6.4, K.maroon], [13, 23, 5.4, K.marigold], [38, 22, 5.6, K.rose], [20, 12, 4.4, K.butter]].map(([x, y, r, c]) => circ(x, y, r, c.b) + circ(x - r * 0.25, y - r * 0.25, r * 0.55, c.l) + circ(x, y, r * 0.3, K.brass.b)).join("") +
  path("M17 41 h16 l-2 12 q1.4 11 -6 11 q-7.4 0 -6 -11z", K.brass.b) + path("M25 41 h8 l-2 12 q1.4 11 -6 11z", K.brass.s) + rect(16, 39.4, 18, 3, K.brass.l, 1.5) + rect(19.6, 44, 2, 14, "#FFF3CF", 1, op(0.6));

/** Two cushions leaning together. */
const cushions = (K, a = K.indigo, b = K.marigold) =>
  under(45, 46.5, 40, 3.4) + seat(rect(-20, -15, 40, 30, a.b, 9) + rect(0, -15, 20, 30, a.s, 9) + rect(-8, -15, 16, 30, a.b) + star(0, 0, 7, a.l), 25, 28, 1, " rotate(-9)") + seat(rect(-20, -16, 40, 32, b.b, 9) + rect(0, -16, 20, 32, b.s, 9) + rect(-8, -16, 16, 32, b.b) + rect(-12, -3, 24, 2.4, K.card.b, 1.2) + rect(-12, 3, 24, 2.4, K.card.b, 1.2), 63, 27, 1, " rotate(7)");

/** A plain cap for a grandfather: cream, with a band of small stitches. */
const cap = (cx, cy, k, K) => path(`M${n(cx - 20 * k)} ${n(cy)} q0 ${n(-22 * k)} ${n(20 * k)} ${n(-22 * k)} q${n(20 * k)} 0 ${n(20 * k)} ${n(22 * k)}z`, K.white.b) + path(`M${n(cx)} ${n(cy - 22 * k)} q${n(20 * k)} 0 ${n(20 * k)} ${n(22 * k)} h${n(-20 * k)}z`, K.cloth.b) + rect(cx - 21 * k, cy - 2 * k, 42 * k, 7 * k, K.cloth.b, 3 * k) + rect(cx, cy - 2 * k, 21 * k, 7 * k, K.cloth.s, 3 * k) + [-14, -7, 0, 7, 14].map((dx) => star(cx + dx * k, cy - 8.5 * k, 2 * k, K.stone.s)).join("") + curve(`M${n(cx - 15 * k)} ${n(cy - 14 * k)} q${n(15 * k)} ${n(-7 * k)} ${n(30 * k)} 0`, K.stone.s, 0.9 * k);

/** A football in the house's colours. */
const ball = (cx, cy, r, K) =>
  circ(cx, cy, r, K.card.b) + path(`M${n(cx)} ${n(cy - r)} a${n(r)} ${n(r)} 0 0 1 0 ${n(r * 2)} a${n(r * 1.5)} ${n(r * 1.5)} 0 0 0 0 ${n(-r * 2)}z`, K.stone.b) +
  poly([0, 1, 2, 3, 4].map((i) => [cx + Math.sin((i * 2 * Math.PI) / 5) * r * 0.36, cy - Math.cos((i * 2 * Math.PI) / 5) * r * 0.36]), K.maroon.b) +
  [0, 1, 2, 3, 4].map((i) => { const a = (i * 2 * Math.PI) / 5; return line(cx + Math.sin(a) * r * 0.36, cy - Math.cos(a) * r * 0.36, cx + Math.sin(a) * r * 0.74, cy - Math.cos(a) * r * 0.74, K.maroon.b, r * 0.07) + poly([[cx + Math.sin(a - 0.3) * r * 0.98, cy - Math.cos(a - 0.3) * r * 0.98], [cx + Math.sin(a) * r * 0.74, cy - Math.cos(a) * r * 0.74], [cx + Math.sin(a + 0.3) * r * 0.98, cy - Math.cos(a + 0.3) * r * 0.98]], K.maroon.s); }).join("");

/** A folded shawl: sage, a maroon border with a line of brass, tassels along one end. */
const shawl = (K) =>
  under(35, 46.5, 30, 3) + [10, 18, 26, 44, 52, 60].map((x) => line(x, 42, x, 47.5, K.maroon.b, 1.4)).join("") + rect(4, 22, 62, 22, K.sageDeep.b, 6) + rect(4, 34, 62, 10, K.maroon.b, 5) + rect(4, 34, 62, 2, K.brass.l) + rect(4, 12, 62, 16, K.sage.b, 6) + rect(4, 20, 62, 8, K.sage.s, 4) + rect(10, 15, 26, 3, K.sage.l, 1.5) + [14, 26, 38, 50].map((x) => star(x + 3, 39.4, 2.2, K.brass.l)).join("");

/** A string of lights along the wall, hung in two swags; each: how many lamps a swag carries; k: the lamps' size. */
const lights = (K, lit, w = 300, each = 5, k = 1) => {
  const dip = 34 * k;
  let s = curve(`M0 6 Q${n(w * 0.25)} ${n(6 + dip)} ${n(w * 0.5)} 7 Q${n(w * 0.75)} ${n(6 + dip)} ${n(w)} 6`, K.walnutDark.b, 1.2 * k);
  for (let half = 0; half < 2; half++)
    for (let i = 0; i < each; i++) {
      const t = (i + 0.5) / each;
      const [x, y] = [w * (half * 0.5 + t * 0.5), 6 + 2 * t * (1 - t) * dip];
      const c = [K.marigold, K.maroon, K.butter, K.teal][(half * each + i) % 4];
      s += (lit ? circ(x, y + 7 * k, 10 * k, "#FFE9B0", op(0.4)) : "") + rect(x - 1.6 * k, y + 0.2 * k, 3.2 * k, 3.2 * k, K.walnutDark.b, 0.8 * k) + ell(x, y + 7.6 * k, 4 * k, 5.6 * k, lit ? c.l : c.b) + ell(x - 1.2 * k, y + 6 * k, 1.4 * k, 2.2 * k, "#FFFFFF", op(lit ? 0.8 : 0.4));
    }
  return s;
};

/** A rug lying on the floor, seen from the front and above: maroon with a cream and sage border, fringed ends. */
const rug = (K, w = 220, h = 40) =>
  poly([[14, 4], [w - 14, 4], [w, h - 4], [0, h - 4]], K.maroon.b) + poly([[20, 8], [w - 20, 8], [w - 9, h - 8], [9, h - 8]], K.card.b) + poly([[24, 10.4], [w - 24, 10.4], [w - 15, h - 10.4], [15, h - 10.4]], K.maroon.l) +
  poly([[36, 14], [w - 36, 14], [w - 30, h - 14], [30, h - 14]], K.sage.b) + [0.3, 0.5, 0.7].map((t) => star(w * t, h / 2, 4.6, K.butter.b)).join("") +
  Array.from({ length: 9 }, (_, i) => line(2 + i * 1.6, h - 4 - i * 3.6, -1 + i * 1.6, h - 3 - i * 3.6, K.card.s, 1) + line(w - 2 - i * 1.6, h - 4 - i * 3.6, w + 1 - i * 1.6, h - 3 - i * 3.6, K.card.s, 1)).join("");

/** A pot plant that has grown a leaf for every finished day. */
const plant = (K, leaves) => under(30, 106.5, 20, 3.4) + bigPot(30, 104, 0.86, K, Math.max(3, leaves + 2));

export const things = {
  coin: () => coin(16, 15.6, 14, palette()),

  /** The purse: a small maroon cloth bag drawn shut with a brass cord, the star printed on it. */
  purse() {
    const K = palette();
    return (
      under(25, 45.4, 16, 2.2) + path("M14 9 Q19 13.5 24 10 Q29 13.5 34 9 L37 20 H11z", K.maroon.l) + path("M24 10 Q29 13.5 34 9 L37 20 H24z", K.maroon.b) +
      path("M12 20 Q3 30 6.4 39 Q9.6 46 24 46 Q38.4 46 41.6 39 Q45 30 36 20z", K.maroon.b) + path("M24 20 H36 Q45 30 41.6 39 Q38.4 46 24 46z", K.maroon.s) + path("M13 22 Q7 30 9.4 37 Q11 41 15 43 Q10 33 17 22z", K.maroon.l, op(0.7)) +
      star(24, 33.4, 7, K.butter.b) + star(24, 33.4, 3, K.maroon.b) + rect(10.6, 17.6, 26.8, 4, K.brass.b, 2) + rect(10.6, 17.6, 26.8, 1.6, K.brass.l, 0.8) + curve("M32 21 q5 3 4 8", K.brass.b, 1.4) + circ(36.2, 30, 2, K.brass.l)
    );
  },

  /** The story's bell: brass, hung from a small walnut bracket. */
  bell() {
    const K = palette();
    return (
      rect(11, 0, 10, 3.4, K.walnut.b, 1.4) + curve("M16 3.4 v3", K.brass.s, 2) + circ(16, 35.4, 3.2, K.brass.d) +
      path("M16 6.4 C8.6 6.4 8 16 7 25 L3.4 30.4 H28.6 L25 25 C24 16 23.4 6.4 16 6.4z", K.brass.b) + path("M16 6.4 C23.4 6.4 24 16 25 25 L28.6 30.4 H16z", K.brass.s) + rect(2.6, 29.4, 26.8, 3.4, K.brass.l, 1.7) + rect(16, 29.4, 13.4, 3.4, K.brass.b, 1.7) +
      curve("M11.6 10.4 C9.6 14 9.6 20 8.8 26", "#FFF3CF", 1.8, op(0.75))
    );
  },

  /** A level of tea, by how much it holds: one glass; two; a tray of three; a full tray with the spices beside it. */
  "level.chai"(o = {}) {
    const K = palette();
    const level = Math.max(1, Math.min(4, o.n || 1));
    if (level === 1) return under(75, 89, 26, 4) + wisp(75, 40, 1) + tea(75, 88, 1.7, K);
    if (level === 2) return under(75, 89, 44, 4.4) + wisp(55, 44, 0.9) + wisp(95, 44, 0.9) + tea(55, 88, 1.5, K) + tea(95, 88, 1.5, K);
    const cups = level === 3 ? [45, 75, 105] : [36, 62, 88, 114];
    return (
      under(75, 95, 66, 4.6) + (level === 4 ? jar(8, 58, 13, 20, K.leaf, K) + jar(129, 58, 13, 20, K.hay, K) : "") + tray(level === 3 ? 20 : 14, 84, level === 3 ? 110 : 122, K) +
      cups.map((x) => wisp(x, 42, 0.7) + tea(x, 84, 1.25, K)).join("") + (level === 4 ? ell(27, 90, 4, 2.4, K.leaf.b) + ell(33, 92.6, 3.6, 2.2, K.leaf.l) + rect(118, 89, 9, 3, K.walnut.l, 1.5) + rect(122, 91.4, 8, 2.6, K.walnut.b, 1.3) : "")
    );
  },

  // ---- the word books' topics ----
  /** A pan and a ladle. */
  "topic.kitchen"() {
    const K = palette();
    return under(30, 54.6, 24, 3.4) + curve("M40 10 L27 33", K.brass.b, 3) + circ(25.4, 36, 6, K.brass.s) + rect(8, 30, 36, 22, K.steel.b, 5) + rect(26, 30, 18, 22, K.steel.s, 5) + rect(20, 30, 12, 22, K.steel.b) + rect(11, 33, 3, 15, "#FFFFFF", 1.5, op(0.6)) + rect(6, 27.6, 40, 4.6, K.steel.d, 2.3) + rect(44, 32, 16, 5, K.walnut.b, 2.5) + rect(52, 32, 8, 5, K.walnut.s, 2.5) + wisp(20, 24, 0.55) + wisp(31, 22, 0.55);
  },
  /** A bowl of fruit. */
  "topic.food"() {
    const K = palette();
    return under(32, 56, 24, 3.4) + circ(21, 27, 10, K.maroon.l) + circ(18, 24, 4, K.rose.b, op(0.7)) + circ(42, 26, 10.4, K.marigold.b) + circ(39, 23, 4, K.butter.b, op(0.8)) + ell(31, 19, 7.6, 9.6, K.leaf.b) + ell(29, 16, 3, 4.6, K.leaf.l) + rect(30.4, 6.4, 1.6, 5, K.walnut.b, 0.8) + ell(35, 8.6, 4, 1.8, K.leafDeep.b, ` transform="rotate(-24 35 8.6)"`) + path("M7 32 H57 Q55 54 32 54 Q9 54 7 32z", K.card.b) + path("M32 32 H57 Q55 54 32 54z", K.stone.b) + rect(7, 31, 50, 4.4, K.maroon.b, 2.2) + rect(22, 52, 20, 3.6, K.stone.s, 1.8);
  },
  /** Three faces in round frames. */
  "topic.family"() {
    const K = palette();
    return face(18, 43, 14, K, "#B88A64", "hair") + face(46, 43, 14, K, K.skin.b, "scarf") + face(32, 19, 15, K, "#C79F7C", "cap");
  },
  "topic.hello": () => hand(palette(), true),
  /** Three dots on a tile. */
  "topic.numbers"() {
    const K = palette();
    return under(32, 57, 22, 3) + rect(10, 11, 44, 44, K.sage.s, 9) + rect(10, 8, 44, 44, K.card.b, 9) + rect(13.4, 11.4, 37.2, 37.2, K.sagePale.b, 6.5) + [[22, 20], [32, 30], [42, 40]].map(([x, y]) => circ(x, y, 5, K.maroon.b) + circ(x - 1.4, y - 1.4, 1.8, K.maroon.l)).join("");
  },
  /** A fan of swatches. */
  "topic.colours"() {
    const K = palette();
    return [[-52, K.maroon], [-26, K.terra], [0, K.marigold], [26, K.sage], [52, K.indigo]].map(([deg, c]) => seat(rect(-6.5, -42, 13, 44, c.b, 4) + rect(0, -42, 6.5, 44, c.s, 4) + rect(-2, -42, 6, 44, c.b), 32, 54, 1, ` rotate(${deg})`)).join("") + circ(32, 52, 4.4, K.brass.b) + circ(31, 51, 1.6, K.brass.l);
  },
  "topic.body": () => hand(palette(), false),
  /** A door and a key. */
  "topic.home"() {
    const K = palette();
    return under(26, 57, 20, 3) + path("M8 56 V26 a15 15 0 0 1 30 0 V56z", K.white.b) + path("M11 56 V26 a12 12 0 0 1 24 0 V56z", K.sage.b) + path("M23 14 a12 12 0 0 1 12 12 V56 H23z", K.sage.s) + circ(20, 38, 1.8, K.brass.l) + rect(6, 55, 34, 3, K.stone.s, 1.5) + seat(circ(0, 0, 7, K.brass.b) + circ(0, 0, 3, K.page.b) + rect(-1.8, 6, 3.6, 18, K.brass.b, 1) + rect(1.8, 16, 5, 3, K.brass.s, 1) + rect(1.8, 21, 3.6, 3, K.brass.s, 1), 51, 22, 1, " rotate(18)");
  },
  /** A folded shirt. */
  "topic.clothes"() {
    const K = palette();
    return under(32, 55, 24, 3.2) + rect(11, 16, 42, 38, K.indigo.b, 5) + rect(32, 16, 21, 38, K.indigo.s, 5) + rect(26, 16, 12, 38, K.indigo.b) + poly([[22, 16], [32, 26], [42, 16], [38, 12], [32, 17], [26, 12]], K.indigo.l) + line(32, 26, 32, 53, K.indigo.d, 1.2) + circ(32, 32, 1.1, K.card.b) + circ(32, 39, 1.1, K.card.b) + circ(32, 46, 1.1, K.card.b) + rect(11, 44, 42, 2, K.indigo.d, 0, op(0.35));
  },
  /** A goat and a hen. */
  "topic.animals"() {
    const K = palette();
    return ell(32, 54, 28, 6, K.grass.b) + seat(goat(0, 0, K), 24, 51, 2.5) + seat(hen(0, 0, K), 50, 53, 2);
  },
  /** A sun behind a cloud. */
  "topic.sky"() {
    return circ(41, 23, 17, "#FBDF95", op(0.45)) + circ(41, 23, 12, "#F4C760") + circ(38, 20, 5, "#FBDF95") + path("M12 50 a9 9 0 0 1 1.6 -17.8 a12.4 12.4 0 0 1 23.6 2 a8.2 8.2 0 0 1 3.4 15.8z", "#FFFDF6") + path("M12 50 a9 9 0 0 1 -5.4 -3.4 q16 4 38 -2 a8.2 8.2 0 0 1 -4 5.4z", "#E6E4DA");
  },
  /** A big glass beside a small one. */
  "topic.describe"() {
    const K = palette();
    return under(30, 57, 26, 3.2) + tea(21, 56, 1.75, K) + tea(49, 56, 0.9, K);
  },

  // ---- what the room and the family are given ----
  "room.rug": () => rug(palette()),
  "room.cushions": () => cushions(palette()),
  "room.lamp": (o = {}) => lamp(palette(), !!o.lit),
  "room.plant": (o = {}) => plant(palette(), Math.max(1, Math.min(8, o.leaves || 1))),
  "room.flowers": () => flowers(palette()),
  "room.lights": (o = {}) => lights(palette(), !!o.lit),
  /** A new cap, on its brass hook by the door. */
  "gift.nana"() {
    const K = palette();
    return rect(22, 2, 16, 5, K.walnut.b, 2) + curve("M30 7 v6 q0 3 3 3", K.brass.b, 2.2) + cap(30, 38, 1, K);
  },
  "gift.ali": () => under(25, 46.6, 17, 3) + ball(25, 26, 19, palette()),
  "gift.nani": () => shawl(palette()),
  "map.kite": () => kite(palette()),
  "map.bicycle": (o = {}) => bicycle(/^#/.test(o.colour || "") ? o.colour : palette().maroon.b, palette()),

  // ---- the stall's stock: each thing by itself on a tile ----
  /** A colourway: three folded cloths in its colours. */
  "stock.way"(o = {}) {
    const three = (h) => ({ l: mix(h, "#FFF6E2", 0.3), b: h, s: mix(h, "#4B3317", 0.17) });
    const ok = (h, or) => three(/^#[0-9a-f]{6}$/i.test(h || "") ? h : or);
    return under(48, 78, 36, 4) + fold(14, 54, 68, 22, ok(o.main, "#7F1D31")) + fold(19, 36, 58, 20, ok(o.second, "#B56576")) + fold(25, 20, 46, 18, ok(o.accent, "#F1DADF"));
  },
  "stock.flowers": () => seat(flowers(palette()), 16, 5, 1.28),
  /** Six stickers: a glass of tea, a kettle, a sun, a cat, a kite, a star tile. */
  "stock.stickers-1"() {
    const K = palette();
    const disc = (x, y, deg, c, inner) => seat(circ(0.6, 1, 14, "#4B3317", op(0.12)) + circ(0, 0, 14, K.card.b) + circ(0, 0, 11.8, c) + inner, x, y, 1, ` rotate(${deg})`);
    const cat = path("M-6 6 q-2 -9 0 -11 l-1 -5 l4 3 q3 -1 6 0 l4 -3 l-1 5 q2 2 0 11z", K.walnutDark.b) + circ(-2.4, -2.4, 0.9, K.butter.b) + circ(2.4, -2.4, 0.9, K.butter.b);
    const kettle = path("M-7 6 q-1.6 -10 7 -10 q8.6 0 7 10z", K.steel.b) + rect(-2, -6.4, 4, 2.6, K.walnut.b, 1) + curve("M6.4 -1 q4 -1 4.6 -4", K.steel.b, 2) + curve("M-5 -4 q5 -7 10 0", K.walnut.b, 1.6);
    return (
      disc(20, 22, -8, K.sagePale.b, seat(tea(0, 0, 0.62, K), 0, 8)) + disc(49, 19, 5, K.butter.l, kettle) + disc(77, 23, -4, K.sky.b, circ(0, 0, 6, "#F4C760") + circ(-1.6, -1.6, 2.4, "#FBDF95")) +
      disc(21, 54, 6, K.rose.l, cat) + disc(49, 53, -6, K.sagePale.b, seat(kite(K), -6.6, -8.4, 0.22)) + disc(77, 56, 7, K.maroon.b, star(0, 0, 8, K.butter.b) + star(0, 0, 3.4, K.maroon.b)) + under(48, 82, 34, 3, 0.08)
    );
  },
  /** A tin of paint and a brush: the front door in a new colour. */
  "stock.door-paint"() {
    const K = palette();
    return (
      under(46, 84.6, 34, 4) + rect(18, 40, 46, 44, K.steel.b, 5) + rect(44, 40, 20, 44, K.steel.s, 5) + rect(36, 40, 16, 44, K.steel.b) + rect(18, 52, 46, 20, K.indigo.b) + rect(44, 52, 20, 20, K.indigo.s) + rect(22, 44, 3, 36, "#FFFFFF", 1.5, op(0.6)) +
      ell(41, 40, 23, 5.4, K.steel.d) + ell(41, 40, 19.6, 4, K.indigo.l) + curve("M18 40 Q41 12 64 40", K.steel.d, 2) + path("M54 40 q2 9 -2 12 q-3.4 -2 -1 -12z", K.indigo.l) +
      seat(rect(-4, 0, 8, 30, K.walnut.b, 3) + rect(0, 0, 4, 30, K.walnut.s, 3) + rect(-6.4, -6, 12.8, 8, K.brass.b, 1.6) + path("M-6 -6 h12 l-1 -15 q-5 -4 -10 0z", K.terra.b) + path("M0 -6 h6 l-1 -15 q-2.6 -2 -5 -2.4z", K.terra.s), 72, 34, 1, " rotate(24)") + circ(76, 78, 4, K.marigold.b) + circ(84, 70, 2.6, K.terra.b)
    );
  },
  "stock.cushions": () => seat(cushions(palette(), palette().sageDeep, palette().terra), 3, 22, 1),
  "stock.rug": () => under(48, 60, 42, 3.4) + seat(rug(palette(), 220, 70), 6, 32, 0.38),
  /** A cover style for the day books: two covers, one cloth, one printed with stars. */
  "stock.book-cover"() {
    const K = palette();
    const cover = (c, inner) => rect(-17, -23, 36, 48, "#4B3317", 4, op(0.14)) + rect(-18, -25, 36, 48, c.b, 4) + rect(-18, -25, 6, 48, c.s, 3) + rect(-12, -25, 1.4, 48, c.l) + inner;
    return seat(cover(K.indigo, [[-4, -12], [8, -12], [-4, 2], [8, 2], [2, -5], [2, 10]].map(([x, y]) => star(x, y, 3.6, K.butter.b)).join("")), 34, 46, 1, " rotate(-8)") + seat(cover(K.terra, rect(-7, -15, 19, 14, K.card.b, 2) + rect(-7, 5, 19, 2.4, K.clay.b, 1.2) + rect(-7, 11, 12, 2.4, K.clay.b, 1.2)), 62, 52, 1, " rotate(7)");
  },
  "stock.lamp": () => seat(lamp(palette(), true), 29, 12, 0.66),
  "stock.plant": () => seat(plant(palette(), 4), 23, 8, 0.78),
  /** A new cap for a grandfather, on a fold of cloth. */
  "stock.gift-nana"() {
    const K = palette();
    return under(48, 72, 36, 4) + fold(14, 56, 68, 14, K.sage) + cap(48, 58, 1.35, K);
  },
  "stock.gift-ali": () => under(48, 80.6, 28, 4) + ball(48, 50, 30, palette()),
  "stock.gift-nani": () => seat(shawl(palette()), 4, 14, 1.26),
  "stock.lights": () => seat(lights(palette(), true, 84, 3, 1.5), 6, 22),
  "stock.kite": () => seat(kite(palette()), 14, 4, 1.12),
  "stock.bicycle": () => seat(bicycle(palette().maroon.b, palette()), 5, 20, 1.22),
};

export { tea, tray, jar, wisp, under };
