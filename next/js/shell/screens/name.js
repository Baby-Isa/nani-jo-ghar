/*
 * A name for this player: a grown-ups' card, in English. The name is typed, shown on the book's cover and under the
 * player's face, and never spoken or sent anywhere. "Not now" and "Save" are the same size: nothing nudges. One more
 * row holds the help level (hints: more or fewer), which stands in for asking an age. Shown once after the first
 * book; afterwards it is reached from the grown-ups' corner, for any player (params.player), without changing who is
 * playing.
 */
import { acts, button, esc } from "../ui.js";
import { change, named, playerOf } from "../store.rules.js";

export function name({ el, life, params }, app) {
  const { K } = app;
  const me = params.player ? playerOf(app.store.now(), params.player) : app.me();
  if (!me) return app.router.start("start");
  const next = params.next || null;
  let help = me.help === "less" ? "less" : "more";
  el.classList.add("grown");
  el.innerHTML = `${app.bar({ back: !next, title: "A name for this player" })}
    <div class="sh-body sh-name">
      <div class="sh-name-book"><span class="sh-pic">${app.draw("book.cover", { n: 1, picture: app.data.days.days[0].place })}</span><span class="sh-book-face">${app.face(me.look)}</span></div>
      <div class="sh-name-form">
        <label class="sh-soft" for="sh-name-field">A grown-up types it. ${K.players.nameMost} letters at most. It stays on this device.</label>
        <input id="sh-name-field" class="sh-field" type="text" maxlength="${K.players.nameMost}" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(me.name)}">
        <div class="sh-name-row"><span>Hints</span>${button({ act: "help", arg: "more", label: "More", cls: help === "more" ? "grown" : "" })}${button({ act: "help", arg: "less", label: "Fewer", cls: help === "less" ? "grown" : "" })}</div>
        <div class="sh-name-row">${button({ act: "skip", label: "Not now", cls: "sh-even" })}${button({ act: "save", label: "Save", cls: "sh-even" })}</div>
      </div>
    </div>`;
  const field = el.querySelector("input");
  const on = () => (next ? app.router.start(next.name, next.params, next.under) : app.back());
  acts(el, life, {
    back: on,
    skip: on,
    help(level) {
      help = level;
      el.querySelectorAll("[data-act=help]").forEach((b) => b.classList.toggle("grown", b.dataset.arg === help));
    },
    save() {
      app.store.set((s) => change(s, me.id, (p) => ({ ...named(p, field.value, K), help })));
      on();
    },
  });
}
