// The EMBS lab, modelled from scratch. Same placement as the reference picture, in metres.
// Origin: the near right corner of the island. x to the right, y up, -z towards the hoods.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Soft highlight curve inside every lit material, so the DNA keeps its exact colours.
THREE.ShaderChunk.tonemapping_fragment = /* glsl */`
{ vec3 k = gl_FragColor.rgb * 1.08; gl_FragColor.rgb = k * (1. + k * .12) / (1. + k * .42); }`;

export const PLACES = {
  dna: new THREE.Vector3(-0.2, 0.945, -0.27),       // hologram plate
  eye: new THREE.Vector3(-0.312, 1.288, -0.68),     // microscope eyepiece
  eyeDir: new THREE.Vector3(-0.64, 0.768, 0),
  tubes: new THREE.Vector3(-0.42, 0.9, -1.64), tubeGap: 0.072,
  screen: new THREE.Vector3(2.08, 1.08, -1.1),
  door: new THREE.Vector3(-2.275, 0, -5.7),
  portraits: [1.8, 1.29, .78, .78, 1.29, 1.8].map((y, i) => new THREE.Vector3(-2.275 + (i < 3 ? -.74 : .74), y, -5.668))
};

export function buildRoom({ mobile, stats, team, activities, eventShots, load }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#12061c');
  scene.fog = new THREE.Fog('#1a0a28', 5, 13);

  /* ---------- Materials ---------- */
  const std = (color, roughness = .5, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const lamp = (color, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), fog: false });
  const glass = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 n,v;void main(){vec3 N=normalize(n),V=normalize(v);float f=pow(1.-abs(dot(N,V)),2.2);
      float s=pow(max(dot(N,normalize(V+normalize(vec3(-.5,.9,.5)))),0.),70.)+.5*pow(max(dot(N,normalize(V+normalize(vec3(.9,.3,.2)))),0.),40.);
      vec3 c=mix(vec3(.30,.10,.34),vec3(.95,.62,1.),f)*(.10+f*.75)+vec3(1.,.9,1.)*s*.8;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`
  });
  // INSAT brick: one small picture of 4 x 12 bricks, some with rows of holes, repeated over the walls by their position in the room
  function brick() {
    const S = mobile ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), k = S / 1024;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    x.scale(k, k); x.fillStyle = '#94807f'; x.fillRect(0, 0, 1024, 1024);
    const H = 1024 / 12, W = 256;
    for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) {
      const X = i * W + (j % 2) * W / 2 + 5, Y = j * H + 5, w = W - 10, h = H - 10, l = 36 + rnd() * 12, holes = rnd() < .42, hue = 12 + rnd() * 9;
      const dots = []; for (let q = 0; q < 26; q++) dots.push([rnd() * w, rnd() * h, 6 + rnd() * 26, rnd()]);
      for (const o of X + w > 1024 ? [0, -1024] : [0]) {                          // a brick cut by the edge goes on at the other side
        x.save(); x.beginPath(); x.roundRect(X + o, Y, w, h, 5); x.clip(); x.fillStyle = `hsl(${hue} 50% ${l}%)`; x.fillRect(X + o, Y, w, h);
        for (const [a, b, z, t] of dots) { x.fillStyle = t < .5 ? '#5a160c1c' : '#ffb07a1a'; x.beginPath(); x.ellipse(X + o + a, Y + b, z, z * .4, 0, 0, 7); x.fill(); }
        x.fillStyle = '#ffd0a630'; x.fillRect(X + o, Y, w, 4); x.fillStyle = '#2a060650'; x.fillRect(X + o, Y + h - 6, w, 6);
        if (holes) for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) { x.fillStyle = '#3a0d0ae0'; x.beginPath(); x.roundRect(X + o + 20 + a * 27.5, Y + 14 + b * 19, 13, 10, 4); x.fill(); }
        x.restore();
      }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.MeshLambertMaterial(); m.userData.dim = new THREE.Color('#8a3a28');
    m.onBeforeCompile = p => {
      p.uniforms.bricks = { value: t };
      p.vertexShader = p.vertexShader.replace('void main() {', 'varying vec2 vBrick;\nvoid main() {\n vBrick = (abs(normal.x) > .5 ? position.zy : position.xy) / .98;');
      p.fragmentShader = p.fragmentShader.replace('void main() {', 'uniform sampler2D bricks;varying vec2 vBrick;\nvoid main() {').replace('#include <map_fragment>', 'diffuseColor.rgb *= texture2D(bricks, vBrick).rgb;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(.085, .05, .11);')   // the soft light of the room: this simple material has no reflections;
    };
    return m;
  }
  const M = {
    wall: brick(), ceil: std('#2a1540', .9), trim: std('#6b4690', .6),
    cab: std('#c6bcd2', .5), cabd: std('#ddd4e6', .45), top: std('#2f8ea6', .24), yellow: std('#ffb01f', .4, 0, { emissive: '#8a4a00', emissiveIntensity: .35 }), drape: std('#d8531c', .85, 0, { side: THREE.DoubleSide }),
    metal: std('#cdbbe4', .24, 1), steel: std('#8f7bab', .38, .9), seat: std('#d67ad8', .42), shell: std('#7c57a4', .4), blk: std('#1b0c28', .4),
    bottle: std('#5e2412', .12, .1), cap: std('#f0d9f4', .4), paper: std('#f6eefc', .7), scope: std('#efe6fa', .22), rubber: std('#2a143c', .7),
    pink: std('#e06fe0', .15, 0, { emissive: '#c43cc8', emissiveIntensity: .75 }), blue: std('#1f7dff', .15, 0, { emissive: '#0f5cf0', emissiveIntensity: .75 }), violet: std('#8a4fe0', .15, 0, { emissive: '#6a2fd0', emissiveIntensity: .8 }),
    gold: std('#ffd9a0', .2, 1, { emissive: '#7a3a2a', emissiveIntensity: .35 }), strip: lamp('#ff8cf4', 2.3), stripW: lamp('#e9c8ff', 1.9), glass
  };

  /* ---------- Everything that never moves is merged into one mesh per material ---------- */
  const bucket = {}, stack = [new THREE.Matrix4()], tmp = new THREE.Object3D();
  function add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix();
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(tmp.matrix).applyMatrix4(stack[stack.length - 1]);
    (bucket[mat] ||= []).push(g);
  }
  function at(x, y, z, ry, fn) {
    tmp.position.set(x, y, z); tmp.rotation.set(0, ry, 0); tmp.updateMatrix();
    stack.push(stack[stack.length - 1].clone().multiply(tmp.matrix)); fn(); stack.pop();
  }
  // Box given by its edges, which is how the picture was measured.
  const box = (mat, x0, x1, y0, y1, z0, z1, r = .008) => {
    const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
    add(mat, r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  };
  const cyl = (mat, r0, r1, h, x, y, z, seg = 20, rx = 0, rz = 0) => add(mat, new THREE.CylinderGeometry(r1, r0, h, seg), x, y, z, rx, 0, rz);
  const lathe = (mat, pts, x, y, z, seg = 22) => add(mat, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), x, y, z);
  const pipe = (mat, pts, r, seg = 28, rs = 10) => add(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), seg, r, rs));
  const handleX = (x, y, z, w = .12) => { pipe('metal', [[x, y, z - w / 2], [x + .028, y, z - w / 2 + .006], [x + .028, y, z + w / 2 - .006], [x, y, z + w / 2]], .005, 16, 6); };
  const handleZ = (x, y, z, w = .12) => { pipe('metal', [[x - w / 2, y, z], [x - w / 2 + .006, y, z + .028], [x + w / 2 - .006, y, z + .028], [x + w / 2, y, z]], .005, 16, 6); };

  /* ---------- Glassware ---------- */
  const flask = (x, y, z, s = 1, liquid) => {        // Erlenmeyer
    lathe('glass', [[0, 0], [.045, 0], [.05, .006], [.047, .016], [.016, .1], [.014, .14], [.019, .145]].map(p => [p[0] * s, p[1] * s]), x, y, z);
    if (liquid) lathe(liquid, [[0, .003], [.044, .004], [.045, .014], [.029, .06], [0, .06]].map(p => [p[0] * s, p[1] * s]), x, y, z);
  };
  const round = (x, y, z, s = 1, liquid) => {        // round bottom with a long neck
    const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * 2.75; p.push([Math.cos(a) * .045, .045 + Math.sin(a) * .045]); }
    p.push([.012, .1], [.012, .19], [.017, .194]);
    lathe('glass', p.map(q => [Math.max(0, q[0]) * s, q[1] * s]), x, y, z);
    if (liquid) add(liquid, new THREE.SphereGeometry(.04 * s, 18, 10, 0, 6.3, 1.45, 1.7), x, y + .046 * s, z);
  };
  const beaker = (x, y, z, s = 1, liquid) => {
    lathe('glass', [[0, 0], [.034, 0], [.036, .004], [.036, .085], [.04, .09]].map(p => [p[0] * s, p[1] * s]), x, y, z);
    if (liquid) cyl(liquid, .033 * s, .033 * s, .045 * s, x, y + .026 * s, z);
  };
  const bottle = (x, y, z, s = 1) => {
    lathe('bottle', [[0, 0], [.036, 0], [.04, .005], [.04, .082], [.034, .098], [.016, .108], [.016, .122]].map(p => [p[0] * s, p[1] * s]), x, y, z);
    cyl('cap', .02 * s, .02 * s, .024 * s, x, y + .132 * s, z);
    cyl('paper', .0405 * s, .0405 * s, .04 * s, x, y + .045 * s, z);
  };
  /* ---------- What every INSAT lab has ---------- */
  const burette = (x, y, z, ry = 0) => at(x, y, z, ry, () => {    // blue liquid in a long glass tube, held by a clamp
    box('metal', -.05, .09, 0, .012, -.06, .06, 0); cyl('metal', .005, .005, .66, -.02, .335, 0, 10);
    for (const h of [.33, .55]) { box('steel', -.03, .068, h - .006, h + .006, -.005, .005, 0); box('blk', -.032, -.008, h - .013, h + .013, -.012, .012, 0); cyl('blk', .0125, .0125, .016, .07, h, 0, 8); }
    cyl('glass', .0085, .0085, .46, .07, .43, 0, 8); cyl('blue', .0068, .0068, .36, .07, .385, 0, 8); cyl('glass', .002, .004, .05, .07, .165, 0, 8);
    cyl('blue', .005, .005, .035, .07, .197, 0, 10, Math.PI / 2); lathe('glass', [[0, 0], [.034, 0], [.038, .005], [.014, .075], [.013, .1], [.017, .104]], .07, .012, 0); cyl('blue', .03, .024, .02, .07, .026, 0, 16);
  });
  const wash = (x, y, z, s = 1, ry = 0) => at(x, y, z, ry, () => {  // wash bottle with a yellow spout
    lathe('cap', [[0, 0], [.032, 0], [.036, .005], [.036, .1], [.028, .122], [.015, .132], [0, .132]].map(p => [p[0] * s, p[1] * s]), 0, 0, 0);
    cyl('yellow', .017 * s, .017 * s, .024 * s, 0, .142 * s, 0); pipe('yellow', [[0, .15, 0], [0, .185, 0], [-.02, .2, 0], [-.055, .188, 0], [-.08, .172, 0]].map(p => p.map(q => q * s)), .0035 * s, 20, 6);
  });
  const gasTap = (x, y, z) => at(x, y, z, 0, () => {
    cyl('blk', .024, .02, .012, 0, .006, 0); cyl('blk', .011, .011, .07, 0, .045, 0, 8); box('blk', -.012, .012, .066, .088, -.03, .03, 0);
    for (const q of [-1, 1]) { cyl('blk', .006, .004, .05, -.032, .076, q * .022, 10, 0, Math.PI / 2); box('yellow', -.012, .012, .09, .112, q * .02 - .009, q * .02 + .009, 0); }
  });
  const socket = (x, y, z, s) => {                                   // s: which side it looks to
    box('cap', x, x + s * .008, y - .038, y + .038, z - .038, z + .038, .003); cyl('cabd', .026, .026, .004, x + s * .009, y, z, 22, 0, Math.PI / 2);
    for (const q of [-1, 1]) cyl('blk', .0035, .0035, .003, x + s * .0115, y, z + q * .0095, 8, 0, Math.PI / 2);
  };
  const miniRack = (x, y, z, ry, n = 6) => at(x, y, z, ry, () => {
    const L = n * .036; box('steel', -L / 2, L / 2, .0, .008, -.035, .035, .002); box('steel', -L / 2, L / 2, .062, .067, -.035, .035, .002);
    for (const s of [-1, 1]) box('steel', s * L / 2 - .003, s * L / 2 + .003, 0, .068, -.035, .035, .002);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const X = (i - (n - 1) / 2) * .034;
      cyl('glass', .009, .009, .1, X, .062, s * .016, 10); if ((i + (s > 0)) % 3) cyl((i % 2) ? 'pink' : 'violet', .0075, .0075, .04, X, .034, s * .016, 10);
    }
  });

  /* ---------- Shell of the room ---------- */
  const X0 = -3.5, X1 = 2.6, Z0 = -5.7, Z1 = 2.9, TOP = 2.95, D = PLACES.door.x, DW = .425, DH = 2.08;
  const plane = (mat, w, h, x, y, z, rx, ry) => add(mat, new THREE.PlaneGeometry(w, h), x, y, z, rx, ry, 0);
  plane('ceil', X1 - X0, Z1 - Z0, (X0 + X1) / 2, TOP, (Z0 + Z1) / 2, Math.PI / 2, 0);
  plane('wall', Z1 - Z0, TOP, X0, TOP / 2, (Z0 + Z1) / 2, 0, Math.PI / 2);
  plane('wall', Z1 - Z0, TOP, X1, TOP / 2, (Z0 + Z1) / 2, 0, -Math.PI / 2);
  plane('wall', X1 - X0, TOP, (X0 + X1) / 2, TOP / 2, Z1, 0, Math.PI);
  box('wall', X0, D - DW, 0, TOP, Z0 - .12, Z0, 0); box('wall', D + DW, X1, 0, TOP, Z0 - .12, Z0, 0); box('wall', D - DW, D + DW, DH + .03, TOP, Z0 - .12, Z0, 0);
  { // the door frame: one piece that covers the edges of the wall. Two surfaces in the same place would flicker when the camera moves.
    const a = DW - .03, b = DW + .03, f = new THREE.Shape([[-b, 0], [-a, 0], [-a, DH], [a, DH], [a, 0], [b, 0], [b, DH + .06], [-b, DH + .06]].map(q => new THREE.Vector2(...q)));
    add('trim', new THREE.ExtrudeGeometry(f, { depth: .144, bevelEnabled: true, bevelSize: .008, bevelOffset: -.008, bevelThickness: .008, bevelSegments: 2 }), D, 0, Z0 - .122);
  }
  for (const s of [-1, 1]) box('strip', D + s * (DW + .045) - .006, D + s * (DW + .045) + .006, .02, DH + .06, Z0, Z0 + .015, 0);
  box('strip', D - DW - .05, D + DW + .05, DH + .065, DH + .077, Z0, Z0 + .015, 0);
  box('trim', X0, X0 + .015, 0, .1, Z1, Z0); box('trim', X1 - .015, X1, 0, .1, Z1, Z0); box('trim', D + DW + .05, X1, 0, .1, Z0, Z0 + .015);
  // Light lines on the ceiling and walls: the pink mood of the room
  for (const x of [-2.35, .35]) { box('blk', x - .05, x + .05, TOP - .06, TOP, -5.2, 2.2, 0); box('stripW', x - .025, x + .025, TOP - .068, TOP - .06, -5.1, 2.1, 0); }
  box('strip', X0, X0 + .012, 2.3, 2.318, Z0, Z1, 0); box('strip', X1 - .012, X1, 2.3, 2.318, Z0, Z1, 0);
  box('trim', 1.33, 1.67, 1.15, 1.55, Z0, Z0 + .07); box('metal', 1.37, 1.39, 1.32, 1.38, Z0 + .07, Z0 + .085, .003);   // electric box

  /* ---------- Island ---------- */
  const IW = -1.4, IL = -1.98;
  { // worktop with a real hole for the sink
    const s = new THREE.Shape(); const r = .04, a = IW, b = 0, c = 0, d = -IL;
    s.moveTo(a + r, c); s.lineTo(b - r, c); s.quadraticCurveTo(b, c, b, c + r); s.lineTo(b, d - r); s.quadraticCurveTo(b, d, b - r, d); s.lineTo(a + r, d); s.quadraticCurveTo(a, d, a, d - r); s.lineTo(a, c + r); s.quadraticCurveTo(a, c, a + r, c);
    const h = new THREE.Path(); h.moveTo(-.98, .2); h.lineTo(-.98, .5); h.lineTo(-.47, .5); h.lineTo(-.47, .2); h.closePath(); s.holes.push(h);
    add('top', new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 2, curveSegments: 6 }), 0, .86, 0, -Math.PI / 2);
  }
  { // the sink: one smooth basin, shaded by hand. No real shadows on it: on such steep walls they draw stripes that crawl when the camera moves.
    const [a, b, c, d, lo, hi] = [-.982, -.468, -.502, -.198, .71, .9], pos = [], col = [], idx = [];
    const face = (pts, shades) => { const n = pos.length / 3; pts.forEach(p => pos.push(...p)); shades.forEach(s => col.push(s, s, s)); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    face([[a, lo, d], [b, lo, d], [b, lo, c], [a, lo, c]], [.5, .42, .5, .58]);
    face([[a, lo, c], [b, lo, c], [b, hi, c], [a, hi, c]], [.4, .34, .72, .8]); face([[b, lo, d], [a, lo, d], [a, hi, d], [b, hi, d]], [.26, .26, .4, .4]);
    face([[a, lo, d], [a, lo, c], [a, hi, c], [a, hi, d]], [.32, .4, .7, .6]); face([[b, lo, c], [b, lo, d], [b, hi, d], [b, hi, c]], [.26, .26, .42, .46]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const basin = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#6d47a0', vertexColors: true })); basin.name = 'basin'; scene.add(basin);
    const s = new THREE.Shape([[-1.004, .176], [-.446, .176], [-.446, .524], [-1.004, .524]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[-.98, .2], [-.98, .5], [-.47, .5], [-.47, .2]].map(p => new THREE.Vector2(...p))));
    add('steel', new THREE.ExtrudeGeometry(s, { depth: .005, bevelEnabled: false }), 0, .9, 0, -Math.PI / 2);
  }
  cyl('metal', .02, .02, .006, -.72, .712, -.35);
  box('cab', IW + .04, -.04, .13, .69, -.78, -.03, 0); for (const [a, b, c, d] of [[IW + .04, -1, -.78, -.03], [-.45, -.04, -.78, -.03], [-1, -.45, -.18, -.03], [-1, -.45, -.78, -.52]]) box('cab', a, b, .69, .855, c, d, 0);   // hollow around the basin
  box('cabd', IW + .06, -.735, .16, .835, -.03, -.014); box('cabd', -.715, -.06, .16, .835, -.03, -.014);
  handleZ(-.87, .7, -.014); handleZ(-.58, .7, -.014);
  box('cab', IW + .04, -.04, .13, .855, IL + .03, -1.42); for (let i = 0; i < 3; i++) { box('cabd', -.04, -.024, .15 + i * .235, .37 + i * .235, IL + .05, -1.44); handleX(-.024, .3 + i * .235, -1.69, .16); }
  box('cab', IW + .04, IW + .06, .13, .855, IL + .03, -.05); box('strip', -.05, -.042, .84, .852, -1.4, -.8, 0);
  for (const x of [IW + .08, -.08]) { box('steel', x - .03, x + .03, .06, .1, IL + .05, -.05); for (const z of [IL + .1, -.1]) cyl('blk', .03, .03, .06, x, .03, z, 14); }
  box('steel', IW + .08, -.08, .2, .23, -1.42, -1.39);
  // tap
  cyl('metal', .022, .022, .03, -.74, .915, -.55); pipe('metal', [[-.74, .92, -.55], [-.74, 1.14, -.55], [-.74, 1.21, -.51], [-.74, 1.215, -.44], [-.74, 1.17, -.4], [-.74, 1.13, -.395]], .0095, 40, 10);
  pipe('metal', [[-.86, .975, -.55], [-.74, .975, -.55], [-.62, .975, -.55]], .007, 8, 8); for (const x of [-.87, -.61]) { cyl('metal', .01, .01, .05, x, .985, -.55); cyl('metal', .02, .02, .008, x, 1.012, -.55); }
  // drying rack behind the sink
  box('cab', -.9, -.49, .9, 1.34, -.71, -.64); at(0, 0, 0, 0, () => { box('cabd', -.92, -.47, 1.3, 1.8, -.72, -.65); box('trim', -.94, -.45, 1.27, 1.3, -.73, -.56); });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const x = -.88 + c * .074, y = 1.36 + r * .095; add('rubber', new THREE.CylinderGeometry(.005, .006, .12, 8), x, y + .03, -.6, Math.PI / 2 - .5); }
  const hung = (x, y) => { tmp.rotation.set(0, 0, 0); const p = []; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * 2.7; p.push(new THREE.Vector2(Math.max(0, Math.cos(a) * .042), .042 + Math.sin(a) * .042)); } p.push(new THREE.Vector2(.012, .09), new THREE.Vector2(.012, .13)); const g = new THREE.LatheGeometry(p, 20); g.translate(0, -.13, 0); add('glass', g, x, y, -.59, -Math.PI / 2 - .5 + Math.PI, 0, 0); };
  hung(-.88, 1.7); hung(-.732, 1.61); hung(-.584, 1.72); hung(-.806, 1.5);
  // microscope
  at(-.2, .9, -.68, 0, () => {
    add('scope', new RoundedBoxGeometry(.21, .028, .13, 4, .013), .0, .014, 0); add('scope', new RoundedBoxGeometry(.06, .05, .1, 4, .015), -.065, .04, 0);
    pipe('scope', [[-.07, .04, 0], [-.098, .12, 0], [-.095, .2, 0], [-.05, .27, 0], [.0, .285, 0]], .021, 40, 14);
    add('blk', new RoundedBoxGeometry(.125, .012, .115, 3, .005), .025, .13, 0); add('steel', new RoundedBoxGeometry(.05, .02, .06, 3, .005), -.05, .125, 0); box('glass', -.01, .06, .136, .139, -.014, .014, .001);
    cyl('steel', .022, .017, .05, .025, .1, 0); cyl('stripW', .013, .013, .004, .025, .0305, 0); cyl('blk', .022, .02, .02, .025, .036, 0);
    add('scope', new RoundedBoxGeometry(.095, .055, .07, 4, .02), .01, .285, 0); cyl('steel', .03, .034, .022, .025, .25, 0);
    [[0, .055], [2.1, .04], [4.2, .034]].forEach(([a, h], i) => { const l = i ? .55 : 0; add(i ? 'blk' : 'metal', new THREE.CylinderGeometry(.011, .008, h, 14), .025 + Math.cos(a) * (i ? .024 : 0), .24 - h / 2, Math.sin(a) * (i ? .024 : 0), Math.sin(a) * l * -1, 0, Math.cos(a) * l); });
    const lean = Math.atan2(.64, .768);                       // eyepiece leans towards the shelves
    add('scope', new THREE.CylinderGeometry(.02, .024, .07, 22), -.043, .312, 0, 0, 0, lean); add('blk', new THREE.CylinderGeometry(.0235, .021, .065, 22), -.083, .361, 0, 0, 0, lean);
    add('metal', new THREE.TorusGeometry(.021, .0035, 8, 26), -.1045, .386, 0, Math.PI / 2, Math.PI / 2 * 0 + 0, 0);
    add('strip', new THREE.CircleGeometry(.0175, 24), -.1055, .3875, 0, -Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) { cyl('blk', .024, .024, .022, -.085, .085, s * .04, 20, Math.PI / 2); cyl('metal', .013, .013, .018, -.085, .085, s * .06, 18, Math.PI / 2); }
  });
  // notebook, bottle, flask
  at(-.36, .9, -1.2, .35, () => { box('shell', -.08, .08, 0, .022, -.11, .11); box('paper', -.075, .075, .022, .03, -.1, .1, .003); box('blk', -.06, .06, .03, .034, .02, .08, .003); });
  wash(-.88, .9, -1.28, 1); flask(-.74, .9, -1.27, .85, 'pink'); flask(-.2, .9, -1.72, .55, 'violet'); beaker(-1.12, .9, -1.55, 1, 'pink'); burette(-1.2, .9, -1.12); gasTap(-1.27, .9, -.82);
  // hologram plate
  cyl('blk', .078, .074, .018, PLACES.dna.x, .909, PLACES.dna.z, 44); cyl('metal', .07, .066, .008, PLACES.dna.x, .922, PLACES.dna.z, 44);
  add('strip', new THREE.TorusGeometry(.058, .003, 8, 56), PLACES.dna.x, .928, PLACES.dna.z, Math.PI / 2); add('strip', new THREE.TorusGeometry(.036, .0018, 8, 48), PLACES.dna.x, .928, PLACES.dna.z, Math.PI / 2);
  // rack for the four test tubes
  at(PLACES.tubes.x, PLACES.tubes.y, PLACES.tubes.z, 0, () => {
    const L = .165; box('shell', -.035, .035, 0, .014, -L, L, .004); for (const s of [-1, 1]) box('shell', -.032, .032, 0, .112, s * L - .005, s * L + .005, .003);
    for (const x of [-.026, .026]) for (const y of [.05, .108]) box('metal', x - .003, x + .003, y - .003, y + .003, -L, L, .002);
  });

  /* ---------- Second bench, with the white shelf unit and its power sockets above it ---------- */
  const DX0 = -1.36, DX1 = .05, DZ0 = -3.75, DZ1 = -2.03;
  box('top', DX0, DX1, .86, .9, DZ0, DZ1, .01); box('cab', DX0 + .05, -.02, .1, .86, DZ1 - .55, DZ1 - .03); box('cab', DX0 + .05, -.02, .1, .86, DZ0 + .03, DZ0 + .1); box('cab', DX0 + .05, DX0 + .1, .3, .86, DZ0 + .05, DZ1 - .1);
  for (let i = 0; i < 3; i++) { box('cabd', -.02, -.006, .14 + i * .24, .36 + i * .24, DZ1 - .53, DZ1 - .05); handleX(-.006, .29 + i * .24, DZ1 - .29, .16); }
  box('steel', DX0 + .05, .03, .03, .07, DZ0 + .04, DZ0 + .1);
  const SX0 = -.86, SX1 = -.56, SZ0 = -3.6, SZ1 = -2.06;
  for (const [a, b] of [[SZ1 - .05, SZ1], [SZ0, SZ0 + .05]]) box('cab', SX0, SX1, .9, 1.8, a, b); 
  for (const y of [1.24, 1.66]) { box('cab', SX0, SX1, y - .03, y, SZ0 + .05, SZ1 - .05); for (const x of [SX0 + .012, SX1 - .018]) box('strip', x, x + .006, y - .036, y - .03, SZ0 + .06, SZ1 - .06, 0); }
  box('cab', SX0 - .012, SX1 + .012, 1.66, 1.83, SZ0 - .01, SZ1 + .01);
  for (const z of [-3.42, -3.3, -2.62, -2.5, -2.24]) for (const s of [-1, 1]) socket(s < 0 ? SX0 - .012 : SX1 + .012, 1.745, z, s);
  bottle(-.66, 1.24, -2.25, 1.15); bottle(-.75, 1.24, -2.36, .9); beaker(-.66, 1.24, -2.42, .9); miniRack(-.62, 1.24, -2.545, Math.PI / 2, 5); flask(-.66, 1.24, -3.18, 1, 'violet'); flask(-.72, 1.24, -3.4, 1.2, 'pink');
  bottle(-.5, .9, -2.2, 1.1); bottle(-.46, .9, -2.34, 1.3); round(-.3, .9, -2.62, 1, 'pink'); beaker(-.2, .9, -2.85, 1); round(-.12, .9, -2.98, 1, 'violet'); bottle(-.3, .9, -2.86, .7); wash(-1.12, .9, -2.36, 1); flask(-1.05, .9, -3.2, 1.2, 'pink'); 
  at(-.3, .9, -3.2, 0, () => { box('steel', -.13, .13, 0, .015, -.09, .09); cyl('metal', .006, .006, .46, 0, .24, -.06, 10); pipe('metal', [[0, .4, -.06], [.09, .4, -.06]], .005, 4, 8); add('metal', new THREE.TorusGeometry(.035, .004, 8, 24), .12, .4, -.06, Math.PI / 2); at(0, 0, 0, 0, () => round(.12, .36, -.06, .85, 'pink')); });
  burette(-.17, .9, -2.42, Math.PI); gasTap(-1.24, .9, -2.62);
  box('strip', DX1 - .006, DX1 + .001, .85, .858, DZ0 + .02, DZ1 - .02, 0);

  /* ---------- Long wall benches on the left ---------- */
  const wallBench = (z0, z1) => {
    box('top', X0, -2.82, .86, .9, z0, z1, .01); const n = Math.round((z1 - z0) / .55), w = (z1 - z0) / n;
    for (let i = 0; i < n; i++) { const a = z0 + i * w; if (i % 3 === 1) { box('cabd', X0, -3.3, .1, .86, a, a + w); continue; } box('cab', X0, -2.88, .1, .86, a + .004, a + w - .004); box('cabd', -2.88, -2.866, .62, .84, a + .02, a + w - .02); box('cabd', -2.88, -2.866, .12, .6, a + .02, a + w - .02); handleX(-2.866, .76, a + w / 2, .15); handleX(-2.866, .5, a + w / 2, .15); }
  };
  wallBench(-1.6, 2.2); wallBench(-4.3, -1.72);
  at(-3.1, .9, -1.28, 0, () => { box('scope', -.17, .17, .01, .2, -.2, .2, .03); box('blk', .165, .176, .05, .15, -.16, .05, .004); for (const z of [.09, .14]) cyl('metal', .014, .014, .02, .178, .1, z, 16, 0, Math.PI / 2); box('strip', .172, .178, .12, .126, -.14, .03, 0); });
  flask(-3.0, .9, -.72, 1.35, 'pink'); burette(-3.18, .9, -.5); at(-3.0, .9, -.34, .3, () => { box('shell', -.08, .08, 0, .03, -.11, .11); box('paper', -.07, .07, .03, .036, -.09, .09, .003); });
  flask(-3.05, .9, 0, 1, 'violet'); burette(-3.2, .9, .2); beaker(-3.0, .9, .35, 1.2); bottle(-3.2, .9, .6, 1.2); wash(-3.02, .9, .74, 1); flask(-3.1, .9, 1.1, 1.5, 'pink'); miniRack(-3.0, .9, 1.5, Math.PI / 2, 7);
  // white shelves, three levels of flasks
  for (const y of [1.24, 1.62]) { box('cabd', X0, -3.02, y - .028, y, -4.28, -1.9, .005); box('strip', -3.03, -3.024, y - .036, y - .029, -4.26, -1.92, 0); }
  for (const z of [-1.92, -3.1, -4.28]) box('cab', X0, -3.04, .9, 1.6, z - .015, z + .015);
  const kinds = [round, flask, flask, round, beaker];
  for (let i = 0; i < 8; i++) (i < 1 || i === 2 ? round : flask)(-3.2, 1.62, -2.15 - i * .27, 1.15 + (i % 3) * .12, [0, 'pink', 'violet', 0, 'pink', 0, 'violet', 'pink'][i]);
  for (let i = 0; i < 6; i++) if (i !== 2) kinds[i % 5](-3.2, 1.24, -2.1 - i * .38, 1, ['violet', 0, 0, 'pink', 0, 'violet'][i]);
  lathe('steel', [[0, 0], [.13, 0], [.14, .02], [.14, .1], [.145, .105], [.09, .125], [0, .13]], -3.2, 1.24, -2.86, 30); cyl('blk', .014, .014, .02, -3.2, 1.38, -2.86);
  for (let i = 0; i < 8; i++) if (i === 3) bottle(-3.1, .9, -2.1 - i * .27, 1.1); else kinds[(i + 1) % 5](-3.12, .9, -2.1 - i * .27, 1 + (i % 2) * .2, ['pink', 0, 'violet', 0, 0, 'pink', 0, 'violet'][i]);

  /* ---------- Two fume hoods and the ceiling duct ---------- */
  const HZ = -5.02;
  for (const [a, b] of [[-.96, -.04], [-.02, .9]]) {
    box('cab', a, b, .06, .78, Z0, HZ); const m = (a + b) / 2; for (const [p, q, hx] of [[a + .02, m - .005, m - .05], [m + .005, b - .02, m + .05]]) { box('cabd', p, q, .1, .75, HZ, HZ + .014); pipe('metal', [[hx, .5, HZ + .014], [hx, .506, HZ + .04], [hx, .634, HZ + .04], [hx, .64, HZ + .014]], .005, 14, 6); }
    box('top', a - .005, b + .005, .78, .82, Z0, HZ + .04, .008);
    box('cab', a, a + .06, .82, 1.98, Z0, HZ); box('cab', b - .06, b, .82, 1.98, Z0, HZ); box('cab', a, b, 1.52, 1.98, Z0, HZ); box('trim', a + .06, b - .06, .82, 1.52, Z0, Z0 + .03, 0);
    box('strip', a + .08, b - .08, 1.505, 1.518, HZ - .1, HZ - .08, 0); box('metal', a + .06, b - .06, 1.475, 1.5, HZ - .035, HZ - .015, .004);
    box('cabd', a + .05, b - .05, 1.6, 1.93, HZ, HZ + .012); box('blk', b - .2, b - .09, 1.68, 1.76, HZ + .012, HZ + .02, .003); box('strip', b - .185, b - .13, 1.715, 1.722, HZ + .02, HZ + .022, 0);
  }
  pipe('steel', [[-.5, 1.98, -5.35], [-.5, 2.25, -5.35], [-.44, 2.4, -5.35], [-.25, 2.45, -5.35], [.4, 2.45, -5.35], [1.35, 2.45, -5.35], [1.55, 2.5, -5.35], [1.62, 2.65, -5.35], [1.62, 2.95, -5.35]], .085, 70, 20);
  cyl('steel', .085, .085, .45, .44, 2.21, -5.35); for (const x of [0, .95]) cyl('metal', .092, .092, .03, x, 2.45, -5.35, 24, 0, Math.PI / 2); for (const x of [-.5, .44]) cyl('metal', .11, .1, .04, x, 2.0, -5.35, 24);

  /* ---------- Fridge in the corner, and the orange curtains ---------- */
  box('cab', 1.86, 2.46, .04, 1.74, -5.62, -5.03, .02); box('cabd', 1.865, 2.455, .06, 1.13, -5.026, -4.985, .015); box('cabd', 1.865, 2.455, 1.15, 1.73, -5.026, -4.985, .015);
  box('metal', 1.9, 1.918, .84, 1.08, -4.985, -4.962, .006); box('metal', 1.9, 1.918, 1.19, 1.37, -4.985, -4.962, .006); box('steel', 2.12, 2.2, 1.63, 1.655, -4.985, -4.981, .001);
  for (const [z0, z1, seed] of [[-4.5, -3.72, 0], [-3.5, -2.72, 2]]) {
    const g = new THREE.PlaneGeometry(z1 - z0, 1.3, 56, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 46 + seed; p.setZ(i, .02 * Math.sin(a) + .008 * Math.sin(a * .43 + 1)); }
    g.computeVertexNormals(); add('drape', g, X1 - .075, 1.57, (z0 + z1) / 2, 0, -Math.PI / 2);
  }
  cyl('metal', .011, .011, 1.96, X1 - .075, 2.235, -3.61, 12, Math.PI / 2); box('shell', X1 - .02, X1, .95, 2.2, -4.4, -2.82, .004);

  /* ---------- Computer desks ---------- */
  const keyboard = (x, z) => at(x, .74, z, 0, () => { box('scope', -.075, .075, 0, .014, -.22, .22, .006); for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) box('shell', -.063 + r * .026, -.041 + r * .026, .014, .021, -.208 + c * .028, -.184 + c * .028, 0); });
  const mouse = (x, z) => add('scope', new THREE.SphereGeometry(.035, 16, 10).scale(1.4, .55, .85), x, .752, z);
  const monitor = (z, ry = 0) => at(PLACES.screen.x, 0, z, ry, () => {
    box('blk', .004, .03, .88, 1.28, -.345, .345, .008); box('steel', .03, .05, .74, 1.1, -.03, .03); box('steel', -.03, .17, .74, .752, -.12, .12, .005);
  });
  const desk = (z0, z1) => { box('top', 1.43, 2.45, .71, .74, z0, z1, .008); for (const z of [z0 + .05, z1 - .05]) { box('steel', 1.5, 2.4, .66, .71, z - .02, z + .02); for (const x of [1.5, 2.38]) box('steel', x - .02, x + .02, 0, .7, z - .02, z + .02); } box('cab', 1.95, 2.42, .12, .7, z0 + .1, z0 + .5); };
  desk(-1.97, .12); desk(-3.92, -2.44);
  keyboard(1.68, -1.2); keyboard(1.68, -.28); keyboard(1.68, -3.25); mouse(1.62, -.8); mouse(1.62, .02); mouse(1.62, -2.92);
  monitor(-1.1); monitor(-.25); monitor(-3.27);
  for (const z of [-1.2, -.28, -3.25]) pipe('blk', [[1.755, .745, z], [1.85, .745, z + .1], [2.02, .745, z + .03]], .003, 16, 6);
  // chairs and stools
  const star = (r, mat = 'metal') => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .4, x = Math.cos(a) * r, z = Math.sin(a) * r; pipe(mat, [[0, .12, 0], [x * .5, .1, z * .5], [x, .065, z]], .013, 8, 8); cyl('blk', .022, .022, .03, x, .022, z, 12, Math.PI / 2); } };
  const stool = (x, z) => at(x, 0, z, 0, () => { star(.24); cyl('metal', .02, .02, .3, 0, .26, 0, 14); cyl('steel', .013, .013, .25, 0, .48, 0, 12); lathe('seat', [[0, 0], [.14, 0], [.165, .012], [.17, .035], [.163, .055], [.13, .065], [0, .066]], 0, .585, 0, 40); add('metal', new THREE.TorusGeometry(.166, .005, 8, 44), 0, .598, 0, Math.PI / 2); });
  stool(.37, -1.08); stool(.32, -2.63); stool(-2.4, -.75);
  const chair = (x, z, ry) => at(x, 0, z, ry, () => {
    star(.27, 'steel'); cyl('steel', .022, .022, .32, 0, .27, 0, 14); add('shell', new RoundedBoxGeometry(.44, .07, .43, 4, .033), .02, .46, 0);
    const s = new THREE.SphereGeometry(1, 26, 18).scale(.03, .27, .2); add('shell', s, -.235, .77, 0, 0, 0, .12); pipe('steel', [[-.05, .42, 0], [-.2, .43, 0], [-.27, .5, 0], [-.262, .66, 0]], .014, 20, 8);
    for (const q of [-1, 1]) pipe('blk', [[-.08, .46, q * .21], [-.08, .6, q * .25], [-.02, .66, q * .25], [.12, .66, q * .25], [.16, .61, q * .24], [.1, .47, q * .21]], .012, 28, 8);
  });
  chair(1.12, -1.1, .1); chair(1.12, -3.12, -.12);

  /* ---------- Trophies on the shelf: the 2020 award, and the smaller glass one from TSYP 13 ---------- */
  at(-.72, 1.24, -2.98, 0, () => {
    box('blk', -.06, .06, 0, .05, -.06, .06, .006); box('gold', -.063, -.06 + .001, .014, .036, -.04, .04, 0);
    lathe('gold', [[0, .05], [.045, .05], [.045, .058], [.018, .07], [.012, .1], [.018, .118], [.05, .14], [.068, .19], [.072, .245], [.068, .248], [.06, .19], [0, .15]], 0, 0, 0, 40);
    for (const s of [-1, 1]) pipe('gold', [[0, .225, s * .068], [0, .23, s * .1], [0, .19, s * .108], [0, .15, s * .08], [0, .142, s * .05]], .0055, 26, 8);
  });
  at(-.74, 1.24, -2.745, 0, () => {
    box('blk', -.032, .032, 0, .028, -.05, .05, .005); box('gold', -.034, -.031, .009, .019, -.034, .034, 0);
    const s = new THREE.Shape([[-.03, .026], [.03, .026], [.055, .075], [.055, .18], [-.055, .18], [-.055, .075]].map(p => new THREE.Vector2(...p)));
    add('glass', new THREE.ExtrudeGeometry(s, { depth: .014, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }), .007, 0, 0, 0, -Math.PI / 2);
    const rim = [[.027, -.031], [.075, -.057], [.182, -.057], [.182, .057], [.075, .057], [.027, .031]];
    for (let i = 0; i < 6; i++) { const [y, z] = rim[i], n = rim[i + 1]; add('gold', new THREE.SphereGeometry(.0028, 8, 6), 0, y, z); if (n) add('gold', new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, y, z), new THREE.Vector3(0, ...n)), 1, .0028, 8)); }
  });

  /* ---------- Bake ---------- */
  const fixed = new THREE.Group(); scene.add(fixed);
  for (const [k, list] of Object.entries(bucket)) {
    const g = mergeGeometries(list); list.forEach(x => x.dispose());
    const m = new THREE.Mesh(g, M[k]); m.name = k; m.matrixAutoUpdate = false;
    const quiet = k === 'glass' || k.startsWith('strip');
    m.castShadow = !quiet && k !== 'ceil' && k !== 'wall'; m.receiveShadow = !quiet; if (k === 'glass') m.renderOrder = 5;
    fixed.add(m);
  }
  /* ---------- Polished floor: a dim mirrored copy of the room seen through it ---------- */
  const floorMat = std('#2b1540', .3, 0, { transparent: !mobile, opacity: mobile ? 1 : .8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0 + .3), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2 - .15); floor.receiveShadow = true; floor.renderOrder = -2; scene.add(floor);
  const GLOW = new Set(['strip', 'stripW', 'pink', 'violet']);                          // layer 1: what shines
  for (const m of [...fixed.children]) if (GLOW.has(m.name)) {
    if (m.material.isMeshBasicMaterial) { m.layers.enable(1); continue; }
    const twin = new THREE.Mesh(m.geometry, lamp(m.material.emissive, .7)); twin.name = 'twin'; twin.layers.set(1); fixed.add(twin);
  }
  if (!mobile) {                                         // simple flat shading: it is only seen faintly
    const dim = {}, mirror = new THREE.Group(); mirror.scale.y = -1;
    for (const m of fixed.children) {
      if (m.name === 'glass' || m.name === 'ceil' || m.name === 'twin') continue;
      const c = new THREE.Mesh(m.geometry, dim[m.name] = m.material.isMeshBasicMaterial ? m.material : new THREE.ShaderMaterial({ uniforms: { c: { value: (m.material.userData.dim || m.material.color).clone().multiplyScalar(.34).add(m.material.emissive) } },
        vertexShader: `varying float l;void main(){l=.45+.55*max(dot(normal,normalize(vec3(.35,.8,.5))),0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform vec3 c;varying float l;void main(){gl_FragColor=vec4(c*l,1.);
          #include <colorspace_fragment>
          }` }));
      c.name = 'mirror'; mirror.add(c);
    }
    mirror.name = 'mirrors'; scene.add(mirror);
  }
  // soft contact shadows
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.filter = 'blur(12px)'; x.fillStyle = '#000'; x.fillRect(26, 26, 76, 76); return new THREE.CanvasTexture(c); })();
  const softMat = new THREE.MeshBasicMaterial({ map: soft, transparent: true, opacity: .6, depthWrite: false, color: '#0a0312' });
  const shade = (x0, x1, z0, z1, y = .003) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), softMat); p.rotation.x = -Math.PI / 2; p.scale.set((x1 - x0) * 1.62, (z1 - z0) * 1.62, 1); p.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); p.renderOrder = -1; scene.add(p); };
  shade(IW, 0, IL, 0); shade(DX0, DX1, DZ0, DZ1); shade(X0, -2.8, -4.3, 2.2); shade(-.96, .9, Z0, HZ); shade(1.5, 2.6, -1.97, .12); shade(1.5, 2.6, -3.92, -2.44);
  for (const [x, z, r] of [[.37, -1.08, .2], [.32, -2.63, .2], [-2.4, -.75, .2], [1.12, -1.1, .25], [1.12, -3.12, .25]]) shade(x - r, x + r, z - r, z + r, .004);
  for (const [x, z, a, b] of [[-.21, -.68, .1, .06], [-.36, -1.2, .09, .11], [-.42, -1.64, .04, .15], [-.86, -1.3, .05, .05], [-.7, -.68, .2, .05], [-.2, -.27, .08, .08]]) shade(x - a, x + a, z - b, z + b, .9015);

  /* ---------- Pictures inside the lab ---------- */
  const picture = (w, h, tex, k = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, k: { value: k } }, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D map;uniform float k;varying vec2 u;void main(){vec4 c=texture2D(map,u);gl_FragColor=vec4(c.rgb*k,c.a);
      #include <colorspace_fragment>
      }` }));
  const sheet = (w, h, paint) => {                       // canvas texture that repaints when its photo arrives
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; paint(x, () => { t.needsUpdate = true; }); return t;
  };
  const cover = (x, im, X, Y, W, H, fy = .5) => { const s = Math.max(W / im.width, H / im.height), w = W / s, h = H / s; x.drawImage(im, (im.width - w) / 2, (im.height - h) * fy, w, h, X, Y, W, H); };
  const font = (s, w = 700) => `${w} ${s}px "EB Garamond",Georgia,serif`;
  // screens
  [-1.1, -.25, -3.27].forEach((z, n) => {
    const t = sheet(1024, 592, (x, done) => {
      const shots = eventShots.slice(0, 3), base = () => { x.fillStyle = '#1d0b2c'; x.fillRect(0, 0, 1024, 592); x.fillStyle = '#f4effa'; x.font = font(46); x.fillText(['Latest events', 'Activities', 'Events'][n], 56, 98); x.fillStyle = '#e48ce6'; x.fillRect(56, 122, 90, 6); for (let i = 0; i < 3; i++) { x.fillStyle = '#4a1d63'; x.fillRect(56 + i * 312, 168, 288, 230); x.fillStyle = '#eca6f4'; x.fillRect(56 + i * 312, 424, 130, 12); x.fillStyle = '#c3b8d4'; x.fillRect(56 + i * 312, 456, 260, 16); x.fillRect(56 + i * 312, 486, 200, 16); } };
      base(); done(); shots.forEach((s, i) => load(eventShots[(i + n * 3) % eventShots.length]).then(im => { cover(x, im, 56 + i * 312, 168, 288, 230); done(); }));
    });
    const p = picture(.66, .372, t, .95); p.rotation.y = -Math.PI / 2; p.position.set(PLACES.screen.x, 1.08, z); scene.add(p);
  });
  // hoods: four large slides, lit one after the other
  const slides = activities.map((a, i) => {
    const w = 832, h = 1152, t = sheet(w, h, (x, done) => {
      const frame = () => { x.restore(); const g = x.createLinearGradient(0, h * .62, 0, h); g.addColorStop(0, '#1a082600'); g.addColorStop(.7, '#1a0826f0'); x.fillStyle = g; x.fillRect(0, h * .62, w, h * .38);
        x.fillStyle = '#fff'; x.textAlign = 'center'; let s = 92; do x.font = font(s--); while (x.measureText(a.name).width > w - 90); x.fillText(a.name, w / 2, h - 64); done(); };
      x.fillStyle = '#2a0f3a'; x.fillRect(0, 0, w, h);
      if (a.logo) {
        const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#8d2f9c'); g.addColorStop(1, '#2f1150'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        load(a.logo).then(im => { const k = Math.min(w * .78 / im.width, h * .5 / im.height); x.drawImage(im, (w - im.width * k) / 2, h * .36 - im.height * k / 2, im.width * k, im.height * k); x.save(); frame(); });
      } else load(a.image).then(im => { x.save(); cover(x, im, 0, 0, w, h, a.fy ?? .5); frame(); });
    });
    const p = picture(.37, .512, t, 1), X = [-.7, -.29, .23, .64][i]; p.position.set(X, 1.09, -5.16); scene.add(p);
    const edge = new THREE.Mesh(new RoundedBoxGeometry(.386, .528, .012, 2, .005), lamp('#ffa8f7', 1)); edge.position.set(X, 1.09, -5.168); edge.layers.enable(1); scene.add(edge);
    return { p, edge, lit: new THREE.Color('#ffa8f7'), x: X, z: -5.16 };
  });
  // photo wall: three portraits on each side of the door. The camera visits them down the left side, then up the right side.
  const portraits = team.map(([img], i) => {
    const t = sheet(720, 900, (x, done) => { x.fillStyle = '#2a0f3a'; x.fillRect(0, 0, 720, 900); load(img).then(im => { x.imageSmoothingQuality = 'high'; cover(x, im, 0, 0, 720, 900); done(); }); });
    const spot = PLACES.portraits[i], p = picture(.36, .45, t, .9); p.position.copy(spot); scene.add(p);
    const b = new THREE.Mesh(new RoundedBoxGeometry(.392, .482, .024, 2, .006), M.gold); b.position.set(spot.x, spot.y, spot.z - .014); scene.add(b);
    return p.material.uniforms.k;
  });
  // brushed plates under the trophies, and what is engraved on the glass one
  for (const [text, w, z] of [['IEEE EMBS award 2020', .3, -2.985], ['TSYP 13', .18, -2.745]]) {
    const W = Math.round(w * 2560), t = sheet(W, 128, (x, done) => { x.fillStyle = '#2a0f3a'; x.fillRect(0, 0, W, 128); x.fillStyle = '#ffd9fb'; x.textAlign = 'center'; x.font = font(66); x.fillText(text, W / 2, 82); done(); });
    const p = picture(w, .05, t, 1); p.rotation.y = -Math.PI / 2; p.position.set(SX0 - .004, 1.21, z); scene.add(p);
  }
  { const t = sheet(512, 512, (x, done) => { x.fillStyle = '#3a1450'; x.fillRect(0, 0, 512, 512); x.textAlign = 'center'; x.fillStyle = '#ffd9a0'; x.font = font(250); x.fillText('1st', 256, 290); x.fillStyle = '#ffe9fd'; x.font = font(96); x.fillText('place', 256, 410); done(); });
    const p = picture(.092, .092, t, 1); p.rotation.y = -Math.PI / 2; p.position.set(-.752, 1.24 + .126, -2.745); scene.add(p); }

  /* ---------- Test tubes that fill up ---------- */
  const tubes = [];
  const tubeProfile = (r, h) => { const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push(new THREE.Vector2(Math.sin(a) * r, r - Math.cos(a) * r)); } p.push(new THREE.Vector2(r, h)); return p; };
  for (let i = 0; i < stats; i++) {
    const g = new THREE.Group(); g.position.set(PLACES.tubes.x, PLACES.tubes.y + .016, PLACES.tubes.z + (i - (stats - 1) / 2) * PLACES.tubeGap);
    const wall = tubeProfile(.0175, .165); wall.push(new THREE.Vector2(.02, .167), new THREE.Vector2(.02, .17));
    const shell = new THREE.Mesh(new THREE.LatheGeometry(wall, 40), glass); shell.renderOrder = 6;
    const mat = new THREE.ShaderMaterial({
      uniforms: { level: { value: 0 }, t: { value: 0 }, a: { value: new THREE.Color(i % 2 ? '#7a35d6' : '#c23cc4') }, b: { value: new THREE.Color(i % 2 ? '#c9a2ff' : '#ffa6f6') } }, side: THREE.DoubleSide,
      vertexShader: `varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}`,
      fragmentShader: `uniform float level,t;uniform vec3 a,b;varying vec3 p,n,v;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}
        void main(){float top=level*.145+.0012*sin(p.z*260.+t*2.6)*step(.01,level);if(p.y>top)discard;
        float f=abs(dot(normalize(n),normalize(v)));vec3 c=mix(b,a,pow(f,.7));c=mix(c,b*1.25,smoothstep(top-.006,top,p.y));
        vec2 q=vec2(atan(p.z,p.x)*3.,p.y*90.-t*1.4);vec2 i=floor(q);vec2 e=fract(q)-.5+(h(i)-.5)*.5;c+=b*.7*smoothstep(.2,.05,length(e))*step(.72,h(i+3.));
        c*=.75+.45*p.y/.15;gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` });
    const liquid = new THREE.Mesh(new THREE.LatheGeometry(tubeProfile(.0155, .15), 36), mat); liquid.position.y = .002;
    liquid.layers.enable(1); g.add(liquid, shell); scene.add(g); tubes.push(Object.assign(mat, { tube: g }));
  }

  /* ---------- Door and the light behind it ---------- */
  const hinge = new THREE.Group(); hinge.position.set(D - DW + .03, 0, Z0 - .05); scene.add(hinge);
  const leaf = new THREE.Mesh(new RoundedBoxGeometry(DW * 2 - .06, DH - .03, .045, 2, .008), M.shell); leaf.position.set(DW - .03, DH / 2, 0); hinge.add(leaf);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(.3, .9), lamp('#ffd2fb', 1.25)); pane.position.set(DW - .03, 1.35, .024); pane.layers.enable(1); hinge.add(pane);
  const knob = new THREE.Mesh(new RoundedBoxGeometry(.13, .022, .03, 2, .008), M.metal); knob.position.set(DW * 2 - .16, 1.02, .05); hinge.add(knob);
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0ff').multiplyScalar(1.6), fog: false })); beyond.position.set(D, 1.2, Z0 - 1.6); beyond.layers.enable(1); scene.add(beyond);

  /* ---------- Hologram beam ---------- */
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float t,k;varying vec2 u;void main(){float a=pow(1.-u.y,1.7)*(.075+.015*sin(u.y*90.-t*5.));gl_FragColor=vec4(vec3(.9,.42,.95)*a*k,1.);
      #include <colorspace_fragment>
      }` });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.14, .058, .5, 44, 1, true), beamMat); beam.position.set(PLACES.dna.x, .93 + .25, PLACES.dna.z); beam.renderOrder = 7; scene.add(beam);

  /* ---------- Dust ---------- */
  const N = mobile ? 90 : 220, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = X0 + Math.random() * 6; pos[i * 3 + 1] = .5 + Math.random() * 2.2; pos[i * 3 + 2] = Z0 + Math.random() * 7.5; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ size: .008, color: '#f3b6f6', transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);
  /* Round, soft specks, faded out before they can pass close to the camera as big squares. */
  dust.material.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vNear;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\n vNear = smoothstep(.35, 1.1, -mvPosition.z);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vNear;\nvoid main() {').replace('#include <opaque_fragment>', 'diffuseColor.a *= vNear * smoothstep(.5, .15, length(gl_PointCoord - .5));\n#include <opaque_fragment>');
  };

  /* ---------- Light ---------- */
  scene.add(new THREE.HemisphereLight('#c79bff', '#3a1450', .3));
  const key = new THREE.SpotLight('#ffe2fb', 24, 14, .95, .7, 1.7); key.position.set(1.5, 2.9, 1.7); key.target.position.set(-.7, .5, -2.2); key.castShadow = true;
  key.shadow.mapSize.setScalar(mobile ? 1024 : 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .018; key.shadow.radius = 5; key.shadow.camera.near = .5; key.shadow.camera.far = 11; scene.add(key, key.target);
  const point = (c, i, x, y, z, d) => { const l = new THREE.PointLight(c, i, d, 1.8); l.position.set(x, y, z); scene.add(l); return l; };
  point('#ff5fe8', 3.6, -2.5, 2.2, -2.9, 5); point('#b765ff', 4.4, .5, 2.2, -4.0, 5.5); 
  const doorLight = point('#ffd9fb', 1.2, D, 1.5, Z0 + .5, 4.5);

  // Reflections: a small room of light lines, seen only by the shiny materials
  const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), new THREE.MeshBasicMaterial({ color: '#2c1442', side: THREE.BackSide })));
  const bar = (c, k, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lamp(c, k)); m.position.set(x, y, z); env.add(m); };
  bar('#f6e4ff', 7, .9, .1, 8, -2, 2.8, 0); bar('#f6e4ff', 7, .9, .1, 8, 2.4, 2.8, 0); bar('#ff79ee', 5, .1, 1.4, 6, -5.8, .8, 0); bar('#8f5bff', 5, .1, 1.6, 5, 5.8, .6, -1); bar('#ffc9fa', 5, 3, 1.8, .1, 0, .6, -5.8);

  return { scene, env, tubes, hinge, beamMat, dust, doorLight, slides, portraits };
}
