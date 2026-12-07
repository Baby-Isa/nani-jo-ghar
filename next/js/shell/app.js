/*
 * What every shell screen is handed: the settings, the record, the pictures, the words and the way to another screen.
 * It holds no rules of its own: each thing it offers is a thin call onto a rules file, the kit, or the language door.
 *
 * Words. Every Kutchi word or line the shell shows comes by id through the one language door (js/shared/say.js), and only
 * where the language data has it confirmed. A shell line is one entry of data/shell/lines.json: its English, and its
 * Kutchi as a meaning (a word's id, or a phrase's) or null. Where there is none, or the engine cannot build it, the line
 * shows as its English in grey italic, the game's own rule for missing Kutchi, and has no speaker.
 *
 *   app.K, app.data, app.kit            shell.json, the other shell data files by name, the kit's settings
 *   app.people, app.dict                the family (data/people.json); the word lists, once the words are in (js/shell/words.js)
 *   app.store, app.router, app.themes   the record, the screens, the looks
 *   app.ready -> Promise                the words are in (every screen but the start waits for it)
 *   app.draw(id, o?), app.icon(id, cls?)    a code-drawn picture, by id; the same in a sized holder
 *   app.figure(look, o?), app.face(look)    the player's figure, and its head and shoulders, each in its holder
 *   app.photo(ref, cls?) -> markup      one of the game's own painted pictures, by its id on the game's art list, in a
 *                                       holder a theme frames ("" where the list has none, or a store build refuses it)
 *   app.me() -> the current player      app.progress() -> that player's learning record, read fresh
 *   app.help() -> "more" | "less"       the current player's help level
 *   app.real(meaning) -> a line | null  the engine's line, only if every word of it is confirmed Kutchi
 *   app.heard(line) -> boolean          a family recording says all of it (so a speaker is offered)
 *   app.words(lineId, { row? }?) -> markup     a shell line: its Kutchi over its small English, or its English as a missing line
 *   app.meaning(meaning, english?, o?) -> markup   the same for any meaning
 *   app.label(line, english?, o?) -> markup    the same for a line already made
 *   app.taught(wordId) -> a line | null   a word a game has taught the player, as that game shows it
 *   app.line(lineId) -> a line | null   a shell line as the engine's line, where it is real
 *   app.speak(line, o?) -> Promise      said in the family's voice, where a recording exists
 *   app.sfx(what)                       a menu sound by what happened (shell.json sounds), unless they are turned off
 *   app.go(name, params?), app.swap(name, params?), app.back()
 *   app.toast(el, life, markup)         a small notice over a screen
 *   app.bar({ back?, left?, title?, mid?, right? }) -> a screen's bar as markup (title: its heading; mid: anything else in the middle)
 *   app.purse(live?) -> the purse as markup (live: a tap opens the stall); "" before the first pocket money
 *   app.grown() -> the grown-ups' corner button as markup
 *   app.launch(game, level, from)       into a game by address, through the cover; from: where to come back to
 *   app.tellGame(player)                who is playing, for the game's own record (boy or girl: the Kutchi needs it)
 */
import { lineHtml } from "../shared/kit/nani-box.js";
import { loadProgress, storeProgress } from "../shared/progress.js";
import { pic } from "./draw.js";
import { button, esc } from "./ui.js";
import { gameLink, launched, seenOf } from "./back.rules.js";

export function createApp({ K, data, kit, people, store, themes, draw, art, sounds, page, frame }) {
  const app = { K, data, kit, people, store, themes, draw, page, frame, router: null, say: null, ready: null, dict: null };
  /** The language door, once its data is in. */
  app.heardBy = (say) => (app.say = say);

  app.icon = (id, cls = "") => pic(draw(id), cls);
  app.figure = (look, o = {}) => pic(draw("figure", { look, ...o }), "sh-figure");
  app.face = (look) => pic(draw("figure.face", { look }), "sh-figure sh-face");
  app.photo = (ref, cls = "") => (ref && art.has(ref) ? `<span class="sh-photo${cls ? ` ${cls}` : ""}"><img src="${esc(art.file(ref))}" alt="" draggable="false"></span>` : "");
  app.me = () => store.player();
  app.progress = () => loadProgress(store.now().current);
  app.help = () => ((app.me() || {}).help === "less" ? "less" : "more");

  const lineFor = (meaning) => (meaning.word ? app.say.word(meaning.word, meaning.cell || null) : app.say.line(meaning));
  const confirmed = (id) => {
    const e = app.say.entry(id);
    return !!e && e.status === "confirmed";
  };
  app.real = (meaning) => {
    if (!meaning || !app.say) return null;
    let line = null;
    try {
      line = lineFor(meaning);
    } catch (e) {
      return null; // (a meaning the engine does not know is a missing line, never a stopped page)
    }
    const named = [meaning.word, meaning.x].filter(Boolean);
    const whole = line.ok && !line.pieces.some((p) => p.kind === "e" || p.gap || p.guess);
    return whole && line.tokens.every((t) => !t.word || confirmed(t.word)) && named.every(confirmed) ? line : null;
  };
  app.heard = (line) => {
    const said = line.plan.filter((c) => c.lang !== "e");
    return said.length > 0 && said.every((c) => c.source === "family-ok" || c.source === "family-unchecked");
  };

  /** A line and its English as a label: the Kutchi over its small English; with no line, the English as a missing line. */
  app.label = (line, english = "", { row = false } = {}) => {
    const en = esc(english || (line ? line.en : ""));
    if (!line) return `<span class="sh-label${row ? " row" : ""}"><span class="gap">${en}</span></span>`;
    return `<span class="sh-label${row ? " row" : ""}"><span class="k">${lineHtml(line)}</span><span class="e">${en}</span></span>`;
  };
  app.meaning = (meaning, english = "", o = {}) => app.label(app.real(meaning), english, o);
  /**
   * A word a game has taught this player, as that game shows it: the engine's own form, by the same door. Only for the
   * words in a player's own game record (the evening book, my card): the dictionary and the translator keep to confirmed
   * entries alone.
   */
  app.taught = (id) => {
    if (!app.say) return null;
    try {
      const line = app.say.word(id);
      return line.ok && !line.pieces.some((p) => p.kind === "e" || p.gap) ? line : null;
    } catch (e) {
      return null;
    }
  };
  const entryOf = (id) => {
    const entry = data.lines.lines[id];
    if (!entry) throw new Error(`the shell has no line "${id}" (data/shell/lines.json)`);
    return entry;
  };
  app.words = (id, o) => app.meaning(entryOf(id).kutchi, entryOf(id).en, o);
  app.line = (id) => app.real(entryOf(id).kutchi);
  /** A shell line's plain English: a screen reader's name for a control, and the grown-ups' screens. */
  app.english = (id) => entryOf(id).en;

  app.speak = (line, o) => (line && app.say && app.heard(line) ? app.say.speak(line, o) : Promise.resolve({ done: false }));
  app.sfx = (what) => store.now().device.sound && sounds.play(K.sounds[what] || what);

  app.go = (name, params) => app.router.go(name, params);
  app.swap = (name, params) => app.router.swap(name, params);
  app.back = () => app.router.back();

  app.toast = (el, life, markup) => {
    el.querySelectorAll(".sh-toast").forEach((t) => t.remove());
    const t = document.createElement("div");
    t.className = "sh-toast";
    t.innerHTML = markup;
    el.appendChild(t);
    life.wait(K.timing.toastMs).then(() => t.remove());
  };

  app.purse = (live = true) => {
    const p = app.me();
    // (the purse appears with the first pocket money, never before: one new thing at a time)
    if (!p || !p.seen.paid) return "";
    const inside = `${app.icon("purse")}<b>${p.purse}</b>`;
    const name = `${esc(app.english("purse"))}: ${p.purse}`;
    return live ? `<button class="sh-chip sh-purse" data-act="shop" aria-label="${name}">${inside}</button>` : `<span class="sh-chip sh-purse" role="img" aria-label="${name}">${inside}</span>`;
  };
  app.grown = () => button({ act: "grown", icon: app.icon("icon.grownups"), cls: "round bare sh-grown-btn", say: "Grown-ups" });

  app.bar = ({ back = true, left = "", title = "", mid = "", right = "" } = {}) =>
    `<header class="sh-bar"><div class="sh-bar-l">${back ? button({ act: "back", icon: app.icon("icon.back"), cls: "round", say: "Back" }) : ""}${left}</div><div class="sh-bar-c">${title ? `<h1 class="sh-head">${title}</h1>` : mid}</div><div class="sh-bar-r">${right}</div></header>`;

  /** The cover: the hand-over to a game and back fades through the game's own page colour, whatever the theme. */
  app.cover = (on, { atOnce = false } = {}) => {
    let c = document.getElementById("sh-cover");
    if (!c) {
      c = document.createElement("div");
      c.id = "sh-cover";
      c.style.background = K.pages.cover;
      document.body.appendChild(c);
    }
    c.style.transitionDuration = atOnce ? "0ms" : `${K.pages.coverMs}ms`;
    void c.offsetWidth; // (so the change that follows is seen as a change: a fade, or none)
    c.classList.toggle("on", on);
  };

  app.launch = (game, level, from) => {
    const me = app.me();
    store.me((p) => launched(p, { game, level, from, seen: seenOf(app.progress()) }));
    app.cover(true);
    page.wait(K.pages.coverMs).then(() => location.assign(gameLink({ page: K.pages.game, game, level, player: me.id })));
  };

  /**
   * Who is playing reaches the game through the game's own record, by the game's own code: its `player` part is where
   * the game reads boy or girl from, and nothing else of the record is touched.
   */
  app.tellGame = (player) => {
    const progress = loadProgress(player.id);
    if ((progress.player || {}).gender === player.gender) return;
    storeProgress({ ...progress, player: { ...progress.player, gender: player.gender } });
  };

  return app;
}
