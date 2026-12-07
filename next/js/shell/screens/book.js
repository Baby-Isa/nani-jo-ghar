/*
 * The evening book: the day told back as a book the child keeps. An open book, two pages: on the left a picture of that
 * part of the day with the player's own figure in it; on the right the words really met (as Kutchi cards, tap to hear)
 * and one line of the family's with its speaker. The last spread is the cover being made; then the book goes on the
 * shelf, the day's pocket money is paid, and whatever the day opens is opened. Read again from the library it is the
 * same pages, and nothing is paid or counted.
 */
import { acts, button, idle } from "../ui.js";
import { speakers, wordCard, dots } from "../parts.js";
import { spreadsOf, holdsWords } from "../book.rules.js";
import { closeDay, stageDone, today, bookOf } from "../day.rules.js";
import { visit, opensWith, opensAfter } from "../unlocks.rules.js";
import { earn } from "../purse.rules.js";

export function book({ el, life, params }, app) {
  const { K, data, draw } = app;
  const me = app.me();
  const day = data.days.days.find((d) => d.id === params.day);
  if (!me || !day) return app.router.start("home");
  const kept = bookOf(me, day.id);
  const reading = !!params.read || !!kept;
  const words = (kept ? kept.words : (me.days[day.id] || { words: [] }).words).filter((id) => app.taught(id));
  const spreads = spreadsOf(day, words, K.book.cardsMost);
  const place = data.places.places.find((p) => p.id === day.place);
  const faces = ((place && place.who) || []).map((w) => app.photo(K.photos.who[w], "sh-badge")).join("");
  const style = me.owned.includes("book-cover") ? "cloth" : "plain";
  let at = 0;
  let voice = speakers(app);

  el.innerHTML = `${app.bar({ right: app.purse(false) })}
    <div class="sh-body sh-book">
      <div class="sh-book-open"><div class="sh-book-back">${draw("book.open")}</div><div class="sh-book-left"></div><div class="sh-book-right"></div></div>
      <div class="sh-book-side">${button({ act: "next", icon: app.icon("icon.next"), cls: "main round", say: "Next page", main: true })}<span class="sh-book-dots"></span></div>
    </div>`;
  const [left, right, pips] = [".sh-book-left", ".sh-book-right", ".sh-book-dots"].map((s) => el.querySelector(s));

  let turning = null;
  function show() {
    const s = spreads[at];
    voice = speakers(app);
    const lineId = K.story.book[s.page] || null;
    const line = lineId ? app.line(lineId) : null;
    if (s.page === "cover") {
      left.innerHTML = `<div class="sh-book-cover"><span class="sh-pic">${draw("book.cover", { n: day.n, style, picture: day.place })}</span><span class="sh-book-face">${app.face(me.look)}</span></div>`;
      right.innerHTML = `<div class="sh-book-end">${place && draw.has(`place.${place.id}`) ? `<span class="sh-pic sh-book-place">${draw(`place.${place.id}`)}</span>` : ""}${dots(app, day.n)}</div>`;
    } else {
      left.innerHTML = `<div class="sh-book-pic">${draw.has(`page.${s.page}`) ? draw(`page.${s.page}`) : ""}<span class="sh-book-me">${app.figure(me.look, { face: "happy" })}</span><span class="sh-book-who">${s.page === "door" ? app.photo(K.photos.nani, "sh-badge") : faces}</span></div>`;
      right.innerHTML = `${holdsWords(s.page) ? `<div class="sh-book-cards">${s.words.map((id) => wordCard(app, voice, id, { taught: true })).join("")}</div>` : ""}${lineId ? `<div class="sh-word sh-book-line">${app.words(lineId)}${voice.button(line)}</div>` : ""}`;
    }
    pips.innerHTML = dots(app, spreads.length, at + 1);
    app.sfx("page");
    // (with more hints a page turns by itself after a long pause; any touch starts the pause again)
    if (turning) turning.end();
    turning = life.child();
    if (app.help() === "more" && !reading) turning.wait(K.timing.pageIdleMs).then(next);
  }

  function finish() {
    if (reading) return app.back();
    const wasFirst = !me.books.length;
    app.store.me((p) => {
      const now = today(p, data.days.days);
      let q = now.day && now.day.id === day.id && now.stage.stage === "book" ? stageDone(p, day.id) : p;
      q = closeDay(q, day, new Date().toDateString());
      q = visit(q, opensWith(data.places.places, "first-book").concat(opensAfter(day, data.places.places)));
      return earn(q, data.shop.earn.bookFinished);
    });
    app.sfx("open");
    const home = { name: "home", params: { paid: data.shop.earn.bookFinished }, under: [] };
    // the first book only: whose book is this? (a grown-up types a name, or not now)
    if (wasFirst && !app.me().name) return app.router.start("name", { next: home });
    app.router.start(home.name, home.params);
  }
  function next() {
    if (at >= spreads.length - 1) return finish();
    at += 1;
    show();
  }
  acts(el, life, {
    ...{ say: (key, target) => voice.acts.say(key, target) },
    back: () => app.back(),
    next,
  });
  show();
  idle(el, life, { T: K.timing, help: app.help(), story: true, hand: draw("icon.hand"), busy: () => !!app.say && app.say.busy() });
}
