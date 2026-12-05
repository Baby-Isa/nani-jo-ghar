/*
 * The greeting's rules, with no screen. One person greets; the child answers from two choices offered alike, in one
 * voice and one look, so only the Kutchi tells them apart. A wrong answer costs nothing: the person asks again, and
 * after a couple of wrong tries the right one is lit. Nobody is made to wait: with no answer the person says it for
 * the child. Answered or not, the person replies, pleased, before the scene ends (the view says when it has been said).
 * Its two slots are the game's lines map's: "greeting", the person's line, and "greeting-answers", the child's answers,
 * the right one marked; the scene plays only where the map fills them and the round says a greeting is due, otherwise it costs no time.
 *
 *   greetingRules({ lines, kit }) -> { start, move, leave }      lines: the game's lines map (../lines.rules.js)
 *   moves: answer {choice} | hear {what} | skip | time {ms} | said (replying)
 *   events: ask (as the scene opens) | answered | wrong-answer {light} | modelled | hear | reply
 */
import { machine } from "../machine.js";
import { lineOf, linesIn } from "../lines.rules.js";

const SLOTS = ["greeting", "greeting-answers"];

export function greetingRules({ lines, kit }) {
  const ask = lineOf(lines, "greeting");
  const options = linesIn(lines, "greeting-answers");
  const right = options.find((o) => o.right);
  const wrong = options.find((o) => !o.right);
  if (ask && (!right || !wrong || options.length !== 2)) throw new Error('greeting: its "greeting-answers" slot holds one right answer and one wrong one');
  const g = ask ? { line: ask.id, right: right.id, wrong: wrong.id } : null;
  const K = kit.greeting;
  const modelled = (s) => ({ state: { ...s, name: "replying", answered: false, skipped: true }, events: [{ type: "modelled", choice: s.right }, { type: "reply" }] });
  const move = machine({
    states: {
      asking: {
        answer(s, mv) {
          if (mv.choice === s.right) return { state: { ...s, name: "replying", answered: true }, events: [{ type: "answered", choice: mv.choice }, { type: "reply" }] };
          const wrongs = s.wrongs + 1;
          return { state: { ...s, wrongs, idle: 0 }, events: [{ type: "wrong-answer", choice: mv.choice, wrongs, light: wrongs >= K.lightAfterWrongs }] };
        },
        time(s, mv) {
          const idle = s.idle + mv.ms;
          return idle < K.idleMs ? { state: { ...s, idle } } : modelled(s);
        },
        skip: modelled,
        hear: (s, mv) => ({ state: { ...s, idle: 0 }, events: [{ type: "hear", what: mv.what }] }),
      },
      // the reply said, and the person's pleased beat after it
      replying: {
        said: (s) => ({ state: { ...s, name: "done" } }),
        time: () => ({}),
        hear: (s, mv) => ({ events: [{ type: "hear", what: mv.what }] }),
      },
      done: {},
    },
  });
  return {
    states: ["asking", "replying", "done"],
    slots: SLOTS,
    start(round, chance) {
      if (!g || !round.greeting) return { name: "done" };
      const options = chance() < K.rightFirst ? [g.right, g.wrong] : [g.wrong, g.right];
      // the very first greeting a child meets shows the right answer lit from the start
      return { name: "asking", who: round.people[0].id, line: g.line, options, right: g.right, wrongs: 0, idle: 0, lit: !round.met.greeted };
    },
    // the person asks as the scene opens, and from then on the child's wait is counted
    first: () => [{ type: "ask" }],
    move,
    leave: (round, s) => (s.who ? { ...round, met: { ...round.met, greeted: true, greetedOn: round.today || null } } : round),
  };
}
