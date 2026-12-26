// The timeline of Events and Activities as a molecule, and the row of years. Ported from work.js of the approved design:
// the drawing code is unchanged; it now works on one list (the page that is open) and cleans up when the page closes.

/* The years always fit on one line: the text gets smaller with the window, then the dots and the counts go. On a phone the line is swiped. */
export function fitYears(box) {
  if (!box.clientWidth) return;
  const s = getComputedStyle(box), room = box.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
  const size = small => {
    box.classList.toggle('small', small); box.style.setProperty('--f', '16px');
    return Math.min(16, 15.9 * room / (box.lastElementChild.getBoundingClientRect().right - box.firstElementChild.getBoundingClientRect().left));
  };
  let f = size(false); if (f < 13) f = size(true);
  const fits = f >= 11.5; if (!fits) { box.classList.remove('small'); f = 15; }
  box.classList.toggle('fits', fits); box.style.setProperty('--f', f.toFixed(2) + 'px');
}

/* ---------- The line is a molecule: a zigzag of bonds between the rings, with an atom and a side bond for each event ---------- */
const n1 = v => +v.toFixed(1);
export function build(line) {
  const { root } = line, box = root.getBoundingClientRect(); if (!box.height) return;
  const phone = innerWidth <= 760, X = phone ? 40 : box.width / 2, R = phone ? 45 : 62, A = phone ? 9 : 15, STEP = phone ? 34 : 46;
  const stops = [...root.querySelectorAll('h3,li')].map(el => {
    const r = el.getBoundingClientRect(), y = r.top - box.top;
    if (el.tagName === 'H3') return { ring: true, y: y + r.height / 2, side: 0 };
    const p = el.querySelector('.ph').getBoundingClientRect(), right = p.left - box.left > X;
    return { y: y + Math.min(64, p.height * .3), side: right ? 1 : -1, edge: right ? p.left - box.left : p.right - box.left };
  }).sort((a, b) => a.y - b.y);
  const pts = []; let bonds = '', atoms = '', k = 0;
  const bond = (a, b, twice) => {
    bonds += `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`;
    if (twice) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ox = -dy / l * 6, oy = dx / l * 6, m = .2; bonds += `M${n1(a[0] + dx * m + ox)} ${n1(a[1] + dy * m + oy)}L${n1(b[0] - dx * m + ox)} ${n1(b[1] - dy * m + oy)}`; }
  };
  const chain = (to, side) => {                                       // from the last point to the next stop, always leaning towards its card
    const from = pts.at(-1), dy = to[1] - from[1]; let c = Math.max(1, Math.round(dy / STEP));
    if (from[2] && side && (c % 2 === 0) !== (from[2] === side)) c++;
    for (let i = 1; i <= c; i++) {
      const last = i === c, s = side ? ((c - i) % 2 ? -side : side) : (i % 2 ? -(from[2] || 1) : (from[2] || 1)), p = last ? to : [X + s * A, from[1] + dy * i / c];
      bond(pts.at(-1), p, k++ % 3 === 1); pts.push([p[0], p[1], last ? side : s]);
      if (!last) atoms += `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${phone ? 3 : 4}" class="${s > 0 ? 'w' : 'p'}"/>`;
    }
  };
  for (const s of stops) {
    if (s.ring) {
      if (pts.length) chain([X, s.y - R], 0);
      const at = (i, r) => [X + r * Math.sin(i * Math.PI / 3), s.y - r * Math.cos(i * Math.PI / 3)];
      for (let i = 0; i < 6; i++) { const a = at(i, R), b = at(i + 1, R); bonds += `M${a.slice(0, 2).map(n1).join(' ')}L${b.map(n1).join(' ')}`; if (i % 2) { const c = at(i + .12, R - 9), d = at(i + .88, R - 9); bonds += `M${c.map(n1).join(' ')}L${d.map(n1).join(' ')}`; } atoms += `<circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="${phone ? 5 : 7}" class="${i % 2 ? 'w' : 'p'}"/>`; }
      pts.push([X, s.y - R, 0], [X, s.y + R, 0]);
    } else {
      const p = [X + s.side * A, s.y]; chain(p, s.side);
      bonds += `M${n1(p[0])} ${n1(p[1])}H${n1(s.edge - s.side * 2)}`;
      atoms += `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${phone ? 20 : 30}" class="glow"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${phone ? 9 : 13}" class="shell"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${phone ? 4.5 : 6}" class="${s.side > 0 ? 'w' : 'p'}"/>`;
    }
  }
  if (!pts.length) return;
  chain([X, box.height - 6], 0);
  line.pts = pts; line.h = box.height;
  const id = root.id, grad = (n, a, b) => `<radialGradient id="${id}-${n}" cx=".35" cy=".3" r=".8"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  root.querySelectorAll(':scope>svg').forEach(svg => {
    const lit = svg.classList.contains('lit'); svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
    svg.innerHTML = lit ? `<defs>${grad('p', '#ffd0fb', '#d765d8')}${grad('w', '#fff', '#dcc3ea')}<radialGradient id="${id}-g"><stop stop-color="#ff9df6" stop-opacity=".55"/><stop offset="1" stop-color="#ff9df6" stop-opacity="0"/></radialGradient></defs><g style="--p:url(#${id}-p);--w:url(#${id}-w);--g:url(#${id}-g)"><path d="${bonds}"/>${atoms}</g>` : `<path d="${bonds}"/>${atoms}`;
  });
}

/* The light runs down the molecule as you scroll */
export function light(line) {
  const { root, pts, h } = line;
  if (!pts.length || !root.offsetHeight) return;
  const top = root.getBoundingClientRect().top; if (top > innerHeight * 1.5 || top + h < -innerHeight) return;
  const y = Math.min(h - 6, Math.max(pts[0][1], innerHeight * .55 - top)), i = Math.max(1, pts.findIndex(p => p[1] >= y)), a = pts[i - 1], b = pts[i], t = (y - a[1]) / (b[1] - a[1] || 1);
  let x = a[0] + (b[0] - a[0]) * t; const ring = !a[2] && !b[2] && b[1] - a[1] > 80;   // inside a ring there is no bond to follow
  root.querySelector('.lit').style.clipPath = `inset(0 0 ${n1(h - y)}px 0)`;
  const s = root.querySelector('.spark'); s.style.transform = `translate(${n1(x)}px,${n1(y)}px)`; s.style.opacity = ring ? 0 : 1;
}

/** Starts the molecule of one list and the row of years. Returns rebuild(), to call after the list changes. */
export function startLine(s, root, years) {
  const line = { root, pts: [], h: 0 };
  let raf = 0;
  const ask = () => { raf ||= requestAnimationFrame(() => { raf = 0; light(line); }); };
  s.on(window, 'scroll', ask, { passive: true });
  s.add(() => cancelAnimationFrame(raf));
  s.observe(new ResizeObserver(() => { build(line); light(line); })).observe(root);   // also while a card rolls out
  let width = -1;
  s.observe(new ResizeObserver(() => { if (width !== years.clientWidth) { width = years.clientWidth; fitYears(years); } })).observe(years);
  document.fonts.ready.then(() => { if (s.alive) fitYears(years); });
  return { rebuild() { build(line); light(line); } };
}
