/*
 * Limewash Morning's own arrangement of the home and of the map (the theme contract's layouts). Both fill the whole
 * screen as one picture with real things in it, the shell's bar lying over the top edge.
 *
 * Home is a room at the house: the things stand on its walnut floor or hang on its wall, the door in the middle and
 * the largest. Map is the tilted town: the ground drawn for the screen's own shape, each place set down at its own
 * spot. A screen's shape is one of three (a wide phone, a laptop, an open folding phone): the picture behind is drawn
 * once for each and the style sheet shows the one that fits, because a room or a town stretched to another shape
 * looks wrong. The sizes and places of everything are in css/shell/themes/limewash.css.
 */
import { room } from "./home.js";
import { townOnce, UNIT } from "./town.js";

/** The three shapes: the picture's own width and height; top = the share of a town's height given to sky; k = how much a room's bands are grown; deep = how much of its floor is seen. */
const SHAPES = { wide: { w: 950, h: 290, top: 0, k: 1, deep: 40 }, mid: { w: 1280, h: 665, top: 0.14, k: 1.5, deep: 52 }, tall: { w: 880, h: 740, top: 0.25, k: 1.1, deep: 150 } };

const back = (shape, inner) => `<svg class="lw-back lw-${shape}" viewBox="0 0 ${SHAPES[shape].w} ${SHAPES[shape].h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${inner}</svg>`;
const holder = (markup, cls) => `<span class="lw-pic ${cls}">${markup}</span>`;
/** A thing's words are shown only where the family's own Kutchi stands first; English alone never names a thing for a child. */
const words = (label) => (label && label.includes('class="k"') ? `<span class="lw-label">${label}</span>` : "");

/** Where a bought thing goes in the room, by its id as the shop or the art list spells it. */
const SPOT = {
  "room.rug": "rug", rug: "rug", "room.cushions": "cushions", cushions: "cushions", "room.lamp": "lamp", lamp: "lamp", "room.plant": "plant", plant: "plant",
  "room.flowers": "flowers", flowers: "flowers", "room.lights": "lights", lights: "lights", "gift.nana": "hook", "gift-nana": "hook", "gift.ali": "ball", "gift-ali": "ball", "gift.nani": "shawl", "gift-nani": "shawl",
};

/** Flowers want a side table and a folded shawl a stool: each stands under its thing, drawn here because it is the room's, not the shop's. */
const STAND = {
  flowers: `<svg class="lw-stand" viewBox="0 0 56 60" aria-hidden="true"><ellipse cx="29" cy="57.4" rx="24" ry="2.6" fill="#4B3317" opacity="0.14"/><path d="M10 8 h4 l-3 50 h-3z M46 8 h-4 l3 50 h3z" fill="#573A28"/><rect x="2" y="2" width="52" height="7" rx="3" fill="#6B4630"/><rect x="2" y="2" width="52" height="2.6" rx="1.3" fill="#8A6A52"/><rect x="11" y="30" width="34" height="3" fill="#573A28"/></svg>`,
  shawl: `<svg class="lw-stand" viewBox="0 0 70 36" aria-hidden="true"><ellipse cx="36" cy="33.6" rx="27" ry="2.4" fill="#4B3317" opacity="0.14"/><path d="M14 6 h4 l-4 28 h-3z M56 6 h-4 l4 28 h3z" fill="#573A28"/><rect x="6" y="1" width="58" height="7" rx="3.5" fill="#6B4630"/><rect x="6" y="1" width="58" height="2.6" rx="1.3" fill="#8A6A52"/></svg>`,
};

export function home(m, tools) {
  const T = m.things || {};
  const light = m.light || "morning";
  const sky = (m.day && m.day.sky) || "sunny";
  let s = `<div class="lw-room" data-light="${light}">`;
  for (const shape of Object.keys(SHAPES)) s += back(shape, room({ w: SHAPES[shape].w, h: SHAPES[shape].h, k: SHAPES[shape].k, deep: SHAPES[shape].deep, light, tag: shape, outlook: shape === "wide" ? null : sky }));
  // what the player has bought for the room, behind and between the room's own things
  for (const r of m.room || []) if (SPOT[r.id]) s += holder((STAND[SPOT[r.id]] || "") + r.picture, `lw-own lw-own-${SPOT[r.id]}`);
  const thing = (key, inside, cls = "") => {
    const t = T[key];
    if (!t) return "";
    const body = holder(t.picture, "lw-thing-pic") + inside + words(t.label);
    // (a thing not yet reachable is still on the wall, as itself, and does nothing: the bare brackets before the first book)
    return t.shown === false ? `<div class="lw-thing lw-${key} lw-still ${cls}">${body}</div>` : tools.thing(key, body, `lw-thing lw-${key}${t.main ? " lw-main" : ""} ${cls}`);
  };
  // the mirror and the player's own figure beside it are one thing to tap: both mean "what I wear"
  s += thing("mirror", `<span class="lw-figure">${m.figure || ""}</span>`);
  // The story's bell hangs over the door's lintel while a day is open. With no day waiting the door is NOT drawn
  // pale here (the model says pale, the button carries sh-pale-door): the door is the room's one big handsome thing,
  // a ghost of it in the middle of the wall looked wrong, and the missing bell and dots already say nothing waits.
  s += thing("door", (m.bell || "") + (m.dots ? `<span class="lw-dots">${m.dots}</span>` : "") + (m.nani ? `<span class="lw-who">${m.nani}</span>` : ""));
  s += thing("map", "") + thing("shelf", "") + thing("words", "");
  return s + "</div>";
}

/**
 * Where this look sets a place down, where the shared list's spot would put its tap box on a neighbour's: the library
 * stands a little further left, clear of the house (its lane and its trees are drawn from the same spot, so they follow).
 */
const MOVED = { library: { x: 0.305 } };

export function map(m, tools) {
  const places = (m.places || []).map((p) => (MOVED[p.id] ? { ...p, ...MOVED[p.id] } : p));
  const at = Object.fromEntries(places.map((p) => [p.id, p]));
  let s = `<div class="lw-town">`;
  s += townOnce({ places, road: m.road || undefined });
  // the kitchen's porch reaches back to the house, however far apart the two are set
  const link = at.house && at.kitchen ? Math.max(0, (at.kitchen.x - at.house.x) / UNIT - 75) : 0;
  for (const p of places.slice().sort((a, b) => a.y - b.y)) {
    // an open place is the picture the shell hands over. A place not yet open is drawn again in its own pale paints
    // (never a padlock); the kitchen with its porch at the right length; the house with the yard the two share and
    // its door in the colour the player has painted it.
    const again = tools.draw && (!p.open || p.id === "kitchen" || p.id === "house");
    const picture = again ? tools.draw(`place.${p.id}`, { map: true, pale: !p.open, paint: m.paint, link: p.id === "kitchen" ? link : 0, yard: p.id === "house" && link ? link + 166 : 0 }) : p.picture;
    let inside = holder(picture, `lw-place-pic${!p.open && !again ? " sh-pale" : ""}`);
    if (p.id === "house") for (const e of m.extras || []) inside += holder(e.picture, `lw-extra lw-extra-${/kite/.test(e.id) ? "kite" : "bicycle"}`);
    if (p.badge) inside += `<span class="lw-badge">${p.badge}</span>`;
    if (p.bell && tools.draw) inside += holder(tools.draw("bell"), "lw-bell");
    // (the spot is this look's own: it puts the place at its shares of the town; the shell's control fills it)
    s += `<div class="lw-spot" style="--x:${p.x};--y:${p.y};--w:${p.w};--h:${p.h};z-index:${Math.round(p.y * 100) + 1}">${tools.place(p.id, inside, `lw-place lw-place-${p.id}${p.open ? "" : " lw-pale"}`)}</div>`;
  }
  return s + "</div>";
}
