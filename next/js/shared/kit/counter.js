/*
 * The island as a counter (Zafar, 8 Dec: "The 31B does look better, does elevate it"): what makes the marble in front of
 * the people a surface they stand behind, drawn by light alone, over the room's own painting. The painting already holds
 * what never changes (the island's marble, the bright line along its far edge, the marble a little deeper just in front
 * of it: sources/art/room-r5/to-game.py). This piece draws what depends on who stands there and on where the side bar
 * ends:
 *
 *   the shade   the last few px behind the far edge darken towards it, over the people and the cabinets alike
 *   the reflection   whatever stands behind the edge (the room, and each person as they are now: walking in, talking,
 *       pleased) turned over on the marble, soft, pale and half its colour, gone within a short run. It is each person's
 *       own picture drawn a second time, so it moves with them; nothing of a person is ever painted into the island
 *   the join   beside the side bar the island is the bar: the bar's own marble runs on over it and thins away, so there is
 *       no line between them ("one marble"); everything of the counter above eases in from the bar with it. The island's
 *       front edge is left out of the join: a front edge is a hard line and ends sharp at the bar (Zafar, 8 Dec: "36a")
 *
 *   const counter = createCounter({ stage, kit, roomArt, layer, figures, life })
 *       layer: the room's layer over its counter and under whatever stands on it (the trays)
 *       figures() -> the handles of everyone behind the counter now      life: the room's own lifetime
 *   counter.fit()   after the room has been framed again (a new size); the rest it follows by itself, frame by frame
 *
 * Every number is the lab's, measured on a full-screen phone and kept in the painting's px (data/kit.json room.counter).
 */
export function createCounter({ stage, kit, roomArt, layer, figures, life }) {
  const R = kit.room;
  const C = R.counter;
  const [px, py] = R.picture;
  const [rw, rh] = stage.art.size(roomArt);
  const edge = R.counterY;
  const room = stage.source(roomArt);
  const panel = stage.source(kit.art.panelRoom);

  // the shade behind the far edge: one column of darkening, stretched along the whole edge
  const shade = stage.drawn(layer, { x: px, y: edge - C.shade.run, w: rw, h: C.shade.run, cw: 1, ch: 32 });
  for (let i = 0; i < shade.ch; i++) {
    shade.ctx.fillStyle = `rgba(${C.shade.rgb},${(C.shade.dark * ((i + 0.5) / shade.ch) ** C.shade.power).toFixed(4)})`;
    shade.ctx.fillRect(0, i, 1, 1);
  }
  shade.painted();

  // the reflection: painted small (each halving is a soft blur) and shown stretched, which softens it again
  const M = C.mirror;
  const k = 1 / 2 ** M.halvings;
  const sizes = Array.from({ length: M.halvings }, (_, i) => [Math.ceil(rw / 2 ** (i + 1)), Math.ceil(M.run / 2 ** (i + 1))]);
  const steps = sizes.map(([w, h]) => Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d"));
  const mirror = stage.drawn(layer, { x: px, y: edge, w: rw, h: M.run, cw: sizes.at(-1)[0], ch: sizes.at(-1)[1] });
  let seen = "";
  function reflect() {
    // everything behind the edge at half size, turned over about the edge: the room, then each person as they stand now
    const a = steps[0];
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, a.canvas.width, a.canvas.height);
    a.setTransform(0.5, 0, 0, -0.5, -0.5 * px, 0.5 * edge);
    a.drawImage(room, px, py, rw, rh);
    for (const f of figures()) {
      const o = f.obj;
      if (!o.visible || !o.texture || o.texture.key === "__DEFAULT" || o.texture.key === "__MISSING") continue;
      a.drawImage(stage.source(f), o.x - o.displayWidth * o.originX, o.y - o.displayHeight * o.originY, o.displayWidth, o.displayHeight);
    }
    for (let i = 1; i < steps.length; i++) {
      steps[i].clearRect(0, 0, steps[i].canvas.width, steps[i].canvas.height);
      steps[i].drawImage(steps[i - 1].canvas, 0, 0, steps[i].canvas.width, steps[i].canvas.height);
    }
    const c = mirror.ctx;
    const [w, h] = [mirror.cw, mirror.ch];
    c.globalCompositeOperation = "copy";
    c.globalAlpha = 1;
    c.drawImage(steps.at(-1).canvas, 0, 0, w, h);
    // half its colour
    c.globalCompositeOperation = "saturation";
    c.globalAlpha = 1 - M.colour;
    c.fillStyle = "#808080";
    c.fillRect(0, 0, w, h);
    // strongest at the edge, gone at the end of its run
    c.globalCompositeOperation = "destination-in";
    c.globalAlpha = 1;
    const g = c.createLinearGradient(0, 0, 0, h);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${(M.alpha * (1 - i / 8) ** M.power).toFixed(4)})`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "source-over";
    mirror.painted();
  }
  // (who stands where, in which picture, to the nearest px that would show: a talker's small bob does not repaint it)
  const standing = () => figures().map((f) => `${f.obj.texture.key}:${Math.round(f.obj.x / 2)}:${Math.round(f.obj.y / 4)}:${f.obj.visible ? 1 : 0}`).join("|");

  // the join: the side bar's marble as the bar shows it, running on over the island's top and thinning away to the right
  const J = C.join;
  const join = stage.drawn(layer, { x: 0, y: edge, w: 1, h: 1, cw: 1, ch: 1 });
  let framed = "";
  function feather() {
    const s = stage.scaleOf("room");
    const side = stage.el.side.getBoundingClientRect();
    const play = stage.el.play.getBoundingClientRect();
    const left = stage.visibleX("room").left;
    const [, top] = stage.toPage("room", 0, edge);
    // (the picture's px to one px of the page: the bar shows it J.width wide, grown by the bar's own zoom: css/kit.css #side)
    const per = panel.width / (J.width * (parseFloat(getComputedStyle(stage.el.side).zoom) || 1));
    // (painted no finer than the screen shows: the bar's picture is twice as fine as a plain screen's px)
    const d = Math.min(per, globalThis.devicePixelRatio || 1);
    const [w, h] = [J.run * J.reach * s, (J.until - edge) * s];
    join.fit({ x: left, y: edge, w: J.run * J.reach, h: J.until - edge, cw: w * d, ch: h * d });
    const c = join.ctx;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, join.cw, join.ch);
    // one tile of the bar's marble as this canvas shows it, and where the bar's own tiling stands at the join's corner
    const [tw, th] = [(panel.width * d) / per, (panel.height * d) / per];
    const within = (v, of) => ((v % of) + of) % of;
    const sx = within((play.left - side.left) * d, tw);
    const sy = within((play.top + top - side.top) * d, th);
    // (the bar's marble repeats down the bar and across it; so it does here)
    for (let y = -sy; y < join.ch; y += th) for (let x = -sx; x < join.cw; x += tw) c.drawImage(panel, x, y, tw, th);
    c.globalCompositeOperation = "destination-in";
    const g = c.createLinearGradient(0, 0, join.cw, 0);
    for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(0,0,0,${Math.exp((-i / 12) * J.reach).toFixed(4)})`);
    c.fillStyle = g;
    c.fillRect(0, 0, join.cw, join.ch);
    c.globalCompositeOperation = "source-over";
    join.painted();
  }
  // (the room as it is framed, and the side bar's own zoom, read as it is written, with nothing measured: the bar's size
  // changes only with the screen's, and a new size lays the room out again, which paints the join afresh: fit below)
  const frame = () => `${stage.size().w}x${stage.size().h}:${stage.scaleOf("room").toFixed(5)}:${stage.topOf("room").toFixed(2)}:${document.documentElement.style.getPropertyValue("--s")}`;

  /**
   * Each frame the room is on show: the reflection follows whoever moved, the join follows the room as it is framed (its
   * glide down to the serve). Behind the cook screen nothing is drawn or measured.
   */
  function follow(first) {
    if (first !== true && stage.showing() !== "room") return;
    const now = standing();
    if (now !== seen) ((seen = now), reflect());
    const at = frame();
    if (at !== framed) ((framed = at), feather());
  }
  follow(true); // (painted as it is made, whichever view is on show as its room is built)
  life.onTick(follow);
  return { fit: () => ((framed = ""), follow()) };
}
