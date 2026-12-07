/*
 * The shell's one place for "where are we now": the screen showing, what it was opened with, and the way back. Each screen
 * is given an empty element and a lifetime; the lifetime ends as the screen is left, before the next is drawn, so no timer,
 * listener, voice or move of one screen runs on into another. A screen is a function that draws into its element and
 * returns nothing; it leaves by asking the router for another screen.
 *
 *   const router = createRouter({ host, page, screens, onShow?, onLeave? })
 *       host: the element screens are drawn in      page: the page's lifetime      screens: { name: ({ el, life, params }) => void }
 *       onLeave(): as a screen is left (the voice stops)      onShow({ name, params, el }): once the new one is drawn
 *   router.go(name, params?)          the next screen; the one left is where "back" returns to
 *   router.swap(name, params?)        the next screen in place of this one: "back" skips the one left
 *   router.start(name, params?, under?)   a screen with a fresh way back: under, the screens "back" then walks ([{ name, params }])
 *   router.back(home?)                the screen before, as it was opened; with none, the screen named home
 *   router.now() -> { name, params } | null
 */
export function createRouter({ host, page, screens, onShow = null, onLeave = null }) {
  let now = null;
  let trail = [];

  function show(name, params = {}) {
    const draw = screens[name];
    if (!draw) throw new Error(`the shell has no screen "${name}"`);
    if (now) {
      now.life.end();
      if (onLeave) onLeave();
      now.el.remove();
    }
    const el = document.createElement("section");
    el.className = "sh-screen";
    el.dataset.screen = name;
    host.appendChild(el);
    now = { name, params, el, life: page.child() };
    draw({ el, life: now.life, params });
    if (onShow) onShow({ name, params, el });
  }

  return {
    go(name, params) {
      if (now) trail.push({ name: now.name, params: now.params });
      show(name, params);
    },
    swap: (name, params) => show(name, params),
    start(name, params, under = []) {
      trail = under.slice();
      show(name, params);
    },
    back(home = "home") {
      const to = trail.pop() || { name: home, params: {} };
      show(to.name, to.params);
    },
    now: () => now && { name: now.name, params: now.params },
  };
}
