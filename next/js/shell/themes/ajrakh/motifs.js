/*
 * Ajrakh Night: the block-print motifs. Simple geometry of this look's own (stars, diamonds, dots, borders),
 * drawn from numbers, so the same few shapes repeat across the town, the home band, the covers and the frames.
 */
import { ink, n, el, g, rect, circle, path, poly, uid } from "./ink.js";

/** An eight-point star as one outline: `r` to the points, `inner` (a share of r) to the notches. */
export function star(cx, cy, r, o = {}, inner = 0.56, points = 8) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    pts.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  return poly(pts, o);
}

/** A diamond. */
export const diamond = (cx, cy, rx, ry, o = {}) => poly([cx, cy - ry, cx + rx, cy, cx, cy + ry, cx - rx, cy], o);

/** A ring of small dots. */
export function ring(cx, cy, r, count, size, o = {}) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (o.turn || 0);
    out += circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, size, { fill: o.fill || ink.line });
  }
  return out;
}

/** A four-point spark: the small star of the printed night sky. */
export const spark = (cx, cy, r, o = {}) => star(cx, cy, r, o, 0.34, 4);

/**
 * The medallion of an empty print-block: a star in a ring of dots, with a small dot in each corner.
 * `kind` turns the same block into one of three cousins so a cloth of them does not look stamped by a machine.
 */
export function medallion(cx, cy, r, kind = 0, colour = ink.line) {
  const line = { fill: "none", stroke: colour, "stroke-width": 1.2 };
  if (kind === 1)
    return g(
      {},
      diamond(cx, cy, r, r, line),
      diamond(cx, cy, r * 0.56, r * 0.56, line),
      circle(cx, cy, r * 0.16, { fill: colour }),
      ring(cx, cy, r * 1.32, 4, 1.3, { fill: colour, turn: Math.PI / 4 })
    );
  if (kind === 2)
    return g(
      {},
      circle(cx, cy, r, line),
      star(cx, cy, r * 0.7, line, 0.42, 4),
      star(cx, cy, r * 0.44, { ...line, transform: `rotate(45 ${n(cx)} ${n(cy)})` }, 0.42, 4),
      ring(cx, cy, r * 1.34, 8, 1.1, { fill: colour, turn: Math.PI / 8 })
    );
  return g({}, star(cx, cy, r, line), circle(cx, cy, r * 0.26, line), ring(cx, cy, r * 1.36, 8, 1.2, { fill: colour, turn: Math.PI / 8 }));
}

/** A sawtooth edge: the printed border of the cloth. Teeth point down from y, or up when `up` is set. */
export function teeth(x, y, w, tooth, depth, o = {}, up = false) {
  const count = Math.max(1, Math.round(w / tooth));
  const step = w / count;
  let d = `M${n(x)} ${n(y)}`;
  for (let i = 0; i < count; i++) d += `l${n(step / 2)} ${n(up ? -depth : depth)}l${n(step / 2)} ${n(up ? depth : -depth)}`;
  return path(d + "z", o);
}

/** Rows of small scallops: water, printed. */
export function waves(x, y, w, h, o = {}) {
  const r = o.r || 7;
  const rowGap = o.rowGap || 8;
  let d = "";
  let row = 0;
  for (let yy = y; yy <= y + h + 0.01; yy += rowGap, row++) {
    const shift = row % 2 ? r : 0;
    const count = Math.ceil((w + shift) / (r * 2));
    d += `M${n(x - shift)} ${n(yy)}`;
    for (let i = 0; i < count; i++) d += `q${n(r)} ${n(-r * 0.9)} ${n(r * 2)} 0`;
  }
  return path(d, { fill: "none", stroke: o.stroke || ink.line, "stroke-width": o.width || 1.2, "stroke-linecap": "round", opacity: o.opacity });
}

/**
 * The star repeat as a fill: an eight-point star in a grid of small circles.
 * Returns the definition and the fill to use. The name is fresh each time so two pictures on a page never share one.
 */
export function starRepeat({ size = 28, colour = ink.line, opacity = 1 } = {}) {
  const id = uid("ajp");
  const h = size / 2;
  const tile =
    star(h, h, size * 0.2, { fill: "none", stroke: colour, "stroke-width": 1 }) +
    circle(0, 0, 1.3, { fill: colour }) +
    circle(size, 0, 1.3, { fill: colour }) +
    circle(0, size, 1.3, { fill: colour }) +
    circle(size, size, 1.3, { fill: colour }) +
    circle(h, 0, 0.8, { fill: colour }) +
    circle(0, h, 0.8, { fill: colour }) +
    circle(h, size, 0.8, { fill: colour }) +
    circle(size, h, 0.8, { fill: colour });
  return {
    defs: el("pattern", { id, width: size, height: size, patternUnits: "userSpaceOnUse" }, g({ opacity }, tile)),
    fill: `url(#${id})`,
  };
}

/** A band of print between two hairlines: diamonds and dots in turn. Used under the home tiles and on covers. */
export function band(x, y, w, h, o = {}) {
  const colour = o.colour || ink.line;
  const step = h * 1.5;
  const count = Math.max(1, Math.floor(w / step));
  const pitch = w / count;
  const cy = y + h / 2;
  let out = rect(x, y, w, h, { fill: o.fill || "none" });
  out += path(`M${n(x)} ${n(y)}h${n(w)}M${n(x)} ${n(y + h)}h${n(w)}`, { stroke: colour, "stroke-width": 1, fill: "none" });
  for (let i = 0; i < count; i++) {
    const cx = x + pitch * (i + 0.5);
    out += diamond(cx, cy, h * 0.3, h * 0.3, { fill: "none", stroke: colour, "stroke-width": 1 });
    out += circle(cx, cy, h * 0.07, { fill: o.light && i === o.light.at ? ink.gold : colour });
    if (i < count - 1) out += circle(cx + pitch / 2, cy, h * 0.08, { fill: colour });
  }
  return out;
}

/** The moon in its print roundel: the one light of a night sky. */
export function moon(cx, cy, r, o = {}) {
  return g(
    {},
    circle(cx, cy, r * 1.55, { fill: "none", stroke: ink.line, "stroke-width": 1 }),
    ring(cx, cy, r * 1.55, 16, Math.min(1.8, r * 0.04 + 0.6), { fill: ink.mid }),
    circle(cx, cy, r, { fill: o.fill || ink.gold }),
    circle(cx + r * 0.38, cy - r * 0.2, r * 0.82, { fill: o.sky || ink.night })
  );
}

/** A handful of sparks and dots scattered in a box, the same each time for the same seed. */
export function scatter(x, y, w, h, count, seed = 7, colour = ink.mid) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) % 10000) / 10000;
  let out = "";
  for (let i = 0; i < count; i++) {
    const cx = x + rnd() * w;
    const cy = y + rnd() * h;
    out += i % 3 === 0 ? spark(cx, cy, 2.6 + rnd() * 1.6, { fill: colour }) : circle(cx, cy, 0.9 + rnd() * 0.5, { fill: colour });
  }
  return out;
}
