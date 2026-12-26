const P36 = {"walls": "M442 -91 464 -72 464 -32 445 -27 411 -27 411 -50 392 -89 391 -89 406 -105ZM464 96 464 130 442 151 406 165 390 148 392 147 411 110 411 90 447 90ZM215 -349 276 -349 276 -216 316 -216 333 -183 311 -158 289 -174 233 -174 233 -305 -139 -305 -139 -283 -194 -283 -194 -305 -383 -305 -383 -333 -234 -333 -234 -413 -219 -413 -219 -333 164 -333 164 -396 215 -396ZM316 277 276 277 276 409 127 409 127 368 234 368 234 234 289 234 305 221 330 249ZM215 -516 164 -516 164 -573 -85 -573 -85 -514 -219 -514 -219 -498 -234 -498 -234 -585 -306 -585 -306 -577 -330 -577 -330 -606 172 -606 172 -722 215 -722ZM215 -1013 215 -852 172 -852 172 -968 106 -968 106 -1013ZM-16 -1013 -16 -968 -120 -968 -120 -1013ZM-219 409 -219 368 -189 368 -189 344 -135 344 -135 368 -45 368 -45 409ZM-242 -1013 -242 -968 -352 -968 -352 -1013ZM-541 409 -541 466 -686 466 -686 425 -586 425 -586 -126 -641 -126 -641 -157 -641 -160 -641 -305 -642 -305 -642 -333 -598 -333 -598 -358 -544 -358 -544 -333 -520 -333 -520 -305 -556 -305 -556 286 -479 368 -392 368 -392 409ZM-584 -139 -584 -305 -636 -305 -636 -139ZM-541 -1071 -541 -1013 -468 -1013 -468 -968 -558 -968 -558 -606 -452 -606 -452 -577 -544 -577 -544 -550 -598 -550 -598 -577 -726 -577 -726 -601 -585 -601 -585 -1022 -640 -1022 -640 -1071ZM-1054 467 -1054 425 -973 425 -973 -129 -1112 -129 -1112 -306 -1164 -306 -1164 -333 -980 -333 -980 -357 -925 -357 -925 -333 -729 -333 -729 -305 -744 -305 -744 -225 -759 -225 -759 -305 -938 -305 -938 -281 -993 -281 -993 -305 -1035 -305 -1035 -141 -759 -141 -759 -157 -744 -157 -736 -157 -733 -157 -733 -126 -957 -126 -957 425 -872 425 -872 466ZM-1099 -143 -1049 -143 -1049 -292 -1099 -292ZM-1246 467 -1406 467 -1406 420 -1372 420 -1372 -88 -1298 -88 -1298 -305 -1372 -305 -1406 -305 -1406 -333 -1296 -333 -1296 -577 -1406 -577 -1406 -604 -848 -604 -848 -1022 -1406 -1022 -1406 -1071 -762 -1071 -762 -1022 -825 -1022 -825 -601 -810 -601 -810 -577 -925 -577 -925 -550 -976 -550 -976 -577 -1268 -577 -1268 -454 -1286 -454 -1286 -372 -1268 -372 -1268 -333 -1236 -333 -1236 -306 -1268 -306 -1268 -58 -1342 -58 -1342 425 -1238 425 -1238 467Z", "glass": "M-872 449 -686 449M-872 443 -686 443M-748 451 -748 441M-392 394 -219 394M-392 388 -219 388M-335 396 -335 386M-277 396 -277 386M-45 394 127 394M-45 388 127 388M12 396 12 386M69 396 69 386M192 -396 192 -516M198 -396 198 -516M190 -456 200 -456M429 90 429 -27M435 90 435 -27M427 32 437 32M194 -722 194 -852M200 -722 200 -852M192 -787 202 -787M316 233 400 159M312 228 396 154M400 -98 320 -168M396 -93 316 -163", "doors": "M-641 -126 -664 -36M-664 -36A92 92 0 0 1 -733 -126M-726 -601 -718 -684M-718 -684A84 84 0 0 0 -810 -601M-219 -414 -135 -417M-135 -417A84 84 0 0 0 -219 -498M-1234 -333 -1276 -390M-1276 -390A70 70 0 0 1 -1164 -333M-520 -318 -383 -318M-452 -314 -452 -322M-638 -139 -638 -305"};
/* 36 „360 laipsnių“: the scanner stands in a real room, its beam is the bar of the mark, 24 services x 15 degrees. */
(() => {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], RAD = Math.PI / 180, NS = 'http://www.w3.org/2000/svg';
  const { calm, clamp, lerp, ease, num } = TM, mod = (a, n) => ((a % n) + n) % n;
  const NAVY = '#1B2968', SKY = '#3FADE2', MINT = '#00DBB5', G1 = '#E1E1E1', G2 = '#B2B4B3';
  const pol = (a, r) => [r * Math.sin(a * RAD), -r * Math.cos(a * RAD)], f1 = v => v.toFixed(1), pt = (a, r) => pol(a, r).map(f1).join(' ');
  const arc = (a, c, r, s) => `M${pt(a, r)}A${f1(r)} ${f1(r)} 0 ${+(Math.abs(c - a) > 180)} ${s} ${pt(c, r)}`;
  const near = (a, to) => a + mod(to - a + 180, 360) - 180; /* the same direction, reached the short way */
  const E = (n, o, p) => { const e = document.createElementNS(NS, n); for (const k in o) e.setAttribute(k, o[k]); p.append(e); return e; };
  const seenOnce = (el, f, th) => { const o = new IntersectionObserver(r => { if (r.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold: th || 0 }); o.observe(el); };

  /* ---- the room: distances in 1440 directions and the points of the plan, sorted by direction; the drawing made from them ---- */
  let D = null, P = null, wait = null; const at = a => D[Math.floor(mod(a, 360) * 4)], plan = { wl: new Path2D(P36.walls), gl: new Path2D(P36.glass), dr: new Path2D(P36.doors) };
  const load = () => wait || (wait = fetch('../duom/d36/kambarys.bin').then(r => r.arrayBuffer()).then(buf => {
    const [N, n] = new Uint16Array(buf, 0, 2), xy = new Int16Array(buf.slice(4 + N * 3, 4 + N * 3 + n * 4)); D = new Uint16Array(buf, 4, N);
    P = { n, x: new Float32Array(n), y: new Float32Array(n), a: new Float32Array(n), h: new Uint8Array(buf, 4 + N * 3 + n * 4, n) };
    for (let i = 0; i < n; i++) { P.x[i] = xy[2 * i] / 10; P.y[i] = xy[2 * i + 1] / 10; P.a[i] = mod(Math.atan2(xy[2 * i], -xy[2 * i + 1]) / RAD, 360); }
  }));
  const first = a => { a = mod(a, 360); let l = 0, h = P.n; while (l < h) { const m = (l + h) >> 1; P.a[m] < a ? l = m + 1 : h = m; } return l % P.n; };

  /* ---- one dial. hero, cat: the beam turns; hero on the phone and wheel: the dial turns under the beam; kam: only some names; disc: the room alone, it rolls along the strip ---- */
  let ids = 0;
  function Dial(box) {
    const dial = $('.dial', box), kind = dial.dataset.dial, disc = kind === 'disc', cv = $('canvas', dial), cx = cv.getContext('2d'), beam = $('.beam', box), svg = $('.ring', dial), list = $('.names', dial), names = $$('.names li', dial);
    const cards = kind === 'hero' || kind === 'cat' ? $$('.now .cd') : [], id = 'b36-' + ++ids, A0 = dial.dataset.at * 15 + 7.5, o = { box, names, A0, onmove: null, onpick: null };
    let R = 0, rn = 0, rr = 0, S = 1, dpr = 1, wheel = false, b = A0, to = A0, rot = 0, on = -1, U = 20, k0 = 1, start = 0, len = 2100, raf = 0, last = 0, seen = new Uint8Array(720), drag = null, moved = 0;
    const lit = (box.parentNode.dataset.lit || '').split(',').filter(Boolean).map(Number), lits = lit.map(i => { names[i].classList.add('me'); return [i, E('path', { class: 'tile ' + names[i].className.match(/c-\w+/)[0] }, svg)]; });
    const tile = disc ? null : E('path', { class: 'tile' }, svg);
    const gr = E('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: -100 }, beam); E('stop', { offset: 0, 'stop-color': NAVY }, gr); E('stop', { offset: .1, 'stop-color': NAVY }, gr); E('stop', { offset: .72, 'stop-color': SKY }, gr);
    const m1 = E('path', { fill: MINT }, beam), m2 = E('path', { fill: MINT }, beam), bg = E('g', {}, beam), rod = E('path', { fill: `url(#${id})` }, bg), tx = E('text', { class: 'mt' }, bg);
    const sector = (i, r) => { const g = 1.5 / rn / RAD, a = i * 15 + g, c = i * 15 + 15 - g; return `M${pt(a, rn - 1)}A${rn - 1} ${rn - 1} 0 0 1 ${pt(c, rn - 1)}L${pt(c, r)}A${r} ${r} 0 0 0 ${pt(a, r)}Z`; };
    function layout() {
      const w = dial.offsetWidth / 2, pb = $('.pb', dial), bd = pb.offsetWidth, tn = pb.offsetHeight; if (!w) return;
      R = w; rn = disc ? R : R - tn; rr = disc ? R : rn - bd - 5; S = rr / 675; dpr = Math.min(window.devicePixelRatio || 1, 2.5, 2600 / 2 / R); wheel = getComputedStyle(dial).getPropertyValue('--wheel').trim() === '1';
      const vb = `${-R} ${-R} ${2 * R} ${2 * R}`, gap = 1.5 / rn / RAD, fs = clamp(bd * .62, 14, 18); svg.setAttribute('viewBox', vb); beam.setAttribute('viewBox', vb); $('.disc', svg).setAttribute('r', rr);
      $$('.ar', svg).forEach(p => { p.setAttribute('d', arc(+p.dataset.a + gap, +p.dataset.b - gap, rn - bd / 2, 1)); p.style.strokeWidth = bd; });
      $$('.tp', svg).forEach(p => { const low = !wheel && +p.dataset.low, r = rn - bd / 2 + (low ? fs * .36 : -fs * .36); p.setAttribute('d', low ? arc(+p.dataset.b, +p.dataset.a, r, 0) : arc(+p.dataset.a, +p.dataset.b, r, 1)); });
      $$('.at', svg).forEach(t => { t.style.fontSize = fs + 'px'; }); lits.forEach(([i, p]) => p.setAttribute('d', sector(i, R - 10)));
      cv.width = cv.height = Math.round(2 * R * dpr); U = clamp(rr * .085, 19, 26); if (wheel && !start) rot = -b;
      const old = seen; seen = new Uint8Array(720); if (P) for (let i = 0; i < 720;) { let j = i; while (j < 720 && old[j] === old[i] && j - i < 60) j++; if (old[i]) paint(i / 2, j / 2, old[i]); i = j; }
      on = -1; draw();
    }
    /* one sector of the room: 1 = points of the scan, 2 = the drawing made from them */
    function paint(a, c, how) {
      if (!P) return; for (let i = Math.floor(a * 2); i < Math.ceil(c * 2); i++) seen[mod(i, 720)] = how; if (!R) return;
      const fan = (r, e) => { cx.beginPath(); cx.moveTo(0, 0); for (let i = Math.floor((a - e) * 4); i <= Math.ceil(c * 4); i++) { const [x, y] = pol(i / 4 + .125, r || Math.min(D[mod(i, 1440)], 675)); cx.lineTo(x, y); } cx.closePath(); };
      cx.setTransform(dpr * S, 0, 0, dpr * S, R * dpr, R * dpr); cx.save(); fan(690, .4); cx.clip();
      cx.fillStyle = G1; cx.beginPath(); cx.arc(0, 0, 676, 0, 7); cx.fill();
      if (how > 1) { cx.save(); cx.beginPath(); cx.arc(0, 0, 675, 0, 7); cx.clip(); cx.fillStyle = NAVY; cx.fill(plan.wl, 'evenodd'); cx.strokeStyle = NAVY; cx.lineWidth = 3; cx.stroke(plan.gl); cx.stroke(plan.dr); cx.restore(); }
      cx.fillStyle = '#fff'; fan(0, .6); cx.fill();
      for (let q = 0, i = first(a - .5); q < P.n; q++, i = (i + 1) % P.n) {
        if (mod(P.a[i] - a + .5, 360) > c - a + .5) break;
        const wall = P.h[i] > 127, r = (wall ? 1.5 : 1.05) / S; if (how > 1 && wall) continue;
        cx.fillStyle = wall ? NAVY : how > 1 ? G2 : SKY; cx.fillRect(P.x[i] - r / 2, P.y[i] - r / 2, r, r);
      }
      cx.restore();
    }
    const all = how => { for (let x = 0; x < 360; x += 30) paint(x, x + 30, how); };
    /* the beam: the bar of the mark, cut by the wall; the two mint facets are the scanner */
    function shape(a, u, L) {
      const h = u * .433, t = h * .577, p = [[-h, -t]];
      for (let i = 0; i <= 12; i++) { const s = -h + h * i / 6, d = L || Math.min(at(a + Math.atan2(s, 300 * S) / RAD), 690) * S; p.push([s, -Math.sqrt(Math.max(1, d * d - s * s))]); }
      p.push([h, t]); return 'M' + p.map(q => q.map(f1).join(' ')).join('L') + 'Z';
    }
    function draw() {
      if (!R) return; const scr = b + rot, dist = D ? at(b) : 408;
      const u = lerp(rr * .34, U, k0), Le = lerp(3 * u, Math.min(dist, 690) * S, k0), ox = lerp(rr * .3, 0, k0), oy = lerp(-rr * .12, 0, k0), cxu = .862 * u, cyu = -.507 * u, O = [ox - cxu / 2, oy - cyu / 2], v = .98 * u, q = (x, y) => f1(O[0] + x) + ' ' + f1(O[1] + y);
      bg.setAttribute('transform', `translate(${f1(ox)} ${f1(oy)}) rotate(${f1(scr)})`); rod.setAttribute('d', shape(b, u, k0 < 1 || !D ? Le : 0)); gr.setAttribute('y2', f1(-Le));
      m1.setAttribute('d', `M${q(0, 0)}L${q(cxu, cyu)}L${q(cxu, cyu + v)}L${q(0, v)}Z`); m2.setAttribute('d', `M${q(-cxu, v + cyu)}L${q(0, v)}L${q(0, 2 * v)}L${q(-cxu, 2 * v - cyu)}Z`);
      if (wheel) dial.style.transform = `rotate(${rot.toFixed(2)}deg)`; else if (dial.style.transform) dial.style.transform = '';
      if (o.onmove) o.onmove(b); if (disc) return;
      /* the measured distance: on the bar itself, on a wheel above its end */
      const fs = wheel ? 19 : clamp(U * .74, 14, 19), fl = mod(scr, 360) >= 180 ? 1 : -1, end = wheel && !start; tx.textContent = k0 < 1 || !D ? '' : num(dist / 100, 2) + ' m'; tx.style.fontSize = fs + 'px'; tx.setAttribute('class', end ? 'mt up' : 'mt');
      tx.setAttribute('transform', end ? `translate(0 ${f1(-Math.min(Le + 24, rr - 12))})` : `translate(0 ${f1(-Math.max(U * .6 + fs * 1.7, Math.min(Le * .4, fs * 3.6)))}) rotate(${fl * 90}) translate(0 ${f1(fs * .35)})`);
      const i = Math.floor(mod(b, 360) / 15); if (i === on) return; on = i; names.forEach((n, j) => n.classList.toggle('on', j === i)); cards.forEach((n, j) => n.classList.toggle('on', j === i));
      tile.setAttribute('class', 'tile ' + names[i].className.match(/c-\w+/)[0]); tile.setAttribute('d', lit.length && !lit.includes(i) ? '' : sector(i, R));
      [0, 1, 23].forEach(d => { const p = cards.length && !start && !TM.phone && $('.ph', cards[(i + d) % 24]); if (p && p.dataset.src) { p.style.backgroundImage = `url(${p.dataset.src})`; delete p.dataset.src; } });
      if (o.onpick) o.onpick(i, names[i]);
    }
    function move(nb, how) { const a = Math.min(b, nb), c = Math.max(b, nb); if (c - a > .01) for (let x = Math.max(a, c - 360); x < c; x += 30) paint(x, Math.min(c, x + 30), how); b = nb; if (wheel && !start) rot = -b; draw(); }
    /* the first turn. hero: the mark becomes the scanner, then one full turn and the room is there; elsewhere only the turn */
    const hero = kind === 'hero', half = s => s < .5 ? 2 * s * s : 1 - 2 * (1 - s) * (1 - s);
    function intro(q) { const s = hero ? clamp((q - .2) / .8, 0, 1) : q; k0 = hero ? ease(clamp((q - .14) / .22, 0, 1)) : 1; if (s > 0) move(lerp(hero ? -60 : A0 - 360, hero ? 360 + A0 : A0, half(s)), 1); else draw(); }
    const tip = $('.tip', box), land = () => { start = 0; k0 = 1; on = -1; b = to = A0; if (wheel) rot = -b; draw(); if (tip) tip.classList.add('on'); };
    function tick(t) {
      raf = 0; const dt = Math.min(50, t - (last || t)); last = t;
      if (start) { const q = Math.min(1, (t - start) / len); intro(q); if (q >= 1) land(); }
      else { const d = to - b; if (Math.abs(d) < .04) { if (d) move(to, 2); last = 0; box.classList.remove('mv'); return; } move(b + d * (1 - Math.exp(-dt / 95)), 2); }
      wake();
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const turn = a => { if (tip && Math.abs(a - to) > 1) tip.classList.remove('on'); if (start) { start = 0; k0 = 1; b = mod(b, 360); a = near(b, a); all(1); } to = a; if (calm || !R) { move(to, 2); return; } box.classList.add('mv'); wake(); };
    const mid = a => Math.floor(a / 15) * 15 + 7.5, pick = i => turn(near(b, i * 15 + 7.5));
    const play = l => { if (calm || !R) { all(1); land(); } else { len = l; if (!hero) b = A0 - 360; start = performance.now(); wake(); } };
    Object.defineProperties(o, Object.getOwnPropertyDescriptors({ layout, paint, all, move, turn, mid, pick, play, land, get b() { return b; }, get to() { return to; }, get R() { return R; }, get wheel() { return wheel; }, get drag() { return drag; }, set b(v) { b = to = v; if (wheel) rot = -b; },
      still(q) { start = 0; if (q < .2) { b = -60; seen.fill(0); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); if (wheel) rot = -A0; } start = 1; intro(q); start = 0; cancelAnimationFrame(raf); raf = 0; } }));
    layout(); let w0 = dial.offsetWidth; new ResizeObserver(() => { if (dial.offsetWidth !== w0) { w0 = dial.offsetWidth; layout(); } }).observe(dial); document.fonts && document.fonts.ready.then(() => R && layout());
    if (hero && !calm) { if (wheel) rot = -A0; b = -60; k0 = 0; draw(); }
    if (disc) return o;

    /* pointing at a name */
    let dwell = 0; o.quiet = 0;
    list.addEventListener('pointerover', e => { const li = e.target.closest('li'); clearTimeout(dwell); if (e.pointerType !== 'mouse' || !li || drag) return; dwell = setTimeout(() => { if (performance.now() - o.quiet > 300) pick(names.indexOf(li)); }, 110); });
    list.addEventListener('pointerleave', () => clearTimeout(dwell));
    /* dragging: the computer turns the beam, the phone turns the dial */
    const ang = e => { const r = box.getBoundingClientRect(), y = wheel ? r.top + dial.offsetTop + R : r.top + r.height / 2, x = r.left + r.width / 2; return Math.atan2(e.clientX - x, y - e.clientY) / RAD; };
    box.addEventListener('pointerdown', e => { if (e.button) return; moved = 0; drag = { a: ang(e), id: e.pointerId, x: e.clientX, y: e.clientY, v: 0, t: e.timeStamp }; });
    addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return; if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      if (!moved && e.pointerType === 'touch' && Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x) * 1.2) { drag = null; return; } /* the finger scrolls the page */
      if (!moved) { moved = 1; box.classList.add('drag'); clearTimeout(dwell); } const a = ang(e), d = near(0, a - drag.a);
      if (wheel) { turn(to - d); drag.v = lerp(drag.v, -d / Math.max(8, e.timeStamp - drag.t), .4); } else turn(near(to, a)); drag.a = a; drag.t = e.timeStamp;
    });
    const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (moved) turn(mid(to + (wheel && e.type === 'pointerup' && e.timeStamp - drag.t < 80 ? clamp(drag.v * 260, -120, 120) : 0))); drag = null; box.classList.remove('drag'); setTimeout(() => { moved = 0; }, 30); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop); box.addEventListener('dragstart', e => e.preventDefault());
    /* a finger first turns the dial to the name, the second touch opens the page; a mouse opens it at once */
    let touch = false; box.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (!li) return; const i = names.indexOf(li); if (moved || (touch && i !== Math.floor(mod(to, 360) / 15))) { e.preventDefault(); if (!moved) pick(i); } }, true);
    /* keys: one stop for Tab, arrows turn by 15 degrees */
    const go = lit.length ? lit : names.map((_, i) => i), rove = i => names.forEach((n, j) => { n.firstChild.tabIndex = j === i ? 0 : -1; }); rove(lit.length ? go[0] : Math.floor(A0 / 15));
    list.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = go.indexOf(names.indexOf(e.target.closest('li'))); if (!s && e.key !== 'Home' && e.key !== 'End') return; e.preventDefault(); const j = go[e.key === 'Home' ? 0 : e.key === 'End' ? go.length - 1 : mod(i + s, go.length)]; rove(j); names[j].firstChild.focus({ preventScroll: true }); pick(j); });
    list.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) pick(names.indexOf(e.target.closest('li'))); });
    return o;
  }
  const dials = {}; $$('.dialbox').forEach(b => { dials[$('.dial', b).dataset.dial] = Dial(b); });
  const mini = $('[data-mini]'), ST = (() => { try { return sessionStorage; } catch (e) { return {}; } })();

  /* ---- first screen: over the dial the page wheel turns it once, then the page goes on; beside the dial it goes on at once. Native scrolling all the time ---- */
  const H = dials.hero;
  if (H) {
    const hero = $('.hero'), stage = $('.stage'), y0 = +ST['tm-y' + location.pathname] || 0; let pin = !calm && matchMedia('(hover:hover) and (pointer:fine)').matches && y0 < innerHeight * 1.5, done = !pin, sy = scrollY, idle = 0;
    const show = v => { pin = v && innerWidth > 900; hero.classList.toggle('pin', pin); }; show(pin);
    const swap = e => { const v = H.box.contains(e.target); if (!done && v !== pin && e.pointerType !== 'touch' && scrollY < (v ? 3 : 140)) show(v); };
    addEventListener('pointermove', swap, { passive: true }); addEventListener('wheel', swap, { passive: true });
    addEventListener('scroll', () => {
      const y = scrollY, r = hero.offsetHeight - stage.offsetHeight, top = hero.offsetTop - $('.hd').offsetHeight, d = clamp(y, top, top + r) - clamp(sy, top, top + r); sy = y; H.quiet = performance.now(); clearTimeout(idle);
      if (pin && r > 200) { if (d) H.turn(H.to + d / r * 360); idle = setTimeout(() => { H.turn(H.mid(H.to)); if (scrollY > top + r + stage.offsetHeight * .9) { done = true; const y1 = scrollY - r; show(false); scrollTo({ top: y1, behavior: 'instant' }); sy = scrollY; } }, 170); }
    }, { passive: true });
    H.onpick = i => { ST.a36 = i * 15 + 7.5; }; H.onmove = b => { if (mini) mini.style.transform = `rotate(${b.toFixed(1)}deg)`; };
    load().then(() => { if (scrollY > innerHeight) { H.all(1); H.land(); } else H.play(2100); });
    window.D36 = { go: H.turn, all: H.all, intro: H.still, land: H.land, dials };
  } else {
    window.D36 = { dials };
    /* the small dial in the header turns from the page before to this one */
    if (mini) { const a = +mini.dataset.mini, was = parseFloat(ST.a36); if (!calm && was === was && was !== a) { mini.style.transform = `rotate(${near(a, was)}deg)`; requestAnimationFrame(() => requestAnimationFrame(() => { mini.style.transition = 'transform .7s cubic-bezier(.3,0,.1,1)'; mini.style.transform = `rotate(${a}deg)`; })); } ST.a36 = a; }
  }
  if (dials.cat) {
    const c = dials.cat, slug = c.names.map(n => n.firstChild.getAttribute('href')), by = a => a && slug.indexOf(a.getAttribute('href'));
    load().then(() => c.play(1500));
    const inp = $('main [data-find]'); inp.addEventListener('input', () => { if (!inp.value.trim()) return; const i = by($('main [data-list] [data-q]:not([hidden]) a')); if (i >= 0) c.pick(i); });
    $('main [data-list]').addEventListener('pointerover', e => { const i = by(e.target.closest('[data-q] a')); if (e.pointerType === 'mouse' && i >= 0) c.pick(i); });
  }
  if (dials.kam) load().then(() => dials.kam.play(1500));
  if (dials.wheel) { /* the end of a service page: the dial turns by 15 degrees to the next one */
    const w = dials.wheel, sec = $('.rat'), a = $('.rn', sec), t = $('b', a), s = $('span', a), here = Math.round((w.A0 - 7.5) / 15);
    w.onpick = (i, li) => { const l = li.firstChild; if (i === here && !w.go) return; a.href = l.href; t.textContent = l.title; s.textContent = i === mod(here + 1, 24) ? 'Kita paslauga' : i === here ? 'Dabar skaitote' : i === mod(here - 1, 24) ? 'Ankstesnė paslauga' : 'Paslauga'; sec.className = 'rat ' + li.className.match(/c-\w+/)[0]; };
    seenOnce(sec, () => load().then(() => { w.all(2); w.land(); setTimeout(() => { w.go = 1; w.pick(mod(here + 1, 24)); }, calm ? 0 : 350); }), .35);
  }

  /* ---- the strip: the same turn unrolled. The disc rolls under it: its edge is exactly as long as the strip ---- */
  const strip = $('[data-strip]'), Z = dials.disc;
  if (strip && Z) {
    const film = $('.film', strip), pic = $('img', film), fog = $('.fog', strip), ln = $('.ln', strip), mk = $('.pt', strip), t = $('.mt2', strip), roll = Z.box.parentNode, HOR = 31 / 66, REST = 226; let W = 0, pan = false, mv = HOR, ma = 0, G = null, run = 0, gl = 0, free = false;
    const size = () => { pan = getComputedStyle(film).overflowX === 'auto'; W = pan ? pic.offsetWidth : strip.clientWidth; roll.style.setProperty('--r', W / 2 / Math.PI + 'px'); Z.layout(); };
    const deep = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 188; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); G = x.getImageData(0, 0, 1024, 188).data; label(); }; im.src = '../duom/d36/gylis.webp'; };
    /* the distance to the very spot in the picture, in metres */
    const far = (a, v) => { if (!G) return 0; const x = clamp(Math.floor(a / 360 * 1024), 0, 1023), y = clamp(Math.floor(v * 188), 0, 187); for (let r = 0; r < 12; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r || 1) { const X = x + i, Y = y + j; if (X < 0 || X > 1023 || Y < 0 || Y > 187) continue; const k = (Y * 1024 + X) * 4, d = G[k] * 256 + G[k + 1]; if (d) return d / 1000; } return 0; };
    function label() { const d = far(ma, mv) || (D ? at(ma) / 100 : 0), x = pan ? strip.clientWidth / 2 : ma / 360 * W, left = !pan && ma > 325; t.textContent = d ? num(d, 2) + ' m' : ''; mk.style.transform = `translate(${f1(x)}px,${f1(mv * strip.clientHeight)}px)`; t.style.transform = `translate(${f1(x + (left ? -18 : 18))}px,${f1(mv * strip.clientHeight)}px) translate(${left ? -100 : 0}%,-50%)`; strip.setAttribute('aria-valuenow', Math.round(ma)); strip.setAttribute('aria-valuetext', t.textContent); }
    Z.onmove = b => { const x = pan ? strip.clientWidth / 2 : b / 360 * W; ln.style.transform = `translateX(${f1(x)}px)`; Z.box.style.transform = `translateX(${f1(x - Z.R)}px)`; if (!free) { ma = clamp(b, 0, 360); label(); } };
    const aim = (a, v) => { a = clamp(a, 0, 359.9); if (run) stop(); free = true; ma = a; mv = v; label(); if (pan) { free = false; film.scrollLeft = a / 360 * W; } else Z.turn(a); };
    const stop = () => { cancelAnimationFrame(run); run = 0; Z.all(1); fog.style.display = 'none'; Z.b = Z.b; };
    const start = () => {
      const t0 = performance.now(), L = pan ? 1500 : 3000; let back = 0;
      const f = t => {
        let q = clamp((t - t0) / L, 0, 1); const e = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
        if (pan) { film.scrollLeft = e * 105 / 360 * W; if (q < 1) run = requestAnimationFrame(f); else run = 0; return; }
        if (q < 1) { Z.move(e * 360, 1); fog.style.left = e * 100 + '%'; } else { back = back || t; const k = clamp((t - back - 250) / 1300, 0, 1), g = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); fog.style.display = 'none'; Z.move(lerp(360, REST, g), 2); if (k >= 1) { run = 0; Z.b = REST; return; } }
        run = requestAnimationFrame(f);
      };
      run = requestAnimationFrame(f);
    };
    size(); new ResizeObserver(size).observe(strip); if (calm || pan) fog.style.display = 'none'; else Z.b = 0; Z.layout();
    seenOnce(strip, () => { deep(); load().then(() => { if (calm || pan) Z.all(1); if (calm) { if (pan) film.scrollLeft = 105 / 360 * W; else { Z.b = REST; Z.layout(); } } else start(); }); }, .45);
    film.addEventListener('scroll', () => { if (pan) { free = false; Z.move(film.scrollLeft / W * 360, run ? 1 : 2); } }, { passive: true });
    ['pointerdown', 'wheel', 'touchstart'].forEach(n => film.addEventListener(n, () => { cancelAnimationFrame(gl); if (pan && run) { cancelAnimationFrame(run); run = 0; } }, { passive: true }));
    strip.addEventListener('pointermove', e => { if (pan || e.pointerType === 'touch') return; const r = strip.getBoundingClientRect(); aim((e.clientX - r.left) / r.width * 360, clamp((e.clientY - r.top) / r.height, 0, 1)); });
    /* a finger moves the strip; a tap brings the touched spot to the line and measures it */
    const glide = a => { cancelAnimationFrame(gl); const x0 = film.scrollLeft, x1 = a / 360 * W, t0 = performance.now(), f = t => { const q = calm ? 1 : clamp((t - t0) / 420, 0, 1); film.scrollLeft = lerp(x0, x1, ease(q)); if (q < 1) gl = requestAnimationFrame(f); }; gl = requestAnimationFrame(f); };
    strip.addEventListener('click', e => { const r = strip.getBoundingClientRect(), v = clamp((e.clientY - r.top) / r.height, .04, .96); if (pan) { mv = v; glide(clamp((film.scrollLeft + e.clientX - r.left - r.width / 2) / W * 360, 0, 359.9)); } else aim((e.clientX - r.left) / r.width * 360, v); });
    strip.addEventListener('keydown', e => { const s = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 45, PageDown: -45 }[e.key]; if (!s && e.key !== 'Home' && e.key !== 'End') return; e.preventDefault(); aim(e.key === 'Home' ? 0 : e.key === 'End' ? 359 : ma + s, HOR); });
    window.D36.strip = { aim, Z };
  }

  /* ---- one of several (for whom we work, finished jobs): the picture comes in with one turn of the beam ---- */
  const choose = (ul, sel, tap) => { const li = [...ul.children]; let was = null; const set = x => { const p = li.find(y => y.classList.contains('on')); if (p === x) return; if (was) was.classList.remove('was'); if (p) { p.classList.remove('on'); p.classList.add('was'); was = p; } x.classList.add('on'); x.classList.remove('was'); };
    li.forEach(x => { const a = $(sel, x); a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(x)); a.addEventListener('focus', () => a.matches(':focus-visible') && set(x)); if (tap) a.addEventListener('click', e => { if (matchMedia('(max-width:700px)').matches) { e.preventDefault(); if (x.classList.contains('on')) x.classList.remove('on'); else set(x); } else if (!x.classList.contains('on')) { e.preventDefault(); set(x); } }); }); };
  $$('.aud').forEach(u => choose(u, '.tb', true)); $$('.wl2').forEach(u => choose(u, 'a'));
  /* the list over the page: every group keeps its colour, also when a search changes the order */
  $$('.all-list>*').forEach((e, i) => { const c = ['c-navy', 'c-sky', 'c-mint', 'c-g2'][i]; if (c && $('h3', e)) e.classList.add(c); });
  $$('.mn').forEach(m => m.addEventListener('click', e => { if (e.target.closest('a')) m.open = false; }));
})();
