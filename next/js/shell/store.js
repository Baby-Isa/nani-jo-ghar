/*
 * The shell's record on this device: read once as the page opens, kept after every change. The shapes and every change
 * are js/shell/store.rules.js; this file only reads and writes. In a private window nothing can be kept: the record
 * lives for the visit and the app plays on.
 *
 *   const store = createStore({ K, storage? })     K: data/shell/shell.json
 *   store.now() -> the record        store.player() -> the current player | null
 *   store.set(fn) -> the record      fn(record) -> record: kept, then every listener told
 *   store.me(fn) -> the record       fn(player) -> player, for the current player
 *   store.onChange(fn) -> off
 *   store.freshId() -> a new player's id (never one the game's "New player" would clear)
 */
import { read, change, playerOf } from "./store.rules.js";

export function createStore({ K, storage = globalThis.localStorage }) {
  const listeners = new Set();
  let record = null;
  try {
    record = read(JSON.parse(storage.getItem(K.store.key)), K);
  } catch (e) {
    record = read(null, K);
  }
  const keep = () => {
    try {
      storage.setItem(K.store.key, JSON.stringify(record));
    } catch (e) {
      /* a private window: the visit still plays */
    }
  };
  const store = {
    now: () => record,
    player: () => playerOf(record),
    set(fn) {
      const next = fn(record);
      if (next === record) return record;
      record = next;
      keep();
      listeners.forEach((l) => l(record));
      return record;
    },
    me: (fn) => store.set((s) => (s.current ? change(s, s.current, fn) : s)),
    onChange: (fn) => (listeners.add(fn), () => listeners.delete(fn)),
    freshId() {
      let id = null;
      for (let n = 0; !id || playerOf(record, id); n++) id = `${K.players.idStart}-${Date.now().toString(36)}${n ? `-${n}` : ""}`;
      return id;
    },
  };
  return store;
}
