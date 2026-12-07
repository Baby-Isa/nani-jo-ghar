/*
 * The library: two shelves. On the top one every finished day's book, each kept for good and opened again by a tap; on
 * the lower one the word books by topic, each opening the picture dictionary of that topic. A word book with nothing
 * met in it yet is on the shelf all the same, thinner. The shelves' labels are small pictures, not words. Only topics
 * with enough confirmed words to be worth a book are on the shelf (js/shell/dictionary.rules.js).
 */
import { acts, esc } from "../ui.js";
import { coinsInto } from "../parts.js";
import { metWords } from "../words.js";

export function library({ el, life, params }, app) {
  const { data, draw } = app;
  const me = app.me();
  if (!me) return app.router.start("start");
  const met = metWords(app);
  const style = me.owned.includes("book-cover") ? "cloth" : "plain";
  const days = data.days.days;
  const spines = me.books.map((b) => {
    const day = days.find((d) => d.id === b.day);
    return `<button class="sh-spine" data-act="read" data-arg="${esc(b.day)}" aria-label="Day ${day ? day.n : ""}"><span class="sh-pic">${draw("book.cover", { n: day ? day.n : 1, style, picture: day ? day.place : null })}</span><span class="sh-book-face">${app.face(me.look)}</span></button>`;
  });
  const books = data.wordbooks.wordBooks.filter((t) => app.dict.index.topics[t.id]).map((t, n) => {
    const thin = !app.dict.index.topics[t.id].some((id) => met.has(id));
    return `<button class="sh-spine sh-wordbook" data-act="topic" data-arg="${esc(t.id)}" aria-label="${esc(t.en)}"><span class="sh-pic">${draw("wordbook.spine", { thin, n })}</span><span class="sh-pic sh-spine-topic">${draw.has(`topic.${t.id}`) ? draw(`topic.${t.id}`) : ""}</span></button>`;
  });
  const shelf = (icon, row, cls) => `<div class="sh-shelf ${cls}"><span class="sh-pic sh-shelf-mark">${draw(icon)}</span><div class="sh-strip sh-shelf-row">${row.join("")}</div><div class="sh-shelf-board">${draw("library.shelf")}</div></div>`;
  el.innerHTML = `${app.bar({ title: app.words("library", { row: true }), right: app.purse() })}
    <div class="sh-body sh-library">${shelf("icon.door", spines, "days")}${shelf("icon.dictionary", books, "words")}</div>`;
  acts(el, life, {
    back: () => app.back(),
    shop: () => app.go("shop"),
    read: (day) => app.go("book", { day, read: true }),
    topic: (topic) => app.go("wordbook", { topic }),
  });
  if (params.paid) coinsInto(app, el, life, params.paid);
}
