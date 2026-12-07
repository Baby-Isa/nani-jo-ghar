/*
 * Ajrakh Night: the colours and the small drawing helpers every picture of this look shares.
 * A picture here is a string of inline vector markup: flat fills, one hairline, no shading, no shadows.
 * The rule of the look: the world is indigo cloth printed in pale lines, with one marigold light per picture;
 * anything in full colour (the player's figure, things to buy, the painted family) sits on paper cream inside a frame.
 */

/** The palette. The names are this look's own; the style sheet's tokens carry the same values. */
export const ink = {
  deep: "#10152F", // below the page: the sea at night, the inside of a dark window
  night: "#161C3D", // the page
  well: "#1E2650", // a sunk surface, the ground under a place
  indigo: "#262F63", // a raised surface, the sky of an open place
  line: "#3A4580", // the hairline; the quietest print
  mid: "#5665A8", // a place not yet open; second lines inside a picture
  mist: "#A9B2D6", // the outline of an open place; second text
  paper: "#F6F1E7", // text on dark; the cream frame and card
  gold: "#F2B441", // the one marigold light
  madder: "#F58A6E", // the coral second accent
  sage: "#B9CDB0", // done, growing things
  maroon: "#7D2234", // the family's word colour, on paper only
  ground: "#2A2522", // the ink for anything drawn on paper
};

/** A number short enough for markup. */
export const n = (v) => String(Math.round(v * 10) / 10);

let made = 0;
/** A name no other picture on the page uses, for a pattern or a clip that must be pointed at. */
export const uid = (stem = "aj") => `${stem}${(made += 1).toString(36)}`;

/** Attributes from a plain object; empty ones are left out. */
export function at(o) {
  let out = "";
  for (const k in o) if (o[k] !== undefined && o[k] !== null && o[k] !== false && o[k] !== "") out += ` ${k}="${o[k]}"`;
  return out;
}

const SHAPES = new Set(["path", "rect", "circle", "ellipse", "polygon", "line"]);
/**
 * One element as markup. Every shape carries the class "soft": the shell gives its own base drawings one outline for
 * all (a variable), and "soft" is its word for a shape that keeps out of that, so each shape here keeps the line it is given.
 */
export function el(name, o = {}, inner) {
  const a = SHAPES.has(name) ? { ...o, class: o.class ? `soft ${o.class}` : "soft" } : o;
  return inner === undefined ? `<${name}${at(a)}/>` : `<${name}${at(a)}>${inner}</${name}>`;
}
export const g = (o, ...inner) => el("g", o, inner.join(""));
export const rect = (x, y, w, h, o = {}) => el("rect", { x: n(x), y: n(y), width: n(w), height: n(h), ...o });
export const circle = (cx, cy, r, o = {}) => el("circle", { cx: n(cx), cy: n(cy), r: n(r), ...o });
export const ellipse = (cx, cy, rx, ry, o = {}) => el("ellipse", { cx: n(cx), cy: n(cy), rx: n(rx), ry: n(ry), ...o });
export const path = (d, o = {}) => el("path", { d, ...o });
export const lineTo = (x1, y1, x2, y2, o = {}) => el("line", { x1: n(x1), y1: n(y1), x2: n(x2), y2: n(y2), ...o });
export const poly = (pts, o = {}) => el("polygon", { points: pts.map(n).join(" "), ...o });

/** A row of round dots along a line: one element, the way a running stitch or a dotted road is drawn. */
export const dots = (x1, y1, x2, y2, o = {}) =>
  lineTo(x1, y1, x2, y2, { "stroke-linecap": "round", "stroke-dasharray": `0.01 ${o.gap || 6}`, "stroke-width": o.size || 2.4, stroke: o.stroke || ink.line, fill: "none", opacity: o.opacity, class: o.class });

/** The same dots along any path. */
export const dotPath = (d, o = {}) =>
  path(d, { "stroke-linecap": "round", "stroke-dasharray": `0.01 ${o.gap || 6}`, "stroke-width": o.size || 2.4, stroke: o.stroke || ink.line, fill: "none", opacity: o.opacity, class: o.class });

/** A shape's fill and line in one go: the common case of a drawn thing in this look. */
export const inked = (fill, stroke = ink.mist, width = 1.5) => ({ fill, stroke, "stroke-width": width, "stroke-linejoin": "round", "stroke-linecap": "round" });

/**
 * A picture of this look's own, for inside one of its arrangements (the shell wraps the pictures on its art list itself).
 * It scales to its holder, carries no pixel size and points at nothing outside itself.
 */
export function pic(w, h, body, { name = "", fit = "xMidYMid meet", x = 0, y = 0 } = {}) {
  return `<svg viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}" preserveAspectRatio="${fit}" class="aj-pic${name ? ` aj-${name}` : ""}" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** A picture set inside another at a place and a size, cropped to its own box. */
export const inset = (x, y, w, h, vw, vh, body, fit = "xMidYMax slice") =>
  `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${n(vw)} ${n(vh)}" preserveAspectRatio="${fit}" overflow="hidden">${body}</svg>`;


/** A door's paint, from the shell's palette name for it, as this look's own colour (sage where none is bought). */
export const paintOf = (name) => ({ indigo: ink.mid, roof: ink.madder, gold: ink.gold, grass: ink.sage })[name] || ink.sage;
