// Ported from lab/journey.js of the approved design: unchanged, except that photos load with CORS (for Cloudinary),
// dispose() frees everything when Home closes, and the stops moved to ../pace.js.
// Scrolling moves one camera through the lab. The stops, their texts and their transitions are timed in "u", the position
// on the camera path; ../pace.js decides how much scrolling each stretch of it gets.
import * as THREE from 'three';
import { buildRoom, PLACES } from './room.js';
import { STOPS, LIGHT, END, FACE, STEP } from '../pace.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- Stops: in ../pace.js, with the scrolling each part gets ---------- */
export { STOPS, LIGHT, END };

/* ---------- Camera: [u, position, looks at, text side x, text side y for wide screens, y for phones, position for phones] ---------- */
const { eye, eyeDir, tubes: T, screen: S, door: D } = PLACES;
const over = k => eye.clone().addScaledVector(eyeDir, k).toArray(), E = eye.toArray();
const KEYS = [
  null, null,                                                                     // opening: computed so the DNA matches the intro exactly
  [1.4, [2.21, 2.25, 1.25], [.5, 1.063, -.91], .2, 0, .1],                        // the reference picture
  [2.25, [2.12, 2.2, 1.12], [.43, 1.04, -1.02], .2, 0, .1],
  [3.05, [.5, 1.36, .12], [-.2, 1.08, -.68], .06, 0, .06],                        // glide along the bench
  [3.45, [.0, 1.45, -.2], [-.24, 1.12, -.68], 0, 0, 0],
  [3.75, over(.19), E, 0, 0, 0],                                                  // above the eyepiece, in front of the drying rack (further out is inside it)
  [4.12, over(.022), E, 0, 0, 0], [5.62, over(.022), E, 0, 0, 0],                 // inside the lens
  [5.98, over(.19), E, 0, 0, 0],
  [6.24, [-.44, 1.3, -1.02], [.16, 1.06, -1.0], 0, 0, .04],                       // around the drying rack, not through it
  [6.75, [T.x - .45, 1.03, T.z], [T.x, .995, T.z], 0, .015, .15], [7.65, [T.x - .41, 1.03, T.z], [T.x, .995, T.z], 0, .015, .15],
  [8.15, [T.x, 1.03, T.z + T_(.5)], [T.x + 1, 1.07, T.z + .12], 0, 0, 0],         // through the glass of the third tube
  [8.7, [.75, 1.25, -1.35], [S.x, 1.08, S.z], 0, 0, 0],
  [9.35, [S.x - .3, 1.08, S.z], [S.x, 1.08, S.z], 0, 0, 0], [10.4, [S.x - .27, 1.08, S.z], [S.x, 1.08, S.z], 0, 0, 0],
  [10.9, [.95, 1.34, -1.5], [1.75, 1.05, -2.3], 0, 0, 0],                         // out of the screen
  [11.6, [.5, 1.32, -2.85], [-.02, 1.1, -5.2], .15, 0, .13, [.55, 1.42, -2.3]], [13.25, [.42, 1.3, -3.02], [-.02, 1.1, -5.2], .15, 0, .13, [.45, 1.4, -2.4]],
  [13.75, [-.95, 1.42, -4.25], [-.35, 1.3, -4.75], .05, 0, .06],
  [14.4, [-1.8, 1.43, -3.05], [-.72, 1.33, -2.92], .2, 0, .14], [15.1, [-1.66, 1.41, -2.98], [-.72, 1.34, -2.92], .2, 0, .14],
  [15.95, [D.x, 1.34, -2.95], [D.x, 1.24, D.z], 0, .05, .06, [D.x, 1.36, -2.35]], [16.45, [D.x, 1.35, -3.1], [D.x, 1.25, D.z], 0, .05, .06, [D.x, 1.36, -2.5]],
  ...PLACES.portraits.flatMap((p, i) => { const o = i < 3 ? .17 : -.17, u = FACE + i * STEP, at = d => [p.x, p.y, p.z + d]; return [[u, at(.86), at(0), o, 0, .15, at(.74)], [u + .38, at(.8), at(0), o, 0, .15, at(.71)]]; }),
  [22.1, [D.x, 1.38, -3.7], [D.x, 1.34, D.z], 0, 0, 0],
  [END, [D.x, 1.4, D.z - .35], [D.x, 1.38, D.z - 3], 0, 0, 0]
];
function T_(k) { return PLACES.tubeGap * k; }

// Monotone cubic interpolation: smooth through every key and never overshoots into the furniture.
function curve(xs, ys) {
  const n = xs.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = 0; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { const a = xs[i] - xs[i - 1], b = xs[i + 1] - xs[i]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); }
  return x => { x = clamp(x, xs[0], xs[n - 1]); let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, q = 1 - t; return ys[i] * (1 + 2 * t) * q * q + m[i] * h * t * q * q + ys[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * q; };
}

/* ---------- What fills the screen inside the lens, the glass, the monitor and the light ---------- */
const FX = /* glsl */`
uniform float t,aspect,cells,zoom,liquid,panel,light;uniform vec2 c;uniform sampler2D scn;varying vec2 u;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+1.).x,f.x),f.y);}
vec3 lab(vec2 v){return texture2D(scn,clamp(v,.003,.997)).rgb;}
// Under the lens: a quiet dark field with a few soft, out-of-focus cells
vec3 field(vec2 p){
  vec3 col=mix(vec3(.155,.062,.225),vec3(.052,.020,.085),smoothstep(.05,1.05,length(p-vec2(.25,.12))));
  for(int i=0;i<3;i++){float k=float(i),s=1.25+k*1.1,b=.11-.04*k;vec2 q=p*s+vec2(t*(.012+.006*k),t*.016)+k*7.3,g=floor(q),r=h2(g+k*13.),f=fract(q)-.5-(r-.5)*.36;
    float R=.13+.17*r.y,d=length(f),on=step(.42,h2(g+31.).x);
    float body=smoothstep(R+b,R-b,d),rim=exp(-pow((d-R*.94)/(.018+b*.45),2.)),core=smoothstep(R*.4+b,R*.4-b,length(f-(r-.5)*R*.5));
    col+=on*mix(vec3(.55,.30,.95),vec3(.95,.45,.90),r.x)*(body*.05+rim*.10+core*.09);}
  return col+(n(p*240.)-.5)*.012;}
void main(){
  vec2 p=(u-.5)*vec2(aspect,1.);vec4 o=vec4(0.);
  if(cells>0.){vec2 q=(u-c)*vec2(aspect,1.);float r=length(q),R=cells;
    vec3 k=field(q*zoom);float e=smoothstep(R,R*.62,r);k*=.45+.55*e;k+=vec3(.9,.45,.95)*smoothstep(.035,.0,abs(r-R*.985)/R)*.55;
    float A=smoothstep(R*1.005,R*.985,r);float dark=smoothstep(.12,.5,R)*(1.-A);
    o=vec4(mix(vec3(.03,.008,.05),k,A),max(A,dark));}
  if(liquid>0.){
    float x=u.x*aspect,top=mix(-.16,1.2,liquid)+.030*sin(x*3.1+t*1.5)+.016*sin(x*7.3-t*2.3)+.007*sin(x*17.+t*3.4),d=top-u.y;
    if(d>0.){
      vec2 bend=vec2(n(p*2.6+t*.35),n(p*2.6+9.-t*.3))-.5;float deep=clamp(d*1.5,0.,1.);
      vec3 k=lab(u+bend*.07+vec2(0.,.05*exp(-d*14.)))*mix(vec3(.95,.62,.96),vec3(.62,.24,.72),deep);
      k+=mix(vec3(.60,.17,.60),vec3(.13,.02,.20),smoothstep(1.05,-.1,u.y))*(.35+.65*deep);
      float ray=n(vec2((p.x+(1.-u.y)*.32)*5.5,t*.22))*n(vec2((p.x+(1.-u.y)*.32)*13.+4.,t*.3));k+=vec3(1.,.55,.98)*ray*ray*1.5*smoothstep(-.2,1.1,u.y);
      float ca=1.-abs(2.*n(p*5.+bend*3.+vec2(t*.2,-t*.25))-1.);k+=vec3(1.,.6,1.)*pow(ca,9.)*.13;
      k+=vec3(1.,.72,1.)*(exp(-pow(d/.0035,2.))*.85+exp(-d*26.)*.22);k*=1.-.30*dot(p,p);
      o=vec4(k,smoothstep(0.,.0025,d));}
  }
  if(panel>0.){vec3 k=mix(vec3(.115,.043,.173),vec3(.20,.07,.29),smoothstep(1.1,.0,length(p-vec2(.4,.5))));o=mix(o,vec4(k,1.),panel);}
  if(light>0.){float r=length(p);float A=clamp(light*2.4-r*(1.4-light)-(1.-light)*.6,0.,1.);o=mix(o,vec4(.984,.945,.996,1.),A);}
  gl_FragColor=o;}`;
const BLUR = /* glsl */`uniform sampler2D map;uniform vec2 d;uniform float k;varying vec2 u;void main(){vec3 c=texture2D(map,u).rgb*.227;
  c+=(texture2D(map,u+d*1.385).rgb+texture2D(map,u-d*1.385).rgb)*.316;c+=(texture2D(map,u+d*3.231).rgb+texture2D(map,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c*k,1.);}`;

export async function createLab(canvas, { images, ...content }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = Math.min(screen.width, screen.height) < 700 || matchMedia('(pointer:coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false;

  const cache = {}, load = src => cache[src] ||= new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  if (document.fonts) await Promise.race([Promise.all(['700 40px "EB Garamond"', '500 20px Figtree'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
  const room = buildRoom({ ...content, mobile, load }), { scene } = room;
  const pmrem = new THREE.PMREMGenerator(renderer); renderer.setClearColor('#12061c', 1); scene.environment = pmrem.fromScene(room.env, .03).texture; pmrem.dispose();
  scene.traverse(o => { if (o.material && 'envMapIntensity' in o.material) o.material.envMapIntensity = o.name === 'gold' ? 1.5 : .4; });

  const FOV = 44.8, camera = new THREE.PerspectiveCamera(FOV, 1, .008, 30);

  /* ---------- The DNA: a picture drawn by the intro's own code, standing on the hologram plate ---------- */
  const DNA_H = .44, holo = document.createElement('canvas'); holo.width = mobile ? 384 : 512; holo.height = holo.width * 2;
  const holoTex = new THREE.CanvasTexture(holo); holoTex.colorSpace = THREE.SRGBColorSpace; holoTex.premultiplyAlpha = true;
  const dna = new THREE.Mesh(new THREE.PlaneGeometry(DNA_H / .8 / 2, DNA_H / .8), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map: { value: holoTex } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D map;varying vec2 u;void main(){gl_FragColor=texture2D(map,u);
      #include <colorspace_fragment>
      }` }));
  dna.renderOrder = 8; dna.visible = false; scene.add(dna);

  const fx = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: Object.fromEntries(['t', 'aspect', 'cells', 'zoom', 'liquid', 'panel', 'light'].map(k => [k, { value: 0 }]).concat([['c', { value: new THREE.Vector2(.5, .5) }], ['scn', { value: null }]])),
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FX }));
  fx.frustumCulled = false; const fxScene = new THREE.Scene(); fxScene.add(fx); const fxCam = new THREE.Camera(), F = fx.material.uniforms;

  /* ---------- Size and quality ----------
     Sharp whenever the camera rests. While it moves, a slow computer may draw slightly fewer pixels. */
  const best = mobile ? Math.min(devicePixelRatio || 1, 2) : Math.min(Math.max(devicePixelRatio || 1, 1.25), 2);
  let W = 1, H = 1, moving = mobile ? Math.min(best, 1.5) : best, ratio = 0, stacked = false, path = null, shot = null;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const quadScene = new THREE.Scene(); quadScene.add(quad);
  const blur = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: null }, d: { value: new THREE.Vector2() }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BLUR });
  const add = blur.clone(); add.transparent = true; add.blending = THREE.AdditiveBlending;
  const glowA = new THREE.WebGLRenderTarget(4, 4), glowB = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const black = new THREE.MeshBasicMaterial({ color: 0, fog: false }), depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  const clear = [], back = scene.background; scene.traverse(o => { if (o.isPoints || o.name === 'mirror' || (o.material && o.material.blending === THREE.AdditiveBlending) || o === dna) clear.push(o); else if (o.isMesh && !o.material.transparent && o.geometry.attributes.position.count > 5000) o.layers.enable(2); });
  function setRatio(r) { if (Math.abs(r - ratio) < .01) return; ratio = r; renderer.setPixelRatio(r); renderer.setSize(W, H, false); if (shot) { shot.dispose(); shot = null; } }
  const tanV = () => Math.max(Math.tan(FOV * Math.PI / 360), .33 / (W / H));       // tall screens see wider
  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; stacked = matchMedia('(max-width:650px),(max-aspect-ratio:1/1)').matches;
    ratio = 0; setRatio(best); const gw = Math.ceil(W / 4), gh = Math.ceil(H / 4); glowA.setSize(gw, gh); glowB.setSize(gw, gh);
    camera.fov = Math.atan(tanV()) * 360 / Math.PI; camera.aspect = W / H; F.aspect.value = W / H;
    // Opening: same size and place as the DNA at the end of the intro
    // (same numbers as layout() in intro.js; the intro measures the full window, scrollbar included)
    const iw = innerWidth, R = Math.min(iw * .28, H * .16), s = stacked ? .41 : .88, cx = stacked ? iw / 2 : iw - Math.max(iw * .17, R * 1.5), cy = H * (stacked ? .245 : .53);
    const d = DNA_H / (.8 * s) / (2 * tanV()), yaw = [-.62, 0, -.785], c = [PLACES.dna.x, PLACES.dna.y + DNA_H / 2 + .02, PLACES.dna.z];
    const start = u => [u, [c[0] - yaw[0] * d, c[1], c[2] - yaw[2] * d], c, cx / W - .5, .5 - cy / H, .5 - cy / H];
    const keys = [start(0), start(.25), ...KEYS.slice(2)], v = new THREE.Vector3();
    let last = 0; const rows = keys.map(([u, wide, t, sx, sy, sm, tall]) => {
      const p = stacked && tall || wide;
      v.set(t[0] - p[0], t[1] - p[1], t[2] - p[2]).normalize(); let y = Math.atan2(-v.x, -v.z); while (y - last > Math.PI) y -= 2 * Math.PI; while (last - y > Math.PI) y += 2 * Math.PI; last = y;
      return [u, ...p, y, Math.asin(v.y), stacked && u > .3 ? 0 : sx, stacked ? sm : sy];
    });
    const xs = rows.map(r => r[0]); path = [1, 2, 3, 4, 5, 6, 7].map(k => curve(xs, rows.map(r => r[k])));
  }

  /* ---------- One frame ---------- */
  const mouse = { x: 0, y: 0, a: 0, b: 0 }, v = new THREE.Vector3(), box = { cx: 0, cy: 0, s: 1 };
  const follow = e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; };
  if (!reduce && !mobile) addEventListener('pointermove', follow, { passive: true });
  const project = p => { v.copy(p).project(camera); return [(v.x + 1) / 2, (v.y + 1) / 2]; };
  function place(u, dt, time) {
    const [x, y, z, yaw, pitch, sx, sy] = path.map(f => f(u)), k = 1 - Math.exp(-dt * 4);
    mouse.a += (mouse.x - mouse.a) * k; mouse.b += (mouse.y - mouse.b) * k;
    const free = ease(.3, 1.3, u) * (1 - ease(3.4, 3.7, u) + ease(5.6, 6, u)) * (1 - ease(8.7, 9.1, u) + ease(10.5, 10.9, u)) * (1 - ease(LIGHT, LIGHT + .4, u));
    camera.position.set(x, y, z); camera.rotation.set(pitch - mouse.b * .035 * free, yaw - mouse.a * .07 * free, 0, 'YXZ');
    camera.setViewOffset(W, H, -sx * W, sy * H, W, H); camera.updateMatrixWorld();
    // the hologram always faces the camera
    dna.quaternion.copy(camera.quaternion); v.set(0, 1, 0).applyQuaternion(camera.quaternion);
    dna.position.copy(PLACES.dna).addScaledVector(v, DNA_H / 2 + .02 + .012 * Math.sin(time * .9) * ease(1, 1.6, u) + .012 * ease(1, 1.6, u)); dna.updateMatrixWorld();
    const mid = project(dna.position), up = v.set(0, DNA_H / 2, 0).applyMatrix4(dna.matrixWorld).project(camera).y;
    box.cx = mid[0] * W; box.cy = (1 - mid[1]) * H; box.s = Math.abs((up + 1) / 2 - mid[1]) * 2 / .8;
  }
  function effects(u, time) {
    F.t.value = time;
    const inn = ease(3.78, 4.12, u), out = ease(5.62, 5.94, u), lens = project(eye), mid = inn * (1 - out);
    F.c.value.set(lerp(lens[0], .5, mid), lerp(lens[1], .5, mid));
    // the round image starts exactly on the eyepiece, then opens past the corners of the screen
    const rim = .0175 / Math.max(.02, camera.position.distanceTo(eye)) / (2 * tanV());
    F.cells.value = u > 3.55 && u < 6.08 ? lerp(Math.min(rim, .5), 1.35 * Math.max(1, W / H * .75), mid ** 2) * ease(3.55, 3.7, u) * (1 - ease(5.95, 6.08, u)) : 0;
    F.zoom.value = lerp(5, 1, mid) - (u - 4.8) * .12 * mid;
    F.liquid.value = ease(7.68, 8.08, u) * (1 - ease(8.18, 8.5, u));
    F.panel.value = ease(9.1, 9.37, u) * (1 - ease(10.43, 10.63, u));
    F.light.value = ease(LIGHT, 23.1, u);
    room.tubes.forEach((m, i) => { m.uniforms.level.value = ease(6.2 + i * .16, 7 + i * .16, u) * [.92, .7, .8, .98][i % 4]; m.uniforms.t.value = time; m.tube.visible = u < 8.05 || u > 8.6; });
    // hoods: the slide you are reading about comes forward
    const reading = ease(11.4, 11.7, u) * (1 - ease(13.25, 13.5, u));
    room.slides.forEach((q, i) => { const a = 11.85 + i * .36, on = ease(a - .16, a, u) * (i === 3 ? 1 : 1 - ease(a + .2, a + .36, u)), k = lerp(.85, lerp(.42, 1.04, on), reading);
      q.p.material.uniforms.k.value = k; const f = on * reading; q.p.position.z = q.z + .34 * f; q.p.position.y = 1.09 + .05 * f; q.p.position.x = q.edge.position.x = q.x + (.12 - q.x) * .55 * f; q.p.scale.setScalar(1 + .16 * f); q.edge.scale.copy(q.p.scale); q.edge.position.y = q.p.position.y; q.edge.position.z = q.p.position.z - .008; q.edge.material.color.copy(q.lit).multiplyScalar(lerp(.5, .22 + 1.5 * on, reading)); });
    // photo wall: the others dim while the camera is with one person
    const near = ease(16.6, 17, u) * (1 - ease(21.5, 21.9, u));
    room.portraits.forEach((k, i) => { const a = FACE + i * STEP; k.value = lerp(lerp(.92, .1, reading), lerp(.3, 1, ease(a - .35, a - .05, u) * (1 - ease(a + .45, a + .75, u))), near); });
    const open = ease(21.75, 22.6, u); room.hinge.rotation.y = open * 1.5; room.doorLight.intensity = 1.2 + open * 7;
    room.beamMat.uniforms.t.value = time; room.beamMat.uniforms.k.value = ease(.2, 1, u);
    room.dust.position.set(Math.sin(time * .07) * .25, Math.sin(time * .11) * .12, Math.cos(time * .06) * .25);
    return F.cells.value > 1 || F.panel.value === 1 || F.light.value === 1;           // the lab itself is hidden
  }
  function glow() {                                                                  // strips, liquids and screens' edges, blurred at a quarter of the size
    for (const o of clear) { o.was = o.visible; o.visible = false; }
    scene.background = null; scene.overrideMaterial = black; renderer.setRenderTarget(glowA); renderer.clear(); renderer.render(scene, camera);
    scene.overrideMaterial = null; camera.layers.set(1); renderer.render(scene, camera); camera.layers.set(0);
    for (const o of clear) o.visible = o.was; scene.background = back;
    quad.material = blur; const B = blur.uniforms;
    for (const k of [1, 2.2]) for (const [from, to, x, y] of [[glowA, glowB, k, 0], [glowB, glowA, 0, k]]) { B.map.value = from.texture; B.d.value.set(x / glowA.width, y / glowA.height); renderer.setRenderTarget(to); renderer.render(quadScene, fxCam); }
    renderer.setRenderTarget(null);
  }
  let dull = mobile, shadows = 0, frames = 0, before = -1, rest = 0;
  function render(u, dt, time, drawDna) {
    rest = Math.abs(u - before) > .0006 ? 0 : rest + dt; before = u; setRatio(rest > .18 ? best : moving);
    place(u, dt, time); const covered = effects(u, time), wet = F.liquid.value > 0;
    dna.visible = u > .95 && u < 6.4;
    if (dna.visible && !covered && (frames++ % 2 === 0 || rest === 0 && frames < 4)) { drawDna(holo); holoTex.needsUpdate = true; }
    if (++shadows > 3) renderer.shadowMap.autoUpdate = false;                          // nothing that casts a shadow moves
    if (!covered && !dull) glow();
    renderer.clear();
    if (!covered) {
      const bg = scene.background; scene.background = null; scene.overrideMaterial = depthOnly; camera.layers.set(2); renderer.render(scene, camera);   // depth first, so hidden surfaces cost nothing
      scene.overrideMaterial = null; camera.layers.set(0); scene.background = bg; renderer.render(scene, camera);
      if (!dull) { quad.material = add; add.uniforms.map.value = glowA.texture; add.uniforms.d.value.set(.6 / glowA.width, .6 / glowA.height); add.uniforms.k.value = .48 * ease(.35, 1.2, u); renderer.render(quadScene, fxCam); }
    }
    if (wet) { if (!shot) shot = new THREE.FramebufferTexture(canvas.width, canvas.height); renderer.copyFramebufferToTexture(new THREE.Vector2(), shot); F.scn.value = shot; }
    if (F.cells.value + F.panel.value + F.light.value > 0 || wet) renderer.render(fxScene, fxCam);
  }

  /* ---------- Slow computers: slightly fewer pixels, only while the camera moves ---------- */
  let slow = .016, count = 0, lite = false;
  function measure(dt) {
    if (rest > 0) return; slow = slow * .94 + dt * .06; if (++count < 40 || slow < .023) return;
    count = 0; slow = .016;
    if (moving > 1.01) moving = Math.max(1, moving * .88);
    else if (!lite) { lite = true; const m = scene.getObjectByName('mirrors'); if (m) { m.removeFromParent(); } }              // no floor reflection
    else dull = true;                                                                                                       // no glow
  }

  resize(); place(1.8, 0, 0); images.forEach(i => load(i).catch(() => {}));
  const compiling = renderer.compileAsync ? renderer.compileAsync(scene, camera).catch(() => {}) : null;   // kept, so dispose() waits for it
  if (compiling) await Promise.race([compiling, new Promise(r => setTimeout(r, 2500))]);
  render(1.8, 0, 0, () => {});
  /* ---------- When Home closes: free the WebGL context, the pictures and the shapes ---------- */
  function dispose() {
    removeEventListener('pointermove', follow);
    Promise.resolve(compiling).finally(() => {                     // Three.js checks the shaders until they are compiled: free everything after that
      for (const sc of [scene, fxScene, quadScene]) sc.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); }
      });
      if (scene.environment) scene.environment.dispose();
      [glowA, glowB, holoTex, blur, add, black, depthOnly].forEach(x => x.dispose()); if (shot) shot.dispose();
      renderer.dispose(); renderer.forceContextLoss();
    });
  }
  return { resize, render, measure, box, project, stacked: () => stacked, spots: () => [0, 1, 2, 3].map(i => project(v.set(T.x, .9, T.z + (i - 1.5) * PLACES.tubeGap))[0]), info: renderer.info, dispose };
}
