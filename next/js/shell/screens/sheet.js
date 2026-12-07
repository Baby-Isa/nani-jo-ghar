/*
 * The art sheet (app.html?sheet=1, and from the grown-ups' corner): every picture on the shell's art list, drawn in the
 * theme showing, with its id beneath; the player's figure in each ready-made look; and one of each shared control. For the
 * theme builders and the reviewers: what a theme changes is seen here in one place. A grown-ups' page: it scrolls.
 */
import { acts, button, esc } from "../ui.js";
import { lookOf } from "../character.rules.js";

export function sheet({ el, life }, app) {
  const { draw, data } = app;
  const W = data.wardrobe;
  const looks = [...W.lookAlikes.girl, ...W.lookAlikes.boy].map((a) => lookOf(a, W));
  const given = { "figure.piece": { piece: "T04", look: looks[0] }, figure: { look: looks[0] }, "figure.face": { look: looks[0] }, "level.chai": { n: 4 }, dots: { n: 5, done: 3 }, "home.shelf": { books: 4 }, "room.plant": { leaves: 5 }, "book.cover": { n: 3 }, "book.spine": { n: 3 } };
  const kinds = ["scene", "place", "thing", "icon"];
  const tile = (id) => `<figure class="sh-sheet-tile ${draw.box(id)[0] > 400 ? "wide" : ""}"><span class="sh-pic" style="aspect-ratio:${draw.box(id).join("/")}">${draw(id, given[id] || {})}</span><figcaption>${esc(id)}</figcaption></figure>`;
  const ids = draw.ids().filter((id) => draw.has(id));
  el.classList.add("grown");
  el.innerHTML = `${app.bar({ title: "Every picture" })}
    <div class="sh-body sh-scroll sh-sheet-page">
      <div class="sh-sheet-looks">${app.themes.list.map((t) => button({ act: "look", arg: t.id, label: esc(t.name), cls: t.id === app.themes.now() ? "grown" : "" })).join("")}</div>
      <h2>The figure, in the twelve ready-made looks, then the three builds</h2>
      <div class="sh-sheet-row figures">${looks.map((look) => app.figure(look)).join("")}${["small", "mid", "tall"].map((b) => app.figure({ ...looks[3], build: b, extra: "A01" })).join("")}${app.face(looks[1])}${app.face(looks[9])}</div>
      <h2>Every piece and every hair</h2>
      <div class="sh-sheet-row pieces">${W.hair.concat(W.pieces).map((p) => `<figure class="sh-sheet-tile"><span class="sh-pic" style="aspect-ratio:1">${draw("figure.piece", { piece: p.id, look: looks[0] })}</span><figcaption>${esc(p.id)} ${esc(p.en)}</figcaption></figure>`).join("")}</div>
      ${kinds.map((kind) => `<h2>${kind}s</h2><div class="sh-sheet-row ${kind}">${ids.filter((id) => data.art.pictures[id].kind === kind).map(tile).join("")}</div>`).join("")}
      <h2>Controls</h2>
      <div class="sh-sheet-row controls">${button({ act: "none", icon: app.icon("icon.play"), cls: "main round", say: "Play" })}${button({ act: "none", icon: app.icon("icon.back"), cls: "round" })}${button({ act: "none", icon: app.icon("icon.shop"), label: "A button" })}<span class="sh-chip">${app.icon("purse")}<b>35</b></span><button class="sh-tile on" style="width:96px;height:96px">${app.icon("topic.food")}</button><button class="sh-tile" style="width:96px;height:96px">${app.icon("topic.sky")}</button><button class="sh-tile pale" style="width:96px;height:96px">${app.icon("place.farm")}</button></div>
    </div>`;
  acts(el, life, {
    back: () => (location.search.includes("sheet") ? location.assign(location.pathname) : app.back()),
    look: (id) => app.themes.use(id),
  });
}
