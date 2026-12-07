/*
 * Bazaar Poster: the small things. The coin and the purse, the story's bell, the grown-ups' two figures, a level of
 * chai as glasses on a tray, the books and their shelf, the things pocket money puts in the room, and the gifts.
 * Each is one paper-cut picture in the box the shell's art list gives it.
 *
 * Where the page sets something of its own over one (the player's face on a book's cover, a topic's picture on a
 * word book's spine, the two pages' words on the open book), that part is left plain and stands where the base
 * drawing has it.
 */
import { C, at, inked, bare, rect, circ, oval, poly, path, line, dots } from "./parts.js";
import { place } from "./town.js";
import { PLACES } from "./buildings.js";

/** An eight-pointed star tile, the coin's stamp and the block-print's one motif. */
export function star(cx, cy, r, fill, extra = "") {
  const list = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8;
    const k = i % 2 ? r * 0.62 : r;
    list.push([cx + Math.sin(a) * k, cy - Math.cos(a) * k]);
  }
  return poly(list, fill, extra);
}

/** A tea glass standing on y = 0 at x, full or empty; s its size. */
export const glass = (x, s = 1, full = true) =>
  at(x, 0, path("M-12 -34h24l-4 34h-16z", C.cream) + (full ? bare(path("M-9.6 -24h19.2l-2.6 22h-14z", C.deep)) : ""), { k: s });

/** The coin (32 by 32): a plain marigold disc with a star tile stamped on it; no currency sign. */
export const coin = () => circ(17.5, 17.5, 13, C.ink) + inked(circ(15.5, 15.5, 13, C.marigold) + star(15.5, 15.5, 7.5, C.cream, ` stroke-width="1.6"`), 2.4);

/** The purse (48 by 48): a red cloth pouch gathered by a cream cord, a coin on its front. */
export const purse = () =>
  path("M13 19Q3 29 5 38Q7 46 23 46Q39 46 41 38Q43 29 33 19Z", C.ink, ` transform="translate(3 2)"`) +
  inked(
    path("M14 8Q23 14 32 8L35 19H11Z", C.rose) +
      path("M13 19Q3 29 5 38Q7 46 23 46Q39 46 41 38Q43 29 33 19Z", C.red) +
      rect(10, 16, 26, 5, C.cream, 2.5) +
      circ(23, 33, 7.5, C.marigold, ` stroke-width="2"`) +
      star(23, 33, 4, C.cream, ` stroke-width="1.2"`),
    2.6,
  );

/** The bell (32 by 40): the story's marker, hung by a red loop. */
export const bell = () =>
  inked(
    line("M16 2v6", ` stroke="${C.red}" stroke-width="5"`) +
      path("M16 7C8 7 7 17 6 26L3 31H29L26 26C25 17 24 7 16 7Z", C.marigold) +
      circ(16, 34.5, 3.6, C.red) +
      line("M11.5 12C9.6 15 9.6 21 9 26", ` stroke="${C.cream}" stroke-width="2.4"`),
    2.6,
  );

/** The grown-ups' two figures (120 by 120): a tall one and a small one, cut plain. */
export const gateFigures = () =>
  inked(
    path("M26 110V70a20 20 0 0 1 40 0v40z", C.indigo) + circ(46, 34, 15, C.cream) +
      path("M72 110V90a15 15 0 0 1 30 0v20z", C.red) + circ(87, 62, 11, C.cream) +
      line("M14 110h96"),
    3.4,
  );

/**
 * How much a level of chai holds (150 by 100; o.n 1 to 4): one glass; two; three on a tray; four on a tray with
 * the spices beside them.
 */
export function levelChai(o = {}) {
  const n = Math.max(1, Math.min(4, o.n || 1));
  const steam = (x, y) => line(`M${x} ${y}q-5 -7 0 -14`, ` stroke="${C.cream}" stroke-width="4"`);
  if (n === 1) return at(75, 88, inked(glass(0, 1.7) + steam(0, -64)));
  if (n === 2) return at(75, 88, inked(glass(-24, 1.45) + glass(24, 1.45) + steam(-24, -56) + steam(24, -56)));
  const xs = n === 3 ? [-34, 0, 34] : [-45, -15, 15, 45];
  const spice = n === 4 ? star(-62, -62, 8, C.red, ` stroke-width="2"`) + oval(62, -62, 8, 4.5, C.green, ` transform="rotate(-30 62 -62)"`) + rect(40, -76, 5, 20, C.indigo, 2.5, ` transform="rotate(40 42 -66)"`) + circ(-44, -72, 3.4, C.ink) : "";
  return at(75, 90, oval(4, 2, 70, 11, C.ink) + inked(oval(0, -2, 70, 11, C.red) + oval(0, -5, 60, 7, C.rose) + xs.map((x) => glass(x, 1.12)).join("") + spice));
}

const COVERS = [C.red, C.indigo, C.green, C.rose, C.marigold];
const coverOf = (n) => COVERS[((n || 1) - 1) % COVERS.length];
/** What is printed on a cover or spine, by the style pocket money bought: cloth dots, marbled waves, block-print stars. */
function finish(style, x, y, w, h, tone) {
  if (style === "cloth") return dots(x + 4, y + 5, Math.floor(w / 8), Math.floor(h / 7), 8, 1.3, tone);
  if (style === "marbled") {
    let d = "";
    for (let i = 0; i < Math.floor(h / 12); i++) d += `M${x} ${y + 8 + i * 12}q${w / 4} -8 ${w / 2} 0t${w / 2} 0`;
    return line(d, ` stroke="${tone}" stroke-width="2.4"`);
  }
  if (style === "print") {
    let out = "";
    for (let j = 0; j < Math.floor(h / 16); j++) for (let i = 0; i < Math.floor(w / 16); i++) out += star(x + 9 + i * 16, y + 9 + j * 16, 5, tone);
    return bare(out);
  }
  return "";
}
const tone = (fill) => (fill === C.marigold ? C.deep : fill === C.rose ? C.blush : fill === C.red ? C.brick : fill === C.indigo ? C.denim : C.fern);
const light = (fill) => (fill === C.marigold || fill === C.rose ? C.ink : C.cream);
/** A number as a row of dots, never a numeral: n of them centred on x, y. */
const count = (n, x, y, fill, r = 3.2, gap = 10) => bare(Array.from({ length: Math.min(8, n || 1) }, (_, i) => circ(x - ((Math.min(8, n || 1) - 1) * gap) / 2 + i * gap, y, r, fill)).join(""));

/**
 * A day book's cover (120 by 160). o.n: the day's number, as dots; o.style: plain, cloth, marbled or print;
 * o.picture: the day's place, set small at the foot. The round window is where the page sets the player's face.
 */
export function bookCover(o = {}) {
  const fill = coverOf(o.n);
  return (
    rect(8, 8, 108, 148, C.ink, 5) +
    inked(
      rect(3, 3, 108, 148, fill, 5) +
        finish(o.style, 16, 6, 92, 142, tone(fill)) +
        line("M15 3v148", ` stroke-width="2.4"`) +
        circ(60, 44, 27, C.cream) +
        rect(26, 82, 74, 20, C.cream, 10) +
        count(o.n, 63, 92, C.ink),
    ) +
    (o.picture && PLACES[o.picture] ? at(39, 104, place(o.picture), { k: 0.24 }) : "")
  );
}

/** A day book's spine (44 by 150): its colour and style, and the day's number as dots down it. */
export function bookSpine(o = {}) {
  const fill = coverOf(o.n);
  return (
    rect(6, 8, 36, 142, C.ink, 4) +
    inked(rect(3, 4, 36, 142, fill, 4) + finish(o.style, 5, 30, 32, 90, tone(fill)) + rect(3, 16, 36, 7, C.cream) + rect(3, 126, 36, 7, C.cream)) +
    bare(Array.from({ length: Math.min(8, o.n || 1) }, (_, i) => circ(21, 75 - ((Math.min(8, o.n || 1) - 1) * 10) / 2 + i * 10, 3.2, light(fill))).join(""))
  );
}

/** A word book's spine (64 by 150): indigo, with a cream window for the topic's picture; thin until a word is met. */
export function wordSpine(o = {}) {
  const x = o.thin ? 15 : 3;
  const w = o.thin ? 32 : 56;
  return rect(x + 4, 8, w, 142, C.ink, 4) + inked(rect(x, 4, w, 142, C.indigo, 4) + rect(x, 14, w, 6, C.marigold) + rect(x, 130, w, 6, C.marigold) + (o.thin ? "" : rect(8, 50, 46, 50, C.cream, 4)));
}

/** One shelf board (950 by 24, stretched): an indigo plank on its ink shadow. */
export const shelf = () => rect(0, 6, 950, 16, C.ink) + rect(0, 0, 950, 14, C.indigo) + line("M0 1.5h950M0 14h950", ` stroke="${C.ink}" stroke-width="3"`);

/** The open book (760 by 230, stretched): two blank cream pages on an indigo board. */
export const bookOpen = () =>
  rect(8, 12, 752, 216, C.ink, 8) +
  inked(rect(0, 4, 752, 216, C.indigo, 8) + rect(10, 0, 366, 210, C.cream, 4) + rect(376, 0, 366, 210, C.cream, 4)) +
  bare(rect(362, 2, 13, 206, C.pale) + rect(377.5, 2, 13, 206, C.pale));

/* ---- the things pocket money puts in the room, and the gifts ---- */

/** A rug (220 by 40): red, with a cream band and star tiles. */
export const rug = () =>
  rect(6, 10, 212, 26, C.ink, 3) +
  inked(rect(2, 6, 212, 26, C.red, 3) + rect(14, 12, 188, 14, C.cream, 2)) +
  bare([34, 72, 110, 148, 186].map((x, i) => star(x, 19, 5.5, i % 2 ? C.indigo : C.green)).join(""));

/** Two cushions (90 by 50). */
export const cushions = () =>
  inked(rect(6, 14, 40, 30, C.indigo, 7, ` transform="rotate(-8 26 29)"`) + rect(44, 12, 40, 32, C.rose, 7, ` transform="rotate(6 64 28)"`) + star(64, 28, 7, C.cream, ` stroke-width="2" transform="rotate(6 64 28)"`) + circ(26, 29, 4, C.marigold, ` stroke-width="2"`));

/** A lamp on a stand (50 by 120); o.lit: its shade glows marigold. */
export const lamp = (o = {}) =>
  (o.lit ? bare(circ(25, 30, 24, C.cream, ` opacity=".5"`)) : "") +
  inked(line("M25 46v60", ` stroke-width="5"`) + oval(25, 110, 16, 6, C.indigo) + path("M9 46l7 -36h18l7 36z", o.lit ? C.marigold : C.cream) + line("M16 40l4 -24", ` stroke="${C.cream}" stroke-width="2.4"`));

/** A pot plant (60 by 110) that is one leaf taller after each finished day; o.leaves: 1 to 8. */
export function plant(o = {}) {
  const n = Math.max(1, Math.min(8, o.leaves || 1));
  let leaves = "";
  for (let i = 0; i < n; i++) {
    const up = 74 - i * 9;
    const side = i % 2 ? 1 : -1;
    leaves += path(`M30 ${up}q${side * 16} -6 ${side * 22} -20q${-side * 16} 0 ${-side * 22} 20z`, C.green);
  }
  return inked(line(`M30 82V${78 - n * 9}`) + leaves + path("M14 80h32l-5 26h-22z", C.red) + rect(12, 76, 36, 7, C.red, 2));
}

/** Flowers in a vase (50 by 70). */
export const flowers = () =>
  inked(line("M25 42V20M20 42L14 24M30 42L36 24") + circ(25, 15, 8, C.red) + circ(12, 20, 6.5, C.rose) + circ(38, 20, 6.5, C.cream) + path("M17 40h16l-2 14q1 10 -6 10q-7 0 -6 -10z", C.marigold)) + bare(circ(25, 15, 2.8, C.marigold));

/** A string of lights (300 by 40); o.lit: each bulb in its halo. */
export const lights = (o = {}) =>
  line("M0 6Q75 34 150 10Q225 34 300 6", ` stroke="${C.ink}" stroke-width="2.6"`) +
  [[26, 15], [62, 23], [100, 22], [138, 13], [176, 16], [212, 23], [248, 21], [280, 13]]
    .map(([x, y], i) => (o.lit ? bare(circ(x, y + 6, 11, C.cream, ` opacity=".5"`)) : "") + inked(oval(x, y + 7, 5, 7, [C.marigold, C.red, C.cream, C.rose][i % 4]), 2.2))
    .join("");

/** A cap for Nana (60 by 50), on its hook. */
export const giftNana = () =>
  inked(line("M30 2v10", ` stroke-width="5"`) + path("M12 40V24q0 -9 18 -9t18 9v16z", C.cream) + rect(10, 34, 40, 8, C.indigo, 2) + line("M17 28h26", ` stroke-width="2" stroke-dasharray="1 5"`));

/** A football for Ali (50 by 50). */
export const giftAli = () =>
  circ(27, 27, 20, C.ink) + inked(circ(25, 25, 20, C.cream) + poly([[25, 15], [33, 21], [30, 31], [20, 31], [17, 21]], C.ink) + line("M25 15V6M33 21l10 -4M30 31l6 10M20 31l-6 10M17 21l-10 -4", ` stroke-width="2"`));

/** A folded shawl for Nani (70 by 50). */
export const giftNani = () =>
  inked(rect(4, 22, 62, 22, C.red, 5) + rect(4, 10, 62, 16, C.rose, 5) + line("M10 18h50", ` stroke="${C.cream}" stroke-width="2.6" stroke-dasharray="1 6"`) + line("M10 44v4M20 44v4M30 44v4M40 44v4M50 44v4M60 44v4", ` stroke-width="2.4"`));

export const thingDrawings = {
  coin,
  purse,
  bell,
  "gate.figures": gateFigures,
  "level.chai": levelChai,
  "book.cover": bookCover,
  "book.spine": bookSpine,
  "book.open": bookOpen,
  "wordbook.spine": wordSpine,
  "library.shelf": shelf,
  "room.rug": rug,
  "room.cushions": cushions,
  "room.lamp": lamp,
  "room.plant": plant,
  "room.flowers": flowers,
  "room.lights": lights,
  "gift.nana": giftNana,
  "gift.ali": giftAli,
  "gift.nani": giftNani,
};
