/*
 * The room: the kitchen painting with the people at the counter, and the speech bubble over whoever speaks.
 * One kitchen for the order, the serve and the thanks. A scene holds up to three people, each able to be handed a
 * thing, called or thanked. The counter's front hides everything below its edge, so people lean on it; what makes it a
 * counter they stand behind (its reflection of them, the shade behind its edge, its join to the side bar) is ./counter.js.
 *
 *   roomRefs({ kit, roomArt, people, standing, nani? }) -> the pictures a room needs: its scene names them, to be loaded first
 *   const room = createRoom({ stage, kit, roomArt, people, standing: [{ id, spot }], lift, speech?, home?, stood?, life })
 *       stood: { id: place } where the people of the room before this one stood (its room.places()): whoever is given a
 *       named place here stands where they stood, so at the serve everyone is back where they ordered from
 *       home: the big card's home where the order is said (./big-card.js home): its stand is on the back worktop for as long
 *       as this room stands, and the people stand clear of the card's place
 *       made by the round's bag (js/kitchen/index.js ui.roomFor), never by a scene: it keeps the room standing or makes a new
 *       one in its place, ending the one before
 *       speech: the kind of bubble its scene shows ("greet", the tallest, or "line"), for the strip kept above the heads
 *       life: the round's lifetime (js/shared/life.js): the room stands, fitting itself to each new size, until it is ended
 *       (room.end(), a new room made in its place) or the round ends
 *   The room moves its own pictures on its own lifetime (a part of the round's): a walk in or off runs to its end, whichever
 *   scene asked for it, and stops where it is only as the room ends. A scene waits on it from its own task (its `yield`), and
 *   its end ends that wait, not the walk. A talk alone is the scene's, as it must stop with its line:
 *   room.walkIn() -> Promise      room.walkOff() -> Promise      room.mood(seat, "happy" | "neutral")
 *   room.says(seat, said, life) -> said: the person talks from now until their line ends (said, a promise), and stops with
 *       it, or with that scene's lifetime, skipped or left, whichever ends first
 *   room.bubble(seat, html | null)      room.head(seat) -> the head's box, in the play area's px      room.figureAt(seat) -> { x, top }
 *   room.bubbleBox() -> where the bubble sits, in the play area's px      room.placeBubble(avoid?) places it again
 *   room.headsTop: the top of the highest head's outline, in world px      room.strip() -> its px
 *   room.fit() after a new frame: the people stand lower for the strip where they must, and across the slice of the room shown
 *   room.key: who stands where (roomKey), so the next scene keeps a room with the same people instead of walking them in again
 *   room.end(): the room's own lifetime ends (its fitting, its moves), as another is made in its place
 *   room.places() -> { [id]: where each person stands across the room now }, so a room made in its place can stand them there again
 *   room.reading(on)   the bubble's words underlined while they are said      room.nani(mood)   Nani, when she stands in (nani: true)
 */
import { createCounter } from "./counter.js";

/** Who stands where, and how the room is framed: a scene that finds the same room already standing keeps it. */
export const roomKey = (standing, lift, nani = false, home = false) => JSON.stringify([standing.map((p) => [p.id, p.spot]), lift, nani, home]);

/** The room's pictures: the painting and every pose of each person standing in it (Nani too, when she stands in). */
export const roomRefs = ({ kit, roomArt, people, standing, nani = false }) =>
  [roomArt, kit.art.panelRoom, kit.art.cardFoot].concat((nani ? [{ id: "nani" }].concat(standing) : standing).flatMap((p) => Object.values(people[p.id].figure).filter((v) => typeof v === "string")));

export function createRoom({ stage, kit, roomArt, people, standing, lift, walk = true, nani = false, speech = "greet", home = null, stood = {}, life }) {
  const R = kit.room;
  // the room's own lifetime, a part of the round's: ended as the next room is made in its place, or with the round
  const own = life.child();
  stage.clear("room");
  stage.show("room", { lift });
  const back = stage.layer("room", "back");
  const figures = stage.layer("room", "figures");
  const front = stage.layer("room", "front");
  const onCounter = stage.layer("room", "counter");
  stage.layer("room", "shadows");
  stage.layer("room", "things");
  const [px, py] = R.picture;
  stage.picture(back, roomArt, { x: px, y: py, origin: [0, 0] });
  // the counter's front: the same painting from its back edge down, over the people's lower halves
  const counter = stage.picture(front, roomArt, { x: px, y: py, origin: [0, 0] });
  const [rw, rh] = stage.art.size(roomArt);
  counter.obj.setCrop(0, R.counterY - py, rw, rh - (R.counterY - py));

  /**
   * Where the big card has its home, the people stand clear of it: the run of named places (left to right) is squeezed from
   * the left until its first place is a body's room (R.cardClear) right of the card's place, its last place staying put, so
   * nobody's shoulder is behind the card on any screen, with one, two or three people. A place that is its own (own: one
   * given as a number, the serve's spread; one stood in already, in the room before; Nani's) is never moved.
   * (the card's place is measured once for each laying out, not once a person: homeRight)
   */
  let homeRight = home ? home.right() : 0;
  function clearOf(plan, v, own) {
    if (!home || own) return plan;
    const [l0, r0] = [R.spots.left, R.spots.right];
    const cardRight = v.left + homeRight / stage.scaleOf("room");
    const first = Math.min(r0, Math.max(l0, ((cardRight + R.cardClear - v.left) / (v.right - v.left)) * stage.sheet.w));
    return first + ((plan - l0) * (r0 - first)) / (r0 - l0);
  }
  /**
   * Where a figure stands across the room as the screen shows it: the places are planned across the whole painting (1600 wide),
   * so on a screen that shows a narrower slice of it (a tall one, zoomed in) they are spread across that slice instead, and
   * each head is kept whole inside it with a margin (R.sideKeep screen px), at every size and with any number of people.
   */
  function xIn(f, plan, own = false) {
    const v = stage.visibleX("room");
    const m = R.sideKeep / stage.scaleOf("room");
    const x = v.left + (clearOf(plan, v, own) / stage.sheet.w) * (v.right - v.left);
    const [w] = stage.art.size(f.neutral);
    const [hx, , hw] = f.head;
    const [l, r] = [(hx - w / 2) * f.scale, (hx + hw - w / 2) * f.scale]; // the head's sides from the figure's middle
    return Math.max(v.left + m - l, Math.min(v.right - m - r, x));
  }
  const seats = standing.map((p) => {
    const f = people[p.id].figure;
    const was = typeof p.spot === "string" ? stood[p.id] : null;
    const own = was != null || typeof p.spot === "number";
    const plan = was != null ? was : own ? p.spot : R.spots[p.spot];
    const top0 = Math.round(R.armY - f.armTop * f.scale);
    const pic = stage.picture(figures, f.neutral, { x: walk ? R.from : xIn(f, plan, own), y: top0, origin: [0.5, 0], scale: f.scale });
    return { id: p.id, f, plan, own, x: xIn(f, plan, own), top0, top: top0, pic, talking: null, mood: "neutral", walking: walk };
  });
  // the top of a figure's own outline over its head (a cap included), in world px, as it rests (not bobbing): the highest
  // of the pictures it may show
  const crownAt = (f, top) => {
    const [w, ph] = stage.art.size(f.neutral);
    const [hx, , hw] = f.head;
    return top + Math.min(...[f.neutral, f.talk, f.happy].filter(Boolean).map((ref) => stage.solid(ref).top(hx / w, (hx + hw) / w))) * ph * f.scale;
  };
  // Nani at her own place, left of everyone: she is simply there
  const nf = people.nani.figure;
  const nani0 = Math.round(R.armY - nf.armTop * nf.scale);
  let naniX = xIn(nf, R.naniX, true);
  const naniPic = nani ? stage.picture(figures, nf.neutral, { x: naniX, y: nani0, origin: [0.5, 0], scale: nf.scale }) : null;
  let drop = 0; // world px the people stand lower than on the counter, for the strip
  /**
   * Everyone in the room, one row each, as they stand now: each seat (seat: its number), then Nani where she stands in (seat:
   * null). The one list every reader of the heads maps over: the strip, a bubble's foot, what a card keeps clear of, and the
   * checks' probe; none tells a seat from Nani by where she is in it.
   */
  const everyone = () =>
    seats.map((x, i) => ({ id: x.id, seat: i, f: x.f, x: x.x, top: x.top })).concat(naniPic ? [{ id: "nani", seat: null, f: nf, x: naniX, top: nani0 + drop }] : []);
  // the highest head in the room, in world px, as the people stand on the counter (everyone, Nani too when she stands in),
  // resting: the top of a speaker's bob is allowed for where it is used (the strip, below)
  const headsTop = Math.min(...everyone().map((p) => crownAt(p.f, p.top)));

  /**
   * The speech strip (Zafar, 18 Nov): above the highest head there is always room for one bubble (this scene's kind's height,
   * data/kit.json room.speech, at the screen's scale) and its gap, and a margin at the top. The room is framed for it; where the
   * frame cannot give it (the serve keeps its trays in view too), the people stand lower and the counter covers more of them.
   */
  const ffNow = () => ["phone", "tablet", "laptop"].find((c) => document.documentElement.classList.contains(c)) || "laptop";
  const zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s")) || 1;
  const bubbleH = () => R.speech[speech][ffNow()] * zoom();
  const strip = () => bubbleH() + R.bubbleGap + R.bubbleMin;
  function fit() {
    const s = stage.scaleOf("room");
    drop = Math.max(0, stage.topOf("room") + strip() / s - (headsTop - R.talk.bob));
    if (home) homeRight = home.right();
    seats.forEach((x) => {
      x.top = x.top0 + drop;
      x.x = xIn(x.f, x.plan, x.own);
      if (!x.talking) x.pic.set({ y: x.top });
      if (!x.walking) x.pic.set({ x: x.x });
    });
    naniX = xIn(nf, R.naniX, true);
    if (naniPic) naniPic.set({ y: nani0 + drop, x: naniX });
    light.fit();
    if (home) home.lay();
  }
  // the island as a counter, under whatever stands on it; and the card's stand, gone with this room
  const light = createCounter({ stage, kit, roomArt, layer: onCounter, figures: () => seats.map((x) => x.pic).concat(naniPic || []), life: own });
  if (home) own.onEnd(() => home.off());
  if (!nani) stage.keepInView("room", headsTop, strip());
  fit();
  let bubbleEl = null;

  // a person's outline top in the play area's px at the TOP OF A SPEAKER'S BOB (what a bubble keeps clear of: the speaker
  // rises by the bob as they talk)
  const crownAtBob = (p) => stage.toPage("room", 0, crownAt(p.f, p.top) - R.talk.bob)[1];
  // the strip's foot in the play area's px: the top of the highest head's outline (at the top of a speaker's bob), less the gap
  const stripFoot = () => Math.min(...everyone().map(crownAtBob)) - R.bubbleGap;
  /**
   * A bubble's foot in the play area's px, spanning [l, r] over its speaker: the top of its speaker's own head's outline less
   * the gap (Zafar, 20 Nov: "the bubble over its own speaker's head", not the tallest head's), and above every other head it
   * reaches across, so it never covers a face. Never lower than over the speaker, never higher than the strip. Which heads it
   * reaches: by each head's box (its resting top, head below); how high: by its outline at the top of the bob (crownAtBob).
   */
  function footOver(seat, l, r) {
    const under = everyone().filter((p) => {
      const b = head(p);
      return p.seat === seat || (b.x < r && b.x + b.w > l);
    });
    return Math.min(...under.map(crownAtBob)) - R.bubbleGap;
  }

  // the bubble's place is worked out from the speaker's head now, so it can be worked out again at a new size
  const bubbleAt = { seat: null, avoid: null };
  /**
   * One place for a bubble: above its speaker, close over their own head, centred over it and kept inside the play area,
   * clear of every other head it reaches across, its tail pointing down at the head (still at the head where the bubble was
   * kept in or moved aside of the big card). The room keeps the strip above the highest head, so there is always room.
   */
  function placeBubble(seat, avoid) {
    const el = bubbleEl;
    Object.assign(bubbleAt, { seat, avoid });
    const h = head(rowOf(seat));
    // (a bubble grown on a tablet is measured as it shows, and placed in its own zoomed px)
    const z = parseFloat(getComputedStyle(el).zoom) || 1;
    const b = el.getBoundingClientRect();
    const half = b.width / 2;
    const play = stage.size();
    const cx = h.x + h.w / 2;
    let x = Math.max(half + R.edge, Math.min(play.w - half - R.edge, cx));
    let bottom = footOver(seat, x - half, x + half);
    // beside the big card where it would cover it (and then clear of the heads it reaches across there)
    if (avoid && bottom > avoid.y && bottom - b.height < avoid.y + avoid.h) {
      // (never past the play area's side: the card leaves room for every bubble of its order, so this only holds it in)
      x = Math.min(play.w - half - R.edge, Math.max(x, avoid.x + avoid.w + avoid.gap + half));
      bottom = footOver(seat, x - half, x + half);
    }
    el.style.left = `${x / z}px`;
    el.style.top = `${bottom / z}px`;
    el.style.setProperty("--tail", `${Math.max(R.tailMin, Math.min(2 * half - R.tailMin, half + (cx - x))) / z}px`);
  }
  /** A bubble's element, its words in it, on the page (placed by placeBubble). */
  function makeBubble(html, kind) {
    const el = document.createElement("div");
    el.className = `bubble ${kind}`.trim();
    el.innerHTML = kind ? html : `<span class="text">${html}</span>`;
    stage.el.over.appendChild(el);
    return el;
  }
  /** The room fits the play area as it is, and again at each new size, for as long as it stands. */
  const refit = () => (fit(), bubbleEl && placeBubble(bubbleAt.seat, bubbleAt.avoid));
  refit();
  own.onResize(refit);

  /**
   * A person's head box in the play area's px (a row of everyone()): from the RESTING top of its outline (its cap, not
   * bobbing) down to its head's foot.
   */
  function head(p) {
    const f = p.f;
    const [w] = stage.art.size(f.neutral);
    const [hx, hy, hw, hh] = f.head;
    const k = stage.scaleOf("room");
    const [x, y] = stage.toPage("room", p.x - (w / 2) * f.scale + hx * f.scale, p.top + hy * f.scale);
    const crown = stage.toPage("room", 0, crownAt(f, p.top))[1];
    return { x, y: Math.min(y, crown), w: hw * f.scale * k, h: y + hh * f.scale * k - Math.min(y, crown) };
  }
  // a seat's own row
  const rowOf = (seat) => everyone().find((p) => p.seat === seat);

  /**
   * While a person speaks, their talking picture flaps against their resting (neutral) one, with a small bob, as the standard
   * does: never against their happy one, whose raised hand would flap up and down. After the line they keep their mood.
   * (The room's own: a scene starts a talk only through says. A talk is a lifetime of its own, a part of the scene's that
   * asks: its line's end, the person's next line, or that scene's end ends its flap and bob, and the person rests as they are.)
   */
  function talk(seat, life) {
    const s = seats[seat];
    if (s.talking) s.talking.end();
    const T = R.talk;
    const t = (s.talking = life.child());
    t.go(function* () {
      for (let open = true; ; open = !open) {
        s.pic.swap(open ? s.f.talk : s.f.neutral);
        yield t.wait(open ? T.openMs : T.shutMs[0] + Math.random() * (T.shutMs[1] - T.shutMs[0]));
      }
    });
    t.tween(s.pic.obj, { y: s.top - T.bob, angle: T.turn, yoyo: true, repeat: -1 }, T.bobMs, "inOut");
    t.onEnd(() => {
      if (s.talking === t) s.talking = null;
      s.pic.swap(s.f[s.mood]);
      s.pic.set({ y: s.top, angle: 0 });
    });
    return t;
  }

  return {
    seats,
    headsTop,
    strip,
    fit,
    key: roomKey(standing, lift, nani, !!home),
    places: () => Object.fromEntries(seats.map((x) => [x.id, clearOf(x.plan, stage.visibleX("room"), x.own)])),
    end: () => own.end(),
    /** Everyone comes in from the right at once, with a small hop, and stands at their spot (on the room's lifetime). */
    walkIn() {
      return Promise.all(
        seats.map((s) => {
          own.tween(s.pic.obj, { y: s.top - R.hop, yoyo: true, repeat: R.hops }, R.hopMs, "linear");
          return own.tween(s.pic.obj, { x: s.x }, kit.order.walkIn, "cubicOut").then(() => ((s.walking = false), s.pic.set({ x: s.x })));
        })
      );
    },
    /** Everyone walks off to the right, one after another: a task of the room's lifetime. */
    walkOff() {
      return own.go(function* () {
        for (const s of seats) {
          s.walking = true;
          yield own.tween(s.pic.obj, { x: R.from }, R.walkOffMs, "cubicIn");
        }
      });
    },
    /**
     * A person says a line: they talk from now until the line ends (said: its voice, or its time to be read), whatever their
     * scene does meanwhile (a card held, a lesson, a flight), and stop with it, or as the scene's lifetime ends (a skip, or the
     * scene left with the line cut short). The room owns the talk, so no scene pairs it on and off by hand: a line ended
     * first (the same person's next line, or the scene's end) ends nothing when it ends.
     */
    says(seat, said, life) {
      const t = talk(seat, life);
      Promise.resolve(said).then(() => t.end(), () => t.end());
      return said;
    },
    nani: (mood) => naniPic && naniPic.swap(nf[mood]),
    /** The bubble's words are underlined in gold while they are being said. */
    reading: (on) => bubbleEl && bubbleEl.classList.toggle("reading", !!on),
    mood(seat, mood) {
      seats[seat].mood = mood;
      seats[seat].pic.swap(seats[seat].f[mood]);
    },
    head: (seat) => head(rowOf(seat)),
    /** One bubble at a time, centred over the speaker's head with its tail pointing down. */
    bubble(seat, html, kind = "", avoid = null) {
      if (bubbleEl) bubbleEl.remove();
      bubbleEl = null;
      if (seat == null || html == null) return;
      bubbleEl = makeBubble(html, kind);
      placeBubble(seat, avoid);
    },
    /**
     * Where a bubble with these words would sit over this speaker, with no big card to keep clear of, in the play area's px:
     * placed, measured and taken away in the same turn, nothing drawn between; the bubble showing now stays as it is.
     */
    bubbleBoxFor(seat, html, kind = "") {
      const [was, at] = [bubbleEl, { ...bubbleAt }];
      bubbleEl = makeBubble(html, kind);
      placeBubble(seat, null);
      const box = this.bubbleBox();
      bubbleEl.remove();
      bubbleEl = was;
      Object.assign(bubbleAt, at);
      return box;
    },
    /** The bubble placed again where it now belongs (a new size of the play area, or a big card to keep clear of). */
    placeBubble: (avoid) => bubbleEl && placeBubble(bubbleAt.seat, avoid === undefined ? bubbleAt.avoid : avoid),
    /** Where the bubble sits now, in the play area's px. */
    bubbleBox() {
      if (!bubbleEl) return null;
      const [b, o] = [bubbleEl.getBoundingClientRect(), stage.el.play.getBoundingClientRect()];
      return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height };
    },
    /**
     * What a card must keep clear of, in the play area's px: each person's head, and the boxes the room names in its own
     * painting (`clear`, in the painting's px: the tap). Worked out afresh at each call, so it holds at any size and lift.
     */
    inTheWay() {
      const k = stage.scaleOf("room");
      const named = (R.clear || []).map((c) => {
        const [x, y] = stage.toPage("room", px + c.x, py + c.y);
        return { x, y, w: c.w * k, h: c.h * k };
      });
      return everyone().map(head).concat(named);
    },
    /**
     * For the checks: where each person's head is on the page (from the resting top of its outline), and the speech strip:
     * the one place the room's play area px are turned into the page's.
     */
    probe() {
      const r = stage.el.play.getBoundingClientRect();
      const foot = stripFoot();
      return everyone()
        .map((p) => ({ id: p.id, ...head(p) }))
        .map((h) => ({ kind: "head", id: h.id, x: r.left + h.x, y: r.top + h.y, w: h.w, h: h.h }))
        .concat({ kind: "strip", id: 0, x: r.left, y: r.top + foot - bubbleH(), w: r.width, h: bubbleH() });
    },
    figureAt: (seat) => ({ x: seats[seat].x, top: seats[seat].top }),
  };
}
