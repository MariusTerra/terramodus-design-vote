/* 34 Trys plokštumos. One camera without perspective turns the house: every wall is one exact matrix, so lines stay sharp at every angle. */
/* ---- the list of all services follows the same four views as the page */
(() => {
  const L = document.querySelector('#visos .all-list'); if (!L) return;
  const by = new Map([...L.querySelectorAll('li')].map(l => [l.querySelector('a').getAttribute('href'), l]));
  document.querySelectorAll('.ft .fc>div').forEach((f, c) => {
    const h = document.createElement('h3'), put = (e, i) => { e.style.setProperty('--c', c + 1); e.style.setProperty('--d', c % 2 + 1); e.style.setProperty('--o', c * 20 + i); };
    h.innerHTML = f.querySelector('h2').innerHTML; put(h, 0); L.append(h);
    f.querySelectorAll('a').forEach((a, i) => { const l = by.get(a.getAttribute('href')); if (l) put(l, i + 1); });
  });
  L.classList.add('by4');
})();
/* ---- price: the three factors are the three sides of a box */
(() => {
  const b = document.querySelector('[data-box]'); if (!b) return;
  const g = b.querySelector('g'), dm = b.querySelectorAll('.dm'), R = JSON.parse(b.dataset.box), U = Math.sqrt(3) / 2, u = 42, tl = document.querySelector('.tl .r'), ln = document.querySelector('.kt-l'), rs = [...document.querySelectorAll('.ch input')];
  let now = null, raf = 0; const val = n => +rs.find(r => r.name == 'b-' + n && r.checked).value;
  const draw = ([L, D, H]) => {
    /* front right bottom corner at (60, 0); a goes left along the length, c back along the depth */
    const P = (a, c, h) => [60 + (c - a) * U * u, (-a - c) * .5 * u - h * u], S = p => p.map(x => x.toFixed(1)).join(), poly = (...p) => p.map(S).join(' ');
    const line = (A, B) => `M${S(A)}L${S(B)}`; let f = '', r = '', t = '';
    for (let i = 1; i < L; i++) { f += line(P(i, 0, 0), P(i, 0, H)); t += line(P(i, 0, H), P(i, D, H)); }
    for (let i = 1; i < D; i++) { r += line(P(0, i, 0), P(0, i, H)); t += line(P(0, i, H), P(L, i, H)); }
    for (let i = 1; i < H; i++) { f += line(P(0, 0, i), P(L, 0, i)); r += line(P(0, 0, i), P(0, D, i)); }
    const e = .55, d = (A, B, a, b) => { const q = [P(...A), P(...B)], w = [P(...a), P(...b)]; return line(q[0], w[0]) + line(q[1], w[1]) + line(w[0], w[1]) + w.map(([x, y]) => `M${x - 4} ${y + 4}l8 -8`).join(''); };
    const q0 = P(L, 0, H), q1 = P(0, 0, H);
    g.innerHTML = `<defs><linearGradient id="bt" gradientUnits="userSpaceOnUse" x1="${q0[0]}" y1="${q0[1]}" x2="${q1[0]}" y2="${q1[1]}"><stop offset=".25" stop-color="#3FADE2"/><stop offset="1" stop-color="#1B2968"/></linearGradient></defs>
<polygon points="${poly(P(0, 0, 0), P(L, 0, 0), P(L, 0, H), P(0, 0, H))}" fill="#fff" stroke="#1B2968" stroke-width="1.9" stroke-linejoin="round"/><polygon points="${poly(P(0, 0, 0), P(0, D, 0), P(0, D, H), P(0, 0, H))}" fill="#00DBB5"/><polygon points="${poly(P(0, 0, H), P(L, 0, H), P(L, D, H), P(0, D, H))}" fill="url(#bt)"/>
<path d="${f}" stroke="#1B2968" stroke-width=".85"/><path d="${r}" stroke="#1B2968" stroke-width=".85"/><path d="${t}" stroke="#fff" stroke-width=".9"/>
<path d="${d([0, 0, 0], [L, 0, 0], [0, -e, 0], [L, -e, 0])}${d([L, 0, 0], [L, 0, H], [L + e, 0, 0], [L + e, 0, H])}${d([0, 0, 0], [0, D, 0], [-e, 0, 0], [-e, D, 0])}" fill="none" stroke="#1B2968" stroke-width="1"/>`;
    [[L / 2, -e, 0], [L + e, 0, H / 2], [-e, D / 2, 0]].forEach((p, i) => { const [x, y] = P(...p); dm[i].style.left = (x + 225) / 420 * 100 + '%'; dm[i].style.top = (y + 330) / 356 * 100 + '%'; });
  };
  const set = quick => {
    const to = [val('dydis'), val('detalumas'), val('rezultatas')], from = now || to; let t0 = 0; cancelAnimationFrame(raf);
    const i = rs.filter(r => r.name == 'b-rezultatas').findIndex(r => r.checked), [slug, n, days, time, name] = R[i];
    tl.style.setProperty('--d', days); tl.style.opacity = days ? 1 : 0; tl.querySelector('b').textContent = n; tl.querySelector('span').textContent = time; ln.href = slug + '.html'; ln.textContent = name; b.dataset.slug = slug;
    if (quick || TM.calm) { now = to; return draw(to); }
    const f = t => { t0 ||= t; const p = Math.min(1, (t - t0) / 550), e = 1 - (1 - p) ** 3; now = from.map((x, k) => x + (to[k] - x) * e); draw(now); if (p < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
  };
  rs.forEach(r => r.addEventListener('change', () => set())); set(true);
  document.querySelector('[data-want]').addEventListener('click', () => {
    const f = document.querySelector('#uzklausa form'); if (!f) return; const s = f.querySelector('select'), t = f.querySelector('textarea'), w = rs.filter(r => r.checked).map(r => r.closest('fieldset').querySelector('legend').textContent + ': ' + r.nextElementSibling.textContent).join('. ') + '.';
    if (s) { s.value = b.dataset.slug; s.dispatchEvent(new Event('change', { bubbles: true })); } if (t && (!t.value || t.dataset.w == t.value)) t.value = t.dataset.w = w;
  });
})();
/* ---- works on a phone: the picture in the middle stands flat, its neighbours fold away */
(() => {
  const f = document.querySelector('.fold'); if (!f || !matchMedia('(max-width:999px)').matches || TM.calm) return;
  const li = [...f.children]; let q = 0;
  const go = () => { q = 0; const m = innerWidth / 2; li.forEach(l => { const r = l.getBoundingClientRect(), d = Math.min(1, Math.abs(r.left + r.width / 2 - m) / r.width); l.querySelector('.im').style.setProperty('--p', Math.min(1, Math.max(0, d * 1.25 - .12)).toFixed(3)); l.style.zIndex = d < .5 ? 2 : 1; }); };
  f.addEventListener('scroll', () => q ||= requestAnimationFrame(go), { passive: true }); addEventListener('resize', go); go();
})();
/* ---- a picture on its box: it turns flat by itself when it is seen; one press puts it back on the box */
document.addEventListener('click', e => { const b = e.target.closest('.cube button'); if (b) { b.dataset.own = 1; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') != 'true'); } });
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = document.querySelectorAll('.cube button'), flat = b => { if (!b.dataset.own) b.setAttribute('aria-pressed', true); };
  if (calm || !('IntersectionObserver' in window)) return all.forEach(flat);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(flat, 750, e.target); } }), { threshold: .55 }); all.forEach(b => io.observe(b));
})();
/* ---- who for: a bay of the building lights up and shows its questions */
(() => {
  const a = [...document.querySelectorAll('[data-bays] .bays a')], q = document.querySelectorAll('.qs'), f = document.querySelectorAll('.by'); if (!a.length) return;
  const set = i => { a.forEach((x, j) => x.classList.toggle('on', i == j)); q.forEach((x, j) => x.classList.toggle('on', i == j)); f.forEach((x, j) => x.classList.toggle('on', i == j)); };
  a.forEach((x, i) => ['pointerenter', 'focus'].forEach(n => x.addEventListener(n, () => set(i)))); set(0);
})();
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* The house in centimetres: u along the main facade, v into the house, h up. O is the corner of the mark, GR the ground, EH one edge of the mark on the house, E1 the same edge in the street. A0…A1 is the picture of the facade, MID the place where it turns into the drawing. */
  const EH = 820, E1 = 1537, OU = 950, OV = -60, OH = 842, GR = -88, LD = (OH - GR) / EH - 1, MID = -155, A0 = -1470, A1 = 1000, CU = 736, CV = 46, RAD = Math.PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
  const flow = $('.flow');
  if (!flow) return;
  const pin = $('.pin', flow), vw = $$('.vw', pin), words = $$('.words a', pin), wn = $('.words', pin), L = $('.live', pin), hero = vw[0];
  const names = vw.map(v => v.id), last = vw.length - 1;

  /* ---- the main facade: left of x its picture, right of x the drawing; r = how far the scan has come; px = the same place at the dome */
  const split = (g, x, r, px) => {
    const m = Math.min(x, r), a = $('.ca', g), b = $('.cb', g), c = $('.cc', g), d = $('.cd', g);
    a.setAttribute('width', Math.max(0, m + 1600)); b.setAttribute('x', x); b.setAttribute('width', Math.max(0, 1300 - x)); c.setAttribute('width', Math.max(0, px(m) + 9999)); d.setAttribute('x', px(x));
  };
  const ed = $('.ed .m', hero), hs = $('.pl', hero), hp = x => (x - OU + CV - OV) * .1056126; let hx = MID;
  const setH = x => { hx = clamp(x, A0, A1); split(hs, hx, A1, hp); ed.setAttribute('transform', `translate(${hx.toFixed(1)} 0)`); };
  const planeX = (g, e) => { const m = g.getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return p; };

  /* ---- live picture: every wall is one exact matrix, the tops are drawn point by point */
  const lh = $('.lh', L), lg = $('.t-leg', L), ll = $('g', lg), li = $('image', lg), tri = $('polygon', lg), lr = $('.f', lg), lc = $('clipPath rect', lg), lp = $('.l', lg), mf = $('.mf', L), grad = $('#tl', L), nmi = $('.nmi', L);
  const lt = $('[data-top]', L), tp = $('polygon', lt), td = $('.dr', lt), ku = $('.ku', L), kd = $('g', ku), ks = $('.ks image', ku), top = L.dataset.top.split(' ').map(Number), T = [];
  for (let i = 0; i < top.length; i += 4) T.push(top.slice(i, i + 4));
  const PN = $$('.pn', L).map(g => { const [F, al, be] = g.dataset.p.split(' '), n = g.dataset.n; return { g, n, pr: F == 'PR', al: +al, be: +be, b: /^[abcd]\d/.test(n) ? GR : /^g/.test(n) ? OH : null, up: /^[cdg]/.test(n), dr: $$('.dr', g), es: $('.es', g), m: g.classList.contains('m') && $('.f', g) }; });
  const SO = $$('[data-q]', L).map(p => ({ p, q: p.dataset.q.split(' ').map(Number), n: p.closest('[data-s]').dataset.s, m: p.classList.contains('m') }));
  $('.cd', L).setAttribute('x', -9999);
  /* turned flat, everything that belongs to the main facade becomes white like the paper */
  const tint = (psi, n) => { const t = clamp(psi / 32, 0, 1); return `rgb(${(n == 'r' ? [0, 219, 181] : [140, 239, 220]).map(x => Math.round(mix(255, x, t))).join()})`; };
  const put = (el, m) => el.setAttribute('transform', `matrix(${m.map(x => x.toFixed(5)).join()})`), fade = (el, o) => { el.style.display = o < .01 ? 'none' : ''; el.style.opacity = o > .99 ? '' : o; };
  /* ledge and dome of the tower for any view (the same shapes as in the finished drawings) */
  const dome = (P, c, k, cp, sp, cf, sf) => {
    const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1), at = (t, h, r) => P(CU + r * Math.cos(t), CV + r * Math.sin(t), h); let o = '';
    for (const [n, a, b] of c.psi > 1 ? [['f', -180, -67.5], ['m', -67.5, -22.5], ['r', -22.5, 90]] : [['f', -180, 0]]) {
      const t0 = Math.max(a, c.psi - 180), t1 = Math.min(b, c.psi), t = []; if (t1 <= t0) continue; for (let i = 0; i < 9; i++) t.push((t0 + (t1 - t0) * i / 8) * RAD);
      o += `<path class="${n}"${n == 'f' ? '' : ` style="fill:${tint(c.psi, n)}"`} d="M${t.map(x => f(at(x, 1120, 229))).join('L')}L${t.reverse().map(x => f(at(x, 1160, 229))).join('L')}z"/>`;
    }
    const R = 229 * k, r = 169 * k, [x, y] = P(CU, CV, 1120), z = P(CU, CV, 1160)[1], w = P(CU, CV, 1168)[1]; let s = '';
    for (let i = 0; i < 24; i++) {
      const t = (i * 15 + 7.5) * RAD, g = [];
      for (let j = 0; j < 9; j++) { const e = j * 10.5 * RAD, q = Math.cos(e); if (q * cf * (Math.cos(t) * sp - Math.sin(t) * cp) + Math.sin(e) * sf > -.02) g.push(f(at(t, 1168 + 169 * Math.sin(e), 169 * q))); }
      if (g.length > 1) s += 'M' + g.join('L');
    }
    return o + `<path class="kl" d="M${x - R} ${y}A${R} ${R * sf} 0 0 0 ${x + R} ${y}V${z}A${R} ${R * sf} 0 0 1 ${x - R} ${z}Z"/><ellipse class="kr" cx="${x}" cy="${z}" rx="${R}" ry="${R * sf}"/><path class="kd" d="M${x - r} ${w}A${r} ${r} 0 0 1 ${x + r} ${w}A${r} ${r * sf} 0 0 1 ${x - r} ${w}Z"/><path class="kb" d="${s}"/>`;
  };
  const draw = c => {
    const cp = Math.cos(c.psi * RAD), sp = Math.sin(c.psi * RAD), cf = Math.cos(c.phi * RAD), sf = Math.sin(c.phi * RAD), k = c.K / EH, ay = sp * sf, cy = -cp * sf, X = c.x, Y = c.y;
    const P = (u, v, h) => [X + ((u - OU) * cp + (v - OV) * sp) * k, Y + ((u - OU) * ay + (v - OV) * cy - (h - OH) * cf) * k], S = (u, v, h) => P(u, v, h).map(q => q.toFixed(1)).join();
    /* seen from above only the plan counts: what stands over it goes; near is 1 in the view of the mark */
    const lay = clamp((74 - c.phi) / 18, 0, 1), near = clamp(1 - (Math.abs(c.psi - 45) + Math.abs(c.phi - 35.26)) / 9, 0, 1), z = c.K / 122.47449;
    /* parts that stand on the walls wait until the walls are there: seen = the scan has passed the entrance, done = the mark has opened */
    const seen = clamp((c.sc + 900) / 800, 0, 1), done = clamp((c.o - .94) / .06, 0, 1);
    fade(lh, c.of);
    for (const f of PN) {
      const w = f.pr ? f.al * sp + cp : sp + f.al * cp, r = f.n == 'gp' ? seen : f.n == 'gs' ? done : f.b == null ? 1 : c.r, o = f.n == 'kita' ? clamp(1 - (c.psi + c.phi) / 10, 0, 1) : f.up ? lay : f.b == null && (!f.pr || f.n == 't') ? done : 1;
      if (w < .002 || cf < .002 || r < .002 || o < .01) { f.g.style.display = 'none'; continue; }
      fade(f.g, o); const a = f.pr ? [cp + f.al * sp, ay + f.al * cy] : [f.al * cp + sp, f.al * ay + cy], t = f.pr ? P(0, f.be, 0) : P(f.be, 0, 0);
      put(f.g, [a[0] * k, a[1] * k, 0, cf * k * r, t[0], t[1] - (f.b || 0) * (1 - r) * cf * k]);
      /* lines of a wall seen from its edge would run together into a dark stripe */
      const q = clamp((w - .04) / .22, 0, 1) * clamp((cf - .04) / .26, 0, 1) * (f.pr ? 1 : c.ln); f.dr.forEach(d => d.style.opacity = q > .99 ? '' : q);
      if (f.es) fade(f.es, c.es); if (f.m) f.m.style.fill = tint(c.psi, 'm');
    }
    for (const { p, q, n, m } of SO) {
      const o = n == 'la' ? done * c.ln * clamp(sp / .3, 0, 1) : n == 'ab' ? clamp(c.r / .1, 0, 1) : seen; fade(p, o); if (n == 'ab') p.style.fill = `rgb(${(m ? [140, 239, 220] : [255, 255, 255]).map((x, i) => Math.round(mix(mix(255, x, clamp(c.psi / 32, 0, 1)), [206, 198, 184][i], c.es))).join()})`; if (o < .01) continue; let s = ''; for (let i = 0; i < q.length; i += 3) s += S(q[i], q[i + 1], n == 'ab' ? GR + (q[i + 2] - GR) * c.r : q[i + 2]) + ' '; p.setAttribute('points', s); }
    /* the top: bar of the mark (o = 0) → eaves of the house (o = 1) → the whole stage (sh = 1) */
    const ht = mix(GR + EH, OH, c.o), s = c.sheet; fade(lt, clamp(sf / .1, 0, 1)); td.style.opacity = c.ln * clamp((sf - .05) / .25, 0, 1);
    put(lt, [cp * k, ay * k, -sp * k, -cy * k, ...P(0, 0, ht)]);
    tp.setAttribute('points', T.map(([u, v, a, b]) => { const x = mix(mix(-3 + 3 * a, (u - OU) / EH, c.o), mix(s[0], s[1], a), c.sh), y = mix(mix(b, (v - OV) / EH, c.o), mix(s[2], s[3], b), c.sh); return (OU + x * EH).toFixed(1) + ',' + (-OV - y * EH).toFixed(1); }).join(' '));
    const [ga, gc, g0] = c.g, n = ga * ga + gc * gc, pa = -g0 * ga / n, pc = -g0 * gc / n;
    grad.setAttribute('x1', OU + pa * EH); grad.setAttribute('y1', -OV - pc * EH); grad.setAttribute('x2', OU + (pa + ga / n) * EH); grad.setAttribute('y2', -OV - (pc + gc / n) * EH);
    /* the small facet slides back until it is the side wall */
    if (c.o < 1) { const a = mix(950, 997, c.o), b = mix(-60, 497, c.o), d = mix(760, 1222, c.o); mf.style.display = ''; mf.setAttribute('points', [S(a, b, ht), S(a, d, ht), S(a, d, GR), S(a, b, GR)].join(' ')); } else mf.style.display = 'none';
    /* dome, its picture (only in the view of the mark) and the picture of the whole house */
    const up = lay * clamp(c.r / .12, 0, 1), dy = (1 - c.r) * (1120 - GR) * cf * k; fade(ku, up);
    if (up >= .01) { kd.innerHTML = dome((u, v, h) => { const p = P(u, v, h); p[1] += dy; return p; }, c, k, cp, sp, cf, sf); fade(ks, near); put(ks, [z, 0, 0, z, X, Y + dy]); }
    const nm = c.nm * near * near; if (nm >= .01 && !nmi.hasAttribute('href')) { const m = $('.nm img', pin); if (m && m.complete && m.naturalWidth) nmi.setAttribute('href', m.currentSrc); } fade(nmi, nm); if (nm >= .01) put(nmi, [z, 0, 0, z, X, Y]);
    split(lh, c.b, c.sc, x => X + ((x - OU) * cp + (CV - OV) * sp) * k); $('.cd', lh).setAttribute('x', -9999);
    /* the leg: the street in front of the house */
    const kl = c.K / E1, q = c.leg, R = el => { el.setAttribute('x', q[0] * E1); el.setAttribute('y', q[2] * E1); el.setAttribute('width', (q[1] - q[0]) * E1); el.setAttribute('height', (q[3] - q[2]) * E1); };
    fade(lg, c.ol); put(ll, [cp * kl, ay * kl, 0, cf * kl, X, Y + LD * cf * c.K]); R(lr); R(lc); li.style.opacity = c.li; lp.setAttribute('d', `M${q[0] * E1} ${2 * E1}H${q[1] * E1}`);
    const G = (a, d, v) => `${X + (a * cp + d * sp) * c.K},${Y + (a * ay + d * cy + (v + LD) * cf) * c.K}`;
    tri.setAttribute('points', `${G(-1, 0, 2)} ${G(0, 0, 2)} ${G(0, -1, 2)}`); tri.style.opacity = c.tri;
  };

  /* ---- where a finished view stands: read from its own drawing on the page, measured from the box the live picture is in */
  const mark = { sheet: [-3, 0, 0, 1], sh: 0, leg: [-1, 0, 1, 2], g: [.47757, .23878, .7263], of: 1, ol: 1, tri: 1, es: 0, b: MID, sc: A1, o: 1, r: 1, ln: 1, li: 1, nm: 0 };
  let on = false, cur = -1, now = null, raf = 0, moving = false, drag = null, host = -1, intro = false;
  const stand = i => {
    const v = vw[i], s = $('.pl', v), m = s.getScreenCTM(), r = L.parentElement.getBoundingClientRect(), [psi, phi] = s.dataset.v.split(',').map(Number), W = r.width, H = r.height;
    /* a browser draws a picture from whole pixels, so its corner moves by a fraction of one: follow it, or the picture jumps when it lands */
    const q = s.getBoundingClientRect(), d = devicePixelRatio || 1, sn = x => Math.round(x * d) / d;
    const c = { ...mark, psi, phi, K: m.a * s.dataset.k, x: m.e - r.left + sn(q.left) - q.left, y: m.f - r.top + sn(q.top) - q.top, b: A0 };
    if (i == 0) c.b = hx;
    if (i == 1) { c.b = A1; c.es = 1; c.nm = 1; }
    if (i == 2) { const a = on ? .3 : .1, w = W * .7; c.sh = 1; c.sheet = [-c.x / c.K, (W - c.x) / c.K, (c.y - H) / c.K, c.y / c.K]; c.g = [c.K / w, 0, (c.x - a * W) / w]; c.ol = 0; }
    if (i == 3) { c.b = +$('[aria-pressed=true]', v).dataset.b; c.ol = 0; }
    if (i == 4) { c.leg = [Math.min(-1, -c.x / c.K), Math.max(0, (W - c.x) / c.K), Math.min(1, -c.y / c.K - LD), Math.max(2, (H - c.y) / c.K - LD)]; c.of = 0; c.tri = 0; }
    return c;
  };
  const blend = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((x, i) => mix(x, b[k][i], t)) : k == 'K' ? Math.exp(mix(Math.log(a.K), Math.log(b.K), t)) : mix(a[k], b[k], t); return o; };
  /* turn about the middle of the house, not about its corner */
  const at = (c, q) => { const cp = Math.cos(c.psi * RAD), sp = Math.sin(c.psi * RAD), sf = Math.sin(c.phi * RAD), cf = Math.cos(c.phi * RAD); return [(q[0] * cp + q[1] * sp) * c.K, (q[0] * sp * sf - q[1] * cp * sf + q[2] * cf) * c.K]; };
  const spin = (c, psi, phi) => { const n = { ...c, psi: clamp(psi, 0, 90), phi: clamp(phi, 0, 90) }, m = [-1.45, .95, .5], A = at(c, m), Z = at(n, m); n.x += A[0] - Z[0]; n.y += A[1] - Z[1]; return n; };
  /* one movement: from any position to the finished view i; swing = the house shows its sides on the way */
  const move = (from, i, ms, swing, half, done) => {
    let t0 = 0, h = false; moving = true; intro = false; cancelAnimationFrame(raf); L.removeAttribute('hidden'); now = from; draw(from);
    const f = t => {
      t0 ||= t; const p = clamp((t - t0) / ms, 0, 1);
      now = blend(from, stand(i), ease(swing ? clamp(p * 1.5, 0, 1) : p)); if (swing) { const a = Math.sin(p * Math.PI * 2) * Math.sin(p * Math.PI); now = spin(now, now.psi + 34 * a, now.phi - 9 * Math.abs(a)); now.nm *= clamp((p - .84) / .14, 0, 1); }
      draw(now);
      if (!h && p > (swing ? .5 : .62)) { h = true; half && half(); }
      if (p < 1) raf = requestAnimationFrame(f); else { moving = false; now = null; L.setAttribute('hidden', ''); done(); }
    };
    raf = requestAnimationFrame(f);
  };

  /* ---- wide screens: the five views are one turning picture */
  const show = i => {
    pin.dataset.v = vw[i].dataset.v; if (!i) wn.classList.add('off');
    words.forEach((w, j) => j + 1 == i ? w.setAttribute('aria-current', 'true') : w.removeAttribute('aria-current'));
  };
  const land = i => { wn.classList.toggle('off', !i); vw.forEach((v, j) => { v.classList.toggle('on', j == i); v.classList.toggle('land', j == i); }); };
  const turn = (i, ms = 0) => {
    const from = now || stand(cur), swing = i == 1 && !ms; cur = i; show(i); vw.forEach(v => v.classList.remove('on', 'land'));
    move(from, i, ms || (swing ? 2100 : 1250), swing, () => { vw[i].classList.add('on'); wn.classList.toggle('off', !i); }, () => land(i));
  };
  /* scrolling turns in order, a word turns at once */
  const top0 = () => flow.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top), step = () => innerHeight * .85;
  const place = () => clamp(Math.round((scrollY - top0()) / step()), 0, last), jump = i => scrollTo({ top: Math.round(top0() + i * step()), behavior: 'instant' });
  const go = i => { jump(i); if (i != cur) turn(i); };
  addEventListener('scroll', () => { if (!on || drag) return; const i = place(); if (i != cur) turn(i); }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), i = a ? names.indexOf(a.getAttribute('href').slice(1)) : -1;
    if (!on || i < 0) return;
    e.preventDefault(); history.replaceState(history.state, '', i ? '#' + names[i] : location.pathname); go(i);
  });
  pin.addEventListener('focusin', e => { const v = e.target.closest('.vw'), i = vw.indexOf(v); if (on && i >= 0 && i != cur && e.target.matches(':focus-visible')) go(i); });
  addEventListener('hashchange', () => { const i = names.indexOf(location.hash.slice(1)); if (on && i >= 0) go(i); });

  /* ---- phones: a plane comes into sight as part of the house and turns flat when it is in front of you */
  const spots = vw.map(v => $('.spot', v)), st = vw.map(() => 0);
  const settle = i => { spots[i].classList.remove('turning'); host = -1; pin.append(L); L.setAttribute('hidden', ''); };
  const take = i => { if (host >= 0 && host != i) { cancelAnimationFrame(raf); moving = intro = false; now = null; st[host] = 2; settle(host); } host = i; spots[i].append(L); spots[i].classList.add('turning'); };
  const isoIn = i => { if (i == 1) return { ...stand(1), b: A0, es: 0, nm: 0 }; const r = spots[i].getBoundingClientRect(), u = Math.min(r.width / 4, r.height / 4.1); return { ...mark, psi: 45, phi: 35.26439, K: u * 1.2247449, x: r.width / 2 + .36 * u, y: r.height / 2 + .72 * u, b: A0, ol: 0 }; };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const i = spots.indexOf(e.target); if (on || TM.calm || i < 1) return;
    if (!e.isIntersecting) { if (e.boundingClientRect.top > 0 && st[i] == 2) st[i] = 0; return; }
    if (!st[i] && !moving && !drag && e.intersectionRatio < .7) { st[i] = 1; take(i); L.removeAttribute('hidden'); draw(isoIn(i)); }
    if (st[i] < 2 && e.intersectionRatio >= .7 && !drag) { if (host != i) take(i); st[i] = 2; move(isoIn(i), i, i == 1 ? 2100 : 1250, i == 1, null, () => settle(i)); }
  }), { threshold: [.02, .1, .2, .3, .4, .5, .6, .7, .8], rootMargin: '0px 0px -58px 0px' });

  /* ---- the hand turns the house; let go near a plane and that plane opens */
  pin.addEventListener('pointerdown', e => {
    const h = e.target.closest('.hit') || (on && cur == 1 && !e.target.closest('a,button,.pan') && vw[1]), i = h ? vw.indexOf(h.closest('.vw')) : -1;
    if (i < 0 || moving || e.button || (on ? cur != i : i != 1) || (!on && TM.calm)) return;
    drag = { x: e.clientX, y: e.clientY, i, go: false, id: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId != drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.go) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.go = true; pin.setPointerCapture(e.pointerId); pin.classList.add('hand'); if (on) vw[cur].classList.remove('land'); else take(1); drag.c = stand(drag.i); L.removeAttribute('hidden');
    }
    now = spin(drag.c, drag.c.psi - dx * (on ? .22 : .4), drag.c.phi + (on ? dy * .22 : 0)); draw(now);
  });
  const drop = e => {
    if (!drag || e.pointerId != drag.id) return;
    const d = drag; drag = null; pin.classList.remove('hand'); if (!d.go) return;
    const c = now, i = c.phi > 62 ? 2 : c.phi < 18 && c.psi < 45 ? 3 : d.i;
    if (!on) move(c, 1, 700, false, null, () => settle(1)); else if (i == cur) turn(i, 700); else go(i);
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  /* ---- first screen: the line between picture and drawing follows the mouse, the finger or the arrow keys */
  const rng = $('.rng', hero), ep = $('.ed', hero);
  hero.addEventListener('pointermove', e => {
    if ((drag && on) || intro || (on && (cur || moving)) || (e.pointerType != 'mouse' && !e.buttons)) return;
    const p = planeX(ep, e); if (p && p.x > A0 - 60 && p.x < A1 + 60 && p.y > -1100 && p.y < 240) { setH(p.x); if (rng) rng.value = Math.round((hx - A0) / (A1 - A0) * 100); }
  });
  if (rng) rng.addEventListener('input', () => setH(mix(A0, A1, rng.value / 100)));
  /* pointing at a need lifts the plane that answers it */
  $$('.lb', hero).forEach(l => { const s = x => () => x ? hero.dataset.h = l.dataset.h : delete hero.dataset.h; l.addEventListener('pointerenter', s(1)); l.addEventListener('pointerleave', s(0)); l.addEventListener('focusin', s(1)); l.addEventListener('focusout', s(0)); });

  /* ---- opening: the pure mark opens into the house, the tower rises at its corner, the scan runs along the facade, its drawing comes back */
  const open = () => {
    let t0 = 0, cut = false; const k = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
    intro = true; hero.classList.remove('land'); if (!on) take(0); L.removeAttribute('hidden');
    const f = t => {
      t0 ||= t; const s = (t - t0) / 1000; if (!intro) return;
      if (cut || s > 3.1) { intro = false; now = null; L.setAttribute('hidden', ''); if (on) land(0); else settle(0); return; }
      now = { ...stand(0), o: ease(k(s, .5, 1.4)), r: out(k(s, .85, 1.75)), sc: mix(A0 - 40, A1, ease(k(s, 1.15, 2.15))), b: s < 2.15 ? A1 : mix(A1, MID, ease(k(s, 2.15, 3.05))), ln: k(s, 1.4, 2), li: k(s, .45, 1) };
      draw(now); raf = requestAnimationFrame(f);
    };
    ['wheel', 'keydown', 'touchmove'].forEach(n => addEventListener(n, () => cut = true, { once: true, passive: true }));
    draw({ ...stand(0), o: 0, r: 0, sc: A0 - 40, b: A1, ln: 0, li: 0 }); raf = requestAnimationFrame(f);
  };

  /* ---- the main facade in full: drawing or picture, size of every window */
  const fac = $('.fac');
  if (fac) {
    const bt = $$('.sw button', fac), fg = $('.pl', fac), wz = $('.wz', fac), box = $('.fb', fac), fp = x => (x - OU) / 8.2; let fx = A0, fr = 0;
    bt.forEach(b => b.addEventListener('click', () => {
      bt.forEach(o => o.setAttribute('aria-pressed', o == b)); const from = fx, to = +b.dataset.b; let t0 = 0; cancelAnimationFrame(fr);
      if (TM.calm) { fx = to; split(fg, fx, A1, fp); return; }
      const f = t => { t0 ||= t; const p = clamp((t - t0) / 900, 0, 1); fx = mix(from, to, ease(p)); split(fg, fx, A1, fp); if (p < 1) fr = requestAnimationFrame(f); }; fr = requestAnimationFrame(f);
    }));
    const pick = r => {
      $$('.wn rect', fac).forEach(o => o.classList.toggle('on', o == r)); const a = r.getBoundingClientRect(), b = box.getBoundingClientRect(), n = s => (r.getAttribute(s) / 100).toFixed(2).replace('.', ',');
      wz.textContent = `${n('width')} × ${n('height')} m`; wz.style.left = clamp((a.left + a.width / 2 - b.left) / b.width * 100, 7, 93) + '%'; wz.style.top = (a.top - b.top - 16) / b.height * 100 + '%';
    };
    $$('.wn rect', fac).forEach(r => { r.addEventListener('pointerenter', () => pick(r)); r.addEventListener('click', () => pick(r)); });
    pick($('.wn .d', fac) || $('.wn rect', fac));
  }

  /* ---- which way: one turning picture on wide screens, five views one under another elsewhere */
  const wide = matchMedia('(min-width:1000px) and (min-height:540px)'), ends = () => $$('[data-end]', pin).forEach(r => r.scrollLeft = wide.matches ? r.scrollWidth : $('.ob:last-child', r).offsetLeft - 26);
  const set = () => {
    const w = wide.matches && !TM.calm; if (w == on && cur != -2) return;
    if (host >= 0) settle(host); on = w; flow.classList.toggle('on', on); cancelAnimationFrame(raf); moving = intro = false; now = null;
    vw.forEach((v, i) => on ? v.removeAttribute('id') : v.id = names[i]); /* the browser must not scroll to a view by itself while they all stand in one place */
    if (on) { io.disconnect(); const h = names.indexOf(location.hash.slice(1)); cur = h >= 0 ? h : place(); if (h > 0) jump(h); show(cur); land(cur); }
    else { cur = -1; vw.forEach(v => v.classList.remove('on', 'land')); L.setAttribute('hidden', ''); spots.forEach(x => io.observe(x)); ends(); }
  };
  cur = -2; setH(MID); set(); wide.addEventListener('change', set);
  if (!TM.calm && scrollY < 40 && cur < 1 && !location.hash) open(); hero.classList.add('ok');
  addEventListener('load', () => setTimeout(() => { if (!on) return ends(); if (moving || intro) return; const h = names.indexOf(location.hash.slice(1)), i = h > 0 ? h : place(); if (h > 0) jump(h); if (i != cur) { cur = i; show(i); } land(i); }, 0));
})();
