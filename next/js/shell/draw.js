/*
 * Pictures by id. Every picture the shell draws in code is asked for by its id on the shell's art list
 * (data/shell/art.json), never by a drawing function's name, so a later art run can replace any id without a change to a
 * screen: the same rule as the game's art (js/shared/art.js), for pictures that are drawn, not loaded.
 *
 * A theme may bring its own drawing for an id (js/shell/themes.js); an id it leaves out is the base drawing in the
 * theme's palette. Whoever draws it, the picture goes in the box the list gives that id.
 *
 *   const draw = createDraw({ list, base, themes })     list: data/shell/art.json; base: { id: (o, tools) => markup }
 *   draw(id, o?) -> one picture as page markup          o: what that id takes (the list says)
 *   draw.has(id) -> boolean                             draw.box(id) -> [w, h]         draw.ids() -> every id
 *   pic(markup, cls?) -> a holder for a picture, as page markup (class sh-pic), sized by the style sheet
 */
import { ink } from "./art/pen.js";

const FIT = { cover: "xMidYMid slice", stretch: "none" };

export function createDraw({ list, base, themes }) {
  const pictures = list.pictures;
  function draw(id, o = {}) {
    const meta = pictures[id];
    const mine = base[id];
    if (!meta || !mine) throw new Error(`draw: "${id}" is not on the shell's art list`);
    const tools = { base: (again = o) => mine(again, tools), ink, look: themes.character() };
    // (a fixed picture is never a theme's: the player's figure, whose shapes are data)
    const own = meta.fixed ? null : themes.drawings()[id];
    const inside = own ? own(o, tools) : mine(o, tools);
    const [w, h] = meta.box;
    const fit = FIT[meta.fit] ? ` preserveAspectRatio="${FIT[meta.fit]}"` : "";
    return `<svg class="sh-art sh-k-${meta.kind}" viewBox="0 0 ${w} ${h}"${fit} data-art="${id}" aria-hidden="true" focusable="false">${inside}</svg>`;
  }
  draw.has = (id) => !!(pictures[id] && base[id]);
  draw.box = (id) => pictures[id].box;
  draw.ids = () => Object.keys(pictures);
  return draw;
}

export const pic = (markup, cls = "") => `<span class="sh-pic${cls ? ` ${cls}` : ""}">${markup}</span>`;
