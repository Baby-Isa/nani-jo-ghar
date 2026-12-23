/*
 * A word moment by itself (index.html?moment=<id>, or ?game=<game>&moment=<id> for a game's own), for grown-ups from the
 * labs page: the kit's moment from its file (data/moments/<id>.json), or the game's from its settings (`moments`, every
 * one, switched on or off in play), made a scene (js/shared/scenes/word-moment.scene.js momentScene) and played by the
 * runner. It plays once; a tap anywhere plays it again, as often as wanted, never kept in anyone's record.
 *
 *   playMoment({ id, game?, kit, stage, say, life, onError })     life() -> each play's lifetime (the page's)
 */
import { loadJSON as json } from "../core/env.js";
import { createRunner } from "./runner.js";
import { createSounds } from "./kit/sounds.js";
import { momentScene } from "./scenes/word-moment.scene.js";

/** The moment called id: the game's own, where a game is named, else the kit's. */
async function momentOf(id, game) {
  if (!game) return { ...(await json(`data/moments/${id}.json`)), id };
  const settings = await json(`data/games/${game}.json`);
  const m = ((settings.moments && settings.moments.list) || []).find((x) => x.id === id);
  if (!m) throw new Error(`${game} has no word moment called "${id}"`);
  return m;
}

export async function playMoment({ id, game = null, kit, stage, say, life, onError }) {
  if (!/^[a-z-]+$/.test(id)) throw new Error("which word moment? add ?moment= to the address");
  if (game && !/^[a-z-]+$/.test(game)) throw new Error("which game's word moment? ?game= names it");
  // (a moment's id is its file's name, or its id in the game's settings)
  const [moment, { people }] = await Promise.all([momentOf(id, game), json("data/people.json")]);
  let run = null;
  const scene = momentScene({ moment, stage, say, kit, people, sounds: createSounds({ kit, say, stage }), send: (move) => run.send(move) });
  const once = () => {
    run = createRunner({ scenes: [scene], round: { seed: 1, met: {} }, load: (ids) => stage.load(ids), life, onError, onEnd: () => document.addEventListener("pointerdown", once, { once: true }) });
    globalThis.njg = { run, stage, say }; // (for the checks, as on the game's page)
    run.start();
  };
  once();
}
