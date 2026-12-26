(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], one = (s, r) => (r || document).querySelector(s);
  const wide = matchMedia('(min-width:1001px)'), mod = (a, n) => ((a % n) + n) % n;

  /* The fan. p = which strip lies open; it may stand between two. The strip that leaves turns up under the white sheet and comes back at the end of the fan,
     so all strips are always there. Everything turns about one rivet. */
  $('[data-fan]').forEach(fn => {
    const ol = one('ol', fn), st = [...ol.children], N = st.length, base = st.map(li => li.getAttribute('style') + ';'), links = st.map(li => one('a', li)), hub = one('.hub', fn), rv = one('.rv', fn);
    let p = 0, e = 1, S = 2, run = 0, drag = null, moved = 0;
    const pic = li => { const m = one('[data-src]', li); if (m) { const i = new Image(); i.alt = ''; i.draggable = false; i.className = m.className; i.src = m.dataset.src; m.replaceWith(i); } };
    const put = v => {
      p = v;
      st.forEach((li, j) => {
        const d = mod(j - p, N), q = N - d; let a = -S * d, z = 40 - Math.floor(d), o = 1, on = d < .98 || q < .001;
        if (q < .001) { a = 0; z = 40; }
        else if (q < .5) { a = 90 * TM.ease(q * 2); z = 42; o = TM.clamp((.5 - q) * 9, 0, 1); on = true; }
        else if (q < 1) { a = -S * (N - 2 + q); z = 1; }
        li.style.cssText = base[j] + `transform:rotate(${(a < 0 ? a * e : a).toFixed(3)}deg);z-index:${z};opacity:${o}`;
        li.classList.toggle('on', on); if (d < 3 || q < 3) pic(li);
      });
      const now = st[mod(Math.round(p), N)]; hub.style.setProperty('--n', now.style.getPropertyValue('--n')); rv.style.setProperty('--t', -30 - p * S * 4 + 'deg');
    };
    const play = (ms, f, end) => {
      cancelAnimationFrame(run); if (TM.calm || document.hidden) { f(1); return end && end(); }
      const t0 = performance.now(); (function g(t) { const k = TM.clamp((t - t0) / ms, 0, 1); f(1 - Math.pow(1 - k, 3)); if (k < 1) run = requestAnimationFrame(g); else end && end(); })(t0);
    };
    const go = (to, ms) => { const from = p; if (e < 1) open(1); play(ms || 260 + 200 * Math.min(4, Math.abs(to - from)), k => put(from + (to - from) * k), () => put(mod(Math.round(to), N))); };
    const near = j => { const c = Math.round(p); let d = mod(j - c, N); if (d > N / 2) d -= N; go(c + d); }; /* the shorter way round */
    const open = v => { const from = e; e = v; if (TM.calm) return put(p); play(520, k => { e = from + (v - from) * k; put(p); }); };

    /* phone and narrow screens: a stack; a touch pulls a strip out, a touch on its name pushes it back, a touch on the rest opens its page */
    const pull = li => { st.forEach(x => { const on = x === li; x.classList.toggle('on', on); one('a', x).setAttribute('aria-expanded', on); if (on) { pic(x); const f = one('.ft', x); x.style.setProperty('--o', f.offsetTop + f.offsetHeight + 'px'); } }); };
    const mode = () => {
      fn.classList.add('still'); setTimeout(() => fn.classList.remove('still'), 80);
      cancelAnimationFrame(run); drag = null; p = 0; e = 1; S = parseFloat(getComputedStyle(fn).getPropertyValue('--s')) || 2;
      if (wide.matches) { links.forEach(a => a.removeAttribute('aria-expanded')); put(0); } else { st.forEach((li, j) => li.setAttribute('style', base[j])); pull(null); }
    };
    wide.addEventListener('change', mode); addEventListener('resize', () => { if (!wide.matches) pull(one('.on', ol)); else { const s = parseFloat(getComputedStyle(fn).getPropertyValue('--s')) || 2; if (s !== S) { S = s; put(p); } } });
    mode();

    ol.addEventListener('click', ev => {
      const li = ev.target.closest('li'); if (!li) return;
      if (moved) { ev.preventDefault(); return; }
      if (wide.matches) return;
      if (li.classList.contains('on')) { if (ev.target.closest('.nm')) { ev.preventDefault(); pull(null); } }
      else { ev.preventDefault(); pull(li); const y = li.getBoundingClientRect(); if (y.top < 70 || y.top > innerHeight - 330) scrollBy({ top: y.top - 90, behavior: TM.calm ? 'auto' : 'smooth' }); }
    });
    /* the strip under the pointer opens a little: it and all the strips below it turn by less than a degree */
    const wink = j => st.forEach((li, i) => li.style.setProperty('--x', j >= 0 && mod(i - Math.round(p), N) >= j ? '-.75deg' : '0deg'));
    ol.addEventListener('pointerover', ev => { if (!wide.matches || drag || ev.pointerType !== 'mouse') return; const li = ev.target.closest('li'); wink(li && !li.classList.contains('on') ? mod(st.indexOf(li) - Math.round(p), N) : -1); });
    ol.addEventListener('pointerleave', () => { if (wide.matches && !drag) wink(-1); });
    /* a need under the pointer: the fan turns to its strip */
    $('.idx a', fn).forEach(a => { const j = links.findIndex(x => x.getAttribute('href') === a.getAttribute('href')); let t = 0; if (j < 0) return;
      a.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') t = setTimeout(() => near(j), 130); }); a.addEventListener('pointerleave', () => clearTimeout(t)); a.addEventListener('focus', () => near(j)); });
    /* Tab goes through the fan: the strip in focus lies open. Arrows do the same. */
    ol.addEventListener('focusin', ev => { if (wide.matches && !drag) near(links.indexOf(ev.target)); });
    fn.addEventListener('keydown', ev => {
      const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (!s || !wide.matches || ev.target.closest('.idx,.leg')) return; ev.preventDefault();
      const c = links.indexOf(document.activeElement); if (c < 0) go(Math.round(p) + s); else links[mod(c + s, N)].focus({ preventScroll: true });
    });
    $('[data-leaf]', hub).forEach(b => b.addEventListener('click', () => go(Math.round(p) + +b.dataset.leaf)));
    rv.addEventListener('click', () => open(e > .5 ? 0 : 1));
    /* a wheel that turns sideways leafs through; the usual wheel stays with the page */
    fn.addEventListener('wheel', ev => { if (!wide.matches || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return; ev.preventDefault(); cancelAnimationFrame(run); put(p + TM.clamp(ev.deltaX / 140, -.6, .6)); clearTimeout(fn.w); fn.w = setTimeout(() => go(Math.round(p)), 140); }, { passive: false });

    /* dragging: the strips turn exactly as far as the hand turns about the rivet; a finger leafs by sliding sideways, up and down stays with the page */
    const ang = ev => { const r = rv.getBoundingClientRect(); return Math.atan2(ev.clientY - r.top - r.height / 2, r.left + r.width / 2 - ev.clientX) * 180 / Math.PI; };
    ol.addEventListener('pointerdown', ev => { moved = 0; if (!wide.matches || ev.button) return; drag = { a: ang(ev), x: ev.clientX, y: ev.clientY, p, t: ev.timeStamp, v: 0, touch: ev.pointerType === 'touch' }; });
    ol.addEventListener('dragstart', ev => ev.preventDefault());
    addEventListener('pointermove', ev => {
      if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!moved) { if (Math.hypot(dx, dy) < 6) return; if (drag.touch && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } moved = 1; cancelAnimationFrame(run); fn.classList.add('grab'); try { ol.setPointerCapture(ev.pointerId); } catch (x) { } }
      const q = drag.touch ? drag.p - dx / 80 : drag.p - (ang(ev) - drag.a) / S, dt = Math.max(1, ev.timeStamp - drag.t); drag.v = .7 * drag.v + .3 * (q - p) / dt; drag.t = ev.timeStamp; put(q);
    });
    ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { if (!drag) return; const v = drag.v; drag = null; fn.classList.remove('grab'); if (moved) { go(Math.round(p + TM.clamp(v * 180, -5, 5)), 480); setTimeout(() => { moved = 0; }, 30); } }));
    fn.fan = { put, go, open };
  });

  /* the fans open once, not again when the window changes its size */
  $('[data-fan],[data-deck]').forEach(x => setTimeout(() => x.classList.add('done'), 1600));

  /* The pressed strip becomes the strip of the next page. */
  let was = one('.dk .big');
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[href$=".html"]'); if (!a || ev.defaultPrevented || ev.ctrlKey || ev.metaKey) return;
    const el = a.closest('.fn li') || (a.matches('.ju,.nb') ? a : null); if (!el) return;
    if (was) was.style.viewTransitionName = 'none'; el.style.viewTransitionName = 'strip'; was = el;
  });

  /* Results: the strip under the pointer opens. */
  $('[data-rs]').forEach(ul => {
    const li = [...ul.children], set = x => li.forEach(y => y.classList.toggle('on', y === x)); let t = 0;
    li.forEach(x => {
      x.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => set(x), 90); } });
      x.addEventListener('click', () => set(x));
    });
    ul.addEventListener('pointerleave', () => clearTimeout(t));
    ul.addEventListener('keydown', ev => { const s = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (s) { const c = li.findIndex(y => y.classList.contains('on')), n = li[mod(c + s, li.length)]; set(n); one('a', n).focus({ preventScroll: true }); ev.preventDefault(); } });
  });

  /* Price: three steps make the text of the enquiry; the detail depends on the result. */
  $('[data-sc]').forEach(b => {
    const F = $('.sc-r', b), DET = [['±2–3 mm'], ['±30 mm', '±15 mm'], ['LOD 200', 'LOD 300', 'LOD 400']], SRV = JSON.parse(b.dataset.sc), sum = one('[data-sum]', b);
    const val = i => +(one('input:checked', F[i]) || { value: 0 }).value, box = F[2], text = i => one('input:checked+span', F[i]).textContent, low = x => /^[A-Z]{2}/.test(x) ? x : x[0].toLowerCase() + x.slice(1); let had = 1;
    const draw = () => {
      const z = val(1); if (z !== had) { const c = Math.min(val(2), DET[z].length - 1); box.innerHTML = DET[z].map((t, j) => `<label><input type="radio" name="d2" value="${j}"${j === c ? ' checked' : ''}><span>${t}</span></label>`).join(''); had = z; }
      const s = SRV[z], t = `${text(0)}, ${low(text(1))}, ${text(2)}`; sum.hidden = false; sum.innerHTML = `<b>${t}</b><br><a href="${s[0]}.html">${s[1]}</a>${val(0) < 2 ? ', ' + s[2] : ''}`; b.pick = [s[0], t];
    };
    b.addEventListener('change', draw); one('[data-carry]', b).addEventListener('click', () => TM.pick(...b.pick)); draw();
  });

  const mn = one('.mn'); if (mn) { document.addEventListener('click', ev => { if (mn.open && (!mn.contains(ev.target) || ev.target.closest('a'))) mn.open = false; }); document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && mn.open) { mn.open = false; one('summary', mn).focus(); } }); }
})();
