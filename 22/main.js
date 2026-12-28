window.D22={"c":[62,-92,160],"d":300,"el":20,"az":200,"p":{"pastatu-skenavimas":{"a":[40.9,-137,173.6],"az":216,"el":20,"d":190,"hm":84,"y":0.5,"w":"vartų bokštas"},"matavimai-dronu":{"a":[21.38,-92.1,169.45],"az":243,"el":48,"d":170,"hm":75,"y":0.64,"w":"stogas"},"irenginiu-skenavimas":{"a":[7.98,-127.4,177.3],"az":264,"el":24,"d":95,"hm":25,"y":0.46,"w":"dūmtraukis","lf":1},"fotogrametrija":{"a":[17.82,-79.23,156.96],"az":286,"el":11,"d":105,"hm":38,"y":0.66,"w":"akmens mūras"},"statybos-kontrole":{"a":[18.47,-47,164.36],"az":306,"el":22,"d":120,"hm":52,"y":0.64,"w":"bokšto siena"},"pastatu-breziniai":{"a":[40.95,-131.37,163.55],"az":338,"el":22,"d":115,"hm":46,"y":0.62,"w":"fasadas"},"bim-modeliai":{"a":[88,-32,178.3],"az":350,"el":30,"d":150,"hm":64,"y":0.46,"w":"visas pastatas"},"modeliavimas-is-tasku-debesies":{"a":[100,-50,180.3],"az":12,"el":42,"d":170,"hm":80,"y":0.6,"w":"taškų debesis"},"reljefo-modeliai":{"a":[102.7,-1.4,149.1],"az":36,"el":38,"d":170,"hm":84,"y":0.66,"w":"žemės paviršius"},"ortofoto":{"a":[50.17,-84.09,152.18],"az":53,"el":88.5,"d":400,"hm":118,"y":0.62,"w":"sklypas iš viršaus"},"teksturuoti-modeliai":{"a":[107.16,-50.11,166.3],"az":74,"el":18,"d":120,"hm":46,"y":0.6,"w":"plytų siena"},"modeliai-maketams":{"a":[73.5,-50.6,189.6],"az":95,"el":34,"d":330,"hm":150,"y":0.46,"w":"visa vieta"},"virtualus-turas":{"a":[47.7,-92.3,151.77],"az":116,"el":9,"d":44,"hm":25,"y":0.78,"w":"kiemas"},"grindu-lygumas":{"a":[48.6,-88.5,151.92],"az":137,"el":40,"d":130,"hm":58,"y":0.66,"w":"kiemo danga"},"deformacijos":{"a":[57.4,-141.17,157.26],"az":159,"el":12,"d":100,"hm":42,"y":0.66,"w":"mūro siena"},"turiu-skaiciavimai":{"a":[66.05,-164.7,149.41],"az":178,"el":24,"d":130,"hm":56,"y":0.68,"w":"šlaitas"},"plotu-ataskaitos":{"a":[90.89,-56.42,178.3],"az":200,"el":40,"d":150,"hm":62,"y":0.62,"w":"stogo plotas"},"mobilusis-skenavimas":{"a":[-37.48,-195.73,147.6],"az":200,"el":34,"d":95,"hm":46,"y":0.7,"w":"važiuojamoji dalis","st":1},"gatviu-panoramos":{"a":[10.45,-213.18,147.6],"az":262,"el":7,"d":60,"hm":24,"y":0.76,"w":"gatvė","st":1},"kelio-zenklu-duomenu-baze":{"a":[63.72,-224.69,151.5],"az":116,"el":9,"d":34,"hm":13,"y":0.46,"w":"kelio ženklas","st":1},"gis-duomenu-bazes":{"a":[42.46,-224.93,147.6],"az":200,"el":44,"d":60,"hm":24,"y":0.66,"w":"stop linija","st":1},"zeldiniu-inventorizacija":{"a":[4.25,-206.24,156.1],"az":186,"el":13,"d":80,"hm":29,"y":0.5,"w":"medis","st":1},"sedr":{"a":[54.22,-221.55,147.6],"az":172,"el":34,"d":60,"hm":24,"y":0.66,"w":"šaligatvis","st":1},"suliniu-skenavimas":{"a":[56.16,-224.71,147.6],"az":160,"el":42,"d":40,"hm":13,"y":0.66,"w":"šulinio dangtis","st":1}},"need":{"pastatu-breziniai":[73.5,-50.6,189.6],"grindu-lygumas":[46.9,-83.46,152.2],"pastatu-skenavimas":[10.3,-131.5,182.4],"bim-modeliai":[98,-51.5,180],"fotogrametrija":[101.88,-57.58,167.06],"statybos-kontrole":[71.4,-142.7,181.3],"mobilusis-skenavimas":[-82.58,-179.32,147.6],"kelio-zenklu-duomenu-baze":[63.72,-224.69,151.6]},"sides":[5,20,35,48,60,75,90,105,120,135,150,165,180,192,205,215,225,240,255,265,280,293,306,320,335,350]};
/* 22 Orbita: one flight round a scanned place. Every stop is one service: its flag stays where it is, the place turns under it until the pole stands on the right spot.
   While the camera moves, sparse live points are drawn; where it rests, the dense scan of exactly the same view is laid over them. Without WebGL and in calm mode only the dense pictures change. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const D = window.D22, { lerp, clamp, calm } = TM, R = Math.PI / 180, small = TM.phone, wide = matchMedia('(min-width:1000px)');
  const mod = (a, n) => ((a % n) + n) % n, turn = (a, b) => mod(b - a + 180, 360) - 180, smooth = t => t * t * (3 - 2 * t);

  /* list of all services: the place of the service under the pointer */
  const see = $('.see'); if (see) {
    const show = e => { const li = e.target.closest && e.target.closest('[data-s]'); if (!li || see.dataset.s === li.dataset.s || !see.offsetWidth) return; const s = see.dataset.s = li.dataset.s, im = new Image(); im.onload = () => { if (see.dataset.s !== s) return; const m = $('img', see); m.src = im.src; m.style.cssText = li.dataset.c; $('b', see).textContent = $('b', li).textContent; $('.pole', see).style.setProperty('--y', li.dataset.y); }; im.src = li.dataset.i; };
    document.addEventListener('pointerover', show); document.addEventListener('focusin', show);
  }
  const stage = $('.stage'); if (!stage) return;
  const orb = $('.orb'), view = $('.view', stage), cv = $('canvas', stage), poster = $('.poster', stage), arts = $$('.st', stage), N = arts.length, ids = arts.map(a => a.dataset.p), bar = $('.bar', stage);

  /* ---------- camera: what is looked at (t), from which side (az, el, d), px per unit of the image plane (s) and where t falls on the screen (x, y) ---------- */
  let W = 2, H = 2, P = [], put = [];
  const win = (l, r, t, b) => ({ l, r, t, b });
  const side0 = az => D.sides.reduce((m, k) => Math.abs(turn(az, k)) < Math.abs(turn(az, m)) ? k : m);
  function whole(az) { return { t: D.c, az, el: D.el, d: D.d, w: win(-.44, .44, .155, -.275), img: `../duom/d22/a${az}${small ? '-m' : ''}.webp`, k: 1, g: 0, f0: -400, f1: -300 }; }
  function pose(id, i) {
    const w = wide.matches; let p;
    if (id === 'start') {
      const vh = Math.min(H, innerHeight - Math.max(0, orb.offsetTop) - (w ? 0 : 57)); /* the part of the scene that is on the screen before scrolling */
      if (w) { p = whole(D.az); Object.assign(p, { w: win(-1.16, .62, .155, -.35), img: '../duom/d22/pradzia.webp', g: 1 }); const top = 3 * $('.nf', arts[0]).offsetHeight + 34; p.s = Math.min(vh * 1.8, W, (vh - top - 2) / .408); p.x = W * .7; p.y = Math.max(.405 * vh, top + .083 * p.s, vh - .345 * p.s); }
      else { p = whole(205); const f = $('.flags', arts[0]), y0 = f.offsetTop + f.offsetHeight; p.s = Math.min(W * 1.62, (vh - y0 - 8) / .35); p.x = W / 2; p.y = vh - .255 * p.s; const l = (p.y + .022 * p.s - f.offsetTop).toFixed(1) + 'px'; put.push(() => f.style.setProperty('--l', l)); }
      return p;
    }
    const q = D.p[id], a = arts[i], f = $('.ban', a), tx = $('.tx', a);
    const rs = $('.res', a); a.rb = rs ? f.offsetHeight + rs.offsetHeight : 0; const pic = $('.pic', a), duo = pic && pic.classList.contains('duo'); let x = w ? Math.min(.72 * W, Math.max(.62 * W, .52 * Math.max(80, H - (bar ? 60 : 0)) + tx.offsetLeft + tx.offsetWidth + 18)) : W * .6, D2 = null;
    if (duo) { /* scan and drawing of one facade in one frame under the flag; the pole stands on the border of the two and takes the flag with it */
      const [su, sv] = pic.dataset.o.split(' ').map(Number), m = $('.im img', pic), A = m.getAttribute('height') / m.getAttribute('width'), l = w ? tx.offsetLeft + tx.offsetWidth + 34 : 12, lo = f.offsetHeight + (w ? 10 : rs ? rs.offsetHeight + 6 : 6), hi = (w ? H - 20 : tx.offsetTop - 4), bw = W - l - (w ? 20 : 4), iw = Math.min(bw, (hi - lo) / A), ih = iw * A, y = lo + (hi - lo - ih) * (w ? .6 : .7), x0 = l + (bw - iw) * su;
      x = x0 + su * iw; /* the same for every size of the picture, so the flag and its title keep their width */ D2 = { own: { x, y: y + sv * ih, box: [0, 0, W, H], im: [x0, y, iw, ih] }, img: '' };
    }
    const y0 = w ? 0 : f.offsetHeight, y1 = w ? H - (bar ? 60 : 0) : tx.offsetTop, h = Math.max(80, y1 - y0), L = w ? .56 : .80, T = w ? 1 : .56;
    put.push(() => { a.style.setProperty('--x', w || duo ? x.toFixed(1) + 'px' : '60%'); if (!orb) a.style.setProperty('--rh', f.offsetHeight + 'px'); a.style.setProperty('--by', w ? 'var(--bh)' : y0 + 'px'); }); /* the points begin to the right of the words */
    if (duo) return D2; const u = q.hm / q.d; let own = null;
    if (pic) { /* the service's own picture: its spot stands under the pole */
      const [su, sv, all] = pic.dataset.o.split(' ').map(Number), m = $('.im img', pic), A = m.getAttribute('height') / m.getAttribute('width');
      const l = w ? tx.offsetLeft + tx.offsetWidth + 30 : 0, t = w && !orb ? 0 : f.offsetHeight, bw = W - l, bh = y1 - t, lo = w && !orb ? f.offsetHeight : 0, px = x - l, fit = [px / su, (bw - px) / (1 - su), (all ? bh - lo : bh) / A];
      const iw = all ? Math.min(...fit) : Math.max(...fit), ih = iw * A, py = all ? lo + (bh - lo - ih) / 2 + sv * ih : Math.min(Math.max(lo + (Math.min(bh, orb ? bh : innerHeight - stage.getBoundingClientRect().top - scrollY) - lo) * .56, bh - (1 - sv) * ih), sv * ih); /* the spot is on the screen before scrolling */
      own = { x, y: t + py, box: [l, t, bw, bh], im: [px - su * iw, py - sv * ih, iw, ih] };
      if (!orb) return { own, img: '' };
      if (w) { /* the scanned place steps back into the corner beside the flag */
        const cw = W - x, ch = f.offsetHeight; let o;
        if (q.st) { const k = Math.max(ch, cw / 1.36); o = { t: q.a, az: q.az, el: q.el, d: q.d, w: win(-.8 * u, .56 * u, (q.y + .02) * u, -(1.02 - q.y) * u), img: `../duom/d22/st-${id}-m.webp`, s: k / u, x: x + cw * .588, y: Math.min(Math.max(.62 * ch, ch - (1.02 - q.y) * k), (q.y + .02) * k), k: 0, g: 1 }; }
        else { const az = side0(q.az); o = whole(az); o.img = `../duom/d22/a${az}-m.webp`; o.s = Math.min(ch / .43, cw / .88) * .98; o.x = x + cw / 2; o.y = ch / 2 - .06 * o.s; }
        return Object.assign(o, { own, f0: x - 30, f1: x });
      }
    }
    const low = !w && q.st && !own, K = Math.max(h, (W - x) / T, w ? 0 : x / L) * (low ? 1.25 : 1); /* K: screen height of hm metres; low: on phones the street lies down on the words, no empty band under it */
    return { own, t: q.a, az: q.az, el: q.el, d: q.d, w: win(-L * u, T * u, (q.y + .02) * u, -(1.02 - q.y) * u), img: own ? '' : `../duom/d22/st-${id}${w ? '' : '-m'}.webp`, s: K / u, x, y: low ? y1 - .075 * K : y0 + q.y * h, k: q.st ? 0 : 1, g: q.st ? 1 : 0, f0: w ? x - .52 * K : -400, f1: w ? x - .34 * K : -300 };
  }
  const eyeOf = p => { const a = p.az * R, e = p.el * R; return [p.t[0] + p.d * Math.sin(a) * Math.cos(e), p.t[1] + p.d * Math.cos(a) * Math.cos(e), p.t[2] + p.d * Math.sin(e)]; };
  function fly(a, b, t) { /* step back, turn the short way round, come closer again */
    const e = smooth(t) * .7 + (1 - Math.pow(1 - t, 3)) * .3, k = Math.sin(Math.PI * e), da = turn(a.az, b.az), L = Math.hypot(a.t[0] - b.t[0], a.t[1] - b.t[1], a.t[2] - b.t[2]), back = Math.max(0, Math.min(270, 88 + L * 1.1 + Math.abs(da) * .6) - Math.sqrt(a.d * b.d)), o = {};
    for (const n of ['x', 'y', 'k', 'g']) o[n] = lerp(a[n], b[n], e);
    for (const n of ['f0', 'f1']) o[n] = lerp(a[n], b[n], b.f0 > a.f0 ? Math.min(1, t * 5) : e); /* the place of the words is cleared at once */
    o.az = a.az + da * e; o.el = lerp(a.el, b.el, e) + Math.max(0, 33 - (a.el + b.el) / 2) * .6 * k; o.d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), e)) + back * k * .8; o.s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), e)); o.t = a.t.map((v, i) => lerp(v, b.t[i], e)); return o;
  }
  function toPx(p, q) {
    const eye = eyeOf(p), a = p.az * R, e = p.el * R, dx = q[0] - eye[0], dy = q[1] - eye[1], dz = q[2] - eye[2], sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e), w = -(dx * sa * ce + dy * ca * ce + dz * se);
    return { x: p.x + p.s * (-dx * ca + dy * sa) / w, y: p.y - p.s * (-dx * sa * se - dy * ca * se + dz * ce) / w };
  }
  const rect = p => [p.x + p.w.l * p.s, p.y - p.w.t * p.s, (p.w.r - p.w.l) * p.s, (p.w.t - p.w.b) * p.s];

  /* ---------- picture: live points, and the dense still laid over them by the graphics card ---------- */
  const POST = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 uv;uniform sampler2D uC,uD,uS;uniform vec2 uPx,uNF;uniform float uE,uRad;uniform vec3 uBg;uniform vec4 uW,uV;out vec4 o;
float ln(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
const vec2 K[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.71,.71),vec2(-.71,.71),vec2(.71,-.71),vec2(-.71,-.71));
void main(){
float z=texture(uD,uv).r;vec4 c=texture(uC,uv);bool bg=z>=1.;float a=bg?0.:c.a,l=bg?0.:log2(ln(z)),s=0.;
if(!bg)for(int i=0;i<8;i++){float d=texture(uD,uv+K[i]*uPx*uRad).r;if(d<1.)s+=max(0.,l-log2(ln(d)));}
vec3 col=mix(uBg,c.rgb,a);col*=mix(1.,exp(-s*3.75*uE),a);
if(uV.x>0.){vec2 q=uv*uW.xy+uW.zw;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){
 float d=clamp((uV.x*(1.+uV.w)-uv.x)/uV.w,0.,1.)*uV.y;vec2 g=gl_FragCoord.xy/uV.z,id=floor(g);float n=hash(id);
 float r=1.3*smoothstep(n*.72,n*.72+.28,d);if(length(fract(g)-.5)<r)col=texture(uS,q).rgb;}}
o=vec4(col,1.);}`;
  const can = !calm && cv && window.TM3D && window.WebGL2RenderingContext; let G = null, gl = null, sh = null; const castle = [], street = [], less = small || TM.slow, SIZE = [1.3, .92, .62], SIZG = [.5, .32];
  /* next to the text fewer and fewer points are left. uB: width of the view, where nothing is left, where everything is */
  function make() { /* the graphics card is asked for only when the page is already on the screen */
    try { G = TM3D(cv, { dpr: small ? 2 : 1.5, edl: .3, rad: 1.2, bg: [1, 1, 1], post: POST }); gl = G.gl; sh = G.shader({ pos: `vec4 s=uP*uV*vec4(p,1.);float x=((s.x/s.w*.5+.5)*uB.x-uB.y)/(uB.z-uB.y);if(hash(id*2.17+3.)>x){gl_Position=vec4(2.);gl_PointSize=0.;return;}` }); } catch (e) { G = null; }
    stage.classList.add(G ? 'gl' : 'flat'); return G;
  }
  let loading = 0, gear = 0, dirty = 1; /* gear 1: fewer points, 2: only the coarse ones, 3: no flight, the dense pictures change by themselves */
  let moved1 = null; const moves = () => { if (moved1) { moved1(); moved1 = null; } };
  async function load() { /* coarse level first, finer ones when nothing else is waiting */
    if (!G || loading) return; loading = 1;
    const get = async (l, v, f) => { if (gear && v) return; let u = f; try { if (v) { const a = await fetch(f); if (!a.ok) throw 0; u = URL.createObjectURL(await a.blob()); while (F || drag) await new Promise(r => setTimeout(r, 150)); if (gear) throw 0; } /* downloaded once, unpacked only while nothing moves */ const r = await TMC.get(u); l[v] = G.cloud(r.o, r.s).add(r.data, r.n); dirty = 1; wake(); } catch (e) { } if (u !== f) URL.revokeObjectURL(u); await new Promise(r => setTimeout(r, 200)); };
    const c = v => get(castle, v, `../duom/aplink/${v}.bin`), s = v => get(street, v, `../duom/d22/gatve-${v}.bin`), first = () => cur > 0 ? 0 : new Promise(r => moved1 = r);
    if (!orb) { if (D.p[ids[0]].st) { await s(0); less || await s(1); } else { await c(0); await c(1); less || await c(2); } }
    else if (small) { await c(0); await first(); await c(1); await s(0); } else { await c(0); await s(0); await c(1); await first(); if (!less) { await s(1); await c(2); } }
  }
  const tex = new Map(), files = new Map();
  const file = img => { let f = files.get(img); if (!f) { f = fetch(img).then(r => { if (!r.ok) throw 0; return r.blob(); }); files.set(img, f); f.catch(() => files.delete(img)); if (files.size > 8) files.delete(files.keys().next().value); } return f; };
  function still(img) {
    let r = tex.get(img); if (r) { tex.delete(img); tex.set(img, r); return r; } r = {}; tex.set(img, r);
    file(img).then(b => createImageBitmap(b, { premultiplyAlpha: 'none' })).then(b => {
      if (!tex.has(img)) return; r.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, r.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); b.close(); wake();
    }).catch(() => 0);
    for (const [k, q] of tex) { if (tex.size <= 4) break; if (k !== img && k !== shown) { q.t && gl.deleteTexture(q.t); tex.delete(k); } }
    return r;
  }
  let shown = '', box = null, front = 0, dens = 1;
  function draw(p) {
    G.begin(); const cam = G.cam({ eye: eyeOf(p), at: p.t, fov: 2 * Math.atan(H / 2 / p.s) / R, near: 5, far: 900, shift: [(p.x - W / 2) / (W / 2), (H / 2 - p.y) / (H / 2)] }), b = [W, p.f0, p.f1, 0];
    const some = (l, keep, S) => { if (keep < .02) return; const n = Math.min(l.length, [9, 2, 1][gear]); for (let v = 0; v < n; v++) if (l[v]) G.points(l[v], cam, { sh, size: S[n - 1], min: 1.3, max: 40, b, keep: keep > .98 ? 2 : keep }); };
    if (front < 1 || dens < 1) { some(castle, p.k, SIZE); some(street, p.g, SIZG); }
    const q = front > 0 && tex.get(shown);
    G.end(cam, { set(k) {
      if (q && q.t) { const w = (box.r - box.l) * p.s, h = (box.t - box.b) * p.s; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.uniform1i(k.uS, 2); gl.activeTexture(gl.TEXTURE0); gl.uniform4f(k.uW, W / w, -H / h, (-p.x - box.l * p.s) / w, (box.t * p.s - p.y + H) / h); }
      gl.uniform4f(k.uV, q && q.t ? front : 0, dens, (small ? 2.6 : 2.4) * G.dpr, .34);
    } });
  }
  /* the dense picture as a normal image: before the points are here, in calm mode and without WebGL */
  function lay(e, p) { const r = rect(p); e.style.cssText = `position:absolute;max-width:none;left:${r[0].toFixed(1)}px;top:${r[1].toFixed(1)}px;width:${r[2].toFixed(1)}px;height:${r[3].toFixed(1)}px`; }

  /* ---------- where we are ---------- */
  let cur = -1, now = null, F = null, hand = 0, spin = 0, drag = 0, let0 = 0, base = 0, dwell = 0, step = 1, last = 0, raf = 0, seen = 1, slow = 0, live = 0;
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  /* flags of the first screen: three steps over the castle, two flags on the street. While the place is turned every pole stays on its point; of two flags on one step the left one hangs to the left */
  let NF = {}; const STEP = [['pastatu-breziniai', 'bim-modeliai'], ['grindu-lygumas', 'fotogrametrija'], ['pastatu-skenavimas', 'statybos-kontrole']], ROAD = [['mobilusis-skenavimas', 1], ['kelio-zenklu-duomenu-baze', -1]];
  function flags(p, moving) {
    const put = (s, q, side, y) => { const [e, w, h] = NF.f[s], x = clamp(side < 0 ? q.x - w : q.x, moving ? NF.l : 0, W - w - (moving ? 8 : 0)), a = clamp(q.x - x, 0, w), edge = a < 1 || a > w - 1; if (moving) y = Math.min(y, q.y - h - 16); e.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--a:${a.toFixed(1)}px;--s:${edge ? 0 : h - 1}px;--l:${(q.y - y).toFixed(1)}px`; };
    const h = NF.f[STEP[0][0]][2], low = p.y - .083 * p.s - 10;
    STEP.forEach((two, k) => two.map(s => [s, toPx(p, D.need[s])]).sort((a, b) => a[1].x - b[1].x).forEach(([s, q], i) => put(s, q, i ? 1 : -1, low - (3 - k) * (h + 7) + 7)));
    if (!moving) ROAD.forEach(([s, side]) => { const q = toPx(p, D.need[s]); put(s, q, side, q.y - h - Math.max(34, .05 * p.s)); });
  }
  function measure() {
    stage.classList.add('ms'); W = Math.max(2, stage.clientWidth); H = Math.max(2, stage.clientHeight); put = []; P = ids.map(pose); dirty = 1; /* first everything is read, then everything is written: one layout */
    const top = orb && orb.offsetTop - $('.hd').offsetHeight, h1 = orb && $('h1', stage), fl = orb && wide.matches ? $$('.nf', stage).map(e => [e.dataset.n, e, e.offsetWidth, e.offsetHeight]) : []; NF = { f: Object.fromEntries(fl.map(f => [f[0], f.slice(1)])) }; if (h1) { const r = document.createRange(); r.selectNodeContents(h1); NF.l = r.getBoundingClientRect().right + 14; } stage.classList.remove('ms'); put.forEach(f => f());
    arts.forEach((a, i) => {
      const p = P[i], o = p.own, s = $('.sc', a), at = (e, r) => { e.style.cssText = `left:${r[0].toFixed(1)}px;top:${r[1].toFixed(1)}px;width:${r[2].toFixed(1)}px;height:${r[3].toFixed(1)}px`; }; if (!s) return;
      if (o) { at($('.im', s), o.box); at($('.fr', s) || $('.im img', s), o.im); const far = $('.far img', a); if (far && wide.matches) { const r = rect(p); r[0] -= o.x + 1.5; at(far, r); } } else at($('img', s), rect(p));
      const e = o || p; s.style.setProperty('--px', e.x.toFixed(1) + 'px'); s.style.setProperty('--py', e.y.toFixed(1) + 'px');
      if (!wide.matches) { if (s.classList.contains('duo')) return; const c = $('figcaption', s); c.classList.toggle('lf', !o && !!D.p[ids[i]].lf || e.x + 27 + c.textContent.length * 8.1 > W - 6 || e.y - 18 < a.rb); /* never under the picture of the result */ }
    });
    if (!orb) return; lay(poster, P[0]);
    if (wide.matches) flags(P[0]); else $$('.nf', stage).forEach(e => e.removeAttribute('style'));
    base = top; step = Math.max(250, innerHeight * .36); dwell = innerHeight * .3; orb.style.height = (H + dwell + (N - 1) * step).toFixed(0) + 'px';
  }
  const where = () => { const y = scrollY - base - dwell; return y < 0 ? 0 : Math.min(N - 1, 1 + Math.floor(y / step)); };
  function go(i) { scrollTo({ top: i ? base + dwell + (i - .5) * step : 0, behavior: 'auto' }); set(i); }
  const near = i => { const a = arts[i]; if (a) { $$('.res img,.im img', a).forEach(m => m.loading = 'eager'); const u = P[i].img; if (!u) return; if (G && live) file(u).catch(() => 0); else if (i) new Image().src = u; } };
  function set(i) {
    if (i === cur) return; const was = cur; cur = i; arts.forEach((a, j) => a.classList.toggle('on', j === i)); stage.classList.toggle('lap', i > 0); hand = turn(0, hand); spin = 0;
    if (bar) { const s = ids[i]; $$('p a', bar).forEach(a => a.classList.toggle('at', a.dataset.go === s)); $$('li', bar).forEach(l => l.classList.toggle('at', !!$('.at', l))); }
    if (i > 0) moves(); if (was < 0) return; setTimeout(() => { if (cur === i) { if (live && P[i].img) still(P[i].img); near(i + 1); } }, 130);
    if (live && now) { F = { a: now, b: P[i], t: 0, dur: .85 + Math.min(.4, Math.abs(turn(now.az, P[i].az)) / 300) }; hand = 0; stage.classList.add('fly'); wake(); }
  }
  function flat() { live = 0; F = null; hand = 0; stage.classList.remove('gl', 'run', 'fly', 'turned', 'drag'); stage.classList.add('flat'); }
  function frame(t) {
    raf = 0; const raw = (t - last) / 1000, dt = clamp(raw, .001, .05); last = t; let busy = 0; if (document.hidden || !live) return;
    let p = Object.assign({}, P[Math.max(0, cur)]);
    if (F) { F.t += dt / F.dur; if (F.t >= 1) { F = null; stage.classList.remove('fly'); } else p = fly(F.a, p, F.t); busy = 1; }
    let side = null; const over = orb && cur === 0;
    if (!drag && hand) { /* inertia; the whole place stops at the nearest side of which there is a dense picture, then it turns back */
      if (Math.abs(spin) > 1) { hand += spin * dt; spin *= Math.exp(-dt * 2.6); let0 = t; busy = 1; }
      else if (over && t - let0 < 2600) { const az = p.az + hand, n = side0(az), d = turn(az, n); hand += Math.abs(d) > .04 ? d * (1 - Math.exp(-dt * 6)) : d; if (Math.abs(d) <= .04) side = n; busy = 1; }
      else if (over || t - let0 > 600) { hand = turn(0, hand); hand *= Math.exp(-dt * (over ? 6 : 4)); if (Math.abs(hand) < .03) hand = 0; busy = 1; } else busy = 1;
    }
    if (drag) busy = 1; stage.classList.toggle('turned', !!hand); if (hand) { p.az += hand; if (over) p.g *= clamp(1 - Math.abs(turn(0, hand)) / 7, 0, 1); }
    const moved = !now || Math.abs(now.az - p.az) + Math.abs(now.el - p.el) + Math.abs(now.d - p.d) * .1 + Math.abs(now.s - p.s) * .01 + Math.abs(now.x - p.x) + Math.abs(now.y - p.y) > .002; now = p; if (moved) { dirty = 1; if (over && !F && wide.matches) flags(p, !!hand); }
    const T = side != null ? whole(side) : P[Math.max(0, cur)], rest = T.img && !F && !drag && !moved && (!hand || side != null);
    if (rest) { const r = still(T.img); if (shown !== T.img && front) { dens -= dt / .16; busy = dirty = 1; } else { if (shown !== T.img) { shown = T.img; box = T.w; front = 0; dens = 1; } if (r.t && front < 1) { front = Math.min(1, front + dt / .6); busy = dirty = 1; } else if (!r.t) busy = 0; } }
    else if (front > 0) { dens -= dt / .15; busy = dirty = 1; }
    if (dens <= 0) { front = 0; dens = 1; shown = ''; dirty = 1; }
    if (dirty && seen) { draw(p); if (moved && raw < 1) { slow = raw > .05 ? slow + 2 : raw > .034 ? slow + 1 : Math.max(0, slow - .5); if (slow > 11) { slow = 0; if (++gear > 2) return flat(); } } dirty = 0; if (!stage.classList.contains('run') && (front >= 1 || moved)) stage.classList.add('run'); }
    if (busy || moved) wake();
  }
  /* the points take over from the picture as soon as the first of them are here */
  let started = 0; const start = () => { if (started || !can) return; started = 1; if (!make()) return; if (orb || !small) load(); const t0 = setInterval(() => { if (!castle[0] && !street[0]) return; clearInterval(t0); live = 1; F = null; now = null; shown = P[cur].img; box = P[cur].w; front = shown ? 1 : 0; if (shown) still(shown); const w = () => { const u = P[cur].img, r = u && tex.get(u); if (!u || r && r.t || !tex.size) { shown = u; box = P[cur].w; front = u ? 1 : 0; dens = 1; stage.classList.add('run'); dirty = 1; wake(); } else { still(P[cur].img); setTimeout(w, 60); } }; w(); }, 80); };

  /* ---------- hands ---------- */
  if (can) {
    let id = null, x = 0, y = 0, vx = 0, lt = 0, mv = 0;
    stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button,.tx,.ban,.hi,.bar')) return; id = e.pointerId; x = e.clientX; y = e.clientY; mv = 0; vx = 0; lt = performance.now(); start(); });
    addEventListener('pointermove', e => {
      if (e.pointerId !== id || !live) return; const dx = e.clientX - x, t = performance.now(); if (!mv) { if (Math.abs(dx) < 7) return; mv = 1; drag = 1; spin = 0; moves(); if (F) { F = null; stage.classList.remove('fly'); } stage.classList.add('drag'); try { stage.setPointerCapture(id); } catch (_) { } }
      const dv = -dx * (cur === 0 && orb ? 200 : 120) / W; hand += dv; vx = vx * .7 + dv / Math.max(.008, (t - lt) / 1000) * .3; lt = t; x = e.clientX; let0 = t; wake();
    });
    const up = e => { if (e.pointerId !== id) return; id = null; if (!drag) return; drag = 0; let0 = performance.now(); spin = let0 - lt < 80 ? clamp(vx, -260, 260) : 0; stage.classList.remove('drag'); wake(); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); stage.addEventListener('dragstart', e => e.preventDefault());
    if (!orb && !small) stage.addEventListener('pointerenter', start, { once: true });
  }

  /* ---------- start ---------- */
  if (!can) stage.classList.add('flat'); if (orb) document.body.classList.add('lapped');
  measure();
  if (orb) {
    set(where()); addEventListener('scroll', () => set(where()), { passive: true });
    const link = () => { const k = ids.indexOf(location.hash.slice(1)); if (k > 0) go(k); return k > 0; }; if (link()) addEventListener('load', () => setTimeout(link, 60)); addEventListener('hashchange', link);
    orb.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); go(ids.indexOf(a.dataset.go)); } });
    addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key) && !e.target.closest('input,textarea,select,dialog') && scrollY < base + orb.offsetHeight - innerHeight) { e.preventDefault(); go(clamp(cur + (e.key === 'ArrowRight' ? 1 : -1), 0, N - 1)); } });
    if (document.readyState === 'complete') start(); else addEventListener('load', () => setTimeout(start, 200));
  }
  if (orb) { const b = $('.m-bar .p'); b && b.addEventListener('click', () => { if (cur > 0 && scrollY < base + orb.offsetHeight - innerHeight) TM.pick(ids[cur]); }); } /* the form at the end knows from which service one came */
  if (window.IntersectionObserver) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) { dirty = 1; wake(); } }).observe(stage);
  let w0 = innerWidth, h0 = innerHeight; const again = () => { const k = cur, y = scrollY; measure(); if (orb && y > base + dwell && k > 0 && where() !== k) go(k); if (front) box = P[cur].w; dirty = 1; wake(); };
  addEventListener('resize', () => { if (innerWidth === w0 && small && Math.abs(innerHeight - h0) < 130) return; w0 = innerWidth; h0 = innerHeight; again(); }); addEventListener('load', again); document.fonts && document.fonts.ready.then(again);
  document.addEventListener('visibilitychange', () => { dirty = 1; wake(); });
})();
