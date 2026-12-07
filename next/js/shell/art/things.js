/*
 * The shell's small things, drawn flat in the theme's palette: the coin and the purse, the story's bell, a number as
 * dots, a level of chai as cups on a tray, the word books' topic pictures, the stall's stock, the room's things and
 * the gifts, the books and their shelf. One picture each, lit from the upper left.
 */
import { path, rect, circle, oval, poly, line, soft, faint, tinted, group, at } from "./pen.js";

const star = (cx, cy, r, fill) => poly([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (Math.PI * i) / 4; const k = i % 2 ? r * 0.45 : r; return `${(cx + Math.sin(a) * k).toFixed(1)},${(cy - Math.cos(a) * k).toFixed(1)}`; }).join(" "), fill);
const glass = (x, y, s, full = true) => group(path("M2 0H22L19 30H5Z", "white") + (full ? path("M3.5 8H20.5L19 30H5Z", "roof") : "") + soft(rect(5, 3, 3, 22, "light")), `translate(${x} ${y}) scale(${s})`);
const tray = (x, y, w) => oval(x + w / 2, y + 4, w / 2, 9, "brass") + soft(oval(x + w / 2, y + 2, w / 2 - 5, 6, "light"));
const pot = (x, y, w, h, fill = "roof") => path(`M${x} ${y}H${x + w}L${x + w * 0.82} ${y + h}H${x + w * 0.18}Z`, fill) + soft(rect(x, y, w, 4, "light"));
const face = (cx, cy, r, skin, hair) => circle(cx, cy, r, "white") + circle(cx, cy + 1, r * 0.62, skin) + path(`M${cx - r * 0.62} ${cy}a${r * 0.62} ${r * 0.62} 0 0 1 ${r * 1.24} 0q-${r * 0.6}-${r * 0.5}-${r * 1.24} 0z`, hair);
const book = (x, y, w, h, fill) => rect(x, y, w, h, fill, 2) + soft(rect(x + 2, y, 3, h, "light"));
const coinAt = (cx, cy, r) => circle(cx, cy, r, "gold") + circle(cx, cy, r * 0.74, "brass") + star(cx, cy, r * 0.5, "gold");
const frame = (inner) => rect(6, 6, 84, 84, "white", 14) + inner;

const SPINES = { plain: ["maroon", "gold"], cloth: ["indigo", "white"], marbled: ["grass", "white"], print: ["roof", "indigo"] };

export const things = {
  coin: () => coinAt(16, 16, 14) + line("M7 12a10 10 0 0 1 9-6", "light", 2.5),
  purse: () =>
    path("M14 18Q4 28 6 37Q8 45 24 45Q40 45 42 37Q44 28 34 18Z", "red") + soft(path("M14 18Q4 28 6 37Q7 41 12 43Q8 32 16 20Z", "light")) +
    path("M15 8Q24 14 33 8L35 18H13Z", "maroon") + rect(12, 16, 24, 4, "gold", 2) + coinAt(24, 31, 7),
  bell: () => rect(14, 0, 4, 8, "wood-2") + path("M16 6C8 6 7 16 6 26L3 31H29L26 26C25 16 24 6 16 6Z", "brass") + line("M12 9C9 12 9 20 8 27", "light", 2.5) + circle(16, 34, 4, "gold"),
  dots: (o = {}) => {
    const n = Math.max(1, Math.min(8, o.n || 1));
    const done = o.done == null ? n : o.done;
    const from = 30 - (n - 1) * 3.5;
    return Array.from({ length: n }, (_, i) => `<circle cx="${from + i * 7}" cy="6" r="2.6" style="fill:${i < done ? "currentColor" : "none"};stroke:currentColor;stroke-width:1.2"/>`).join("");
  },
  "gate.figures": () =>
    line("M46 30a12 12 0 1 0 .1 0M30 108V70a16 16 0 0 1 32 0v38", "currentColor", 4) + line("M88 62a9 9 0 1 0 .1 0M76 108V88a12 12 0 0 1 24 0v20", "currentColor", 4),
  "mark.mum": () => circle(12, 12, 8, "maroon") + line("M8 12.5l3 3 5-6.5", "white", 2.2),
  "mark.part": () => `<circle cx="12" cy="12" r="7" style="fill:none;stroke:var(--sh-art-maroon);stroke-width:2.2"/>` + path("M12 5a7 7 0 0 0 0 14z", "maroon"),
  "mark.built": () => `<circle cx="12" cy="12" r="7" style="fill:none;stroke:var(--sh-art-maroon);stroke-width:2.2"/>` + circle(12, 12, 2.6, "maroon"),

  "level.chai": (o = {}) => {
    const n = Math.max(1, Math.min(4, o.n || 1));
    if (n === 1) return soft(oval(75, 88, 34, 6, "shade")) + glass(57, 34, 1.6);
    if (n === 2) return soft(oval(75, 88, 46, 6, "shade")) + glass(40, 38, 1.5) + glass(78, 38, 1.5);
    const cups = n === 3 ? [38, 63, 88] : [26, 51, 76, 101];
    return soft(oval(75, 92, 66, 6, "shade")) + tray(10, 76, 130) + cups.map((x) => glass(x, 38, 1.25)).join("") + (n === 4 ? circle(22, 30, 5, "leaf") + circle(34, 24, 4, "gold") + circle(128, 28, 5, "red") + circle(117, 22, 3.5, "wood") : "");
  },

  "topic.kitchen": () => soft(oval(32, 54, 24, 4, "shade")) + path("M10 28H46V44Q46 52 38 52H18Q10 52 10 44Z", "stone") + rect(44, 30, 16, 5, "wood", 2) + soft(rect(12, 30, 4, 16, "light")) + line("M24 22q-4-5 0-10M34 22q-4-5 0-10", "white", 3) + rect(6, 26, 44, 4, "dark", 2),
  "topic.food": () => soft(oval(32, 56, 24, 4, "shade")) + circle(22, 26, 10, "red") + circle(40, 24, 10, "gold") + circle(31, 18, 9, "leaf") + path("M8 32H56Q54 54 32 54Q10 54 8 32Z", "wall-2") + line("M12 36Q14 48 24 52", "light", 3),
  "topic.family": () => face(18, 40, 13, "#C49A78", "wood-2") + face(46, 40, 13, "#B07F5A", "dark") + face(32, 20, 14, "#D2A67F", "stone"),
  "topic.hello": () => path("M22 58V36L16 24a4 4 0 0 1 7-4l5 9V12a4 4 0 0 1 8 0v14l1-16a4 4 0 0 1 8 1l-1 17 3-12a4 4 0 0 1 7 2l-4 18c-2 8-4 12-6 16Z", "#C49A78") + line("M8 14l5 4M6 26h6M52 8l-3 5", "gold", 3),
  "topic.numbers": () => rect(10, 10, 44, 44, "white", 8) + soft(rect(10, 46, 44, 8, "shade")) + circle(22, 22, 5, "indigo") + circle(32, 32, 5, "indigo") + circle(42, 42, 5, "indigo"),
  "topic.colours": () => group(rect(-6, -34, 12, 38, "red", 3), "translate(32 52) rotate(-40)") + group(rect(-6, -36, 12, 40, "gold", 3), "translate(32 52) rotate(-14)") + group(rect(-6, -36, 12, 40, "leaf", 3), "translate(32 52) rotate(14)") + group(rect(-6, -34, 12, 38, "indigo", 3), "translate(32 52) rotate(40)") + circle(32, 52, 5, "dark"),
  "topic.body": () => path("M20 58V38L12 28a4 4 0 0 1 6-5l6 7V12a4 4 0 0 1 8 0v12l1-16a4 4 0 0 1 8 0v17l2-14a4 4 0 0 1 8 1l-2 20 3-8a4 4 0 0 1 7 3l-5 16c-2 6-4 10-6 14Z", "#C49A78"),
  "topic.home": () => rect(14, 8, 28, 48, "grass", 3) + soft(rect(14, 8, 6, 48, "light")) + circle(36, 34, 2.5, "brass") + circle(50, 40, 6, "brass") + circle(50, 40, 2.5, "white") + rect(48, 44, 4, 14, "brass") + rect(52, 52, 4, 3, "brass"),
  "topic.clothes": () => soft(oval(32, 54, 24, 4, "shade")) + path("M10 22L22 14Q32 22 42 14L54 22L48 32L44 30V52H20V30L16 32Z", "indigo") + path("M22 14Q32 22 42 14L38 12Q32 16 26 12Z", "blue") + line("M32 22V52", "blue", 2),
  "topic.animals": () => soft(oval(32, 56, 26, 4, "shade")) + oval(26, 36, 16, 11, "white") + circle(42, 26, 8, "white") + poly("44,18 48,10 50,20", "wood") + rect(16, 44, 4, 12, "stone") + rect(30, 44, 4, 12, "stone") + circle(45, 25, 1.5, "dark") + oval(52, 46, 7, 6, "roof") + circle(57, 40, 4, "roof") + poly("60,40 64,41 60,43", "gold") + poly("56,35 58,32 60,36", "red"),
  "topic.sky": () => circle(40, 24, 13, "gold") + line("M40 4v4M58 12l-3 3M62 26h-4", "gold", 3) + path("M12 50a9 9 0 0 1 2-18 12 12 0 0 1 23 2 8 8 0 0 1 3 16Z", "white") + line("M14 46a6 6 0 0 1 2-10", "shade", 3),
  "topic.describe": () => soft(oval(32, 56, 28, 4, "shade")) + glass(6, 12, 1.4) + glass(42, 32, 0.75),

  "stock.way": (o = {}) => frame(rect(18, 54, 60, 18, o.main || "red", 5) + rect(22, 38, 52, 18, o.second || "gold", 5) + rect(26, 22, 44, 18, o.accent || "white", 5) + soft(rect(18, 66, 60, 6, "shade"))),
  "stock.flowers": () => frame(at(23, 12, 1, things["room.flowers"]())),
  "stock.stickers-1": () => frame(group(rect(14, 16, 30, 30, "gold", 6) + glass(22, 20, 0.7), "rotate(-6 29 31)") + group(rect(52, 14, 30, 30, "blue", 6) + circle(67, 29, 8, "gold"), "rotate(5 67 29)") + group(rect(18, 52, 30, 30, "leaf", 6) + poly("33,56 44,67 33,78 22,67", "red"), "rotate(4 33 67)") + group(rect(54, 52, 30, 30, "red", 6) + star(69, 67, 10, "white"), "rotate(-5 69 67)")),
  "stock.door-paint": () => frame(rect(22, 42, 40, 38, "stone", 4) + rect(22, 42, 40, 10, "indigo") + soft(rect(24, 54, 5, 24, "light")) + line("M30 42Q42 26 54 42", "dark", 2.5) + group(rect(0, 0, 8, 30, "wood", 3) + rect(-3, -16, 14, 18, "indigo", 3), "translate(62 30) rotate(28)")),
  "stock.cushions": () => frame(at(3, 22, 1, things["room.cushions"]())),
  "stock.rug": () => frame(group(rect(12, 34, 72, 30, "red", 3) + rect(18, 40, 60, 18, "gold", 2) + rect(26, 45, 44, 8, "indigo", 2) + line("M12 34v-5M20 34v-5M28 34v-5M36 34v-5M44 34v-5M52 34v-5M60 34v-5M68 34v-5M76 34v-5M84 34v-5M12 64v5M20 64v5M28 64v5M36 64v5M44 64v5M52 64v5M60 64v5M68 64v5M76 64v5M84 64v5", "wall-2", 2), "")),
  "stock.book-cover": () => frame(group(book(20, 20, 34, 46, "indigo") + star(37, 43, 9, "gold"), "rotate(-8 37 43)") + group(book(44, 30, 34, 46, "roof") + rect(52, 44, 18, 4, "white") + rect(52, 52, 12, 4, "white"), "rotate(7 61 53)")),
  "stock.lamp": () => frame(at(31, 14, 0.58, things["room.lamp"]({ lit: true }))),
  "stock.plant": () => frame(at(24, 12, 0.66, things["room.plant"]({ leaves: 5 }))),
  "stock.gift-nana": () => frame(at(18, 24, 1, things["gift.nana"]())),
  "stock.gift-ali": () => frame(at(23, 23, 1, things["gift.ali"]())),
  "stock.gift-nani": () => frame(at(13, 24, 1, things["gift.nani"]())),
  "stock.lights": () => frame(line("M12 30Q48 58 84 30", "dark", 2) + [[20, 38, "gold"], [34, 46, "red"], [48, 49, "leaf"], [62, 46, "gold"], [76, 38, "blue"]].map(([x, y, f]) => oval(x, y + 5, 4.5, 6.5, f)).join("")),
  "stock.kite": () => frame(at(18, 6, 1.05, poly("30,4 54,30 30,62 6,30", "red") + poly("30,4 54,30 30,30", "gold") + line("M30 62q-8 8 0 14", "wood-2", 2))),
  "stock.bicycle": () => frame(at(13, 24, 1, line("M16 36a10 10 0 1 0 .1 0M54 36a10 10 0 1 0 .1 0", "dark", 3) + line("M16 36L28 18H46L54 36M28 18L36 36H16M46 18L42 10H50M26 14H32", "red", 3.5))),

  "room.rug": () => rect(0, 8, 220, 28, "red", 4) + rect(10, 13, 200, 18, "gold", 3) + rect(22, 18, 176, 8, "indigo", 2) + soft(rect(0, 30, 220, 6, "shade")),
  "room.cushions": () => soft(oval(45, 46, 42, 4, "shade")) + group(rect(4, 14, 40, 30, "indigo", 8), "rotate(-8 24 29)") + group(rect(44, 12, 40, 32, "gold", 8), "rotate(6 64 28)") + soft(circle(64, 28, 4, "light")),
  "room.lamp": (o = {}) => soft(oval(25, 116, 20, 4, "shade")) + (o.lit ? soft(circle(25, 28, 34, "light")) : "") + rect(22, 46, 6, 62, "brass") + oval(25, 110, 16, 6, "brass") + path("M10 46L16 10H34L40 46Z", o.lit ? "gold" : "wall-2") + line("M14 44L19 12", "light", 3),
  "room.plant": (o = {}) => {
    const n = Math.max(1, Math.min(8, o.leaves || 1));
    const leaf = (i) => { const up = 74 - i * 9; const side = i % 2 ? 1 : -1; return path(`M30 ${up}q${side * 16}-6 ${side * 22}-20q${-side * 16} 0 ${-side * 22} 20z`, i % 3 ? "leaf" : "grass"); };
    return soft(oval(30, 106, 22, 4, "shade")) + line(`M30 82V${78 - n * 9}`, "leaf", 3) + Array.from({ length: n }, (_, i) => leaf(i)).join("") + pot(14, 80, 32, 26);
  },
  "room.flowers": () => soft(oval(25, 66, 18, 3.5, "shade")) + line("M25 42V20M20 42L14 24M30 42L36 24", "leaf", 2.5) + circle(25, 16, 7, "red") + circle(13, 20, 6, "gold") + circle(37, 20, 6, "white") + circle(25, 16, 2.5, "gold") + path("M17 40H33L31 54Q32 64 25 64Q18 64 19 54Z", "brass") + soft(rect(20, 42, 3, 16, "light")),
  "room.lights": (o = {}) => line("M0 6Q75 34 150 10Q225 34 300 6", "dark", 2) + [[26, 15], [62, 23], [100, 22], [138, 13], [176, 16], [212, 23], [248, 21], [280, 13]].map(([x, y], i) => (o.lit ? soft(circle(x, y + 6, 11, "light")) : "") + oval(x, y + 6, 4.5, 6.5, ["gold", "red", "white", "blue"][i % 4])).join(""),
  "gift.nana": () => rect(27, 0, 6, 10, "brass", 2) + path("M10 34Q10 14 30 14Q50 14 50 34Z", "white") + rect(8, 32, 44, 7, "wall-2", 3) + line("M14 30Q30 24 46 30", "stone", 2),
  "gift.ali": () => soft(oval(25, 46, 18, 3.5, "shade")) + circle(25, 25, 20, "white") + poly("25,15 33,21 30,31 20,31 17,21", "dark") + line("M25 15V6M33 21l9-4M30 31l6 9M20 31l-6 9M17 21l-9-4", "dark", 2),
  "gift.nani": () => soft(oval(35, 46, 30, 3.5, "shade")) + rect(4, 20, 62, 24, "maroon", 5) + rect(4, 12, 62, 14, "red", 5) + line("M10 19H60", "gold", 2.5) + line("M8 44v4M16 44v4M24 44v4M46 44v4M54 44v4M62 44v4", "gold", 2),

  "door.thought": () => soft(oval(88, 118, 60, 6, "shade")) + path("M30 14H140Q160 14 160 34V76Q160 96 140 96H30Q10 96 10 76V34Q10 14 30 14Z", "white") + circle(40, 106, 8, "white") + circle(26, 120, 5, "white"),

  "book.open": () =>
    soft(rect(8, 12, 744, 214, "shade", 10)) + rect(0, 4, 760, 216, "wood", 10) + rect(8, 0, 372, 212, "white", 6) + rect(380, 0, 372, 212, "white", 6) +
    faint(soft(rect(350, 0, 30, 212, "shade")), 0.5) + faint(soft(rect(380, 0, 30, 212, "shade")), 0.8),
  "book.cover": (o = {}) => {
    const [a, b] = SPINES[o.style] || SPINES.plain;
    return soft(rect(6, 6, 112, 152, "shade", 6)) + rect(0, 0, 114, 154, a, 6) + faint(soft(rect(0, 0, 12, 154, "dark", 4)), 0.25) + rect(22, 16, 80, 64, b, 4) + tinted(b, at(31, 124, 1, things.dots({ n: o.n || 1 })));
  },
  "book.spine": (o = {}) => {
    const [a, b] = SPINES[o.style] || SPINES.plain;
    const tone = ["maroon", "indigo", "leaf", "roof", "wood", "blue", "red", "grass"][((o.n || 1) - 1) % 8];
    return rect(2, 6, 40, 144, o.style && o.style !== "plain" ? a : tone, 4) + soft(rect(4, 6, 5, 144, "light")) + rect(2, 22, 40, 5, b) + rect(2, 126, 40, 5, b) + tinted(b, group(things.dots({ n: o.n || 1 }), "translate(22 76) rotate(90) translate(-30 -6)"));
  },
  "wordbook.spine": (o = {}) => {
    // a word book standing on the shelf: its cloth in one of the house colours, a cream panel for the topic's picture
    const tone = ["indigo", "leaf", "roof", "maroon", "wood", "blue", "grass", "red", "gold"][(o.n || 0) % 9];
    const [x, w] = o.thin ? [10, 44] : [2, 60];
    return rect(x, 4, w, 146, tone, 5) + soft(rect(x + 2, 4, 5, 146, "light")) + rect(x + 5, 40, w - 10, 70, "white", 5) + rect(x, 16, w, 4, "white") + rect(x, 134, w, 4, "white");
  },
  "library.shelf": () => rect(0, 0, 950, 14, "wood") + soft(rect(0, 0, 950, 4, "light")) + soft(rect(0, 14, 950, 10, "shade")),
};
