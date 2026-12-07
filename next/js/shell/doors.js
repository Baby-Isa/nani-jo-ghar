/*
 * The shell's doors to a Kutchi line. Every line and word the shell shows is asked of the language engine through the
 * one language door (js/shared/say.js); these are the shell's own rules for which of the engine's answers it will show.
 * They are here, apart from the screens, so the tests ask the very same question the screens do.
 *
 *   realLine(say, meaning) -> a line | null
 *       the engine's line for a meaning ({ word } or { fn, ... }), only if it is built whole (nothing missing, no form
 *       that is a guess) and every word in it, and any word or phrase the meaning itself names, is a confirmed entry.
 *       The shell's own lines, the dictionary's sentences and everything the translator answers come through here.
 *   shownWord(say, id) -> a line | null
 *       one word standing by itself, as the engine gives it, only if nothing of it is missing. For a word a built game
 *       teaches (shown as the game shows it), and for a confirmed word whose form in a sentence follows another word
 *       (a describing word, a number): alone, it is shown in its own plain form.
 *   wordAlone(say, word, first) -> a line | null
 *       a dictionary word as it is shown standing alone. word: the dictionary's own ({ id, taught, cells }); first: the
 *       forms to try first (data/shell/dictionary.json alone). A word a game teaches: as the game shows it. A confirmed
 *       word: whole by itself if the engine says it so; else in its own plain form; else (a doing word, which the
 *       family never says bare) in the first of its own forms the engine builds whole from confirmed entries.
 *   heardLine(line) -> boolean      a family recording says all of it (so a speaker may be offered)
 */
const confirmed = (say, id) => {
  const e = say.entry(id);
  return !!e && e.status === "confirmed";
};

export function realLine(say, meaning) {
  if (!meaning || !say) return null;
  let line = null;
  try {
    line = meaning.word ? say.word(meaning.word, meaning.cell || null) : say.line(meaning);
  } catch (e) {
    return null; // (a meaning the engine does not know is a missing line, never a stopped page)
  }
  // (a meaning names an entry outright as its word, or as the phrase it says: a part that is itself a meaning is not a name)
  const named = [meaning.word, meaning.x].filter((n) => typeof n === "string");
  const whole = line.ok && !line.pieces.some((p) => p.kind === "e" || p.gap || p.guess);
  return whole && line.tokens.every((t) => !t.word || confirmed(say, t.word)) && named.every((n) => confirmed(say, n)) ? line : null;
}

export function shownWord(say, id) {
  if (!say) return null;
  try {
    const line = say.word(id);
    return line.ok && !line.pieces.some((p) => p.kind === "e" || p.gap) ? line : null;
  } catch (e) {
    return null;
  }
}

export function wordAlone(say, word, first = []) {
  if (word.taught) return shownWord(say, word.id);
  const bare = realLine(say, { word: word.id }) || shownWord(say, word.id);
  if (bare) return bare;
  for (const cell of first.filter((c) => word.cells.includes(c)).concat(word.cells)) {
    const line = realLine(say, { word: word.id, cell });
    if (line) return line;
  }
  return null;
}

export function heardLine(line) {
  const said = line.plan.filter((c) => c.lang !== "e");
  return said.length > 0 && said.every((c) => c.source === "family-ok" || c.source === "family-unchecked");
}
