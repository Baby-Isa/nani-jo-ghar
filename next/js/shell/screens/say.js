/*
 * "Say it": the translator, laid out like a familiar one (two panes, a speaker, copy, swap) and honest in a way those
 * are not. English in; out comes only what is real, and it says which it is: the family's own words (a solid mark); a
 * sentence the language engine built from the family's words (a ringed mark, with its pieces shown); the parts it has,
 * the rest left in grey English; or, plainly, that Nani has not taught the app this yet, with the nearest real phrases
 * (never as the answer) and a quiet "ask Nani", which keeps the line on this device for the grown-ups' corner. Nothing
 * is ever guessed: what to answer is decided without a screen (js/shell/translator.rules.js), and every Kutchi line
 * comes from the engine through the one door. Swapped, it looks a Kutchi line up by its sound. The row of pictures is
 * the quick way in without typing: a saying and a thing make a real sentence.
 *
 * Who it is for. A child comes here by the pictures: the row of sayings and things, the speakers, and the controls, each
 * a picture first with its words as a shell line (data/shell/lines.json: grey italic English until the family gives
 * the Kutchi). The typing side is the older player's (the screen says so: data-view="reader"): the English typed, the
 * English lines offered to type (they are what goes in the English box), and the two boxes' names, "English" and
 * "Kutchi", are English because English is the language being put in, not a way of telling the child anything.
 */
import { acts, button, esc } from "../ui.js";
import { listen } from "../clock.js";
import { speakers } from "../parts.js";
import { translate, nearest, suggest, reverse, fill } from "../translator.rules.js";
import { keyOf } from "../dictionary.rules.js";
import { asked } from "../store.rules.js";
import { metWords } from "../words.js";

export function say({ el, life }, app) {
  const { K, data, draw } = app;
  const { index, table, kutchi, phrases } = app.dict;
  const T = data.translator;
  let swapped = false;
  let voice = speakers(app);
  let shown = null; // the Kutchi text now in the pane, for copy
  const english = (id) => (table.find((p) => p.id === id) || {}).english || "";
  const phraseLine = (id) => app.real({ fn: "Say", x: id });
  // a few words that stand before a row: a picture first, then the shell's line for it
  const hint = (icon, id) => `<span class="sh-hint">${app.icon(icon)}${app.words(id, { row: true })}</span>`;
  const chips = (ids, act = "pick") => ids.map((id) => `<button class="sh-btn sh-phrase" data-act="${act}" data-arg="${esc(id)}">${esc(english(id))}</button>`).join("");
  // the quick way in: sayings as pictures, and the naming words this player has met (else the first few with a picture)
  // (confirmed words alone: the translator never builds a line from a word the family has not confirmed)
  const met = [...metWords(app)].map((id) => index.byId.get(id)).filter((w) => w.pos === "N" && !w.taught);
  // (each with a picture to be known by: the game's own, else its word book's)
  const pictured = (w) => app.photo(w.art, "whole") || (w.topic && draw.has(`topic.${w.topic}`) ? app.icon(`topic.${w.topic}`) : "");
  const things = (met.length ? met : index.words.filter((w) => w.pos === "N" && w.art && !w.taught)).filter(pictured).slice(0, 12);
  const sayings = T.picker.saying.map((id) => T.patterns.find((p) => p.id === id)).filter(Boolean);
  let picked = { saying: null, thing: null };

  el.innerHTML = `${app.bar({ title: app.words("say-it", { row: true }) })}
    <div class="sh-body sh-say">
      <div class="sh-say-panes">
        <div class="sh-card sh-pane in"><textarea class="sh-say-in" rows="2" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="English" aria-label="Type here"></textarea>${button({ act: "clear", icon: app.icon("icon.clear"), cls: "round bare", say: "Clear" })}</div>
        ${button({ act: "swap", icon: app.icon("icon.swap"), cls: "round", say: "Swap" })}
        <div class="sh-word sh-pane out"><div class="sh-say-out"></div><div class="sh-pane-tools">${button({ act: "copy", icon: app.icon("icon.copy"), cls: "round bare", say: "Copy" })}</div></div>
      </div>
      <div class="sh-say-under"></div>
      <div class="sh-say-picker">
        <div class="sh-strip">${sayings.map((p) => `<button class="sh-tile sh-pick" data-act="saying" data-arg="${p.id}" aria-label="${esc(p.en[0].replace(/\{\w+\}/g, "..."))}">${app.icon(p.icon || "icon.ask")}</button>`).join("")}<span class="sh-say-gap"></span>${things.map((w) => `<button class="sh-tile sh-pick" data-act="thing" data-arg="${esc(w.id)}" aria-label="${esc(w.english)}">${pictured(w)}</button>`).join("")}</div>
      </div>
    </div>`;
  el.dataset.view = "reader";
  const field = el.querySelector("textarea");
  const out = el.querySelector(".sh-say-out");
  const under = el.querySelector(".sh-say-under");
  const mark = (id) => `<span class="sh-pic sh-mark">${draw(id)}</span>`;

  /** The answer for what is typed, drawn: what kind it is, then the line, then what sits under the panes. */
  function show() {
    // (cleared first, then filled: a pane never shows an answer for anything but what is in the box now)
    voice = speakers(app);
    shown = null;
    out.innerHTML = "";
    under.innerHTML = "";
    const text = field.value;
    if (!text.trim()) {
      under.innerHTML = swapped ? "" : `${hint("icon.pencil", "try")}${chips(table.slice(0, 40).filter((p) => p.words.length <= 3).slice(0, 6).map((p) => p.id))}`;
      return;
    }
    if (swapped) return showReverse(text);
    const a = translate(text, { table, index, T });
    const built = a.kind === "built" ? app.real(a.meaning) : null;
    const line = a.kind === "phrase" ? phraseLine(a.id) : built;
    const tries = chips(suggest(text, table, K.search));
    if (line) {
      shown = line.text;
      out.innerHTML = `<div class="sh-say-line">${app.label(line, line.en)}${voice.button(line)}</div><div class="sh-say-kind">${a.kind === "phrase" ? mark("mark.mum") + app.words("own-words", { row: true }) : mark("mark.built") + app.words("built-words", { row: true })}</div>`;
      // why: the pieces a built line is made of, each a confirmed word
      const pieces = a.kind === "built" ? [...new Set(line.tokens.map((t) => t.word).filter(Boolean))].map((id) => app.dict.line(id)).filter(Boolean) : [];
      under.innerHTML = `${pieces.map((p) => `<span class="sh-word sh-piece">${app.label(p, p.en)}${voice.button(p, "small")}</span>`).join("")}${tries ? `${hint("icon.pencil", "try")}${tries}` : ""}`;
      return;
    }
    const parts = a.kind === "parts" || a.kind === "built" ? (a.kind === "parts" ? a.pieces : Object.values(a.filled).map((id) => ({ text: "", id }))) : [];
    const real = parts.map((p) => ({ ...p, line: p.id ? app.dict.line(p.id) : null }));
    if (real.some((p) => p.line)) {
      out.innerHTML = `<div class="sh-say-line parts">${real.map((p) => (p.line ? `<span class="sh-piece">${app.label(p.line, p.line.en)}${voice.button(p.line, "small")}</span>` : `<span class="sh-label"><span class="gap">${esc(p.text)}</span></span>`)).join("")}</div><div class="sh-say-kind">${mark("mark.part")}${app.words("part-words", { row: true })}</div>`;
    } else {
      out.innerHTML = `<div class="sh-say-line">${app.words("not-taught")}</div>`;
    }
    const near = nearest(text, table, K.search);
    under.innerHTML = `${near.length ? `${hint("icon.near", "nearest")}${chips(near)}` : tries ? `${hint("icon.pencil", "try")}${tries}` : ""}${button({ act: "ask", icon: app.icon("icon.ask"), label: app.words("ask-nani", { row: true }), cls: "sh-ask" })}`;
  }
  function showReverse(text) {
    const all = new Map([...phrases, ...[...kutchi].filter(([id]) => !index.byId.get(id).taught)]);
    const r = reverse(text, all, keyOf, K.search);
    const lineOf = (id) => (phrases.has(id) ? phraseLine(id) : app.dict.line(id));
    const meaning = (id) => (phrases.has(id) ? english(id) : index.byId.get(id).english);
    // a word or phrase as it is shown: its line with its speaker; where the engine gives no line for it alone, what is
    // still true of it: the word as the engine spells it, and its meaning, with no speaker
    const shownAs = (id, cls = "") => {
      const line = lineOf(id);
      return line ? `${app.label(line, cls ? meaning(id) : "")}${voice.button(line, cls)}` : `<span class="sh-label"><span class="k">${esc(all.get(id))}</span>${cls ? `<span class="e">${esc(meaning(id))}</span>` : ""}</span>`;
    };
    if (r.id) {
      shown = meaning(r.id);
      out.innerHTML = `<div class="sh-say-line">${mark("mark.mum")}<span class="sh-say-en">${esc(meaning(r.id))}</span></div><div class="sh-say-line">${shownAs(r.id)}</div>`;
    } else {
      out.innerHTML = `<div class="sh-say-line">${app.words("not-taught")}</div>`;
    }
    // (beside an answer: any other word spelled all but the same; with no answer: the nearest words)
    under.innerHTML = r.near.length ? `${hint("icon.near", "nearest")}${r.near.map((id) => `<span class="sh-word sh-piece">${shownAs(id, "small")}</span>`).join("")}` : "";
  }
  function fromPicker() {
    el.querySelectorAll(".sh-pick").forEach((b) => b.classList.toggle("on", b.dataset.arg === picked.saying || b.dataset.arg === picked.thing));
    if (!picked.saying || !picked.thing) return;
    const pattern = T.patterns.find((p) => p.id === picked.saying);
    const line = app.real(fill(pattern, { thing: picked.thing }));
    // (the English box shows what the pictures made, so the two ways in are one)
    field.value = line ? line.en : pattern.en[0].replace("{thing}", index.byId.get(picked.thing).english);
    if (swapped) swap();
    show();
    if (line) voice.say(line, out.querySelector(".speaker"));
  }
  function swap() {
    swapped = !swapped;
    field.placeholder = swapped ? "Kutchi" : "English";
    el.querySelector(".sh-say").classList.toggle("swapped", swapped);
  }
  listen(life, field, "input", show);
  acts(el, life, {
    say: (key, target) => voice.acts.say(key, target),
    back: () => app.back(),
    clear() {
      field.value = "";
      picked = { saying: null, thing: null };
      fromPicker();
      show();
      field.focus();
    },
    swap() {
      swap();
      field.value = "";
      show();
    },
    pick(id) {
      field.value = english(id);
      show();
    },
    saying: (id) => ((picked.saying = id), app.sfx("tap"), fromPicker()),
    thing: (id) => ((picked.thing = id), app.sfx("tap"), fromPicker()),
    copy() {
      if (!shown || !navigator.clipboard) return;
      navigator.clipboard.writeText(shown).then(() => app.toast(el, life, `${app.icon("icon.copy")}${app.words("copied", { row: true })}`), () => {});
    },
    ask() {
      app.store.set((s) => asked(s, field.value, new Date().toDateString()));
      // (where it is kept is the grown-ups' to know: their corner lists it)
      app.toast(el, life, `${app.icon("icon.ask")}${app.words("kept-for-nani", { row: true })}`);
    },
  });
  show();
}
