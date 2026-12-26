const WIN = [[0.0575,0.3697,0.143,0.4947],[0.2156,0.388,0.254,0.4888],[0.2913,0.3874,0.3297,0.4894],[0.4065,0.3821,0.4868,0.49],[0.5525,0.3803,0.5905,0.49],[0.6544,0.3833,0.7354,0.4894],[0.8174,0.388,0.8555,0.4894],[0.8944,0.3886,0.9315,0.4894],[0.0388,0.5861,0.0818,0.7417],[0.1193,0.5896,0.1577,0.7323],[0.2163,0.5902,0.254,0.7323],[0.2918,0.5902,0.3295,0.7323],[0.3872,0.5908,0.4256,0.7329],[0.469,0.5914,0.5061,0.7329],[0.5466,0.5938,0.5939,0.7329],[0.6371,0.5914,0.674,0.7329],[0.7154,0.5914,0.7536,0.7329],[0.8187,0.5926,0.8555,0.7335],[0.8946,0.5932,0.9315,0.7341],[0.0388,0.819,0.0813,0.9452],[0.2156,0.8243,0.2542,0.9764],[0.2915,0.8249,0.3295,0.9764],[0.3879,0.8249,0.4247,0.9758],[0.4672,0.8249,0.5061,0.9758],[0.6362,0.8255,0.6744,0.9764],[0.7154,0.8261,0.7536,0.9764],[0.8182,0.8261,0.8555,0.9764],[0.8939,0.8267,0.9315,0.977]];
/* 40 Pikseliai: a picture in squares whose side is halved again and again, from three giant ones to the photograph.
   Everything is drawn on the grid of the screen's own pixels, so every square has sharp edges at any zoom. */
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const { calm, clamp } = TM, html = document.documentElement, dpr = () => window.devicePixelRatio || 1, phone = () => matchMedia('(max-width:700px)').matches;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const NAVY = hex('#1B2968'), SKY = hex('#3FADE2'), MINT = hex('#00DBB5'), G1 = hex('#E1E1E1'), G2 = hex('#B2B4B3'), WH = [255, 255, 255];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ramp = (st, t) => { for (let i = 1; i < st.length; i++) if (t <= st[i][0]) return mix(st[i - 1][1], st[i][1], (t - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return st[st.length - 1][1]; };
  /* dark to light in the colours of the brand; the pictures of a group keep to the colour of the group */
  const TONE = { all: [[0, NAVY], [.5, SKY], [.86, G1], [1, WH]], foto: [[0, NAVY], [.5, SKY], [1, mix(SKY, WH, .7)]], navy: [[0, NAVY], [.55, mix(NAVY, WH, .42)], [1, mix(NAVY, WH, .88)]], sky: [[0, mix(NAVY, SKY, .45)], [.45, SKY], [1, mix(SKY, WH, .86)]], mint: [[0, mix(NAVY, MINT, .5)], [.45, MINT], [1, mix(MINT, WH, .86)]], g2: [[0, hex('#7E8382')], [.45, G2], [1, hex('#F2F2F2')]] };
  const luma = c => c[0] * .299 + c[1] * .587 + c[2] * .114, canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const range = a => { a.sort((x, y) => x - y); return [a[Math.floor(a.length * .06)] || 0, a[Math.floor(a.length * .94)] || 255]; };
  const ready = im => new Promise(ok => { const f = () => (im.decode ? im.decode().catch(() => 0) : Promise.resolve()).then(() => ok(im)); if (im.complete && im.naturalWidth) f(); else im.addEventListener('load', f, { once: true }); });
  const from = src => { const i = new Image(); i.src = src; return ready(i); };
  const sized = (cv, fn) => { const box = { box: 'device-pixel-content-box' }, o = new ResizeObserver(es => { const e = es[0], b = e.devicePixelContentBoxSize && e.devicePixelContentBoxSize[0]; const one = (v, c) => { v = Math.round(v * dpr()); return c && Math.abs(c - v) < 3 ? c : v; }; fn(one(e.contentRect.width, b && b.inlineSize), one(e.contentRect.height, b && b.blockSize)); }); try { o.observe(cv, box); } catch (e) { o.observe(cv); } };

  /* ---- one mosaic: blocks inside blocks, each with squares of half the side; the innermost is the photograph ----
     o.G biggest square, o.at where the grid is fixed, o.place [x, y, w, h] of the picture, o.rest what is sharp when nobody points, o.quiet place of the text */
  function Mosaic(cv, o) {
    const cx = cv.getContext('2d'), my = { cv }; let W = 0, H = 0, G, ax, ay, L = [], base, im, S, T, K, last = '', raf = 0, a0, t0 = 0, ms = 0, cap = 99, shown = false;
    const build = () => {
      if (!im || !W) return; G = o.G(W, H); const [ox, oy] = o.at ? o.at(W, H, G) : [0, 0]; ax = ox - Math.ceil(ox / G) * G; ay = oy - Math.ceil(oy / G) * G;
      const nx = Math.ceil((W - ax) / G), ny = Math.ceil((H - ay) / G), P = o.place(W, H, G, im); let n = 1; while ((G >> n) << n === G && G >> n >= (o.min || 3)) n++;   /* how often the side can be halved exactly */
      base = canvas(nx * G, ny * G); const b = base.getContext('2d'), win = (o.win || []).map(v => [P[0] - ax + v[0] * P[2], P[1] - ay + v[1] * P[3], P[0] - ax + v[2] * P[2], P[1] - ay + v[3] * P[3]]);
      b.imageSmoothingQuality = 'high'; b.fillStyle = '#fff'; if (o.under) { const u = o.under(W, H, G); b.fillRect(u[0] - ax, u[1] - ay, u[2] - u[0], u[3] - u[1]); } win.forEach(v => b.fillRect(v[0], v[1], v[2] - v[0], v[3] - v[1]));
      if (o.clip) { const u = o.clip(W, H, G); b.beginPath(); b.rect(u[0] - ax, u[1] - ay, base.width * 2, base.height * 2); b.clip(); } b.drawImage(im, P[0] - ax, P[1] - ay, P[2], P[3]);
      const f = 1 << n - 1, c0 = G >> n - 1, sw = nx * f, sh = ny * f, s = canvas(sw, sh), q = s.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(base, 0, 0, sw, sh);
      const d = q.getImageData(0, 0, sw, sh).data, A = new Float32Array(sw * sh * 4); for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; A[i] = d[i] * a; A[i + 1] = d[i + 1] * a; A[i + 2] = d[i + 2] * a; A[i + 3] = a; }
      const lv = [{ A, w: sw, h: sh, c: c0 }];
      for (let j = 1; j < n; j++) { const p = lv[0], w = p.w / 2, h = p.h / 2, B = new Float32Array(w * h * 4);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) { const i = (y * 2 * p.w + x * 2) * 4 + k; B[(y * w + x) * 4 + k] = (p.A[i] + p.A[i + 4] + p.A[i + p.w * 4] + p.A[i + p.w * 4 + 4]) / 4; }
        lv.unshift({ A: B, w, h, c: p.c * 2 }); }
      const mid = lv[Math.max(0, lv.length - 3)].A, lum = []; for (let i = 0; i < mid.length; i += 4) if (mid[i + 3] > .6) lum.push(luma([mid[i], mid[i + 1], mid[i + 2]]) / mid[i + 3]);
      const [lo, hi] = range(lum), no = o.nomint && o.nomint(W, H, G);
      L = lv.map(({ A, w, h, c }) => { const v = canvas(w, h), g = v.getContext('2d'), I = g.createImageData(w, h), t = o.tint ? o.tint(c) : clamp(Math.log2(c / dpr() / 3) / 3.4, 0, 1), V = new Float32Array(w * h);   /* t = how much of the brand colour, V = how much window */
        win.forEach(z => { for (let y = Math.max(0, Math.floor(z[1] / c)); y < Math.min(h, z[3] / c); y++) for (let x = Math.max(0, Math.floor(z[0] / c)); x < Math.min(w, z[2] / c); x++) V[y * w + x] += Math.max(0, Math.min(z[2], x * c + c) - Math.max(z[0], x * c)) * Math.max(0, Math.min(z[3], y * c + c) - Math.max(z[1], y * c)) / c / c; });
        for (let i = 0; i < A.length; i += 4) { const a = A[i + 3], m = i / 4, X = ax + (m % w) * c, Y = ay + Math.floor(m / w) * c, sx = Math.min(W, X + c) - Math.max(0, X), sy = Math.min(H, Y + c) - Math.max(0, Y); if (sx <= 0 || sy <= 0 || a * c * c < .5 * sx * sy) continue; const C = [A[i] / a, A[i + 1] / a, A[i + 2] / a], u = clamp((luma(C) - lo) / (hi - lo || 1), 0, 1);
          const mt = no && X < no[2] && X + c > no[0] && Y < no[3] && Y + c > no[1] ? 0 : Math.max(clamp((V[m] - .22) / .3, 0, 1), o.trees ? clamp((Math.min(C[1] - C[0] + 6, C[1] - C[2] - 6)) / 10, 0, 1) : 0), r = mix(C, mix(ramp(o.tone || TONE.all, no && mt === 0 && V[m] > .2 ? Math.min(u, .4) : u), MINT, mt), t); I.data[i] = r[0]; I.data[i + 1] = r[1]; I.data[i + 2] = r[2]; I.data[i + 3] = 255; }
        g.putImageData(I, 0, 0); if (ax < 0 && c >= G + ax) { const k = G / c; g.clearRect(k - 1, 0, 1, h); g.drawImage(v, k, 0, 1, h, k - 1, 0, 1, h); } return { cv: v, c, w, h }; });
      K = o.quiet && o.quiet(W, H, G); last = '';
    };
    const paint = () => {
      if (!L.length || !S) return; const n = L.length, band = c => c * .8 + (o.soft || 0) * dpr(), R = []; let e = 0;
      for (let j = n; j > 0; j--) { const c = L[j - 1].c, X = (v, f = Math.round) => ax + f((v - ax) / c) * c, Y = (v, f = Math.round) => ay + f((v - ay) / c) * c, q = [X(S[0] - e), Y(S[1] - e), X(S[2] + e), Y(S[3] + e)], p = R[j + 1];
        if (p) { q[0] = Math.min(q[0], X(p[0], Math.floor)); q[1] = Math.min(q[1], Y(p[1], Math.floor)); q[2] = Math.max(q[2], X(p[2], Math.ceil)); q[3] = Math.max(q[3], Y(p[3], Math.ceil)); }   /* a square is always whole */
        if (ax < 0 && q[0] === ax + G) q[0] = ax;   /* no thin strip of a coarser step at the left edge */
        R[j] = q; e += band(c); }
      const A = [ax, ay, ax + L[0].w * G, ay + L[0].h * G]; R[0] = A; const key = R.join() + cap; if (key === last) return; last = key;
      cx.imageSmoothingEnabled = false; cx.clearRect(0, 0, W, H);
      for (let j = 0; j <= Math.min(n, cap); j++) { const x0 = Math.max(R[j][0], A[0]), y0 = Math.max(R[j][1], A[1]), w = Math.min(R[j][2], A[2]) - x0, h = Math.min(R[j][3], A[3]) - y0, c = L[Math.min(j, n - 1)].c; if (w <= 0 || h <= 0) break; cx.clearRect(x0, y0, w, h);
        if (j < n) cx.drawImage(L[j].cv, (x0 - ax) / c, (y0 - ay) / c, w / c, h / c, x0, y0, w, h); else cx.drawImage(base, x0 - ax, y0 - ay, w, h, x0, y0, w, h);
        if (K) { const k0 = ax + Math.floor((K[0] - ax) / c) * c, k1 = ay + Math.floor((K[1] - ay) / c) * c; cx.clearRect(k0, k1, ax + Math.ceil((K[2] - ax) / c) * c - k0, ay + Math.ceil((K[3] - ay) / c) * c - k1); } }
      if (o.after) o.after(cx, W, H, L[Math.min(cap, n - 1)].c);
    };
    const step = t => { raf = 0; const p = ms ? clamp((t - t0) / ms, 0, 1) : 1, k = 1 - Math.pow(1 - p, 3); S = a0.map((v, i) => v + (T[i] - v) * k); paint(); if (p < 1) raf = requestAnimationFrame(step); };
    const go = (r, d) => { T = r; a0 = (S || r).slice(); ms = calm ? 0 : d; t0 = performance.now(); if (!ms) { S = r.slice(); paint(); } else if (!raf) raf = requestAnimationFrame(step); };
    const first = () => (calm || !o.start ? o.rest : o.start)(W, H, G);
    my.to = (r, d = 420) => { if (L.length && shown) go(r, d); }; my.rest = d => { if (L.length) go(o.rest(W, H, G), d); };
    my.size = () => [W, H, G]; my.cap = j => { cap = j; paint(); }; my.n = () => L.length;
    my.set = (i, wait) => { im = i; build(); if (!W) return; if (!S || !shown) S = first(); paint(); if (!wait && !shown) { shown = true; my.rest(o.ms || 1500); } };
    sized(cv, (w, h) => { if (!w || !h || w === W && h === H) return; W = cv.width = w; H = cv.height = h; cancelAnimationFrame(raf); raf = 0; build(); if (!L.length) return; S = shown ? o.rest(W, H, G) : first(); T = S; paint(); if (my.late) { my.late = 0; shown = true; my.rest(o.ms || 1500); } });
    return my;
  }

  /* ---- the giant square: a side that can be halved at least four times on this very screen ---- */
  const giant = () => { const d = dpr(), w = html.clientWidth * d; let g;
    if (phone()) { g = Math.floor(w / 3 / 32) * 32; if (w - 3 * g > 20 * d) g = Math.floor(w / 3 / 16) * 16; }
    else { const h = (innerHeight - (($('.hd') || {}).offsetHeight || 0) - (($('.demo') || {}).offsetHeight || 0)) * d; g = Math.max(Math.floor(Math.min(w / 7, h / 4) / 32) * 32, Math.ceil(4 * d) * 32); }
    html.style.setProperty('--g', g / d + 'px'); html.style.setProperty('--dp', 1 / d + 'px'); };
  giant(); let gw = innerWidth; addEventListener('resize', () => { if (phone() && innerWidth === gw) return; gw = innerWidth; giant(); });   /* the bars of a phone browser change the height all the time */
  const big = () => Math.round(parseFloat(html.style.getPropertyValue('--g')) * dpr());

  /* ---- text, three squares, picture: the top of every page and every finished job ---- */
  $$('.top .pic').forEach(fig => {
    const img = $('img', fig), fit = fig.dataset.fit, own = fit === 'modelis', cv = canvas(1, 1), sec = fig.parentNode; cv.setAttribute('aria-hidden', 'true'); img.after(cv); fig.classList.add('on');
    const x0 = g => phone() ? 0 : g * 3, inf = 1e5;
    const M = Mosaic(cv, { G: big, soft: phone() ? 9 : own ? 30 : 20, ms: own ? 1700 : 1300, trees: own, tone: own || fit === 'dw' ? TONE.all : TONE.foto, at: (W, H) => [phone() ? W - 3 * big() : 0, H],
      place: (W, H, g, i) => { if (own) { const s = Math.max(H * .975 / 1424, (phone() ? W / 1700 : W - x0(g)) / (phone() ? 1 : 1892)); return [W - (phone() ? 1880 : 1892) * s, H * .025, 2277 * s, 1424 * s]; }   /* the roofs stay, the ragged right end of the model is off the screen */
        const a = i.width / i.height, l = fit === 'dw' && !phone() ? g * 3.5 : x0(g), w = W - l, p = fit === 'dw' ? g / 8 : 0, s = fit === 'dw' ? Math.min((w - 2 * p) / a, H - 2 * p) : Math.max(w / a, H); return [l + (w - s * a) / 2, (H - s) / 2, s * a, s]; },
      clip: (W, H, g) => [x0(g), -g], under: fit === 'dw' ? (W, H, g) => [x0(g), -g, W + g, H + g] : null,
      quiet: (W, H, g) => phone() ? null : [0, -g, g * 3.5, H - g],
      rest: (W, H, g) => [phone() ? g * 1.15 : g * (own ? 5.2 : 4.75), -inf, inf, inf], start: (W, H, g) => [W + 4 * g, -inf, inf, inf] });
    if (fig.dataset.lq) from(fig.dataset.lq).then(i => { if (!M.full) M.set(i, true); });
    const run = () => ready(img).then(i => { M.full = 1; M.set(i); if (!M.size()[0]) M.late = 1; });
    if (sec.closest('.job')) new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { ob.disconnect(); run(); } }), { threshold: .25 }).observe(sec); else run();
    /* the sharp place follows the pointer; over the text it goes back */
    let on = 0; const back = d => { if (on) { on = 0; M.rest(d); } }, at = e => { const b = cv.getBoundingClientRect(), d = dpr(), [W, H, g] = M.size(); return [(e.clientX - b.left) * d, (e.clientY - b.top) * d, W, H, g]; };
    sec.addEventListener('pointermove', e => { const [x, y, , H, g] = at(e); if (e.pointerType !== 'mouse' || calm) return; if (x < g * 3 || x < g * 3.5 && y < H - g) return back(600); on = 1; const r = g * .62; M.to([x - r, y - r, x + r, y + r]); });
    sec.addEventListener('pointerleave', () => back(700));
    cv.style.touchAction = 'pan-y'; const drag = e => { if (e.pointerType === 'mouse' || calm) return; const [x, , , , g] = at(e); on = 1; M.to([x - g * .55, -inf, x + g * .55, inf], 260); }; cv.addEventListener('pointerdown', drag); cv.addEventListener('pointermove', drag); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => setTimeout(back, 900, 900)));
    return M;
  });

  /* ---- a small picture: n rows of squares, halved step by step until the photograph itself is seen ---- */
  function Px(box) {
    const im = $('img', box), cv = canvas(1, 1), cx = cv.getContext('2d'), rows = +(box.dataset.n || 4), tone = TONE[box.dataset.k] || TONE.foto, own = box.dataset.c, my = {}; let W = 0, H = 0, k = 0, goal = 0, S = 5, tm = 0, ok = false, lv = {};
    cv.setAttribute('aria-hidden', 'true'); box.append(cv);
    const tint = (c, w, h, t) => { const g = c.getContext('2d', { willReadFrequently: true }), I = g.getImageData(0, 0, w, h), d = I.data, l = []; for (let i = 0; i < d.length; i += 4) l.push(luma([d[i], d[i + 1], d[i + 2]])); const [lo, hi] = range(l.slice()); for (let i = 0; i < l.length; i++) { const r = mix([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], ramp(tone, clamp((l[i] - lo) / (hi - lo || 1), 0, 1)), t); d[i * 4] = r[0]; d[i * 4 + 1] = r[1]; d[i * 4 + 2] = r[2]; } g.putImageData(I, 0, 0); return c; };
    const level = j => lv[j] || (() => { const h = rows << j, w = Math.max(1, Math.round(W / H * rows)) << j, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), t = [1, .85, .55, .25, .08][j] || 0;
      if (!j && own) { const I = g.createImageData(6, 4); for (let i = 0; i < 24; i++) { const p = hex('#' + own.substr(i * 6, 6)); I.data.set([p[0], p[1], p[2], 255], i * 4); } g.putImageData(I, 0, 0); return lv[0] = tint(c, 6, 4, 1); }
      if (!ok) return null; const a = im.naturalWidth / im.naturalHeight, r = W / H, sw = a > r ? im.naturalHeight * r : im.naturalWidth, sh = a > r ? im.naturalHeight : im.naturalWidth / r;
      let s = im, sx = (im.naturalWidth - sw) / 2, sy = (im.naturalHeight - sh) / 2, x = sw, y = sh; while (x / 2 > w * 1.01) { const z = canvas(Math.round(x / 2), Math.round(y / 2)), q = z.getContext('2d'); q.drawImage(s, sx, sy, x, y, 0, 0, z.width, z.height); s = z; sx = sy = 0; x = z.width; y = z.height; } g.drawImage(s, sx, sy, x, y, 0, 0, w, h);
      return lv[j] = t ? tint(c, w, h, t) : c; })();
    const draw = () => { if (!W) return; if (k >= S) { cv.style.visibility = 'hidden'; return; } cv.style.visibility = ''; const c = level(k); cx.imageSmoothingEnabled = false; if (c) cx.drawImage(c, 0, 0, W, H); else { cx.fillStyle = '#E1E1E1'; cx.fillRect(0, 0, W, H); } };
    const step = () => { tm = 0; if (k === goal || !ok && goal) return; k += Math.sign(goal - k); draw(); if (k !== goal) tm = setTimeout(step, goal ? 75 : 45); };
    my.to = sharp => { goal = sharp ? S : 0; if (calm) { k = goal = S; draw(); } else if (!tm) step(); };
    ready(im).then(() => { ok = true; if (!own) lv = {}; draw(); if (goal !== k && !tm) step(); });
    sized(cv, (w, h) => { if (!w || !h) return; W = cv.width = w; H = cv.height = h; const was = k >= S; lv = {}; S = Math.max(2, Math.ceil(Math.log2(h / rows / dpr() / 3.5))); if (was) k = S; if (goal) goal = S; if (calm) k = goal = S; draw(); });
    return my;
  }
  const px = new Map(), see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { px.get(e.target).to(true); see.unobserve(e.target); } }), { threshold: .35 });
  /* a finger has no pointer: there the tiles are sharp while they pass the middle of the screen */
  const touch = matchMedia('(hover:none)').matches, focus = new IntersectionObserver(es => es.forEach(e => px.get(e.target).to(e.isIntersecting)), { rootMargin: '-22% 0px -26% 0px', threshold: .3 });
  $$('.ph').forEach(b => { const p = Px(b); px.set(b, p); if ('px' in b.dataset) see.observe(b); else if (touch) focus.observe(b); else { const t = b.closest('a'); t.addEventListener('pointerenter', () => p.to(true)); t.addEventListener('pointerleave', () => { if (!t.matches(':focus-visible') && !b.hold) p.to(false); }); t.addEventListener('focus', () => p.to(true)); t.addEventListener('blur', () => { if (!b.hold) p.to(false); }); } });

  /* ---- detail and work: left what was measured, right what is drawn from it, both on the same grid of 3 cm x 2, 4, 8 … ---- */
  const stg = $('[data-stage]');
  if (stg) {
    const SZ = [192, 96, 48, 24, 12, 6, 3], AX = 2631, GR = 1696, DOOR = [2529, 2733], rg = $('#kv'), out = $('.det output'), cnt = $('[data-cnt]'), dim = $('.dim', stg), but = $$('[data-lod]'); let D = null, k = 5, mv = 0, used = false;
    const cv = canvas(1, 1); cv.setAttribute('aria-hidden', 'true'); $('img', stg).after(cv);
    const G = W => { const d = dpr(), want = phone() ? W / d / 520 : 1; return 64 * Math.max(1, Math.round(192 * want * d / 64)); }, s = () => G(cv.width) / 192;
    const M = Mosaic(cv, { G, win: WIN, tint: c => clamp((Math.log2(c / s() / 3) - 1.2) / 3, 0, 1), at: (W, H) => [Math.round(W / 2), H], place: (W, H) => [Math.round(W / 2) - AX * s(), H - GR * s(), 4610 * s(), GR * s()], rest: () => [-1e5, -1e5, 1e5, 1e5],
      after: (c, W, H) => { const q = SZ[k], z = s(), mx = Math.round(W / 2), d = dpr(), X = v => mx + Math.round((v - AX) / q) * q * z, Y = v => H - Math.round((GR - v) / q) * q * z, lw = Math.max(1, Math.round(1.5 * d)), o = lw % 2 / 2;
        c.fillStyle = '#fff'; c.fillRect(mx, 0, W, H); if (!D) return; c.save(); c.beginPath(); c.rect(mx, 0, W, H); c.clip(); c.lineCap = 'square'; c.strokeStyle = '#1B2968';
        const line = (l, w, a) => { c.beginPath(); c.lineWidth = w; c.globalAlpha = a; l.forEach(p => { let x = X(p[0]), y = Y(p[1]), was = 0; c.moveTo(x + o, y + o); for (let i = 2; i < p.length; i += 2) { const u = X(p[i]), v = Y(p[i + 1]); if (u !== x || v !== y) { c.lineTo(u + o, v + o); was = 1; x = u; y = v; } } }); c.stroke(); };
        line(Object.values(D.box).map(b => [b[0], b[1], b[2], b[1], b[2], b[3], b[0], b[3], b[0], b[1]]), q > 12 ? lw * 2 : lw, 1); if (q <= 24) { line(D.linijos, lw, 1); line(D.durys, lw, 1); } if (q <= 6) line(D.langai, Math.max(1, Math.round(d)), .75); c.globalAlpha = 1; c.restore();
        /* the width of the door as it comes out on this grid; the line is exactly that long */
        const a = X(DOOR[0]), b = X(DOOR[1]), y = Math.round(H - 96 * z), w = Math.max(2, Math.round(2 * d)), t = 7 * d; c.fillStyle = '#fff'; c.fillRect(a - d, y - w - d, b - a + 2 * d, w * 2 + 2 * d); c.fillStyle = '#1B2968'; c.fillRect(a, y - w / 2, b - a, w); [a, b].forEach(v => { c.fillStyle = '#fff'; c.fillRect(v - w / 2 - d, y - t - d, w + 2 * d, 2 * t + 2 * d); c.fillStyle = '#1B2968'; c.fillRect(v - w / 2, y - t, w, 2 * t); });
        dim.hidden = false; dim.style.left = (a + b) / 2 / d + 'px'; dim.style.top = y / d - 10 + 'px'; dim.textContent = 'Durų anga ' + TM.num((b - a) / z / 100, 2) + '\u00a0m'; } });
    const TXT = ['', '', 'LOD 200', 'LOD 200', 'LOD 200', 'LOD 300', 'LOD 400'], name = q => (q >= 100 ? TM.num(q / 100, 2) + '\u00a0m' : q + '\u00a0cm');
    const set = j => { k = j; rg.value = j; out.textContent = name(SZ[j]); rg.setAttribute('aria-valuetext', name(SZ[j]) + (TXT[j] ? ', ' + TXT[j] : ', brėžiniui per stambu')); but.forEach(b => { const on = b.firstElementChild.textContent === TXT[j]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      const d = dpr(), n = Math.round(cv.width / s() / SZ[j]) * Math.round(cv.height / s() / SZ[j]); if (cv.width > 1) cnt.textContent = n.toLocaleString('lt-LT') + '\u00a0' + (n % 10 === 0 || n % 100 > 10 && n % 100 < 20 ? 'kvadratų' : n % 10 === 1 ? 'kvadratas' : 'kvadratai') + ' šiame vaizde' + (TXT[j] ? '' : ', brėžiniui per stambu'); M.cap(j); };
    const walk = to => { clearInterval(mv); if (calm) return set(to); mv = setInterval(() => { if (k === to) return clearInterval(mv); set(k + Math.sign(to - k)); }, 170); };
    rg.addEventListener('input', () => { used = true; clearInterval(mv); set(+rg.value); }); but.forEach(b => b.addEventListener('click', () => { used = true; walk(+b.dataset.lod); }));
    new IntersectionObserver((es, ob) => es.forEach(e => { if (!e.isIntersecting) return; ob.disconnect(); Promise.all([from('../duom/d40/f-m.webp'), fetch('../duom/d40/brezinys.json').then(r => r.json())]).then(([i, j]) => { D = j; stg.classList.add('on'); M.set(i); set(calm ? 5 : 0); if (!calm) new IntersectionObserver((f, u) => f.forEach(x => { if (x.isIntersecting) { u.disconnect(); setTimeout(() => { if (!used) walk(5); }, 250); } }), { threshold: .55 }).observe(stg); }).catch(() => 0); }), { rootMargin: '700px' }).observe(stg);
    addEventListener('resize', () => setTimeout(() => set(k), 60));
  }

  /* ---- search on the page of all services: what fits becomes sharp ---- */
  const find = $('.cat [data-find]'); if (find) { const all = $$('[data-list] li .ph'), f = () => requestAnimationFrame(() => { const q = find.value.trim().length > 1; $('.gps').classList.toggle('few', q); all.forEach(b => { const hit = q && b.offsetParent; b.hold = !!hit; if (!touch || hit) px.get(b).to(!!hit); }); }); find.addEventListener('input', f); if (find.value) setTimeout(f, 60); }

  /* the list over the page keeps the colours of the groups */
  $$('.all-list>*').forEach((e, i) => { const c = ['c-navy', 'c-sky', 'c-mint', 'c-g2'][i]; if (c && $('h3', e)) e.classList.add(c); });
  $$('.mn').forEach(m => m.addEventListener('click', e => { if (e.target.closest('a')) m.open = false; }));
})();
