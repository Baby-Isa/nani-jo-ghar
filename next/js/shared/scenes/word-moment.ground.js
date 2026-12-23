/*
 * The counter every word moment stands on (data/kit.json wordMoment.ground): one picture drawn across the play area, its
 * counter line held at a share of the scene's height, so the kitchen's pour and the kit's acts stand their things on the
 * same line and a moment never changes its ground in front of the child.
 *
 *   drawGround({ stage, kit, pane, area }) -> { lineY, backY, lipY }      pane: the moment's own pane, area: its size
 *     lineY: the counter line, where a thing's foot stands; backY: the counter's back edge, where the wall meets it (a
 *     person stands behind it); lipY: its front lip (a thing pushed to the edge)
 *   groundArt(kit) -> the picture's id, for a moment's pictures
 */
export const groundArt = (kit) => kit.wordMoment.ground.art;

export function drawGround({ stage, kit, pane, area }) {
  const G = kit.wordMoment.ground;
  const lineY = area.h * G.lineMax;
  const sw = area.w / (G.span[1] - G.span[0]);
  const sh = sw / G.aspect;
  const scene = document.createElement("img");
  scene.className = "wm-scene";
  pane.appendChild(scene);
  scene.style.maxWidth = "none";
  scene.src = stage.art.file(G.art);
  Object.assign(scene.style, { left: `${-G.span[0] * sw}px`, top: `${lineY - G.baseAt * sh}px`, width: `${sw}px`, height: `${sh}px` });
  // a row of the picture, where it stands in the pane
  const at = (row) => lineY + (row - G.baseAt) * sh;
  return { lineY, backY: at(G.back), lipY: at(G.lip) };
}
