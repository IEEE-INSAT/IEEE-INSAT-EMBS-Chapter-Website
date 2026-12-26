// About us: the DNA that runs down the page, the Summer School editions and the event cards.
// Ported from about.js of the approved design: the drawing is unchanged; it starts with the page and stops when the page closes.
import { floats } from '../lib/floats.js';

export function startAbout(s) {
const page = document.getElementById('about-page'), canvas = document.getElementById('strand'), ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// (#awards and #tsyp13 are opened by lib/shell.js)
const f = floats(document.getElementById('stars')); s.add(() => f.stop());   // the tiny stars behind the page (floats.js)

/* ---------- Summer School: slide through the editions ---------- */
{
  const track = document.getElementById('editions'), slides = [...track.children], prev = document.getElementById('edition-prev'), next = document.getElementById('edition-next');
  const show = i => track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: calm ? 'instant' : 'smooth' });
  const links = slides.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.querySelector('b').textContent; b.onclick = () => show(i); return b; });
  document.getElementById('edition-links').append(...links);
  let at = -1;
  const mark = () => {
    const i = Math.round(track.scrollLeft / (track.clientWidth || 1)); if (i === at) return;
    at = i; links.forEach((b, k) => b.setAttribute('aria-current', k === i)); prev.disabled = !i; next.disabled = i === slides.length - 1;
  };
  prev.onclick = () => show(at - 1); next.onclick = () => show(at + 1);
  track.addEventListener('scroll', mark, { passive: true }); mark();
}

/* ---------- Other events with several editions: a button changes the photo and the text ---------- */
document.querySelectorAll('[data-editions]').forEach(box => {
  const photos = [...box.querySelectorAll('.ph img')], texts = [...box.querySelectorAll('[data-edition]')], picks = document.createElement('div');
  const show = i => {
    [photos, texts].forEach(list => list.forEach((x, k) => x.classList.toggle('now', k === i)));
    [...picks.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  };
  picks.className = 'picks'; picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', 'Choose an edition');
  texts.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t.dataset.edition; b.onclick = () => show(i); picks.append(b); });
  texts[0].parentElement.append(picks); show(0);
});

/* ---------- Our fields: a cell opens under the cursor, with a tap or from the keyboard. One stays open. ---------- */
{
  const cells = [...document.getElementById('fields').children];
  const open = cell => cells.forEach(c => { c.classList.toggle('open', c === cell); c.querySelector('button').setAttribute('aria-expanded', c === cell); });
  cells.forEach(c => {
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(c); });
    c.addEventListener('click', () => open(c)); c.querySelector('button').addEventListener('focus', e => { if (e.target.matches(':focus-visible')) open(c); });
  });
  open(cells[0]);
  // the drawings move only while they are on the screen
  const seen = s.observe(new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('live', e.isIntersecting))));
  cells.forEach(c => seen.observe(c));
  // The 3D pictures load as soon as this page is opened, so they are ready before the section is reached. The flat drawings show only where 3D does not work.
  const list = document.getElementById('fields'); list.classList.add('use-3d');
  const opened = s.observe(new IntersectionObserver(seen => { if (seen.some(e => e.isIntersecting)) { opened.disconnect(); s.timeout(() => import('./fields3d.js').then(m => { if (s.alive) m.startFields(s); }).catch(e => { console.warn('3D fields unavailable', e); list.classList.remove('use-3d'); }), 500); } }));
  opened.observe(document.getElementById('about-page'));
}

/* ---------- Event cards: a click opens the full text ---------- */
{
  const box = document.getElementById('story-card');
  document.getElementById('recent').addEventListener('click', e => {
    const card = e.target.closest('button'); if (!card) return;
    const from = card.querySelector('img'), to = box.querySelector('img');
    to.src = from.currentSrc || from.src; to.alt = from.alt; to.style.objectPosition = from.style.objectPosition;
    box.querySelector('.year').textContent = card.querySelector('.year').textContent; box.querySelector('h3').textContent = card.querySelector('b').textContent;
    box.querySelector('p').textContent = card.nextElementSibling.textContent; box.showModal();
  });
  document.getElementById('story-close').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });   // a click outside the card
  s.on(window, 'popstate', () => box.close());
}

/* ---------- The DNA: same beads, bars, colours and twist as the intro ---------- */
const PINK = '#e48ce6', WHITE = '#f6f1fa', TWIST = .55, SPIN = .5, OVER = 260;   // OVER: spare height above and below the screen
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
const sprite = (size, stops) => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), h = size / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
  c.width = c.height = size; stops.forEach(([at, colour]) => g.addColorStop(at, colour)); x.fillStyle = g; x.fillRect(0, 0, size, size); return c;
};
const bead = c => sprite(96, [[0, c], [.44, c], [.5, c + '66'], [.72, c + '1f'], [1, c + '00']]);   // a sphere with its glow
const DEEP = '#5b1a7a', SHADES = 16;
// each colour from the back of the spiral (index 0) to the front: depth comes from the shade, never from transparency
const shades = (back, front) => Array.from({ length: SHADES }, (_, i) => bead('#' + [1, 3, 5].map(n => Math.round(lerp(parseInt(back.slice(n, n + 2), 16), parseInt(front.slice(n, n + 2), 16), i / (SHADES - 1))).toString(16).padStart(2, '0')).join('')));
const BEADS = [shades('#8f4f9c', PINK), shades('#9a86ad', WHITE)], DAYBEADS = [shades('#d99be0', '#c03fc0'), shades('#a27cba', DEEP)],   // the second pair is for the light parts
  HALO = sprite(256, [[0, '#fffcff'], [.05, '#fff5ffbf'], [.14, '#ecaaee57'], [.38, '#e48ce61a'], [1, '#e48ce600']]);

const moments = [...page.querySelectorAll('.moment')].map(el => ({ el, y: 0 }));
/* ---------- The mood: each section reaches its data-mood colour in its middle, so between two sections the colour never stops changing. Only next to a light section does the change stay in the empty space, to keep the text easy to read ---------- */
const moods = [...page.querySelectorAll('[data-mood]')].map(el => ({ el, c: el.dataset.mood.match(/\w\w/g).map(v => parseInt(v, 16)) }));
let stops = [];
function paintMood(top) {
  const all = page.offsetHeight, STEPS = 24, light = m => m.c[1] > 128; stops = [];
  const at = moods.map((m, i) => { const b = m.el.getBoundingClientRect(), y = b.top - top; return { y, clear: y + parseFloat(getComputedStyle(m.el).paddingTop) * .86, middle: y + b.height * (i ? .5 : .9) }; });
  moods.forEach((m, i) => {
    const was = moods[i - 1]; if (!was) return stops.push({ y: 0, c: m.c });
    const sharp = light(m) || light(was), from = sharp ? at[i].y : at[i - 1].middle, to = sharp ? at[i].clear : at[i].middle;
    for (let k = 0; k <= STEPS; k++) stops.push({ y: lerp(from, to, k / STEPS), c: m.c.map((v, n) => +lerp(was.c[n], v, ease(k / STEPS)).toFixed(2)) });
  });
  page.style.background = `linear-gradient(${stops.map(s => `rgb(${s.c}) ${(s.y / all * 100).toFixed(3)}%`).join(',')})`;
}
const dayAt = y => {                                                  // 0 in the dark parts, 1 in the light ones
  let i = stops.findIndex(s => s.y > y); if (i < 1) i = i ? stops.length - 1 : 1;
  const a = stops[i - 1], b = stops[i], g = lerp(a.c[1], b.c[1], clamp((y - a.y) / (b.y - a.y || 1))); return ease(clamp((g - 70) / 90));
};

document.getElementById('stars').dayAt = y => stops.length ? dayAt(y - page.getBoundingClientRect().top) : 0;   // floats.js asks how light the page is at this height of the screen

let rungs = [], end = null, W = 0, H = 0, X = 0, dpr = 1, phone = false;
function measure() {
  if (page.hidden || !page.offsetHeight) return;
  const o = page.getBoundingClientRect(), photo = document.getElementById('a-photo').getBoundingClientRect(), foot = document.getElementById('axis').getBoundingClientRect();
  const x = foot.left - o.left + foot.width / 2;
  phone = innerWidth <= 760; W = Math.ceil(Math.max(144, foot.width * 1.5)); X = Math.round(x - W / 2);   // the canvas is only as wide as the DNA, so there is little to draw
  H = innerHeight + OVER * 2; dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
  if (canvas.width !== Math.floor(W * dpr) || canvas.height !== Math.floor(H * dpr)) { canvas.width = W * dpr; canvas.height = H * dpr; }   // a new size empties the canvas, so only when needed
  canvas.style.left = X + 'px'; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  // one straight line, from just below the photo to the glowing point. #axis gives its place and width.
  const y0 = photo.bottom - o.top + (phone ? 6 : 34), size = foot.width / 2 * .82;
  paintMood(o.top);
  moments.forEach(m => { const b = m.el.getBoundingClientRect(), pad = parseFloat(getComputedStyle(m.el).paddingTop); m.y = b.top - o.top + pad + Math.min(140, (b.height - pad) * .4); });
  // the DNA fades out above each award photo and comes back under its text (on phones, where it runs beside the text, under the photo)
  const titles = [...page.querySelectorAll('.a-full')].map(t => { const a = t.querySelector('.shot').getBoundingClientRect(), b = t.querySelector('.cap').getBoundingClientRect(); return [a.top - o.top - 24, (phone ? a.bottom : b.bottom + 40) - o.top]; });
  const clear = y => titles.reduce((v, [a, b]) => Math.min(v, clamp(Math.max(a - y, y - b) / 90)), 1);
  end = { x, y: foot.bottom - o.top }; rungs = [];
  for (let y = y0; y < end.y; y += foot.width * .21) rungs.push({ x, y, r: size * ease(clamp((end.y - y) / 190)), b: size, o: clamp((y - y0) / 90) * clear(y), day: dayAt(y) });
}

let spin = 0, front = 0, aim = 0, last = 0, raf = 0;
function draw(dt) {
  const top = -page.getBoundingClientRect().top, y0 = Math.max(0, Math.min(page.offsetHeight - H, top - OVER));
  const room = document.documentElement.scrollHeight - innerHeight - scrollY, to = calm ? 1e9 : top + innerHeight * lerp(.95, .66, clamp(room / 400));
  front = calm || Math.abs(to - front) > innerHeight * 1.5 ? to : front + (to - front) * (1 - Math.exp(-dt * 5));   // the light follows the scroll
  for (const m of moments) if (m.on !== front > m.y) m.el.classList.toggle('on', m.on = front > m.y);
  aim = to; spin += dt * SPIN;
  canvas.style.transform = `translateY(${y0}px)`;
  ctx.setTransform(dpr, 0, 0, dpr, -X * dpr, -y0 * dpr); ctx.clearRect(X, y0, W, H); ctx.lineCap = 'round';
  const balls = [];
  rungs.forEach((g, i) => {
    if (g.y < y0 - 60 || g.y > y0 + H + 60 || g.o < .01) return;
    const lit = ease(clamp((front - g.y) / 170 + .5)), ang = i * TWIST + spin, c = Math.cos(ang) * g.r, z = Math.sin(ang), tip = Math.exp(-(((front - g.y) / 90) ** 2)) * (calm ? 0 : 1);
    const a = { x: g.x + c, y: g.y + z * g.r * .22, z, k: i % 2 }, b = { x: g.x - c, y: g.y - z * g.r * .22, z: -z, k: 1 - i % 2 };
    const light = g.o * lerp(.2, 1, lit), size = g.b * .15 * (.35 + .65 * g.r / g.b || 0) * (1 + tip * .3);
    ctx.globalAlpha = .62 * light; ctx.strokeStyle = g.day > .5 ? DEEP : WHITE; ctx.lineWidth = size * .5;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    balls.push([a, size, light, g.day], [b, size, light, g.day]);
  });
  // the sticks are all drawn by now. Each ball first clears its own place, so no stick or other ball ever shows through it.
  balls.sort((m, n) => m[0].z - n[0].z);
  for (const [p, size, light, day] of balls) {
    const d = size * (1 + p.z * .3) * 2.1, shade = Math.round((p.z + 1) / 2 * (SHADES - 1));
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(p.x, p.y, d * .47, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    if (day < 1) { ctx.globalAlpha = light; ctx.drawImage(BEADS[p.k][shade], p.x - d, p.y - d, d * 2, d * 2); }
    if (day) { ctx.globalAlpha = light * day; ctx.drawImage(DAYBEADS[p.k][shade], p.x - d, p.y - d, d * 2, d * 2); }
  }
  if (end) {                                                          // the glowing point
    const lit = ease(clamp((front - end.y) / 120 + .6)), d = (58 + 6 * Math.sin(spin * 4)) * lerp(.4, 1, lit);
    ctx.globalAlpha = lerp(.25, 1, lit); ctx.drawImage(HALO, end.x - d, end.y - d, d * 2, d * 2);
    ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(end.x, end.y, 4, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function frame(now) { raf = 0; if (!s.alive) return; const dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now; draw(dt); if (calm || (phone && Math.abs(aim - front) < .5)) last = 0; else run(); }   // on phones the DNA turns only while the page moves, to save battery
function run() { if (!raf && !page.hidden) raf = requestAnimationFrame(frame); }
let wide = 0, later = 0;
const settle = () => { measure(); if (rungs.length) draw(0); run(); };   // drawn at once, so the DNA never blinks
s.observe(new ResizeObserver(() => {                                  // also fires when the page opens
  clearTimeout(later); if (page.offsetWidth !== wide) { wide = page.offsetWidth; settle(); } else later = setTimeout(settle, 150);
})).observe(page);
s.on(window, 'resize', settle);
s.on(window, 'scroll', run, { passive: true });
s.add(() => { cancelAnimationFrame(raf); clearTimeout(later); });
document.getElementById('a-photo').addEventListener('load', settle);
}
