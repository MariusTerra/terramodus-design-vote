/* 31: the line between the facade and the section, client groups with rows, the mint stroke that shows where you are */
(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], calm = TM.calm, root = document.documentElement;

  /* 1. the line: drag, tap, arrow keys; on first sight it sweeps once from the edge to its place */
  $('[data-cut]').forEach(c => {
    const r = c.querySelector('.cr'), o = c.querySelector('output'), m = +c.dataset.m, m0 = +c.dataset.o || 0, home = +c.dataset.to, top = +c.dataset.max || 1e9, hi = +c.dataset.hi || 100, tx = c.classList.contains('fas') && document.querySelector('.hero .tx');
    let x = home, raf = 0, down = null, used = false;
    /* a number shows when the line has passed the whole of it */
    const [sa, sb] = $('.cl span', c), fr = c.closest('.fg'); let wa = 0, wb = 0;
    const lb = $('.rm,.als .al', c).map(e => ({ e, l: 0 })), meas = () => { const b = c.getBoundingClientRect(), q = c.querySelector('.cl').getBoundingClientRect().left; wa = q - sa.getBoundingClientRect().left; wb = sb.getBoundingClientRect().right - q; lb.forEach(i => { i.l = (i.e.getBoundingClientRect().left - b.left - (i.e.matches('.al') ? 10 : 0)) / b.width * 100; }); };
    const set = v => { x = TM.clamp(v, 0, hi); c.style.setProperty('--x', x.toFixed(2) + '%'); r.value = x; lb.forEach(i => i.e.classList.toggle('off', i.l < x));
      /* a name beside the handle goes when the frame would cut it */ { const b = c.getBoundingClientRect(), f = fr ? fr.getBoundingClientRect() : { left: 0, right: innerWidth }, p = b.left + b.width * x / 100; sa.classList.toggle('off', p - wa < f.left); sb.classList.toggle('off', p + wb > f.right); }
      /* under the text the handle goes down into the ground strip */ if (tx && innerWidth > 760) { const b = c.getBoundingClientRect(); c.classList.toggle('lo', b.left + b.width * x / 100 < tx.getBoundingClientRect().right + 40); }
      if (o) o.textContent = TM.num(TM.clamp(m0 + x / 100 * m, 0, top), 1) + ' m'; };
    const go = (v, ms) => { cancelAnimationFrame(raf); if (calm) return set(v); const a = x, t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / ms); set(a + (v - a) * TM.ease(k)); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    meas(); const again = () => { meas(); set(x); }; addEventListener('resize', again); document.fonts && document.fonts.ready.then(again);
    const at = e => { const b = c.getBoundingClientRect(); return (e.clientX - b.left) / b.width * 100; };
    r.addEventListener('input', () => { used = true; cancelAnimationFrame(raf); set(+r.value); });
    c.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, id: e.pointerId, live: e.pointerType === 'mouse' }; if (down.live) { used = true; c.setPointerCapture(e.pointerId); go(at(e), 160); } });
    c.addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id) return; if (!down.live && Math.abs(e.clientX - down.x) < 6) return; if (!down.live) { down.live = used = true; c.setPointerCapture(e.pointerId); } cancelAnimationFrame(raf); set(at(e)); });
    c.addEventListener('pointerup', e => { if (down && !down.live) { const b = ms && hit(e); used = true; b ? size(b) : go(at(e), 260); } down = null; });
    c.addEventListener('pointercancel', () => { down = null; });
    /* pointing at a window or a door shows its real size: shares of the picture × its metres. Not under the text, and nothing of the roof where the roof is cut away */
    const ms = c.querySelector('.ms'), bx = c.dataset.box ? JSON.parse(c.dataset.box) : [];
    const size = b => { if (!b) return ms.classList.remove('on'); const W = m, H = +c.dataset.h; ['left', 'top', 'width', 'height'].forEach((k, i) => { ms.style[k] = (i < 2 ? b[i] : b[i] - b[i - 2]) * 100 + '%'; }); ms.firstChild.textContent = TM.num((b[2] - b[0]) * W, 2) + ' × ' + TM.num((b[3] - b[1]) * H, 2) + ' m'; ms.classList.add('on'); };
    const hit = e => { const q = c.getBoundingClientRect(), u = (e.clientX - q.left) / q.width, v = (e.clientY - q.top) / q.height, t = tx && tx.getBoundingClientRect(); return (t && e.clientX < t.right && e.clientY < t.bottom && e.clientY > t.top) ? null : bx.find(b => u > b[0] - .004 && u < b[2] + .004 && v > b[1] - .01 && v < b[3] + .01 && !(b[4] && u * 100 > x)); };
    if (ms) { c.addEventListener('pointermove', e => { if (!down && e.pointerType === 'mouse') { const b = hit(e); if (b) size(b); } }); if (innerWidth > 760) calm ? size(bx[0]) : setTimeout(() => size(bx[0]), 3300); }
    if (!calm) {
      set(+c.dataset.from); const im = c.querySelector('.ca img');
      new IntersectionObserver((en, ob) => { if (!en[0].isIntersecting) return; ob.disconnect(); im.decode().catch(() => 0).then(() => setTimeout(() => { if (!used) go(home, 2600); }, 250)); }, { threshold: .35 }).observe(c);
    }
  });

  /* 2. groups and rows: on a computer the pointer opens a row, on a phone a tap does */
  const wide = matchMedia('(min-width:1000px)');
  $('[data-kam]').forEach(k => {
    const gs = $('[data-g]', k), mk = k.querySelector('.mk'), line = () => { const h = k.querySelector('.kg.on button'); if (h && wide.matches) { mk.style.left = h.offsetLeft + 'px'; mk.style.width = h.offsetWidth + 'px'; } };
    gs.forEach(g => g.querySelector('button').addEventListener('click', () => {
      const was = g.classList.contains('op');
      if (wide.matches) gs.forEach(x => x.classList.toggle('on', x === g)); else gs.forEach(x => x.classList.toggle('op', x === g && !was));
      say(); line();
    }));
    /* on a computer one group is always open, on a phone all are closed until the visitor picks his own */
    const say = () => gs.forEach(x => x.querySelector('button').setAttribute('aria-expanded', x.classList.contains(wide.matches ? 'on' : 'op'))); say(); wide.addEventListener('change', say);
    line(); addEventListener('resize', line); document.fonts && document.fonts.ready.then(line);
    /* the pictures are fetched before they are asked for: those of the open group when the panel comes near, those of another when the pointer is on its name */
    const warm = g => $('.mo img', g).forEach(i => { if (i.loading === 'lazy') i.loading = 'eager'; });
    gs.forEach(g => { const b = g.querySelector('button'); ['pointerenter', 'focus'].forEach(n => b.addEventListener(n, () => { if (wide.matches) warm(g); }, { once: true })); });
    if (wide.matches) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); const f = () => warm(k.querySelector('.kg.on') || k); window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 600); } }, { rootMargin: '300px' }).observe(k);
  });
  $('.rows').forEach(l => {
    const rs = $('[data-row]', l), open = r => { if (!r.classList.contains('on')) rs.forEach(x => x.classList.toggle('on', x === r)); };
    let t = 0;
    rs.forEach(r => {
      const a = r.querySelector('.rw');
      a.addEventListener('pointerenter', e => { if (wide.matches && e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(open, 70, r); } });
      a.addEventListener('pointerleave', () => clearTimeout(t));
      a.addEventListener('focus', () => { if (wide.matches) open(r); });
      a.addEventListener('click', e => { if (wide.matches || e.ctrlKey || e.metaKey) return; e.preventDefault(); const op = r.classList.contains('op'); rs.forEach(x => x.classList.toggle('op', x === r && !op)); a.setAttribute('aria-expanded', !op); });
    });
  });

  /* 3. header: slim after the first screen; the stroke moves to the part of the page that is being read */
  const navs = $('.sn').length ? $('.sn,.sp') : $('.mn'), ids = [...new Set(navs.flatMap(n => $('a[data-sec]', n).map(a => a.dataset.sec)))].map(i => document.getElementById(i)).filter(Boolean);
  const stroke = (n, a) => { const mk = n.querySelector('.mk'); $('a', n).forEach(x => x.classList.toggle('on', x === a)); mk.style.width = a ? a.offsetWidth + 'px' : 0; if (!a) return; mk.style.left = a.offsetLeft + 'px'; if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - 40, behavior: calm ? 'auto' : 'smooth' }); };
  let slim = null, was;
  const spy = e => {
    const s = scrollY > 120; if (s !== slim) root.classList.toggle('slim', slim = s);
    if (!ids.length) return;
    let cur = null; ids.forEach(p => { if (p.getBoundingClientRect().top < innerHeight * .45) cur = p.id; });
    if (scrollY < 10 && !cur && navs[0].classList.contains('mn')) cur = ids[0].id;
    if (cur !== was || !e || e.type !== 'scroll') { was = cur; navs.forEach(n => stroke(n, $('a[data-sec]', n).find(a => a.dataset.sec === cur))); }
  };
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();
  const here = () => { const n = $('.mn')[0]; if (!ids.length || navs[0] !== n) stroke(n, $('a', n).find(a => a.hasAttribute('aria-current'))); }; here(); addEventListener('resize', here);
  document.fonts && document.fonts.ready.then(() => { spy(); here(); });

  /* 4. done work: arrows, and the stroke below shows which part of the list is on the screen */
  $('[data-slide]').forEach(s => {
    const l = s.querySelector('.sl-l'), i = s.querySelector('.ml i'), p = s.querySelector('[data-prev]'), n = s.querySelector('[data-next]'), step = () => l.children[1].offsetLeft - l.children[0].offsetLeft;
    const show = () => { const w = l.scrollWidth, max = w - l.clientWidth; i.style.width = l.clientWidth / w * 100 + '%'; i.style.left = l.scrollLeft / w * 100 + '%'; p.disabled = l.scrollLeft < 4; n.disabled = l.scrollLeft > max - 4; };
    p.onclick = () => l.scrollBy({ left: -step(), behavior: calm ? 'auto' : 'smooth' }); n.onclick = () => l.scrollBy({ left: step(), behavior: calm ? 'auto' : 'smooth' });
    l.addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); show();
  });

  /* catalogue: the picture beside the list follows the pointer */
  $('[data-cat]').forEach(l => {
    const pv = $('.pv')[0], rs = $('[data-row]', l); let t = 0;
    const open = r => { rs.forEach(x => x.classList.toggle('on', x === r)); pv.innerHTML = r.querySelector('template').innerHTML; };
    rs.forEach(r => { const a = r.querySelector('a'); a.addEventListener('pointerenter', e => { if (wide.matches && e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(open, 70, r); } }); a.addEventListener('pointerleave', () => clearTimeout(t)); a.addEventListener('focus', () => { if (wide.matches) open(r); }); });
    rs[0].classList.add('on');
    /* what the search leaves is shown at once */
    $('[data-find]').forEach(f => f.addEventListener('input', () => setTimeout(() => { const v = rs.find(r => r.offsetParent); if (v && wide.matches) open(v); }, 30)));
  });

  /* terms: the bars grow when the chart comes into view, one second for two weeks */
  if (!calm) $('[data-times]').forEach(t => {
    $('li', t).forEach(l => { const a = parseFloat(l.style.getPropertyValue('--a')), b = parseFloat(l.style.getPropertyValue('--b')), i = $('i', l); i[0].style.setProperty('--s', a / 33); i[1].style.setProperty('--s', (b - a) / 33); i[1].style.setProperty('--d', a / 33 + 's'); });
    if (t.getBoundingClientRect().top < innerHeight) return;
    t.classList.add('wait'); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); t.classList.remove('wait'); } }, { threshold: .35 }).observe(t);
  });

  /* 5. tabs */
  $('[data-tabs]').forEach(w => {
    const b = $('[role=tab]', w), p = $('[role=tabpanel]', w), on = i => b.forEach((x, k) => { x.setAttribute('aria-selected', k === i); x.tabIndex = k === i ? 0 : -1; p[k].toggleAttribute('data-off', k !== i); });
    b.forEach((x, i) => { x.addEventListener('click', () => on(i)); x.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + b.length) % b.length; on(n); b[n].focus(); } }); });
  });

  /* 6. "Klausti kainos" takes the service into the form */
  document.addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) TM.pick(p.dataset.pick, p.dataset.txt); });
})();
