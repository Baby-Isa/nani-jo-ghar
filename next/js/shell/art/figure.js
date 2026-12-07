/*
 * The player's figure: one parametric drawing, front view, made from data alone. Its shapes are data/shell/figure.json,
 * its pieces and colours data/shell/wardrobe.json, the look a player's own; so the mirror and the stall are data too, and
 * a new piece is a new entry, never a change here. A theme never changes these shapes: it chooses how they are rendered.
 *
 *   figureDrawings({ W, F }) -> { "figure", "figure.face", "figure.piece" }     drawings for the shell's art list
 *       figure        o: { look, face?: "neutral" | "happy" | "blink" }      the whole figure
 *       figure.face   o: { look, face? }                                     the same, head and shoulders
 *       figure.piece  o: { look, piece }                                     one piece (or one hair) by itself, for a tile
 *
 * How a theme renders it (the theme's `character`, js/shell/themes.js):
 *   shade        0 to 0.3: the side away from the light (the right) that much darker
 *   blush        a soft cheek tint
 *   line         an outline's width in the sheet's units (the sheet is 1000 tall); 0: none
 *   lineColour   its colour
 *   around       true: one outline round the whole silhouette; false: round every shape
 *   shadow       "soft": an ellipse at the feet; "hard": the silhouette again, offset down and right; "none"
 *
 * Back to front: hair behind; a hood or a bag behind; the body (drawn dressed); bottom; shoes; top; layer; hands; what
 * is worn on the body; then the head, its face, the hair in front, a covering, what is worn on the face.
 */
import { worn, colours, whole, darker } from "../character.rules.js";

const RENDER = { shade: 0.12, blush: true, line: 0, lineColour: "#2A2522", around: false, shadow: "soft" };
const FLIP = `transform="translate(440 0) scale(-1 1)"`;
let made = 0; // (each figure on the page needs its own names for its clip and its shade)

/** One part as markup. paint(role) gives its colour; bare: the shape alone, for a clip or a silhouette. */
function part(p, F, paint, { bare = null, stroke = "" } = {}) {
  const geo = p.c
    ? `<ellipse cx="${p.c[0]}" cy="${p.c[1]}" rx="${p.c[2]}" ry="${p.c[3]}"`
    : `<path d="${p.u ? F.shapes[p.u] : p.d}${p.hole ? F.shapes[p.hole] : ""}"${p.eo ? ' fill-rule="evenodd" clip-rule="evenodd"' : ""}`;
  const round = "stroke-linecap:round;stroke-linejoin:round";
  let style;
  if (bare) style = p.l ? `fill:none;stroke:${bare.colour};stroke-width:${p.w + bare.grow};${round}` : `fill:${bare.colour};stroke:${bare.colour};stroke-width:${bare.grow};${round}`;
  else if (p.l) style = `fill:none;stroke:${paint(p.l)};stroke-width:${p.w};${round}${p.dash ? `;stroke-dasharray:${p.dash}` : ""}`;
  else style = `fill:${paint(p.f)}${stroke}`;
  const el = `${geo} style="${style}"${!bare && p.o != null ? ` opacity="${p.o}"` : ""}/>`;
  return p.m ? `${el}<g ${FLIP}>${el}</g>` : el;
}

function build({ look: given, face = "neutral", only = null }, theme, { W, F }) {
  const R = { ...RENDER, ...theme };
  const look = whole(given, W);
  const on = worn(look, W, F);
  const [skin, skin2] = W.skin.tones[look.skin];
  const hair = W.hairColours[look.hairColour];
  // (a second hair tone for partings and plaits: lighter on the darkest hair, where a darker line would not show)
  const hair2 = look.hairColour < 2 ? "#4A3F3A" : darker(hair, 0.3);
  const paintIn = (slot) => {
    const c = colours(look, slot, W, F);
    return (role) => ({ skin, skin2, hair, hair2, ...c })[role] || role;
  };
  const stroke = R.line && !R.around ? `;stroke:${R.lineColour};stroke-width:${R.line};stroke-linejoin:round` : "";

  // every layer as [slot, parts], body then head, back to front
  const P = (id) => (id && F.pieces[id]) || {};
  const H = (on.hair && F.hair[on.hair]) || {};
  const onHead = (id) => P(id).on === "head";
  const bodyBack = [["top", P(on.top).back], ["extra", onHead(on.extra) ? null : P(on.extra).back]];
  const headBack = [["hair", H.back], ["cover", P(on.cover).back]];
  const body = [
    ["body", F.body.skin.slice(0, 2)], ["body", F.body.clothes], ["bottom", P(on.bottom).front], ["body", F.body.feet], ["shoes", P(on.shoes).front],
    ["top", P(on.top).front], ["layer", P(on.layer).front], ["body", F.body.hands], ["extra", onHead(on.extra) ? null : P(on.extra).front],
  ];
  const head = [
    ["body", F.body.skin.slice(2)], ["face", F.faces.nose], ["face", R.blush ? F.faces.cheeks : null], ["face", F.faces.brows],
    ["face", face === "blink" ? F.faces.blink : F.faces.eyes], ["face", face === "happy" ? F.faces.happy : F.faces.neutral],
    ["hair", H.front], ["cover", P(on.cover).front], ["extra", onHead(on.extra) ? P(on.extra).front : null],
  ];
  const shown = (layers) => layers.filter(([slot, parts]) => parts && (!only || only === slot));
  const drawn = (layers) => shown(layers).map(([slot, parts]) => parts.map((p) => part(p, F, paintIn(slot === "face" || slot === "hair" ? "body" : slot), { stroke })).join("")).join("");
  const bare = (layers, how) => shown(layers).filter(([slot]) => slot !== "face").map(([, parts]) => parts.map((p) => part(p, F, null, { bare: how })).join("")).join("");

  const k = F.builds[look.build];
  const [nx, ny] = F.neck;
  const headAt = `transform="translate(${nx} ${ny}) scale(${k}) translate(${-nx} ${-ny})"`;
  const all = (how) => `<g ${headAt}>${bare(headBack, how)}</g>${bare(bodyBack, how)}${bare(body, how)}<g ${headAt}>${bare(head, how)}</g>`;

  const id = `sh-fig-${++made}`;
  let out = "";
  if (!only) {
    if (R.shadow === "soft") out += `<ellipse class="soft" cx="220" cy="968" rx="130" ry="15" style="fill:var(--sh-art-shade)"/>`;
    if (R.shadow === "hard") out += `<g transform="translate(14 12)">${all({ colour: R.lineColour, grow: R.around ? R.line * 2 : 0 })}</g>`;
    if (R.line && R.around) out += all({ colour: R.lineColour, grow: R.line * 2 });
  }
  out += `<g ${headAt}>${drawn(headBack)}</g>${drawn(bodyBack)}${drawn(body)}<g ${headAt}>${drawn(head)}</g>`;
  if (R.shade > 0 && !only) {
    out += `<defs><clipPath id="${id}c">${all({ colour: "#000", grow: 0 })}</clipPath><linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="0"><stop offset=".5" stop-color="#2A1E0E" stop-opacity="0"/><stop offset=".62" stop-color="#2A1E0E" stop-opacity="${R.shade * 1.6}"/></linearGradient></defs>`;
    out += `<rect class="soft" x="0" y="0" width="440" height="1000" clip-path="url(#${id}c)" style="fill:url(#${id}g)"/>`;
  }
  return { markup: out, look, k };
}

/** A picture cut to its own 240 by 240 box, however large the room the page gives it. */
const boxed = (markup) => `<svg x="0" y="0" width="240" height="240" viewBox="0 0 240 240" overflow="hidden">${markup}</svg>`;

/** Where one slot's piece sits on the sheet, as the box a tile shows: [x, y, size]. */
const CROP = { hair: [60, -40, 320], cover: [50, -40, 340], top: [20, 170, 400], layer: [20, 170, 400], bottom: [-20, 470, 480], shoes: [110, 850, 220], extra: [40, 60, 360] };

export function figureDrawings({ W, F }) {
  const slotOf = (id) => (F.hair[id] ? "hair" : (W.pieces.find((p) => p.id === id) || {}).slot);
  return {
    figure: (o, tools) => build(o, tools.look, { W, F }).markup,
    "figure.face": (o, tools) => {
      const { markup, k } = build(o, { ...tools.look, shadow: "none" }, { W, F });
      // (head and shoulders, whatever the build: the head fills the same share of the box)
      const s = 0.84 / k;
      return boxed(`<g transform="translate(120 132) scale(${s}) translate(-220 -150)">${markup}</g>`);
    },
    "figure.piece": (o, tools) => {
      const slot = slotOf(o.piece);
      if (!slot) return "";
      const look = { ...whole(o.look, W), build: "mid", cover: null, layer: null, extra: null, [slot]: o.piece };
      const wearer = slot === "hair" || slot === "cover" || slot === "extra";
      // (hair, a covering and what is worn on the face are shown on a head; clothes by themselves over a faint body)
      const { markup } = build({ look, only: wearer ? null : slot }, { ...tools.look, shadow: "none", shade: 0 }, { W, F });
      const [x, y, size] = CROP[slot];
      const ghost = wearer ? "" : `<g opacity=".18">${build({ look, only: "body" }, { shadow: "none", shade: 0, line: 0, blush: false }, { W, F }).markup}</g>`;
      return boxed(`<g transform="scale(${240 / size}) translate(${-x} ${-y})">${ghost}${markup}</g>`);
    },
  };
}
