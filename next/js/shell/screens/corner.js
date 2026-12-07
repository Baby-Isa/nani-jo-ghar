/*
 * The grown-ups' corner, behind the gate: a plain English list (this screen may scroll). Who is playing and a new
 * player; each player's name, girl or boy, hints, start again and delete (each of the last two asks once more); menu
 * sounds; less motion; the look; each player's words; the lines kept to ask Nani; every picture; and what this app
 * does and does not do with what it knows. No links out, nothing sent anywhere. Its sections and their words are
 * data (data/shell/shell.json corner): a section of words is added there, with no change here.
 */
import { acts, button, esc } from "../ui.js";
import { progressKey } from "../../shared/progress.js";
import { change, choose, device, removePlayer, startedAgain, unasked } from "../store.rules.js";

export function corner({ el, life, params }, app) {
  const { K, themes } = app;
  // (only the gate leads here: an address or a stray "back" does not)
  if (!params.passed) return app.router.start("home");
  let asking = null; // { what: "delete" | "again", id }

  const seg = (act, arg, label, on) => button({ act, arg, label, cls: `sh-seg${on ? " grown" : ""}` });
  function show() {
    const s = app.store.now();
    const players = s.players
      .map(
        (p) => `<li class="sh-corner-player">${app.face(p.look)}<b>${esc(p.name || "No name yet")}</b>${s.current === p.id ? `<span class="sh-soft">playing now</span>` : button({ act: "choose", arg: p.id, label: "Play as" })}
          ${button({ act: "rename", arg: p.id, icon: app.icon("icon.pencil"), label: "Name" })}
          <span class="sh-seg-row">${seg("gender", `${p.id}:she`, "Girl", p.gender === "she")}${seg("gender", `${p.id}:he`, "Boy", p.gender === "he")}</span>
          <span class="sh-seg-row"><span class="sh-soft">Hints</span>${seg("help", `${p.id}:more`, "More", p.help !== "less")}${seg("help", `${p.id}:less`, "Fewer", p.help === "less")}</span>
          ${button({ act: "words", arg: p.id, icon: app.icon("icon.words"), label: "Words" })}
          ${asking && asking.id === p.id ? `<span class="sh-seg-row"><span>${asking.what === "delete" ? "Delete this player and everything they have?" : "Start this player again from day 1?"}</span>${button({ act: "no", icon: app.icon("icon.close"), say: "No" })}${button({ act: "yes", icon: app.icon("icon.done"), cls: "grown", say: "Yes" })}</span>` : `${button({ act: "again", arg: p.id, label: "Start again" })}${button({ act: "delete", arg: p.id, icon: app.icon("icon.trash"), label: "Delete" })}`}
        </li>`
      )
      .join("");
    // the corner's sections, in the settings' order (data/shell/shell.json corner): the ones that do something are made
    // here by name; any other is a heading and its paragraphs, so a section of words is added as data alone
    const made = {
      players: () => `<ul>${players}</ul>${s.players.length < K.players.most ? button({ act: "new", icon: app.icon("icon.plus"), label: "New player" }) : `<p class="sh-soft">This device keeps ${K.players.most} players.</p>`}`,
      sound: () => `<p class="sh-seg-row"><span>Menu sounds</span>${seg("sound", "on", "On", s.device.sound)}${seg("sound", "off", "Off", !s.device.sound)}<span class="sh-soft">The family's voices and the games' own sounds are not changed here.</span></p>
          <p class="sh-seg-row"><span>Motion</span>${seg("still", "off", "As made", !s.device.still)}${seg("still", "on", "Less", !!s.device.still)}</p>`,
      look: () => `<div class="sh-looks">${themes.list.map((t) => `<button class="sh-look${t.id === themes.now() ? " on" : ""}" data-theme="${esc(t.id)}" data-act="look" data-arg="${esc(t.id)}"><span class="sh-look-swatch">${t.swatch.map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</span><b>${esc(t.name)}</b></button>`).join("")}</div>`,
      asks: () => (s.device.asks.length ? `<ul>${s.device.asks.map((a) => `<li class="sh-ask-row"><span>${esc(a.text)}</span>${button({ act: "unask", arg: a.text, icon: app.icon("icon.close"), say: "Remove" })}</li>`).join("")}</ul>${button({ act: "copy-asks", icon: app.icon("icon.copy"), label: "Copy the list" })}` : ""),
      pictures: () => button({ act: "sheet", icon: app.icon("icon.style"), label: "Every picture, in each look" }),
    };
    const words = (text) => (text || []).map((t) => `<p>${esc(t.replace("{app}", document.title))}</p>`).join("");
    const section = (c) => `<section data-section="${esc(c.id)}"><h2>${esc(c.title)}</h2>${made[c.id] ? made[c.id]() : ""}${c.id === "asks" && s.device.asks.length ? "" : words(c.text)}</section>`;
    el.innerHTML = `${app.bar({ title: esc(K.corner.title) })}<div class="sh-body sh-scroll sh-corner-page">${K.corner.sections.map(section).join("")}</div>`;
    el.classList.add("grown");
  }
  const split = (arg) => arg.split(":");
  acts(el, life, {
    back: () => app.router.start(app.me() ? "home" : "start"),
    choose: (id) => (app.store.set((s) => choose(s, id)), app.tellGame(app.me()), show()),
    new: () => app.router.start("kind"),
    rename(id) {
      app.store.set((s) => choose(s, id));
      app.go("name", {});
    },
    gender(arg) {
      const [id, gender] = split(arg);
      app.store.set((s) => change(s, id, (p) => ({ ...p, gender })));
      app.tellGame(app.store.now().players.find((p) => p.id === id));
      show();
    },
    help(arg) {
      const [id, help] = split(arg);
      app.store.set((s) => change(s, id, (p) => ({ ...p, help })));
      show();
    },
    words: (id) => app.go("words", { player: id, passed: true }),
    delete: (id) => ((asking = { what: "delete", id }), show()),
    again: (id) => ((asking = { what: "again", id }), show()),
    no: () => ((asking = null), show()),
    yes() {
      const { what, id } = asking;
      asking = null;
      // the player's learning goes with them: the game's own record for that player is removed, never rewritten
      try {
        localStorage.removeItem(progressKey(id));
      } catch (e) {
        /* a private window keeps nothing to remove */
      }
      if (what === "delete") app.store.set((s) => removePlayer(s, id));
      else app.store.set((s) => change(s, id, startedAgain));
      const left = app.store.now().players.find((p) => p.id === id);
      if (left) app.tellGame(left);
      show();
    },
    sound: (v) => (app.store.set((s) => device(s, { sound: v === "on" })), show()),
    still: (v) => (app.store.set((s) => device(s, { still: v === "on" })), show()),
    look: (id) => (app.store.set((s) => device(s, { style: id })), themes.use(id)),
    unask: (text) => (app.store.set((s) => unasked(s, text)), show()),
    "copy-asks": () => navigator.clipboard && navigator.clipboard.writeText(app.store.now().device.asks.map((a) => a.text).join("\n")).then(() => app.toast(el, life, "Copied"), () => {}),
    sheet: () => app.go("sheet"),
  });
  show();
}
