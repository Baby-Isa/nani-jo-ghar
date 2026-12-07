/*
 * Bazaar Poster's own pictures and arrangements (the theme contract: js/shell/themes.js). The boldest of the three
 * looks: paper-cut shapes in marigold, red and indigo, one ink outline, one hard cut shadow. Its drawings live in
 * the folder beside this file, a module to each group of pictures; this file only gathers them under their ids.
 */
import { townDrawings } from "./bazaar/town.js";
import { homeDrawings } from "./bazaar/home.js";
import { sceneDrawings } from "./bazaar/scenes.js";
import { thingDrawings } from "./bazaar/things.js";
import { stockDrawings, topicDrawings } from "./bazaar/stock.js";
import { layouts as own } from "./bazaar/layouts.js";

/** The figure: flat fills, one ink outline round the whole silhouette, no shade side, a hard offset shadow. */
export const character = { shade: 0, blush: false, line: 14, lineColour: "#1E1410", around: true, shadow: "hard" };

export const drawings = { ...townDrawings, ...homeDrawings, ...sceneDrawings, ...thingDrawings, ...stockDrawings, ...topicDrawings };

/** The look's own home (the poster's blocks) and map (the paper-cut town). */
export const layouts = own;
