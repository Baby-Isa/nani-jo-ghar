/*
 * The word moment's change act: the same picture twice, one thing changing while the child watches (Zafar, 11 Dec;
 * docs/curriculum/grammar-in-play.md 8 (a) 33). Two vessels stand on the counter; a thing comes to the first and goes in
 * (poured, dipped or dropped: the vessel may turn into its after picture as it does, a spoon come out wet), then comes to
 * the second and is turned away, and the second takes the no sign of every "no" card. (A thing dipped is tipped into the
 * vessel's mouth, as a spoonful is tipped in, and comes out as its after picture.) Each is then framed and named by
 * the shared word moment (./word-moment.view.js), its card showing it as the scene left it. A moment may come in parts,
 * the same pair again with another thing (with and without: milk, then cardamom), each part its own pair, played in turn.
 * Everything it shows is data (a game's settings, `moments`: docs/architecture.md); its sizes and times are the kit's
 * (data/kit.json wordMoment.change, marks).
 *
 *   changeMoment({ stage, kit, sounds, moment }) -> the word moment's act
 *     moment: { id, parts?: [part], ...part }   part: { art: { vessel, thing }, how: "pour" | "dip" | "drop", size, into?,
 *       sides: [{ goes: "in" | "away", card, register?, art?: { after?, thingAfter? } }] }
 *       vessel: the picture of what stands on the counter; thing: what comes to it, size its longer side in vessel heights,
 *       into the share across it that goes into the vessel (a spoon's bowl; its middle by default);
 *       after: the vessel once the thing is in; thingAfter: the thing as it comes out (a wet spoon); card: the meaning its
 *       word card says, a card's row (the language engine builds it; ./word-moment.view.js)
 */
import { drawGround, groundArt } from "./word-moment.ground.js";
import { stampMark } from "./word-moment.marks.js";
import { momentParts } from "./conversation.rules.js";

const el = (tag, cls, parent) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  parent.appendChild(e);
  return e;
};

const HOW = ["pour", "dip", "drop"];

export function changeMoment({ stage, kit, sounds, moment }) {
  const K = kit.wordMoment.change;
  const parts = momentParts(moment);
  parts.forEach((p) => {
    if (!HOW.includes(p.how)) throw new Error(`word moment "${moment.id}": a thing goes in by ${HOW.join(", ")}, not "${p.how}"`);
    if (p.sides.length !== 2 || p.sides[0].goes !== "in" || p.sides[1].goes !== "away") throw new Error(`word moment "${moment.id}": a pair, the thing going in and then turned away`);
  });
  const file = (ref) => stage.art.file(ref);

  return {
    pictures: () => [groundArt(kit), ...new Set(parts.flatMap((p) => [p.art.vessel, p.art.thing, ...p.sides.flatMap((s) => Object.values(s.art || {}))]))],
    draw({ pane, area, life, frames }) {
      const wait = (ms) => life.wait(ms);
      const lineY = area.h * kit.wordMoment.ground.lineMax;
      /**
       * A part's measures: its vessel as drawn (its picture's empty margin left out: stage.thingBox), and the most its
       * vessel may be tall: wide enough for both and the room at the sides, low enough for the thing held over it (a
       * dipped thing held as much higher as its tip lowers it).
       */
      const measure = (p) => {
        const [vw, vh] = stage.art.size(p.art.vessel);
        const T = stage.thingBox(p.art.vessel);
        const [tw, th] = stage.art.size(p.art.thing);
        const tLong = Math.max(tw, th);
        const across = (p.sides.length - 1) * K.pitch + K.side * 2 + (vw / vh) * T.w;
        const dipping = p.how === "dip" ? Math.sin((Math.abs(K.dipTip) * Math.PI) / 180) * (1 - 2 * (p.into == null ? 0.5 : p.into)) * p.size * (tw / tLong) : 0;
        const most = Math.min(area.h * K.most, area.w / across, (lineY - K.topMin) / (1 + K.gap + p.size * (th / tLong) + dipping));
        return { vw, vh, T, tw, th, tLong, dipping, most };
      };
      const measured = parts.map(measure);
      // one size for every part, so the next pair takes the place of the one before without a jump
      const g = Math.min(...measured.map((m) => m.most));
      return {
        parts: parts.map((p, i) => {
          const box = el("div", "wm-part", pane);
          Object.assign(box.style, { inset: 0, visibility: i ? "hidden" : "visible" });
          return drawPart(p, box, measured[i]);
        }),
      };

      /** One pair: the counter, its two vessels, and the thing; its play, the thing going in and then turned away. */
      function drawPart(p, box, { vw, vh, T, tw, th, tLong, dipping }) {
        drawGround({ stage, kit, pane: box, area });
        const n = p.sides.length;
        // its foot on the counter line
        const ph = g / T.h;
        const pw = (ph * vw) / vh;
        const thing = { w: (g * p.size * tw) / tLong, h: (g * p.size * th) / tLong };
        const slots = p.sides.map((side, i) => {
          const cx = area.w / 2 + (i - (n - 1) / 2) * K.pitch * g;
          const vessel = el("div", "", box);
          const left = cx - pw * (T.x + T.w / 2);
          const top = lineY - ph * (T.y + T.h);
          Object.assign(vessel.style, { left: `${left}px`, top: `${top}px`, width: `${pw}px`, height: `${ph}px` });
          const before = el("img", "", vessel);
          before.src = file(p.art.vessel);
          const after = side.art && side.art.after ? el("img", "", vessel) : null;
          if (after) (after.src = file(side.art.after)), (after.style.opacity = 0);
          [before, after].filter(Boolean).forEach((img) => Object.assign(img.style, { position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" }));
          const thingBox = { cx, cy: lineY - (g * T.h) / 2, w: pw * T.w, h: g };
          let marked = null;
          return {
            word: side.card,
            register: side.register || null,
            art: (side.art && side.art.after) || p.art.vessel,
            ...thingBox,
            rimY: lineY - g,
            cardW: Math.min(K.cardOf * g, area.w / n - K.cardRoom),
            vessel,
            after,
            side,
            mark: (kind) => (marked = stampMark({ kit, sounds, parent: vessel, box: { x: pw * T.x, y: ph * T.y, w: pw * T.w }, kind, pop: true })),
            hide: () => (vessel.style.visibility = "hidden"),
            // its card's picture: the vessel as the scene left it, with its mark
            picture(well) {
              well.querySelectorAll("img").forEach((img) => img.remove());
              const [ww, wh] = [well.clientWidth, well.clientHeight];
              const h = wh * K.cardFill;
              const k = h / g;
              const v = el("div", "", well);
              Object.assign(v.style, { position: "absolute", left: `${ww / 2 - pw * k * (T.x + T.w / 2)}px`, top: `${(wh - h) / 2 - ph * k * T.y}px`, width: `${pw * k}px`, height: `${ph * k}px` });
              const img = el("img", "", v);
              img.src = file(after && after.style.opacity !== "0" ? side.art.after : p.art.vessel);
              Object.assign(img.style, { position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" });
              if (marked) stampMark({ kit, sounds, parent: v, box: { x: pw * k * T.x, y: ph * k * T.y, w: pw * k * T.w }, kind: marked });
            },
          };
        });

        // the thing, drawn in its own box so it turns about its middle; off to the right, above the first vessel
        const holder = el("div", "", box);
        Object.assign(holder.style, { width: `${thing.w}px`, height: `${thing.h}px`, transformOrigin: "50% 50%" });
        const pic = el("img", "", holder);
        pic.src = file(p.art.thing);
        Object.assign(pic.style, { position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" });
        // where it is held over a vessel, its foot a gap above the rim: a pour from just beside it, to its right; a dip or a
        // drop with the part of it that goes in (into, a share across it) over the vessel's middle. A dip tips that part
        // down into the vessel's mouth, turning about the thing's other end, so it is held as much higher as the tip lowers it
        const into = p.into == null ? 0.5 : p.into;
        const dipDrop = dipping * g;
        if (p.how === "dip") holder.style.transformOrigin = `${(1 - into) * 100}% 50%`;
        const over = (s) => ({ x: p.how === "pour" ? s.cx + s.w / 2 + thing.w * (0.5 + K.beside) : s.cx + thing.w * (0.5 - into), y: s.rimY - g * K.gap - thing.h / 2 - dipDrop });
        const place = ({ x, y }, turn = 0) => Object.assign(holder.style, { left: `${x - thing.w / 2}px`, top: `${y - thing.h / 2}px`, transform: `rotate(${turn}deg)` });
        const offAt = { x: area.w + thing.w, y: over(slots[0]).y };
        place(offAt);
        // a dip or a drop goes into the vessel: what is below its rim is hidden, as it goes into the tea
        const inside = (s) => (holder.style.clipPath = s ? `inset(0 0 ${Math.max(0, parseFloat(holder.style.top) + thing.h - s.rimY)}px 0)` : "none");
        /** The thing moved from where it is to (x, y), turned to `turn`, over ms, eased. */
        const glide = (to, turn, ms) => {
          const from = { x: parseFloat(holder.style.left) + thing.w / 2, y: parseFloat(holder.style.top) + thing.h / 2, turn: parseFloat((holder.style.transform.match(/-?[\d.]+/) || [0])[0]) };
          return frames(ms, (u) => {
            const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
            place({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }, from.turn + (turn - from.turn) * e);
          });
        };

        /** The thing goes into the first vessel: poured over it, dipped into it, or dropped in. */
        const goIn = function* (s) {
          const at = over(s);
          yield glide(at, 0, K.moveMs);
          if (p.how === "pour") {
            yield glide(at, K.tip, K.tipMs);
            sounds.play(K.sounds.pour);
            if (s.after) yield frames(K.pourMs, (u) => (s.after.style.opacity = u));
            else yield wait(K.pourMs);
            yield glide(at, 0, K.tipMs);
          } else if (p.how === "dip") {
            yield glide(at, K.dipTip, K.tipMs);
            sounds.play(K.sounds.dip);
            if (s.side.art && s.side.art.thingAfter) pic.src = file(s.side.art.thingAfter);
            if (s.after) yield frames(K.pourMs, (u) => (s.after.style.opacity = u));
            else yield wait(K.pourMs);
            yield glide(at, 0, K.tipMs);
            // (it goes, and comes back to the next with a fresh spoonful)
            yield glide(offAt, 0, K.moveMs);
          } else {
            const following = life.onTick(() => inside(s));
            yield glide({ x: at.x, y: s.rimY + thing.h }, 0, K.dropMs);
            following();
            sounds.play(K.sounds.drop);
            if (s.after) s.after.style.opacity = 1;
            holder.style.visibility = "hidden";
            place(offAt);
            inside(null);
          }
        };
        /** The thing comes to the second vessel, is held a moment, and is turned away; the vessel takes the no sign. */
        const turnAway = function* (s) {
          holder.style.visibility = "visible";
          pic.src = file(p.art.thing);
          yield glide(over(s), 0, K.moveMs);
          yield wait(K.holdMs);
          sounds.play(K.sounds.away);
          s.mark("no");
          yield glide(offAt, K.turn, K.moveMs);
        };

        return {
          el: box,
          slots,
          play: () =>
            life.go(function* () {
              yield wait(K.startMs);
              yield* goIn(slots[0]);
              yield wait(K.restMs);
              yield* turnAway(slots[1]);
            }),
        };
      }
    },
  };
}
