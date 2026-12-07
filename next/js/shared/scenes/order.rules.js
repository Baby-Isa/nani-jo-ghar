/*
 * The order scene's rules, with no screen. Each person's order is said part by part: the headline, then each thing
 * asked for, the "no" things last. Nothing of an order shows before it is said: a card lands only as its part ends.
 * The slots are named so a game fills or leaves them, keys of its lines map (../lines.rules.js): ask (the headline, the
 * map's line for what the person asks for, picked as the round is made: ../round.js), items (the cards the game's card
 * makes, each on the map), question, options (none built yet in the order; the check back is the check scene's).
 * Pure: the view (or a robot) says when a part has been said; a tap on the kitchen skips to the end.
 *
 *   orderRules({ settings, kit }) -> { start, move, leave }
 *   moves: said | skip | repeat {who} | peek {word} | lessoned
 *   events: person {seat} | part {seat, part: {kind, lands, pops, …}} | landed {seat, items} | skipped | folded
 *           | repeat {who, pops}: the order said again, its headline's cards (the dish's own where the level shows it)
 *   partsOf(person, { dishCard?, holdOf? }) -> [part]   the parts, each with the cards it pops, on which word, and how long
 *       each is held (holdOf(word) -> ms; none: 0)
 */
import { machine } from "../machine.js";
import { atLevel, pictureHidden, wordStage } from "../round.js";

const SPEAKERS = ["each", "nani"];
// what the child has met once the first-time lesson has played (progress keeps it)
const LESSON_MET = "revealCard";

/**
 * The parts one person's order is said in: the headline with the things it names, then each other thing said. A thing
 * the headline names that ticks only as its dish is served (a measure, half or full) lands with the last part, at the row's
 * end, so the row only ever moves forward as the order is said (Zafar, 18 Nov).
 *
 * Each part also says which big cards pop as it is said, in turn, and on which word (`pops`), so the view only follows:
 *   { card: "dish" | a row's id, line: the card's meaning, word: the word the card is, hold: the least time it is held (by
 *     how well the child knows its word: the kit's words.holdMs), onWord: it pops as its own word is heard in the line (else
 *     as its turn comes, once the line is heard), withLine: it is held until the line ends too (else only its hold, the
 *     rest of the sentence said after it has gone) }
 * At the levels that show the dish's own card (dishCard), the headline's first card is the dish's, popping on the dish's word
 * and held with the line; the row the headline names (the lines map's `lands`, `inHeadline` on its row) pops after it. Past
 * those levels the row the headline names pops on its own word and is held the other cards' time (Zafar, 21 Nov). Each other
 * part pops its own row as it is heard, held with its line. At most one card of a part pops on its word.
 */
export function partsOf(person, { dishCard = false, holdOf = () => 0 } = {}) {
  const said = person.items.filter((i) => i.said);
  const late = said.filter((i) => i.inHeadline && i.atServe).map((i) => i.id);
  const head = { kind: "headline", line: person.headline, lands: said.filter((i) => i.inHeadline && !i.atServe).map((i) => i.id) };
  const parts = [head].concat(said.filter((i) => !i.inHeadline).map((i) => ({ kind: "item", item: i.id, lands: [i.id] })));
  const last = parts[parts.length - 1];
  parts[parts.length - 1] = { ...last, lands: last.lands.concat(late) };
  const itemOf = (id) => person.items.find((i) => i.id === id);
  return parts.map((part) => {
    const first = part.lands[0];
    const named = part.kind === "headline" && !dishCard;
    // (the dish's own card first, where the level shows it, held with the line; then the row the part lands first)
    const dish = part.kind === "headline" && dishCard ? [{ card: "dish", line: person.dishCard, word: person.dishWord, onWord: !!person.dishWord, withLine: true }] : [];
    const row = first ? [{ card: first, line: itemOf(first).meaning, word: itemOf(first).word, onWord: named, withLine: !named }] : [];
    return { ...part, pops: dish.concat(row).map((pop) => ({ ...pop, hold: holdOf(pop.word) })) };
  });
}

export function orderRules({ settings, kit }) {
  const speaker = settings.order.speaker;
  if (!SPEAKERS.includes(speaker)) throw new Error(`order: "${speaker}" is not a way of speaking the order`);
  if (speaker !== "each") throw new Error(`order: speaking the order as "${speaker}" is not built yet`);

  // the parts as this round's level says them: the dish's own card pops only at the levels that show it; each card held by
  // how well the child knows its word as the round stands
  const partsAt = (person, round) => partsOf(person, { dishCard: !!atLevel(kit.levels.dishCard, round.level), holdOf: (word) => kit.words.holdMs[wordStage(round, word)] });
  const partEvent = (s, round) => {
    const person = round.order.for[s.seat];
    const parts = partsAt(person, round);
    const part = parts[s.part];
    const lesson = !!s.lesson && !s.lessoned && s.lesson.seat === s.seat && s.lesson.part === s.part ? LESSON_MET : null;
    return { type: "part", seat: s.seat, who: person.who, spokenBy: person.spokenBy, part, last: s.part === parts.length - 1, lesson };
  };
  const unsaid = (person) => person.items.filter((i) => !i.said).map((i) => i.id);

  const move = machine({
    states: {
      saying: {
        said(s, mv, { round }) {
          const person = round.order.for[s.seat];
          const parts = partsAt(person, round);
          const events = [];
          const lands = parts[s.part].lands;
          if (lands.length) events.push({ type: "landed", seat: s.seat, items: lands });
          let next;
          if (s.part + 1 < parts.length) next = { ...s, part: s.part + 1 };
          else {
            // the things on the card that are never said land as the order moves on
            events.push({ type: "landed", seat: s.seat, items: unsaid(person), quiet: true });
            if (s.seat + 1 >= round.order.for.length) return { state: { ...s, name: "done" }, events: events.concat({ type: "folded" }) };
            next = { ...s, seat: s.seat + 1, part: 0 };
            events.push({ type: "person", seat: next.seat, who: round.order.for[next.seat].who });
          }
          return { state: next, events: events.concat(partEvent(next, round)) };
        },
        skip(s, mv, { round }) {
          // while the first-time lesson is due or up, a tap on the kitchen does not skip
          if (s.lesson && !s.lessoned) return { state: s, events: [] };
          return { state: { ...s, name: "done", skipped: true }, events: [{ type: "skipped" }, { type: "folded" }] };
        },
        // hearing a person again and a look at a hidden part are help: free, counted, never a verdict
        repeat(s, mv, { round }) {
          const person = round.order.for.find((p) => p.who === mv.who);
          return { state: { ...s, repeats: s.repeats + 1 }, events: [{ type: "repeat", who: mv.who, pops: partsAt(person, round)[0].pops }] };
        },
        peek: (s, mv) => ({ state: { ...s, peeks: s.peeks.concat(mv.word) }, events: [] }),
        lessoned: (s) => ({ state: { ...s, lessoned: true }, events: [] }),
        time: (s) => ({ state: s }),
      },
      done: {},
    },
  });

  return {
    states: ["saying", "done"],
    slots: ["ask", "items", "question", "options"],
    start(round) {
      if (!round.order.for.length) return { name: "done" };
      // the first-time lesson: once ever per child, on the first big card that really hides a part, just before it is seen.
      // A card hides its picture (it never hides its Kutchi: only Nani's line does); dotted English alone does not call it
      let lesson = null;
      round.order.for.forEach((person, seat) =>
        partsAt(person, round).forEach((x, part) => {
          const row = x.pops.find((p) => p.card !== "dish");
          const shows = row && person.items.find((i) => i.id === row.card);
          if (!lesson && !round.met[LESSON_MET] && shows && pictureHidden(kit, round, shows.word)) lesson = { seat, part };
        })
      );
      return { name: "saying", seat: 0, part: 0, skipped: false, lesson, lessoned: false, peeks: [], repeats: 0 };
    },
    /** The first thing to show: the runner has no events at a scene's start, so the view asks. */
    first: (round, s) => [{ type: "person", seat: 0, who: round.order.for[0].who }, partEvent(s, round)],
    move,
    leave: (round, s) => ({
      ...round,
      orderSkipped: !!s.skipped,
      peeks: (round.peeks || []).concat(s.peeks || []),
      hints: (round.hints || 0) + (s.peeks || []).length + (s.repeats || 0),
      met: s.lessoned ? { ...round.met, [LESSON_MET]: true } : round.met,
    }),
  };
}
