/* Shared behaviour of the second series: list of all services, search, demo form. No data leaves the page. */
(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)];
  window.TM = {
    calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
    slow: (n => !!n.saveData || /2g|3g/.test(n.effectiveType || ''))(navigator.connection || {}), /* data saver or a slow line: fewer points */
    phone: matchMedia('(max-width:760px)').matches || matchMedia('(pointer:coarse) and (max-width:1100px)').matches,
    clamp: (v, a, b) => v < a ? a : v > b ? b : v, lerp: (a, b, t) => a + (b - a) * t,
    ease: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    norm: t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
    match(hay, q) { hay = TM.norm(hay); return TM.norm(q).split(/[\s,;]+/).filter(Boolean).every(w => hay.includes(w) || (w.length > 5 && hay.includes(w.slice(0, -2))) || (w.length > 7 && hay.includes(w.slice(0, -3)))); },
    num: (v, d) => v.toFixed(d == null ? 1 : d).replace('.', ',')
  };
  /* Reload and Back return to the same spot, also on pages that set their own height. A tab left in the background may lose its 3D picture (the phone needs
     the memory): then the page opens itself again, at most once a minute and never while something is typed in a form. A canvas with data-own looks after itself. */
  try {
    const S = sessionStorage, K = 'tm-y' + location.pathname, y0 = +S[K], nav = (performance.getEntriesByType('navigation')[0] || {}).type; let held = 0, touched = 0;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { touched = 1; }, { once: true, passive: true, capture: true }));
    if (y0 && !location.hash && (nav === 'reload' || nav === 'back_forward')) addEventListener('load', () => setTimeout(() => { if (!touched && Math.abs(scrollY - y0) > 2) scrollTo({ top: y0, behavior: 'instant' }); }, 60));
    addEventListener('pagehide', () => { if (!held) S[K] = Math.round(scrollY); });
    document.addEventListener('webglcontextlost', e => {
      if (e.target.dataset.own || Date.now() - (S['tm-gl'] || 0) < 6e4) return; S[K] = Math.round(scrollY); held = 1;
      const back = () => { if (document.hidden || $('input:not([type=range]),textarea').some(x => x.value !== x.defaultValue)) return; S['tm-gl'] = Date.now(); location.reload(); };
      document.addEventListener('visibilitychange', back); setTimeout(back, 400);
    }, true);
  } catch (e) { }
  /* Search that understands a whole question: "ar grindys lygios", "kiek kainuoja namo brėžiniai". Small words are left out, Lithuanian endings are cut,
     a word has to match the beginning of a word. Returns one number per service: 0 = hide, bigger = better. */
  const STOP = new Set('ar arba kiek kaip kur kas ka ko kam kada koks kokia man mum mums jus jusu musu mano as mes yra buti reikia reiketu reikalinga reikalingas reikalingi noriu norime norim noreciau galite galima gal ir su uz prie is i ant nuo iki del apie be per tik kaina kainos kainu kainuoja kainuotu kainuos paslauga paslaugos turite turime turi jei kad'.split(' '));
  const stem = w => { if (w.length < 4 || /\d/.test(w)) return w; const s = w.replace(/(uoti|uoja|uojame|uojate|yti|oti|eti|iuose|uose|iams|iais|iomis|omis|emis|ams|ais|oms|ems|imas|imai|imo|imu|iai|ias|ios|ius|iui|iu|ia|io|as|is|ys|us|es|os|ai|ei|ui|ju|a|e|i|o|u|y|s)$/, ''); return s.length > 2 ? s : w.slice(0, 3); };
  const read = (t, soft) => ' ' + (soft ? TM.norm(t) : (t || '').toLowerCase().normalize('NFC')).split(/[^a-z0-9ąčęėįšųūž]+/).filter(Boolean).join(' ');
  TM.find = (q, hay, names) => {
    const ws = read(q).trim().split(' ').map(w => [w, TM.norm(w)]).filter(w => w[0] && !STOP.has(w[1])).map(w => { const n = stem(w[1]).length; return [w[0].slice(0, n), w[1].slice(0, n)]; });
    if (!ws.length) return hay.map(() => 1);
    const run = (soft, pre) => { const H = hay.map(t => read(t, soft)), N = (names || []).map(t => read(t, soft)); return H.map((h, i) => { let n = 0, k = 0; ws.forEach(w => { if (h.includes(pre + w[+soft])) { n++; if (N[i] && N[i].includes(pre + w[+soft])) k++; } }); return n && n * 100 + k * 10; }); };
    const top = r => Math.floor(Math.max(...r) / 100); let r = run(false, ' '); /* typed letters first, then without accents, then anywhere inside a word */
    if (top(r) < ws.length) r = run(true, ' '); if (!top(r) && ws.some(w => w[1].length > 3)) r = run(true, '');
    const best = top(r); return r.map(v => Math.floor(v / 100) < best ? 0 : v);
  };
  const dlg = document.getElementById('visos'), kn = document.getElementById('kaina-d');
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-all]'); if (a && dlg && dlg.showModal) { e.preventDefault(); dlg.showModal(); if (!TM.phone) document.getElementById('visos-q').focus(); }
    const k = e.target.closest('[data-kaina]'); if (k && kn && kn.showModal) { e.preventDefault(); if (dlg.open) dlg.close(); kn.showModal(); kn.scrollTop = 0; }
    if (e.target.closest('[data-close]') || e.target === dlg || e.target === kn) { dlg.open && dlg.close(); kn && kn.open && kn.close(); }
  });
  const NAME = {}; if (dlg) $('[data-list] [data-q]', dlg).forEach(e => { const a = e.querySelector('a[href]'), b = e.querySelector('b'); if (a && b) NAME[a.getAttribute('href')] = b.textContent; });
  if (dlg) $('.all-n a[href]', dlg).forEach(a => { const h = a.getAttribute('href'); if (NAME[h]) NAME[h] += ' ' + a.textContent; }); /* what clients ask for most points to its service */
  const link = e => e.querySelector('a[href]');
  $('[data-find]').forEach(inp => {
    const dl = inp.closest('dialog'), root = dl || inp.closest('main') || document, list = root.querySelector('[data-list]'), items = $('[data-list] [data-q]', root), groups = $('[data-list] [data-group]', root), none = root.querySelector('[data-none]'),
      ix = $('[data-ix]', root), ixg = $('[data-ixg]', root), hay = items.map(e => e.dataset.q), names = items.map(e => { const a = link(e); return a && NAME[a.getAttribute('href')] || ''; }), cnt = !dl && inp.parentNode.querySelector('output,.cnt'), box = document.createElement('p');
    /* a question about money gets the answer first, then the number of services found */
    box.className = 'all-r'; box.setAttribute('aria-live', 'polite'); if (dl) inp.closest('.all-find').after(box); else inp.parentNode.append(box);
    /* rows keep their place after the last fixed neighbour; the row whose name was typed comes first */
    const sets = els => { const m = new Map(); els.forEach((e, i) => m.set(e.parentNode, [...(m.get(e.parentNode) || []), i])); return [...m].map(([p, a]) => ({ p, a, now: a.join(), end: els[a[a.length - 1]].nextSibling })); };
    const inRows = sets(items), inGroups = list && !list.hasAttribute('data-fixed') ? sets(groups) : [];
    const sort = (S, els, v) => S.forEach(s => { const o = [...s.a].sort((x, y) => v[y] - v[x] || x - y); if (o.join() === s.now) return; s.now = o.join(); o.forEach(i => s.p.insertBefore(els[i], s.end)); });
    const run = () => {
      const q = inp.value.trim(), r = q ? TM.find(q, hay, names) : hay.map(() => 0); let n = 0;
      items.forEach((li, i) => { const ok = !q || !!r[i]; li.hidden = !ok; n += ok; });
      groups.forEach(g => { g.hidden = !g.querySelector('[data-q]:not([hidden])'); }); if (none) none.hidden = n > 0;
      ix.forEach((e, i) => { e.hidden = !!items[i] && items[i].hidden; }); ixg.forEach(g => { g.hidden = !g.querySelector('[data-ix]:not([hidden])'); }); /* an index of names above the list */
      sort(inRows, items, r); sort(inGroups, groups, groups.map(g => Math.max(0, ...items.map((e, i) => g.contains(e) ? r[i] : 0))));
      box.innerHTML = !q ? '' : (/(^| )(kain|moke)/.test(TM.norm(q)) && !root.querySelector('[data-price],.mon') ? '<a href="kainos.html" data-kaina><b>Kiek kainuoja?</b> Nuo ko priklauso kaina</a>' : '') + (n && !cnt ? `<span>Rasta: ${n}</span>` : '');
    };
    inp.addEventListener('input', run);
    inp.addEventListener('keydown', e => { /* Enter: the phone hides its keyboard and shows the list, a computer opens the first answer */
      if (e.key !== 'Enter' || e.defaultPrevented || !inp.value.trim()) return; e.preventDefault();
      if (TM.phone) return inp.blur();
      const m = box.querySelector('a'), f = $('[data-list] [data-q]:not([hidden])', root)[0]; if (m && new Set(items.map(x => x.hidden)).size === 1) m.click(); else if (f && link(f)) link(f).click();
    });
  });
  TM.pick = (slug, text) => $('[data-form]').forEach(f => { if (slug != null) f.elements.paslauga.value = slug; if (text && f.elements.zinute) f.elements.zinute.value = text; });
  const want = new URLSearchParams(location.search).get('paslauga'); if (want) TM.pick(want);
  $('[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const c = f.elements.kontaktas, v = c.value.trim(), ok = /@.+\./.test(v) || v.replace(/\D/g, '').length >= 8, err = c.parentNode.querySelector('.err');
    err.hidden = ok; c.setAttribute('aria-invalid', !ok); if (!ok) { c.focus(); return; } f.querySelector('.ok').hidden = false; f.querySelector('.btn').disabled = true;
  }));
})();
