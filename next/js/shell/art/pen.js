/*
 * The pen every code-drawn picture is made with: flat shapes as markup, coloured from the theme's palette by name
 * ("wall" is the theme's --sh-art-wall), so one base drawing takes any theme's colours. A shape may also take a colour as
 * it is written (a player's own skin or clothes). Outlines are the style sheet's: every shape made here carries the class
 * pen, and a theme switches an outline on for all of them with one variable; a shape that must never have one (a shadow,
 * a light) is drawn soft. A theme's own drawing is not made with this pen, so its strokes are its own.
 *
 *   ink(name) -> a paint          path(d, fill, more?)      rect(x, y, w, h, fill, r?)      circle(cx, cy, r, fill)
 *   oval(cx, cy, rx, ry, fill)    poly(points, fill)        line(d, colour, width, more?)   an open stroke, round ends
 *   soft(shape)                   the same shape with no outline: soft(circle(…))
 *   group(markup, transform?)     at(x, y, scale, markup)   a drawing placed inside another
 */
const RAW = /^(#|rgb|hsl|var\(|none|currentColor|url\()/;
export const ink = (name) => (RAW.test(name) ? name : `var(--sh-art-${name})`);
const n = (v) => Math.round(v * 100) / 100;

export const path = (d, fill, more = "") => `<path class="pen" d="${d}" style="fill:${ink(fill)}"${more ? ` ${more}` : ""}/>`;
export const rect = (x, y, w, h, fill, r = 0) => `<rect class="pen" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ""} style="fill:${ink(fill)}"/>`;
export const circle = (cx, cy, r, fill) => `<circle class="pen" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" style="fill:${ink(fill)}"/>`;
export const oval = (cx, cy, rx, ry, fill) => `<ellipse class="pen" cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" style="fill:${ink(fill)}"/>`;
export const poly = (points, fill) => `<polygon class="pen" points="${points}" style="fill:${ink(fill)}"/>`;
export const line = (d, colour, width, more = "") => `<path class="ln" d="${d}" style="fill:none;stroke:${ink(colour)};stroke-width:${n(width)};stroke-linecap:round;stroke-linejoin:round"${more ? ` ${more}` : ""}/>`;
export const soft = (shape) => (/^<\w+ class="/.test(shape) ? shape.replace(/^(<\w+ class=")/, "$1soft ") : shape.replace(/^<(\w+) /, '<$1 class="soft" '));
/** A shape drawn part see-through. */
export const faint = (shape, opacity) => shape.replace(/\/>$/, ` opacity="${opacity}"/>`);
/** Markup whose "currentColor" parts take a palette colour (the dots of a number on a book). */
export const tinted = (name, markup) => `<g style="color:${ink(name)}">${markup}</g>`;
/** An open stroke in a palette colour with a pattern of dashes (a road's middle, stitches). */
export const dashed = (d, colour, width, dash) => `<path class="ln soft" d="${d}" style="fill:none;stroke:${ink(colour)};stroke-width:${n(width)};stroke-linecap:round;stroke-dasharray:${dash}"/>`;
export const group = (markup, transform = "") => `<g${transform ? ` transform="${transform}"` : ""}>${markup}</g>`;
export const at = (x, y, scale, markup) => group(markup, `translate(${n(x)} ${n(y)}) scale(${n(scale)})`);
