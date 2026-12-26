// The intro: two streams of atoms dance and become the DNA, which then stands on the bench of the lab.
// Ported from intro.js of the approved design: unchanged, except that what was on window is now in lib/shared.js
// and that everything stops when Home closes.
import { shared } from '../lib/shared.js';

export function startIntro(s) {

/* ---------- Original DNA settings (unchanged) ---------- */
const PINK = '#e48ce6', WHITE = '#f6f1fa';
const RUNGS = 14;      // number of base pairs
const TWIST = 0.55;    // how tightly the helix twists
let   SPEED = 0.9;     // spin speed (radians per second)

/* ---------- Timeline, in seconds. Edit here to change the pacing. ---------- */
const TEMPO      = 1.0;    // higher = slower dance
const T_FORM     = 5.40;   // streams start winding into the helix, from the glowing point outwards
const T_BEADS    = 6.75;   // atoms gather into the spheres, bars connect
const T_MOVE     = 8.10;   // finished DNA glides to the right
const MOVE_TIME  = 1.2;
const T_COPY     = 8.9;    // logo and text fade in, complete just before 10 s
const T_DONE     = 10.0;   // menu fades in and the page can be scrolled: this same screen is the top of Home

const intro = document.getElementById('intro');
const canvas = document.getElementById('dna-scene'), screenCtx = canvas.getContext('2d');
let ctx = screenCtx, blurScale = 1;   // the same code also draws the hologram that stands in the lab
const root = document.documentElement;
const STACKED = matchMedia('(max-width:650px),(max-aspect-ratio:1/1)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) SPEED *= 0.25;

/* ---------- Helpers ---------- */
const TAU = Math.PI * 2;
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
const C_PINK = rgb(PINK), C_WHITE = rgb(WHITE), C_LIGHT = [255, 252, 255], C_BG = rgb('#4a1d63');

/* ---------- Canvas ---------- */
let W = 0, H = 0, dpr = 1;
const bloom = [2, 4, 8, 16].map(d => { const c = document.createElement('canvas'); return { d, c, x: c.getContext('2d') }; });
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = intro.clientHeight || innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const b of bloom) { b.c.width = Math.ceil(W / b.d); b.c.height = Math.ceil(H / b.d); }
}
s.on(window, 'resize', resize);
resize();

/* ---------- Choreography ----------
   The leading end of the pink stream flies along this path and the stream trails behind it.
   x and y run from -1 to 1 across the whole screen, z is depth. The white stream mirrors it
   through the centre, so the two always meet at the glowing point (0,0).            */
const PATH = [ // time,   x,    y,    z
  [-3.0, -3.70, .10, .0],
  [ 0.0, -1.03, .46, .3],   // enters from the side
  [ 0.75, -.56, .56, .6],
  [ 1.5,   0,   0,   .2],   // first meeting
  [ 2.3,   .50,-.68,-.4],   // wide loop across half of the stage
  [ 3.15,  .90,-.10,-.6],
  [ 4.05,  .56, .52, .1],
  [ 4.85,  0,   0,   .4],   // second meeting: the figure eight closes
  [ 5.5,   .46,-.46,-.4],
  [ 6.1,   .04,-.88, .0]
];
const S_END = 6.1, CROSSINGS = [1.5, 4.85];
const BEATS = [0.12, 0.95, 1.20];        // the glowing point beats like a heart, in time with the sound

// Natural cubic spline: position, speed and acceleration are all continuous, so no turn is abrupt.
const spline = (() => {
  const n = PATH.length, h = [], track = k => {
    const y = PATH.map(p => p[k]), m = new Array(n).fill(0), c = new Array(n).fill(0), d = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) h[i] = PATH[i + 1][0] - PATH[i][0];
    for (let i = 1; i < n - 1; i++) {
      const r = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]);
      const q = 2 * (h[i - 1] + h[i]) - h[i - 1] * c[i - 1];
      c[i] = h[i] / q; d[i] = (r - h[i - 1] * d[i - 1]) / q;
    }
    for (let i = n - 2; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1];
    return { y, m };
  };
  const tr = [track(1), track(2), track(3)];
  return s => {
    s = Math.max(PATH[0][0], Math.min(S_END, s));
    let i = 0; while (i < n - 2 && s > PATH[i + 1][0]) i++;
    const a = (PATH[i + 1][0] - s) / h[i], b = 1 - a, k = h[i] * h[i] / 6;
    return tr.map(({ y, m }) => a * y[i] + b * y[i + 1] + ((a * a * a - a) * m[i] + (b * b * b - b) * m[i + 1]) * k);
  };
})();

/* ---------- Original DNA geometry (same formulas), with a position and a scale added ---------- */
function layout(time) {
  let R = Math.min(W * 0.28, H * 0.16);
  const g = { cx: W / 2, cy: H / 2, s: 1 };
  const k = smooth(T_MOVE, T_MOVE + MOVE_TIME, time);
  if (STACKED.matches) { g.cy = lerp(H / 2, H * 0.245, k); g.s = lerp(1, 0.41, k); }
  else { g.cy = lerp(H / 2, H * 0.53, k); g.s = lerp(1, 0.88, k); }   // leaves room for the menu
  if (!STACKED.matches) g.cx = lerp(W / 2, W - Math.max(W * 0.17, R * 1.5), k);
  const lab = shared.stage && shared.stage.box();        // scrolling: the DNA follows its plate on the bench
  if (lab && done) { g.cx = lab.cx; g.cy = lab.cy; g.s = lab.s; }
  g.r = Math.max(5, R * 0.17) * g.s;
  g.R = R * g.s;
  g.gap = H * 0.8 / (RUNGS - 1) * g.s;
  g.top = g.cy - H * 0.4 * g.s;
  return g;
}

function dot(p, r) {                              // solid: what is further away is darker, never see-through
  if (r < 0.05) return;
  const s = 1 + (p.z / p.R) * 0.3;                // nearer = bigger
  const a = 0.45 + 0.55 * (p.z / p.R + 1) / 2;    // nearer = brighter
  const c = p.c === WHITE ? C_WHITE : C_PINK;
  ctx.globalAlpha = 1;
  ctx.shadowColor = `rgba(${c},${a})`;
  ctx.shadowBlur = r * 1.2 * blurScale;
  ctx.fillStyle = css(mix(c, C_BG, (1 - a) * 0.9));
  ctx.beginPath();
  ctx.arc(p.sx, p.sy, r * s, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* ---------- One strand, from free stream to helix ----------
   side 0 = pink stream, side 1 = white. u runs from tail (0) to leading end (1).
   The two streams run in opposite directions, like the antiparallel strands of real DNA. */
const TILT = 0.22, SPAN = (RUNGS - 1) * TWIST;
let spin = 0, clock = 0, G = layout(0);
const away = v => (v * 2 - 1) ** 2;         // 0 at the glowing point, 1 at the ends of the helix

function strand(side, u, s, len) {
  const v = side ? u : 1 - u, sg = side ? -1 : 1;
  const m = smooth(T_FORM + away(v) * 0.35, T_FORM + away(v) * 0.35 + 1.75, clock);
  const p = { m, v, s: s - (1 - u) * len };
  let x = 0, y = 0, z = 0;
  if (m < 1) {
    const q = spline(p.s), age = 1 - u;
    // The trailing atoms drift and breathe around the centre.
    const a = 0.17 * age * Math.sin(clock * 0.55 - age * 4.2), k = 1 + 0.055 * Math.sin(clock * 0.45 - age * 5);
    const ca = Math.cos(a) * k, sa = Math.sin(a) * k;
    x = W / 2 + sg * (q[0] * ca - q[1] * sa) * W / 2;
    y = H / 2 + sg * (q[0] * sa + q[1] * ca) * H / 2;
    z = sg * q[2];
  }
  if (m > 0) {
    // A wide, loosely wound helix that tightens until it is exactly the original one.
    const tight = smooth(T_FORM + 0.2, T_FORM + 2.3, clock), loose = 1 + 1.1 * (1 - tight);
    const ang = spin + SPAN * (0.5 + (v - 0.5) * lerp(0.45, 1, tight));
    const hz = sg * Math.sin(ang), hx = G.cx + sg * Math.cos(ang) * G.R * loose;
    const hy = G.top + v * (RUNGS - 1) * G.gap + hz * G.R * TILT;
    x = lerp(x, hx, m); y = lerp(y, hy, m); z = lerp(z, hz, m);
  }
  p.x = x; p.y = y; p.z = z;
  return p;
}

const beadProgress = v => smooth(T_BEADS + away(v) * 0.35, T_BEADS + away(v) * 0.35 + 0.95, clock);
const beadColor = (side, i) => (i % 2 === 0) === (side === 0) ? 0 : 1;   // 0 pink, 1 white

/* ---------- Streams of atoms: two trails that dance, then gather into the spheres of the DNA ---------- */
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };   // same "random" stream every time
const LARGE = 34, SAMPLES = 300;
const ATOMS = Array.from({ length: 300 }, (_, i) => {
  const big = i < LARGE;
  return { big, u: big ? (i + 0.5) / LARGE : rnd(i, 0), a: rnd(i, 1) * TAU, r: 0.25 + 0.75 * Math.sqrt(rnd(i, 2)),
    size: big ? 4 + 7 * rnd(i, 4) ** 1.5 : 1.2 + 2.6 * rnd(i, 4) ** 2, other: rnd(i, 5) < 0.16 };   // other: an atom of the other colour
});
// A small sphere with its own soft glow, drawn once and reused: much lighter than shadowBlur
const BALL = [C_PINK, C_WHITE].map(c => {
  const e = document.createElement('canvas'); e.width = e.height = 96;
  const x = e.getContext('2d'), a = (r, o) => 'rgba(' + r.map(Math.round) + ',' + o + ')';
  let g = x.createRadialGradient(48, 48, 20, 48, 48, 48);
  g.addColorStop(0, a(c, .5)); g.addColorStop(.4, a(c, .16)); g.addColorStop(1, a(c, 0));
  x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  g = x.createRadialGradient(41, 40, 2, 48, 48, 24);
  g.addColorStop(0, a(mix(c, C_LIGHT, .75), 1)); g.addColorStop(.55, a(c, 1)); g.addColorStop(1, a(mix(c, C_BG, .22), 1));
  x.fillStyle = g; x.beginPath(); x.arc(48, 48, 24, 0, TAU); x.fill();
  return e;
});
function ball(colour, x, y, r, a) {
  if (r < 0.15 || a < 0.01) return;
  ctx.globalAlpha = a; ctx.drawImage(BALL[colour], x - r * 2, y - r * 2, r * 4, r * 4); ctx.globalAlpha = 1;
}

// Adds everything one stream needs drawn to items, each with its depth z
function buildStream(side, s, len, items) {
  const k = Math.min(W, H) / 900 * 0.6 + 0.4, chain = [], pts = [];
  for (let i = 0; i <= SAMPLES; i++) pts.push(strand(side, i / SAMPLES, s, len));
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(SAMPLES, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.nx = (a.y - b.y) / l; p.ny = (b.x - a.x) / l;
  });
  for (const A of ATOMS) {
    const v = side ? A.u : 1 - A.u, i0 = Math.round(v * (RUNGS - 1)), home = i0 / (RUNGS - 1);
    const q = beadProgress(home), g = smooth(0, 0.8, q);             // g: how far it has travelled to its sphere
    const f = lerp(A.u, side ? home : 1 - home, g) * SAMPLES, i = Math.min(SAMPLES - 1, f | 0), p = pts[i], n = pts[i + 1], t = f - i;
    const th = A.a + clock * (A.big ? 0.9 : 1.5) + A.u * 13, wide = (A.big ? 20 : 17 + 34 * (1 - A.u)) * k;
    const o = Math.cos(th) * A.r * wide * lerp(1, 0.45, lerp(p.m, n.m, t)) * (1 - g);
    const x = lerp(p.x, n.x, t) + p.nx * o, y = lerp(p.y, n.y, t) + p.ny * o, z = lerp(p.z, n.z, t) + Math.sin(th) * 0.3 * (1 - g);
    const tail = clamp(A.u / 0.22) * clamp((1 - A.u) / 0.02 + 0.35);
    const r = A.size * k * (1 + 0.35 * z) * lerp(tail, 1, g) * (1 - smooth(0.8, 1, q)), bright = lerp(0.62, 1, clamp((z + 1) / 2));
    const from = (side === 1) !== A.other ? 1 : 0, to = beadColor(side, i0), c = smooth(0.05, 0.6, q);
    items.push({ z, draw() {
      if (from === to) return ball(from, x, y, r, bright);
      ball(from, x, y, r, bright * (1 - c)); ball(to, x, y, r, bright * c);
    } });
    if (A.big) chain.push({ x, y, z, r, q, tail });
  }
  const tone = mix(side ? C_WHITE : C_PINK, C_BG, 0.35);
  for (let i = 1; i < LARGE; i++) if (i % 5 < 3) {                   // fine bonds link some of the larger atoms, like molecules
    const a = chain[i - 1], b = chain[i], w = 2 * k * Math.min(a.tail, b.tail) * (1 - smooth(0, 0.5, Math.max(a.q, b.q)));
    if (w > 0.1) items.push({ z: Math.min(a.z, b.z) - 0.05, draw() {
      ctx.strokeStyle = css(mix(tone, C_BG, (1 - a.z) * 0.17)); ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    } });
  }
}

/* ---------- Soft glow behind the streams (cheap downscale/upscale blur, no shadowBlur) ---------- */
function drawBloom(strength) {
  if (strength < 0.01) return;
  let from = canvas;
  for (const b of bloom) {
    b.x.globalCompositeOperation = 'copy';
    b.x.drawImage(from, 0, 0, b.c.width, b.c.height);
    from = b.c;
  }
  for (let i = bloom.length - 1; i > 0; i--) {
    const up = bloom[i - 1];
    up.x.globalCompositeOperation = 'lighter';
    up.x.drawImage(bloom[i].c, 0, 0, up.c.width, up.c.height);
  }
  ctx.globalAlpha = strength;
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(bloom[0].c, 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

/* ---------- The central glowing point ---------- */
let glow = 0, done = false;
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 'rgba(255,252,255,.95)'], [.05, 'rgba(255,245,255,.75)'], [.14, 'rgba(236,170,238,.34)'],
   [.38, 'rgba(228,140,230,.1)'], [1, 'rgba(228,140,230,0)']].forEach(s => g.addColorStop(s[0], s[1]));
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return c;
})();
function drawGlow(s) {
  if (glow < 0.01) return;
  const x = W / 2, y = H / 2, k = Math.min(W, H) / 900 * 0.5 + 0.5;
  const meet = CROSSINGS.reduce((a, c) => a + bump(s, c + 0.05, 0.28), 0)
    + BEATS.reduce((a, b) => a + (clock > b ? 0.75 * Math.exp(-(clock - b) / 0.13) : 0) * clamp((clock - b) / 0.03), 0);   // it answers each meeting
  const size = (64 + 5 * Math.sin(clock * 2.1) + 46 * meet) * k;
  ctx.globalAlpha = glow;
  ctx.drawImage(halo, x - size, y - size, size * 2, size * 2);
  ctx.fillStyle = WHITE;
  ctx.beginPath(); ctx.arc(x, y, (3.4 + 0.5 * Math.sin(clock * 2.1) + 1.2 * meet) * k, 0, TAU); ctx.fill();
  ctx.strokeStyle = PINK; ctx.lineWidth = 1;
  ctx.globalAlpha = glow * 0.4;
  ctx.beginPath(); ctx.arc(x, y, (12 + 2.5 * Math.sin(clock * 1.3)) * k, 0, TAU); ctx.stroke();
  for (const c of CROSSINGS) {                    // one quiet ripple per meeting
    const q = (s - c) / 0.85;
    if (q <= 0 || q >= 1) continue;
    ctx.globalAlpha = glow * 0.38 * (1 - q) ** 2;
    ctx.beginPath(); ctx.arc(x, y, (12 + 85 * (1 - (1 - q) ** 2)) * k, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/* ---------- Spheres and bars ---------- */
function drawBeads(s, len, behind = () => {}, inFront = () => {}) {
  // Spheres and bars sit on the streams themselves
  const back = [], front = [], bars = [];
  if (clock > T_BEADS) for (let i = 0; i < RUNGS; i++) {
    const v = i / (RUNGS - 1), q = beadProgress(v), pair = [0, 1].map(side => {
      const p = strand(side, side ? v : 1 - v, s, len);
      return { R: 1, z: p.z, c: beadColor(side, i) ? WHITE : PINK, sx: p.x, sy: p.y, r: G.r * smooth(0.1, 0.7, q) };
    });
    bars.push({ a: pair[0], b: pair[1], q: smooth(0.5, 1, q) });
    for (const p of pair) (p.z < 0 ? back : front).push(p);
  }
  const byDepth = (p, q) => p.z - q.z;
  back.sort(byDepth); front.sort(byDepth);

  behind();                                       // then the bars, and every sphere on top of them
  ctx.strokeStyle = css(mix(C_WHITE, C_BG, 0.15)); ctx.lineCap = 'round'; ctx.lineWidth = G.r * 0.55; ctx.globalAlpha = 1;
  for (const { a, b, q } of bars) {
    if (q <= 0) continue;
    ctx.beginPath();
    if (q < 1) {                                  // two halves reach out from the strands and join
      const mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2;
      ctx.moveTo(a.sx, a.sy); ctx.lineTo(lerp(a.sx, mx, q), lerp(a.sy, my, q));
      ctx.moveTo(b.sx, b.sy); ctx.lineTo(lerp(b.sx, mx, q), lerp(b.sy, my, q));
    } else { ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); }
    ctx.stroke();
  }
  back.forEach(p => dot(p, p.r));
  inFront();
  front.forEach(p => dot(p, p.r));
  ctx.globalAlpha = 1;
}

/* ---------- Scene ---------- */
function draw() {
  ctx.clearRect(0, 0, W, H);
  G = layout(clock);
  // Leading ends glide along the path and come to rest gently as the helix takes over.
  const x = Math.max(0, clock) / TEMPO, ease = 1.0, knee = S_END;
  const s = x < knee - ease / 2 ? x : x > knee + ease / 2 ? S_END
          : x - (x - knee + ease / 2) ** 2 / (2 * ease);
  const len = lerp(3.6, 2.5, smooth(3.7, 6.6, x));
  glow = smooth(-0.2, 0.3, clock) * (1 - smooth(T_BEADS + 0.3, T_BEADS + 1.1, clock));

  // Streams (they no longer exist once every atom has joined its sphere)
  const items = [];
  if (beadProgress(0) < 1) {
    buildStream(0, s, len, items); buildStream(1, s, len, items);
    items.sort((p, q) => p.z - q.z);
  }
  drawBeads(s, len, () => { for (const e of items) if (e.z < 0) e.draw(); }, () => { for (const e of items) if (e.z >= 0) e.draw(); });

  drawBloom(0.34 * (1 - smooth(T_BEADS + 0.2, T_BEADS + 1.28, clock)));
  drawGlow(s);
}

/* ---------- The finished DNA as a picture, for the hologram in the lab ---------- */
function drawHologram(target) {
  const q = target.height / H, keep = G;
  ctx = target.getContext('2d'); blurScale = q / dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, target.width, target.height);
  ctx.setTransform(q, 0, 0, q, target.width / 2 - W / 2 * q, 0);
  const R = Math.min(W * 0.28, H * 0.16);
  G = { cx: W / 2, cy: H / 2, s: 1, R, r: Math.max(5, R * 0.17), gap: H * 0.8 / (RUNGS - 1), top: H * 0.1 };
  drawBeads(0, 0);
  G = keep; ctx = screenCtx; blurScale = 1;
}

/* ---------- Sound ----------
   Browsers only allow sound after a click, except on sites the visitor already uses a lot.
   So the intro tries to play it, and otherwise the button replays the intro with sound. */
const audio = document.getElementById('introSound'), soundBtn = document.getElementById('sound');
let soundOn = false, fadeId = 0;
const store = (area, k, v) => { try { return v === undefined ? window[area].getItem(k) : window[area].setItem(k, v); } catch (e) { return null; } };
const remember = v => store('localStorage', 'embs-intro-sound', v);
function label() {
  soundBtn.textContent = done ? '↻ Replay intro' : !soundOn ? '♪ Play with sound' : audio.muted ? '♪ Unmute' : '♪ Mute';
}
function startSound(from) {
  clearInterval(fadeId);
  audio.volume = 1;
  audio.currentTime = from;
  return audio.play().then(() => { if (done) { audio.pause(); return; } soundOn = true; label(); });
}
function stopSound() {                            // short fade
  clearInterval(fadeId);
  if (!soundOn || audio.paused) return;
  const t0 = performance.now(), full = audio.volume;
  fadeId = setInterval(() => {
    const v = full * (1 - (performance.now() - t0) / 900);
    if (v > 0) audio.volume = v; else { clearInterval(fadeId); audio.pause(); }
  }, 40);
}
soundBtn.addEventListener('click', () => {
  if (done) { audio.muted = false; replay(); return; }
  if (soundOn) { audio.muted = !audio.muted; remember(audio.muted ? 'off' : 'on'); label(); return; }
  remember('on');
  replay();
});
s.on(document, 'visibilitychange', () => {
  if (!soundOn || done) return;
  if (document.hidden) audio.pause();
  else if (clock < T_MOVE + MOVE_TIME) { audio.currentTime = clock; audio.play().catch(() => {}); }
});
// Keeps picture and sound together by nudging the picture, never the sound.
function follow(dt) {
  if (!soundOn || done || audio.paused) return dt;
  const drift = audio.currentTime - clock;
  return Math.abs(drift) > 0.5 ? dt + Math.max(0, drift) : dt * (1 + Math.max(-0.4, Math.min(0.4, drift * 3)));
}

/* ---------- Intro, then Home: one screen, one DNA ---------- */
let cleared = false, raf = 0, last = 0, started = false, onScreen = true, jump = 0;
const once = {};
const at = (t, name, fn) => { if (clock >= t && !once[name]) { once[name] = true; fn(); } };

function lock(on) {                               // no scrolling or tabbing into Home behind the intro
  root.classList.toggle('intro-active', on);
  document.querySelectorAll('[data-behind-intro]').forEach(e => { e.inert = on; });
}
function finish() {
  if (done) return;
  done = true;
  store('sessionStorage', 'embs-intro-seen', '1');
  lock(false);
  label();
}
function blink(fn) {                              // hides the canvas for a moment while the clock jumps
  clearTimeout(jump);
  canvas.style.transition = 'opacity .18s';
  canvas.style.opacity = 0;
  jump = setTimeout(() => { fn(); canvas.style.transition = 'opacity .5s'; canvas.style.opacity = ''; }, 200);
}
function toEnd() {
  clock = T_DONE; once.move = once.quiet = once.copy = once.done = true;
  intro.classList.add('dna-right', 'reveal-copy');
}
function skip() {
  if (done) return;
  stopSound();
  finish();
  blink(toEnd);
}
function replay() {
  scrollTo({ top: 0, behavior: 'instant' });
  if (shared.stage) shared.stage.set(0);
  done = false; soundOn = false; lock(true); document.getElementById('skip').hidden = false;
  intro.classList.add('restarting');
  intro.classList.remove('dna-right', 'reveal-copy');
  startSound(0).catch(() => {});
  label();
  blink(() => {
    clock = soundOn ? audio.currentTime : 0; spin = 0;
    for (const k in once) delete once[k];
    intro.classList.remove('restarting');
  });
}

function frame(now) {
  raf = 0; if (!s.alive || !intro.isConnected) return;
  let dt = last ? Math.min(Math.max(now - last, 0) / 1000, 0.05) : 0;
  last = now;
  dt = follow(dt);
  clock += dt;
  spin += dt * SPEED * lerp(0.45, 1, smooth(T_FORM, T_BEADS + 0.8, clock));
  const u = shared.stage && done ? shared.stage.tick(dt, drawHologram) : 0;
  if (u <= 0.95) draw(); else if (!cleared) ctx.clearRect(0, 0, W, H);
  cleared = u > 0.95;
  at(T_MOVE, 'move', () => intro.classList.add('dna-right'));
  at(T_MOVE + MOVE_TIME, 'quiet', stopSound);      // the DNA is in its place on the right: the sound fades out
  at(T_COPY, 'copy', () => intro.classList.add('reveal-copy'));
  at(T_DONE, 'done', finish);
  run();
}
function run() {                                  // the DNA rests while it is off screen
  if (!raf && started && onScreen) raf = requestAnimationFrame(frame);
}
s.observe(new IntersectionObserver(([e]) => {
  onScreen = e.isIntersecting;
  if (onScreen) { resize(); run(); } else { cancelAnimationFrame(raf); raf = last = 0; }
})).observe(intro);

document.getElementById('skip').addEventListener('click', skip);
s.on(window, 'keydown', e => { if (e.key === 'Escape') skip(); });

if (intro.hasAttribute('data-finished')) { toEnd(); finish(); }   // Home.jsx rendered the finished screen (intro already seen, a stop in the address, or less motion)

/* Called each time Home opens. The full intro plays once per visit; after that Home opens on the finished screen. */
shared.openHome = async straight => {
  if (started) { if (straight || !done) skip(); return; }
  started = true;
  if (done) { resize(); run(); }                                // Home opened finished: the DNA is drawn at once, the lab joins when it is ready
  if (!straight && !reduce && !store('sessionStorage', 'embs-intro-seen')) audio.preload = 'auto';   // the sound is only downloaded when the intro will play
  // The lab is prepared first, so that nothing interrupts the dance
  await Promise.race([shared.prepareLab ? shared.prepareLab() : 0, new Promise(r => setTimeout(r, 4000))]);
  if (!s.alive) return;                                         // Home was closed meanwhile
  if (straight || reduce || done || store('sessionStorage', 'embs-intro-seen')) { toEnd(); finish(); }
  else {
    lock(true); label();
    if (store('localStorage', 'embs-intro-sound') !== 'off') startSound(0).catch(() => {});
  }
  if (reduce) soundBtn.hidden = true;
  resize(); run();
};
/* When Home closes: the sound and the drawing stop, and the page can be scrolled again */
s.add(() => {
  cancelAnimationFrame(raf); raf = 0; clearTimeout(jump); clearInterval(fadeId);
  audio.pause(); lock(false); shared.openHome = null;
});
}
