/*
 * Ajrakh Night: the nine places of the town, each a small night scene inside one print-block.
 * Every place is drawn in the same box (112 wide, 80 tall, the ground line at 68) from the same few parts,
 * as a dark shape on indigo with a pale outline and exactly one marigold light, so the town reads as one cloth.
 * The classes are what lets a place go pale (the look's style sheet): "ajf" fills drain to the page colour, "ajs"
 * outlines quieten, "ajx" extras fade, so a place not yet open is its outline only, with no light.
 */
import { ink, n, g, rect, circle, path, lineTo } from "./ink.js";
import { spark } from "./motifs.js";

/** The box every place is drawn in. */
export const ART = { w: 112, h: 80, ground: 68 };

const fill = (colour) => ({ fill: colour, class: "ajf" });
const dark = fill(ink.night); // a building's own shape
const pane = fill(ink.deep); // an unlit window
const lit = fill(ink.gold); // the one light
const roof = fill(ink.line); // a lighter second tone: roofs, doors, trees
const fine = { stroke: ink.mid, "stroke-width": 1, fill: "none" }; // lines inside a shape
const inked = { stroke: ink.night, "stroke-width": 1, fill: "none" }; // lines across a lit window
const bare = { stroke: "none" };

/** The soft spill of the one light. It fades out with the light when the place is pale. */
const glow = (cx, cy, r) => circle(cx, cy, r, { fill: ink.gold, opacity: 0.17, stroke: "none", class: "ajx" });

/** A window or door with a round top. */
const arch = (x, y, w, h, o) => path(`M${n(x)} ${n(y + h)}v${n(-(h - w / 2))}a${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(w)} 0v${n(h - w / 2)}z`, o);

/** A stall's cloth awning: a slanted roof with a scalloped edge, striped when a second colour is given. */
function awning(x, y, w, drop, colour, stripe) {
  const out = 4; // how far the lower edge stands out past the upper
  const bays = Math.max(3, Math.round((w + out * 2) / 9));
  const bay = (w + out * 2) / bays;
  let scallops = "";
  for (let i = 0; i < bays; i++) scallops += `q${n(-bay / 2)} ${n(bay * 0.45)} ${n(-bay)} 0`;
  let s = path(`M${n(x)} ${n(y)}h${n(w)}l${n(out)} ${n(drop)}${scallops}z`, fill(colour));
  if (stripe)
    for (let i = 1; i < bays; i += 2) {
      const top = w / bays;
      s += path(`M${n(x + top * i)} ${n(y)}h${n(top)}L${n(x - out + bay * (i + 1))} ${n(y + drop)}h${n(-bay)}z`, { ...fill(stripe), ...bare });
    }
  return s;
}

/** A round basket with a heap in it. */
const basket = (cx, y, r, heap) =>
  path(`M${n(cx - r)} ${n(y)}a${n(r)} ${n(r * 0.8)} 0 0 1 ${n(r * 2)} 0z`, { ...fill(heap), ...bare }) +
  path(`M${n(cx - r - 1)} ${n(y)}h${n(r * 2 + 2)}l-2 ${n(r * 0.9)}h${n(-(r * 2 - 2))}z`, roof);

const ART_OF = {
  /** Nani's house: two storeys, a flat roof with a parapet and a small roof room, the door, one upstairs window lit. */
  house({ door = ink.sage, kite = false, bicycle = "" } = {}) {
    return (
      circle(97, 47, 9, roof) +
      lineTo(97, 56, 97, 68) +
      rect(63, 9, 15, 11, dark) +
      rect(67, 12.5, 6, 5, { ...pane, ...fine }) +
      rect(29, 24, 54, 44, dark) +
      rect(26, 19, 60, 6, dark) +
      glow(68.5, 36, 12) +
      rect(37, 30, 11, 12, pane) +
      rect(63, 30, 11, 12, lit) +
      path("M42.5 30v12M37 36h11", fine) +
      path("M68.5 30v12M63 36h11", inked) +
      path("M29 46.500h54", fine) +
      rect(35, 52, 9, 10, pane) +
      rect(68, 52, 9, 10, pane) +
      arch(49.5, 50, 13, 18, fill(door)) +
      circle(59.4, 60.5, 0.9, { fill: ink.night, stroke: "none" }) +
      path("M17 68l1.200-6h7.600l1.200 6z", roof) +
      path("M22 62q-6-4-4-11q5 3 4 11q4-7 8-7q0 6-8 7", fill(ink.sage)) +
      (kite
        ? g({ class: "ajx" }, path("M33 19q-8-6-13-13", fine), path("M14 0l6 4l-3 7l-6-4z", { fill: ink.madder, stroke: ink.mist, "stroke-width": 1 }))
        : "") +
      (bicycle
        ? g(
            { class: "ajx", stroke: bicycle, "stroke-width": 1.3, fill: "none" },
            circle(88, 64.500, 3.4),
            circle(100, 64.500, 3.4),
            path("M88 64.500l4-6h6l2 6M92 58.500l3.500 6M97 57h3")
          )
        : "")
    );
  },

  /** The kitchen: the house's low side wing, a wide lit window with the kettle on its sill, steam from the vent. */
  kitchen() {
    return (
      rect(77, 21, 7, 12, dark) +
      path("M74 21h13", {}) +
      path("M79 17c-3-3 3-5 0-8.500M83 16c-3-3 3-5 0-8.500", { ...fine, stroke: ink.mist, class: "ajx", opacity: 0.8 }) +
      rect(15, 38, 82, 30, dark) +
      path("M11 38h90l-5-6h-80z", roof) +
      glow(46, 52, 19) +
      rect(25, 44, 42, 16, lit) +
      path("M31 60v-3.500q0-2.500 3.500-2.500t3.500 2.500v3.500zM38 56l3-1.500M33 54q1.500-3 3 0", { fill: ink.night, stroke: ink.night, "stroke-width": 1, class: "ajx" }) +
      path("M52 60v-5h9v5zM50.500 55h12M56.500 55v-1.500", { fill: ink.night, stroke: ink.night, "stroke-width": 1, class: "ajx" }) +
      path("M46 44v16", inked) +
      path("M23 60.700h46", {}) +
      rect(75, 46, 14, 22, roof) +
      rect(78, 49, 8, 6, { ...pane, ...fine }) +
      circle(86.300, 59, 0.8, { fill: ink.mist, stroke: "none" })
    );
  },

  /** The corner stall: a striped awning, a shelf of six things, a wooden counter, one lantern. */
  stall() {
    const things =
      circle(30, 48, 2.6, roof) +
      rect(37.500, 45.400, 5, 5.200, roof) +
      path("M50 50.600l3-5.600l3 5.600z", roof) +
      circle(64, 48, 2.6, roof) +
      rect(70.500, 44.600, 4.400, 6, roof) +
      path("M80 50.600q0-5 3-5t3 5z", roof);
    return (
      rect(22, 38, 68, 16, pane) +
      g(fine, things) +
      path("M24 51h64", fine) +
      lineTo(21, 38, 21, 68) +
      lineTo(91, 38, 91, 68) +
      rect(15, 54, 82, 14, dark) +
      path("M35.500 54v14M56 54v14M76.500 54v14", fine) +
      awning(22, 21, 68, 14, ink.night, ink.madder) +
      glow(56, 44, 10) +
      lineTo(56, 37, 56, 41) +
      rect(53, 41, 6, 7, { ...lit, rx: 2.4 })
    );
  },

  /** The library: tall round-topped windows with the shelves seen through them, a book over the door, a bench. */
  library() {
    const shelves = (x, o) => path(`M${x} 44h13M${x} 50h13M${x} 56h13M${x + 3} 44v-3.500M${x + 6} 44v-4.500M${x + 9.500} 50v-4M${x + 4} 56v-4M${x + 7} 56v-3.500M${x + 10} 62v-4M${x + 3} 62v-3.500`, o);
    return (
      path("M6 68v-5.500M18 68v-5.500M4 62.500h16M5 62.500v-5h14v5", {}) +
      rect(26, 28, 64, 40, dark) +
      path("M42 24l16-11l16 11z", dark) +
      rect(23, 24, 70, 5, roof) +
      path("M52.500 21.500c2-1.400 3.800-1.400 5.500 0c1.700-1.400 3.500-1.400 5.500 0M58 21.500v-2.800", { stroke: ink.mist, "stroke-width": 1.1 }) +
      glow(37.500, 48, 14) +
      arch(31, 34, 13, 28, lit) +
      shelves(31, inked) +
      arch(72, 34, 13, 28, pane) +
      shelves(72, fine) +
      arch(51, 44, 14, 24, roof) +
      path("M58 44.500v23.500", fine)
    );
  },

  /** The clinic: a low pale building, a green awning, a bench, and a plain round sign with a listening tube on it. */
  clinic() {
    return (
      lineTo(56, 33, 56, 36) +
      circle(56, 25, 8.500, dark) +
      path("M52.600 21v3.600a3.400 3.400 0 0 0 6.800 0v-3.600M56 28v1.200q0 2 2 2", { stroke: ink.mist, "stroke-width": 1.2 }) +
      circle(59.400, 31.200, 1.2, { fill: ink.mist, stroke: "none" }) +
      rect(14, 40, 84, 28, roof) +
      rect(11, 36, 90, 5, dark) +
      rect(20, 47, 15, 10, pane) +
      rect(77, 47, 15, 10, pane) +
      path("M27.500 47v10M84.500 47v10", fine) +
      glow(56, 58, 12) +
      rect(47, 50, 18, 18, dark) +
      rect(49.500, 52.500, 5.500, 9, { ...lit, ...bare }) +
      rect(57, 52.500, 5.500, 9, { ...lit, ...bare }) +
      path("M43 44h26l3 6.500h-32z", fill(ink.sage)) +
      path("M79 68v-4.500M91 68v-4.500M77 63.500h16", {})
    );
  },

  /** The market: three stalls under cloth awnings, baskets of fruit and bolts of cloth. The marigold awning is its light. */
  bazaar() {
    const stall = (x, w, top, colour, stripe) =>
      lineTo(x + 2, top + 8, x + 2, 68) + lineTo(x + w - 2, top + 8, x + w - 2, 68) + rect(x, 56, w, 12, dark) + awning(x + 2, top, w - 4, 9, colour, stripe);
    return (
      stall(40, 32, 26, ink.line, "") +
      path("M46 37v15h5v-15M53.500 37v12h5v-12M61 37v16h5v-16", { ...fine, stroke: ink.mist }) +
      rect(46, 37, 5, 15, { ...fill(ink.madder), ...bare }) +
      rect(53.500, 37, 5, 12, { ...fill(ink.sage), ...bare }) +
      rect(61, 37, 5, 16, { ...fill(ink.mist), ...bare }) +
      path("M43 37h26", {}) +
      stall(5, 33, 35, ink.night, ink.madder) +
      basket(14, 56, 5, ink.madder) +
      basket(28, 56, 5, ink.sage) +
      glow(90.500, 44, 15) +
      stall(74, 33, 35, ink.gold, ink.night) +
      rect(79, 51.500, 12, 2.300, { ...roof, rx: 1 }) +
      rect(80.500, 49.200, 12, 2.300, { ...roof, rx: 1 }) +
      rect(79, 53.800, 12, 2.300, { ...roof, rx: 1 }) +
      basket(100, 56, 4.500, ink.mist)
    );
  },

  /** The farm: a barn with its loft window lit, a fenced field, one goat and one hen. */
  farm() {
    return (
      rect(13, 42, 46, 26, dark) +
      path("M9 43l27-22l27 22z", roof) +
      glow(36, 34, 9) +
      circle(36, 34, 3.6, lit) +
      rect(27, 50, 18, 18, roof) +
      path("M27 50l18 18M45 50l-18 18", fine) +
      path("M70.500 60q0-3.500 3.500-3.500h6.500q2 0 3-2.500l2.400.600q-.200 2.400-1.600 3.800v7.600h-1.800v-4.500h-7v4.500h-1.800v-5q-3.200-.500-3.200-1zM84.500 54.200l1.200-3", { fill: ink.mist, stroke: ink.mist, "stroke-width": 0.8, class: "ajs" }) +
      path("M95 63.500q0-3.500 3.500-3.500l1.200-2.400l1.700 1.200l-.700 1.600q1.600 2.400-.500 5.200h-3.400q-1.800-.400-1.800-2.100zM98 66v2M100 66v2", { fill: ink.mist, stroke: ink.mist, "stroke-width": 0.8, class: "ajs" }) +
      circle(100.300, 57.300, 0.9, { fill: ink.madder, stroke: "none", class: "ajx" }) +
      path("M64 55v13M75 55v13M86 55v13M97 55v13M108 55v13M62 58.500h48M62 63.500h48", {})
    );
  },

  /** The school: one long storey, a row of windows with one lit, a flagpole with a plain pennant, a bus stop. */
  school() {
    return (
      lineTo(7, 49, 7, 68) +
      circle(7, 45, 4.4, dark) +
      rect(14, 42, 78, 26, dark) +
      path("M10 42h86l-4-6h-78z", roof) +
      path("M43 36l10-8.500l10 8.500z", dark) +
      circle(53, 32.500, 1.5, { fill: ink.mist, stroke: "none" }) +
      glow(35.500, 53.500, 10) +
      rect(19, 48, 9, 11, pane) +
      rect(31, 48, 9, 11, lit) +
      rect(66, 48, 9, 11, pane) +
      rect(78, 48, 9, 11, pane) +
      path("M23.500 48v11M70.500 48v11M82.500 48v11", fine) +
      path("M35.500 48v11", inked) +
      rect(47, 49, 12, 19, roof) +
      path("M53 49v19", fine) +
      lineTo(102, 15, 102, 68) +
      circle(102, 13.500, 1.4, { fill: ink.mist, stroke: "none" }) +
      path("M102 16.500l-13 4.200l13 4.200z", fill(ink.madder))
    );
  },

  /** The beach: a curve of sand, the sea behind it, a small boat with a lantern, a sun umbrella, two beach stalls. */
  beach({ corner = 8 } = {}) {
    const r = n(corner);
    const hut = (x, y, w, h) => rect(x, y, w, h, dark) + path(`M${x - 2} ${y}h${w + 4}l-2-3.500h${-w}z`, roof) + rect(x + w / 2 - 2, y + 3, 4, h - 3, { ...pane, ...fine });
    return (
      rect(0, 41, 112, 30, { ...fill(ink.deep), ...bare }) +
      path("M0 41h112", fine) +
      path("M3 49q3.500-3 7 0t7 0M30 53q3.500-3 7 0t7 0M48 47q3.500-3 7 0t7 0", { ...fine, stroke: ink.mist, class: "ajx", opacity: 0.7 }) +
      path("M19 55.500h9M21 59h5", { stroke: ink.gold, "stroke-width": 1.2, class: "ajx", opacity: 0.8 }) +
      glow(24, 29, 8) +
      lineTo(24, 46, 24, 31) +
      path("M26 33.500v10.500h9z", roof) +
      path("M11 46h27l-4 5.500h-19z", dark) +
      circle(24, 28.800, 2.300, lit) +
      path(`M0 71q34-1 56-11q28-13 56-13v${n(33 - corner)}a${r} ${r} 0 0 1 -${r} ${r}h${n(-(112 - corner * 2))}a${r} ${r} 0 0 1 -${r} -${r}z`, roof) +
      hut(81, 38, 11, 10) +
      hut(97, 35, 11, 12) +
      lineTo(64, 66, 68.500, 45) +
      path("M55.500 48.500a13.500 13.500 0 0 1 26.200-3.800z", fill(ink.madder)) +
      path("M68.500 45l-5-9M68.500 45l4-11", { stroke: ink.night, "stroke-width": 1, fill: "none", class: "ajx" }) +
      g({ class: "ajx" }, spark(38, 71, 3, { fill: ink.mist, stroke: "none" }))
    );
  },
};

/** The ids of the places this look can draw. */
export const PLACE_IDS = Object.keys(ART_OF);

/**
 * A place as a scene with no frame, in a box 112 wide and `tall` high: the art stands on the box's floor and a taller
 * box shows more night sky above it. The town's cloth sets this inside each print-block and lets the block crop the sky.
 */
export function placeScene(id, { tall = ART.h, look = {}, corner = 0 } = {}) {
  const draw = ART_OF[id];
  if (!draw) return "";
  const top = tall - ART.h;
  const r = n(corner);
  // (the floor keeps inside a rounded block's lower corners when it is told how round they are)
  const floor = `M0 ${ART.ground}h${ART.w}v${n(ART.h - ART.ground - corner)}a${r} ${r} 0 0 1 -${r} ${r}h${n(-(ART.w - corner * 2))}a${r} ${r} 0 0 1 -${r} -${r}z`;
  const sky =
    top > 14
      ? g({ class: "ajx" }, spark(18, top * 0.45, 2.6, { fill: ink.mid }), circle(40, top * 0.2 + 3, 1, { fill: ink.mid }), circle(92, top * 0.6, 1.1, { fill: ink.mid }), spark(74, top * 0.3 + 2, 2, { fill: ink.mid }))
      : "";
  const beach = id === "beach";
  const [grow, shift] = FIT[id] || [1, 0];
  return (
    sky +
    g(
      { class: "aj-place ajs", stroke: ink.mist, "stroke-width": 1.6, "stroke-linejoin": "round", "stroke-linecap": "round", fill: "none", transform: `translate(0 ${n(top)})` },
      beach ? "" : path(floor, { ...fill(ink.well), ...bare }),
      beach ? "" : path(`M0 ${ART.ground}h${ART.w}`, fine),
      grow === 1 && !shift ? draw({ ...look, corner }) : g({ transform: `translate(${n(56 + shift * grow)} ${ART.ground}) scale(${grow}) translate(-56 ${-ART.ground})` }, draw({ ...look, corner }))
    )
  );
}

/**
 * How much each place's drawing is grown about the middle of its floor line (and moved sideways first) so that a
 * narrow building fills its block as well as a long one does.
 */
const FIT = { house: [1.04, 0], kitchen: [1.06, 0], stall: [1.22, 0], library: [1.12, 5], clinic: [1.14, 0] };

/**
 * One print-block with its place in it, as the inside of a square picture `size` wide: the block's indigo ground,
 * the scene cropped to the block, and the block's own hairline frame.
 */
export function placeBlock(id, size = 200, { look } = {}) {
  const edge = size * 0.02;
  const k = (size - edge * 2) / ART.w;
  const corner = 9;
  return g(
    { transform: `translate(${n(edge)} ${n(edge)}) scale(${n(k * 1000) / 1000})` },
    rect(0, 0, ART.w, ART.w, { ...fill(ink.indigo), rx: corner }),
    placeScene(id, { tall: ART.w, look, corner }),
    rect(0, 0, ART.w, ART.w, { rx: corner, fill: "none", stroke: ink.mist, "stroke-width": 1.5, class: "ajs" })
  );
}

