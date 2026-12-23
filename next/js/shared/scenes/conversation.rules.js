/*
 * The small conversation scenes' rules, with no screen: the check, the word moment, well done, the serve with its
 * thanks, and the end (the greeting has its own file). Each has named states and named slots, the keys of the game's lines
 * map it reads its lines by (../lines.rules.js); a scene whose slots are empty for this game starts "done", so it costs
 * no time. Pure: a view (or a robot) says when a line has been said or a card shown.
 */
import { machine } from "../machine.js";
import { rightFirst } from "../kit/touches.rules.js";
import { lineOf } from "../lines.rules.js";

/** The check: the person checks the order back with the child. No game fills it yet. */
export function checkRules({ lines }) {
  if (lineOf(lines, "check")) throw new Error("check: the check slot is not built yet");
  return { states: ["done"], slots: ["check"], start: () => ({ name: "done" }), move: machine({ states: { done: {} } }) };
}

/**
 * A word moment as a scene: of the moments it may show, the first one due (due(round): always, by itself on a labs page)
 * that the child has not met is shown, once; the round has met it after. So one a round, once ever, in the list's order.
 * pick(round): the moment it will show as the round starts, or null (none due: the scene is over as it starts).
 */
export function momentRules({ id = null, words = [], due = () => true, moments = null }) {
  const list = moments || (id ? [{ id, words, due }] : []);
  const ids = list.map((m) => m.id);
  if (new Set(ids).size !== ids.length) throw new Error(`word moments: two are called the same (${ids.join(", ")})`);
  const pick = (round) => list.find((m) => !round.met[m.id] && m.due(round)) || null;
  const move = machine({ states: { showing: { shown: (s) => ({ state: { ...s, name: "done" } }), time: (s) => ({ state: s }) }, done: {} } });
  return {
    states: ["showing", "done"],
    start: (round) => {
      const m = pick(round);
      return m ? { name: "showing", words: m.words, id: m.id } : { name: "done" };
    },
    first: () => [{ type: "show" }],
    move,
    pick,
    leave: (round, s) => (s.id ? { ...round, met: { ...round.met, [s.id]: true } } : round),
  };
}

/** A moment shown by the kit's pictures: its words are its sides', in order. */
export const momentWords = (moment) => moment.sides.map((s) => s.word);

/** A moment's parts: the same pair said again in new words, one after another (one part where it names none). */
export const momentParts = (moment) => moment.parts || [moment];

/** What a moment's cards say, in order: a word's id (the kit's pictures) or a meaning (its other acts). */
export function momentCards(moment) {
  const act = moment.act || "pictures";
  if (act === "pictures") return momentWords(moment);
  return momentParts(moment).flatMap((p) => p.sides.map((s) => s.card));
}

/**
 * The game's word moment as its settings name it, read here alone, by its rules and its screen alike: a game whose
 * settings name no act stops with a plain message, before anything reads it. Its words are one list: the sides' where
 * the kit's pictures show them, else the settings' own `words`.
 */
export function wordMomentOf(settings) {
  const wm = settings.wordMoment;
  if (!wm || !wm.act) throw new Error('word moment: the game\'s settings name its act ("none" for no word moment)');
  if (wm.act === "none") return wm;
  const from = wm.act === "pictures" ? "sides" : "words";
  if (!Array.isArray(wm[from]) || !wm[from].length) throw new Error(`word moment: the "${wm.act}" act shows the settings' ${from}, and they name none`);
  return { ...wm, words: from === "sides" ? momentWords(wm) : wm.words };
}

/**
 * The game's other word moments (its settings' `moments`), those switched on, in their order: each a moment the kit's
 * acts show (./word-moment.scene.js), with when it is due: from a level on, and, where it names them, only in a round whose
 * order opens with one of these lines of its lines map (the first round its words arrive: Zafar, 11 Dec). One that names
 * no opening line it can wait for (an empty list) is never due in play: it is shown on the labs page alone.
 */
export function gameMoments(settings) {
  const list = (settings.moments && settings.moments.list) || [];
  return list.filter((m) => m.on);
}
const dueOf = (m) => {
  const { from = 1, opening = null } = m.due || {};
  return (round) => round.level >= from && (!opening || round.order.for.some((p) => opening.includes(p.headline.id)));
};

/**
 * The game's word moments: a word no picture can show is shown first, once, while it is still new to the child; then
 * its moments for easy opposites, each before the first round its words arrive. One a round, once ever, the game's
 * main moment first (its settings' wordMoment: "none", no such moment) and then its others in their order. Its words
 * are the settings' own, or its sides' where the kit's pictures show them.
 */
export function wordMomentRules({ settings }) {
  const wm = wordMomentOf(settings);
  const list = [];
  if (wm.act !== "none") {
    const words = wm.words;
    const due = (round) => {
      const asked = new Set(round.order.for.flatMap((p) => p.items.map((i) => i.word)));
      return words.every((w) => asked.has(w)) && words.some((w) => (round.ladder[w] || 0) <= wm.newUntilStage);
    };
    list.push({ id: wm.id, words, due });
  }
  for (const m of gameMoments(settings)) list.push({ id: m.id, words: momentCards(m), due: dueOf(m) });
  return momentRules({ moments: list });
}

/** Well done: one praise from Nani, once every person's whole card is right (its "praise" slot empty: none, no time). */
export function wellDoneRules({ lines }) {
  const praise = lineOf(lines, "praise");
  const move = machine({ states: { praising: { said: (s) => ({ state: { ...s, name: "done" } }), time: (s) => ({ state: s }) }, done: {} } });
  return { states: ["praising", "done"], slots: ["praise"], start: () => (praise ? { name: "praising", line: praise.meaning } : { name: "done" }), first: (round, s) => (s.line ? [{ type: "praise", line: s.line }] : []), move };
}

/**
 * The serve: each dish goes to its asker, then each person thanks, then each says goodbye: the "thanks" and "goodbye"
 * slots, each said only where the game's lines map fills it (both empty: the dishes land, and the scene is done).
 */
export function serveRules({ settings, lines }) {
  const mode = settings.serve.mode;
  if (!["auto", "child"].includes(mode)) throw new Error(`serve: "${mode}" is not a way of serving`);
  if (mode !== "auto") throw new Error(`serve: the "${mode}" serve is not built yet`);
  const said = { thanks: lineOf(lines, "thanks"), goodbye: lineOf(lines, "goodbye") };
  // the talk after the dishes land, in its order: each person thanks, then each says goodbye, a slot left empty skipped
  const talk = [["thanking", "thanks"], ["leaving", "goodbye"]].filter(([, slot]) => said[slot]);
  const lineEvent = (s) => {
    const slot = talk.find(([name]) => name === s.name)[1];
    return { type: "line", seat: s.seat, slot, line: said[slot].meaning };
  };
  /** The talk's stage `i`, from the first seat: its first line; past the last stage, the scene is done. */
  function talkFrom(s, i) {
    if (i >= talk.length) return { state: { ...s, name: "done" }, events: [{ type: "left" }] };
    const next = { ...s, name: talk[i][0], seat: 0 };
    return { state: next, events: [lineEvent(next)] };
  }
  /** A line said: the next person says it too, or the talk goes on to its next stage. */
  function onSaid(s, mv, { round }) {
    if (s.seat + 1 >= round.people.length) return talkFrom(s, talk.findIndex(([name]) => name === s.name) + 1);
    const next = { ...s, seat: s.seat + 1 };
    return { state: next, events: [lineEvent(next)] };
  }
  const move = machine({
    states: {
      serving: {
        // each dish lands on its own person's tray, in the order they stand
        landed(s, mv, { round }) {
          const landed = s.landed + 1;
          if (landed < round.dishes.length) return { state: { ...s, landed }, events: [{ type: "land", seat: landed }] };
          return talkFrom({ ...s, landed }, 0);
        },
        time: (s) => ({ state: s }),
      },
      thanking: { said: onSaid, time: (s) => ({ state: s }) },
      leaving: { said: onSaid, time: (s) => ({ state: s }) },
      done: {},
    },
  });
  return { states: ["serving", "thanking", "leaving", "done"], slots: ["thanks", "goodbye"], start: () => ({ name: "serving", landed: 0, seat: 0 }), first: () => [{ type: "land", seat: 0 }], move };
}

/**
 * The rows of a person's card the end lists, both pages from this one rule: the words page lists their words and the tick
 * tile counts them, so the two never disagree. A row by its meaning's form (kit.end.listRows): a thing's, asked or not;
 * never an amount's (half, full), whose word is no thing.
 */
export const listedRows = (kit, person) => person.items.filter((it) => kit.end.listRows.includes(it.meaning.fn));

/** The end: two pages, the badges and then the words of the order; no verdict. */
export function endRules({ kit }) {
  const E = kit.end;
  const move = machine({
    states: {
      badges: { next: (s) => ({ state: { ...s, name: "words" }, events: [{ type: "page", page: "words" }] }), time: (s) => ({ state: s }) },
      words: {
        hear: (s, mv) => ({ state: s, events: [{ type: "hear", word: mv.word }] }),
        again: (s) => ({ state: { ...s, name: "done", choice: "again" } }),
        leave: (s) => ({ state: { ...s, name: "done", choice: "leave" } }),
        time: (s) => ({ state: s }),
      },
      done: {},
    },
  });
  return {
    states: ["badges", "words", "done"],
    start(round) {
      // each row the words page lists (listedRows), right first or not (the kit's ledger), as that page reads them: a thing
      // nobody asked for costs its word in the ledger, but is no row of the card, so the tile's total is the page's
      const rows = round.order.for.flatMap((p) => listedRows(kit, p).map((it) => rightFirst(round.touches, { who: p.who, key: it.word, filler: it.id }) === true));
      const [timeMs, best, right, hints] = [round.cookMs || 0, round.best || 0, rows.filter(Boolean).length, round.hints || 0];
      // the gold edge: a first time or a new best; every row right; no help
      const timeTier = !best || timeMs <= best ? "gold" : timeMs <= best * E.nearBest ? "mid" : "plain";
      const rightTier = right === rows.length ? "gold" : right >= rows.length * E.midShare ? "mid" : "plain";
      const hintTier = hints === 0 ? "gold" : hints === 1 ? "mid" : "plain";
      return { name: "badges", timeMs, bestMs: best ? Math.min(best, timeMs) : timeMs, newBest: !!best && timeMs < best, timeTier, right, rows: rows.length, rightTier, hints, hintTier };
    },
    move,
    leave: (round, s) => ({ ...round, choice: s.choice }),
  };
}
