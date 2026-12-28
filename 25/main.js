/* 25: one zoom with 24 stops. The canvas draws only the lens and the round photo on its edge; every word beside it is ordinary HTML. */
(() => {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], Z = {"matavimai": {"n": 11, "k": 2, "s": 2, "zt": 1417.4, "w": 106.3, "c": "#1B2968", "r": [160, 68, 47], "t": ["visas objektas", "vartų bokštas", "stogas ir mūras", "čerpės", "atskiri taškai"]}, "breziniai": {"n": 9, "k": 2.7, "s": 1, "zt": 5777.8, "w": 26.0, "c": "#E1E1E1", "r": [151, 179, 201], "t": ["namo fasadas", "fasado langai", "lango puošyba", "girlianda", "medalionas", "medaliono taškai", "taškai kas 5 mm", "keli taškai"]}, "ataskaitos": {"n": 9, "k": 2.7, "s": 2, "zt": 6000.0, "w": 27.0, "c": "#ffffff", "r": [0, 219, 181], "t": ["aukštas be stogo", "žalsva – įdubusi vieta", "grindų taškai", "atskiri taškai"]}, "miestams": {"n": 7, "k": 2.5, "s": 1, "zt": 441.1, "w": 24.26, "c": "#3FADE2", "r": [0, 119, 167], "t": ["gatvė", "šaligatvis ir ženklas", "kelio ženklas", "ženklas iš arti", "ženklo taškai", "keliolika taškų", "keli taškai"]}}, FO = {"brez-pjuviai": [0.545, 0.5, 1], "brez-fasadai": [0.6, 0.66, 0.65], "brez-planas": [0.35, 0.49, 0.72], "brez-altorius": [0.26, 0.5], "brez-dvaras": [0.71, 0.55], "grindys": [0.42, 0.62, 0.72], "danga-nuolydziai": [0.34, 0.36, 0.66], "vertikalumas": [0.6, 0.47, 0.82], "perdanga": [0.6, 0.5], "zenklai-orto": [0.42, 0.5, 0.8], "zenklai-gis": [0.25, 0.62, 0.62], "zenklinimas": [0.42, 0.45, 0.8], "dangos-teritorija": [0.4, 0.5], "dangos-zenklai": [0.5, 0.5, 0.8], "kasinys-modelis": [0.68, 0.43, 0.72], "skeneris-objekte": [0.36, 0.5], "malunas": [0.7, 0.5], "gatve-foto": [0.66, 0.5], "mep": [0.53, 0.5], "statyba": [0.36, 0.5], "palyginimas": [0.43, 0.5, 0.9], "biurai-modelis": [0.45, 0.5]}, LEN = {"d": [0.32, 0.2, 0.26, 0.3, 0.3, 860], "p": [0.36, 0.3, 0.32, 0.36, 0.36, 760]}, DIR = '../duom/d25/', INK = '#1B2968', body = document.body, root = document.documentElement, cl = TM.clamp, lerp = TM.lerp, ease = TM.ease;
  const home = body.classList.contains('k-home'), main = $('main')[0], hd = $('.hd')[0], css = (e, k) => getComputedStyle(e).getPropertyValue(k).trim(), top = e => e.getBoundingClientRect().top + scrollY;

  /* the header takes the colour of what is under it; every word of it separately when a round edge passes */
  const It = [...$('nav a', hd), ...$('.hd>.tel'), ...$('.mn summary', hd)].map(el => ({ el, t: '' })); let Bd = [], W, hh, hb = '', zone = 0;
  const bands = () => { W = root.clientWidth; hh = hd.offsetHeight; Bd = $('main[class*="c-"],.paper,.ask,.ft' + (home && !zone ? ',.hero,.w,.wk' : '')).map(el => { const a = top(el); return { a, b: a + el.offsetHeight, c: css(el, '--c'), t: css(el, '--t'), arc: el.classList.contains('arc') }; }); const y = hd.getBoundingClientRect().top; It.forEach(o => { const r = o.el.getBoundingClientRect(); o.x = r.left + r.width / 2; o.y = r.top - y + r.height / 2; }); };
  const tint = (bg, f) => { if (bg !== hb) hd.style.background = hb = bg; It.forEach(o => { const t = f(o.x, o.y); if (t !== o.t) { o.t = t; o.el.style.color = t; } }); };
  const head = () => { const y = scrollY, L = 1.5 * W, h = W * .0858, r = Bd.find(o => o.arc && y + hh >= o.a && y < o.a + h), o = r || Bd.filter(o => o.a <= y + hh / 2 && y + hh / 2 < o.b).pop() || (y < hh * 2 && Bd[0]); if (o) tint(r ? 'transparent' : o.c, (x, v) => r && Math.hypot(x - W / 2, y + v - o.a - L) > L ? INK : o.t); };

  const MQ = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:520px)'), Sc = $('[data-l]').map(el => { const [k, a, b, d] = el.dataset.l.split(':'); return { el, id: k + ':' + a, u0: +b || 0, u1: +d || 0, w: el.dataset.w || '' }; });
  if (TM.calm || !(home || Sc.length)) { const go = () => { bands(); head(); }; addEventListener('scroll', head, { passive: true }); addEventListener('resize', go); new ResizeObserver(go).observe(main); document.fonts.ready.then(go); go(); return; }

  const rail = home ? null : document.createElement('div'); if (rail) { rail.className = 'rail'; rail.innerHTML = '<div></div>'; main.append(rail); } const st = home ? $('.st')[0] : rail.firstChild, zm = $('.zm')[0], hero = $('.hero')[0], l0 = $('.l0')[0], dot = $('.dot')[0], add = (t, k) => { const e = document.createElement(t); e.className = k; e.setAttribute('aria-hidden', 'true'); st.append(e); return e; };
  const cv = add('canvas', 'cv'), c = cv.getContext('2d'), grip = add('div', 'grip'), dim = add('p', 'dim run'), sat = home ? add('a', 'sat') : null, sd = home ? add('p', 'sd') : null, probe = add('i', 'svh'); dim.innerHTML = '<b></b><span></span>'; const pale = home ? 0 : css(main, '--c') === '#ffffff'; if (!home) { dim.style.color = css(main, '--t'); if (dot) st.append(dot); } if (sat) sat.tabIndex = -1;
  let on, V, P, U, K, R, rs, cx, cy, q, bx, by, bw, bh, hl, ov = 0, zt = 0, TL = 0, Rm = 0, en = 1e9, dirty = 1, run = 0, t0 = 0, ys = scrollY, hot = null, last = '', born = 0;
  const wake = () => { if (!run) { run = 1; t0 = performance.now(); requestAnimationFrame(frame); } }, redo = () => { dirty = 1; wake(); };

  /* pictures of the zoom: every next one is the middle of the one before; soft = the same with a soft edge */
  const T = {}, tile = (g, i) => { const a = T[g] = T[g] || []; if (a[i]) return a[i]; const t = a[i] = {}, im = new Image(); im.src = DIR + g + '-' + i + (P || TM.slow ? '-m' : '') + '.webp'; im.decode().then(() => { t.im = im; redo(); }).catch(() => {}); return t; };
  const soft = im => { const n = P ? 560 : 960, m = document.createElement('canvas'); m.width = m.height = n; const k = m.getContext('2d'), f = k.createRadialGradient(n / 2, n / 2, n * .34, n / 2, n / 2, n * .5); f.addColorStop(0, '#000'); f.addColorStop(1, 'transparent'); k.imageSmoothingQuality = 'high'; k.drawImage(im, 0, 0, n, n); k.globalCompositeOperation = 'destination-in'; k.fillStyle = f; k.fillRect(0, 0, n, n); return m; };
  const end = g => Math.log(Z[g].zt) / Math.log(Z[g].k), near = g => Math.log(Z[g].zt * .3) / Math.log(Z[g].k), say = m => m >= 9.95 ? Math.round(m) + ' m' : m >= .995 ? TM.num(m, 1) + ' m' : m >= .0995 ? Math.round(m * 100) + ' cm' : TM.num(m * 100, 1) + ' cm';
  const disc = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } };
  const zoom = (c, g, e, x, y, D) => {
    const o = Z[g], n = o.n - 1, lv = Math.min(n, Math.floor(e + 1e-4)), nx = Math.min(lv + 1, n), a = T[g] || []; tile(g, lv); tile(g, nx); let b = lv; while (b > 0 && !(T[g][b] && T[g][b].im)) b--;
    const put = (j, m) => { const t = T[g][j]; if (!t || !t.im) return; if (m && !t.m) t.m = soft(t.im); const s = D * Math.pow(o.k, e - j); c.drawImage(m ? t.m : t.im, x - s / 2, y - s / 2, s, s); };
    put(b); for (let j = b + 1; j <= nx; j++) { const u = T[g][j - 1], v = cl(((u && u.im ? D * q * Math.pow(o.k, e - j + 1) / u.im.naturalWidth : 9) - .62) / .3, 0, 1); if (v) { c.globalAlpha = v; put(j, 1); c.globalAlpha = 1; } } /* the next picture only where the one before is stretched: thin lines stay whole in a small lens */ const s = Math.pow(o.k, e - nx); if (nx > b && s > .8) { c.save(); disc(c, x, y, D * s / 2 - .5); c.clip(); c.globalAlpha = cl((s - .8) / .19, 0, 1); put(nx); c.restore(); }
    const d = D * Math.pow(o.k, e) / o.zt; if (d > 24) { const m = cl(d / D * 1.7 - .6, 0, 1), h = parseInt(o.c.slice(1), 16), w = [h >> 16, h >> 8 & 255, h & 255]; c.globalAlpha = cl((d - 24) / 50, 0, 1); disc(c, x, y, d / 2, `rgb(${o.r.map((v, i) => Math.round(lerp(v, w[i], m)))})`); c.globalAlpha = 1; } /* the last point has its true colour and takes the colour of the page while it fills the lens */
  };
  const F = {}, shot = (k, s) => { const n = k + (s ? '-s' : ''); if (F[n]) return F[n]; const o = F[n] = {}, im = new Image(); im.src = '../img/' + n + '.webp'; im.decode().then(() => { o.im = im; redo(); }).catch(() => {}); return o; };
  const photo = (c, k, x, y, D, s) => { const im = (!s && !TM.slow && shot(k).im) || shot(k, 1).im; if (!im) return; const w = im.naturalWidth, h = im.naturalHeight, f = FO[k] || [.5, .5], m = Math.min(w, h) * (f[2] || 1); c.drawImage(im, cl(f[0] * w - m / 2, 0, w - m), cl(f[1] * h - m / 2, 0, h - m), m, m, x - D / 2, y - D / 2, D, D); };

  /* what lies in the lens: a new picture opens from the middle point of the one before */
  let Ly = [], mp = { x: 0, y: 0 }, mg = 0, mz = 0; const want = id => { const t = Ly[Ly.length - 1], b = Ly[Ly.length - 2]; if (!t) Ly.push({ id, k: 1, to: 1 }); else if (t.id === id) t.to = 1; else if (b && b.id === id) t.to = 0; else { Ly.push({ id, k: 0, to: 1 }); if (Ly.length > 3) Ly.shift(); } };
  const grow = dt => { const t = Ly[Ly.length - 1]; if (!t) return 0; if (t.to && t.k >= 1) { if (Ly.length > 1) Ly = [t]; return 0; } if (t.to && !(t.id[0] === 'f' ? shot(t.id.slice(2)).im || shot(t.id.slice(2), 1).im : tile(t.id.slice(2), 0).im)) return 0; t.k = cl(t.k + (t.to ? dt : -dt) / (t.id[0] === 'f' ? .5 : .36), 0, 1); if (!t.k && !t.to) Ly.pop(); return 1; };
  const ring = (x, y, r) => { disc(c, x, y, r - 1); c.lineWidth = 2; c.strokeStyle = '#B2B4B3'; c.stroke(); }, lens = (x, y, r, D, w) => { for (const l of Ly) { c.save(); disc(c, x, y, l.k >= 1 ? r : r * ease(l.k), '#fff'); c.clip(); if (l.id[0] === 'z') zoom(c, l.id.slice(2), l.e || 0, x, y, D); else { if (mz && l === Ly[Ly.length - 1]) { const a = x + mp.x, b = y + mp.y, z = 1 + 1.7 * ease(mz); c.translate(a, b); c.scale(z, z); c.translate(-a, -b); } photo(c, l.id.slice(2), x, y, D); } c.restore(); } if (w) ring(x, y, r); };

  /* home: places of the zoom in pixels of scrolling */
  const G = $('.w').map(el => { const g = el.dataset.g, li = $('.sv li', el), ct = document.createElement('i'); ct.className = 'ct'; ct.innerHTML = '<b></b>'.repeat(li.length); $('.gt', el)[0].append(ct); return { el, g, li, ct: [...ct.children], gr: $('.gr', el)[0], nx: $('.nx', el)[0], n: li.length, s: Z[g].s, end: end(g), t: css(el, '--t'), c: css(el, '--c'), sv: $('.sv', el)[0], pt: $('.pt', el)[0], key: li.map(e => e.dataset.p), url: li.map(e => $('.nm', e)[0].getAttribute('href')) }; }), wk = $('.wk')[0];
  const at = y => {
    const s = { i: 0, j: 0, e: 0, hero: 0, pt: 0, r: 0, k: 1, hy: 0, m: 0, sat: 1 };
    if (y < G[0].a) { const v = (y - ov) / (K[0] * U); s.hero = v < .55; s.k = ease(cl(v / .9, 0, 1)); s.hy = cl(y, 0, ov); s.sat = v > .6; return s; }
    const i = G.findIndex(o => y < o.z); if (i < 0) { s.i = 4; s.sat = 0; return s; }
    const o = G[i], S = K[1] * U, L = o.n - 1, v = cl((y - o.a) / S, 0, o.n), j = Math.min(L, Math.floor(v)); s.i = i;
    if (j < L) { const m = ease(cl((v - j - .5) / .5, 0, 1)); s.e = (j + m) * o.s; s.j = j + (m > .5 ? 1 : 0); }
    else { const a = o.a + (L + .55) * S, m = cl((y - a) / (o.c1 - a), 0, 1); s.j = L; s.m = m; s.e = lerp(L * o.s, o.end, m * m * (3 - 2 * m)); s.pt = o.pt && m > .84 ? 1 : 0; s.sat = m < .5; }
    if (y > o.f) s.r = Math.max(2, Rm * Math.pow((y - o.f) / (o.z - o.f), 2.1));
    return s;
  };
  const place = (i, j) => zt + (i < 0 ? 0 : i > 3 ? TL : G[i].a + (j + .25) * K[1] * U), go = (i, j, how) => scrollTo({ top: place(i, j), behavior: how || 'smooth' });

  /* inner pages: what the lens shows beside each part of the text */
  const cat = body.classList.contains('k-cat') ? $('.cl a') : null, look = y => {
    const s = { id: '', e: 0, w: '' }; let i = 0; Sc.forEach((o, j) => { if (o.a <= y + V * .55) i = j; }); const o = Sc[i]; if (P) return s; s.id = o.id; s.w = o.w;
    if (o.id[0] === 'z') { const a = Math.max(0, o.a - V * .55), b = Math.min(en - V, o.e - V * .55); s.e = lerp(o.u0, o.u1, cl((y - a) / Math.max(1, b - a), 0, 1)) * near(o.id.slice(2)); }
    return s;
  };

  const lay = () => {
    on = MQ.matches; zone = on; bands(); if (!on) { if (home) { zm.style.height = ''; G.forEach(o => { o.el.style.clipPath = ''; }); wk.style.clipPath = ''; } head(); return; }
    P = W <= 900; V = probe.offsetHeight; K = LEN[P ? 'p' : 'd']; U = Math.min(V, K[5]); q = Math.min(devicePixelRatio || 1, P ? 2.5 : 2);
    if (hero) hero.style.transform = ''; if (rail) { const e = $('[data-end]')[0]; en = e ? top(e) : 1e9; rail.style.height = (e ? en : top(main) + main.offsetHeight) - top(main) + hh + 'px'; } const b = st.getBoundingClientRect(), g = grip.getBoundingClientRect(); R = g.width / 2; cx = g.left - b.left + R; cy = g.top - b.top + R; rs = R * (P ? .4 : .33);
    let x1 = Math.min(W, cx + R + 6), y0 = cy - R - 6, y1 = cy + R + 6; bx = cx - R - 6;
    if (home) {
      const h = l0.firstElementChild.getBoundingClientRect(); hl = { x: h.left - b.left + h.width / 2, y: h.top - b.top + h.height / 2, r: h.width / 2 }; ov = P ? Math.max(0, $('.nd', hero)[0].getBoundingClientRect().bottom - b.top + 12 - V + $('.bar')[0].offsetHeight) : 0;
      let p = ov + K[0] * U; G.forEach(o => { o.a = p; o.c1 = p + (o.n * K[1] + K[2]) * U; o.f = o.c1 + (o.pt ? K[3] * U : -.38 * (.45 * K[1] + K[2]) * U); /* the next world opens inside the point before the point has filled the lens */ p = o.z = o.c1 + ((o.pt ? K[3] : 0) + K[4]) * U; o.sv.style.setProperty('--oh', 'auto'); const h = Math.max(...o.li.map(e => $('.op', e)[0].offsetHeight)); o.sv.style.setProperty('--oh', h + 'px'); }); TL = p + .1 * U; zm.style.height = TL + st.offsetHeight + 'px'; zt = top(zm);
      Rm = Math.hypot(Math.max(cx, W - cx), Math.max(cy, st.offsetHeight - cy)); x1 = P ? W : Math.min(W, cx + R * .743 + rs + 10); if (P) { bx = 0; y0 = 0; y1 = Math.max(y1, hl.y + hl.r + 4); } else y0 = Math.min(y0, cy - R * .669 - rs - 10);
    } else { Sc.forEach(o => { o.a = top(o.el); o.e = o.a + o.el.offsetHeight; }); }
    by = y0; bw = x1 - bx; bh = y1 - y0; const w = Math.round(bw * q), h = Math.round(bh * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cv.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`; bands(); if (home) Bd.unshift({ a: zt + TL - 9, b: zt + TL + st.offsetHeight, c: '#ffffff', t: INK }); last = ''; redo();
  };

  /* the photo of the open service flies from the middle of the lens to its edge */
  const Sa = { k: '', p: 1, old: '' }, fly = (k, dt) => { if (k !== Sa.k && (!k || k === 'z' || shot(k, 1).im)) { Sa.old = Sa.p > .5 ? Sa.k : Sa.old; Sa.k = k; Sa.p = 0; } if (Sa.p < 1) { Sa.p = Math.min(1, Sa.p + dt / .55); return 1; } return 0; };
  const round = (k, p, bg) => { const r = rs * p, x = cx + R * .743 * p, y = cy - R * .669 * p; if (r < 1) return; disc(c, x, y, r + Math.min(7, rs * .06), bg); c.save(); disc(c, x, y, r, '#fff'); c.clip(); if (k === 'z') zoom(c, zg, ze, x, y, 2 * r); else photo(c, k, x, y, 2 * r, 1); c.restore(); if (bg === '#ffffff') ring(x, y, r); };

  const text = (n, w, ph) => { const k = n + '|' + w + ph; if (dim.k === k) return; dim.k = k; dim.firstChild.textContent = n.replace(' ', '\u00a0'); dim.lastChild.textContent = w; dim.classList.toggle('cap', !!ph); }, tg = (e, k, v) => { if (e && e['_' + k] !== !!v) { e['_' + k] = !!v; e.classList.toggle(k, !!v); } };
  let idle = 0, gi = -1, film = 1, fj = '', mv = 0, rt = 0, zg = '', ze = 0; /* film: the lens dives into the scan; at rest it shows the photo of the open service and the scan waits on its edge */
  function frame(t) {
    if (document.hidden || !on) { run = 0; return; } const dt = Math.min(.05, Math.max(0, t - t0) / 1000), y = scrollY, d = y - ys; t0 = t; ys = P || Math.abs(d) < .6 || Math.abs(d) > 5 * V ? y : ys + d * (1 - Math.exp(-dt * 14)); let busy = ys !== y;
    if (home) {
      const yy = ys - zt, s = at(Math.max(0, yy)), o = G[s.i], nx = s.r > 0 ? G[s.i + 1] : null, g = nx || o, gone = yy > TL + V;
      if (g) {
        const id = 'z:' + g.g; if (gi !== g) { gi = g; Ly = Ly[0] ? [{ id, k: 1, to: 1 }] : []; G.forEach(o => { if (o !== g && T[o.g]) T[o.g].forEach(t => { delete t.m; }); }); } if (!born && tile(g.g, 0).im) born = t;
        if (s.hero && born && idle < 1) { idle = Math.min(1, idle + dt / 7); busy = 1; } const e = nx ? 0 : s.i ? s.e : Math.max(s.e, .22 * (1 - Math.pow(1 - idle, 2)) * (1 - s.k));
        const here = s.i + '.' + s.j, lv0 = s.j * o.s; if (s.hero || nx || s.pt || s.i > 3) film = 1; else if (ys === y && t - mv > 140) { film = 0; fj = here; } else if (!film && (here !== fj || Math.abs(s.e - lv0) > .1 * o.s)) film = 1;
        zg = g.g; ze = e; const li = hot || g.li[s.j]; if (hot && s.hero && !P) want('f:' + hot.dataset.p); else want(film ? id : 'f:' + li.dataset.p); Ly.forEach(l => { if (l.id === id) l.e = e; }); if (grow(dt)) busy = 1;
        if (!nx) { const lv = Math.floor(e); for (let a = 0; a < 4; a++) tile(g.g, Math.min(Z[g.g].n - 1, lv + a)); g.key.slice(s.j, s.j + 3).forEach(k => (s.i || yy > 0) && shot(k, 1)); const w = G[s.i + 1]; if (w && s.j >= g.n / 2) { tile(w.g, 0); tile(w.g, 1); shot(w.key[0], 1); } }
        const k = nx || s.pt || s.hero && !s.sat || s.i > 3 ? '' : !film ? 'z' : s.sat ? g.key[s.j] : ''; if (fly(k, dt)) busy = 1; const key = [s.i, e.toFixed(4), s.r.toFixed(1), s.k.toFixed(3), s.hy | 0, s.hero, s.m.toFixed(3), Sa.k].join();
        if (key !== last || dirty || busy) {
          last = key; c.setTransform(q, 0, 0, q, -bx * q, -by * q); c.clearRect(bx, by, bw, bh); c.imageSmoothingQuality = 'high'; let x = cx, v = cy, r = R; if (P && !s.i && s.k < 1 && !nx) { x = lerp(hl.x, cx, s.k); v = lerp(hl.y - s.hy, cy, s.k); r = lerp(hl.r, R, s.k); } if (nx) r = Math.min(R, s.r * .74);
          if (nx && s.m < .995) { c.save(); disc(c, cx, cy, R, '#fff'); c.clip(); zoom(c, o.g, s.e, cx, cy, 2 * R); c.restore(); disc(c, cx, cy, s.r, nx.c); } if (nx || s.m < .995) lens(x, v, r, 2 * r, g.c === '#ffffff'); const bg = g.c; if (Sa.k) { if (Sa.old && Sa.p < 1) round(Sa.old, 1, bg); round(Sa.k, ease(Sa.p), bg); } else if (Sa.p < 1 && Sa.old) round(Sa.old, ease(1 - Sa.p), bg);
          if (P && s.i === 0) hero.style.transform = s.hy ? `translateY(${-s.hy}px)` : '';
          const tl = Ly[Ly.length - 1], ph = tl && tl.id[0] === 'f' && tl.to; if (ph) text('', li.dataset.w || '', 1); else text(say(Z[g.g].w / Math.pow(Z[g.g].k, e)), Z[g.g].t[nx ? 0 : s.j]); tg(dim, 'off', (film && s.m > .1) || (nx && r < R) || (P && s.k < .95)); if (dim.c !== g.t) dim.style.color = dim.c = g.t; tg(sd, 'on', !film && Sa.p > .7); const m = say(Z[g.g].w / Math.pow(Z[g.g].k, e)); if (sd.k !== m) sd.textContent = sd.k = m;
        }
        tg(st, 'live', born);
      }
      G.forEach((o, i) => { tg(o.el, 'on', i === s.i || o === nx); tg(o.el, 'say', i === s.i && s.pt); tg(o.el, 'hush', i === 0 && s.hero); if (i === s.i || o === nx) o.li.forEach((e, j) => { const a = o === nx ? 0 : s.j; tg(e, 'on', j === a); tg(e, 'past', j < a); tg(o.ct[j], 'on', j === a); }); if (P && (i === s.i || o === nx)) { const a = o === nx ? 0 : s.j; if (o.fit !== a + '|' + V) { o.fit = a + '|' + V; const h = o.gr.clientHeight; [...o.li, o.nx].forEach(e => e.classList.remove('cut')); [...o.li, o.nx].forEach(e => { if (e.offsetTop + e.offsetHeight > h) e.classList.add('cut'); }); } } const p = o === nx ? `circle(${s.r.toFixed(1)}px at ${cx}px ${cy}px)` : ''; if (o.cp !== p) o.el.style.clipPath = o.cp = p; });
      const w = s.i > 3 || (s.r > 0 && !nx), p = w && s.i < 4 ? `circle(${s.r.toFixed(1)}px at ${cx}px ${cy}px)` : ''; tg(wk, 'on', w); if (wk.cp !== p) wk.style.clipPath = wk.cp = p; tg(hero, 'on', s.hero); tg(dot, 'hid', !s.hero); if (s.i > 3 && last !== 'x') { last = 'x'; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); }
      const bg = s.i > 3 ? '#ffffff' : o.c; if (st.bg !== bg) st.style.background = st.bg = bg; tg(dim, 'gone', s.i > 3); if (o) { sat.href = o.url[s.j]; tg(sat, 'on', s.sat && !s.hero); }
      if (yy >= TL) head(); else { const t2 = nx ? nx.t : INK; tint(s.r || s.i > 3 ? 'transparent' : o.c, (x, v) => s.i > 3 ? INK : s.r && Math.hypot(x - cx, v - cy) < s.r ? t2 : o.t); }
      if (gone) busy = 0;
    } else {
      const s = look(ys); if (cat && !P) { let b = null, m = 200; if (hot) b = hot; else for (const a of cat) if (!a.parentNode.hidden) { const r = a.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - V * .52); if (r.height && k < m) { m = k; b = a; } } if (b) { s.id = 'f:' + b.dataset.p; s.w = b.dataset.w; } } else if (hot) { s.id = 'f:' + hot.dataset.p; s.w = hot.dataset.w; }
      if (s.id) { want(s.id); Ly.forEach(l => { if (l.id === s.id) l.e = s.e; }); if (grow(dt)) busy = 1; } const mt = mg && s.id[0] === 'f' ? 1 : 0; if (mz !== mt) { mz = mt ? Math.min(1, mz + dt / .35) : Math.max(0, mz - dt / .25); busy = 1; }
      const key = [s.id, s.e.toFixed(4)].join(); if (s.id && (key !== last || dirty || busy)) { last = key; c.setTransform(q, 0, 0, q, -bx * q, -by * q); c.clearRect(bx, by, bw, bh); c.imageSmoothingQuality = 'high'; lens(cx, cy, R, 2 * R, pale); const z = s.id[0] === 'z' && Z[s.id.slice(2)]; if (z) text(say(z.w / Math.pow(z.k, s.e)), z.t[Math.min(z.t.length - 1, Math.round(s.e / z.s + .2))]); else text('', s.w, 1); }
      head(); pass();
    }
    dirty = 0; if (busy) requestAnimationFrame(frame); else run = 0;
  }

  /* links: the lens or the photo on its edge shows what the pointer is on */
  $('.nd a[data-p],.cl a[data-p],.ix a[data-p],.sv li').forEach(a => { const h = v => { hot = v; redo(); }; a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') h(a); }); a.addEventListener('pointerleave', () => { if (hot === a) h(null); }); if (a.tagName === 'A') { a.addEventListener('focus', () => { if (a.matches(':focus-visible')) h(a); }); a.addEventListener('blur', () => { if (hot === a) h(null); }); } });
  if (home) {
    const spot = e => { const w = e.closest('.w,.wk,.hero'), li = e.closest('.sv li'); if (!w) return null; const i = w === hero ? -1 : w === wk ? 4 : G.findIndex(o => o.el === w); return [i, li ? G[i].li.indexOf(li) : 0]; };
    st.addEventListener('focusin', e => { if (!on || !e.target.matches(':focus-visible')) return; const p = spot(e.target); if (p) { const s = at(Math.max(0, scrollY - zt)); if (p[0] < 0 ? !s.hero : s.i !== p[0] || s.j !== p[1] || s.hero) go(...p); } });
    const jump = (h, how) => { const e = h.length > 1 && document.getElementById(h.slice(1)), p = on && e && spot(e); if (p) go(p[0], 0, how); return p; };
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && jump(a.getAttribute('href'))) e.preventDefault(); });
    grip.addEventListener('click', () => { const s = at(Math.max(0, scrollY - zt)), o = G[s.i]; if (!o) return; if (s.hero) go(0, 0); else if (s.j < o.n - 1 && !s.pt) go(s.i, s.j + 1); else go(s.i + 1, 0); });
    addEventListener('load', () => { if (location.hash) jump(location.hash, 'instant'); });
  }

  /* phone, inner pages: a lens in the text that zooms while it passes the screen */
  const zi = $('.zi').map(el => { const k = document.createElement('canvas'); el.append(k); return { el, k, c: k.getContext('2d') }; });
  function pass() { if (!P) return; for (const o of zi) { const r = o.el.getBoundingClientRect(), v = innerHeight, n = o.k.clientWidth; if (r.bottom < 0 || r.top > v * 1.3 || !n) continue; const u = cl(((v - r.top) / (v + r.height) - .25) / .6, 0, 1), g = o.el.dataset.zi, x = o.c; if (o.k.width !== Math.round(n * q)) o.k.width = o.k.height = Math.round(n * q); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, n, n); x.save(); disc(x, n / 2, n / 2, n / 2, '#fff'); x.clip(); x.imageSmoothingQuality = 'high'; zoom(x, g, u * near(g), n / 2, n / 2, n); x.restore(); } }

  lay(); if (home) tile(G[0].g, 0); else if (!P) setTimeout(() => Sc.forEach(o => { const k = o.id.slice(2); if (o.id[0] === 'f') shot(k); else for (let i = 0; i < 3; i++) tile(k, i); }), 600);
  let w0 = W, h0 = V; const size = () => { if (root.clientWidth !== w0 || probe.offsetHeight !== h0 || MQ.matches !== on) { w0 = root.clientWidth; h0 = probe.offsetHeight; lay(); } };
  addEventListener('scroll', () => { mv = performance.now(); clearTimeout(rt); rt = setTimeout(redo, 160); wake(); }, { passive: true }); addEventListener('resize', size);
  if (!home) { grip.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = grip.getBoundingClientRect(); mp = { x: e.clientX - r.left - R, y: e.clientY - r.top - R }; mg = 1; redo(); }); grip.addEventListener('pointerleave', () => { mg = 0; redo(); }); } MQ.addEventListener('change', lay); document.addEventListener('visibilitychange', redo); let mh = 0; new ResizeObserver(() => { if (main.offsetHeight !== mh) { mh = main.offsetHeight; lay(); } }).observe(main); addEventListener('load', lay); document.fonts.ready.then(lay);
})();

document.addEventListener('click', e => { const m = document.querySelector('.mn[open]'); if (m && (!m.contains(e.target) || e.target.closest('.mn a'))) m.open = false; });
