/*
 * The stall, without a screen: what is for sale and which few things are on the shelf now. Only looks, room things,
 * gifts and keepsakes: nothing sold helps in any game, nothing is food, nothing is timed, random or scarce. The shelf is
 * small and changes only when something is bought or a day is finished, never on a clock.
 *
 *   stockOf({ shop, wardrobe, built }) -> [{ id, kind, price, en, piece?, way? }]
 *       everything that can be bought: the shop's own things the shell has built (built: their ids), and the wardrobe's
 *       priced pieces (kind "wearing"; piece: its id). A colourway is the shop's "way-<id>" thing (way: its id).
 *   shelfOf(player, stock, { size }) -> the things on the shelf now, cheapest first
 *       never one the player owns; at most two of a kind; where the purse allows any, at least two it can afford;
 *       which ones turns with what the player has bought and the days they have finished
 *   bought(player, item, { paint }) -> player      what owning a thing changes beyond the purse: a piece is worn at
 *       once, a colourway dyes the outfit, the door's paint is the first of the paints
 */
import { owns, affords } from "./purse.rules.js";
import { wear, dye } from "./character.rules.js";

export function stockOf({ shop, wardrobe, built }) {
  const things = shop.stock.filter((s) => built.includes(s.id)).map((s) => (s.id.startsWith("way-") ? { ...s, way: s.id.slice(4) } : s));
  const pieces = wardrobe.pieces.filter((p) => p.price).map((p) => ({ id: p.id, kind: "wearing", price: p.price, en: p.en, piece: p.id, slot: p.slot }));
  return things.concat(pieces);
}

export function shelfOf(player, stock, { size }) {
  const left = stock.filter((item) => !owns(player, item)).sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
  if (left.length <= size) return left;
  // the turn: every purchase and every finished day moves the shelf on
  const turn = player.owned.length + player.books.length;
  const order = left.map((item, i) => left[(i * 7 + turn * 3) % left.length]).filter((item, i, all) => all.indexOf(item) === i).concat(left).filter((item, i, all) => all.indexOf(item) === i);
  const shelf = [];
  const room = (item) => shelf.filter((x) => x.kind === item.kind).length < 2;
  // two the purse can afford first (the cheapest), then the turn's picks
  for (const item of left.filter((x) => affords(player, x))) if (shelf.length < 2 && room(item)) shelf.push(item);
  for (const item of order) if (shelf.length < size && !shelf.includes(item) && room(item)) shelf.push(item);
  for (const item of order) if (shelf.length < size && !shelf.includes(item)) shelf.push(item);
  return shelf.sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
}

export function bought(player, item, { paint }) {
  if (item.piece) return { ...player, look: wear(player.look, item.slot, item.piece) };
  if (item.way) return { ...player, look: dye(player.look, null, item.way) };
  if (item.id === "door-paint") return { ...player, paint: paint[0] };
  return player;
}
