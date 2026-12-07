/*
 * The shell's own record, without a screen: who plays on this device and what each player has (a typed name, boy or girl,
 * a look, things owned, a purse, places visited, days done, books, what has been shown once), and the device's own choices
 * (the style, menu sounds, the questions kept for Nani). Every change is a function from a record to a new record; the page
 * keeps it through js/shell/store.js. The game's learning record is not here: it is the game's (js/shared/progress.js).
 *
 * The record carries its version. An older record is brought forward one step at a time (STEPS); a record from a newer
 * shell than this one is left as it is, unknown parts kept, never cut down to this version's shape; anything unreadable
 * starts empty rather than stopping the app.
 *
 *   read(raw, K, steps?) -> store             raw: whatever was kept (an object, null, rubbish); K: shell.json's store, players;
 *                                             steps: the migrations (the tests hand in their own to prove the stepping)
 *   emptyStore(K) -> store
 *   playerOf(store, id?) -> player | null     the current player when no id is given
 *   addPlayer(store, { id, gender, look, name? }, K) -> { store, ok, why? }    why: "full" | "id"
 *   removePlayer(store, id) -> store          the current player moves to the first left, or none
 *   choose(store, id) -> store
 *   change(store, id, fn) -> store            fn(player) -> player
 *   named(player, name, K) -> player          trimmed and cut to the longest name, by whole characters (a letter with
 *                                             its marks, an emoji made of several joined, is never cut in two); marks
 *                                             that turn the writing round are taken out; empty is no name
 *   startedAgain(player) -> player            the same player from day 1: who they are and how they look are kept, nothing else
 *   mark(player, flag) -> player              something shown once more: seen[flag] counts up
 *   times(player, flag) -> number
 *   device(store, patch) -> store             the device's own choices
 *   asked(store, text, on) -> store           a question kept for Nani (the translator's "ask Nani"), newest first, no repeats
 *   unasked(store, text) -> store
 */

/** Each step brings a record from version n to n + 1. None yet: version 1 is the first shape. */
const STEPS = {};

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const list = (v) => (Array.isArray(v) ? v : []);
// marks that turn the direction of the writing after them (so a name could show as other than it was typed), and the
// unseen controls: never part of anything typed that the shell keeps
const TURNS = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const CONTROLS = /[\u0000-\u001f\u007f-\u009f]/g;
/** A text's whole characters, as a reader counts them (by code point where the browser cannot say). */
const characters = (s) => (typeof Intl !== "undefined" && Intl.Segmenter ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment) : Array.from(s));
const text = (v, most) =>
  characters((typeof v === "string" ? v : "").replace(TURNS, "").replace(CONTROLS, " ").replace(/\s+/g, " ").trim())
    .slice(0, most)
    .join("")
    .replace(/\u200d+$/, "") // (cut by code point, a joined emoji can end on its joiner)
    .trim();

export const emptyStore = (K) => ({ v: K.store.version, device: { style: null, sound: true, asks: [] }, current: null, players: [] });

/** A player in the whole shape, a missing or broken part empty. Unknown parts are kept. */
function player(p, K) {
  const o = obj(p);
  return {
    ...o,
    id: String(o.id),
    name: text(o.name, K.players.nameMost),
    gender: o.gender === "she" ? "she" : "he",
    look: obj(o.look),
    owned: list(o.owned).filter((x) => typeof x === "string"),
    purse: Math.max(0, Math.floor(Number(o.purse) || 0)),
    places: obj(o.places),
    days: obj(o.days),
    books: list(o.books).filter((b) => b && typeof b === "object"),
    seen: obj(o.seen),
    launch: o.launch && typeof o.launch === "object" ? o.launch : null,
  };
}

const usableId = (id, K) => typeof id === "string" && /^[a-z0-9-]+$/.test(id) && id.startsWith(`${K.players.idStart}-`);

export function read(raw, K, steps = STEPS) {
  let s = obj(raw);
  if (!Number.isInteger(s.v) || s.v < 1) return emptyStore(K);
  while (s.v < K.store.version && steps[s.v]) s = { ...steps[s.v](s), v: s.v + 1 };
  const players = list(s.players).filter((p) => p && usableId(p.id, K)).map((p) => player(p, K));
  const d = obj(s.device);
  const current = players.some((p) => p.id === s.current) ? s.current : players.length ? players[0].id : null;
  return {
    ...s,
    device: { ...d, style: typeof d.style === "string" ? d.style : null, sound: d.sound !== false, asks: list(d.asks).filter((a) => a && typeof a.text === "string") },
    current,
    players,
  };
}

export const playerOf = (store, id = store.current) => store.players.find((p) => p.id === id) || null;

export function addPlayer(store, { id, gender, look, name = "" }, K) {
  if (store.players.length >= K.players.most) return { store, ok: false, why: "full" };
  if (!usableId(id, K) || playerOf(store, id)) return { store, ok: false, why: "id" };
  const p = player({ id, gender, look, name }, K);
  return { store: { ...store, players: store.players.concat(p), current: id }, ok: true };
}

export function removePlayer(store, id) {
  const players = store.players.filter((p) => p.id !== id);
  return { ...store, players, current: store.current === id ? (players.length ? players[0].id : null) : store.current };
}

export const choose = (store, id) => (playerOf(store, id) ? { ...store, current: id } : store);

export const change = (store, id, fn) => ({ ...store, players: store.players.map((p) => (p.id === id ? fn(p) : p)) });

export const named = (p, name, K) => ({ ...p, name: text(name, K.players.nameMost) });

export const startedAgain = (p) => ({ id: p.id, name: p.name, gender: p.gender, help: p.help, look: p.look, owned: [], purse: 0, places: {}, days: {}, books: [], seen: {}, launch: null });

export const times = (p, flag) => Number(p.seen[flag]) || 0;
export const mark = (p, flag) => ({ ...p, seen: { ...p.seen, [flag]: times(p, flag) + 1 } });

export const device = (store, patch) => ({ ...store, device: { ...store.device, ...patch } });

const sameAsk = (a, b) => a.toLowerCase() === b.toLowerCase();
export function asked(store, question, on) {
  const q = text(question, 200);
  if (!q) return store;
  return device(store, { asks: [{ text: q, on }].concat(store.device.asks.filter((a) => !sameAsk(a.text, q))) });
}
export const unasked = (store, question) => device(store, { asks: store.device.asks.filter((a) => !sameAsk(a.text, question)) });
