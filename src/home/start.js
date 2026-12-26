// Starts everything Home needs, and stops it when Home closes (s.stop()).
// The parts of home.js of the approved design that are not the menu or the lists live here.
import { NUMBERS } from '../data/home.js';
import { shared } from '../lib/shared.js';
import { startStage } from './stage.js';
import { startIntro } from './intro.js';
import { startNerve } from './nerve.js';
import { startContact } from './contact.js';

export function startHome(s) {
  const $ = id => document.getElementById(id);

  /* 150+ and 40+ count up from zero each time the numbers come into view. stage.js says when they do. */
  const counters = [NUMBERS.members, NUMBERS.held].map((to, i) => [$('stats').children[i].querySelector('dd'), to]);
  let counting = 0, counted = null;
  shared.countUp = on => {
    if (on === counted || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    counted = on; cancelAnimationFrame(counting);
    const write = k => counters.forEach(([dd, to]) => { dd.textContent = Math.round(to * k) + '+'; });
    if (!on) return write(0);
    const from = performance.now(), step = now => { const t = Math.min(1, Math.max(0, now - from) / 1800); write(1 - (1 - t) ** 3); if (t < 1) counting = requestAnimationFrame(step); };
    step(from);
  };
  s.add(() => { cancelAnimationFrame(counting); shared.countUp = null; });

  /* The sponsors are only downloaded once they are near */
  const fetchAll = box => $(box).querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
  s.observe(new IntersectionObserver((seen, io) => { if (seen.some(e => e.isIntersecting)) { io.disconnect(); fetchAll('sponsors'); } }, { rootMargin: '1500px' })).observe($('sponsors'));

  // Same order as the scripts of the design. lib/shell.js then calls shared.openHome(), which plays or skips the intro.
  startStage(s);
  startIntro(s);
  startNerve(s);
  startContact(s);
}
