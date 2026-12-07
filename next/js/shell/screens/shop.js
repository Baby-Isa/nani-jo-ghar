/*
 * The stall: pocket money spent on looks, things for the room, gifts for the family and keepsakes. A small shelf, six
 * things at a time; a tap on one tries it on the player's own figure (or shows it large); the Buy button is there only
 * when the purse covers the thing chosen. When it does not, nothing says so: no red, no "not enough", no shake; the
 * price simply stays a price. Nothing is timed, random or scarce, nothing is food, and nothing bought helps in any
 * game. What is on the shelf is decided without a screen (js/shell/shop.rules.js).
 */
import { acts, button, esc, idle } from "../ui.js";
import { stockOf, shelfOf, bought } from "../shop.rules.js";
import { buy, affords } from "../purse.rules.js";
import { wear, dye } from "../character.rules.js";
import { mark, times } from "../store.rules.js";
import { hintLive } from "../timing.rules.js";

export function shop({ el, life }, app) {
  const { K, data, draw } = app;
  if (!app.me()) return app.router.start("start");
  const stock = stockOf({ shop: data.shop, wardrobe: data.wardrobe, built: K.stock.built });
  const way = (id) => data.wardrobe.colourways.find((c) => c.id === id);
  let chosen = null;

  /** A thing's own picture: a piece by itself, a colourway's three cloths, or the thing's drawing. */
  const picture = (item, look) => {
    if (item.piece) return draw("figure.piece", { piece: item.piece, look });
    if (item.way) return draw("stock.way", way(item.way));
    return draw.has(`stock.${item.id}`) ? draw(`stock.${item.id}`) : "";
  };
  function show() {
    const me = app.me();
    const shelf = shelfOf(me, stock, { size: data.shop.shelf.size });
    const item = shelf.find((x) => x.id === chosen) || null;
    // (the hint points at the cheapest thing the purse reaches, then at Buy: buying is taught by doing)
    const reach = shelf.find((x) => affords(me, x)) || null;
    // trying on: a piece is worn, a colourway dyes the outfit; anything else is shown large beside the figure
    const tried = item && item.piece ? wear(me.look, item.slot, item.piece) : item && item.way ? dye(me.look, null, item.way) : me.look;
    el.innerHTML = `${app.bar({ right: app.purse(false) })}
      <div class="sh-body sh-shop">
        <div class="sh-shop-side"><div class="sh-shop-stall">${draw("shop.stall")}</div><div class="sh-shop-me">${app.figure(tried, { face: item ? "happy" : "neutral" })}</div>${item && !item.piece && !item.way ? `<div class="sh-shop-big sh-pic">${picture(item, me.look)}</div>` : ""}</div>
        <div class="sh-shop-shelf">${shelf.map((x) => `<button class="sh-tile sh-item${x.id === chosen ? " on" : ""}"${!chosen && x === reach ? " data-main" : ""} data-act="try" data-arg="${esc(x.id)}" aria-label="${esc(x.en)}"><span class="sh-pic">${picture(x, me.look)}</span><span class="sh-price">${app.icon("coin")}<b>${x.price}</b></span></button>`).join("")}</div>
        ${item && affords(me, item) ? button({ act: "buy", icon: app.icon("icon.buy"), cls: "main round sh-shop-buy", say: "Buy", main: true }) : ""}
      </div>`;
  }
  function take(item) {
    let done = false;
    app.store.me((p) => {
      const r = buy(p, item);
      done = r.ok;
      return r.ok ? bought(r.player, item, { paint: K.stock.paint }) : p;
    });
    if (!done) return;
    app.sfx("buy");
    chosen = null;
    show();
    // the figure hops once in what it now has (the move ends with the screen, like every other)
    const figure = el.querySelector(".sh-shop-me .sh-figure");
    if (figure) life.tween(figure, [{ transform: "translateY(0)" }, { transform: "translateY(-6%)" }, { transform: "translateY(0)" }], app.kit.move.ms, app.kit.move.ease);
  }
  /** A big thing asks once more, with two pictures: a tick and a plain cross. */
  function confirm(item) {
    const sheet = document.createElement("div");
    sheet.className = "sh-sheet";
    sheet.innerHTML = `<div class="sh-card sh-confirm"><span class="sh-pic sh-confirm-pic">${picture(item, app.me().look)}</span><span class="sh-price">${app.icon("coin")}<b>${item.price}</b></span><div class="sh-confirm-row">${button({ act: "no", icon: app.icon("icon.close"), cls: "round", say: "No" })}${button({ act: "yes", icon: app.icon("icon.done"), cls: "main round", say: "Yes" })}</div></div>`;
    el.appendChild(sheet);
  }
  acts(el, life, {
    back: () => app.back(),
    try(id) {
      chosen = chosen === id ? null : id;
      app.sfx("wear");
      show();
    },
    buy() {
      const item = stock.find((x) => x.id === chosen);
      if (!item) return;
      if (item.price >= K.stock.confirmFrom) return confirm(item);
      take(item);
    },
    no: () => el.querySelector(".sh-sheet")?.remove(),
    yes() {
      const item = stock.find((x) => x.id === chosen);
      el.querySelector(".sh-sheet")?.remove();
      if (item) take(item);
    },
  });
  show();
  idle(el, life, { T: K.timing, help: app.help(), hand: draw("icon.hand"), live: hintLive(times(app.me(), "hint:shop"), app.me().owned.length, K.timing), onShow: () => app.store.me((p) => mark(p, "hint:shop")) });
}
