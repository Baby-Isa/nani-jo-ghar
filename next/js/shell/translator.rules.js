/*
 * The translator, without a screen, and honest: English in, and only what is real out. It never turns free English into
 * new Kutchi. It answers, in this order, with:
 *   1. the family's own words: the English is a confirmed phrase's meaning (exactly, or the same words in another order);
 *   2. a sentence the language engine builds from a meaning: the English fits one of the patterns in
 *      data/shell/translator.json, each of which names a function the engine has, its gaps filled by confirmed words
 *      (the screen then asks the engine, and offers the line only if it comes back whole and confirmed);
 *   3. parts: the confirmed words it knows, each in its place, the rest left as the English typed;
 *   4. nothing: said plainly, with the nearest real phrases, which are never offered as the answer.
 * This file decides which; it holds no Kutchi and builds none (the engine does, through the one language door).
 *
 *   tableOf(lexicon) -> [{ id, english, key, words }]        the confirmed phrases, by their English
 *   englishKey(text) -> text as it is matched: lower case, no marks or apostrophes, one space between words
 *   translate(text, { table, index, T }) -> answer            index: the dictionary's (js/shell/dictionary.rules.js); T: translator.json
 *       { kind: "phrase", id }                                 the family's own words
 *       { kind: "built", pattern, meaning, filled }            a meaning for the engine (filled: { gap: word id })
 *       { kind: "parts", pieces: [{ text, id }] }              id null: a word it does not have
 *       { kind: "none" }
 *   fill(pattern, filled) -> the pattern's meaning with its gaps filled (an unfilled gap's part left out)
 *   nearest(text, table, K) -> phrase ids      the real phrases sharing most words with what was typed, closest first
 *   suggest(text, table, K) -> phrase ids      as you type: phrases that have every word typed so far
 *   reverse(text, kutchi, keyOf, K) -> { id, near: ids } | { near: ids }  Kutchi in: kutchi is Map id -> the engine's
 *       text (phrases and words); an exact match by sound key (of two spelled all but the same, the one spelled as
 *       typed; the other beside it in near), else the nearest few, never offered as the answer
 */
export const englishKey = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/\s*\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function tableOf(lexicon) {
  return lexicon.entries
    .filter((e) => e.pos === "Phrase" && e.status === "confirmed" && e.lemma)
    .map((e) => {
      const key = englishKey(e.gloss);
      return { id: e.id, english: String(e.gloss).replace(/\s*\(.*?\)/g, "").trim(), key, words: key.split(" ").filter(Boolean) };
    })
    .filter((p) => p.key);
}

const sorted = (words) => words.slice().sort().join(" ");

/** A confirmed word by its English (one of its meanings, or its plural), of one of the kinds asked for. */
function wordFor(text, index, kinds, drop) {
  const words = text.split(" ").filter((w, i, all) => !(drop.includes(w) && all.length > 1));
  const key = words.join(" ");
  if (!key) return null;
  // (confirmed words alone: a word that is in the dictionary only because a game teaches it is never built into a line)
  const hit = index.words.find((w) => !w.taught && (!kinds || kinds.includes(w.pos)) && (w.glosses.some((g) => englishKey(g) === key) || englishKey(w.plural) === key));
  return hit ? hit.id : null;
}

function matchPattern(key, pattern, index, drop) {
  for (const shape of pattern.en) {
    const names = [];
    const source = shape.split(" ").map((part) => (/^\{(\w+)\}$/.test(part) ? (names.push(part.slice(1, -1)), "(.+?)") : part));
    const m = new RegExp(`^${source.join(" ")}$`).exec(key);
    if (!m) continue;
    const filled = {};
    if (names.every((name, i) => (filled[name] = wordFor(m[i + 1], index, pattern.slots[name], drop)))) return filled;
  }
  return null;
}

export function fill(pattern, filled) {
  const walk = (v) => {
    if (typeof v === "string") return v.startsWith("$") ? filled[v.slice(1)] : v;
    if (Array.isArray(v)) return v.map(walk).filter((x) => x !== undefined);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]).filter(([, x]) => x !== undefined));
    return v;
  };
  return walk(pattern.meaning);
}

export function translate(text, { table, index, T }) {
  const key = englishKey(text);
  if (!key) return { kind: "none" };
  const words = key.split(" ");
  const phrase = table.find((p) => p.key === key) || table.find((p) => p.words.length === words.length && sorted(p.words) === sorted(words));
  if (phrase) return { kind: "phrase", id: phrase.id };
  for (const pattern of T.patterns) {
    const filled = matchPattern(key, pattern, index, T.drop);
    if (filled) return { kind: "built", pattern: pattern.id, meaning: fill(pattern, filled), filled };
  }
  // parts: the longest run of words that is a confirmed word, then the next, left to right
  const pieces = [];
  for (let i = 0; i < words.length; ) {
    let took = 0;
    for (let n = Math.min(3, words.length - i); n >= 1 && !took; n--) {
      const id = wordFor(words.slice(i, i + n).join(" "), index, null, []);
      if (id) (pieces.push({ text: words.slice(i, i + n).join(" "), id }), (took = n));
    }
    if (!took) (pieces.push({ text: words[i], id: null }), (took = 1));
    i += took;
  }
  const real = pieces.filter((p) => p.id && !T.drop.includes(p.text));
  return real.length ? { kind: "parts", pieces } : { kind: "none" };
}

export function nearest(text, table, K) {
  const words = englishKey(text).split(" ").filter(Boolean);
  if (!words.length) return [];
  return table
    .map((p) => ({ p, share: words.filter((w) => p.words.includes(w)).length / words.length }))
    .filter((x) => x.share >= K.closeShare)
    .sort((a, b) => b.share - a.share || a.p.words.length - b.p.words.length)
    .slice(0, K.near)
    .map((x) => x.p.id);
}

export function suggest(text, table, K) {
  const key = englishKey(text);
  if (key.length < K.from) return [];
  const words = key.split(" ");
  const last = words.pop();
  return table
    .filter((p) => words.every((w) => p.words.includes(w)) && p.words.some((w) => w.startsWith(last)) && p.key !== key)
    .sort((a, b) => a.words.length - b.words.length)
    .slice(0, K.near + 2)
    .map((p) => p.id);
}

export function reverse(text, kutchi, keyOf, K) {
  const q = keyOf(text);
  if (!q) return { near: [] };
  const all = [...kutchi].map(([id, t]) => [id, keyOf(t)]).filter(([, k]) => k);
  // two words can differ by no more than a long vowel, which the key forgives: the one spelled as typed is the answer,
  // and the others spelled alike are offered beside it, never shown in its place
  const same = all.filter(([, k]) => k === q);
  if (same.length) {
    // (letter for letter first, then with capitals and marks set aside)
    const bare = (t) => String(t || "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const mine = same.find(([id]) => bare(kutchi.get(id)) === bare(text)) || same.find(([id]) => bare(kutchi.get(id)).toLowerCase() === bare(text).toLowerCase()) || same[0];
    return { id: mine[0], near: same.filter((s) => s !== mine).map(([id]) => id) };
  }
  const starts = all.filter(([, k]) => k.startsWith(q) || q.startsWith(k) || k.includes(q)).sort((a, b) => Math.abs(a[1].length - q.length) - Math.abs(b[1].length - q.length));
  return { near: starts.slice(0, K.near).map(([id]) => id) };
}
