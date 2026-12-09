/*
 * The big card's stand: a small walnut foot on the kitchen's back worktop, beside the side panel, that the order's big
 * card stands in (Zafar, 7 Dec: "I would like for the card to always come in the top left"; 8 Dec: "The wooden stand for
 * the cards should be there in all ordering scenes all the time"). It is a fixture: there before the first card and
 * between cards, sized from the card that stands in it, so it fits on every screen.
 *
 * The foot is one painted picture (art run F2: the foot on the marble with the shadow it throws and its reflection), drawn
 * twice: whole, under the card, and its front lip again over the card, so the lip hides the card's bottom edge and the card
 * stands in the slot. The card goes two thirds of the way down the strip of foot that is seen (Zafar, 8 Dec: "the bottom
 * third of the walnut strip doesn't contain any card, and the top 2/3 does"), and the foot's front stands on the line the
 * mills stand on ("the gap to the front of the back ledge and the card holder is the same as the gap to the shakers").
 * A stand draws under and around the card and says where it stands; it never changes the card's own shape.
 *
 *   const stand = createStand({ stage, kit })
 *   stand.footOf(w) -> where the bottom of a card w wide stands, in the play area's px      stand.under, stand.sink: how far
 *       the card's bottom is above the foot's front, and how much of the card the lip hides, as shares of the card's width
 *   stand.draw(card)   the foot under a card's place { x, y, w, h } (play area's px)      stand.remove()
 *   stand.dropOf(w, top), stand.liftOf(w, top) -> how far above its place a card w wide, its top at `top` in the play area,
 *       starts its drop into the stand, and how far it rises to leave it (clear of the lip and a little over): a card only
 *       ever enters and leaves from above, never through the stand's front (Zafar, 9 Dec); stand.in, stand.out: those two
 *       moves' time and easing; stand.rise, stand.keep: the lift as a share of the card's width and the px kept clear at the
 *       top of the play area, so the card's place leaves room for it
 *   stand.up() -> it is drawn (its room stands)      stand.shown() -> and its room is the view on show: the one place that
 *       says a card stands in it now (the style sheet hides it with the room, by the stage's own mark: css/kit.css .stand),
 *       so a card popped on the cook screen, the room behind it, is a plain card
 */
export function createStand({ stage, kit }) {
  const S = kit.room.stand;
  const ref = kit.art.cardFoot;
  const [pw, ph] = stage.art.size(ref);
  // the foot itself inside its picture, and where its slot's front edge is down it (the cutter's: sources/art/foot-f2)
  const [fx0, fy0, fx1, fy1] = stage.art.meta(ref, "foot");
  const slot = stage.art.meta(ref, "slot");
  const tall = (S.share * (fy1 - fy0)) / (fx1 - fx0); // the foot's height, as a share of the card's width
  const under = tall * (1 - slot) * (1 - S.down);
  const sink = tall * (1 - slot) * S.down;
  const file = stage.art.file(ref);
  let back = null;
  let lip = null;
  const make = (name) => {
    const el = document.createElement("div");
    el.className = name;
    el.style.backgroundImage = `url(${file})`;
    stage.el.over.appendChild(el);
    return el;
  };
  const px = (el, o) => Object.entries(o).forEach(([key, v]) => (el.style[key] = typeof v === "number" ? `${v}px` : v));
  return {
    under,
    sink,
    footOf: (w) => stage.toPage("room", 0, S.baseY)[1] - under * w,
    // (its foot S.dropFrom heights of the stand above the counter, where the stand's front stands; never so high that any
    // of the card is cut off by the top of the play area)
    dropOf: (w, top) => Math.max(0, Math.min((S.dropFrom * tall - under) * w, top - S.keep)),
    // (the card's place leaves this much room above it: ./big-card.js sized)
    liftOf: (w, top) => Math.max(0, Math.min((sink + S.lift) * w, top - S.keep)),
    rise: sink + S.lift,
    keep: S.keep,
    in: S.in,
    out: S.out,
    draw(card) {
      back = back || make("stand");
      lip = lip || make("stand-lip");
      const fw = card.w * S.share;
      const k = fw / (fx1 - fx0);
      const fh = tall * card.w;
      const x = card.x + (card.w - fw) / 2;
      const y = card.y + card.h - fh * slot - fh * (1 - slot) * S.down;
      px(back, { left: x - fx0 * k, top: y - fy0 * k, width: pw * k, height: ph * k });
      px(lip, { left: x, top: y + fh * slot, width: fw, height: fh * (1 - slot), backgroundPosition: `${-fx0 * k}px ${-fy0 * k - fh * slot}px`, backgroundSize: `${pw * k}px ${ph * k}px` });
    },
    remove() {
      [back, lip].forEach((el) => el && el.remove());
      back = lip = null;
    },
    up: () => !!back,
    shown: () => !!back && stage.showing() === "room",
  };
}
