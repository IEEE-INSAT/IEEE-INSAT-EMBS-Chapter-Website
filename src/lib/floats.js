// Ported from floats.js of the approved design, unchanged except that it is a module: the page calls floats(canvas) and stop() when it closes.
// Faint molecules that drift behind the page: floats(canvas) starts them. A canvas with the class "stars" gets tiny stars instead.
// Pressing the background makes one more appear at that spot. It is a little clearer for one second, then becomes as faint as the others.
export function floats(canvas) {
  const ctx = canvas.getContext('2d'), TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion:reduce)'), rnd = (a, b) => a + Math.random() * (b - a);
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ROOM = 40000, SHOWN = .12, NEW = .5, EXTRA = 10;               // one molecule for this many square pixels; opacity at rest; what a new one has on top at first; how many presses can add
  const stars = canvas.classList.contains('stars');
  let W = 0, H = 0, items = [], raf = 0, last = 0, off = false, next = 0;

  // Flat shapes of small molecules: atoms as [x, y, size], bonds as [from, to]
  const ring = [0, 1, 2, 3, 4, 5].map(i => [Math.sin(i * TAU / 6), -Math.cos(i * TAU / 6), .8]);
  const SHAPES = [
    { a: [[0, -.25, 1.5], [-.8, .4, .9], [.8, .4, .9]], b: [[0, 1], [0, 2]] },                                                       // water
    { a: [...ring, [0, -1.95, 1.2]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]] },                         // a ring with one arm
    { a: [[-1.6, .3, 1.2], [-.8, -.25, .8], [0, .3, .8], [.8, -.25, .8], [1.6, .3, 1.2]], b: [[0, 1], [1, 2], [2, 3], [3, 4]] },  // a short chain
    { a: [[-1.1, 0, 1.2], [0, 0, 1.4], [1.1, 0, 1.2]], b: [[0, 1], [1, 2]] },                                                  // carbon dioxide
    { a: [[0, 0, 1.4], [0, -1, .8], [.95, .4, .8], [-.95, .4, .8]], b: [[0, 1], [0, 2], [0, 3]] }                                    // ammonia
  ];
  const one = (i, x, y) => ({ s: SHAPES[i * 3 % 5], r: rnd(10, 18), dim: rnd(.65, 1), x, y, vx: rnd(-7, 7), vy: rnd(-9, -2), q: rnd(0, TAU), turn: rnd(-.12, .12), in: 1, fresh: 0 });   // in: 0 to 1 while it appears; fresh: 1 to 0 while it settles
  const star = (i, x, y) => ({ r: rnd(.6, 1.5), dim: rnd(.12, .42), x, y, vx: rnd(-3, 3), vy: rnd(-5, -1.5), q: rnd(0, TAU), turn: rnd(.4, 1.1), in: 1, fresh: 0 });   // q and turn make it twinkle slowly
  function fill() {
    const n = Math.max(6, Math.round(W * H / (stars ? 14000 : ROOM))), cols = Math.max(1, Math.round(Math.sqrt(n * W / H))), rows = Math.ceil(n / cols);   // a loose grid, so no part is empty or crowded
    items = Array.from({ length: n }, (_, i) => (stars ? star : one)(i, (i % cols + rnd(.1, .9)) * W / cols, ((i / cols | 0) + rnd(.1, .9)) * H / rows));
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 1.75);
    if (w !== W || Math.abs(h - H) > 130 || !items.length) { W = w; H = h; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); fill(); }   // a phone's address bar coming and going is ignored
    if (still.matches) draw(0);
    wake();
  }
  function draw(dt) {
    ctx.clearRect(0, 0, W, H); if (stars) ctx.shadowColor = '#d9b8ff';
    for (const p of items) {
      if (p.out) p.in -= dt / 1.5; else if (p.in < 1) p.in = Math.min(1, p.in + dt / .3); else p.fresh = Math.max(0, p.fresh - dt / .7);
      if (!still.matches) { p.x += p.vx * dt; p.y += p.vy * dt; p.q += p.turn * dt; }
      const m = p.r * 2.2 + 8; if (p.x < -m) p.x = W + m; if (p.x > W + m) p.x = -m; if (p.y < -m) p.y = H + m;
      if (stars) {
        const e = clamp01(p.in), day = canvas.dayAt ? canvas.dayAt(p.y) : 0;
        ctx.globalAlpha = Math.min(1, p.dim * (.7 + .3 * Math.sin(p.q)) + .5 * p.fresh * p.fresh) * e; ctx.fillStyle = day > .5 ? '#7a3f9c' : '#f3eaff';
        ctx.shadowBlur = 14 * p.fresh; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + p.fresh * .7), 0, TAU); ctx.fill(); continue;
      }
      const k = Math.max(0, p.in), e = 1 - (1 - k) ** 3, R = p.r * (still.matches || p.out ? 1 : .55 + .45 * e), c = Math.cos(p.q), s = Math.sin(p.q), P = p.s.a.map(([x, y, r]) => [p.x + (x * c - y * s) * R, p.y + (x * s + y * c) * R, r]);
      ctx.globalAlpha = (SHOWN * p.dim + NEW * p.fresh * p.fresh) * e; ctx.strokeStyle = '#c79be0'; ctx.lineWidth = 1.3; ctx.beginPath();
      for (const [i, j] of p.s.b) { ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); }
      ctx.stroke();
      P.forEach(([x, y, r], i) => { ctx.fillStyle = i % 2 ? '#e6d3f2' : '#dd86dd'; ctx.beginPath(); ctx.arc(x, y, r * R * .17 + 1.2, 0, TAU); ctx.fill(); });
    }
    items = items.filter(p => p.in > 0 || !p.out);
  }
  function loop(ms) {
    raf = 0; if (off) return; const t = ms / 1000, dt = Math.min(.05, Math.max(0, t - last)); last = t;
    if (!canvas.clientWidth) return;                                  // its page is closed: size() starts it again
    if (!document.hidden) draw(dt);
    if (!still.matches || items.some(p => p.out || p.in < 1 || p.fresh)) raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && !off) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } };
  function press(e) {
    if (off || !canvas.clientWidth || e.target.closest('a,button,input,textarea,select,dialog,img,.ph,.field')) return;
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    items.push({ ...(stars ? { ...star(0, x, y), r: rnd(1.3, 1.8), dim: .45 } : { ...one(next++, x, y), r: rnd(14, 18) }), in: 0, fresh: 1, added: true });
    const added = items.filter(p => p.added && !p.out); if (added.length > (stars ? 40 : EXTRA)) added[0].out = true;   // the oldest one leaves quietly
    wake();
  }
  const ro = new ResizeObserver(size); ro.observe(canvas); size(); document.addEventListener('click', press);
  return { stop() { off = true; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('click', press); }, get items() { return items; } };
}

