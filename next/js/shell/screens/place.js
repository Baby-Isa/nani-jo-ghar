/*
 * A place's sheet: what can be played there, and one tap to play it. The place's own picture on the left (the kitchen's
 * is the game's own painting, by id, in a frame); on the right one card for each thing playable: today's story first,
 * if this is where the day goes, then each built game's levels. A level's card is a picture of how much that level
 * holds, with the level as dots, never a numeral; a small filled dot marks a level played before, with no score.
 * Every level of a built game is open (the game keeps no "level opened" record of its own); games planned and not
 * built are not shown at all.
 */
import { acts, esc } from "../ui.js";
import { dots, coinsInto, speakers } from "../parts.js";
import { mapState } from "../home.rules.js";
import { levelsOf, playable } from "../unlocks.rules.js";
import { goToday } from "../arrive.js";

export function place({ el, life, params }, app) {
  const { K, data, draw } = app;
  const me = app.me();
  const p = me && mapState(me, data.places.places, data.days.days).find((x) => x.id === params.place);
  if (!p || !p.open) return app.router.start("home");
  const voice = speakers(app);
  const games = playable(p);
  const who = (p.who || []).map((w) => app.photo(K.photos.who[w], "sh-badge")).join("");
  const picture = app.photo(K.photos[p.id], "sh-place-photo") || `<span class="sh-pic sh-place-drawn">${draw(`place.${p.id}`)}</span>`;
  const title = data.lines.lines[p.id] ? app.words(p.id, { row: true }) : esc(p.en);
  const cards = games
    .map((g) =>
      levelsOf(g, me)
        .map((l) => `<button class="sh-tile sh-level${params.played === l.n ? " on" : ""}" data-act="play" data-arg="${g.id}:${l.n}" aria-label="${esc(g.id)}, level ${l.n}"><span class="sh-pic">${draw.has(`level.${g.id}`) ? draw(`level.${g.id}`, { n: l.n }) : ""}</span><span class="sh-level-foot">${dots(app, l.n)}<i class="sh-played${l.played ? " yes" : ""}"></i></span></button>`)
        .join("")
    )
    .join("");
  const story = p.bell ? `<button class="sh-tile sh-level sh-story" data-act="story" data-main aria-label="${esc(app.english("today"))}"><span class="sh-pic">${draw("home.door", { open: 0.5 })}</span><span class="sh-pic sh-bell">${draw("bell")}</span></button>` : "";
  const word = games[0] && data.lines.lines[games[0].id] ? app.line(games[0].id) : null;
  el.innerHTML = `${app.bar({ title, right: (word ? `<span class="sh-word sh-place-word">${app.words(games[0].id)}${voice.button(word, "small")}</span>` : "") + app.purse() })}
    <div class="sh-body sh-place-sheet">
      <div class="sh-place-side">${picture}<div class="sh-place-who">${who}</div></div>
      <div class="sh-strip sh-levels">${story}${cards}</div>
    </div>`;
  acts(el, life, {
    ...voice.acts,
    back: () => app.back(),
    shop: () => app.go("shop"),
    story: () => goToday(app),
    play(arg) {
      const [game, level] = arg.split(":");
      app.sfx("go");
      app.launch(game, Number(level), { place: p.id });
    },
  });
  if (params.paid) coinsInto(app, el, life, params.paid);
}
