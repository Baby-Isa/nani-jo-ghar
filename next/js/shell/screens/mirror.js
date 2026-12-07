/*
 * The mirror: the wardrobe and the character's maker in one. The player's figure, full length, changing on every tap;
 * picture tabs for skin, hair, a head covering, top, layer, bottom, shoes, an extra and colour; under them the tiles of
 * that tab in a sideways strip. Free, any time, nothing to get wrong: only what the player has is here (new things are
 * the stall's), so nothing is ever pale, priced or locked. All hair, every skin tone and every plain head covering are
 * everyone's from the start. The dice wear a random outfit from what the player has; the tick is done. With fewer hints
 * a row of three saved looks is added. What may be worn is decided without a screen (js/shell/character.rules.js).
 */
import { acts, button, esc } from "../ui.js";
import { speakers } from "../parts.js";
import { SLOTS, whole, choices, wear, dye, shuffled, has } from "../character.rules.js";

const ICON = { skin: "icon.skin", hair: "icon.hair", cover: "icon.cover", top: "icon.top", layer: "icon.layer", bottom: "icon.bottom", shoes: "icon.shoes", extra: "icon.extra", colour: "icon.colours" };
const BARE = ["cover", "layer", "extra"];

export function mirror({ el, life }, app) {
  const { data, draw } = app;
  const W = data.wardrobe;
  const me = app.me();
  if (!me) return app.router.start("start");
  const voice = speakers(app);
  let look = whole(me.look, W);
  let tab = "top";
  let dyeing = null; // the slot the colour tab recolours: the last clothes tab looked at; none: the whole outfit
  const keep = () => app.store.me((p) => ({ ...p, look }));
  const ways = () => W.colourways.filter((c) => has(app.me(), { id: `way-${c.id}`, price: c.price }));
  const tile = (act, arg, inside, on, say) => `<button class="sh-tile sh-mirror-tile${on ? " on" : ""}" data-act="${act}" data-arg="${esc(arg)}" aria-label="${esc(say)}">${inside}</button>`;
  const none = `<span class="sh-pic sh-none"></span>`;

  function tiles() {
    if (tab === "skin")
      return (
        W.skin.tones.map(([tone], i) => tile("skin", i, `<span class="sh-swatch" style="background:${tone}"></span>`, look.skin === i, `Skin ${i + 1}`)).join("") +
        ["small", "mid", "tall"].map((b) => tile("build", b, `<span class="sh-pic sh-build ${b}">${draw("figure", { look: { ...look, build: b } })}</span>`, look.build === b, `Build: ${b}`)).join("")
      );
    if (tab === "hair")
      return W.hair.map((h) => tile("wear", h.id, `<span class="sh-pic">${draw("figure.piece", { piece: h.id, look })}</span>`, look.hair === h.id, h.en)).join("") + W.hairColours.map((c, i) => tile("hair-colour", i, `<span class="sh-swatch" style="background:${c}"></span>`, look.hairColour === i, `Hair colour ${i + 1}`)).join("");
    if (tab === "colour")
      return ways().map((c) => tile("dye", c.id, `<span class="sh-pic">${draw("stock.way", c)}</span>`, (dyeing ? look.ways[dyeing] || look.way : look.way) === c.id, c.en)).join("");
    const mine = choices(app.me(), tab, W);
    return (BARE.includes(tab) ? tile("wear", "", none, !look[tab], "Nothing") : "") + mine.map((p) => tile("wear", p.id, `<span class="sh-pic">${draw("figure.piece", { piece: p.id, look })}</span>`, look[tab] === p.id, p.en)).join("");
  }
  function saved() {
    if (app.help() !== "less") return "";
    const looks = (app.me().looks || []).concat([null, null, null]).slice(0, 3);
    return `<div class="sh-mirror-saved">${looks.map((l, i) => `<button class="sh-tile sh-saved" data-act="saved" data-arg="${i}" aria-label="${l ? "Wear this saved look" : "Save this look here"}">${l ? app.figure(l) : app.icon("icon.plus")}</button>`).join("")}</div>`;
  }
  function show() {
    el.innerHTML = `${app.bar({ mid: `<div class="sh-tabs">${SLOTS.map((s) => button({ act: "tab", arg: s, icon: app.icon(ICON[s]), cls: `round sh-tab${s === tab ? " on" : ""}`, say: s })).join("")}</div>`, right: app.purse() })}
      <div class="sh-body sh-mirror">
        <button class="sh-mirror-frame" data-act="wave" aria-label="Your figure">${app.figure(look)}</button>
        <div class="sh-mirror-main"><div class="sh-strip sh-mirror-tiles">${tiles()}</div>${saved()}</div>
        <div class="sh-mirror-side">${button({ act: "dice", icon: app.icon("icon.random"), cls: "round", say: "A random outfit" })}${button({ act: "done", icon: app.icon("icon.done"), cls: "main round", say: "Done", main: true })}</div>
      </div>`;
  }
  const change = (next, sound = "wear") => {
    look = whole(next, W);
    keep();
    app.sfx(sound);
    show();
  };
  acts(el, life, {
    ...voice.acts,
    back: () => app.back(),
    shop: () => app.go("shop"),
    done: () => app.back(),
    tab(s) {
      tab = s;
      if (!["skin", "hair", "colour"].includes(s)) dyeing = s;
      app.sfx("tap");
      show();
    },
    skin: (i) => change({ ...look, skin: Number(i) }),
    build: (b) => change({ ...look, build: b }),
    "hair-colour": (i) => change({ ...look, hairColour: Number(i) }),
    wear: (id) => change(tab === "hair" ? { ...look, hair: id } : wear(look, tab, id || null)),
    dye: (id) => change(dye(look, dyeing, id)),
    dice: () => change(shuffled(look, app.me(), W, Array.from({ length: 9 }, () => Math.random())), "pop"),
    wave() {
      const figure = el.querySelector(".sh-mirror-frame");
      figure.innerHTML = app.figure(look, { face: "happy" });
      life.tween(figure, [{ transform: "rotate(0)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(0)" }], app.K.timing.waveMs, app.kit.move.ease);
    },
    saved(i) {
      const looks = (app.me().looks || []).concat([null, null, null]).slice(0, 3);
      if (looks[i]) return change(looks[i]);
      looks[i] = look;
      app.store.me((p) => ({ ...p, looks }));
      app.sfx("pop");
      show();
    },
  });
  show();
}
