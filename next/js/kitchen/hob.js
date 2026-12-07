/*
 * The hob: its picture, and for each burner the flames, the knob, the person's face on the front strip, and the ring
 * that shows the heat on the vessel itself (never a separate timer). It draws what the heat rule says; it decides nothing.
 *
 *   const hob = createHob({ stage, kitchen, plan, people, onKnob, onFace, life })
 *       life: the cook scene's lifetime (js/shared/life.js): its taps, steam, puffs and moves end with the scene
 *   hob.fire(v, "off" | "high" | "low")      hob.ring(v, heat | null, k)      hob.ringOut(v, ms)      hob.wiggleKnob(v) -> Promise
 *   hob.steam(v, on)      hob.puffs(v)      hob.overflow(v, u | null)      hob.chosen(v | null)      hob.stepBack()      hob.knobBox(v) / hob.vesselBox(v)
 *   hobRefs({ kitchen, steamArt, people }) -> { draw, then }: the pictures it draws with, and the steam it shows later
 */
const hex = (c) => parseInt(c.slice(1), 16);

export const hobRefs = ({ kitchen, steamArt, people }) => {
  const A = kitchen.art;
  return { draw: [A.hob[people.length - 1], A.knobOff, A.knobOn, A.flameHigh, A.flameLow].concat(people.map((p) => p.face)), then: steamArt };
};

export function createHob({ stage, kitchen, plan, people, steamArt, onKnob, onFace, life }) {
  const k = kitchen.layout;
  const A = kitchen.art;
  const RING = kitchen.hob.ring;
  const KNOB = kitchen.hob.knob;
  const H = kitchen.hob;
  const shadows = stage.layer("worktop", "shadows");
  const base = stage.layer("worktop", "hob");
  const flames = stage.layer("worktop", "flames");
  const marks = stage.layer("worktop", "marks");
  const things = stage.layer("worktop", "things");
  const rings = stage.layer("worktop", "rings");
  const air = stage.layer("worktop", "steam");
  const ST = kitchen.steam;
  let wispN = 0;
  stage.shapeShadow(shadows, A.hob[plan.n - 1], { x: plan.hob.x, y: plan.hob.y, w: plan.hob.w });
  const hobPic = stage.picture(base, A.hob[plan.n - 1], { x: plan.hob.x, y: plan.hob.y, origin: [0, 0], w: plan.hob.w });
  const flameScale = plan.flame / k.flameSrc;

  const burners = plan.vessels.map((v, i) => {
    const high = stage.picture(flames, A.flameHigh, { x: v.x, y: v.y, scale: flameScale, alpha: 0 });
    const low = stage.picture(flames, A.flameLow, { x: v.x, y: v.y, scale: flameScale * k.flameLow, alpha: 0 });
    const mark = stage.graphics(marks);
    const face = stage.image(things, stage.badge(people[i].face), { x: v.face.x, y: v.face.y, w: k.badge });
    const knobOff = stage.picture(things, A.knobOff, { x: v.knob.x, y: v.knob.y, w: k.knob });
    const knobOn = stage.picture(things, A.knobOn, { x: v.knob.x, y: v.knob.y, w: k.knob, alpha: 0, angle: -90 });
    const ring = stage.graphics(rings);
    life.onTap({ obj: knobOff.obj }, () => onKnob(i));
    life.onTap({ obj: face.obj }, () => onFace(i));
    return { v, high, low, mark, face, knobOff, knobOn, ring, wiggling: false, steam: null };
  });

  /** One wisp: it fades in as it rises, then drifts and fades away. */
  function wisp(x, y, w, rise, drift) {
    const R = plan.rimR;
    const pic = stage.picture(air, steamArt[wispN++ % steamArt.length], { x, y, w, alpha: 0 });
    const full = pic.obj.scaleX;
    pic.set({ scale: full * ST.grow[0] });
    pic.to({ alpha: ST.alpha, y: y - ST.riseIn * R * (rise / ST.riseAll) }, ST.inMs, "out").then(() => pic.to({ alpha: 0, y: y - rise * R, x: x + drift * R, scale: full * ST.grow[1] }, ST.outMs, "linear")).then(() => pic.remove());
  }

  return {
    /** Steam rises over a vessel from the boil until it leaves the heat. */
    steam(i, on) {
      const b = burners[i];
      if (!!b.steam === !!on) return;
      if (b.steam) b.steam.end();
      b.steam = null;
      if (!on) return;
      let side = 1;
      const puff = () => ((side = -side), wisp(b.v.x + side * ST.side * plan.rimR * Math.random(), b.v.y - ST.startUp * plan.rimR, ST.w * plan.rimR, ST.riseAll, side * ST.drift));
      // (a lifetime of its own, a part of the scene's: the boil's end, or the scene's, stops it)
      const st = (b.steam = life.child());
      st.go(function* () {
        for (;;) {
          puff();
          yield st.wait(ST.everyMs);
        }
      });
    },
    /** A boil-over: two wisps from the vessel's upper left and top. */
    puffs(i) {
      const b = burners[i];
      for (const [dx, dy, w, rise] of ST.puffs) wisp(b.v.x + dx * plan.rimR, b.v.y + dy * plan.rimR, w * plan.rimR, rise, 0);
    },
    /**
     * Past the green, the boil-over coming: u, how far the heat has climbed from the green to the spill (null: not past it).
     * Its puffs come oftener and bigger as u grows, from the same two places a boil-over's do.
     */
    overflow(i, u) {
      const b = burners[i];
      b.overU = u;
      if (u == null || b.overT) return;
      let n = 0;
      const lerp = ([a, z]) => a + (z - a) * b.overU;
      const next = () => {
        b.overT = null;
        if (b.overU == null) return;
        const [dx, dy, w, rise] = ST.puffs[n++ % ST.puffs.length];
        wisp(b.v.x + dx * plan.rimR, b.v.y + dy * plan.rimR, w * lerp(ST.overGrow) * plan.rimR, rise, 0);
        b.overT = life.wait(lerp(ST.overEveryMs)).then(next);
      };
      next();
    },
    /** The knob turns and the flames follow; nothing flickers. */
    fire(i, how) {
      const b = burners[i];
      b.knobOff.to({ angle: KNOB[how] }, KNOB.ms, "back");
      b.knobOn.to({ angle: KNOB[how] - 90, alpha: how === "off" ? 0 : 1 }, KNOB.ms, "back");
      b.high.to({ alpha: how === "high" ? KNOB.flame : 0 }, KNOB.flameMs);
      b.low.to({ alpha: how === "low" ? KNOB.flame : 0 }, KNOB.flameMs);
    },
    flamesOut: (i, ms) => (burners[i].high.to({ alpha: 0 }, ms), burners[i].low.to({ alpha: 0 }, ms)),
    /** The ring on the vessel's rim: a clock from twelve, its green band, the sweep so far and the hand's dot. */
    ring(i, heat, hk) {
      const b = burners[i];
      const g = b.ring;
      // (fading out as the heat goes down: left to fade, unless the heat comes back)
      if (heat == null && b.ringOut) return;
      b.ringOut = null;
      g.alpha = 1;
      g.clear();
      if (heat == null) return;
      const R = plan.rimR;
      const a = (t) => -Math.PI / 2 + t * 2 * Math.PI;
      const arc = (w, colour, alpha, from, to) => g.lineStyle(w, hex(colour), alpha).beginPath().arc(b.v.x, b.v.y, R, a(from), a(to)).strokePath();
      arc(...RING.outer, 0, 1);
      arc(...RING.track, 0, 1);
      arc(...RING.green, hk.lo, hk.hi);
      arc(RING.sweep, heat > hk.hi ? RING.red : RING.gold, 1, 0, heat);
      const hx = b.v.x + Math.cos(a(heat)) * R;
      const hy = b.v.y + Math.sin(a(heat)) * R;
      g.fillStyle(0xffffff, 1).fillCircle(hx, hy, RING.dot);
      g.lineStyle(RING.dotLine[0], hex(RING.dotLine[1]), RING.dotLine[2]).strokeCircle(hx, hy, RING.dot);
    },
    /** The ring fades away over `ms` as the heat goes down (the pan settling with it), then is gone. */
    ringOut(i, ms) {
      const b = burners[i];
      const mine = (b.ringOut = {});
      // (the fade moves the ring only while it is still this fade's: heat coming back takes the ring at once)
      const fade = { get alpha() { return b.ring.alpha; }, set alpha(v) { if (b.ringOut === mine) b.ring.alpha = v; } };
      life.tween(fade, { alpha: 0 }, ms, "linear").then(() => b.ringOut === mine && ((b.ringOut = null), b.ring.clear(), (b.ring.alpha = 1)));
    },
    /**
     * "Not yet": the knob shakes as one piece, both its pictures together (old kitchen-kit.js:390-393), so the shake shows lit
     * or not: a task of the scene's lifetime, as the shelf's wiggle is.
     */
    wiggleKnob(i) {
      const b = burners[i];
      if (b.wiggling) return Promise.resolve();
      b.wiggling = true;
      const both = [b.knobOff.obj, b.knobOn.obj].map((o) => [o, o.angle]);
      const turn = (d) => Promise.all(both.map(([o, rest]) => life.tween(o, { angle: rest + d }, H.wiggle.ms)));
      return life.go(function* () {
        for (let n = 0; n < H.wiggle.times; n++) {
          yield turn(-H.wiggle.deg);
          yield turn(H.wiggle.deg);
        }
        yield turn(0);
        b.wiggling = false;
      });
    },
    /** With two or three vessels, the chosen one sits in a warm pool of light with a gold ring round its person's face. */
    chosen(i) {
      burners.forEach((b, n) => {
        b.mark.clear();
        if (burners.length < 2 || n !== i) return;
        H.chosen.rings.forEach((m) => b.mark.fillStyle(hex(H.chosen.pool), H.chosen.poolA).fillCircle(b.v.x, b.v.y, plan.vesselR * m));
        b.mark.lineStyle(H.chosen.ring[0], hex(H.chosen.ring[1]), 1).strokeCircle(b.v.face.x, b.v.face.y, H.chosen.ring[2]);
      });
    },
    /** Once everything is served the hob steps back a little. */
    stepBack() {
      [hobPic].concat(burners.flatMap((b) => [b.face, b.knobOff, b.knobOn])).forEach((h) => h.to({ alpha: H.stepBack }, KNOB.flameMs));
    },
    hobBox: () => ({ x: plan.hob.x, y: plan.hob.y, w: plan.hob.w, h: plan.hob.h }),
    faceBox: (i) => ({ x: burners[i].v.face.x - k.badge / 2, y: burners[i].v.face.y - k.badge / 2, w: k.badge, h: k.badge }),
    knobBox: (i) => ({ x: burners[i].v.knob.x - k.knob / 2 - 4, y: burners[i].v.knob.y - k.knob / 2 - 4, w: k.knob + 8, h: k.knob + 8 }),
    vesselBox: (i) => ({ x: burners[i].v.x - plan.rimR, y: burners[i].v.y - plan.rimR, w: plan.rimR * 2, h: plan.rimR * 2 }),
  };
}
