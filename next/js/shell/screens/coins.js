/*
 * The first pocket money, once ever: Nani holds out a small cloth purse and the coins hop in, one at a time, the count
 * beside the coin. Pocket money is for playing, never for scoring: nothing here says how the round went. Her line is
 * said if the family has recorded it; without it the picture carries the moment. Then the screen goes on by itself (a
 * tap goes on sooner) to wherever the player was heading.
 */
import { acts, button } from "../ui.js";
import { listen } from "../clock.js";
import { naniBox, speakers, coinsInto } from "../parts.js";

export function coins({ el, life, params }, app) {
  const { K } = app;
  const voice = speakers(app);
  const next = params.next || { name: "home", params: {}, under: [] };
  el.innerHTML = `${app.bar({ back: false, right: app.purse(false) })}
    <div class="sh-body sh-coins">
      <div class="sh-coins-top"><div class="sh-coins-nani">${app.photo(K.photos.naniDoor, "whole")}</div><div class="sh-coins-purse sh-pic">${app.draw("purse")}</div></div>
      <div class="sh-coins-ledge"></div>
      <div class="sh-coins-box">${naniBox(app, voice, "pocket-money")}</div>
      ${button({ act: "on", icon: app.icon("icon.next"), cls: "main round sh-coins-on", say: "Go on", main: true })}
    </div>`;
  let gone = false;
  const on = () => {
    if (gone) return;
    gone = true;
    app.router.start(next.name, next.params, next.under);
  };
  coinsInto(app, el, life, params.paid);
  voice.say(app.line("pocket-money"));
  life.wait(K.timing.purseSceneMs + K.timing.coinsMost * K.timing.coinGapMs).then(on);
  acts(el, life, { ...voice.acts, on });
  listen(life, el, "click", (ev) => !ev.target.closest("[data-act]") && on());
}
