/*
 * The serving spot: where finished dishes sit with their face labels. The family says where it is; this draws the
 * dishes and each person's face beside theirs, and fills a dish through the states the game names. A game supplies
 * only a dish's art id and its fill state; it never draws its own plates, glasses or labels.
 *
 *   const serving = createServing({ stage, kit, spot, people, art: { base, empty }, dim, s, life })
 *       spot: the family's plan (where, how big, each dish's place); people: [{ id, face }]
 *       life: the round's lifetime (js/shared/life.js): the spot is made by the scene that first shows it and kept for the
 *       scenes after (the well done's praise and closing), so it moves its own pictures on its own lifetime: a move it
 *       starts runs to its end, whichever scene asked for it, and stops where it is only as the round ends. A scene waits on
 *       a move from its own task (its `yield`), and its end ends that wait, not the move:
 *   serving.set(i, ref)                 the dish resting in a state
 *   serving.frame(i, ref)               one frame of a fill (drawn just above the resting dish)
 *   serving.settle(i) -> Promise   serving.undim()   serving.drop(i) -> Promise   serving.away(seats)
 *   serving.twinkle(i, big) -> Promise
 *   serving.review(checks) -> Promise   the big faces: happy with a hop, or sad with a small shake of the head
 *   serving.praise(text) / serving.closeReview() -> Promise     serving.partsOf(i) (its glass, its face) / serving.dishMiddle(i)
 *   servingRefs({ kit, art, people }) -> { draw, then }: its dishes and labels, then its drop, twinkles and the review's faces
 */
export const servingRefs = ({ kit, art, people }) => ({
  draw: Object.values(art).concat(people.map((p) => p.face)),
  then: [kit.art.drop].concat(kit.art.twinkles, people.flatMap((p) => [p.faceHappy, p.faceSad].filter(Boolean))),
});

export function createServing({ stage, kit, spot, people, art, dim, s, life }) {
  const L = kit.look;
  // (a picture of the spot's moved on the spot's own lifetime)
  const move = (h, props, ms, ease) => life.tween(h.obj, props, ms, ease);
  const shadows = stage.layer("worktop", "shadows");
  const base = stage.layer("worktop", "spot");
  const veilL = stage.layer("worktop", "veil");
  const fx = stage.layer("worktop", "fx");
  const top = stage.layer("worktop", "labels");
  // its shadow and its dimming while cooking both follow the tray as drawn (its rounded corners), never its picture's box
  stage.shapeShadow(shadows, art.base, { x: spot.x, y: spot.y, w: spot.w });
  stage.picture(base, art.base, { x: spot.x, y: spot.y, origin: [0, 0], w: spot.w });
  const veil = stage.silhouette(veilL, art.base, kit.serving.veil, { x: spot.x, y: spot.y, w: spot.w, alpha: dim }).obj;

  const V = kit.serving;
  const fd = Math.min(V.face.most, Math.max(V.face.least, V.face.px / s));
  const dishes = spot.wells.map((well, i) => {
    const pic = stage.picture(base, art.empty, { x: well.x, y: well.y, rim: spot.gR });
    const over = stage.picture(base, art.empty, { x: well.x, y: well.y, rim: spot.gR, alpha: 0 });
    // the face sits in the corner of the spot nearest its dish, clear of the dish's rim
    const left = well.x < spot.x + spot.w / 2;
    const upper = well.y < spot.y + spot.h / 2;
    let c = fd / 2 + V.face.pad;
    const at = () => ({ x: left ? spot.x + c : spot.x + spot.w - c, y: upper ? spot.y + c : spot.y + spot.h - c });
    while (c > fd / 2 - V.face.slide && Math.hypot(at().x - well.x, at().y - well.y) < spot.gR + fd / 2 + V.face.clear) c -= 1;
    const face = stage.image(top, stage.badge(people[i].face), { x: at().x, y: at().y, w: fd });
    return { well, pic, over, face };
  });
  let big = [];
  // one face per dish (Zafar, 21 Nov: "You shouldn't have more than 1 face per glass"): its small face shows only while it is
  // on the spot and its big review face is not up
  const showFace = (d) => d.face.set({ visible: !d.away && !d.looked });
  let praiseCard = null;

  const glassW = () => spot.gR * 2;

  return {
    set(i, ref) {
      dishes[i].pic.swap(ref, { rim: spot.gR });
      dishes[i].over.set({ alpha: 0 });
    },
    frame(i, ref) {
      dishes[i].over.swap(ref, { rim: spot.gR }).set({ alpha: 1 });
    },
    /** The dish settles with a small squash and back: a task of the spot's lifetime. */
    settle(i) {
      const o = dishes[i].pic.obj;
      const sc = o.scaleX;
      return life.go(function* () {
        for (const [k, ms] of V.settle) yield life.tween(o, { scale: sc * k }, ms);
      });
    },
    undim: () => life.tween(veil, { alpha: 0 }, V.undimMs),
    /** These dishes and their faces are away from the spot (orders done right while another is remade); the rest are here. */
    away(list) {
      dishes.forEach((d, i) => {
        d.away = list.includes(i);
        [d.pic, d.over].forEach((p) => p.set({ visible: !d.away }));
        showFace(d);
      });
    },
    /** The painted drop that falls into a dish holding what was asked: a task of the spot's lifetime. */
    drop(i) {
      const gw = glassW();
      const w = dishes[i].well;
      const D = V.drop;
      const d = stage.picture(fx, kit.art.drop, { x: w.x + D.x * gw, y: w.y - D.from * gw, w: D.w * gw, alpha: 0 });
      move(d, { alpha: 1 }, D.fadeMs);
      return life.go(function* () {
        yield move(d, { y: w.y - D.to * gw }, D.fallMs, "quadIn");
        d.remove();
      });
    },
    /** Three small gold twinkles, one after another, in added light: each waits its turn and shows, a task of the spot's lifetime. */
    twinkle(i, bigOnes) {
      const gw = glassW();
      const w = dishes[i].well;
      const T = V.twinkle;
      const kind = bigOnes ? T.big : T.small;
      const span = kind.span * gw;
      const cx = w.x + kind.x * gw;
      const cy = w.y + kind.y * gw;
      const spots = T.spots;
      return Promise.all(
        kit.art.twinkles.map((ref, n) =>
          life.go(function* () {
            yield life.wait(n * T.gapMs);
            const t = stage.picture(fx, ref, { x: cx + spots[n][0] * span, y: cy + spots[n][1] * span, w: span * spots[n][2] });
            t.obj.setBlendMode("ADD");
            const full = t.obj.scaleX;
            t.set({ scale: full * T.from });
            yield move(t, { scale: full, angle: T.turn }, T.inMs);
            yield move(t, { scale: full * T.outTo, angle: 2 * T.turn, alpha: 0 }, T.outMs);
            t.remove();
          })
        )
      );
    },
    /**
     * Every dish is looked at: each person's big face pops in at their dish, happy or sad. Never a cross. A task of the spot's
     * lifetime, done once the faces are in; each face's hops or shakes then go on as a task of their own.
     */
    review(checks, faceOf) {
      const gaps = dishes.length > 1 ? Math.min(...dishes.slice(1).map((d, i) => Math.hypot(d.well.x - dishes[i].well.x, d.well.y - dishes[i].well.y))) : 0;
      const Rv = V.review;
      const size = dishes.length > 1 ? Math.max(Rv.least, Math.min(Rv.most, Rv.ofGap * gaps)) : Rv.one;
      // (a dish that has left the spot is not looked at again)
      big = dishes.map((d, i) => {
        if (d.away) return null;
        d.looked = true;
        showFace(d);
        const off = Rv.off * (spot.gR + size / 2);
        const x = Math.max(spot.x + size / 2 + Rv.inside, d.well.x - off);
        const f = stage.image(top, stage.badge(faceOf(i, checks[i].right)), { x, y: d.well.y - off, w: size });
        const full = f.obj.scaleX;
        f.set({ scale: full * Rv.from, alpha: 0 });
        f.full = full;
        f.size = size;
        f.right = checks[i].right;
        return f;
      });
      big = big.filter(Boolean);
      const shown = big;
      return life.go(function* () {
        yield Promise.all(shown.map((f) => move(f, { scale: f.full, alpha: 1 }, Rv.popMs, "back")));
        shown.forEach((f) =>
          life.go(function* () {
            if (f.right) {
              const y = f.obj.y;
              for (let n = 0; n < Rv.hops; n++) {
                yield move(f, { y: y - f.size * Rv.hop }, Rv.stepMs);
                yield move(f, { y }, Rv.stepMs);
              }
            } else
              for (let n = 0; n < Rv.hops; n++) {
                yield move(f, { angle: -Rv.shake }, Rv.stepMs);
                yield move(f, { angle: Rv.shake }, Rv.stepMs);
                yield move(f, { angle: 0 }, Rv.stepMs);
              }
          })
        );
      });
    },
    /** The praise, on a small white card beside one of the faces, fading in on the spot's lifetime. */
    praise(text) {
      const f = big[big.length - 1];
      if (!f) return;
      const P = V.praise;
      const c = stage.container(top, f.obj.x + f.size / 2 + P.gap, f.obj.y);
      const t = stage.text(c, text, { fontFamily: L.wordFont, fontStyle: P.weight, fontSize: `${P.font}px`, color: L.vars.kutchi });
      t.setOrigin(0, 1 / 2).setPosition(P.inset, 0);
      const g = stage.graphics(c);
      g.fillStyle(parseInt(P.shade.slice(1), 16), P.shadeA).fillRoundedRect(0, P.drop - P.lift, t.width1 + P.pad, P.h, P.radius);
      g.fillStyle(0xffffff, 1).fillRoundedRect(0, -P.lift, t.width1 + P.pad, P.h, P.radius);
      c.bringToTop(t);
      c.alpha = 0;
      life.tween(c, { alpha: 1 }, P.fadeMs);
      praiseCard = c;
    },
    /** The big faces and the praise go, and each dish's small face comes back: a task of the spot's lifetime. */
    closeReview() {
      return life.go(function* () {
        yield Promise.all(big.map((f) => move(f, { alpha: 0, scale: f.full * V.closeTo }, V.closeMs, "in")));
        big.forEach((f) => f.remove());
        big = [];
        if (praiseCard) praiseCard.destroy();
        praiseCard = null;
        dishes.forEach((d) => ((d.looked = false), showFace(d)));
      });
    },
    dishMiddle: (i) => ({ x: dishes[i].well.x, y: dishes[i].well.y, r: spot.gR }),
    /**
     * A dish's parts, each its own box: its glass and its person's face. They are handed to the light as they are, and only
     * the light makes them one box (./light.js, its one rule): a box made here cut the face that hangs below the glass
     * (Zafar, 21 Nov: "this light box is wrong it clips the face ... please fix structurally").
     */
    partsOf(i) {
      const d = dishes[i];
      return [{ x: d.well.x - spot.gR, y: d.well.y - spot.gR, w: 2 * spot.gR, h: 2 * spot.gR }, this.faceBox(i)];
    },
    faceBox: (i) => ({ x: dishes[i].face.obj.x - fd / 2, y: dishes[i].face.obj.y - fd / 2, w: fd, h: fd }),
    spotBox: () => ({ x: spot.x, y: spot.y, w: spot.w, h: spot.h }),
    tapOf: (i) => ({ view: "worktop", x: dishes[i].well.x - spot.gR, y: dishes[i].well.y - spot.gR, w: spot.gR * 2, h: spot.gR * 2 }),
  };
}
