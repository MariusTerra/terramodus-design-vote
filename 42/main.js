/* 42 Briauna: one strip folded at 30°. A single number p says which plane is open; every width, height and slope follows from it, so the strip can never tear.
   Closed planes keep the slope of the mark; a plane that turns to the visitor is sheared less, because its depth stays the same while its width grows. */
(function () {
  const T = Math.tan(Math.PI / 6), $ = (s, r) => [...(r || document).querySelectorAll(s)], C = TM.clamp;
  const strips = $('[data-lk]').map(box => {
    const st = box.querySelector('.lk-s'), li = [...st.children], n = li.length, A = li.map(e => e.querySelector('a')), P = li.map(e => e.querySelector('.lk-p')), I = li.map(e => e.querySelector('.lk-i')),
      K = li.map(e => e.querySelector('.c')), S = P.map(e => e.lastElementChild), L = li.map(e => e.querySelector('.lk-t')), LA = li.map(e => e.querySelector('.lk-a')), LO = li.map(e => e.querySelector('.lk-o')),
      Q = li.map(e => +e.style.getPropertyValue('--q')), num = box.parentNode.querySelector('[data-k]'), home = +box.dataset.open;
    let W, o, c, a, m, p = home, to = home, v = 0, raf = 0, last = 0, swipe = false, step = 1, seen = -1;
    const off = q => C(-q * c + (W - o) / 2, Math.min(0, W - o - (n - 1) * c), 0), dpr = devicePixelRatio || 1, R = x => Math.round(x * dpr) / dpr;
    const load = i => { const k = K[i]; if (k && k.dataset.src) { k.srcset = k.dataset.srcset; k.src = k.dataset.src; delete k.dataset.src; } };
    const draw = () => {
      let x = off(p), y = 0;
      for (let i = 0; i < n; i++) {
        const h = Math.max(0, 1 - Math.abs(i - p)), w = c + (o - c) * h, s = (i % 2 ? -1 : 1) * C(p - i, -1, 1), x0 = R(x), x1 = R(x + w), d = a * s, on = x1 > -2 && x0 < W + 2;
        li[i].style.visibility = on ? '' : 'hidden';
        if (on) {
          li[i].style.width = x1 - x0 + 'px'; li[i].style.transform = `translateX(${x0}px)`; P[i].style.transform = `matrix(1,${d / w},0,1,0,${y})`; P[i].style.clipPath = `inset(0 ${Math.max(0, o - (x1 - x0))}px 0 0)`; I[i].style.transform = `translateX(${(h - 1) * Q[i] * (o - c)}px)`;
          K[i].style.opacity = h * h * (3 - 2 * h); S[i].style.opacity = Math.max(0, -s); L[i].style.transform = swipe ? `translateX(${m - x0}px)` : ''; LA[i].style.opacity = C(1 - h * 2.4, 0, 1); LO[i].style.opacity = C(h * 2.4 - 1.4, 0, 1); LO[i].style.visibility = h > .5 ? '' : 'hidden';
          if (h > .04) load(i);
        }
        x += w; y += d;
      }
      const k = C(Math.round(p), 0, n - 1); if (k !== seen) { seen = k; if (num) num.textContent = k + 1; box.dispatchEvent(new CustomEvent('lk', { detail: k })); }
    };
    const tick = t => {
      const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; const k = 130; v += (k * (to - p) - 2 * Math.sqrt(k) * v) * dt; p += v * dt;
      if (Math.abs(to - p) < .0006 && Math.abs(v) < .002) { p = to; v = 0; raf = 0; draw(); return; } draw(); raf = requestAnimationFrame(tick);
    };
    const go = (i, now) => {
      i = C(i, 0, n - 1); if (swipe) { box.scrollTo({ left: i * step, behavior: TM.calm || now ? 'instant' : 'smooth' }); return; }
      to = i; if (TM.calm || now) { p = i; v = 0; draw(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const at = X => { const x = X - box.getBoundingClientRect().left - off(to), a0 = to * c; return C(x < a0 ? Math.floor(x / c) : x < a0 + o ? to : to + 1 + Math.floor((x - a0 - o) / c), 0, n - 1); };
    const size = () => {
      W = box.clientWidth; const was = swipe; swipe = innerWidth <= 1100; o = P[0].offsetWidth; c = swipe ? (W - o) / 2 : (W - o) / (n - 1); a = c * T; const nv = box.parentNode.querySelector('.lk-n'); m = swipe && nv ? parseFloat(getComputedStyle(nv).marginLeft) : 0; step = swipe ? (box.scrollWidth - W) / (n - 1) : 1;
      if (swipe) { if (!was) box.scrollLeft = Math.round(p) * step; else p = box.scrollLeft / step; } draw();
    };
    box.addEventListener('scroll', () => { if (!swipe) { box.scrollLeft = 0; return; } p = to = C(box.scrollLeft / step, 0, n - 1); draw(); }, { passive: true });
    st.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !swipe) { const i = at(e.clientX); if (i !== to) go(i); } });
    if ('back' in box.dataset) st.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !swipe) go(home); });
    A.forEach((e, i) => {
      e.addEventListener('focus', () => { if (e.matches(':focus-visible')) go(i, swipe); });
      e.addEventListener('click', q => { if (Math.round(swipe ? p : to) !== i) { q.preventDefault(); go(i); } });
    });
    $('[data-d]', box.parentNode).forEach(b => b.addEventListener('click', () => go(Math.round(p) + +b.dataset.d)));
    new ResizeObserver(size).observe(box); size();
    if (!TM.calm && !swipe && !scrollY && document.body.classList.contains('k-home')) { p = Math.min(n - 1, home + 3); to = home; draw(); setTimeout(() => go(home), 260); }
    (window.requestIdleCallback || setTimeout)(() => { if (!TM.slow) for (let i = 0; i < Math.min(n, 9); i++) load(i); }, { timeout: 2500 });
    return { box, go };
  });
  /* the list of all services leafs the strip above it */
  const big = strips.find(s => s.box.closest('.lk-v'));
  if (big) {
    const li = $('.ls [data-i]'); let hold = 0;
    li.forEach(e => { e.addEventListener('pointerenter', q => { if (q.pointerType === 'mouse') { clearTimeout(hold); hold = setTimeout(() => big.go(+e.dataset.i), 60); } }); e.addEventListener('focusin', () => big.go(+e.dataset.i)); });
    big.box.addEventListener('lk', e => li.forEach(x => x.classList.toggle('on', +x.dataset.i === e.detail)));
  }
  /* which services: the questions of a client group come first, the rest stays below, smaller */
  $('[data-pick]').forEach(z => {
    const bt = $('[data-kam]', z), qs = z.querySelector('[data-qs]'), as = z.querySelector('[data-as]'), all = $('[data-s]', as), sec = $('section', as);
    const set = k => {
      bt.forEach(b => b.setAttribute('aria-pressed', b.dataset.kam === k)); $('[data-go]', z).forEach(e => { e.hidden = e.dataset.go !== k; });
      const run = () => {
        const hit = all.filter(e => k && e.hasAttribute('data-q-' + k)); all.forEach(e => { e.hidden = hit.includes(e); }); sec.forEach(s => { s.hidden = !s.querySelector('[data-s]:not([hidden])'); }); as.classList.toggle('less', !!k); qs.hidden = !k;
        qs.innerHTML = hit.map(e => { const a = e.querySelector('a'); return `<a href="${a.getAttribute('href')}"><b>${e.getAttribute('data-q-' + k)}</b><span>${e.querySelector('b').innerHTML}</span></a>`; }).join('');
      };
      if (document.startViewTransition && !TM.calm) { z.classList.add('vt'); document.startViewTransition(run); } else run();
    };
    bt.forEach(b => b.addEventListener('click', () => set(b.dataset.kam)));
  });
  /* works: the title under the pointer shows its picture on the folded sheet */
  $('[data-works]').forEach(z => {
    const li = $('li', z), im = $('.bk img', z); let k = '';
    const set = i => { li.forEach((e, j) => e.classList.toggle('on', i === j)); const a = li[i].querySelector('a'), n = a.dataset.k; if (n === k) return; k = n; const s = `../duom/d42/${n}`; const q = new Image(); q.onload = () => { if (k === n) im.forEach(e => { e.removeAttribute('srcset'); e.src = q.src; if (!TM.calm) e.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); }); }; q.src = s + (innerWidth * (devicePixelRatio || 1) > 1500 ? '.webp' : '-s.webp'); };
    li.forEach((e, i) => { e.addEventListener('pointerenter', q => { if (q.pointerType === 'mouse') set(i); }); e.addEventListener('focusin', () => set(i)); }); li[0].classList.add('on'); k = li[0].querySelector('a').dataset.k;
  });
  const hd = document.querySelector('.hd'); const onS = () => hd.classList.toggle('on', scrollY > 40); addEventListener('scroll', onS, { passive: true }); onS();
})();
