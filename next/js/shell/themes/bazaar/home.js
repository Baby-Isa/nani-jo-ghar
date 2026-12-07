/*
 * Bazaar Poster: the home's own pictures. The door is a red ticket (the one "go": the day's sky shows through its
 * arch as the leaf swings open); the mirror, the map, the bookshelf and the word book are stickers for the indigo
 * block; the player's block is given the light of the day. The arrangement that sets them out is layouts.js.
 */
import { C, INK, at, inked, bare, rect, circ, oval, poly, path, line, pic } from "./parts.js";

const PAINT = { indigo: C.indigo, terracotta: C.red, roof: C.red, red: C.red, marigold: C.marigold, gold: C.marigold };

/** The day's sky, cut small: the ground it is set on, and one thing in it at x, y (r its size). */
function skyOf(sky, light) {
  if (light === "evening") return { fill: C.indigo, thing: (x, y, r) => circ(x, y, r, C.cream) + bare(circ(x + r * 0.45, y - r * 0.2, r * 0.82, C.indigo)) };
  if (sky === "rainy") return { fill: C.indigo, thing: (x, y, r) => at(x, y - r * 0.3, path("M-12 0a6 6 0 0 1 2 -11a8 8 0 0 1 15 -2a6 6 0 0 1 8 13z", C.cream) + line("M-7 6l-3 8M1 6l-3 8M9 6l-3 8", ` stroke="${C.cream}" stroke-width="2.4"`), { k: r / 11 }) };
  if (sky === "cloudy") return { fill: C.cream, thing: (x, y, r) => at(x, y, path("M-12 4a6 6 0 0 1 2 -11a8 8 0 0 1 15 -2a6 6 0 0 1 8 13z", C.rose), { k: r / 10 }) };
  return { fill: C.marigold, thing: (x, y, r) => circ(x, y, r, C.red) };
}

/**
 * The door as a ticket (150 by 200). o.open: 0 shut to 1 wide; o.sky, o.light: the sky seen through it; o.paint: the
 * leaf's colour once bought. The stub under the tear line carries an arrow: this is the way in.
 */
export function homeDoor(o = {}) {
  const open = Math.max(0, Math.min(1, o.open == null ? 0.2 : o.open));
  const ticket = "M16 4H130a10 10 0 0 1 10 10V142a8 8 0 0 0 0 16V180a10 10 0 0 1 -10 10H16a10 10 0 0 1 -10 -10V158a8 8 0 0 0 0 -16V14a10 10 0 0 1 10 -10z";
  // the arch's opening runs x 36 to 110; the leaf hangs from the left and covers it as far as xs
  const xs = 36 + 74 * (1 - open * 0.72);
  const top = (x) => 62 - Math.sqrt(Math.max(0, 37 * 37 - (x - 73) * (x - 73)));
  const s = skyOf(o.sky, o.light);
  const gap = 110 - xs;
  const slice = gap > 1 ? path(`M${xs.toFixed(1)} 136V${top(xs).toFixed(1)}A37 37 0 0 1 110 62V136z`, s.fill) + bare(rect(xs, 122, gap, 14, C.green)) + (gap > 16 ? s.thing(xs + gap / 2 + 2, 72, Math.min(9, gap / 3.2)) : "") + line(`M${xs.toFixed(1)} 136V${top(xs).toFixed(1)}`) : "";
  const leaf = PAINT[o.paint] || C.green;
  return (
    path(ticket, C.ink, ` transform="translate(6 6)"`) +
    inked(
      path(ticket, C.red) +
        line("M18 150h110", ` stroke="${C.cream}" stroke-width="2.4" stroke-dasharray="1 7"`) +
        path("M30 136V62a43 43 0 0 1 86 0V136z", C.cream) +
        path("M36 136V62a37 37 0 0 1 74 0V136z", leaf) +
        slice +
        (xs > 62 ? circ(xs - 9, 98, 3.6, C.marigold, ` stroke-width="2.4"`) : "") +
        rect(24, 134, 98, 7, C.cream, 2) +
        // the stub: an arrow, the way in
        path("M52 164h30v-7l18 13l-18 13v-7h-30z", C.cream),
      INK,
    )
  );
}

/** The mirror (96 by 150): an oval glass in a rose frame on two feet. */
export const homeMirror = () =>
  oval(52, 70, 38, 60, C.ink) +
  inked(
    line("M30 122l-8 22M66 122l8 22", ` stroke-width="5"`) +
      oval(48, 66, 38, 60, C.rose) +
      oval(48, 66, 27, 49, C.cream) +
      line("M36 52l16 -22M40 70l22 -30", ` stroke="${C.marigold}" stroke-width="5"`) +
      rect(14, 142, 68, 6, C.indigo, 3),
  );

/** The town map (120 by 90): a folded sheet with the road, a field, the sea and a red pin. */
export const homeMap = () =>
  poly([[10, 16], [42, 8], [78, 16], [112, 8], [112, 76], [78, 84], [42, 76], [10, 84]], C.ink, ` transform="translate(5 5)"`) +
  inked(
    poly([[10, 16], [42, 8], [78, 16], [112, 8], [112, 76], [78, 84], [42, 76], [10, 84]], C.cream) +
      bare(path("M10 56q14 -4 20 10l6 12l-26 6z", C.indigo) + path("M78 16l34 -8v26q-20 -2 -34 8z", C.green) + circ(54, 30, 5, C.marigold) + circ(30, 30, 4, C.rose)) +
      line("M42 8v68M78 16v68", ` stroke-width="2"`) +
      line("M16 44q30 -14 50 4t40 0", ` stroke="${C.indigo}" stroke-width="5"`) +
      poly([[10, 16], [42, 8], [78, 16], [112, 8], [112, 76], [78, 84], [42, 76], [10, 84]], "none") +
      path("M88 58c-9 -12 -9 -22 0 -22s9 10 0 22z", C.red) +
      bare(circ(88, 43, 2.6, C.cream)),
  );

/** The bookshelf (110 by 150): o.books day books on the top board (none: two bare brackets), the word books beneath. */
export function homeShelf(o = {}) {
  const n = Math.max(0, Math.min(6, o.books || 0));
  if (!n) return inked(rect(14, 60, 82, 7, C.cream) + poly([[24, 67], [24, 84], [38, 67]], C.cream) + poly([[86, 67], [86, 84], [72, 67]], C.cream));
  const hues = [C.red, C.marigold, C.green, C.rose, C.cream, C.red];
  const row = (y, count, tall, first = 0) => Array.from({ length: count }, (_, i) => rect(17 + i * 13, y - tall + (i % 3) * 4, 11, tall - (i % 3) * 4, hues[(i + first) % 6], 1.5)).join("");
  return (
    rect(13, 13, 92, 132, C.ink, 3) +
    inked(rect(8, 8, 92, 132, C.indigo, 3) + rect(14, 14, 80, 56, C.cream) + rect(14, 78, 80, 56, C.cream) + row(70, n, 46) + row(134, 6, 44, 2))
  );
}

/** The word book (90 by 110): a thick red book with a magnifier resting on it. */
export const homeWordbook = () =>
  at(
    45,
    60,
    rect(-27, -35, 62, 82, C.ink, 4) +
      inked(
        rect(-31, -39, 62, 82, C.red, 4) +
          rect(-25, 33, 56, 8, C.cream, 2) +
          rect(-21, -27, 42, 26, C.marigold, 2) +
          line("M-14 -19h28M-14 -11h18", ` stroke-width="2.4"`) +
          line("M22 6l14 16", ` stroke-width="8"`) +
          circ(12, -6, 15, C.indigo) +
          circ(12, -6, 9.5, C.cream),
      ),
    { rot: -7 },
  );

/** The room, for any screen that still asks for it: a cream wall, a rose band, an indigo floor. */
export const homeRoom = (o = {}) =>
  rect(0, 0, 950, 290, o.light === "evening" ? C.rose : C.cream) + rect(0, 196, 950, 54, o.light === "evening" ? C.indigo : C.rose) + rect(0, 250, 950, 40, C.indigo) + line("M0 196h950M0 250h950", ` stroke="${C.ink}" stroke-width="3"`);

/**
 * The light on the player's block: its pieces, which the style sheet sets out by the time of day (the sun coming up
 * behind the player in the morning, high in the afternoon; at evening a moon over indigo hills). They are pieces and
 * not one picture so that the sun stays behind the player whatever the block's shape; the rays, the stars and the
 * floor are the style sheet's own.
 */
export function blockLight() {
  const moon = pic(40, 40, inked(path("M25 4a16 16 0 1 0 11 27a13.5 13.5 0 0 1 -11 -27z", C.cream), 2.6));
  // (stretched to the block's width; "non-scaling" keeps its outline the one weight)
  const hills = pic(350, 70, inked(path("M-10 72c40 -60 110 -70 170 -22c50 -50 130 -50 200 0v22z", C.indigo, ` vector-effect="non-scaling-stroke"`)), { fit: "none" });
  return `<span class="bz-sun"></span><span class="bz-moon">${moon}</span><span class="bz-hills">${hills}</span><span class="bz-floor"></span>`;
}

export const homeDrawings = {
  "home.door": homeDoor,
  "home.mirror": homeMirror,
  "home.mapframe": homeMap,
  "home.shelf": homeShelf,
  "home.wordbook": homeWordbook,
  "home.room": homeRoom,
};
