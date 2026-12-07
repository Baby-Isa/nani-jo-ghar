/*
 * "That's me": six ready-made figures of the chosen kind, each fully dressed, and a tick. Tapping one puts it in the
 * mirror; the tick makes the player and the first day begins at once. Two taps: the full mirror, with every piece and
 * colour, waits at home, free, any time.
 */
import { acts, button, idle } from "../ui.js";
import { lookOf } from "../character.rules.js";
import { addPlayer } from "../store.rules.js";
import { goToday } from "../arrive.js";

export function alikes({ el, life, params }, app) {
  const W = app.data.wardrobe;
  const looks = (W.lookAlikes[params.kind] || W.lookAlikes.girl).map((a) => lookOf(a, W));
  let at = 0;
  el.innerHTML = `${app.bar({})}
    <div class="sh-body sh-alikes">
      <div class="sh-mirror-frame">${app.figure(looks[at])}</div>
      <div class="sh-alikes-row">${looks.map((look, i) => `<button class="sh-tile sh-alike${i === at ? " on" : ""}" data-act="pick" data-arg="${i}" aria-label="Look ${i + 1}">${app.figure(look)}</button>`).join("")}</div>
      ${button({ act: "done", icon: app.icon("icon.done"), cls: "main round sh-alikes-done", say: "That's me", main: true })}
    </div>`;
  acts(el, life, {
    back: () => app.back(),
    pick(i, target) {
      at = Number(i);
      app.sfx("wear");
      el.querySelectorAll(".sh-alike").forEach((t) => t.classList.toggle("on", t === target));
      el.querySelector(".sh-mirror-frame").innerHTML = app.figure(looks[at], { face: "happy" });
    },
    done() {
      const id = app.store.freshId();
      let made = false;
      app.store.set((s) => {
        const r = addPlayer(s, { id, gender: params.gender, look: looks[at] }, app.K);
        made = r.ok;
        return r.store;
      });
      // (a device with five players already: the grown-ups' corner is where one is removed)
      if (!made) return app.router.start("players");
      app.tellGame(app.me());
      app.sfx("go");
      goToday(app, { fresh: true });
    },
  });
  idle(el, life, { T: app.K.timing, help: "more", hand: app.draw("icon.hand") });
}
