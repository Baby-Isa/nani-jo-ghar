/*
 * The order scene's drawing. Each person says their order part by part; as a part is said its bubble shows over their
 * head and its big card pops, then flies whole into its slot on their card. Said before shown: nothing of an order
 * appears until a voice says it. A tap on the kitchen skips the rest; a tap on a face says that card again.
 *   meet(key): what the child has now met, kept for good at once (the first-time lesson, as it plays)
 */
import { createRoom, roomKey, roomRefs } from "../kit/people.js";
import { lineHtml } from "../kit/nani-box.js";
import { atLevel } from "../round.js";
import { wordStage } from "../progress.js";
import { partsOf } from "./order.rules.js";

export function orderView({ stage, say, kit, people, ui, send, roomArt, picOf, roundLife, meet = null }) {
  const O = kit.order;
  let room = null;
  let big = null;
  // the scene's lifetime (the runner's): a part still being said when the order is skipped, or closed, stops where it is
  let life = null;
  let saying = null; // the part being said now: its bubble's seat and words, to place them again at a new size
  // (the stage's own clock, through the scene's lifetime: it stands still while the round is held behind the turn card)
  const wait = (ms) => life.wait(ms);

  /** A part's words in its bubble: its line, ending in a full stop on the person's last part and a comma before. */
  const bubbleHtml = (seat, part, last) => {
    const line = part.kind === "headline" ? ui.cards.headOf(seat) : ui.cards.lineOf(seat, part.item);
    return lineHtml(line, ui.itemWords).replace(/[.!?]$/, "") + (last ? "." : ",");
  };
  /**
   * Where every bubble of this order would sit, each person's every part, before any big card: the card keeps one place for
   * the whole order, so it leaves room for them all, not only the bubble said first.
   */
  const everyBubble = (round) =>
    round.order.for.flatMap((person, seat) => partsOf(person).map((part, i, all) => room.bubbleBoxFor(seat, bubbleHtml(seat, part, i === all.length - 1))));

  /** The least time a big card is held: by how well the child knows its word (the kit's words.holdMs). */
  const holdOf = (round, word) => wait(kit.words.holdMs[wordStage(round, word)]);

  /**
   * One part: its bubble and its voice start together; its big cards pop as the rules list them (the part's `pops`: which
   * card, on which word, held with the line or only its word's time), one big card at a time. A card that pops on its word
   * waits for that word to be really heard (it pops as its turn comes where the line is not heard or does not say it); any
   * other pops as its turn comes once the line's first word is heard (or the line ends unheard, a line with no voice at
   * once). The dish's own card goes where it stands; a row's card flies into its slot as its hold is over. A task of the
   * scene's lifetime: each yield waits, and the scene's end stops it there.
   */
  function* sayPart(e, round) {
    const person = round.order.for[e.seat];
    const part = e.part;
    const head = part.kind === "headline";
    const line = head ? ui.cards.headOf(e.seat) : ui.cards.lineOf(e.seat, part.item);
    const html = bubbleHtml(e.seat, part, e.last);
    ui.cards.show(e.seat);
    ui.cards.focus(e.seat);
    // the bubble where it would sit; the big card sized to leave it room; then the bubble beside the card
    room.bubble(e.seat, html);
    const card = ui.cards.bigPlace(room.inTheWay(), room.bubbleBox(), { bubbles: () => everyBubble(round) });
    room.bubble(e.seat, html, "", { ...card, gap: O.bubbleGap });
    saying = { seat: e.seat, round };
    room.reading(true);
    let wasHeard = false;
    let heardIt = null;
    const heard = new Promise((res) => (heardIt = res));
    const dishPop = part.pops.find((p) => p.card === "dish");
    const rowPop = part.pops.find((p) => p.card !== "dish");
    // the part's one card that pops on its own word, where the line really says that word
    const onWord = part.pops.find((p) => p.onWord);
    const wordEntry = onWord ? say.entry(onWord.word) : null;
    const wordSaid = !!wordEntry && line.tokens.some((tk) => tk.word === wordEntry.id);
    let wordIt = null;
    const wordHeard = new Promise((res) => (wordIt = res));
    // heard: a clip of the line really started (never a clip that failed to load, a piece with no voice, a sound asleep)
    const spoken = say.speak(line, { onHeard: () => ((wasHeard = true), heardIt()), onWord: wordSaid ? { word: wordEntry.id, then: wordIt } : null }).then(() => room.reading(false));
    // a line no voice says is still given its time to be read, so a silent order is never hurried
    const quiet = Math.max(O.silentMin, Math.min(O.silentMax, O.silentBase + O.silentPerLetter * line.text.length)) * O.quietShare;
    const readTime = wait(quiet);
    const said = Promise.race([spoken.then(() => (wasHeard ? null : readTime)), wait(quiet + O.voiceCapMs)]);
    // the person talks for as long as their line is said, whatever its cards do meanwhile (held, a lesson, a flight): the
    // room's to end, and its talk ends with the scene's lifetime too, skipped or over
    room.says(e.seat, said, life);
    // (a line heard waits for a card's own word; a line no voice says shows it as its other cards would show)
    const waitsForWord = (p) => p.onWord && wasHeard && wordSaid;
    // (a clip still loading is waited for as long as the player itself waits for it: the card never pops before the word)
    yield Promise.race([heard, spoken, wait(kit.voice.loadMs)]);
    if (dishPop) {
      if (waitsForWord(dishPop)) yield Promise.race([wordHeard, spoken]);
      const dishCard = ui.cards.pop(e.seat, null, { line: say.line(person.dishCard, { row: true }), pic: picOf("dish", person) });
      yield Promise.all([holdOf(round, dishPop.word), dishPop.withLine ? said : null]);
      const gone = dishCard.out();
      if (rowPop) yield gone;
    }
    if (rowPop) {
      if (waitsForWord(rowPop)) yield Promise.race([wordHeard, spoken]);
      if (head) ui.cards.open(e.seat);
      // (a headline that names a thing lands it as an item's line does: the place before what lands at the row's left)
      ui.cards.lead(e.seat, part.lands);
      big = ui.cards.pop(e.seat, rowPop.card);
    }
    // (a part with no card of its own waits only for its line)
    yield Promise.all([rowPop ? holdOf(round, rowPop.word) : null, rowPop && !rowPop.withLine ? null : said]);
    if (big) {
      // the first card that hides a part: the order waits while the child taps each hidden part open; it is met for good
      // the moment it plays, so a round left early never shows it again
      if (e.lesson) {
        if (meet) meet(e.lesson);
        yield big.lesson();
        send({ type: "lessoned" });
      }
      yield big.fly();
      big = null;
    }
    // (the rest of the sentence, after a card held only its word's time has gone)
    if (rowPop && !rowPop.withLine) yield said;
    if (head && !rowPop) {
      yield wait(O.partGap);
      ui.cards.open(e.seat);
      yield wait(O.cardOpen);
    } else yield wait(O.partGap);
    send({ type: "said" });
  }

  /** A new size of the play area: the big card's place is worked out again, and the bubble placed beside it. */
  function relayout() {
    if (!room || !saying) return;
    room.placeBubble(null);
    const card = ui.cards.bigPlace(room.inTheWay(), room.bubbleBox(), { again: true, bubbles: () => everyBubble(saying.round) });
    room.placeBubble({ ...card, gap: O.bubbleGap });
  }

  return {
    /** The room and every picture its cards will show, all of it before the first card pops. */
    pictures: (round) => roomRefs({ roomArt, people, standing: round.people }).concat(round.order.for.flatMap((p) => p.items.map((i) => picOf(i, p)).concat(picOf("dish", p), people[p.who].face))),
    enter(state, round, lifetime) {
      life = lifetime;
      ui.cards.seats.forEach((s, i) => (s.el.hidden = true));
      // after a greeting the same people are already at the counter: they stay, and never walk in again (the round is a
      // new object after every scene, so the room is known by who stands in it)
      const lift = atLevel(kit.room.liftByPeople, round.people.length);
      const here = !!ui.room && ui.room.key === roomKey(round.people, lift) && stage.showing() === "room";
      room = here ? ui.room : createRoom({ stage, kit, roomArt, people, standing: round.people, lift, life: roundLife });
      ui.room = room;
      life.onResize(relayout);
      stage.uncover();
      life.onTap({ view: "room", x: -kit.room.far, y: -kit.room.far, w: 2 * kit.room.far + stage.sheet.w, h: 2 * kit.room.far + stage.sheet.h }, () => send({ type: "skip" }));
      return life.go(function* () {
        if (!here) {
          yield room.walkIn(life);
          yield wait(O.walkWait - O.walkIn);
        }
      });
    },
    // (nothing of the order is said until the room is drawn: a skip while the people walk in ends it before it is heard)
    on(events, state, round) {
      for (const e of events) {
        if (e.type === "part") life.go(sayPart(e, round));
        else if (e.type === "landed") ui.cards.land(e.seat, e.items);
        else if (e.type === "person" && e.seat > 0) ui.cards.fold(e.seat - 1);
        else if (e.type === "repeat") {
          const seat = round.order.for.findIndex((p) => p.who === e.who);
          const p = round.order.for[seat];
          ui.cards.replay(seat, e.dishCard ? { line: say.line(p.dishCard, { row: true }), pic: picOf("dish", p) } : null);
        }
        // (a skip ends the scene: its voice, every talk with it, ends with the scene's lifetime)
      }
    },
    probe: () => (room ? room.probe() : []),
    // (its closing's own lifetime: the cards are let land before the next scene)
    async leave(state, round, closing) {
      saying = null;
      if (big) big.remove();
      big = null;
      document.querySelectorAll("#over .pop, body > .pop").forEach((el) => el.remove());
      room.bubble(null);
      ui.cards.landAll();
      await closing.wait(O.holdAlong);
    },
  };
}
