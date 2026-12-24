/* MODULARY · the plan that comes to life (home page, 24.12.2026)
   A black and white drawing; a yellow line crosses it and leaves it recognised and coloured behind it; then the whole plan tips over and every piece stands up in 3D.
   Then the room goes dark, thin yellow lines run in from outside and along every wall and piece like veins (the look of the SPACE opening, src/home/trace52.js), and behind them the light comes up on a true picture of the same room from the same place (rendered in Blender from our own models: site/home84/real), and the camera goes down into it: two rooms at eye level fill the whole stage, here on the site. Only then a headset hints that the same can be worn.
   It says in one picture what SPACE does with a customer's own drawing. Plays when it comes into view, goes round and round, and can be stopped; once it stands it can be turned by hand.
   <div class="mpv"></div>  + this file as a module. One mesh, one set of lines: nothing here is loaded but three.js. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
/* all pieces in one geometry */
function mergeGeometries(L) { const g = new THREE.BufferGeometry(); for (const k of Object.keys(L[0].attributes)) { const size = L[0].attributes[k].itemSize, a = new Float32Array(L.reduce((s, q) => s + q.attributes[k].array.length, 0)); let o = 0; for (const q of L) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, size)); } return g; }

const Y = 0xf8dc55, INK = 0x1c1c1a, WHITE = 0xffffff;
const parts = [], lines = [], flat = [], veins = [];
/* the drawing is 600 × 400 units for 16 × 10.67 m, as on the old picture */
const K = 37.5, X = x => (x - 320) / K, Z = z => (z - 220) / K, col = c => new THREE.Color(c);
let at = 0;                                         /* when the piece being built stands up, 0–1 */
function push(g, color, bw) {
  g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3), d = new Float32Array(n).fill(at), c1 = col(color), c2 = col(bw);
  for (let i = 0; i < n; i++) { c1.toArray(a, i * 3); c2.toArray(b, i * 3); } g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('ink', new THREE.BufferAttribute(b, 3)); g.setAttribute('at', new THREE.BufferAttribute(d, 1)); parts.push(g);
}
const vein = g => { const a = new THREE.EdgesGeometry(g, 30).attributes.position.array; for (let i = 0; i < a.length; i++) veins.push(a[i]); };
function edge(g, angle = 30) { vein(g); const e = new THREE.EdgesGeometry(g, angle); e.setAttribute('at', new THREE.BufferAttribute(new Float32Array(e.attributes.position.count).fill(at), 1)); lines.push(e); }
const put = (g, x, y, z, ry = 0) => { if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
function box(x, z, w, d, y0, h, c, { ry = 0, bw = WHITE, line = 1, ox = 0, oz = 0 } = {}) { const g = new THREE.BoxGeometry(w, h, d); g.translate(ox, 0, oz); put(g, x, y0 + h / 2, z, ry); if (line) edge(g); else if (Math.max(w, d) > .9) vein(g); push(g, c, bw); }
function cyl(x, z, r, y0, h, c, { bw = WHITE, line = 1, seg = 28, r2 = r } = {}) { const g = new THREE.CylinderGeometry(r2, r, h, seg); put(g, x, y0 + h / 2, z); if (line) edge(g); push(g, c, bw); }
/* a piece built around its own middle and then turned and placed */
const turn = (x, z, ry) => (dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)];

/* ---------- the furniture ---------- */
function chair(x, z, ry, c = 0x3a3d40) { const p = turn(x, z, ry); cyl(x, z, .035, 0, .42, 0x8a8d90, { line: 0, seg: 8 }); cyl(x, z, .2, .02, .03, 0x8a8d90, { line: 0, seg: 5 }); box(x, z, .46, .44, .42, .07, c, { ry }); const [bx, bz] = p(0, -.22); box(bx, bz, .44, .06, .52, .42, c, { ry }); }
function desk(x, z, ry) { const p = turn(x, z, ry); box(x, z, 1.24, .76, .71, .035, 0xe9d3ae, { ry }); [[-.56, -.3], [.56, -.3], [-.56, .3], [.56, .3]].forEach(([a, b]) => { const q = p(a, b); box(q[0], q[1], .05, .05, 0, .71, 0xf4f2ee, { ry, line: 0 }); });
  const m = p(0, -.2); box(m[0], m[1], .56, .035, .87, .33, 0x26282a, { ry }); box(m[0], m[1], .06, .05, .745, .16, 0x26282a, { ry, line: 0 }); const k = p(0, .1); box(k[0], k[1], .42, .13, .745, .015, 0xf6f5f2, { ry }); const s = p(0, .72); chair(s[0], s[1], ry + Math.PI, 0x3a3d40); }
function plant(x, z, r) { cyl(x, z, r * .55, 0, .34, 0xf3efe6, { r2: r * .7 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? r * .62 : 0, s = r * (.5 + (i % 3) * .09); const g = new THREE.IcosahedronGeometry(s, 1); put(g, x + Math.cos(a) * q, .55 + (i % 4) * r * .38, z + Math.sin(a) * q); push(g, [0x3e7457, 0x4f8a69, 0x79a98b][i % 3], WHITE); }
  for (let i = 0; i < 24; i++) for (const j of [i, i + 1]) { const a = j / 24 * Math.PI * 2, q = r * (j % 2 ? 1 : .8); flat.push(x + Math.cos(a) * q, .06, z + Math.sin(a) * q); } }
function wall(x0, z0, x1, z1, t = .11, h = 1.15) { const L = Math.hypot(x1 - x0, z1 - z0); box((x0 + x1) / 2, (z0 + z1) / 2, L + t, t, 0, h, 0xfbfaf7, { ry: -Math.atan2(z1 - z0, x1 - x0), bw: INK, line: 0 }); }
/* a door as a drawing shows it: the leaf, and the arc it sweeps. The arc belongs to the drawing only */
function door(x, z, w, a0, dir) { const g = new THREE.BoxGeometry(w, 1.05, .045); g.translate(w / 2, .525, 0); g.rotateY(-(a0 + dir * Math.PI / 2)); g.translate(x, 0, z); edge(g); push(g, 0xd8b98a, WHITE); const pts = []; for (let i = 0; i < 18; i++) for (const j of [i, i + 1]) { const a = a0 + dir * Math.PI / 2 * j / 18; pts.push(x + Math.cos(a) * w, .02, z + Math.sin(a) * w); } flat.push(...pts); }

function build() {
  /* floors: the sheet of paper, and what it turns into */
  const slab = (x0, z0, x1, z1, y, c) => { const g = new THREE.BoxGeometry(X(x1) - X(x0), .03, Z(z1) - Z(z0)); g.translate((X(x0) + X(x1)) / 2, y - .015, (Z(z0) + Z(z1)) / 2); push(g, c, WHITE); };
  at = -1; slab(5, 5, 635, 435, -.03, 0xe9e2d5); slab(20, 20, 250, 190, -.012, 0xcfd3d2); slab(20, 190, 250, 420, -.012, 0xdcc096); slab(420, 20, 620, 260, -.012, 0xe3e6e0);
  at = .0; const T = .17, H = 1.2;
  [[20, 20, 620, 20], [620, 20, 620, 420], [620, 420, 542, 420], [500, 420, 20, 420], [20, 420, 20, 20]].forEach(q => wall(X(q[0]), Z(q[1]), X(q[2]), Z(q[3]), T, H));
  at = .1; [[20, 190, 150, 190], [190, 190, 250, 190], [250, 190, 250, 20], [250, 262, 250, 420], [420, 20, 420, 150], [420, 190, 420, 260], [420, 260, 520, 260], [560, 260, 620, 260]].forEach(q => wall(X(q[0]), Z(q[1]), X(q[2]), Z(q[3])));
  at = .16; const D = 40 / K; door(X(150), Z(190), D, 0, -1); door(X(560), Z(260), D, Math.PI, 1); door(X(500), Z(420), D, 0, -1);
  /* meeting room */
  at = .24; { const x = X(135), z = Z(100); box(x, z, 4, 1.2, .7, .05, 0xf8dc55); [-1.3, 1.3].forEach(a => box(x + a, z, .5, .6, 0, .7, 0x2a2c2e, { line: 0 })); box(x, z, .5, .16, .75, .012, 0x2a2c2e);
    for (let i = 0; i < 6; i++) { const a = -1.65 + i * .66; chair(x + a, z - .92, 0); chair(x + a, z + .92, Math.PI); } chair(x - 2.32, z, Math.PI / 2); chair(x + 2.32, z, -Math.PI / 2); box(X(135), Z(27), 1.9, .05, .55, .55, 0x26282a); }
  /* work stations, in pairs that face each other */
  [[300, 82], [372, 82], [300, 196], [372, 196]].forEach(([a, b], i) => { at = .32 + i * .05; const x = X(a), z = Z(b); desk(x, z - .4, Math.PI); desk(x, z + .4, 0); box(x, z, 1.24, .03, .75, .36, 0xf8dc55); });
  /* phone booths */
  [[472, 92], [562, 92]].forEach(([a, b], i) => { at = .5 + i * .05; const x = X(a), z = Z(b), s = 1.35; box(x, z - s / 2, s, .07, 0, 1.75, 0x2f3234, { bw: INK, line: 0 }); [-1, 1].forEach(q => box(x + q * s / 2, z, .07, s + .07, 0, 1.75, 0x2f3234, { bw: INK, line: 0 })); box(x, z - .3, 1.1, .4, .7, .04, 0xe9d3ae); chair(x, z + .2, Math.PI, 0xf8dc55); });
  { at = .56; const x = X(468), z = Z(205); box(x, z, 2.1, .8, .42, .06, 0xe9d3ae); [-.8, .8].forEach(a => box(x + a, z, .1, .6, 0, .42, 0x2a2c2e, { line: 0 })); box(x, z + .95, 2.3, .62, .1, .34, 0x8d9a92); box(x, z + 1.24, 2.3, .16, .1, .7, 0x8d9a92); box(x - .7, z - .95, .7, .66, .1, .34, 0xf8dc55); box(x + .7, z - .95, .7, .66, .1, .34, 0xf8dc55); }
  /* café */
  [[72, 252], [152, 252], [72, 352], [152, 352], [212, 302]].forEach(([a, b], i) => { at = .56 + i * .035; const x = X(a), z = Z(b); cyl(x, z, .45, .72, .035, 0xf8dc55); cyl(x, z, .04, .03, .7, 0x2a2c2e, { line: 0, seg: 10 }); cyl(x, z, .26, 0, .03, 0x2a2c2e, { line: 0 }); [[0, -.72, 0], [.72, 0, -Math.PI / 2], [-.72, 0, Math.PI / 2]].forEach(([dx, dz, r]) => chair(x + dx, z + dz, r, i % 2 ? 0xf3efe6 : 0x8a5a3c)); });
  /* lounge */
  at = .72; { const x = X(395), z = Z(350); box(x + .15, z, 4.6, 2.5, 0, .015, 0xf3e7b4); const S = 0xd9d3c6; box(X(396), Z(300), 5.3, .82, .1, .32, S); box(X(396), Z(300) - .34, 5.3, .16, .1, .72, S); box(X(309), Z(353), .82, 2.1, .1, .32, S); box(X(309) - .34, Z(353), .16, 2.1, .1, .72, S);
    for (let i = 0; i < 5; i++) box(X(396) - 1.75 + i * .98, Z(300) + .06, .92, .66, .42, .1, 0xe8e3d8); [0, 1].forEach(i => box(X(309) + .06, Z(353) - .3 + i * .95, .66, .88, .42, .1, 0xe8e3d8)); box(X(396), Z(352), 1.6, .8, .3, .06, 0x7a5237); [-.6, .6].forEach(a => box(X(396) + a, Z(352), .07, .6, 0, .3, 0x2a2c2e, { line: 0 }));
    [336, 376].forEach(b => { const q = X(474), w = Z(b); box(q, w, .78, .8, .1, .32, Y); box(q + .32, w, .14, .8, .1, .66, Y); }); }
  /* reception, with its slats */
  at = .82; { const x = X(556), z = Z(312), W = X(600) - X(540), L = Z(400) - Z(300); box(X(586), Z(350), .72, L, 0, 1.02, 0xe9d3ae); box(X(570), Z(300) + .32, W, .72, 0, 1.02, 0xe9d3ae); box(X(586), Z(350), .8, L + .06, 1.02, .05, 0x2a2c2e); box(X(570), Z(300) + .32, W + .06, .8, 1.02, .05, 0x2a2c2e); for (let i = 0; i < 15; i++) box(X(586) - .375, Z(300) + .78 + i * .13, .03, .06, .06, .94, 0xc79f68, { line: 0 }); void x; void z; }
  chair(X(612) - .3, Z(372), -Math.PI / 2);
  at = .88; [[234, 38, .36], [602, 236, .36], [38, 402, .34], [266, 404, .3], [402, 40, .3], [604, 40, .34]].forEach(p => plant(X(p[0]), Z(p[1]), p[2]));
}

const CSS = `.mpv{position:relative;width:100%;direction:rtl}.mpv__st{position:relative;aspect-ratio:680/500;width:100%}.mpv canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.mpv svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;transition:opacity .5s}.mpv svg text{font:600 13px/1 Heebo,Assistant,Arial,sans-serif;text-anchor:middle}.mpv .d{stroke:#F8DC55;stroke-width:1.4;fill:none}.mpv .n{fill:#F8DC55}.mpv .r{fill:#1c1c1a;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round;font-size:14px!important}
.mpv__scan{position:absolute;width:3px;margin-left:-1.5px;background:#F8DC55;box-shadow:0 0 0 1px rgba(28,28,26,.25),0 0 22px 5px rgba(248,220,85,.55);opacity:0;transition:opacity .25s}
.mpv .mpv__rc{pointer-events:none}.mpv__st{transition:none}
.mpv__in{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:10px;opacity:0;pointer-events:none;will-change:opacity,transform}
.mpv__hs{position:absolute;right:0;bottom:0;width:36%;padding:10px 12px 10px;border-radius:14px;background:rgba(28,28,26,.86);opacity:0;transform:translateY(14px) scale(.94);transition:opacity .6s,transform .8s cubic-bezier(.2,.8,.2,1);pointer-events:none;text-align:center;white-space:nowrap;color:#fff;font-size:15px;line-height:1.35;font-weight:600}.mpv__hs.on{opacity:1;transform:none}.mpv .mpv__hs svg{position:static;display:block;width:100%;height:auto;margin-bottom:6px}
.mpv__ft{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px}.mpv ol{display:flex;list-style:none;margin:0;padding:0;gap:clamp(8px,1.6vw,20px)}.mpv li{margin:0;padding:8px 2px 0;border-top:3px solid rgba(255,255,255,.22);color:rgba(255,255,255,.62);font-size:15.5px;line-height:1.3;font-weight:600;transition:color .35s,border-color .35s;min-width:clamp(70px,7.6vw,112px)}.mpv li.on{color:#fff;border-color:#F8DC55}
@media (max-width:600px){.mpv ol{gap:7px;flex:1}.mpv li{font-size:13.5px;min-width:0;flex:1 1 0}.mpv__hs{width:46%;padding:8px 9px;font-size:13px}}.mpv button{flex:none;width:44px;height:44px;padding:0;margin:0;border-radius:50%;border:1.5px solid rgba(255,255,255,.55);background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center;min-height:0}.mpv button svg{position:static;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mpv button:hover{background:#F8DC55;border-color:#F8DC55;color:#1c1c1a}.mpv button:focus-visible{outline:3px solid #fff;outline-offset:3px}`;

/* the headset: its glass shows the same room from inside */
const VISOR = 'M44 18H256Q288 18 288 50V108Q288 142 254 142H206Q186 142 176 126L164 108Q150 92 136 108L124 126Q114 142 94 142H46Q12 142 12 108V50Q12 18 44 18Z', HEADSET = `<div class="mpv__hs"><svg viewBox="0 0 300 156" aria-hidden="true"><defs><clipPath id="mpvv"><path d="${VISOR}"/></clipPath></defs><path d="M12 62Q0 66 0 82T12 100M288 62Q300 66 300 82T288 100" fill="none" stroke="#F8DC55" stroke-width="4"/><g clip-path="url(#mpvv)"><rect width="300" height="156" fill="#111"/><image class="in" x="-20" y="2" width="340" height="179" preserveAspectRatio="xMidYMid slice"/></g><path d="${VISOR}" fill="none" stroke="#1c1c1a" stroke-width="9"/><path d="${VISOR}" fill="none" stroke="#F8DC55" stroke-width="4"/></svg>ובקרוב גם במשקפיים</div>`;
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>', STOP = '<svg viewBox="0 0 24 24"><path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/></svg>';
function start(host) {
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still') || !!window.MR_STILL;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  host.innerHTML = `<div class="mpv__st"><canvas role="img" aria-label="שרטוט של משרד בשחור לבן, שנצבע ונעמד בתלת־ממד, והופך להדמיה מציאותית"></canvas><canvas class="mpv__rc" aria-hidden="true"></canvas><svg viewBox="0 0 680 500" aria-hidden="true"></svg><img class="mpv__in" alt=""><img class="mpv__in" alt=""><i class="mpv__scan"></i>${HEADSET}</div><div class="mpv__ft"><ol><li>השרטוט שלכם</li><li>זיהוי הריהוט</li><li>החלל בתלת־ממד</li><li>הדמיה מציאותית</li></ol><button type="button"></button></div>`;
  const $ = s => host.querySelector(s), stage = $('.mpv__st'), cv = $('canvas'), rc = $('.mpv__rc'), hs = $('.mpv__hs'), inn = $('.mpv__hs image'), rooms = [...host.querySelectorAll('.mpv__in')], bt = $('button'), svg = $('svg'), scan = $('.mpv__scan'), li = [...host.querySelectorAll('li')];
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return false; }
  build();
  const uT = { value: 0 }, uL = { value: 1 }, geo = mergeGeometries(parts), eg = mergeGeometries(lines); parts.length = lines.length = 0;
  const bwGeo = geo.clone(); bwGeo.setAttribute('color', bwGeo.attributes.ink); geo.deleteAttribute('ink'); bwGeo.deleteAttribute('ink');
  /* every piece is flat on the paper until its moment, then rises with a small overshoot */
  const rise = `float mk=clamp((uT-max(at,0.)*.62)/.38,0.,1.);float me=1.-pow(1.-mk,3.);me+=sin(mk*3.14159)*.10*(1.-mk);transformed.y*=at<0.?1.:mix(.03,1.,me);`;
  const patch = m => { m.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'attribute float at;uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + rise); }; return m; };
  /* the veins: every edge as a ribbon of steady width on the screen, hidden by what stands before it. A stroke starts when the wave from the entrance gets to it and runs along itself */
  const DOOR = [X(521), Z(428)], uV = { value: 0 }, uF = { value: 1 }, uW = { value: new THREE.Vector2(1, 1) }, uM = { value: 0 }, uD = { value: 0 }, uP = { value: null }, uA = { value: 1.36 }, uE = { value: new THREE.Vector2(.5, 0) };
  function veinMesh() {
    const far = 9; [[20, 20, 1, 0], [20, 420, 1, 0], [620, 20, 1, 0], [620, 420, 1, 0], [20, 20, 0, 1], [20, 420, 0, 1], [620, 20, 0, 1], [620, 420, 0, 1]].forEach(([x, z, h, v]) => { const dx = h ? (x < 300 ? -far : far) : 0, dz = v ? (z < 200 ? -far : far) : 0; veins.push(X(x) + dx, .01, Z(z) + dz, X(x), .01, Z(z)); });
    const n = veins.length / 6, A = new Float32Array(n * 12), B = new Float32Array(n * 12), C = new Float32Array(n * 16), I = []; let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { let a = veins.slice(i * 6, i * 6 + 3), b = veins.slice(i * 6 + 3, i * 6 + 6); const out = i >= n - 8, D = q => Math.hypot(q[0] - DOOR[0], q[2] - DOOR[1]) + q[1] * .35; if (!out && D(b) < D(a)) [a, b] = [b, a];
      const L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), t0 = out ? (i % 8) * .025 : .2 + D(a) * .062 + rnd() * .12, du = out ? .5 : .16 + Math.min(.55, L * .085);
      for (let k = 0; k < 4; k++) { const o = i * 4 + k; A.set(a, o * 3); B.set(b, o * 3); C.set([k >> 1, k & 1 ? 1 : -1, t0, du], o * 4); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    veins.length = 0; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setAttribute('pb', new THREE.BufferAttribute(B, 3)); g.setAttribute('q', new THREE.BufferAttribute(C, 4)); g.setIndex(I);
    return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uV, uF, uW },
      vertexShader: `attribute vec3 pb;attribute vec4 q;uniform vec2 uW;varying vec2 vS;varying vec2 vT;varying float vL;void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.),b=projectionMatrix*modelViewMatrix*vec4(pb,1.);vec2 pa=a.xy/a.w*uW*.5,pc=b.xy/b.w*uW*.5,d=pc-pa;float l=max(length(d),.001);d/=l;vec2 n=vec2(-d.y,d.x);float e=q.x*2.-1.;vec4 c=mix(a,b,q.x);c.xy+=(n*q.y*5.+d*e)*clamp(uW.x/640.,.62,1.)/uW*2.*c.w;c.z-=.0016*c.w;gl_Position=c;vS=vec2(q.x,q.y);vT=q.zw;vL=l;}`,
      fragmentShader: `uniform float uV,uF;varying vec2 vS;varying vec2 vT;varying float vL;void main(){float u=clamp((uV-vT.x)/vT.y,0.,1.);if(u<=0.)discard;u=1.-(1.-u)*(1.-u);if(vS.x>u)discard;float y=abs(vS.y)*5.,core=1.-smoothstep(.38,1.02,y),glow=exp(-y*y*.16)*.17*smoothstep(6.,40.,vL),tip=u<1.?smoothstep(34.,0.,(u-vS.x)*vL):0.;vec3 c=mix(vec3(1.,.81,.15),vec3(1.,.97,.75),tip);float a=(core*(.74+.26*tip)+glow*(1.+2.*tip))*uF;gl_FragColor=vec4(c*min(a,1.),min(core*.9*uF,1.));}` }));
  }
  /* three sheets over the whole stage: one that darkens what is there, one that takes it away where the light has come, one that puts the picture in its place */
  const sheet = (frag, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, ...o, uniforms: { uM, uD, uP, uA, uE }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform float uM,uD,uA;uniform vec2 uE;uniform sampler2D uP;varying vec2 vU;float M(){vec2 d=(vU-uE)*vec2(uA,1.);return smoothstep(0.,.34,uM*1.95-length(d)+.05*sin(vU.x*9.+vU.y*7.));}void main(){${frag}}` })); m.frustumCulled = false; m.visible = false; return m; };
  const dim = sheet('gl_FragColor=vec4(vec3(1.-uD),1.);', { blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), cut = sheet('gl_FragColor=vec4(0.,0.,0.,M());', { blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), lit = sheet('vec4 c=texture2D(uP,vU);gl_FragColor=vec4(c.rgb*c.a,c.a)*M();', { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(16, 1.36, 10, 120), mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })), ink = patch(new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, toneMapped: false }));
  const mesh = new THREE.Mesh(geo, mat), paper = new THREE.Mesh(bwGeo, ink); mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
  const lm = patch(new THREE.LineBasicMaterial({ color: INK, transparent: true, toneMapped: false })), ln = new THREE.LineSegments(eg, lm), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3)); const fm = new THREE.LineBasicMaterial({ color: INK, transparent: true, toneMapped: false }), arcs = new THREE.LineSegments(fg, fm);
  const vn = veinMesh(); vn.visible = false; [dim, cut, lit, vn].forEach((o, i) => { o.renderOrder = 10 + i; });
  [mesh, paper, ln, arcs, dim, cut, lit, vn].forEach(o => { o.frustumCulled = false; scene.add(o); });
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8cdb8, 2.1), sun = new THREE.DirectionalLight(0xfff3df, 1.9); sun.position.set(-9, 16, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 2, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(hemi, sun);
  R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.autoClear = false;
  let w = 0, h = 0; const DIST = 52, look = new THREE.Vector3(), px = new THREE.Vector3();
  const mix = (a, b, k) => a + (b - a) * k, io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  function camera(k, sway) { const ph = mix(.0001, .92, k), th = mix(0, -.42 + sway, k), d = mix(DIST, 55, k); look.set(0, mix(0, .2, k), mix(.35, .2, k)); cam.position.set(look.x + d * Math.sin(ph) * Math.sin(th), look.y + d * Math.cos(ph), look.z + d * Math.sin(ph) * Math.cos(th)); cam.up.set(0, 1, 0); if (k < .001) cam.up.set(0, 0, -1); cam.lookAt(look); cam.updateMatrixWorld(); }
  const at2 = (x, z) => { px.set(X(x), .02, Z(z)).project(cam); return [(px.x + 1) * 340, (1 - px.y) * 250]; };
  /* sizes and room names lie over the flat drawing, placed by the same camera */
  function labels() { camera(0, 0); const a = at2(20, 450), b = at2(620, 450), c = at2(650, 20), d = at2(650, 420), T = (x, y, s, k, r = 0) => { const p = at2(x, y); return `<text class="${k}" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}"${r ? ` transform="rotate(-90 ${p[0].toFixed(1)} ${p[1].toFixed(1)})"` : ''}>${s}</text>`; }, P = q => q.map(v => v.toFixed(1)).join(' ');
    svg.innerHTML = `<path class="d" d="M${P(a)}L${P(b)}M${P([a[0], a[1] - 6])}v12M${P([b[0], b[1] - 6])}v12M${P(c)}L${P(d)}M${P([c[0] - 6, c[1]])}h12M${P([d[0] - 6, d[1]])}h12"/>` + T(320, 474, '16.00', 'n') + T(668, 222, '10.70', 'n', 1) + T(92, 172, 'ישיבות', 'r') + T(336, 266, 'עמדות עבודה', 'r') + T(562, 200, 'חדרי שקט', 'r') + T(118, 304, 'קפה', 'r') + T(396, 388, 'לאונג׳', 'r'); }
  function size() { const nw = stage.clientWidth, nh = stage.clientHeight; if (!nw || (nw === w && nh === h)) return; w = nw; h = nh; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h, false); const q = Math.min(2, devicePixelRatio || 1); rc.width = Math.round(w * q); rc.height = Math.round(h * q); done = -1; cam.aspect = w / h; cam.updateProjectionMatrix(); uA.value = w / h; uW.value.set(w, h); camera(1, 0); px.set(DOOR[0], 0, DOOR[1]).project(cam); uE.value.set((px.x + 1) / 2, (px.y + 1) / 2); labels(); draw(T); }
  /* the film, in seconds: drawing 0–1.6 · the line crosses 1.6–4.6 · tipping and rising 5.1–8.4 · the veins 8.9–10.9, the light behind them 10–12 · the picture · down into the first room 13.2 · the second 17 · the headset 19.4 · away, and again */
  const END = 8.4, R0 = 8.9, R1 = 12.3, G0 = 13, G1 = 14.2, N0 = 17.2, N1 = 18.1, H0 = 19.2, OUT = 23.6, REST = 12.6; let T = 0, sway = 0;
  /* the picture, and the rooms inside it */
  const pic = new Image(), url = f => new URL(f, import.meta.url).href; let ready = false, bad = false, asked = false, done = -1, ins = 0;
  function ask() { if (asked) return; asked = true; pic.onload = () => { const x = new THREE.Texture(pic); x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; x.premultiplyAlpha = false; x.needsUpdate = true; uP.value = x; ready = true; done = -1; at3d = false; if (T > R0) draw(T); }; pic.onerror = () => { bad = true; }; pic.crossOrigin = 'anonymous'; pic.src = url(stage.clientWidth * (devicePixelRatio || 1) < 860 ? 'plan-real-s.webp' : 'plan-real.webp'); ['plan-room-1.webp', 'plan-room-2.webp'].forEach((f, i) => { const m = new Image(); m.onload = () => { rooms[i].src = m.src; ins++; if (i) inn.setAttribute('href', m.src); if (T > G0) draw(T); }; m.src = url(f); }); }
  function picture(on) { if (on === done) return; done = on; const g = rc.getContext('2d'); g.clearRect(0, 0, rc.width, rc.height); if (on) g.drawImage(pic, 0, 0, rc.width, rc.height); }
  function draw(t) {
    const real = !sway && ready ? seg(t, R0, R1) : 0, flow = real > 0 && real < 1; picture(real >= 1); cv.style.visibility = real >= 1 ? 'hidden' : '';
    [dim, cut, lit, vn].forEach(o => { o.visible = flow; }); if (flow) { uD.value = .86 * io(seg(t, R0, R0 + .8)); uV.value = (t - R0 - .15) * 1.05; uM.value = io(seg(t, R0 + 1.15, R1 - .2)); uF.value = 1 - seg(t, R1 - 1.1, R1 - .1); }
    /* the picture comes nearer to the café and the room itself opens out of it; then the lounge */
    const inside = !sway && ready && ins === 2, g = inside ? io(seg(t, G0, G1)) : 0, m = inside ? seg(t, N0, N1) : 0; rc.style.transformOrigin = '27% 68%'; rc.style.transform = g > 0 ? `scale(${mix(1, 3.4, g).toFixed(3)})` : ''; rc.style.opacity = 1 - seg(g, .45, .95); stage.style.overflow = g > 0 ? 'hidden' : '';
    rooms[0].style.opacity = seg(g, .4, .9) * (m >= 1 ? 0 : 1); rooms[0].style.transform = `scale(${(mix(.82, 1, seg(g, .4, 1)) + .05 * seg(t, G1, N1)).toFixed(4)})`; rooms[1].style.opacity = m; rooms[1].style.transform = `scale(${(1.06 - .05 * seg(t, N0, OUT)).toFixed(4)})`;
    hs.classList.toggle('on', inside && t > H0 && t < OUT - .7); inn.style.transform = `translateX(${mix(-14, 14, seg(t, H0, OUT)).toFixed(2)}px)`; stage.style.opacity = Math.min(looped ? seg(t, 0, .45) : 1, 1 - seg(t, OUT - .5, OUT));
    steps(t); if (t > END + .1 && !sway && at3d && !flow) return; at3d = t >= END && !sway && !flow;
    const s = seg(t, 1.6, 4.6), k = io(seg(t, 5.1, 7.8)); uT.value = seg(t, 5.3, END); camera(k, sway * k);
    const flatK = 1 - seg(t, 5, 5.6); svg.style.opacity = flatK; lm.opacity = mix(1, .16, k); fm.opacity = flatK; arcs.visible = flatK > .01;
    /* the line travels from right to left; to its right the plan is already recognised */
    const x0 = at2(12, 0)[0] / 680, x1 = at2(628, 0)[0] / 680, xs = mix(x1, x0, s), full = s >= 1, none = s <= 0, X1 = Math.round(xs * w);
    R.setScissorTest(false); R.setClearColor(0, 0); R.clear(); hemi.intensity = mix(3.05, 2.1, k); sun.intensity = mix(.05, 1.9, k);
    const pass = (color, a, b) => { if (b <= a) return; R.setScissorTest(true); R.setScissor(a, 0, b - a, h); mesh.visible = color; paper.visible = !color; R.shadowMap.autoUpdate = color && k > 0 && !flow; R.clearDepth(); R.render(scene, cam); };
    if (full) pass(true, 0, w); else if (none) pass(false, 0, w); else { pass(false, 0, X1); pass(true, X1, w); }
    const y0 = at2(320, 8)[1] / 500, y1 = at2(320, 432)[1] / 500; scan.style.left = xs * 100 + '%'; scan.style.top = y0 * 100 + '%'; scan.style.height = (y1 - y0) * 100 + '%'; scan.style.opacity = none || full ? 0 : 1;
  }
  let at3d = false, looped = false;
  function steps(t) { const on = t < 1.6 ? 0 : t < 5.1 ? 1 : t < R0 || !ready || sway ? 2 : 3; li.forEach((e, i) => { e.classList.toggle('on', i <= on); if (i === on) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
  }
  let seen = false, run = false, wait = 0, last = 0, raf = 0, drag = null;
  function frame(now) { raf = 0; if (!seen) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (run) { if (sway) { sway *= Math.exp(-dt * 7); if (Math.abs(sway) < .004) sway = 0; } else { const was = T; T += dt; if (was <= R0 && T > R0 && !ready) T = bad ? OUT - .5 : R0; if (was <= G0 && T > G0 && ins < 2) { wait = wait || now; T = now - wait < 6000 ? G0 : OUT - .5; } if (T >= OUT) { T = 0; looped = true; } } draw(T); } if (run) raf = requestAnimationFrame(frame); }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const set = on => { run = on; bt.innerHTML = on ? STOP : PLAY; bt.title = on ? 'עצירה' : 'הפעלה'; bt.setAttribute('aria-label', on ? 'עצירת ההדגמה' : 'הפעלת ההדגמה'); if (on) go(); };
  const rest = () => { set(false); T = REST; draw(T); }, play = () => { ask(); if (still()) { rest(); return; } T = 0; set(true); };
  bt.addEventListener('click', () => set(!run)); set(false);
  /* once it stands it can be turned a little by hand */
  stage.style.touchAction = 'pan-y'; stage.addEventListener('pointerdown', e => { if (T >= END && T < G0 && e.pointerType !== 'touch' || T >= END && T < R0) { set(false); if (!sway) T = Math.min(T, REST); drag = [e.clientX, sway]; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; } }); stage.addEventListener('pointermove', e => { stage.style.cursor = drag ? 'grabbing' : T >= END ? 'grab' : ''; if (drag) { const d = e.clientX - drag[0]; if (!sway && Math.abs(d) < 5) return; T = END; sway = Math.max(-.7, Math.min(1.2, drag[1] - d * .006)) || .0001; draw(T); } }); ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { drag = null; stage.style.cursor = ''; }));
  new ResizeObserver(size).observe(stage); size(); let played = false;
  new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; if (!seen) return; if (!played && e.intersectionRatio > .4) { played = true; play(); } else if (run) go(); }), { threshold: [0, .45] }).observe(stage);
  document.addEventListener('mr-a11y', () => { if (still()) { ask(); rest(); } });
  host._plan = { at: t => { set(false); ask(); played = true; sway = 0; at3d = false; T = t; draw(t); }, play, get ready() { return ready && ins === 2; }, get t() { return T; }, get run() { return run; } }; return true;
}
/* nothing is built until the reader comes near it */
document.querySelectorAll('.mpv:not([data-on])').forEach(el => { el.dataset.on = '1'; new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); if (!start(el)) el.innerHTML = `<img src="${new URL('plan-real-s.webp', import.meta.url).href}" alt="משרד שתוכנן בשרטוט, בהדמיה מציאותית" style="display:block;width:100%;height:auto">`;   /* no 3D here: a picture of where it ends */ } }, { rootMargin: '500px' }).observe(el); });
