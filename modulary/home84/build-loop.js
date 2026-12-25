/* MODULARY · home page, the card "בונים את הריהוט שלכם בתלת־ממד" (25.12.2026)
   A fast motion loop: a made-to-measure cabinet, a metal console, a height-adjustable desk that becomes a pair. Drawn from numbers, like the builder: every board is a box
   in centimetres, and the yellow dimension line reads the same numbers, so the line and the piece can never disagree.
   Rules kept: no door wider than 50 cm, handles at one height and in pairs, an upright on every bay, a front-to-back profile where a wooden shelf meets an upright.
   Runs only on screen; one still frame with reduced motion or with the site's "stop animations"; a stop button beside the link. Any element with [data-build-loop]. */
(() => {
  const Y = '#F8DC55', WHITE = '#F4F2ED', OAK = '#C99E68', INK = '#262522', GREY = '#8D8A83';
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, k) => a + (b - a) * k;
  const out = v => 1 - Math.pow(1 - v, 4), io = v => v < .5 ? 8 * v * v * v * v : 1 - Math.pow(-2 * v + 2, 4) / 2, back = v => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
  const k = (t, a, d, e = out) => e(cl((t - a) / d));
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, m) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], m)).toString(16).padStart(2, '0')).join(''); };
  const shade = (c, f) => `rgb(${rgb(c).map(v => Math.round(Math.min(255, v * f))).join(',')})`;
  const C = Math.cos(Math.PI / 6), S = .5, px = (x, y) => (x + y) * C, py = (x, y, z) => (x - y) * S - z;   /* x: width, y: depth (0 = front), z: up */

  /* ---- the pieces: lists of boxes [x, y, z, w, d, h, colour, {grain, a, mesh}] ---- */
  function cabinet(t) {
    const B = [], D = 42, w = mix(mix(80, 100, k(t, .55, .3, io)), 200, k(t, .85, .65, io)), up = 62 * k(t, 1.75, .55, back), H0 = 84, pl = 7, th = 2.4;
    const cols = []; for (let x = 0, i = 0; x < w - .01; i++) { const c = w <= 100 ? w / 2 : Math.min(50, w - x); cols.push([x, c]); x += c; }
    const F = blend(Y, OAK, k(t, 3.15, .4, io)), oak = k(t, 3.15, .4) > .5, gr = oak ? 'z' : 0, rise = k(t, 0, .4), H = H0 * rise + up, land = 46 * (1 - k(t, .22, .34));
    B.push([2, 4, 0, w - 4, D - 6, pl, INK]);
    B.push([0, 0, pl, w, D, th, WHITE]); B.push([0, D - 1, pl, w, 1, Math.max(1, H - pl), '#DAD6CD']);
    const zs = H0 * rise, side = (x) => B.push([x, 0, pl + th, th, D - 1, Math.max(.5, H - pl - th), WHITE]); side(0); cols.forEach(([x, c], i) => { if (x + c < w - .5) side(x + c - th / 2); }); side(w - th);
    if (up > 4) cols.forEach(([x, c], i) => { const a = i ? x + th / 2 : th, b = i === cols.length - 1 ? w - th : x + c - th / 2; if (b - a > 1) { B.push([a, 0, zs - th, b - a, D - 1, th, WHITE]); if (i < 2 && up > 34) B.push([a, 2, zs + up / 2, b - a, D - 3, 1.8, WHITE]); } });
    B.push([-.6, -3, H + land, w + 1.2, D + 3.6, 3, oak ? OAK : WHITE, { a: k(t, .18, .15), g: oak ? 'x' : 0 }]);
    const g = .7, dz = pl + 1, dh = Math.max(1, zs - (up > 4 ? 1.2 : 0) - dz);
    cols.forEach(([x, c], i) => { if (c < 3) return; const fly = 40 * (1 - k(t, .3 + i * .07, .32)) * (i < 2 ? 1 : 0), a = i < 2 ? k(t, .3 + i * .07, .16) : 1, dr = i === 0 ? k(t, 2.45, .22) : 0;
      if (dr < .5) { B.push([x + g / 2, -2.2 - fly, dz, c - g, 2, dh, F, { a, g: gr }]); if (c > 26) B.push([i % 2 ? x + 4 : x + c - 5, -4.2 - fly, dz + dh - 27, 1.4, 1.8, 19, INK, { a }]); }
      else for (let q = 0; q < 3; q++) { const n = 2 - q, h = dh / 3, o = 24 * Math.sin(Math.PI * cl((t - 2.55 - n * .1) / .62)) ** 1.0; if (o > 1) B.push([x + 3, -1 - o, dz + q * h + 3, c - 6, o + 1, h - 9, WHITE]); B.push([x + g / 2, -2.2 - o, dz + q * h + g / 2, c - g, 2, h - g, F, { g: gr }]); B.push([x + c / 2 - 8, -4 - o, dz + q * h + h - 6, 16, 1.7, 1.4, INK]); }
      if (up > 8 && i > 1) { B.push([x + g / 2, -2.2, zs + .6, c - g, 2, up - 1, F, { g: gr }]); if (up > 30) B.push([i % 2 ? x + 4 : x + c - 5, -4.2, zs + 7, 1.4, 1.8, 19, INK]); } });
    return { B, w, d: D, h: H + 3, v: up > 1 ? 1 : 0, name: 'ארון בהתאמה אישית' };
  }
  function console_(t) {
    const B = [], D = 36, w = mix(120, 180, k(t, .75, .6, io)), n = 2 + k(t, .75, .6, io), H = 82, p = 2.4, rise = k(t, 0, .34), h = H * rise, xs = [];
    for (let i = 0; i <= 3; i++) { const x = Math.min(w, i * 60); if (!i || x > xs[xs.length - 1] + 3) xs.push(x); }
    const R = Y, post = (x, y) => B.push([x, y, 0, p, p, h, R]);
    xs.forEach((x, i) => { const a = i === xs.length - 1 ? x - p : i ? x - p / 2 : 0; post(a, 0); post(a, D - p); });
    const lev = [10, 44, H - p], wood = z => z + p;
    /* the third bay stays open from the bottom shelf to the top: its back of expanded metal is seen */
    const bays = l => l === 1 ? Math.min(2, xs.length - 1) : xs.length - 1;
    lev.forEach((z, l) => { if (h < z + p) return; const o = 1 - k(t, .28 + l * .08, .3);
      for (let i = 0; i < bays(l); i++) { const a = xs[i] + (i ? p / 2 : p), b = xs[i + 1] - (i === xs.length - 2 ? p : p / 2); if (b - a < 1) continue;
        B.push([a, 0, z, b - a, p, p, R]); B.push([a, D - p, z, b - a, p, p, R]);
        if (l < 2) B.push([a, 0 - 34 * o, wood(z), b - a, D, 2, OAK, { g: 'x', a: 1 - o * .9 }]); }
      if (l < 2) xs.forEach((x, i) => { if (i > bays(l)) return; const a = i === xs.length - 1 ? x - p : i ? x - p / 2 : 0; B.push([a, p, z, p, D - 2 * p, p, R]); }); });
    if (h > H - 1) { const o = 1 - k(t, .46, .32); B.push([-.6, -.6, H + 40 * o, w + 1.2, D + 1.2, 2.6, OAK, { g: 'x', a: 1 - o }]); }
    const m = k(t, 1.32, .42, io); if (m > 0 && w > 178) B.push([120 + p / 2, D - .6, 14.4, 60 - p * 1.5, .5, (H - p - 14.4) * m, R, { mesh: 1 }]);
    const dr = k(t, 1.75, .34); if (dr > 0) { const y = mix(-40, -1, dr), op = 15 * Math.sin(Math.PI * cl((t - 2.12) / .5)); B.push([60 + p / 2 + 1, y - op + 2, 47, 60 - p - 2, D - 4 - (0), H - 52, WHITE, { a: dr }]); B.push([60 + p / 2 + .5, y - op, 47, 60 - p - 1, 2, H - 49.5, WHITE, { a: dr }]); B.push([82, y - op - 1.8, 73, 16, 1.6, 1.4, INK, { a: dr }]); }
    return { B, w, d: D, h: H + 2.6, name: 'קונסולת מתכת' };
  }
  function desk(t) {
    const B = [], D = 78, w = mix(140, 180, k(t, .55, .5, io)), lift = k(t, 1.15, .55, io) - k(t, 1.95, .5, io), H = 74 + 44 * lift, two = k(t, 2.5, .5, back), L = WHITE;
    const one = (y0, dy, fly, a, flip) => { const y = y0 + dy, z = H - 2.8, yc = y + D / 2;
      for (const x of [8, w - 16]) { B.push([x, y + 5, 0, 8, D - 10, 2.6, L, { a }]); B.push([x + .5, yc - 3.5, 2.6, 7, 7, 40, L, { a }]); B.push([x + 1.7, yc - 2.3, 42.6, 4.6, 4.6, z - 47, shade2(L), { a }]); B.push([x, y + 9, z - 4.4, 8, D - 18, 4.4, L, { a }]); }
      B.push([16, yc - 3, z - 4, w - 32, 6, 3.6, L, { a }]);
      B.push([0, y, z + fly, w, D, 2.8, OAK, { g: 'x', a }]); if (fly < 1) B.push([w / 2 - 4, flip ? y + 6 : y + D - 14, H + fly, 8, 8, .5, INK, { a }]); };
    const land = 40 * (1 - k(t, .16, .36));
    if (two > .001) one(D + 4, 60 * (1 - two), 0, cl(two * 1.6), 1);
    one(0, 0, land, k(t, 0, .2), 0);
    if (two > .6) { const s = k(t, 2.85, .4, back); B.push([4, D + 1.2, H - 8, w - 8, 1.8, Math.max(.5, 44 * s), Y]); }
    return { B, w, d: D + (D + 4) * cl(two), h: H, v: lift > .02 || (t > 1.1 && t < 2.5) ? 1 : 0, name: two > .3 ? 'עמדות עבודה' : 'שולחן מתכוונן' };
  }
  function kitchen(t) {
    const B = [], D = 60, w = mix(120, 180, k(t, .7, .55, io)), H = 87, th = 2, rise = k(t, 0, .34), h = H * rise, F = OAK, cols = []; for (let x = 0; x < w - .01; x += 60) cols.push([x, Math.min(60, w - x)]);
    B.push([2, 5, 0, w - 4, D - 7, 8, INK]); B.push([0, 0, 8, w, D, Math.max(.5, h - 8), WHITE]);
    B.push([-.6, -3, H + 34 * (1 - k(t, .2, .32)), w + 1.2, D + 3, 3, WHITE, { a: k(t, .16, .15) }]);
    cols.forEach(([x, c], i) => { if (c < 3) return; const a = i < 2 ? k(t, .26 + i * .07, .16) : 1, fly = i < 2 ? 40 * (1 - k(t, .26 + i * .07, .32)) : 0, n = i ? 1 : 3, g = .7;
      for (let q = 0; q < n; q++) { const hh = (H - 9.6) / n, z = 9 + q * hh, o = n > 1 && q === 2 ? 26 * Math.sin(Math.PI * cl((t - 2.5) / .6)) : 0; if (o > 1) B.push([x + 3, -1 - o, z + 3, c - 6, o + 1, hh - 9, WHITE]); if (h > z + hh - 1) { B.push([x + g / 2, -2.2 - fly - o, z, c - g, 2, hh - g, F, { a, g: 'z' }]); if (c > 26) B.push(n > 1 ? [x + c / 2 - 9, -4 - fly - o, z + hh - 6, 18, 1.7, 1.4, INK, { a }] : [i % 2 ? x + c - 5 : x + 4, -4.2 - fly, z + hh - 27, 1.4, 1.8, 19, INK, { a }]); } } });
    /* the sink and its tap */
    const s = k(t, .5, .25); if (s > 0) { B.push([68, 14, H + 3, 44, 32, .4, '#4A4844', { a: s }]); B.push([71, 17, H + 3.4, 38, 26, .2, '#33322F', { a: s }]); B.push([89, 49, H + 3, 2.2, 2.2, 24 * s, INK, { a: s }]); B.push([89, 34, H + 25 * s, 2.2, 15, 2, INK, { a: s }]); }
    /* the wall and the upper cabinets with their flaps */
    const U = 142, uh = 42, ud = 34, y0 = D - ud, dy = 46 * (1 - k(t, .34, .36)), al = k(t, .32, .16);
    if (al > 0) { B.push([0, D + .2, H + 3, w, .8, (U - H - 3) * k(t, .3, .3), '#D9D4C9', { a: al }]); const z = U + dy;
      B.push([0, D - 1, z, w, 1, uh, '#DAD6CD', { a: al }]); B.push([0, y0, z, w, ud - 1, th, WHITE, { a: al }]); B.push([0, y0, z + uh - th, w, ud - 1, th, WHITE, { a: al }]);
      [0, ...cols.slice(1).map(c => c[0] - th / 2), w - th].forEach(x => B.push([x, y0, z + th, th, ud - 1, uh - 2 * th, WHITE, { a: al }]));
      cols.forEach(([x, c], i) => { if (c < 3) return; const b = 1.42 + i * .13, open = k(t, b, .5, back) - k(t, 2.62 + i * .1, .62, io), A = Math.max(0, open) * 1.86, L = uh - .8; if (A > .1 && c > 8) B.push([x + 2, y0 + 3, z + 20, c - 4, ud - 5, 1.6, WHITE]);
        const lo = Math.min(0, -Math.cos(A) * L), sn = Math.sin(A) * L; B.push([x + .4, y0 - sn - 2.4, z + uh - .4 + lo, c - .8, sn + 2.3, Math.max(2, -lo) + (A > 1.57 ? -Math.cos(A) * L : 0), Y, { a: al, flap: { y: y0, z: z + uh - .4, L, A } }]); }); }
    return { B, w, d: D, h: U + uh, name: 'מטבחון' };
  }
  const shade2 = c => blend(c, '#777777', .28);

  const SC = [[cabinet, 4.0, 1.12], [console_, 3.0, 1.3], [kitchen, 3.75, 1.1], [desk, 3.9, 1.12]], TOTAL = SC.reduce((s, q) => s + q[1], 0), CUT = .22;

  /* ---- drawing ---- */
  const hit = (a, b) => a.r > b.l + .2 && b.r > a.l + .2 && a.b > b.t + .2 && b.b > a.t + .2;
  function order(B) {   /* far to near: a box behind, to the left of, or under another is painted first */
    const n = B.length, e = .05, dep = Array.from({ length: n }, () => []), done = new Uint8Array(n), res = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j || !hit(B[i], B[j])) continue; const a = B[i], b = B[j];
      if (a.y >= b.y + b.d - e || a.x + a.w <= b.x + e || a.z + a.h <= b.z + e) if (!(b.y >= a.y + a.d - e || b.x + b.w <= a.x + e || b.z + b.h <= a.z + e)) dep[j].push(i); }
    const go = i => { if (done[i]) return; done[i] = 1; dep[i].forEach(go); res.push(B[i]); };
    B.map((b, i) => [b.x - b.y + b.z * .5, i]).sort((p, q) => p[0] - q[0]).forEach(q => go(q[1])); return res;
  }
  function paint(g, B, u, lw) {
    const P = (x, y, z) => [px(x, y) * u, py(x, y, z) * u];
    const poly = (q, c) => { g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } g.stroke(); };
    const L = B.filter(b => b[3] > .05 && b[4] > .05 && b[5] > .05).map(([x, y, z, w, d, h, c, o]) => ({ x, y, z, w, d, h, c, o: o || {}, l: px(x, y), r: px(x + w, y + d), t: py(x, y + d, z + h), b: py(x + w, y, z) }));
    g.lineJoin = 'round';
    for (const b of order(L)) { const { x, y, z, w, d, h, c, o } = b, X = x + w, Yy = y + d, Z = z + h; g.globalAlpha = o.a === undefined ? 1 : cl(o.a); if (g.globalAlpha < .01) continue;
      g.lineWidth = lw; g.strokeStyle = 'rgba(28,28,26,.6)';
      const fr = [P(x, y, z), P(X, y, z), P(X, y, Z), P(x, y, Z)];
      if (o.mesh) { g.save(); g.beginPath(); fr.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip(); g.strokeStyle = shade(c, .92); g.lineWidth = lw * 1.1; g.beginPath(); const sx = 5.4, sz = 3.4, m = Math.ceil(w / sx) + Math.ceil(h / sz) * 2;
        for (let i = -m; i < m; i++) { g.moveTo(...P(x + i * sx, y, z)); g.lineTo(...P(x + i * sx + h / sz * sx, y, Z)); g.moveTo(...P(x + i * sx, y, Z)); g.lineTo(...P(x + i * sx + h / sz * sx, y, z)); } g.stroke(); g.restore(); g.strokeStyle = shade(c, .9); g.lineWidth = lw * 1.4; poly(fr); continue; }
      if (o.flap) { /* a leaf hinged along its top edge: it swings out and up on its arms and comes down softly */
        const { y: y0, z: z1, L, A } = o.flap, u1 = [-Math.sin(A), -Math.cos(A)], n = [-Math.cos(A), Math.sin(A)], Q = (xx, s, m) => P(xx, y0 + u1[0] * s + n[0] * m, z1 + u1[1] * s + n[1] * m);
        if (A > .15) { g.strokeStyle = GREY; g.lineWidth = lw * 2; g.beginPath(); for (const xx of [x + 3, X - 3]) { g.moveTo(...P(xx, y0 + 9, z1 - 17)); g.lineTo(...Q(xx, L * .42, 0)); } g.stroke(); g.lineWidth = lw; g.strokeStyle = 'rgba(28,28,26,.6)'; }
        if (Math.sin(A) > Math.cos(A)) poly([Q(x, L, 0), Q(X, L, 0), Q(X, L, 2), Q(x, L, 2)], shade(c, .84)); else poly([Q(x, 0, 0), Q(X, 0, 0), Q(X, 0, 2), Q(x, 0, 2)], shade(c, 1.05));
        poly([Q(x, 0, 2), Q(X, 0, 2), Q(X, L, 2), Q(x, L, 2)], shade(c, mix(.93, 1.05, cl(Math.sin(A))))); poly([Q(X, 0, 0), Q(X, 0, 2), Q(X, L, 2), Q(X, L, 0)], shade(c, .76));
        if (w > 26) { const m = x + w / 2; g.fillStyle = INK; g.beginPath(); [[m - 9, L - 6], [m + 9, L - 6], [m + 9, L - 4], [m - 9, L - 4]].forEach((q, i) => { const p = Q(q[0], q[1], 2.4); i ? g.lineTo(...p) : g.moveTo(...p); }); g.closePath(); g.fill(); } continue; }
      const sd = [P(X, y, z), P(X, Yy, z), P(X, Yy, Z), P(X, y, Z)], tp = [P(x, y, Z), P(X, y, Z), P(X, Yy, Z), P(x, Yy, Z)];
      poly(fr, shade(c, .93)); poly(sd, shade(c, .76)); poly(tp, shade(c, 1.05));
      if (o.g) { g.strokeStyle = 'rgba(92,58,24,.28)'; g.lineWidth = lw * .8; g.beginPath();
        if (o.g === 'z' && w > 12 && h > 12) for (let i = 1; i < 6; i++) { const a = x + w * (i / 6 + ((i * 37 % 10) - 5) / 130); g.moveTo(...P(a, y, z + h * (i % 2 ? .02 : .2))); g.lineTo(...P(a, y, z + h * (i % 3 ? .98 : .7))); }
        if (o.g === 'x' && d > 12) for (let i = 1; i < 7; i++) { const a = y + d * (i / 7 + ((i * 37 % 10) - 5) / 130); g.moveTo(...P(x + w * (i % 2 ? .02 : .24), a, Z)); g.lineTo(...P(x + w * (i % 3 ? .98 : .66), a, Z)); }
        g.stroke(); } }
    g.globalAlpha = 1;
  }

  function mount(host) {
    if (host._bl) return; const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'display:block;width:100%;height:100%'; host.textContent = ''; host.appendChild(cv);
    let W = 0, H = 0, dpr = 1, T = 0, last = 0, on = false, seen = false, stop = false, id = 0, step = 0;
    const still = () => stop || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still') || !!window.MR_STILL;
    const size = () => { W = host.clientWidth; H = host.clientHeight; dpr = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); draw(); };
    const at = T => { let t = T % TOTAL, i = 0; while (t >= SC[i][1]) t -= SC[i++][1]; return [i, t]; };
    /* the camera: the middle of the piece and its size, followed with a short delay */
    const fit = (m, z, w, h) => { const l = px(0, 0) - (m.v ? 34 : 20), r = px(m.w, m.d) + 5, a = py(0, m.d, m.h) - 14, b = py(m.w, 0, 0) + 13; return { cx: (l + r) / 2, cy: (a + b) / 2, z: Math.min(z, w / (r - l), h / (b - a)) }; };
    let cam = null;
    function draw() {
      if (!W || !H) return; const [i, t] = at(T), [f, dur, zoom] = SC[i], m = f(t), out_ = cl((t - (dur - CUT)) / CUT), inn = cl(t / .16);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const lab = Math.max(13, Math.min(17, W / 21)), base = Math.min(W / 262, (H - lab * 2.4) / 262), hh = H - lab * 2.1, c = fit(m, zoom, W / base, hh / base); if (!cam || !step) cam = c; else { const q = 1 - Math.exp(-step * 11); cam = { cx: mix(cam.cx, c.cx, q), cy: mix(cam.cy, c.cy, q), z: mix(cam.z, c.z, q) }; }
      const u = base * cam.z * (1 + .05 * Math.pow(1 - inn, 2)), lw = Math.max(.6, u * .75);
      g.save(); g.translate(W / 2 - cam.cx * u, hh / 2 - cam.cy * u);
      /* the shadow on the floor */
      const P = (x, y, z) => [px(x, y) * u, py(x, y, z) * u]; g.globalAlpha = 1 - out_; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); [[-6, -8], [m.w + 4, -8], [m.w + 4, m.d + 2], [-6, m.d + 2]].forEach((q, j) => { const p = P(q[0], q[1], 0); j ? g.lineTo(...p) : g.moveTo(...p); }); g.closePath(); g.fill(); g.globalAlpha = 1;
      /* a cut: the parts leave upwards one after another, very fast */
      const B = out_ ? m.B.map((b, j) => { const q = cl(out_ * 1.5 - (j % 7) * .07), n = b.slice(); n[2] += q * q * 70; return n; }) : m.B;
      paint(g, B, u, lw); cv.style.opacity = 1 - out_ * out_;
      /* the dimension lines: the same numbers the piece is drawn from */
      const dim = (a, b, txt, n, al, side) => { g.globalAlpha = al; g.strokeStyle = g.fillStyle = Y; g.lineWidth = Math.max(1.6, u * 1.5); g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); for (const e of [a, b]) { g.moveTo(e[0] - n[0], e[1] - n[1]); g.lineTo(e[0] + n[0], e[1] + n[1]); } g.stroke();
        g.font = `700 ${lab}px Heebo, Arial, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.direction = 'rtl'; const x = (a[0] + b[0]) / 2 + side[0], y = (a[1] + b[1]) / 2 + side[1]; g.fillText(txt, x, y); g.globalAlpha = 1; };
      const fr = -15, wA = k(t, .12, .2) * (1 - out_); dim(P(0, fr, 0), P(m.w, fr, 0), Math.round(m.w) + ' ס״מ', [-3.2, 5.4], wA, [-lab * .55, lab * .95]);
      if (m.v) dim(P(-13, 0, 0), P(-13, 0, m.h), String(Math.round(m.h)), [5, 2.9], (i ? Math.min(1, k(t, 1.1, .2)) * (1 - k(t, 2.35, .15)) : k(t, 1.75, .2)) * (1 - out_), [-lab * .55, 0]);
      g.restore();
      /* what it is, in one line */
      g.globalAlpha = k(t, .06, .18) * (1 - out_); g.fillStyle = '#fff'; g.font = `700 ${lab}px Heebo, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = 'rtl'; g.fillText(m.name, W / 2, H - lab * .45); g.globalAlpha = 1;
    }
    const go = dt => { T = (T + dt) % TOTAL; step = dt; draw(); step = 0; };
    const tick = n => { id = 0; if (!on) return; const dt = Math.min(50, n - (last || n)) / 1000; last = n; go(dt); id = requestAnimationFrame(tick); };
    const run = () => { const yes = seen && !document.hidden && !still(); if (yes === on) return; on = yes; last = 0; if (on) id = requestAnimationFrame(tick); else { cancelAnimationFrame(id); } };
    host._bl = { go, set: v => { T = v; cam = null; draw(); }, stop: v => { stop = v; run(); }, get stopped() { return still(); }, total: TOTAL };
    T = 2.3; new ResizeObserver(size).observe(host); size();   /* 2.3: the cabinet complete, a good still */
    if (!still()) T = 0;
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }, { threshold: .15 }).observe(host); document.addEventListener('visibilitychange', run);
    new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.fonts && document.fonts.load) document.fonts.load('700 16px Heebo').then(draw).catch(() => {});
    /* the stop button stands beside the link, not inside it */
    const card = host.closest('a'); if (card && card.parentNode) { const box = document.createElement('div'); box.style.cssText = 'position:relative;max-width:1200px;margin:0 auto'; card.parentNode.insertBefore(box, card); box.appendChild(card);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mb3d-stop'; b.style.cssText = 'position:absolute;top:14px;left:14px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;cursor:pointer;z-index:3';
      const ui = () => { const s = still(); b.setAttribute('aria-label', s ? 'להפעיל את האנימציה' : 'לעצור את האנימציה'); b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">${s ? '<path d="M8 5v14l11-7z"/>' : '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>'}</svg>`; };
      b.onclick = () => { host._bl.stop(!stop); ui(); }; ui(); if (!still()) box.appendChild(b); }
  }
  const all = () => document.querySelectorAll('[data-build-loop]').forEach(mount);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', all) : all();
})();
