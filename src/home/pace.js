// The pace of the 3D lab on Home: how much scrolling each part gets.
//
// ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
// │  THE NUMBERS TO ADJUST ARE IN `PACE` BELOW. They are in screens: 1 = scrolling one screen    │
// │  height. Bigger = slower. The page grows or shrinks by itself; nothing else needs changing.  │
// └──────────────────────────────────────────────────────────────────────────────────────────────┘
//
// A stop: the camera stays almost still at a part of the lab and its text is fully readable.
// A move: the camera goes on to the next stop, starting and ending softly.
// "was" is the scrolling each part had before (2026-12-24), for comparison.
export const PACE = {
  stops: {
    home: 0.5,         // was 0.03  the DNA, with the opening text
    who: 1.5,          // was 0.40  Who we are
    highlight: 2.0,    // was 0.74  A year with us (inside the microscope)
    numbers: 1.2,      // was 0.36  Numbers
    latest: 1.4,       // was 0.43  Latest events
    what: 2.2,         // was 1.02  What we do (its four slides change during this stop)
    award: 1.2,        // was 0.24  Award
    crew: 1.0,         // was 0.24  Team (the door, before the photos)
    person: 0.9,      // was 0.17  each of the six team photos
  },
  moves: {
    homeToWho: 2.5,           // was 1.19  DNA → Who we are
    whoToHighlight: 4.0,      // was 1.82  Who we are → microscope
    highlightToNumbers: 2.0,  // was 1.23
    numbersToLatest: 3.0,     // was 1.74
    latestToWhat: 3.0,        // was 1.23
    whatToAward: 2.0,         // was 1.16
    awardToCrew: 2.5,          // was 0.92  (1.38 on 2026-12-24, still too fast)
    crewToPerson: 1.4,        // was 0.54  door → first photo
    personToPerson: 1.2,       // was 0.45  from one team photo to the next one on the same wall
    acrossTheDoor: 2.5,        // was 0.45  from the last photo on the left wall (Yomna) to the first on the right (Zaineb): the camera turns and travels further
    personToEnd: 2.8,         // was 1.44  last photo → daylight and the rest of the page
  },
  topSpeed: 3.0,   // the fastest the camera may travel, in screens per second: a strong wheel turn or swipe can't skip a part
  jump: 10,         // when the scroll position is further ahead than this (in screens), for example after dragging the scrollbar, the view fades and jumps instead
};

/* ---------- Stops of the camera path: [name, text appears, text leaves, where links land]. Unchanged from the design (were in lab/journey.js) ---------- */
export const FACE = 17.05, STEP = .8;                                             // first portrait, and the path from one to the next
export const STOPS = [
  ['home', -1, .3, 0], ['who', 1.35, 2.3, 1.8], ['highlight', 4.2, 5.6, 4.8], ['numbers', 6.75, 7.65, 7.35],
  ['latest', 9.45, 10.45, 9.9], ['what', 11.6, 13.35, 11.85], ['award', 14.4, 15.15, 14.75], ['crew', 15.9, 16.65, 16.25],
  ...[0, 1, 2, 3, 4, 5].map(i => ['person' + i, FACE - .14 + i * STEP, FACE + .52 + i * STEP, FACE + .2 + i * STEP])
];
export const LIGHT = 22.35, END = 23.2;

/* ---------- From scrolling to the camera path ----------
   The camera path goes from 0 to END. Scrolling goes from 0 to SCREENS. Each stop is the stretch where its text is fully shown
   (texts fade in and out over .22 of the path, as in the design); each move is the stretch between two stops.
   Stops are linear and slow; moves use a curve that starts and ends at the speed of the stops around them, so there is no jolt. */
const FADE = .3, M = PACE.moves;
// the move that leads to each stop, in the order of STOPS (home has none); the photos 0-2 hang on the left wall, 3-5 on the right
const LEADS_TO = [null, M.homeToWho, M.whoToHighlight, M.highlightToNumbers, M.numbersToLatest, M.latestToWhat, M.whatToAward, M.awardToCrew, M.crewToPerson,
  M.personToPerson, M.personToPerson, M.acrossTheDoor, M.personToPerson, M.personToPerson];
const parts = [];
{
  const windows = STOPS.map(([n, a, b]) => [n.startsWith('person') ? 'person' : n, n === 'home' ? 0 : a + FADE, n === 'home' ? .04 : b - FADE]);
  let u = 0, at = 0;
  windows.forEach(([n, a, b], i) => {
    if (i) { parts.push({ u0: u, u1: a, w: LEADS_TO[i], move: true, from: at }); at += parts.at(-1).w; }
    parts.push({ u0: a, u1: b, w: PACE.stops[n], from: at }); at += PACE.stops[n]; u = b;
  });
  parts.push({ u0: u, u1: END, w: PACE.moves.personToEnd, move: true, from: at });
  parts.forEach((p, i) => {                                                        // speeds at both ends of a move: those of the stops around it
    const r = (p.u1 - p.u0) / p.w, cap = 2.5 * r, prev = parts[i - 1], next = parts[i + 1];
    p.a = p.move && prev ? Math.min(cap, (prev.u1 - prev.u0) / prev.w) : r;
    p.b = p.move && next ? Math.min(cap, (next.u1 - next.u0) / next.w) : r;
  });
}
export const SCREENS = parts.reduce((a, p) => a + p.w, 0);

const along = (p, x) => {                                                          // x: 0..w scrolled inside the part → position on the path
  if (!p.move) return p.u0 + (p.u1 - p.u0) * x / p.w;
  const t = x / p.w, t2 = t * t, t3 = t2 * t;
  return p.u0 + (t3 - 2 * t2 + t) * p.w * p.a + (3 * t2 - 2 * t3) * (p.u1 - p.u0) + (t3 - t2) * p.w * p.b;
};
/** scrolled (screens) → position on the camera path */
export function pathAt(screens) {
  const x = Math.min(SCREENS, Math.max(0, screens));
  const p = parts.find(q => x <= q.from + q.w) || parts.at(-1);
  return along(p, x - p.from);
}
/** position on the camera path → scrolled (screens) */
export function screensAt(u) {
  const v = Math.min(END, Math.max(0, u));
  const p = parts.find(q => v <= q.u1) || parts.at(-1);
  let lo = 0, hi = p.w;
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (along(p, m) < v) lo = m; else hi = m; }
  return p.from + (lo + hi) / 2;
}
