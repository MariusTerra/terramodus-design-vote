(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)], one = (s, r = document) => r.querySelector(s), { calm, clamp } = TM;
  document.documentElement.classList.add('js');

  /* header becomes white and lower after the first scroll */
  const hd = one('.hd'); if (hd) { const f = () => hd.classList.toggle('up', scrollY > 40); addEventListener('scroll', f, { passive: true }); f(); }

  /* 1. the live panel: the mint line on top is the handle. --v = position in steps, --f = 0…1; everything else is CSS */
  $('[data-live]').forEach(el => {
    const r = one('input[type=range]', el), out = one('output', el), n = +r.max, names = $('.hl li b', el).map(x => x.textContent), _ = el.dataset.live === 'spl' && names.reverse(), sets = $('[data-s]', el), lvl = one('.lvl b', el), free = el.dataset.free, gs = one('.gs', el), D = el.dataset.d ? JSON.parse(el.dataset.d) : null;
    let v = +r.value, goal = v, raf = 0, t0 = 0, cur = -1;
    const lis = $('.hl li', el); let step = 1, near = lis.map(() => 0); const size = () => { const k = one('.kn1', el).offsetWidth; step = (el.clientWidth - k) / n; near = lis.map(q => free && free !== 'nav' ? 0 : k / 2 + one('b', q).offsetWidth / 2 + 6); }; size(); addEventListener('resize', () => { size(); show(v); });
    const show = x => {
      v = x; el.style.setProperty('--v', x.toFixed(4)); el.style.setProperty('--f', (x / n).toFixed(4));
      if (el.dataset.free !== 'Traukite') lis.forEach((q, i) => q.classList.toggle('on', Math.abs(x - i) * step < near[i])); /* a name under the handle is told by the handle */
      const s = Math.round(x); if (s !== cur) { cur = s; if (!free || free === 'nav') out.textContent = names[s]; r.setAttribute('aria-valuetext', names[s]); sets.forEach(q => q.classList.toggle('on', +q.dataset.s === s)); el.dispatchEvent(new CustomEvent('stop', { detail: s, bubbles: true })); }
      if (gs) { /* a long strip under the handle: the number belongs to the exact place below it */
        const W = el.clientWidth, L = gs.offsetWidth, kw = one('.kn1', el).offsetWidth, f = x / n, at = f * (L - W) + kw / 2 + (W - kw) * f, u = at / L; let s;
        if (D) { const d = D[Math.floor(u * D.length) % D.length]; s = d ? TM.num(d / 1000, 2) + ' m' : '– m'; } else s = Math.round(u * 1000) + ' m'; if (out.textContent !== s) out.textContent = s;
      }
      if (lvl && x > n - 1) { const z = 9.46 * (x - n + 1) - 1.08; lvl.textContent = (z < 0 ? '−' : '+') + TM.num(Math.abs(z), 2); } /* the drawing is 9,46 m high and starts 1,08 m below the floor */
    };
    const run = t => { const dt = Math.min(.05, (t - (t0 || t)) / 1000 || .016); t0 = t; const d = goal - v; if (Math.abs(d) < .003) { show(goal); raf = t0 = 0; return; } show(v + d * (1 - Math.pow(.0009, dt))); raf = requestAnimationFrame(run); };
    const go = x => { goal = clamp(x, 0, n); r.value = goal; if (calm) show(goal); else if (!raf) raf = requestAnimationFrame(run); };
    let auto = 0; const stopAuto = () => { cancelAnimationFrame(auto); auto = 0; };
    if (free !== 'nav') r.addEventListener('input', () => { stopAuto(); goal = +r.value; if (calm) show(free ? goal : Math.round(goal)); else if (!raf) raf = requestAnimationFrame(run); });
    r.addEventListener('change', () => { if (!free) go(Math.round(+r.value)); });
    r.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); if (free === 'nav') return; stopAuto(); go(free ? goal + k * .05 : Math.round(goal) + k); } });
    $('.hl li', el).forEach((x, i) => x.addEventListener('click', () => go(i)));
    el.go = go; el.set = x => { goal = x; show(x); }; show(v);
    /* the picture can be pulled too: slides and long strips follow the finger, the others move the handle; up and down still scrolls the page */
    const dw = one('.dw', el), kind = el.dataset.live, sl = kind === 'sld' || kind === 'dbr'; if (dw && free !== 'nav' && kind !== 'pkt') {
      let d = null, dx = 0; dw.classList.add('px'); dw.addEventListener('dragstart', e => e.preventDefault());
      const k = () => { const W = el.clientWidth; return gs ? -n / (gs.offsetWidth - W) : sl ? -1 / W : n / (W - one('.kn1', el).offsetWidth); };
      dw.addEventListener('pointerdown', e => { if (!e.button) { dx = 0; d = { x: e.clientX, y: e.clientY, v: goal, on: false }; } });
      dw.addEventListener('pointermove', e => {
        if (!d) return; dx = e.clientX - d.x; if (!d.on) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return; d.on = true; dw.setPointerCapture(e.pointerId); stopAuto(); }
        goal = clamp(d.v + dx * k(), 0, n); r.value = goal; if (calm) show(free ? goal : Math.round(goal)); else if (!raf) raf = requestAnimationFrame(run);
      });
      const end = () => { if (d && d.on && !free) { const a = Math.round(d.v); let b = Math.round(goal); if (b === a && Math.abs(dx) > 36) b = a + Math.sign(dx * k()); go(b); } d = null; };
      dw.addEventListener('pointerup', end); dw.addEventListener('pointercancel', end);
    }
    /* first look: the drawing grows up to its usual level by itself */
    if (el.dataset.sweep !== undefined && !calm) { const to = v, frm = free || el.dataset.live === 'lod' ? 0 : Math.max(0, to - 1); show(frm); new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const T = el.dataset.live === 'lod' ? 3400 : 2400; let s = 0; const f = t => { s = s || t; const k = clamp((t - s) / T, 0, 1); show(frm + (to - frm) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) auto = requestAnimationFrame(f); else auto = 0; }; setTimeout(() => { if (!auto && v === frm) auto = requestAnimationFrame(f); }, el.dataset.live === 'lod' ? 1100 : 500); }, { threshold: .3 }).observe(el); }
    $('[data-vb]', el).forEach(b => b.addEventListener('click', () => { $('[data-vb]', el).forEach(q => q.setAttribute('aria-pressed', q === b)); $('[data-view]', el).forEach(q => q.classList.toggle('on', q.dataset.view === b.dataset.vb)); }));
  });

  /* 2. order builder: three answers, one summary */
  const bf = one('[data-build]'); if (bf) {
    const J = JSON.parse(one('[data-bd]').textContent), cols = $('[data-c]', bf), box = one('.bs', bf), pic = one('.bp img', bf), A = [0, 0, 1], LV = ['LOD 200, ±30 mm', 'LOD 300, ±30 arba ±15 mm', 'LOD 400, ±30 arba ±15 mm'], ck = '<svg class="ck" viewBox="0 0 18 14" aria-hidden="true"><path d="M1.5 7.2 6.6 12 16.5 2"/></svg>'; let own = false;
    const svc = () => J.w[A[0]][1][A[1]][1], lod = s => /^LOD/.test(J.s[s].o[0][1]);
    const list = (n, o) => { cols[n].innerHTML = o.map(([t, u], i) => `<label class="op"><input type="radio" name="bd${n}" value="${i}"${A[n] === i ? ' checked' : ''}><i>${ck}</i><span>${t}${u && n === 2 ? `<em>${u}</em>` : ''}</span></label>`).join(''); };
    const draw = from => {
      const k = svc(), s = J.s[k]; if (from < 1) list(0, J.w.map(x => [x[0]])); if (from < 2) list(1, J.w[A[0]][1]);
      if (from < 3) { one('[data-t]', bf).textContent = s.t; list(2, s.o); }
      bf.style.setProperty('--a', A[2] < 0 ? 2 : 3); one('h3', box).textContent = s.n;
      const src = lod(k) ? `../duom/d32/lod-${200 + 100 * Math.max(0, A[2])}.svg` : s.i; if (pic.getAttribute('src') !== src) pic.src = src;
      one('dl', box).innerHTML = [...s.q, ...(lod(k) ? [['Detalumas', LV[A[2]]]] : A[2] < 0 ? [] : [[s.t, s.o[A[2]][0]]]), ['Kaina', s.p]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    };
    bf.addEventListener('change', e => { const n = +e.target.name.slice(2), was = svc(); own = true; A[n] = +e.target.value; if (n === 0) A[1] = 0; if (svc() !== was && J.s[svc()].t !== J.s[was].t) A[2] = lod(svc()) ? 1 : -1; draw(n + 1); });
    one('[data-to]', bf).addEventListener('click', () => { const s = J.s[svc()], w = J.w[A[0]]; TM.pick(svc(), `${w[0]}: ${w[1][A[1]][0].replace(/^./, c => /[A-ZŠŽ]{2}|^3/.test(w[1][A[1]][0].slice(0, 2)) ? c : c.toLowerCase())}.${A[2] < 0 ? '' : ` ${s.t}: ${lod(svc()) ? s.o[A[2]][0].toLowerCase() + ' (' + s.o[A[2]][1].slice(0, 7) + ')' : s.o[A[2]][0]}.`}`); });
    document.addEventListener('stop', e => { const k = e.detail - 1; if (!own && k >= 0 && e.target.dataset.live === 'lod' && lod(svc()) && A[2] !== k) { A[2] = k; draw(2); } });
    draw(0);
  }

  /* 3. a link that fills in the form: packages and questions about a price; the block then says what is left to write */
  const told = () => { const l = one('.ask-l'); if (!l) return; one('h2', l).textContent = 'Jūsų užklausa'; one('p', l).textContent = 'Pasirinkimą įrašėme į formą. Liko nurodyti, kur yra objektas ir kaip su jumis susisiekti.'; };
  document.addEventListener('click', e => { const a = e.target.closest('[data-pick]'); if (a) TM.pick(a.dataset.pick, a.dataset.txt); if (a || e.target.closest('[data-to]')) told(); });

  /* 4. packages on the phone: one at a time, the handle changes them */
  $('.k-pkt').forEach(el => { const f = s => el.dataset.on = s; el.addEventListener('stop', e => f(e.detail)); f(1); });

  /* 5. services on the phone: four groups, the first one open */
  if (matchMedia('(max-width:640px)').matches) {
    const all = document.body.classList.contains('k-cat'), fold = (sel, open) => $(sel).map((h, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.setAttribute('aria-expanded', open(i)); h.replaceChildren(b); b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')); return b; });
    const bs = fold('.s4 [data-group] h3', i => i === 0 || all); fold('.ft-g h3', () => false);
    const q = one('main [data-find]'); if (q) q.addEventListener('input', () => bs.forEach((b, i) => b.setAttribute('aria-expanded', !!q.value.trim() || i === 0 || all)));
  }

  /* 6. catalogue: the title block answers for the service under the pointer or the focus */
  const pv = one('[data-pv]'); if (pv && matchMedia('(min-width:1181px) and (hover:hover)').matches) {
    const J = JSON.parse(pv.textContent), box = one('.prv'), im = one('img', box); let now = '';
    const put = a => { const k = a.getAttribute('href').replace('.html', ''), d = J[k]; if (!d || k === now) return; now = k; im.src = d[3]; one('b', box).textContent = d[0]; one('span', box).innerHTML = d[1]; one('dl', box).innerHTML = d[2].map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''); }, show = e => { const a = e.target.closest('.s4 a[href]'); if (a) put(a); };
    one('.ctl [data-find]').addEventListener('input', () => { const a = one('.s4 [data-q]:not([hidden]) a'); box.hidden = !a; if (a) put(a); });
    document.addEventListener('pointerover', show); document.addEventListener('focusin', show);
  }

  /* 7. done work: the handle scrolls the page, the page moves the handle */
  const nv = one('[data-live=nav]'); if (nv) {
    const arts = $('.dj'), n = arts.length - 1, r = one('input', nv), top = a => a.getBoundingClientRect().top + scrollY - 168; let mine = 0;
    const at = () => { const y = scrollY + 1; let i = arts.findIndex((a, k) => k === n || y < top(arts[k + 1])); const p = top(arts[i]); return y <= p || i === n ? i : i + clamp((y - p) / (top(arts[i + 1]) - p), 0, 1); };
    const f = () => { if (performance.now() < mine) return; const v = at(); r.value = v; nv.set(v); };
    r.addEventListener('input', () => { mine = performance.now() + 250; const v = +r.value, i = Math.min(n - 1, Math.floor(v)); scrollTo({ top: TM.lerp(top(arts[i]), top(arts[i + 1]), v - i), behavior: 'instant' }); });
    r.addEventListener('change', () => { mine = 0; scrollTo({ top: top(arts[Math.round(+r.value)]), behavior: calm ? 'instant' : 'smooth' }); });
    r.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { mine = 0; scrollTo({ top: top(arts[clamp(Math.round(at()) + k, 0, n)]), behavior: calm ? 'instant' : 'smooth' }); } }, true);
    addEventListener('scroll', f, { passive: true }); f();
  }
})();
