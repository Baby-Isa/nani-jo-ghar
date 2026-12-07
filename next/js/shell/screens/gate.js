/*
 * The grown-ups' gate: one dull corner button leads here, and everything for grown-ups is behind it. A times-table
 * question written in words, answered on a number pad: a task for an adult, not a small child. A new question each
 * time; after a few wrong answers the card closes quietly, with no message. In English, as every grown-ups' screen is.
 */
import { acts, button } from "../ui.js";

export function gate({ el, life, params }, app) {
  const G = app.K.gate;
  const pick = () => G.tableFrom + Math.floor(Math.random() * (G.tableTo - G.tableFrom + 1));
  let a = pick();
  let b = pick();
  let typed = "";
  let wrong = 0;
  el.classList.add("grown");
  el.innerHTML = `${app.bar({ title: "Grown-ups" })}
    <div class="sh-body sh-gate">
      <div class="sh-gate-ask"><span class="sh-pic sh-gate-pic">${app.draw("gate.figures")}</span><p>Type the answer in numbers</p><p class="sh-gate-sum"></p><p class="sh-gate-typed" aria-live="polite"></p></div>
      <div class="sh-gate-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => button({ act: "key", arg: n, label: String(n) })).join("")}${button({ act: "clear", icon: app.icon("icon.clear"), say: "Clear" })}${button({ act: "enter", icon: app.icon("icon.done"), cls: "grown", say: "Enter" })}</div>
    </div>`;
  const show = () => {
    el.querySelector(".sh-gate-sum").textContent = `${G.numbers[a]} times ${G.numbers[b]}`;
    el.querySelector(".sh-gate-typed").textContent = typed || " ";
  };
  acts(el, life, {
    back: () => app.back(),
    key(n) {
      if (typed.length < 3) typed += n;
      show();
    },
    clear() {
      typed = "";
      show();
    },
    enter() {
      if (Number(typed) === a * b && typed) return app.swap(params.next || "corner", { passed: true });
      wrong += 1;
      if (wrong >= G.tries) return app.back();
      [a, b, typed] = [pick(), pick(), ""];
      show();
    },
  });
  show();
}
