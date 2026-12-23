/* MODULARY - a plunge saw on a guide rail cuts a headline out of a butcher block. © MODULARY
   <div class="msaw" data-text="..." data-hide=".selector of the plain heading"></div>
   The block gives nothing away: rail down, saw plunges and runs, the headline appears behind it and the chips pile up. */
(function () {
  'use strict';
  var me = document.currentScript, BASE = me ? me.src.replace(/[^/]*$/, '') : '';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = '#1c1c1a', YEL = '#f7d95c', TAU = Math.PI * 2;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function start(root, wood, mark) {
    var text = root.dataset.text || 'נגרות אמן';
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.setAttribute('aria-hidden', 'true'); root.appendChild(c);
    var bar = document.createElement('div'); bar.className = 'msaw-bar';
    var touch = window.matchMedia && matchMedia('(hover: none)').matches;
    bar.innerHTML = '<span class="msaw-hint">' + (touch ? 'העבירו אצבע ונקו את השולחן' : 'העבירו את העכבר על השבבים ונקו את השולחן') + '</span><button type="button">לנסר שוב</button>';
    root.appendChild(bar);
    if (still) bar.firstChild.remove(), bar.firstChild.remove();

    var D, W = 0, H, fs, R, tx, tw, base, tab, x0, x1, BIN = 4, nb, front, top, topY, block, woodT, S, bl, br, bt, BH, DX, DY, railT, rail = {}, jag, over, ghost, sg, sprites = [];
    var air = [], rest = [], dirty = false, phase = 'wait', T = 0, cut, saw = {}, raf = 0, last = 0, spin = 0, debt = 0, vis = false, SLAB, PASS, RT;

    function layout() {
      W = root.clientWidth; if (!W) return;
      D = Math.min(2, window.devicePixelRatio || 1);
      var small = W < 620;
      x0 = small ? 2 : W * .03; x1 = W - x0;
      fs = 100; g.font = '800 100px Heebo, Assistant, Arial, sans-serif';
      var m = g.measureText(text).width / 100, q0 = small ? .39 : .43;
      fs = Math.min((x1 - x0) / (m + .24 + q0 * (small ? 4 : 4.5)), 190);
      R = fs * q0; tw = m * fs; bl = x0 + R * 3; br = bl + tw + fs * .2; tx = br - fs * .1; RT = Math.max(5, R * .1);
      ghost = null; SLAB = small ? 9 : 15;
      BH = fs * .9; tab = Math.round(R * 2.75 + BH + (small ? 8 : 14)); base = Math.round(tab - fs * .26); bt = base - fs * .635; BH = tab - bt; H = Math.round(tab + SLAB + (small ? 18 : 34));
      DX = Math.round(fs * .06); DY = Math.round(fs * .05); railT = bt - DY * .5 - RT; over = R * 1.05;
      c.width = Math.round(W * D); c.height = Math.round(H * D); c.style.height = H + 'px';
      PASS = small ? 4.4 : 5.6;
      nb = Math.ceil(W / BIN) + 1; front = new Float32Array(nb); top = new Float32Array(nb); rail.p = new Float32Array(nb); jag = []; for (var z = 0; z < nb; z++) jag.push(rnd(-1, 1)); topY = new Float32Array(nb).fill(1e4);

      var font = '800 ' + fs + 'px Heebo, Assistant, Arial, sans-serif';
      function txt(k) { k.font = font; k.textAlign = 'right'; k.direction = 'rtl'; k.textBaseline = 'alphabetic'; }
      // butcher block: glued staves of the same board, the very same wood for the block and for the letters
      var wt = cv(W * D, H * D), wk = wt.getContext('2d'); wk.scale(D, D); wk.fillStyle = '#c99a62'; wk.fillRect(0, 0, W, H);
      var rows = small ? 4 : 5, sh = BH / rows, seed = [.12, .55, .31, .78, .05, .62, .4, .9, .22, .7];
      for (var ro = 0; ro < rows; ro++) {
        var xx = bl - fs * (.3 + (ro * .47) % 1.1), n2 = ro, yy = bt + ro * sh;
        while (xx < br) {
          var len = fs * (1.25 + ((n2 * .37) % .6));
          wk.save(); wk.beginPath(); wk.rect(xx, yy, len, sh + .6); wk.clip();
          if (wood) { wk.translate(xx, yy); wk.rotate(-Math.PI / 2); var sw = 150 * (small ? .8 : 1), off = seed[n2 % 10] * (512 - 512 * sh / sw); for (var q1 = 0; q1 < len; q1 += sw * 1.6) wk.drawImage(wood, off, 0, 512 * sh / sw, 512, -sh, q1, sh, sw * 1.6 + 1); }
          wk.restore(); wk.fillStyle = ['rgba(255,226,170,.16)', 'rgba(90,48,12,.13)', 'rgba(255,240,210,.05)', 'rgba(120,66,20,.2)'][(n2 * 3 + ro) % 4]; wk.fillRect(xx, yy, len, sh);
          wk.fillStyle = 'rgba(70,38,10,.5)'; wk.fillRect(xx, yy, 1, sh); xx += len; n2++;
        }
        if (ro) { wk.fillStyle = 'rgba(70,38,10,.5)'; wk.fillRect(bl, yy - .5, br - bl, 1); wk.fillStyle = 'rgba(255,236,200,.25)'; wk.fillRect(bl, yy + .5, br - bl, 1); }
      }
      function box(k, a, b, y, y2, face) {                    // a solid piece: front, top and right side
        k.fillStyle = '#e2bd85'; k.beginPath(); k.moveTo(a, y); k.lineTo(a + DX, y - DY); k.lineTo(b + DX, y - DY); k.lineTo(b, y); k.fill();
        k.fillStyle = '#7a4d25'; k.beginPath(); k.moveTo(b, y); k.lineTo(b + DX, y - DY); k.lineTo(b + DX, y2 - DY); k.lineTo(b, y2); k.fill();
        k.drawImage(wt, a * D, y * D, (b - a) * D, (y2 - y) * D, a, y, b - a, y2 - y); if (face) { k.fillStyle = face; k.fillRect(a, y, b - a, y2 - y); }
      }
      function edge(k, a, b, y, y2) { var e = k.createLinearGradient(0, y, 0, y2); e.addColorStop(0, 'rgba(255,240,210,.14)'); e.addColorStop(1, 'rgba(70,36,8,.2)'); k.fillStyle = e; k.fillRect(a, y, b - a, y2 - y); }
      block = cv(W * D, H * D); var bk = block.getContext('2d'); bk.scale(D, D); box(bk, bl, br, bt, tab); edge(bk, bl, br, bt, tab); bk.fillStyle = 'rgba(255,244,220,.5)'; bk.fillRect(bl, bt, br - bl, 1);
      // what is hidden inside: the letters, standing on a recessed base cut from the same block
      function shape(col) { var o = cv(W * D, H * D), k = o.getContext('2d'); k.scale(D, D); txt(k); k.beginPath(); k.rect(0, 0, W, tab); k.clip(); if (col) k.fillStyle = col; k.fillText(text, tx, base); return o; }
      var f = shape(), k = f.getContext('2d'); k.globalCompositeOperation = 'source-in'; k.drawImage(wt, 0, 0, W, H); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(255,232,190,.2)'; k.fillRect(0, 0, W, H); edge(k, 0, W, bt, tab);
      var sd = shape('#643c1a'), n = Math.max(2, Math.round(DX * D));
      woodT = cv(W * D, H * D); var w = woodT.getContext('2d'); w.scale(D, D);
      box(w, bl, br, base + fs * .035, tab, 'rgba(66,34,8,.6)'); w.setTransform(1, 0, 0, 1, 0, 0);
      for (var i = n; i > 0; i--) w.drawImage(sd, i, -i * DY / DX);
      w.drawImage(f, 0, 0);
      // where a chip can rest on a letter
      var px = w.getImageData(0, 0, woodT.width, woodT.height).data;
      for (i = 0; i < nb; i++) { var X = Math.min(woodT.width - 1, Math.round(i * BIN * D)); for (var y = 0; y < woodT.height; y++) if (px[(y * woodT.width + X) * 4 + 3] > 128) { topY[i] = y / D + 1; break; } }
      S = cv(W * D, H * D); sg = S.getContext('2d');
      makeSprites(small ? .66 : 1);
    }

    function makeSprites(z) {
      sprites = []; var cols = [['#e9c78f', '#b98a50'], ['#d9ac6c', '#9c6c36'], ['#f3dcae', '#c79f66'], ['#c48f50', '#83562a']];
      for (var i = 0; i < 28; i++) {
        var u = cols[i % 4], kind = i % 7, s = cv(34 * D * z, 34 * D * z), k = s.getContext('2d'); k.scale(D * z, D * z); k.translate(17, 17); k.lineCap = 'round'; k.lineJoin = 'round';
        k.shadowColor = 'rgba(50,28,8,.4)'; k.shadowBlur = 1.5 * D; k.shadowOffsetY = 1 * D;
        if (kind < 3) {                                       // a shaving that has rolled in on itself
          var turns = rnd(.55, 1.15), r0 = rnd(6, 9), sq = rnd(.45, .75), a, r, j, N = 26;
          for (var pass = 0; pass < 2; pass++) { k.beginPath(); for (j = 0; j <= N; j++) { a = j / N * turns * TAU; r = r0 * (1 - .8 * j / N); k[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * sq - pass * .9); } k.strokeStyle = u[1 - pass]; k.lineWidth = pass ? 1.7 : 3; k.stroke(); k.shadowColor = 'transparent'; }
        } else if (kind < 4) {                                // a long, thin, wavy shaving
          var l2 = rnd(9, 13), h2 = rnd(2.5, 5); for (var ps = 0; ps < 2; ps++) { k.beginPath(); k.moveTo(-l2, 1 - ps * .8); k.bezierCurveTo(-l2 * .4, -h2 - ps * .8, l2 * .2, h2 - ps * .8, l2, -1.5 - ps * .8); k.strokeStyle = u[1 - ps]; k.lineWidth = ps ? 1.5 : 2.6; k.stroke(); k.shadowColor = 'transparent'; }
        } else if (kind < 5) {                                // a bent flake
          var L = rnd(5, 9), b = rnd(2, 5); k.beginPath(); k.moveTo(-L, 0); k.quadraticCurveTo(0, -b * 1.6, L, 0); k.quadraticCurveTo(0, -b * .3 + 2, -L, 0); k.fillStyle = u[0]; k.fill(); k.shadowColor = 'transparent'; k.strokeStyle = u[1]; k.lineWidth = .7; k.stroke();
        } else { k.fillStyle = u[kind - 5]; k.beginPath(); for (j = 0; j < 3; j++) { k.rect(rnd(-4, 3), rnd(-3, 3), rnd(1.4, 3.2), rnd(1.2, 2.4)); } k.fill(); }
        sprites.push(s);
      }
    }
    function stamp(k, o) { var s = sprites[o.s]; k.setTransform(1, 0, 0, 1, o.x * D, o.y * D); k.rotate(o.a); k.drawImage(s, -s.width / 2, -s.height / 2); }
    function bump(arr, i, v) { for (var d = -2; d <= 2; d++) if (i + d >= 0 && i + d < nb) arr[i + d] = Math.max(0, arr[i + d] + v * (3 - Math.abs(d)) / 9); }
    function settle(o, arr, i, y) {
      o.x = Math.max(1, Math.min(W - 1, o.x)); o.y = y - rnd(0, 3); o.a = rnd(-.5, .5); o.i = i; o.arr = arr; o.v = (arr === front ? .33 : .5) * R / 72 * 9; bump(arr, i, o.v);
      rest.push(o); stamp(sg, o);
    }
    function step(o, dt) {                                    // true while the chip is still flying
      o.vy += 1150 * dt; var dr = Math.exp(-o.dr * dt); o.vx *= dr; o.vy *= Math.exp(-o.dr * .55 * dt); o.x += o.vx * dt; var py = o.y; o.y += o.vy * dt; o.a += o.w * dt;
      if (o.y > H + 20) return false;
      if (o.vy <= 0) return true;
      var i = Math.round(o.x / BIN), j;
      if (i < 0 || i >= nb) return true;
      if (o.top && rail.on && o.x > rail.a && o.x < rail.b) { var ry = railT - rail.p[i]; if (rail.p[i] < R * .16 && py <= ry + 3 && o.y >= ry) { settle(o, rail.p, i, ry); return false; } }
      if (o.top && !rail.on && cut === -99 && topY[i] < 1e4 && top[i] < R * .16) { var ty = topY[i] - top[i]; if (py <= ty + 3 && o.y >= ty) { settle(o, top, i, ty); return false; } }
      if (o.x > x0 && o.x < x1 && !o.fell) {
        var fy = tab - front[i];
        if (o.y >= fy) {
          if (py > tab + 6) { o.fell = 1; return true; }
          var lo = Math.ceil((x0 + 8) / BIN), hi = Math.floor((x1 - 8) / BIN); i = Math.max(lo, Math.min(hi, i)); for (var n = 0; n < 14; n++) { j = i; if (i > lo + 1 && front[i - 2] < front[j] - 3) j = i - 2; if (i < hi - 1 && front[i + 2] < front[j] - 3) j = i + 2; if (j === i) break; i = j; }
          o.x = i * BIN + rnd(-2, 2); settle(o, front, i, tab - front[i]); return false;
        }
      }
      return true;
    }
    function spawn(x, y, back) {
      var f = R / 72, o = { x: x + rnd(-4, 6) * f, y: y + rnd(-3, 5) * f, s: Math.floor(Math.random() * sprites.length), a: rnd(0, TAU), w: rnd(-11, 11), dr: rnd(.5, 1.5), top: Math.random() < .5 };
      if (back) { var an = rnd(-1.35, -.35), v = rnd(170, 760) * Math.sqrt(f); o.vx = Math.cos(an) * v; o.vy = Math.sin(an) * v; }
      else { o.vx = rnd(-170, 90) * f; o.vy = rnd(-160, 30) * f; }
      air.push(o);
    }

    function ph(t, a, d) { return Math.max(0, Math.min(1, (t - a) / d)); }
    function place(t) {                                       // the whole job, t in seconds
      var sx = br - R * .35, ex = bl - R * 1.12, px = x0 + R * 1.42, a = 2.5, b = a + PASS, e;
      // 1. the rail comes down on the block   2. the saw is set on it   3. it plunges   4. it runs   5. saw off, rail off
      rail.a = x0; rail.b = x1; e = ease(ph(t, .5, .7)); rail.al = ph(t, .5, .35); rail.y = railT - (1 - e) * R * .9;
      var off = ph(t, b + .75, .6); if (off > 0) { rail.al = 1 - off; rail.y = railT - ease(off) * R * .5; }
      var was = rail.on; rail.on = t > 1.15 && off < .02; if (was && !rail.on) drop();
      saw.al = ph(t, 1.15, .35); saw.on = ph(t, 1.6, .5); saw.cut = false; saw.dp = .82 * ease(ph(t, 1.95, .5)); saw.x = sx; saw.y = railT - (1 - ease(ph(t, 1.15, .45))) * R * .55; cut = 1e4;
      if (t >= 1.95) cut = br + DX + over - ph(t, 2.05, .45) * (DX + over + R * .35);
      if (t >= 2.1) saw.cut = true;
      if (t >= a && t < b) { var u = (t - a) / PASS; u += .025 * Math.sin(u * TAU * 2); saw.x = sx + (ex - sx) * u; saw.y = railT + Math.sin(t * 47) * .4; cut = saw.x; }
      if (t >= b) { saw.x = ex; cut = ex; saw.cut = false; saw.on = 1 - ph(t, b, .8); saw.dp = .82 * (1 - ease(ph(t, b, .45)));
        if (cut + over > bl - 1) cut -= ph(t, b, .3) * over;
        e = ph(t, b + .5, 1); saw.x = ex + (px - ex) * ease(e); saw.y = railT + (tab - railT) * ease(e) * ease(e); }
      if (off > 0) cut = -99;
      return t >= b + 1.6;
    }
    function drop() {                                         // the rail is lifted: what lay on it falls on the letters
      rest = rest.filter(function (o) { if (o.arr !== rail.p) return true; o.vx = rnd(-26, 26); o.vy = rnd(-70, 10); o.w = rnd(-6, 6); o.dr = .8; o.fell = 0; o.top = Math.random() < .8; air.push(o); return false; });
      rail.p.fill(0); dirty = true;
    }
    function bite(x) { var i = Math.max(0, Math.min(nb - 1, Math.round(x / BIN))), v = (x - cut) / over; return v <= 0 ? 0 : v >= 1 ? BH + DY + 9 : Math.pow(v, 1.25) * (BH + DY) + jag[i] * R * .07; }
    function drawBlock(k) {                                   // whatever the saw has not eaten yet
      if (cut === -99) return; k.save(); k.setTransform(D, 0, 0, D, 0, 0); k.beginPath(); k.moveTo(bl - 1, tab + 1); k.lineTo(bl - 1, bt - DY - 1);
      var x; if (cut > bl) k.lineTo(Math.min(cut, br + DX + 1), bt - DY - 1);
      for (x = Math.max(bl, cut); x <= br + DX + BIN; x += BIN) k.lineTo(x, Math.min(tab + 1, bt - DY - 1 + bite(x)));
      k.lineTo(br + DX + BIN, tab + 1); k.closePath(); k.clip(); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(block, 0, 0); k.restore();
      if (cut < br + DX && cut + over > bl) { k.save(); k.setTransform(D, 0, 0, D, 0, 0); k.beginPath(); var st = 0; for (x = Math.max(bl, cut); x <= Math.min(br, cut + over); x += BIN) { var yy = Math.min(tab, bt - DY - 1 + bite(x)); if (yy > bt) k[st++ ? 'lineTo' : 'moveTo'](x, yy); } k.strokeStyle = '#f2d7a4'; k.lineWidth = Math.max(1.5, R * .035); k.lineJoin = 'round'; k.stroke(); k.restore(); }
    }
    function drawRail(k) {
      if (!(rail.al > 0)) return; k.save(); k.setTransform(D, 0, 0, D, 0, 0); k.globalAlpha = rail.al; var a = rail.a, w = rail.b - rail.a, y = rail.y, h = RT, d = DY * .8, e = DX * .8;
      k.fillStyle = '#cfd4d7'; k.beginPath(); k.moveTo(a, y); k.lineTo(a + e, y - d); k.lineTo(a + w, y - d); k.lineTo(a + w - e, y); k.fill();
      k.strokeStyle = '#33332f'; k.lineWidth = Math.max(1, d * .16); k.beginPath(); k.moveTo(a + e * .6, y - d * .6); k.lineTo(a + w - e * .4, y - d * .6); k.stroke();
      var m = k.createLinearGradient(0, y, 0, y + h); m.addColorStop(0, '#f1f3f4'); m.addColorStop(.35, '#aab0b4'); m.addColorStop(1, '#858b90'); k.fillStyle = m; k.fillRect(a, y, w - e, h);
      k.fillStyle = INK; k.fillRect(a, y + h - Math.max(1, h * .22), w - e, Math.max(1, h * .22));
      k.fillStyle = 'rgba(28,28,26,.6)'; for (var x = a + 8, i = 0; x < a + w - e - 4; x += Math.max(6, R * .12), i++) k.fillRect(x, y + h * .2, .8, i % 5 ? h * .22 : h * .45);
      k.restore();
    }
    function drawSaw(k) {
      if (saw.al <= 0) return;
      k.save(); k.setTransform(D, 0, 0, D, saw.x * D, saw.y * D); k.globalAlpha = saw.al; k.scale(R, R);
      var i, a, cy = -1.0 + saw.dp;
      // motor and handles, behind the housing
      var m = k.createLinearGradient(0, -2.05, 0, -1.1); m.addColorStop(0, '#ffe37a'); m.addColorStop(.5, YEL); m.addColorStop(1, '#d9b22e');
      k.lineCap = 'round'; k.lineJoin = 'round';
      k.strokeStyle = INK; k.lineWidth = .23; k.beginPath(); k.moveTo(.5, -1.62); k.lineTo(.92, -2.02); k.lineTo(1.4, -1.72); k.lineTo(1.3, -1.16); k.stroke();
      k.strokeStyle = m; k.lineWidth = .2; k.beginPath(); k.moveTo(.3, -1.5); k.lineTo(.78, -1.95); k.stroke();
      k.fillStyle = m; k.beginPath(); k.roundRect(-.52, -1.86, .98, .7, .12); k.fill(); k.fillStyle = INK; k.beginPath(); k.roundRect(-.34, -1.94, .62, .12, .05); k.fill(); for (i = 0; i < 4; i++) k.fillRect(-.36 + i * .18, -1.72, .08, .2);
      k.fillStyle = '#33332f'; k.beginPath(); k.roundRect(-1.2, -1.52, .22, .5, .1); k.fill(); k.fillStyle = INK; k.beginPath(); k.roundRect(-1.34, -1.72, .5, .26, .13); k.fill();
      // blade: only what comes out under the shoe
      k.save(); k.beginPath(); k.rect(-1.2, -.06, 2.4, 1.4); k.clip(); k.translate(0, cy); k.rotate(-spin);
      k.beginPath(); for (i = 0; i < 36; i++) { a = i / 36 * TAU; k.lineTo(Math.cos(a) * .92, Math.sin(a) * .92); k.lineTo(Math.cos(a - .04) * 1, Math.sin(a - .04) * 1); }
      k.closePath(); m = k.createRadialGradient(0, 0, .1, 0, 0, 1); m.addColorStop(0, '#8f949a'); m.addColorStop(.55, '#dfe2e5'); m.addColorStop(.82, '#aeb4b9'); m.addColorStop(1, '#f2f4f5'); k.fillStyle = m; k.fill();
      k.strokeStyle = 'rgba(60,64,68,.4)'; k.lineWidth = .014; for (i = 0; i < 6; i++) { k.rotate(TAU / 6); k.beginPath(); k.arc(.66, 0, .2, 2.2, 3.7); k.stroke(); }
      k.restore();
      if (saw.on > .5) { k.save(); k.beginPath(); k.rect(-1.2, -.06, 2.4, 1.4); k.clip(); k.fillStyle = 'rgba(228,231,234,.38)'; k.beginPath(); k.arc(0, cy, .98, 0, TAU); k.fill(); k.restore(); }
      // shoe that rides the rail
      k.fillStyle = '#4a4a46'; k.beginPath(); k.roundRect(-1.4, -.12, 2.8, .12, .03); k.fill(); k.fillStyle = INK; k.beginPath(); k.roundRect(-1.38, -.34, .3, .26, .05); k.fill(); k.beginPath(); k.roundRect(1.08, -.34, .3, .26, .05); k.fill(); k.fillStyle = YEL; k.beginPath(); k.arc(-1.23, -.36, .085, 0, TAU); k.fill();
      // metal housing over the blade
      function plate() { k.beginPath(); k.moveTo(-1.2, -.1); k.lineTo(-1.24, -.62); k.quadraticCurveTo(-1.24, -.8, -1.12, -.92); k.lineTo(-.66, -1.32); k.quadraticCurveTo(-.54, -1.42, -.38, -1.42); k.lineTo(.92, -1.42); k.quadraticCurveTo(1.24, -1.42, 1.24, -1.1); k.lineTo(1.2, -.1); k.closePath(); }
      k.fillStyle = '#6f757a'; k.save(); k.translate(.045, -.035); plate(); k.fill(); k.restore();
      m = k.createLinearGradient(-1, -1.4, .6, 0); m.addColorStop(0, '#dcdfe1'); m.addColorStop(.45, '#b9bec1'); m.addColorStop(1, '#989ea2'); k.fillStyle = m; plate(); k.fill(); k.strokeStyle = 'rgba(40,42,44,.55)'; k.lineWidth = .022; k.stroke();
      k.strokeStyle = 'rgba(255,255,255,.55)'; k.lineWidth = .02; k.beginPath(); k.moveTo(-1.18, -.66); k.quadraticCurveTo(-1.17, -.78, -1.08, -.87); k.lineTo(-.63, -1.27); k.quadraticCurveTo(-.52, -1.36, -.38, -1.36); k.lineTo(.92, -1.36); k.stroke();
      k.fillStyle = '#3c4043'; [[-1.1, -.22], [1.08, -.22], [1.1, -1.24], [-.48, -1.26]].forEach(function (p) { k.beginPath(); k.arc(p[0], p[1], .04, 0, TAU); k.fill(); });
      // depth scale
      k.strokeStyle = '#3c4043'; k.lineWidth = .02; for (i = 0; i <= 8; i++) { a = Math.PI * (1.03 + i * .042); k.beginPath(); k.moveTo(-.1 + Math.cos(a) * .98, -.42 + Math.sin(a) * .98 * .8); k.lineTo(-.1 + Math.cos(a) * (i % 4 ? .92 : .86), -.42 + Math.sin(a) * (i % 4 ? .92 : .86) * .8); k.stroke(); }
      k.fillStyle = YEL; k.fillRect(-.62, -.36, 1.62, .06);
      if (mark) k.drawImage(mark, -.62, -.92, 1.66, 1.66 * 97 / 672);
      k.restore();
    }
    function drawTable(k) {
      var lw = SLAB * .8, lh = H - tab - SLAB, inset = (x1 - x0) * .07;
      k.fillStyle = '#2a2a27'; [x0 + inset, x1 - inset - lw].forEach(function (x) { k.fillRect(x, tab + SLAB, lw, lh); });
      var f = k.createLinearGradient(0, tab + SLAB, 0, H); f.addColorStop(0, 'rgba(248,247,243,0)'); f.addColorStop(1, 'rgba(248,247,243,1)');
      k.globalCompositeOperation = 'destination-out'; var o = k.createLinearGradient(0, tab + SLAB, 0, H); o.addColorStop(.1, 'rgba(0,0,0,0)'); o.addColorStop(1, '#000'); k.fillStyle = o; k.fillRect(0, tab + SLAB, W, lh + 1); k.globalCompositeOperation = 'source-over';
      k.fillStyle = INK; k.fillRect(x0, tab, x1 - x0, SLAB); k.fillStyle = 'rgba(255,255,255,.2)'; k.fillRect(x0, tab, x1 - x0, 1);
    }
    function draw() {
      if (dirty) { sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, S.width, S.height); rest.forEach(function (o) { stamp(sg, o); }); dirty = false; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      g.setTransform(D, 0, 0, D, 0, 0); drawTable(g); g.setTransform(1, 0, 0, 1, 0, 0);
      if (cut < br + DX + 2 || cut === -99) g.drawImage(woodT, 0, 0);
      drawBlock(g); drawRail(g);
      if (saw.al >= 1) drawSaw(g); else if (saw.al > 0) { if (!ghost) ghost = cv(c.width, c.height); var gg = ghost.getContext('2d'), al = saw.al; gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, ghost.width, ghost.height); saw.al = 1; drawSaw(gg); saw.al = al; g.globalAlpha = al; g.drawImage(ghost, 0, 0); g.globalAlpha = 1; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(S, 0, 0);
      for (var i = 0; i < air.length; i++) stamp(g, air[i]);
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    function advance(dt) {
      if (phase === 'run') {
        T += dt; if (place(T)) { phase = 'done'; root.classList.add('is-done'); }
        spin += saw.on * 34 * dt;
        if (saw.cut) { debt += dt * (W < 620 ? 110 : 225); while (debt > 1) { debt--; var u = Math.random(), x = cut + rnd(.05, .95) * over;
          if (u < .5) spawn(saw.x + R * rnd(.3, .8), railT + RT + R * rnd(0, .3), true); else if (x > bl && x < br) spawn(x, Math.min(tab - 4, bt + bite(x)), false); } }
      }
      for (var n = air.length - 1; n >= 0; n--) if (!step(air[n], dt)) { air[n] = air[air.length - 1]; air.pop(); }
    }
    function tick(t) {
      raf = 0; var dt = Math.min(.034, last ? (t - last) / 1000 : .016); last = t;
      advance(dt); draw(); if (vis && (phase === 'run' || air.length || dirty)) wake(); else last = 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(tick); }
    function reset() { air = []; rest = []; front.fill(0); top.fill(0); rail.p.fill(0); rail.on = false; dirty = true; T = 0; debt = 0; place(0); root.classList.remove('is-done'); }
    function run() { reset(); phase = 'run'; last = 0; wake(); }
    function finish() { reset(); phase = 'run'; for (var i = 0; i < 1200 && (phase === 'run' || air.length); i++) advance(1 / 60); draw(); }

    // sweeping the chips off the table
    var lx = 0, ly = 0, lt = 0;
    function sweep(e) {
      var b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, now = performance.now(), dt = Math.max(8, now - lt) / 1000;
      var vx = dt > .15 ? 0 : (x - lx) / dt, vy = dt > .15 ? 0 : (y - ly) / dt; lx = x; ly = y; lt = now;
      if (still || !rest.length || (e.type === 'pointermove' && Math.abs(vx) + Math.abs(vy) < 40)) return;
      var r = Math.max(26, R * .62), hit = false; vx = Math.max(-900, Math.min(900, vx)); vy = Math.max(-700, Math.min(300, vy));
      rest = rest.filter(function (o) {
        var dx = o.x - x, dy = o.y - y; if (dx * dx + dy * dy > r * r) return true;
        bump(o.arr, o.i, -o.v); o.vx = vx * rnd(.35, .8) + dx * rnd(2, 7); o.vy = vy * .3 - rnd(90, 330); o.w = rnd(-12, 12); o.fell = 0; o.top = Math.random() < .2; o.y -= 2; air.push(o); hit = true; return false;
      });
      if (hit) { dirty = true; wake(); }
    }
    c.addEventListener('pointermove', sweep); c.addEventListener('pointerdown', sweep);
    var btn = bar.querySelector('button'); if (btn) btn.addEventListener('click', run);

    layout(); reset(); draw();
    if (root.dataset.hide) document.querySelectorAll(root.dataset.hide).forEach(function (e) { e.classList.add('msaw-sr'); });
    if (still) finish();
    new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting; if (!vis) return;
      if (phase === 'wait' && es[0].intersectionRatio > .55) run(); else if (phase !== 'wait') { last = 0; wake(); }
    }, { threshold: [0, .3, .56, .8] }).observe(c);
    var ow = root.clientWidth, rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (root.clientWidth === ow || !root.clientWidth) return; ow = root.clientWidth; var was = phase; layout(); if (was === 'wait') { reset(); draw(); } else finish(); }, 200); });
    root._saw = { run: run, advance: advance, draw: draw, stat: function () { return { phase: phase, T: T, air: air.length, rest: rest.length, max: Math.max.apply(0, front), W: W, H: H, fs: fs, vis: vis }; } };
  }

  function boot() {
    document.querySelectorAll('.msaw:not([data-on])').forEach(function (r) {
      r.dataset.on = 1;
      function img(n) { return new Promise(function (ok) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; setTimeout(function () { ok(null); }, 6000); im.src = BASE + n; }); }
      var f = document.fonts && document.fonts.load ? document.fonts.load('800 100px Heebo', r.dataset.text || 'נגרות אמן').catch(function () {}) : 0;
      Promise.all([img('wood.jpg'), img('mark.png'), Promise.race([f, new Promise(function (s) { setTimeout(s, 2500); })])]).then(function (a) { start(r, a[0], a[1]); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
