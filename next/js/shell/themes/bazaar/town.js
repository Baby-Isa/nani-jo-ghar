/*
 * Bazaar Poster: the town. Each place as a sticker in its own square box (the same drawing on the map, on a place's
 * sheet and on a stamp), the things pocket money adds to the map, and the ground for any screen that asks for the
 * base map picture. The look's own arrangement of the map is in layouts.js.
 */
import { C, at, sticker, inked, bare, rect, circ, path, line, poly, through, dots, tree } from "./parts.js";
import { PLACES, bicycle } from "./buildings.js";

/** How much bigger a place is drawn in its 200 box than its px at the phone's size; the map's arrangement reads it too. */
export const PLACE_SCALE = 1.55;

/** How far the kitchen, the house's own side wing, is tucked behind the house's wall (in a place's own units); the map's arrangement reads it too. */
export const WING = 7.5;

/** The colours a bought door may take, by the shell's palette names; anything else is the door's own green. */
const DOOR = { indigo: C.indigo, terracotta: C.red, roof: C.red, red: C.red, marigold: C.marigold, gold: C.marigold, green: C.green };

/**
 * One place, centred in its 200 by 200 box and turned a degree or two like a sticker put down by hand.
 * o.pale: not yet open, so the sticker's cream back and its ink lines alone, on a shadow of the ground's own shade.
 */
export function place(id, o = {}) {
  const p = PLACES[id];
  const opts = { door: DOOR[o.paint], kite: o.kite, bicycle: o.bicycle };
  const inner = sticker({ body: p.body, detail: (f) => p.detail(f, opts), pale: !!o.pale, shadow: o.pale ? C.deep : C.ink });
  // the place's own tap box, unseen: the map takes taps on this and not on the whole square. It stands square however
  // the sticker is turned (a turned box reaches a little into its neighbour's), and the kitchen's stops at the wall of
  // the house it is tucked behind, so no two places' boxes share any ground
  const tuck = id === "kitchen" ? WING + 1 : 0;
  const hit = `<rect class="bz-hit" x="${-p.box[0] / 2 + tuck}" y="${-p.box[1]}" width="${p.box[0] - tuck}" height="${p.box[1]}" fill="none"/>`;
  const y = 100 + (p.box[1] * PLACE_SCALE) / 2;
  return at(100, y, hit, { k: PLACE_SCALE }) + at(100, y, inner, { rot: p.rot, k: PLACE_SCALE });
}

export const places = Object.fromEntries(Object.keys(PLACES).map((id) => [`place.${id}`, (o) => place(id, o)]));

/** The kite by itself (60 by 80): a rose diamond on its string, for the sky over the house. */
export const mapKite = () =>
  at(
    34,
    30,
    inked(
      poly([[0, -22], [16, 0], [0, 26], [-16, 0]], C.ink, ` transform="translate(3 3)"`) +
        poly([[0, -22], [16, 0], [0, 26], [-16, 0]], C.rose) +
        line("M0 -22v48M-16 0h32", ` stroke-width="2"`) +
        line("M0 26c-8 8 6 14 -4 24", ` stroke-width="2"`) +
        bare(poly([[-6, 32], [0, 36], [-5, 40]], C.red) + poly([[2, 40], [-4, 44], [2, 48]], C.indigo)),
    ),
    { rot: 14 },
  );

/** The bicycle by itself (70 by 50), in the player's own colour: a paint's name or a colour as written. */
export const mapBicycle = (o = {}) => at(34, 44, inked(bicycle((c) => c, DOOR[o.colour] || (/^#/.test(o.colour || "") ? o.colour : C.red))));

/**
 * The ground for the base map (950 by 290, stretched to the room): marigold, the sea as cream and indigo rings from
 * the lower left corner, one indigo ribbon of road, a green field at the right, dots for shade.
 */
export function mapGround(o = {}) {
  const road = (o.road || [[0.1, 0.79], [0.3, 0.76], [0.62, 0.78], [1.02, 0.65]]).map(([x, y]) => [x * 950, y * 290]);
  const d = through(road);
  let sea = "";
  [150, 122, 94, 66, 38].forEach((r, i) => (sea += circ(0, 290, r, i % 2 ? C.cream : C.indigo)));
  return (
    rect(0, 0, 950, 290, C.marigold) +
    dots(470, 22, 9, 4, 11, 2.2, C.deep) +
    dots(760, 232, 12, 4, 11, 2.2, C.deep) +
    dots(170, 150, 6, 3, 11, 2.2, C.deep) +
    inked(path("M800 290c10 -40 60 -62 150 -66v66z", C.green)) +
    inked(sea) +
    line(d, ` stroke="${C.ink}" stroke-width="24" stroke-linecap="round"`) +
    line(d, ` stroke="${C.indigo}" stroke-width="18" stroke-linecap="round"`) +
    line(d, ` stroke="${C.cream}" stroke-width="2.5" stroke-dasharray="10 12"`) +
    tree(232, 96) + tree(590, 258, 0.9) + tree(612, 196, 0.85) + tree(430, 274, 0.9) + tree(800, 96, 0.9)
  );
}

export const townDrawings = { ...places, "map.kite": mapKite, "map.bicycle": mapBicycle, "map.ground": mapGround };
