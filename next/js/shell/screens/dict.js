/*
 * The dictionary: find a real word, by its English or by the family's spelling. One box at the top (so a keyboard leaves
 * it and a row of results in view); results as a sideways strip of rows: picture, word, grey English, speaker. Only
 * words whose Kutchi the family has confirmed are here; a draft, and a word still to record, is not. Nothing found says
 * so plainly and shows the nearest few words, never as an answer. Without typing, the topic pictures open the word books,
 * so nobody needs to read to use it. Every control is a picture first, with its words a shell line
 * (data/shell/lines.json), shown as grey italic English where the line has no Kutchi. Two things here are English and
 * nothing else: what is typed in the search box, and the box's own name ("English or Kutchi"), the two languages a word
 * is looked up by.
 */
import { acts, button, esc } from "../ui.js";
import { listen } from "../clock.js";
import { speakers } from "../parts.js";
import { search, alphabet } from "../dictionary.rules.js";
import { metWords } from "../words.js";

export function dict({ el, life, params }, app) {
  const { K, data, draw } = app;
  const { index, kutchi } = app.dict;
  const me = app.me();
  const met = metWords(app);
  const kept = new Set((me && me.kept) || []);
  const less = app.help() === "less";
  let view = params.view || "topics";
  let voice = speakers(app);

  const thumb = (w) => app.photo(w.art, "whole") || (w.topic && draw.has(`topic.${w.topic}`) ? app.icon(`topic.${w.topic}`, "faint") : "");
  const row = (id) => {
    const w = index.byId.get(id);
    // (a word with no form to stand alone has no line: its meaning shows as a missing line, with no speaker)
    const line = app.dict.line(id);
    return `<div class="sh-word sh-row" data-act="open" data-arg="${esc(id)}"><span class="sh-row-pic">${thumb(w)}</span>${app.label(line, w.english)}${voice.button(line, "small")}</div>`;
  };
  // (only rows there is something to show for: a search ends in results, the nearest words, or the plain line; never a blank)
  const rows = (ids) => ids.map(row).filter(Boolean);
  const chip = (id, line, icon) => button({ act: "view", arg: id, icon: app.icon(icon), label: app.words(line, { row: true }), say: app.english(line), cls: `sh-filter${view === id ? " grown" : ""}` });
  const topics = data.wordbooks.wordBooks.filter((t) => index.topics[t.id]);

  el.innerHTML = `${app.bar({ mid: `<input class="sh-field sh-search" type="search" placeholder="English or Kutchi" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Search the dictionary">`, right: button({ act: "translate", icon: app.icon("icon.translator"), cls: "round", say: app.english("say-it") }) })}
    <div class="sh-body sh-dict">
      <div class="sh-dict-chips">${chip("topics", "topics", "icon.library")}${less ? chip("az", "a-z", "icon.a-z") : ""}${chip("met", "met", "icon.done")}${chip("kept", "kept", "icon.heart")}</div>
      <div class="sh-dict-out"></div>
    </div>`;
  const field = el.querySelector("input");
  const out = el.querySelector(".sh-dict-out");

  function show() {
    voice = speakers(app);
    const q = field.value;
    el.querySelectorAll(".sh-filter").forEach((b) => b.classList.toggle("grown", !q.trim() && b.dataset.arg === view));
    if (q.trim().length >= K.search.from) {
      const found = search(index, q, kutchi, K.search);
      const hits = rows(found.hits);
      if (hits.length) return (out.innerHTML = `<div class="sh-strip sh-rows">${hits.join("")}</div>`);
      return (out.innerHTML = `<div class="sh-dict-none">${app.icon("icon.search", "faint")}${app.words("not-in-book")}</div><div class="sh-strip sh-rows one">${rows(found.near).join("")}</div>`);
    }
    if (view === "topics") return (out.innerHTML = `<div class="sh-strip sh-topics">${topics.map((t) => `<button class="sh-tile sh-topic" data-act="topic" data-arg="${esc(t.id)}" aria-label="${esc(t.en)}">${draw.has(`topic.${t.id}`) ? app.icon(`topic.${t.id}`) : ""}<span class="sh-soft sh-gap">${esc(t.en)}</span></button>`).join("")}</div>`);
    if (view === "az") return (out.innerHTML = `<div class="sh-strip sh-rows">${alphabet(index, kutchi).map((g) => [g.letter, rows(g.ids)]).filter(([, r]) => r.length).map(([letter, r]) => `<span class="sh-letter">${letter}</span>${r.join("")}`).join("")}</div>`);
    const ids = index.words.map((w) => w.id).filter((id) => (view === "met" ? met.has(id) : kept.has(id)));
    out.innerHTML = rows(ids).length ? `<div class="sh-strip sh-rows">${rows(ids).join("")}</div>` : `<div class="sh-dict-none">${app.icon(view === "met" ? "icon.done" : "icon.heart", "faint")}${app.words(view === "met" ? "met-empty" : "kept-empty")}</div>`;
  }
  listen(life, field, "input", show);
  acts(el, life, {
    // (the speakers are made anew with each list shown)
    say: (key, target) => voice.acts.say(key, target),
    translate: () => app.go("say"),
    back: () => app.back(),
    view(id) {
      view = id;
      field.value = "";
      show();
    },
    topic: (id) => app.go("wordbook", { topic: id }),
    open: (id) => app.go("entry", { id }),
  });
  show();
}
