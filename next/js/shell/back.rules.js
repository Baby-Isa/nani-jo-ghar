/*
 * Into a game and back, without a screen. The shell starts a game by address and the game comes back by address; nothing
 * else passes between the two pages but the game's own saved record.
 *
 * As a game is started the shell keeps a note on the player (launch): which game and level, where the player set out from,
 * and how often each word had been met in the game's record. As the player comes back, that note says where to return
 * them to, proves a round was really played (the game's record has grown), and is spent: a page loaded twice, or the
 * return address typed by hand, finds no note and pays nothing.
 *
 * The proof is the game's record alone, never the address: the game keeps a round only once it is finished, and keeps
 * nothing of a round left part-way. So a child who finishes a round, plays "again" and then leaves part-way comes back
 * with a round finished, and it counts, though the address says "left".
 *
 *   gameLink({ page, game, level, player }) -> the address that starts a game
 *   seenOf(progress) -> { wordId: times met }           from the game's record, as loaded by the game's own code
 *   launched(player, { game, level, from, seen }) -> player     from: { name, params, under } (a screen and its way back)
 *   readBack(search) -> { game, level, player, ended } | null   the return address's parameters, or none worth trusting
 *   homecoming(player, back, seenNow, { earn, days, places }) -> everything a return settles (below)
 *   meanwhile(player, seenNow, { earn, days, places }) -> the same, for a launch still open and no return address
 *       (below): the launch stays open
 *   arrived(player, back, seenNow) -> { player, from, level, played, words }
 *       the note spent. back: { game } is all that is read of the address (the level played is the note's: the address
 *       could say any). from: where the player set out (null: no note, or another game's); level: the level launched;
 *       played: at least one round was finished and kept since the launch, whatever the address says of how the player
 *       left; words: the words met, most met first
 */
import { today, stageDone } from "./day.rules.js";
import { firstTime, levelPlayed, visit, opensWith } from "./unlocks.rules.js";
import { earn } from "./purse.rules.js";
import { mark, times } from "./store.rules.js";

export const gameLink = ({ page, game, level, player }) => `${page}?game=${encodeURIComponent(game)}&level=${level}&player=${encodeURIComponent(player)}`;

export const seenOf = (progress) => Object.fromEntries(Object.entries((progress && progress.words) || {}).map(([id, w]) => [id, Number(w && w.seen) || 0]));

export const launched = (player, { game, level, from, seen }) => ({ ...player, launch: { game, level, from, seen } });

export function readBack(search) {
  const ask = new URLSearchParams(search);
  const game = ask.get("back");
  const ended = ask.get("ended");
  const level = Number(ask.get("level"));
  if (!game || !/^[a-z-]+$/.test(game) || !["round", "left"].includes(ended)) return null;
  return { game, level: Number.isInteger(level) && level > 0 ? level : 1, player: ask.get("player") || null, ended };
}

export function arrived(player, back, seenNow) {
  const note = player.launch;
  const spent = { ...player, launch: null };
  if (!note || note.game !== back.game) return { player: spent, from: null, level: null, played: false, words: [] };
  const grown = Object.keys(seenNow)
    .map((id) => [id, seenNow[id] - (note.seen[id] || 0)])
    .filter(([, more]) => more > 0)
    .sort((a, b) => b[1] - a[1]);
  // (a round was finished if the game kept one: it keeps nothing of a round left part-way)
  const played = grown.length > 0;
  return { player: spent, from: note.from || null, level: note.level, played, words: played ? grown.map(([id]) => id) : [] };
}

/**
 * Everything a return settles, in one step: the note spent; a finished round paid for (the same whatever happened in it,
 * and a little more the first time a level is finished); the level noted as played; the day's stage done if the player
 * set out from today's story, and the day's place visited; and, with the first pocket money ever, whatever opens on it.
 *   homecoming(player, back, seenNow, { earn, days, places }) -> { player, from, level, played, paid, first, words }
 *       earn: shop.json's; first: this was the player's first pocket money
 */
/**
 * A launch still open, and the app is looked at again with no return address: the browser's own back out of the game,
 * the app opened in another tab or opened anew. The game may still be going (forward again, or its own tab), so the
 * launch is never spent here: only the game's own return spends it.
 *   - nothing new in the game's record: nothing at all changes (the player is handed back as given);
 *   - a round finished since the launch: it is settled as a return would settle it, and the launch stays open with its
 *     count of the words moved on to now, so the return, when it comes, pays only for what is finished after this.
 *   meanwhile(player, seenNow, { earn, days, places }) -> as homecoming gives
 */
export function meanwhile(player, seenNow, ctx) {
  const note = player.launch;
  if (!note) return { player, from: null, level: null, played: false, paid: 0, first: false, words: [] };
  const home = homecoming(player, { game: note.game }, seenNow, ctx);
  if (!home.played) return { ...home, player };
  return { ...home, player: launched(home.player, { ...note, seen: seenNow }) };
}

export function homecoming(player, back, seenNow, { earn: pay, days, places }) {
  const a = arrived(player, back, seenNow);
  if (!a.played) return { ...a, paid: 0, first: false };
  let p = a.player;
  const paid = pay.roundFinished + (firstTime(p, back.game, a.level) ? pay.firstTimeThisLevel : 0);
  p = levelPlayed(p, back.game, a.level);
  const now = today(p, days);
  if (a.from && a.from.day && now.day && now.day.id === a.from.day && now.stage.stage === "game" && now.stage.game === back.game) {
    p = visit(stageDone(p, now.day.id, { words: a.words }), [now.day.place]);
  }
  const first = !times(p, "paid");
  p = mark(earn(p, paid), "paid");
  if (first) p = visit(p, opensWith(places, "first-paisa"));
  return { ...a, player: p, paid, first };
}
