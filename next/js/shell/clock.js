/*
 * The shell's clock: the page's timers, frames, resizes and taps, in the shape a lifetime asks for (js/shared/life.js), so
 * a shell screen's waits, moves and listeners end with the screen exactly as a game scene's do. A move is a page element's
 * own animation; where the device asks for less motion it is over at once, its end state kept.
 *
 *   const page = createLife(clock)             the page's lifetime; each screen's is a part of it (the router's)
 *   listen(life, target, type, fn, options?)   any other listener (a key, a pointer, typing), let go as the lifetime ends
 *   stillness() -> boolean                     the device asks for less motion
 */
export const stillness = () => document.documentElement.classList.contains("sh-still") || !!(globalThis.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

export const clock = {
  later(ms, fn) {
    const t = setTimeout(fn, ms);
    return () => clearTimeout(t);
  },
  tween(el, frames, ms, ease, done) {
    const a = el.animate(frames, { duration: stillness() ? 0 : ms, easing: ease || "ease", fill: "forwards" });
    a.finished.then(done, () => {});
    return () => a.cancel();
  },
  tick(fn) {
    let on = true;
    let last = performance.now();
    const step = (t) => {
      if (!on) return;
      fn(t - last);
      last = t;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return () => (on = false);
  },
  resize(fn) {
    addEventListener("resize", fn);
    return () => removeEventListener("resize", fn);
  },
  tap(target, fn) {
    target.addEventListener("click", fn);
    return () => target.removeEventListener("click", fn);
  },
};

export function listen(life, target, type, fn, options) {
  target.addEventListener(type, fn, options);
  return life.onEnd(() => target.removeEventListener(type, fn, options));
}
