/*
 * Ajrakh Night: the books. A day's book is bound in printed cloth: a cream round for the player's face (the page
 * sets the face there), the day's number as dots, and a small print of the place the day went to. The open book's
 * pages are the same paper cream as the Kutchi card, so the family's words sit on it as they do in the game.
 */
import { ink, n, g, rect, circle, path, dots, inked } from "./ink.js";
import { star, ring, diamond } from "./motifs.js";
import { placeScene, ART } from "./places.js";

/** A cover's cloth and its print, by the style bought at the stall; a plain cover takes its cloth from the day. */
const CLOTH = {
  plain: [ink.madder, ink.night],
  cloth: [ink.mid, ink.paper],
  marbled: [ink.sage, ink.night],
  print: [ink.gold, ink.night],
};
const DAYS = [ink.madder, ink.mid, ink.sage, ink.gold, ink.mist, ink.madder, ink.mid, ink.sage];
function clothOf(style, day) {
  if (style && style !== "plain" && CLOTH[style]) return CLOTH[style];
  const cloth = DAYS[(Math.max(1, day) - 1) % DAYS.length];
  return [cloth, cloth === ink.mid ? ink.paper : ink.night];
}

/** A number as a row of dots, centred on cx: never a numeral. */
export function dayDots(cx, cy, count, colour, size = 2.4, gap = 8, cls = "") {
  const k = Math.max(1, Math.min(8, count || 1));
  let out = "";
  for (let i = 0; i < k; i++) out += circle(cx - ((k - 1) * gap) / 2 + i * gap, cy, size, { fill: colour, class: cls });
  return out;
}

/**
 * A day book's cover in a box 120 by 160 (the art list's book.cover). `picture` is the id of the day's place.
 * With `tile` it is the same book set smaller and a little turned in a square of 112, for home's third tile.
 */
export function coverArt({ n: day = 1, style = "plain", picture = "", tile = false } = {}) {
  const [cloth, print] = clothOf(style, day);
  const marbled = style === "marbled" ? path("M14 20q20 14 40 0t40 0M14 60q20 14 40 0t40 0M14 100q20 14 40 0t40 0M14 136q20 14 40 0t40 0", { fill: "none", stroke: print, "stroke-width": 1, opacity: 0.35 }) : "";
  const vignette = picture
    ? `<svg x="24" y="100" width="70" height="42" viewBox="0 ${ART.h - 67} ${ART.w} 67" preserveAspectRatio="xMidYMax slice">${rect(0, 0, ART.w, ART.h, { fill: ink.indigo })}${placeScene(picture, { tall: ART.h })}</svg>` + rect(24, 100, 70, 42, { fill: "none", stroke: print, "stroke-width": 1.2, rx: 3 })
    : star(59, 121, 13, { fill: "none", stroke: print, "stroke-width": 1.2 }) + ring(59, 121, 19, 8, 1.2, { fill: print });
  const book =
    rect(0, 0, 114, 154, { ...inked(cloth, ink.night, 1.5), rx: 6, class: "ajf ajs" }) +
    rect(0, 0, 11, 154, { fill: ink.night, opacity: 0.22, rx: 4 }) +
    dots(5.500, 10, 5.500, 146, { stroke: print, gap: 7, size: 1.6, opacity: 0.7 }) +
    marbled +
    rect(17, 8, 90, 138, { fill: "none", stroke: print, "stroke-width": 1, rx: 4, opacity: 0.8, class: "ajs" }) +
    [[21, 12], [103, 12], [21, 142], [103, 142]].map(([x, y]) => circle(x, y, 1.3, { fill: print })).join("") +
    // the cream round the player's face is set in
    circle(60, 44, 26.500, { fill: ink.paper, stroke: print, "stroke-width": 1.2, class: "ajf ajs" }) +
    ring(60, 44, 30.500, 16, 1, { fill: print }) +
    dayDots(60, 86, day, print, 2.4, 8, "ajf ajs") +
    g({ class: "ajx" }, vignette);
  return tile ? g({ transform: "translate(27 12) scale(.58) rotate(-5 57 77)" }, book) : book;
}

/** A day book's spine in a box 44 by 150 (book.spine): its cloth, two bands, the day's dots down it. */
export function spineArt({ n: day = 1, style = "plain" } = {}) {
  const [cloth, print] = clothOf(style, day);
  let spots = "";
  const k = Math.max(1, Math.min(8, day));
  for (let i = 0; i < k; i++) spots += circle(22, 75 - ((k - 1) * 8) / 2 + i * 8, 2.4, { fill: print });
  return (
    rect(2, 6, 40, 144, { ...inked(cloth, ink.night, 1.5), rx: 4 }) +
    path("M2 24h40M2 30h40M2 126h40M2 132h40", { stroke: print, "stroke-width": 1, fill: "none", opacity: 0.8 }) +
    diamond(22, 15, 4, 4, { fill: print }) +
    diamond(22, 141, 4, 4, { fill: print }) +
    spots
  );
}

/** The open book in a box 760 by 230 (book.open): cloth boards, two cream pages, the stack of pages at their foot. */
export function openBook() {
  return (
    rect(0, 6, 760, 220, { ...inked(ink.mid, ink.mist, 1.5), rx: 10 }) +
    dots(14, 220, 746, 220, { stroke: ink.mist, gap: 9, size: 1.8, opacity: 0.6 }) +
    path("M10 206h362M388 206h362M12 210h358M390 210h358", { stroke: ink.mist, "stroke-width": 1, fill: "none", opacity: 0.7 }) +
    path("M8 6a6 6 0 0 1 6-6h366v212h-366a6 6 0 0 1 -6-6z", { fill: ink.paper }) +
    path("M380 0h366a6 6 0 0 1 6 6v200a6 6 0 0 1 -6 6h-366z", { fill: ink.paper }) +
    rect(366, 0, 14, 212, { fill: ink.ground, opacity: 0.05 }) +
    rect(380, 0, 14, 212, { fill: ink.ground, opacity: 0.08 }) +
    path("M380 0v212", { stroke: ink.ground, "stroke-width": 1, opacity: 0.3 })
  );
}

/** One shelf board in a box 950 by 24 (library.shelf): a raised indigo board with a stitched line along it. */
export const shelfBoard = () => rect(0, 0, 950, 14, { fill: ink.line }) + path("M0 0.700h950", { stroke: ink.mist, "stroke-width": 1.4 }) + dots(4, 7.500, 946, 7.500, { stroke: ink.mid, gap: 8, size: 1.8 }) + rect(0, 14, 950, 10, { fill: ink.deep, opacity: 0.6 });

/** A word book's spine in a box 64 by 150 (wordbook.spine): cream, like the card its words sit on; thin while no word is met. */
export function wordSpine({ thin = false } = {}) {
  const x = thin ? 16 : 4;
  const w = thin ? 32 : 56;
  return (
    rect(x, 4, w, 146, { ...inked(ink.paper, ink.night, 1.5), rx: 5 }) +
    rect(x, 14, w, 6, { fill: ink.maroon }) +
    rect(x, 134, w, 6, { fill: ink.maroon }) +
    path(`M${n(x)} 24h${n(w)}M${n(x)} 130h${n(w)}`, { stroke: ink.maroon, "stroke-width": 0.8, opacity: 0.6 })
  );
}
