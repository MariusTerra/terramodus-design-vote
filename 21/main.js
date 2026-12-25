/* 21 Kilometras: a real street from a mobile scanner. Scrolling drives; after 1000 m the street starts again without a seam.
   Boards (panels) scroll like a normal page while the car stands next to them; signs and words on the asphalt are ordinary HTML placed by the same camera. */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], body = document.body, home = body.classList.contains('k-home');
  const cv = $('#road'); if (!cv) return;
  const L = 1000, CH = 50, N = 20, D = '../duom/kelias/', deep = TM.slow ? 1 : TM.phone ? 2 : 3;
  const G = window.TM3D && TM3D(cv, { dpr: TM.phone ? 1.75 : 1.5, edl: .5, rad: 1.1, bg: [1, 1, 1] });
  const stops = $$('.stop'), n = stops.length || 33, STEP = L / n, live = home && !TM.calm;
  if (!G) { body.classList.add('no-gl'); }
  if (live) { body.classList.add('drive', 'at-panel'); document.documentElement.classList.add('endless'); }

  /* ---- data: 20 pieces of 50 m, four densities each, only what is near is loaded ---- */
  const chunk = Array.from({ length: N }, () => ({ lv: [], ask: 0 })); let busy = 0, want = [];
  const id = (k, v) => String(k).padStart(2, '0') + '-' + v + '.bin';
  function need(s) {
    want = []; const K = Math.floor(s / CH);
    for (const [d, v] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [3, 0], [0, 2], [2, 1], [4, 0], [1, 2], [0, 3], [3, 1], [1, 3], [-1, 0], [5, 0], [2, 2]]) if (v <= deep) want.push([((K + d) % N + N) % N, v]);
    pump();
  }
  function pump() {
    while (busy < 4) {
      const j = want.find(([k, v]) => !(chunk[k].ask & 1 << v)); if (!j) return; const [k, v] = j; chunk[k].ask |= 1 << v; busy++;
      TMC.get(D + id(k, v)).then(r => { chunk[k].lv[v] = G.cloud(r.o, r.s).add(r.data, r.n); dirty = 1; }).catch(() => 0).then(() => { busy--; pump(); });
    }
  }
  const sh = G && G.shader({
    /* uA: forward offset, bend, hill, scan plane; uB: ground size, other size, reveal, - */
    pos: 'float y=p.x+uA.x;float gr=step(p.z,.6)*step(abs(p.y),10.);size=mix(uB.y*mix(.3,1.,smoothstep(4.,34.,y)),uB.x*(1.6-.6*smoothstep(3.,11.,y)),gr);if(y<1.2||y>uB.z){gl_Position=vec4(2.);gl_PointSize=0.;return;}' +
      'float far=smoothstep(uA.w,uA.w+7.,y);float ln=1.-smoothstep(0.,.55,abs(y-uA.w));vec3 pale=mix(vec3(.60),vec3(.90),smoothstep(.05,.75,dot(col,vec3(.33))));col=mix(col,pale,far);col=mix(col,vec3(1.,.77,0.),ln*.95);size*=mix(1.,.8,far)+ln*.7;' +
      'p=vec3(p.y+uA.y*y*y*.0011,y,p.z+uA.z*y*y*.00035);',
    /* the road right in front of the car: one depth for all its points, so no dark edges between them */
    col: 'if(gr>.5){float D=max(z,' + (TM.phone ? '27.' : '14.') + ');gl_Position.z=(uP[3][2]-uP[2][2]*D)/D*gl_Position.w;}'
  });

  /* ---- the way: every stop has the same length of scrolling, a board taller than the screen gets as much more as it needs ---- */
  let s = +(cv.dataset.at || 0) * STEP, dirty = 1, plane = 16, reveal = TM.calm ? 260 : 6, last = 0, vel = 0;
  const W2 = 2 * Math.PI / L, bend = s => Math.sin(s * W2 * 2 + .6) * .9 + Math.sin(s * W2 * 5) * .35, hill = s => Math.sin(s * W2 * 3 + 1) * .8;
  const items = stops.map((e, i) => ({ e, i, s: i * STEP, on: null, kind: e.dataset.kind, k: e.classList.contains('proj') ? 1.5 : 1, x: 0, at: 0, h: 0, w: 460, b: null }));
  const LOOPS = 6, spool = $('.spool'), head = $('.hd'), end = () => innerHeight - (TM.phone ? 70 : 26); let B = 1, T = 1;
  function measure() {
    B = innerHeight * (TM.phone ? .4 : .38); let y = 0; const first = items[0].e; if (innerWidth <= 760) first.style.top = Math.max(head.getBoundingClientRect().bottom + 10, end() - first.offsetHeight) + 'px'; else first.style.top = '';
    for (const it of items) { it.h = it.e.offsetHeight; it.w = it.e.offsetWidth; it.b = null; it.x = it.kind === 'panel' ? Math.max(0, it.e.offsetTop + it.h - end()) : 0; it.at = y; y += B + it.x; }
    T = y; spool.style.height = LOOPS * T + innerHeight + 'px'; dirty = 1;
  }
  const lap = () => ((scrollY % T) + T) % T, stopAt = y => { let i = n - 1; while (i && items[i].at > y) i--; return items[i]; };
  const soft = f => .22 * f + .78 * f * f * (3 - 2 * f), where = y => { const it = stopAt(y), r = y - it.at - it.x; return r <= 0 ? it.i : it.i + soft(Math.min(1, r / B)); };
  function keep() { const y = lap(), it = stopAt(y), r = y - it.at, x = it.x, b = B; measure(); scrollTo(0, 3 * T + it.at + (r <= x ? Math.min(r, it.x) : it.x + (r - x) / b * B)); }
  function go(i) { let to = Math.floor(scrollY / T) * T + items[i].at; if (to - scrollY > T / 2) to -= T; if (scrollY - to > T / 2) to += T; scrollTo({ top: to, behavior: 'smooth' }); }
  if (live) {
    history.scrollRestoration = 'manual'; measure(); scrollTo(0, 3 * T + items[Math.max(0, stops.findIndex(e => '#' + e.id === location.hash))].at);
    let H0 = innerHeight, W0 = innerWidth, idle, y0 = scrollY, way = 1, hold = 0;
    addEventListener('resize', () => { if (TM.phone && innerWidth === W0 && Math.abs(innerHeight - H0) < 130) return; H0 = innerHeight; W0 = innerWidth; keep(); });
    const ro = new ResizeObserver(() => { if (items.some(it => it.kind === 'panel' && it.h !== it.e.offsetHeight)) keep(); }); items.forEach(it => it.kind === 'panel' && ro.observe(it.e));
    /* the car always stops at a sign: a started stretch is finished in the same direction */
    const rest = () => {
      if (hold) return; const l = Math.floor(scrollY / T); if (l !== 3) { scrollTo(0, scrollY + (3 - l) * T); y0 = scrollY; }
      const it = stopAt(lap()), f = (lap() - it.at - it.x) / B; if (f < .02 || f > .98) return;
      scrollTo({ top: 3 * T + it.at + it.x + ((way > 0 ? f > (TM.phone ? .2 : .1) : f > (TM.phone ? .8 : .9)) ? B : 0), behavior: 'smooth' });
    };
    const wait = () => { clearTimeout(idle); idle = setTimeout(rest, 240); };
    addEventListener('scroll', () => { if (scrollY !== y0) way = Math.sign(scrollY - y0); y0 = scrollY; wait(); }, { passive: true });
    addEventListener('touchstart', () => { hold = 1; }, { passive: true }); for (const t of ['touchend', 'touchcancel']) addEventListener(t, () => { hold = 0; wait(); }, { passive: true });
    document.addEventListener('click', e => { const a = e.target.closest('[data-go],[data-next]'); if (a) { e.preventDefault(); go(a.dataset.go ? +a.dataset.go : (cur + 1) % n); } });
    items.forEach(it => it.e.addEventListener('focusin', ev => {
      if (!ev.target.matches(':focus-visible')) return; const r = ev.target.getBoundingClientRect(); if (cur === it.i && r.top > 110 && r.bottom < end()) return;
      if (it.kind !== 'panel') return go(it.i); const top = it.e.offsetTop + r.top - it.e.getBoundingClientRect().top; scrollTo(0, 3 * T + it.at + TM.clamp(top + r.height + 40 - end(), 0, it.x));
    }));
  }

  /* ---- signs, boards, words on the asphalt ---- */
  const H = TM.phone ? 2.7 : 3.1, wide = () => G ? G.w / G.h > .95 : innerWidth / innerHeight > .95, near = m => ((m + L / 2) % L + L) % L - L / 2;
  let cur = -1, seat = live ? 1 : 0; const ticks = $$('.mapa [data-go]'), dot = $('.mapa .car'), axis = $('.mapa path'), km = $('.km b'), now = $('.now b'), info = $('.now span'), nx = $('.nx b'), alen = axis && axis.getTotalLength();
  const spot = k => axis.getPointAtLength(alen * ((k % 1 + 1) % 1));
  if (axis) ticks.forEach(a => { const p = spot(a.dataset.go / n); a.style.left = (p.x + 12) / 1.82 + '%'; a.style.top = (p.y + 12) / 5.83 + '%'; });
  const words = live && G ? [[TM.phone ? 15.9 : 8.2, 'SLINKITE', 3.3, TM.phone ? 9 : 5.4], ...items.filter(it => it.e.id === 'uzklausa' && !TM.phone).map(it => [it.s + 7.5, 'STOP', 2.9, 5]), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => [k * 100 + 12, k * 100 + ' m', 2.1, 3.4])]
    .map(([at, t, w, l]) => { const e = document.createElement('i'); e.className = 'pt'; e.setAttribute('aria-hidden', 'true'); e.textContent = t; $('.street').prepend(e); return { e, at, w, l, on: null }; }) : [];

  function boards(y) {
    let on1 = 0, best = 0, bd = 1e9;
    for (const it of items) {
      const m = near(it.s - s); if (Math.abs(m) < bd) { bd = Math.abs(m); best = it.i; } if (it.kind !== 'panel') continue;
      const o = TM.clamp((STEP * .5 - Math.abs(m)) / (STEP * .13), 0, 1), on = o > 0; on1 = Math.max(on1, o); if (on !== it.on) { it.on = on; it.e.style.visibility = on ? 'visible' : 'hidden'; } if (!on) continue;
      let d = y - it.at; if (d > T / 2) d -= T; if (d < -T / 2) d += T;
      it.e.style.opacity = o.toFixed(3); it.e.style.transform = `translate3d(0,${(-TM.clamp(d, 0, it.x) + (1 - o) * (m > 0 ? 40 : -40)).toFixed(1)}px,0)`; it.e.style.pointerEvents = o > .5 ? 'auto' : 'none'; it.e.style.zIndex = 2000;
    }
    if ((on1 > .3) !== seat > .3) body.classList.toggle('at-panel', on1 > .3); seat = on1;
    if (best !== cur) {
      cur = best; pulse = 1; const st = stops[cur], to = stops[(cur + 1) % n]; body.classList.toggle('at-foot', cur === n - 1); ticks.forEach(a => { const on = +a.dataset.go === cur; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      now.textContent = st.dataset.name; info.textContent = st.dataset.info || ''; nx.textContent = to.dataset.name;
      const g = [...ticks].filter(a => a.classList.contains('gr') && +a.dataset.go <= cur).pop(); $$('.gr').forEach(a => a.classList.toggle('on', a === g && cur < n - 4));
    }
    const p = spot(s / L); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); km.textContent = TM.num(((s / L % 1 + 1) % 1), 3);
  }

  function signs(cam, plain, w, h) {
    const land = w / h > .95, look = land ? 11.5 : 10.4, f = G ? cam.foc / G.dpr : h, px1 = land ? Math.max(4.9 * f / look, 390) : Math.min(w - 42, 480);
    const at = (c, x, z, y) => G ? G.project(c, [x, z, y]) : { x: w / 2 + x * f / z, y: h * .46 - (y - H) * f / z };
    const mid = land ? 0 : w / 2 - at(cam, 0, look, H).x; /* on a phone the sign stops exactly in the middle */
    for (const it of items) {
      if (it.kind === 'panel') continue; const px = land ? Math.min(px1 * it.k, w * .56) : px1, wm = px * look / f, side = land ? Math.min(5.3, (w / 2 - 46) * look / f - wm / 2) : 0, z = near(it.s - s) + look, show = z > 1.6 && z < 112; if (show !== it.on) { it.on = show; it.e.style.visibility = show ? 'visible' : 'hidden'; } if (!show) continue;
      if (it.b == null) { const a = at(plain, side, look, 0), b = at(plain, side, look, 1), low = head.getBoundingClientRect().bottom + (it.kind === 'town' ? 70 : land ? 28 : 20) + it.h * px / it.w; it.b = Math.max(.45, (a.y - low) / (a.y - b.y)); } /* upper edge just below the header when the car stops */
      const p = at(cam, side + bend(s) * (z * z - look * look) * .0011, z, it.b + hill(s) * z * z * .00035); if (!p) continue;
      it.e.style.transform = `translate3d(${(p.x + mid * look / z).toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-100%) scale(${(wm * f / z / it.w).toFixed(4)})`; it.e.style.opacity = Math.min(TM.clamp((112 - z) / 45, 0, 1), TM.clamp((z - 2.2) / 3.4, 0, 1)).toFixed(3); it.e.style.zIndex = 1000 - Math.round(z); it.e.style.pointerEvents = z < 40 ? 'auto' : 'none';
    }
    for (const q of words) {
      const z0 = near(q.at - s), z1 = z0 + q.l, show = z0 > 1.9 && z0 < 70; if (show !== q.on) { q.on = show; q.e.style.visibility = show ? 'visible' : 'hidden'; } if (!show) continue;
      const c = (x, z) => at(cam, x + bend(s) * z * z * .0011, z, hill(s) * z * z * .00035), a = c(-q.w / 2, z1), b = c(q.w / 2, z1), d = c(q.w / 2, z0), e = c(-q.w / 2, z0), W = q.W || (q.W = q.e.offsetWidth), Q = q.H || (q.H = q.e.offsetHeight);
      const sx = a.x - b.x + d.x - e.x, sy = a.y - b.y + d.y - e.y, x1 = b.x - d.x, x2 = e.x - d.x, y1 = b.y - d.y, y2 = e.y - d.y, k = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / k, u = (x1 * sy - sx * y1) / k;
      q.e.style.transform = `matrix3d(${[(b.x - a.x + g * b.x) / W, (b.y - a.y + g * b.y) / W, 0, g / W, (e.x - a.x + u * e.x) / Q, (e.y - a.y + u * e.y) / Q, 0, u / Q, 0, 0, 1, 0, a.x, a.y, 0, 1].map(v => +v.toFixed(7)).join()})`;
      q.e.style.opacity = (Math.min(TM.clamp((z0 - 1.9) / 1.4, 0, 1), TM.clamp((70 - z0) / 30, 0, 1)) * .93).toFixed(3);
    }
  }

  let pulse = 1, asked = -1, pan = live ? 1 : 0, lift = pan, lag = 0, cut = 0, was = '', was2 = '';
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden) return;
    const gap = t - last, dt = Math.min(.05, gap / 1000 || .016); last = t; let to = s;
    lag = gap > 38 && gap < 400 ? lag + 1 : Math.max(0, lag - 1); if (lag > 24 && cut < 2) { cut++; lag = 0; } /* a weak computer gets fewer points */
    const y = live ? lap() : 0;
    if (live) { to = where(y) * STEP; if (Math.abs(to - s) > L * .6) s += Math.round((to - s) / L) * L; }
    else if (!TM.calm) to = s + dt * .8; /* inner pages: the car rolls slowly */
    const d = to - s; s += live ? d * (1 - Math.exp(-dt * 8)) : d; if (live && Math.abs(to - s) < .002) s = to; vel = vel * .9 + Math.abs(d) * .1;
    pulse = Math.max(0, pulse - dt * .9); const goal = 24 + Math.min(30, vel * 2.2) + (pulse > 0 ? Math.sin(Math.PI * (1 - pulse)) * 46 : 0); plane += (goal - plane) * (1 - Math.exp(-dt * 5)); if (Math.abs(goal - plane) < .02) plane = goal;
    if (reveal < 255) { reveal = Math.min(260, reveal + dt * (40 + reveal * 1.6)); dirty = 1; }
    if (Math.floor(s / 12) !== asked && G) { asked = Math.floor(s / 12); need(((s % L) + L) % L); }
    if (live) { const k = s.toFixed(3) + '|' + y.toFixed(1) + '|' + T; if (k !== was2) { was2 = k; boards(y); } }
    pan += (seat - pan) * (1 - Math.exp(-dt * 5)); if (Math.abs(seat - pan) < .001) pan = seat; const up = cur === 0 ? seat : 0; lift += (up - lift) * (1 - Math.exp(-dt * 5)); if (Math.abs(up - lift) < .001) lift = up;
    if (!G) { if (live) signs(null, null, innerWidth, innerHeight); return; } const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const key = [s.toFixed(3), plane.toFixed(2), reveal | 0, pan.toFixed(3), lift.toFixed(3), cut, cv.clientWidth, cv.clientHeight, devicePixelRatio].join(); if (key === was && !dirty) return; /* nothing moves: nothing is drawn */
    was = key; dirty = 0; draw();
  }
  function draw() {
    const land = wide(), ph = TM.phone, b = bend(s), hl = hill(s), S = ((s % L) + L) % L; G.begin();
    const eye = { eye: [0, 0, H], at: [b * .0011 * 800, 30, land ? H - 1.1 : H + .6], fov: land ? 52 : 66, near: .5, far: 420 }, cam = G.cam({ ...eye, shift: live ? (land ? [.36 * pan, -.06 * pan] : innerWidth > 760 ? [.5 * pan, -.04 * pan] : [0, .6 * lift]) : cv.dataset.shift ? cv.dataset.shift.split(',').map(Number) : null }), K = Math.floor(S / CH);
    for (let j = -1; j < 6; j++) {
      const c = chunk[((K + j) % N + N) % N], off = (K + j) * CH - S; if (off + CH < 1) continue; const d = Math.max(0, off), m = ph ? (d < 14 ? 2 : d < 90 ? 1 : 0) : d < 40 ? 3 : d < 90 ? 2 : d < 150 ? 1 : 0; let top = -1;
      for (let v = 0; v <= Math.max(0, Math.min(m, deep) - cut); v++) if (c.lv[v]) top = v; if (top < 0) continue;
      const gz = [1, .5, .27, .17][top], oz = [.62, .3, .16, .12][top];
      for (let v = 0; v <= top; v++) if (c.lv[v]) G.points(c.lv[v], cam, { sh, size: 1, min: 1.1, max: ph ? 84 : 60, fog: [70, 215], a: [off, b, hl, plane], b: [gz, oz, reveal, 0] });
    }
    G.end(cam, { edl: land ? .55 : .45 });
    if (live) signs(cam, G.cam(eye), G.w / G.dpr, G.h / G.dpr);
  }
  if (G) { need(((s % L) + L) % L); }
  requestAnimationFrame(frame);
})();

/* menu of the phone closes with a click beside it; the catalogue says how many services were found */
document.addEventListener('click', e => { const m = document.querySelector('.mn[open]'); if (m && !m.contains(e.target)) m.open = false; });
(function () {
  const q = document.getElementById('cq'), n = document.querySelector('.fnd'), main = document.querySelector('.cat'); if (!q || !n) return;
  q.addEventListener('input', () => { const on = !!q.value.trim(), c = main.querySelectorAll('.four li:not([hidden])').length; n.textContent = on && c ? `Rasta: ${c}` : ''; main.classList.toggle('seek', on); });
})();
