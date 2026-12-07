/*
 * Bazaar Poster's own arrangements of the home and the map (the theme contract: js/shell/themes.js, layouts).
 *
 * The map is a paper-cut town on a marigold ground: the sea is rings of cream and indigo from the lower left
 * corner, the road one thick indigo ribbon, and each place a building sticker at its own x, y, pale (the sticker's
 * cream back) until its day has opened it. On a tall screen the town keeps to the lower two thirds under a cut
 * paper sky. Nothing here is sized in px: every place is a share of the picture, and the sticker's size is a share
 * of the room (the style sheet's --bz-s), so one arrangement serves a short phone, a tablet and a laptop.
 *
 * The home is a poster cut into blocks: the player, large, on a block of the day's light beside a pinned photo of
 * Nani; the door as a red ticket in the middle, the one "go"; and the other places to go as stickers on an indigo
 * block.
 *
 * Both give markup only; the shell wires every control (tools.thing, tools.place).
 */
import { C, inked, circ, path, line, through, dots, tree, tallTree, cloud, sun, pic, rect } from "./parts.js";
import { PLACE_SCALE, WING } from "./town.js";
import { blockLight } from "./home.js";
import { PLACES } from "./buildings.js";

const pct = (v) => Math.round(v * 1000) / 10;

/** A small decoration set on the ground at a share of its width and height; `s` is its size in stickers. */
const deco = (x, y, s, w, h, inner, cls = "") =>
  `<span class="bz-deco${cls ? ` ${cls}` : ""}" style="--x:${pct(x)};--y:${pct(y)};--w:${s}">${pic(w, h, inner)}</span>`;

const aTree = (x, y, tall = false) => deco(x, y, 0.2, 28, 46, tall ? tallTree(14, 44) : tree(14, 44, 1.15));
const someDots = (x, y, cols, rows) => deco(x, y, cols * 0.075, cols * 11, rows * 9.5 + 2, dots(3, 4, cols, rows, 11, 2.3, C.deep));

/** The sea: rings of cream and indigo round the lower left corner, cut off square by the picture's edge. */
function sea() {
  let rings = "";
  [98, 80, 62, 44, 26].forEach((r, i) => (rings += circ(0, 100, r, i % 2 ? C.cream : C.indigo)));
  return `<span class="bz-sea">${pic(100, 100, inked(rings, 2.6), { fit: "xMinYMax meet" })}</span>`;
}

/** The road: one ribbon through the data's points, stretched with the room but never thicker or thinner for it. */
function road(points) {
  const d = through(points.map(([x, y]) => [x * 100, y * 100]));
  // (the stroke is the style sheet's, in px, and "non-scaling" keeps it that wide however the box is stretched)
  const ribbon = (cls) => `<path class="${cls}" d="${d}" fill="none" vector-effect="non-scaling-stroke"/>`;
  return `<span class="bz-road">${pic(100, 100, ribbon("bz-road-edge") + ribbon("bz-road-top") + ribbon("bz-road-mid"), { fit: "none" })}</span>`;
}

/** The field at the right edge, beyond the farm: green rows behind a fence line. */
function field() {
  return `<span class="bz-field">${pic(
    160,
    70,
    inked(path("M2 70c8 -40 60 -62 158 -66v66z", C.green) + line("M40 70c10 -24 50 -40 120 -44M84 70c8 -12 34 -22 76 -24", ` stroke="${C.marigold}" stroke-width="2.4"`)),
    { fit: "xMaxYMax meet" },
  )}</span>`;
}

/** The sky a tall screen shows above the town: a red sun coming up behind green hills, two paper clouds. */
function sky() {
  const hills = inked(path("M-10 262c60 -70 150 -84 230 -40c60 -70 190 -92 290 -24c70 -52 170 -60 250 -6c50 -40 120 -44 140 -20v100h-910z", C.green));
  const far = inked(path("M300 262c40 -90 180 -120 300 -40z", C.rose));
  return `<span class="bz-sky">${pic(880, 260, rect(0, 0, 880, 262, C.cream) + sun(560, 150, 58) + far + cloud(200, 96, 1.5) + cloud(760, 70, 1.1, C.rose) + hills + rect(-10, 256, 900, 10, C.ink), { fit: "xMidYMax slice" })}</span>`;
}

/**
 * The map. m.places: [{ id, x, y, open, bell, picture, badge }]; m.road; m.extras: [{ id, picture }].
 * The kitchen is the house's own side wing, so it is set against the house's wall whatever the room's shape.
 */
export function map(m, tools) {
  const house = m.places.find((p) => p.id === "house");
  const joined = (PLACES.house.box[0] / 2 - WING + PLACES.kitchen.box[0] / 2) * PLACE_SCALE / 200;
  const drop = ((PLACES.house.box[1] - PLACES.kitchen.box[1]) / 2) * PLACE_SCALE / 200;
  const extras = (m.extras || []).map((e) => `<span class="bz-extra" data-extra="${tools.esc(e.id)}">${e.picture}</span>`).join("");

  const spots = m.places
    .slice()
    .sort((a, b) => a.y - b.y)
    .map((p, i) => {
      const wing = p.id === "kitchen" && house;
      const x = wing ? house.x : p.x;
      const y = wing ? house.y : p.y;
      const picture = p.open ? p.picture : tools.draw(`place.${p.id}`, { pale: true });
      const inside = `<span class="sh-pic bz-sticker">${picture}</span>${p.badge || ""}${p.bell ? `<span class="sh-pic sh-bell">${tools.draw("bell")}</span>` : ""}`;
      const shift = wing ? `;--dx:${joined.toFixed(3)};--dy:${drop.toFixed(3)}` : "";
      return `<div class="bz-spot${p.open ? "" : " is-pale"}" data-spot="${tools.esc(p.id)}" style="--px:${pct(x)};--py:${pct(y)};z-index:${i + 2}${shift}">${tools.place(p.id, inside, "bz-place")}${p.id === "house" ? extras : ""}</div>`;
    })
    .join("");

  const ground =
    someDots(0.44, 0.07, 9, 3) + someDots(0.72, 0.9, 12, 3) + someDots(0.19, 0.5, 5, 3) + someDots(0.86, 0.14, 5, 3) +
    aTree(0.245, 0.3) + aTree(0.535, 0.16, true) + aTree(0.565, 0.2) + aTree(0.64, 0.66) + aTree(0.8, 0.3) +
    aTree(0.42, 0.97) + aTree(0.455, 0.99, true) + aTree(0.19, 0.93);

  return `<div class="bz-map">${sky()}<div class="bz-town">${field()}${road(m.road || [])}${sea()}${ground}${spots}</div></div>`;
}

/**
 * The home. m.things: { door, mirror, map, shelf, words }, each { picture, label, shown, main }; m.figure; m.nani;
 * m.bell: the story's bell, hung on the ticket while a day waits; m.room: the bought room things; m.dots: today's
 * stages; m.light: morning, afternoon or evening.
 */
export function home(m, tools) {
  const t = m.things;
  const stick = (id) => (t[id] && t[id].shown ? tools.thing(id, `${tools.pic(t[id].picture)}${t[id].label || ""}`, "bz-stick") : "");
  // what pocket money has put in the room: the small things and the gifts on a ledge under Nani's photo, the
  // rest each in its own place on the floor or the wall (the style sheet's, by the thing's id)
  const LEDGE = ["flowers", "gift-nana", "gift-ali", "gift-nani"];
  const own = (r) => `<span class="sh-pic bz-own" data-own="${tools.esc(r.id)}" style="aspect-ratio:${r.box ? r.box.join("/") : "1"}">${r.picture}</span>`;
  const room = m.room || [];
  const onLedge = room.filter((r) => LEDGE.includes(r.id));
  const bought = room.filter((r) => !LEDGE.includes(r.id)).map(own).join("") + (onLedge.length ? `<div class="bz-ledge">${onLedge.map(own).join("")}</div>` : "");
  return `<div class="bz-home" data-light="${tools.esc(m.light)}">
      <div class="bz-block bz-me">${blockLight()}${bought}${m.nani ? `<div class="bz-nani">${m.nani}</div>` : ""}<div class="bz-figure">${m.figure}</div></div>
      <div class="bz-block bz-go"><div class="bz-door-box">${t.door.shown ? tools.thing("door", `${t.door.picture}${m.bell || ""}`, "bz-door") : ""}</div><div class="bz-door-foot">${m.dots || ""}</div></div>
      <div class="bz-block bz-more">${["map", "shelf", "words", "mirror"].map(stick).join("")}</div>
    </div>`;
}

export const layouts = { home, map };
