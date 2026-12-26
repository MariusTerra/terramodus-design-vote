/* 34 Trys plokštumos. One camera without perspective turns the building: every plane is one exact matrix, so lines stay sharp at every angle. */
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
/* ---- a picture on its box: one press turns it flat, one more puts it back */
document.addEventListener('click', e => { const b = e.target.closest('.cube button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') != 'true'); });
/* ---- who for: a bay of the building lights up and shows its questions */
(() => {
  const a = [...document.querySelectorAll('[data-bays] .bays a')], q = document.querySelectorAll('.qs'), f = document.querySelectorAll('.by'); if (!a.length) return;
  const set = i => { a.forEach((x, j) => x.classList.toggle('on', i == j)); q.forEach((x, j) => x.classList.toggle('on', i == j)); f.forEach((x, j) => x.classList.toggle('on', i == j)); };
  a.forEach((x, i) => ['pointerenter', 'focus'].forEach(n => x.addEventListener(n, () => set(i)))); set(0);
})();
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E1 = 1537, XF = 4632, XP = 1920, YP = 1587, Y0 = 159, MID = 2290, RAD = Math.PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
  const flow = $('.flow');
  if (!flow) return;
  const pin = $('.pin', flow), vw = $$('.vw', pin), words = $$('.words a', pin), wn = $('.words', pin), L = $('.live', pin), hero = vw[0];
  const names = vw.map(v => v.id), last = vw.length - 1;

  /* ---- the front: x = place where the scan turns into the drawing (cm from the left end), r = how far the scan has come */
  const split = (g, x, r = XF) => {
    const a = $('.ca', g), b = $('.cb', g);
    a.setAttribute('width', Math.max(0, Math.min(x, r) + 60)); b.setAttribute('x', x); b.setAttribute('width', Math.max(0, XF - x + 90));
  };
  const hf = $('.t-front', hero), ed = $('.ed .m', hero); let hx = MID;
  const setH = x => { hx = clamp(x, 0, XF); split(hf, hx); ed.setAttribute('transform', `translate(${hx.toFixed(1)} 0)`); };
  const planeX = (g, e) => { const m = g.getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return p; };

  /* ---- live picture */
  const lg = { leg: $('.t-leg', L), top: $('.t-top', L), end: $('.t-end', L), front: $('.t-front', L) };
  const lt = { leg: $('g', lg.leg), top: $('g', lg.top), end: $('g', lg.end), front: $('g', lg.front) };
  const tri = $('polygon', lg.leg), lr = $('.f', lg.leg), lc = $('clipPath rect', lg.leg), lp = $('.l', lg.leg), sheet = $('rect', lg.top), grad = $('#tl', L), es = $('.es', L);
  const put = (el, m) => el.setAttribute('transform', `matrix(${m.map(x => x.toFixed(5)).join()})`);
  const draw = c => {
    const cp = Math.cos(c.psi * RAD), sp = Math.sin(c.psi * RAD), cf = Math.cos(c.phi * RAD), sf = Math.sin(c.phi * RAD), k = c.K / E1, ay = sp * sf, cy = -cp * sf, X = c.x, Y = c.y;
    const vis = (g, o) => { g.style.display = o < .01 ? 'none' : ''; g.style.opacity = o; };
    vis(lg.top, clamp(sf / .1, 0, 1)); vis(lg.front, clamp(cf / .12, 0, 1) * c.of); vis(lg.end, clamp(sp / .1, 0, 1) * clamp(cf / .12, 0, 1)); vis(lg.leg, c.ol);
    put(lt.top, [cp * k, ay * k, -sp * k, -cy * k, X + (-XP * cp + YP * sp) * k, Y + (-XP * ay + YP * cy) * k]);
    put(lt.front, [cp * k, ay * k, 0, cf * k, X - XF * cp * k, Y + (-XF * ay - Y0 * cf) * k]);
    put(lt.end, [sp * k, cy * k, 0, cf * k, X, Y - Y0 * cf * k]);
    put(lt.leg, [cp * k, ay * k, 0, cf * k, X, Y]);
    const s = c.sheet, q = c.leg, R = (el, a, b, w, h) => { el.setAttribute('x', a); el.setAttribute('y', b); el.setAttribute('width', w); el.setAttribute('height', h); };
    R(sheet, XP + s[0] * E1, YP - s[3] * E1, (s[1] - s[0]) * E1, (s[3] - s[2]) * E1);
    for (const e of [lr, lc]) R(e, q[0] * E1, q[2] * E1, (q[1] - q[0]) * E1, (q[3] - q[2]) * E1);
    lp.setAttribute('d', `M${q[0] * E1} ${2 * E1}H${q[1] * E1}`);
    /* the point of the leg is the ground in front of the building */
    const P = (a, d, v) => `${X + (a * cp + d * sp) * c.K},${Y + (a * ay + d * cy + v * cf) * c.K}`;
    tri.setAttribute('points', `${P(-1, 0, 2)} ${P(0, 0, 2)} ${P(0, -1, 2)}`); tri.style.opacity = c.tri;
    /* colour of the bar: a straight run in the plane, given as g = a*x + c*y + d */
    const [ga, gc, g0] = c.g, n = (ga * ga + gc * gc) * E1, pa = -g0 * ga / (ga * ga + gc * gc), pc = -g0 * gc / (ga * ga + gc * gc);
    grad.setAttribute('x1', XP + pa * E1); grad.setAttribute('y1', YP - pc * E1); grad.setAttribute('x2', XP + (pa + ga / (ga * ga + gc * gc)) * E1); grad.setAttribute('y2', YP - (pc + gc / (ga * ga + gc * gc)) * E1);
    split(lg.front, c.b); es.removeAttribute('hidden'); es.style.opacity = c.es;
  };

  /* ---- where a finished view stands: read from its own drawing on the page, measured from the box the live picture is in */
  const mark = { sheet: [-3, 0, 0, 1], leg: [-1, 0, 1, 2], g: [1 / 3 / .67, 1 / 6 / .67, (1 - 1 / 12 - .33) / .67], of: 1, ol: 1, tri: 1, es: 0, b: MID };
  let on = false, cur = -1, now = null, raf = 0, moving = false, drag = null, host = -1;
  const stand = i => {
    const v = vw[i], s = $('.pl', v), m = s.getScreenCTM(), r = L.parentElement.getBoundingClientRect(), [psi, phi] = s.dataset.v.split(',').map(Number), W = r.width, H = r.height;
    /* a browser draws a picture from whole pixels, so its corner moves by a fraction of one: follow it, or the picture jumps when it lands */
    const q = s.getBoundingClientRect(), d = devicePixelRatio || 1, sn = x => Math.round(x * d) / d;
    const c = { ...mark, psi, phi, K: m.a * s.dataset.k, x: m.e - r.left + sn(q.left) - q.left, y: m.f - r.top + sn(q.top) - q.top, b: 0 };
    if (i == 0) c.b = hx;
    if (i == 1) { c.b = XF; c.es = 1; }
    if (i == 2) { const a = on ? .3 : .1, w = W * .7; c.sheet = [Math.min(-3, -c.x / c.K), Math.max(0, (W - c.x) / c.K), Math.min(0, (c.y - H) / c.K), Math.max(1, c.y / c.K)]; c.g = [c.K / w, 0, (c.x - a * W) / w]; c.ol = 0; }
    if (i == 3) { c.b = +$('[aria-pressed=true]', v).dataset.b; c.ol = 0; }
    if (i == 4) { c.leg = [Math.min(-1, -c.x / c.K), Math.max(0, (W - c.x) / c.K), Math.min(1, -c.y / c.K), Math.max(2, (H - c.y) / c.K)]; c.of = 0; c.tri = 0; }
    return c;
  };
  const blend = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((x, i) => mix(x, b[k][i], t)) : k == 'K' ? Math.exp(mix(Math.log(a.K), Math.log(b.K), t)) : mix(a[k], b[k], t); return o; };
  /* turn about the middle of the building, not about its corner */
  const at = (c, q) => { const cp = Math.cos(c.psi * RAD), sp = Math.sin(c.psi * RAD), sf = Math.sin(c.phi * RAD), cf = Math.cos(c.phi * RAD); return [(q[0] * cp + q[1] * sp) * c.K, (q[0] * sp * sf - q[1] * cp * sf + q[2] * cf) * c.K]; };
  const spin = (c, psi, phi) => { const n = { ...c, psi: clamp(psi, 0, 90), phi: clamp(phi, 0, 90) }, m = [-1.5, .5, .5], A = at(c, m), Z = at(n, m); n.x += A[0] - Z[0]; n.y += A[1] - Z[1]; return n; };
  /* one movement: from any position to the finished view i; swing = the building shows its sides on the way */
  const move = (from, i, ms, swing, half, done) => {
    let t0 = 0, h = false; moving = true; cancelAnimationFrame(raf); L.removeAttribute('hidden'); now = from; draw(from);
    const f = t => {
      t0 ||= t; const p = clamp((t - t0) / ms, 0, 1);
      now = blend(from, stand(i), ease(swing ? clamp(p * 1.5, 0, 1) : p)); if (swing) { const a = Math.sin(p * Math.PI * 2) * Math.sin(p * Math.PI); now = spin(now, now.psi + 34 * a, now.phi - 9 * Math.abs(a)); }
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

  /* ---- phones: a plane comes into sight as part of the mark and turns flat when it is in front of you */
  const spots = vw.map(v => $('.spot', v)), st = vw.map(() => 0);
  const settle = i => { spots[i].classList.remove('turning'); host = -1; pin.append(L); L.setAttribute('hidden', ''); };
  const take = i => { if (host >= 0 && host != i) { cancelAnimationFrame(raf); moving = false; now = null; st[host] = 2; settle(host); } host = i; spots[i].append(L); spots[i].classList.add('turning'); };
  const isoIn = i => { if (i == 1) return { ...stand(1), b: 0, es: 0 }; const r = spots[i].getBoundingClientRect(), u = Math.min(r.width / 3.9, r.height / 3.3); return { ...mark, psi: 45, phi: 35.26439, K: u * 1.2247449, x: r.width / 2 + .87 * u, y: r.height / 2 + .5 * u, b: 0 }; };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const i = spots.indexOf(e.target); if (on || TM.calm || i < 1) return;
    if (!e.isIntersecting) { if (e.boundingClientRect.top > 0 && st[i] == 2) st[i] = 0; return; }
    if (!st[i] && !moving && !drag && e.intersectionRatio < .7) { st[i] = 1; take(i); L.removeAttribute('hidden'); draw(isoIn(i)); }
    if (st[i] < 2 && e.intersectionRatio >= .7 && !drag) { if (host != i) take(i); st[i] = 2; move(isoIn(i), i, i == 1 ? 2100 : 1250, i == 1, null, () => settle(i)); }
  }), { threshold: [.02, .1, .2, .3, .4, .5, .6, .7, .8], rootMargin: '0px 0px -58px 0px' });

  /* ---- the hand turns the building; let go near a plane and that plane opens */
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

  /* ---- first screen: the line between scan and drawing follows the mouse, the finger or the arrow keys */
  const rng = $('.rng', hero), hs = $('.pl', hero);
  hero.addEventListener('pointermove', e => {
    if ((drag && on) || intro || (on && (cur || moving)) || (e.pointerType != 'mouse' && !e.buttons)) return;
    const p = planeX($('g', hf), e); if (p && p.x > -40 && p.x < XF + 40 && p.y > 100 && p.y < 1900) { setH(p.x); if (rng) rng.value = Math.round(hx / XF * 100); }
  });
  if (rng) rng.addEventListener('input', () => setH(rng.value / 100 * XF));
  /* pointing at a need lifts the plane that answers it */
  $$('.lb', hero).forEach(l => { const s = x => () => x ? hero.dataset.h = l.dataset.h : delete hero.dataset.h; l.addEventListener('pointerenter', s(1)); l.addEventListener('pointerleave', s(0)); l.addEventListener('focusin', s(1)); l.addEventListener('focusout', s(0)); });

  /* ---- opening: the pure mark, the scan runs along the front, its drawing comes back */
  let intro = false;
  const open = () => {
    intro = true; hero.classList.add('in0'); split(hf, XF, -60); ed.setAttribute('transform', 'translate(-60 0)'); hero.classList.add('ok');
    let t0 = 0; const f = t => {
      t0 ||= t; const s = (t - t0) / 1000, a = clamp((s - .55) / 1.05, 0, 1), b = clamp((s - 1.75) / 1.05, 0, 1), r = mix(-60, XF, ease(a)), x = mix(XF, MID, ease(b));
      hero.classList.toggle('in1', s > .55); hero.classList.toggle('in2', s > 1.9);
      split(hf, x, r); ed.setAttribute('transform', `translate(${(b ? x : r).toFixed(1)} 0)`);
      if (b < 1 && !cut) return requestAnimationFrame(f);
      intro = false; hero.classList.remove('in0', 'in1', 'in2'); setH(MID);
    }; let cut = false; ['wheel', 'keydown', 'touchmove'].forEach(n => addEventListener(n, () => cut = true, { once: true, passive: true }));
    requestAnimationFrame(f);
  };

  /* ---- the front in full: drawing or scan, size of every window */
  const fac = $('.fac');
  if (fac) {
    const bt = $$('.sw button', fac), fg = $('.t-front', fac), wz = $('.wz', fac), box = $('.fb', fac); let fx = 0, fr = 0;
    bt.forEach(b => b.addEventListener('click', () => {
      bt.forEach(o => o.setAttribute('aria-pressed', o == b)); const from = fx, to = +b.dataset.b; let t0 = 0; cancelAnimationFrame(fr);
      if (TM.calm) { fx = to; split(fg, fx); return; }
      const f = t => { t0 ||= t; const p = clamp((t - t0) / 900, 0, 1); fx = mix(from, to, ease(p)); split(fg, fx); if (p < 1) fr = requestAnimationFrame(f); }; fr = requestAnimationFrame(f);
    }));
    const pick = r => {
      $$('.wn rect', fac).forEach(o => o.classList.toggle('on', o == r)); const a = r.getBoundingClientRect(), b = box.getBoundingClientRect(), n = s => (r.getAttribute(s) / 100).toFixed(2).replace('.', ',');
      wz.textContent = `${n('width')} × ${n('height')} m`; wz.style.left = clamp((a.left + a.width / 2 - b.left) / b.width * 100, 7, 93) + '%'; wz.style.top = (a.top - b.top - 16) / b.height * 100 + '%';
    };
    $$('.wn rect', fac).forEach(r => { r.addEventListener('pointerenter', () => pick(r)); r.addEventListener('click', () => pick(r)); });
    pick($$('.wn rect', fac)[+fac.dataset.w || 12]);
  }

  /* ---- which way: one turning picture on wide screens, five views one under another elsewhere */
  const wide = matchMedia('(min-width:1000px) and (min-height:540px)'), ends = () => $$('[data-end]', pin).forEach(r => r.scrollLeft = wide.matches ? r.scrollWidth : $('.ob:last-child', r).offsetLeft - 26);
  const set = () => {
    const w = wide.matches && !TM.calm; if (w == on && cur != -2) return;
    if (host >= 0) settle(host); on = w; flow.classList.toggle('on', on); cancelAnimationFrame(raf); moving = false; now = null;
    vw.forEach((v, i) => on ? v.removeAttribute('id') : v.id = names[i]); /* the browser must not scroll to a view by itself while they all stand in one place */
    if (on) { io.disconnect(); const h = names.indexOf(location.hash.slice(1)); cur = h >= 0 ? h : place(); if (h > 0) jump(h); show(cur); land(cur); }
    else { cur = -1; vw.forEach(v => v.classList.remove('on', 'land')); L.setAttribute('hidden', ''); spots.forEach(x => io.observe(x)); ends(); }
  };
  cur = -2; setH(MID); set(); wide.addEventListener('change', set);
  if (!TM.calm && scrollY < 40 && cur < 1 && !location.hash) open(); else hero.classList.add('ok');
  addEventListener('load', () => setTimeout(() => { if (!on) return ends(); if (moving) return; const h = names.indexOf(location.hash.slice(1)), i = h > 0 ? h : place(); if (h > 0) jump(h); if (i != cur) { cur = i; show(i); } land(i); }, 0));
})();
