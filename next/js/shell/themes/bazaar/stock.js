/*
 * Bazaar Poster: what is on the stall's shelf (96 by 96 each) and the word books' topic pictures (64 by 64 each).
 * A shelf picture is the thing itself as a sticker, with no frame of its own: the stall's tile is its frame.
 * Nothing here is food to be won, and nothing carries a word or a number.
 */
import { C, at, inked, bare, rect, circ, oval, poly, path, line, sun, cloud } from "./parts.js";
import { bicycle } from "./buildings.js";
import { star, glass, rug, cushions, lamp, plant, flowers, lights, giftNana, giftAli, giftNani } from "./things.js";

/** One of the room's or gift's own pictures, set in the middle of a 96 box at its best size. */
const shown = (inner, w, h, k) => at(48 - (w * k) / 2, 48 - (h * k) / 2, inner, { k });

export const stockDrawings = {
  /** A colourway: three folded cloths in its three colours. */
  "stock.way": (o = {}) =>
    rect(18, 62, 66, 22, C.ink, 6) +
    inked(rect(14, 58, 66, 22, o.main || C.red, 6) + rect(19, 38, 58, 22, o.second || C.marigold, 6) + rect(24, 18, 50, 22, o.accent || C.cream, 6) + line("M24 69h20M29 49h16M34 29h12", ` stroke-width="2"`)),
  "stock.flowers": () => shown(flowers(), 50, 70, 1.25),
  /** Stickers for book covers: a tea glass, the sun, a kite and a star tile. */
  "stock.stickers-1": () =>
    inked(
      rect(10, 12, 34, 34, C.rose, 5, ` transform="rotate(-6 27 29)"`) + at(27, 41, glass(0, 0.62), { rot: -6 }) +
        rect(52, 10, 34, 34, C.indigo, 5, ` transform="rotate(5 69 27)"`) + circ(69, 27, 9, C.marigold) +
        rect(12, 52, 34, 34, C.cream, 5, ` transform="rotate(4 29 69)"`) + poly([[29, 56], [39, 68], [29, 82], [19, 68]], C.red, ` transform="rotate(4 29 69)"`) +
        rect(52, 50, 34, 34, C.green, 5, ` transform="rotate(-5 69 67)"`) + star(69, 67, 10, C.cream, ` stroke-width="2"`),
    ),
  /** Paint for the front door: a tin and a brush. */
  "stock.door-paint": () =>
    rect(22, 44, 46, 42, C.ink, 4) +
    inked(rect(18, 40, 46, 42, C.cream, 4) + rect(18, 40, 46, 12, C.indigo) + line("M26 40q15 -20 30 0", ` stroke-width="2.4"`) + path("M18 58q10 8 14 0t12 2v-8h-26z", C.indigo, ` stroke-width="2"`) + rect(62, 30, 9, 32, C.marigold, 3, ` transform="rotate(28 66 46)"`) + rect(63, 8, 16, 22, C.red, 3, ` transform="rotate(28 66 46)"`)),
  "stock.cushions": () => shown(cushions(), 90, 50, 1),
  "stock.rug": () => shown(rug(), 220, 40, 0.42),
  /** A cover style for the day books: two books, one starred, one waved. */
  "stock.book-cover": () =>
    inked(
      rect(16, 18, 38, 52, C.indigo, 3, ` transform="rotate(-8 35 44)"`) + star(35, 44, 10, C.marigold, ` stroke-width="2" transform="rotate(-8 35 44)"`) +
        rect(44, 28, 38, 52, C.red, 3, ` transform="rotate(7 63 54)"`) + line("M50 46q8 -6 14 0t14 0M50 60q8 -6 14 0t14 0", ` stroke="${C.cream}" stroke-width="3" transform="rotate(7 63 54)"`),
    ),
  "stock.lamp": () => shown(lamp({ lit: true }), 50, 120, 0.74),
  "stock.plant": () => shown(plant({ leaves: 5 }), 60, 110, 0.8),
  "stock.gift-nana": () => shown(giftNana(), 60, 50, 1.3),
  "stock.gift-ali": () => shown(giftAli(), 50, 50, 1.4),
  "stock.gift-nani": () => shown(giftNani(), 70, 50, 1.2),
  "stock.lights": () => shown(lights({ lit: true }), 300, 40, 0.3) + inked(oval(30, 62, 8, 11, C.marigold) + oval(48, 68, 8, 11, C.red) + oval(66, 62, 8, 11, C.rose), 2.6),
  "stock.kite": () =>
    at(46, 40, poly([[0, -30], [22, 0], [0, 34], [-22, 0]], C.ink, ` transform="translate(4 4)"`) + inked(poly([[0, -30], [22, 0], [0, 34], [-22, 0]], C.rose) + line("M0 -30v64M-22 0h44", ` stroke-width="2"`) + line("M0 34c-10 8 8 14 -4 22", ` stroke-width="2.4"`)), { rot: 12 }),
  "stock.bicycle": () => at(48, 70, inked(bicycle((c) => c, C.red)), { k: 1.15 }),
};

export const topicDrawings = {
  /** The kitchen: a pan and a ladle. */
  "topic.kitchen": () =>
    inked(path("M8 30h38v12q0 10 -10 10h-18q-10 0 -10 -10z", C.indigo) + rect(44, 31, 17, 6, C.ink, 3) + line("M20 22q-4 -5 0 -10M32 22q-4 -5 0 -10", ` stroke="${C.red}" stroke-width="3.4"`) + line("M52 8l-8 20", ` stroke-width="4"`) + circ(54, 8, 4.5, C.marigold)),
  /** Food and drink: a bowl of fruit. */
  "topic.food": () => inked(circ(22, 25, 10, C.red) + circ(41, 24, 10, C.marigold) + circ(31, 17, 9, C.green) + path("M7 31h50q-2 23 -25 23q-23 0 -25 -23z", C.rose) + line("M13 37q2 9 9 13", ` stroke="${C.cream}" stroke-width="2.6"`)),
  /** Numbers: three dots on a tile. */
  "topic.numbers": () => rect(14, 14, 44, 44, C.ink, 6) + inked(rect(10, 10, 44, 44, C.cream, 6)) + bare(circ(21, 21, 5, C.red) + circ(32, 32, 5, C.indigo) + circ(43, 43, 5, C.green)),
  /** Colours: a fan of swatches. */
  "topic.colours": () =>
    inked(
      [[-42, C.red], [-21, C.marigold], [0, C.green], [21, C.indigo], [42, C.rose]].map(([deg, fill]) => rect(26, 12, 12, 40, fill, 3, ` transform="rotate(${deg} 32 54)"`)).join("") + circ(32, 54, 4.5, C.ink),
    ),
  /** Home and its things: a door and a key. */
  "topic.home": () =>
    inked(path("M12 58V24a14 14 0 0 1 28 0v34z", C.green) + circ(34, 38, 2.6, C.marigold, ` stroke-width="2"`) + circ(52, 34, 7, C.marigold) + line("M52 41v16M52 50h5M52 56h5", ` stroke-width="3.4"`)) + bare(circ(52, 34, 2.6, C.cream)),
  /** Clothes: a folded shirt. */
  "topic.clothes": () => inked(path("M9 23l13 -9q10 8 20 0l13 9l-6 10l-4 -2v23h-26v-23l-4 2z", C.indigo) + path("M22 14q10 8 20 0l-4 -2q-6 4 -12 0z", C.cream) + line("M32 24v30", ` stroke="${C.cream}" stroke-width="2"`)),
  /** Animals: a goat and a hen. */
  "topic.animals": () =>
    inked(
      path("M10 30h24l6 -8l6 3l-3 7v8q0 4 -4 4h-29z", C.cream) + line("M15 44v12M31 44v12") + line("M41 22l-3 -8M45 24l2 -8", ` stroke-width="2.4"`) +
        path("M44 58a8 8 0 0 1 16 0z", C.red) + circ(56, 46, 4.5, C.red) + poly([[60, 46], [64, 47.5], [60, 49]], C.marigold, ` stroke-width="1.6"`),
    ) + bare(circ(40, 28, 1.6, C.ink)),
  /** Weather and time: the sun behind a cloud. */
  "topic.sky": () => sun(40, 24, 11, C.red, 10) + cloud(30, 54, 0.82),
  /** Describing words: a big glass beside a small one. */
  "topic.describe": () => at(0, 58, inked(glass(22, 1.4) + glass(50, 0.72))),
};
