/*
 * Limewash Morning, the house: the room at home and the things on its wall, the front door from the street (the start
 * and the morning door), and the day's sky seen through a doorway. The room is the game's own kitchen carried on: the
 * same cream wall with one slant of sun, sage panelling where the kitchen has its sage cupboards, walnut underfoot,
 * brass for whatever shines.
 *
 *   room({ w, h, light, tag, k }) -> the room's wall and floor for a room of any shape (k: how much its bands are grown)
 *   the rest are pictures in the boxes the shell's art list gives them
 */
import { n, palette, mix, poly, rect, circ, ell, path, line, curve, op, pot, boxed, seat, star } from "./parts.js";
import { tiny } from "./town.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v == null ? a : v));

// ---------- the sky through a door or behind the house ----------

const SKIES = {
  sunny: ["#C6DEE2", "#F6ECD2"],
  cloudy: ["#D5DAD6", "#EFE9DA"],
  rainy: ["#AEBDC4", "#D9DED8"],
  evening: ["#2B3350", "#8A7FA0"],
};

/** The day's sky in a box, in flat bands from high to low: sunny, cloudy or rainy by day; dusk with a moon at evening. */
export function sky(x, y, w, h, kind = "sunny", evening = false) {
  const [hi, lo] = SKIES[evening ? "evening" : SKIES[kind] ? kind : "sunny"];
  const m = Math.min(w, h);
  let s = "";
  for (let i = 0; i < 6; i++) s += rect(x, y + (h * i) / 6 - 0.3, w, h / 6 + 0.6, mix(hi, lo, i / 5));
  const cloud = (cx, cy, k, fill, a = 0.95) => ell(cx, cy, 26 * k, 7.5 * k, fill, op(a)) + circ(cx - 8 * k, cy - 6 * k, 8.5 * k, fill, op(a)) + circ(cx + 6 * k, cy - 8.5 * k, 11 * k, fill, op(a));
  if (evening) {
    s += circ(x + w * 0.7, y + h * 0.24, m * 0.085, "#FBF1D3") + circ(x + w * 0.7 + m * 0.035, y + h * 0.24 - m * 0.02, m * 0.075, mix(hi, lo, 0.2));
    for (const [sx, sy, r] of [[0.18, 0.14, 1], [0.36, 0.3, 0.7], [0.52, 0.1, 0.8], [0.88, 0.42, 0.9], [0.26, 0.5, 0.6]]) s += circ(x + w * sx, y + h * sy, (r * m) / 90, "#FBF1D3", op(0.9));
    return s;
  }
  const k = m / 110;
  if (kind === "cloudy" || kind === "rainy") {
    const c = kind === "rainy" ? "#EDF0EC" : "#FBF8F0";
    s += cloud(x + w * 0.3, y + h * 0.26, k * 1.25, c) + cloud(x + w * 0.72, y + h * 0.4, k * 1.05, c) + cloud(x + w * 0.56, y + h * 0.14, k * 0.8, c, 0.8);
    if (kind === "rainy") for (let i = 0; i < 16; i++) s += line(x + w * (0.05 + i * 0.06), y + h * (0.52 + ((i * 5) % 4) * 0.1), x + w * (0.05 + i * 0.06) - m * 0.03, y + h * (0.52 + ((i * 5) % 4) * 0.1) + m * 0.08, "#7E8FAE", Math.max(0.8, m / 90), op(0.7));
    return s;
  }
  return s + circ(x + w * 0.7, y + h * 0.25, m * 0.2, "#FFF3C9", op(0.5)) + circ(x + w * 0.7, y + h * 0.25, m * 0.115, "#FBDF95") + cloud(x + w * 0.27, y + h * 0.4, k, "#FFFDF6");
}

// ---------- doors ----------

/** A door's leaf with sunk panels: the leaf in its base value, each panel edged dark above and light below. */
function leaf(x, y, w, h, c, rows = [0.36, 0.44]) {
  let s = rect(x, y, w, h, c.b);
  let py = y + h * 0.07;
  for (const share of rows) {
    const ph = h * share;
    s += rect(x + w * 0.16, py, w * 0.68, ph, c.s, 2) + rect(x + w * 0.16 + 1.6, py + 1.8, w * 0.68 - 1.6, ph - 1.8, c.l, 2) + rect(x + w * 0.16 + 1.6, py + 1.8, w * 0.68 - 3.4, ph - 3.8, c.b, 1.6);
    py += ph + h * 0.06;
  }
  return s;
}

/**
 * The family's front door, the same door wherever it is seen: an arch in a pale surround, and a door in two halves,
 * so the top can stand open while the bottom stays shut and she can lean on it. Its sill is at x..x+w, y.
 *   open: 0 shut .. 1 the top half folded right back        through: what is seen through the open top (markup drawn
 *   in the door's own box, 0..w by 0..h), or a dim warm hall        tag: a name for this picture's own cut-out
 */
function stableDoor(x, y, w, h, c, K, { open = 0, through = null, tag = "door" } = {}) {
  const r = w / 2;
  const spring = y - h + r; // where the arch starts
  const ledge = y - h * 0.435; // the top of the lower half: where an arm rests
  const arch = (grow, fill) => path(`M${n(x - grow)} ${n(y)} V${n(spring)} a${n(r + grow)} ${n(r + grow)} 0 0 1 ${n(w + grow * 2)} 0 V${n(y)}z`, fill);
  const id = `limewash-${tag}`;
  const o = clamp(open);
  let s = arch(w * 0.11, K.white.b) + arch(w * 0.045, K.stone.b);
  let inside = through ? `<g transform="translate(${n(x)} ${n(y - h)})">${through}</g>` : rect(x, y - h, w, h, "#5A4032") + poly([[x, y], [x + w, y], [x + w * 0.8, y - h * 0.16], [x + w * 0.2, y - h * 0.16]], "#8A6A52");
  // the top half: two leaves, each with one long panel; as they open they narrow against the jambs and fall into shade
  const lw = r * (1 - o * 0.8);
  const top = (lx, dark) => {
    const col = dark ? { b: c.s, s: c.d, l: c.b } : c;
    return rect(lx, y - h, lw, ledge - (y - h), col.b) + (lw > r * 0.5 ? rect(lx + lw * 0.2, spring - r * 0.38, lw * 0.6, ledge - spring + r * 0.38 - h * 0.05, col.s, lw * 0.3) + rect(lx + lw * 0.2 + 1.4, spring - r * 0.38 + 1.6, lw * 0.6 - 1.4, ledge - spring + r * 0.38 - h * 0.05 - 1.6, col.l, lw * 0.3) + rect(lx + lw * 0.2 + 1.4, spring - r * 0.38 + 1.6, lw * 0.6 - 3, ledge - spring + r * 0.38 - h * 0.05 - 3.4, col.b, lw * 0.28) : "");
  };
  inside += top(x, o > 0.3) + top(x + w - lw, o > 0.3) + (o < 0.05 ? rect(x + r - 0.7, y - h, 1.4, ledge - (y - h), c.d) : "");
  s += `<clipPath id="${id}"><path d="M${n(x)} ${n(y)} V${n(spring)} a${n(r)} ${n(r)} 0 0 1 ${n(w)} 0 V${n(y)}z"/></clipPath><g clip-path="url(#${id})">${inside}</g>`;
  // the lower half, always shut: two leaves, a panel each, brass handles, and the ledge along its top
  s += leaf(x, ledge, r, y - ledge, c, [0.7]) + leaf(x + r, ledge, r, y - ledge, c, [0.7]) + rect(x + r - 0.7, ledge, 1.4, y - ledge, c.d);
  s += rect(x - w * 0.02, ledge - h * 0.012, w * 1.04, h * 0.034, c.l, h * 0.01) + rect(x, ledge + h * 0.022, w, h * 0.014, c.d, 0, op(0.5));
  s += circ(x + r - w * 0.075, ledge + (y - ledge) * 0.2, w * 0.027, K.brass.l) + circ(x + r + w * 0.075, ledge + (y - ledge) * 0.2, w * 0.027, K.brass.b);
  // the step
  s += rect(x - w * 0.2, y, w * 1.4, h * 0.035, K.stone.l, 1.5) + rect(x - w * 0.2, y + h * 0.035, w * 1.4, h * 0.03, K.stone.s, 1.5);
  return s;
}

/** A brass lantern on a bracket beside a door. */
const lantern = (x, y, k, K) => rect(x - 1.2 * k, y - 14 * k, 2.4 * k, 6 * k, K.brass.s) + path(`M${n(x - 6 * k)} ${n(y - 8 * k)} h${n(12 * k)} l${n(-2 * k)} ${n(15 * k)} h${n(-8 * k)}z`, K.brass.b) + rect(x - 3.4 * k, y - 5.6 * k, 6.8 * k, 10 * k, K.glow.l, k) + rect(x - 7 * k, y - 9.5 * k, 14 * k, 2.4 * k, K.brass.s, k);

/** A window with open shutters and a box of flowers, seen from the street. */
function streetWindow(x, y, w, h, K) {
  let s = rect(x - w * 0.5, y, w * 0.44, h, K.sage.b, 2) + rect(x + w * 1.06, y, w * 0.44, h, K.sage.s, 2);
  for (let i = 1; i < 7; i++) s += rect(x - w * 0.46, y + (h * i) / 7, w * 0.36, 1.4, K.sage.s) + rect(x + w * 1.1, y + (h * i) / 7, w * 0.36, 1.4, K.sageDeep.b);
  s += rect(x - 4, y - 4, w + 8, h + 6, K.white.b, 3) + rect(x, y, w, h, K.glass.b, 1.5) + poly([[x, y + h * 0.7], [x, y + h * 0.3], [x + w * 0.7, y], [x + w, y], [x + w, y + h * 0.1]], K.glass.l, op(0.8));
  s += rect(x + w / 2 - 1.6, y, 3.2, h, K.white.b) + rect(x, y + h * 0.48, w, 3, K.white.b);
  s += rect(x - 8, y + h + 2, w + 16, 12, K.terra.b, 3) + rect(x - 8, y + h + 2, w + 16, 4, K.terra.l, 2);
  for (let i = 0; i < 5; i++) s += ell(x - 2 + (i * (w + 4)) / 4, y + h - 1, w * 0.14, 8, i % 2 ? K.leaf.b : K.leafDeep.b) + circ(x - 2 + (i * (w + 4)) / 4, y + h - 6, 3.4, i % 2 ? K.maroon.l : K.marigold.b);
  return s;
}

/** A bicycle leaning on its stand; colour: its frame (the player's own colourway). */
export function bicycle(colour, K) {
  const wheel = (cx) => circ(cx, 36, 11.5, K.ink.b) + circ(cx, 36, 9.4, K.page.b) + circ(cx, 36, 8.6, "none", ` stroke="${K.stone.s}" stroke-width="0.6" stroke-dasharray="1.2 3.3"`) + circ(cx, 36, 1.6, K.stone.d);
  const tube = (d, c, wd = 2.6) => curve(d, c, wd);
  return ell(36, 48, 30, 2.4, "#4B3317", op(0.14)) + wheel(15) + wheel(55) + tube("M15 36 L27 19 H46 L55 36 M27 19 L36 36 H15 M46 19 L36 36", colour) + tube("M46 19 L43.5 11.5 H50 M25.5 15 H31.5 M27 19 L26 15", K.ink.b, 2) + rect(22.5, 12.6, 9, 3, K.walnut.b, 1.5) + circ(36, 36, 2.6, K.brass.b);
}

/** A kite: a diamond in two reds and a gold, a tail of bows. */
export const kite = (K) =>
  poly([[30, 3], [54, 30], [30, 30]], K.marigold.b) + poly([[30, 3], [6, 30], [30, 30]], K.maroon.l) + poly([[6, 30], [30, 62], [30, 30]], K.maroon.b) + poly([[54, 30], [30, 62], [30, 30]], K.terra.b) +
  path("M30 62 q-7 6 -2 11 q5 4 0 6", "none", ` stroke="${K.walnut.b}" stroke-width="1" stroke-linecap="round"`) + poly([[24.5, 67], [30.5, 68.5], [25, 71]], K.marigold.b) + poly([[31.5, 73], [26, 75], [31, 77.5]], K.maroon.l);

export const scenes = {
  /** The start: the family's front door, shut, in the morning sun; a pot plant, a lantern, a window to one side. */
  "start.door"(o = {}) {
    const K = palette();
    const paint = K[o.paint] || K.sage;
    let s = `<defs><linearGradient id="limewash-start-wall" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="${K.lime.l}"/><stop offset="1" stop-color="${K.page.b}"/></linearGradient><linearGradient id="limewash-start-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${K.page.b}" stop-opacity="0"/><stop offset="1" stop-color="${K.page.b}"/></linearGradient></defs>`;
    s += rect(0, 0, 520, 360, "url(#limewash-start-wall)");
    // the slant of morning sun across the wall, cut by the window's bars
    s += poly([[20, 0], [150, 0], [-10, 300], [-140, 300]], "#FFFBEC", op(0.6)) + poly([[176, 0], [306, 0], [146, 300], [16, 300]], "#FFFBEC", op(0.6));
    // the pavement: stone flags going off both ways
    s += rect(0, 300, 520, 60, K.stone.b) + rect(0, 300, 520, 5, K.stone.s) + rect(0, 305, 520, 3, K.stone.l);
    for (const x of [40, 150, 395, 500]) s += line(x, 308, x - 14, 360, K.stone.s, 1.6);
    s += line(0, 334, 520, 334, K.stone.s, 1.4);
    s += poly([[20, 300], [146, 300], [116, 360], [-10, 360]], "#FFFBEC", op(0.35));
    // (the window is on the left: a taller screen shows only the picture's middle, and must never show half a window)
    s += streetWindow(64, 92, 52, 92, K);
    s += stableDoor(196, 304, 128, 250, paint, K, { open: 0, tag: "start-door" }) + lantern(350, 122, 1.5, K);
    // the mat, the pot plant and a small one
    s += rect(214, 314, 92, 15, K.maroon.b, 3) + rect(224, 318.4, 72, 2.4, K.clay.b) + rect(224, 323, 72, 2.4, K.clay.b);
    // (the pavement runs out into the page's own cream at the right, where the wordmark stands)
    s += rect(400, 296, 120, 64, "url(#limewash-start-fade)");
    if (o.plant !== false) s += ell(172, 326, 30, 5, "#4B3317", op(0.14)) + bigPot(172, 322, 1.25, K);
    // (what the player has bought stands by the door: the bicycle where the small pot was, the kite leaning under the window)
    if (o.bicycle) s += seat(bicycle(K.maroon.b, K), 352, 250, 1.5);
    else s += ell(364, 322, 16, 3.4, "#4B3317", op(0.14)) + seat(pot(0, 0, 9, K, K.maroon), 362, 320);
    if (o.kite) s += seat(kite(K), 22, 216, 1.25);
    return s;
  },

  /** The morning door: the house from the street on the day's sky, the door open on the hall where she stands. */
  "door.scene"(o = {}) {
    const K = palette();
    const paint = K[o.paint] || K.sage;
    const open = clamp(o.open == null ? 1 : o.open);
    let s = sky(0, 0, 950, 178, o.sky, false);
    // far trees and the garden wall either side of the house
    s += ell(110, 232, 150, 60, K.hill.b) + ell(820, 236, 190, 70, K.hill.b) + ell(40, 240, 80, 50, K.leaf.l) + ell(900, 240, 90, 56, K.leaf.l);
    s += rect(0, 176, 950, 62, K.wall.b) + rect(0, 170, 950, 7, K.lime.l) + rect(0, 177, 950, 3, K.wall.s);
    for (const x of [70, 150, 700, 800, 890]) s += ell(x, 172, 34, 15, K.leafDeep.b) + ell(x - 10, 166, 16, 8, K.leaf.b) + circ(x + 12, 168, 3, K.maroon.l) + circ(x - 18, 172, 2.6, K.maroon.l);
    // the ground: a path of flags up to the step
    s += rect(0, 236, 950, 54, K.grass.b) + rect(0, 236, 950, 4, K.grass.s);
    s += poly([[300, 290], [352, 250], [478, 250], [560, 290]], K.road.b) + poly([[300, 290], [352, 250], [362, 250], [318, 290]], K.road.l);
    // the house front
    s += rect(236, 0, 358, 252, K.lime.b) + poly([[236, 0], [372, 0], [262, 252], [236, 252]], K.lime.l) + rect(594, 0, 16, 252, K.lime.s) + rect(228, 246, 390, 8, K.stone.b, 2);
    // (the roof's low wall: on a tall screen the sky is seen above it)
    s += rect(230, 0, 386, 7, K.white.b) + rect(236, 7, 358, 2.4, K.lime.s);
    s += seat(streetWindow(0, 0, 40, 62, K), 520, 62, 1) + lantern(318, 104, 1.1, K);
    s += stableDoor(336, 250, 158, 222, paint, K, { open, tag: "scene-door" });
    s += seat(bigPot(0, 0, 0.82, K), 290, 250) + seat(pot(0, 0, 8, K, K.marigold), 540, 250);
    return s;
  },

  /** The door at home, from inside the room: the day's sky and the garden through it, the leaf swung back as the day opens. */
  "home.door"(o = {}) {
    const K = palette();
    const paint = K[o.paint] || K.sage;
    const open = clamp(o.open == null ? 0.2 : o.open);
    const eve = o.light === "evening";
    const [w, h] = [112, 180];
    // outside: the sky, a far hill, the garden wall with its creeper (the lower half of the door hides the path)
    let out = sky(0, 0, w, h * 0.62, o.sky, eve) + ell(26, h * 0.62, 50, 18, eve ? "#4C5670" : K.hill.b) + ell(96, h * 0.64, 44, 20, eve ? "#454E68" : K.leaf.l);
    out += rect(0, h * 0.6, w, h * 0.4, eve ? "#8A8496" : K.lime.b) + rect(0, h * 0.59, w, 3.4, eve ? "#A39DAC" : K.lime.l) + ell(88, h * 0.6, 20, 8, eve ? "#3D4A52" : K.leafDeep.b) + ell(18, h * 0.61, 14, 6, eve ? "#3D4A52" : K.leaf.b);
    let s = ell(75, 197, 70, 4.6, "#4B3317", op(0.12)) + stableDoor(19, 196, w, h, paint, K, { open, through: out, tag: `home-door-${eve ? "eve" : o.sky || "sunny"}` });
    return s;
  },

  /**
   * The top of the front door by itself, shut: the leaf the page sets over the morning door's open top and swings
   * back as she comes. It is the same two panelled leaves under the same arch, stretched to the page's box
   * (where it sits on the door's picture is the style sheet's: --sh-door-leaf-x and its three fellows).
   */
  "door.leaf"(o = {}) {
    const K = palette();
    const c = K[o.paint] || K.sage;
    const panel = (px) => rect(px, 44, 50, 70, c.s, 22) + rect(px + 1.8, 46, 48.2, 68, c.l, 21) + rect(px + 1.8, 46, 46, 65.6, c.b, 20);
    return path("M0 128 V80.6 A96 80.6 0 0 1 192 80.6 V128z", c.b) + panel(22) + panel(120) + rect(95, 0, 2, 128, c.d);
  },

  /** The mirror: tall, on its own feet, arched like the door, a brass edge inside the walnut. */
  "home.mirror"() {
    const K = palette();
    const arch = (g, fill) => path(`M${n(14 - g)} ${n(134 + g * 0.5)} V${n(42)} a${n(34 + g)} ${n(34 + g)} 0 0 1 ${n(68 + g * 2)} 0 V${n(134 + g * 0.5)}z`, fill);
    return (
      ell(50, 146, 40, 4.5, "#4B3317", op(0.14)) + poly([[16, 132], [8, 148], [14, 148], [24, 132]], K.walnut.s) + poly([[80, 132], [88, 148], [82, 148], [72, 132]], K.walnut.d) +
      arch(6, K.walnut.b) + path("M48 2 a40 40 0 0 1 40 40 V137 h-6 V42 a34 34 0 0 0 -34 -34z", K.walnut.s) + arch(1.6, K.brass.b) + arch(0, "#DCE8E4") +
      poly([[14, 96], [14, 62], [58, 9], [72, 16]], "#F4FAF6", op(0.75)) + poly([[14, 124], [14, 110], [80, 30], [82, 44]], "#F4FAF6", op(0.5)) + rect(14, 118, 68, 16, "#C9D6CF", 0, op(0.6))
    );
  },

  /** The town's map in a walnut frame, hung from a nail by its cord. */
  "home.mapframe"() {
    const K = palette();
    return (
      line(22, 16, 60, 3, K.walnut.s, 1) + line(98, 16, 60, 3, K.walnut.s, 1) + circ(60, 3, 2, K.brass.b) +
      rect(5.5, 15.5, 112, 73, "#4B3317", 4, op(0.14)) + rect(3, 12, 114, 74, K.walnut.b, 4) + rect(3, 12, 114, 4, K.walnut.l, 2) + rect(113, 12, 4, 74, K.walnut.s, 2) + rect(9, 18, 102, 62, K.card.b, 1.5) +
      `<svg x="13" y="22" width="94" height="54" viewBox="0 0 94 54">${tiny(94, 54, K)}</svg>` + poly([[13, 22], [50, 22], [24, 76], [13, 76]], "#FFFFFF", op(0.22))
    );
  },

  /** The bookshelf: bare brackets until the first day's book; then a walnut case, a spine for every finished day on top. */
  "home.shelf"(o = {}) {
    const K = palette();
    const count = Math.max(0, Math.min(9, o.books || 0));
    if (!count) return rect(12, 60, 86, 5, K.walnut.b, 1.5) + rect(12, 60, 86, 1.8, K.walnut.l, 1) + poly([[24, 65], [24, 82], [36, 65]], K.brass.b) + poly([[86, 65], [86, 82], [74, 65]], K.brass.s) + rect(14, 66, 84, 2.4, "#4B3317", 0, op(0.12));
    let s = ell(56, 146.5, 50, 4.5, "#4B3317", op(0.14)) + rect(6, 8, 98, 138, K.walnut.b, 3) + rect(98, 8, 6, 138, K.walnut.s, 2) + rect(6, 8, 98, 4, K.walnut.l, 2) + rect(12, 14, 86, 126, K.walnutDark.b);
    for (const sy of [53, 96, 140]) s += rect(12, sy - 1, 86, 5, K.walnut.l) + rect(12, sy + 4, 86, 3, "#000", 0, op(0.16));
    // the day books: one spine a finished day, each in its day's colour with a brass band
    for (let i = 0; i < count; i++) {
      const c = DAY(i + 1, K);
      const tall = 31 - (i % 3) * 2.5;
      s += rect(15 + i * 9, 52 - tall, 7.6, tall, c.b, 1.2) + rect(15 + i * 9, 52 - tall, 2.2, tall, c.l, 1) + rect(15 + i * 9, 52 - tall + 5, 7.6, 1.8, K.brass.l);
    }
    // the word books, thick and alike; a small plant; a brass bowl
    [K.maroon, K.sageDeep, K.indigo, K.terra, K.maroon].forEach((c, i) => (s += rect(15 + i * 11.4, 62, 10, 33, c.b, 1.4) + rect(15 + i * 11.4, 62, 2.6, 33, c.l, 1.2) + rect(15 + i * 11.4, 67, 10, 2, K.brass.l) + rect(15 + i * 11.4, 88, 10, 2, K.brass.l)));
    s += seat(pot(0, 0, 6, K, K.butter), 85, 95) + rect(16, 132, 30, 7, K.maroon.s, 1.2) + rect(18, 125.5, 28, 6.5, K.butter.b, 1.2) + rect(17, 119.5, 26, 6, K.sage.b, 1.2);
    s += path("M60 126 h30 q-2 13 -15 13 q-13 0 -15 -13z", K.brass.b) + path("M75 126 h15 q-2 13 -15 13z", K.brass.s) + ell(75, 126, 15, 2.6, K.brass.l);
    return s;
  },

  /** The word book: thick, maroon, open on a walnut stand, a brass magnifier lying on its page. */
  "home.wordbook"() {
    const K = palette();
    return (
      ell(46, 106, 34, 4, "#4B3317", op(0.14)) + poly([[40, 70], [52, 70], [50, 100], [42, 100]], K.walnut.b) + poly([[46, 70], [52, 70], [50, 100], [46, 100]], K.walnut.s) + path("M24 104 q22 -9 44 0 v2.6 h-44z", K.walnut.b) + path("M46 99.6 q12 0.4 22 4.4 v2.6 h-22z", K.walnut.s) +
      // the sloping top, the book open on it
      poly([[10, 62], [82, 62], [76, 72], [16, 72]], K.walnut.s) + poly([[6, 34], [86, 34], [82, 64], [10, 64]], K.walnut.b) + poly([[6, 34], [86, 34], [85.4, 38], [6.6, 38]], K.walnut.l) +
      poly([[9, 22], [83, 22], [80, 60], [12, 60]], K.maroon.b) + poly([[12, 19], [45, 22], [45, 57], [14, 56]], K.card.b) + poly([[80, 19], [47, 22], [47, 57], [78, 56]], K.page.b) + poly([[45, 22], [47, 22], [47, 57], [45, 57]], K.stone.s) +
      [27, 33, 39, 45].map((ly) => line(18, ly, 40, ly + 0.8, K.stone.s, 1.3) + line(52, ly + 0.8, 73, ly, K.stone.s, 1.3)).join("") + rect(19, 46, 8, 7, K.maroon.l, 1) +
      // the magnifier
      line(66, 44, 79, 55, K.walnut.d, 3.4) + circ(60, 38, 10.5, K.brass.b) + circ(60, 38, 8, "#E4F0EC") + path("M54 36 a6.4 6.4 0 0 1 8 -4", "none", ` stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"`)
    );
  },

  /** The thought she has at the door: a soft cream cloud, empty; the place's picture is set inside it by the page. */
  "door.thought"() {
    const K = palette();
    return (
      ell(88, 100, 62, 5, "#4B3317", op(0.08)) + path("M34 16 H136 Q160 16 160 38 V72 Q160 94 136 94 H34 Q10 94 10 72 V38 Q10 16 34 16z", K.stone.b) + path("M34 13 H136 Q158 13 158 35 V69 Q158 91 136 91 H34 Q12 91 12 69 V35 Q12 13 34 13z", K.card.b) +
      circ(41, 105, 8, K.stone.b) + circ(40, 103.4, 7.4, K.card.b) + circ(26.6, 119.6, 4.8, K.stone.b) + circ(26, 118.4, 4.4, K.card.b)
    );
  },
};

/** A day's own colour: its book's cover and spine, the same wherever the day is shown. */
export const DAY = (day, K) => [K.maroon, K.sageDeep, K.indigo, K.terra, K.teal, K.marigold, K.slate, K.rose][(Math.max(1, day) - 1) % 8];

/** The big plant by the front door: broad leaves in a clay pot. leaves: how many it has grown (3 to 8). */
export function bigPot(x, y, k, K, leaves = 7) {
  const blade = (deg, len, c) => {
    const r = (deg * Math.PI) / 180;
    const [ex, ey] = [Math.sin(r) * len, -Math.cos(r) * len];
    const [nx, ny] = [Math.cos(r) * len * 0.26, Math.sin(r) * len * 0.26];
    return path(`M0 -30 Q${n(ex * 0.5 + nx)} ${n(-30 + ey * 0.5 + ny)} ${n(ex)} ${n(-30 + ey)} Q${n(ex * 0.5 - nx)} ${n(-30 + ey * 0.5 - ny)} 0 -30z`, c);
  };
  const fan = [[-50, 44, K.leafDeep.b], [44, 46, K.leafDeep.s], [-22, 58, K.leaf.b], [20, 60, K.leafDeep.b], [0, 66, K.leaf.l], [-70, 30, K.leaf.b], [66, 32, K.leafDeep.b], [-36, 50, K.leaf.l]].slice(0, Math.max(3, Math.min(8, leaves)));
  return seat(fan.map((f) => blade(...f)).join("") + poly([[-17, -32], [17, -32], [12, 0], [-12, 0]], K.terra.b) + poly([[3, -32], [17, -32], [12, 0], [3, 0]], K.terra.s) + rect(-19, -35, 38, 6, K.terra.l, 2) + rect(2, -35, 17, 6, K.terra.b, 2), x, y, k);
}

/**
 * The room at home, for a room of any shape: the wall with its slant of sun, the sage panelling and its rail, the
 * walnut floor. light: morning (sun from the upper left), afternoon (lower and warmer), evening (the sun gone, the
 * wall in lamp light). k grows the bands (panelling, floor) for a bigger screen; they never stretch with the height.
 * outlook: the day's sky, for a taller room, which has a window in its wall. deep: how much floor is seen (a tall
 * screen sees more of it, so the room's things stand nearer the middle of the picture and not along its foot).
 */
export function room({ w = 950, h = 290, light = "morning", tag = "wide", k = 1, outlook = null, deep = 40 } = {}) {
  const K = palette();
  const eve = light === "evening";
  const id = `limewash-room-${tag}-${light}`;
  const floor = h - deep * k;
  const rail = floor - 60 * k;
  const [hi, lo] = eve ? ["#E5CFAE", "#C9B08F"] : light === "afternoon" ? ["#FAEBCF", "#EFDCC0"] : [K.lime.l, K.wall.b];
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`;
  s += `<radialGradient id="${id}-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE7AE" stop-opacity="0.75"/><stop offset="1" stop-color="#FFE7AE" stop-opacity="0"/></radialGradient></defs>`;
  s += rect(0, 0, w, rail, `url(#${id})`);
  if (!eve) {
    // the sun through a window out of sight: two panes of light leaning across the wall
    const lean = light === "afternoon" ? 0.95 : 0.62;
    const [a, pw, gap] = [w * (light === "afternoon" ? 0.2 : 0.05), 120 * k, 14 * k];
    const pane = (x0) => poly([[x0, 0], [x0 + pw, 0], [x0 + pw - rail * lean, rail], [x0 - rail * lean, rail]], light === "afternoon" ? "#FFF3D6" : "#FFFCEE", op(0.62));
    s += pane(a + rail * lean * 0.5) + pane(a + rail * lean * 0.5 + pw + gap);
  } else s += ell(w * 0.6, rail * 0.5, w * 0.34, rail * 0.75, `url(#${id}-lamp)`);
  if (outlook) {
    // a taller room has more wall: a cornice along the top, and a window over the mirror with the day's sky in it
    // (on the left, where the sun comes from; it keeps clear of the mirror below and of the bar's corner above)
    const wh = Math.min(215 * k, floor - 280 * k);
    const ww = wh * 0.74;
    const [wx, wy] = [w * 0.2 - ww / 2, Math.max(40 * k, floor - 250 * k - wh)];
    s += rect(0, 0, w, 16 * k, eve ? "#E9DCC0" : K.white.b) + rect(0, 16 * k, w, 3 * k, eve ? "#B9A283" : K.wall.s);
    s += rect(wx - 9 * k, wy - 9 * k, ww + 18 * k, wh + 14 * k, eve ? "#E9DCC0" : K.white.b, 4 * k) + boxed(ww, wh, sky(0, 0, ww, wh * 0.86, outlook, eve) + ell(ww * 0.3, wh * 0.9, ww * 0.6, wh * 0.16, eve ? "#4C5670" : K.hill.b) + ell(ww * 0.85, wh * 0.93, ww * 0.5, wh * 0.15, eve ? "#3D4A52" : K.leaf.b), wx, wy);
    s += rect(wx + ww / 2 - 2.5 * k, wy, 5 * k, wh, eve ? "#E9DCC0" : K.white.b) + rect(wx, wy + wh * 0.42, ww, 5 * k, eve ? "#E9DCC0" : K.white.b) + poly([[wx, wy + wh * 0.4], [wx, wy], [wx + ww * 0.55, wy]], "#FFFFFF", op(eve ? 0.06 : 0.22));
    s += rect(wx - 16 * k, wy + wh + 4 * k, ww + 32 * k, 8 * k, eve ? "#E9DCC0" : K.white.b, 2 * k) + rect(wx - 16 * k, wy + wh + 12 * k, ww + 32 * k, 4 * k, eve ? "#A8926F" : K.wall.s, 2 * k);
    s += seat(pot(0, 0, 9 * k, K, K.maroon), wx + ww * 0.2, wy + wh + 4 * k);
  }
  if (outlook && rail > 440 * k) {
    // a very tall wall (an open folding phone, a tablet): three brass plates hung in a rising line, and a lamp on its cord
    const brass = eve ? { l: "#D9B466", b: "#B88A2E", s: "#8F6A1E" } : K.brass;
    for (const [px, py, pr] of [[0.6, 0.3, 24], [0.675, 0.2, 31], [0.76, 0.27, 21]]) s += circ(w * px + 2 * k, rail * py + 3 * k, pr * k, "#4B3317", op(0.12)) + circ(w * px, rail * py, pr * k, brass.b) + circ(w * px, rail * py, pr * k * 0.8, brass.l) + circ(w * px, rail * py, pr * k * 0.56, brass.b) + star(w * px, rail * py, pr * k * 0.4, brass.s);
    const [lx, ly] = [w * 0.9, rail * 0.3];
    s += rect(lx - 0.8 * k, 16 * k, 1.6 * k, ly - 16 * k, K.walnutDark.b) + (eve ? circ(lx, ly + 16 * k, 70 * k, "#FFE9B0", op(0.22)) + circ(lx, ly + 16 * k, 40 * k, "#FFE9B0", op(0.3)) : "");
    s += path(`M${n(lx - 24 * k)} ${n(ly + 22 * k)} q${n(4 * k)} ${n(-26 * k)} ${n(24 * k)} ${n(-26 * k)} q${n(20 * k)} 0 ${n(24 * k)} ${n(26 * k)}z`, brass.b) + path(`M${n(lx)} ${n(ly - 4 * k)} q${n(20 * k)} 0 ${n(24 * k)} ${n(26 * k)} h${n(-24 * k)}z`, brass.s) + rect(lx - 26 * k, ly + 20 * k, 52 * k, 4 * k, brass.l, 2 * k) + circ(lx, ly + 27 * k, 5 * k, eve ? "#FFF3CF" : K.card.b);
  }
  // the panelling: a pale rail, sage boards, a deeper skirting
  const sage = eve ? { l: mix(K.sage.l, "#6B5E55", 0.25), b: mix(K.sage.b, "#4B3317", 0.22), s: mix(K.sage.s, "#4B3317", 0.25) } : K.sage;
  s += rect(0, rail, w, floor - rail, sage.b) + rect(0, rail, w, 6 * k, eve ? "#E9DCC0" : K.white.b) + rect(0, rail + 6 * k, w, 2.4 * k, sage.s);
  const each = 118 * k;
  for (let x = (w % each) / 2 - each; x < w; x += each) s += rect(x + 9 * k, rail + 15 * k, each - 18 * k, 32 * k, sage.s, 2 * k) + rect(x + 10.6 * k, rail + 16.8 * k, each - 19.6 * k, 30.2 * k, sage.l, 2 * k) + rect(x + 10.6 * k, rail + 16.8 * k, each - 21.4 * k, 28.4 * k, sage.b, 1.6 * k);
  s += rect(0, floor - 7 * k, w, 7 * k, sage.s);
  // the floor: walnut boards, a line of light at the wall's foot
  const wood = eve ? { l: "#6B4A34", b: "#573A28", s: "#452D1F" } : { l: K.walnut.l, b: K.walnut.b, s: K.walnut.s };
  s += rect(0, floor, w, h - floor, wood.b) + rect(0, floor, w, 3 * k, wood.s) + rect(0, floor + 3 * k, w, 2 * k, wood.l, 0, op(0.6));
  // (the boards: each row a little deeper than the one behind it, their ends staggered)
  let [row, at] = [0, floor + 5 * k];
  while (at < h) {
    const tall = (16 + row * 7) * k;
    s += rect(0, at + tall, w, 1.2 * k, wood.s);
    for (let x = (60 + (row % 2) * 85) * k; x < w; x += 170 * k) s += rect(x, at, 1.2 * k, Math.min(tall, h - at), wood.s);
    at += tall + 1.2 * k;
    row++;
  }
  if (!eve) s += poly([[w * 0.02, floor], [w * 0.02 + 250 * k, floor], [w * 0.02 + 250 * k - 30 * k, h], [w * 0.02 - 30 * k, h]], "#FFF6DC", op(0.16));
  if (eve) s += rect(0, 0, w, h, "#2B3350", 0, op(0.1));
  return s;
}

