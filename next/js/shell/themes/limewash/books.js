/*
 * Limewash Morning, the books and the pictures inside them: a day's book (its cover, its spine, the open book the
 * evening is read in), the word books' spines, a shelf's board, the three pictures of the first day's book, and the
 * corner stall seen close for the shop. A day's book is always in that day's own colour, so a child finds it again
 * on the shelf by colour before anything else.
 */
import { n, palette, mix, poly, rect, circ, ell, path, line, curve, op, star, seat, boxed, awning } from "./parts.js";
import { placeIn } from "./places.js";
import { DAY, scenes, bigPot, kite } from "./home.js";
import { tea, tray, jar, wisp, under, coin } from "./things.js";

/** A day's number as brass dots (never a numeral), in rows of four, centred on cx. */
const dots = (cx, y, count, r, K, gap = r * 3.1) => {
  let s = "";
  const total = Math.max(1, Math.min(8, count || 1));
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / 4);
    const inRow = Math.min(4, total - row * 4);
    s += circ(cx + (i % 4 - (inRow - 1) / 2) * gap, y + row * gap, r, K.brass.l);
  }
  return s;
};

/** What a cover is made of: plain board, woven cloth, marbled paper, or a block print of stars. */
function finish(style, x, y, w, h, c, K) {
  if (style === "cloth") {
    let s = "";
    for (let ly = y + 5; ly < y + h - 2; ly += 5) s += line(x + 3, ly, x + w - 3, ly, c.l, 0.7, op(0.5));
    for (let lx = x + 6; lx < x + w - 2; lx += 5) s += line(lx, y + 3, lx, y + h - 3, c.s, 0.7, op(0.5));
    return s;
  }
  if (style === "marbled") {
    let s = "";
    for (let i = 0; i < 6; i++) s += curve(`M${n(x)} ${n(y + 12 + i * (h / 6))} q${n(w * 0.25)} ${n(-16 + (i % 2) * 22)} ${n(w * 0.5)} 0 t${n(w * 0.5)} 0`, i % 2 ? c.l : K.card.b, 3.2 - (i % 3), op(0.4));
    return boxed(w, h, `<g transform="translate(${n(-x)} ${n(-y)})">${s}</g>`, x, y);
  }
  if (style === "print") {
    let s = "";
    for (let gy = y + 9; gy < y + h - 4; gy += 13) for (let gx = x + 12 + ((gy - y - 9) / 13) % 2 * 6.5; gx < x + w - 5; gx += 13) s += star(gx, gy, 3.4, c.l, op(0.7));
    return s;
  }
  return "";
}

export const books = {
  /** A day book's cover: the day's colour; a cream window edged in brass (the page sets the player's own face in it); the day's number as dots; the place the day went to, small, in a round of its own. */
  "book.cover"(o = {}) {
    const K = palette();
    const c = DAY(o.n || 1, K);
    const where = ["house", "kitchen", "stall", "library", "clinic", "bazaar", "farm", "school"].includes(o.picture) ? o.picture : null;
    return (
      rect(5, 6, 112, 152, "#4B3317", 7, op(0.16)) + rect(2, 2, 112, 152, c.b, 6) + finish(o.style, 16, 2, 98, 152, c, K) + rect(2, 2, 13, 152, c.s, 5) + rect(14, 2, 1.6, 152, c.l) + rect(110, 2, 4, 152, c.s, 2, op(0.6)) +
      // the window: a brass edge, cream inside
      path("M26 86 V44 a39 34 0 0 1 78 0 V86z", K.brass.b) + path("M28.4 83.6 V44 a36.6 31.6 0 0 1 73.2 0 V83.6z", K.card.b) +
      dots(65, 95, o.n || 1, 3, K, 9) + (where ? circ(65, 127, 23.4, K.brass.b) + circ(65, 127, 21.6, K.sagePale.b) + seat(placeIn(200, where, { map: true }), 44.4, where === "house" ? 105 : 104, 0.206) : rect(26, 112, 78, 1.6, c.l) + rect(26, 136, 78, 1.6, c.l))
    );
  },

  /** The same book from the side, on the shelf: the day's colour, two brass bands, the day's dots. */
  "book.spine"(o = {}) {
    const K = palette();
    const c = DAY(o.n || 1, K);
    return rect(4, 7, 38, 143, "#4B3317", 4, op(0.12)) + rect(2, 5, 40, 144, c.b, 4) + finish(o.style, 10, 5, 32, 144, c, K) + rect(2, 5, 9, 144, c.l, 4) + rect(7, 5, 4, 144, c.b) + rect(34, 5, 8, 144, c.s, 4) + rect(30, 5, 6, 144, c.b, 0, op(0.5)) + rect(2, 20, 40, 3.4, K.brass.l) + rect(2, 128, 40, 3.4, K.brass.l) + seat(dots(0, 0, o.n || 1, 2.8, K, 8.6), 22, 62, 1, " rotate(90)");
  },

  /** A word book from the side: thick, cream, bound in maroon top and bottom; the topic's picture is set on it by the page. thin: no words met in it yet. */
  "wordbook.spine"(o = {}) {
    const K = palette();
    const [x, w] = o.thin ? [12, 40] : [5, 54];
    return rect(x + 2, 6, w, 146, "#4B3317", 5, op(0.12)) + rect(x, 4, w, 146, K.card.b, 5) + rect(x, 4, w * 0.2, 146, K.white.l, 5) + rect(x + w * 0.78, 4, w * 0.22, 146, K.stone.b, 5) + rect(x + w * 0.7, 4, w * 0.14, 146, K.card.b, 0, op(0.6)) + rect(x, 4, w, 20, K.maroon.b, 5) + rect(x, 16, w, 8, K.maroon.b) + rect(x, 130, w, 20, K.maroon.b, 5) + rect(x, 130, w, 8, K.maroon.b) + rect(x + w * 0.78, 4, w * 0.22, 20, K.maroon.s, 5) + rect(x + w * 0.78, 130, w * 0.22, 20, K.maroon.s, 5) + rect(x, 24, w, 2.4, K.brass.l) + rect(x, 127.6, w, 2.4, K.brass.l) + star(x + w / 2, 140, 4.4, K.brass.l);
  },

  /** One board of a shelf: lit along its top edge, a soft shade beneath. */
  "library.shelf"() {
    const K = palette();
    return rect(0, 0, 950, 13, K.walnut.b) + rect(0, 0, 950, 3.4, K.walnut.l) + rect(0, 10, 950, 3, K.walnut.s) + rect(0, 13, 950, 5, "#4B3317", 0, op(0.16)) + rect(0, 18, 950, 4, "#4B3317", 0, op(0.07));
  },

  /** The open book the evening is read in: a maroon board, two cream pages lifting from the fold. */
  "book.open"() {
    const K = palette();
    return (
      rect(6, 14, 748, 214, "#4B3317", 12, op(0.16)) + rect(0, 6, 760, 216, K.maroon.s, 10) + rect(0, 4, 760, 212, K.maroon.b, 10) +
      rect(8, 8, 744, 206, K.stone.b, 5) + rect(10, 6, 740, 204, K.stone.l, 5) + rect(12, 2, 368, 204, K.card.b, 5) + rect(380, 2, 368, 204, K.card.b, 5) +
      rect(356, 2, 24, 204, K.stone.b, 0, op(0.22)) + rect(370, 2, 10, 204, K.stone.s, 0, op(0.22)) + rect(380, 2, 8, 204, K.stone.s, 0, op(0.3)) + rect(388, 2, 16, 204, K.stone.b, 0, op(0.18)) + rect(379.4, 2, 1.2, 204, K.stone.d, 0, op(0.45)) +
      path("M374 206 h12 l-3 16 l-3 -5 l-3 5z", K.brass.b)
    );
  },

  /** The first page of the first day: the door, open on the morning. */
  "page.door": () => `<svg width="360" height="210" viewBox="166 0 497 290">${scenes["door.scene"]({ sky: "sunny", open: 1 })}</svg>`,

  /** The second page: the worktop, with the things the tea is made from. */
  "page.chai-things"() {
    const K = palette();
    let s = rect(0, 0, 360, 130, K.wall.b) + poly([[20, 0], [120, 0], [40, 130], [-60, 130]], "#FFFCEE", op(0.6)) + poly([[136, 0], [236, 0], [156, 130], [56, 130]], "#FFFCEE", op(0.6));
    // the shelf with its jars
    s += rect(196, 52, 140, 5, K.walnut.b, 1.5) + rect(196, 52, 140, 1.8, K.walnut.l, 1) + rect(198, 57, 136, 3, "#4B3317", 0, op(0.12));
    s += jar(206, 52, 20, 30, K.walnutDark, K) + jar(236, 52, 20, 30, K.white, K) + jar(266, 52, 20, 30, K.leaf, K) + jar(296, 52, 20, 30, K.hay, K);
    // the worktop of marble on sage cupboards
    s += rect(0, 150, 360, 60, K.sage.b) + rect(0, 150, 360, 5, K.sage.s) + [14, 132, 250].map((x) => rect(x, 164, 100, 40, K.sage.s, 3) + rect(x + 1.6, 165.8, 98.4, 38.2, K.sage.l, 3) + rect(x + 1.6, 165.8, 96.6, 36.4, K.sage.b, 2.4) + rect(x + 42, 170, 16, 2.6, K.brass.b, 1.3)).join("");
    s += rect(0, 128, 360, 22, K.marble.b) + rect(0, 128, 360, 4, K.white.l) + rect(0, 146, 360, 4, K.stone.b) + curve("M30 138 q30 -6 60 2 M210 140 q40 -8 90 0", K.stone.b, 0.8, op(0.7));
    // the tap, the hob and its pan, the milk, a glass
    s += curve("M34 128 V92 q0 -10 10 -10 h10 v8", K.brass.b, 4.6) + rect(30, 122, 9, 7, K.brass.s, 1.5) + rect(24, 108, 8, 3.4, K.brass.b, 1.7);
    s += rect(90, 124, 96, 6, K.ink.b, 2) + rect(98, 121, 30, 4, K.walnutDark.b, 1.5) + rect(146, 121, 30, 4, K.walnutDark.b, 1.5);
    s += wisp(104, 92, 0.9) + wisp(118, 88, 0.9) + rect(92, 96, 40, 25, K.steel.b, 5) + rect(114, 96, 18, 25, K.steel.s, 5) + rect(106, 96, 12, 25, K.steel.b) + rect(95, 99, 3, 17, "#FFFFFF", 1.5, op(0.6)) + rect(90, 93.6, 44, 4.6, K.steel.d, 2.3) + rect(132, 98, 22, 5, K.walnut.b, 2.5);
    s += poly([[218, 128], [218, 96], [227, 86], [240, 86], [240, 128]], K.white.b) + poly([[240, 86], [246, 94], [246, 128], [240, 128]], K.stone.b) + poly([[218, 96], [227, 86], [240, 86], [240, 96]], "#9CC3DA") + poly([[240, 86], [246, 94], [240, 96]], "#7DA9C4") + rect(228, 82.6, 8, 4, K.white.l, 1.6);
    s += under(288, 129, 16, 2.4, 0.12) + tea(288, 128, 1.15, K);
    return s;
  },

  /** The third page: the tray of tea, carried over. */
  "page.serve"() {
    const K = palette();
    let s = rect(0, 0, 360, 110, K.wall.b) + poly([[10, 0], [130, 0], [60, 110], [-60, 110]], "#FFFCEE", op(0.6)) + poly([[146, 0], [266, 0], [196, 110], [76, 110]], "#FFFCEE", op(0.6));
    s += rect(0, 84, 360, 30, K.sage.b) + rect(0, 78, 360, 8, K.marble.b) + rect(0, 78, 360, 2.4, K.white.l) + [20, 140, 260].map((x) => rect(x, 92, 96, 20, K.sage.s, 2) + rect(x + 1.4, 93.4, 94.6, 18.6, K.sage.b, 2)).join("");
    s += rect(0, 110, 360, 100, K.marble.b) + rect(0, 110, 360, 5, K.white.l) + curve("M20 150 q60 -14 130 4 M200 190 q60 -12 150 2 M250 132 q40 -6 90 4", K.stone.b, 1, op(0.6));
    s += under(182, 176, 118, 9, 0.16) + seat(tray(0, 0, 150, K), 60, 164, 1.6);
    s += [118, 180, 242].map((x) => wisp(x, 86, 1.3) + tea(x, 164, 2.3, K)).join("");
    return s;
  },

  /** The corner stall seen close, for the shop: its awning, its shelves of things, its keeper behind the counter. */
  "shop.stall"() {
    const K = palette();
    let s = "";
    for (let i = 0; i < 6; i++) s += rect(0, i * 34, 300, 35, mix("#C6DEE2", "#F6ECD2", i / 5));
    s += ell(40, 214, 90, 40, K.hill.b) + ell(270, 220, 80, 44, K.leaf.l) + rect(0, 206, 300, 84, K.grass.b) + rect(0, 246, 300, 44, K.stone.b) + rect(0, 246, 300, 3, K.stone.s) + line(0, 268, 300, 268, K.stone.s, 1.2) + line(8, 249, 0, 268, K.stone.s, 1.2) + line(292, 249, 300, 268, K.stone.s, 1.2);
    // the back board and its two shelves of things
    s += rect(36, 70, 228, 150, K.walnut.s) + rect(44, 78, 212, 134, K.walnut.b) + rect(40, 124, 220, 6, K.walnut.l) + rect(40, 130, 220, 4, "#000", 0, op(0.14)) + rect(40, 176, 220, 6, K.walnut.l) + rect(40, 182, 220, 4, "#000", 0, op(0.14));
    s += seat(bigPot(0, 0, 0.42, K, 5), 66, 124) + rect(88, 104, 30, 20, K.terra.b, 5) + rect(88, 115, 30, 9, K.terra.s, 4) + rect(92, 92, 24, 14, K.butter.b, 4) + rect(92, 100, 24, 6, K.butter.s, 3);
    s += seat(kite(K), 204, 76, 0.72) + circ(152, 109, 15, K.card.b) + poly([[152, 101], [159.6, 106.6], [156.6, 115.4], [147.4, 115.4], [144.4, 106.6]], K.maroon.b) + rect(222, 150, 26, 26, K.indigo.b, 7) + rect(235, 150, 13, 26, K.indigo.s, 7) + star(235, 163, 6, K.indigo.l);
    s += rect(52, 152, 9, 24, K.maroon.b, 1.5) + rect(62, 148, 9, 28, K.sageDeep.b, 1.5) + rect(72, 154, 9, 22, K.marigold.b, 1.5) + rect(82, 150, 9, 26, K.indigo.b, 1.5);
    // the keeper: a plain friendly figure, nobody of the family
    s += path("M106 232 v-26 q0 -24 44 -24 q44 0 44 24 v26z", K.teal.b) + path("M150 182 q44 0 44 24 v26 h-44z", K.teal.s) + rect(142, 168, 16, 20, "#A07A60", 6) + circ(150, 152, 21, K.skin.b) + path("M150 131 a21 21 0 0 1 0 42 a30 30 0 0 0 0 -42z", "#B88A64", op(0.6));
    s += path("M129 150 a21 21 0 0 1 42 0 q-21 -9 -42 0z", K.white.b) + rect(128, 146, 44, 6, K.cloth.b, 3) + circ(142, 156, 2, K.ink.b) + circ(158, 156, 2, K.ink.b) + curve("M143 164 q7 5 14 0", K.ink.b, 1.8, op(0.75)) + circ(137, 162, 3.4, "#D98E7A", op(0.4)) + circ(163, 162, 3.4, "#D98E7A", op(0.4));
    // the counter, a brass dish of coins on it
    s += rect(24, 222, 252, 68, K.walnut.b) + rect(24, 222, 252, 9, K.walnut.l) + rect(24, 231, 252, 4, K.walnut.s) + rect(40, 244, 220, 46, K.walnut.s, 4) + rect(42, 246, 218, 44, K.walnut.l, 4) + rect(42, 246, 216, 44, mix(K.walnut.b, K.walnut.l, 0.4), 3);
    s += ell(232, 220, 24, 6, K.brass.s) + ell(232, 218, 24, 6, K.brass.b) + ell(232, 217, 18, 3.6, K.brass.l) + coin(224, 213, 6.4, K) + coin(238, 212, 6.4, K);
    s += rect(60, 200, 30, 22, K.sage.b, 5) + rect(60, 212, 30, 10, K.sage.s, 4) + rect(64, 190, 24, 12, K.rose.b, 4) + rect(64, 197, 24, 5, K.rose.s, 3);
    // the posts and the awning across the top
    s += rect(26, 60, 9, 230, K.walnut.b) + rect(31, 60, 4, 230, K.walnut.s) + rect(265, 60, 9, 230, K.walnut.b) + rect(270, 60, 4, 230, K.walnut.s);
    s += seat(awning(0, 0, 100, 16, 9, [K.maroon, K.card], K, 8), 6, 70, 2.9) + rect(0, 74, 300, 8, "#4B3317", 0, op(0.1));
    return s;
  },
};
