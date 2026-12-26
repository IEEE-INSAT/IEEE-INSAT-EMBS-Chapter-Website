// The contact section as a nerve. Ported from nerve.js of the approved design: the drawing is unchanged;
// it starts with Home and stops when Home closes. contact.js tells it what happens: shared.nerve.pick(i), .fields([...]), .send().
import { shared } from '../lib/shared.js';

export function startNerve(s) {
const area = document.getElementById('contact-us'), canvas = document.getElementById('nerve'), ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width:900px)');
const labels = [...area.querySelectorAll('.topics label')], inputs = ['subject', 'name', 'email', 'message'].map(n => document.getElementById('hello-' + n)), button = area.querySelector('[type=submit]');
const TAU = Math.PI * 2, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, t) => a + (b - a) * t;
const PULSE = .8;                                                     // seconds from a neuron to the subject

const HALO = (() => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 256; const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, '#fff5ff'], [.07, '#ffe0fcd0'], [.2, '#f3a9f266'], [.5, '#e48ce61f'], [1, '#e48ce600']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c;
})();
const halo = (x, y, r, a) => { if (a < .01) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(HALO, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; };

/* ---------- One neuron, drawn once at rest and once lit ---------- */
const COLOURS = [{ rim: '#a871c4', arm: '#41195c', in: '#7d3f9d', out: '#41195c', core: '#d9a5e6' }, { rim: '#ffd0fb', arm: '#b32bb2', in: '#ff9df6', out: '#a826a8', core: '#ffffff' }];
function grow(seed, gap) {                                            // gap: direction kept free for the axon
  let s = seed * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, arms = [];
  const arm = (x, y, a, len, w, depth) => {
    const p = [[x, y, w]], turn = (rnd() - .5) * .34;
    for (let i = 1; i <= 7; i++) { a += turn / 2 + (rnd() - .5) * .26; x += Math.cos(a) * len / 7; y += Math.sin(a) * len / 7; p.push([x, y, w * lerp(1, .52, Math.pow(i / 7, depth ? 1 : .45))]); }
    arms.push(p); const end = p[7][2];
    if (depth < 3) { const open = .38 + rnd() * .3; arm(x, y, a - open, len * (.56 + rnd() * .2), end * .86, depth + 1); if (depth < 2 || rnd() > .35) arm(x, y, a + open * (.7 + rnd() * .5), len * (.5 + rnd() * .24), end * .8, depth + 1); }
  };
  for (let i = 0; i < 6; i++) { const a = gap + .75 + (TAU - 1.5) * (i + .5) / 6 + (rnd() - .5) * .3; arm(Math.cos(a) * .72, Math.sin(a) * .72, a, .95 + rnd() * .35, .62, 0); }
  return { arms, wave: rnd() * TAU };
}
function paint(cell, r, c) {
  const size = Math.ceil(r * 8 * dpr), o = document.createElement('canvas'), x = o.getContext('2d'); o.width = o.height = size; x.setTransform(r * dpr, 0, 0, r * dpr, size / 2, size / 2); x.lineCap = 'round';
  const blob = grow => { x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = 1 + .06 * Math.sin(a * 3 + cell.wave) + .04 * Math.sin(a * 5 - cell.wave) + grow; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
  const arms = (extra, colour) => { x.strokeStyle = colour; for (const p of cell.arms) for (let i = 1; i < p.length; i++) { x.lineWidth = (p[i - 1][2] + p[i][2]) / 2 + extra; x.beginPath(); x.moveTo(p[i - 1][0], p[i - 1][1]); x.lineTo(p[i][0], p[i][1]); x.stroke(); } };
  const line = 1.3 / r; arms(line * 2, c.rim); x.fillStyle = c.rim; blob(line); x.fill(); arms(0, c.arm);
  const g = x.createRadialGradient(-.28, -.32, .05, 0, 0, 1.08); g.addColorStop(0, c.in); g.addColorStop(1, c.out); x.fillStyle = g; blob(0); x.fill();
  const n = x.createRadialGradient(.02, -.02, 0, .06, .04, .42); n.addColorStop(0, c.core); n.addColorStop(.5, c.core + 'b0'); n.addColorStop(1, c.core + '26'); x.fillStyle = n; x.beginPath(); x.arc(.06, .04, .42, 0, TAU); x.fill();
  return o;
}

/* ---------- Places: read from the page, so the drawing always meets the texts and the fields ---------- */
let dpr = 1, W = 0, H = 0, R = 26, cells = [], paths = [], nodes = [], tx = 0, top = 0, root = 0, ends = [], sheath = 13;
const curve = (a, b, c, d) => { const out = [], n = Math.max(8, Math.ceil(Math.hypot(d[0] - a[0], d[1] - a[1]) / 7)); for (let i = 0; i <= n; i++) { const t = i / n, q = 1 - t; out.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t * t * t * d[k])); } return out; };
function measure() {
  if (!area.offsetWidth) return;
  const o = area.getBoundingClientRect(), at = e => { const b = e.getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height }; }, slim = narrow.matches;
  dpr = Math.min(devicePixelRatio || 1, 2); W = area.clientWidth; H = area.offsetHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const r = slim ? 13 : Math.min(27, Math.max(21, W * .021)), f = inputs.map(at), b = at(button);
  sheath = slim ? 9 : 13; tx = f[0].x - (slim ? 24 : 58); root = b.y + b.h / 2 - (slim ? 20 : 34);
  nodes = f.map((q, i) => ({ x: q.x, y: q.y + (i === 3 ? Math.min(46, q.h / 2) : q.h / 2) })); top = nodes[0].y - (slim ? 46 : 84);
  ends = (slim ? [-13, 0, 13] : [-19, -9.5, 0, 9.5, 19]).map(d => ({ x: b.x - (slim ? 7 : 13), y: b.y + b.h / 2 + d }));
  if (r !== R || cells.length === 0 || cells[0].dpr !== dpr || cells[0].slim !== slim) { R = r; cells = labels.map((l, i) => { const c = grow([11, 23, 37, 58][i], slim ? Math.PI * .8 : Math.PI / 2); return { rest: paint(c, r, COLOURS[0]), lit: paint(c, r, COLOURS[1]), arms: c.arms.slice(), on: 0, hover: 0, dpr, slim }; }); }
  labels.forEach((l, i) => { const q = at(l.querySelector('.cell')); cells[i].x = q.x + q.w / 2; cells[i].y = q.y + q.h / 2; });
  paths = cells.map((c, i) => {
    const x = tx + (i - 1.5) * (slim ? 3 : 4.4), join = slim ? c.y + r * 3 : top, dy = join - c.y;
    const p = slim ? curve([c.x - r * .7, c.y + r * .6], [c.x - r * 1.5, c.y + r * 1.4], [x, c.y + r * 1.2], [x, join]) : curve([c.x, c.y + r * .9], [c.x, c.y + dy * .62], [x, join - dy * .55], [x, join]);
    const free = p.length; for (let y = join + 7; y < root; y += 7) p.push([x, y]); p.push([tx, root]);
    let s = 0; const at = [0]; for (let k = 1; k < p.length; k++) at.push(s += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
    return { p, at, free, len: s, to: y => at[Math.max(0, p.findIndex((q, k) => k >= free - 1 && q[1] >= y))] };
  });
  still();
}
const sway = (i, k) => { const a = paths[i]; return calm || k >= a.free ? 0 : Math.sin(time * .7 + k * .09 + i * 1.7) * 3.2 * Math.sin(Math.PI * k / (a.free - 1)); };
const point = (i, s) => { const { p, at } = paths[i]; let k = 1; while (k < p.length - 1 && at[k] < s) k++; const t = clamp((s - at[k - 1]) / (at[k] - at[k - 1] || 1)); return [lerp(p[k - 1][0] + sway(i, k - 1), p[k][0] + sway(i, k), t), lerp(p[k - 1][1], p[k][1], t)]; };

/* ---------- State ---------- */
let time = 0, chosen = -1, filled = [false, false, false, false], glow = [0, 0, 0, 0, 0], flash = [0, 0, 0, 0, 0], pulses = [], sparks = [], raf = 0, last = 0, seen = false;

function trace(i, from, to) { const { p } = paths[i]; ctx.beginPath(); for (let k = from; k <= to; k++) ctx.lineTo(p[k][0] + sway(i, k), p[k][1]); }
function draw(dt) {
  time += dt; const k = calm ? 1 : 1 - Math.exp(-dt * 7);
  cells.forEach((c, i) => { c.on += ((i === chosen ? 1 : 0) - c.on) * k; c.hover += ((labels[i].matches(':hover') ? 1 : 0) - c.hover) * k; });
  const all = filled.every(Boolean); glow = glow.map((g, i) => g + (((i < 4 ? filled[i] : all) ? 1 : 0) - g) * k); flash = flash.map(f => f * Math.exp(-dt * 3.2));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = ctx.lineJoin = 'round';

  // axons with their myelin, from each neuron to the nerve
  paths.forEach((a, i) => {
    const on = cells[i].on, end = a.free - 1, slim = cells[i].slim;
    if (on > .02) { trace(i, 0, end); ctx.strokeStyle = '#f3a9f2'; ctx.globalAlpha = .10 * on; ctx.lineWidth = 22; ctx.stroke(); }
    ctx.globalAlpha = 1; trace(i, 0, end); ctx.setLineDash(slim ? [9, 9] : [24, 17]); ctx.lineDashOffset = -14;
    ctx.strokeStyle = `rgba(214,150,232,${.26 + .5 * on})`; ctx.lineWidth = slim ? 6 : 9.5; ctx.stroke(); ctx.strokeStyle = on > .5 ? '#8a2590' : '#35154b'; ctx.lineWidth = slim ? 4 : 7; ctx.stroke(); ctx.setLineDash([]);
  });
  // the nerve: a sheath in five parts, one for each field and one to the synapse
  const stops = [top, ...nodes.map(n => n.y), root];
  for (let i = 0; i < 5; i++) {
    const a = stops[i] + 7, b = stops[i + 1] - 7, n = Math.max(1, Math.round((b - a) / 96)), l = glow[i];
    for (let j = 0; j < n; j++) {
      const y0 = lerp(a, b, j / n) + (j ? 4 : 0), y1 = lerp(a, b, (j + 1) / n) - (j < n - 1 ? 4 : 0), w = sheath; ctx.beginPath(); ctx.roundRect(tx - w, y0, w * 2, y1 - y0, w);
      if (l > .02) { ctx.strokeStyle = '#f3a9f2'; for (const [q, z] of [[16, .07], [8, .12]]) { ctx.globalAlpha = z * l; ctx.lineWidth = q; ctx.stroke(); } ctx.globalAlpha = 1; }
      const g = ctx.createLinearGradient(tx - w, 0, tx + w, 0), m = (p, q) => p.map((v, h) => Math.round(lerp(v, q[h], l))).join();
      g.addColorStop(0, `rgb(${m([42, 16, 60], [128, 30, 134])})`); g.addColorStop(.36, `rgb(${m([88, 44, 114], [226, 104, 220])})`); g.addColorStop(1, `rgb(${m([36, 13, 52], [112, 24, 122])})`);
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = `rgba(${m([190, 130, 214], [255, 206, 251])},${lerp(.55, 1, l)})`; ctx.lineWidth = 1.2; ctx.stroke();
    }
  }
  // fibres: one for each neuron, running through everything
  paths.forEach((a, i) => { const on = cells[i].on; trace(i, 0, a.p.length - 1); ctx.strokeStyle = on > .02 ? `rgba(255,${Math.round(lerp(170, 215, on))},252,${lerp(.42, 1, on)})` : 'rgba(224,168,238,.42)'; ctx.lineWidth = lerp(1.2, 2.2, on); ctx.stroke(); });
  // from each node a twig to its field
  nodes.forEach((n, i) => {
    const l = Math.max(glow[i], flash[i]), x = n.x - 5; ctx.beginPath(); ctx.moveTo(tx, n.y); ctx.bezierCurveTo(lerp(tx, x, .4), n.y - 7, lerp(tx, x, .6), n.y + 6, x, n.y);
    ctx.strokeStyle = `rgba(${Math.round(lerp(190, 255, l))},${Math.round(lerp(130, 190, l))},${Math.round(lerp(214, 250, l))},${lerp(.6, 1, l)})`; ctx.lineWidth = lerp(1.6, 2.6, l); ctx.stroke();
    halo(x, n.y, 26 + 22 * flash[i], l * .8); ctx.fillStyle = l > .5 ? '#ffe3fd' : '#b47dcb'; ctx.beginPath(); ctx.arc(x, n.y, 4.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(tx, n.y, 3.2, 0, TAU); ctx.fill();
  });
  // the synapse at the button
  const l = Math.max(glow[4], flash[4]);
  ends.forEach(e => {
    ctx.beginPath(); ctx.moveTo(tx, root - 4); ctx.bezierCurveTo(tx, lerp(root, e.y, .8), lerp(tx, e.x, .4), e.y, e.x, e.y); ctx.strokeStyle = `rgba(${Math.round(lerp(190, 255, l))},${Math.round(lerp(130, 180, l))},${Math.round(lerp(214, 250, l))},${lerp(.6, 1, l)})`; ctx.lineWidth = 2; ctx.stroke();
    halo(e.x, e.y, 20 + 16 * flash[4], l * .7); ctx.fillStyle = l > .5 ? '#ffe3fd' : '#b47dcb'; ctx.beginPath(); ctx.arc(e.x, e.y, narrow.matches ? 3.6 : 4.6, 0, TAU); ctx.fill();
  });
  // neurons
  cells.forEach((c, i) => {
    const s = R * 8, on = c.on, a = calm ? 0 : Math.sin(time * .5 + i * 1.9) * .035, breathe = 1 + (calm ? 0 : .012 * Math.sin(time * 1.1 + i)) + .07 * on + .03 * c.hover;
    halo(c.x, c.y, R * 4.6, on * .75 + c.hover * .18);
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(a); ctx.scale(breathe, breathe); ctx.drawImage(c.rest, -s / 2, -s / 2, s, s); const lit = Math.max(on, c.hover * .3); if (lit > .01) { ctx.globalAlpha = lit; ctx.drawImage(c.lit, -s / 2, -s / 2, s, s); ctx.globalAlpha = 1; } ctx.restore();
  });
  // travelling signals
  pulses = pulses.filter(p => {
    p.s += p.v * dt; if (p.s < 0) return true;
    for (let j = 0; j < 12; j++) { const q = p.s - j * 7; if (q < p.from) break; const [x, y] = point(p.i, q); halo(x, y, lerp(17, 5, j / 12), .5 * (1 - j / 12)); }
    const [x, y] = point(p.i, Math.min(p.s, p.end)); halo(x, y, 34, 1); if (p.s < p.end) return true; flash[p.hit] = 1; if (p.hit === 4) burst(); return false;
  });
  sparks = sparks.filter(q => { q.t += dt / q.d; if (q.t < 0) return true; const t = clamp(q.t); halo(lerp(q.x, q.X, t), lerp(q.y, q.Y, t) + Math.sin(t * Math.PI) * q.b, q.r, 1 - t * t); return q.t < 1; });
}
function burst() { for (const e of ends) for (let j = 0; j < 7; j++) sparks.push({ x: e.x, y: e.y, X: e.x + 30 + Math.random() * 60, Y: e.y + (Math.random() - .5) * 26, b: (Math.random() - .5) * 10, r: 7 + Math.random() * 6, d: .45 + Math.random() * .35, t: -Math.random() * .3 }); }
function gather(i) {                                                  // the dendrites collect the signal first
  const c = cells[i]; for (const p of c.arms.slice(0, 40)) if (Math.random() < .55) { const e = p[p.length - 1]; sparks.push({ x: c.x + e[0] * R, y: c.y + e[1] * R, X: c.x, Y: c.y, b: 0, r: 8, d: .3, t: -Math.random() * .2 }); }
}
function frame(now) { raf = 0; if (!s.alive) return; const dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now; draw(dt); run(); }
function run() { if (!raf && seen && !calm) raf = requestAnimationFrame(frame); }
function still() { if (calm || !raf) draw(0); }
s.observe(new ResizeObserver(() => { measure(); })).observe(area);
document.fonts?.ready.then(() => { if (s.alive) measure(); });
s.observe(new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); else { cancelAnimationFrame(raf); raf = last = 0; pulses = []; sparks = []; } })).observe(area);

const fire = (i, from, end, hit, time) => pulses.push({ i, from, s: from, end, hit, v: (end - from) / time });
shared.nerve = {
  delay: calm ? 0 : PULSE * 1000,
  pick(i, travel) { chosen = i; if (travel && !calm && i >= 0 && paths[i]) { gather(i); fire(i, 0, paths[i].to(nodes[0].y), 0, PULSE); } still(); },
  fields(now) { now.forEach((v, i) => { if (v && !filled[i]) flash[i] = 1; }); filled = now; still(); },
  send() { if (calm || !paths.length) return; const i = chosen < 0 ? 1 : chosen, a = paths[i]; fire(i, chosen < 0 ? a.to(top) : 0, a.len, 4, .6); }
};

s.add(() => { cancelAnimationFrame(raf); shared.nerve = null; });
}
