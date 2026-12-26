// The five pictures of "Our fields" in 3D. Ported from fields3d.js of the approved design: the models are unchanged;
// startFields(s) builds the renderer and draws, and everything is freed when the page closes.
// One hidden renderer draws each model and copies it to the canvas of its cell.
import * as THREE from 'three';
import { POINTS, DATA } from './hand-mesh.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { sin, cos, PI, abs, max, min, exp } = Math, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

const SIZE = 960;

const clay = (color, more) => new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .55, clearcoatRoughness: .3, envMapIntensity: .62, ...more });
// Realistic colours (owner's request): atoms red (carbon and oxygen, owner's choice) and white (hydrogen) with white bonds, a dark blue metal robot, skin, a red heart, coloured liquids in clear glass, a green leaf.
const ATOM = { C: clay('#d42a2e', { roughness: .32, clearcoat: .8 }), O: clay('#d42a2e', { roughness: .32, clearcoat: .8 }), H: clay('#f2f2ee', { roughness: .32, clearcoat: .8 }), bond: clay('#f4f4f2', { roughness: .36 }) };   // N blue #3555d8 and S yellow #e8c51f if a model needs them
const metal = (color, more) => new THREE.MeshPhysicalMaterial({ color, metalness: .55, roughness: .36, clearcoat: .45, clearcoatRoughness: .25, envMapIntensity: 1, ...more });
const ROBOT = { plate: metal('#26407a'), shell: metal('#182a52'), core: metal('#0d1017', { metalness: .4, roughness: .5 }), joint: metal('#6a86bb', { metalness: .7, roughness: .3 }) };
const SKIN = new THREE.MeshPhysicalMaterial({ color: '#e2ad8c', roughness: .78, sheen: .35, sheenRoughness: .6, sheenColor: '#ffd8c6', envMapIntensity: .45 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const ball = r => new THREE.SphereGeometry(r, 40, 28), group = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };
const rod = (r, h, bevel = .012) => new THREE.LatheGeometry([[.0001, -h / 2], [r - bevel, -h / 2], [r, -h / 2 + bevel], [r, h / 2 - bevel], [r - bevel, h / 2], [.0001, h / 2]].map(p => new THREE.Vector2(...p)), 40);
const between = (a, b, r, m) => { const o = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 24), m); o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return o; };
/* A solid drawn through rings, from bottom to top: [height, half width, half depth, x, z]. n makes the ring rounder (2) or squarer (4). */
function loft(rings, m, n = 2.6, around = 48) {
  const pos = [], idx = [], P = rings.length, path = [...Array(5).keys()].map(k => new THREE.CatmullRomCurve3(rings.map((q, i) => V(i, q[k] || 0, 0)), false, 'centripetal')), rows = (P - 1) * 8;
  for (let j = 0; j <= rows; j++) { const [y, w, d, x, z] = path.map(c => c.getPoint(j / rows).y); for (let i = 0; i <= around; i++) { const a = i / around * TAU, c = cos(a), s = sin(a), f = p => Math.sign(p) * abs(p) ** (2 / n); pos.push(x + w * f(c), y, z + d * f(s)); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) { const a = j * (around + 1) + i, b = a + around + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= rows; j++) { const a = j * (around + 1), b = a + around, v = V().fromBufferAttribute(N, a).add(V().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, ...v); N.setXYZ(b, ...v); }   // no seam
  return mesh(g, m);
}
const cap = (y0, y1, w, d, w1 = w, d1 = d, x = 0, z = 0, e = .035) => [[y0, .001, .001, x, z], [y0 + .001, w - e, d - e, x, z], [y0 + e * .4, w - e * .25, d - e * .25, x, z], [y0 + e, w, d, x, z], [y1 - e, w1, d1, x, z], [y1 - e * .4, w1 - e * .25, d1 - e * .25, x, z], [y1 - .001, w1 - e, d1 - e, x, z], [y1, .001, .001, x, z]];   // rings of a block with soft edges

/* ---------- The models. Each returns its group and what moves: t is the time, on goes from 0 to 1 when its cell is open ---------- */
function molecule() {                                                // cyclohexanol: a ring of six carbons in the shape of a chair, their hydrogens and one OH
  const g = new THREE.Group(), C = [], bits = [], k = .40, at = (r, a, z) => V(r * cos(a), r * sin(a), z).multiplyScalar(k);
  const atom = (p, r, m) => { const b = mesh(ball(r), m, ...p); g.add(b); bits.push(b); return p; };
  for (let i = 0; i < 6; i++) C.push(atom(at(1.44, i * PI / 3, i % 2 ? .25 : -.25), .172, ATOM.C));
  C.forEach((c, i) => {
    const up = i % 2 ? 1 : -1, a = i * PI / 3; g.add(between(c, C[(i + 1) % 6], .068, ATOM.bond));
    const axial = at(1.44, a, up * 1.36); atom(axial, .112, ATOM.H); g.add(between(c, axial, .055, ATOM.bond));
    if (i) { const side = at(2.47, a, -up * .12); atom(side, .112, ATOM.H); g.add(between(c, side, .055, ATOM.bond)); }
    else { const o = at(2.86, 0, .22), h = at(3.2, -.27, .1); atom(o, .16, ATOM.O); atom(h, .112, ATOM.H); g.add(between(c, o, .06, ATOM.bond), between(o, h, .055, ATOM.bond)); }
  });
  g.position.x = -.06; g.rotation.set(-.5, .35, .25); g.scale.setScalar(.80);
  return { g: group(g), move(t, on) { bits.forEach((b, i) => b.scale.setScalar(1 + (.02 + .06 * on) * sin(t * 2.2 - i * .6))); g.rotation.z = .25 + t * (.1); } };
}
function hand() {                                                    // a robotic hand: plates over a dark inside, with an axle in every joint
  const g = new THREE.Group(), fingers = [], { plate: PALE, shell: LILAC, joint: MID, core: DARK } = ROBOT;
  const axle = (r, w, x = 0, y = 0, z = 0) => { const a = group(mesh(rod(r, w), MID), mesh(rod(r * .55, w + .022, .005), PALE), mesh(rod(r * .24, w + .032, .004), DARK)); a.rotation.z = PI / 2; a.position.set(x, y, z); return a; };
  // Forearm and wrist
  g.add(loft(cap(-1.42, -.80, .265, .235, .2, .175, 0, 0, .02), LILAC, 2), loft(cap(-1.45, -1.39, .275, .245, .275, .245, 0, 0, .02), PALE, 2), loft(cap(-.79, -.70, .205, .18, .2, .175, 0, 0, .02), PALE, 2), loft(cap(-.72, -.58, .15, .13), DARK, 2), loft(cap(-.675, -.6, .19, .165, .185, .16, 0, 0, .02), LILAC, 2));
  // Palm: the inside, a front plate, a back plate and the row under the fingers
  g.add(loft([[-.6, .001, .001], [-.6, .12, .09], [-.45, .2, .11], [-.15, .30, .115], [.12, .335, .11], [.2, .3, .09], [.2, .001, .001]], DARK, 2.8));
  const front = [[-.5, .001, .001, .07, .085], [-.5, .1, .03, .07, .085], [-.44, .15, .055, .075, .085], [-.2, .215, .075, .11, .085], [.05, .235, .075, .125, .08], [.115, .215, .055, .125, .08], [.13, .001, .001, .125, .08]];
  g.add(loft(front, PALE, 3), loft([[-.54, .001, .001, 0, -.08], [-.53, .12, .05, 0, -.08], [-.2, .32, .075, .02, -.085], [.08, .355, .075, 0, -.08], [.14, .32, .05, 0, -.08], [.15, .001, .001, 0, -.08]], LILAC, 3));
  const wheel = group(mesh(rod(.115, .07), MID), mesh(rod(.072, .1), PALE), mesh(rod(.03, .115), DARK)); wheel.rotation.x = PI / 2; wheel.position.set(-.2, -.08, .1); g.add(wheel);
  for (const [x, y] of [[-.1, -.32], [-.04, -.24], [-.14, -.22]]) g.add(between(V(x, y, .1), V(x - .1, y + .16, .1), .022, MID));
  for (const [x, y] of [[.27, .02], [.0, .02], [.06, -.42]]) { const s = mesh(rod(.02, .02, .004), MID, x, y, .152); s.rotation.x = PI / 2; g.add(s); }
  // A finger: each part has a plate, two cheeks around the axle and a dark core
  const finger = (sizes, w, tipLong) => {
    const base = new THREE.Group(), bends = []; let at = base;
    sizes.forEach((l, i) => {
      const k = w * (1 - i * .07), b = new THREE.Group(), tip = i === sizes.length - 1; if (i) b.position.y = sizes[i - 1]; at.add(b); bends.push(b); at = b;
      b.add(axle(k * .62, k * 1.75), mesh(new THREE.CylinderGeometry(k * .5, k * .5, l, 20), DARK, 0, l / 2, 0));
      if (tip) b.add(loft([[k * .5, .001, .001], [k * .5, k * .8, k * .74], [k * .8, k * .94, k * .86], [l * .55, k * .93, k * .84], [l * .85, k * .72, k * .66], [l * .98, k * .42, k * .4], [l * 1.04, .001, .001]], PALE, 2.2));
      else b.add(loft(cap(k * .55, l - k * .62, k * .96, k * .86, k * .88, k * .8, 0, 0, .018), LILAC, 2.8), loft(cap(k * .9, l - k * 1.05, k * .62, k * .3, k * .56, k * .26, 0, k * .72, .012), PALE, 3));
      if (!tip) for (const s of [-1, 1]) b.add(loft(cap(l - k * 1.25, l + k * .3, k * .13, k * .42, k * .13, k * .42, s * k * .78, 0, .01), LILAC, 2.6));
    });
    return { base, bends };
  };
  [[-.265, .13, [.33, .27, .25], .13], [-.09, .17, [.37, .3, .26], .03], [.09, .155, [.34, .28, .25], -.06], [.262, .09, [.27, .22, .22], -.17]].forEach(([x, y, l, a], i) => {
    const f = finger(l, .082); f.base.position.set(x, y + .1, .01); f.base.rotation.z = a; f.d = i * .35; g.add(f.base, loft(cap(y - .03, y + .075, .083, .105, .08, .1, x, .01, .02), i % 2 ? LILAC : PALE, 3.4)); fingers.push(f);
  });
  const thumb = finger([.33, .27], .09); thumb.base.position.set(-.36, -.2, .1); thumb.base.rotation.set(.12, .5, .55);
  const root = loft([[-.02, .001, .001], [-.02, .06, .05], [.06, .12, .085], [.24, .125, .085], [.33, .08, .06], [.34, .001, .001]], PALE, 2.8); root.position.set(-.14, -.46, .08); root.rotation.set(.1, .4, .82); g.add(thumb.base, root);
  g.position.set(.03, .16, 0); g.scale.setScalar(.90);
  return { g: group(g), turn: .1, move(t, on) {
    fingers.forEach(f => { const c = soft(-.3, 1, sin(t * (1 + on * .5) - f.d)) * (.14 + .6 * on) + .1; f.bends.forEach((b, i) => { b.rotation.x = c * [.7, 1, .8][i]; }); });
    const c = soft(-.3, 1, sin(t * (1 + on * .5) - 1.5)) * (.1 + .4 * on); thumb.bends[0].rotation.x = c * .5; thumb.bends[1].rotation.set(c * .4, 0, -.45 - c * .4); wheel.rotation.y = c * 2;
  } };
}
function flasks() {                                                  // three conical flasks, a large, a medium and a small one
  const outer = [[0, -.93], [.60, -.93], [.755, -.89], [.815, -.78], [.78, -.62], [.31, .34], [.265, .48], [.265, .90], [.30, .925], [.30, .965], [.265, .985], [.225, .965], [.215, .9]];
  const smooth = new THREE.SplineCurve(outer.slice(1).map(p => new THREE.Vector2(...p))).getPoints(110), profile = [new THREE.Vector2(.001, -.93), ...smooth], glassShape = new THREE.LatheGeometry(profile, 72);
  const radius = y => { for (let i = 1; i < smooth.length; i++) if (smooth[i].y >= y && smooth[i].y > -.78) { const a = smooth[i - 1], b = smooth[i]; return mix(a.x, b.x, clamp((y - a.y) / (b.y - a.y || 1))); } return .25; };
  const glass = (side, o) => new THREE.MeshPhysicalMaterial({ color: '#f4f9ff', transparent: true, opacity: o, roughness: .08, clearcoat: 1, envMapIntensity: 1.2, side, depthWrite: false }), inner = glass(THREE.BackSide, .14), shell = glass(THREE.FrontSide, .2);
  const outline = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.1);gl_FragColor=vec4(.94,.98,1.,f*.85);}' });   // the edge of the glass is brighter
  const N = 48, WALL = 18, TOP = 9, low = -.89, bottom = y => y < -.76 ? mix(.58, .785, Math.sqrt(clamp((y - low) / .13))) : radius(y) - .035;
  const one = (level, tone, order, phase) => {
    const pos = new Float32Array((N + 1) * (WALL + TOP + 1) * 3), idx = [], geo = new THREE.BufferGeometry();
    for (let j = 0; j < WALL + TOP; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const parts = [mesh(glassShape, inner), mesh(geo, clay(tone, { side: THREE.DoubleSide, roughness: .25, emissive: tone, emissiveIntensity: .24 })), mesh(glassShape, shell), mesh(glassShape, outline)];
    parts.forEach((p, i) => { p.renderOrder = order + i; p.castShadow = i === 1; p.receiveShadow = false; });
    const wave = (x, z, t, on) => level + (.05 + .12 * on) * x * sin(t * 2.1 + phase) * 1.6 + (.05 + .08 * on) * z * cos(t * 1.7 + phase) + (.010 + .012 * on) * sin(x * 9 + t * 4);
    return { g: group(...parts), move(t, on) {
      let k = 0; const put = (x, y, z) => { pos[k++] = x; pos[k++] = y; pos[k++] = z; }, r0 = radius(level) - .035;
      for (let j = 0; j <= WALL + TOP; j++) for (let i = 0; i <= N; i++) {
        const a = i / N * TAU, c = cos(a), s = sin(a), h = wave(c * r0, s * r0, t, on);
        if (j <= WALL) { const y = mix(low, h, (j / WALL) ** 1.25), r = bottom(y); put(c * r, y, s * r); } else { const q = 1 - (j - WALL) / TOP, r = bottom(h) * q; put(c * r, wave(c * r, s * r, t, on), s * r); }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    } };
  };
  const big = one(-.12, '#14c8bd', 0, 0), middle = one(-.3, '#ffb320', 20, 1.4), small = one(-.22, '#ff3fa2', 10, 2.6), floor = -.86;
  [[big, 1, -.22, -.42], [middle, .74, .02, .5], [small, .6, .68, -.05]].forEach(([f, k, x, z]) => { f.g.scale.setScalar(k * .92); f.g.position.set(x, floor + .93 * k * .92, z); });
  const all = [big, middle, small], g = group(...all.map(f => f.g));
  return { g: group(g), tilt: .16, swing: .8, move(t, on) { all.forEach(f => f.move(t, on)); } };
}
function care() {                                                    // a hand that holds a heart
  const raw = Uint8Array.from(atob(DATA), c => c.charCodeAt(0)).buffer, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(raw, 0, POINTS * 3), v => v / 20000), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw, POINTS * 6), 1)); g.computeVertexNormals();
  // The heart: a ball pressed into shape, soft and full on every side
  const h = new THREE.SphereGeometry(1, 128, 96), p = h.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.sqrt(x * x + .0025); p.setXYZ(i, x * (1 + .16 * soft(-.4, .7, y)) * (1 - .1 * soft(0, 1, -y)), y * .92 + a * .82 - .42 - .12 * soft(.5, 1, -y), z * .62 * (1 - .22 * soft(0, 1, -y))); }
  h.computeVertexNormals();
  { // reds that differ a little: brighter at the top where the vessels leave, darker towards the tip, a darker groove down the front
    const col = [], top = new THREE.Color('#c2303c'), body = new THREE.Color('#9c1426'), tip = new THREE.Color('#6e0c1a'), groove = new THREE.Color('#5e0a17'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); c.copy(body).lerp(top, soft(.25, .75, y)).lerp(tip, soft(-.1, -.9, y)).lerp(groove, .55 * exp(-(((x + .28 * y + .05) / .07) ** 2)) * soft(0, .2, z) * soft(.6, .1, y)); col.push(c.r, c.g, c.b); }
    h.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  }
  const heart = mesh(h, clay('#ffffff', { vertexColors: true, roughness: .4, clearcoat: .45, clearcoatRoughness: .32, emissive: '#5a0010', emissiveIntensity: .18 })), hold = group(heart); hold.position.set(.03, .1, .46); hold.rotation.set(-.12, 0, -.16);
  const all = group(mesh(g, SKIN), hold); all.scale.setScalar(.90); all.position.y = .02;
  return { g: group(all), turn: -.12, tilt: .08, swing: .8, move(t, on) { const x = t * .9 % 1, b = exp(-(((x - .12) / .06) ** 2)) + .6 * exp(-(((x - .34) / .07) ** 2)); heart.scale.setScalar(.49 * (1 + (.02 + .05 * on) * b)); hold.position.z = .46 + .05 * on; } };
}
function leaves() {                                                  // a young plant with thick leaves, folded along the middle, with raised veins
  const A = 72, S = 110;
  const VEIN = new THREE.Color('#c4e59a'), c = new THREE.Color();
  const leaf = (len, wide, bend, m) => {
    const pos = [], idx = [], col = [], green = m.color.clone(); m.color.set('#ffffff'); m.vertexColors = true;
    for (let j = 0; j <= S; j++) for (let i = 0; i <= A; i++) {
      const s = j / S, a = i / A * TAU, v = cos(a), up = sin(a), rib = abs(v), end = min(1, sin(PI * s) * 3.2), w = wide * sin(PI * s ** .78) ** .82 * (1 - .1 * s) * (1 + .018 * sin(s * 44));
      const q = (s * 7.5 - rib * 1.9 + 20) % 1, side = exp(-(((q - .5) / .13) ** 2)) * soft(.04, .16, rib) * soft(1, .7, rib), mid = exp(-((v / .085) ** 2));
      const z = rib ** 1.25 * w * .5 + up * (.052 * (1 - rib ** 3 * .55)) * end + (up > 0 ? 1 : -.8) * (.030 * mid + .020 * side) * end - bend * s * s;
      pos.push(v * w, s * len - .2 * bend * s * s, z);
      c.copy(green).lerp(VEIN, clamp(mid * .9 + side * .55) * end).multiplyScalar(up > 0 ? 1 : .82); col.push(c.r, c.g, c.b);   // lighter veins, the underside a little darker
    }
    for (let j = 0; j < S; j++) for (let i = 0; i < A; i++) { const p = j * (A + 1) + i, q = p + A + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, m);
  };
  const tone = c => clay(c, { side: THREE.DoubleSide, roughness: .5, clearcoat: .3, emissive: c, emissiveIntensity: .05 }), STEM = clay('#4f7d2f', { roughness: .55, clearcoat: .2 });
  const line = new THREE.CatmullRomCurve3([V(.1, -1.06, 0), V(.03, -.72, .04), V(-.02, -.36, .02), V(.0, .02, -.02)]), tube = new THREE.TubeGeometry(line, 60, .062, 20), g = group(mesh(tube, STEM), mesh(ball(.063), STEM, .1, -1.06, 0));
  const parts = [[1.12, .40, .22, '#3f9a3a', 0, -.03, -.02, [.1, .1, .1]], [1.0, .37, .3, '#4caa42', -.02, -.3, .04, [.25, .3, .98]], [.92, .35, .28, '#358a35', .0, -.46, .05, [.25, -.3, -1.02]]].map(([l, w, b, c, x, y, z, r], i) => { const o = group(leaf(l, w, b, tone(c))); o.position.set(x, y, z); g.add(o); return [o, r, i]; });
  g.position.set(-.01, .02, 0); g.scale.setScalar(.95);
  return { g: group(g), tilt: .12, swing: .7, move(t, on) { const k = .04 + .07 * on; parts.forEach(([o, r, i]) => o.rotation.set(r[0] + k * sin(t * 1.3 + i), r[1], r[2] + k * sin(t * 1.1 + i * 2))); g.rotation.z = k * .4 * sin(t * .9); } };
}


export function startFields(s) {
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setSize(SIZE, SIZE, false); gl.setClearColor(0, 0); gl.toneMapping = THREE.LinearToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .1, 20); camera.position.z = 6.1;

  /* ---------- Light: a studio of glowing panels for the reflections, and one lamp for the shadows ---------- */
  {
    const room = new THREE.Scene(), panel = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    room.add(new THREE.Mesh(new THREE.SphereGeometry(12), new THREE.MeshBasicMaterial({ color: '#2b2d36', side: THREE.BackSide })));
    panel('#ffffff', 9, 4, 3, -4, 6, 5); panel('#fff2e8', 4, 1.2, 6, 7, 1, 3); panel('#e8f0ff', 4, 3, 5, -7, -1, -3); panel('#d9e2f2', 5, 5, 3, 4, -5, -3);   // neutral, so the colours stay true
    const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(room, .02).texture; p.dispose();
    const sun = new THREE.DirectionalLight('#fdf6ff', 2.1); sun.position.set(-2.2, 3.6, 3.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.radius = 6; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    Object.assign(sun.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1, far: 9 });
    const back = new THREE.DirectionalLight('#eef3ff', 2.6); back.position.set(2.5, -.5, -3);   // a white rim, so dark figures keep their outline on the purple page
    const rim = new THREE.DirectionalLight('#ffffff', 1.4); rim.position.set(-2.8, 2.2, -2.6); scene.add(sun, back, rim, new THREE.HemisphereLight('#ffffff', '#3a3340', .35));
  }

  /* ---------- One canvas for each cell ---------- */
  const cells = [...document.querySelectorAll('.field')], models = [molecule, hand, flasks, care, leaves];
  const views = cells.map((cell, i) => {
    const canvas = document.createElement('canvas'); canvas.className = 'solid'; canvas.setAttribute('aria-hidden', 'true'); cell.append(canvas);
    return { cell, canvas, ctx: canvas.getContext('2d'), make: models[i], on: 0, rx: 0, ry: 0, t: i * 1.7, seen: false };
  });
  const seen = s.observe(new IntersectionObserver(list => { list.forEach(e => { views.find(v => v.canvas === e.target).seen = e.isIntersecting; }); run(); }, { rootMargin: '80px' }));
  views.forEach(v => seen.observe(v.canvas));
  let mouse = null, last = 0, raf = 0;
  s.on(window, 'pointermove', e => { mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; }, { passive: true });

  function paint(v, dt) {
    const b = v.canvas.getBoundingClientRect(), px = Math.round(min(SIZE, b.width * min(devicePixelRatio || 1, 1.5))); if (!px) return;
    if (v.canvas.width !== px) v.canvas.width = v.canvas.height = px;
    const ease = 1 - exp(-dt * 5), open = v.cell.classList.contains('open') ? 1 : 0;
    v.on += (open - v.on) * (dt ? ease : 1); v.t += dt * (1 + v.on * .5);
    const far = (d, size) => d / Math.hypot(d, size), dx = mouse ? far(mouse[0] - b.x - b.width / 2, 260) : 0, dy = mouse ? far(mouse[1] - b.y - b.height / 2, 260) : 0, idle = mouse ? .25 : 1;
    v.ry += (dx * .95 - v.ry) * ease; v.rx += (dy * .6 - v.rx) * ease; v.idle = mix(v.idle ?? 1, idle, ease);                   // it turns and leans towards the mouse, wherever it is on the page
    v.pivot.rotation.set((v.m.tilt || .1) + v.rx, (v.m.turn || 0) + v.ry + sin(v.t * .55) * .42 * v.idle * (v.m.swing || 1), .05 * sin(v.t * .7 + 1)); v.pivot.position.set(v.ry * .10, .075 * sin(v.t * .95) - v.rx * .10, 0); v.pivot.scale.setScalar(.92 + .14 * v.on);
    v.m.move(v.t, v.on); v.pivot.visible = true; gl.setViewport(0, 0, px, px); gl.setScissor(0, 0, px, px); gl.setScissorTest(true); gl.render(scene, camera);   // only as large as the cell needs
    v.pivot.visible = false;
    v.ctx.clearRect(0, 0, px, px); v.ctx.drawImage(gl.domElement, 0, SIZE - px, px, px, 0, 0, px, px); v.cell.classList.add('in-3d');
  }
  // The models are built one after the other, each in a quiet moment, and drawn once before it is needed. So nothing stops while the page is scrolled.
  let compiling = null;                                          // Three.js checks the shaders while it compiles: the renderer is freed only after
  const quiet = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 700 }) : setTimeout(r, 60));
  (async () => {
    for (const v of views) {
      await quiet(); if (!s.alive) return; const m = v.make(); v.pivot = group(m.g); v.pivot.visible = false;
      await quiet(); if (!s.alive) return; await (compiling = gl.compileAsync(v.pivot, camera, scene).catch(() => {}));
      await quiet(); if (!s.alive) return; scene.add(v.pivot); v.m = m; paint(v, 0); run();
    }
  })();

  // The open cell is drawn every time and the others take turns: as many as this computer can draw smoothly.
  let turn = 0, pace = .017, many = 1;
  function frame(now) {
    raf = 0; if (!s.alive) return; const dt = last ? min(.05, (now - last) / 1000) : 0; last = now; const list = views.filter(v => v.seen && v.m);
    if (!document.hidden && list.length) {
      if (dt) pace += (dt - pace) * .08; if (views.every(v => v.m)) many = pace < .021 ? min(5, many + .1) : pace > .028 ? max(1, many - .1) : many;
      const open = list.find(v => v.cell.classList.contains('open')), next = Array.from({ length: Math.floor(many) }, () => list[turn++ % list.length]);
      list.forEach(v => { v.wait = min(.2, (v.wait || 0) + dt); });
      for (const v of new Set([open, ...next])) if (v) { paint(v, v.wait); v.wait = 0; }
    }
    if (list.length && !calm) raf = requestAnimationFrame(frame); else if (list.length && turn < list.length * 2) raf = requestAnimationFrame(frame); else last = 0;
  }
  function run() { turn = 0; if (!raf) raf = requestAnimationFrame(frame); }
  s.on(window, 'resize', run);

  /* ---------- When the page closes: free the WebGL context and the shapes ---------- */
  s.add(() => {
    cancelAnimationFrame(raf);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    if (scene.environment) scene.environment.dispose();
    Promise.resolve(compiling).finally(() => { gl.dispose(); gl.forceContextLoss(); });
  });
}
