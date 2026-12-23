/*
 * The dictionary, without a screen: which words are in it, what the family has given for each, and how a word is found.
 * It is derived, read-only, from the language data that ships (the lexicon, the clips' index and the recordings' list):
 * nothing is copied into the shell's own data but which word belongs to which word book and which has a picture.
 *
 * Two kinds of word are in the dictionary. A word whose entry is confirmed and has Kutchi, with everything the family
 * has given for it. And a word a built game teaches (Zafar's lead, 7 Dec: a word the evening book has just shown must not
 * be "not in the word book"): the game already shows that word to the child, so it is here as the game shows it, with
 * only what the game itself shows (the word, its picture, its recording) and no sentence. Every other draft, and every
 * entry still to record, is left out, and joins by itself the day it is confirmed. A game's own card phrase is left out
 * too, whatever else is true of it: the lexicon marks it with the game it belongs to (cardOf), and it is contextual to
 * that game, not a word to look up (Zafar, 12 Dec: "those cards shouldn't be used in the dictionary"; black tea, sugarless
 * tea and sweet tea are chai's). This file reads ids, English and what is recorded; it never
 * reads a word's Kutchi out of the lexicon onto a screen. The Kutchi a screen shows, and the Kutchi a search matches,
 * is the engine's own form, asked for through the one language door and handed in here as text by id.
 *
 *   indexOf({ lexicon, clips, audio, wordArt, book, taught? }) -> index
 *       lexicon, clips, audio: the shipped language data; wordArt: the kit's word pictures; book: data/shell/dictionary.json;
 *       taught: the words the built games teach, by any of their names (from the games' own settings)
 *       index.words: [{ id, pos, english, glosses, plural, cells, topic, art, sentences, recorded, voice, taught }]
 *           cells: the names of the word's own forms (never the forms themselves), for a word shown in one of them
 *           taught: true for a word that is here because a game teaches it, not because it is confirmed
 *           english: the meaning, tidied; glosses: each of its meanings by itself; plural: its English for more than
 *           one; book: the word book it belongs to; topic: that word book if it has enough words to be shown, or null;
 *           art: its picture's id on the game's art list, or null; sentences: the confirmed phrases that use it,
 *           shortest first (the screen shows the first the engine builds whole);
 *           recorded: a checked family recording says it; voice: whose ("mum" before any other)
 *       index.byId: Map      index.topics: { [topic]: [ids] } for the topics with enough words to show
 *       index.counts: { words, confirmed, taught, picture, sentence, recorded, mum, inTopics }
 *   only(index, keep) -> index      the same index with only the words keep(word) says yes to (a word with nothing to
 *       show is left out), its topics and counts made again
 *   idOf(index, name) -> a word's id by any of its names (the game's own names for words too), or null
 *   keyOf(text) -> its sound key: lower case, marks removed, doubled vowels made single, one space between words
 *   search(index, query, kutchi, K) -> { hits, near }      kutchi: Map id -> the engine's text; K: shell.json search
 *       hits: ids, best first, a match on the Kutchi before one on the English; near: when nothing matched, the
 *       nearest few words, never offered as an answer
 *   alphabet(index, kutchi) -> [{ letter, ids }]           every word by its Kutchi, A to Z
 *   goesWith(index, id, most) -> ids      other words of the same word book (none under three)
 */
const OK = new Set(["ok", "ok-zafar", "ok-auto"]);

const tidy = (gloss) => String(gloss || "").replace(/\s*\(.*?\)/g, "").replace(/\s+/g, " ").trim();

export function keyOf(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/([aeiou])\1+/g, "$1")
    .trim();
}

export function indexOf({ lexicon, clips, audio, wordArt = {}, book, taught = [] }) {
  const entries = lexicon.entries;
  const names = new Map(); // any name of an entry -> its id
  for (const e of entries) for (const n of [e.id].concat(e.aliases || [])) if (!names.has(n)) names.set(n, e.id);
  const games = new Set(taught.map((n) => names.get(n)));
  const isConfirmed = (e) => e.status === "confirmed";
  const listed = entries.filter((e) => e.pos !== "Phrase" && e.lemma && !e.cardOf && (isConfirmed(e) || games.has(e.id)));
  const confirmed = listed.filter(isConfirmed);
  const mine = new Set(listed.map((e) => e.id));
  const sure = new Set(confirmed.map((e) => e.id));

  // what a checked family recording says: by the clips' index, and by a recording whose words are the word itself
  const takes = new Map(audio.filter((a) => a && a.file && OK.has(a.checked)).map((a) => [a.id, a]));
  const voices = new Map(); // id -> Set of speakers
  const heard = (id, who) => (voices.get(id) || voices.set(id, new Set()).get(id)).add(who);
  for (const c of clips.clips || []) if (c.lex && takes.has(c.clip)) heard(c.lex, takes.get(c.clip).speaker);
  const byText = new Map();
  for (const a of takes.values()) byText.set(keyOf(a.kutchi), (byText.get(keyOf(a.kutchi)) || []).concat(a.speaker));
  for (const e of listed) for (const who of byText.get(keyOf(e.lemma)) || []) heard(e.id, who);

  // the confirmed phrases that use the word, the shortest first
  const sentences = new Map();
  for (const p of entries.filter((e) => e.pos === "Phrase" && e.status === "confirmed" && Array.isArray(e.parts)).sort((a, b) => a.parts.length - b.parts.length))
    for (const lex of new Set(p.parts.map((part) => part.lex).filter((lex) => sure.has(lex)))) (sentences.get(lex) || sentences.set(lex, []).get(lex)).push(p.id);

  const topicOf = new Map(); // id -> [its word book, its place in that book's list]
  for (const [topic, list] of Object.entries(book.topics)) list.forEach((n, at) => mine.has(names.get(n)) && !topicOf.has(names.get(n)) && topicOf.set(names.get(n), [topic, at]));
  const art = new Map(Object.entries(book.pictures || {}).map(([n, ref]) => [names.get(n), ref]));
  for (const [n, w] of Object.entries(wordArt)) if (w && w.art && names.has(n)) art.set(names.get(n), w.art);

  const words = listed.map((e) => {
    const english = tidy(e.gloss);
    const who = voices.get(e.id);
    return {
      id: e.id,
      pos: e.pos,
      english,
      glosses: english.split(/\s*[,;/]\s*/).filter(Boolean),
      plural: tidy(e.glossPl),
      cells: Object.keys(e.forms || {}),
      book: (topicOf.get(e.id) || [null])[0],
      at: (topicOf.get(e.id) || [null, 0])[1],
      art: art.get(e.id) || null,
      sentences: sentences.get(e.id) || [],
      recorded: !!who,
      voice: who ? (who.has("mum") ? "mum" : [...who][0]) : null,
      taught: !sure.has(e.id),
    };
  });
  return made(words, names, book);
}

/** An index over these words: by id, by topic (only the topics with enough words to show), and the counts. */
function made(words, names, book) {
  const topics = {};
  for (const topic of Object.keys(book.topics)) {
    const ids = words.filter((w) => w.book === topic).sort((a, b) => a.at - b.at).map((w) => w.id);
    if (ids.length >= book.least) topics[topic] = ids;
  }
  // (a word whose word book is too small to show is found by search and A to Z alone)
  const listed = words.map((w) => ({ ...w, topic: topics[w.book] ? w.book : null }));
  const count = (fn) => listed.filter(fn).length;
  return {
    words: listed,
    byId: new Map(listed.map((w) => [w.id, w])),
    names,
    topics,
    book,
    counts: {
      words: listed.length,
      confirmed: count((w) => !w.taught),
      taught: count((w) => w.taught),
      picture: count((w) => w.art),
      sentence: count((w) => w.sentences.length),
      recorded: count((w) => w.recorded),
      mum: count((w) => w.voice === "mum"),
      inTopics: count((w) => w.topic),
    },
  };
}

export const only = (index, keep) => made(index.words.filter(keep), index.names, index.book);

export const idOf = (index, name) => {
  const id = index.names.get(name);
  return id && index.byId.has(id) ? id : null;
};

/** How many letters differ, counted no further than most + 1. */
function slips(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** How well one word answers a typed key: 0 best; null no match. A match on the Kutchi comes before one on the English. */
function rank(q, k, glosses, K) {
  const allowed = q.length <= K.shortTo ? K.slipsShort : K.slipsLong;
  const en = glosses.map(keyOf);
  const enWords = en.flatMap((g) => g.split(" "));
  if (k === q) return 0;
  if (en.includes(q)) return 1;
  if (k.startsWith(q)) return 2;
  if (enWords.some((w) => w === q)) return 3;
  if (en.some((g) => g.startsWith(q)) || enWords.some((w) => w.startsWith(q))) return 4;
  if (k.includes(q)) return 5;
  if (q.length > 2 && slips(k, q, allowed) <= allowed) return 6;
  if (q.length > 2 && enWords.some((w) => slips(w, q, allowed) <= allowed)) return 7;
  return null;
}

export function search(index, query, kutchi, K) {
  const q = keyOf(query);
  if (q.length < K.from) return { hits: [], near: [] };
  const scored = index.words.map((w) => ({ w, s: rank(q, keyOf(kutchi.get(w.id)), w.glosses, K) })).filter((x) => x.s != null);
  scored.sort((a, b) => a.s - b.s || a.w.english.localeCompare(b.w.english));
  if (scored.length) return { hits: scored.slice(0, K.most).map((x) => x.w.id), near: [] };
  const far = index.words.map((w) => ({ w, d: Math.min(slips(keyOf(kutchi.get(w.id)), q, K.nearSlips), ...w.glosses.map((g) => slips(keyOf(g), q, K.nearSlips))) }));
  far.sort((a, b) => a.d - b.d || a.w.english.localeCompare(b.w.english));
  return { hits: [], near: far.slice(0, K.near).map((x) => x.w.id) };
}

export function alphabet(index, kutchi) {
  const sorted = index.words.map((w) => [keyOf(kutchi.get(w.id)), w.id]).filter(([k]) => k).sort((a, b) => a[0].localeCompare(b[0]));
  const out = [];
  for (const [k, id] of sorted) {
    const letter = k[0].toUpperCase();
    if (!out.length || out[out.length - 1].letter !== letter) out.push({ letter, ids: [] });
    out[out.length - 1].ids.push(id);
  }
  return out;
}

export function goesWith(index, id, most = 3) {
  const w = index.byId.get(id);
  if (!w || !w.topic) return [];
  const others = index.topics[w.topic].filter((x) => x !== id);
  return others.length < 3 ? [] : others.slice(0, most);
}
