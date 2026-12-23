/*
 * The game's lines map, with no screen: every line the game says, each with its id, its slot and why it is said. This
 * header is the map's one contract; each `lines` block's `_about` says only what is its own.
 *
 * Where it lives. The `lines` blocks of the game's settings, its family's settings and data/kit.json, read as one map in
 * that order; the page builds it once and hands it to the round and the family's scenes. Each block is keyed by slot: the
 * named place a scene or a kit piece says a line in. A scene declares the slots it reads (its rules' `slots`), and no two
 * scenes claim one name (the greeting's answers are "greeting-answers", never the order's "options"). A slot holds a list
 * of lines, tried in order: the first whose `when` holds is said, so a game's line for one thing stands before its family's
 * line for any thing. A layer that sets a slot to null leaves it empty: the layers below it are not read for it (a game
 * that does not greet, or thank). A slot with no line is empty, and a scene with nothing to say is over as it starts. A
 * line the kit holds (the greeting, its answers, thanks, goodbye) has one id in every game.
 *
 * A line: id (one in the whole map), why it is said, moment and who says it (in plain words, for the game sheet), and its
 * meaning for the language engine ("$a.b" a value filled as it is said). Where it needs them: when (the facts it is said
 * for), teaches ([{ row, role, level? }], the grammar ladder's rows it carries, and the level its role starts at where that
 * is later than the line is first said), register, by ("child": the child's own line), right (the right one of a slot's
 * choices), emoji (an answer's small picture), lands (the card row a line names, landing with it), mum (what Mum is
 * asked to record for it: its row on the one recording sheet, keyed by the layer that owns the line), takes (the family's
 * recordings of these same words that may say it, ids in data/family-audio.json, where there is more than one: whoever
 * says the line says which, by takeOf, and the say door plays it, ./say.js). The game sheet's Lines section is made from the map by build/lang/sheet.mjs; check step 3 fails a line said
 * that is not on it, and a game's own line never said.
 *
 *   linesOf({ kit, family, settings }) -> map      { [slot]: [line] }, each line as its layer holds it, with its slot and
 *       layer ("game", "family" or "kit")
 *   linesIn(map, slot) -> [line]          every line of a slot, in the order they are tried
 *   lineOf(map, slot, values?) -> line | null   the line said in a slot for these values, its meaning filled (null: the
 *       slot is empty, or no line of it is for these values)
 *   takeOf(line, n?) -> id | null         the n-th of a line's takes, round and round (none named: null, the engine's
 *       own choice): the first by default; a line said often is said in each of its takes in turn as n counts up
 *   whenHolds(when, values) -> boolean    a `when` on its own, read the same way, for a rule that is not a line (what an
 *       order may ask for given what it already asks: ./round.js)
 *   filled(template, values) -> meaning   each "$a.b" placeholder replaced by that value
 *   fits(template, meaning, values?, kinds?) -> boolean   a meaning said is this line's: the same shape, a placeholder
 *       `values` holds that value, one `kinds` names what its test allows ({ [path]: (meaning) -> boolean }), any other
 *       anything (check step 3 names them: $thing and $amount a thing the game has, $n a count up to the most of one,
 *       $row a card of the "items" slot)
 *
 *   when: one object or a list of them, any of which holds; an object holds when each of its entries does, a dotted path
 *   into the values against true (any value but none, no, zero or empty), false (none of those) or a value it equals ("$a.b"
 *   for a value read the same way). A path or a "$a.b" that reads nothing stops plainly, every line's of the slot read
 *   before any is tried, so it stops on every round alike: a fact not given never holds.
 */

const LAYERS = ["game", "family", "kit"];
const HOLE = /^\$[A-Za-z][\w-]*(\.[A-Za-z][\w-]*)*$/;

const pathIn = (values, path) => path.split(".").reduce((v, k) => (v == null ? undefined : v[k]), values);
const isHole = (x) => typeof x === "string" && HOLE.test(x);

/**
 * The map: each layer's lines by slot, the game's first, a slot a layer sets to null left empty below it; a line without
 * its id, its why or its meaning stops plainly.
 */
export function linesOf({ kit, family, settings }) {
  const blocks = { game: settings && settings.lines, family: family && family.lines, kit: kit && kit.lines };
  const map = {};
  const ids = new Set();
  const emptied = new Set();
  for (const layer of LAYERS) {
    const block = blocks[layer] || {};
    for (const [slot, list] of Object.entries(block)) {
      if (slot.startsWith("_") || emptied.has(slot)) continue;
      if (list === null) {
        emptied.add(slot);
        continue;
      }
      if (!Array.isArray(list)) throw new Error(`lines: the ${layer}'s slot "${slot}" is not a list of lines`);
      for (const line of list) {
        if (!line || typeof line.id !== "string") throw new Error(`lines: a line in the ${layer}'s slot "${slot}" has no id`);
        if (ids.has(line.id)) throw new Error(`lines: two lines are called "${line.id}"`);
        if (!line.why) throw new Error(`lines: "${line.id}" does not say why it is said`);
        if (!line.meaning || typeof line.meaning !== "object") throw new Error(`lines: "${line.id}" has no meaning for the language engine`);
        ids.add(line.id);
        (map[slot] ||= []).push({ ...line, slot, layer });
      }
    }
  }
  return map;
}

export const linesIn = (map, slot) => (map && map[slot]) || [];

/** A value a `when` reads: given, or a plain stop (a fact not given is never taken as holding). */
function given(values, path) {
  const v = pathIn(values, path);
  if (v === undefined) throw new Error(`lines: a line's "when" reads ${path}, which is not given`);
  return v;
}
/** Does one fact hold: true, false, or a value it equals. */
function holds(expected, actual, values) {
  if (expected === true) return !!actual;
  if (expected === false) return !actual;
  return (isHole(expected) ? given(values, expected.slice(1)) : expected) === actual;
}
const forValues = (when, values) => !when || [].concat(when).some((all) => Object.entries(all).every(([path, x]) => holds(x, given(values, path), values)));
/** Every value a `when` reads, read first, so a value not given stops the same way whatever the facts are. */
const reads = (when, values) => [].concat(when || []).forEach((all) => Object.entries(all).forEach(([path, x]) => (given(values, path), isHole(x) && given(values, x.slice(1)))));

export function whenHolds(when, values = {}) {
  reads(when, values);
  return forValues(when, values);
}

export function filled(template, values = {}) {
  if (isHole(template)) {
    const v = pathIn(values, template.slice(1));
    if (v === undefined) throw new Error(`lines: nothing to fill ${template} with`);
    return v;
  }
  if (Array.isArray(template)) return template.map((t) => filled(t, values));
  if (template && typeof template === "object") return Object.fromEntries(Object.entries(template).map(([k, t]) => [k, filled(t, values)]));
  return template;
}

export function lineOf(map, slot, values = {}) {
  const lines = linesIn(map, slot);
  lines.forEach((l) => reads(l.when, values));
  const line = lines.find((l) => forValues(l.when, values));
  return line ? { ...line, meaning: filled(line.meaning, values) } : null;
}

export function takeOf(line, n = 0) {
  const takes = (line && line.takes) || [];
  return takes.length ? takes[((n % takes.length) + takes.length) % takes.length] : null;
}

export function fits(template, meaning, values = {}, kinds = {}) {
  if (isHole(template)) {
    const path = template.slice(1);
    const v = pathIn(values, path);
    if (v !== undefined) return v === meaning;
    return kinds[path] ? !!kinds[path](meaning) : true;
  }
  if (Array.isArray(template)) return Array.isArray(meaning) && meaning.length === template.length && template.every((t, i) => fits(t, meaning[i], values, kinds));
  if (template && typeof template === "object") {
    if (!meaning || typeof meaning !== "object" || Array.isArray(meaning)) return false;
    const keys = Object.keys(template);
    return keys.length === Object.keys(meaning).length && keys.every((k) => k in meaning && fits(template[k], meaning[k], values, kinds));
  }
  return template === meaning;
}
