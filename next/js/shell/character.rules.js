/*
 * The player's look, without a screen: what a look is, what is worn where, which colours each piece takes, what a player
 * has to choose from. The pieces, colourways, skin tones and ready-made look-alikes are data (data/shell/wardrobe.json);
 * the shapes are data too (data/shell/figure.json), drawn by js/shell/art/figure.js.
 *
 * A look: { build, skin, hair, hairColour, cover, top, layer, bottom, shoes, extra, way, ways: { [slot]: colourway id } }
 * (a slot may be null: nothing worn there; the body itself is always dressed). way is the whole outfit's colourway; a
 * slot recoloured on its own keeps its choice in ways.
 *
 *   SLOTS                                the slots in the order the mirror shows them
 *   lookOf(alike, W) -> look             a whole look from a ready-made look-alike (or from nothing: the plain start)
 *   whole(look, W) -> look               every part present and known to the wardrobe: an older or damaged look still draws
 *   worn(look, W, F) -> { cover, top, layer, bottom, shoes, extra, hair }     what is really drawn: a piece that fills
 *       two slots takes both; a covering that hides the hair leaves none
 *   colours(look, slot, W, F) -> { main, second, accent, neutral, match }     the colourway a slot's piece is drawn in,
 *       read through that slot's roles; match: the top's own main colour
 *   has(player, thing) -> boolean        a piece or a colourway is the player's: it has no price, or it was bought
 *   choices(player, slot, W) -> the pieces (or hair) a player may wear in a slot: only what they have
 *   wear(look, slot, id) -> look         id null: nothing there
 *   dye(look, slot, wayId) -> look       one slot in a colourway; slot null: the whole outfit
 *   shuffled(look, player, W, picks) -> look     a random outfit from what the player has; picks: numbers from 0 to 1
 *   darker(hex, share) -> hex            a colour mixed towards black
 */
export const SLOTS = ["skin", "hair", "cover", "top", "layer", "bottom", "shoes", "extra", "colour"];
const WORN = ["cover", "top", "layer", "bottom", "shoes", "extra"];
const BARE = ["cover", "layer", "extra"]; // slots that may hold nothing

const piece = (W, id) => W.pieces.find((p) => p.id === id) || null;
const firstFree = (W, slot) => (W.pieces.find((p) => p.slot === slot && !p.price) || { id: null }).id;

export function whole(look, W) {
  const o = look && typeof look === "object" ? look : {};
  const known = (slot) => (piece(W, o[slot]) && piece(W, o[slot]).slot === slot ? o[slot] : null);
  const way = W.colourways.some((c) => c.id === o.way) ? o.way : W.colourways[0].id;
  const ways = Object.fromEntries(Object.entries(o.ways || {}).filter(([slot, id]) => WORN.includes(slot) && W.colourways.some((c) => c.id === id)));
  return {
    build: ["small", "mid", "tall"].includes(o.build) ? o.build : "mid",
    skin: Number.isInteger(o.skin) && W.skin.tones[o.skin] ? o.skin : W.skin.default,
    hair: W.hair.some((h) => h.id === o.hair) ? o.hair : W.hair[0].id,
    hairColour: Number.isInteger(o.hairColour) && W.hairColours[o.hairColour] ? o.hairColour : 0,
    cover: known("cover"),
    top: known("top") || firstFree(W, "top"),
    layer: known("layer"),
    bottom: known("bottom") || firstFree(W, "bottom"),
    shoes: known("shoes") || firstFree(W, "shoes"),
    extra: known("extra"),
    way,
    ways,
  };
}

export const lookOf = (alike, W) => whole({ ...alike }, W);

export function worn(look, W, F) {
  const out = Object.fromEntries(WORN.map((slot) => [slot, look[slot]]));
  // a full-length piece is worn alone: it takes the top's place too
  const fills = (out.bottom && F.pieces[out.bottom] && F.pieces[out.bottom].fills) || [];
  if (fills.includes("top")) out.top = null;
  const cover = out.cover && F.pieces[out.cover];
  out.hair = cover && cover.hides === "hair" ? null : look.hair;
  return out;
}

const wayOf = (look, slot, W) => W.colourways.find((c) => c.id === (look.ways[slot] || look.way)) || W.colourways[0];

export function colours(look, slot, W, F) {
  const way = wayOf(look, slot, W);
  const roles = F.roles[slot] || {};
  const read = (role) => way[roles[role] || role];
  return { main: read("main"), second: read("second"), accent: read("accent"), neutral: read("neutral"), match: wayOf(look, "top", W).main };
}

export const has = (player, thing) => !thing.price || (player.owned || []).includes(thing.id);

export function choices(player, slot, W) {
  if (slot === "hair") return W.hair;
  return W.pieces.filter((p) => p.slot === slot && has(player, p));
}

export const wear = (look, slot, id) => (id == null && !BARE.includes(slot) ? look : { ...look, [slot]: id });

export const dye = (look, slot, wayId) => (slot ? { ...look, ways: { ...look.ways, [slot]: wayId } } : { ...look, way: wayId, ways: {} });

export function shuffled(look, player, W, picks) {
  let n = 0;
  const pick = (list) => list[Math.min(list.length - 1, Math.floor((picks[n++ % picks.length] || 0) * list.length))];
  const next = { ...look, ways: {} };
  for (const slot of WORN) {
    const mine = choices(player, slot, W).map((p) => p.id);
    // (a slot that may be bare is bare about half the time)
    next[slot] = pick(BARE.includes(slot) ? mine.concat(mine.map(() => null)) : mine);
  }
  next.way = pick(W.colourways.filter((c) => has(player, { id: `way-${c.id}`, price: c.price }))).id;
  return next;
}

export function darker(hex, share) {
  const n = parseInt(String(hex).replace("#", ""), 16);
  if (!/^#[0-9a-f]{6}$/i.test(hex) || Number.isNaN(n)) return hex;
  const mix = (v) => Math.round(v * (1 - share));
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => mix(v).toString(16).padStart(2, "0")).join("")}`;
}
