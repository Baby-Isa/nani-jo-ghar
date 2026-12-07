/*
 * Ajrakh Night: home. Not a room: a slim rail of line icons down the left edge, today as three linked tiles (the
 * door, the place, the book) with the next one lit in marigold, and at the right Nani's house at night, the player's
 * figure small in its lit doorway under the sun or the moon. What the player has bought for the room is drawn on
 * the terrace beside the house in this look's own line. The style sheet lays the parts out for each screen shape.
 */
import { ink, n, g, rect, circle, path, lineTo, pic, dots, inked, paintOf } from "./ink.js";
import { ring, scatter, moon, band, diamond, star, spark } from "./motifs.js";
import { placeScene } from "./places.js";
import { coverArt } from "./books.js";


const line = { stroke: ink.mist, "stroke-width": 1.5, "stroke-linejoin": "round", "stroke-linecap": "round", fill: "none" };
const fine = { stroke: ink.mid, "stroke-width": 1, fill: "none" };
const fill = (colour) => ({ fill: colour, class: "ajf" });

/** The light of the day in its print roundel: the sun coming up, the sun high, or the moon. */
export function roundel(cx, cy, r, light = "morning") {
  const frame = circle(cx, cy, r * 1.5, { fill: "none", stroke: ink.line, "stroke-width": 1 }) + ring(cx, cy, r * 1.5, 16, 1.3, { fill: ink.mid });
  if (light === "evening") return g({ class: "ajx" }, frame, circle(cx, cy, r, { fill: ink.gold }), circle(cx + r * 0.4, cy - r * 0.2, r * 0.84, { fill: ink.night }));
  if (light === "cloudy" || light === "rainy") {
    // a day with no sun in it: a cloud in the roundel, a little light behind it, rain under it when it rains
    const k = r / 26;
    return g(
      { class: "ajx" },
      frame,
      circle(cx + r * 0.42, cy - r * 0.36, r * 0.36, { fill: ink.gold }),
      path("M-20 10a9 9 0 0 1 2-17.500a13 13 0 0 1 25 1.500a8.500 8.500 0 0 1 1 16z", { ...inked(ink.indigo), transform: `translate(${n(cx)} ${n(cy)}) scale(${n(k)})` }),
      light === "rainy" ? path("M-12 16l-3 8M-2 16l-3 8M8 16l-3 8", { stroke: ink.mist, "stroke-width": 1.5, "stroke-linecap": "round", fill: "none", transform: `translate(${n(cx)} ${n(cy)}) scale(${n(k)})` }) : ""
    );
  }
  if (light === "afternoon") {
    let rays = "";
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6;
      rays += lineTo(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98, cx + Math.cos(a) * r * 1.22, cy + Math.sin(a) * r * 1.22, { stroke: ink.gold, "stroke-width": 1.6, "stroke-linecap": "round" });
    }
    return g({ class: "ajx" }, frame, rays, circle(cx, cy, r * 0.74, { fill: ink.gold }));
  }
  // morning: the sun half up over a line of the horizon, short rays above it
  let rays = "";
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (Math.PI * i) / 6;
    rays += lineTo(cx + Math.cos(a) * r * 0.96, cy + r * 0.3 + Math.sin(a) * r * 0.96, cx + Math.cos(a) * r * 1.2, cy + r * 0.3 + Math.sin(a) * r * 1.2, { stroke: ink.gold, "stroke-width": 1.6, "stroke-linecap": "round" });
  }
  return g(
    { class: "ajx" },
    frame,
    rays,
    path(`M${n(cx - r * 0.76)} ${n(cy + r * 0.3)}a${n(r * 0.76)} ${n(r * 0.76)} 0 0 1 ${n(r * 1.52)} 0z`, { fill: ink.gold }),
    path(`M${n(cx - r * 1.2)} ${n(cy + r * 0.3)}h${n(r * 2.4)}`, { stroke: ink.mist, "stroke-width": 1.3, "stroke-linecap": "round" }),
    dots(cx - r * 0.9, cy + r * 0.62, cx + r * 0.9, cy + r * 0.62, { stroke: ink.mid, gap: 5, size: 1.8 })
  );
}

/** The box of the house picture, and where its lit doorway is (the style sheet sets the figure there by the same numbers). */
export const HOUSE = { w: 360, h: 290, way: { x: 241, y: 140, w: 58, h: 132 } };

/**
 * Nani's house at night with its terrace wall: the backdrop of home. `has(id)` says which bought things to draw:
 * the plant, the lamp, the flowers, the cushions, the rug, the string of lights, and the three gifts.
 */
export function houseScene({ light = "morning", has = () => false } = {}) {
  const eve = light === "evening";
  const lamp = (x, y, on) => (on ? circle(x, y + 6, 15, { fill: ink.gold, opacity: 0.16 }) : "") + rect(x - 4.5, y, 9, 13, { ...inked(on ? ink.gold : ink.well), rx: 3 }) + path(`M${x - 3} ${y}q3-6 6 0M${x - 4.500} ${y + 13}h9`, line);
  const wall = { ...inked(ink.indigo) };
  let s = scatter(4, 10, 180, 60, 6, 3, ink.mid) + scatter(8, 150, 170, 70, 5, 9, ink.line) + roundel(96, 112, 26, light);
  // the terrace wall, a band of print along it
  s += rect(-2, 240, 200, 52, inked(ink.well)) + band(0, 252, 196, 13, { colour: ink.line });
  // the house: two storeys, a parapet, a small room on the roof
  s += rect(296, 46, 34, 24, wall) + rect(305, 52, 12, 10, inked(ink.deep, ink.mid, 1));
  s += rect(196, 78, 150, 214, wall) + rect(190, 68, 162, 11, wall);
  s += rect(214, 92, 30, 30, inked(ink.deep)) + rect(298, 92, 30, 30, inked(eve ? ink.gold : ink.deep));
  s += path("M229 92v30M214 107h30", fine) + path("M313 92v30M298 107h30", eve ? { ...fine, stroke: ink.night } : fine);
  s += dots(202, 131, 342, 131, { stroke: ink.mid, gap: 7, size: 2 });
  // the doorway's surround and its steps (the lit arch itself is the figure's own cream frame, set here by the page)
  s += path("M233 272v-103a37 37 0 0 1 74 0v103z", inked(ink.well)) + path("M237 272v-103a33 33 0 0 1 66 0v103", fine);
  s += rect(220, 272, 100, 9, inked(ink.well)) + rect(210, 281, 120, 11, inked(ink.well));
  s += lineTo(316, 160, 328, 160, line) + lamp(328, 163, eve);
  // bought things, on the terrace wall and the house
  if (has("lights")) {
    s += path("M198 82q37 12 74 2q37 10 72-2", fine);
    [208, 226, 244, 262, 282, 300, 318, 336].forEach((x, i) => (s += circle(x, 87 + (i % 4 === 1 || i % 4 === 2 ? 3.5 : 1), 2.6, { fill: eve ? ink.gold : i % 2 ? ink.madder : ink.mist, stroke: ink.night, "stroke-width": 0.6 })));
  }
  if (has("gift-nana")) s += path("M212 166v5", line) + path("M205 182q0-11 9-11t9 11z", inked(ink.paper)) + path("M203 182h22", line);
  if (has("rug")) {
    s += rect(66, 240, 78, 42, inked(ink.madder));
    s += rect(72, 240, 66, 36, { fill: "none", stroke: ink.night, "stroke-width": 1 }) + [84, 105, 126].map((x) => diamond(x, 259, 7, 9, { fill: ink.gold, stroke: ink.night, "stroke-width": 1 })).join("");
    s += path("M68 282v5M76 282v5M84 282v5M92 282v5M100 282v5M108 282v5M116 282v5M124 282v5M132 282v5M140 282v5", { ...fine, stroke: ink.madder });
  }
  if (has("gift-nani")) s += rect(12, 240, 40, 30, inked(ink.sage)) + path("M12 262h40M12 248h40", { ...fine, stroke: ink.night }) + path("M16 270v5M24 270v5M32 270v5M40 270v5M48 270v5", { ...fine, stroke: ink.sage });
  if (has("cushions")) s += rect(18, 222, 26, 18, { ...inked(ink.mid), rx: 6, transform: "rotate(-8 31 231)" }) + rect(40, 220, 28, 20, { ...inked(ink.madder), rx: 6, transform: "rotate(5 54 230)" }) + star(54, 230, 5, { fill: ink.paper });
  if (has("lamp")) s += (eve ? circle(112, 214, 20, { fill: ink.gold, opacity: 0.16 }) : "") + path("M106 240h12M112 240v-14", line) + path("M103 226l4-18h10l4 18z", inked(eve ? ink.gold : ink.well));
  if (has("flowers")) s += path("M146 228v-14M142 228l-5-12M150 228l5-12", { ...line, stroke: ink.sage }) + circle(146, 212, 4, inked(ink.madder, ink.night, 1)) + circle(136, 215, 3.4, inked(ink.gold, ink.night, 1)) + circle(156, 215, 3.4, inked(ink.paper, ink.night, 1)) + path("M140 228h12l-1.500 12h-9z", inked(ink.gold));
  if (has("plant")) s += path("M178 226q-12-6-11-22q10 6 11 22zM178 226q10-10 9-24q-10 8-9 24zM178 228q-3-18 0-32q5 16 0 32z", inked(ink.sage, ink.night, 1)) + path("M170 226h16l-2 14h-12z", inked(ink.madder));
  if (has("gift-ali")) s += circle(322, 264, 8, inked(ink.paper, ink.night, 1.2)) + path("M322 260l4 3-1.500 4.500h-5l-1.500-4.500z", { fill: ink.night });
  return s;
}

/** The tile of the morning door: a doorway in a wall, its leaf ajar, the day's sky through it. */
export function doorTile({ sky = "sunny", paint, night = false } = {}) {
  const through = night
    ? circle(64, 46, 9, { fill: ink.gold, class: "ajf" }) + circle(68, 43.500, 7.6, { fill: ink.deep, class: "ajf" }) + g({ class: "ajx" }, spark(48, 62, 3, { fill: ink.mist }), circle(72, 70, 1.2, { fill: ink.mist }))
    : sky === "sunny"
      ? g({ class: "ajx" }, circle(60, 52, 17, { fill: ink.gold, opacity: 0.18 })) + circle(60, 52, 10, { fill: ink.gold, class: "ajf" }) + g({ class: "ajx", stroke: ink.gold, "stroke-width": 1.5, "stroke-linecap": "round" }, path("M60 36v-5M60 68v5M44 52h-5M76 52h5M49 41l-3.500-3.500M71 63l3.500 3.500M49 63l-3.500 3.500M71 41l3.500-3.500"))
      : g(
          { class: "ajs", ...line },
          path("M44 60a8 8 0 0 1 2-15.500a11 11 0 0 1 21 1.500a7 7 0 0 1 1 14z", { fill: ink.mid, class: "ajf" }),
          sky === "rainy" ? path("M48 67l-2 6M56 67l-2 6M64 67l-2 6", { stroke: ink.gold, class: "ajx" }) : circle(71, 40, 5, { fill: ink.gold, class: "ajf", stroke: "none" })
        );
  return g(
    { class: "ajs", ...line },
    rect(0, 100, 112, 12, { fill: ink.well, class: "ajf", stroke: "none" }),
    path("M0 100h112", fine),
    path("M26 100v-48a30 30 0 0 1 60 0v48z", fill(ink.night)),
    path("M32 100v-48a24 24 0 0 1 48 0v48z", fill(ink.deep)),
    through,
    // the leaf, ajar at the left
    path("M32 100v-48a24 24 0 0 1 6-16v64z", fill(paintOf(paint))),
    circle(36, 70, 0.9, { fill: ink.night, stroke: "none" }),
    rect(20, 100, 72, 5, fill(ink.indigo))
  );
}

/** One of today's three tiles: its picture, and a small mark when it is done. */
function step(kind, state, inside, extra = "") {
  const tick = state === "done" ? `<span class="aj-tick">${pic(24, 24, path("M6.500 12.500l3.800 3.800l7.200-8.300", { stroke: "currentColor", "stroke-width": 2.4, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }))}</span>` : "";
  return `<span class="aj-step aj-step-${kind} ${state}${state === "later" ? " pale" : ""}">${pic(112, 112, inside, { fit: "xMidYMax slice" })}${tick}${extra}</span>`;
}

/**
 * Home's arrangement (the contract's layouts.home): the same five things and the same taps as the room.
 * The door is today's three tiles; the map, the books, the words and the mirror are the rail.
 */
export function terraceHome(m, tools) {
  const t = m.things;
  const day = m.day;
  const stages = day ? day.stages : [];
  const stateOf = (list) => (!list.length ? "later" : list.every((s) => s.done) ? "done" : list.some((s) => s.now || s.done) ? "now" : "later");
  const of = (kind) => stages.filter((s) => s.kind === kind);
  const states = day ? { door: stateOf(of("door")), place: stateOf(of("game")), book: stateOf(of("book")) } : { door: "later", place: "later", book: "later" };
  // (the story's bell is the shell's own, handed over by itself: it hangs on whichever of the three tiles is next)
  const bell = m.bell || "";
  const place = (day && day.place) || "kitchen";
  const link = (lit) => `<i class="aj-link${lit ? " lit" : ""}"></i>`;
  const trio =
    step("door", states.door, doorTile({ sky: day ? day.sky : "sunny", paint: m.paint, night: !day && m.light === "evening" }), `${m.nani ? `<span class="aj-nani">${m.nani}</span>` : ""}${states.door === "now" ? bell : ""}`) +
    link(states.door === "done") +
    step("place", states.place, placeScene(place, { tall: 112, look: place === "house" && m.paint ? { door: paintOf(m.paint) } : {} }), states.place === "now" ? bell : "") +
    link(states.place === "done") +
    step("book", states.book, coverArt({ n: day ? day.n : 1, picture: place, tile: true }), states.book === "now" ? bell : "");
  const icons = { map: "icon.map", shelf: "icon.library", words: "icon.dictionary", mirror: "icon.wardrobe" };
  const rail = ["map", "shelf", "words", "mirror"]
    .filter((id) => t[id] && t[id].shown)
    .map((id) => tools.thing(id, tools.pic(tools.draw(icons[id])), "aj-rail-item"))
    .join("");
  const owned = new Set((m.room || []).map((r) => r.id));
  return `<div class="aj-home" data-light="${tools.esc(m.light)}"><div class="aj-lay">
      <nav class="aj-rail">${rail}</nav>
      <div class="aj-house">${pic(HOUSE.w, HOUSE.h, houseScene({ light: m.light, has: (id) => owned.has(id) }), { fit: "xMaxYMax meet" })}<div class="aj-me">${m.figure}</div></div>
      <div class="aj-today">${t.door.shown ? tools.thing("door", trio, "aj-trio") : ""}${m.dots ? `<div class="aj-dots">${m.dots}</div>` : ""}</div>
      <div class="aj-band"></div>
    </div></div>`;
}

/** The backdrop by itself (the art list's home.room): the house and its terrace at the right of a wide night. */
export const terraceRoom = (o = {}) =>
  `<rect class="soft" width="950" height="290" fill="${ink.night}"/>` + scatter(20, 16, 540, 200, 16, 21, ink.line) + band(0, 268, 590, 12, { colour: ink.line }) + g({ transform: "translate(590 0)" }, houseScene({ light: o.light }));
