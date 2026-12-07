/*
 * The shell's larger pictures, drawn flat in the theme's palette and lit from the upper left: Nani's front door, the
 * room at home and the things on its wall, the morning door's doorway and sky, the evening book's pages, the stall.
 * Where a painted picture from the game belongs (Nani herself, the kitchen), the page sets it over these by its id;
 * nothing here imitates the game's art.
 */
import { path, rect, circle, oval, poly, line, dashed, soft, faint, group, at } from "./pen.js";

/** The day's sky in a box: sunny, cloudy or rainy by day; a dark sky with a moon at evening. */
function sky(x, y, w, h, kind = "sunny", light = "morning") {
  if (light === "evening") return rect(x, y, w, h, "indigo") + circle(x + w * 0.7, y + h * 0.26, Math.min(w, h) * 0.1, "white") + [0.2, 0.42, 0.86].map((k, i) => circle(x + w * k, y + h * (0.16 + i * 0.12), 1.6, "white")).join("");
  const cloud = (cx, cy, s) => group(oval(0, 0, 26, 11, "white") + circle(-10, -7, 10, "white") + circle(8, -10, 13, "white"), `translate(${cx} ${cy}) scale(${s})`);
  const base = rect(x, y, w, h, kind === "sunny" ? "sky" : "stone") + rect(x, y + h * 0.62, w, h * 0.38, kind === "sunny" ? "sky-2" : "sky");
  if (kind === "sunny") return base + circle(x + w * 0.72, y + h * 0.26, Math.min(w, h) * 0.13, "gold") + cloud(x + w * 0.28, y + h * 0.36, Math.min(w, h) / 150);
  const clouds = cloud(x + w * 0.3, y + h * 0.26, Math.min(w, h) / 110) + cloud(x + w * 0.72, y + h * 0.4, Math.min(w, h) / 130);
  if (kind !== "rainy") return base + clouds;
  const drops = Array.from({ length: 9 }, (_, i) => `M${x + w * (0.1 + i * 0.1)} ${y + h * (0.5 + (i % 3) * 0.12)}l-${w * 0.02} ${h * 0.1}`).join("");
  return base + clouds + soft(line(drops, "blue", Math.max(1.5, w * 0.012)));
}
/** A panelled door leaf. */
const leaf = (x, y, w, h, fill) => rect(x, y, w, h, fill, 3) + soft(rect(x, y, w * 0.14, h, "light")) + faint(soft(rect(x + w * 0.2, y + h * 0.1, w * 0.6, h * 0.32, "dark", 3)), 0.14) + faint(soft(rect(x + w * 0.2, y + h * 0.52, w * 0.6, h * 0.38, "dark", 3)), 0.14) + circle(x + w * 0.84, y + h * 0.52, Math.max(2, w * 0.045), "brass");
const potPlant = (x, y, s) => group(soft(oval(0, 62, 24, 5, "shade")) + path("M0 20q-22-8-24-32q18 4 24 32zM0 22q20-12 26-36q-20 6-26 36zM0 26q-4-24 2-44q8 20-2 44z", "leaf") + path("M-16 22H16L11 60H-11Z", "roof") + soft(rect(-16, 22, 32, 5, "light")), `translate(${x} ${y}) scale(${s})`);
const sun = (d) => faint(soft(path(d, "white")), 0.5);
const spines = (x, y, n, h = 30) => Array.from({ length: n }, (_, i) => rect(x + i * 9, y - h + (i % 3) * 3, 7, h - (i % 3) * 3, ["maroon", "indigo", "leaf", "roof", "gold", "blue", "red", "grass"][i % 8], 1.5)).join("");

export const scenes = {
  "start.door": (o = {}) =>
    rect(0, 0, 520, 360, "wall") + sun("M0 0H300L120 360H0Z") + rect(0, 300, 520, 60, "stone") + soft(rect(0, 300, 520, 8, "shade")) +
    rect(166, 44, 188, 260, "white", 6) + rect(180, 58, 160, 246, "wood-2") + leaf(184, 62, 152, 242, o.paint || "grass") +
    path("M184 62H336V62Q260 34 184 62Z", "white") + rect(150, 296, 220, 14, "wall-2", 3) +
    rect(392, 120, 70, 90, "white", 4) + rect(400, 128, 54, 74, "blue", 2) + soft(rect(400, 128, 54, 26, "light")) + line("M427 128V202M400 165H454", "white", 4) +
    circle(378, 96, 9, "brass") + rect(375, 70, 6, 20, "wood-2") +
    (o.plant === false ? "" : potPlant(108, 240, 1.25)) +
    (o.bicycle ? at(398, 246, 1.5, line("M16 36a10 10 0 1 0 .1 0M54 36a10 10 0 1 0 .1 0", "dark", 3) + line("M16 36L28 18H46L54 36M28 18L36 36H16M46 18L42 10H50M26 14H32", "red", 3.5)) : "") +
    (o.kite ? at(440, 6, 1, poly("30,4 54,30 30,62 6,30", "red") + poly("30,4 54,30 30,30", "gold") + line("M30 62q-8 8 0 14", "wood-2", 2)) : ""),

  "home.room": (o = {}) => {
    const eve = o.light === "evening";
    return (
      rect(0, 0, 950, 290, eve ? "wall-2" : "wall") + (eve ? "" : sun(o.light === "afternoon" ? "M120 0H520L300 250H0V120Z" : "M0 0H420L170 250H0Z")) +
      rect(0, 196, 950, 54, "grass") + soft(rect(0, 196, 950, 5, "light")) + rect(0, 190, 950, 6, "white") +
      rect(0, 250, 950, 40, "wood") + soft(rect(0, 250, 950, 5, "shade")) + faint(line("M0 270H950", "wood-2", 2), 0.5) +
      (eve ? faint(soft(rect(0, 0, 950, 290, "indigo")), 0.1) : "")
    );
  },
  "home.door": (o = {}) => {
    const open = Math.max(0, Math.min(1, o.open == null ? 0.2 : o.open));
    const w = 118 * (1 - open * 0.72);
    return (
      soft(oval(75, 196, 78, 6, "shade")) + rect(6, 6, 138, 192, "white", 6) + rect(16, 16, 118, 182, "wood-2") +
      `<svg x="16" y="16" width="118" height="182" viewBox="0 0 118 182" preserveAspectRatio="none">${sky(0, 0, 118, 182, o.sky, o.light === "evening" ? "evening" : "morning")}${rect(0, 150, 118, 32, "land")}</svg>` +
      leaf(16, 16, w, 182, o.paint || "grass") + rect(0, 194, 150, 6, "wall-2", 2)
    );
  },
  "home.mirror": () => soft(oval(48, 146, 40, 5, "shade")) + rect(8, 4, 80, 140, "wood", 40) + rect(16, 12, 64, 124, "sky", 32) + sun("M26 20Q40 12 54 18L34 76Q24 60 26 20Z") + rect(20, 138, 8, 10, "wood-2") + rect(68, 138, 8, 10, "wood-2"),
  "home.mapframe": () => line("M60 0V8", "wood-2", 2) + rect(2, 8, 116, 80, "wood", 4) + rect(10, 16, 100, 64, "land") + path("M10 52Q24 52 30 64L36 80H10Z", "water") + line("M14 62Q60 50 106 58", "road", 5) + rect(46, 34, 14, 14, "wall") + rect(62, 38, 12, 10, "roof") + rect(28, 26, 10, 10, "indigo") + rect(82, 26, 12, 10, "white") + rect(88, 44, 12, 10, "red") + circle(22, 40, 4, "leaf") + circle(76, 66, 4, "leaf"),
  "home.shelf": (o = {}) => {
    const n = Math.max(0, Math.min(10, o.books || 0));
    if (!n) return rect(14, 60, 82, 6, "wood") + poly("22,66 22,82 34,66", "wood-2") + poly("88,66 88,82 76,66", "wood-2");
    return soft(oval(55, 146, 50, 5, "shade")) + rect(4, 6, 102, 140, "wood", 4) + rect(12, 14, 86, 124, "wood-2") + rect(12, 54, 86, 5, "wood") + rect(12, 98, 86, 5, "wood") + spines(16, 54, Math.min(n, 9), 34) + spines(16, 98, 6, 32) + spines(24, 138, 5, 28) + at(72, 108, 0.45, potPlant(0, 0, 1));
  },
  "home.wordbook": () => soft(oval(45, 106, 36, 4, "shade")) + rect(40, 62, 10, 40, "wood-2") + oval(45, 104, 22, 5, "wood") + poly("8,58 82,58 74,70 16,70", "wood") + group(rect(0, 0, 66, 14, "maroon", 3) + rect(2, 3, 62, 8, "white") + rect(0, -34, 66, 36, "maroon", 4) + rect(10, -26, 46, 20, "gold", 2), "translate(12 44) rotate(-8 33 0)") + group(circle(0, 0, 11, "brass") + circle(0, 0, 7.5, "sky") + rect(8, 6, 16, 5, "wood-2", 2), "translate(60 22) rotate(30)"),

  "door.scene": (o = {}) => {
    // a half door: the lower leaf stays shut, a ledge on its top (where Nani leans, set there by the page from the
    // game's own painting of her); the upper leaf swings open to the left
    const open = Math.max(0, Math.min(1, o.open == null ? 1 : o.open));
    const paint = o.paint || "grass";
    return (
      sky(0, 0, 950, 290, o.sky, "morning") + rect(0, 232, 950, 58, "land") + soft(rect(0, 232, 950, 6, "shade")) +
      rect(230, 0, 370, 250, "wall") + sun("M230 0H420L320 250H230Z") + rect(230, 244, 370, 12, "wall-2", 3) +
      rect(298, 16, 224, 234, "white", 6) + rect(314, 32, 192, 218, "wood-2") + rect(314, 32, 192 * (1 - open * 0.86), 128, paint, 3) +
      leaf(314, 160, 192, 90, paint) + rect(306, 153, 208, 10, "white", 3) + soft(rect(314, 163, 192, 4, "shade")) +
      rect(548, 96, 10, 14, "wood-2") + circle(553, 118, 9, "brass") + potPlant(268, 196, 0.9) + potPlant(650, 208, 0.7) +
      path("M0 290Q200 250 420 262L420 290Z", "road") + path("M950 290Q760 252 520 262L520 290Z", "road")
    );
  },

  // (the leaf that swings open, by itself: the page sets it over the doorway and opens it)
  "door.leaf": (o = {}) => leaf(0, 0, 192, 128, o.paint || "grass"),

  "page.door": () => sky(0, 0, 360, 210, "sunny") + rect(0, 168, 360, 42, "land") + rect(90, 20, 180, 160, "wall") + rect(128, 46, 104, 134, "white", 5) + rect(136, 54, 88, 126, "wood-2") + rect(136, 54, 18, 126, "grass") + potPlant(108, 140, 0.6) + rect(80, 176, 200, 8, "wall-2", 2),
  "page.chai-things": () => rect(0, 0, 360, 210, "wall") + sun("M0 0H170L60 150H0Z") + rect(0, 60, 360, 8, "wood") + rect(0, 150, 360, 60, "white") + soft(rect(0, 150, 360, 6, "shade")) + rect(30, 28, 22, 32, "grass", 3) + rect(60, 22, 26, 38, "roof", 3) + rect(96, 30, 20, 30, "gold", 3) + rect(260, 26, 24, 34, "indigo", 3) + rect(294, 32, 20, 28, "white", 3) + path("M236 150V118H300V150Z", "stone") + rect(298, 122, 22, 6, "wood", 2) + line("M254 108q-5-7 0-14M276 108q-5-7 0-14", "white", 4),
  "page.serve": () => rect(0, 0, 360, 210, "wall") + sun("M0 0H190L70 170H0Z") + rect(0, 154, 360, 56, "white") + soft(rect(0, 154, 360, 6, "shade")) + oval(180, 164, 96, 14, "brass") + soft(oval(180, 161, 84, 9, "light")) + [128, 168, 208].map((x) => path(`M${x} 112H${x + 26}L${x + 22} 158H${x + 4}Z`, "white") + path(`M${x + 2} 124H${x + 24}L${x + 22} 158H${x + 4}Z`, "roof")).join("") + line("M141 100q-5-7 0-14M181 100q-5-7 0-14M221 100q-5-7 0-14", "white", 4),

  "shop.stall": () =>
    rect(0, 0, 300, 290, "sky") + rect(0, 200, 300, 90, "land") + soft(oval(150, 272, 130, 12, "shade")) +
    rect(34, 84, 10, 190, "wood-2") + rect(256, 84, 10, 190, "wood-2") + rect(40, 180, 220, 94, "wood") + soft(rect(40, 180, 220, 10, "light")) +
    rect(52, 128, 196, 8, "wood-2") + circle(74, 116, 11, "red") + rect(96, 104, 16, 24, "indigo", 3) + circle(134, 116, 11, "gold") + rect(156, 106, 20, 22, "leaf", 3) + circle(200, 116, 11, "blue") + rect(222, 108, 14, 20, "white", 3) +
    Array.from({ length: 7 }, (_, i) => poly(`${34 + i * 33.2},30 ${67.2 + i * 33.2},30 ${55.7 + i * 39.8},86 ${16 + i * 39.8},86`, i % 2 ? "white" : "red")).join("") + soft(rect(16, 82, 268, 6, "shade")) +
    // (the keeper: a plain figure behind the counter, nobody of the family)
    circle(150, 150, 17, "#B07F5A") + path("M133 148a17 17 0 0 1 34 0q-17-10-34 0z", "dark") + path("M118 180Q120 164 150 164Q180 164 182 180Z", "indigo") + circle(144, 152, 1.8, "dark") + circle(156, 152, 1.8, "dark") +
    dashed("M40 230H260", "wood-2", 2, "10 8"),
};
