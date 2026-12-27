/* 37 Terra ir Modus */
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = TM.clamp;
  const hd = $('.hd'), tw = $('.hb.tw'), z = $('.hz');
  let line = null;                                                       // the horizon of the first screen, measured from the top of its stage
  /* the line between white and navy runs through the header as well */
  let segs = [];
  const measure = () => { segs = $$('main .a, main .b, footer.b').filter(e => !e.closest('.hz') && !e.parentElement.closest('.a,.b')).map(e => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY, e.classList.contains('b')]; }); };
  const cut = () => {
    const h = hd.getBoundingClientRect(), y0 = h.top, y1 = h.bottom; let a = 0, b = 0, S = segs.map(s => [s[0] - scrollY, s[1] - scrollY, s[2]]);
    if (z) { const t = line.st.getBoundingClientRect(), e = z.getBoundingClientRect().bottom, l = t.top + line.H; S = [[-1e5, l, false], [Math.min(l, e), e, true], ...S]; }
    let f = null, u = null; for (const s of S) if (s[2]) { const p = Math.max(y0, s[0]), q = Math.min(y1, s[1]); if (q > p) { f = f == null ? p : Math.min(f, p); u = u == null ? q : Math.max(u, q); } }
    tw.style.clipPath = f == null ? 'inset(100% 0 0 0)' : `inset(${(f - y0).toFixed(1)}px 0 ${(y1 - u).toFixed(1)}px 0)`;
  };
  if (z) {
    const st = $('.st', z), gr = $('.gr', z), inp = $('input', gr), wide = matchMedia('(min-width:1000px)'), full = matchMedia('(min-width:600px)'), BX = JSON.parse(z.dataset.box), blds = $$('.bld', z), s0 = $('.bld.s', z), r0 = $('.bld.r', z);
    let H0 = 0, SH = 0, hu = 0, up = 0, safe = 0, run = 0, foll = 0, hold = false;
    line = { st, H: 0 };
    const put = h => { line.H = h; z.style.setProperty('--H', h.toFixed(1) + 'px'); inp.value = clamp(100 * (1 - h / SH), 0, 100); cut(); };
    /* where the line belongs at this scroll position; it never rests across the headline */
    const clear = h => h < safe ? up : h;
    const goal = () => {
      if (TM.calm) return hu;
      const s = scrollY - (z.offsetTop - hd.offsetHeight);
      if (wide.matches) { const T = z.offsetHeight - st.offsetHeight, p = clamp(s / (T * .86), 0, 1); return clear(hu + (up - hu) * TM.ease(p)); }
      return Math.max(up, hu - Math.max(0, s) * .9);
    };
    const size = () => { const k = H0 ? hu / H0 : 1; H0 = r0.offsetTop; SH = st.offsetHeight; hu = H0 * k; up = -hd.offsetHeight - 2; const t = $('.w-t', z); safe = t.offsetTop + t.offsetHeight + 6; measure(); if (!run) put(goal()); };
    const move = (to, ms, ease, then) => { cancelAnimationFrame(run); const a = line.H, t0 = performance.now(); const f = t => { const p = clamp((t - t0) / ms, 0, 1); put(a + (to() - a) * ease(p)); if (p < 1) run = requestAnimationFrame(f); else { run = 0; then && then(); } }; run = requestAnimationFrame(f); };
    const follow = () => { cancelAnimationFrame(foll); const f = () => { const g = goal(), d = g - line.H; if (Math.abs(d) < .6) { foll = 0; return put(g); } put(line.H + d * .22); foll = requestAnimationFrame(f); }; foll = requestAnimationFrame(f); };
    addEventListener('scroll', () => { if (!run && !hold) { if (!foll) follow(); } else cut(); }, { passive: true });
    new ResizeObserver(size).observe(document.body); size();
    /* opening: everything is a drawing, then the line falls to the ground and comes to rest like water */
    if (!TM.calm && scrollY < 40) { put(up); z.classList.add('on'); setTimeout(() => { if (!hold) move(goal, 1900, p => 1 - Math.exp(-5.2 * p) * Math.cos(9.5 * p) * (1 - p)); }, 500); } else z.classList.add('on');
    /* pull it */
    let y0 = 0, h0 = 0;
    gr.addEventListener('pointerdown', e => { hold = true; cancelAnimationFrame(run); cancelAnimationFrame(foll); run = foll = 0; y0 = e.clientY; h0 = clamp(line.H, 2, SH - 2); gr.setPointerCapture(e.pointerId); st.classList.add('pull'); e.preventDefault(); inp.focus({ preventScroll: true }); });
    gr.addEventListener('pointermove', e => { if (hold) put(clamp(h0 + e.clientY - y0, 0, SH - 4)); });
    const rest = () => { hu = line.H < safe ? (line.H < safe * .6 ? up : safe + 8) : line.H; follow(); };
    const drop = () => { if (!hold) return; hold = false; st.classList.remove('pull'); rest(); };
    gr.addEventListener('pointerup', drop); gr.addEventListener('pointercancel', drop);
    inp.addEventListener('input', () => { cancelAnimationFrame(run); cancelAnimationFrame(foll); run = foll = 0; put(SH * (1 - inp.value / 100)); hu = line.H; }); inp.addEventListener('change', rest);
    /* any window under the pointer shows its size, in the building and in its reflection */
    const show = e => {
      const a = s0.getBoundingClientRect(), x = (e.clientX - a.left) / a.width; let y = (e.clientY - a.top) / a.height; if (y > 1) y = 2 - y;
      const b = BX[full.matches ? 0 : 1].find(b => x > b[0] - .008 && x < b[2] + .008 && y > b[1] - .02 && y < b[3] + .02);
      st.classList.toggle('hit', !!b); if (!b) return;
      blds.forEach(k => { const m = k.classList.contains('r'), w = $('.wr', k).style, l = $('.wl', k), t = m ? 1 - b[3] : b[1]; w.left = b[0] * 100 + '%'; w.width = (b[2] - b[0]) * 100 + '%'; w.top = t * 100 + '%'; w.height = (b[3] - b[1]) * 100 + '%'; l.textContent = b[4]; l.style.left = clamp((b[0] + b[2]) * 50, 9, 91) + '%'; l.style.top = `calc(${(m ? 1 - b[1] : b[3]) * 100}% + 7px)`; });
    };
    st.addEventListener('pointermove', e => { if (!hold && e.target.closest('.bld')) show(e); else st.classList.remove('hit'); }); st.addEventListener('pointerleave', () => st.classList.remove('hit')); st.addEventListener('click', e => { if (e.target.closest('.bld')) show(e); });
  } else { new ResizeObserver(() => { measure(); cut(); }).observe(document.body); addEventListener('scroll', cut, { passive: true }); }
  /* Terra | Modus: the page is turned over, a line sweeps across it */
  $$('[data-turn]').forEach(b => b.addEventListener('click', () => {
    const on = () => { const m = root.classList.toggle('modus'); try { m ? sessionStorage.tm37 = 1 : sessionStorage.removeItem('tm37'); } catch (e) { } measure(); cut(); };
    if (TM.calm || !document.startViewTransition) return on();
    root.classList.add('turning'); document.startViewTransition(on).finished.finally(() => root.classList.remove('turning'));
  }));
  /* a service under the pointer lifts the line in the picture of its thing */
  const small = (k, s) => `../duom/d37/${k}-${s}${k === 'm' && s === 'pastatu-breziniai' ? '.svg' : '-s.webp'}`;
  $$('.l5').forEach(l => {
    const top = $$('.kt .k5')[l.classList.contains('oM') ? 1 : 0].children, k = l.classList.contains('oM') ? 't' : 'm';
    $$('a[data-s]', l).forEach(a => { const f = $('.lf', top[a.closest('section').dataset.col]), on = () => { f.style.backgroundImage = `url(${small(k, a.dataset.s)})`; f.classList.add('on'); }, off = () => f.classList.remove('on'); a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(); }); a.addEventListener('pointerleave', off); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) on(); }); a.addEventListener('blur', off); });
    /* phone: the five things are the switch, the chosen one rises */
    const pick = i => { [...top].forEach((t, j) => { const a = t.firstElementChild; j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); $$('section', l).forEach((s, j) => s.classList.toggle('on', j === i)); };
    [...top].forEach((t, i) => t.firstElementChild.addEventListener('click', e => { if (innerWidth < 1000) { e.preventDefault(); pick(i); measure(); } })); pick(0);
  });
  /* the big pair of a page: the line is lifted and the whole result appears */
  $$('.hn').forEach(h => {
    const sv = h.closest('.sv'), inp = $('input', h), up = $('.du.u', sv); let on = false, y0 = 0, l0 = 0, l = 0, run = 0;
    const put = v => { l = clamp(v, 0, up.offsetHeight); sv.style.setProperty('--lift', l.toFixed(1) + 'px'); sv.style.setProperty('--hu', up.offsetHeight + 'px'); inp.value = 100 * l / up.offsetHeight; };
    h.addEventListener('pointerdown', e => { on = true; cancelAnimationFrame(run); y0 = e.clientY; l0 = l; h.setPointerCapture(e.pointerId); inp.focus({ preventScroll: true }); e.preventDefault(); });
    h.addEventListener('pointermove', e => { if (on) put(l0 + y0 - e.clientY); }); ['pointerup', 'pointercancel'].forEach(n => h.addEventListener(n, () => { on = false; }));
    inp.addEventListener('input', () => { cancelAnimationFrame(run); put(inp.value / 100 * up.offsetHeight); });
    if (!TM.calm) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const m = up.offsetHeight * .55, t0 = performance.now(), f = t => { const p = clamp((t - t0) / 1300, 0, 1); put(m * (1 - TM.ease(p))); if (p < 1) run = requestAnimationFrame(f); }; put(m); run = requestAnimationFrame(f); }, { threshold: 1 }).observe(h);
  });
  /* exact twins: the line is pulled through one picture */
  $$('.wp').forEach(w => {
    const inp = $('input', w), h = $('i', w); let on = false, run = 0;
    const put = y => { y = clamp(y, 0, 100); w.style.setProperty('--y', y.toFixed(2) + '%'); inp.value = 100 - y; }, at = e => { const r = w.getBoundingClientRect(); put(100 * (e.clientY - r.top) / r.height); };
    w.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target !== h) return; on = true; cancelAnimationFrame(run); w.setPointerCapture(e.pointerId); at(e); inp.focus({ preventScroll: true }); e.preventDefault(); });
    w.addEventListener('pointermove', e => { if (on) at(e); }); ['pointerup', 'pointercancel'].forEach(n => w.addEventListener(n, () => { on = false; }));
    w.addEventListener('click', e => { if (e.pointerType === 'touch' && e.target !== h) at(e); });
    inp.addEventListener('input', () => { cancelAnimationFrame(run); put(100 - inp.value); });
    if (!TM.calm) { put(100); new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(), f = t => { const p = clamp((t - t0 - 250) / 1500, 0, 1); put(100 - 50 * TM.ease(p)); if (p < 1) run = requestAnimationFrame(f); }; run = requestAnimationFrame(f); }, { threshold: .55 }).observe(w); }
  });
  /* the list of all services: the same five things on the line; in „Modus“ the same five results */
  const V = JSON.parse(document.getElementById('v37').textContent), L = $('#visos .all-list');
  if (L) {
    const li = {}; $$('[data-q]', L).forEach(e => li[e.querySelector('a').getAttribute('href').replace('.html', '')] = e);
    V.forEach((G, g) => G.forEach(([n, p, s], i) => { s.split(' ').forEach((x, j) => { li[x].style.setProperty(g ? '--c2' : '--c', i + 1); li[x].style.setProperty(g ? '--o2' : '--o', j + 1); li[x].style.setProperty(g ? '--p2' : '--p', i * 10 + j + 1); }); const h = document.createElement('p'); h.className = 'gh ' + (g ? 'h2m' : 'h2t') + (i === 4 ? ' e' : i ? '' : ' f'); h.style.setProperty('--c', i + 1); h.style.setProperty('--p', i * 10); h.innerHTML = `<b>${n}</b><img src="${small(g ? 'm' : 't', p)}" width="360" height="240" alt="" loading="lazy">`; L.append(h); }));
  }
  /* two sortings of one list on the page of all services: count only what is seen */
  $$('main [data-find]').forEach(q => q.addEventListener('input', () => { const c = $('.all-r span', q.parentNode); if (c) c.textContent = 'Rasta: ' + $$('main [data-list] [data-q]:not([hidden])').filter(e => e.offsetParent).length; measure(); cut(); }));
  const mn = $('details.mn'), m2 = $('.tw .mn'); if (mn) { m2.addEventListener('click', () => mn.open = !mn.open); addEventListener('click', e => { if (!e.target.closest('.mn')) mn.open = false; }); addEventListener('keydown', e => { if (e.key === 'Escape') mn.open = false; }); }
})();
