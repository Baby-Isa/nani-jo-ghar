/*
 * A player's words, for grown-ups (behind the gate, in English): the days finished, the places open, and the words the
 * games have taught, the least steady first, each with its speaker; then a few of the family's recorded lines to use at
 * home, and how many lines are waiting to be asked of Nani. It is read from the game's own record, by the game's own
 * code, and nothing is written. No time in the app, no streak, no comparison between players.
 */
import { acts, esc } from "../ui.js";
import { speakers } from "../parts.js";
import { loadProgress, triedOf } from "../../shared/progress.js";
import { wordStage } from "../../shared/round.js";
import { mapState } from "../home.rules.js";

const ORDER = { new: 0, learning: 1, known: 2 };
const NAMES = { new: "met", learning: "still learning", known: "steady" };

export function words({ el, life, params }, app) {
  const { data, K } = app;
  const p = app.store.now().players.find((x) => x.id === params.player);
  if (!params.passed || !p) return app.router.start("home");
  const voice = speakers(app);
  const progress = loadProgress(p.id);
  const round = { earned: progress.earned, tried: triedOf(progress) };
  const rows = Object.keys(progress.words)
    .map((id) => ({ id, line: app.taught(id), stage: wordStage(round, id) }))
    .filter((w) => w.line)
    .sort((a, b) => ORDER[a.stage] - ORDER[b.stage] || a.line.en.localeCompare(b.line.en));
  const count = (stage) => rows.filter((w) => w.stage === stage).length;
  const open = mapState(p, data.places.places, data.days.days).filter((x) => x.open).map((x) => x.en);
  const home = ["greet", "greet-reply", K.story.yes, "well-done"].map((id) => ({ id, line: app.line(id) })).filter((x) => x.line && app.heard(x.line));
  el.classList.add("grown");
  el.innerHTML = `${app.bar({ title: esc(p.name || "This player") })}
    <div class="sh-body sh-scroll sh-corner-page">
      <section><h2>So far</h2><p>Days finished: ${p.books.length}. Places open: ${esc(open.join(", "))}.</p>
        <p>Words met in the games: ${rows.length}. Steady: ${count("known")}. Still learning: ${count("learning") + count("new")}.</p></section>
      <section><h2>The words, least steady first</h2>${rows.length ? `<ul class="sh-word-list">${rows.map((w) => `<li class="sh-word sh-row">${app.label(w.line, w.line.en)}<span class="sh-soft">${NAMES[w.stage]}</span>${voice.button(w.line, "small")}</li>`).join("")}</ul>` : `<p class="sh-soft">No round has been finished yet.</p>`}</section>
      <section><h2>Try at home</h2><ul class="sh-word-list">${home.map((x) => `<li class="sh-word sh-row">${app.words(x.id)}${voice.button(x.line, "small")}</li>`).join("")}</ul></section>
      <section><h2>To ask Nani</h2><p>${app.store.now().device.asks.length} line(s) are kept in the grown-ups' corner.</p></section>
    </div>`;
  acts(el, life, { ...voice.acts, back: () => app.back() });
}
