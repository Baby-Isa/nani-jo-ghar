/*
 * The page's start. It names no game: the game comes from the address (?game=, ?level=), its settings name its
 * family, and the family hands the runner its list of scenes. ?moment=<id> plays one word moment by itself instead
 * (js/shared/moment-page.js), for the labs page; ?lab=<id> starts the game's round at a lab its family offers (the
 * kitchen's "wrong-order": js/kitchen/lab.rules.js). The way home (data/kit.json home) is leave(ended): a round ended
 * with "All games", or the cog's home part-way (handed to the family in parts).
 */
import { createArt } from "./shared/art.js";
import { createSay } from "./shared/say.js";
import { createStage } from "./shared/stage.js";
import { createFrame, setLook } from "./shared/frame.js";
import { createRunner } from "./shared/runner.js";
import { newRound, levelsOf } from "./shared/round.js";
import { linesOf } from "./shared/lines.rules.js";
import { loadProgress, saveRound, meetNow, newPlayer, playerName, triedOf, OWN_PLAYER } from "./shared/progress.js";
import { loadJSON as json, build } from "./core/env.js";

const ask = new URLSearchParams(location.search);
/** Something broke: said plainly over the page, never a silent stop. */
function stopped(e) {
  const box = document.createElement("pre");
  box.className = "stopped";
  box.textContent = String(e.message);
  document.body.appendChild(box);
}

async function start() {
  const id = ask.get("game");
  const moment = ask.get("moment");
  if (!moment && (!id || !/^[a-z-]+$/.test(id))) throw new Error("which game? add ?game= to the address");
  // (a word moment by itself is the labs page's, for grown-ups: never in a store build, as the labs below)
  if (moment && build() === "store") throw new Error("labs are for testing only");
  const [kit, registry] = await Promise.all([json("data/kit.json"), json("data/art/registry.json")]);
  setLook(kit);
  const frame = createFrame({ kit });
  const art = createArt(registry, { build: build() });
  const stage = await createStage({ art, kit, frame, renderer: ask.get("draw") || "auto" });
  // the page's own lifetime on the stage's clock, never ended: the voice's pause between words, and each round's a part of it
  const page = stage.life();
  const progress = loadProgress(ask.get("player") || OWN_PLAYER);
  // who is playing goes to the language engine: the lines the child says take the child's own form
  const say = await createSay({ voice: kit.voice, wait: page.wait, child: progress.player });
  // a scene's lifetime is a part of its owner's, and the voice stops with it: whatever a scene said ends as it is left
  const sceneLife = (owner) => () => {
    const life = owner.child();
    life.onEnd(() => say.stop());
    return life;
  };
  // upright, the whole round waits where it is behind the turn card (pictures, moves, voice, sounds) and goes on when turned
  stage.onHold((on) => say.hold(on));
  frame.onResize(() => stage.hold(frame.upright()));
  // nothing is drawn or said before the fonts are in, the phone is on its side, and (on a phone) the first tap is made
  await frame.ready();
  if (moment) return (await import("./shared/moment-page.js")).playMoment({ id: moment, kit, stage, say, life: sceneLife(page), onError: stopped });

  const [settings, people] = await Promise.all([json(`data/games/${id}.json`), json("data/people.json")]);
  const family = settings.family;
  const [familySettings, { game }, familyCode] = await Promise.all([json(`data/${family}.json`), import(`./games/${id}/index.js`), import(`./${family}/index.js`)]);
  const level = Math.max(1, Math.min(levelsOf(kit), Number(ask.get("level")) || 1));
  // the game's lines map, made once: its own lines, its family's and the kit's, by slot, for the round and the scenes
  const lines = linesOf({ kit, family: familySettings, settings });
  // "New player" in the cog: the same link with a fresh player, started again (the plain link stays the child's)
  const player = {
    name: playerName(progress.id, kit.cog.player),
    renew() {
      const next = new URLSearchParams(location.search);
      next.set("player", newPlayer());
      location.search = next.toString();
    },
  };

  let last = null; // the round before's lifetime, ended as the next starts
  let running = null; // the round now and its runner
  /**
   * Home (data/kit.json home.address): the round's lifetime ends first, so nothing it started runs on, says or sounds (its
   * scenes' voices stop with it, its sounds' loops with the bag's), and the page goes, telling home which game came back,
   * at which level, for which player, and how it ended: "round" (a round was finished first, and kept as it ended) or
   * "left" (part-way: its words so far are kept, and nothing a finished round alone earns; Zafar, 7 Dec).
   */
  function leave(ended) {
    if (ended === "left" && running && !running.round.lab && running.run.tree().phase !== "ended") saveRound(progress, running.run.sofar(), kit.ladder, { left: true });
    if (last) last.end();
    const back = new URLSearchParams({ back: id, level: String(level), player: progress.id, ended });
    location.assign(`${kit.home.address}?${back}`);
  }
  async function play() {
    if (last) last.end();
    // the round's lifetime: its clock, its kit, and its scenes' lifetimes, each a part of it
    const roundLife = (last = page.child());
    const seed = Number(ask.get("seed")) || Math.floor(Math.random() * 2 ** 31);
    const round = newRound({ game: id, settings, people: people.people, level, seed, player: progress.player, ladder: progress.ladder, met: progress.met, today: new Date().toDateString(), best: progress.best, earned: progress.earned, tried: triedOf(progress), card: game.rules.card, lines });
    // a grown-up's lab from the labs page (?lab=wrong-order: the round opens on its dishes made, one wrong): never in a store
    // build, and never kept in anyone's record (its dishes are made up); the family says which labs it offers
    const lab = ask.get("lab");
    if (lab && build() === "store") throw new Error("labs are for testing only");
    if (lab) round.lab = lab;
    const parts = { game, settings, [family]: familySettings, kit, lines, people: people.people, stage, say, art, round, roundLife, player, leave, meet: (key) => !round.lab && meetNow(progress, key) };
    let run = null;
    const scenes = await familyCode.scenesWithViews({ ...parts, send: (move) => run.send(move), tree: () => run.tree() });
    run = createRunner({
      scenes,
      round,
      load: (ids) => stage.load(ids),
      life: sceneLife(roundLife),
      onError: stopped,
      onEnd(ended) {
        if (!round.lab) saveRound(progress, ended, kit.ladder);
        if (ended.choice === "again") play();
        else if (ended.choice === "leave") leave("round");
      },
    });
    running = { run, round };
    globalThis.njg = { run, stage, say, scenes, frame }; // for the checks, which play the page as a child would and read where it is
    // (behind the turn card the stage is held, so no time passes and nothing boils over)
    roundLife.onTick((ms) => !stage.held() && run.send({ type: "time", ms }));
    run.start();
  }
  await play();
}

start().catch((e) => {
  stopped(e);
  throw e;
});
