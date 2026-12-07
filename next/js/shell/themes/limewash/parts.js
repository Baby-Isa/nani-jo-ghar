/*
 * Limewash Morning, the small parts every picture is built from: the palette, the colour sums, the one tilted view
 * (seen from the front and a little above, light from the upper left) and the reusable pieces (a wall with its roof,
 * a window, a door, an awning, a tree). Every part is a function that returns vector markup as text; nothing here
 * touches the page. The rule of the look: no outline, each thing in three flat values (light, base, shade) and one
 * soft shadow on the ground.
 */

/** Numbers in markup keep one decimal place: a town of long decimals would be twice the size for nothing. */
export const n = (v) => +(+v).toFixed(1);

const parse = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hexOf = (rgb) => "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

/** One colour moved a share of the way to another. */
export const mix = (a, b, t) => {
  const [p, q] = [parse(a), parse(b)];
  return hexOf(p.map((v, i) => v + (q[i] - v) * t));
};
/** Lighter and darker stay warm: light leans to sunlit cream, shade to walnut, never to grey. */
export const lit = (h, t = 0.3) => mix(h, "#FFF6E2", t);
export const dim = (h, t = 0.17) => mix(h, "#4B3317", t);
/** A colour with most of its colour taken out (for a place not yet open). */
export const greyed = (h, keep = 0.3) => {
  const [r, g, b] = parse(h);
  const y = 0.3 * r + 0.59 * g + 0.11 * b;
  return hexOf([r, g, b].map((v) => y + (v - y) * keep));
};

/** The look's colours by name. The first four rows are the game's own (page, wall, cabinets, tap, word colour). */
export const COLOURS = {
  page: "#F3E7D3", card: "#FFFDF8", ink: "#2A2522", quiet: "#6B5E55",
  wall: "#F1E1C9", lime: "#F8EFDD", stone: "#E7DAC2", marble: "#F4F0E8",
  sage: "#9CA78A", sageDeep: "#5F6F52", sageDark: "#3F5239", sagePale: "#E4ECDD",
  maroon: "#7D2234", brass: "#C9962E", walnut: "#6B4630", walnutDark: "#3A281C",
  terra: "#BF6F47", clay: "#D9A27C", indigo: "#3B4A7E", slate: "#7E8FAE", marigold: "#E3A63F", butter: "#F3DDA0",
  rose: "#D4A5A5", teal: "#4F8C8C", barn: "#A9573A", hay: "#E3C375", white: "#FBF8F0",
  grass: "#CDD6B4", meadow: "#BCC9A0", leaf: "#84996B", leafDeep: "#62794F", olive: "#A3B383", crop: "#D9CF9A",
  sand: "#EDDCB6", sea: "#9CC8C6", seaDeep: "#7DB3B5", foam: "#F3FAF4", sky: "#DDEBE6", hill: "#C3D2BC",
  road: "#F2E7D0", roadEdge: "#DFCFAE", glass: "#B6CBCB", glassDark: "#6F8A8C", glow: "#F6D27A", night: "#2B3350",
  skin: "#C49A78", cloth: "#EDE3D0", tea: "#B77A45", steel: "#B5BCBD",
};

/**
 * The palette a picture draws with: every named colour as three values { l, b, s }. A place not yet open is drawn
 * with the same shapes through a paler palette (its own colours, mostly washed out and laid toward the ground's
 * cream), so the town reads whole from the first day and colours in as places open.
 */
export function palette(pale = false) {
  const tone = pale ? (h) => mix(greyed(h, 0.72), "#F3EDDA", 0.6) : (h) => h;
  const K = { pale, tone, shadow: pale ? 0.05 : 0.15 };
  for (const [name, h] of Object.entries(COLOURS)) K[name] = { l: tone(lit(h)), b: tone(h), s: tone(dim(h)), d: tone(dim(h, 0.36)) };
  return K;
}

// ---------- markup ----------

const at = (list) => list.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L");
/**
 * A shape that is drawn as a line is marked as one (class ln): the shell's style sheet gives every other shape the
 * theme's outline, which in this look is none, and would take a line's own stroke away with it.
 */
const mark = (more) => (more.includes("stroke=") ? `${more} class="ln"` : more);
/** A closed flat shape through the points given. */
export const poly = (list, fill, more = "") => `<path d="M${at(list)}z" fill="${fill}"${mark(more)}/>`;
export const rect = (x, y, w, h, fill, rx = 0, more = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ""} fill="${fill}"${mark(more)}/>`;
export const circ = (cx, cy, r, fill, more = "") => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${mark(more)}/>`;
export const ell = (cx, cy, rx, ry, fill, more = "") => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${mark(more)}/>`;
/** A free path (curves) in one flat fill. */
export const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}"${mark(more)}/>`;
/** A line with round ends: for the few things that are lines (a pole's rope, a kite's string, a fence rail). */
export const line = (x1, y1, x2, y2, stroke, w = 1, more = "") => `<path class="ln" d="M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}" fill="none" stroke="${stroke}" stroke-width="${n(w)}" stroke-linecap="round"${more}/>`;
/** A curved line with round ends and corners. */
export const curve = (d, colour, w, more = "") => `<path class="ln" d="${d}" fill="none" stroke="${colour}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/** A picture kept inside its own box: whatever is drawn past the edge is cut off (a wall, a sky, a floor that runs on). */
export const boxed = (w, h, inner, x = 0, y = 0) => `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${n(w)} ${n(h)}">${inner}</svg>`;
/** A drawing set down somewhere else, at another size. */
export const seat = (inner, x, y, k = 1, more = "") => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k)})${more}">${inner}</g>`;
export const op = (v) => ` opacity="${v}"`;

// ---------- the tilted view ----------

/** How far a thing's depth carries across and up the picture: the town is seen from the front and above. */
export const DX = 0.4;
export const DY = 0.5;

/** The soft shadow a thing drops on the ground, down and to the right of it. */
export const shadow = (cx, cy, rx, ry, K, k = 1) => ell(cx, cy, rx, ry, "#4B3317", op(n(K.shadow * k)));

/** A flat patch lying on the ground or on a roof: from depth d0 to d1 behind the line y. */
export const plane = (x, y, w, d0, d1, fill, more = "") =>
  poly([[x + d0 * DX, y - d0 * DY], [x + w + d0 * DX, y - d0 * DY], [x + w + d1 * DX, y - d1 * DY], [x + d1 * DX, y - d1 * DY]], fill, more);

/** A plain block: front in the base value, the right side in shade, the top in light. x, y is its front bottom left. */
export function block(x, y, w, h, d, c) {
  const [ax, ay] = [d * DX, d * DY];
  return poly([[x + w, y], [x + w + ax, y - ay], [x + w + ax, y - h - ay], [x + w, y - h]], c.s) + rect(x, y - h, w, h, c.b) + plane(x, y - h, w, 0, d, c.l);
}

/** A flat roof with a low wall round it: the roof's floor sits a little in shade inside the lit rim. */
export function flatRoof(x, y, w, d, c, rim = 3) {
  return plane(x, y, w, 0, d, c.l) + plane(x + rim, y, w - rim * 2, rim * 1.4, d - rim * 1.2, mix(c.b, c.s, 0.45)) + rect(x, y, w, rim, c.l);
}

/**
 * A building with a hipped roof, its ridge along the front: the near slope in the roof's base colour, the left hip
 * lit, the right hip in shade, a lit ridge, and the eave's shade on the wall. (A slope drawn as one leaning sheet
 * reads as a slab; three faces read as a roof.)
 */
export function ridged(x, y, w, h, d, rise, wall, roof, over = 3) {
  const [ax, ay] = [d * DX, d * DY];
  const top = y - h;
  const ridgeY = top - ay / 2 - rise;
  const inset = Math.min(w * 0.22, rise * 1.15);
  const [rl, rr] = [[x + inset + ax / 2, ridgeY], [x + w - inset + ax / 2, ridgeY]];
  const eave = top + 1.5;
  return (
    poly([[x + w, y], [x + w + ax, y - ay], [x + w + ax, top - ay], [x + w, top]], wall.s) +
    rect(x, top, w, h, wall.b) +
    rect(x, top, w, 2.4, wall.s) +
    poly([[x - over, eave], rl, [x - over + ax, eave - ay]], roof.l) +
    poly([[x + w + over, eave], [x + w + over + ax, eave - ay], rr], roof.s) +
    poly([[x - over, eave], [x + w + over, eave], rr, rl], roof.b) +
    poly([rl, rr, [rr[0] - 0.8, ridgeY + 2.2], [rl[0] + 0.8, ridgeY + 2.2]], roof.l) +
    rect(x - over, top + 0.4, w + over * 2, 1.8, roof.s)
  );
}

/** A building whose gable end faces the front (a barn): the lit far slope shows as a sliver, the near slope in base. */
export function gabled(x, y, w, h, d, rise, wall, roof, over = 2.5) {
  const [ax, ay] = [d * DX, d * DY];
  const top = y - h;
  const peak = [x + w / 2, top - rise];
  return (
    poly([[x + w, y], [x + w + ax, y - ay], [x + w + ax, top - ay], [x + w, top]], wall.s) +
    poly([[x - over, top + 1], peak, [peak[0] + ax, peak[1] - ay], [x - over + ax, top + 1 - ay]], roof.l) +
    poly([[x + w + over, top + 1], peak, [peak[0] + ax, peak[1] - ay], [x + w + over + ax, top + 1 - ay]], roof.b) +
    poly([[x, y], [x + w, y], [x + w, top], peak, [x, top]], wall.b) +
    poly([[x - over, top + 1], peak, [x + w + over, top + 1], [x + w + over - 2.6, top + 1], [peak[0], peak[1] + 2.8], [x - over + 2.6, top + 1]], roof.s)
  );
}

/**
 * A window on a front wall: a pale frame, the glass with one slanted light, a sill in shade.
 * shut = shutters either side; arch = a round head; lit = a lamp is on inside.
 */
export function win(x, y, w, h, K, { shut = null, arch = false, lit: on = false, frame = K.white.b, sill = true } = {}) {
  const glass = on ? K.glow.b : K.glass.b;
  const head = arch ? w / 2 : 0.8;
  const pane = arch
    ? path(`M${n(x)} ${n(y + h)} V${n(y + head)} a${n(head)} ${n(head)} 0 0 1 ${n(w)} 0 V${n(y + h)}z`, glass)
    : rect(x, y, w, h, glass, head);
  const outer = arch
    ? path(`M${n(x - 1.2)} ${n(y + h)} V${n(y + head)} a${n(head + 1.2)} ${n(head + 1.2)} 0 0 1 ${n(w + 2.4)} 0 V${n(y + h)}z`, frame)
    : rect(x - 1.2, y - 1.2, w + 2.4, h + 1.2, frame, 1.2);
  const shine = poly([[x + 0.6, y + h * 0.62], [x + 0.6, y + h * 0.32], [x + w * 0.62, y + (arch ? head * 0.5 : 0.6)], [x + w - 0.6, y + (arch ? head * 0.7 : 0.6)]], on ? K.glow.l : K.glass.l, op(0.85));
  const sides = shut ? rect(x - w * 0.42 - 1.6, y, w * 0.42, h, shut.b, 0.6) + rect(x + w + 1.6, y, w * 0.42, h, shut.s, 0.6) : "";
  return sides + outer + pane + shine + (sill ? rect(x - 2, y + h, w + 4, 1.6, K.stone.s, 0.5) : "");
}

/** A door on a front wall: the leaf in two values, a pale surround, a brass knob, a stone step. */
export function door(x, y, w, h, c, K, { arch = true, step = true, pane = false, frame = K.white.b } = {}) {
  const head = arch ? w / 2 : 1;
  const shape = (ix, iw, top, fill, more = "") =>
    arch ? path(`M${n(ix)} ${n(y)} V${n(top + iw / 2)} a${n(iw / 2)} ${n(iw / 2)} 0 0 1 ${n(iw)} 0 V${n(y)}z`, fill, more) : rect(ix, top, iw, y - top, fill, 1, more);
  return (
    shape(x - 1.6, w + 3.2, y - h - 1.6, frame) +
    shape(x, w, y - h, c.b) +
    rect(x + w / 2, y - h + head, w / 2, h - head, c.s) +
    (pane ? rect(x + w * 0.2, y - h + head * 0.9, w * 0.6, h * 0.3, K.glass.b, 0.8) : "") +
    circ(x + w * 0.5 - 1.6, y - h * 0.42, 0.9, K.brass.l) +
    (step ? plane(x - 3, y, w + 6, -3, 0.5, K.stone.l) + rect(x - 3 - 1.2, y + 1.5, w + 6, 1.4, K.stone.s) : "")
  );
}

/**
 * A cloth awning: fixed high at the back, lower at the front, its stripes running front to back, and a
 * little scalloped edge hanging from the front. cols = the stripes' colours in turn.
 */
export function awning(x, y, w, d, drop, cols, K, count = 6) {
  const back = (t) => [x + w * t + d * DX, y - drop - d * DY];
  const front = (t) => [x - 1.5 + (w + 3) * t, y];
  let out = "";
  for (let i = 0; i < count; i++) {
    const [a, b] = [i / count, (i + 1) / count];
    const c = cols[i % cols.length];
    out += poly([front(a), front(b), back(b), back(a)], c.b);
    const [fx, fw] = [front(a)[0], (w + 3) / count];
    out += path(`M${n(fx)} ${n(y)} h${n(fw)} v1.6 a${n(fw / 2)} ${n(fw / 2)} 0 0 1 ${n(-fw)} 0z`, c.s);
  }
  return out;
}

/** A round tree: trunk, crown in three values, its shadow. size = the crown's radius. */
export function tree(x, y, size, K, c = K.leaf) {
  const cy = y - size * 1.55;
  return (
    shadow(x + size * 0.45, y + 0.5, size * 0.95, size * 0.3, K) +
    rect(x - size * 0.12, y - size * 0.8, size * 0.24, size * 0.85, K.walnut.b, size * 0.08) +
    circ(x, cy, size, c.b) +
    path(`M${n(x + size * 0.98)} ${n(cy - size * 0.2)} a${n(size)} ${n(size)} 0 0 1 ${n(-size * 1.75)} ${n(size * 0.83)} a${n(size * 1.25)} ${n(size * 1.25)} 0 0 0 ${n(size * 1.75)} ${n(-size * 0.83)}z`, c.s) +
    ell(x - size * 0.3, cy - size * 0.34, size * 0.52, size * 0.42, c.l)
  );
}

/** A tall, narrow tree, the kind that stands by a gate. */
export function cypress(x, y, size, K) {
  const h = size * 3.4;
  return (
    shadow(x + size * 0.5, y + 0.4, size * 0.9, size * 0.28, K) +
    rect(x - size * 0.1, y - size * 0.5, size * 0.2, size * 0.5, K.walnut.b) +
    path(`M${n(x)} ${n(y - h)} C${n(x + size * 0.85)} ${n(y - h * 0.62)} ${n(x + size * 0.7)} ${n(y - size * 0.35)} ${n(x)} ${n(y - size * 0.3)} C${n(x - size * 0.7)} ${n(y - size * 0.35)} ${n(x - size * 0.85)} ${n(y - h * 0.62)} ${n(x)} ${n(y - h)}z`, K.leafDeep.b) +
    path(`M${n(x)} ${n(y - h)} C${n(x + size * 0.85)} ${n(y - h * 0.62)} ${n(x + size * 0.7)} ${n(y - size * 0.35)} ${n(x)} ${n(y - size * 0.3)} C${n(x + size * 0.25)} ${n(y - h * 0.4)} ${n(x + size * 0.2)} ${n(y - h * 0.7)} ${n(x)} ${n(y - h)}z`, K.leafDeep.s)
  );
}

/** A palm for the shore: a leaning trunk and six fronds. */
export function palm(x, y, size, K) {
  const [tx, ty] = [x + size * 0.5, y - size * 2.6];
  const frond = (deg, len, c) => {
    const r = (deg * Math.PI) / 180;
    const [ex, ey] = [tx + Math.cos(r) * len, ty + Math.sin(r) * len * 0.72];
    const [mx, my] = [(tx + ex) / 2, (ty + ey) / 2 - len * 0.34];
    return path(`M${n(tx)} ${n(ty)} Q${n(mx)} ${n(my)} ${n(ex)} ${n(ey)} Q${n(mx)} ${n(my + len * 0.3)} ${n(tx)} ${n(ty)}z`, c);
  };
  return (
    shadow(x + size * 0.7, y + 0.4, size * 1.1, size * 0.26, K) +
    path(`M${n(x - size * 0.16)} ${n(y)} Q${n(x - size * 0.1)} ${n(y - size * 1.5)} ${n(tx - size * 0.1)} ${n(ty)} h${n(size * 0.22)} Q${n(x + size * 0.2)} ${n(y - size * 1.4)} ${n(x + size * 0.18)} ${n(y)}z`, K.walnut.l) +
    frond(200, size * 1.5, K.leafDeep.b) + frond(-20, size * 1.5, K.leafDeep.s) + frond(160, size * 1.3, K.leaf.b) +
    frond(20, size * 1.35, K.leafDeep.b) + frond(235, size * 1.1, K.leaf.l) + frond(-55, size * 1.15, K.leaf.b)
  );
}

/** A low round bush. */
export const bush = (x, y, size, K, c = K.leaf) =>
  shadow(x + size * 0.3, y + 0.3, size * 1.05, size * 0.3, K) + ell(x, y - size * 0.55, size, size * 0.68, c.b) + ell(x - size * 0.28, y - size * 0.75, size * 0.5, size * 0.34, c.l);

/** A plant in a clay pot, for a doorstep. */
export const pot = (x, y, size, K, flower = null) =>
  ell(x - size * 0.1, y - size * 1.5, size * 0.85, size * 0.75, K.leaf.b) +
  ell(x - size * 0.35, y - size * 1.7, size * 0.4, size * 0.36, K.leaf.l) +
  (flower ? circ(x + size * 0.3, y - size * 1.7, size * 0.22, flower.b) + circ(x - size * 0.45, y - size * 1.3, size * 0.2, flower.l) : "") +
  poly([[x - size * 0.55, y - size], [x + size * 0.55, y - size], [x + size * 0.4, y], [x - size * 0.4, y]], K.terra.b) +
  poly([[x + size * 0.1, y - size], [x + size * 0.55, y - size], [x + size * 0.4, y], [x + size * 0.1, y]], K.terra.s);

/** A bench seen from the front: a seat, a back, two legs. */
export const bench = (x, y, w, K, c = K.walnut) =>
  rect(x, y - 7.5, w, 2.2, c.b, 0.6) + rect(x, y - 4.2, w, 1.8, c.l, 0.6) + rect(x + 1, y - 2.6, 1.4, 2.6, c.s) + rect(x + w - 2.4, y - 2.6, 1.4, 2.6, c.s);

/** A run of fence along the front of a field: posts and two rails. */
export function fence(x, y, w, K, gap = 7) {
  let out = line(x, y - 4.6, x + w, y - 4.6, K.walnut.l, 1.1) + line(x, y - 2.2, x + w, y - 2.2, K.walnut.l, 1.1);
  for (let px = x; px <= x + w + 0.1; px += gap) out += rect(px - 0.8, y - 6.4, 1.6, 6.4, K.walnut.b, 0.5);
  return out;
}

/** A round sign on a wall or a bracket: a brass disc with a small picture set in it (never a word). */
export const sign = (cx, cy, r, K, mark = "") => circ(cx + 0.5, cy + 0.6, r, K.walnut.s, op(0.3)) + circ(cx, cy, r, K.brass.b) + circ(cx, cy, r - 1, K.card.b) + mark;

/** A star of eight points, the tile pattern stamped on the brass coin and printed on cloth. */
export function star(cx, cy, r, fill, more = "") {
  const list = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const k = i % 2 ? r * 0.62 : r;
    list.push([cx + Math.sin(a) * k, cy - Math.cos(a) * k]);
  }
  return poly(list, fill, more);
}
