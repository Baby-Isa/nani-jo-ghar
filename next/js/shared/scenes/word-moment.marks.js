/*
 * A mark drawn on in a word moment: the gold tick, or the no sign of every "no" card (Zafar, 12 Dec: not the cross),
 * in the top right corner of a thing as a "no" card has its sign, popping in as the wrong-order card stamps its marks (one
 * look for both: css/kit.css .wo-stamp, .wm-mark). Its size, place, time and sounds are the kit's (data/kit.json
 * wordMoment.marks).
 *
 *   stampMark({ kit, sounds, parent, box, kind, pop? }) -> kind      kind: "yes" (the tick) or "no" (the no sign)
 *     parent: the element it is drawn in; box: { x, y, w } the thing's own drawn box inside it, in px
 *     pop: it pops in with its sound; else it is drawn still and silent (as a word card's picture shows it)
 */
const KINDS = ["yes", "no"];

export function stampMark({ kit, sounds, parent, box, kind, pop = false }) {
  if (!KINDS.includes(kind)) throw new Error(`word moment: a mark is ${KINDS.join(" or ")}, not "${kind}"`);
  const M = kit.wordMoment.marks;
  const d = box.w * M.size;
  const mark = document.createElement("i");
  mark.className = "wm-mark";
  mark.dataset.kind = kind;
  Object.assign(mark.style, { position: "absolute", left: `${box.x + box.w * (1 - M.inset) - d}px`, top: `${box.y + box.w * M.inset}px`, width: `${d}px`, height: `${d}px` });
  parent.appendChild(mark);
  if (pop) {
    sounds.play(M.sounds[kind]);
    mark.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.12)", opacity: 1, offset: 0.65 }, { transform: "scale(1)", opacity: 1 }], { duration: M.popMs, easing: "ease-out" });
  }
  return kind;
}
