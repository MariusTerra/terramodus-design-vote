const Z={"T":[[114.3,99.0,-30,1.32,1.32],[-228.6,-231.0,30,1.32,1.32],[0.0,33.0,90,1.32,1.32]],"pastatu-skenavimas":[[44.3,230.1,-30,3.068,3.068],[-221.4,-127.8,30,1.023,-1.023],[-221.4,76.7,-90,1.023,1.023]],"matavimai-dronu":[[-239.8,161.5,30,2.769,2.769],[-159.9,-253.8,30,0.923,0.923],[79.9,69.2,30,0.923,0.923]],"irenginiu-skenavimas":[[-155.9,-240.0,30,1.2,1.2],[-52.0,180.0,-90,1.2,-1.2],[-52.0,180.0,30,1.2,1.2]],"fotogrametrija":[[-57.2,-99.0,90,2.64,2.64],[-57.2,165.0,-90,1.32,1.32],[-57.2,-99.0,30,1.32,1.32]],"statybos-kontrole":[[-155.9,240.0,-30,3.6,3.6],[-52.0,300.0,-30,1.2,1.2],[-52.0,180.0,-150,1.2,1.2]],"pastatu-breziniai":[[-310.0,59.7,30,3.58,3.58],[-310.0,59.7,-30,1.193,1.193],[103.3,-59.7,30,1.193,1.193]],"bim-modeliai":[[-129.9,-225.0,30,1.5,1.5],[-129.9,-225.0,90,1.5,1.5],[0.0,-150.0,90,1.5,1.5]],"modeliavimas-is-tasku-debesies":[[-99.0,-242.9,30,1.143,1.143],[-148.5,-100.0,90,1.143,1.143],[49.5,-42.9,90,1.143,1.143]],"reljefo-modeliai":[[-28.2,-130.2,30,1.952,1.952],[-310.0,32.5,30,1.302,1.302],[-197.3,-32.5,30,1.952,1.952]],"ortofoto":[[-171.5,-297.0,90,3.96,3.96],[-171.5,-33.0,30,1.32,-1.32],[-171.5,-33.0,30,1.32,1.32]],"teksturuoti-modeliai":[[-79.9,-253.8,30,0.923,0.923],[-159.9,253.8,-30,0.923,-0.923],[-79.9,-161.5,90,1.846,1.846]],"modeliai-maketams":[[-310.0,89.5,30,3.58,3.58],[0.0,149.1,-90,1.193,1.193],[0.0,-89.5,90,1.193,1.193]],"virtualus-turas":[[-173.2,-300.0,90,4.0,4.0],[-0.0,200.0,-90,1.0,1.0],[-173.2,200.0,30,1.0,1.0]],"grindu-lygumas":[[-310.0,29.8,30,3.58,3.58],[-103.3,-208.8,30,1.193,-1.193],[0.0,89.5,-150,1.193,1.193]],"deformacijos":[[-148.5,-42.9,-30,1.714,1.714],[148.5,-128.6,90,0.857,-0.857],[-148.5,-42.9,90,1.714,1.714]],"turiu-skaiciavimai":[[285.8,-33.0,150,1.32,1.32],[57.2,-165.0,150,1.32,1.32],[285.8,-33.0,-150,1.32,1.32]],"plotu-ataskaitos":[[-310.0,0.0,30,2.386,2.386],[-103.3,-119.3,30,1.193,1.193],[103.3,0.0,150,1.193,1.193]],"mobilusis-skenavimas":[[-232.5,-44.7,-30,0.895,0.895],[-310.0,89.5,-30,1.79,-1.79],[-232.5,134.2,-30,1.79,1.79]],"gatviu-panoramos":[[-47.2,-27.3,90,2.182,2.182],[-47.2,-27.3,-30,1.091,1.091],[-47.2,-27.3,-150,1.091,1.091]],"kelio-zenklu-duomenu-baze":[[-97.4,-300.0,90,2.25,2.25],[32.5,225.0,-90,0.75,0.75],[-97.4,225.0,30,0.75,0.75]],"gis-duomenu-bazes":[[52.0,-240.0,30,1.2,1.2],[259.8,240.0,-90,1.2,1.2],[-259.8,60.0,30,2.4,2.4]],"zeldiniu-inventorizacija":[[-132.9,76.7,-90,2.045,2.045],[-44.3,-76.7,90,1.023,-1.023],[-44.3,25.6,-30,2.045,2.045]],"sedr":[[-310.0,-119.3,30,3.58,3.58],[-310.0,0.0,30,1.193,-1.193],[206.7,59.7,150,1.193,1.193]],"suliniu-skenavimas":[[-239.8,161.5,30,2.769,2.769],[0.0,23.1,-90,0.923,0.923],[-79.9,161.5,30,0.923,0.923]]},D=["M0 0H100L150-86.603H50Z", "M0 0H300L350-86.603H50Z", "M0 0H200L150-86.603H50Z"];
/* Z = places of the three pieces of every sign: [x, y, turn, scale x, scale y] for S (short facet), B (bar), L (long facet). D = outlines of the pieces. */
(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], one = (s, r) => (r || document).querySelector(s), KIND = ['s', 'b', 'l'];
  const tf = q => `translate(${+q[0].toFixed(1)}px,${+q[1].toFixed(1)}px) rotate(${q[2]}deg) scale(${q[3]},${q[4]})`;
  const slugOf = a => (a.getAttribute('href') || '').replace(/\.html.*/, '');
  const svg = s => `<svg class="z" viewBox="-350 -350 700 700" aria-hidden="true">${KIND.map((k, i) => `<path class="${k}"${k === 'b' ? ' fill="url(#gb)"' : ''} d="${D[i]}" style="--t:${tf(Z[s][i])};--o:0px,0px"/>`).join('')}</svg>`;
  /* A piece turns the shorter way; the rhombus looks the same after half a turn, so it never turns more than 90 degrees. */
  const near = (i, q, was) => {
    const [x, y, r, kx, ky] = q, best = a => a + 360 * Math.round((was - a) / 360), a = best(r), t = r * Math.PI / 180;
    if (i || Math.abs(best(r + 180) - was) >= Math.abs(a - was)) return [x, y, a, kx, ky];
    const dx = 150 * kx, dy = -86.603 * ky; return [x + dx * Math.cos(t) - dy * Math.sin(t), y + dx * Math.sin(t) + dy * Math.cos(t), best(r + 180), kx, ky];
  };
  const mover = (...E) => { const cur = Z.T.map(q => q[2]); return s => { KIND.forEach((k, i) => { const q = near(i, Z[s][i], cur[i]); cur[i] = q[2]; E.forEach(el => $('.' + k, el).forEach(p => p.style.setProperty('--t', tf(q)))); }); E.forEach(el => el.classList.remove('off')); }; };

  /* First screen: the T comes apart into the sign of a need. When its three pieces stand still, a real picture is wiped over the biggest one, along its own side.
     Another need: the picture goes back, the pieces take their new places, the new picture opens. Pressed, the picture leaves the piece and stands up whole.
     It changes once by itself (under 5 s) and stops at the first touch. */
  const hero = one('[data-hero]');
  if (hero) {
    const box = one('.h-z', hero), W = JSON.parse(box.dataset.w), zz = one('.zz', box), over = zz.cloneNode(true), pv = one('.pv', box), a = $('.h-n a', hero), L = a.map(x => x.dataset.z), small = matchMedia('(max-width:760px)').matches;
    const got = {}, file = s => `../duom/d39/${s}${small ? '-s' : ''}.webp`, load = s => got[s] = got[s] || (() => { const i = new Image(); i.src = file(s); return i.decode().then(() => 1, () => 0); })();
    a[0].classList.add('on');
    /* the two pieces that may stand in front of the picture are drawn once more above it */
    over.classList.replace('zz', 'zo'); one('.s', over).remove(); pv.after(over);
    const go = mover(zz, over); let now = L[0], T = [], auto = 0, free = !TM.calm, moved = false;
    const later = (f, ms) => { if (TM.calm) f(); else T.push(setTimeout(f, ms)); }, halt = () => { free = false; clearTimeout(auto); };
    const open = s => load(s).then(ok => { if (ok && s === now) box.classList.add('in'); });
    const name = s => { pv.setAttribute('aria-label', W[s].t + ': visas vaizdas'); };
    const show = s => {
      if (s === now) return; T.forEach(clearTimeout); T = []; shut(); now = s; load(L[(L.indexOf(s) + 1) % L.length]);
      a.forEach(x => x.classList.toggle('on', x.dataset.z === s)); $('[data-c]', hero).forEach(p => { p.hidden = p.dataset.c !== s; });
      const was = box.classList.contains('in'), d = W[s]; box.classList.remove('in');
      later(() => {
        box.dataset.k = d.k; box.style.cssText = `--bw:${d.b[0]};--bh:${d.b[1]}`; pv.style.cssText = d.s; pv.href = s + '.html'; pv.innerHTML = `<img src="${file(s)}" alt="" draggable="false">`; name(s); go(s);
        later(() => open(s), 500);
      }, was ? 220 : 0);
    };
    got[L[0]] = one('img', pv).decode().then(() => 1, () => 0); name(L[0]); pv.setAttribute('role', 'button'); pv.draggable = false;
    setTimeout(() => { if (now === L[0]) { go(now); later(() => open(L[0]), 500); } }, TM.calm ? 0 : 200);
    addEventListener('load', () => { if (free) auto = setTimeout(() => show(L[1]), 3000); (small ? [L[1]] : L).reduce((p, s) => p.then(() => load(s)), got[L[0]]); });
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(n => addEventListener(n, halt, { passive: true, once: true }));
    $('[data-z]', hero).forEach(x => ['pointerenter', 'focus'].forEach(n => x.addEventListener(n, e => { if (e.pointerType === 'touch') return; halt(); show(x.dataset.z); })));

    /* the whole picture: the shown part grows out of its piece and the rest of the picture opens around it; on a wide screen it takes the whole first screen above the needs, on a phone the place of the sign */
    const txt = document.createElement('p'), x = document.createElement('i'); txt.className = 'pv-t'; x.className = 'pv-x'; x.setAttribute('aria-hidden', 'true');
    const whole = () => {
      const d = W[now], [cx, cy, cw] = d.c, [w0, h0] = d.n, s = pv.offsetWidth / cw, w = w0 * s, h = h0 * s, bw = small ? box.clientWidth : hero.clientWidth, bh = small ? box.clientHeight : one('.h-n', hero).offsetTop, k = Math.min(bw / w, (small ? Math.max(bh, bw * .75) : bh) / h), px = n => n.toFixed(1) + 'px';
      const l = (bw - w * k) / 2 - (small ? 0 : box.offsetLeft), t = small ? bh - h * k : (bh - h * k) / 2 - box.offsetTop;
      const f = new Image(); f.className = 'fl'; f.alt = ''; f.draggable = false; f.style.cssText = `left:${px(-cx * s)};top:${px(-cy * s)};width:${px(w)};height:${px(h)}`; f.src = `../img/${d.p}.webp`; $('.fl', pv).forEach(o => o.remove()); pv.append(f);
      const X = [px(-cx * s), px(w - cx * s)], Y = [px(-cy * s), px(h - cy * s)];
      pv.style.setProperty('--full', `polygon(${X[0]} ${Y[0]},${X[1]} ${Y[0]},${X[1]} ${Y[1]},${X[0]} ${Y[1]})`); pv.style.setProperty('--up', `translate(${px(l - pv.offsetLeft + cx * s * k)},${px(t - pv.offsetTop + cy * s * k)}) matrix(${k},0,0,${k},0,0)`);
      txt.textContent = d.t; txt.style.cssText = `left:${px(l)};bottom:${px(box.clientHeight - t - h * k)};max-width:${px(w * k)}`; x.style.cssText = `left:${px(l + w * k)};top:${px(t)}`; box.append(txt, x);
      pv.classList.add('on'); hero.classList.add('big'); pv.setAttribute('aria-expanded', true);
    };
    const shut = () => { if (!pv.classList.contains('on')) return; pv.classList.remove('on'); hero.classList.remove('big'); pv.setAttribute('aria-expanded', false); txt.remove(); x.remove(); };
    const step = d => { halt(); show(L[(L.indexOf(now) + d + L.length) % L.length]); }, big = () => pv.classList.contains('on');
    pv.addEventListener('click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); halt(); if (!moved) big() ? shut() : whole(); });
    hero.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); if (e.key === ' ' && e.target === pv) { e.preventDefault(); pv.click(); } });
    let iw = innerWidth; addEventListener('resize', () => { if (innerWidth !== iw) { iw = innerWidth; shut(); } });
    const b = document.createElement('button'); let x0 = null;
    b.type = 'button'; b.className = 'h-b'; b.setAttribute('aria-label', 'Kitas ženklas'); box.prepend(b); b.addEventListener('click', () => { if (!moved) big() ? shut() : step(1); });
    box.addEventListener('pointerdown', e => { x0 = e.clientX; }); box.addEventListener('pointerup', e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 24 && !big()) { moved = true; setTimeout(() => { moved = false; }, 60); step(d < 0 ? 1 : -1); } });
  }

  /* Every other sign starts as the T and builds itself when it comes into view. */
  if (!TM.calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); setTimeout(() => { e.target.classList.remove('off'); setTimeout(() => e.target.parentNode.classList.remove('now'), 700); }, i * 45); }), { threshold: .3 });
    $('.post .z,.kam .z,.rel .z,.au-n .z').forEach(s => { if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('off'); s.parentNode.classList.add('now'); io.observe(s); } });
  }

  /* Windows: the four corners of a piece walk to the corners of the stage. */
  $('[data-win]').forEach(b => {
    const w = $('.w', b), t = $('[data-w]:not(.w)', b);
    const set = i => { w.forEach(x => x.classList.toggle('on', x.dataset.w === i)); t.forEach(x => { const on = x.dataset.w === i || (i === '-1' && x.dataset.w === '-1'); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); };
    $('[data-w]', b).forEach(x => x.addEventListener('click', () => set(x.classList.contains('on') && x.dataset.w !== '-1' ? '-1' : x.dataset.w)));
    b.addEventListener('keydown', e => { if (e.key === 'Escape') set('-1'); });
    if (b.querySelector('.tabs') && b.querySelector('.w0 img.dwg')) { let own = false; b.addEventListener('pointerdown', () => { own = true; }); b.addEventListener('keydown', () => { own = true; }); setTimeout(() => { if (!own) set('0'); }, TM.calm ? 0 : 1300); }
  });

  /* Price: the bigger the piece, the more work. All pieces grow from the joint of the mark. */
  $('[data-parts]').forEach(b => {
    const kz = one('.kz', b), F = $('fieldset', b), sum = one('[data-sum]', b), val = i => +(one('input:checked', F[i]) || { value: 0 }).value;
    const DET = [['±2–3 mm'], ['±30 mm', '±15 mm'], ['LOD 200', 'LOD 300', 'LOD 400']], SRV = JSON.parse(b.dataset.parts), G = 77, X0 = 133, Y0 = -38, mm = Z.T[1][3] * 100, H = 86.603 / 100;
    /* joint of the mark in the coordinates of the T: the far end of the bar */
    const r = Z.T[1][2] * Math.PI / 180, jx = Z.T[1][0] + 3 * mm * Math.cos(r), jy = Z.T[1][1] + 3 * mm * Math.sin(r);
    const put = (k, ax, ay, bx, by, s) => { one('.' + k, kz).style.transform = `translate(${ax}px,${ay}px) scale(${s * G / mm}) translate(${-bx}px,${-by}px) ${tf(Z.T[KIND.indexOf(k)])}`; };
    const box = F[2].querySelector('div');
    const draw = first => {
      const d = val(0), z = val(1); if (!first || z !== 1) { const c = Math.min(val(2), DET[z].length - 1); box.innerHTML = DET[z].map((t, j) => `<label><input type="radio" name="d2" value="${j}"${j === c ? ' checked' : ''}><span>${t}</span></label>`).join(''); }
      paint();
    };
    const paint = () => {
      const k = [0, 1, 2].map(i => 1 + val(i) / 2), s = SRV[val(1)], t = i => one('input:checked+span', F[i]).textContent, low = x => /^[A-Z]{2}/.test(x) ? x : x[0].toLowerCase() + x.slice(1);
      put('b', X0, Y0, jx, jy, k[0]); put('s', X0, Y0, jx, jy, k[1]); put('l', X0, Y0 + G * k[1], jx, jy + mm, k[2]);
      const txt = `${t(0)}, ${low(t(1))}, ${t(2)}`; sum.hidden = false; sum.innerHTML = `${txt}. <a href="${s[0]}.html">${s[1]}</a>${val(0) < 2 ? ', ' + s[2] : ''}.`; b.pick = [s[0], txt];
    };
    b.addEventListener('change', e => { if (e.target.name === 'd2') paint(); else draw(); }); draw(true);
    one('[data-carry]', b).addEventListener('click', () => TM.pick(...b.pick));
  });

  /* The signs in the list of all services; the sign you press grows into the big one of the next page. */
  $('.all-list li a,.all-n a').forEach(a => { if (Z[slugOf(a)]) a.insertAdjacentHTML('afterbegin', svg(slugOf(a))); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'), s = a && one('.z:not(.nos)', a); if (s && !e.ctrlKey && !e.metaKey) { $('.zz,.h-z').forEach(x => { x.style.viewTransitionName = 'none'; }); s.style.viewTransitionName = 'sign'; } });
  addEventListener('pageshow', e => { if (e.persisted) { $('.z,.h-z').forEach(x => { x.style.viewTransitionName = ''; }); } });
  const mn = one('.mn'); if (mn) document.addEventListener('click', e => { if (!mn.contains(e.target)) mn.open = false; });
})();
