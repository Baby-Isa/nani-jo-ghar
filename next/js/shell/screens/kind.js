/*
 * Girl or boy: two figures side by side, the same clothes, one with long hair and one with short. It is asked once, for
 * the Kutchi alone (a line the child says takes the child's own form); it gates no hair and no clothes. Tapping a
 * figure says its word, where the family has recorded it, and goes on to the ready-made figures.
 */
import { acts, idle } from "../ui.js";
import { speakers } from "../parts.js";
import { lookOf } from "../character.rules.js";

const KINDS = [
  { id: "girl", gender: "she", hair: "H09", top: "T02", bottom: "B01", way: "sage" },
  { id: "boy", gender: "he", hair: "H01", top: "T02", bottom: "B01", way: "sage" },
];

export function kind({ el, life }, app) {
  const W = app.data.wardrobe;
  const voice = speakers(app);
  el.innerHTML = `${app.bar({})}
    <div class="sh-body sh-kind">${KINDS.map((k) => `<button class="sh-tile sh-kind-tile" data-act="pick" data-arg="${k.id}" data-main aria-label="${app.english(k.id)}">${app.figure(lookOf(k, W))}${app.words(k.id)}</button>`).join("")}</div>`;
  let picked = false;
  acts(el, life, {
    back: () => app.router.start("start"),
    pick(id, target) {
      if (picked) return;
      picked = true;
      app.sfx("tap");
      target.classList.add("on");
      const k = KINDS.find((x) => x.id === id);
      // (the word is heard as the figure is lit; a missing recording holds nobody up)
      life.go(function* () {
        yield Promise.race([voice.say(app.line(id)), life.wait(app.K.timing.wordWaitMs)]);
        app.go("alikes", { kind: id, gender: k.gender });
      });
    },
  });
  idle(el, life, { T: app.K.timing, help: "more", hand: app.draw("icon.hand"), target: () => el.querySelector(".sh-kind") });
}
