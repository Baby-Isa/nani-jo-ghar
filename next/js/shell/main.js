/*
 * The app shell's start (app.html): the page around the games. It loads the shell's settings and the kit's, sets the
 * look, reads this device's record, and shows the first screen: the start for a visit, or, when a game has just sent the
 * player back (?back=) or was left by the browser's own back, the place they set out from. It names its screens and nothing else; each screen is a file in
 * js/shell/screens/, each rule a *.rules.js file beside this one.
 *
 * The address: ?style=<id> (or ?look=) chooses a theme and keeps it for the device; ?sheet=1 shows every picture on the
 * shell's art list (for the theme builders and reviewers); ?back=&level=&player=&ended= is a game coming home.
 */
import { createArt } from "../shared/art.js";
import { createSay } from "../shared/say.js";
import { createFrame, setLook } from "../shared/frame.js";
import { createLife } from "../shared/life.js";
import { createSounds } from "../shared/kit/sounds.js";
import { loadJSON as json, build } from "../core/env.js";
import { clock, listen } from "./clock.js";
import { createStore } from "./store.js";
import { device } from "./store.rules.js";
import { createThemes } from "./themes.js";
import { createDraw } from "./draw.js";
import { baseDrawings } from "./art/index.js";
import { createRouter } from "./router.js";
import { createApp } from "./app.js";
import { screensOf } from "./screens/index.js";
import { comeBack } from "./arrive.js";
import { createWords } from "./words.js";
import { readBack } from "./back.rules.js";

const ask = new URLSearchParams(location.search);

/** Something broke: said plainly over the page, never a silent stop. */
function stopped(e) {
  const box = document.createElement("pre");
  box.className = "stopped";
  box.textContent = String(e.message);
  document.body.appendChild(box);
}

async function start() {
  const host = document.getElementById("app");
  const [kit, registry, K, family] = await Promise.all([json("data/kit.json"), json("data/art/registry.json"), json("data/shell/shell.json"), json("data/people.json")]);
  const data = Object.fromEntries(await Promise.all(K.files.map(async (name) => [name, await json(`data/shell/${name}.json`)])));
  setLook(kit);
  // the frame gives the screen's shape as a class, the height the browser really shows, and the turn-your-phone card
  const frame = createFrame({ kit });
  const store = createStore({ K });
  const themes = await createThemes({ list: data.themes });
  const style = ask.get("style") || ask.get("look");
  if (style && themes.list.some((t) => t.id === style)) store.set((s) => device(s, { style }));
  await themes.use(store.now().device.style);
  const still = () => document.documentElement.classList.toggle("sh-still", !!store.now().device.still);
  still();
  store.onChange(still);

  const draw = createDraw({ list: data.art, base: baseDrawings({ W: data.wardrobe, F: data.figure }), themes });
  const art = createArt(registry, { build: build() });
  const page = createLife(clock);
  // who is playing goes to the language engine: a line the child says takes the child's own form
  const child = { gender: null };
  const who = () => (child.gender = (store.player() || {}).gender || null);
  who();
  store.onChange(who);
  let voice = null; // the language door, once its data is in
  const sounds = createSounds({ kit, say: { busy: () => !!voice && voice.busy() } });

  const app = createApp({ K, data, kit, people: family.people, store, themes, draw, art, sounds, page, frame });
  // the words arrive a moment after the first picture: the start screen needs none, every other screen waits for them
  app.ready = createSay({ voice: kit.voice, child, wait: page.wait }).then(async (say) => {
    voice = say;
    app.heardBy(say);
    app.dict = await createWords({ app, json });
  });
  app.ready.catch(stopped);

  const router = createRouter({
    host,
    page,
    screens: screensOf(app),
    onLeave: () => voice && voice.stop(),
    onShow: () => app.sfx("page"),
  });
  app.router = router;
  // a new look redraws the screen showing, where it stands
  themes.onChange(() => router.now() && router.swap(router.now().name, router.now().params));
  // upright, a phone shows only the turn card: the voice waits behind it
  frame.onResize(() => voice && voice.hold(frame.upright()));
  listen(page, document, "contextmenu", (ev) => ev.preventDefault());
  // one of the game's painted pictures that will not load (its file is not here) goes, frame and all: never a broken image
  listen(page, host, "error", (ev) => ev.target.closest && ev.target.closest(".sh-photo") && ev.target.closest(".sh-photo").remove(), true);

  // the page shown again as it was left (the browser's own back out of a game, the page kept whole): the cover it left
  // through comes off, and a round finished in the game meanwhile is counted
  listen(page, window, "pageshow", (ev) => ev.persisted && !comeBack(app, null) && app.cover(false, { atOnce: true }));

  await fonts(kit.frame);
  const back = readBack(location.search);
  if (ask.get("sheet")) return router.start("sheet");
  // a return address is spent at once, whatever it says, so a page loaded again pays nothing twice and a bad one is
  // not left showing
  if (ask.has("back")) history.replaceState(null, "", location.pathname);
  // a game has sent the player home; or the app is opened with a launch still open (the game was left without its own
  // way home): the game's record says whether a round was finished
  if (back || (store.player() && store.player().launch)) {
    await app.ready;
    if (comeBack(app, back)) return;
  }
  // a returning single player goes straight home: the first tap there lets sound play just as the start's tap would
  // (the kit's sounds and the voice player both wake on any tap, and home says nothing before one). Only when the
  // words are in soon enough: otherwise the start shows, and its button waits for them
  if (store.now().players.length === 1) {
    const soon = await Promise.race([app.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), K.timing.startWaitMs))]);
    if (soon) return router.start("home");
  }
  router.start("start");
}

/** The faces the page draws with, in before a word is measured (at most the kit's wait). */
const fonts = (F) => (!document.fonts || !document.fonts.load ? Promise.resolve() : Promise.race([Promise.all(F.fonts.map((f) => document.fonts.load(f).catch(() => {}))), new Promise((r) => setTimeout(r, F.fontsWaitMs))]));

start().catch((e) => {
  stopped(e);
  throw e;
});
