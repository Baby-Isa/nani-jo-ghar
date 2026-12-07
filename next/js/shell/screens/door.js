/*
 * Nani at her door. On a new device it is the welcome: the door opens, she greets, and the screen moves on by itself to
 * the figures. For a day it is the morning door: the day's sky, her lines in turn, a thought of where the day goes, the
 * player's own figure standing by, and one "yes" that starts the adventure. Only lines the family has given are said;
 * one still missing shows as its English, grey and italic, and the scene still reads from the sky, the thought and
 * the door. The first time it plays in full; later it is all there at once; a tap anywhere skips to the end.
 */
import { acts, button, idle } from "../ui.js";
import { listen } from "../clock.js";
import { speakers, naniBox, dots } from "../parts.js";
import { mark, times } from "../store.rules.js";
import { today, stageDone, stagesOf } from "../day.rules.js";
import { arrivalOf } from "../timing.rules.js";
import { goToday } from "../arrive.js";

export function door({ el, life, params }, app) {
  const { K, data } = app;
  const T = K.timing;
  const me = app.me();
  const welcome = !!params.welcome || !me;
  const day = welcome ? null : data.days.days.find((d) => d.id === params.day) || today(me, data.days.days).day;
  const lines = welcome ? K.story.welcome : (day && K.story.doors[day.id]) || K.story.welcome;
  const full = welcome || arrivalOf(times(me, `door:${day.id}`), T) === "full";
  const voice = speakers(app);
  const stages = day ? stagesOf(day) : [];
  const done = day ? Math.min((me.days[day.id] || { at: 0 }).at, stages.length) : 0;
  const thought = day ? app.photo(K.photos[day.place]) || app.icon(`place.${day.place}`) : "";

  el.classList.add("under");
  el.dataset.sky = (day && day.sky) || "sunny";
  el.innerHTML = `${app.bar({ back: !welcome })}
    <div class="sh-body sh-door">
      <div class="sh-door-stage">
        <div class="sh-door-pic">${app.draw("door.scene", { sky: day ? day.sky : "sunny", open: 1, paint: me && me.paint })}</div>
        <div class="sh-door-nani">${app.photo(K.photos.naniDoor, "whole")}</div>
        <div class="sh-door-leaf sh-pic">${app.draw("door.leaf", { paint: me && me.paint })}</div>
        ${me ? `<div class="sh-door-me">${app.figure(me.look)}</div>` : ""}
        ${day ? `<div class="sh-door-thought" hidden>${app.draw("door.thought")}<div class="sh-door-place">${thought}</div></div>` : ""}
      </div>
      <div class="sh-door-box"></div>
      ${day ? `<div class="sh-door-go" hidden>${button({ act: "yes", icon: app.icon("icon.yes"), cls: "main round", say: app.english(K.story.yes), main: true })}${dots(app, stages.length, done)}</div>` : ""}
    </div>`;
  const box = el.querySelector(".sh-door-box");
  const leaf = el.querySelector(".sh-door-leaf");
  const show = (id) => (box.innerHTML = naniBox(app, voice, id));
  const reveal = () => el.querySelectorAll("[hidden]").forEach((x) => (x.hidden = false));

  let over = false;
  /** The end of the scene, however it was reached: everything shown, the last line in her box. */
  function settle() {
    if (over) return;
    over = true;
    leaf.classList.add("open");
    show(lines[lines.length - 1]);
    reveal();
    if (welcome) app.router.start("kind");
  }
  const scene = life.child();
  scene.go(function* () {
    if (!full) return settle();
    yield scene.wait(T.lineGapMs);
    app.sfx("open");
    yield scene.tween(leaf, [{ transform: "scaleX(1)" }, { transform: "scaleX(.14)" }], T.doorOpenMs, app.kit.move.ease);
    leaf.classList.add("open");
    for (const id of lines) {
      show(id);
      const line = app.line(id);
      // (a line with a recording is heard out; one without stays long enough to be looked at)
      yield line && app.heard(line) ? voice.say(line, box.querySelector(".speaker")) : scene.wait(T.lineShowMs);
      yield scene.wait(T.lineGapMs);
    }
    if (welcome) yield scene.wait(Math.max(0, T.welcomeMs - T.doorOpenMs - T.lineShowMs));
    settle();
  });
  // a tap anywhere but a control skips to the end
  listen(life, el, "click", (ev) => {
    if (over || ev.target.closest("[data-act]")) return;
    scene.end();
    if (app.say) app.say.stop();
    settle();
  });

  let going = false;
  acts(el, life, {
    ...voice.acts,
    back: () => app.back(),
    yes(arg, target) {
      if (going) return;
      going = true;
      app.sfx("go");
      target.classList.add("waiting");
      life.go(function* () {
        yield Promise.race([voice.say(app.line(K.story.yes)), life.wait(T.wordWaitMs)]);
        app.store.me((p) => {
          const now = today(p, data.days.days);
          const seen = mark(p, `door:${day.id}`);
          return now.day && now.day.id === day.id && now.stage.stage === "door" ? stageDone(seen, day.id) : seen;
        });
        goToday(app);
      });
    },
  });
  if (day) idle(el, life, { T, help: app.help(), story: true, hand: app.draw("icon.hand"), busy: () => !over || (app.say && app.say.busy()) });
}
