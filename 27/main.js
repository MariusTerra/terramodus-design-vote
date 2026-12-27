/* 27 Rulonas: the plotter (print head tied to the scroll), the length of the roll, scan|drawing split, measuring. Plain HTML stays complete without it. */
(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], el = (c, p) => { const e = document.createElement('i'); e.className = c; p && p.append(e); return e; };
  const calm = TM.calm, roll = document.querySelector('.roll'), bar = document.querySelector('.pl'), cut = document.querySelector('.end');
  const PX = 96 / 25.4 * 1000; // CSS pixels in one metre of paper

  /* ---------- scan | drawing: the border follows the pointer, the numbers are the real width */
  $('[data-split]').forEach(b => {
    const inp = b.querySelector('input'), box = b.querySelector('.sp-b'), big = !matchMedia('(max-width:480px) and (min-height:701px)').matches, x0 = big && +b.dataset.nuo || .5; let to = x0, x = x0, on = 0;
    const wall = ((big ? 0 : b.dataset.krastaiM) || b.dataset.krastai || '').split(' ').map(Number), dwg = b.querySelector('.sp-l img');
    const put = v => { // metres = millimetres on paper x scale; the empty edge of the picture beside the building does not count
      const w = box.clientWidth / PX * parseFloat(getComputedStyle(b).getPropertyValue('--m')); let l = v * w, r = w - l; b.style.setProperty('--sx', v.toFixed(4));
      if (wall.length > 1 && dwg) { const c = (box.getBoundingClientRect().left + box.clientLeft - dwg.getBoundingClientRect().left) * w / box.clientWidth, at = l; l = r = 0; for (let i = 0; i < wall.length; i += 2) { const a = Math.max(wall[i] - c, 0), e = Math.min(wall[i + 1] - c, w), m = TM.clamp(at, a, e); l += m - a; r += e - m; } } // every facade on the sheet counts on its own
      b.querySelector('[data-a]').textContent = TM.num(l, 2) + ' m'; b.querySelector('[data-b]').textContent = TM.num(r, 2) + ' m';
    };
    const run = () => { x += (to - x) * .28; if (Math.abs(to - x) < .0008) { x = to; on = 0; } put(x); if (on) requestAnimationFrame(run); };
    const go = v => { document.documentElement.classList.add('sp-ok'); to = TM.clamp(v, 0, 1); b.style.animation = 'none'; if (calm) { x = to; put(x); } else if (!on) { on = 1; x = parseFloat(b.style.getPropertyValue('--sx')) || x0; requestAnimationFrame(run); } };
    inp.addEventListener('input', () => go(inp.value / 1000)); put(x0); addEventListener('resize', () => put(x));
    box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const q = box.getBoundingClientRect(); go((e.clientX - q.left) / q.width); } });
  });

  /* ---------- measuring on a drawing: two points, snapped to corners; the scale turns them into real metres */
  $('[data-measure]').forEach(m => {
    const box = m.querySelector('.mt-b'), svg = m.querySelector('.mt-l'), root = m.parentNode, out = root.querySelector('[data-out]') || root.parentNode.querySelector('[data-out]'), vb = svg.viewBox.baseVal;
    const nums = t => (t || '').match(/-?[\d.]+/g).map(Number), pair = a => a.reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []);
    const walls = m.querySelector('.p-sienos'), snap = pair(nums(m.dataset.snap || walls.getAttribute('d'))); let pts = pair(nums(m.dataset.from));
    const k = () => vb.width / box.clientWidth;
    const near = e => { const q = box.getBoundingClientRect(), p = [(e.clientX - q.left) * k(), (e.clientY - q.top) * k()]; let b = null, bd = (e.pointerType === 'mouse' ? 13 : 24) * k(); snap.forEach(s => { const d = Math.hypot(s[0] - p[0], s[1] - p[1]); if (d < bd) { bd = d; b = s; } }); return b || p; };
    const show = (a, b) => {
      const u = k(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = L ? (b[0] - a[0]) / L : 1, y = L ? (b[1] - a[1]) / L : 0, t = 8 * u, tick = p => `M${p[0] - (x + y) * t} ${p[1] - (y - x) * t}L${p[0] + (x + y) * t} ${p[1] + (y - x) * t}`;
      let g = Math.atan2(y, x) * 180 / Math.PI; if (g > 90 || g <= -90) g += 180; const line = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, txt = TM.num(L / 100, 2) + ' m', r = g * Math.PI / 180, o = 9 * u;
      svg.innerHTML = `<path class="h" d="${line}"/><path d="${line}"/><path class="k" d="${tick(a)}${tick(b)}"/>` + (L > 60 * u ? `<text font-size="${22 * u}" stroke-width="${6 * u}" transform="translate(${(a[0] + b[0]) / 2 + Math.sin(r) * o} ${(a[1] + b[1]) / 2 - Math.cos(r) * o}) rotate(${g})">${txt}</text>` : '');
      if (out) out.innerHTML = `<b>${txt}</b><span>brėžinyje – ${TM.num(L / parseFloat(getComputedStyle(box).getPropertyValue('--m')) * 10, 1)} mm</span>`;
    };
    box.addEventListener('click', e => { const p = near(e); if (pts.length === 1) { pts.push(p); show(pts[0], p); } else { pts = [p]; show(p, p); } });
    box.addEventListener('pointermove', e => { if (pts.length === 1 && e.pointerType === 'mouse') show(pts[0], near(e)); });
    const again = () => pts.length === 2 && show(pts[0], pts[1]); again(); addEventListener('resize', again);
  });

  /* ---------- a full 360 degree strip: drag it or use the arrow keys */
  $('[data-pano]').forEach(b => {
    let x = parseFloat(b.dataset.pano) || 0, from = 0, start = 0, sp = 0, on = 0, prev = 0;
    const put = () => b.style.setProperty('--x', x.toFixed(1) + 'px'), glide = () => { sp *= .94; x += sp; put(); if (Math.abs(sp) > .2) requestAnimationFrame(glide); };
    b.addEventListener('pointerdown', e => { on = 1; from = e.clientX; start = x; sp = 0; prev = e.clientX; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => { if (on) { sp = e.clientX - prev; prev = e.clientX; x = start + e.clientX - from; put(); } });
    const end = () => { if (on) { on = 0; if (!calm) glide(); } }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    b.addEventListener('keydown', e => { const d = { ArrowLeft: 60, ArrowRight: -60 }[e.key]; if (d) { e.preventDefault(); x += d; put(); } }); put();
  });
  /* ---------- list of sheets: the picture of the row under the pointer is plotted beside the list */
  const pv = document.querySelector('[data-prev]');
  if (pv) { let cur = '1'; const show = a => {
      const n = a.querySelector('b').textContent; if (n === cur || !pv.getClientRects().length) return; cur = n; const im = new Image(); im.alt = ''; im.src = a.dataset.pic;
      im.decode().catch(() => 0).then(() => { if (cur !== n) return; im.className = 'in'; pv.append(im); while (pv.children.length > 3) pv.firstChild.remove(); });
      const s = pv.parentNode; s.querySelector('.pv-n b').textContent = n; s.querySelector('.pv-n span').textContent = a.querySelector('strong').textContent; s.querySelector('.pv-l').textContent = a.querySelector('.cl').textContent;
    }, q = document.querySelector('main [data-find]');
    $('.ls li a').forEach(a => ['pointerenter', 'focus'].forEach(t => a.addEventListener(t, () => show(a))));
    if (q) q.addEventListener('input', () => setTimeout(() => { const a = $('.ls li a').find(e => e.getClientRects().length); if (a) show(a); })); // after a search the first result is shown
  }
  $('[data-print]').forEach(b => b.addEventListener('click', () => { // the pictures of the paper version are loaded only now
    const im = $('.a4 img'); im.forEach(i => i.loading = 'eager');
    Promise.race([Promise.all(im.map(i => i.decode().catch(() => 0))), new Promise(f => setTimeout(f, 1500))]).then(() => print());
  }));
  $('[data-today]').forEach(e => { const d = new Date(); e.textContent = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-'); });

  /* a question about money gets the price answer first, in the list and in the dialog */
  const box = document.querySelector('#visos .all-find'); if (box) box.insertAdjacentHTML('afterend', '<p class="ls-k" data-price hidden><a href="kainos.html" data-kaina><b>Kiek kainuoja?</b> Nuo ko priklauso kaina</a></p>');
  $('[data-find]').forEach(q => { const k = (q.closest('dialog,main') || document).querySelector('[data-price]'); if (k) q.addEventListener('input', () => { k.hidden = !/(^| )(kain|moke)/.test(TM.norm(q.value)); }); });
  /* the original colours of a print: a second pass over the same place */
  $('[data-co]').forEach(a => { let im = null, own = a.textContent; a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (im && im.isConnected) { im.remove(); a.textContent = own; return; }
    im = im || new Image(); im.alt = ''; im.className = 'co-i'; im.src = a.href; im.style.objectPosition = getComputedStyle(a.parentNode.querySelector('img')).objectPosition; im.decode().catch(() => 0).then(() => { a.before(im); a.textContent = 'Vienu rašalu'; });
  }); });

  /* the sheet under the pointer is printed once more, in its real colours */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $('.im img[data-c],.nx-i img[data-c]').forEach(i => {
    const b = i.closest('article,.nx-n'); let c = null, over = 0;
    b.addEventListener('pointerleave', () => { over = 0; b.classList.remove('co-on'); });
    b.addEventListener('pointerenter', () => {
      over = 1; if (c) return c.isConnected && b.classList.add('co-on');
      c = new Image(); c.alt = ''; c.className = 'co-h'; c.src = i.clientWidth * devicePixelRatio > 760 ? i.dataset.c : i.dataset.c.replace('.webp', '-s.webp'); c.style.objectPosition = getComputedStyle(i).objectPosition;
      c.decode().then(() => { (i.closest('picture') || i).after(c); c.offsetWidth; if (over) b.classList.add('co-on'); }, () => 0);
    });
  });
  /* a sent enquiry comes out of the plotter as a ticket: what was written and what happens next */
  $('[data-ticket]').forEach(t => {
    const f = t.parentNode.querySelector('[data-form]'), h = t.parentNode.querySelector('h2'), swap = on => { f.hidden = h.hidden = on; t.hidden = !on; };
    f.addEventListener('submit', () => {
      if (!f.querySelector('.btn').disabled) return; const e = f.elements, s = e.paslauga;
      const v = { paslauga: s.value ? s.selectedOptions[0].textContent : 'Patarsime, ko reikia', vieta: e.vieta.value.trim(), kontaktas: e.kontaktas.value.trim() };
      $('[data-t]', t).forEach(d => { d.textContent = v[d.dataset.t]; d.parentNode.hidden = !v[d.dataset.t]; }); swap(true); t.focus({ preventScroll: true }); if (t.getBoundingClientRect().top < 60) t.scrollIntoView({ block: 'center' });
    });
    t.querySelector('[data-again-ask]').addEventListener('click', () => { f.reset(); f.querySelector('.btn').disabled = false; swap(false); f.elements.vieta.focus(); });
  });
  /* a table of an article: on a phone every cell carries the name of its column */
  $('.ra-t table').forEach(t => { const h = $('thead tr > *', t).map(e => e.textContent.trim()); if (h.length) $('tbody tr', t).forEach(r => [...r.children].forEach((c, i) => { if (c.tagName === 'TD') c.dataset.l = h[i] || ''; })); });

  /* the header goes away while the paper runs down and is back as soon as the visitor scrolls up */
  const hd = document.querySelector('.hd'); let hy = scrollY;
  addEventListener('scroll', () => { const y = scrollY, d = y - hy, on = y > hd.offsetHeight + 60; hd.classList.toggle('on', on); if (!on) hd.classList.remove('off'); else if (Math.abs(d) > 5) hd.classList.toggle('off', d > 0 && !hd.contains(document.activeElement)); if (Math.abs(d) > 5 || !on) hy = y; }, { passive: true });

  /* ---------- the roll: marks on the edge of the paper, its length, how much is printed and which sheet it is */
  const mk = document.createElement('ol'), rl = document.createElement('span'), rf = el('', rl); mk.className = 'mk'; mk.setAttribute('aria-hidden', 'true'); roll.append(mk); rl.className = 'pl-r'; bar.prepend(rl);
  const mm = bar.querySelector('[data-mm]'), now = bar.querySelector('[data-now]'), m1 = v => TM.num(v / PX, 1);
  let vw, vh, top0 = 0, end = 1, marks = [], cm = '', nm = '';
  function size() {
    const y = e => e.getBoundingClientRect().top + scrollY, st = PX / 10; vw = document.documentElement.clientWidth; vh = innerHeight; top0 = y(roll); end = y(cut);
    const n = Math.floor((end - top0) / st) + 1; if (mk.children.length !== n) mk.innerHTML = Array.from({ length: n }, (_, i) => `<li${i % 10 ? '' : ' class="m"'} style="top:${(i * st).toFixed(1)}px">${i ? i % 10 ? TM.num(i / 10, 1) : i / 10 + ' m' : ''}</li>`).join('');
    marks = $('[data-n]').filter(e => e.getClientRects().length).map(e => [y(e), e.dataset.l ? `${e.dataset.l} lapas: ${e.dataset.n}` : e.dataset.n]);
    cut.querySelector('[data-all-mm]').textContent = `Atspausdinta viskas: ${m1(end - top0)} m popieriaus.`;
  }
  const at = () => Math.min(scrollY + vh - bar.offsetHeight, end);
  function tell(E) {
    rf.style.transform = `scaleX(${TM.clamp((E - top0) / (end - top0), 0, 1).toFixed(4)})`; const t = `${m1(E - top0)} iš ${m1(end - top0)} m`; if (t !== cm) { cm = t; mm.textContent = t; }
    let i = marks.length - 1; while (i > 0 && marks[i][0] > E - vh * .3) i--; if (marks[i] && marks[i][1] !== nm) { nm = now.textContent = marks[i][1]; if (now.scrollWidth > now.clientWidth) now.textContent = nm.includes(' lapas: ') ? nm.split(':')[0] : ''; } // a name is never cut: the number stays
    if (scrollY + vh - bar.offsetHeight > end + 60) cut.classList.add('cut');
  }
  $('[data-again]').forEach(a => a.addEventListener('click', e => { // the same roll once more from its first sheet
    e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); cut.classList.remove('cut'); document.querySelector('.hd a').focus({ preventScroll: true });
    $('.sp-f').forEach(s => { s.style.animation = 'none'; s.offsetWidth; s.style.animation = ''; }); const w = document.querySelector('.wp'); if (w) { w.classList.remove('wp'); w.offsetWidth; w.classList.add('wp'); }
  }));
  if (calm) { // no head, only the marks and the honest length of paper seen so far
    const f = () => { size(); tell(at()); }; f(); addEventListener('load', f); addEventListener('resize', f); addEventListener('scroll', () => tell(at()), { passive: true }); return;
  }

  /* ---------- the plotter: a pass of the head uncovers the next strip of paper, its phase is tied to the scroll */
  const pt = document.createElement('div'); pt.className = 'pt z'; pt.setAttribute('aria-hidden', 'true');
  const pb = el('pb', pt), pk = el('pk', pt), ph = el('ph', pt); document.body.append(pt);
  let E = null, a = 0, e0 = 0, e1 = 1, dir = -1, p = 1, done = true, fin = 0, v = 0, last = 0, still = 0, raf = 0;
  const pass = () => TM.clamp(v * .2, vw < 761 ? 90 : 120, vh * .34), ease = t => .5 - .5 * Math.cos(Math.PI * t);
  function draw() {
    const x = ease(p), X = (dir > 0 ? x : 1 - x) * vw, h = p < 1 ? Math.max(0, E - a) : 0, w = ph.offsetWidth;
    pb.style.transform = h ? `translate3d(${(dir > 0 ? X : X - vw).toFixed(1)}px,0,0) scaleY(${(h / 100).toFixed(4)})` : 'translate3d(-110%,0,0)';
    pk.style.transform = `translate3d(${X.toFixed(1)}px,0,0) scaleY(${(h / 100).toFixed(4)})`;
    ph.style.transform = `translate3d(${TM.clamp(X - w / 2, 0, vw - w).toFixed(1)}px,0,0)`; pt.classList.toggle('z', done); tell(E);
  }
  function step(t) {
    raf = 0; const dt = Math.min(60, t - last) || 16; last = t; const n = at(), d = n - (E == null ? n : E); if (E == null) E = n;
    v += (Math.abs(d) / dt * 1000 - v) * .25;
    if (Math.abs(d) > vh * .7 || n >= end) { E = n; done = true; p = 1; v = 0; }           // a jump by link or the end of the paper: everything above the bar is printed at once
    else if (d > .2) {
      if (done) { a = e0 = E; e1 = e0 + pass(); dir = -dir; done = false; } else if (fin) { const S = e1 - e0; e1 = E + (1 - p) * S; e0 = e1 - S; }
      E = n; p = (E - e0) / (e1 - e0); fin = 0; while (p >= 1) { a = e0 = e1; e1 = e0 + pass(); dir = -dir; p = (E - e0) / (e1 - e0); }
    } else if (d < -.2) {
      if (done) { e1 = E; e0 = a = E - pass(); done = false; } else if (fin) { e0 = a; e1 = a + (E - a) / Math.max(p, .05); }
      E = n; p = (E - e0) / (e1 - e0); fin = 0; while (p <= 0) { e1 = e0; e0 = a = e1 - pass(); dir = -dir; p = (E - e0) / (e1 - e0); }
    }
    if (Math.abs(d) > .2) still = t; else if (!done && t - still > 90) { fin = 1; p += dt / 260; if (p >= 1) { p = 1; done = true; fin = 0; } }  // paper stops: the head finishes its line
    draw(); if (!done || t - still < 400) raf = requestAnimationFrame(step);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }, fresh = () => { size(); wake(); };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', fresh); addEventListener('load', fresh); document.fonts && document.fonts.ready.then(fresh);
  new ResizeObserver(fresh).observe(roll); fresh();
})();
