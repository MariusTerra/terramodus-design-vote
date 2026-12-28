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
  const cv = $('canvas', box), lab = $('.zymos', box), D = '../duom/d35/', small = TM.phone, calm = TM.calm;
  const NAVY = [.106, .161, .408], SKY = [.247, .678, .886], MINT = [0, .859, .71], GROUND = [225 / 255, 225 / 255, 225 / 255], WHITE = [.965, .965, .965];
  let gl = null, G = null; try { gl = cv.getContext('webgl2', { antialias: true, depth: true, alpha: false, powerPreference: 'high-performance' }); G = gl && window.TM3D && TM3D(cv, { dpr: small ? 2 : 1.75, bg: GROUND }); } catch (e) { G = null; }
  if (!G) { box.classList.add('be3d'); still(pressed); return; }

  /* metres: x along the main front, y into the house, z up from the first floor. Second floor 4.38 … 7.89, cut 1.17 m above it */
  const Z1 = 4.38, ZL = 7.885, CUT = 5.55, TOP = 14.6, BASE = -1.6, PLATE = [-16.6, -5.6, 12.6, 17], FLOOR = [-15.2, 16.4, 1 / 25.6, 1 / 18.6], FRONT = [-15.2, 13.6, 1 / 25.8, 1 / 14.8];
  const H3 = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n', P = {}, need = {}, T = {}, B = {}, AT = {};
  const RAMP = 'vec3 ramp(float k){return mix(mix(vec3(.106,.161,.408),vec3(.247,.678,.886),smoothstep(.06,.5,k)),vec3(0.,.859,.71),smoothstep(.5,.86,k));}\n', SEEN = 'float seen(vec3 w){return 1.-step(2.4,w.y)*smoothstep(5.32,5.42,w.x)*step(w.x,9.4);}\n', CLIP = 'if(w.z>uCut||w.z<uLow||dot(w.xy,uSw.xy)>uSw.z||w.x>uSw.w)discard;';
  function programs() {
    /* one part of a relief: a grid of cells whose heights come from its place in a texture. uK 0: heights over a plane; 1: turned round an axis (tower), the second place holds z.
       uMode 0 plaster, 1 colour scale over it, 2 own colours, 3 street zones, 4 colours of the facade picture, laid on from the front (not on what the tower hides) */
    P.md = G.prog(H3 + `uniform sampler2D uH;uniform ivec4 uG,uG2;uniform int uKind;uniform vec3 uO,uU,uV,uN;uniform vec2 uD;uniform vec4 uBox;uniform mat4 uVP;out vec2 t;out vec3 w;
void main(){ivec2 g=min(ivec2(gl_VertexID%uG2.z,gl_VertexID/uG2.z)*uG2.w,uG.zw-1);vec2 c=vec2(g)+.5;float h=uD.x+uD.y*texelFetch(uH,uG.xy+g,0).r;
if(uKind==0){w=uO+uU*c.x+uV*c.y+uN*h;w.xy=clamp(w.xy,uBox.xy,uBox.zw);}else{float a=uO.z+uU.x*c.x;w=vec3(uO.xy+h*vec2(cos(a),sin(a)),uV.x+uV.y*texelFetch(uH,uG2.xy+g,0).r);}
t=(vec2(uG.xy)+c)/vec2(textureSize(uH,0));gl_Position=uVP*vec4(w,1.);}`,
      H3 + `uniform sampler2D uS,uK,uS2,uX,uXK;uniform float uMix,uHasK,uCut,uLow,uX1,uLine,uFade;uniform int uMode;uniform vec4 uSw,uF;in vec2 t;in vec3 w;out vec4 o;
${RAMP}${SEEN}void main(){${CLIP}float a=1.;if(uHasK>.5){a=smoothstep(.2,.8,texture(uK,t).r);if(a<.05)discard;}
float s=max(mix(texture(uS,t).r,texture(uS2,t).r,uMix),.28);vec3 c=vec3(s);
if(uMode==1){float k=smoothstep(.35,.65,texture(uXK,t).r)*uX1;c=mix(c,ramp(texture(uX,t).r)*(.40+.64*s),k);}
if(uMode==2)c=mix(c,texture(uX,t).rgb,uX1);
if(uMode==3){vec3 z=texture(uX,t).rgb,g=z.r*vec3(.247,.678,.886)+z.g*vec3(.42,.93,.84)+z.b*vec3(.10,.62,.52);float k=max(max(z.r,z.g),z.b);c=mix(c,g*(.30+.76*s),k*uX1*.86);}
if(uMode==4){vec3 z=texture(uX,vec2((w.x-uF.x)*uF.z,(uF.y-w.z)*uF.w)).rgb;c=mix(c,z,step(w.x,uX1)*seen(w));c=mix(c,vec3(.247,.678,.886),smoothstep(.16,.1,abs(w.x-uX1)));}
c=mix(c,vec3(.247,.678,.886),uLine*step(uCut-.05,w.z));o=vec4(mix(c,vec3(.8824),uFade),a);}`);
    /* flat faces: p.z 0…1 runs from uZ.x to uZ.y; n = (0,0) is a horizontal face */
    P.fl = G.prog(H3 + `layout(location=0) in vec3 p;layout(location=1) in vec2 n;uniform mat4 uVP;uniform vec2 uZ;uniform vec3 uO;out vec3 w;flat out vec2 N;
void main(){w=vec3(uO.xy+p.xy*.01,mix(uZ.x,uZ.y,p.z));N=n;gl_Position=uVP*vec4(w,1.);}`,
      H3 + `uniform vec4 uTop,uTop2;uniform vec3 uA,uB,uSw;uniform vec2 uL;uniform float uAo,uAlpha,uFade,uCrop;uniform vec2 uZ;in vec3 w;flat in vec2 N;out vec4 o;
void main(){if(w.x<uCrop)discard;vec3 c;if(dot(N,N)<.1){c=dot(w.xy,uSw.xy)<uSw.z?uTop2.rgb:uTop.rgb;}else{c=mix(uB,uA,clamp(dot(N,uL),0.,1.));c*=1.-uAo*exp(-(w.z-uZ.x)*2.2);}o=vec4(mix(c,vec3(.8824),uFade),uAlpha);}`);
    /* faces that carry their light: s = light of the corner, or a part of the light picture of the floors (uTex); over it the colours of the floor heights */
    P.tx = G.prog(H3 + `layout(location=0) in vec4 p;uniform mat4 uVP;out vec3 w;out float s;void main(){w=p.xyz*.01;s=p.w;gl_Position=uVP*vec4(w,1.);}`,
      H3 + `uniform sampler2D uS,uX,uXK,uY;uniform float uCut,uLow,uLine,uTex,uX1,uX2;uniform vec4 uSw,uF,uF2;in vec3 w;in float s;out vec4 o;
${RAMP}${SEEN}void main(){${CLIP}vec2 t=vec2((w.x-uF.x)*uF.z,(uF.y-w.y)*uF.w);float l=max(uTex>.5?s*texture(uS,t).r:s,.28);vec3 c=vec3(l);
if(uX1>0.){float k=smoothstep(.35,.65,texture(uXK,t).r)*uX1;c=mix(c,ramp(texture(uX,t).r)*(.46+.58*l),k);}
if(uX2>-90.){vec3 n=abs(cross(dFdx(w),dFdy(w))),z=texture(uY,vec2((w.x-uF2.x)*uF2.z,(uF2.y-w.z)*uF2.w)).rgb;c=mix(c,z*min(.3+.8*l,1.),step(w.x,uX2)*step(n.x*.25,max(n.y,n.z))*seen(w));}
c=mix(c,vec3(.247,.678,.886),uLine*step(uCut-.05,w.z));o=vec4(c,1.);}`);
    /* cap of the moving cut through roof and tower: the plane at uZ, where the house is higher than it */
    P.cp = G.prog(H3 + `uniform float uZ;uniform vec4 uR;uniform mat4 uVP;out vec2 q;void main(){int i=gl_VertexID;q=vec2(i==1||i==2||i==4?1.:0.,i==2||i==4||i==5?1.:0.);gl_Position=uVP*vec4(uR.x+q.x*uR.z,uR.y-q.y*uR.w,uZ,1.);}`,
      H3 + `uniform sampler2D uH;uniform vec4 uC;uniform float uZ;in vec2 q;out vec4 o;void main(){if(8.+5.5*texture(uH,(uC.xy+.5+q*(uC.zw-1.))/vec2(textureSize(uH,0))).r<uZ)discard;o=vec4(.965,.965,.965,1.);}`);
    /* lines of constant width in pixels; the ends lie in a plane, on a relief (uD) or in space (uFree); uT draws them one after another */
    const LN = (a, at) => G.prog(H3 + `${a}layout(location=1) in vec2 e;uniform vec2 uPx;uniform float uW,uT;uniform mat4 uVP;${at}
void main(){int i=gl_VertexID%6;float u=(i==1||i==2||i==4)?1.:0.,v=(i==2||i==4||i==5)?1.:-1.;float f=clamp((uT-e.x)/max(e.y-e.x,1e-5),0.,1.);vec4 a=A(),b=E(f);vec2 d=(b.xy/b.w-a.xy/a.w)/uPx;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec4 q=u>.5?b:a;q.xy+=(vec2(-d.y,d.x)*v+d*(u*2.-1.)*.5)*uW*uPx*q.w;q.z-=.0004*q.w;if(f<=0.)q=vec4(2.);gl_Position=q;}`,
      H3 + `uniform vec4 uC;out vec4 o;void main(){o=uC;}`);
    P.ln = LN('layout(location=0) in vec4 s;', `uniform sampler2D uH;uniform vec3 uO,uU,uV,uD;uniform float uLift;
vec4 at(vec2 q){vec3 w=uO+uU*q.x+uV*q.y;if(dot(uD,uD)>0.)w+=uD*(textureLod(uH,q,0.).r+uLift);return uVP*vec4(w,1.);}vec4 A(){return at(s.xy);}vec4 E(float f){return at(mix(s.xy,s.zw,f));}`);
    P.l3 = LN('layout(location=0) in vec3 s;layout(location=2) in vec3 z;', 'vec4 A(){return uVP*vec4(s*.01,1.);}vec4 E(float f){return uVP*vec4(mix(s,z,f)*.01,1.);}');
    P.pt = G.shader({ pos: 'if(dot(p.xy,uA.xy)<uA.z){gl_Position=vec4(2.);gl_PointSize=0.;return;}float ln=1.-smoothstep(0.,uA.w,dot(p.xy,uA.xy)-uA.z);col=mix(col,vec3(.247,.678,.886),ln*uB.x);' });
    /* street objects: extra byte = class (0 wall, 1 tree, 2 lamp post, 3 sign, 4 sign post) · 32 + shade */
    P.ob = G.shader({ pos: 'if(p.x<uB.x||p.x>uB.y){gl_Position=vec4(2.);gl_PointSize=0.;return;}float ex=floor(float(q.w)/257.+.5);float kl=floor(ex/32.),sd=(ex-kl*32.)/31.;vec3 gr=vec3(.20+.76*sd);vec3 na=col*(.52+.60*sd);float hot=(uA.y>.5&&(kl>2.5))||(uA.z>.5&&kl==1.)?1.:0.;col=mix(gr,na,uA.x);if(uA.y>.5&&kl==3.)col=c.rgb;if(uA.y>.5&&kl==4.)col=vec3(.106,.161,.408);if(uA.z>.5&&kl==1.)col=mix(vec3(0.,.43,.42),vec3(.10,.93,.78),sd);if(hot>.5)size*=1.7;' });
  }
  const U = (p, k, ...v) => { const u = p.u[k]; if (u == null) return; const a = v[0]; if (a.length === 16) gl.uniformMatrix4fv(u, false, a); else if (a.length) gl['uniform' + a.length + 'fv'](u, a); else gl['uniform' + v.length + 'f'](u, ...v); };

  /* ---- data ---- */
  const pic = url => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = D + url; });
  function texture(i, mip) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i);
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t;
  }
  const m = small ? '-m' : '', once = (k, f) => need[k] || (need[k] = f().then(r => { wake(); return r; })), tex = (n, file) => once(n, async () => { T[n] = texture(await pic(file + '.webp'), 1); }), get = async f => (await fetch(D + f)).json();
  let J, K; const geo = () => once('geo', async () => { J = await get('geo.json'); B.quads = buf(quads(J.q), [[4, 0]], 4); B.out = mesh(flat(tri(J.o), 1)); });
  /* a relief = pictures (heights, light, edges) + table of its parts; phones take every second cell */
  const relief = (n, table) => once(n, async () => {
    const [t, h, s, k] = await Promise.all([table || geo().then(() => J.at[n]), pic(n + '-h.webp'), pic(n + m + '.webp'), n === 'zeme' ? 0 : pic(n + '-k.webp')]), st = small ? 2 : 1; T[n + 'H'] = texture(h, 0); T[n] = texture(s, 1); if (k) T[n + 'K'] = texture(k, 1);
    const ps = typeof t === 'function' ? t(h) : t.p; AT[n] = { cap: t.cap, k: !!k, p: ps.map(p => {
      const cx = Math.ceil((p.g[2] - 1) / st) + 1, cy = Math.ceil((p.g[3] - 1) / st) + 1, big = cx * cy > 65535, ix = new (big ? Uint32Array : Uint16Array)((cx - 1) * (cy - 1) * 6); let i = 0; for (let y = 0; y < cy - 1; y++) for (let x = 0; x < cx - 1; x++) { const a = y * cx + x; ix[i++] = a; ix[i++] = a + cx; ix[i++] = a + 1; ix[i++] = a + 1; ix[i++] = a + cx; ix[i++] = a + cx + 1; }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null); return { ...p, g: p.g.slice(0, 4), c: [p.g[4], p.g[5], cx, st], va, i, ty: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
    }) };
  });
  function buf(a, atr, stride) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); atr.forEach(([n, off, div], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); return { v, n: a.length / stride }; }
  const mesh = a => buf(a, [[3, 0], [2, 3]], 5); /* x, y, z01, nx, ny */
  const tri = s => { const c = s.r.flat(), o = []; for (const i of s.i) o.push(c[i * 2], c[i * 2 + 1]); return o; };
  const flat = (t, z) => { const o = []; for (let i = 0; i < t.length; i += 2) o.push(t[i], t[i + 1], z, 0, 0); return o; };
  const wall = (x, y, X, Y, a = 0, b = 1) => { const l = Math.hypot(X - x, Y - y) || 1, n = [(Y - y) / l, (x - X) / l], o = []; for (const [p, q, z] of [[x, y, a], [X, Y, a], [x, y, b], [x, y, b], [X, Y, a], [X, Y, b]]) o.push(p, q, z, ...n); return o; };
  const walls = (rings, a, b) => rings.flatMap(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(...wall(r[i], r[i + 1], r[(i + 2) % r.length], r[(i + 3) % r.length], a, b)); return o; }), sides = l => { const o = []; for (let i = 0; i < l.length; i += 4) o.push(...wall(l[i], l[i + 1], l[i + 2], l[i + 3])); return o; };
  const quads = q => { const o = []; for (let i = 0; i < q.length; i += 16) for (const k of [0, 1, 2, 0, 2, 3]) o.push(q[i + k * 3], q[i + k * 3 + 1], q[i + k * 3 + 2], q[i + 12 + k] / 255); return o; };
  function lines(pl, kx, ky, ox, oy) { /* polylines → instances with running length, so they can be drawn one after another */
    const o = []; let L = 0; for (const p of pl) for (let i = 2; i < p.length; i += 2) { const l = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); o.push((p[i - 2] - ox) * kx, (p[i - 1] - oy) * ky, (p[i] - ox) * kx, (p[i + 1] - oy) * ky, L, L + l); L += l; } for (let i = 4; i < o.length; i += 6) { o[i] /= L; o[i + 1] /= L; } return buf(o, [[4, 0, 1], [2, 4, 1]], 6);
  }
  /* a dimension: line with 45° ticks and extension lines, coordinates in metres in the plane; its length is the measured one */
  const dim = (x, y, X, Y, ext, tick) => { const l = Math.hypot(X - x, Y - y), u = [(X - x) / l, (Y - y) / l], n = [-u[1], u[0]], t = tick || .32, o = [[x - u[0] * t, y - u[1] * t, X + u[0] * t, Y + u[1] * t]]; for (const [a, b] of [[x, y], [X, Y]]) { o.push([a - (u[0] + n[0]) * t * .7, b - (u[1] + n[1]) * t * .7, a + (u[0] + n[0]) * t * .7, b + (u[1] + n[1]) * t * .7]); if (ext) o.push([a - n[0] * .3 * Math.sign(ext), b - n[1] * .3 * Math.sign(ext), a + n[0] * ext, b + n[1] * ext]); } return o; };
  /* sides of a base: upper edge follows the measured ground */
  const skirt = (p, z0) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; for (const [q, t] of [[a, 0], [b, 0], [a, 1], [a, 1], [b, 0], [b, 1]]) o.push(q[0] * 100, q[1] * 100, t ? (q[2] - z0) / 4 : 0, ...n); } return mesh(o); };
  const ring = a => { const s = []; for (let i = 0; i < a.length; i += 3) s.push([a[i] / 100, a[i + 1] / 100, a[i + 2] / 100]); return s; };
  const plate = () => once('plate', async () => { await relief('zeme'); B.plate = skirt(ring(J.pl), -1.75); });
  /* second floor, cut: floors with sills and stairs, faces of the walls, the cut walls, rooms, windows and doors as drawn */
  const pjuvis = () => once('pjuvis', async () => {
    const [q] = await Promise.all([get('pjuvis.json'), tex('kambariai', 'kambariai' + m), tex('zeme2', 'zeme2' + m)]), up = l => q.fl.filter(f => f.l === l).flatMap(f => { const t = tri(f), o = []; for (let i = 0; i < t.length; i += 2) o.push(t[i], t[i + 1], f.z, 1); return o; }); J.rooms = q.rooms;
    B.floor = buf(up(0), [[4, 0]], 4); B.steps = buf(up(1), [[4, 0]], 4); B.risers = buf(q.q.flatMap(r => { const s = r[12] / 100, o = []; for (const k of [0, 1, 2, 0, 2, 3]) o.push(r[k * 3], r[k * 3 + 1], r[k * 3 + 2], s); return o; }), [[4, 0]], 4);
    B.inner = mesh(sides(q.w)); B.well = mesh(sides(q.lo)); B.para = mesh(sides(q.pw)); B.cap = mesh(flat(tri(q.cap), 1)); B.rooms = mesh(Object.keys(q.rooms).filter(k => k !== '204' && k !== '217').flatMap(k => flat(tri(q.rooms[k].s), 1))); /* without balcony and loggia: they are not in the sum */ B.plan = lines([...q.langai, ...q.durys], 1, 1, 0, 0);
    B.dPlan = lines(DP.flatMap(([a, b]) => dim(a, -3.6, b, -3.6, 2.2)), 100, 100, 0, 0);
  });
  const bim = () => once('bim', async () => {
    const q = await get('bim.json'); B.bim = q.a.map(f => { const [a, b] = f.z, d = f.dor.flatMap(s => walls(s.r, (s.t - a) / (b - a), 1)); return { z: f.z.map(v => v / 100), s: f.s.map(v => v / 100), wall: mesh([...walls(f.w.r), ...flat(tri(f.w), 1)]), win: mesh([...walls(f.win.r), ...flat(tri(f.win), 1)]), dor: mesh([...d, ...f.dor.flatMap(s => flat(tri(s), 1))]), gl: mesh(sides(f.gl)) }; });
    B.slab = q.sl.map(f => ({ z: f.z.map(v => v / 100), m: mesh([...walls(f.r), ...flat(tri(f), 1)]) }));
  });
  /* facade drawing: gzip of int16 – number of lines, their lengths, then differences of x, z, y in cm */
  const elev = () => once('elev', async () => {
    const r = await fetch(D + 'linijos.bin'), b = new Int16Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = b[0], N = b.subarray(1, 1 + n), k = (b.length - 1 - n) / 3, A = [0, 1, 2].map(a => { const o = new Int32Array(k); let v = 0; for (let i = 0; i < k; i++) o[i] = v += b[1 + n + a * k + i]; return o; }), o = []; let i = 0, L = 0;
    for (const c of N) { for (let e = i + 1; e < i + c; e++) { const p = [A[0][e - 1], A[2][e - 1] - 2.5, A[1][e - 1]], q = [A[0][e], A[2][e] - 2.5, A[1][e]], l = Math.hypot(p[0] - q[0], p[2] - q[2]) + .1; o.push(...p, L, L + l, ...q); L += l; } i += c; } for (let e = 3; e < o.length; e += 8) { o[e] /= L; o[e + 1] /= L; } B.elev = buf(o, [[3, 0, 1], [2, 3, 1], [3, 5, 1]], 8);
    B.dFas = lines([...dim(-14.63, -2.75, 9.96, -2.75, 1.55, .42), ...dim(11.7, -.9, 11.7, 13.4, 1.1, .42)], 1, 1, 0, 0); B.dLan = lines([...dim(-10.565, -1.55, -9.465, -1.55, .5, .22), ...dim(-6.58, -1.55, -5.17, -1.55, .5, .22)], 1, 1, 0, 0);
  });
  const clouds = (n, file, cnt) => once(n, async () => { for (let i = 0; i < cnt; i++) { const r = await TMC.get(D + file + '-' + i + '.bin'); (B[n] = B[n] || []).push(G.cloud(r.o, r.s).add(r.data, r.n)); wake(); } });
  const street = () => once('street', async () => {
    K = await get('gatve.json'); await Promise.all([relief('gatve', h => { const W = h.naturalWidth, H = h.naturalHeight; return [{ n: 'g', k: 0, g: [0, 0, W, H, 0, 0], o: K.o, u: K.u.map(v => v / W), v: K.v.map(v => v / H), d: K.d, a: 0, z: 1 }]; }), tex('gatveC', 'gatve-c' + m)]);
    B.gSide = skirt(ring(K.side), -1.2); B.gSide2 = skirt(ring(K.side2), -1.2); B.gZ = [-1.2, 2.8];
    const two = p => p.filter((v, i) => i % 3 < 2), sq = (x, y, r) => [[x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, x - r, y - r]].map(p => p.map(v => v * 100)), kx = 1 / K.u[0] / 100, ky = 1 / K.v[1] / 100, L = (p) => lines(p, kx, ky, K.o[0] * 100, K.o[1] * 100);
    B.kerb = L(K.kerb.map(two)); B.trees = L(K.tree.flatMap(t => sq(t[0], t[1], .9))); B.posts = L(K.post.flatMap(t => sq(t[0], t[1], .55))); B.signs = L(K.sign.flatMap(t => sq(t[0], t[1], .7))); B.dRoad = L(dim(-31, -11.18, -31, 1.2, 0, .5).map(p => p.map(v => v * 100)));
    await clouds('ob', 'gatve', small || TM.slow ? 1 : 2);
  });
  const LOAD = { zone: () => tex('gatveZ', 'gatve-z'), pjuvis, bim, elev, orto: () => tex('orto', 'orto' + m), cloud: () => clouds('pts', 'taskai', small || TM.slow ? 2 : 3), dev: () => Promise.all([tex('dev', 'nuokrypis'), tex('devK', 'nuokrypis-k')]), floor: () => Promise.all([tex('gr', 'grindys'), tex('grK', 'grindys-k')]), street };

  /* ---- scenes: view, what is switched on, what is written on the model ---- */
  const bx = (a, b, c, d, e, f) => { const o = []; for (const x of [a, b]) for (const y of [c, d]) for (const z of [e, f]) o.push([x, y, z]); return o; };
  const HOUSE = [...bx(-15, 10.2, -.8, 15.8, -.9, 8.5), [-8.5, -2.7, -.9], [-1, -2.7, -.9], [7.4, .5, 13.4], [5, -.5, 11.6], [9.7, -.5, 11.6], [-6.7, 7.7, 12.9], [8, 2.9, 12.4]], WHOLE = [...HOUSE, ...bx(PLATE[0], PLATE[2], PLATE[1], PLATE[3], BASE, -.9)], STOREY = [...bx(-14.7, 9.97, -.6, 15.8, Z1, CUT), [6.5, -1.7, CUT], [8.3, -1.7, CUT]], FASAD = [...bx(-14.8, 9.9, -.6, -.5, -1, 8.5), [5, -1.9, 11.6], [9.8, -1.9, 11.6], [7.36, .46, 13.45]], ROAD = [...bx(-36.4, 36.6, -15, 4.9, -.6, 0), [-35, 3, 11], [34, 9, 9.5], [-6, 14, 0], [28.4, 14, 5]];
  const DP = [[-11.93, -8.31], [-7.52, -2.19], [-2.05, 1.55], [2.19, 5.36], [5.99, 8.57]]; /* clear widths of the five front rooms */
  /* rooms: on small and low screens only the figures, there also without the small rooms */
  const low = h => box.clientHeight < h, few = () => small || low(620);
  const NAMED = { 202: 1, 204: 1, 208: 1, 216: 1, 217: 1, 219: 1 }, TINY = { 212: 1 }, SMALL = { 205: 1, 206: 1, 207: 1, 209: 1, 217: 1 };
  const names = () => Object.keys(J.rooms).filter(k => !TINY[k] && !(few() && SMALL[k])).map(k => { const r = J.rooms[k], tight = small || low(700) || box.clientWidth < 1180; return { p: [r.c[0] / 100, r.c[1] / 100, Z1 + .05], t: (tight || !NAMED[k] ? '' : `<b>${r.n}</b>`) + r.a.toFixed(1).replace('.', ',') + ((few() || tight) && k !== '201' ? '' : ' m²'), c: 'pat', k }; });
  const S = {
    pilnas: { az: 34, el: 15, fov: 26, fit: WHOLE, L: {} },
    maketas: { az: 34, el: 17, fov: 26, fit: WHOLE, L: {} },
    plan: { az: 28, el: 52, fov: 22, pb: 22, fit: [...STOREY, ...bx(-12, 8.6, -4.1, -4, CUT, CUT)], L: { cut: CUT, low: 4.1, bare: 1, navy: 1, plan: 1 }, load: ['pjuvis'], lab: () => [...names(), ...DP.map(([a, b], i) => ({ p: [(a + b) / 2, -3.6, CUT], t: (b - a).toFixed(2).replace('.', ',') + (i === 1 ? ' m' : ''), c: 'dm', big: i === 4 }))] },
    plotai: { az: 28, el: 56, fov: 22, pb: 40, fit: STOREY, L: { cut: CUT, low: 4.1, bare: 1, navy: 1, area: 1 }, load: ['pjuvis'], lab: names },
    skan: { az: 40, el: 15, fov: 28, fit: WHOLE, L: { scan: 1 }, load: ['cloud'] },
    bim: { az: 34, el: 30, fov: 22, pt: 26, pb: 26, fit: bx(-14.7, 9.97, -1.7, 15.8, -.3, 7.9), L: { cut: BASE, bare: 1, bim: 1 }, load: ['bim'], lab: () => [{ p: [9.5, 8.2, 7.9], t: '<b>Siena</b>, aukštis 3,51 m', c: 'pin', h: 46 }, { p: [-10, .3, 6.6], t: '<b>Langas</b>, 1,10 × 2,04 m', c: 'pin', h: 96 }, { p: [-2.1, 4.6, 7.9], t: '<b>Pertvara</b>', c: 'pin', h: 70, big: 1 }] },
    fas: { az: 0, el: 1, fov: 2.4, pb: 74, fit: [...FASAD, [-15.2, -.6, -3.15], [12.6, -.6, 13.5]], lim: [-40, 55], L: { elev: 1, bare: 1, dims: 1 }, load: ['elev'], lab: () => [{ p: [-2.3, -.6, -2.75], t: '24,6 m', c: 'dm' }, { p: [11.7, -.6, 6.2], t: '14,3 m', c: 'dm vert' }, { p: [-10.02, -.6, -2.12], t: 'langas 1,10 m', c: 'tx', big: 1, tall: 720 }, { p: [-5.88, -.6, -2.12], t: 'durys 1,41 m', c: 'tx', big: 1, tall: 720 }] },
    nuok: { az: 13, el: 5, fov: 12, pb: small ? 150 : 116, pr: 325, fit: FASAD, lim: [-40, 60], L: { dev: 1, bare: 1 }, load: ['dev'], lab: () => [{ p: [-12.41, .33, .32], t: '<b>+38 mm</b>', c: 'pin', h: 40 }, { p: [-12.12, .33, 6.77], t: '<b>−16 mm</b>', c: 'pin', h: 40 }] },
    grind: { az: 28, el: 54, fov: 22, pt: small ? 50 : 0, pb: 92, pr: 310, fit: STOREY, L: { cut: CUT, low: 4.1, bare: 1, floor: 1 }, load: ['pjuvis', 'floor'], lab: () => [{ p: [-8.27, 14.33, Z1 + .05], t: '<b>+42 mm</b>', c: 'pin', h: 34 }, { p: [6.03, 10.01, Z1 + .05], t: '<b>−65 mm</b>', c: 'pin', h: 74 }] },
    orto: { az: 0, el: 1, fov: 2.4, pb: 70, fit: [...FASAD, [-15.5, -.6, 8], [11.1, -.6, 0]], lim: [-15, 15], up: 7, L: { bare: 1, orto: 1 }, load: ['orto'] },
    gatve: { w: 1, az: -25, el: 27, fov: 20, fit: ROAD, lim: [-68, 28], L: { nat: 1, gis: 1 }, load: ['street'], lab: () => [{ p: [-31, -5, .15], t: '12,4 m', c: 'dm' }, { p: [K.tree[6][0], K.tree[6][1], K.tree[6][2] + 10], t: '<b>Medis</b>, ' + TM.num(K.tree[6][3]) + ' m', c: 'pin', h: 34, big: 1 }, { p: [K.post[2][0], K.post[2][1], K.post[2][2] + 9], t: '<b>Apšvietimo atrama</b>, ' + TM.num(K.post[2][3]) + ' m', c: 'pin', h: 30 }, { p: [K.sign[3][0], K.sign[3][1], 4.4], t: '<b>Kelio ženklas</b>', c: 'pin', h: 54, big: 1 }] },
    zenkl: { w: 1, az: -24, el: 25, fov: 20, pt: 74, fit: [...bx(-21.5, 11.5, -15, 5, -.8, 0), [-15, 12, .4], [11.5, 14, .4], [-16.3, -12.8, 6], [6, 7, 5.6], [-10, 6.6, 6]], lim: [-68, 28], L: { sign: 1, near: 1 }, load: ['street'], lab: () => [{ p: [K.sign[0][0], K.sign[0][1], 3.1], t: '<b>Sustoti draudžiama</b><br>skydo apačia 2,33 m', c: 'pin', h: 84 }, { p: [K.sign[1][0], K.sign[1][1], 3.6], t: '<b>2 ženklai ant atramos</b>', c: 'pin', h: 92, big: 1 }, { p: [K.sign[2][0], K.sign[2][1], 4], t: '<b>Ženklas ant<br>apšvietimo atramos</b>', c: 'pin', h: 56, big: 1 }, { p: [K.sign[3][0], K.sign[3][1], 4.6], t: '<b>Ženklas</b>, 0,76 × 0,74 m', c: 'pin', h: 40, big: 1 }] },
    gis: { w: 1, az: -25, el: 34, fov: 20, fit: ROAD, lim: [-68, 28], L: { gis: 1, zone: 1 }, load: ['street', 'zone'], lab: () => [{ p: [-31, -5, .15], t: '12,4 m', c: 'dm' }, { p: [14, -6, .1], t: '<b>Važiuojamoji dalis</b>, 1 007 m²', c: 'pin', h: 74 }, { p: [-1.5, 6, .5], t: '<b>Šaligatviai</b>, 683 m²', c: 'pin', h: 84, big: 1 }] },
    zeld: { w: 1, az: -25, el: 24, fov: 20, fit: ROAD, lim: [-68, 28], L: { tree: 1 }, load: ['street'], lab: () => [8, 5, 9, 12].map((i, n) => ({ p: [K.tree[i][0], K.tree[i][1], K.tree[i][2] + K.tree[i][3] - .3], t: `<b>${TM.num(K.tree[i][3])} m</b>`, c: 'pin', h: 34, big: n > 2 })) }
  };
  const ZERO = { cut: TOP, low: BASE, near: 0, zone: 0, navy: 0, plan: 0, area: 0, scan: 0, bim: 0, elev: 0, dims: 0, bare: 0, dev: 0, floor: 0, orto: 0, nat: 0, gis: 0, sign: 0, tree: 0 }, st = { ...ZERO }, tr = {}, C = { az: 0, el: 0, fov: 26, at: [0, 0, 0], dist: 100, sx: 0, sy: 0 }, off = { az: 0, el: 0, px: 0, py: 0 };
  let now = null, world = 0, raf = 0, last = null, tags = [];
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, rad = Math.PI / 180, track = (o, k, to, t, dur, id) => { tr[id || k] = { o, k, a: o[k], b: to, at: t, dur }; };
  const camera = c => { const e = c.el * rad, a = c.az * rad; return G.cam({ eye: [c.at[0] + c.dist * Math.cos(e) * Math.sin(a), c.at[1] - c.dist * Math.cos(e) * Math.cos(a), c.at[2] + c.dist * Math.sin(e)], at: c.at, fov: c.fov, near: Math.max(1, c.dist - 75), far: c.dist + 90, shift: [c.sx, c.sy] }); };
  /* place the camera so that the given points fill the free part of the stage (--l --t --r --b in CSS) */
  function fit(s) { /* scenes with a tall note at the lower right: the model stands above it or beside it, whichever is larger */
    const c = place(s, s.pb || 0, 0); if (!s.pb || small) return c; const d = place(s, 0, s.pr || 270); return d.sz < c.sz ? d : c;
  }
  function place(s, pb, pr) {
    const W = box.clientWidth, H = box.clientHeight, f = getComputedStyle(box), pad = ['--l', '--t', '--r', '--b'].map((k, i) => { const v = f.getPropertyValue(k).trim(); return (parseFloat(v) || 0) * (/%$/.test(v) ? (i % 2 ? H : W) / 100 : 1); }), l = pad[0], t = pad[1] + (s.pt || 0) * (small ? .5 : 1), r = W - pad[2] - pr, b = H - pad[3] - pb * (small ? .45 : 1), n = s.fit.length;
    const c = { az: s.az, el: s.el, fov: s.fov, at: [0, 1, 2].map(i => s.fit.reduce((a, p) => a + p[i], 0) / n), dist: 60, sx: 0, sy: 0 };
    for (let k = 0; k < 8; k++) {
      const v = camera(c).VP; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of s.fit) { const q = G.M.pt(v, p), x = q[0] / q[3], y = q[1] / q[3]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      c.dist *= Math.max((x1 - x0) / 2 * W / (r - l), (y1 - y0) / 2 * H / (b - t)); c.sx += (l + r) / W - 1 - (x0 + x1) / 2; c.sy += 1 - (t + b) / H - (y0 + y1) / 2;
    }
    c.sz = c.dist * Math.tan(c.fov * rad / 2); return c;
  }
  function write(s) { /* words on the model */
    const k = small ? (box.clientHeight < 240 ? .36 : .62) : box.clientHeight < 640 ? .7 : 1; lab.textContent = ''; tags = s.lab ? s.lab().filter(l => !(l.big && small) && !(l.tall && low(l.tall))).map(l => { const e = document.createElement('span'); e.className = l.c; e.innerHTML = l.t; if (l.h) e.style.setProperty('--h', Math.round(l.h * k) + 'px'); lab.append(e); return { e, p: l.p, w: e.offsetWidth / 2, h: l.c === 'pin' ? e.offsetHeight + l.h * k : 0, d: 0 }; }) : [];
  }
  let turn = 0;
  async function go(key, instant) {
    const s = S[key]; if (!s) return; const my = ++turn; now = key; box.dataset.now = key; lab.classList.remove('yra'); instant = instant || calm; const L = { ...ZERO, ...s.L }, w = s.w || 0;
    if (w !== world && last) { box.classList.add('keicia'); await new Promise(r => setTimeout(r, instant ? 0 : 230)); }
    const slow = setTimeout(() => { if (my === turn) box.classList.add('krauna'); }, 500); try { if (s.load) await Promise.all(s.load.map(k => LOAD[k]())); } catch (e) { box.classList.remove('keicia'); } clearTimeout(slow); box.classList.remove('krauna'); if (my !== turn) return;
    if (w !== world) { world = w; instant = 1; } G.size(); const c = fit(s), t = performance.now(), d = instant ? 1 : 1500; for (const k of ['az', 'el', 'fov', 'sz', 'sx', 'sy']) track(C, k, c[k], t, d); for (let i = 0; i < 3; i++) track(C.at, i, c.at[i], t, d, 'at' + i);
    track(off, 'az', 0, t, d, 'oaz'); track(off, 'el', 0, t, d, 'oel');
    for (const k in L) { const up = L[k] > st[k]; track(st, k, L[k], t + (instant || k === 'cut' || k === 'low' || k === 'bare' || !up ? 0 : 650), instant ? 1 : k === 'cut' || k === 'low' ? 1300 : up ? (k === 'elev' || k === 'scan' || k === 'orto' || k === 'bim' ? 1700 : 950) : 350); }
    write(s); setTimeout(() => { if (my === turn) { lab.classList.add('yra'); wake(); } }, instant ? 30 : 1350); wake(); box.classList.remove('keicia');
  }
  const step = t => { let run = 0; for (const k in tr) { const q = tr[k], u = TM.clamp((t - q.at) / q.dur, 0, 1); q.o[q.k] = q.a + (q.b - q.a) * ease(u); if (u < 1) run = 1; else delete tr[k]; } if (C.sz) C.dist = C.sz / Math.tan(C.fov * rad / 2); /* the model keeps its size while the lens changes */ const dx = goal.x - off.px, dy = goal.y - off.py; if (Math.abs(dx) + Math.abs(dy) > .01) { off.px += dx * .09; off.py += dy * .09; run = 1; } return run; };
  const goal = { x: 0, y: 0 }; function wake() { if (!raf) raf = requestAnimationFrame(frame); } function frame(t) { raf = 0; if (document.hidden) return; const run = step(t); draw(); if (run) wake(); }

  /* ---- drawing ---- */
  const tx = (p, list) => { list.forEach(([x, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(p.u[k], i); }); gl.activeTexture(gl.TEXTURE0); }, clip = (p, cam, o) => { U(p, 'uVP', cam.VP); U(p, 'uCut', o.cut == null ? 99 : o.cut); U(p, 'uLow', o.low == null ? -99 : o.low); U(p, 'uLine', o.line || 0); U(p, 'uX1', o.x || 0); U(p, 'uSw', o.sw || [0, 0, 9, 9999]); };
  function hf(n, cam, o) {
    const e = AT[n], p = P.md; if (!e) return; gl.useProgram(p.p); clip(p, cam, o); gl.uniform1i(p.u.uMode, o.mode || 0); U(p, 'uMix', o.mix || 0); U(p, 'uHasK', e.k ? 1 : 0); U(p, 'uFade', o.fade || 0); U(p, 'uF', FRONT); U(p, 'uBox', o.box || [-9999, -9999, 9999, 9999]);
    tx(p, [[T[n + 'H'], 'uH'], [T[n], 'uS'], [T[n + 'K'] || T[n], 'uK'], [T[o.s2] || T[n], 'uS2'], [T[o.xt] || T[n], 'uX'], [T[o.xk] || T[n], 'uXK']]);
    for (const q of e.p) { gl.uniform4iv(p.u.uG, q.g); gl.uniform4iv(p.u.uG2, q.c); gl.uniform1i(p.u.uKind, q.k); U(p, 'uO', q.o); U(p, 'uU', q.u); U(p, 'uV', q.v); U(p, 'uN', q.d); U(p, 'uD', q.a, q.z); gl.bindVertexArray(q.va); gl.drawElements(gl.TRIANGLES, q.i, q.ty, 0); } gl.bindVertexArray(null);
  }
  const tris = (b, mode) => { gl.bindVertexArray(b.v); gl.drawArrays(gl.TRIANGLES, 0, b.n); gl.bindVertexArray(null); };
  function face(b, cam, z0, z1, o) {
    if (!b) return; const p = P.fl; gl.useProgram(p.p); U(p, 'uVP', cam.VP); U(p, 'uO', o.o || [0, 0, 0]); U(p, 'uZ', z0, z1); U(p, 'uTop', [...(o.top || WHITE), 1]); U(p, 'uTop2', [...(o.top2 || o.top || WHITE), 1]); U(p, 'uSw', o.sw || [0, 0, -9]); U(p, 'uA', o.a || [.8, .8, .8]); U(p, 'uB', o.b || [.7, .7, .7]); U(p, 'uL', o.l || [-.593, -.805]); U(p, 'uAo', o.ao || 0); U(p, 'uAlpha', 1); U(p, 'uFade', o.fade || 0); U(p, 'uCrop', o.crop == null ? -9999 : o.crop); tris(b);
  }
  function lit(b, cam, o) { if (!b) return; const p = P.tx; gl.useProgram(p.p); clip(p, cam, o); U(p, 'uTex', o.tex ? 1 : 0); U(p, 'uF', FLOOR); U(p, 'uF2', FRONT); U(p, 'uX2', o.mode === 4 ? o.x : -99); if (o.mode === 4) U(p, 'uX1', 0); const d = T[o.tex] || T.priekis; tx(p, [[d, 'uS'], [T.gr || d, 'uX'], [T.grK || d, 'uXK'], [T.orto || d, 'uY']]); tris(b); }
  function lid(cam, z) { const p = P.cp, e = AT.stogas; if (!e) return; gl.useProgram(p.p); U(p, 'uVP', cam.VP); U(p, 'uZ', z); U(p, 'uR', [-15.4, 16.6, e.cap[2] * .1, e.cap[3] * .1]); U(p, 'uC', e.cap); tx(p, [[T.stogasH, 'uH']]); gl.bindVertexArray(B.quads.v); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindVertexArray(null); }
  function line(b, cam, m, o) {
    if (!b || o.t <= 0) return; const p = m ? P.ln : P.l3; gl.useProgram(p.p); U(p, 'uVP', cam.VP); if (m) { U(p, 'uO', m.o); U(p, 'uU', m.u); U(p, 'uV', m.v); U(p, 'uD', m.tex ? m.d : [0, 0, 0]); U(p, 'uLift', o.lift || 0); if (m.tex) tx(p, [[T[m.tex], 'uH']]); } U(p, 'uPx', 2 / G.w, 2 / G.h); U(p, 'uW', (o.w || 1) * G.dpr / 2); U(p, 'uT', o.t); U(p, 'uC', [...(o.c || NAVY), 1]);
    gl.bindVertexArray(b.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, b.n); gl.bindVertexArray(null);
  }
  const inPlan = z => ({ o: [0, 0, z], u: [.01, 0, 0], v: [0, .01, 0] }), upright = { o: [0, -.6, 0], u: [1, 0, 0], v: [0, 0, 1] }, a2c = on => gl[on ? 'enable' : 'disable'](gl.SAMPLE_ALPHA_TO_COVERAGE), lw = small ? 1.15 : 1.3;
  function building(cam) {
    const z = st.cut, k = st.scan, X = -18.4 + 33 * k, sw = [-1, 0, k > 0 ? -X : 999, 9999], open = z < ZL && z > Z1 + .02 && B.floor, bare = st.bare, clear = { cut: z, low: st.low > BASE + .01 ? st.low : -99, line: z > CUT + .01 && z < 13.38 ? 1 : 0, sw };
    if (k < 1) {
      a2c(1); if (bare < 1) { hf('zeme', cam, { s2: 'zeme2', mix: T.zeme2 ? TM.clamp((9 - z) / 3.4, 0, 1) : 0, sw, fade: bare, box: PLATE }); face(B.plate, cam, -1.75, 2.25, { a: [.80, .80, .80], b: [.66, .66, .66], l: [0, -1], fade: bare, crop: k > 0 ? X : -9999 }); if (bare > 0) gl.clear(gl.DEPTH_BUFFER_BIT); }
      if (z > -1.2) { const c = st.dev > 0 ? { mode: 1, x: st.dev, xt: 'dev', xk: 'devK' } : 0, n = st.orto > 0 ? { mode: 4, x: -15.6 + 27 * st.orto, xt: 'orto' } : 0; hf('priekis', cam, { ...clear, ...c, ...n }); hf('galas', cam, clear); if (z > 8.4) hf('stogas', cam, { ...clear, ...n }); lit(B.quads, cam, { ...clear, ...n }); }
      a2c(0);
    }
    if (k < .02 && z > -1.2 && z < 13.4) {
      if (z >= 8.44) lid(cam, z); else if (!open) face(B.out, cam, 0, z, {});
      else {
        const o = { cut: z, tex: 'kambariai', x: st.floor }, w = { a: [.93, .93, .93], b: [.70, .70, .70], ao: .22 }; lit(B.floor, cam, o); if (st.area < .5) { lit(B.steps, cam, { ...o, x: 0 }); lit(B.risers, cam, { cut: z }); }
        face(B.inner, cam, Z1, z, w); face(B.well, cam, 0, z, { ...w, ao: .5 }); face(B.para, cam, Z1, Math.min(z, 5.27), w); if (st.area > 0) face(B.rooms, cam, 0, Z1 + .015, { top: [.93, .93, .93], top2: MINT, sw: [.8, -.6, -22.5 + 32.5 * st.area] });
        face(B.cap, cam, 0, z + .004, { top: WHITE, top2: NAVY, sw: [.8, -.6, -22.5 + 32.5 * st.navy] }); line(B.plan, cam, inPlan(z + .02), { t: st.plan, w: lw }); if (st.plan > .5 && !st.nd) line(B.dPlan, cam, inPlan(z), { t: st.plan * 2 - 1, w: lw });
      }
    }
    if (st.bim > 0 && B.bim) {
      const h = -.3 + 8.19 * st.bim, c = { top: NAVY, a: [.173, .42, .647], b: SKY, l: [0, -1] }, s = { top: [.95, .96, .97], a: [.86, .88, .91], b: [.97, .975, .98], l: [0, -1] };
      for (const f of B.slab) if (h > f.z[0]) face(f.m, cam, f.z[0], Math.min(h, f.z[1]), s);
      for (const f of B.bim) { const [a, b] = f.z, q = Math.min(h, b); if (h < a) continue; face(f.wall, cam, a, q, c); face(f.win, cam, a, Math.min(q, f.s[0]), c); if (q > f.s[1]) face(f.win, cam, f.s[1], q, c); if (q > a + 2.3) face(f.dor, cam, a, q, c); if (q > f.s[0]) face(f.gl, cam, f.s[0], Math.min(q, f.s[1]), { a: MINT, b: MINT }); }
    }
    if (st.elev > 0) line(B.elev, cam, 0, { t: st.elev, w: lw }); if (st.dims > 0) { line(B.dFas, cam, upright, { t: st.dims, w: lw }); if (!small && !low(720)) line(B.dLan, cam, upright, { t: st.dims, w: lw }); }
    if (k > 0 && B.pts) for (const c of B.pts) G.points(c, cam, { sh: P.pt, size: small ? .125 : .076, min: 1, max: 9, a: [-1, 0, -X, .6], b: [k < 1 ? 1 : 0, 0, 0, 0] });
  }
  function road(cam) {
    const e = AT.gatve, q = st.near, X0 = -36.6 + 15.1 * q, X1 = 36.8 - 25.3 * q; if (!e) return; a2c(1); hf('gatve', cam, { mode: st.zone > 0 ? 3 : 2, x: st.zone > 0 ? st.zone : st.nat, xt: st.zone > 0 ? 'gatveZ' : 'gatveC', sw: [-1, 0, -X0, X1] }); a2c(0); if (B.gZ) face(q > .5 ? B.gSide2 : B.gSide, cam, ...B.gZ, { a: [.80, .80, .80], b: [.64, .64, .64], l: [0, -1], crop: X0 - .01 });
    const on = { o: K.o, u: K.u, v: K.v, d: K.d, tex: 'gatveH' }, w = small ? 1.8 : 2.4; if (st.gis > 0) { line(B.kerb, cam, on, { t: st.gis, w: w * 1.1, lift: .02, c: NAVY }); line(B.trees, cam, on, { t: st.gis, w, lift: .03, c: [0, .62, .52] }); line(B.posts, cam, on, { t: st.gis, w, lift: .03, c: NAVY }); line(B.dRoad, cam, on, { t: st.gis, w: lw, lift: .03, c: [1, 1, 1] }); } if (st.tree > 0) line(B.trees, cam, on, { t: st.tree, w, lift: .03 }); if (st.gis > 0 || st.sign > 0) line(B.signs, cam, on, { t: Math.max(st.gis, st.sign), w, lift: .03, c: NAVY });
    for (const c of B.ob || []) G.points(c, cam, { sh: P.ob, size: small ? .15 : .115, min: 1.05, max: 9, a: [st.nat, st.sign > .5 ? 1 : 0, st.tree > .5 ? 1 : 0, 0], b: [X0, X1, 0, 0] });
  }
  function draw() {
    G.size(); const s = S[now] || S.pilnas, lm = s.lim || [-14, 74], cam = last = camera({ ...C, az: TM.clamp(C.az + off.az + off.px, lm[0], lm[1]), el: TM.clamp(C.el + off.el + off.py, 1, s.up || 80) });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.w, G.h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(...GROUND, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    world ? road(cam) : building(cam); for (const t of tags) { const q = G.project(cam, t.p); if (!q) continue; const W = G.w / G.dpr, d = Math.round(TM.clamp(q.x, t.w + 5, W - t.w - 5) - q.x); if (d !== t.d) t.e.style.setProperty('--dx', (t.d = d) + 'px'); t.e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; }
  }

  /* ---- hands ---- */
  let hold = null; box.addEventListener('pointerdown', e => { if (e.button || !e.target.closest('canvas')) return; hold = { x: e.clientX, y: e.clientY, a: off.az, b: off.el, t: e.pointerType }; delete tr.oaz; delete tr.oel; cv.setPointerCapture(e.pointerId); box.classList.add('suka'); });
  box.addEventListener('pointermove', e => {
    if (hold) { const s = S[now], lm = s.lim || [-14, 74]; off.az = TM.clamp(hold.a - (e.clientX - hold.x) * .18, lm[0] - C.az, lm[1] - C.az); if (hold.t === 'mouse') off.el = TM.clamp(hold.b + (e.clientY - hold.y) * .12, 1 - C.el, (s.up || 78) - C.el); wake(); }
    else if (e.pointerType === 'mouse' && !calm) { const r = box.getBoundingClientRect(); goal.x = -((e.clientX - r.left) / r.width - .6) * 7; goal.y = ((e.clientY - r.top) / r.height - .5) * 2.4; wake(); }
  });
  const drop = () => { hold = null; box.classList.remove('suka'); }; box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop); box.addEventListener('pointerleave', () => { if (!hold) { goal.x = goal.y = 0; wake(); } });
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: 6, ArrowRight: -6 }[e.key]; if (!d) return; e.preventDefault(); const lm = S[now].lim || [-14, 74]; track(off, 'az', TM.clamp(off.az + d, lm[0] - C.az, lm[1] - C.az), performance.now(), calm ? 1 : 260, 'oaz'); wake(); });

  window.K35 = { go, S, st, C, off, draw, wake, press };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); turn++; show = null; box.classList.remove('gyva', 'keicia', 'krauna'); lab.classList.remove('yra'); still(pressed); });
  cv.addEventListener('webglcontextrestored', () => { for (const o of [need, T, B, P, AT]) for (const k in o) delete o[k]; last = null; world = 0; G = TM3D(cv, { dpr: small ? 2 : 1.75, bg: GROUND }); if (G) start(); });
  start(); function start() { programs(); const first = pressed, w1 = S[first] && S[first].w;
  (w1 ? street() : Promise.all([relief('priekis'), relief('galas'), relief('stogas'), plate()])).then(async () => {
    G.size(); if (w1) { world = 1; Object.assign(C, fit(S[first])); await go(first, 1); } else { Object.assign(C, fit(S.pilnas)); draw(); }
    box.classList.add('gyva'); show = go; if (w1) return; if (calm) return go(pressed, 1); await new Promise(r => setTimeout(r, box.dataset.intro ? 750 : 150)); keys.forEach(a => a.classList.toggle('on', a.dataset.k === pressed)); go(pressed);
  }).catch(e => { if (!gl.isContextLost()) console.error(e); box.classList.add('be3d'); still(pressed); }); }
  let rw = 0; addEventListener('resize', () => { if (box.clientWidth === rw && Math.abs(box.clientHeight - G.h / G.dpr) < 2) return; rw = box.clientWidth; if (now) { const t = turn; go(now, 1); } });
})();
