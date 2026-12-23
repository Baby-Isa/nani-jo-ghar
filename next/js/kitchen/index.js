/*
 * The stove-top kitchen, as the runner sees it: this family's list of scenes, in the order a round is played.
 * The runner has no list of its own; a caller such as story mode may pass a different one.
 *
 *   kitchenScenes({ game, settings, kitchen, kit, lines, views? }) -> [{ id, rules, view? }]      the rules alone
 *       lines: the game's lines map, made once by whoever starts the round (js/shared/lines.rules.js), each scene reading
 *       its slots from it
 *   scenesWithViews({ ...the same, stage, say, people, send, tree, round, roundLife, player?, meet? }) -> the same list with its drawing
 *       roundLife: the round's lifetime (js/shared/life.js), for the kit made once for the round (its bag: the cards, the
 *       light, the room standing, ui.roomFor({ standing, lift, nani?, walk?, speech?, home? }) -> { room, kept }; home: the
 *       big card has its home in this room, its stand on the back worktop: where an order is said)
 *       player: { name, renew() } who is playing, for the cog; meet(key): a first-time thing kept as it is shown
 *       leave("left"): the way home, for the cog's home button (js/main.js)
 *       round.lab "wrong-order" (the labs page): the list from the cooking on, its dishes made (./lab.rules.js)
 */
import { orderRules } from "../shared/scenes/order.rules.js";
import { greetingRules } from "../shared/scenes/greeting.rules.js";
import { checkRules, wordMomentRules, wordMomentOf, gameMoments, wellDoneRules, serveRules, endRules } from "../shared/scenes/conversation.rules.js";
import { cookRules } from "./cook.rules.js";
import { LAB_WRONG_ORDER } from "./lab.rules.js";
import { atLevel } from "../shared/round.js";

export function kitchenScenes({ game, settings, kitchen, kit, lines, views = () => null }) {
  if (!lines) throw new Error("kitchen: the scenes are handed the game's lines map");
  const parts = { game, settings, kitchen, kit, lines };
  const list = [
    ["word-moment", wordMomentRules(parts)],
    ["greeting", greetingRules(parts)],
    ["order", orderRules(parts)],
    ["check", checkRules(parts)],
    ["cook", cookRules(parts)],
    ["well-done", wellDoneRules(parts)],
    ["serve", serveRules(parts)],
    ["end", endRules(parts)],
  ];
  return list.map(([id, rules]) => ({ id, rules, view: views(id, rules) }));
}

/** The same list with a screen: the kit's cards and sounds are made once for the round and shared by its scenes. */
export async function scenesWithViews(parts) {
  const { game, settings, kitchen, kit, lines, stage, say, people, round, roundLife } = parts;
  const [{ createNaniBox }, { createCards }, { createSounds }, { showWrongOrder }, { orderView, orderSays }, conv, { cookView }, { createLight }, { createCog }, { greetingView }, { wordMomentView }, { pourMoment }, { momentView, momentsView }, { createRoom, roomKey }] = await Promise.all([
    import("../shared/kit/nani-box.js"),
    import("../shared/kit/order-card.js"),
    import("../shared/kit/sounds.js"),
    import("../shared/kit/wrong-order.js"),
    import("../shared/scenes/order.view.js"),
    import("../shared/scenes/conversation.view.js"),
    import("./cook.view.js"),
    import("../shared/kit/light.js"),
    import("../shared/kit/cog.js"),
    import("../shared/scenes/greeting.view.js"),
    import("../shared/scenes/word-moment.view.js"),
    import("./pour-moment.js"),
    import("../shared/scenes/word-moment.scene.js"),
    import("../shared/kit/people.js"),
  ]);
  const A = settings.art;
  const G = game.rules;
  // the kitchen as it is painted for this many people (the hob and oven where they show between them)
  const roomArt = atLevel(kitchen.art.room, round.people.length);
  const picOf = (item, person) => G.cardArt(item, person.asks, A) || kit.wordArt[item.word].art;
  const sounds = createSounds({ kit, say, stage });
  // (a round ended part-way, the way home, leaves no loop sounding)
  roundLife.onEnd(() => sounds.stopAll());
  document.querySelectorAll(".light").forEach((el) => el.remove());
  const ui = { round, sounds, serving: null, light: createLight({ kit, stage, life: roundLife }) };
  // the room standing now, the one place it is kept: the bag makes it on the round's lifetime. A scene asks for its people
  // where they stand; the room standing is kept if it has the same people and is still on show (the order after the
  // greeting: kept, so they never walk in again), else a new one is made in its place and the one before ends
  let standing = null;
  ui.roomFor = (opts) => {
    const kept = !!standing && standing.key === roomKey(opts.standing, opts.lift, !!opts.nani, !!opts.home) && stage.showing() === "room";
    if (!kept) {
      // (a room made in the place of another stands its people where they stood: at the serve everyone is back where they
      // ordered from, clear of where the card stood)
      const stood = standing ? standing.places() : {};
      if (standing) standing.end();
      standing = createRoom({ stage, kit, roomArt, people, ...opts, stood, home: opts.home ? ui.cards.home : null, life: roundLife });
    }
    return { room: standing, kept };
  };
  // (its home goes home part-way; the "?" and the recipe book do nothing yet)
  ui.cog = createCog({ stage, kit, sounds, player: parts.player, onPick: (pick) => pick === "home" && parts.leave && parts.leave("left") });
  // the side panel's ground: the stone of the shelf beside it over the worktop, the island's marble beside the room (the
  // style sheet shows the one that goes with the view on show: css/kit.css #side)
  stage.el.side.style.backgroundImage = `url(${stage.art.file(kit.art.panel)})`;
  // (its whole address: a variable's address is read from where the style sheet is, not from the page)
  stage.el.side.style.setProperty("--panel-room", `url("${new URL(stage.art.file(kit.art.panelRoom), document.baseURI).href}")`);
  stage.el.side.style.setProperty("--panel-room-w", `${kit.room.counter.join.width}px`);
  ui.nani = createNaniBox({ stage, say, kit, face: people.nani.face });
  ui.cards = createCards({ stage, say, kit, round, people, picOf, light: ui.light, sounds, life: roundLife, onPeek: (word, what) => parts.send({ type: "peek", word, what }), onFace: (seat) => parts.send({ type: stage.showing() === "room" ? "repeat" : "face", who: round.order.for[seat].who, vessel: seat }) });
  ui.itemWords = new Set(round.order.for.flatMap((p) => p.items.map((i) => say.entry(i.word).id)));
  // (the big card's home is told what this order will say, so its stand is the right size before the first word)
  ui.cards.home.says(() => orderSays(ui, round));
  ui.wrongOrder = (e, life, room, covered) => showWrongOrder({ say, kit, lines, sounds, cards: ui.cards, cog: ui.cog, right: e.right, wrong: e.wrong, room, covered, life });
  // a view may look at the state only while its own scene is the one being played
  const peekFor = (id) => () => (parts.tree().scene === id ? parts.tree().state : null);
  // the game's main word moment's act, as its settings name it: the kitchen's pour, or the kit's pictures (its own word cards
  // from its sides); "none", no such moment. Its other moments are the kit's acts (its settings' moments). The scene shows
  // whichever one its rules pick as the round starts, one a round; each moment's view is made the first time it is wanted
  const wm = wordMomentOf(settings);
  const acts = {
    pour: (v) => wordMomentView({ ...v, sounds, words: wm.words, wordCardArt: (word) => G.wordMomentArt(word, A), act: pourMoment({ ...v, sounds, kitchen }) }),
    pictures: (v) => momentView({ ...v, sounds, moment: wm }),
    none: () => null,
  };
  if (!acts[wm.act]) throw new Error(`word moment: the kitchen offers ${Object.keys(acts).join(", ")}, not "${wm.act}"`);
  const others = Object.fromEntries(gameMoments(settings).map((m) => [m.id, m]));
  const momentViews = {};
  const make = {
    "word-moment": (v, rules) => momentsView((id) => (momentViews[id] ||= id === wm.id ? acts[wm.act](v) : momentView({ ...v, sounds, moment: others[id] })), rules.pick),
    greeting: (v) => greetingView(v),
    order: (v) => orderView(v),
    cook: (v, rules) => cookView({ ...v, ctxOf: rules.ctxOf, steps: rules.steps }),
    "well-done": (v) => conv.wellDoneView(v),
    serve: (v) => conv.serveView({ ...v, trayArt: kitchen.art.servingTray, dishArt: A.served }),
    end: (v) => conv.endView({ ...v, endArt: kit.art.end }),
  };
  const views = (id, rules) => (make[id] ? make[id]({ ...parts, ui, roomArt, picOf, peek: peekFor(id) }, rules) : null);
  if (round.lab && round.lab !== LAB_WRONG_ORDER) throw new Error(`which lab? the kitchen offers "${LAB_WRONG_ORDER}", not "${round.lab}"`);
  const scenes = kitchenScenes({ game, settings, kitchen, kit, lines, views });
  // the labs page's wrong order starts at the cooking, its dishes already made (./lab.rules.js)
  return round.lab === LAB_WRONG_ORDER ? scenes.slice(scenes.findIndex((x) => x.id === "cook")) : scenes;
}
