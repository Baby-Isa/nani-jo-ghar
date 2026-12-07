/*
 * Ajrakh Night: the larger pictures. Nani's front door for the start, her doorway for the morning, the three pages of
 * the first evening book and the stall close up. Each is the same night: indigo walls in a pale line, a band of
 * print, and one marigold light. Where the page sets a painted picture or the player's figure over a scene, the
 * scene leaves that spot plain; the figure brings its own cream arch.
 */
import { ink, n, g, rect, circle, path, lineTo, dots, dotPath, inked, paintOf } from "./ink.js";
import { scatter, moon, band, diamond, star, spark, teeth } from "./motifs.js";
import { roundel, doorTile } from "./terrace.js";

const line = { stroke: ink.mist, "stroke-width": 1.5, "stroke-linejoin": "round", "stroke-linecap": "round", fill: "none" };
const fine = { stroke: ink.mid, "stroke-width": 1, fill: "none" };
const night = (w, h) => `<rect class="soft" width="${w}" height="${h}" fill="${ink.night}"/>`;

/** A pot plant in this look's line: `leaves` of them, standing with the pot's foot at x, y. */
export function potPlant(x, y, s = 1, leaves = 3) {
  const shapes = ["M0-22q-14-8-13-28q12 8 13 28z", "M0-22q12-12 11-30q-12 10-11 30z", "M0-20q-4-22 0-40q6 20 0 40z", "M0-20q-20-2-24-16q16-2 24 16z", "M0-20q18-4 22-18q-16 0-22 18z"];
  return g(
    { transform: `translate(${n(x)} ${n(y)}) scale(${n(s)})` },
    shapes.slice(0, Math.max(1, Math.min(5, leaves))).map((d) => path(d, inked(ink.sage, ink.night, 1.2))).join(""),
    path("M-10-22h20l-3 22h-14z", inked(ink.madder, ink.mist, 1.5)),
    path("M-10-17h20", { stroke: ink.night, "stroke-width": 1, opacity: 0.5 })
  );
}

/** A floor of square tiles going back: the terrace, seen from the front. */
function floor(x, y, w, h) {
  let lines = `M${n(x)} ${n(y + h * 0.4)}h${n(w)}M${n(x)} ${n(y + h * 0.75)}h${n(w)}`;
  for (let i = 0; i <= 12; i++) lines += `M${n(x + (w * i) / 12)} ${n(y)}L${n(x + w / 2 + (w * (i - 6)) / 7)} ${n(y + h)}`;
  return rect(x, y, w, h, { fill: ink.well }) + path(lines, { ...fine, stroke: ink.line }) + path(`M${n(x)} ${n(y)}h${n(w)}`, line);
}

/** A bicycle in line, its frame in the colour given. */
export const bicycle = (colour = ink.madder) =>
  g(
    { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" },
    path("M14 36a10 10 0 1 0 .100 0M56 36a10 10 0 1 0 .100 0", { stroke: ink.mist, "stroke-width": 2 }),
    path("M14 36L27 17h20l9 19M27 17l8 19H14M47 17l-3-8h8M24 13h7", { stroke: colour, "stroke-width": 2.6 })
  );

/** A kite: a diamond in two colours on a dotted string. */
export const kite = () =>
  path("M30 4l22 26l-22 30l-22-30z", inked(ink.madder, ink.mist, 1.5)) + path("M30 4l22 26h-22z", { fill: ink.gold }) + path("M30 4v56M8 30h44", { stroke: ink.night, "stroke-width": 1.2 }) + path("M30 4l22 26l-22 30l-22-30z", line) + dots(30, 62, 26, 78, { stroke: ink.mist, gap: 4, size: 1.6 });

/**
 * The start (start.door, 520 by 360, cropped to the room it is given): Nani's front door, closed, at night, the
 * fanlight over it lit. The door and its light keep to the middle so a narrow crop still holds them.
 */
export function startDoor(o = {}) {
  const paint = paintOf(o.paint);
  let rays = "";
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (Math.PI * i) / 6;
    rays += `M${n(260 + Math.cos(a) * 16)} ${n(150 + Math.sin(a) * 16)}L${n(260 + Math.cos(a) * 60)} ${n(150 + Math.sin(a) * 60)}`;
  }
  const leaf = (x) =>
    rect(x, 158, 60, 142, inked(paint, ink.night, 1.5)) +
    rect(x + 9, 168, 42, 50, { fill: "none", stroke: ink.night, "stroke-width": 1.2, rx: 3, opacity: 0.7 }) +
    rect(x + 9, 228, 42, 60, { fill: "none", stroke: ink.night, "stroke-width": 1.2, rx: 3, opacity: 0.7 }) +
    star(x + 30, 193, 9, { fill: "none", stroke: ink.night, "stroke-width": 1.1, opacity: 0.7 }) +
    diamond(x + 30, 258, 8, 12, { fill: "none", stroke: ink.night, "stroke-width": 1.1, opacity: 0.7 });
  return (
    night(520, 360) +
    scatter(6, 10, 118, 250, 9, 4, ink.mid) +
    scatter(398, 120, 116, 150, 6, 15, ink.mid) +
    g({ transform: "translate(416 58)" }, moon(0, 0, 16)) +
    (o.kite ? g({ transform: "translate(34 44) scale(.9)" }, kite()) : "") +
    // the house front, a band of print across it
    rect(130, -10, 260, 322, inked(ink.indigo)) +
    band(131, 30, 258, 13, { colour: ink.line }) +
    dots(140, 62, 380, 62, { stroke: ink.line, gap: 8, size: 2 }) +
    circle(260, 150, 96, { fill: ink.gold, opacity: 0.1 }) +
    // the doorway: its surround, the lit fanlight, the two leaves
    path("M184 300v-150a76 76 0 0 1 152 0v150z", inked(ink.well)) +
    dotPath("M192 150a68 68 0 0 1 136 0", { stroke: ink.mid, gap: 9, size: 2.6 }) +
    path("M200 150a60 60 0 0 1 120 0z", inked(ink.gold)) +
    path(rays, { stroke: ink.night, "stroke-width": 1.6, fill: "none" }) +
    path("M244 150a16 16 0 0 1 32 0z", inked(ink.night, ink.night, 1)) +
    path("M222 150a38 38 0 0 1 76 0", { stroke: ink.night, "stroke-width": 1.2, fill: "none" }) +
    rect(196, 150, 128, 8, inked(ink.indigo)) +
    leaf(200) +
    leaf(260) +
    circle(254, 232, 2.6, { fill: ink.gold, stroke: ink.night, "stroke-width": 0.8 }) +
    circle(266, 232, 2.6, { fill: ink.gold, stroke: ink.night, "stroke-width": 0.8 }) +
    // a shuttered window, dark
    rect(350, 160, 28, 54, inked(ink.deep)) +
    path("M364 160v54M350 178h28M350 196h28", fine) +
    path("M346 214h36", line) +
    floor(0, 312, 520, 48) +
    rect(172, 300, 176, 12, inked(ink.well)) +
    rect(158, 312, 204, 13, inked(ink.well)) +
    (o.plant === false ? "" : potPlant(160, 312, 1.25, typeof o.plant === "number" ? o.plant : 3)) +
    (o.bicycle ? g({ transform: "translate(366 262) scale(1.1)" }, bicycle(typeof o.bicycle === "string" ? o.bicycle : ink.madder)) : "")
  );
}

/** The weather of the day as print in a patch of sky: clouds for a cloudy day, clouds and rain for a rainy one. */
function weather(x, y, kind) {
  if (kind === "sunny") return "";
  const cloud = (cx, cy, s) => path("M-22 8a9 9 0 0 1 2-17.500a13 13 0 0 1 25 1.500a8.500 8.500 0 0 1 1 16z", { ...inked(ink.indigo), transform: `translate(${n(cx)} ${n(cy)}) scale(${n(s)})` });
  let out = cloud(x + 40, y + 22, 1.5) + cloud(x + 112, y + 40, 1.1);
  if (kind === "rainy") out += path(`M${x + 22} ${y + 46}l-4 12M${x + 36} ${y + 46}l-4 12M${x + 50} ${y + 46}l-4 12M${x + 100} ${y + 58}l-4 12M${x + 114} ${y + 58}l-4 12`, { stroke: ink.mist, "stroke-width": 1.5, "stroke-linecap": "round", fill: "none" });
  return out;
}

/**
 * The morning door (door.scene, 950 by 290): Nani's half door in the house's front, the upper leaf swung open on a
 * lit room where the page sets her painting, the day's sky behind the house. The numbers of the doorway are the
 * shell's (its page sets Nani, the leaf, the figure and the thought by the same ones).
 */
export function doorScene(o = {}) {
  const open = Math.max(0, Math.min(1, o.open == null ? 1 : o.open));
  const paint = paintOf(o.paint);
  const sky = o.sky || "sunny";
  return (
    night(950, 290) +
    scatter(8, 120, 210, 96, 8, 6, ink.mid) +
    scatter(676, 150, 130, 70, 4, 12, ink.mid) +
    roundel(872, 84, 26, sky === "sunny" ? "morning" : sky) +
    weather(34, 120, sky) +
    floor(0, 250, 950, 40) +
    // the house front
    rect(230, -10, 432, 262, inked(ink.indigo)) +
    band(231, 6, 430, 12, { colour: ink.line }) +
    rect(222, 246, 448, 10, inked(ink.well)) +
    // the doorway: its frame, the lit room behind the upper half, the lower leaf and its ledge
    rect(298, 16, 224, 236, { ...inked(ink.well), rx: 5 }) +
    rect(314, 32, 192, 128, { fill: ink.paper }) +
    circle(410, 96, 150, { fill: ink.gold, opacity: 0.07 }) +
    rect(314, 32, n(192 * (1 - open * 0.86)), 128, inked(paint, ink.night, 1.5)) +
    rect(314, 32, 192, 128, { fill: "none", stroke: ink.mist, "stroke-width": 1.5 }) +
    rect(314, 160, 192, 90, inked(paint, ink.night, 1.5)) +
    rect(330, 174, 72, 62, { fill: "none", stroke: ink.night, "stroke-width": 1.2, rx: 3, opacity: 0.7 }) +
    rect(418, 174, 72, 62, { fill: "none", stroke: ink.night, "stroke-width": 1.2, rx: 3, opacity: 0.7 }) +
    star(366, 205, 12, { fill: "none", stroke: ink.night, "stroke-width": 1.1, opacity: 0.7 }) +
    star(454, 205, 12, { fill: "none", stroke: ink.night, "stroke-width": 1.1, opacity: 0.7 }) +
    rect(306, 153, 208, 10, { ...inked(ink.indigo), rx: 3 }) +
    potPlant(268, 250, 1.05, 3) +
    potPlant(700, 268, 0.9, 2) +
    dots(0, 276, 950, 276, { stroke: ink.mid, gap: 9, size: 2.2, opacity: 0.8 })
  );
}

/** Home's door as one thing (home.door, 150 by 200): the same doorway as today's first tile, for a place's story card. */
export const homeDoor = (o = {}) =>
  rect(1, 1, 148, 198, { ...inked(ink.indigo), rx: 12, class: "ajf ajs" }) +
  g({ class: "ajx" }, spark(26, 26, 3, { fill: ink.mid }), circle(118, 20, 1.2, { fill: ink.mid }), spark(104, 40, 2.4, { fill: ink.mid })) +
  `<svg x="2" y="50" width="146" height="148" viewBox="0 0 112 112" preserveAspectRatio="xMidYMax meet">${doorTile({ sky: o.sky, paint: o.paint, night: o.light === "evening" })}</svg>`;

/** A page's ground: an indigo wall with a band of print and a floor line, the right of it left plain for the figure. */
const pageWall = () => `<rect class="soft" width="360" height="210" fill="${ink.indigo}"/>` + band(0, 14, 360, 10, { colour: ink.line }) + rect(0, 176, 360, 34, { fill: ink.well }) + path("M0 176h360", line);

/** A tea glass: clear, the tea in it, a curl of steam when `hot`. */
const glass = (x, y, s = 1, hot = true) =>
  g(
    { transform: `translate(${n(x)} ${n(y)}) scale(${n(s)})` },
    path("M0 0h22l-3 30h-16z", inked(ink.paper, ink.mist, 1.5)),
    path("M1 9h20l-2 21h-16z", { fill: ink.madder }),
    path("M0 0h22l-3 30h-16z", line),
    hot ? path("M11-5q-4-5 0-10q4-5 0-10", { ...fine, stroke: ink.mist }) : ""
  );

/**
 * The first book's three pictures (page.door, page.chai-things, page.serve), each 360 by 210. A page is cropped to
 * the room the book gives it and the player's figure stands at its right, so each picture's subject keeps to a
 * narrow strip left of the middle (about 75 to 190 across), which every crop shows.
 */
export const pages = {
  door: () => pageWall() + roundel(40, 62, 15, "morning") + g({ transform: "translate(76 76)" }, doorTile({ sky: "sunny" })) + potPlant(204, 176, 0.75, 3),
  things: () =>
    pageWall() +
    circle(112, 78, 56, { fill: ink.gold, opacity: 0.1 }) +
    // the lit window, the shelf of jars beside it, the pan on the hob
    rect(78, 40, 68, 70, inked(ink.gold)) +
    path("M112 40v70M78 75h68", { stroke: ink.night, "stroke-width": 1.4 }) +
    path("M72 110h80", line) +
    path("M156 96h62", line) +
    rect(160, 70, 15, 26, { ...inked(ink.sage, ink.night, 1.2), rx: 3 }) +
    rect(179, 64, 16, 32, { ...inked(ink.madder, ink.night, 1.2), rx: 3 }) +
    rect(199, 72, 14, 24, { ...inked(ink.mist, ink.night, 1.2), rx: 3 }) +
    rect(20, 152, 216, 24, inked(ink.night)) +
    path("M84 152v-20h56v20zM140 138h22", inked(ink.mid)) +
    path("M100 124q-5-6 0-12q5-6 0-12M122 124q-5-6 0-12q5-6 0-12", { ...fine, stroke: ink.mist }) +
    glass(176, 122, 1, false),
  serve: () =>
    pageWall() +
    circle(132, 150, 76, { fill: ink.gold, opacity: 0.08 }) +
    path("M50 166a82 12 0 0 0 164 0a82 12 0 0 0 -164 0z", inked(ink.gold, ink.night, 1.5)) +
    path("M68 164a64 7 0 0 0 128 0", { stroke: ink.night, "stroke-width": 1, fill: "none", opacity: 0.6 }) +
    glass(74, 124, 1.25) +
    glass(118, 124, 1.25) +
    glass(162, 124, 1.25),
};

/**
 * The stall close up (shop.stall, 300 by 290): its awning, its lantern and a plain keeper who is nobody of the
 * family. The page sets the player's figure at the right and a thing being tried at the lower left.
 */
export function shopStall() {
  let stripes = "";
  for (let i = 0; i < 8; i++) stripes += path(`M${n(20 + i * 32.500)} 26h32.500L${n(4 + (i + 1) * 36.500)} 82h-36.500z`, { fill: i % 2 ? ink.paper : ink.madder, stroke: ink.night, "stroke-width": 1 });
  let edge = "M4 82";
  for (let i = 0; i < 8; i++) edge += "q18.250 16 36.500 0";
  return (
    `<rect class="soft" width="300" height="290" fill="${ink.indigo}"/>` +
    scatter(10, 96, 280, 60, 5, 8, ink.mid) +
    rect(0, 232, 300, 58, { fill: ink.well }) +
    path("M0 232h300", line) +
    lineTo(22, 82, 22, 280, line) +
    lineTo(278, 82, 278, 280, line) +
    // the keeper, behind the counter
    path("M52 190q2-26 38-26t38 26z", inked(ink.mid)) +
    circle(90, 138, 19, inked("#B07F5A", ink.night, 1.5)) +
    path("M71 134a19 19 0 0 1 38 0q-19-9-38 0z", inked(ink.paper, ink.night, 1.5)) +
    circle(83, 141, 1.8, { fill: ink.night }) +
    circle(97, 141, 1.8, { fill: ink.night }) +
    path("M84 149q6 4 12 0", { stroke: ink.night, "stroke-width": 1.5, fill: "none", "stroke-linecap": "round" }) +
    rect(14, 188, 272, 86, inked(ink.night)) +
    path("M14 200h272", fine) +
    band(18, 222, 264, 14, { colour: ink.line }) +
    // the awning and its lantern
    stripes +
    path(edge + "v-4h-292z", inked(ink.night)) +
    path("M20 26h260l16 56h-292z", line) +
    circle(150, 112, 22, { fill: ink.gold, opacity: 0.16 }) +
    lineTo(150, 86, 150, 100, line) +
    rect(142, 100, 16, 22, { ...inked(ink.gold), rx: 6 })
  );
}

/** A patch of sawtooth print, kept for borders of pictures that want one. */
export const edging = (x, y, w) => teeth(x, y, w, 12, 6, { fill: ink.line });

/** The door's upper leaf by itself, shut (door.leaf, 192 by 128): the page sets it over the doorway and swings it open. */
export const doorLeaf = (o = {}) =>
  rect(0.750, 0.750, 190.500, 126.500, inked(paintOf(o.paint), ink.night, 1.5)) +
  rect(16, 14, 72, 100, { fill: "none", stroke: ink.night, "stroke-width": 1.2, rx: 3, opacity: 0.7 }) +
  rect(104, 14, 72, 100, { fill: "none", stroke: ink.night, "stroke-width": 1.2, rx: 3, opacity: 0.7 }) +
  star(52, 64, 14, { fill: "none", stroke: ink.night, "stroke-width": 1.1, opacity: 0.7 }) +
  star(140, 64, 14, { fill: "none", stroke: ink.night, "stroke-width": 1.1, opacity: 0.7 }) +
  circle(92, 70, 2.6, { fill: ink.gold, stroke: ink.night, "stroke-width": 0.8 });
