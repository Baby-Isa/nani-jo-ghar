/*
 * My card: the player's own figure and typed name, and three rows of things that only ever add: the places visited (as
 * round stamps, the rest faint outlines), the day books on the shelf, and the words the games have taught, newest
 * first, each a card to hear again. No numbers, percentages, totals, times or dates: progress here is things, never
 * figures. The pencil goes to the mirror; the two faces to who is playing.
 */
import { acts, button, esc } from "../ui.js";
import { speakers, wordCard } from "../parts.js";
import { mapState } from "../home.rules.js";
import { taughtWords } from "../words.js";

export function card({ el, life }, app) {
  const { data, draw } = app;
  const me = app.me();
  if (!me) return app.router.start("start");
  const voice = speakers(app);
  const places = mapState(me, data.places.places, data.days.days);
  const style = me.owned.includes("book-cover") ? "cloth" : "plain";
  const words = taughtWords(app);
  el.innerHTML = `${app.bar({ title: esc(me.name), right: button({ act: "switch", icon: app.icon("icon.switch"), cls: "round", say: "Who is playing" }) })}
    <div class="sh-body sh-mycard">
      <div class="sh-mycard-me">${app.figure(me.look)}${button({ act: "edit", icon: app.icon("icon.pencil"), cls: "round sh-mycard-edit", say: "Change how you look" })}</div>
      <div class="sh-mycard-rows">
        <div class="sh-strip sh-stamps">${places.map((p) => `<span class="sh-stamp${p.open ? "" : " faint"}" role="img" aria-label="${esc(p.en)}"><span class="sh-pic">${draw(`place.${p.id}`)}</span></span>`).join("")}</div>
        <div class="sh-strip sh-mycard-low">${me.books.map((b) => `<button class="sh-spine" data-act="read" data-arg="${esc(b.day)}" aria-label="A day's book"><span class="sh-pic">${draw("book.cover", { n: b.n || 1, style, picture: (data.days.days.find((d) => d.id === b.day) || {}).place || null })}</span><span class="sh-book-face">${app.face(me.look)}</span></button>`).join("")}${words.map((id) => wordCard(app, voice, id, { taught: true })).join("")}</div>
      </div>
    </div>`;
  acts(el, life, {
    ...voice.acts,
    back: () => app.back(),
    edit: () => app.go("mirror"),
    switch: () => app.router.start("players"),
    read: (day) => app.go("book", { day, read: true }),
  });
}
