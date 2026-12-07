/*
 * The shell's word lists, made once the language door is open: the dictionary's index and the translator's phrase
 * table, both derived read-only from the language data that ships (js/shell/dictionary.rules.js, translator.rules.js),
 * and the engine's own text for each word and phrase, which is what a search matches and what a screen shows. Nothing
 * here reads a word's Kutchi out of the data onto a screen: every text is asked for through the door, by id.
 *
 *   const dict = await createWords({ app, json })
 *   dict.index, dict.table        the dictionary's index; the confirmed phrases by their English
 *   dict.kutchi                   Map: a dictionary word's id -> the engine's text
 *   dict.line(id) -> a line | null   a dictionary word as it is shown: a confirmed word whole from confirmed entries; a
 *                                 word that is here because a game teaches it, as that game shows it (the second door)
 *   dict.phrases                  Map: a confirmed phrase's id -> the engine's text (only where it builds whole)
 *   metWords(app) -> Set of the dictionary's words this player has met in a game
 *   taughtWords(app) -> every word a game has taught this player, by the game's own names, newest met first
 */
import { indexOf } from "./dictionary.rules.js";
import { tableOf } from "./translator.rules.js";

export async function createWords({ app, json }) {
  const [lexicon, clips, audio] = await Promise.all([json("data/lang/lexicon.json"), json("data/lang/clips.json"), json("data/family-audio.json")]);
  // the words the built games teach, from the games' own settings: their word lists and the words they name
  const built = [...new Set(app.data.places.places.flatMap((p) => (p.games || []).filter((g) => g.built).map((g) => g.id)))];
  const games = await Promise.all(built.map((id) => json(`data/games/${id}.json`)));
  const taught = games.flatMap((g) => ((g.teaches && g.teaches.words) || []).map((w) => w.id).concat(Object.values(g.words || {}).flat()));
  const index = indexOf({ lexicon, clips, audio, wordArt: app.kit.wordArt, book: app.data.dictionary, taught });
  const kutchi = new Map(index.words.map((w) => [w.id, app.say.entry(w.id).kutchi]));
  const phrases = new Map();
  const table = tableOf(lexicon).filter((p) => {
    const line = app.real({ fn: "Say", x: p.id });
    if (line) phrases.set(p.id, line.text);
    return !!line;
  });
  const line = (id) => {
    const w = index.byId.get(id);
    return !w ? null : w.taught ? app.taught(id) : app.real({ word: id });
  };
  return { index, table, kutchi, phrases, line };
}

/** The dictionary's words this player has met in a game: by the game's own record, read fresh, never written. */
export function metWords(app) {
  const { names, byId } = app.dict.index;
  return new Set(Object.keys(app.progress().words || {}).map((name) => names.get(name)).filter((id) => byId.has(id)));
}

/** Every word a game has taught this player (the game's own names for them), newest met first. */
export function taughtWords(app) {
  const words = app.progress().words || {};
  return Object.keys(words)
    .filter((id) => app.taught(id))
    .sort((a, b) => (Date.parse(words[b].last) || 0) - (Date.parse(words[a].last) || 0));
}
