/*
 * Home: Nani's room, where everything is one tap away and the door is the big go. Five things to tap, each a real
 * object: the door (today's story), the mirror (the wardrobe), the framed map (the town), the bookshelf (the library)
 * and the word book (the dictionary and "say it"); the player's own figure stands in the room. The bar holds the
 * player's face (my card), the purse (the stall) and the grown-ups' corner.
 *
 * What home shows is decided without a screen (js/shell/home.rules.js). How it is arranged is the theme's: the default
 * arrangement is the room below; a theme may bring its own (js/shell/themes.js, layouts.home), fed the same model and
 * sending the same taps.
 */
import { acts, esc, idle } from "../ui.js";
import { pic } from "../draw.js";
import { dots, coinsInto } from "../parts.js";
import { homeState } from "../home.rules.js";
import { mark, times } from "../store.rules.js";
import { hintLive } from "../timing.rules.js";
import { goToday } from "../arrive.js";

const NAMES = { door: "today", mirror: "mirror", map: "map", shelf: "books", words: "words" };

/** The default arrangement: the room. Everything stands on the floor line but the map, which hangs on the wall. */
function room(m, tools) {
  const t = m.things;
  const thing = (id, cls = "") => (t[id].shown ? tools.thing(id, t[id].picture, cls) : "");
  return `<div class="sh-room" data-light="${m.light}">
      <div class="sh-room-wall">${tools.draw("home.room", { light: m.light })}</div>
      ${m.room.map((r) => `<span class="sh-pic sh-room-thing" style="--x:${r.x};--y:${r.y};--w:${r.w};aspect-ratio:${r.box.join("/")}">${r.picture}</span>`).join("")}
      ${thing("mirror", "sh-at-mirror")}
      <div class="sh-room-me">${m.figure}</div>
      ${thing("door", "sh-at-door")}
      ${m.bell ? `<div class="sh-room-bell">${m.bell}</div>` : ""}
      ${m.day ? `<div class="sh-room-dots">${m.dots}</div>` : ""}
      ${thing("map", "sh-at-map")}
      ${thing("shelf", "sh-at-shelf")}
      ${thing("words", "sh-at-words")}
    </div>`;
}

export function home({ el, life, params }, app) {
  const { K, data, draw } = app;
  const me = app.me();
  if (!me) return app.router.start("start");
  const S = homeState(me, data.days.days);
  const owns = (id) => me.owned.includes(id);
  const sky = S.day ? S.day.sky : S.next ? S.next.sky : "sunny";
  const things = {
    // (with no day waiting the door is tomorrow's, shut: pale says so to an arrangement that wants to show it)
    door: { picture: draw("home.door", { light: S.light, sky, open: S.day ? (S.day.waiting ? 0.25 : 0.7) : 0.12, paint: me.paint }), pale: !S.day },
    mirror: { picture: draw("home.mirror") },
    map: { picture: draw("home.mapframe") },
    shelf: { picture: draw("home.shelf", { books: me.books.length }), shown: S.shelf },
    words: { picture: draw("home.wordbook") },
  };
  for (const [id, t] of Object.entries(things)) Object.assign(t, { id, label: app.words(NAMES[id]), shown: t.shown !== false, main: S.main === id });
  const model = {
    light: S.light,
    figure: app.figure(me.look),
    nani: app.photo(K.photos.nani),
    day: S.day,
    // the day just finished, and the day still to come (not yet open), each with the place it goes to
    last: S.last,
    next: S.next ? { id: S.next.id, n: S.next.n, place: S.next.place, sky: S.next.sky } : null,
    // the story's marker, by itself, while a day waits or is half done: an arrangement sets it by its door
    bell: S.day ? `<span class="sh-pic sh-bell">${draw("bell")}</span>` : "",
    paint: me.paint || null,
    things,
    room: Object.entries(K.stock.room).filter(([id]) => owns(id)).map(([id, at]) => ({ id, ...at, box: draw.box(at.art), picture: draw(at.art, { lit: S.light === "evening", leaves: 1 + me.books.length }) })),
    dots: S.day ? dots(app, S.day.stages.length, S.day.stages.filter((s) => s.done).length) : "",
  };
  const tools = {
    draw,
    pic,
    esc,
    thing: (id, inside, cls = "") => `<button class="sh-thing${cls ? ` ${cls}` : ""}${things[id].pale ? " sh-pale-door" : ""}" data-act="go" data-arg="${id}"${things[id].main ? " data-main" : ""} aria-label="${esc(app.english(NAMES[id]))}">${inside}</button>`,
  };
  const own = app.themes.layouts().home;
  let body = "";
  try {
    body = (own || room)(model, tools);
  } catch (e) {
    body = room(model, tools); // (a theme's arrangement that fails is the room: never a broken home)
  }
  el.classList.add("under");
  el.innerHTML = `${app.bar({ back: false, left: `<button class="sh-me" data-act="card" aria-label="${esc(me.name || "My card")}">${app.face(me.look)}</button>`, right: app.purse() + app.grown() })}<div class="sh-body sh-home">${body}</div>`;
  if (S.main === "purse") el.querySelector(".sh-purse")?.setAttribute("data-main", "");

  acts(el, life, {
    card: () => app.go("card"),
    shop: () => app.go("shop"),
    grown: () => app.go("gate", { next: "corner" }),
    go(id, target) {
      app.sfx("tap");
      if (things[id].main) app.store.me((p) => mark(p, `did:home:${S.main}`));
      if (id === "door") {
        if (S.day) return goToday(app);
        // no day waits: the door shows tomorrow's sky, pale, and says only which day it is
        app.sfx("pale");
        return S.next && app.toast(el, life, `${app.icon("icon.door")}${dots(app, S.next.n)}`);
      }
      app.go({ mirror: "mirror", map: "map", shelf: "library", words: "dict" }[id]);
    },
  });
  if (params.paid) coinsInto(app, el, life, params.paid);
  // the hint: the screen's one go, until it has shown a few times or the player has gone without it
  idle(el, life, {
    T: K.timing,
    help: app.help(),
    hand: draw("icon.hand"),
    live: hintLive(times(me, `hint:home:${S.main}`), times(me, `did:home:${S.main}`), K.timing),
    onShow: () => app.store.me((p) => mark(p, `hint:home:${S.main}`)),
  });
}
