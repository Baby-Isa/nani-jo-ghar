/*
 * What is open, without a screen. A place on the map opens when story mode first takes the player there, and stays
 * open for free play; a place that opens on day 0 is open from the start. An unopened place is still drawn (pale), and
 * says which day opens it: never a padlock. Two places open on something that happens within their day: the stall on
 * the first pocket money, the library on the first book. A game's levels: the game keeps no "level opened" record of
 * its own, so every level of a built game is open, and a level the player has finished is marked from the shell's own note.
 *
 *   isOpen(player, place) -> boolean
 *   visit(player, placeIds) -> player               these places are open from now on
 *   opensWith(places, what) -> ids                  the places that open on "first-paisa" or "first-book"
 *   opensAfter(day, places) -> ids                  the places a finished day opens (those not opened on something sooner)
 *   playable(place) -> the place's built games
 *   levelsOf(game, player) -> [{ n, played }]
 *   levelPlayed(player, gameId, level) -> player    noted once a round of it is finished
 *   firstTime(player, gameId, level) -> boolean     no round of this level was finished before
 */
export const isOpen = (player, place) => !place.opens || !!(player && player.places[place.id]);

export function visit(player, placeIds) {
  const fresh = placeIds.filter((id) => !player.places[id]);
  return fresh.length ? { ...player, places: { ...player.places, ...Object.fromEntries(fresh.map((id) => [id, true])) } } : player;
}

export const opensWith = (places, what) => places.filter((p) => p.opensOn === what).map((p) => p.id);

export const opensAfter = (day, places) => places.filter((p) => day.opens.includes(p.id) && !p.opensOn).map((p) => p.id);

export const playable = (place) => (place.games || []).filter((g) => g.built);

const key = (gameId, level) => `played:${gameId}:${level}`;
export const firstTime = (player, gameId, level) => !player.seen[key(gameId, level)];
export const levelPlayed = (player, gameId, level) => ({ ...player, seen: { ...player.seen, [key(gameId, level)]: (Number(player.seen[key(gameId, level)]) || 0) + 1 } });

export const levelsOf = (game, player) => game.levels.map((n) => ({ n, played: !firstTime(player, game.id, n) }));
