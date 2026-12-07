/*
 * Bazaar Poster: the small parts every picture of this look is cut from.
 *
 * The look is paper-cut: flat shapes in a held palette, one ink outline of one weight round each, and one
 * hard copy of the shape set down and to the right as its cut shadow. Nothing here knows about a screen:
 * each helper takes numbers and gives back a piece of vector markup as text, so a picture is a pure
 * function of its options and can be drawn the same anywhere.
 *
 * No picture carries an id attribute, a pattern or a clip: two copies of one picture on a page can then
 * never answer for each other, and a hidden copy cannot blank a shown one.
 *
 * This look draws its own outlines (one weight round a whole sticker, a finer one for a detail, none on a dot);
 * the shell's one-weight outline reaches only the base drawings this look has not redrawn.
 */

/** The look's palette. Six colours and ink; `deep` is marigold's own shade (the ground's dots, tea in a glass). */
export const C = {
  marigold: "#F4B62E",
  deep: "#DE9A12",
  cream: "#FFF4DF",
  ink: "#1E1410",
  red: "#C2301C",
  indigo: "#22306E",
  green: "#1F6B45",
  rose: "#F28FA0",
  // each colour's own shade, only ever printed on that colour (rays on cream, dots on rose, a book's pattern)
  pale: "#FBE6BB",
  blush: "#E97B8E",
  brick: "#A4250F",
  denim: "#34448F",
  fern: "#2C8257",
  // a middle skin tone for the drawn keeper and other nameless small figures
  skin: "#C49A78",
};

/** The outline's weight and the cut shadow's step, in px at the phone's size. */
export const INK = 3;
export const CUT = 4;

const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;

/** A list of x,y pairs as the text a polygon or polyline wants. */
export const pts = (list) => list.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");

export const rect = (x, y, w, h, fill, rx = 0, extra = "") =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${r1(rx)}"` : ""} fill="${fill}"${extra}/>`;
export const circ = (cx, cy, r, fill, extra = "") => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}"${extra}/>`;
export const oval = (cx, cy, rx, ry, fill, extra = "") => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}"${extra}/>`;
export const poly = (list, fill, extra = "") => `<polygon points="${pts(list)}" fill="${fill}"${extra}/>`;
export const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
/** An open line: never filled. */
export const line = (d, extra = "") => `<path d="${d}" fill="none"${extra}/>`;

/** A group moved, turned and scaled; the one way a part is placed in a picture. */
export function at(x, y, inner, { rot = 0, k = 1, extra = "" } = {}) {
  const t = `translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ""}${k !== 1 ? ` scale(${r3(k)})` : ""}`;
  return `<g transform="${t}"${extra}>${inner}</g>`;
}

/** Everything inside takes the look's ink outline; `w` is its weight in the group's own units. */
export const inked = (inner, w = INK, extra = "") =>
  `<g stroke="${C.ink}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"${extra}>${inner}</g>`;
/** Details inside an inked group that must not be outlined (dots, stripes, panes). */
export const bare = (inner) => `<g stroke="none">${inner}</g>`;

/** A whole small picture of this look's own, for an arrangement to set on the page: a scalable box with no size of its own. */
export function pic(w, h, body, { fit = "xMidYMid meet", extra = "" } = {}) {
  return `<svg class="bz-pic" viewBox="0 0 ${r1(w)} ${r1(h)}" preserveAspectRatio="${fit}" focusable="false" aria-hidden="true"${extra}>${body}</svg>`;
}

/**
 * A paper-cut sticker: its body shapes set down once in the shadow colour, a step down and right, and then
 * the body and its details on top. `body` and `detail` are functions of a paint function, so the same
 * drawing serves three ways: in colour, as its own shadow, and pale (every fill the cream of the paper's
 * back, for a place not yet open).
 */
export function sticker({ body, detail = () => "", pale = false, w = INK, cut = CUT, shadow = C.ink }) {
  const paint = pale ? (c) => (c === C.ink ? C.ink : C.cream) : (c) => c;
  const dark = () => shadow;
  const shade = `<g transform="translate(${r1(cut)} ${r1(cut)})" stroke="${shadow}" stroke-width="${r1(w)}" stroke-linejoin="round">${body(dark)}</g>`;
  return shade + inked(body(paint) + detail(paint), w);
}

/** A scalloped lower edge (an awning's hem): a row of half rounds hanging from y between x0 and x1. */
export function scallops(x0, x1, y, n, fill, depth = 0) {
  const step = (x1 - x0) / n;
  const r = step / 2;
  let d = `M${r1(x0)} ${r1(y)}`;
  for (let i = 0; i < n; i++) d += `a${r1(r)} ${r1(depth || r)} 0 0 0 ${r1(step)} 0`;
  return path(d + "z", fill);
}

/** Upright stripes across a four-cornered cloth (an awning seen from the front), every other one in `b`. */
export function stripes(topL, topR, botL, botR, n, a, b) {
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  let out = "";
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    out += poly([lerp(topL, topR, t0), lerp(topL, topR, t1), lerp(botL, botR, t1), lerp(botL, botR, t0)], i % 2 ? b : a);
  }
  return out;
}

/** A cluster of dots in rows, each row shifted half a step: the look's one way to shade a flat ground. */
export function dots(x, y, cols, rows, step, r, fill) {
  let out = "";
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols - (j % 2); i++) out += `<circle cx="${r1(x + i * step + (j % 2) * step * 0.5)}" cy="${r1(y + j * step * 0.86)}" r="${r1(r)}"/>`;
  return `<g fill="${fill}" stroke="none">${out}</g>`;
}

/** A smooth line through points (each bend rounded through the middles of its two sides). */
export function through(points) {
  if (points.length < 3) return `M${pts(points).replace(/ /g, "L")}`;
  let d = `M${r1(points[0][0])} ${r1(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const last = i === points.length - 2;
    const ex = last ? points[i + 1][0] : (x + points[i + 1][0]) / 2;
    const ey = last ? points[i + 1][1] : (y + points[i + 1][1]) / 2;
    d += `Q${r1(x)} ${r1(y)} ${r1(ex)} ${r1(ey)}`;
  }
  return d;
}

/** A round tree: the town's own small green. */
export function tree(x, y, s = 1, fill = C.green) {
  return at(x, y, inked(line("M0 0V-12") + circ(0, -19, 10, fill) + bare(circ(-3, -22, 2.2, C.cream, ` opacity=".55"`)), INK), { k: s });
}

/** A tall tree, for a change of outline beside the round ones. */
export function tallTree(x, y, s = 1, fill = C.green) {
  return at(x, y, inked(line("M0 0V-8") + path("M0 -40C9 -30 9 -12 0 -6C-9 -12 -9 -30 0 -40z", fill)), { k: s });
}

/** A paper cloud: three rounds on a flat foot. */
export function cloud(x, y, s = 1, fill = C.cream) {
  return at(x, y, inked(path("M-26 0a11 11 0 0 1 4 -21a15 15 0 0 1 28 -5a12 12 0 0 1 18 26z", fill)), { k: s });
}

/** A sun: a disc with a ring of cut rays. */
export function sun(x, y, r, fill = C.red, rays = 12) {
  let d = "";
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const p = (ang, rad) => `${r1(Math.cos(ang) * rad)} ${r1(Math.sin(ang) * rad)}`;
    d += `M${p(a - 0.11, r * 1.22)}L${p(a, r * 1.62)}L${p(a + 0.11, r * 1.22)}z`;
  }
  return at(x, y, inked(path(d, fill) + circ(0, 0, r, fill)));
}
