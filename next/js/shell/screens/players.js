/*
 * Who is playing: each player's own face with the typed name beneath, and a "+" until the device holds as many as it
 * keeps. Shown only when two or more players are saved. Nothing is deleted here: that is the grown-ups' corner's.
 * A long name is set smaller and may take a second line, in its own room (the room is the sheet's: .sh-player).
 */
import { acts, esc } from "../ui.js";
import { choose } from "../store.rules.js";

export function players({ el, life }, app) {
  const s = app.store.now();
  const room = s.players.length < app.K.players.most;
  const long = (name) => Array.from(name).length > app.K.players.nameLong;
  el.innerHTML = `${app.bar({ back: false, right: app.grown() })}
    <div class="sh-body sh-players">
      ${s.players.map((p) => `<button class="sh-player" data-act="pick" data-arg="${esc(p.id)}" aria-label="${esc(p.name || "A player")}">${app.face(p.look)}<span class="sh-player-name${long(p.name) ? " long" : ""}">${esc(p.name)}</span></button>`).join("")}
      ${room ? `<button class="sh-player sh-player-new" data-act="new" aria-label="New player"><span class="sh-pic">${app.draw("icon.plus")}</span><span class="sh-player-name"></span></button>` : ""}
    </div>`;
  acts(el, life, {
    pick(id) {
      app.sfx("go");
      app.store.set((st) => choose(st, id));
      app.tellGame(app.me());
      app.router.start("home");
    },
    new: () => app.router.start("kind"),
    grown: () => app.go("gate", { next: "corner" }),
  });
}
