/* 35 Klavišai: one scanned building as a plaster model. Every yellow key shows on the same model what the client receives.
   Plaster = relief maps with light baked into them (light to load, no noise); „3D skenavimas“ = the real points; plan, blocks and lines = exact vectors.
   Nothing is drawn while nothing moves. No WebGL: every key changes a still picture of the same view. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  /* ---- 1. keys of the first screen: work with and without the model ---- */
  const box = $('[data-scena]'), keys = $$('[data-klav] a[data-k]'), panels = $$('[data-ats]'); let show = null, pressed = box && box.dataset.scena;
  function press(k, quick) {
    if (!keys.some(a => a.dataset.k === k)) return; pressed = k;
    keys.forEach(a => { const on = a.dataset.k === k; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    panels.forEach(p => { p.hidden = p.dataset.ats !== k; }); if (show) show(k, quick); else still(k);
  }
  function still(k) { const i = box && $('.still img', box); if (i && i.dataset.k !== k) { i.dataset.k = k; const s = $('.still source', box), p = i.src.replace(/[a-z]+\.webp.*$/, ''); if (s) s.srcset = p + k + '-m.webp'; i.src = p + k + '.webp'; } }
  if (keys.length) {
    keys.forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (!a.classList.contains('on')) press(a.dataset.k); }));
    addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || $('dialog[open]')) return; const a = keys[+e.key - 1]; if (a && scrollY < innerHeight * .7) { a.focus({ preventScroll: true }); if (!a.classList.contains('on')) press(a.dataset.k); } });
  }

  if (!box && keys.length) { const h = location.hash.slice(1); press(keys.some(a => a.dataset.k === h) ? h : keys[0].dataset.k); $('.dp').classList.add('gata'); }

  /* ---- 2. price keys: the choice goes into the form ---- */
  $$('[data-rinkti]').forEach(r => {
    const f = $('[data-form]'), out = $$('[data-rinko] dd'); const tell = () => { const t = $$('[data-rinkti]').map((q, i) => { const b = $('button[aria-pressed=true]', q), v = b ? b.textContent.trim() : ''; if (out[i]) out[i].textContent = v || '–'; return v && q.dataset.rinkti + ': ' + v; }).filter(Boolean).join('\n'); if (f && f.elements.zinute) f.elements.zinute.value = t; };
    $$('button', r).forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('button', r).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', on); if (b.dataset.s && f) f.elements.paslauga.value = on ? b.dataset.s : ''; tell(); }));
  });
  const menu = $('.meniu'); if (menu) document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });

  /* ---- 3. the model ---- */
  if (!box || !$('canvas', box)) return;
  const cv = $('canvas', box), lab = $('.zymos', box), D = '../duom/d35/', small = TM.phone, O = [-690, 757, 18.69], calm = TM.calm;
  const NAVY = [.106, .161, .408], SKY = [.247, .678, .886], MINT = [0, .859, .71], GROUND = [225 / 255, 225 / 255, 225 / 255], WHITE = [.965, .965, .965];
  let gl = null, G = null; try { gl = cv.getContext('webgl2', { antialias: true, depth: true, alpha: false, powerPreference: 'high-performance' }); G = gl && window.TM3D && TM3D(cv, { dpr: small ? 2 : 1.75, bg: GROUND }); } catch (e) { G = null; }
  if (!G) { box.classList.add('be3d'); still(pressed); return; }

  const H3 = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n', P = {}, need = {}, T = {}, B = {};
  function programs() {
    /* relief: a grid whose heights come from a texture. uMode 0 plaster, 1 colour scale over it, 2 natural colours */
    P.hf = G.prog(H3 + `uniform sampler2D uH;uniform ivec3 uN;uniform vec3 uO,uU,uV,uD;uniform mat4 uVP;uniform float uSkirt;out vec2 t;out vec3 w;
void main(){ivec2 g=ivec2(gl_VertexID%uN.x,gl_VertexID/uN.x),s=textureSize(uH,0),q=min(g*uN.z,s-1);t=(vec2(q)+.5)/vec2(s);w=uO+uU*t.x+uV*t.y+uD*texelFetch(uH,q,0).r;if(g.y==uN.y-1)w.z-=uSkirt;gl_Position=uVP*vec4(w,1.);}`,
      H3 + `uniform sampler2D uS,uK,uS2,uX,uXK;uniform float uMix,uHasK,uCut,uLow,uX1,uLine,uFade;uniform int uMode;uniform vec4 uSw;in vec2 t;in vec3 w;out vec4 o;
vec3 ramp(float k){return mix(mix(vec3(.106,.161,.408),vec3(.247,.678,.886),smoothstep(.06,.5,k)),vec3(0.,.859,.71),smoothstep(.5,.86,k));}
void main(){if(w.z>uCut||w.z<uLow||dot(w.xy,uSw.xy)>uSw.z||w.x>uSw.w)discard;float a=1.;if(uHasK>.5){a=smoothstep(.2,.8,texture(uK,t).r);if(a<.05)discard;}
float s=max(mix(texture(uS,t).r,texture(uS2,t).r,uMix),.28);vec3 c=vec3(s);
if(uMode==1&&uX1>0.){float k=smoothstep(.35,.65,texture(uXK,t).r)*uX1;vec3 r=ramp(texture(uX,t).r)*(.46+.58*s);c=mix(c,r,k);}
if(uMode==2)c=mix(c,texture(uX,t).rgb,uX1);
if(uMode==3){vec3 z=texture(uX,t).rgb,g=z.r*vec3(.247,.678,.886)+z.g*vec3(.42,.93,.84)+z.b*vec3(.10,.62,.52);float k=max(max(z.r,z.g),z.b);c=mix(c,g*(.30+.76*s),k*uX1*.86);}
c=mix(c,vec3(.247,.678,.886),uLine*step(uCut-.055,w.z));o=vec4(mix(c,vec3(.8824),uFade),a);}`);
    /* flat faces: p.z 0…1 runs from uZ.x to uZ.y; n = (0,0) is a horizontal face */
    P.fl = G.prog(H3 + `layout(location=0) in vec3 p;layout(location=1) in vec2 n;uniform mat4 uVP;uniform vec2 uZ;uniform vec3 uO;out vec3 w;flat out vec2 N;
void main(){w=vec3(uO.xy+p.xy*.01,mix(uZ.x,uZ.y,p.z));N=n;gl_Position=uVP*vec4(w,1.);}`,
      H3 + `uniform vec4 uTop,uTop2;uniform vec3 uA,uB,uSw;uniform vec2 uL;uniform float uAo,uAlpha,uFade,uCrop;uniform vec2 uZ;in vec3 w;flat in vec2 N;out vec4 o;
void main(){if(w.x<uCrop)discard;vec3 c;if(dot(N,N)<.1){c=dot(w.xy,uSw.xy)<uSw.z?uTop2.rgb:uTop.rgb;}else{c=mix(uB,uA,clamp(dot(N,uL),0.,1.));c*=1.-uAo*exp(-(w.z-uZ.x)*2.2);}o=vec4(mix(c,vec3(.8824),uFade),uAlpha);}`);
    /* edge of the cut: from the relief to the inner line of the wall */
    P.st = G.prog(H3 + `layout(location=0) in vec3 p;uniform sampler2D uH;uniform vec3 uO,uU,uV,uD;uniform float uZ;uniform mat4 uVP;out vec3 w;
void main(){w=vec3(p.xy,uZ);if(p.z>.5){vec2 t=vec2(dot(w-uO,uU)/dot(uU,uU),(uZ-uO.z)/uV.z);w=uO+uU*t.x+uV*t.y+uD*textureLod(uH,t,0.).r;w.z=uZ;}gl_Position=uVP*vec4(w,1.);}`,
      H3 + `uniform vec3 uC;uniform float uCrop;in vec3 w;out vec4 o;void main(){if(w.x<uCrop)discard;o=vec4(uC,1.);}`);
    /* lines of constant width in pixels; (a,b) lie in a plane or on a relief; uT draws them one after another */
    P.ln = G.prog(H3 + `layout(location=0) in vec4 s;layout(location=1) in vec2 e;uniform sampler2D uH;uniform vec3 uO,uU,uV,uD;uniform vec2 uPx;uniform float uW,uT,uLift;uniform mat4 uVP;
vec4 at(vec2 q){vec3 w=uO+uU*q.x+uV*q.y;if(dot(uD,uD)>0.)w+=uD*(textureLod(uH,q,0.).r+uLift);return uVP*vec4(w,1.);}
void main(){int i=gl_VertexID%6;float u=(i==1||i==2||i==4)?1.:0.,v=(i==2||i==4||i==5)?1.:-1.;float f=clamp((uT-e.x)/max(e.y-e.x,1e-5),0.,1.);vec4 a=at(s.xy),b=at(mix(s.xy,s.zw,f));vec2 d=(b.xy/b.w-a.xy/a.w)/uPx;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec4 q=u>.5?b:a;q.xy+=(vec2(-d.y,d.x)*v+d*(u*2.-1.)*.5)*uW*uPx*q.w;q.z-=.0004*q.w;if(f<=0.)q=vec4(2.);gl_Position=q;}`,
      H3 + `uniform vec4 uC;out vec4 o;void main(){o=uC;}`);
    P.pt = G.shader({ pos: 'if(dot(p.xy,uA.xy)<uA.z){gl_Position=vec4(2.);gl_PointSize=0.;return;}float ln=1.-smoothstep(0.,uA.w,dot(p.xy,uA.xy)-uA.z);col=mix(col,vec3(.247,.678,.886),ln*uB.x);' });
    /* street objects: extra byte = class (0 wall, 1 tree, 2 lamp post, 3 sign, 4 sign post) · 32 + shade */
    P.ob = G.shader({ pos: 'if(p.x<uB.x||p.x>uB.y){gl_Position=vec4(2.);gl_PointSize=0.;return;}float ex=floor(float(q.w)/257.+.5);float kl=floor(ex/32.),sd=(ex-kl*32.)/31.;vec3 gr=vec3(.20+.76*sd);vec3 na=col*(.52+.60*sd);float hot=(uA.y>.5&&(kl>2.5))||(uA.z>.5&&kl==1.)?1.:0.;col=mix(gr,na,uA.x);if(uA.y>.5&&kl==3.)col=c.rgb;if(uA.y>.5&&kl==4.)col=vec3(.106,.161,.408);if(uA.z>.5&&kl==1.)col=mix(vec3(0.,.43,.42),vec3(.10,.93,.78),sd);if(hot>.5)size*=1.7;' });
  }
  const U = (p, k, ...v) => { const u = p.u[k]; if (u == null) return; const a = v[0]; if (a.length === 16) gl.uniformMatrix4fv(u, false, a); else if (a.length) gl['uniform' + a.length + 'fv'](u, a); else gl['uniform' + v.length + 'f'](u, ...v); };

  /* ---- data ---- */
  const HF = { priekis: { o: [-710.7, 756.4, 35.7], u: [44.4, 0, 0], v: [0, 0, -16.96], d: [0, -3.2, 0], skirt: 1.1, k: 1 }, galas: { o: [-667.6, 754.98, 35.6], u: [0, 14.72, 0], v: [0, 0, -18.1], d: [3.5, 0, 0], skirt: 0, k: 1 },
    zeme: { o: [-711.4, 770.6, 17.4], u: [54.8, 0, 0], v: [0, -27, 0], d: [0, 0, 2.3], skirt: 0 }, kambariai: { o: [-684, 771, 18.6], u: [20.38, 0, 0], v: [0, -17, 0], d: [0, 0, 1.6], skirt: 0, k: 1 }, gatve: { skirt: 0, k: 1 } }, FAC = HF.priekis;
  const pic = url => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = D + url; });
  function texture(i, mip) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i);
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t;
  }
  const m = small ? '-m' : '', once = (k, f) => need[k] || (need[k] = f().then(r => { wake(); return r; })), tex = (n, file) => once(n, async () => { T[n] = texture(await pic(file + '.webp'), 1); });
  const relief = n => once(n, async () => {
    const e = HF[n], [h, s, k0] = await Promise.all([pic(n + '-h.webp'), pic(n + m + '.webp'), e.k ? pic(n + '-k.webp') : 0]), st = small ? 2 : 1, nx = Math.ceil((h.naturalWidth - 1) / st) + 1, ny = Math.ceil((h.naturalHeight - 1) / st) + 1;
    T[n + 'H'] = texture(h, 0); T[n] = texture(s, 1); if (k0) T[n + 'K'] = texture(k0, 1); e.n = [nx, ny, st]; e.img = h;
    const ix = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0; for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const a = y * nx + x; ix[k++] = a; ix[k++] = a + nx; ix[k++] = a + 1; ix[k++] = a + 1; ix[k++] = a + nx; ix[k++] = a + nx + 1; }
    e.va = gl.createVertexArray(); gl.bindVertexArray(e.va); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null); e.cnt = k; e.ready = 1;
  });
  function buf(a, atr, stride) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); atr.forEach(([n, off, div], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); return { v, n: a.length / stride }; }
  const mesh = a => buf(a, [[3, 0], [2, 3]], 5); /* x, y, z01, nx, ny */
  const flat = (t, z) => { const o = []; for (let i = 0; i < t.length; i += 2) o.push(t[i], t[i + 1], z, 0, 0); return o; };
  const walls = (rings, inside) => { const o = []; for (const r of rings) for (let i = 0; i < r.length; i += 2) { const x = r[i], y = r[i + 1], X = r[(i + 2) % r.length], Y = r[(i + 3) % r.length], l = Math.hypot(X - x, Y - y) || 1, k = inside ? -1 : 1, n = [(Y - y) / l * k, (x - X) / l * k]; for (const [a, b, z] of [[x, y, 0], [X, Y, 0], [x, y, 1], [x, y, 1], [X, Y, 0], [X, Y, 1]]) o.push(a, b, z, ...n); } return o; };
  function lines(pl, kx, ky, ox, oy) { /* polylines → instances with running length, so they can be drawn one after another */
    const o = []; let L = 0; for (const p of pl) for (let i = 2; i < p.length; i += 2) { const l = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); o.push((p[i - 2] - ox) * kx, (p[i - 1] - oy) * ky, (p[i] - ox) * kx, (p[i + 1] - oy) * ky, L, L + l); L += l; } for (let i = 4; i < o.length; i += 6) { o[i] /= L; o[i + 1] /= L; } return buf(o, [[4, 0, 1], [2, 4, 1]], 6);
  }
  let J, K; const close = r => r.map(p => p.concat(p.slice(0, 2))), get = async f => (await fetch(D + f)).json();
  /* a dimension: line with 45° ticks and extension lines, coordinates in metres in the plane; its length is the measured one */
  const dim = (x, y, X, Y, ext, tick) => { const l = Math.hypot(X - x, Y - y), u = [(X - x) / l, (Y - y) / l], n = [-u[1], u[0]], t = tick || .32, o = [[x - u[0] * t, y - u[1] * t, X + u[0] * t, Y + u[1] * t]]; for (const [a, b] of [[x, y], [X, Y]]) { o.push([a - (u[0] + n[0]) * t * .7, b - (u[1] + n[1]) * t * .7, a + (u[0] + n[0]) * t * .7, b + (u[1] + n[1]) * t * .7]); if (ext) o.push([a - n[0] * .3 * Math.sign(ext), b - n[1] * .3 * Math.sign(ext), a + n[0] * ext, b + n[1] * ext]); } return o; };
  const geo = () => once('geo', async () => {
    J = await get('geo.json'); for (const k of ['capA', 'capB', 'capBay', 'capR', 'capRB']) B[k] = mesh(flat(J[k], 1)); B.inner = mesh(walls(J.open, 1)); B.side = mesh(walls([[0, 1240, 0, -196]]).slice(0, 30)); B.navy = mesh(flat(J.walls, 1)); B.plan = lines([...J.p_langai, ...J.p_durys, ...J.p_lentynos], 1, 1, 0, 0);
    B.bim = mesh([...walls(J.wallsR), ...flat(J.walls, 1)]); B.win = mesh([...walls(J.winR), ...flat(J.winT, 1)]); B.dor = mesh([...walls(J.dorR), ...flat(J.dorT, 1)]); B.floor = mesh(flat(J.floor, 1));
    const gp = []; for (const [x, y, X, Y] of J.glass) gp.push(...walls([[x, y, X, Y]]).slice(0, 30)); B.glass = mesh(gp); const rm = []; for (const k in J.rooms) rm.push(...flat(J.rooms[k].t, 1)); B.rooms = mesh(rm);
    B.elev = lines([...J.f_kontura, ...J.f_linijos, ...J.f_durys, ...J.f_langai], 1 / 4440, 1 / 1696, 0, 0);
    B.dPlan = lines([...dim(7.54, -3.9, 11.23, -3.9, 1.7), ...dim(11.39, -3.9, 15.10, -3.9, 1.7), ...dim(15.40, -3.9, 23.30, -3.9, 1.7)], 100, 100, 0, 0); /* clear widths of the three front rooms */
    B.dFas = lines([...dim(.34, -2.4, 44.40, -2.4, 1.6, .5), ...dim(-1.9, 16.96, -1.9, .38, -1.5, .5)], 1 / 44.4, 1 / 16.96, 0, 0); B.dLan = lines([...dim(10.02, 17.75, 11.64, 17.75, -1.35, .22), ...dim(25.37, 17.75, 27.25, 17.75, -.9, .22)], 1 / 44.4, 1 / 16.96, 0, 0);
    /* edge strips of the cut: along the front and round the end wall */
    const strip = (line, stp, ax) => { const o = [], q = []; for (let i = 0; i + 3 < line.length; i += 2) { const a = [O[0] + line[i] / 100, O[1] + line[i + 1] / 100], b = [O[0] + line[i + 2] / 100, O[1] + line[i + 3] / 100], n = Math.max(1, Math.ceil(Math.abs(b[ax] - a[ax]) / stp)); if (Math.abs(b[ax] - a[ax]) < .01) continue; for (let k = 0; k <= n; k++) q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
      for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1]; o.push(...a, 0, ...a, 1, ...b, 0, ...b, 0, ...a, 1, ...b, 1); } return buf(o, [[3, 0]], 3); };
    B.sF = strip(J.fr, small ? .12 : .06, 0); B.sE = strip([...J.en, 2280, 1240], small ? .12 : .06, 1);
  });
  /* sides of a base: upper edge follows the measured ground */
  const skirt = (p, z0, cx, cy) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; for (const [q, t] of [[a, 0], [b, 0], [a, 1], [a, 1], [b, 0], [b, 1]]) o.push((q[0] - cx) * 100, (q[1] - cy) * 100, t ? (q[2] - z0) / 4 : 0, ...n); } return mesh(o); };
  const plate = () => once('plate', async () => {
    await relief('zeme'); const i = HF.zeme.img, c = document.createElement('canvas'), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h).data, at = (a, b) => [-711.4 + 54.8 * (a + .5) / w, 770.6 - 27 * (b + .5) / h, HF.zeme.o[2] + 2.3 * d[(b * w + a) * 4] / 255], p = [];
    for (let a = 0; a < w; a++) p.push(at(a, h - 1)); for (let b = h - 2; b >= 0; b--) p.push(at(w - 1, b)); for (let a = w - 2; a >= 0; a -= 8) p.push(at(a, 0)); B.plate = skirt(p, 16.75, O[0], O[1]); B.plateZ = [16.75, 20.75];
  });
  const clouds = (n, file, cnt) => once(n, async () => { for (let i = 0; i < cnt; i++) { const r = await TMC.get(D + file + '-' + i + '.bin'); (B[n] = B[n] || []).push(G.cloud(r.o, r.s).add(r.data, r.n)); wake(); } });
  const street = () => once('street', async () => {
    K = await get('gatve.json'); Object.assign(HF.gatve, { o: K.o, u: K.u, v: K.v, d: K.d }); await Promise.all([relief('gatve'), tex('gatveC', 'gatve-c' + m)]);
    const ring = a => { const s = []; for (let i = 0; i < a.length; i += 3) s.push([a[i] / 100, a[i + 1] / 100, a[i + 2] / 100]); return skirt(s, -1.2, 0, 0); }; B.gSide = ring(K.side); B.gSide2 = ring(K.side2); B.gZ = [-1.2, 2.8];
    const two = p => p.filter((v, i) => i % 3 < 2), sq = (x, y, r) => [[x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, x - r, y - r]].map(p => p.map(v => v * 100)), kx = 1 / K.u[0] / 100, ky = 1 / K.v[1] / 100, L = (p) => lines(p, kx, ky, K.o[0] * 100, K.o[1] * 100);
    B.kerb = L(K.kerb.map(two)); B.trees = L(K.tree.flatMap(t => sq(t[0], t[1], .9))); B.posts = L(K.post.flatMap(t => sq(t[0], t[1], .55))); B.signs = L(K.sign.flatMap(t => sq(t[0], t[1], .7))); B.dRoad = L(dim(-31, -11.18, -31, 1.2, 0, .5).map(p => p.map(v => v * 100)));
    await clouds('ob', 'gatve', small || TM.slow ? 1 : 2);
  });
  const LOAD = { zone: () => tex('gatveZ', 'gatve-z'), kambariai: () => relief('kambariai'), zeme2: () => tex('zeme2', 'zeme2' + m), cloud: () => clouds('pts', 'taskai', small || TM.slow ? 2 : 3), dev: () => Promise.all([tex('dev', 'nuokrypis'), tex('devK', 'nuokrypis-k')]), floor: () => Promise.all([tex('gr', 'grindys'), tex('grK', 'grindys-k')]), street };

  /* ---- scenes: view, what is switched on, what is written on the model ---- */
  const bx = (a, b, c, d, e, f) => { const o = []; for (const x of [a, b]) for (const y of [c, d]) for (const z of [e, f]) o.push([x, y, z]); return o; };
  const WHOLE = [...bx(-710.4, -664.4, 754, 769, 17.6, 31), [-690, 755, 35.4], [-676, 755, 35.4], ...bx(-711.4, -656.6, 743.6, 770.6, 16.8, 17.4)], ROOMS = bx(-683.4, -664.4, 753.4, 770, 18.7, 20.2), FRONT = bx(-710.6, -666.2, 754.7, 754.8, 18.4, 35.4), ROAD = [...bx(-36.4, 36.6, -15, 4.9, -.6, 0), [-35, 3, 11], [34, 9, 9.5], [-6, 14, 0], [28.4, 14, 5]];
  const room = (k, big) => { const r = J.rooms[k]; return { p: [O[0] + r.c[0] / 100, O[1] + r.c[1] / 100, 18.75], t: small ? TM.num(r.a) + (k == 1 ? ' m²' : '') : box.clientHeight < 640 || box.clientWidth < 1180 ? TM.num(r.a) + ' m²' : (big ? `<b>${r.n}</b>` : '') + TM.num(r.a) + ' m²', c: 'pat', big: !big }; }, at = (x, y, z) => [O[0] + x, O[1] + y, z];
  const RC = { 1: [18.9, 1.7], 2: [13.35, .55], 3: [9.5, .75], 5: [14.9, 7.1], 6: [13.95, 10.6], 7: [20.75, 7.1], 4: [11.8, 4.75] };
  const names = () => Object.keys(RC).map(k => ({ ...room(k, k < 4 || k == 5), big: k > 3, p: at(RC[k][0], RC[k][1], 18.75) }));
  const S = {
    pilnas: { az: 34, el: 15, fov: 26, fit: WHOLE, L: {} },
    maketas: { az: 34, el: 17, fov: 26, fit: WHOLE, L: {} },
    plan: { az: 28, el: 52, fov: 22, fit: ROOMS, L: { cut: 20.2, crop: 1, bare: 1, navy: 1, plan: 1 }, load: ['kambariai', 'zeme2'], lab: () => [...names(), { p: at(9.385, -3.9, 20.2), t: '3,69', c: 'dm' }, { p: at(13.245, -3.9, 20.2), t: '3,71', c: 'dm' }, { p: at(19.35, -3.9, 20.2), t: '7,90 m', c: 'dm' }] },
    plotai: { az: 28, el: 56, fov: 22, fit: ROOMS, L: { cut: 20.2, crop: 1, bare: 1, navy: 1, area: 1 }, load: ['kambariai', 'zeme2'], lab: names },
    skan: { az: 40, el: 15, fov: 28, fit: WHOLE, L: { scan: 1 }, load: ['cloud'] },
    bim: { az: 34, el: 34, fov: 22, pt: 26, fit: bx(-683.4, -664.4, 754, 770, 18.7, 22.3), L: { cut: 18.4, crop: 1, bare: 1, bim: 1 }, load: ['kambariai', 'zeme2'], lab: () => [{ p: at(23.3, 11.6, 22.27), t: '<b>Siena</b>, aukštis 3,59 m', c: 'pin', h: 46 }, { p: at(17.45, -1.98, 21.0), t: '<b>Langas</b>, 1,62 × 2,42 m', c: 'pin', h: 96 }, { p: at(12.4, 5.6, 22.27), t: '<b>Pertvara</b>', c: 'pin', h: 40, big: 1 }] },
    fas: { az: 0, el: 1, fov: 7, fit: [...FRONT, [-714.8, 754.8, 38.6], [-714.8, 754.8, 16.2]], lim: [-40, 55], L: { elev: 1, bare: 1, dims: 1 }, lab: () => [{ p: [-688.3, 754.5, 38.1], t: '44,06 m', c: 'dm' }, { p: [-712.6, 754.5, 27], t: '16,58 m', c: 'dm vert' }, { p: [-699.87, 754.4, 16.75], t: 'langas 1,62 m', c: 'tx', big: 1 }, { p: [-684.39, 754.4, 16.75], t: 'durys 1,88 m', c: 'tx', big: 1 }] },
    nuok: { az: 13, el: 5, fov: 12, pb: 70, fit: [...FRONT, [-664.4, 758, 18.6], [-664.4, 758, 27]], lim: [-40, 60], L: { dev: 1, bare: 1 }, load: ['dev'], lab: () => [{ p: [-702.68, 754.7, 20.63], t: '<b>+23 mm</b> į išorę', c: 'pin', h: 54 }, { p: [-703.54, 754.7, 29.9], t: '<b>−17 mm</b> į vidų', c: 'pin', h: 74 }] },
    grind: { az: 28, el: 54, fov: 22, pb: 40, fit: ROOMS, L: { cut: 20.2, crop: 1, bare: 1, floor: 1 }, load: ['kambariai', 'zeme2', 'floor'], lab: () => [{ p: [-673.37, 759.83, 18.72], t: '<b>+21 mm</b> aukščiausia', c: 'pin', h: 64 }, { p: [-666.31, 758.15, 18.72], t: '<b>−23 mm</b> žemiausia', c: 'pin', h: 78 }] },
    orto: { az: 0, el: 1, fov: 7, fit: [...FRONT, [-663.2, 755, 20], [-711.4, 755, 20]], lim: [-40, 55], L: { scan: 1 }, load: ['cloud'] },
    gatve: { w: 1, az: -25, el: 27, fov: 20, fit: ROAD, lim: [-68, 28], L: { nat: 1, gis: 1 }, load: ['street'], lab: () => [{ p: [-31, -5, .15], t: '12,4 m', c: 'dm' }, { p: [K.tree[6][0], K.tree[6][1], K.tree[6][2] + 10], t: '<b>Medis</b>, ' + TM.num(K.tree[6][3]) + ' m', c: 'pin', h: 34, big: 1 }, { p: [K.post[2][0], K.post[2][1], K.post[2][2] + 9], t: '<b>Apšvietimo atrama</b>, ' + TM.num(K.post[2][3]) + ' m', c: 'pin', h: 30 }, { p: [K.sign[3][0], K.sign[3][1], 4.4], t: '<b>Kelio ženklas</b>', c: 'pin', h: 54, big: 1 }] },
    zenkl: { w: 1, az: -24, el: 25, fov: 20, pt: 74, fit: [...bx(-21.5, 11.5, -15, 5, -.8, 0), [-15, 12, .4], [11.5, 14, .4], [-16.3, -12.8, 6], [6, 7, 5.6], [-10, 6.6, 6]], lim: [-68, 28], L: { sign: 1, near: 1 }, load: ['street'], lab: () => [{ p: [K.sign[0][0], K.sign[0][1], 3.1], t: '<b>Sustoti draudžiama</b><br>skydo apačia 2,33 m', c: 'pin', h: 84 }, { p: [K.sign[1][0], K.sign[1][1], 3.6], t: '<b>2 ženklai ant atramos</b>', c: 'pin', h: 92, big: 1 }, { p: [K.sign[2][0], K.sign[2][1], 4], t: '<b>Ženklas ant<br>apšvietimo atramos</b>', c: 'pin', h: 56, big: 1 }, { p: [K.sign[3][0], K.sign[3][1], 4.6], t: '<b>Ženklas</b>, 0,76 × 0,74 m', c: 'pin', h: 40, big: 1 }] },
    gis: { w: 1, az: -25, el: 34, fov: 20, fit: ROAD, lim: [-68, 28], L: { gis: 1, zone: 1 }, load: ['street', 'zone'], lab: () => [{ p: [-31, -5, .15], t: '12,4 m', c: 'dm' }, { p: [14, -6, .1], t: '<b>Važiuojamoji dalis</b>, 1 007 m²', c: 'pin', h: 74 }, { p: [-1.5, 6, .5], t: '<b>Šaligatviai</b>, 683 m²', c: 'pin', h: 84, big: 1 }] },
    zeld: { w: 1, az: -25, el: 24, fov: 20, fit: ROAD, lim: [-68, 28], L: { tree: 1 }, load: ['street'], lab: () => [8, 5, 9, 12].map((i, n) => ({ p: [K.tree[i][0], K.tree[i][1], K.tree[i][2] + K.tree[i][3] - .3], t: `<b>${TM.num(K.tree[i][3])} m</b>`, c: 'pin', h: 34, big: n > 2 })) }
  };
  const ZERO = { cut: 40, crop: 0, near: 0, zone: 0, navy: 0, plan: 0, area: 0, scan: 0, bim: 0, elev: 0, dims: 0, bare: 0, dev: 0, floor: 0, nat: 0, gis: 0, sign: 0, tree: 0 }, st = { ...ZERO }, tr = {}, C = { az: 0, el: 0, fov: 26, at: [0, 0, 0], dist: 100, sx: 0, sy: 0 }, off = { az: 0, el: 0, px: 0, py: 0 };
  let now = null, world = 0, raf = 0, last = null, tags = [];
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, rad = Math.PI / 180, track = (o, k, to, t, dur, id) => { tr[id || k] = { o, k, a: o[k], b: to, at: t, dur }; };
  const camera = c => { const e = c.el * rad, a = c.az * rad; return G.cam({ eye: [c.at[0] + c.dist * Math.cos(e) * Math.sin(a), c.at[1] - c.dist * Math.cos(e) * Math.cos(a), c.at[2] + c.dist * Math.sin(e)], at: c.at, fov: c.fov, near: Math.max(1, c.dist - 75), far: c.dist + 90, shift: [c.sx, c.sy] }); };
  /* place the camera so that the given points fill the free part of the stage (--l --t --r --b in CSS) */
  function fit(s) {
    const W = box.clientWidth, H = box.clientHeight, f = getComputedStyle(box), pad = ['--l', '--t', '--r', '--b'].map((k, i) => { const v = f.getPropertyValue(k).trim(); return (parseFloat(v) || 0) * (/%$/.test(v) ? (i % 2 ? H : W) / 100 : 1); }), l = pad[0], t = pad[1] + (s.pt || 0) * (small ? .5 : 1), r = W - pad[2], b = H - pad[3] - (s.pb || 0) * (small ? .45 : 1), n = s.fit.length;
    const c = { az: s.az, el: s.el, fov: s.fov, at: [0, 1, 2].map(i => s.fit.reduce((a, p) => a + p[i], 0) / n), dist: 60, sx: 0, sy: 0 };
    for (let k = 0; k < 8; k++) {
      const v = camera(c).VP; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of s.fit) { const q = G.M.pt(v, p), x = q[0] / q[3], y = q[1] / q[3]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      c.dist *= Math.max((x1 - x0) / 2 * W / (r - l), (y1 - y0) / 2 * H / (b - t)); c.sx += (l + r) / W - 1 - (x0 + x1) / 2; c.sy += 1 - (t + b) / H - (y0 + y1) / 2;
    }
    return c;
  }
  function write(s) { /* words on the model */
    lab.textContent = ''; tags = s.lab ? s.lab().filter(l => !(l.big && small)).map(l => { const e = document.createElement('span'); e.className = l.c; e.innerHTML = l.t; if (l.h) e.style.setProperty('--h', (small ? Math.round(l.h * .62) : l.h) + 'px'); lab.append(e); return { e, p: l.p, w: e.offsetWidth / 2, h: l.c === 'pin' ? e.offsetHeight + (small ? l.h * .62 : l.h) : 0, d: 0 }; }) : [];
  }
  let turn = 0;
  async function go(key, instant) {
    const s = S[key]; if (!s) return; const my = ++turn; now = key; box.dataset.now = key; lab.classList.remove('yra'); instant = instant || calm; const L = { ...ZERO, ...s.L }, w = s.w || 0;
    if (w !== world && last) { box.classList.add('keicia'); await new Promise(r => setTimeout(r, instant ? 0 : 230)); }
    const slow = setTimeout(() => { if (my === turn) box.classList.add('krauna'); }, 500); try { if (s.load) await Promise.all(s.load.map(k => LOAD[k]())); } catch (e) { box.classList.remove('keicia'); } clearTimeout(slow); box.classList.remove('krauna'); if (my !== turn) return;
    if (w !== world) { world = w; instant = 1; } G.size(); const c = fit(s), t = performance.now(), d = instant ? 1 : 1500; for (const k of ['az', 'el', 'fov', 'dist', 'sx', 'sy']) track(C, k, c[k], t, d); for (let i = 0; i < 3; i++) track(C.at, i, c.at[i], t, d, 'at' + i);
    track(off, 'az', 0, t, d, 'oaz'); track(off, 'el', 0, t, d, 'oel');
    for (const k in L) { const up = L[k] > st[k]; track(st, k, L[k], t + (instant || k === 'cut' ? 0 : up && k !== 'bare' && k !== 'crop' ? 650 : 0), instant ? 1 : k === 'cut' || k === 'crop' ? 1300 : up ? (k === 'elev' || k === 'scan' ? 1700 : 950) : 350); }
    write(s); setTimeout(() => { if (my === turn) { lab.classList.add('yra'); wake(); } }, instant ? 30 : 1350); wake(); box.classList.remove('keicia');
  }
  const step = t => { let run = 0; for (const k in tr) { const q = tr[k], u = TM.clamp((t - q.at) / q.dur, 0, 1); q.o[q.k] = q.a + (q.b - q.a) * ease(u); if (u < 1) run = 1; else delete tr[k]; } const dx = goal.x - off.px, dy = goal.y - off.py; if (Math.abs(dx) + Math.abs(dy) > .01) { off.px += dx * .09; off.py += dy * .09; run = 1; } return run; };
  const goal = { x: 0, y: 0 }; function wake() { if (!raf) raf = requestAnimationFrame(frame); } function frame(t) { raf = 0; if (document.hidden) return; const run = step(t); draw(); if (run) wake(); }

  /* ---- drawing ---- */
  function hf(n, cam, o) {
    const e = HF[n], p = P.hf; if (!e.ready) return; gl.useProgram(p.p); U(p, 'uVP', cam.VP); U(p, 'uO', e.o); U(p, 'uU', e.u); U(p, 'uV', e.v); U(p, 'uD', e.d); gl.uniform3i(p.u.uN, ...e.n); gl.uniform1i(p.u.uMode, o.mode || 0); U(p, 'uSkirt', e.skirt * (1 - st.bare)); U(p, 'uCut', o.cut == null ? 99 : o.cut); U(p, 'uLow', o.low == null ? -99 : o.low); U(p, 'uMix', o.mix || 0); U(p, 'uHasK', e.k ? 1 : 0); U(p, 'uX1', o.x || 0); U(p, 'uLine', o.line || 0); U(p, 'uFade', o.fade || 0); U(p, 'uSw', o.sw || [0, 0, 9, 9999]);
    [[T[n + 'H'], 'uH'], [T[n], 'uS'], [T[n + 'K'] || T[n], 'uK'], [T[o.s2] || T[n], 'uS2'], [T[o.xt] || T[n], 'uX'], [T[o.xk] || T[n], 'uXK']].forEach(([x, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(p.u[k], i); }); gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(e.va); gl.drawElements(gl.TRIANGLES, e.cnt, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
  }
  function face(b, cam, z0, z1, o) {
    if (!b) return; const p = P.fl; gl.useProgram(p.p); U(p, 'uVP', cam.VP); U(p, 'uO', o.o || O); U(p, 'uZ', z0, z1); U(p, 'uTop', [...(o.top || WHITE), 1]); U(p, 'uTop2', [...(o.top2 || o.top || WHITE), 1]); U(p, 'uSw', o.sw || [0, 0, -9]); U(p, 'uA', o.a || [.8, .8, .8]); U(p, 'uB', o.b || [.7, .7, .7]); U(p, 'uL', o.l || [-.57, -.82]); U(p, 'uAo', o.ao || 0); U(p, 'uAlpha', o.alpha == null ? 1 : o.alpha); U(p, 'uFade', o.fade || 0); U(p, 'uCrop', o.crop == null ? -9999 : o.crop);
    gl.bindVertexArray(b.v); gl.drawArrays(gl.TRIANGLES, 0, b.n); gl.bindVertexArray(null);
  }
  function edge(b, n, cam, z, c, crop) { const e = HF[n], p = P.st; if (!e.ready || !b) return; gl.useProgram(p.p); U(p, 'uVP', cam.VP); U(p, 'uO', e.o); U(p, 'uU', e.u); U(p, 'uV', e.v); U(p, 'uD', e.d); U(p, 'uZ', z); U(p, 'uC', c); U(p, 'uCrop', crop); gl.bindTexture(gl.TEXTURE_2D, T[n + 'H']); gl.uniform1i(p.u.uH, 0); gl.bindVertexArray(b.v); gl.drawArrays(gl.TRIANGLES, 0, b.n); gl.bindVertexArray(null); }
  function line(b, cam, m, o) {
    if (!b || o.t <= 0) return; const p = P.ln; gl.useProgram(p.p); U(p, 'uVP', cam.VP); U(p, 'uO', m.o); U(p, 'uU', m.u); U(p, 'uV', m.v); U(p, 'uD', m.tex ? m.d : [0, 0, 0]); U(p, 'uLift', o.lift || 0); U(p, 'uPx', 2 / G.w, 2 / G.h); U(p, 'uW', (o.w || 1) * G.dpr / 2); U(p, 'uT', o.t); U(p, 'uC', [...(o.c || NAVY), 1]); if (m.tex) { gl.bindTexture(gl.TEXTURE_2D, T[m.tex]); gl.uniform1i(p.u.uH, 0); }
    gl.bindVertexArray(b.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, b.n); gl.bindVertexArray(null);
  }
  const inPlan = z => ({ o: [O[0], O[1], z], u: [.01, 0, 0], v: [0, .01, 0] }), a2c = on => gl[on ? 'enable' : 'disable'](gl.SAMPLE_ALPHA_TO_COVERAGE), lw = small ? 1.15 : 1.3;
  function building(cam) {
    const z = st.cut, open = z < 22.27, k = st.scan, X = -712 + 58 * k, crop = st.crop > 0 ? -712 + 28.9 * st.crop : -9999, sw = [-1, 0, k > 0 ? -X : -crop, 9999], low = st.bare > .5 ? 18.6 : -99, cut = z > 20.21 && z < 35.6 ? 1 : 0, mix = T.zeme2 ? TM.clamp((30 - z) / 9, 0, 1) : 0, bare = st.bare; a2c(1);
    if (k < 1) {
      if (bare < 1) { hf('zeme', cam, { s2: 'zeme2', mix, sw, fade: bare }); if (B.plateZ) face(B.plate, cam, ...B.plateZ, { a: [.80, .80, .80], b: [.66, .66, .66], l: [0, -1], fade: bare }); if (bare > 0) gl.clear(gl.DEPTH_BUFFER_BIT); }
      hf('priekis', cam, { cut: z, low, line: cut, sw, mode: 1, x: st.dev, xt: 'dev', xk: 'devK' }); hf('galas', cam, { cut: z, low, line: cut, sw });
    }
    a2c(0);
    if (J && k < .02) {
      const top = Math.min(z, 30.35), tb = Math.min(z, 26.9); if (open) { face(B.capA, cam, 0, z, { crop }); face(B.capBay, cam, 0, z, {}); } else { face(B.capR, cam, 0, top, { crop }); face(B.capRB, cam, 0, tb, {}); } if (st.crop > 0) face(B.side, cam, 18.6, top, { o: [crop + .01, O[1], 0], a: [.72, .72, .72], b: [.62, .62, .62], l: [-1, 0] });
      if (z > 18.7 && z < 30.3) { edge(B.sF, 'priekis', cam, z, WHITE, crop); edge(B.sE, 'galas', cam, z, WHITE, crop); }
      if (open) { if (st.area < .5) hf('kambariai', cam, { mode: 1, x: st.floor, xt: 'gr', xk: 'grK' }); face(B.inner, cam, 18.69, z, { a: [.87, .87, .87], b: [.66, .66, .66], ao: .28 }); if (st.area > 0) face(B.rooms, cam, 0, st.area < .5 ? 18.8 : 18.7, { top: [.93, .93, .93], top2: MINT, sw: [.8, -.6, -1010 + 34 * st.area] }); }
      if (st.navy > 0) face(B.navy, cam, 0, z + .012, { top: WHITE, top2: NAVY, sw: [.8, -.6, -1010 + 34 * st.navy], crop });
      line(B.plan, cam, inPlan(z + .02), { t: st.plan, w: lw }); if (st.plan > .5) line(B.dPlan, cam, inPlan(z), { t: st.plan * 2 - 1, w: lw });
      if (st.bim > 0) { const h = 18.69 + 3.58 * st.bim, c = { top: NAVY, a: [.173, .42, .647], b: SKY, l: [0, -1] }; face(B.floor, cam, 0, 18.72, { top: [.93, .95, .97] }); face(B.bim, cam, 18.69, h, c); face(B.win, cam, 18.69, Math.min(h, 19.22), c); if (h > 21.6) face(B.win, cam, 21.63, h, c); if (h > 20.8) face(B.dor, cam, 20.85, h, c); face(B.glass, cam, 19.22, Math.min(h, 21.63), { a: MINT, b: MINT }); }
      if (st.elev > 0) line(B.elev, cam, { ...FAC, tex: 'priekisH' }, { t: st.elev, w: lw, lift: .012 }); if (st.dims > 0) line(B.dFas, cam, { o: [-710.7, 754.4, 35.7], u: FAC.u, v: FAC.v }, { t: st.dims, w: lw }); if (st.dims > 0 && !small) line(B.dLan, cam, { o: [-710.7, 754.4, 35.7], u: FAC.u, v: FAC.v }, { t: st.dims, w: lw });
    }
    if (k > 0 && B.pts) for (const c of B.pts) G.points(c, cam, { sh: P.pt, size: small ? .15 : .1, min: 1, max: 9, a: [-1, 0, -X, 1.1], b: [k < 1 ? 1 : 0, 0, 0, 0] });
  }
  function road(cam) {
    const e = HF.gatve, q = st.near, X0 = -36.6 + 15.1 * q, X1 = 36.8 - 25.3 * q; if (!e.ready) return; a2c(1); hf('gatve', cam, { mode: st.zone > 0 ? 3 : 2, x: st.zone > 0 ? st.zone : st.nat, xt: st.zone > 0 ? 'gatveZ' : 'gatveC', sw: [-1, 0, -X0, X1] }); a2c(0); if (B.gZ) face(q > .5 ? B.gSide2 : B.gSide, cam, ...B.gZ, { o: [0, 0, 0], a: [.80, .80, .80], b: [.64, .64, .64], l: [0, -1], crop: X0 - .01 });
    const on = { ...e, tex: 'gatveH' }, w = small ? 1.8 : 2.4; if (st.gis > 0) { line(B.kerb, cam, on, { t: st.gis, w: w * 1.1, lift: .02, c: NAVY }); line(B.trees, cam, on, { t: st.gis, w, lift: .03, c: [0, .62, .52] }); line(B.posts, cam, on, { t: st.gis, w, lift: .03, c: NAVY }); line(B.dRoad, cam, on, { t: st.gis, w: lw, lift: .03, c: [1, 1, 1] }); } if (st.tree > 0) line(B.trees, cam, on, { t: st.tree, w, lift: .03 }); if (st.gis > 0 || st.sign > 0) line(B.signs, cam, on, { t: Math.max(st.gis, st.sign), w, lift: .03, c: NAVY });
    for (const c of B.ob || []) G.points(c, cam, { sh: P.ob, size: small ? .15 : .115, min: 1.05, max: 9, a: [st.nat, st.sign > .5 ? 1 : 0, st.tree > .5 ? 1 : 0, 0], b: [X0, X1, 0, 0] });
  }
  function draw() {
    G.size(); const s = S[now] || S.pilnas, lm = s.lim || [-14, 74], cam = last = camera({ ...C, az: TM.clamp(C.az + off.az + off.px, lm[0], lm[1]), el: TM.clamp(C.el + off.el + off.py, 1, 80) });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.w, G.h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(...GROUND, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    world ? road(cam) : building(cam); for (const t of tags) { const q = G.project(cam, t.p); if (!q) continue; const W = G.w / G.dpr, d = Math.round(TM.clamp(q.x, t.w + 5, W - t.w - 5) - q.x); if (d !== t.d) t.e.style.setProperty('--dx', (t.d = d) + 'px'); t.e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; }
  }

  /* ---- hands ---- */
  let hold = null; box.addEventListener('pointerdown', e => { if (e.button || !e.target.closest('canvas')) return; hold = { x: e.clientX, y: e.clientY, a: off.az, b: off.el, t: e.pointerType }; delete tr.oaz; delete tr.oel; cv.setPointerCapture(e.pointerId); box.classList.add('suka'); });
  box.addEventListener('pointermove', e => {
    if (hold) { const s = S[now], lm = s.lim || [-14, 74]; off.az = TM.clamp(hold.a - (e.clientX - hold.x) * .18, lm[0] - C.az, lm[1] - C.az); if (hold.t === 'mouse') off.el = TM.clamp(hold.b + (e.clientY - hold.y) * .12, 2 - C.el, 78 - C.el); wake(); }
    else if (e.pointerType === 'mouse' && !calm) { const r = box.getBoundingClientRect(); goal.x = -((e.clientX - r.left) / r.width - .6) * 7; goal.y = ((e.clientY - r.top) / r.height - .5) * 2.4; wake(); }
  });
  const drop = () => { hold = null; box.classList.remove('suka'); }; box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop); box.addEventListener('pointerleave', () => { if (!hold) { goal.x = goal.y = 0; wake(); } });
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: 6, ArrowRight: -6 }[e.key]; if (!d) return; e.preventDefault(); const lm = S[now].lim || [-14, 74]; track(off, 'az', TM.clamp(off.az + d, lm[0] - C.az, lm[1] - C.az), performance.now(), calm ? 1 : 260, 'oaz'); wake(); });

  window.K35 = { go, S, st, C, off, draw, wake, press };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); turn++; show = null; box.classList.remove('gyva', 'keicia', 'krauna'); lab.classList.remove('yra'); still(pressed); });
  cv.addEventListener('webglcontextrestored', () => { for (const o of [need, T, B, P]) for (const k in o) delete o[k]; for (const k in HF) HF[k].ready = 0; last = null; world = 0; G = TM3D(cv, { dpr: small ? 2 : 1.75, bg: GROUND }); if (G) start(); });
  start(); function start() { programs(); const first = pressed, w1 = S[first] && S[first].w;
  (w1 ? street() : Promise.all([relief('priekis'), relief('galas'), plate(), geo()])).then(async () => {
    G.size(); if (w1) { world = 1; Object.assign(C, fit(S[first])); await go(first, 1); } else { Object.assign(C, fit(S.pilnas)); draw(); }
    box.classList.add('gyva'); show = go; if (w1) return; if (calm) return go(pressed, 1); await new Promise(r => setTimeout(r, box.dataset.intro ? 750 : 150)); keys.forEach(a => a.classList.toggle('on', a.dataset.k === pressed)); go(pressed);
  }).catch(e => { if (!gl.isContextLost()) console.error(e); box.classList.add('be3d'); still(pressed); }); }
  let rw = 0; addEventListener('resize', () => { if (box.clientWidth === rw && Math.abs(box.clientHeight - G.h / G.dpr) < 2) return; rw = box.clientWidth; if (now) { const t = turn; go(now, 1); } });
})();
