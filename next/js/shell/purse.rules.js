/*
 * Pocket money, without a screen: one purse of paisa per player. It is paid for playing (a finished round, a finished
 * day), never for scoring, and nothing is ever taken back but the price of a thing the child chose to buy. What it buys
 * is only how the character looks and keepsakes for the shelf at home: nothing bought changes any game.
 *
 *   earn(player, n) -> player
 *   owns(player, item) -> boolean         a thing with no price is everyone's from the start
 *   affords(player, item) -> boolean
 *   buy(player, item) -> { player, ok, why? }      why: "owned" | "short"
 *   reach(player, items) -> the cheapest thing not yet owned, or null (what the purse is saving for)
 */
export const earn = (player, n) => ({ ...player, purse: player.purse + Math.max(0, Math.floor(n)) });

export const owns = (player, item) => !item.price || player.owned.includes(item.id);

export const affords = (player, item) => player.purse >= (item.price || 0);

export function buy(player, item) {
  if (owns(player, item)) return { player, ok: false, why: "owned" };
  if (!affords(player, item)) return { player, ok: false, why: "short" };
  return { player: { ...player, purse: player.purse - item.price, owned: player.owned.concat(item.id) }, ok: true };
}

export const reach = (player, items) => items.filter((i) => !owns(player, i)).sort((a, b) => a.price - b.price)[0] || null;
