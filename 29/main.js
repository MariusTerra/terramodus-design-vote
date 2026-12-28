/* 29 Tikras dydis: one CSS variable, --mm, is the size of a real millimetre on this screen. The wall, the plans and the bands are all drawn with it. */
(() => {
  const D = document, root = D.documentElement, $ = (s, r) => [...(r || D).querySelectorAll(s)], { calm, phone, clamp, lerp, ease, num } = TM;
  const INK = '#1B2968', SKY = '#3FADE2', MINT = '#00DBB5', dprMax = phone ? 2.5 : 2, dpr = () => Math.min(devicePixelRatio || 1, dprMax);
  const kart = n => n + '\u00a0' + (n % 10 === 0 || n % 100 > 10 && n % 100 < 20 ? 'kartų' : n % 10 === 1 ? 'kartą' : 'kartus'); /* 20 kartų, 35 kartus */
  const css = (e, n) => parseFloat(getComputedStyle(e).getPropertyValue(n)), subs = [];
  const zip = async (u, f) => { const r = await fetch(u); return f(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };
  const near = (el, f) => new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '700px 200px' }).observe(el);

  /* ---- a millimetre: guessed from the kind of screen, set exactly with a plastic card (85.60 × 53.98 mm) */
  const base = css(root, '--mm'), key = 'tm-mm-' + (devicePixelRatio || 1).toFixed(2);
  let mm = base, exact = false;
  const setMM = (v, save) => { mm = clamp(v, 2.6, 9); root.style.setProperty('--mm', mm.toFixed(4) + 'px'); exact = save; try { save ? localStorage.setItem(key, mm) : localStorage.removeItem(key); } catch (e) { } subs.forEach(f => f()); };
  try { const v = +localStorage.getItem(key); if (v > 2.6 && v < 9) { mm = v; exact = true; root.style.setProperty('--mm', v.toFixed(4) + 'px'); } } catch (e) { }
  const dlg = D.getElementById('mastelis');
  $('.cal').forEach(c => {
    const cd = c.querySelector('.cd'), r = c.querySelector('input'), w = c.querySelector('.cal-w'), ok = c.querySelector('[data-cal-ok]');
    let v = mm;
    const show = () => { cd.style.setProperty('--mm', v + 'px'); r.value = v; if (w) w.textContent = `Tada šis langas – ${Math.round(innerWidth / v)} × ${Math.round(innerHeight / v)} mm.`; ok.textContent = 'Sutampa'; };
    c.sync = () => { v = mm; show(); if (exact) ok.textContent = 'Patikslinta'; };
    r.addEventListener('input', () => { v = +r.value; show(); });
    const h = c.querySelector('.cd-h'); let dx = 0;
    h.addEventListener('pointerdown', e => { h.setPointerCapture(e.pointerId); const b = cd.getBoundingClientRect(); dx = e.clientX - b.right; e.preventDefault(); });
    h.addEventListener('pointermove', e => { if (!h.hasPointerCapture(e.pointerId)) return; const b = cd.getBoundingClientRect(); v = clamp((e.clientX - dx - b.left) / (b.width > b.height ? 85.6 : 53.98), 2.6, 9); show(); });
    h.addEventListener('keydown', e => { const k = { ArrowRight: .02, ArrowUp: .02, ArrowLeft: -.02, ArrowDown: -.02 }[e.key]; if (k) { e.preventDefault(); v = clamp(v + k, 2.6, 9); show(); } });
    ok.addEventListener('click', () => { const y = c.getBoundingClientRect().top; setMM(v, true); if (dlg.open) dlg.close(); else if (c.offsetParent) scrollBy({ top: c.getBoundingClientRect().top - y, behavior: 'instant' }); });
    const o = c.querySelector('[data-cal-0]'); if (o) o.addEventListener('click', () => setMM(base, false));
    c.sync(); subs.push(c.sync);
  });
  D.addEventListener('click', e => { if (e.target.closest('[data-cal]')) { dlg.showModal(); dlg.querySelector('.cal').sync(); dlg.scrollTop = 0; } if (e.target.closest('[data-cal-x]') || e.target === dlg) dlg.close(); });

  /* ---- the tape along the page */
  const tape = D.querySelector('.tape'), pg = D.querySelector('.pg'); let cm = 0;
  const tapeIt = () => {
    const n = Math.floor(pg.offsetHeight / (10 * mm)); let h = '';
    for (let i = cm + 1; i <= n; i++) h += `<span${i % 10 ? '' : ' class="t"'} style="top:calc(${i * 10}*var(--mm))">${i}</span>`;
    if (h) tape.insertAdjacentHTML('beforeend', h); cm = Math.max(cm, n);
    $('.pr .dh, .mk .dh, .fo .dh, .a4p .dh').forEach(e => { e.dataset.t = Math.round(e.offsetWidth / mm) + ' mm'; });
    $('.rl').forEach(e => { const x = css(e, '--o') || 0, k = Math.floor((e.clientWidth - x) / (10 * mm)); e.innerHTML = Array.from({ length: Math.max(0, k) }, (_, i) => `<span${(i + 1) % 10 ? '' : ' class="t"'} style="left:calc(var(--o) + ${(i + 1) * 10}*var(--mm))">${i + 1}</span>`).join(''); });
    $('[data-len]').forEach(e => { e.textContent = num((e.getBoundingClientRect().bottom - pg.getBoundingClientRect().top) / mm / 1000, 2) + ' m'; });
  };
  new ResizeObserver(tapeIt).observe(pg); subs.push(tapeIt);
  const formats = () => [['.a4', 210], ['.a5', 148]].forEach(([q, w]) => $(q).forEach(e => { const f = e.querySelector('.fm'); if (f) f.hidden = Math.abs(e.offsetWidth - w * mm) > 2; })); // a sheet is called A4 or A5 only when it has that size
  formats(); addEventListener('resize', formats); subs.push(() => requestAnimationFrame(formats));
  const fit = () => $('.t300').forEach(e => { e.classList.toggle('cut', 300 * mm > e.parentNode.clientWidth + 1); });
  fit(); addEventListener('resize', fit); subs.push(() => requestAnimationFrame(fit));

  /* ---- the house at the end of the page: the largest round scale that fits beside the form */
  const house = () => $('[data-gd]').forEach(e => {
    const box = e.parentNode, up = e.previousElementSibling, room = box.getBoundingClientRect().bottom + 120 - up.getBoundingClientRect().bottom - 62; if (getComputedStyle(box).flexDirection !== 'column') return;
    const s = [100, 150, 200, 250, 300, 400, 500, 600, 800].find(v => +e.dataset.gd * 1000 / v * mm <= box.clientWidth && 16.96 * 1000 / v * mm <= room); e.classList.toggle('no', !s); if (s) { e.style.width = `calc(${(+e.dataset.gd * 1000 / s).toFixed(2)}*var(--mm))`; e.querySelector('b').textContent = kart(s); }
  });
  addEventListener('load', house); addEventListener('resize', house); subs.push(() => requestAnimationFrame(house)); house();

  /* ---- the scanned wall: every dot is one measured point. It opens small, as a whole window with its columns and garland; one button lets it grow to its real size. The eye of the visitor is half a metre in front of the screen.
     The file: gzip(length of the text, JSON: colours, filled parts, blocks; the blocks). In a block the points stand in rows, each as a step from the one before. */
  const scene = u => scene[u] = scene[u] || zip(`../duom/d29/${u}.bin`, b => {
    let p = 4 + new DataView(b).getUint32(0, true), o = 0; const m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, p - 4))), n = m.b.reduce((s, h) => s + h[0], 0), F = () => new Float32Array(n), X = F(), Y = F(), Z = F(), R = F(), L = m.k.map(k => k.map(() => []));
    const get = (T, n) => { const a = new T(b, p, n); p += a.byteLength; return a; }, part = (v, a, w) => clamp((v - a) / w, 0, 1);
    m.b.forEach(([n, rows, rh, q, qz, x0, y0, l1, l2], j) => {
      const c = get(Uint16Array, rows), a1 = get(Uint16Array, l1), a2 = get(Uint16Array, l2), [dx, dy, dz, t] = [1, 1, 1, 1].map(() => get(Uint8Array, n)), s = m.s[m.c[j]]; p += p % 2; let i = 0, u = 0, v = 0;
      c.forEach((k, r) => { for (let x = x0, z = 0; k--; i++, o++) {
        const e = dz[i] > 254 ? a2[v++] : dz[i]; x += dx[i] > 254 ? a1[u++] : dx[i]; z += e & 1 ? -(e + 1) / 2 : e / 2; X[o] = x * q; Y[o] = (y0 + r * rh + dy[i]) * q; Z[o] = z * qz;
        const d = Math.hypot(X[o], Y[o]); R[o] = s[7] * (s[0] + s[1] * part(d, s[2], s[3]) + s[4] * part(d, s[5], s[6])); L[m.c[j]][t[i]].push(o); // a dot is as large as the room between the points there
      } });
    });
    return { n, X, Y, Z, R, f: m.f, L: [2, 0, 1].flatMap(c => L[c].map((i, q) => [m.k[c][q], i])) }; // what is deep comes first, then the wall, then what stands out of it; in each the dark dots first
  });
  $('[data-wall]').forEach(async el => {
    const fig = el.closest('.ex'), cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), fs = el.querySelector('.fs'), wd = el.querySelector('.wd'), sb = el.querySelector('.sb'), g = JSON.parse(el.dataset.g), M = [5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60];
    let W = 0, H = 0, r = 1, m = M[0], near = false, k = 0, k0 = 0, t0 = 0, c0 = [0, 0], c1 = [0, 0], mid = null, own = null, led = null, ex = null, ey = 0, tx = null, ty = null, req = 0, seen = true, d = null, hit = null, pull = null;
    const size = () => {
      W = el.clientWidth; H = el.clientHeight; if (!W) return; r = dpr(); cv.width = W * r; cv.height = H * r;
      const fit = v => M.find(q => v[2] * mm / q <= W && v[3] * mm / q <= H), v = g.v.find(v => fit(v) <= v[4]) || g.v[g.v.length - 1], s = mm / (m = fit(v) || 60), w = W / mm, h = H / mm; // the largest part of the window that fits whole, in the largest round scale
      c0 = [W / 2 - v[0] * s, H / 2 + v[1] * s]; $('[data-mn]', fig).forEach(e => { e.textContent = 'dm' in e.dataset ? m : kart(m); });
      mid = own || (phone ? g.p : g.c || [w < g.w + 40 ? g.w / 2 + 20 - w / 2 : 0, h < g.h + 40 ? g.h / 2 + 18 - h / 2 : 0]); put(); // in 1:1 the medallion stands in the middle; if it does not fit, its upper right edge stays in view
      if (fs) { const [a, b, x, y, c] = g.l, fw = fs.offsetWidth, fh = fs.offsetHeight, fx = Math.min(c0[0] + a * s, W - fw - 8), fy = clamp(c0[1] - b * s - fh / 2, 8, H - fh - 8); fs.style.left = fx + 'px'; fs.style.top = fy + 'px'; led = fw ? [c0[0] + x * s > fx + fw ? fx + fw : fx, fy + fh / 2, x, y, c] : null; }
      ask();
    };
    const put = () => { // where 1:1 stands, and its dimension: the whole width if it is in the window, otherwise a scale of whole centimetres
      c1 = [W / 2 - mid[0] * mm, H / 2 + mid[1] * mm]; const a = g.w / 2 * mm, whole = c1[0] - a > 12 && c1[0] + a < W - 12 && c1[1] < H - 90, y = Math.max(0, c1[1]);
      wd.hidden = !whole; sb.hidden = whole; Object.assign(wd.style, { left: c1[0] - a + 'px', width: 2 * a + 'px', top: y + 'px', height: Math.min(H - 34, c1[1] + g.h / 2 * mm + 36) - y + 'px' });
      const n = W > 130 * mm ? 100 : 50; sb.style.setProperty('--n', n); sb.firstElementChild.textContent = n + ' mm';
    };
    const place = () => { const a = mm / m, b = mm, s = Math.exp(lerp(Math.log(a), Math.log(b), k)), u = (s - a) / (b - a); return [s, lerp(c0[0], c1[0], u), lerp(c0[1], c1[1], u), g.z * u, u]; }; // one place of the wall stays still while the scale changes
    const draw = now => {
      req = 0; if (!d || !W) return;
      if (t0) { const q = clamp((now - t0) / 1100, 0, 1); k = lerp(k0, +near, ease(q)); if (q < 1) ask(); else { t0 = 0; k = +near; el.classList.toggle('at1', near); } }
      const [s, qx, qy, z, u] = place(), E = (phone ? 380 : 620) * mm, gx = tx == null || calm ? W / 2 : tx, gy = calm ? H / 2 : tx == null ? clamp(innerHeight / 2 - el.getBoundingClientRect().top, -H, 2 * H) : ty;
      if (ex == null || calm) { ex = gx; ey = gy; } else { const q = tx == null && phone ? 1 : .16; ex += (gx - ex) * q; ey += (gy - ey) * q; if (Math.abs(gx - ex) + Math.abs(gy - ey) > .6) ask(); }
      const { X, Y, Z, R } = d, P = (x, y, h) => { const f = E / (E - (h - z) * s); return [ex + (qx + x * s - ex) * f, ey + (qy - y * s - ey) * f]; };
      ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const [c, h, p] of d.f) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(...P(p[i], p[i + 1], h)); ctx.fill(); } // openings and the bodies of the columns lie under their points
      for (const [c, l] of d.L) {
        ctx.fillStyle = c; ctx.beginPath();
        for (const i of l) {
          const f = E / (E - (Z[i] - z) * s), q = Math.max(.75, R[i] * s * f), x = ex + (qx + X[i] * s - ex) * f; if (x < -q || x > W + q) continue; const y = ey + (qy - Y[i] * s - ey) * f; if (y < -q || y > H + q) continue;
          if (q * r > 1.7) { ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, 6.2832); } else ctx.rect(x - q, y - q, 2 * q, 2 * q);
        }
        ctx.fill();
      }
      el.at = (mx, my) => { let best = 144, h = null; for (let i = 0; i < d.n; i++) { const f = E / (E - (Z[i] - z) * s), x = ex + (qx + X[i] * s - ex) * f - mx, y = ey + (qy - Y[i] * s - ey) * f - my, q = x * x + y * y; if (q < best) { best = q; h = { x: x + mx, y: y + my, d: Z[i], r: R[i] * s * f }; } } return h; };
      if (led && u < .02) { const [x, y] = P(led[2], led[3], g.z); ctx.strokeStyle = led[4]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(led[0], led[1]); ctx.lineTo(x, y); ctx.stroke(); }
      if (hit) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hit.x, hit.y, hit.r + 6, 0, 6.2832); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
      el.classList.add('on');
    };
    const ask = () => { if (!req && seen) req = requestAnimationFrame(draw); };
    const say = () => { const st = !near ? 'far' : exact ? 'true' : 'near'; if (fig.dataset.st !== st) fig.dataset.st = st; };
    const zoom = v => { near = v; k0 = k; hit = own = null; $('.ptl', el).forEach(e => e.classList.remove('on')); el.classList.remove('at1'); say(); size(); if (calm || !d) { k = +near; el.classList.toggle('at1', near); } else t0 = performance.now(); ask(); };
    fig.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; zoom(b.dataset.z === '1'); const n = $('.wb button:not(.cd-h)', fig).find(x => x.offsetParent); if (n) n.focus({ preventScroll: true }); });
    cv.addEventListener('pointerdown', e => { if (near && !t0) { pull = [e.clientX, e.clientY, ...mid]; cv.setPointerCapture(e.pointerId); } }); // in 1:1 the wall can be pulled along: a finger moves it sideways, a mouse everywhere
    cv.addEventListener('pointermove', e => { if (pull) { mid = own = [clamp(pull[2] - (e.clientX - pull[0]) / mm, g.r[0], g.r[2]), e.pointerType === 'mouse' ? clamp(pull[3] + (e.clientY - pull[1]) / mm, g.r[1], g.r[3]) : pull[3]]; put(); ask(); } });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { pull = null; }));
    say(); size(); new ResizeObserver(size).observe(el); subs.push(() => requestAnimationFrame(() => { say(); size(); })); if (D.fonts) D.fonts.ready.then(size);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; ask(); }).observe(el);
    d = await scene(el.dataset.wall); ask(); if (calm) return;
    addEventListener('scroll', () => { if (tx == null) ask(); }, { passive: true }); if (phone) return;
    const lab = D.createElement('span'); lab.className = 'ptl'; el.append(lab); // the distance of the point under the pointer
    fig.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; hit = !t0 && !pull && el.at && e.target === cv ? el.at(tx, ty) : null;
      if (hit) { const a = Math.round(Math.abs(hit.d)); lab.textContent = a ? `${a} mm ${hit.d > 0 ? 'prieš sieną' : 'giliau už sieną'}` : 'sienos plokštumoje'; lab.style.left = clamp(hit.x, 0, W - 200) + 'px'; lab.style.top = Math.max(44, hit.y) + 'px'; }
      lab.classList.toggle('on', !!hit); ask();
    });
    fig.addEventListener('pointerleave', () => { tx = ty = null; hit = null; lab.classList.remove('on'); ask(); });
  });

  /* ---- measuring: two taps (or a pull with the mouse) on anything that lies in a true scale */
  $('.ex[data-w]').forEach(fig => {
    const v = fig.querySelector('.ex-v'), box = fig.querySelector('.ex-i'), t = fig.querySelector('.ex-t'), d0 = fig.querySelector('.d0'), du = fig.querySelector('.du'), w = +fig.dataset.w, h = +fig.dataset.h, dig = w > 100 ? 1 : 2;
    const all = JSON.parse(fig.dataset.v), parts = all.filter(q => !(innerWidth < 761 && q[4])), ready = $('path', d0).map(p => [p, ...$(`[data-i="${p.dataset.i}"]`, t)]);
    let pts = [], part = 0, a = null, lab = null, dot = null, down = null, moved = false, cut = null;
    const k = () => css(fig, '--k0') || css(fig, phone ? '--mp' : '--m'), small = L => `<small>ekrane ${num(L * 1000 / k(), 1)} mm</small>`;
    const whole = () => { // a dimension or the name of a room is shown only when all of it is in the window and no other text lies there
      const F = v.getBoundingClientRect(), x0 = F.left + v.clientLeft - 1, x1 = x0 + v.clientWidth + 2, y0 = F.top - 1, y1 = y0 + v.clientHeight + 2, ok = e => { const r = e.getBoundingClientRect(), tick = e.matches('.tk'), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return tick ? x > x0 && x < x1 && y > y0 && y < y1 : r.left >= x0 && r.right <= x1 && r.top >= y0 && r.bottom <= y1; };
      const on = []; ready.forEach(([p, ...e]) => { const r = e[2].getBoundingClientRect(), out = p.dataset.q && !p.dataset.q.includes(part) || !e.every(ok) || on.some(o => r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top); if (!out) on.push(r); [p, ...e].forEach(q => q.classList.toggle('out', out)); }); $('.ar', box).forEach(e => e.classList.toggle('out', !ok(e)));
    };
    const fit = (fig.dataset.fit || '').split(',').filter(Boolean).map(t => t.split(':').map(Number)); // scale and part of the drawing: the first scale in which that part fits is taken
    const middle = () => {
      const W = v.clientWidth, own = css(v, '--own') === 1, pad = Math.min(12, 3 * mm); if (!W) return;
      const fits = (q, S) => (q[2] - q[0]) * S + 2 * pad <= W && (!own || (q[3] - q[1]) * S + 2 * pad <= v.offsetHeight), f = innerWidth > 760 && fit.find(([n, i]) => fits(all[i], 1000 / n * mm));
      if (f && f[0] !== k()) { fig.style.setProperty('--m', f[0]); fig.querySelector('figcaption .sd').textContent = kart(f[0]) + ' mažiau nei iš tikrųjų, M\u00a01:' + f[0]; write(); }
      const S = box.offsetWidth / w, q = parts.find(q => fits(q, S)) || parts[parts.length - 1]; part = all.indexOf(q);
      const head = fig.dataset.ex === 'fasadas' && part < 2 ? 44 : 0; // the text over the length of a whole facade stands above the sheet
      v.style.height = own ? '' : Math.min(h * S, (q[3] - q[1]) * S + 2 * pad) + head + 'px'; const H = v.offsetHeight, y = H / 2 - (q[1] + q[3]) / 2 * S;
      v.classList.toggle('entire', q === parts[0] && w * S <= W + 60); box.style.marginTop = (h * S <= H ? fig.dataset.ex === 'planas' ? (H - h * S) / 2 : H - h * S : clamp(y, H - h * S, 0)) + 'px'; v.scrollLeft = (q[0] + q[2]) / 2 * S - W / 2;
      if (cut) cut((q[0] + q[2]) / 2 / w * 100); whole();
    };
    v.addEventListener('scroll', () => { if (!lab) requestAnimationFrame(whole); }, { passive: true });
    const write = () => { $('.dl', t).forEach(b => { b.innerHTML = b.dataset.t + small(+b.dataset.l); }); };
    $('.dl', t).forEach(b => { b.dataset.t = b.textContent; }); write(); middle(); subs.push(() => { write(); requestAnimationFrame(middle); });
    new ResizeObserver(middle).observe(v);
    if (fig.dataset.ex === 'planas') near(fig, () => fetch('../duom/d29/planas.json').then(r => r.json()).then(j => { pts = j; }));
    fig.snap = p => { pts = p; };
    const at = e => { const b = box.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * w, y = (e.clientY - b.top) / b.height * h, m = Math.pow((phone ? 20 : 11) / b.width * w, 2), o = [x, y]; for (const p of pts) { const q = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (q < m) { m = q; o = p; } } return o; };
    const mark = p => { dot = dot || t.appendChild(D.createElement('i')); dot.hidden = !p; if (p) { dot.style.left = p[0] / w * 100 + '%'; dot.style.top = p[1] / h * 100 + '%'; } };
    const ends = ps => { const o = $('.tk', t); ps.forEach((p, i) => { const e = o[i] || t.appendChild(Object.assign(D.createElement('i'), { className: 'tk' })); e.style.left = p[0] / w * 100 + '%'; e.style.top = p[1] / h * 100 + '%'; }); o.slice(2).forEach(e => e.remove()); };
    const line = (p, q) => {
      if (!lab) { lab = t.appendChild(D.createElement('b')); lab.className = 'dl'; }
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]), flat = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) * 1.2; d0.style.display = 'none'; $('.dl', t).forEach(b => { b.hidden = b !== lab; }); ends([p, q]);
      du.setAttribute('d', `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`); lab.className = 'dl ' + (flat ? 'up' : 'rt'); lab.style.left = (p[0] + q[0]) / 2 / w * 100 + '%'; lab.style.top = (p[1] + q[1]) / 2 / h * 100 + '%'; lab.innerHTML = num(L, dig) + '\u00a0m' + small(L);
    };
    v.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && box.contains(e.target) && !e.target.closest('.cutl')) { down = at(e); moved = false; e.preventDefault(); } });
    v.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const p = at(e); if (down && !moved && Math.hypot(p[0] - down[0], p[1] - down[1]) > 10 / box.offsetWidth * w) { moved = true; a = down; } if (a) line(a, p); else mark(box.contains(e.target) ? p : null); });
    addEventListener('pointerup', () => { if (down && moved) { a = null; mark(null); } down = null; });
    v.addEventListener('pointerleave', () => { if (!a) mark(null); });
    box.addEventListener('click', e => { if (e.target.closest('.cutl')) return; if (moved) { moved = false; return; } const p = at(e); if (!a) { a = p; mark(p); } else { line(a, p); a = null; mark(null); } });
    if ('split' in fig.dataset) {
      const c = D.createElement('div'); c.className = 'cutl'; c.tabIndex = 0; c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Riba tarp taškų debesies ir brėžinio'); box.append(c); let at = 50, own = false;
      const set = n => { at = clamp(n, 2, 98); box.style.setProperty('--cut', at + '%'); c.setAttribute('aria-valuenow', Math.round(at)); }; cut = n => { if (!own) set(n); }; middle();
      c.addEventListener('pointerdown', e => { own = true; c.setPointerCapture(e.pointerId); e.stopPropagation(); }); c.addEventListener('pointermove', e => { if (c.hasPointerCapture(e.pointerId)) { const b = box.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); } });
      c.addEventListener('keydown', e => { const n = { ArrowRight: 3, ArrowLeft: -3 }[e.key]; if (n) { e.preventDefault(); own = true; set(at + n); } });
    }
  });

  /* ---- the street, drawn once from the points of one section */
  $('.ex-gatve').forEach(fig => near(fig, async () => {
    const d = await (zip.g = zip.g || zip('../duom/d29/gatve.bin', b => { const n = new DataView(b).getUint32(0, true); return { n, X: new Int16Array(b.slice(4, 4 + 2 * n)), Y: new Int16Array(b.slice(4 + 2 * n, 4 + 4 * n)), g: new Int16Array(b.slice(4 + 4 * n)) }; }));
    const cv = fig.querySelector('canvas'), x0 = +fig.dataset.x, top = +fig.dataset.top, w = +fig.dataset.w, h = +fig.dataset.h, p = [];
    for (let i = 0; i < d.n; i++) { const x = d.X[i] / 100 - x0, y = top - d.Y[i] / 100; if (x > 0 && x < w && y > 0 && y < h) p.push([x, y]); }
    fig.snap(p);
    const draw = () => {
      const W = cv.clientWidth, H = cv.clientHeight, r = Math.min(dpr(), 2), s = W / w, c = cv.getContext('2d'); if (!W) return; cv.width = W * r; cv.height = H * r; c.scale(r, r); c.fillStyle = '#fff'; const q = clamp(s * .034, 1.35, 5); c.beginPath();
      for (const [x, y] of p) if (q < 2) c.rect(x * s, y * s, q, q); else { c.moveTo(x * s + q, y * s); c.arc(x * s, y * s, q / 1.6, 0, 6.2832); } c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); d.g.forEach((v, i) => c.lineTo((i * .2 - 30 - x0) * s, (top - v / 100) * s)); c.stroke();
    };
    draw(); subs.push(() => requestAnimationFrame(draw));
  }));

  /* ---- the floor of a room between its two walls: heights in true millimetres, a straightedge of 2 m rests on its two highest points */
  $('.ex-grindys').forEach(fig => near(fig, async () => {
    const d = await fetch('../duom/d29/grindys.json').then(r => r.json()), box = fig.querySelector('.fl'), cv = box.querySelector('canvas'), rod = box.querySelector('.rod'), out = box.querySelector('.gap'), m = d.m, at = x => { const i = clamp(x / .05 - .5, 0, m.length - 1), a = i | 0; return lerp(m[a], m[Math.min(a + 1, m.length - 1)], i - a); };
    let s, W, H, yb, y0, a = 0, off = 0, mode = 0; // s = pixels in a metre of length, y0 = the level line (yb, or lower where the straightedge with its label would not fit under the upper edge), a = where the straightedge begins (m), off = the metre at the left edge = A + K·a; mode 0: the strip holds the whole room, 1: a part of it, which slides along while the straightedge follows the pointer, 2 (phone): a finger moves the floor under the straightedge
    let A = 0, K = 0; const [o0, w0, w1, o1] = d.w, dim = box.appendChild(D.createElement('div')); dim.className = 'fw'; // the outer and the inner faces of both walls, metres; the length of the room
    const len = d.len, Y = v => y0 - v * mm;
    const rest = a => { // where does it rest: the upper hull over its middle
      const q = Array.from({ length: 41 }, (_, i) => [i * .05, at(a + i * .05)]); let best = null, g = 0;
      for (let i = 0; i < 41; i++) for (let j = i + 1; j < 41; j++) { if (q[i][0] > 1 || q[j][0] < 1) continue; const n = (q[j][1] - q[i][1]) / (q[j][0] - q[i][0]), v = q[i][1] + n * (1 - q[i][0]); if (!best || v > best.v) best = { v, n }; }
      q.forEach(([x, y]) => { g = Math.max(g, best.v + best.n * (x - 1) - y); }); best.g = g; return best;
    };
    for (let i = 0, m = 0; i < len - 3; i += .2) { const g = rest(i + .5).g; if (g > m) { m = g; a = i + .5; } } // begins at the widest gap
    const put = v => {
      a = clamp(v, 0, len - 2); off = mode === 2 ? clamp(a + 1 - W / s / 2, w0 - .35, w1 + .35 - W / s) : A + K * a; const best = rest(a), g = best.g;
      const l = best.v - best.n, rr = best.v + best.n; out.innerHTML = `tarpas ${num(g)} mm<small>po 2 m liniuote</small>`; y0 = Math.max(yb, Math.max(l, rr) * mm + 9 * mm + 14 + out.offsetHeight); rod.style.left = (a - off) * s + 'px'; rod.style.top = Y(l) + 'px'; rod.style.width = Math.hypot(2 * s, (rr - l) * mm) + 'px'; rod.style.transform = `rotate(${Math.atan2(-(rr - l) * mm, 2 * s)}rad)`; rod.setAttribute('aria-valuenow', Math.round(a / (len - 2) * 100)); rod.setAttribute('aria-valuetext', `tarpas ${num(g)} mm`);
      out.style.left = clamp((a - off + 1) * s, 84, W - 84) + 'px'; out.style.top = Y(Math.max(l, rr)) - 9 * mm - 10 + 'px';
      paint(a - off, best);
    };
    const paint = (a, b) => {
      const r = dpr(), x = cv.getContext('2d'); if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
      x.fillStyle = MINT; x.beginPath(); x.moveTo(a * s, H); x.lineTo(a * s, Y(b.v - b.n)); x.lineTo((a + 2) * s, Y(b.v + b.n)); x.lineTo((a + 2) * s, H); x.fill();
      x.fillStyle = INK; x.beginPath(); const n = m.length - 1; [[o0, H], [o0, 0], [w0, 0], [w0, Y(m[0])], ...m.map((v, i) => [i * .05 + .025, Y(v)]), [w1, Y(m[n])], [w1, 0], [o1, 0], [o1, H]].forEach(([u, v]) => x.lineTo((u - off) * s, v)); x.fill();
      x.fillStyle = SKY; x.beginPath(); for (let i = 0; i < d.x.length; i++) { const u = (d.x[i] / 1000 - off) * s; if (u < 0) continue; if (u > W) break; if (u > a * s && u < (a + 2) * s && d.y[i] / 10 > at(d.x[i] / 1000) - 1) continue; x.rect(u, Y(d.y[i] / 10) - .5, 1.6, 1.6); } x.fill();
    };
    const size = () => {
      const L = w1 - w0; if (innerWidth > 760) { const n = [20, 25, 30, 35, 40, 50, 60].find(n => (L + .2) * 1000 / n * mm <= fig.clientWidth) || 80; fig.style.setProperty('--m', n); fig.querySelector('figcaption .sd').textContent = kart(n); } // the largest scale in which the whole room fits; on a phone it stays 1:40 and slides
      W = box.clientWidth; H = box.clientHeight; s = 1000 / css(fig, '--k0') * mm; yb = H - Math.max(11 * mm, H > 70 * mm ? H * .24 : 0); mode = W > (L + .1) * s ? 0 : innerWidth > 760 ? 1 : 2; const f = W / s;
      A = mode ? w0 - .25 : w0 - (f - L) * (w0 - o0) / (o1 - o0 - L); K = mode ? (L + .5 - f) / (len - 2) : 0; dim.hidden = !!mode; dim.style.cssText = `left:${(w0 - A) * s}px;width:${L * s}px`; dim.innerHTML = `<i></i><i></i><b><em>${num(L, 2)} m</em> ekrane ${num(L * s / mm, 1)} mm</b>`; put(a);
    };
    const follow = e => put(((e.clientX - box.getBoundingClientRect().left) / s - 1 + A) / (1 - K));
    let on = null; // a computer moves the straightedge, a finger moves the floor under it
    box.addEventListener('pointerdown', e => { on = [e.clientX, a]; box.setPointerCapture(e.pointerId); if (mode < 2) follow(e); });
    box.addEventListener('pointermove', e => { if (on) mode === 2 ? put(on[1] - (e.clientX - on[0]) / s) : follow(e); }); ['pointerup', 'pointercancel'].forEach(n => box.addEventListener(n, () => { on = null; }));
    rod.addEventListener('keydown', e => { const n = { ArrowRight: .1, ArrowLeft: -.1 }[e.key]; if (n) { e.preventDefault(); put(a + n); } });
    new ResizeObserver(size).observe(box); subs.push(() => requestAnimationFrame(size));
  }));

  /* ---- on a computer there is room for the price factors of all groups; on a phone the services in the footer are folded */
  if (innerWidth > 1000) $('.tb details').forEach(e => { e.open = true; }); $('.ft-g details').forEach(e => { const wide = innerWidth > 760; e.open = wide; e.firstElementChild.tabIndex = wide ? -1 : 0; }); // wide screens: plain headings, always open

  /* ---- a chosen accuracy goes into the enquiry */
  D.addEventListener('click', e => {
    const a = e.target.closest('[data-pick]'); if (!a) return; const f = D.querySelector('.ask [data-form]');
    try { sessionStorage.setItem('tm29t', a.dataset.pick); } catch (x) { }
    if (f && f.elements.zinute) { e.preventDefault(); TM.pick(null, a.dataset.pick); f.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); f.elements.vieta.focus({ preventScroll: true }); }
  });
  try { const t = sessionStorage.getItem('tm29t'), f = D.querySelector('.k-con [data-form]'); if (t && f) { TM.pick(null, t); sessionStorage.removeItem('tm29t'); } } catch (e) { }
})();

document.addEventListener('click', e => { const m = document.querySelector('.mn[open]'); if (m && (!m.contains(e.target) || e.target.closest('.mn a'))) m.open = false; });
