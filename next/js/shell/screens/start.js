/*
 * The start: Nani's front door, the wordmark and one play button. The tap is also the one a page needs before it may
 * make a sound. Nothing to read and nothing to choose; nothing is said before the tap. From here: a new device meets
 * Nani at her door; one saved player goes straight home; several choose their own face first.
 */
import { acts, button, esc } from "../ui.js";

export function start({ el, life }, app) {
  const me = app.me();
  const owns = (id) => !!me && me.owned.includes(id);
  const paint = me && me.paint ? me.paint : null;
  el.innerHTML = `<div class="sh-start">
      <div class="sh-start-pic">${app.draw("start.door", { paint, kite: owns("kite"), bicycle: owns("bicycle") })}</div>
      <div class="sh-start-side">
        <h1 class="sh-wordmark">${esc(document.title)}</h1>
        ${button({ act: "play", icon: app.icon("icon.play"), cls: "main round sh-start-play", say: "Play", main: true })}
      </div>
      <div class="sh-corner">${app.grown()}</div>
    </div>`;
  let going = false;
  acts(el, life, {
    async play(arg, target) {
      if (going) return;
      going = true;
      app.sfx("go");
      target.classList.add("waiting");
      // (the words may still be on their way: the button holds for them, never a blank screen)
      await app.ready;
      const players = app.store.now().players;
      if (!players.length) return app.router.start("door", { welcome: true });
      app.router.start(players.length > 1 ? "players" : "home");
    },
    grown: () => app.ready.then(() => app.go("gate", { next: "corner" })),
  });
}
