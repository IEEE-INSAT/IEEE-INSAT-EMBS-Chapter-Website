// A scope collects everything a page script starts (listeners, observers, timers, animations),
// so that one call to stop() cleans all of it up when React removes the page.
export function createScope() {
  const undo = [];
  const s = {
    alive: true,
    /** addEventListener that is removed on stop() */
    on(target, type, fn, opts) { target.addEventListener(type, fn, opts); undo.push(() => target.removeEventListener(type, fn, opts)); },
    /** an observer (Intersection, Resize, Mutation) that is disconnected on stop() */
    observe(observer) { undo.push(() => observer.disconnect()); return observer; },
    /** setTimeout that never fires after stop(). Returns a normal id, so clearTimeout still works. */
    timeout(fn, ms) { const id = setTimeout(() => { if (s.alive) fn(); }, ms); undo.push(() => clearTimeout(id)); return id; },
    /** anything else to do on stop() */
    add(fn) { if (typeof fn === 'function') undo.push(fn); },
    stop() {
      if (!s.alive) return;
      s.alive = false;
      while (undo.length) { try { undo.pop()(); } catch (e) { console.warn(e); } }
    },
  };
  return s;
}
