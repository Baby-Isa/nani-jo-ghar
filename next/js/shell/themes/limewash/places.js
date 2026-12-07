/*
 * Limewash Morning, the town's nine places. Each is drawn about its own middle in the town's small units (a place is
 * roughly a hundred wide), in the one tilted view, from the shared parts, so the town reads as one picture: limewash
 * walls, terracotta and slate roofs, sage and maroon doors, brass signs with a picture and never a word.
 * A place is told from its neighbours by its shape first (a tall house, a long school, three cloth roofs, a barn's
 * point, a curve of sand), so it still reads when it is pale.
 *
 *   places[id](K, o) -> markup      K: the palette (pale for a place not yet open); o: what the picture was handed
 *   placeIn(box, id, o) -> the place set in a square box, with a patch of ground under it when it stands alone
 */
import { n, palette, poly, rect, circ, ell, path, line, op, DX, DY, shadow, plane, block, flatRoof, ridged, gabled, win, door, awning, tree, palm, bush, pot, bench, fence, sign, mix } from "./parts.js";

/** A small cup, the picture on the kitchen's sign. */
const cup = (cx, cy, s, fill) => path(`M${n(cx - s)} ${n(cy - s * 0.7)} h${n(s * 1.7)} l${n(-s * 0.25)} ${n(s * 1.5)} h${n(-s * 1.2)}z`, fill) + path(`M${n(cx + s * 0.7)} ${n(cy - s * 0.4)} a${n(s * 0.5)} ${n(s * 0.5)} 0 0 1 0 ${n(s)}`, "none", ` stroke="${fill}" stroke-width="${n(s * 0.3)}"`);

/** Three soft puffs of steam; the page may let them drift. */
const steam = (x, y, K) => `<g class="lw-steam">${circ(x, y, 3, K.white.l, op(0.9))}${circ(x + 3.5, y - 5.5, 3.8, K.white.l, op(0.75))}${circ(x + 1, y - 12.5, 4.6, K.white.l, op(0.55))}</g>`;

/** A small person behind a counter: a head, a cap or a scarf, and covered shoulders. Nobody in particular. */
export const keeper = (x, y, K, cloth = K.indigo) =>
  path(`M${n(x - 6)} ${n(y)} v-5 a6 5 0 0 1 12 0 v5z`, cloth.b) + path(`M${n(x)} ${n(y)} v-10 a6 5 0 0 1 6 5 v5z`, cloth.s) + circ(x, y - 12.4, 3.6, K.skin.b) + path(`M${n(x - 3.8)} ${n(y - 13)} a3.8 3.8 0 0 1 7.6 0z`, K.white.b);

/** A round basket of fruit or grain seen from above and in front. */
const basket = (x, y, r, K, fruit) =>
  ell(x, y, r, r * 0.62, K.walnut.l) + ell(x, y - r * 0.2, r * 0.82, r * 0.46, fruit.b) + circ(x - r * 0.3, y - r * 0.32, r * 0.26, fruit.l) + circ(x + r * 0.28, y - r * 0.12, r * 0.24, fruit.s);

/** A bolt of cloth lying on a table. */
const bolt = (x, y, w, c) => rect(x, y - 3.2, w, 3.2, c.b, 1.6) + ell(x + w - 0.6, y - 1.6, 1.2, 1.6, c.s);

/** A market stall: a table, four posts and a cloth roof. cols = its cloth's stripes; goods = what lies on the table. */
function stand(x, y, w, K, cols, goods = "", person = "") {
  const [d, h, up] = [12, 8, 20];
  return (
    shadow(x + w / 2 + 5, y + 1, w * 0.62, 3.4, K) +
    rect(x + 1 + d * DX, y - d * DY - up, 1.3, up, K.walnut.s) + rect(x + w - 2.3 + d * DX, y - d * DY - up, 1.3, up, K.walnut.s) +
    person +
    block(x, y, w, h, d, K.walnut) + goods +
    rect(x, y - up + 2, 1.4, up - 2 - h, K.walnut.b) + rect(x + w - 1.4, y - up + 2, 1.4, up - 2 - h, K.walnut.b) +
    awning(x - 2, y - up + 2, w + 4, d + 3, 5, cols, K, 6)
  );
}

export const places = {
  /** The family house: two storeys of limewash, a painted door, a flat roof with its low wall and a washing line, one window lit. */
  house(K, o = {}) {
    const paint = K[o.paint] || K.sage;
    const W = K.lime;
    const [x, y, w, h, d] = [-42, 50, 76, 80, 34];
    const top = y - h;
    const up = (dd) => top - dd * DY; // a spot on the roof, dd back from the front
    // (o.yard: on the town's picture, the paved yard it shares with its kitchen, this wide)
    let s = (o.yard ? plane(x - 6, y + 12, o.yard, 0, 34, K.road.l, op(0.9)) : "") + shadow(x + w / 2 + 14, y + 1.5, w * 0.7, 8, K);
    s += block(x, y, w, h, d, W) + flatRoof(x, top, w, d, W);
    // the stair's hut and the washing line on the roof
    s += block(x + 7 + 15 * DX, up(15), 17, 11, 12, W) + rect(x + 12 + 15 * DX, up(15) - 8, 5, 8, K.walnut.b, 0.6);
    s += line(x + 36 + 12 * DX, up(12) - 9, x + 66 + 12 * DX, up(12) - 9, K.walnut.b, 0.7) + rect(x + 35.4 + 12 * DX, up(12) - 10, 1.2, 10, K.walnut.b) + rect(x + 65.4 + 12 * DX, up(12) - 10, 1.2, 10, K.walnut.b);
    s += rect(x + 40 + 12 * DX, up(12) - 9, 6, 6.5, K.maroon.b, 0.5) + rect(x + 48 + 12 * DX, up(12) - 9, 5, 5, K.card.b, 0.5) + rect(x + 55 + 12 * DX, up(12) - 9, 6, 7, K.sage.b, 0.5);
    // the side wall's window
    s += poly([[x + w + 9 * DX, y - 50 - 9 * DY], [x + w + 22 * DX, y - 50 - 22 * DY], [x + w + 22 * DX, y - 64 - 22 * DY], [x + w + 9 * DX, y - 64 - 9 * DY]], K.glassDark.b);
    // the front: a band between the storeys, three windows up, a door between two down
    s += rect(x, y - 41, w, 1.8, W.s) + rect(x, y - 43, w, 2, W.l);
    for (const [wx, on] of [[x + 8, false], [x + 33, false], [x + 58, true]]) s += win(wx, top + 13, 10, 17, K, { shut: K.sage, lit: on });
    s += rect(x + 55, top + 31.4, 16, 2.6, K.terra.b, 0.8) + ell(x + 59, top + 30.6, 3.2, 2.2, K.leaf.b) + ell(x + 66, top + 30.4, 3.4, 2.4, K.leaf.l) + circ(x + 62, top + 29.6, 1, K.maroon.l);
    s += win(x + 8, y - 30, 10, 15, K, { shut: K.sage }) + win(x + 58, y - 30, 10, 15, K, { shut: K.sage });
    s += door(x + 30, y, 16, 29, paint, K) + circ(x + 38, y - 33.5, 1.7, K.brass.l) + rect(x + 37.4, y - 36.5, 1.2, 2, K.brass.s);
    s += pot(x + 24, y + 1.5, 3.4, K, K.maroon) + pot(x + 52, y + 1.5, 3.4, K, K.marigold);
    return s;
  },

  /** The kitchen, the house's side wing: a wide window under a striped awning, a side door, steam from the vent. o.link = how far its porch reaches left to the house. */
  kitchen(K, o = {}) {
    const W = K.lime;
    const [x, y, w, h, d] = [-44, 38, 68, 42, 30];
    const top = y - h;
    const link = o.link || 0;
    let s = shadow(x + w / 2 + 12 - link / 2, y + 1.5, w * 0.68 + link / 2, 7, K);
    if (link) {
      // the porch between house and kitchen: a tiled lean-to on posts, a bench in its shade
      s += rect(x - link, y - 30, link, 30, mix(W.b, W.s, 0.6)) + bench(x - link + 4, y, Math.max(8, link - 10), K);
      s += poly([[x - link - 2, y - 24], [x + 1, y - 24], [x + 1 + 12 * DX, y - 36 - 12 * DY * 0.2], [x - link - 2 + 12 * DX, y - 36 - 12 * DY * 0.2]], K.terra.b) + rect(x - link - 2, y - 24, link + 3, 1.8, K.terra.s);
      s += rect(x - link, y - 23, 1.6, 23, K.walnut.b) + (link > 26 ? rect(x - link / 2, y - 23, 1.6, 23, K.walnut.b) : "");
    }
    s += block(x, y, w, h, d, W) + flatRoof(x, top, w, d, W);
    // the vent and its steam
    s += block(x + 46 + 13 * DX, top - 13 * DY, 9, 13, 8, K.terra) + rect(x + 45 + 13 * DX, top - 13 * DY - 14.5, 11, 2, K.terra.s, 0.6) + steam(x + 53 + 13 * DX, top - 13 * DY - 20, K);
    // the wide window: three panes, pots of herbs on its sill, the awning above
    s += rect(x + 6.8, top + 12.8, 36.4, 17.4, K.sage.b, 1.2) + rect(x + 8, top + 14, 34, 15, K.glass.b, 0.8);
    s += poly([[x + 8, top + 26], [x + 8, top + 19], [x + 22, top + 14], [x + 31, top + 14]], K.glass.l, op(0.85)) + rect(x + 18.9, top + 14, 1.2, 15, K.sage.b) + rect(x + 30.1, top + 14, 1.2, 15, K.sage.b);
    s += rect(x + 5.5, top + 30.2, 39, 2, K.stone.s, 0.6);
    for (const px of [x + 12, x + 25, x + 37]) s += rect(px - 1.8, top + 27.4, 3.6, 2.8, K.terra.b, 0.5) + ell(px, top + 26, 2.6, 2.1, K.leaf.b) + circ(px - 0.8, top + 25.3, 1, K.leaf.l);
    s += awning(x + 4 - 7 * DX, top + 12.5 + 7 * DY, 42, 7, 2.5, [K.maroon, K.card], K, 7);
    // the side door and the sign of a cup
    s += door(x + 50, y, 12, 25, K.sage, K, { arch: false, pane: true });
    s += sign(x + 56, top + 9, 4.2, K, cup(x + 55.7, top + 9, 1.9, K.maroon.b));
    s += pot(x + 46.5, y + 1.5, 2.8, K);
    return s;
  },

  /** The corner stall: wood, a maroon and cream awning, a shelf of things, its keeper, a crate beside. */
  stall(K) {
    const [x, y, w, d] = [-30, 26, 52, 16];
    const up = 39;
    let s = shadow(x + w / 2 + 8, y + 1.5, w * 0.72, 6.5, K);
    // the back board with two shelves of things
    s += rect(x + d * DX, y - d * DY - up, w, up, K.walnut.s) + rect(x + 2 + d * DX, y - d * DY - up + 3, w - 4, up - 6, K.walnut.b);
    for (const sy of [y - d * DY - up + 13, y - d * DY - up + 24]) s += rect(x + 2 + d * DX, sy, w - 4, 1.5, K.walnut.l);
    const shelfY = y - d * DY - up + 13;
    s += rect(x + 11, shelfY - 6, 7, 6, K.terra.b, 1) + circ(x + 25, shelfY - 3.2, 3.2, K.marigold.b) + rect(x + 33, shelfY - 7, 4, 7, K.indigo.b, 1) + rect(x + 41, shelfY - 5, 8, 5, K.sage.b, 1) + rect(x + 50, shelfY - 6.5, 5, 6.5, K.rose.b, 1);
    s += keeper(x + 34, y - 14 - d * DY + 3.5, K);
    // the counter and what is on it
    s += block(x, y, w, 14, d, K.walnut) + rect(x + 3, y - 11, w - 6, 8, K.walnut.l, 1);
    s += rect(x + 6, y - 14 - 4.5, 8, 3.4, K.maroon.b, 1) + rect(x + 7, y - 14 - 7, 6, 2.6, K.butter.b, 1) + circ(x + 20 + 3, y - 14 - 5.6, 2.6, K.brass.b) + rect(x + 22, y - 14 - 9.6, 2, 2, K.brass.s) + pot(x + 45, y - 14 - 3, 2.4, K, K.maroon);
    // the posts and the awning
    s += rect(x, y - up - 2, 1.6, up - 12, K.walnut.b) + rect(x + w - 1.6, y - up - 2, 1.6, up - 12, K.walnut.b);
    s += awning(x - 4, y - up, w + 8, d + 4, 7, [K.maroon, K.card], K, 8);
    // a crate and a sack beside it
    s += block(x + w + 6, y + 2, 10, 7, 8, K.walnut) + ell(x + w + 11, y - 6.4, 3.6, 2.4, K.marigold.b) + ell(x - 9, y - 1, 5, 6, K.hay.b) + ell(x - 9.8, y - 3, 3, 3.4, K.hay.l) + rect(x - 10.4, y - 7.6, 2.8, 1.6, K.walnut.b, 0.6);
    return s;
  },

  /** The library: one tall room under a slate roof, three arched windows full of books, a maroon door, a bench. */
  library(K) {
    const W = K.wall;
    const [x, y, w, h, d] = [-40, 30, 70, 40, 30];
    const top = y - h;
    let s = shadow(x + w / 2 + 12, y + 1.5, w * 0.7, 6.5, K);
    s += ridged(x, y, w, h, d, 13, W, K.slate);
    // a tall window: three shelves of spines behind the glass
    const tall = (wx) => {
      let t = path(`M${n(wx - 1.3)} ${n(y - 6)} V${n(top + 13)} a7.3 7.3 0 0 1 14.6 0 V${n(y - 6)}z`, K.white.b) + path(`M${n(wx)} ${n(y - 7)} V${n(top + 13)} a6 6 0 0 1 12 0 V${n(y - 7)}z`, K.walnut.s);
      const cols = [K.maroon, K.brass, K.sage, K.indigo, K.terra, K.butter];
      [y - 24, y - 16.5, y - 9].forEach((sy, r) => {
        for (let i = 0; i < 5; i++) t += rect(wx + 0.8 + i * 2.15, sy - 5 + ((i + r) % 3 === 0 ? 0.9 : 0), 1.7, 5 - ((i + r) % 3 === 0 ? 0.9 : 0), cols[(i + r * 2) % cols.length].b);
        t += rect(wx, sy, 12, 1, K.walnut.l);
      });
      return t + poly([[wx, y - 12], [wx, y - 19], [wx + 12, y - 27], [wx + 12, y - 22]], K.glass.l, op(0.28)) + rect(wx - 2, y - 7, 16, 1.8, K.stone.s, 0.6);
    };
    s += tall(x + 6) + tall(x + 51);
    s += door(x + 27, y, 16, 27, K.maroon, K) + rect(x + 34.6, y - 26, 0.9, 26, K.maroon.d);
    // the sign of an open book over the door
    s += sign(x + 35, top + 6.2, 4.4, K, path(`M${n(x + 35)} ${n(top + 5)} q-2 -1.4 -3.4 -0.4 v3.4 q1.6 -0.8 3.4 0.4 q1.8 -1.2 3.4 -0.4 v-3.4 q-1.4 -1 -3.4 0.4z`, K.maroon.b));
    s += bench(x + 48, y + 3.5, 17, K) + pot(x + 23, y + 1.5, 3, K, K.butter) + pot(x + 47, y + 1.5, 3, K, K.butter);
    return s;
  },

  /** The clinic: low and white with a band of green, a green awning over glass doors, a bench, the sign of a stethoscope. */
  clinic(K) {
    const W = K.white;
    const [x, y, w, h, d] = [-42, 30, 76, 39, 30];
    const top = y - h;
    let s = shadow(x + w / 2 + 12, y + 1.5, w * 0.7, 6.5, K);
    s += block(x, y, w, h, d, W) + flatRoof(x, top, w, d, W);
    s += block(x + 12 + 12 * DX, top - 12 * DY, 14, 6, 9, K.stone) + rect(x, y - 7, w, 7, K.sage.b) + rect(x, y - 8.4, w, 1.6, K.sage.l);
    s += poly([[x + w, y], [x + w + d * DX, y - d * DY], [x + w + d * DX, y - 7 - d * DY], [x + w, y - 7]], K.sage.s);
    s += win(x + 6, top + 13, 12, 13, K) + win(x + 58, top + 13, 12, 13, K);
    // the glass doors and their awning
    s += rect(x + 26.4, y - 22.6, 23.2, 22.6, K.white.l, 1) + rect(x + 28, y - 21, 9.4, 21, K.glass.b, 0.6) + rect(x + 38.6, y - 21, 9.4, 21, K.glass.b, 0.6);
    s += poly([[x + 28, y - 6], [x + 28, y - 13], [x + 37.4, y - 21], [x + 37.4, y - 15]], K.glass.l, op(0.8)) + rect(x + 36, y - 11, 0.9, 4, K.brass.b) + rect(x + 39.2, y - 11, 0.9, 4, K.brass.b);
    s += plane(x + 23, y, 30, -4, 0.5, K.stone.l) + rect(x + 21.4, y + 2, 30, 1.4, K.stone.s);
    s += awning(x + 22 - 8 * DX, y - 23 + 8 * DY, 32, 8, 3, [K.sageDeep, K.sage], K, 6);
    // the sign: a stethoscope, never a cross or a crescent
    s += sign(x + 38, top + 6.4, 5, K, path(`M${n(x + 36)} ${n(top + 4)} v2 a1.8 1.8 0 0 0 3.6 0 v-2 M${n(x + 37.8)} ${n(top + 7.8)} q0 1.4 1.6 1.2`, "none", ` stroke="${K.sageDark.b}" stroke-width="0.9" stroke-linecap="round"`) + circ(x + 40.2, top + 8.8, 1, K.sageDark.b));
    s += bench(x + 5, y + 3.5, 16, K, K.sageDeep) + cypressPot(x + 57, y + 2, K) + cypressPot(x + 70, y + 2, K);
    return s;
  },

  /** The market: three stalls under cloth roofs in terracotta, indigo and marigold; baskets of fruit, bolts of cloth, a line of plain flags. */
  bazaar(K) {
    let s = plane(-52, 30, 96, -6, 34, K.road.l, op(K.pale ? 0.4 : 0.75));
    const fruit = (x, y) => basket(x + 6, y - 8.6, 3.6, K, K.terra) + basket(x + 15, y - 8.6, 3.6, K, K.leaf) + basket(x + 23.5, y - 8.6, 3.2, K, K.marigold);
    const cloth = (x, y) => bolt(x + 3, y - 8, 9, K.maroon) + bolt(x + 5, y - 10.6, 9, K.butter) + bolt(x + 15, y - 8, 10, K.indigo) + bolt(x + 16, y - 10.6, 9, K.sage);
    const pots = (x, y) => circ(x + 7, y - 10.4, 2.8, K.brass.b) + rect(x + 5.4, y - 9, 3.2, 1.2, K.brass.s) + circ(x + 15, y - 10, 2.4, K.terra.b) + circ(x + 22, y - 10.6, 3, K.brass.l) + rect(x + 20.2, y - 9, 3.6, 1.2, K.brass.s);
    // the middle stall stands back; a line of plain flags runs between the outer posts
    s += stand(-15, 6, 30, K, [K.indigo, K.slate], pots(-15, 6), keeper(0 + 12 * DX, 6 - 12 * DY, K, K.sageDeep));
    s += path(`M${n(-44)} ${n(-4)} Q0 ${n(8)} ${n(46)} ${n(-4)}`, "none", ` stroke="${K.walnut.b}" stroke-width="0.6"`);
    [[-33, -0.4, K.maroon], [-21, 1.6, K.butter], [21, 1.6, K.sage], [33, -0.4, K.maroon]].forEach(([fx, fy, c]) => (s += poly([[fx - 2.4, fy - 0.6], [fx + 2.4, fy - 0.6], [fx, fy + 4.4]], c.b)));
    s += stand(-48, 28, 30, K, [K.terra, K.clay], fruit(-48, 28)) + stand(14, 28, 30, K, [K.marigold, K.butter], cloth(14, 28));
    // sacks and a basket on the ground in front
    s += basket(-8, 29, 5, K, K.terra) + basket(4, 31.5, 4.2, K, K.hay) + ell(-56, 27, 4, 5, K.hay.b) + ell(-56.6, 25.4, 2.4, 2.8, K.hay.l) + rect(-57.2, 21.2, 2.4, 1.4, K.walnut.b, 0.6);
    return s;
  },

  /** The farm: a barn with a walnut door, a fenced field in rows, a goat and a hen, bales of hay. */
  farm(K) {
    const [x, y, w, h, d] = [-48, 26, 38, 26, 30];
    let s = "";
    // the field first: rows running back, a fence round it
    s += plane(-6, 30, 52, 0, 40, K.crop.b) + [6, 14, 22, 30, 38].map((dd) => plane(-6, 30, 52, dd, dd + 3.2, K.leaf.l)).join("");
    s += fence(-6 + 40 * DX, 30 - 40 * DY, 52, K);
    s += shadow(x + w / 2 + 12, y + 1.5, w * 0.8, 6, K);
    s += gabled(x, y, w, h, d, 15, K.barn, K.walnut);
    // the big door with its braces, the loft's round window
    s += rect(x + 9, y - 20, 20, 20, K.walnut.b, 1) + rect(x + 19, y - 20, 10, 20, K.walnut.s, 1) + path(`M${n(x + 10)} ${n(y - 19)} L${n(x + 18)} ${n(y - 1)} M${n(x + 28)} ${n(y - 19)} L${n(x + 20)} ${n(y - 1)}`, "none", ` stroke="${K.walnut.l}" stroke-width="1.2" stroke-linecap="round"`);
    s += circ(x + 19, y - 30, 3.6, K.white.b) + circ(x + 19, y - 30, 2.6, K.walnutDark.b);
    // hay, the goat, the hen
    s += rect(x + w + 16, y - 6, 11, 8, K.hay.b, 2) + rect(x + w + 16, y - 6, 11, 2.6, K.hay.l, 1.3) + ell(x + w + 31, y - 1.6, 4.4, 3.8, K.hay.s) + ell(x + w + 30.4, y - 2, 3.4, 3, K.hay.b);
    s += goat(22, 22, K) + hen(40, 28, K) + hen(8, 35, K, true);
    s += fence(-6, 30, 52, K);
    return s;
  },

  /** The school: one long storey under a terracotta roof, a row of windows, a plain pennant on a pole, the bus stop. */
  school(K) {
    const W = K.wall;
    const [x, y, w, h, d] = [-48, 26, 84, 28, 28];
    const top = y - h;
    let s = shadow(x + w / 2 + 12, y + 1.5, w * 0.66, 6, K);
    s += ridged(x, y, w, h, d, 12, W, K.terra);
    for (const wx of [x + 5, x + 19, x + 55, x + 69]) s += win(wx, top + 8, 9, 11, K);
    // the porch: a small gable over the door, a round clock with no numbers
    s += poly([[x + 31, top + 4], [x + 42, top - 9], [x + 53, top + 4]], K.terra.s) + poly([[x + 33.6, top + 4], [x + 42, top - 6], [x + 50.4, top + 4]], W.l);
    s += circ(x + 42, top - 0.4, 2.6, K.card.b) + line(x + 42, top - 0.4, x + 42, top - 2, K.ink.b, 0.5) + line(x + 42, top - 0.4, x + 43.2, top - 0.4, K.ink.b, 0.5);
    s += door(x + 36, y, 12, 21, K.indigo, K, { arch: false });
    // the pole and its pennant
    s += shadow(x - 5, y + 5.6, 4, 1.2, K) + rect(x - 8.6, y - 44, 1.3, 50, K.stone.s, 0.6) + circ(x - 8, y - 44.6, 1.3, K.brass.b) + `<g class="lw-flag">${poly([[x - 7.3, y - 43], [x + 7, y - 39.6], [x - 7.3, y - 36]], K.maroon.b)}${poly([[x - 7.3, y - 39.5], [x + 7, y - 39.6], [x - 7.3, y - 36]], K.maroon.s)}</g>`;
    // the bus stop: a little shelter, a bench, a round sign with nothing written on it
    const bx = x + w + 6;
    s += shadow(bx + 10, y + 8, 12, 2.6, K) + rect(bx + 1 + 6 * DX, y + 6 - 6 * DY - 15, 1.2, 15, K.sageDeep.s) + rect(bx + 15 + 6 * DX, y + 6 - 6 * DY - 15, 1.2, 15, K.sageDeep.s) + rect(bx + 2 + 6 * DX, y + 6 - 6 * DY - 13, 13, 9, K.glass.b, 0.6, op(0.7));
    s += bench(bx + 2.5, y + 6.5, 12, K) + rect(bx, y - 9, 1.2, 15, K.sageDeep.b) + rect(bx + 16, y - 9, 1.2, 15, K.sageDeep.b) + plane(bx - 1.5, y - 9, 20, 0, 8, K.sage.b) + rect(bx - 1.5, y - 9, 20, 1.6, K.sageDeep.b);
    s += rect(bx + 23, y - 8, 1.1, 15, K.stone.s) + circ(bx + 23.5, y - 10, 3, K.brass.b) + circ(bx + 23.5, y - 10, 1.9, K.card.b);
    s += bush(x + 12, y + 3.5, 4, K) + bush(x + 66, y + 3.5, 4, K);
    return s;
  },

  /** The beach: a curve of sand, two little huts with striped roofs, a sun umbrella on a mat, a small boat, a palm. */
  beach(K, o = {}) {
    let s = "";
    if (!o.map) {
      // standing alone it brings its own shore; on the town's picture the ground has it already
      s += `<g class="lw-alone">` + path("M-60 20 Q-64 -14 -18 -24 Q34 -34 60 -8 Q70 22 44 40 Q0 54 -40 46 Q-58 40 -60 20z", K.sand.b) + path("M-60 20 Q-58 40 -40 46 Q-24 49 -8 48 Q-14 36 -24 24 Q-38 6 -61 12z", K.sea.b) + path("M-60 22 Q-58 40 -40 46 Q-30 48 -20 48 Q-24 38 -32 28 Q-42 14 -60.6 17z", K.seaDeep.b);
      s += path("M-61 12 Q-38 6 -24 24 Q-14 36 -8 48", "none", ` stroke="${K.foam.b}" stroke-width="1.6" stroke-linecap="round"`) + "</g>";
    }
    const hut = (x, y, cols) =>
      shadow(x + 14, y + 1, 13, 3.2, K) + block(x, y, 18, 13, 12, K.walnut) + rect(x + 2.5, y - 10.4, 13, 6, K.walnutDark.b, 0.8) + rect(x + 1.5, y - 4.6, 15, 1.6, K.walnut.l, 0.5) + circ(x + 6, y - 6.2, 1.5, K.marigold.b) + circ(x + 10, y - 6.4, 1.6, K.terra.b) + awning(x - 2.5 - 5 * DX, y - 13 + 5 * DY, 23, 9, 3.5, cols, K, 5);
    s += palm(40, -2, 9, K) + hut(-8, -6, [K.teal, K.card]) + hut(18, 6, [K.terra, K.card]);
    // the umbrella: a dome in slices over a striped mat
    const [ux, uy] = [4, 26];
    s += shadow(ux + 6, uy + 2.6, 13, 3.4, K) + poly([[ux - 12, uy + 1], [ux + 5, uy + 1], [ux + 9, uy + 6.5], [ux - 9, uy + 6.5]], K.maroon.b) + poly([[ux - 6, uy + 1], [ux - 1, uy + 1], [ux + 2, uy + 6.5], [ux - 3.4, uy + 6.5]], K.card.b);
    s += rect(ux + 1.4, uy - 13, 1.1, 16, K.walnut.b);
    s += path(`M${n(ux - 10)} ${n(uy - 11)} a12 9 0 0 1 24 0z`, K.marigold.b) + path(`M${n(ux - 4)} ${n(uy - 11)} q1.5 -8 6 -9 q4.5 1 6 9z`, K.card.b) + path(`M${n(ux + 2)} ${n(uy - 20)} q9.4 0.6 12 9 h-6 q-1.5 -8 -6 -9z`, K.marigold.s) + circ(ux + 2, uy - 20.4, 1, K.brass.s);
    s += boat(-42, 30, K);
    return s;
  },
};

/** A clipped little tree in a pot, the pair that stands at the clinic's door. */
const cypressPot = (x, y, K) => ell(x, y - 9, 3, 5.6, K.leafDeep.b) + ell(x - 0.8, y - 10.4, 1.6, 3.4, K.leaf.b) + rect(x - 2.4, y - 3.6, 4.8, 3.6, K.terra.b, 0.6) + rect(x, y - 3.6, 2.4, 3.6, K.terra.s, 0.6);

/** A goat, side on: cream, with small horns and a short beard. */
export const goat = (x, y, K) =>
  shadow(x + 1, y + 0.6, 7, 1.6, K) + rect(x - 5, y - 4.4, 1.3, 4.6, K.cloth.s) + rect(x + 3.2, y - 4.4, 1.3, 4.6, K.cloth.s) + rect(x - 3.2, y - 4.4, 1.3, 4.6, K.cloth.b) + rect(x + 5, y - 4.4, 1.3, 4.6, K.cloth.b) +
  ell(x, y - 6.4, 6.4, 3.6, K.white.b) + ell(x + 1.5, y - 5.2, 4.6, 2.2, K.cloth.b) + path(`M${n(x + 5)} ${n(y - 8)} q2.6 -4 5 -3.4 q1.6 1.4 0.4 3.4 q-2 1.6 -3.6 1.4z`, K.white.b) + path(`M${n(x + 8.4)} ${n(y - 11.2)} q0.2 -2.6 -1.6 -3.4 M${n(x + 9.8)} ${n(y - 10.8)} q1 -2.4 -0.4 -3.6`, "none", ` stroke="${K.walnut.b}" stroke-width="0.8" stroke-linecap="round"`) + path(`M${n(x + 9.6)} ${n(y - 7)} l0.2 2.4 l1.2 -2z`, K.cloth.s) + circ(x + 9.2, y - 9.6, 0.5, K.ink.b) + path(`M${n(x - 6)} ${n(y - 7.6)} l-1.6 -1.8 l0.4 2.6z`, K.white.b);

/** A hen: a round terracotta body, a maroon comb, a brass beak. flip = facing left. */
export const hen = (x, y, K, flip = false) => {
  const k = flip ? -1 : 1;
  return shadow(x, y + 0.5, 3.4, 1, K) + ell(x, y - 2.8, 3.2, 2.6, K.terra.b) + path(`M${n(x - 2.6 * k)} ${n(y - 3.4)} l${n(-2.4 * k)} -2.6 l${n(1.8 * k)} 4z`, K.terra.s) + circ(x + 2.6 * k, y - 5.4, 1.7, K.terra.l) + circ(x + 2.6 * k, y - 7.2, 0.8, K.maroon.b) + poly([[x + 4.1 * k, y - 5.6], [x + 5.6 * k, y - 5.1], [x + 4.1 * k, y - 4.6]], K.brass.b) + rect(x - 0.4, y - 0.6, 0.6, 1.2, K.brass.s);
};

/** A small boat drawn up at the water's edge: a walnut hull, a pale seat, a mast with a furled sail. */
const boat = (x, y, K) =>
  ell(x + 1, y + 3.4, 15, 2.6, K.seaDeep.s, op(K.pale ? 0.15 : 0.4)) +
  path(`M${n(x - 14)} ${n(y - 3)} h28 q-2 6.5 -7.4 6.5 h-13 q-5.6 0 -7.6 -6.5z`, K.walnut.b) + path(`M${n(x)} ${n(y - 3)} h14 q-2 6.5 -7.4 6.5 h-6.6z`, K.walnut.s) + path(`M${n(x - 14)} ${n(y - 3)} h28 l-0.6 1.6 h-26.6z`, K.walnut.l) +
  rect(x - 0.6, y - 20, 1.2, 17, K.walnut.d) + path(`M${n(x + 1)} ${n(y - 19.4)} q8 5 9.6 13.4 h-9.6z`, K.card.b) + path(`M${n(x + 1)} ${n(y - 10)} q5 0.4 9.6 4 h-9.6z`, K.cloth.s);

/** How each place sits in a square box: where its middle goes and how much its small units are grown. */
export const SEAT = { house: [100, 104, 1.5], kitchen: [104, 112, 1.5], stall: [98, 110, 1.6], library: [100, 112, 1.6], clinic: [100, 112, 1.6], bazaar: [102, 104, 1.6], farm: [102, 104, 1.6], school: [100, 112, 1.5], beach: [100, 96, 1.5] };

/**
 * A place set in a square box (the art list's 200 by 200). Standing alone (on a card, a stamp, a sheet) it has a soft
 * patch of ground under it; on the town's picture (o.map) the town's own ground is there already.
 */
export function placeIn(box, id, o = {}) {
  const K = palette(!!o.pale);
  const [cx, cy, k] = SEAT[id];
  const f = box / 200;
  const ground = o.map || id === "beach" ? "" : ell(0, id === "house" ? 50 : 30, id === "house" ? 62 : 60, 14, K.grass.l) + ell(4, id === "house" ? 52 : 32, 50, 9, K.grass.b, op(0.6));
  const around = o.map || id === "beach" ? "" : tree(id === "house" ? -56 : -54, id === "house" ? 46 : 22, 7, K) + bush(id === "house" ? 56 : 54, id === "house" ? 54 : 34, 4, K);
  // (what a place stands on when it stands alone is marked, so the town's own picture can leave it out: lw-alone)
  return `<g transform="translate(${n(cx * f)} ${n(cy * f)}) scale(${n(k * f)})"><g class="lw-alone">${ground}${id === "school" || id === "farm" || id === "bazaar" || id === "stall" ? "" : around}</g>${places[id](K, o)}</g>`;
}

