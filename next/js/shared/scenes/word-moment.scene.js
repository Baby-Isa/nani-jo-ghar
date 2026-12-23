/*
 * A word moment as data becomes a scene here, by the act it names: the kit's pictures (./word-moment.pictures.js, the
 * default), its change act (./word-moment.change.js: a thing goes in, or is turned away) or its people act
 * (./word-moment.people.js: one pulls the dish close, one pushes it away). The shared word moment (./word-moment.view.js)
 * frames and names what the act shows. A moment comes from data/moments/<id>.json (the kit's own) or a game's settings
 * (`moments`, its own: docs/architecture.md).
 *
 *   momentScene({ moment, stage, say, kit, sounds, send, people }) -> { id, rules, view }   a moment as a scene for the
 *       runner, by itself (js/shared/moment-page.js); its id the moment's own
 *   momentView({ moment, stage, say, kit, sounds, send, people }) -> its view alone, for a family's list of moments
 *   momentsView(viewFor, pick) -> one view for a scene that plays whichever of several moments is due: viewFor(id), each
 *       moment's view, made once it is first wanted; pick(round): the moment due as the round starts (its rules' own)
 */
import { momentRules, momentCards } from "./conversation.rules.js";
import { wordMomentView } from "./word-moment.view.js";
import { picturesMoment } from "./word-moment.pictures.js";
import { changeMoment } from "./word-moment.change.js";
import { peopleMoment } from "./word-moment.people.js";

const ACTS = ["pictures", "change", "people"];

export function momentView({ moment, stage, say, kit, sounds, send, people }) {
  const act = moment.act || "pictures";
  if (!ACTS.includes(act)) throw new Error(`word moment "${moment.id}": the kit's acts are ${ACTS.join(", ")}, not "${act}"`);
  const words = momentCards(moment);
  if (act === "pictures") {
    const artOf = Object.fromEntries(moment.sides.map((s) => [s.word, s.art]));
    return wordMomentView({ stage, say, kit, sounds, send, words, wordCardArt: (word) => artOf[word], act: picturesMoment({ stage, kit, sounds, moment }) });
  }
  // (the moments for easy opposites take the snap's quicker times: about four seconds, 8 (a) 33)
  const shown = act === "change" ? changeMoment({ stage, kit, sounds, moment }) : peopleMoment({ stage, kit, say, sounds, people, moment });
  return wordMomentView({ stage, say, kit, sounds, send, words, wordCardArt: () => null, act: shown, pace: kit.wordMoment.brisk });
}

export function momentScene(parts) {
  const { moment } = parts;
  return { id: moment.id, rules: momentRules({ id: moment.id, words: momentCards(moment) }), view: momentView(parts) };
}

export function momentsView(viewFor, pick) {
  let now = null;
  return {
    pictures(round) {
      const m = pick(round);
      return m ? viewFor(m.id).pictures(round) : [];
    },
    enter(state, round, life) {
      now = viewFor(state.id);
      return now.enter(state, round, life);
    },
    on: (...a) => now && now.on && now.on(...a),
    leave: (...a) => now && now.leave && now.leave(...a),
  };
}
