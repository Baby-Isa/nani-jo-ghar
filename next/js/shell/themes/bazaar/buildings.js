/*
 * Bazaar Poster: the nine places of the town, each as one paper-cut building sticker.
 *
 * Every place is drawn standing on y = 0 with x = 0 at its middle, in px at the phone's size, inside the
 * box the town's data gives it. A place is two functions of a paint function: `body` (the big shapes that
 * give its outline, which are also set down once as its cut shadow) and `detail` (doors, windows, people,
 * things). The town picture and the small place pictures both draw from here, so a place looks the same
 * on the map, on its sheet and on a stamp.
 *
 * Each place is given its own outline against the sky and its own leading colour, so they are told apart
 * when small and when pale: the house is tall and cream, the kitchen low and rose with steam, the stall a
 * striped awning, the library a red gable on indigo, the clinic low and white under a round sign, the
 * market three peaked cloths, the farm a round-shouldered red barn, the school long under a pennant, the
 * beach a sun umbrella on sand.
 */
import { C, rect, circ, poly, path, line, bare, scallops, stripes, at } from "./parts.js";

/** A window: a cream frame round a pane, with one glazing bar. */
const win = (f, x, y, w, h, pane = C.indigo) => rect(x, y, w, h, f(C.cream)) + bare(rect(x + 3, y + 3, w - 6, h - 6, f(pane))) + line(`M${x + w / 2} ${y + 1.5}v${h - 3}`, ` stroke-width="2"`);

/** A door with a round top and a knob. */
const door = (f, x, w, h, fill) =>
  path(`M${x} 0v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z`, f(fill)) + bare(circ(x + w - 5, -h * 0.42, 1.8, f(C.marigold)));

/** A pot plant: a cut pot and three leaves. */
const pot = (f, x, s = 1) =>
  at(x, 0, path("M-6 -10h12l-2 10h-8z", f(C.red)) + path("M0 -10C-9 -14 -10 -22 -7 -26C-2 -22 0 -16 0 -10C0 -18 3 -25 8 -27C10 -20 7 -13 0 -10z", f(C.green)), { k: s });

/** A bench seen from the front. */
const bench = (f, x, w = 18, fill = C.green) => rect(x, -10, w, 4, f(fill)) + line(`M${x + 3} -6V0M${x + w - 3} -6V0`);

export const PLACES = {
  /** Nani's house: two storeys of cream wall, a red parapet round a flat roof, a room on the roof, the lit window of your room. */
  house: {
    box: [123, 122],
    rot: 0,
    body: (f) =>
      rect(-54, -92, 108, 92, f(C.cream)) + rect(-60, -106, 120, 14, f(C.red)) + rect(14, -122, 30, 16, f(C.cream)) + rect(10, -126, 38, 6, f(C.red)),
    detail: (f, o = {}) =>
      bare(rect(-54, -51, 108, 6, f(C.rose))) +
      line("M-54 -51h108M-54 -45h108", ` stroke-width="2"`) +
      win(f, -40, -84, 24, 24) +
      win(f, 16, -84, 24, 24, C.marigold) +
      win(f, -44, -36, 20, 22) +
      win(f, 24, -36, 20, 22) +
      bare(rect(-36, -79, 6, 12, f(C.rose))) +
      rect(20, -117, 10, 8, f(C.indigo)) +
      rect(-18, -4, 36, 4, f(C.rose)) +
      door(f, -13, 26, 38, o.door || C.green) +
      pot(f, -62, 0.9) +
      (o.kite ? kite(f) : "") +
      (o.bicycle ? at(74, 0, bicycle(f, o.bicycle), { k: 0.55 }) : ""),
  },

  /** Nani's kitchen: the house's low side wing in rose, a wide window with a striped blind, a vent with steam, a side door. */
  kitchen: {
    box: [104, 99],
    rot: 0,
    body: (f) => rect(-52, -62, 104, 62, f(C.rose)) + rect(-56, -72, 112, 10, f(C.red)) + rect(22, -88, 14, 16, f(C.cream)),
    detail: (f, o = {}) =>
      rect(-40, -44, 52, 28, f(C.cream)) +
      bare(rect(-37, -41, 46, 22, f(C.indigo))) +
      // a kettle and a tea glass on the sill, the kitchen's own sign
      bare(path("M-30 -19v-9a6 6 0 0 1 12 0v9zM-18 -27l6 -3v3l-6 3z", f(C.marigold)) + rect(-4, -27, 6, 8, f(C.cream))) +
      stripes([-44, -54], [16, -54], [-48, -42], [20, -42], 6, f(C.cream), f(C.red)) +
      line("M-44 -54h60l4 12h-68z") +
      rect(-44, -16, 60, 4, f(C.marigold)) +
      rect(24, -38, 20, 38, f(o.door || C.green)) +
      bare(circ(28, -18, 1.8, f(C.marigold))) +
      rect(19, -91, 20, 5, f(C.red)) +
      // the steam is its own group, so the shell may let it drift
      `<g data-loop="steam">${circ(31, -101, 6, f(C.cream))}${circ(38, -113, 4.5, f(C.cream))}</g>`,
  },

  /** The corner stall: a red and cream striped awning on two poles, a counter, a back shelf of six small things, a keeper. */
  stall: {
    box: [104, 75],
    rot: 3,
    body: (f) => rect(-42, -28, 84, 28, f(C.red)) + rect(-40, -56, 80, 28, f(C.cream)) + poly([[-50, -56], [50, -56], [44, -74], [-44, -74]], f(C.red)),
    detail: (f) =>
      // the back shelf: two rows of three things
      line("M-40 -42h80") +
      bare(
        circ(-28, -48, 4, f(C.green)) + rect(-17, -52, 8, 8, f(C.indigo)) + poly([[-2, -44], [3, -53], [8, -44]], f(C.rose)) +
          rect(-32, -37, 8, 7, f(C.marigold)) + circ(-13, -34, 3.6, f(C.red)) + rect(-3, -37, 9, 7, f(C.green)),
      ) +
      // the keeper: head, cap and shoulders behind the counter
      path("M14 -28v-6a10 10 0 0 1 20 0v6z", f(C.indigo)) +
      circ(24, -42, 6.5, f(C.skin)) +
      path("M17.5 -43a6.5 6.5 0 0 1 13 0z", f(C.green)) +
      stripes([-44, -74], [44, -74], [-50, -56], [50, -56], 7, f(C.red), f(C.cream)) +
      line("M-44 -74h88l6 18h-100z") +
      scallops(-50, 50, -56, 7, f(C.cream), 5) +
      rect(-46, -30, 92, 5, f(C.cream)) +
      bare(rect(-34, -19, 68, 13, f(C.cream))) +
      line("M-34 -19h68v13h-68z", ` stroke-width="2"`),
  },

  /** The library: an indigo hall under a red gable with an open book on it, tall windows full of spines, a bench. */
  library: {
    box: [104, 75],
    rot: -2.5,
    body: (f) => rect(-44, -50, 88, 50, f(C.indigo)) + poly([[-52, -50], [0, -76], [52, -50]], f(C.red)) + rect(-50, -5, 100, 5, f(C.cream)),
    detail: (f) =>
      // the open book on the gable
      path("M0 -57c-5 -4 -11 -4 -15 -2v-9c4 -2 10 -2 15 2c5 -4 11 -4 15 -2v9c-4 -2 -10 -2 -15 2z", f(C.cream)) +
      line("M0 -66v9", ` stroke-width="2"`) +
      [-38, 20]
        .map(
          (x) =>
            rect(x, -44, 18, 34, f(C.cream)) +
            bare(
              rect(x + 3, -41, 3, 11, f(C.red)) + rect(x + 7, -39, 3, 9, f(C.green)) + rect(x + 11, -41, 3, 11, f(C.marigold)) +
                rect(x + 3, -25, 3, 11, f(C.indigo)) + rect(x + 7, -25, 3, 11, f(C.rose)) + rect(x + 11, -23, 3, 9, f(C.red)),
            ) +
            line(`M${x} -28h18`, ` stroke-width="2"`),
        )
        .join("") +
      path("M-11 -5v-27a11 11 0 0 1 22 0v27z", f(C.marigold)) +
      line("M0 -42v37", ` stroke-width="2"`) +
      bare(circ(-3.5, -20, 1.6, f(C.ink)) + circ(3.5, -20, 1.6, f(C.ink))),
  },

  /** The clinic: a low white building with an indigo roof line, a green awning, a round sign with a stethoscope, a bench. */
  clinic: {
    box: [104, 75],
    rot: 2,
    body: (f) => rect(-48, -42, 96, 42, f(C.cream)) + rect(-52, -50, 104, 9, f(C.indigo)) + circ(-28, -60, 14, f(C.cream)),
    detail: (f) =>
      // the stethoscope: two ear tubes, one loop and its round end; a picture, no cross and no crescent
      line("M-34 -67v5a6 6 0 0 0 12 0v-5M-28 -56v2a4 4 0 0 0 8 0", ` stroke-width="2.4"`) +
      bare(circ(-20, -56, 2.6, f(C.green))) +
      win(f, -42, -32, 26, 20) +
      rect(4, -26, 22, 26, f(C.indigo)) +
      line("M15 -26V0", ` stroke-width="2"`) +
      poly([[-2, -36], [32, -36], [36, -25], [-6, -25]], f(C.green)) +
      scallops(-6, 36, -25, 5, f(C.green), 4) +
      bench(f, 30, 16, C.rose) +
      bare(rect(-48, -6, 96, 6, f(C.rose))) +
      line("M-48 -6h52M26 -6h22", ` stroke-width="2"`),
  },

  /** The market: three stalls under peaked cloths in red, indigo and rose, baskets of fruit, bolts of cloth. */
  bazaar: {
    box: [114, 81],
    rot: -2,
    body: (f) =>
      poly([[-58, -40], [-37, -64], [-16, -40]], f(C.red)) + poly([[-22, -46], [1, -80], [24, -46]], f(C.indigo)) + poly([[16, -38], [38, -60], [60, -38]], f(C.rose)) +
      rect(-54, -18, 36, 18, f(C.cream)) + rect(-17, -20, 36, 20, f(C.cream)) + rect(20, -16, 36, 16, f(C.cream)),
    detail: (f) =>
      line("M-52 -40v22M-20 -40v22M-16 -46v26M18 -46v26M22 -38v22M56 -38v22") +
      scallops(-58, -16, -40, 4, f(C.red), 4.5) +
      scallops(-22, 24, -46, 4, f(C.indigo), 5) +
      scallops(16, 60, -38, 4, f(C.rose), 4.5) +
      bare(poly([[-43, -57], [-37, -64], [-31, -57], [-34, -40], [-40, -40]], f(C.cream)) + poly([[32, -54], [38, -60], [44, -54], [41, -38], [35, -38]], f(C.cream))) +
      line("M-58 -40l21 -24l21 24M16 -38l22 -22l22 22") +
      // baskets of fruit on the first stall
      path("M-51 -18a7 6 0 0 1 14 0z", f(C.marigold)) + path("M-35 -18a7 6 0 0 1 14 0z", f(C.green)) +
      // a pile of rounds on the middle one
      circ(-6, -24, 4, f(C.red)) + circ(2, -24, 4, f(C.marigold)) + circ(10, -24, 4, f(C.red)) + circ(-2, -30, 4, f(C.marigold)) + circ(6, -30, 4, f(C.red)) +
      // bolts of cloth on the third
      rect(24, -21, 28, 5, f(C.indigo), 2.5) + rect(26, -26, 24, 5, f(C.green), 2.5) + rect(28, -31, 20, 5, f(C.red), 2.5) +
      bare(rect(-50, -12, 28, 6, f(C.red)) + rect(-13, -13, 28, 7, f(C.indigo)) + rect(24, -10, 28, 5, f(C.rose))),
  },

  /** The farm: a red barn with a round-shouldered indigo roof and a crossed door, a green field behind a fence, a goat and a hen. */
  farm: {
    box: [114, 87],
    rot: 2.5,
    body: (f) => rect(-52, -40, 56, 40, f(C.red)) + poly([[-58, -40], [-50, -64], [-24, -82], [2, -64], [10, -40]], f(C.indigo)) + path("M6 0v-16q26 -14 52 -2v18z", f(C.green)),
    detail: (f) =>
      circ(-24, -58, 6, f(C.cream)) +
      rect(-37, -30, 26, 30, f(C.cream)) +
      line("M-37 -30l26 30M-11 -30l-26 30", ` stroke-width="2"`) +
      // the goat: legs, body, head and two horns
      line("M20 -12v10M30 -12v10", ` stroke-width="2.4"`) +
      rect(15, -24, 20, 11, f(C.cream), 3) +
      circ(38, -27, 5, f(C.cream)) +
      line("M36 -31l-2 -6M40 -31l2 -6", ` stroke-width="2.4"`) +
      // the hen: body, head and comb
      path("M44 -4a6 6 0 0 1 12 0z", f(C.cream)) +
      circ(55, -11, 3, f(C.red), ` stroke-width="2"`) +
      // the fence in front
      line("M8 -8h52", ` stroke-width="2.4"`) +
      line("M11 -13V0M25 -13V0M41 -13V0M57 -13V0", ` stroke-width="2.4"`),
  },

  /** The school: a long low building with a row of windows, a clock gable, a pole with a plain pennant, a bus stop sign. */
  school: {
    box: [114, 81],
    rot: -3,
    body: (f) =>
      rect(-54, -38, 98, 38, f(C.cream)) + poly([[-58, -38], [-50, -54], [40, -54], [48, -38]], f(C.indigo)) + poly([[-23, -54], [-5, -72], [13, -54], [13, -38], [-23, -38]], f(C.cream)),
    detail: (f) =>
      line("M-5 -72v-14", ` stroke-width="2.4"`) +
      poly([[-5, -87], [13, -82], [-5, -77]], f(C.red)) +
      line("M-25 -54l20 -19l20 19") +
      circ(-5, -53, 7, f(C.marigold)) +
      line("M-5 -57v4l3 2", ` stroke-width="1.8"`) +
      [-49, -36, 19, 32].map((x) => rect(x, -30, 10, 13, f(C.indigo))).join("") +
      rect(-14, -26, 18, 26, f(C.red)) +
      line("M-5 -26V0", ` stroke-width="2"`) +
      bare(rect(-54, -7, 40, 7, f(C.rose)) + rect(4, -7, 40, 7, f(C.rose))) +
      line("M-54 -7h40M4 -7h40", ` stroke-width="2"`) +
      // the bus stop: a blank round sign on a post
      line("M54 0v-26", ` stroke-width="2.4"`) +
      circ(54, -31, 6.5, f(C.green)),
  },

  /** The beach: a curve of sand, a red and cream sun umbrella over a mat, two small beach stalls, a boat with a sail. */
  beach: {
    box: [114, 81],
    rot: 2,
    body: (f) => path("M-56 0c4 -22 30 -30 58 -30s52 10 54 30z", f(C.cream)) + path("M-44 -48a26 24 0 0 1 52 0z", f(C.red)),
    detail: (f) =>
      // the umbrella: pole, three cut wedges and a knob
      line("M-18 -48V-6") +
      bare(path("M-27 -48a9 24 0 0 1 18 0z", f(C.cream))) +
      line("M-27 -48a9 24 0 0 1 18 0M-44 -48a26 24 0 0 1 52 0z") +
      bare(circ(-18, -73, 2.4, f(C.ink))) +
      rect(-34, -9, 30, 6, f(C.rose), 3) +
      // two beach stalls
      rect(12, -24, 16, 15, f(C.cream)) + poly([[9, -24], [20, -35], [31, -24]], f(C.indigo)) +
      rect(32, -19, 15, 13, f(C.cream)) + poly([[29, -19], [39.5, -29], [50, -19]], f(C.green)) +
      bare(rect(16, -19, 8, 10, f(C.indigo)) + rect(36, -14, 7, 8, f(C.green))) +
      // the boat, pulled half onto the sand
      path("M-62 -14h30l-5 11h-20z", f(C.indigo)) +
      line("M-47 -14v-24") +
      poly([[-47, -38], [-33, -18], [-47, -18]], f(C.cream)),
  },
};

/** A kite on a string from the roof room: a keepsake pocket money buys, flown on any day. */
function kite(f) {
  return (
    `<g data-loop="kite">` +
    line("M30 -126c12 -14 20 -18 30 -30", ` stroke-width="1.6"`) +
    at(62, -160, poly([[0, -12], [9, 0], [0, 14], [-9, 0]], f(C.rose)) + line("M0 -12v26M-9 0h18", ` stroke-width="1.6"`) + line("M0 14c-4 4 2 7 -2 12", ` stroke-width="1.6"`), { rot: 24 }) +
    `</g>`
  );
}

/** A bicycle seen from the side, in one colour: two wheels, a frame, a saddle and bars. */
export function bicycle(f, fill = C.red) {
  const paint = typeof fill === "string" ? fill : C.red;
  return (
    circ(-20, -14, 13, f(C.cream)) + circ(22, -14, 13, f(C.cream)) + bare(circ(-20, -14, 2.5, f(C.ink)) + circ(22, -14, 2.5, f(C.ink))) +
    line("M-20 -14l12 -22h22l8 22M-8 -36l10 22h-22M2 -14l12 -22", ` stroke="${f(paint)}" stroke-width="5"`) +
    line("M-13 -40h10M11 -44h9l-4 5")
  );
}

