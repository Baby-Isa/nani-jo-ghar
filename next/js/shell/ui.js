/*
 * What every shell screen draws with: page markup for the shared controls, and the ways a screen listens. A screen's
 * view draws and sends; it decides nothing (the rules files do).
 *
 *   esc(text) -> text safe inside markup
 *   button({ act, icon?, label?, cls?, say?, arg?, main? }) -> a control's markup: its picture first, its words second
 *       act: what a tap sends (data-act); arg: what it carries (data-arg); say: what a screen reader calls it;
 *       main: the screen's one "go", which the idle hint points at
 *   acts(el, life, { [act]: (arg, target, event) => void })    one listener for every control in el, let go with the lifetime
 *   idle(el, life, { T, help, story?, live?, hand, target?, onShow?, busy? })    the idle hint: after a pause the screen's main control
 *       glows, then a pointing hand shows on it; any touch clears both and the pause starts again. T: shell.json timing;
 *       help: the player's help level; live: false and no hint ever comes; target(): the control (the one marked main, if
 *       not given); onShow(): the hint has just shown; busy(): a line is being said, so the pause is not counted
 */
import { listen } from "./clock.js";
import { hintAt } from "./timing.rules.js";

export const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function button({ act, icon = "", label = "", cls = "", say = "", arg = null, main = false }) {
  return `<button class="sh-btn${cls ? ` ${cls}` : ""}" data-act="${esc(act)}"${arg != null ? ` data-arg="${esc(arg)}"` : ""}${main ? " data-main" : ""}${say ? ` aria-label="${esc(say)}"` : ""}>${icon}${label}</button>`;
}

export function acts(el, life, map) {
  listen(life, el, "click", (ev) => {
    const target = ev.target.closest("[data-act]");
    if (!target || !el.contains(target) || target.disabled) return;
    const fn = map[target.dataset.act];
    if (fn) fn(target.dataset.arg, target, ev);
  });
}

export function idle(el, life, { T, help, story = false, live = true, hand, target = () => el.querySelector("[data-main]"), onShow = null, busy = () => false }) {
  if (!live) return;
  let quiet = 0;
  let shown = null;
  let finger = null;
  const clear = () => {
    quiet = 0;
    if (!shown) return;
    shown = null;
    el.querySelectorAll(".sh-glow").forEach((t) => t.classList.remove("sh-glow"));
    if (finger) finger.remove();
    finger = null;
  };
  ["pointerdown", "keydown"].forEach((type) => listen(life, el, type, clear, { capture: true }));
  life.onTick((ms) => {
    // (a line being said holds the pause at its start, less the short wait after a line; a hidden tab's long frame is not a long pause)
    if (busy()) quiet = -T.afterLineMs;
    else quiet += Math.min(ms, 250);
    const next = hintAt(Math.max(0, quiet), T, { help, story });
    if (next === shown) return;
    const t = target();
    if (!t || !t.isConnected) return;
    if (!shown && next && onShow) onShow();
    shown = next;
    t.classList.toggle("sh-glow", !!next);
    if (next === "hand" && !finger) {
      finger = document.createElement("span");
      finger.className = "sh-pic sh-hand";
      finger.innerHTML = hand;
      const [a, b] = [t.getBoundingClientRect(), el.getBoundingClientRect()];
      finger.style.left = `${a.left - b.left + a.width * 0.55}px`;
      finger.style.top = `${a.top - b.top + a.height * 0.55}px`;
      el.appendChild(finger);
    }
  });
  life.onEnd(clear);
}
