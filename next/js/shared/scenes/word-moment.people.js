/*
 * The word moment's people act (Zafar's scene, 11 Dec: the game sheet that first shows it keeps his words): two of the
 * family stand behind the counter, much like the scene where an order is said, each with a dish in front of them, midway on the
 * counter. Each in turn says their line in their own voice; the first pulls the dish to them and takes the tick, the second
 * pushes it to the counter's edge and takes the no sign of every "no" card (Zafar, 12 Dec: not the cross). Each face
 * shows it: a person shows their side's pose once they have spoken. Then each dish is framed and named by the shared word
 * moment (./word-moment.view.js), its card showing the dish with its mark. People who move (a thumb up, a head shake and a
 * wave) are a later art run; until then the dish moves and the poses are the family's own pictures. Its sizes and times
 * are the kit's (data/kit.json wordMoment.people, marks; a person talking, room.talk).
 *
 *   peopleMoment({ stage, kit, say, sounds, people, moment }) -> the word moment's act
 *     people: the family (data/people.json people): each one's figure, voice and whether an elder
 *     moment: { id, art: { dish }, sides: [{ who, art: { pose }, says, register?, card, dish: "near" | "edge", mark }] }
 *       who: one of the family; pose: their picture once they have spoken; says: the line they say (a meaning, built by
 *       the language engine); card: what the word card says (a meaning, as a card's row); mark: "yes" or "no"
 */
import { drawGround, groundArt } from "./word-moment.ground.js";
import { stampMark } from "./word-moment.marks.js";

const el = (tag, parent) => {
  const e = document.createElement(tag);
  parent.appendChild(e);
  return e;
};
const DISH = ["near", "edge"];

export function peopleMoment({ stage, kit, say, sounds, people, moment }) {
  const K = kit.wordMoment.people;
  const T = kit.room.talk;
  const file = (ref) => stage.art.file(ref);
  if (moment.sides.length !== K.at.length) throw new Error(`word moment "${moment.id}": the people act shows ${K.at.length} people`);
  moment.sides.forEach((s) => {
    if (!people[s.who]) throw new Error(`word moment "${moment.id}": nobody called "${s.who}" in the family`);
    if (!DISH.includes(s.dish)) throw new Error(`word moment "${moment.id}": a dish is pulled "near" or pushed to the "edge", not "${s.dish}"`);
  });
  const figureOf = (s) => people[s.who].figure;

  return {
    pictures: () => [groundArt(kit), moment.art.dish, ...new Set(moment.sides.flatMap((s) => [figureOf(s).neutral, figureOf(s).talk, s.art.pose]))],
    draw({ pane, area, life, frames }) {
      const wait = (ms) => life.wait(ms);
      const { lineY, backY, lipY } = drawGround({ stage, kit, pane, area });
      // each person as tall as the tallest may be, by their own scale (the family's sizes beside each other), resting their
      // arms on the counter's back edge: what is below their arms is behind the counter
      const seen = (s) => figureOf(s).armTop * figureOf(s).scale;
      const k = Math.min(area.h * K.tallest, backY - K.top) / Math.max(...moment.sides.map(seen));
      const tallest = Math.max(...moment.sides.map(seen)) * k;
      // the dish, its foot midway on the counter, between its back edge and its lip
      const [dw, dh] = stage.art.size(moment.art.dish);
      const D = stage.thingBox(moment.art.dish);
      const g = tallest * K.dish;
      const ph = g / D.h;
      const pw = (ph * dw) / dh;
      const midY = (backY + lipY) / 2;
      const slots = moment.sides.map((side, i) => {
        const f = figureOf(side);
        const cx = area.w * K.at[i];
        const [fw, fh] = stage.art.size(f.neutral);
        const [w, h] = [fw * f.scale * k, fh * f.scale * k];
        const person = el("img", pane);
        person.src = file(f.neutral);
        const below = (fh - f.armTop) * f.scale * k;
        Object.assign(person.style, { left: `${cx - w / 2}px`, top: `${backY - f.armTop * f.scale * k}px`, width: `${w}px`, height: `${h}px`, maxWidth: "none", clipPath: `inset(0 0 ${below}px 0)` });
        // the dish in its own box, its foot's middle the point it is placed and sized by
        const dish = el("div", pane);
        const footX = pw * (D.x + D.w / 2);
        const footY = ph * (D.y + D.h);
        Object.assign(dish.style, { left: `${cx - footX}px`, top: `${midY - footY}px`, width: `${pw}px`, height: `${ph}px`, transformOrigin: `${footX}px ${footY}px` });
        const img = el("img", dish);
        img.src = file(moment.art.dish);
        Object.assign(img.style, { position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" });
        let marked = null;
        let at = { y: midY, scale: 1 };
        const put = ({ y, scale }) => (dish.style.transform = `translate(0, ${y - midY}px) scale(${scale})`);
        return {
          word: side.card,
          register: side.register || null,
          art: moment.art.dish,
          side,
          person,
          // the frame and the card: the dish as it stands, after it has moved
          get cx() {
            return cx;
          },
          get cy() {
            return at.y - (g * at.scale) / 2;
          },
          get w() {
            return pw * D.w * at.scale;
          },
          get h() {
            return g * at.scale;
          },
          cardW: Math.min(K.cardOf * g, area.w / moment.sides.length - K.cardRoom),
          /** The dish slides to its place: to the person, onto the counter's back edge; or away, to its lip. */
          slide: () => {
            const from = at;
            const to = side.dish === "near" ? { y: backY + (midY - backY) * 0.1, scale: K.near } : { y: lipY, scale: K.edge };
            return frames(K.slideMs, (u) => {
              const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
              at = { y: from.y + (to.y - from.y) * e, scale: from.scale + (to.scale - from.scale) * e };
              put(at);
            });
          },
          mark: () => (marked = stampMark({ kit, sounds, parent: dish, box: { x: pw * D.x, y: ph * D.y, w: pw * D.w }, kind: side.mark, pop: true })),
          hide: () => (dish.style.visibility = "hidden"),
          // its card's picture: the dish with its mark
          picture(well) {
            well.querySelectorAll("img").forEach((x) => x.remove());
            const [ww, wh] = [well.clientWidth, well.clientHeight];
            const s = (wh * K.cardFill) / g;
            const v = el("div", well);
            Object.assign(v.style, { position: "absolute", left: `${ww / 2 - footX * s}px`, top: `${(wh + g * s) / 2 - footY * s}px`, width: `${pw * s}px`, height: `${ph * s}px` });
            const pic = el("img", v);
            pic.src = file(moment.art.dish);
            Object.assign(pic.style, { position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" });
            if (marked) stampMark({ kit, sounds, parent: v, box: { x: pw * s * D.x, y: ph * s * D.y, w: pw * s * D.w }, kind: marked });
          },
        };
      });

      /** A person says their line in their own voice, their talking picture flapping open and shut as they do. */
      const speak = function* (s) {
        const p = people[s.side.who];
        const line = say.line(s.side.says, { ...(s.side.register ? { register: s.side.register } : {}), voice: p.voice, elder: p.elder });
        let talking = true;
        const flap = life.go(function* () {
          while (talking) {
            s.person.src = file(p.figure.talk);
            yield wait(T.openMs);
            s.person.src = file(p.figure.neutral);
            yield wait(T.shutMs[0] + Math.random() * (T.shutMs[1] - T.shutMs[0]));
          }
        });
        yield Promise.all([say.speak(line), s.slide()]);
        talking = false;
        yield flap;
        s.person.src = file(s.side.art.pose);
      };

      return {
        slots,
        // each person in turn: their line said as the dish moves, their pose, then the dish's mark
        play: () =>
          life.go(function* () {
            yield wait(K.startMs);
            for (const [i, s] of slots.entries()) {
              if (i) yield wait(K.beatMs);
              yield* speak(s);
              s.mark();
              yield wait(kit.wordMoment.marks.popMs);
            }
          }),
      };
    },
  };
}
