/*
 * The shell's looks. There is one shell in code and any number of themes; a theme changes colours, type, shapes, motion,
 * every drawn picture and the arrangement of the home and the map, and touches no shell code.
 *
 * THE THEME CONTRACT (kept stable: the theme builders work to it; the long form, with every picture's id and both
 * arrangements' models, is docs/nightly/2026-12-07/wrapper/theme-contract.md)
 *
 * A theme <id> is one entry in data/shell/themes.json and two files of its own:
 *
 *   css/shell/themes/<id>.css     the theme's variables, written under  [data-theme="<id>"] { ... }
 *        Every variable is listed, with what it is for, in css/shell/themes/limewash.css (the default theme, whose
 *        values stand wherever a theme sets none): the page and its surfaces, the colours that mean something, type,
 *        shape, motion, and the palette every base drawing is coloured from (--sh-art-*). The shell's own style sheet
 *        (css/shell/base.css) types no colour, face, corner, shadow or time: it reads only these.
 *        The same file may restyle any part, each rule starting [data-theme="<id>"]: a screen is
 *        .sh-screen[data-screen="<name>"]; the shared parts are .sh-bar, .sh-head, .sh-btn (.main, .round, .bare),
 *        .sh-card, .sh-tile (.on, .pale), .sh-chip, .sh-sheet, .sh-toast, .sh-label (.k Kutchi, .e English, .gap a
 *        missing line), .sh-glow, .sh-hand, .sh-figure. It may bring its own @keyframes (named sh-<id>-...) and name
 *        them in --sh-screen-in and --sh-sheet-in. Every theme's file is on the page at once, so a rule that does not
 *        start [data-theme="<id>"] would leak into the others: never write one. Every theme's sheet comes after the
 *        shell's own, so a theme's rule wins a tie with it.
 *        Never restyled: the Kutchi card (.sh-word: cream, the word face, the maroon word, the kit's round speaker)
 *        and the game's painted art. Fonts: only the faces in the repository's fonts folder; nothing is fetched from another site.
 *
 *   js/shell/themes/<id>.js       a module exporting any of
 *        drawings: { [artId]: (o, tools) => markup }    the theme's own picture for an id on data/shell/art.json. The
 *            markup is what goes inside the picture's box (the shell wraps it in the box the list gives that id, so
 *            a theme can never change a picture's size or shape on the page); o is what the shell hands that id (the
 *            list's "takes"); tools.base(o) is the base drawing's own markup, to draw over or under; tools.ink(name)
 *            gives a palette colour as a paint. An id left out is the base drawing, recoloured by the theme's
 *            --sh-art-* palette. The outline variables reach only the base drawings' own shapes: a theme's own
 *            strokes are its own.
 *        character: { shade, blush, line, lineColour, around, shadow }    how the player's figure is rendered
 *            (js/shell/art/figure.js says what each does); its shapes and pieces are data and never a theme's.
 *        layouts: { home(model, tools) => markup, map(model, tools) => markup }    the theme's own arrangement of the
 *            home and of the map: the same things, fed the same model, sending the same taps. tools.thing(id, inside,
 *            cls?) and tools.place(id, inside, cls?) give a control already wired; the shell does the rest. One left
 *            out is the default arrangement (the room; the tilted town).
 *        It must not touch the page, keep state, or import shell code: it gives markup only.
 *
 * To see a theme: app.html?style=<id> (kept for the device), or the grown-ups' corner's look switch;
 * app.html?style=<id>&sheet=1 shows every picture on the art list in that theme.
 *
 *   const themes = await createThemes({ list, root?, head? })     list: data/shell/themes.json
 *   themes.list -> [{ id, name, swatch }]        themes.now() -> id
 *   themes.use(id) -> Promise<id>                the theme shown from now on (an unknown id is the default)
 *   themes.drawings(), themes.character(), themes.layouts() -> the theme's own, or empty
 *   themes.onChange(fn) -> off
 */
const SHEET = (id) => `css/shell/themes/${id}.css`;

export async function createThemes({ list, root = document.documentElement, head = document.head }) {
  const all = list.themes;
  const scripts = new Map(); // id -> the theme's module, or an empty one
  const listeners = new Set();
  let now = null;

  // every theme's style sheet is on the page from the start (each is scoped by its own [data-theme]), so a switch
  // shows at once and the look switch can show each theme's tile in its own look
  for (const t of all) {
    if (head.querySelector(`link[href$="${SHEET(t.id)}"]`)) continue;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = SHEET(t.id);
    head.appendChild(link);
  }

  async function scriptOf(t) {
    if (!t.script) return {};
    // (a theme whose script fails to load is the base drawings in the theme's colours: never a broken page)
    if (!scripts.has(t.id)) scripts.set(t.id, await import(`./themes/${t.id}.js`).catch(() => ({})));
    return scripts.get(t.id);
  }

  const themes = {
    list: all,
    now: () => now && now.id,
    async use(id) {
      const t = all.find((x) => x.id === id) || all.find((x) => x.id === list.default);
      const script = await scriptOf(t);
      now = { id: t.id, drawings: script.drawings || {}, character: script.character || {}, layouts: script.layouts || {} };
      root.dataset.theme = t.id;
      listeners.forEach((fn) => fn(t.id));
      return t.id;
    },
    drawings: () => (now ? now.drawings : {}),
    character: () => (now ? now.character : {}),
    layouts: () => (now ? now.layouts : {}),
    onChange: (fn) => (listeners.add(fn), () => listeners.delete(fn)),
  };
  return themes;
}
