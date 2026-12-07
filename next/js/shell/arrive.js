/*
 * Coming and going between the shell's screens and a day's stages: where "today" leads from wherever the player is in
 * their day, and where a player lands when a game sends them home. The deciding is the rules' (js/shell/back.rules.js,
 * day.rules.js); this file only turns their answers into the next screen.
 *
 *   goToday(app, { fresh? })   the day's stage now: the morning door, the adventure (the game itself), or the evening
 *                          book; fresh: the way back from it is home alone (a new player's first day)
 *   comeBack(app, back)    a game has sent the player home (back: the return address, read by readBack)
 */
import { choose, playerOf } from "./store.rules.js";
import { homecoming, seenOf } from "./back.rules.js";
import { today } from "./day.rules.js";

const UNDER_PLACE = [{ name: "home", params: {} }, { name: "map", params: {} }];
const UNDER_HOME = [{ name: "home", params: {} }];

export function goToday(app, { fresh = false } = {}) {
  const now = today(app.me(), app.data.days.days);
  if (!now.day) return;
  if (now.stage.stage === "game") return app.launch(now.stage.game, now.stage.level || 1, { day: now.day.id });
  const name = now.stage.stage === "book" ? "book" : "door";
  if (fresh) app.router.start(name, { day: now.day.id }, UNDER_HOME);
  else app.go(name, { day: now.day.id });
}

export function comeBack(app, back) {
  const { store, data, router } = app;
  // (the player the game names is chosen only if this device knows them: an address is never trusted further)
  if (back.player && playerOf(store.now(), back.player)) store.set((s) => choose(s, back.player));
  if (!app.me()) return router.start("start");
  const home = homecoming(app.me(), back, seenOf(app.progress()), { earn: data.shop.earn, days: data.days.days, places: data.places.places });
  store.me(() => home.player);
  // (the page arrives under the cover the game left through, and the cover lifts)
  app.cover(true, { atOnce: true });
  app.page.wait(app.K.pages.coverHoldMs).then(() => app.cover(false));

  // where the player set out from: today's story, a place on the map, or (no note) home
  const from = home.from || {};
  const now = today(app.me(), data.days.days);
  let next = { name: "home", params: {}, under: [] };
  if (from.day && home.played && now.day && now.stage.stage === "book") next = { name: "book", params: { day: now.day.id }, under: UNDER_HOME };
  else if (from.place) next = { name: "place", params: { place: from.place, played: home.played ? back.level : null }, under: UNDER_PLACE };
  if (!home.paid) return router.start(next.name, next.params, next.under);
  // pocket money: the first ever is its own short scene; later it is a sting over the screen the player lands on
  if (home.first) return router.start("coins", { paid: home.paid, next }, UNDER_HOME);
  router.start(next.name, { ...next.params, paid: home.paid }, next.under);
}
