/* 30 Stalas be krašto: an endless table, no libraries.
   Every sheet is one HTML element; data-r is its place in squares of the mat (computer x y w h, phone x y w h). The arrangement is a strip, s wide and L long;
   the next column shows the same strip d squares further on. So copies of a sheet lie at (x + i·s, y − i·d + j·L) and the table never ends.
   A sheet is moved to the copy nearest to the view, nothing is cloned. Parts: search · ruler · table (camera, drawing, hand, opening) · list. */
(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], one = (s, r) => (r || document).querySelector(s), root = document.documentElement, T = window.TM, clamp = T.clamp;
  const M = one('.stalas'), onTable = M && root.classList.contains('stal');
  const mem = (k, v) => { try { if (v === undefined) return sessionStorage[k]; if (v === null) sessionStorage.removeItem(k); else sessionStorage[k] = v; } catch (e) { } };
  let table = null; const seat = (mem('tm30c') || '').split(' ').map(Number); if (onTable) mem('tm30c', null);

  /* ---- header: menu on the phone, search on every page */
  const mb = one('.mb'); if (mb) mb.addEventListener('click', () => { const o = mb.parentNode.classList.toggle('at'); mb.setAttribute('aria-expanded', o); });
  const need = $('#visos .all-n a').map(a => [a.getAttribute('href'), a.textContent]);
  const items = $('#visos li[data-q]').map(li => { const a = one('a', li), u = a.getAttribute('href'), i = need.findIndex(n => n[0] === u); return { u, slug: u.slice(0, -5), n: one('b', a).textContent, q: li.dataset.q, need: i < 0 ? '' : need[i][1], ni: i < 0 ? 9 : i }; });
  // a whole question is understood (TM.find); a question about money gets the price answer first
  const money = { u: 'kainos.html', slug: 'kaina', n: 'Kiek kainuoja? Nuo ko priklauso kaina' }, asks = q => /(^| )(kain|moke)/.test(T.norm(q));
  $('[data-find]').forEach(q => { const b = q.closest('.all-find,.pai'), p = document.createElement('p'); p.className = 'mon'; p.hidden = true; p.innerHTML = '<a href="kainos.html" data-kaina><b>Kiek kainuoja?</b> Nuo ko priklauso kaina</a>'; b[b.matches('.pai') ? 'append' : 'after'](p); q.addEventListener('input', () => { p.hidden = !asks(q.value); }); });
  const find = q => { if (!q.trim()) return []; const n = T.find(q, items.map(m => m.q), items.map(m => m.n + ' ' + m.need)), all = n.every(v => v === 1), o = items.map((m, i) => [m, n[i], i]).filter(v => v[1]).sort((a, b) => b[1] - a[1] || a[0].ni - b[0].ni || a[2] - b[2]).map(v => v[0]); return asks(q) ? [money, ...(all ? [] : o)] : o; };
  const inp = one('#iesk'), rz = one('.rz'); let cur = 0, seen = [], wait = 0;
  if (inp) {
    if (innerWidth < 900) inp.placeholder = 'Ko ieškote?';
    const show = () => { rz.innerHTML = ''; seen.forEach((m, i) => { const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'); a.href = m.u; b.textContent = m.n; a.append(b); li.append(a); if (i === cur) li.className = 'nu'; rz.append(li); }); if (inp.value.trim() && !seen.length) { const li = document.createElement('li'); li.innerHTML = '<p>Tokio žodžio neradome. Paskambinkite, patarsime.</p>'; rz.append(li); } rz.hidden = !inp.value.trim(); };
    inp.addEventListener('input', () => { cur = 0; seen = find(inp.value).slice(0, 6); show(); clearTimeout(wait); if (table && seen[0]) wait = setTimeout(() => table.go(seen[0].slug, false), 260); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!seen.length) return; cur = (cur + (e.key === 'ArrowDown' ? 1 : seen.length - 1)) % seen.length; show(); if (table) table.go(seen[cur].slug, false); }
      else if (e.key === 'Enter' && seen[cur]) { e.preventDefault(); rz.hidden = true; if (table) { inp.blur(); table.go(seen[cur].slug, true); } else location.href = seen[cur].u; }
      else if (e.key === 'Escape') { inp.value = ''; seen = []; show(); }
    });
    rz.addEventListener('click', e => { const a = e.target.closest('a'); if (a && table && !e.ctrlKey && !e.metaKey) { e.preventDefault(); rz.hidden = true; table.go(a.getAttribute('href').slice(0, -5), true); } });
    addEventListener('pointerdown', e => { if (!e.target.closest('.fi')) rz.hidden = true; });
  }

  /* ---- ruler: two points on any drawing whose scale is known. data-ms = metres across the full width of the element, data-md = decimals, data-k = its corner points (x y …, 1/10000) */
  function ruler(say) {
    let el = null, A = null, B = null, box = null; const cache = new Map();
    // corners of the drawing, so that a point near a corner lands exactly on it
    function corners(e) {
      if (!cache.has(e)) { const s = one('svg.br', e), out = [], k = (e.dataset.k || '').split(' '); for (let i = 0; i + 1 < k.length; i += 2) out.push([k[i] / 1e4, k[i + 1] / 1e4]); if (s && s.viewBox.baseVal.width) { const v = s.viewBox.baseVal; $('path', s).forEach(p => { const n = (p.getAttribute('d') || '').match(/-?\d+(?:\.\d+)?/g) || []; for (let i = 0; i + 1 < n.length; i += 2) out.push([(n[i] - v.x) / v.width, (n[i + 1] - v.y) / v.height]); }); } cache.set(e, out); }
      return cache.get(e);
    }
    const at = (e, x, y) => { const r = e.getBoundingClientRect(), s = one('svg.br', e), q = s ? s.getBoundingClientRect() : r; let bx = (x - r.left) / r.width, by = (y - r.top) / r.height, best = 13; for (const c of corners(e)) { const X = q.left + c[0] * q.width, Y = q.top + c[1] * q.height, l = Math.hypot(X - x, Y - y); if (l < best) { best = l; bx = (X - r.left) / r.width; by = (Y - r.top) / r.height; } } return [clamp(bx, 0, 1), clamp(by, 0, 1), best < 13]; };
    const len = (a, b) => { const r = el.getBoundingClientRect(), k = +el.dataset.ms / r.width; return Math.hypot((b[0] - a[0]) * r.width, (b[1] - a[1]) * r.height) * k; };
    function paint(b) {
      if (!box) { box = document.createElement('div'); box.className = 'ml'; box.innerHTML = '<svg><path/><circle r="5"/><circle r="5"/></svg><output></output>'; }
      if (box.parentNode !== el) el.append(box);
      const w = el.clientWidth, h = el.clientHeight, x0 = A[0] * w, y0 = A[1] * h, x1 = b[0] * w, y1 = b[1] * h, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * 9, ny = (x1 - x0) / l * 9, c = $('circle', box), o = one('output', box);
      one('path', box).setAttribute('d', `M${x0} ${y0}L${x1} ${y1}M${x0 + nx} ${y0 + ny}L${x0 - nx} ${y0 - ny}M${x1 + nx} ${y1 + ny}L${x1 - nx} ${y1 - ny}`);
      [[x0, y0, A[2]], [x1, y1, b[2]]].forEach((p, i) => { c[i].setAttribute('cx', p[0]); c[i].setAttribute('cy', p[1]); c[i].style.opacity = p[2] ? 1 : 0; });
      const t = T.num(len(A, b), +el.dataset.md || 0) + ' m'; o.textContent = t; o.style.transform = `translate(${clamp((x0 + x1) / 2, 50, w - 50)}px,${clamp((y0 + y1) / 2, 24, h - 24)}px) translate(-50%,-50%)`; return t;
    }
    return {
      down(e, x, y) { const p = at(e, x, y); if (A && !B && el === e) { B = p; const t = paint(B); say(t); return; } el = e; A = p; B = null; paint(A); say(''); },
      move(x, y) { if (A && !B && el) paint(at(el, x, y)); },
      up(x, y) { if (!A || B) return; const p = at(el, x, y), r = el.getBoundingClientRect(); if (Math.hypot((p[0] - A[0]) * r.width, (p[1] - A[1]) * r.height) > 14) { B = p; say(paint(B)); } },
      off() { if (box) box.remove(); el = A = B = null; }, get busy() { return !!A && !B; },
      demo(e, a, b) { el = e; A = [...a, 1]; B = [...b, 1]; return paint(B); }
    };
  }

  /* ---- inner pages: the ruler works on every drawing with a known scale */
  if (!M) {
    $('a[href^="index.html#l-"]').forEach(a => a.addEventListener('click', () => mem('tm30', 'stalas'))); // „Parodyti ant stalo“ opens the table also on a phone
    // on a computer the answers lie open beside the form; a phone shows the questions
    if (innerWidth < 900) $('.dk details').forEach(e => { e.open = false; });
    // scan on the left, drawing on the right: the line follows the pointer, a finger or the arrow keys
    $('[data-skl]').forEach(b => { const r = one('input', b), set = v => b.style.setProperty('--k', v + '%'); r.addEventListener('input', () => set(r.value)); b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const q = b.getBoundingClientRect(), v = clamp((e.clientX - q.left) / q.width * 100, 0, 100); r.value = v; set(v); }); });
    // the kilometre of the street can be pulled with a mouse
    $('.slink').forEach(b => { let x = null; b.scrollLeft = b.clientWidth * .3; b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x = e.clientX; b.setPointerCapture(e.pointerId); } }); b.addEventListener('pointermove', e => { if (x !== null) { b.scrollLeft -= e.clientX - x; x = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(t => b.addEventListener(t, () => { x = null; })); b.addEventListener('dragstart', e => e.preventDefault()); });
    $('[data-ms]').forEach(e => {
      const say = one('[data-say]', e.closest('figure') || document), base = say ? say.textContent : '', R = ruler(t => { if (say) say.textContent = t ? 'Atstumas ' + t + '. Paspauskite kitus du taškus.' : base; });
      if (e.dataset.pvz) { const v = e.dataset.pvz.split(' ').map(Number); requestAnimationFrame(() => R.demo(e, v.slice(0, 2), v.slice(2))); addEventListener('resize', () => { if (v && !R.busy) R.demo(e, v.slice(0, 2), v.slice(2)); }); }
      e.addEventListener('pointerdown', q => { if (!q.button && q.pointerType === 'mouse') { q.preventDefault(); R.down(e, q.clientX, q.clientY); } });
      e.addEventListener('pointermove', q => { if (q.pointerType === 'mouse') R.move(q.clientX, q.clientY); });
      addEventListener('pointerup', q => { if (q.pointerType === 'mouse') R.up(q.clientX, q.clientY); });
      e.addEventListener('click', q => { if (q.pointerType && q.pointerType !== 'mouse') R.down(e, q.clientX, q.clientY); });
    });
    return;
  }

  /* ---- the ordinary page and the table: the choice is remembered, the page is loaded again in the other form at the same sheet */
  const turn = (k, at) => { mem('tm30', k); mem('tm30s', 1); history.replaceState(null, '', location.pathname + at); location.reload(); };
  $('[data-t="sar"]').forEach(b => b.addEventListener('click', () => { const n = table.near(); turn('sar', n === 'pradzia' ? '' : '#l-' + n); }));
  // on the ordinary page of a phone a question opens its answer
  if (!onTable && innerWidth < 900) { const b = one('.dkl dl', M); b.classList.add('sul'); $('dt', b).forEach((q, i) => { const n = document.createElement('button'), a = q.nextElementSibling, set = v => { q.parentNode.classList.toggle('at', v); n.setAttribute('aria-expanded', v); }; n.type = 'button'; n.append(...q.childNodes); q.append(n); a.id = 'ats' + i; n.setAttribute('aria-controls', a.id); set(!i); n.addEventListener('click', () => set(!q.parentNode.classList.contains('at'))); }); }
  // the strip on a phone is a window to the table: it opens at the place that was touched
  $('[data-t="sta"]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); const im = b.dataset.r && innerWidth < 900 && one('img', b); if (im) { const r = im.getBoundingClientRect(), [x, y, w, h] = b.dataset.r.split(' ').map(Number); mem('tm30c', [x + (e.clientX - r.left) / r.width * w, y + (e.clientY - r.top) / r.height * h].join(' ')); } turn('stalas', ''); }));
  if (!onTable) { if (mem('tm30s')) { mem('tm30s', null); const e = document.getElementById(location.hash.slice(1)), at = () => { if (e) e.scrollIntoView(); else scrollTo(0, 0); }; at(); addEventListener('load', () => { at(); setTimeout(() => { history.scrollRestoration = 'auto'; }, 900); }); } return; }
  mem('tm30s', null);

  /* ==== the table ==== */
  const layer = one('#lapai'), mat = one('#mat'), g2 = mat.getContext('2d', { alpha: false }), GR = M.dataset.g.split(' ').map(Number), D = Math.min(window.devicePixelRatio || 1, 2);
  const P = $('.lp', M).map(el => ({ el, id: el.id.slice(2), all: el.dataset.r.split(' ').map(Number), i: NaN, j: NaN })), by = Object.fromEntries(P.map(p => [p.id, p]));
  const kb = one('.kb', M), ms = one('.mst', M), hn = one('[data-hn]', M), hn0 = hn.textContent; let mk = 0;
  const probe = document.createElement('i'), shade = document.createElement('i'); probe.className = 'zond'; shade.className = 'uzd'; M.append(probe); layer.append(shade);
  const C = { x: 0, y: 0, z: 1 }; let S0 = null, c = 48, W = 1, H = 1, s = 33, d = 70, L = 380, phone = false, open = null, high = false, back = null, tool = null;

  function size() {
    const h0 = H, k0 = c * C.z; phone = matchMedia('(max-width:899px)').matches; [s, d, L] = phone ? GR.slice(3) : GR; c = probe.getBoundingClientRect().width / 100 || c; W = M.clientWidth; H = M.clientHeight - (phone ? 0 : kb.offsetHeight);
    if (h0 > 1) { const q = (H / (c * C.z) - h0 / k0) / 2; C.y += q; if (S0) S0.y += q; } // the top edge stays where it was when the address bar hides
    fh = fo.offsetHeight; mat.width = W * D; mat.height = H * D; for (const p of P) { p.r = p.all.slice(phone ? 4 : 0, phone ? 8 : 4); p.i = NaN; p.pt = $('.pt', p.el).map(e => { const q = e.matches('.mt') ? .5 : 0, [x, y, w, h] = ['x', 'y', 'w', 'h'].map(k => +e.style.getPropertyValue('--' + (phone ? 'm' : '') + k)); return [x - q, y, w && w + 2 * q, h]; }).filter(r => r[2]); }
  }
  const spot = (p, i, j) => [p.r[0] + i * s, p.r[1] - i * d + j * L, p.r[2], p.r[3]];
  // copy of a sheet nearest to a window of the table; [column, turn, distance from the window]
  function copy(p, x0, y0, vw, vh) {
    const [x, y, w, h] = p.r, cx = x0 + vw / 2, cy = y0 + vh / 2; let best = 1e12, r = [0, 0, 0];
    for (let i = Math.floor((x0 - x - w) / s); i <= Math.ceil((x0 + vw - x) / s); i++) {
      const X = x + i * s, Y0 = y - i * d, j = Math.round((cy - Y0 - h / 2) / L), Y = Y0 + j * L, gap = Math.hypot(Math.max(x0 - X - w, X - x0 - vw, 0), Math.max(y0 - Y - h, Y - y0 - vh, 0)), q = gap * 1e4 + Math.hypot(X + w / 2 - cx, Y + h / 2 - cy);
      if (q < best) { best = q; r = [i, j, gap]; }
    }
    return r;
  }
  const px = v => Math.round(v * D) / D;
  // the bar in the tools: a true length that fits, as on a map
  function bar(k) { if (Math.abs(k - mk) < mk * .004) return; mk = k; const n = [1, 2, 5, 10, 20, 50, 100].find(v => v * k > 58) || 100; ms.firstChild.style.width = n * k + 'px'; ms.lastChild.textContent = n + ' m'; }
  function draw() {
    const k = c * C.z, vw = W / k, vh = H / k, x0 = C.x - vw / 2, y0 = C.y - vh / 2, load = fl ? -1 : phone ? 5 : 9;
    layer.style.transform = `translate3d(${px(-x0 * k)}px,${px(-y0 * k)}px,0) scale(${C.z})`;
    for (const p of P) {
      if (p === open && open.fix) continue; const [i, j, gap] = copy(p, x0, y0, vw, vh);
      if (i !== p.i || j !== p.j) { p.i = i; p.j = j; const r = spot(p, i, j); p.el.style.transform = `translate(${r[0] * c}px,${r[1] * c}px)`; }
      p.gap = gap; if (gap <= load && !p.on) { p.on = 1; p.el.classList.add('on'); }
    }
    bar(k); if (table && performance.now() - wt > 90) where();
    // the mat: one square = one metre at 1:100, every fifth line stronger, numbers in metres
    g2.setTransform(D, 0, 0, D, 0, 0); g2.fillStyle = '#0D503D'; g2.fillRect(0, 0, W, H); const st = k < 13 ? 5 : 1, a1 = new Path2D(), b1 = new Path2D(), e = .5 / D;
    for (let a = Math.ceil(x0 / st) * st; a < x0 + vw; a += st) { const X = px((a - x0) * k) + e, q = a % 5 ? a1 : b1; q.moveTo(X, 0); q.lineTo(X, H); }
    for (let a = Math.ceil(y0 / st) * st; a < y0 + vh; a += st) { const Y = px((a - y0) * k) + e, q = a % 5 ? a1 : b1; q.moveTo(0, Y); q.lineTo(W, Y); }
    g2.lineWidth = 1; g2.strokeStyle = 'rgba(255,255,255,.13)'; g2.stroke(a1); g2.strokeStyle = 'rgba(255,255,255,.3)'; g2.stroke(b1);
    if (k > 20) {
      g2.font = '500 14px "Stack Sans Text",Arial,sans-serif'; g2.fillStyle = 'rgba(255,255,255,.62)'; g2.textBaseline = 'alphabetic';
      const n = v => (v < 0 ? '−' : '') + Math.abs(v), hx = phone ? 10 : 30, hy = 15, w1 = 46 / k, h1 = 20 / k, lie = []; // printed along every third strong line, as on a cutting mat
      for (const p of P) if (!p.gap) { const r = spot(p, p.i, p.j); for (const q of p.pt) lie.push([r[0] + q[0], r[1] + q[1], r[0] + q[0] + q[2], r[1] + q[1] + q[3]]); }
      const put = (a, b, t) => { if (!lie.some(r => a + w1 > r[0] && a < r[2] && b > r[1] && b - h1 < r[3])) g2.fillText(t, (a - x0) * k + 5, (b - y0) * k - 5); }; // only on the free mat, never through a drawing
      for (let b = Math.ceil(y0 / hy) * hy; b < y0 + vh + 1; b += hy) for (let a = Math.floor(x0 / 5) * 5; a < x0 + vw; a += 5) put(a, b, n(a) + (a % 10 ? '' : ' m'));
      for (let a = Math.floor(x0 / hx) * hx; a < x0 + vw; a += hx) for (let b = Math.ceil(y0 / 5) * 5; b < y0 + vh + 1; b += 5) if (b % hy) put(a, b, n(b) + (b % 10 ? '' : ' m'));
    }
  }

  /* ---- where am I: the name of the part in the middle of the view and a frame on the small map */
  const kur = one('[data-kur]', M), zem = one('.zem', M), said = kur.textContent; let place = '', wt = 0;
  for (const p of P) { const g = p.el.closest('section'); p.part = g ? one('.gt', g).dataset.n : p.el.dataset.n || 'Pradžia'; }
  const home = () => { const [i, j] = copy(by.pradzia, C.x - .01, C.y - .01, .02, .02); return [S0.x + i * s, S0.y - i * d + j * L]; }; // the start nearest to the view
  function where() {
    const h = S0 && home(), now = !!h && !high && Math.hypot(C.x - h[0], C.y - h[1]) < 1.5, p = by[table.near()].part, n = now ? said : high && p === 'Pradžia' ? 'Visas stalas' : p; wt = performance.now(); root.classList.toggle('namie', now); if (n !== place) { place = n; kur.textContent = n; }
    if (now || phone) return; const N = Math.ceil(L / d), k = c * C.z, i = Math.floor(C.x / s), u = ((C.y + i * d) % L + L) % L, m = Math.floor(u / d), w = W / k, v = H / k;
    one('i', zem).style.cssText = `left:${((m - i) * s + C.x - w / 2) / N / s * 100}%;top:${(u - m * d - v / 2) / d * 100}%;width:${w / N / s * 100}%;height:${v / d * 100}%`;
  }
  zem.addEventListener('click', e => { const r = zem.getBoundingClientRect(), N = Math.ceil(L / d), a = (e.clientX - r.left) / r.width * N, i = Math.floor(a); measure(false); shut(); const h = H / c / 2, u = clamp((e.clientY - r.top) / r.height * d + i * d, S0.y, L - .5 - h); fly((a - i) * s, u, high ? C.z : 1); });

  /* ---- movement: one loop for the hand, inertia, wheel and flights */
  let raf = 0, last = 0, fl = null, v = null, to = null, hand = null, rail = 0, off = 0;
  const moving = () => !!(fl || v || to || fy !== ft);
  /* the wheel and the keys follow the strip of sheets from the first to the contacts, like a page: leaving the start the view moves to the middle of the strip and takes in its whole width,
     so nothing is cut at the sides; below the contacts the footer comes up. Only the hand pulls the table without end. */
  const fo = one('.ft'); let fy = 0, ft = 0, fh = 0;
  const foot = y => { ft = phone ? 0 : clamp(y, 0, fh); root.classList.toggle('gale', ft > 40); if (T.calm) lift0(ft); run(); }, lift0 = y => { fy = y; const m = y ? `translate3d(0,${-px(y)}px,0)` : ''; M.style.transform = fo.style.transform = m; };
  const wideZ = () => { const vw = W / c; return vw > 36.5 ? 1 : Math.max(vw / 32.6, .9); };
  function along(n) {
    const q = to || C, z0 = q.z || C.z, i = Math.floor(q.x / s), u = ((q.y + i * d) % L + L) % L, k = c * z0, h = H / k / 2; let up = u - S0.y, dn = L - .5 - h - u, m; if (up > L / 2) up -= L;
    if (n < 0 && ft) { const a = Math.min(ft, -n * k); foot(ft - a); n += a / k; } m = n;
    if (!high) { if (n > 0 && dn > -1.5) m = Math.min(n, Math.max(dn, 0)); else if (n < 0 && up > -h) m = Math.max(n, Math.min(-up, 0)); }
    if (n > m) foot(ft + (n - m) * k); to = { x: q.x, y: q.y + m, z: q.z };
    const f = T.ease(clamp((u + m - S0.y) / 9, 0, 1)), zr = wideZ(), X = i * s + S0.x + (Math.min(16.5, .7 + W / c / zr / 2) - S0.x) * f, Z = 1 + (zr - 1) * f, g = Math.exp(-Math.abs(m) / 5);
    if (!high && !phone && Math.abs(q.x - X) < 5) { to.x = X + (q.x - X) * g; to.z = Z + (z0 - Z) * g; }
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function halt() { fl = v = to = null; layer.classList.remove('juda'); }
  function goes() { M.classList.add('eina'); clearTimeout(off); off = setTimeout(() => M.classList.remove('eina'), 900); } // the name of the place shows on a phone while the table moves
  function step(t) {
    raf = 0; const dt = clamp(t - last, 1, 40), k = c * C.z; last = t;
    if (fl) {
      const q = clamp((t - fl.t0) / fl.ms, 0, 1), e = fl.soft ? 1 - Math.pow(1 - q, 3) : T.ease(q); C.x = fl.x0 + (fl.x - fl.x0) * e; C.y = fl.y0 + (fl.y - fl.y0) * e; C.z = (fl.z0 + (fl.z - fl.z0) * e) * (1 - fl.dip * Math.sin(Math.PI * e));
      if (q === 1) { const f = fl; halt(); draw(); rest(); f.done && f.done(); return; }
    } else if (to) {
      const e = 1 - Math.exp(-dt / 75); C.x += (to.x - C.x) * e; C.y += (to.y - C.y) * e; const dz = to.z ? to.z - C.z : 0; C.z += dz * e; layer.classList.toggle('juda', Math.abs(dz) > .002); if (Math.hypot(to.x - C.x, to.y - C.y) * k < .4 && Math.abs(dz) < .0008) { C.x = to.x; C.y = to.y; C.z = to.z || C.z; to = null; }
    } else if (v) {
      const e = Math.exp(-dt / 325); C.x -= v.x * dt / k; C.y -= v.y * dt / k; v.x *= e; v.y *= e; if (Math.hypot(v.x, v.y) < .018) v = null;
    }
    if (fy !== ft) { const y = fy + (ft - fy) * (1 - Math.exp(-dt / 75)); lift0(Math.abs(ft - y) < .5 ? ft : y); }
    // on the phone the column under the finger settles in the middle, from above two whole columns do
    if (phone && !hand && !fl && !to && (high || C.z > .8)) { const X = high ? Math.round(C.x / s) * s : (Math.round((C.x - s / 2) / s) + .5) * s, dx = X - C.x; if (v) v.x *= Math.exp(-dt / 90); C.x += dx * (1 - Math.exp(-dt / 110)); if (!v && Math.abs(dx) * k > .4) v = { x: 0, y: 0, keep: 1 }; else if (!v) C.x = X; }
    draw(); if (hand || v) goes(); if (moving() || hand) raf = requestAnimationFrame(step); else rest();
  }
  function fly(x, y, z, done, soft) {
    halt(); foot(0); const far = Math.hypot(x - C.x, y - C.y) * c / Math.max(W, H); if (T.calm) { C.x = x; C.y = y; C.z = z; draw(); rest(); done && done(); return; }
    fl = { x0: C.x, y0: C.y, z0: C.z, x, y, z, soft, dip: soft ? 0 : clamp((far - .8) * .16, 0, .6), ms: soft || clamp(430 + 330 * Math.log2(1 + far * 2) + Math.abs(Math.log2(z / C.z)) * 120, 430, 1500), t0: performance.now(), done };
    layer.classList.add('juda'); const k = c * z; for (const p of P) if (copy(p, x - W / k / 2, y - H / k / 2, W / k, H / k)[2] <= 0) { p.on = 1; p.el.classList.add('on'); } run();
  }
  let keep = 0; function rest() { clearTimeout(keep); keep = setTimeout(save, 200); where(); }
  function save() { try { history.replaceState({ ...(history.state || {}), cam: [C.x, C.y, C.z], ph: phone, op: open && open.id, high }, ''); } catch (e) { } }

  // on a computer a view does not hang over the end of the strip if the sheet is seen without that
  function whole(skip, i, y, vh, F) {
    if (skip || phone || !S0) return y; const u = ((y + i * d) % L + L) % L, e = u + vh / 2 - L + .5; if (e > 0 && F[1] + F[3] < y - e + vh / 2) return y - e;
    const b = S0.y - H / c / 2 + vh / 2 - u; return b > 0 && F[1] > y + b - vh / 2 ? y + b : y;
  }
  /* ---- where to stand to see a sheet */
  function view(p, wide) {
    const k0 = c, [i, j] = copy(p, C.x - .01, C.y - .01, .02, .02), S = spot(p, i, j), m = phone ? .2 : .7, hb = 0; let F = S.slice(), U = S.slice();
    const tb = one('.tb', p.el), f = one('.fl', p.el);
    if (tb) { F = [S[0] + tb.offsetLeft / k0, S[1] + tb.offsetTop / k0, tb.offsetWidth / k0, tb.offsetHeight / k0]; if (wide && f) { const r = [F[0] + f.offsetLeft / k0, F[1] + f.offsetTop / k0, f.offsetWidth / k0, f.offsetHeight / k0]; F = join(F, r); } U = join(S, F); }
    const z = phone ? wide ? clamp(H / c / (U[3] + .3), .955, 1) : 1 : clamp(Math.min(W / (U[2] + 2 * m), (H - hb) / (U[3] + 2 * m)) / c, wide ? .86 : .8, wide ? 1.2 : 1), vw = W / c / z, vh = (H - hb) / c / z, mt = phone && !wide ? 1.35 : m, a = (u, uw, q, qw, n, m1) => { const mid = u + uw / 2; return qw + m + m1 > n ? q - m1 + n / 2 : clamp(mid, q + qw + m - n / 2, q - m1 + n / 2); }; // the name and the answers always stay inside the view
    return { i, j, x: phone ? (Math.floor((F[0] + F[2] / 2) / s) + .5) * s : a(U[0], U[2], F[0], F[2], vw, m), y: whole(phone ? 0 : wide, i, a(U[1], U[3], F[1], F[3], vh, mt) + hb / 2 / c / z, H / c / z, F), z };
  }
  const join = (a, b) => { const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]); return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y]; };
  function shut() { if (!open) return; const p = open; open = null; p.fix = 0; p.el.classList.remove('atv'); const a = one('.tb-a', p.el); a && a.setAttribute('aria-expanded', 'false'); shade.classList.remove('yra'); }
  function pick(id, push) {
    const p = by[id]; if (!p) return; const from = [C.x, C.y, C.z], was = open; if (open === p) return; shut(); if (high) above(false, true); open = p; p.el.classList.add('atv', 'on'); p.on = 1; const a = one('.tb-a', p.el); a && a.setAttribute('aria-expanded', 'true');
    const t = view(p, true); p.i = t.i; p.j = t.j; p.fix = 1; const r = spot(p, t.i, t.j); p.el.style.transform = `translate(${r[0] * c}px,${r[1] * c}px)`; const w = W / c * 9, h = H / c * 9; // covers the view from above too
    shade.style.cssText = `left:${(t.x - w / 2) * c}px;top:${(t.y - h / 2) * c}px;width:${w * c}px;height:${h * c}px`; shade.classList.add('yra');
    if (!was) back = from; if (push !== false) { save(); try { const st = { cam: [t.x, t.y, t.z], ph: phone, op: id, pushed: 1 }; if (was && history.state && history.state.pushed) history.replaceState(st, ''); else { history.replaceState({ ...(history.state || {}), cam: from, ph: phone, op: null }, ''); history.pushState(st, ''); } } catch (e) { } }
    fly(t.x, t.y, t.z);
  }
  $('[data-t="uzd"]', M).forEach(b => b.addEventListener('click', drop));
  function drop() { if (!open) return; try { if (history.state && history.state.pushed) { history.back(); return; } } catch (e) { } shut(); if (back) fly(back[0], back[1], 1); }
  addEventListener('popstate', e => { const q = e.state; if (q && q.op) pick(q.op, false); else { shut(); if (q && q.cam && q.ph === phone) fly(...q.cam); } });

  /* ---- from above: the whole table as a map */
  const bt = k => one(`.kb [data-t="${k}"]`), far = () => phone ? .5 : .26; // on a phone exactly two columns stand side by side
  function above(on, quiet) { high = on; root.classList.toggle('virs', on); bt('vir').setAttribute('aria-pressed', on); if (on) { shut(); fly(phone ? Math.round(C.x / s) * s : C.x, C.y, far()); } else if (!quiet) fly(phone ? (Math.round((C.x - s / 2) / s) + .5) * s : C.x, C.y, 1); }
  bt('vir').addEventListener('click', () => { measure(false); above(!high); });
  $('[data-t="pra"]').forEach(b => b.addEventListener('click', () => { measure(false); shut(); if (high) above(false, true); start(true); }));

  /* ---- ruler on the table */
  const out = one('[data-say]', M), R = ruler(t => { out.textContent = t ? 'Atstumas ' + t : 'Pažymėkite antrą tašką'; });
  function measure(on) {
    if (on === !!tool) return; tool = on ? R : null; M.classList.toggle('mato', on); bt('mat').setAttribute('aria-pressed', on); out.hidden = !on; hn.hidden = on; if (!on) { R.off(); return; } if (high) above(false, true); out.textContent = 'Paspauskite du taškus brėžinyje';
    const n = P.filter(p => one('[data-ms]', p.el)).map(p => [p, copy(p, C.x - W / c / 2, C.y - H / c / 2, W / c, H / c)[2]]).sort((a, b) => a[1] - b[1])[0]; shut(); if (n && n[1] > -.01 && !(n[1] === 0 && C.z > .7)) { const t = view(n[0], false); fly(t.x, t.y, t.z); } else if (C.z !== 1) fly(C.x, C.y, 1);
  }
  bt('mat').addEventListener('click', () => measure(!tool));

  // over a drawing with a known scale the tools say its true size
  M.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || tool) return; const q = e.target.closest('[data-ms]'), t = q ? (q.dataset.td || 'Tikras mastelis') + ', matuokite patys' : hn0; if (hn.textContent !== t) hn.textContent = t; });

  /* ---- hand */
  const pts = new Map(); let pinch = null, mute = false, key = false;
  const free = e => e.target.closest('input,textarea,select,label,.kb');
  M.addEventListener('pointerdown', e => {
    if (e.button || free(e)) return; if (ft) foot(0); key = false; mute = false; pts.set(e.pointerId, [e.clientX, e.clientY]); const busy = moving(); halt();
    const ms = tool && e.target.closest('[data-ms]'); if (ms) { tool.down(ms, e.clientX, e.clientY); hand = { ruler: 1 }; e.preventDefault(); return; }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { l: Math.hypot(a[0] - b[0], a[1] - b[1]), z: C.z }; mute = true; return; }
    hand = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, on: false, touch: e.pointerType !== 'mouse', trail: [[e.timeStamp, e.clientX, e.clientY]], busy }; rail = 0;
  });
  addEventListener('pointermove', e => {
    if (tool && (!hand || hand.ruler)) { tool.move(e.clientX, e.clientY); if (hand && hand.ruler) return; }
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], z = clamp(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.l, .24, 2), r = M.getBoundingClientRect(), mx = (a[0] + b[0]) / 2 - r.left - W / 2, my = (a[1] + b[1]) / 2 - r.top - H / 2; C.x += mx / c * (1 / C.z - 1 / z); C.y += my / c * (1 / C.z - 1 / z); C.z = z; run(); return; }
    if (!hand || hand.id !== e.pointerId) return; const dx = e.clientX - hand.x, dy = e.clientY - hand.y;
    if (!hand.on) { const X = e.clientX - hand.x0, Y = e.clientY - hand.y0; if (Math.hypot(X, Y) < (hand.touch ? 8 : 5)) return; hand.on = true; mute = true; M.classList.add('tempia'); try { M.setPointerCapture(e.pointerId); } catch (q) { } if (phone && Math.abs(Y) > Math.abs(X) * 2.2) rail = 1; hint(); }
    const k = c * C.z; hand.x = e.clientX; hand.y = e.clientY; if (!rail) C.x -= dx / k; C.y -= dy / k; hand.trail.push([e.timeStamp, e.clientX, e.clientY]); if (hand.trail.length > 12) hand.trail.shift(); run();
  });
  function lift(e) {
    pts.delete(e.pointerId); if (hand && hand.ruler) { hand = null; tool && tool.up(e.clientX, e.clientY); return; }
    if (pinch) { if (pts.size < 2) { pinch = null; hand = null; const hi = C.z < .62; if (hi !== high) { high = hi; root.classList.toggle('virs', hi); bt('vir').setAttribute('aria-pressed', hi); } if (!hi && Math.abs(C.z - 1) < .16) fly(C.x, C.y, 1); else rest(); } return; }
    if (!hand || hand.id !== e.pointerId) return; const h = hand; hand = null; M.classList.remove('tempia'); if (h.busy) mute = true; if (!h.on) { if (phone) run(); return; }
    const t = h.trail.filter(q => e.timeStamp - q[0] < 90), a = t[0], b = t[t.length - 1]; if (a && b && b[0] > a[0] && !T.calm) { const n = b[0] - a[0]; v = { x: rail ? 0 : clamp((b[1] - a[1]) / n, -5, 5), y: clamp((b[2] - a[2]) / n, -5, 5) }; } else v = null;
    if (open && copy(open, C.x - W / c / 2, C.y - H / c / 2, W / c, H / c)[2] > 0) shut(); run();
  }
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  M.addEventListener('dragstart', e => e.preventDefault());
  M.addEventListener('click', e => {
    if (mute) { mute = false; e.preventDefault(); e.stopPropagation(); return; } if (free(e) || tool && e.target.closest('[data-ms]')) { if (!free(e)) { e.preventDefault(); e.stopPropagation(); } return; }
    const lp = e.target.closest('.lp'), a = e.target.closest('a'), nav = e.ctrlKey || e.metaKey || e.shiftKey;
    if (high) { e.preventDefault(); e.stopPropagation(); if (lp && lp.classList.contains('sv')) { pick(lp.id.slice(2)); return; } const r = M.getBoundingClientRect(), k = c * C.z, x = C.x + (e.clientX - r.left - W / 2) / k, y = C.y + (e.clientY - r.top - H / 2) / k; above(false, true); if (lp) { const t = view(by[lp.id.slice(2)], false); fly(t.x, t.y, t.z); } else fly(phone ? (Math.floor(x / s) + .5) * s : x, y, 1); return; }
    if (lp && lp.classList.contains('sv') && a && a.matches('.tb-a,.pi') && !nav && by[lp.id.slice(2)] !== open) { e.preventDefault(); pick(lp.id.slice(2)); return; }
    if (!lp || open && by[lp.id.slice(2)] !== open && !a) { drop(); }
  }, true);
  const lens = (f, x, y) => { // nearer or further, the point under the pointer stays where it is
    const q = to || C, z0 = q.z || C.z, z = clamp(z0 * f, .2, 2.2), k = 1 / z0 - 1 / z; fl = v = null; shut(); measure(false); to = { x: q.x + x / c * k, y: q.y + y / c * k, z }; if (T.calm) { C.x = to.x; C.y = to.y; C.z = z; }
    const hi = z < .5; if (hi !== high) { high = hi; root.classList.toggle('virs', hi); bt('vir').setAttribute('aria-pressed', hi); } hint(); run();
  };
  const wheel = e => {
    if (e.target.closest('textarea:focus')) return; e.preventDefault(); if (e.ctrlKey) { const r = M.getBoundingClientRect(); foot(0); lens(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 32 : 1), -120, 120) / 320), e.clientX - r.left - W / 2, e.clientY - r.top - H / 2); return; } const u = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H * .8 : 1, k = c * C.z; let x = e.deltaX * u, y = e.deltaY * u; if (e.shiftKey && !x) { x = y; y = 0; }
    fl = v = null; to = to || { x: C.x, y: C.y }; if (y) along(y / k); to.x += x / k; if (T.calm) { C.x = to.x; C.y = to.y; C.z = to.z || C.z; } hint(); if (open && !open.leave) { const p = open; p.leave = 1; setTimeout(() => { p.leave = 0; if (open === p && copy(p, C.x - W / c / 2, C.y - H / c / 2, W / c, H / c)[2] > 0) shut(); }, 500); } run();
  };
  [M, fo].forEach(e => e.addEventListener('wheel', wheel, { passive: false }));
  addEventListener('keydown', e => {
    if (e.key === 'Tab') key = true; if (one('dialog[open]') || e.target.closest('input,textarea,select') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === '+' || e.key === '=' || e.key === '-') { e.preventDefault(); lens(e.key === '-' ? .8 : 1.25, 0, 0); return; }
    if (e.key === 'Escape') { if (tool) measure(false); else if (open) drop(); else if (high) above(false); return; }
    const u = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3], PageDown: [0, H / c * .85], PageUp: [0, -H / c * .85] }[e.key] || (e.key === ' ' && !e.target.closest('a,button') ? [0, H / c * (e.shiftKey ? -.85 : .85)] : null);
    if (e.key === 'Home') { e.preventDefault(); shut(); start(true); return; } if (e.key === 'End') { e.preventDefault(); shut(); table.go('kontaktai', false); foot(fh); return; } if (!u) return; e.preventDefault(); fl = v = null; to = to || { x: C.x, y: C.y }; if (u[1]) along(u[1] / C.z); to.x += u[0] / C.z; if (T.calm) { C.x = to.x; C.y = to.y; C.z = to.z || C.z; } hint(); run();
  });
  // keyboard focus brings its sheet into view
  fo.addEventListener('focusin', () => foot(fh));
  M.addEventListener('focusin', e => { if (!key) return; foot(0); const lp = e.target.closest('.lp'); if (!lp) return; const r = e.target.getBoundingClientRect(), q = M.getBoundingClientRect(), p = by[lp.id.slice(2)]; if (open && open !== p) shut(); if (r.width && r.left >= q.left + 8 && r.right <= q.right - 8 && r.top >= q.top + 8 && r.bottom <= q.bottom - 8 && !fl) return; const t = view(p, p === open); if (e.target.matches('.tb-a')) { fly(t.x, t.y, t.z); return; } const [i, j] = copy(p, C.x, C.y, .1, .1), S = spot(p, i, j), k = c * C.z, o = lp.getBoundingClientRect(); fly(t.x, S[1] + (r.top + r.height / 2 - o.top) / k, 1); });

  /* ---- start, hint, public part */
  // the whole first sheet if it fits, always its headline
  function start(go) {
    const p = by.pradzia, e = one('.st', p.el), vh = H / c, vw = W / c, h = e.offsetHeight / c, top = p.r[1] + e.offsetTop / c, rest = vh - h - (phone ? 34 / c : 0);
    S0 = { x: phone ? s / 2 : vw / 2 - .9, y: vh / 2 + (phone ? top - clamp(rest * .6, .3, 2.6) : Math.max(top - Math.max(rest > 1 ? .86 : .5, rest / 2), -.5)) };
    if (go) { const q = home(); fly(q[0], q[1], 1); } else { C.x = S0.x; C.y = S0.y; C.z = 1; if (phone) { C.z = far(); C.x = s; C.y = vh / C.z / 2 - .9; if (seat.length > 1) { C.x = Math.round(seat[0] / s) * s; C.y = seat[1]; } high = true; root.classList.add('virs'); bt('vir').setAttribute('aria-pressed', true); } } // a phone opens the table from above: a sheet comes closer when it is touched
  }
  let hinted = false; function hint() { if (!hinted) { hinted = true; root.classList.add('judino'); } }
  table = { go(id, op) { measure(false); if (op) { pick(id); return; } const p = by[id]; if (!p) return; shut(); if (high) above(false, true); const t = view(p, false); fly(t.x, t.y, t.z); }, near: () => P.filter(p => p.el.dataset.n || p.id === 'pradzia').map(p => [p.id, copy(p, C.x - 1, C.y - 1, 2, 2)[2]]).sort((a, b) => a[1] - b[1])[0][0], cam: (x, y, z) => { halt(); if (x === undefined) return { ...C, c, W, H }; C.x = x; C.y = y; C.z = z || 1; draw(); rest(); }, pick, above, measure, by, view, busy: () => moving() || !!hand, foot: () => [fy, fh] };
  window.STALAS = table;
  $('[data-i]').forEach(a => a.addEventListener('click', e => { if (one('#l-' + a.dataset.i)) { e.preventDefault(); table.go(a.dataset.i, false); } }));
  size(); start(); if (phone && (location.hash || history.state && history.state.cam)) { high = false; root.classList.remove('virs'); bt('vir').setAttribute('aria-pressed', false); C.z = 1; C.y = S0.y; } if (history.scrollRestoration) history.scrollRestoration = 'manual';
  const st = history.state, want = location.hash.slice(3); let fresh = false;
  if (st && st.cam && st.ph === phone) { [C.x, C.y, C.z] = st.cam; if (st.op) { draw(); pick(st.op, false); halt(); [C.x, C.y, C.z] = st.cam; } else if (st.high) { high = true; root.classList.add('virs'); bt('vir').setAttribute('aria-pressed', true); } }
  else if (want && by[want]) { const t = view(by[want], false); C.x = t.x; C.y = t.y; C.z = t.z; }
  else fresh = true;
  draw();
  // with the final font: exact start, and once per visit the table moves a few centimetres, so it is seen that it moves
  const font = document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  font.then(() => {
    if (fresh && !hinted && !hand && !moving()) { start(); if (!T.calm && !mem('tm30m')) { mem('tm30m', 1); const x = C.x, y = C.y; C.x += phone ? 2.4 : 1.5; C.y += phone ? 2 : .6; setTimeout(() => { if (!moving() && !hand && !hinted) fly(x, y, C.z, null, 1500); }, 450); } }
    draw();
  });
  root.classList.add('paruosta'); addEventListener('pagehide', save); addEventListener('pageshow', e => { if (e.persisted) { halt(); draw(); } });
  let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => { const was = phone, w0 = W, q = home(), at = !high && Math.hypot(C.x - q[0], C.y - q[1]) < 1, id = table.near(); size(); if (fy) { fy = ft = Math.min(ft, fh); lift0(fy); } /* nobody has moved the table yet: the first sheet is laid out again */ if (!open && !high && (was !== phone || at && Math.abs(W - w0) > 40)) { halt(); if (at || id === 'pradzia') { start(); if (phone) above(false, true), C.z = 1, C.y = S0.y; } else { const t = view(by[id], false); C.x = t.x; C.y = t.y; C.z = t.z; } } draw(); if (open) { const p = open; const t = view(p, true); C.x = t.x; C.y = t.y; C.z = t.z; draw(); } }); });
})();
