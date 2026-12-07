/*
 * The shell's screens, by name. Each is one file here: a function that draws into the element it is given and sends
 * taps on; it holds no rule of its own. The router (js/shell/router.js) shows one at a time and gives each its lifetime.
 *
 *   screensOf(app) -> { [name]: ({ el, life, params }) => void }
 */
import { start } from "./start.js";
import { players } from "./players.js";
import { kind } from "./kind.js";
import { alikes } from "./alikes.js";
import { mirror } from "./mirror.js";
import { name } from "./name.js";
import { door } from "./door.js";
import { home } from "./home.js";
import { map } from "./map.js";
import { place } from "./place.js";
import { coins } from "./coins.js";
import { book } from "./book.js";
import { library } from "./library.js";
import { wordbook } from "./wordbook.js";
import { shop } from "./shop.js";
import { card } from "./card.js";
import { dict } from "./dict.js";
import { entry } from "./entry.js";
import { say } from "./say.js";
import { gate } from "./gate.js";
import { corner } from "./corner.js";
import { words } from "./words.js";
import { sheet } from "./sheet.js";

const ALL = { start, players, kind, alikes, mirror, name, door, home, map, place, coins, book, library, wordbook, shop, card, dict, entry, say, gate, corner, words, sheet };

export const screensOf = (app) => Object.fromEntries(Object.entries(ALL).map(([name, draw]) => [name, (screen) => draw(screen, app)]));
