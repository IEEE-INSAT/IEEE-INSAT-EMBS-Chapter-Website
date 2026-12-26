// Connects the page to the lab: scroll position, texts at each stop, links and dots.
// Ported from stage.js of the approved design: unchanged, except that what was on window is now in lib/shared.js,
// the lab's content comes from the data files, and everything stops when Home closes.
import { EVENTS } from '../data/events.js';
import { TEAM } from '../data/team.js';
import { CELLS, DOING } from '../data/home.js';
import { photo } from '../lib/photos.js';
import { shared } from '../lib/shared.js';
import { PACE as JOURNEY, SCREENS, pathAt, screensAt } from './pace.js';   // not PACE: that name is the speed of the Latest row below

/* What the lab shows: the photo wall, the screens and the slides of "What we do" (LAB in home.js of the design) */
const events = EVENTS.filter(e => e.type === 'event');
const LAB = {
  stats: 4,
  team: TEAM.map(m => [photo(m.photo, 720), m.name, m.role]),
  eventShots: events.filter(e => e.image && !/-poster$/.test(e.image)).slice(0, 9).map(e => photo(e.image, 640)),
  activities: DOING.map(d => ({ ...d, image: d.image && photo(d.image, 800) })),
};

export function startStage(s) {
const el = id => document.getElementById(id), box = el('lab-view'), journey = el('journey'), intro = el('intro'), copy = intro.querySelector('.intro-copy');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAMES = { home: 'DNA', who: 'Who we are', highlight: 'A year with us', numbers: 'Numbers', latest: 'Latest events', what: 'What we do', award: 'Award', crew: 'Team', join: 'Together' };
let cells = [], doing = [];                                           // filled by home.js
let lab = null, STOPS = [], END = 1, LIGHT = 1, now = 0, pos = 0, time = 0, cutting = 0, active = '';   // now: position on the camera path; pos: the same in screens scrolled (pace.js)
const fit = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const menu = (name, on) => document.querySelector(`#menu [data-nav=${name}]`).classList.toggle('on', on);
journey.style.setProperty('--screens', SCREENS + 1);                 // the height of the journey follows the pace (pace.js); index.css uses it
const span = () => journey.offsetHeight - box.offsetHeight;
const topOf = u => screensAt(u) / SCREENS * span();
const scrolled = () => Math.min(SCREENS, Math.max(0, scrollY / (span() || 1) * SCREENS));
const wanted = () => {
  const u = pathAt(scrolled());
  if (!calm || u > END - .4) return u;                                // less motion: jump from stop to stop
  return STOPS.reduce((a, s) => Math.abs(s[3] - u) < Math.abs(a - u) ? s[3] : a, 0);
};
const land = u => { if (u === undefined) { pos = scrolled(); now = calm ? wanted() : pathAt(pos); } else { now = u; pos = screensAt(u); } };
function cut(u) { clearTimeout(cutting); box.classList.add('cut'); cutting = setTimeout(() => { land(u); cutting = 0; box.classList.remove('cut'); }, 220); }

/* "Team" in the menu: starts where the camera leaves the award, then plays the move to the photo wall by itself */
const TEAM_FROM = 15.2; let glide = null;
for (const n of ['wheel', 'touchstart', 'pointerdown', 'keydown']) s.on(window, n, () => { glide = null; }, { passive: true });
function play(dt) {
  if (glide === null || cutting) return;
  glide = Math.min(1, glide + dt / 3); const to = STOPS.find(s => s[0] === 'crew')[3];
  scrollTo({ top: Math.ceil(topOf(TEAM_FROM + (to - TEAM_FROM) * fit(0, 1, glide))), behavior: 'instant' }); if (glide === 1) glide = null;
}

function panels(u) {
  for (const p of document.querySelectorAll('.stop')) {
    const s = STOPS.find(x => x[0] === p.dataset.stop), a = fit(s[1], s[1] + .22, u), b = fit(s[2] - .22, s[2], u), o = a * (1 - b);
    if (p.shown === o) continue;
    if (p.dataset.stop === 'numbers' && (o > .3 || o < .01)) shared.countUp?.(o > .3);
    p.shown = o; p.style.opacity = o; p.style.visibility = o > .01 ? 'visible' : 'hidden'; p.style.transform = calm ? '' : `translateY(${((1 - a) * 34 - b * 34).toFixed(1)}px)`;
  }
  const o = 1 - fit(.04, .3, u);
  copy.style.opacity = o; copy.style.visibility = o < .01 ? 'hidden' : ''; el('sound').style.visibility = o < .01 ? 'hidden' : '';
  intro.style.setProperty('--veil', 1 - fit(.2, .9, u)); intro.style.pointerEvents = o < .01 ? 'none' : '';
  let k = 'home'; for (const s of STOPS) if (u >= s[1] - .5) k = s[0].startsWith('person') ? 'crew' : s[0]; if (u > LIGHT - .1) k = 'join';
  if (k !== active) { active = k; for (const a of el('dots').children) { const on = a.hash === '#' + k; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); } }
  if (document.body.dataset.page === 'home') { const team = k === 'crew' || glide !== null; menu('team', team); menu('home', !team); }   // on the way to the team, Team is already marked
  el('dots').style.opacity = 1 - fit(LIGHT, LIGHT + .5, u);
  doing.forEach((d, i) => { const a = 11.85 + i * .36; d.classList.toggle('on', u > a - .12 && (i === 3 || u < a + .26)); });
}
/* Latest events: the row moves by itself in an endless loop. It slows down under the mouse, and can be dragged or swiped. */
const PACE = 72;                                                      // pixels per second
let row = null, rowX = 0, loop = 0, hold = false, over = false, drag = null;
function startRow() {
  if (calm) return;                                                   // less motion: a still row that can be swiped
  row = el('latest-row'); const frame = row.parentElement, first = [...row.children];
  first.forEach(c => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1; row.append(d); });
  frame.classList.add('auto'); let moved = 0;
  frame.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; });
  frame.addEventListener('pointerleave', () => { over = false; });
  frame.addEventListener('dragstart', e => e.preventDefault());
  frame.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; });
  s.on(window, 'pointermove', e => { if (drag === null) return; rowX -= e.clientX - drag; moved += Math.abs(e.clientX - drag); drag = e.clientX; });
  for (const n of ['pointerup', 'pointercancel']) s.on(window, n, () => { drag = null; });
  frame.addEventListener('click', e => { if (moved > 8) e.preventDefault(); }, true);
  frame.addEventListener('focusin', e => { const c = e.target.closest('.card'); if (c && c.matches(':focus-visible')) { rowX = c.offsetLeft - first[0].offsetLeft; hold = true; frame.scrollLeft = 0; } });
  frame.addEventListener('focusout', () => { hold = false; });
}
function slide(u, dt) {
  if (!row || u < 9.4 || u > 10.5) return;
  if (!hold && drag === null) rowX += PACE * (over ? .4 : 1) * dt;
  rowX = ((rowX % loop) + loop) % loop; row.style.transform = `translate3d(${-rowX.toFixed(2)}px,0,0)`;
}
/* Photos fly out of the microscope, float, then pass by the camera on the way out */
function fly(u) {
  if (u < 3.9 || u > 6) return;
  const W = box.clientWidth, H = box.clientHeight, tall = lab.stacked(), unit = tall ? Math.min(W * 1.25, H * .72) : Math.min(W * .62, H * 1.05);
  cells.forEach((f, i) => {
    const [, x, y, px, py, size, z] = CELLS[i];
    if (tall && !px) { f.style.display = 'none'; return; } f.style.display = '';
    const a = fit(4.0 + i * .035, 4.5 + i * .04, u), b = fit(5.4, 5.8, u), X = (tall ? px : x) / 100 * W, Y = (tall ? py : y) / 100 * H, d = size / 100 * unit * (tall ? 1.05 : 1);
    const go = a + b * (1.1 + z), drift = calm ? 0 : 1, sway = (u - 4.8) * -z * H * .07;
    const cx = W / 2 + (X - W / 2) * go + drift * Math.sin(time * (.32 + z * .08) + i * 2.1) * 9 * z, cy = H / 2 + (Y - H / 2) * go + sway + drift * Math.cos(time * (.27 + z * .07) + i * 1.3) * 11 * z;
    f.style.width = f.style.height = d + 'px';
    f.style.transform = `translate(${(cx - d / 2).toFixed(2)}px,${(cy - d / 2).toFixed(2)}px) scale(${((.12 + .88 * a) * (1 + b * z * 1.6)).toFixed(4)}) rotate(${(drift * Math.sin(time * .2 + i) * 2.5).toFixed(2)}deg)`;
    f.style.opacity = Math.min(1, a * 1.6) * (1 - fit(.55, 1, b)) * (z < .7 ? .75 : 1);
  });
}
function measure() {
  if (!lab) return;
  lab.resize();
  if (row) loop = row.children[row.children.length / 2].offsetLeft - row.children[0].offsetLeft;
  if (!lab.stacked()) {                                              // each number stands under its own tube
    lab.render(7.35, 0, time, () => {}); const x = lab.spots();
    document.querySelectorAll('#stats div').forEach((d, i) => d.style.setProperty('--x', x[i] * 100 + '%')); el('stats').style.setProperty('--gap', (x[1] - x[0]) * box.clientWidth + 'px');
  }
}
let job = null;
shared.prepareLab = () => job ||= import('./lab/journey.js').then(async m => {
  ({ STOPS, END, LIGHT } = m); document.documentElement.classList.remove('flat');
  cells = [...document.querySelectorAll('#cells figure')]; doing = [...document.querySelectorAll('#doing li')];
  el('dots').innerHTML = Object.entries(NAMES).map(([k, n]) => `<a href="/#${k}"><span>${n}</span></a>`).join('');
  const made = await m.createLab(el('lab'), { ...LAB, images: [] });
  if (!s.alive) { made.dispose(); return; }                           // Home was closed while the lab was loading
  lab = made;
  startRow();
  measure(); s.on(window, 'resize', measure); land();
  shared.stage = {
    box: () => lab.box,
    tick(dt, drawDna) {
      time += dt; play(dt);
      if (!cutting && calm) { const to = wanted(); if (Math.abs(to - now) > .01) cut(); else now = to; }
      else if (!cutting) {                                           // the camera follows the scrolling softly, never faster than JOURNEY.topSpeed
        const to = scrolled(), gap = to - pos;
        if (Math.abs(gap) > JOURNEY.jump) cut();
        else { const step = gap * (1 - Math.exp(-dt * 6)), most = JOURNEY.topSpeed * dt; pos += Math.max(-most, Math.min(most, step)); if (Math.abs(to - pos) < .0005) pos = to; now = pathAt(pos); }
      }
      panels(now); slide(now, dt); fly(now); lab.render(now, dt, time, drawDna); if (dt) lab.measure(dt);
      return now;
    },
    go(name, instant) {                                              // links and dots land on a stop
      glide = null;
      if (name === 'team' && !calm) { scrollTo({ top: Math.ceil(topOf(TEAM_FROM)), behavior: 'instant' }); if (instant) land(TEAM_FROM); else cut(TEAM_FROM); glide = -.12; return true; }
      const s = STOPS.find(x => x[0] === (name === 'team' ? 'crew' : name)); if (!s) return false;
      scrollTo({ top: Math.ceil(topOf(s[3])), behavior: 'instant' }); if (instant) land(s[3]); else if (Math.abs(screensAt(s[3]) - pos) > 2.5) cut(s[3]); return true;
    },
    at: () => now, topOf, set: u => { land(u); panels(u); }
  };
}).catch(e => { console.warn('3D lab unavailable, showing the simple page', e); lab = null; if (s.alive) document.documentElement.classList.add('flat'); });

s.add(() => { clearTimeout(cutting); journey.style.removeProperty('--screens'); shared.stage = null; shared.prepareLab = null; if (lab) lab.dispose(); lab = null; document.documentElement.classList.remove('flat'); });
}
