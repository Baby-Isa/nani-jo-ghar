/*
 * Bazaar Poster: the larger pictures. Nani's front door on its sunburst (the start), her doorway on the day's sky
 * (the morning door), the thought bubble, the evening book's three pictures and the stall close up.
 *
 * Where the page sets something of its own over a picture (Nani's painting in the doorway, the swinging upper leaf,
 * the player's figure, a place in the bubble), the shapes it is set against stand exactly where the base drawing
 * has them: the doorway's opening is x 314 to 506, y 32 to 250 of 950 by 290, its ledge at y 153 to 163, and the
 * bubble's window is x 20 to 150, y 21 to 88 of 170 by 130.
 */
import { C, at, inked, bare, rect, circ, oval, poly, path, line, dots, cloud, sun, tree, tallTree, scallops, stripes } from "./parts.js";
import { bicycle } from "./buildings.js";

const PAINT = { indigo: C.indigo, terracotta: C.red, roof: C.red, red: C.red, marigold: C.marigold, gold: C.marigold };
const paintOf = (name) => PAINT[name] || C.green;

/** Rays from a point: every other wedge of a full turn, in the ground's own shade. */
function rays(cx, cy, n, r, fill = C.deep, from = 0, to = Math.PI * 2) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / n;
    const b = a + ((to - from) / n) * 0.5;
    d += `M${cx} ${cy}L${(cx + Math.cos(a) * r).toFixed(0)} ${(cy + Math.sin(a) * r).toFixed(0)}L${(cx + Math.cos(b) * r).toFixed(0)} ${(cy + Math.sin(b) * r).toFixed(0)}z`;
  }
  return bare(path(d, fill));
}

/** A big pot plant standing on y = 0: a cut pot and five leaves. */
const bigPlant = (x, y, s, pot = C.red) =>
  at(
    x,
    y,
    inked(
      path("M0 -30C-4 -52 -22 -64 -34 -62C-32 -46 -18 -32 0 -30zM0 -30C4 -56 22 -70 36 -70C36 -52 20 -34 0 -30zM0 -30C-10 -60 -6 -84 2 -96C12 -82 12 -56 0 -30z", C.green) +
        path("M-20 -32h40l-5 32h-30z", pot) +
        rect(-23, -36, 46, 8, pot, 2),
    ),
    { k: s },
  );

/**
 * The start (520 by 360, cropped to its room): Nani's front door, shut, on a red morning sun and a fan of rays, a
 * pot plant beside it. o.paint: the door's colour once bought; o.plant, o.kite, o.bicycle: owned.
 */
export function startDoor(o = {}) {
  const frame = "M180 316V142a80 80 0 0 1 160 0V316z";
  const leaf = paintOf(o.paint);
  return (
    rect(0, 0, 520, 360, C.marigold) +
    rays(260, 170, 22, 620) +
    inked(circ(260, 180, 138, C.red)) +
    inked(rect(-10, 316, 540, 60, C.indigo)) +
    path(frame, C.ink, ` transform="translate(8 0)"`) +
    inked(
      path(frame, C.cream) +
        path("M194 316V142a66 66 0 0 1 132 0V316z", leaf) +
        // the fanlight: a half round of panes over the leaf
        path("M206 146a54 54 0 0 1 108 0z", C.indigo) +
        line("M260 146V92M260 146L222 108M260 146L298 108", ` stroke="${C.cream}" stroke-width="3"`) +
        line("M194 146h132") +
        line("M210 164h100v58h-100zM210 238h100v60h-100z", ` stroke-width="2.4"`) +
        circ(304, 230, 6.5, C.marigold) +
        rect(240, 188, 40, 9, C.cream, 2) +
        rect(164, 310, 192, 12, C.rose, 3),
    ) +
    // the lamp by the door
    inked(line("M372 120v16") + path("M362 136h20l4 22h-28z", C.marigold) + line("M372 158v6")) +
    (o.plant === false ? "" : bigPlant(124, 316, 1.25)) +
    bigPlant(404, 316, 0.8, C.rose) +
    (o.bicycle ? at(432, 318, inked(bicycle((c) => c, typeof o.bicycle === "string" ? o.bicycle : C.red)), { k: 1.25 }) : "") +
    (o.kite ? at(446, 60, inked(poly([[0, -26], [18, 0], [0, 30], [-18, 0]], C.rose) + line("M0 -26v56M-18 0h36", ` stroke-width="2"`) + line("M0 30c-8 10 6 18 -6 30", ` stroke-width="2"`)), { rot: 18 }) : "")
  );
}

/** The day's sky behind the doorway: the sun and its rays, or clouds, or rain; each on its own block of colour. */
function daySky(kind) {
  if (kind === "rainy") {
    let rain = "";
    for (let i = 0; i < 16; i++) rain += `M${40 + i * 58 + (i % 2) * 20} ${(i % 3) * 34 + 96}l-8 20`;
    return rect(0, 0, 950, 290, C.indigo) + cloud(120, 74, 1.5) + cloud(700, 196, 1.2) + cloud(866, 64, 1.1) + line(rain, ` stroke="${C.cream}" stroke-width="3" stroke-linecap="round"`);
  }
  if (kind === "cloudy") return rect(0, 0, 950, 290, C.rose) + cloud(120, 84, 1.6) + cloud(690, 204, 1.25) + cloud(880, 70, 1.1) + cloud(40, 200, 0.9);
  // (the rays keep to a burst round the sun, so the sky can go on plain above the picture on a tall screen)
  return rect(0, 0, 950, 290, C.cream) + rays(140, 150, 18, 132, C.pale) + sun(140, 150, 30) + cloud(700, 204, 1.2, C.rose);
}

/**
 * The morning door (950 by 290): Nani's doorway on the day's sky. A half door: the lower leaf stays shut under its
 * ledge, the upper swings open to the left (o.open, 0 to 1). o.sky: sunny, cloudy or rainy; o.paint: the leaf's colour.
 */
export function doorScene(o = {}) {
  const open = Math.max(0, Math.min(1, o.open == null ? 1 : o.open));
  const leaf = paintOf(o.paint);
  const w = 192 * (1 - open * 0.86);
  return (
    daySky(o.sky) +
    inked(rect(-10, 232, 970, 70, o.sky === "rainy" ? C.deep : C.marigold)) +
    tree(40, 234, 1.5) + tallTree(208, 236, 1) + tree(770, 234, 1.4) + tallTree(880, 234, 1.5) + tree(928, 236, 1.1) +
    inked(
      rect(230, 4, 370, 246, C.cream) +
        // the roof's edge, so the house has a top where a tall screen shows sky above it
        rect(222, -8, 386, 16, C.red, 3) +
        bare(rect(231.5, 222, 367, 26, C.rose)) +
        line("M230 222h370", ` stroke-width="2.4"`) +
        rect(298, 16, 224, 234, C.red, 5) +
        rect(314, 32, 192, 218, C.indigo) +
        (w > 4 ? rect(314, 32, w, 128, leaf) : "") +
        rect(314, 160, 192, 90, leaf) +
        line("M338 180h144v52h-144z", ` stroke-width="2.4"`) +
        circ(484, 206, 6, C.marigold) +
        rect(306, 153, 208, 10, C.cream, 3) +
        rect(284, 246, 252, 12, C.rose, 3) +
        // the lamp by the door
        line("M553 92v12") + path("M544 104h18l4 20h-26z", C.marigold),
    ) +
    bigPlant(262, 250, 0.72) +
    bigPlant(656, 252, 0.6, C.rose) +
    inked(poly([[352, 258], [468, 258], [560, 296], [270, 296]], C.cream)) +
    dots(40, 262, 8, 2, 12, 2.4, C.deep) +
    dots(760, 262, 10, 2, 12, 2.4, C.deep)
  );
}

/** The upper leaf by itself, shut (192 by 128, stretched over the doorway's upper half): the page swings it open. */
export const doorLeaf = (o = {}) => inked(rect(1.5, 1.5, 189, 125, paintOf(o.paint)) + line("M24 22h144v84h-144z", ` stroke-width="2.4"`));

/** The thought bubble (170 by 130), empty: a cut cloud with two small rounds trailing from it. */
export const doorThought = () => {
  const bubble = "M30 12H140Q162 12 162 34V76Q162 98 140 98H30Q8 98 8 76V34Q8 12 30 12Z";
  return path(bubble, C.ink, ` transform="translate(5 5)"`) + inked(path(bubble, C.cream) + circ(40, 110, 8, C.cream) + circ(24, 123, 5, C.cream));
};

/** The book's picture of the morning door (360 by 210): the same doorway, small, on a sunny sky. */
export const pageDoor = () =>
  rect(0, 0, 360, 210, C.cream) +
  rays(26, 112, 14, 480, C.pale) +
  sun(26, 112, 17) +
  inked(
    rect(-10, 172, 380, 50, C.marigold) +
      rect(66, 14, 168, 160, C.cream) +
      rect(98, 36, 104, 138, C.red, 4) +
      rect(108, 46, 84, 128, C.indigo) +
      rect(108, 110, 84, 64, C.green) +
      rect(108, 46, 14, 64, C.green) +
      rect(102, 106, 96, 7, C.cream, 2) +
      circ(180, 142, 4, C.marigold) +
      rect(86, 170, 128, 9, C.rose, 3),
  ) +
  bigPlant(82, 174, 0.5);

/** The book's picture of the kitchen worktop (360 by 210): jars on a shelf, a pan steaming on the top. */
export const pageThings = () =>
  rect(0, 0, 360, 210, C.rose) +
  dots(196, 84, 12, 4, 12, 2.4, C.blush) +
  inked(
    rect(-10, 62, 380, 8, C.indigo) +
      rect(28, 30, 24, 32, C.green, 3) + rect(26, 24, 28, 8, C.cream, 2) +
      rect(62, 22, 28, 40, C.red, 3) + rect(60, 16, 32, 8, C.cream, 2) +
      rect(100, 32, 22, 30, C.marigold, 3) + rect(98, 26, 26, 8, C.cream, 2) +
      rect(262, 26, 26, 36, C.indigo, 3) + rect(260, 20, 30, 8, C.cream, 2) +
      rect(298, 34, 22, 28, C.cream, 3) +
      rect(-10, 150, 380, 70, C.cream) +
      path("M112 150v-30h70v30z", C.indigo) + rect(180, 124, 34, 7, C.ink, 3) +
      line("M134 108q-6 -8 0 -16M160 108q-6 -8 0 -16", ` stroke="${C.cream}" stroke-width="5"`) +
      // a tea glass waiting beside the pan
      path("M50 112h28l-4 38h-20z", C.cream),
  ) +
  bare(path("M52.5 124h23l-2.6 24h-17.8z", C.deep));

/** The book's picture of the chai handed over (360 by 210): three full glasses on a round tray. */
export const pageServe = () =>
  rect(0, 0, 360, 210, C.marigold) +
  rays(130, 160, 16, 520) +
  inked(
    rect(-10, 156, 380, 60, C.cream) +
      oval(130, 164, 104, 16, C.red) +
      oval(130, 160, 90, 10, C.rose) +
      [76, 117, 158].map((x) => path(`M${x} 108h28l-4 50h-20z`, C.cream)).join("") +
      line("M90 96q-6 -8 0 -16M131 96q-6 -8 0 -16M172 96q-6 -8 0 -16", ` stroke="${C.cream}" stroke-width="5"`),
  ) +
  bare([76, 117, 158].map((x) => path(`M${x + 2.6} 122h22.8l-2.9 34h-17z`, C.deep)).join(""));

/**
 * The stall close up (300 by 290, cropped to its room): the striped awning, a back shelf of things, the counter and
 * a keeper who is nobody of the family. The page stands the player's figure at the right and the thing tried on at
 * the lower left, so the keeper keeps to the middle and the counter is plain.
 */
export const shopStall = () =>
  rect(0, 0, 300, 290, C.marigold) +
  dots(20, 100, 6, 5, 13, 2.6, C.deep) +
  inked(
    rect(-10, 250, 320, 50, C.indigo) +
      line("M36 84v176M264 84v176", ` stroke-width="9"`) +
      rect(44, 92, 212, 100, C.cream) +
      line("M44 138h212") +
      circ(72, 122, 11, C.red) + rect(94, 110, 18, 28, C.indigo, 3) + poly([[126, 138], [138, 112], [150, 138]], C.green) + rect(162, 114, 22, 24, C.rose, 3) + circ(208, 124, 13, C.marigold) + rect(228, 112, 16, 26, C.green, 3) +
      // the keeper
      path("M112 192q2 -22 38 -22q36 0 38 22z", C.indigo) +
      circ(150, 154, 18, C.skin) +
      path("M132 152a18 18 0 0 1 36 0q-18 -8 -36 0z", C.green) +
      rect(30, 190, 240, 74, C.red) +
      rect(22, 184, 256, 12, C.cream, 3),
  ) +
  bare(circ(144, 157, 2, C.ink) + circ(156, 157, 2, C.ink)) +
  inked(stripes([34, 26], [266, 26], [14, 84], [286, 84], 7, C.red, C.cream) + line("M34 26h232l20 58h-272z") + scallops(14, 286, 84, 7, C.cream, 12));

export const sceneDrawings = {
  "start.door": startDoor,
  "door.scene": doorScene,
  "door.leaf": doorLeaf,
  "door.thought": doorThought,
  "page.door": pageDoor,
  "page.chai-things": pageThings,
  "page.serve": pageServe,
  "shop.stall": shopStall,
};
