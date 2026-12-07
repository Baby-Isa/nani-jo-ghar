/*
 * The map: the town as one picture, for free play. A place the story has taken the player to is in full colour and can
 * be visited again; a place not yet open is still drawn, pale, with no padlock, and a tap says only which day opens it.
 * Nine places on one screen, no scrolling. What each place's state is, is decided without a screen
 * (js/shell/home.rules.js mapState); how the town is arranged is the theme's (the default: the tilted town below; a
 * theme may bring its own, layouts.map, fed the same model and sending the same taps).
 */
import { acts, esc } from "../ui.js";
import { pic } from "../draw.js";
import { dots, coinsInto } from "../parts.js";
import { mapState } from "../home.rules.js";
import { mark, times } from "../store.rules.js";
import { playable } from "../unlocks.rules.js";
import { colours, whole } from "../character.rules.js";

/** The default arrangement: each place set down at its own spot on the town's ground. */
function town(m, tools) {
  return `<div class="sh-town">
      <div class="sh-town-ground">${m.ground}</div>
      ${m.extras.map((x) => `<span class="sh-pic sh-town-extra" data-extra="${x.id}">${x.picture}</span>`).join("")}
      ${m.places.map((p) => tools.place(p.id, `${tools.pic(p.picture, p.open ? "" : "sh-pale")}${p.badge}${p.bell ? `<span class="sh-pic sh-bell">${tools.draw("bell")}</span>` : ""}`, "sh-at")).join("")}
    </div>`;
}

export function map({ el, life, params }, app) {
  const { K, data, draw } = app;
  const me = app.me();
  if (!me) return app.router.start("start");
  const owns = (id) => me.owned.includes(id);
  const places = mapState(me, data.places.places, data.days.days).map((p) => ({
    ...p,
    picture: draw(`place.${p.id}`, { paint: me.paint }),
    badge: p.open ? app.photo(K.photos.who[(p.who || [])[0]], "sh-badge") : "",
    // (a place that has just opened colours in once, the next time the map is seen)
    fresh: p.open && !!p.opens && !times(me, `place:${p.id}`),
  }));
  const model = {
    ground: draw("map.ground"),
    // the colour the player has painted Nani's front door, so an arrangement that redraws a place can use it
    paint: me.paint || null,
    places,
    road: data.places.map.road,
    sea: data.places.map.sea,
    extras: [owns("kite") && { id: "kite", picture: draw("map.kite") }, owns("bicycle") && { id: "bicycle", picture: draw("map.bicycle", { colour: colours(whole(me.look, data.wardrobe), "top", data.wardrobe, data.figure).main }) }].filter(Boolean),
  };
  const byId = new Map(places.map((p) => [p.id, p]));
  const tools = {
    draw,
    pic,
    esc,
    place: (id, inside, cls = "") => {
      const p = byId.get(id);
      return `<button class="sh-place${cls ? ` ${cls}` : ""}${p.open ? "" : " shut"}${p.fresh ? " fresh" : ""}" data-act="place" data-arg="${id}" data-place="${id}" style="--x:${p.x};--y:${p.y};--w:${p.w};--h:${p.h}" aria-label="${esc(p.en)}">${inside}</button>`;
    },
  };
  let body = "";
  try {
    body = (app.themes.layouts().map || town)(model, tools);
  } catch (e) {
    body = town(model, tools); // (a theme's arrangement that fails is the town: never a broken map)
  }
  el.classList.add("under");
  el.innerHTML = `${app.bar({ right: app.purse() })}<div class="sh-body sh-map">${body}</div>`;

  const fresh = places.filter((p) => p.fresh);
  if (fresh.length) {
    app.sfx("place");
    app.store.me((p) => fresh.reduce((q, f) => mark(q, `place:${f.id}`), p));
  }
  acts(el, life, {
    back: () => app.back(),
    shop: () => app.go("shop"),
    place(id) {
      const p = byId.get(id);
      if (!p.open) {
        // not yet open: a soft sound, and the door with the number of the day that opens it; nothing else happens
        app.sfx("pale");
        return app.toast(el, life, `${app.icon("icon.door")}${dots(app, p.opens)}`);
      }
      app.sfx("tap");
      if (p.tap === "home") return app.router.start("home");
      if (p.tap) return app.go(p.tap === "shop" ? "shop" : p.tap);
      if (playable(p).length || p.bell) return app.go("place", { place: id });
      app.toast(el, life, app.icon("icon.soon"));
    },
  });
  if (params.paid) coinsInto(app, el, life, params.paid);
}
