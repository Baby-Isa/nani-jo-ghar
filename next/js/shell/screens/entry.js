/*
 * One word, everything the family has given for it, and nothing else. The picture where the game has one of that very
 * thing (none is invented: without one, the topic's own drawing stands pale behind the word); the word in the engine's
 * own form; its meaning; whose voice says it, with the speaker, only where a recording exists; a sentence that uses it,
 * only where the family has confirmed one the engine builds whole; the words it goes with; and where the player met it.
 * A field the data has nothing for is left out: no empty box, no "to record" sign. The heart keeps the word; it changes
 * nothing in any game. A word with no form of its own to stand alone (js/shell/doors.js) shows its meaning as a missing
 * line and the family's sentence that uses it.
 */
import { acts, button } from "../ui.js";
import { speakers, wordCard } from "../parts.js";
import { goesWith } from "../dictionary.rules.js";
import { metWords } from "../words.js";

export function entry({ el, life, params }, app) {
  const { draw, data } = app;
  const { index } = app.dict;
  const w = index.byId.get(params.id);
  if (!w) return app.back();
  const line = app.dict.line(w.id);
  const me = app.me();
  const voice = speakers(app);
  const kept = () => ((app.me() || {}).kept || []).includes(w.id);
  // the first of its sentences that is real: the family's own, built whole from confirmed words
  const sentence = w.sentences.map((id) => app.real({ fn: "Say", x: id })).find(Boolean) || null;
  const picture = app.photo(w.art, "whole") || (w.topic && draw.has(`topic.${w.topic}`) ? app.icon(`topic.${w.topic}`, "faint") : "");
  const person = Object.values(app.people).find((p) => p.voice === w.voice);
  const heard = !!line && app.heard(line);
  const whose = heard && person ? app.photo(person.face, "sh-badge") : "";
  // (a word that is here because a game teaches it shows only what the game shows: no sentence, no neighbours)
  const friends = w.taught ? [] : goesWith(index, w.id);
  const topic = w.topic && data.wordbooks.wordBooks.find((t) => t.id === w.topic);
  const met = me && metWords(app).has(w.id);

  el.innerHTML = `${app.bar({ right: button({ act: "keep", icon: app.icon("icon.heart", "sh-heart"), cls: "round", say: "Keep this word" }) })}
    <div class="sh-body sh-entry">
      <div class="sh-word sh-entry-pic"${heard ? ' data-act="hear"' : ""}><div class="well">${picture}</div></div>
      <div class="sh-entry-side">
        <div class="sh-word sh-entry-word">${app.label(line, w.english)}${voice.button(line)}${whose}</div>
        ${sentence ? `<div class="sh-word sh-entry-line">${app.label(sentence, sentence.en)}${voice.button(sentence, "small")}</div>` : ""}
        <div class="sh-entry-more">
          ${friends.length ? `<div class="sh-strip sh-entry-with">${friends.map((id) => wordCard(app, voice, id, { act: "open" })).join("")}</div>` : ""}
          ${topic ? button({ act: "topic", arg: topic.id, icon: draw.has(`topic.${topic.id}`) ? app.icon(`topic.${topic.id}`) : "", cls: `sh-entry-topic${met ? " met" : ""}`, say: topic.en }) : ""}
        </div>
      </div>
    </div>`;
  const heart = () => (el.querySelector(".sh-heart").innerHTML = draw("icon.heart", { on: kept() }));
  heart();
  acts(el, life, {
    ...voice.acts,
    back: () => app.back(),
    hear: () => voice.say(line, el.querySelector(".sh-entry-word .speaker")),
    open: (id) => app.swap("entry", { id }),
    topic: (id) => app.go("wordbook", { topic: id }),
    keep() {
      app.sfx("wear");
      app.store.me((p) => ({ ...p, kept: kept() ? p.kept.filter((x) => x !== w.id) : (p.kept || []).concat(w.id) }));
      heart();
    },
  });
}
