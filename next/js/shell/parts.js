/*
 * Parts several shell screens share, each drawn the same wherever it appears: the speakers of a screen's real lines,
 * Nani's box with her line, the Kutchi word card, a number as dots, and coins hopping into the purse. A part draws and
 * sends; what is real, heard or owed is decided before it is called.
 *
 *   const voice = speakers(app)        a screen's speakers
 *       voice.button(line, cls?) -> markup    the kit's round speaker for a line a family recording says ("" for any other)
 *       voice.say(line, target?) -> Promise   said now, its speaker lit while it is
 *       voice.acts -> { say }                 for the screen's acts(): a tap on any of its speakers
 *   naniBox(app, voice, lineId) -> markup     her painted face, the line (or its English as a missing line), its speaker
 *   wordCard(app, voice, id, { act?, taught? }) -> markup     one word as the Kutchi card: picture, word, English, speaker
 *       (only for a word whose Kutchi is confirmed, or, with taught, one a game has taught the player; its picture is the
 *       game's own where one is mapped, else the topic's, pale; "" for a word there is nothing real to show for)
 *   dots(app, n, done?) -> markup      a number as dots, never a numeral
 *   coinsInto(app, el, life, paid)     coins hop into the screen's purse and its count climbs to what the purse now holds
 */
import { esc } from "./ui.js";

export function speakers(app) {
  const lines = [];
  const voice = {
    button(line, cls = "") {
      if (!line || !app.heard(line)) return "";
      lines.push(line);
      return `<button class="speaker${cls ? ` ${cls}` : ""}" data-act="say" data-arg="${lines.length - 1}" aria-label="Hear it"></button>`;
    },
    async say(line, target = null) {
      if (!line || !app.heard(line)) return;
      if (target) target.classList.add("on");
      await app.speak(line, { queue: false });
      if (target) target.classList.remove("on");
    },
    acts: { say: (key, target) => voice.say(lines[Number(key)], target) },
  };
  return voice;
}

export function naniBox(app, voice, lineId) {
  const line = lineId ? app.line(lineId) : null;
  return `<div class="sh-nani sh-word">${app.photo(app.K.photos.nani)}<div class="sh-nani-line">${lineId ? app.words(lineId) : ""}</div>${voice.button(line)}</div>`;
}

export function wordCard(app, voice, id, { act = "", taught = false } = {}) {
  // (a word a game has just taught is shown as that game shows it; a dictionary word through the dictionary's own door)
  const known = app.say.entry(id);
  const entry = (known && app.dict.index.byId.get(known.id)) || null;
  const line = taught ? app.taught(id) : entry ? app.dict.line(entry.id) : null;
  if (!line) return "";
  const ref = (app.kit.wordArt[id] || {}).art || (entry && entry.art) || null;
  const photo = ref ? app.photo(ref, "whole") : "";
  const well = photo || (entry && entry.topic && app.draw.has(`topic.${entry.topic}`) ? app.icon(`topic.${entry.topic}`) : "");
  return `<div class="sh-word sh-wcard"${act ? ` data-act="${esc(act)}" data-arg="${esc(id)}"` : ""}><div class="well">${well}</div>${app.label(line, line.en)}${voice.button(line, "small")}</div>`;
}

export const dots = (app, n, done = n) => `<span class="sh-pic sh-dots" role="img" aria-label="${n}">${app.draw("dots", { n, done })}</span>`;

export function coinsInto(app, el, life, paid) {
  const purse = el.querySelector(".sh-purse");
  const count = purse && purse.querySelector("b");
  if (!count || !(paid > 0)) return;
  const T = app.K.timing;
  const total = Number(count.textContent);
  const n = Math.min(T.coinsMost, paid);
  const each = paid / n;
  count.textContent = String(total - paid);
  life.go(function* () {
    for (let i = 1; i <= n; i++) {
      const coin = document.createElement("span");
      coin.className = "sh-pic sh-coin-fly";
      coin.innerHTML = app.draw("coin");
      el.appendChild(coin);
      const [a, b] = [el.getBoundingClientRect(), purse.getBoundingClientRect()];
      const from = `translate(${a.width / 2 - 20 + (i % 3) * 14}px, ${a.height * 0.62}px)`;
      const to = `translate(${b.left - a.left + 6}px, ${b.top - a.top + 6}px)`;
      const hop = life.tween(coin, [{ transform: `${from} scale(.6)`, opacity: 0 }, { transform: `translate(${a.width / 2}px, ${a.height * 0.3}px) scale(1.1)`, opacity: 1, offset: 0.45 }, { transform: `${to} scale(.8)`, opacity: 1 }], T.coinMs, app.kit.move.ease);
      hop.then(() => {
        coin.remove();
        app.sfx("coin");
        count.textContent = String(Math.round(total - paid + each * i));
        purse.classList.remove("bump");
        void purse.offsetWidth;
        purse.classList.add("bump");
      });
      yield life.wait(T.coinGapMs);
    }
    yield life.wait(T.coinMs);
    count.textContent = String(total);
  });
}
