/*
 * A word book: the picture dictionary of one topic, as Kutchi cards in a sideways strip, two rows. A tap on a card's
 * speaker says the word; a tap on the card opens its entry. With more hints a word not yet met in a game is a soft
 * shape with nothing written (the book fills as the child plays); with fewer hints every confirmed word is a full card,
 * because an older learner wants the reference, not a collection.
 */
import { acts, button, esc } from "../ui.js";
import { speakers, wordCard } from "../parts.js";
import { metWords } from "../words.js";

export function wordbook({ el, life, params }, app) {
  const { draw } = app;
  if (!app.dict.index.topics[params.topic]) return app.router.start("home");
  // (a word book is of words as cards: a word with no form to stand alone is in the dictionary, not here)
  const ids = app.dict.index.topics[params.topic].filter((id) => app.dict.line(id));
  const met = metWords(app);
  const all = app.help() === "less";
  const voice = speakers(app);
  // (the words met first, then the rest in the book's own order)
  const order = ids.filter((id) => met.has(id)).concat(ids.filter((id) => !met.has(id)));
  const card = (id) => (all || met.has(id) ? wordCard(app, voice, id, { act: "open" }) : `<div class="sh-word sh-wcard unmet" aria-hidden="true"><div class="well">${draw.has(`topic.${params.topic}`) ? app.icon(`topic.${params.topic}`) : ""}</div></div>`);
  const topic = app.data.wordbooks.wordBooks.find((t) => t.id === params.topic);
  el.innerHTML = `${app.bar({ left: `<span class="sh-pic sh-topic-mark" role="img" aria-label="${esc(topic ? topic.en : "")}">${draw.has(`topic.${params.topic}`) ? draw(`topic.${params.topic}`) : ""}</span>`, right: button({ act: "search", icon: app.icon("icon.search"), cls: "round", say: "Search" }) })}
    <div class="sh-body sh-wordbook"><div class="sh-strip sh-cards two">${order.map(card).join("")}</div></div>`;
  acts(el, life, {
    ...voice.acts,
    back: () => app.back(),
    search: () => app.go("dict"),
    open: (id, target, ev) => !ev.target.closest(".speaker") && app.go("entry", { id }),
  });
}
