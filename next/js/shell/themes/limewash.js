/*
 * Limewash Morning's own pictures and arrangements (the theme contract: js/shell/themes.js). The default theme, and the
 * closest to the game: the kitchen's cream, sage, brass and maroon, no outlines, every thing in three flat values and
 * lit from the upper left. The drawings are in the folder beside this file, a file to each group of pictures:
 *
 *   limewash/parts.js     the palette, the one tilted view, and the small parts every picture is built from
 *   limewash/places.js    the town's nine places
 *   limewash/town.js      the town's ground (sea, road, lanes, fields, trees), drawn for the screen's shape
 *   limewash/home.js      the front door (one door wherever it is seen), the room at home and the things on its wall
 *   limewash/things.js    the coin, the purse, the bell, a level of tea, the topics, the room's things, the gifts, the stock
 *   limewash/books.js     a day's book and its pages, the word books' spines, the shelf, the stall seen close
 *   limewash/layouts.js   this look's own home (a room) and map (the tilted town)
 *
 * Left to the shell's own drawings on purpose: the icons (thin round lines, like the game's own cog), a number as
 * dots, the grown-ups' two figures and the translator's two marks. They take this look's palette from its style sheet.
 */
import { placeIn } from "./limewash/places.js";
import { ground } from "./limewash/town.js";
import { scenes, room } from "./limewash/home.js";
import { things } from "./limewash/things.js";
import { books } from "./limewash/books.js";
import { home, map } from "./limewash/layouts.js";

/** The figure: flat fills, the side away from the light a little darker, a soft cheek tint, a soft shadow at the feet. */
export const character = { shade: 0.12, blush: true, line: 0, around: false, shadow: "soft" };

const place = (id) => (o = {}) => placeIn(200, id, o);

export const drawings = {
  ...scenes,
  ...things,
  ...books,
  "home.room": (o = {}) => room({ light: o.light }),
  "map.ground": () => ground(),
  "place.house": place("house"),
  "place.kitchen": place("kitchen"),
  "place.stall": place("stall"),
  "place.library": place("library"),
  "place.clinic": place("clinic"),
  "place.bazaar": place("bazaar"),
  "place.farm": place("farm"),
  "place.school": place("school"),
  "place.beach": place("beach"),
};

export const layouts = { home, map };
