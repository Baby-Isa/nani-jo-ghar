/*
 * The town: its ground and its nine places, drawn flat in the theme's palette, seen from above and in front (a
 * building shows its front, its roof's top and one side, lit from the upper left). Each place is one picture in a 200 by
 * 200 box, standing on its own soft shadow, so the map sets it down at the place's own spot (data/shell/places.json).
 */
import { path, rect, circle, oval, poly, line, dashed, faint, soft, group } from "./pen.js";

/** A block seen tilted: its front, its top going back and right by d, and its side in shade. */
function block(x, y, w, h, d, front, top, side) {
  const u = d * 0.55;
  return poly(`${x},${y} ${x + d},${y - u} ${x + w + d},${y - u} ${x + w},${y}`, top) + poly(`${x + w},${y} ${x + w + d},${y - u} ${x + w + d},${y + h - u} ${x + w},${y + h}`, side) + rect(x, y, w, h, front);
}
const ground = (cx = 100, cy = 182, rx = 88, ry = 13) => soft(oval(cx, cy, rx, ry, "shade"));
const windowAt = (x, y, w = 18, h = 24, fill = "blue") => rect(x, y, w, h, fill, 2) + soft(rect(x, y, w, h * 0.4, "light"));
const doorAt = (x, y, w, h, fill) => rect(x, y, w, h, fill, 3) + soft(circle(x + w - 5, y + h * 0.55, 1.8, "brass"));
const awning = (x, y, w, h, a, b, n = 6) => Array.from({ length: n }, (_, i) => rect(x + (i * w) / n, y, w / n + 0.3, h, i % 2 ? b : a)).join("") + soft(rect(x, y + h - 3, w, 3, "shade"));
const tree = (x, y, s = 1) => group(rect(-3, 0, 6, 16, "wood") + circle(0, -8, 15, "leaf") + soft(circle(-4, -12, 7, "light")), `translate(${x} ${y}) scale(${s})`);

export const places = {
  "map.ground": () =>
    rect(0, 0, 950, 290, "land") +
    path("M0 0H950V70Q700 96 480 78Q250 60 0 92Z", "grass") +
    path("M620 290Q700 190 950 150V290Z", "land-2") +
    dashed("M660 290Q730 214 950 184", "light", 3, "14 12") +
    path("M0 150Q70 150 96 196Q120 250 150 290H0Z", "sand") +
    path("M0 176Q50 178 70 214Q88 256 104 290H0Z", "water") +
    line("M10 214Q34 208 52 220M4 250Q30 244 60 258", "light", 3) +
    line("M19 232Q285 204 589 226Q800 240 931 191", "road", 22) +
    dashed("M19 232Q285 204 589 226Q800 240 931 191", "land-2", 2, "10 12") +
    tree(238, 100, 0.5) + tree(470, 52, 0.45) + tree(612, 150, 0.5) + tree(800, 86, 0.5) + tree(356, 262, 0.55) + tree(880, 268, 0.55) + tree(140, 40, 0.45) + tree(560, 262, 0.5),

  "place.house": (o) =>
    ground(100, 184, 92, 13) +
    block(34, 62, 112, 120, 26, "wall", "wall-2", "wall-2") +
    soft(poly("146,62 172,47.7 172,167.7 146,182", "shade")) +
    rect(30, 54, 120, 10, "white", 2) + poly("30,54 56,39.7 176,39.7 150,54", "white") +
    windowAt(48, 78) + windowAt(80, 78) + rect(112, 78, 18, 24, "gold", 2) +
    windowAt(48, 126) + rect(42, 104, 30, 4, "wall-2") +
    doorAt(92, 134, 30, 48, o.paint || "grass") + rect(86, 180, 42, 4, "stone") +
    tree(176, 168, 0.8),

  "place.kitchen": () =>
    ground(100, 184, 86, 12) +
    block(30, 96, 124, 86, 24, "wall", "roof", "wall-2") +
    soft(poly("154,96 178,82.8 178,168.8 154,182", "shade")) +
    rect(48, 114, 62, 34, "blue", 3) + soft(rect(48, 114, 62, 12, "light")) + line("M79 114V148", "white", 3) + rect(44, 148, 70, 5, "wood") +
    doorAt(122, 128, 24, 54, "grass") +
    rect(120, 70, 12, 18, "stone") + faint(line("M126 66q-10-10 0-20q10-10 0-20", "white", 5), .8) +
    circle(60, 172, 7, "roof") + rect(57, 160, 6, 8, "leaf"),

  "place.stall": () =>
    ground(100, 184, 84, 12) +
    rect(40, 96, 6, 86, "wood") + rect(154, 96, 6, 86, "wood") +
    rect(44, 132, 112, 50, "wood") + soft(rect(44, 132, 112, 8, "light")) +
    rect(50, 110, 100, 5, "wood-2") +
    circle(66, 104, 6, "red") + rect(80, 96, 10, 14, "indigo") + circle(104, 104, 6, "gold") + rect(118, 98, 12, 12, "leaf") + circle(140, 104, 6, "blue") +
    // (the awning: six stripes fanning out from its top edge to its wider front edge)
    Array.from({ length: 6 }, (_, i) => poly(`${40 + i * 20},64 ${60 + i * 20},64 ${52 + i * 24},96 ${28 + i * 24},96`, i % 2 ? "white" : "red")).join("") +
    soft(rect(28, 94, 144, 4, "shade")),

  "place.library": () =>
    ground(100, 184, 86, 12) +
    block(32, 84, 120, 98, 24, "wall", "indigo", "wall-2") +
    soft(poly("152,84 176,70.8 176,168.8 152,182", "shade")) +
    [44, 72, 124].map((x) => rect(x, 100, 20, 52, "blue", 10) + soft(rect(x, 100, 20, 18, "light")) + rect(x + 3, 128, 4, 22, "red") + rect(x + 8, 124, 4, 26, "gold") + rect(x + 13, 130, 4, 20, "leaf")).join("") +
    doorAt(98, 134, 22, 48, "wood") +
    rect(40, 170, 44, 5, "wood") + rect(44, 175, 4, 8, "wood-2") + rect(76, 175, 4, 8, "wood-2"),

  "place.clinic": () =>
    ground(100, 184, 88, 12) +
    block(26, 104, 134, 78, 22, "white", "stone", "wall-2") +
    soft(poly("160,104 182,91.9 182,169.9 160,182", "shade")) +
    awning(40, 96, 76, 16, "leaf", "white", 6) +
    windowAt(46, 124, 24, 24) + doorAt(84, 130, 26, 52, "leaf") +
    circle(138, 132, 15, "white") + line("M131 124v8a7 7 0 0 0 14 0v-8M138 139v4", "leaf", 3) + circle(138, 145, 2.5, "leaf") +
    rect(118, 168, 36, 5, "wood") + rect(122, 173, 4, 9, "wood-2") + rect(146, 173, 4, 9, "wood-2"),

  "place.bazaar": () =>
    ground(100, 184, 92, 12) +
    [[18, "roof", "wall"], [72, "indigo", "white"], [126, "gold", "white"]]
      .map(([x, a, b]) => rect(x + 2, 104, 4, 78, "wood") + rect(x + 46, 104, 4, 78, "wood") + rect(x, 140, 52, 42, "wood") + soft(rect(x, 140, 52, 6, "light")) + poly(`${x - 6},112 ${x + 58},112 ${x + 50},84 ${x + 2},84`, a) + soft(rect(x - 6, 110, 64, 4, "shade")) + rect(x + 22, 84, 8, 28, b))
      .join("") +
    circle(34, 134, 6, "red") + circle(46, 134, 6, "gold") + rect(84, 124, 10, 16, "red") + rect(98, 126, 10, 14, "leaf") + rect(140, 124, 26, 16, "blue", 3),

  "place.farm": () =>
    ground(100, 184, 92, 12) +
    block(24, 96, 84, 86, 22, "red", "wood-2", "maroon") +
    poly("24,96 66,60 108,96", "red") + poly("66,60 88,47.9 130,83.9 108,96", "wood-2") +
    doorAt(50, 128, 34, 54, "wood") + line("M50 128L84 182M84 128L50 182", "wood-2", 3) + rect(58, 76, 16, 14, "white", 2) +
    rect(118, 150, 70, 4, "wood") + rect(118, 164, 70, 4, "wood") + [120, 142, 164, 184].map((x) => rect(x, 144, 4, 38, "wood-2")).join("") +
    oval(150, 136, 12, 8, "white") + circle(162, 130, 5, "white") + rect(142, 142, 3, 8, "stone") + rect(155, 142, 3, 8, "stone"),

  "place.school": () =>
    ground(100, 184, 94, 12) +
    block(14, 110, 150, 72, 20, "wall", "roof", "wall-2") +
    soft(poly("164,110 184,99 184,171 164,182", "shade")) +
    [24, 50, 76, 128].map((x) => windowAt(x, 124, 18, 22)).join("") + doorAt(100, 134, 22, 48, "indigo") +
    rect(176, 60, 3, 122, "stone") + poly("179,62 198,70 179,78", "gold") +
    rect(14, 176, 150, 6, "stone"),

  "place.beach": () =>
    soft(oval(100, 176, 96, 20, "sand")) +
    path("M10 176Q60 150 190 168L190 196L10 196Z", "sand") +
    path("M70 150Q100 138 130 150L124 164L76 164Z", "wood") + rect(98, 112, 3, 38, "wood-2") + poly("101,114 126,146 101,146", "white") +
    rect(150, 120, 3, 56, "wood-2") + path("M118 124Q152 92 186 124Z", "red") + path("M140 124Q152 100 164 124Z", "white") +
    circle(40, 168, 6, "gold") + line("M14 186Q40 180 66 188", "light", 3),

  "map.kite": () => poly("30,4 54,30 30,62 6,30", "red") + poly("30,4 54,30 30,30", "gold") + line("M30 62q-8 8 0 14", "wood-2", 2) + line("M30 4V62M6 30H54", "white", 1.5),

  "map.bicycle": (o) =>
    line("M16 36a10 10 0 1 0 .1 0M54 36a10 10 0 1 0 .1 0", "dark", 3) + line("M16 36L28 18H46L54 36M28 18L36 36H16M46 18L42 10H50M26 14H32", o.colour || "red", 3.5),
};
