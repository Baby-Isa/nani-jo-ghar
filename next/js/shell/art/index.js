/*
 * Every base drawing of the shell, by its id on the shell's art list (data/shell/art.json): the icons, the small things,
 * the town and its places, the larger scenes, and the player's figure (made from data). A screen never imports these: it
 * asks for a picture by id (js/shell/draw.js), so a theme, or a later art run, may replace any of them.
 *
 *   baseDrawings({ W, F }) -> { [artId]: (o, tools) => markup }     W: wardrobe.json, F: figure.json
 */
import { icons } from "./icons.js";
import { things } from "./things.js";
import { places } from "./places.js";
import { scenes } from "./scenes.js";
import { figureDrawings } from "./figure.js";

export const baseDrawings = ({ W, F }) => ({ ...icons, ...things, ...places, ...scenes, ...figureDrawings({ W, F }) });
