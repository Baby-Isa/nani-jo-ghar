/*
 * Ajrakh Night's own pictures and arrangements (the theme contract: js/shell/themes.js). The look's drawing modules
 * are in the folder beside this file; this file only names each picture by its id on the shell's art list and
 * hands over the look's two arrangements. A picture not named here is the shell's base drawing in this look's
 * palette (the small things: the topics' pictures, the stall's stock on its cream tiles, the coin, the purse, the bell).
 */
import { placeBlock, PLACE_IDS } from "./ajrakh/places.js";
import { clothMap, clothGround } from "./ajrakh/cloth.js";
import { terraceHome, terraceRoom } from "./ajrakh/terrace.js";
import { paintOf } from "./ajrakh/ink.js";
import { startDoor, doorScene, doorLeaf, homeDoor, pages, shopStall, kite, bicycle } from "./ajrakh/scenes.js";
import { coverArt, spineArt, openBook, shelfBoard, wordSpine } from "./ajrakh/books.js";

/** The figure: flat fills at full colour, no shade side, a fine ink line round every piece, standing in a cream arch. */
export const character = { shade: 0, blush: false, line: 5, lineColour: "#161C3D", around: false, shadow: "none" };

const places = Object.fromEntries(PLACE_IDS.map((id) => [`place.${id}`, (o = {}) => placeBlock(id, 200, { look: { door: o.paint ? paintOf(o.paint) : undefined } })]));

export const drawings = {
  ...places,
  "map.ground": () => clothGround(),
  "map.kite": () => kite(),
  "map.bicycle": (o = {}) => bicycle(o.colour ? paintOf(o.colour) : undefined),
  "start.door": (o) => startDoor(o),
  "door.scene": (o) => doorScene(o),
  "door.leaf": (o) => doorLeaf(o),
  "home.room": (o) => terraceRoom(o),
  "home.door": (o) => homeDoor(o),
  "page.door": () => pages.door(),
  "page.chai-things": () => pages.things(),
  "page.serve": () => pages.serve(),
  "shop.stall": () => shopStall(),
  "book.cover": (o) => coverArt(o),
  "book.spine": (o) => spineArt(o),
  "book.open": () => openBook(),
  "wordbook.spine": (o) => wordSpine(o),
  "library.shelf": () => shelfBoard(),
};

export const layouts = {
  home: terraceHome,
  map: clothMap,
};
