/*
 * The big card that pops as a thing is said, in its row card's own shape, then flies whole into its slot. Its place is
 * worked out once per order: beside the side panel, standing in its stand on the kitchen's back worktop (./card-stand.js;
 * Zafar, 7 Dec: "always come in the top left"), as wide as the play area lets it be but never taller than its share of the
 * play area's height (Zafar's red box) nor than the room above its stand, and smaller still until it touches nothing it
 * must keep clear of: the heads, and any box the room names in its own painting. Everything inside it is sized from its
 * width (--pw), so it scales as one picture. While it stands in its stand the lip hides its bottom edge, so the space under
 * its speaker grows by what is hidden and its picture gives it (Zafar, 8 Dec: "30B"); as it lifts off, that eases back, so
 * it lands in its slot in the row card's own format. It only ever enters and leaves its stand from above (Zafar, 9 Dec): it
 * arrives with a short drop into it, behind the lip, and leaves by rising just clear of the lip before it flies to its
 * slot, so it never goes through the stand's front (./card-stand.js dropOf, liftOf). A card with no stand under it (one
 * said again on the cook screen) pops where it stands, as it always did.
 *
 *   const big = createBigCard({ stage, say, kit, round, panel, wordCard, light, sounds, life })
 *       life: its cards' (the round's lifetime: js/shared/life.js)
 *   big.place(slotEl, clear?, bubble?, { again?, bubbles? }) -> { x, y, w, h }   in the play area's px, as `clear` is: the
 *       boxes to keep clear of (the room's inTheWay()); again: afresh, at a new size; bubbles() -> every bubble of this
 *       order where it would sit, each to be whole in the play area once moved beside the card (read only when placing)
 *   big.pop(src, slotEl) -> { el, fly(), out(), lesson(), remove() }   src: { el?, line, pic, word }
 *   big.home(slotEl) -> { right(), lay(), off(), says(fn) }   the card's home for the room it stands in: right() -> the
 *       right edge of the card's place before anyone is in its way (the people stand clear of it: ./people.js), lay(): the
 *       stand drawn under the card's place as it is now (the room calls it as it is framed), off(): the stand gone with its
 *       room; says(fn): fn() -> the words of every bubble of this order, so the card's place leaves room beside it for the
 *       widest from the start, and its stand never changes size once the order begins
 */
import { revealLesson, wireSpeaker, spaceWords } from "./word-card.js";
import { createMove } from "./move.js";
import { createStand } from "./card-stand.js";
import { atLevel } from "../round.js";

export function createBigCard({ stage, say, kit, round, panel, wordCard, light, sounds, life }) {
  const O = kit.order;
  const stand = createStand({ stage, kit });
  let kept = null;
  let said = () => []; // the words of every bubble of this order
  const widest = { at: "", w: 0 };
  /**
   * The widest bubble of this order as it would show at this size of the screen, measured on the page and never drawn: a
   * bubble level with the card sits beside it, so the card leaves it room to be whole in the play area.
   */
  function widestSaid(play) {
    const at = `${play.w}x${play.h}`;
    if (widest.at === at) return widest.w;
    const el = Object.assign(document.createElement("div"), { className: "bubble" });
    el.style.visibility = "hidden";
    stage.el.over.appendChild(el);
    const w = Math.max(0, ...said().map((html) => ((el.innerHTML = `<span class="text">${html}</span>`), el.getBoundingClientRect().width)));
    el.remove();
    Object.assign(widest, { at, w });
    return w;
  }
  // the big cards showing now (one, or the dish's own card beside it), placed again at a new size unless already flying
  const showing = new Set();
  const setBig = (el, b) => {
    Object.assign(el.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
    el.style.setProperty("--pw", `${b.w}px`);
  };

  /**
   * The row card's shape, height over width, read with its card open for that one measure (a folded card's row has no
   * height of its own yet) in the same turn, nothing drawn between.
   */
  function shapeOf(card) {
    // (a person's card not yet shown is measured all the same: shown for the measure only)
    const unseen = card.closest("[hidden]");
    if (unseen) unseen.hidden = false;
    const body = card.closest(".ocard-body");
    const was = body ? body.style.cssText : "";
    if (body) Object.assign(body.style, { transition: "none", gridTemplateRows: "1fr" });
    // (its row spaced as it stands now: a card just shown has not been spaced at its size yet)
    spaceWords([...card.parentElement.children], kit);
    const r = card.getBoundingClientRect();
    if (body) {
      // back as it was with no move drawn: the fold is laid out again before its own transition returns
      body.style.gridTemplateRows = "";
      void body.offsetHeight;
      body.style.cssText = was;
    }
    if (unseen) unseen.hidden = true;
    return r.width > 0 && r.height > 0 ? r.height / r.width : O.bigShape;
  }

  /**
   * The card's place before anyone is in its way, as a share k of its full size: for this many people, never taller than
   * its share of the play area's height, nor than the room between the top of the play area and its stand, nor so wide that
   * the order's widest bubble could not be whole beside it; its foot in the stand at every size.
   */
  function sized(slotEl) {
    const play = stage.size();
    const shape = shapeOf(slotEl);
    const [x, top] = O.bigAt;
    const w0 = Math.min(O.bigW, play.w * O.bigOfW, play.h * O.bigWOfH) * atLevel(O.bigByPeople, round.order.for.length).zoom;
    // (the room above its stand, and above that the little it rises to leave the stand: ./card-stand.js liftOf)
    const room = Math.min((stand.footOf(0) - top) / (shape + stand.under), (stand.footOf(0) - stand.keep) / (shape + stand.under + stand.rise));
    const beside = play.w - kit.room.edge - O.bubbleGap - widestSaid(play) - x;
    const w = Math.max(w0 * O.bigMinZoom, Math.min(w0, (play.h * O.bigMaxOfH) / shape, room, beside));
    return (k) => ({ x, y: stand.footOf(w * k) - w * shape * k, w: w * k, h: w * shape * k });
  }
  // (the stand follows the card's place for as long as it is up: its room's to put up and take down, by the card's home)
  const lay = (slotEl, up = stand.up()) => up && stand.draw(kept || sized(slotEl)(1));

  function place(slotEl, clear = [], bubble = null, { again = false, bubbles = () => [] } = {}) {
    if (again) kept = null;
    if (kept) return kept;
    const play = stage.size();
    const box = sized(slotEl);
    const gap = O.bigHeadGap;
    const touches = (b) => clear.some((c) => c.x - gap < b.x + b.w && c.x + c.w + gap > b.x && c.y - gap < b.y + b.h && c.y + c.h + gap > b.y);
    let k = 1;
    while (k > O.bigMinZoom && touches(box(k))) k -= O.zoomStep;
    // and smaller until the speaker's bubble, level with it, need only move a little aside (no bubble: the card is placed
    // where nobody speaks, as an order skipped before its first part and then said again from a face in the kitchen)
    const aside = (b) => (bubble.y < b.y + b.h && bubble.y + bubble.h > b.y ? b.x + b.w + O.bubbleGap - bubble.x : 0);
    while (bubble && k > O.bigMinZoom && aside(box(k)) > bubble.w * O.bubbleShift) k -= O.zoomStep;
    // and smaller still until every bubble of the order, level with it and moved beside it, is whole in the play area: the
    // card keeps one place for the whole order, so a later speaker's longer line is allowed for too
    const all = bubbles();
    const edge = kit.room.edge;
    const cut = (b) => all.some((u) => u.y < b.y + b.h && u.y + u.h > b.y && u.x < b.x + b.w + O.bubbleGap && b.x + b.w + O.bubbleGap + u.w > play.w - edge);
    while (k > O.bigMinZoom && cut(box(k))) k -= O.zoomStep;
    kept = box(k);
    if (again) showing.forEach((el) => el.dataset.flying || setBig(el, kept));
    lay(slotEl);
    return kept;
  }

  function pop(src, slotEl) {
    const el = document.createElement("div");
    // (a card that stands in its stand drops into it; any other pops where it stands)
    const stands = stand.shown();
    el.className = `pop big ${stands ? "standing" : "in"}${src.el && src.el.classList.contains("no") ? " no" : ""}`;
    el.style.setProperty("--big-sink", stand.sink);
    el.innerHTML = wordCard(src.line, src.pic, src.word, { rule: false });
    // (its speaker says its word, as every word card's does)
    wireSpeaker(el, { say, line: src.line });
    const at = place(slotEl);
    setBig(el, at);
    stage.el.over.appendChild(el);
    spaceWords(el, kit);
    showing.add(el);
    // a short drop from above into the stand, behind its front lip (Zafar, 9 Dec: "It needs to drop into the card holder,
    // not from a massive height ... with obviously the card holder in the foreground, so the card sits behind it")
    let drop = null;
    if (stands) {
      const up = `translateY(${-stand.dropOf(at.w, at.y)}px)`;
      drop = el.animate([{ transform: up, opacity: 0, easing: stand.in.ease }, { opacity: 1, offset: stand.in.seen }, { transform: "none", opacity: 1 }], { duration: stand.in.ms });
    }
    const gone = () => (showing.delete(el), el.remove());
    return {
      el,
      /**
       * The card moves and shrinks in one go into its slot: one even scale, centre to centre, nothing faded, nothing
       * stretched; on landing the slot's own card shows and the big one goes in the same frame, so nothing blinks.
       */
      async fly() {
        // its person's card is whole in the list's view first (the panel's rule, once nothing in it moves), so it lands where it is seen
        await panel.still();
        // (a move still going when the screen changes size is at its end at once, and so is the flight after it; a card
        // gone meanwhile, its scene left, flies nowhere)
        let flight = null;
        let turned = false;
        const off = life.onResize(() => ((turned = true), flight && flight.finish()));
        if (!el.isConnected) return off();
        // out of its stand first, straight up: clear of the lip and a little over, so it never goes through the stand's
        // front or over it (Zafar, 9 Dec: "it should raise up out of it just enough clearance plus a tiny bit of padding,
        // and then it should go into the order card")
        if (el.classList.contains("standing")) {
          const rise = stand.liftOf(el.offsetWidth, el.offsetTop);
          flight = el.animate([{ transform: "none" }, { transform: `translateY(${-rise}px)` }], { duration: stand.out.ms, easing: stand.out.ease, fill: "forwards" });
          await flight.finished.catch(() => {});
          if (!el.isConnected) return off();
          // (it stands there now, the move itself gone, before it is measured for its flight)
          el.style.top = `${el.offsetTop - rise}px`;
          flight.cancel();
        }
        const to = src.el.getBoundingClientRect();
        const from = el.getBoundingClientRect();
        // it flies over the side panel, so it leaves the play area's layer (which clips) for the page's, in the same place
        Object.assign(el.style, { position: "fixed", left: `${from.left}px`, top: `${from.top}px` });
        document.body.appendChild(el);
        void el.offsetWidth; // (its style there is settled first, so the move below is a move, not a jump)
        // (it lifts out of its stand: the space under its speaker eases back to the row card's as it flies)
        el.classList.remove("in", "standing");
        // the kit's one move; a new size of the screen mid-flight (a phone turned): its slot is somewhere else now, so it
        // lands there at once
        el.dataset.flying = "1";
        await createMove(kit, { track: (a) => ((flight = a), turned && a.finish()) }).fly(el, to);
        off();
        src.el.classList.remove("waiting");
        gone();
      },
      /** The order's own card stays where it stands and fades out (a task of the cards' lifetime). */
      out() {
        // (a card still dropping is in its stand at once, so its fade is seen)
        if (drop) drop.finish();
        el.classList.remove("in");
        el.classList.add("out");
        return life.go(function* () {
          yield life.wait(O.dishCardOut);
          gone();
        });
      },
      /** The first-time lesson: the order waits while the child taps each hidden part open. */
      lesson: () => revealLesson(el, { kit, light, sounds, life }),
      remove: gone,
    };
  }

  const home = (slotEl) => ({
    right() {
      const b = sized(slotEl)(1);
      return b.x + b.w;
    },
    lay: () => lay(slotEl, true),
    off: () => stand.remove(),
    says: (fn) => ((said = fn), (widest.at = "")),
  });

  return { place, pop, home };
}
