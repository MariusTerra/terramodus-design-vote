/* 28: the ground line of a real street runs through the page. Heights: 1000 m x 60 m, points: 25 m pieces of the scan. */
(async () => {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], calm = TM.calm, DIR = '../duom/linija/', root = document.documentElement, LOW = document.body.classList.contains('k-cat');
  const low = matchMedia('(min-width:1001px) and (max-height:820px)'), lay = () => { W = innerWidth; phone = W <= 760; m = phone ? 16 : low.matches ? W / 74 : Math.max(24, W / 60); /* the same as --m */ }; let W, phone, m; lay();

  /* services: the section of the street and the picture come up out of the ground */
  const R = $('.rw').map(el => ({ el, a: el.firstElementChild, s: +el.dataset.s, p: $('.rl path', el), svg: el.querySelector('.rl'), c: +el.style.getPropertyValue('--cr') || 0, k: 0 })); let act = null, moved = 1, over = null, first;
  const pick = o => { if (o === act) return; act && act.el.classList.remove('on'); act = o; if (!o) return; const t = o.el.querySelector('.tr'); if (!t.style.length) t.style.setProperty('--k', `url(../duom/d28/${t.dataset.k}.webp)`); o.el.classList.add('on'); };
  R.forEach(o => { o.a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = o; pick(o); } }); o.a.addEventListener('pointerleave', () => { if (over === o) over = null; }); o.a.addEventListener('focus', () => pick(o)); });
  const mid = () => { if (over) return; const c = innerHeight * .56; let b = null, d = 1e4, w = null, z = 1e4; for (const o of R) if (o.vis) { const r = o.el.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - c); if (q < z) { z = q; w = o; } if (q < Math.max(74, r.height / 2) && q < d) { d = q; b = o; } } if (b || (w && !(act && act.vis))) pick(b || w); }; /* one layer stays open, so nothing below jumps */
  const near = new IntersectionObserver(es => { es.forEach(e => { e.target._o.vis = e.isIntersecting; }); moved = 1; if (calm) mid(); }, { rootMargin: '140px' }); R.forEach(o => { o.el._o = o; near.observe(o.el); });
  mid(); $('.fnd input').forEach(i => i.addEventListener('input', () => { const on = !!i.value.trim(); document.body.classList.toggle('finding', on); moved = 1; clearTimeout(first); if (on) first = setTimeout(() => pick(R.find(o => o.el.offsetHeight) || act), 160); }));

  const T = await fetch(DIR + 'zeme.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b => new Uint16Array(b)).catch(() => null);
  if (calm || !T) { addEventListener('scroll', mid, { passive: true }); return; }
  const q = (i, j) => T[(i % 1000) * 301 + j] / 400 - 4;
  const H = (s, a) => { s = ((s % 1000) + 1000) % 1000; const x = TM.clamp((a + 30) * 5, 0, 300), i = s | 0, j = Math.min(299, x | 0), f = s - i, g = x - j; return (q(i, j) * (1 - g) + q(i, j + 1) * g) * (1 - f) + (q(i + 1, j) * (1 - g) + q(i + 1, j + 1) * g) * f; };
  const line = (s, w, cap, step, c = 0) => { const n = Math.ceil(W / step), h = new Float32Array(n + 1); let lo = 99, hi = -99; for (let i = 0; i <= n; i++) { const v = h[i] = H(s, c + w / 2 - i / n * w); if (v < lo) lo = v; if (v > hi) hi = v; } const k = Math.min(W / w, cap / Math.max(hi - lo, .01)); let d = 'M-9 ' + (cap - (h[0] - lo) * k).toFixed(1); for (let i = 0; i <= n; i++) d += 'L' + (i / n * W).toFixed(1) + ' ' + (cap - (h[i] - lo) * k).toFixed(1); d += 'h9'; let b = Math.round(n * (phone ? .58 : .76)); for (let i = b, e = n * Math.min(.94, 1 - 86 / W); i <= e; i++) if (h[i] > h[b]) b = i; peak = [b / n * W, cap - (h[b] - lo) * k, h[b] - lo]; return d; };
  /* height of the line over its lowest place, written on it like in a section drawing */
  let peak = [0, 0, 0]; const mark = (o, box, y) => { if (!o.mk) { o.mk = document.createElement('i'); o.mk.className = 'mrk'; o.mk.setAttribute('aria-hidden', 'true'); const rl = o.a && o.el.closest('.rel'); let z = rl ? o.el.closest('.ly').previousElementSibling || rl.previousElementSibling : o.a ? null : box.previousElementSibling; while (z && !z.classList.contains('ly') && z.lastElementChild) z = z.lastElementChild; if (z) { const c = getComputedStyle(z); o.mk.style.color = c.color; /* written on the layer above */ if (!o.a && c.backgroundColor === getComputedStyle(o.p).fill) o.mk.style.display = 'none'; /* two layers of one colour: no line to stand on */ } box.append(o.mk); } o.mk.style.transform = `translate(${peak[0].toFixed(1)}px,${(y + peak[1]).toFixed(1)}px)`; const v = '+' + TM.num(peak[2], 2); if (o.mk.v !== v) o.mk.textContent = o.mk.v = v; };

  /* edges of the layers move along the street together with the scroll */
  const E = $('.ed').map(el => ({ el, p: el.firstElementChild, s: +el.dataset.s })); E.forEach(o => { o.el._o = o; near.observe(o.el); });
  const edges = force => { const vh = innerHeight; for (const o of E) if (o.vis || force) { const cap = LOW ? (phone ? 16 : 32) : phone ? 44 : Math.round(W * .058), y = o.el.parentNode.getBoundingClientRect().top; o.el.style.cssText = `height:${cap}px;aspect-ratio:auto`; o.el.setAttribute('viewBox', `0 0 ${W} ${cap}`); o.p.setAttribute('d', line(o.s + (vh * .7 - y) * .014, phone ? 14 : 26, cap, phone ? 4 : 6) + `V${cap + 9}H-9Z`); mark(o, o.el.parentNode, -cap); }
    for (const o of R) if (o.vis || force) { const cap = phone ? 24 : 38, y = o.el.getBoundingClientRect().top; o.k += ((o === act ? 0 : 1) - o.k) * .2; o.svg.setAttribute('viewBox', `0 0 ${W} ${cap + 2}`); const d = line(o.s + (vh * .56 - y) * .014 * o.k, phone ? 24 : 60, cap, phone ? 5 : 9, phone ? o.c : 0); o.p[0].setAttribute('d', d + `V${cap + 9}H-9Z`); o.p[1].setAttribute('d', d); if (o === act) mark(o, o.a, o.svg.getBoundingClientRect().top - y); } };

  /* live section */
  const cv = document.createElement('canvas'), G = window.TM3D ? TM3D(cv, { dpr: phone ? 2 : 1.6, edl: .62, rad: 1.3, bg: [1, 1, 1] }) : null; cv.className = 'live'; cv.setAttribute('aria-hidden', 'true');
  const K = $('.sky').map(el => ({ el, s: +el.dataset.s, c: +el.dataset.c || 0, th: 0, to: 0, s0: +el.dataset.s, off: 0, ph: 0, hero: el.classList.contains('hero'), sk: el.querySelector('[data-sk]'), sk0: 'kiek gatvė kyla', bill: el.querySelector('.bill'), dwg: !!el.querySelector('.bill .dwg') })); let sky = null, dirty = 1, C = new Map();
  if (!G) $('.ctl').forEach(x => { x.hidden = true; });
  const sh = G && G.shader({ pos: 'keep=1.-smoothstep(12.,16.6,p.z);if(abs(mod(p.x,1000.)-692.5)<.9&&abs(p.y+15.)<.8&&p.z<2.3)keep=-1.;' /* a passer-by in the scan is not shown */, col: 'float d=dot(p.xy-uA.xy,uA.zw),n=1.-smoothstep(uB.w,uB.w*1.7,d),l=dot(col,vec3(.3,.59,.11)),f=smoothstep(uB.w,uT,d);vec3 far=mix(vec3(1.),uB.rgb,mix(.66,.08,f)+(.42-l)*.5*(1.-f));col=mix(far,mix(col,sqrt(col),.4),n);vK=1.;' });
  const bad = new Map(); /* a piece that did not come is asked for again, three times */
  const piece = (k, l) => { const n = ((k % 40) + 40) % 40, id = n * 2 + l; let c = C.get(id); if (!c) { c = {}; C.set(id, c); TMC.get(`${DIR}${String(n).padStart(2, '0')}-${l}.bin`).then(t => { c.o = t.o[0]; c.d = t; c.q = G.cloud(t.o.slice(), t.s).add(t.data, t.n); dirty = 1; }).catch(() => { const f = (bad.get(id) || 0) + 1; bad.set(id, f); if (f < 4) setTimeout(() => { C.delete(id); dirty = 1; }, 1200 * f); }); } c.t = performance.now(); if (c.q) c.q.o[0] = c.o + Math.floor(k / 40) * 1000; return c.q; };
  const seat = o => { sky = o; o.el.insertBefore(cv, o.el.firstChild.nextSibling); if (!o.gl) { o.gl = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); o.gl.setAttribute('class', 'gl'); o.gl.innerHTML = '<path/>'; o.el.append(o.gl); o.ink = [.106, .161, .408]; /* the scan is drawn in navy on every ground */ } dirty = 1; };
  const basis = o => { const e = TM.ease(o.th), t = e * Math.PI / 2, dx = Math.cos(t), dy = Math.sin(t); return { e, dx, dy, rx: dy, ry: -dx, cc: (4 - (phone ? o.c : 0)) * (1 - e), n: TM.lerp(1.1, 17, e), D: TM.lerp(22, 30, e) }; };
  const where = (o, b, x) => { const t = b.cc + (x - W / 2) / m; return [o.s + b.rx * t, 4 + b.ry * t]; };
  function draw(o) {
    const b = basis(o), h = o.el.clientHeight, zc = -1 + h / m / 2, tx = o.s + b.rx * b.cc, ty = 4 + b.ry * b.cc;
    const cam = G.cam({ eye: [tx - b.dx * 70, ty - b.dy * 70, zc], at: [tx, ty, zc], ortho: h / m, near: 1, far: 220 }), half = W / 2 / m;
    const lo = Math.min(o.s, o.s - half * b.e) - 1, hi = Math.max(o.s + b.D * (1 - b.e), o.s + half * b.e) + 1; G.begin([1, 1, 1]); let ok = true;
    for (let k = Math.floor(lo / 25); k <= Math.floor(hi / 25); k++) for (let l = 0; l < (phone ? 1 : 2); l++) { const c = piece(k, l); if (c) G.points(c, cam, { sh, size: phone ? .13 : .1, min: 1, max: 12, t: b.D, cut: [[-b.dx, -b.dy, 0, b.dx * o.s + b.dy * 4]], a: [o.s, 4, b.dx, b.dy], b: [o.ink[0], o.ink[1], o.ink[2], b.n] }); else if (!l) ok = false; }
    if (!o.th) for (let l = 0; l < (phone ? 1 : 2); l++) piece(Math.floor(hi / 25) + 1, l);
    G.end(cam, {}); const y0 = h - m, st = phone ? 4 : 6; let d = 'M'; for (let x = -st; x <= W + st; x += st) { const p = where(o, b, x); d += (x >= 0 ? 'L' : '') + x + ' ' + (y0 - H(p[0], p[1]) * m).toFixed(1); }
    o.gl.firstElementChild.setAttribute('d', d + `V${h + 9}H-${st}Z`); if (ok && !o.ok) { o.ok = 1; o.el.classList.add('on'); if (o.demo) setTimeout(o.demo, 900); }
    if (o.bill) { const x0 = o.bill.offsetLeft, x1 = x0 + o.bill.offsetWidth; let lo = 99, g = o.dwg || low.matches ? -1 : 1; for (let x = x0; x <= x1; x += 16) { const p = where(o, b, x); lo = Math.min(lo, g * H(p[0], p[1])); } lo *= g; /* a photo follows the lowest ground under it, a drawing on its posts the highest */ if (o.lo == null) o.lo = lo; o.bill.style.transform = `translateY(${((o.lo - lo) * m).toFixed(1)}px)`; }
    if (C.size > 26) [...C].sort((a, c) => a[1].t - c[1].t).slice(0, 8).forEach(([id, c]) => { if (c.q && performance.now() - c.t > 4000) { c.q.free(); C.delete(id); } });
    return ok;
  }

  /* the highest measured point over a place of the section: a tree, a roof, a lamp */
  const top = (o, x, near) => {
    const b = basis(o), p = where(o, b, x), a = p[0] - 1, z = p[0] + 7, y = p[1]; if (o.th) return 0; let best = -9;
    for (let k = Math.floor(a / 25); k <= Math.floor(z / 25); k++) for (let l = 0; l < 2; l++) { const c = C.get((((k % 40) + 40) % 40) * 2 + l); if (!c || !c.d) continue; const { n, o: q0, s: st, data } = c.d, u = new Uint16Array(data), s0 = q0[0] + Math.floor(k / 40) * 1000, r = near || .3;
      for (let i = 0; i < n; i++) { const j = i * 6, yy = q0[1] + u[j + 1] * st[1]; if (Math.abs(yy - y) > r) continue; const ss = s0 + u[j] * st[0]; if (ss < p[0] || ss > z) continue; const h = q0[2] + u[j + 2] * st[2]; if (h > best) best = h; } }
    return best > -9 ? best : 0; };

  /* measuring: a staff from the ground to the pointer, a distance while the button is held */
  let hover = 0; K.forEach(o => {
    if (!o.el.classList.contains('hero') || !G) return; const st = document.createElement('div'), dm = document.createElement('div'); st.className = 'staff'; st.innerHTML = '<b></b>'; dm.className = 'dim'; dm.innerHTML = '<b></b>'; dm.hidden = true; o.el.append(st, dm); let A = null, off;
    const pt = e => { const r = o.el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
    const set = (x, y, hold, tz = top(o, x)) => { const p = where(o, basis(o), x), g = H(p[0], p[1]), y0 = o.el.clientHeight - m - g * m; if (tz > g + .4 && tz < 15.5 && (hold || Math.abs(o.el.clientHeight - m - tz * m - y) < 46 || y > o.el.clientHeight - m - tz * m)) y = o.el.clientHeight - m - tz * m; const h = (y0 - y) / m; st.classList.toggle('on', h > .05 && !A); st.classList.toggle('r', x > W - 150 || (phone && x > W * .32)); st.style.left = x + 'px'; st.style.top = y + 'px'; st.style.height = Math.max(0, y0 - y) + 'px'; st.firstChild.textContent = TM.num(h, 2) + ' m'; const lim = phone ? 68 : 14; st.firstChild.style.marginTop = y < lim ? lim - y + 'px' : ''; return h; };
    const show = e => { const [x, y] = pt(e); set(x, y, e.pointerType !== 'mouse');
      if (A) { const dx = x - A[0], dy = y - A[1], L = Math.hypot(dx, dy), f = dx < 0; dm.hidden = L < 6; dm.style.left = (f ? x : A[0]) + 'px'; dm.style.top = (f ? y : A[1]) + 'px'; dm.style.width = L + 'px'; dm.style.transform = `rotate(${Math.atan2(f ? -dy : dy, Math.abs(dx))}rad)`; dm.firstChild.textContent = TM.num(L / m, 2) + ' m'; } };
    o.el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; hover = 1; if (e.target.closest('.ctl')) st.classList.remove('on'); else show(e); });
    o.el.addEventListener('pointerleave', () => { hover = 0; A = null; dm.hidden = true; st.classList.remove('on'); });
    o.el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; if (e.pointerType === 'mouse') { A = pt(e); e.preventDefault(); } else { hover = 1; show(e); clearTimeout(off); off = setTimeout(() => { hover = 0; st.classList.remove('on'); }, 3500); } });
    o.demo = () => { if (o.done || hover) return; o.done = 1; let bx = 0, bh = 0; for (let x = W * .12; x < W * (phone ? .7 : .6); x += m * .6) { const h = top(o, x, .2), n = d => Math.abs(h - top(o, x + d * m * .6, .2)) < 1.4; if (h > bh && h < 13 && n(-1) && n(1)) { bh = h; bx = x; } } if (!bh) return; const tz = top(o, bx); if (Math.abs(tz - bh) < .3) bh = tz; o.hold = performance.now() + 4200; set(bx, 0, 1, bh); setTimeout(() => { if (!hover) st.classList.remove('on'); }, 4000); };
    addEventListener('pointerup', () => { if (A) { A = null; setTimeout(() => { if (!A) dm.hidden = true; }, 1800); } });
    $('[data-view]', o.el).forEach(x => x.addEventListener('click', () => { o.to = +x.dataset.view; $('[data-view]', o.el).forEach(y => y.setAttribute('aria-pressed', y === x)); dirty = 1; }));
  });

  let y = scrollY, t0 = 0, idle = performance.now(); const see = new IntersectionObserver(es => { es.forEach(e => { e.target._o.see = e.intersectionRatio; }); const b = K.filter(o => o.see > 0).sort((a, c) => c.see - a.see)[0]; if (G && b && b !== sky) seat(b); }, { threshold: [0, .2, .5, .8] }); K.forEach(o => { o.el._o = o; see.observe(o.el); });
  addEventListener('scroll', () => { moved = 1; }, { passive: true }); addEventListener('pointermove', () => { idle = performance.now(); }, { passive: true });
  addEventListener('resize', () => { const w = W, k = m; lay(); if (w !== W || k !== m) { edges(1); dirty = 1; } });
  edges(1);
  requestAnimationFrame(function f(t) {
    requestAnimationFrame(f); if (document.hidden) { t0 = t; return; } const dt = Math.min(.05, (t - t0) / 1000), dy = scrollY - y; t0 = t; y = scrollY; if (dy) idle = t;
    if (moved) mid(); if (moved || (act && act.k > .02)) { edges(); moved = 0; } else if (R.some(o => o.vis && Math.abs((o === act ? 0 : 1) - o.k) > .02)) edges();
    if (!sky || !sky.see) return; const o = sky; let go = dirty;
    if (o.hero) { if (dy) { o.s += TM.clamp(dy, -120, 120) * .03; go = 1; if (o.hold > t) { o.hold = 0; o.el.querySelector('.staff').classList.remove('on'); } } else if (!hover && t - idle < 45000 && t > (o.hold || 0)) { o.s += dt * .7; go = 1; } }
    else { if (dy) o.off = TM.clamp(o.off + dy * .012, -9, 9); if (t - idle < 45000) o.ph += dt * .16; const s = o.s0 + o.off + Math.sin(o.ph) * 4; if (Math.abs(s - o.s) > .002) { o.s = s; go = 1; } }
    if (o.hero && o.sk && t > (o.skt || 0)) { o.skt = t + 350; let a = 99, z = -99; if (o.th === 1) for (let i = -30; i <= 30; i++) { const h = H(o.s + i, 4); a = Math.min(a, h); z = Math.max(z, h); } const v = o.th === 1 ? 'skirtumas čia ' + TM.num(z - a, 2) + ' m' : o.sk0; if (o.sk.textContent !== v) o.sk.textContent = v; }
    if (o.th !== o.to) { o.th = TM.clamp(o.th + Math.sign(o.to - o.th) * dt / 1.7, 0, 1); go = 1; }
    if (go) { dirty = 0; if (!draw(o)) dirty = 1; }
  });
})();

document.addEventListener('click', e => { const m = document.querySelector('.mn[open]'); if (m && (!m.contains(e.target) || e.target.closest('.mn a'))) m.open = false; });
