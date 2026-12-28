/* 23 Pjūvis: one sky-blue plane cuts a real scanned building while the page scrolls; what is cut turns navy and becomes the drawing. Colours are those of the brand sheet.
   1 scene (points, solid cut, camera)  2 the drawing as a tool  3 pictures of the service lists  4 staff  5 floor plans: doors, windows, key plan  6 pairs with a standing line */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], { clamp, lerp } = TM, body = document.body;
  const step = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /* smooth curve through [position, value] pairs, without overshoot */
  const curve = (k, q) => {
    const n = k.length - 1; if (q <= k[0][0]) return k[0][1]; if (q >= k[n][0]) return k[n][1]; let i = 0; while (q > k[i + 1][0]) i++;
    const sl = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), tan = j => { if (j <= 0 || j >= n) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = k[i + 1][0] - k[i][0], t = (q - k[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * tan(i) + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * tan(i + 1);
  };

  /* ------------------------------------------------ 1 scene. Metres of the house itself: x along the front, y into the depth, z up; the drawing uses the same axes in centimetres */
  const FLOOR = .1, TIP = 13.45, PLAN = FLOOR + 1.2, GROUND = -.92, NAVY = [.106, .161, .408], SKY = [.247, .678, .886];
  const BOX = [-16.6, 12.2, -4.6, 22.4], FRAME = [-15.1, 10.4, -2.1, 16.3]; /* section box: behind the house the plane has a free strip for its height; frame of the drawing: x0 x1 y0 y1 */
  const DOME = [7.35, .49, 1.7, 11.33, 13.32]; /* corner tower: centre, radius, foot and top of the tin dome */
  /* what is solid above the attic floor: top, x0, y0, x1, y1 (chimneys, gables of the two fronts) */
  const POSTS = [[12.9, -7.07, 7.32, -6.34, 7.93], [9.9, 1.6, 9.5, 2.2, 10.25], [12.5, 2.7, 5.12, 3.9, 5.72], [11.2, 6.48, 5.24, 7.12, 5.8], [12.4, 7.74, 2.33, 8.35, 3.22],
    [9.45, -8.1, -.74, -7.5, -.33], [9.43, -2.25, -.72, -1.65, -.33], [9.15, -7.5, -.65, -2.25, -.36], [9.72, -6.6, -.65, -3.1, -.36], [9.95, -5.8, -.65, -4.1, -.36], [10.1, -5.3, -.65, -4.6, -.36],
    [9.48, 9.3, 4.95, 10.1, 5.75], [9.5, 9.62, 11.4, 10.14, 12.05], [9.2, 9.72, 5.75, 10.07, 11.4], [9.8, 9.72, 6.8, 10.07, 10.3], [10.03, 9.72, 7.8, 10.07, 9.3], [10.17, 9.72, 8.3, 10.07, 8.9]];

  async function scene() {
    const sc = $('.pj'); if (!sc || TM.calm || innerHeight < 520) return; const st = $('.st', sc), cv = $('canvas', st), ph = innerWidth < 1000, G = window.TM3D && TM3D(cv, { dpr: 3, w: 2, h: 2 }); if (!G) return;
    let dead = false; const gl = G.gl, mod = $('.mod', st), hero = $('.hero', sc), pl = $('.plan', st), sheet = $('.sheet', pl), red = $('.rl path', st), lv = $$('.lv li', st), flag = $('.hgt', st); let fw = 130, sf = 0; body.classList.add('live');

    /* points. The inside was measured without colour: its points carry one grey value, the tone is given here */
    const sh = G.shader({ pos: 'if(p.x<uA.x||p.x>uA.y||p.y<uA.z||p.y>uA.w){gl_Position=vec4(2.);gl_PointSize=0.;return;}if(c.g+c.b<.004){col=c.r*vec3(1.,.985,.955);if(p.z>8.1)size=uB.x;}if(p.z>uB.z-.06)size*=.6;', col: 'if(c.g+c.b<.004)col=c.r*vec3(1.,.985,.955);' }); /* the bright edge belongs to walls and roof, not to every beam */
    /* surfaces: 0 flat colour, 1 what the plane cuts (two states mixed), 2 text or floor lying in the scene */
    const VS = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;uniform mat4 uV,uP;uniform vec4 uR;out vec2 uv;void main(){uv=vec2((p.x-uR.x)/uR.z,(uR.y-p.y)/uR.w);gl_Position=uP*uV*vec4(p,1.);}';
    const Q = G.prog(VS, '#version 300 es\nprecision highp float;in vec2 uv;uniform sampler2D uT,uN;uniform vec4 uC;uniform vec3 uM;out vec4 o;void main(){if(uM.x<.5){o=vec4(uC.rgb,1.);return;}vec4 c=texture(uT,uv);if(uM.x<1.5)c=mix(c,texture(uN,uv),uM.y);else c*=uC.a;if(c.a<.03)discard;o=c;}');
    /* the cut through the roof is worked out for every height: red channel = top of the roof, green = top of what is solid, blue = windows of the tower */
    const R = G.prog(VS, `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D uT;uniform float uZ;uniform vec2 uE;out vec4 o;
float S(vec2 p){vec3 t=texture(uT,p).rgb;float f=8.3+3.4*t.r,s=8.+5.*t.g;return (uZ<f&&uZ>f-.15)||(uZ<s&&!(t.b>.5&&uZ>9.45&&uZ<10.7))?1.:0.;}
const vec2 K[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.71,.71),vec2(-.71,.71),vec2(.71,-.71),vec2(-.71,-.71));
void main(){if(S(uv)<.5)discard;float e=1.;for(int i=0;i<8;i++)e=min(e,S(uv+K[i]*uE));o=vec4(e<.5?vec3(.247,.678,.886):vec3(.106,.161,.408),1.);}`);
    const va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindVertexArray(null);
    const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d], K = ph ? 40 : 64, MAP = [-16, 17, 27.2, 20], RMAP = [-15.6, 17, 26.4, 20], HATCH = [.8, .15], tex = []; /* hatch: distance and width of the lines, metres */
    const put = v => { gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, v.length / 3); gl.bindVertexArray(null); };
    function solid(cam, v, u) {
      gl.useProgram(Q.p); gl.uniformMatrix4fv(Q.u.uV, false, cam.V); gl.uniformMatrix4fv(Q.u.uP, false, cam.P); gl.uniform4fv(Q.u.uR, u.map || MAP); gl.uniform4fv(Q.u.uC, u.col ? [...u.col, 1] : [0, 0, 0, u.al == null ? 1 : u.al]); gl.uniform3fv(Q.u.uM, u.mix || [0, 0, 0]);
      gl.uniform1i(Q.u.uT, 0); gl.uniform1i(Q.u.uN, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, u.t2 || u.t1 || floor(1)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, u.t1 || floor(1));
      if (u.t1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.depthFunc(u.top ? gl.ALWAYS : gl.LEQUAL); put(v); gl.disable(gl.BLEND); gl.depthFunc(gl.LEQUAL);
    }
    function upload(c, t, flat) {
      t = t || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); if (!flat) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flat ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af && !flat) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
    }
    /* walls, rooms and outlines of both storeys: the first one is the drawing on the page, the second comes with the roof heights */
    let A, roofImg; try { [A, roofImg] = await Promise.all([fetch('../duom/d23/aukstai.json').then(r => r.json()), new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = '../duom/d23/stogas.webp'; })]); } catch (e) { body.classList.remove('live'); return; }
    const w1 = $('.wl', pl).getAttribute('d'), r1 = $$('.dr .rm path', pl).map(p => p.getAttribute('d')).join(''), sheetOn = (g, k) => g.setTransform(k / 100, 0, 0, k / 100, (FRAME[0] - MAP[0]) * k, (MAP[1] - FRAME[3]) * k);
    const page = k => { const c = document.createElement('canvas'); c.width = MAP[2] * k; c.height = MAP[3] * k; const g = c.getContext('2d'); sheetOn(g, k); return g; };
    /* 1 slab over the second storey, 2 its walls above the windows, 3 its walls, 4 slab, 5 and 6 the walls of the first storey. Navy = wall, hatched = floor */
    function cutTex(i) {
      if (tex[i]) return tex[i]; const g = page(K), two = i < 4, o = new Path2D(two ? A.o2 : A.o1), r = new Path2D(two ? A.r2 : r1), w = new Path2D(two ? A.w2 : w1), c = g.canvas; g.lineJoin = 'miter'; g.strokeStyle = '#3FADE2'; g.fillStyle = '#1B2968';
      if (i % 3 === 1) {
        g.save(); g.clip(o); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#1B2968'; g.lineWidth = HATCH[1] * K; g.beginPath(); for (let x = -c.height; x < c.width; x += HATCH[0] * K * 1.4142) { g.moveTo(x, 0); g.lineTo(x + c.height, c.height); } g.stroke(); sheetOn(g, K); g.lineWidth = 64; g.stroke(o); g.restore();
        g.lineWidth = 9; g.stroke(o);
      } else if (i % 3 === 2) { g.fill(o); g.globalCompositeOperation = 'destination-out'; g.fill(r); g.globalCompositeOperation = 'source-over'; g.lineWidth = 7; g.stroke(r); g.stroke(o); }
      else { g.lineWidth = 9; g.stroke(w); g.fill(w, 'evenodd'); }
      return tex[i] = upload(c);
    }
    /* plain grey where furniture hid the floor */
    const fl = []; function floor(n) { if (fl[n]) return fl[n]; const g = page(10), o = new Path2D([A.o3, A.o1, A.o2][n]); g.fillStyle = ['#8d8a86', '#a19e99', '#a19e99'][n]; g.fill(o); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 50; g.stroke(o); return fl[n] = upload(g.canvas); }
    const glass = (() => { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#3FADE2'; g.fillRect(0, 0, 4, 4); return upload(c, null, 1); })();
    const roof = (() => {
      const c = document.createElement('canvas'), g = c.getContext('2d'), k = 40; c.width = RMAP[2] * k; c.height = RMAP[3] * k; const X = x => (x - RMAP[0]) * k, Y = y => (RMAP[1] - y) * k, G8 = z => Math.round((z - 8) / 5 * 255);
      g.imageSmoothingQuality = 'high'; g.drawImage(roofImg, 0, 0, c.width, c.height); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f00'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighten'; for (const [t, a, b, d, e] of POSTS) { g.fillStyle = `rgb(0,${G8(t)},0)`; g.fillRect(X(a), Y(e), (d - a) * k, (e - b) * k); }
      /* the tower under the dome: a round wall with half columns, five windows look to the street */
      const [x, y] = DOME, arc = (r, a, b, back) => g.arc(X(x), Y(y), r * k, -a, -b, !back), ring = (r0, r1, a, b, f) => { g.fillStyle = f; g.beginPath(); arc(r1, a, b); arc(r0, b, a, 1); g.closePath(); g.fill(); };
      const f = `rgb(0,${G8(11)},0)`; ring(1.25, 1.66, 0, Math.PI * 2, f); for (let i = 0; i < 6; i++) { const a = (.5 - i) * Math.PI / 4; g.fillStyle = f; g.beginPath(); g.arc(X(x + Math.cos(a) * 1.76), Y(y + Math.sin(a) * 1.76), .2 * k, 0, 7); g.fill(); if (i < 5) { g.globalCompositeOperation = 'lighter'; ring(1.2, 1.7, -i * Math.PI / 4 - .21, -i * Math.PI / 4 + .21, '#00f'); g.globalCompositeOperation = 'lighten'; } }
      return upload(c, null, 1);
    })();
    const circle = (r, z, n = 72) => Array.from({ length: n }, (_, i) => [DOME[0] + Math.cos(i / n * 6.28319) * r, DOME[1] + Math.sin(i / n * 6.28319) * r, z]), band = (a, b) => a.flatMap((p, i) => { const j = (i + 1) % a.length; return quad(p, a[j], b[j], b[i]); });
    /* ---- the layout decides: the still in the first screen and the sheet of the plan give scale and place, the camera follows */
    let W, H, V, S, KEY, top0, end; const deg = Math.PI / 180, slow = { n: 0, k: 1 };
    function layout() {
      W = st.clientWidth; H = st.clientHeight; fw = flag.offsetWidth; sf = parseFloat(getComputedStyle(body).getPropertyValue('--sf')) || 0; V = Math.min(H, innerHeight - parseFloat(getComputedStyle(st).top) - (ph ? 60 : 0)); /* V: the part of the stage one sees */ S = Math.min(ph ? 1.75 : Math.max(1.5, Math.min(2, devicePixelRatio)), Math.sqrt(5.5e6 / (W * H))) * slow.k; G.opt.w = Math.round(W * S); G.opt.h = Math.round(H * S);
      const b = st.getBoundingClientRect(), m = mod.getBoundingClientRect(), s = sheet.getBoundingClientRect(), p = sc.getBoundingClientRect(); top0 = p.top + scrollY - parseFloat(getComputedStyle(st).top); end = (p.height - H) / H; if (ph) { top0 += H * .3; end -= .3; } /* on the phone the first words pass before the cut begins */
      KEY = [
        { x: -2.2, y: 7.4, z: 5.6, az: 40, el: 15, f: 2 * Math.atan(H * 40 / m.width / 2 / 78) / deg, ppm: m.width / 40, /* always 78 m away: the poster is the same view */ sx: m.left - b.left + m.width * .488, sy: m.top - b.top + m.height * .56 },
        { x: -2.2, y: 8.4, z: 7.2, az: 38, el: 34, f: 30, ppm: ph ? Math.min(W / 30, V / 48) : Math.min(W / 42, H / 29), sx: W * (ph ? .5 : .46), sy: ph ? V * .42 : H * .55 },
        { x: -2.2, y: 8.2, z: 4.4, az: 34, el: 43, f: 28, ppm: ph ? Math.min(W / 29, V / 48) : Math.min(W / 40, H / 27), sx: W * (ph ? .5 : .45), sy: ph ? V * .41 : H * .54 },
        { x: -2.3, y: 7.9, z: 1.2, az: 25, el: 55, f: 26, ppm: ph ? Math.min(W / 27.5, V / 48) : Math.min(W / (W < 1300 ? 46 : 38), H / 27), sx: W * (ph ? .5 : W < 1300 ? .4 : .43), sy: ph ? V * .43 : H * (W < 1300 ? .6 : .57) },
        { x: -2.35, y: 7.1, z: PLAN, az: 0, el: 90, f: 1, ppm: s.width / 25.5, sx: s.left - b.left + s.width / 2, sy: s.top - b.top + s.height / 2 }
      ];
    }
    const T = [0, .62, 1.04, 1.5, 2.06, 2.5]; /* screens of scrolling: whole, attic open, second storey, first storey, seen from above, drawing ready */
    const zq = q => curve([[0, TIP], [.32, 11.4], [T[1], 9.35], [.75, 8.9], [.98, 5.9], [T[2] + .08, 5.45], [T[3] - .14, 1.55], [T[3] - .05, PLAN]], q);
    function at(q) { const o = {}; for (const p in KEY[0]) { const lg = p === 'ppm' || p === 'f', v = x => lg ? Math.log(x[p]) : x[p], r = curve(KEY.map((k, i) => [T[i], v(k)]), q); o[p] = lg ? Math.exp(r) : r; } return o; }
    function camera(o) {
      const D = H / 2 / Math.tan(o.f * deg / 2) / o.ppm, e = o.el * deg, a = o.az * deg, hx = Math.sin(a), hy = -Math.cos(a), ce = Math.cos(e), se = Math.sin(e);
      const c = G.cam({ eye: [o.x + hx * ce * D, o.y + hy * ce * D, o.z + se * D], at: [o.x, o.y, o.z], up: [-hx * se, -hy * se, ce], fov: o.f, near: Math.max(4, D - 40), far: D + 60, shift: [o.sx / W * 2 - 1, 1 - o.sy / H * 2] }); c.D = D; return c;
    }

    /* ---- one picture for a scroll position q */
    const parts = [], SZ = [.388, .224, .1455, .1025]; let q = -1, dirty = 1, lvl = -1, shown = 0;
    function draw(o, zz) {
      G.begin([1, 1, 1]); const cam = camera(o || at(q)), z = zz || zq(q), h = z - FLOOR, rise = step(T[3], T[4], q), n = parts.length - 1, r = BOX.map((v, i) => lerp(v, FRAME[i], rise)), k = S / G.dpr, two = z > 4.3;
      const px = p => { const v = G.project(cam, p); return v ? [v.x * G.dpr / S, v.y * G.dpr / S] : [0, 0]; }, c = [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], flat = z => quad(...c.map(p => [...p, z]));
      /* the ground of the model: white paper on top, solid navy where the section box cuts it */
      solid(cam, flat(GROUND - .04), { col: [1, 1, 1] }); solid(cam, [[0, 1], [1, 2], [3, 0]].flatMap(([a, b]) => quad([...c[a], GROUND - 1], [...c[b], GROUND - 1], [...c[b], GROUND], [...c[a], GROUND])), { col: NAVY });
      if (z > 8.35) { if (z < TIP - .4) solid(cam, flat(8.12), { t1: floor(0), mix: [2, 0, 0] }); } else solid(cam, flat(two ? 4.24 : -.03), { t1: floor(two ? 2 : 1), mix: [2, 0, 0] });
      /* a dark core inside the outer walls: the far side does not shine through the windows */
      const core = []; for (const [w, a, b] of [[A.c1, GROUND + .2, Math.min(z, 4.1)], [A.c2, 4.1, Math.min(z, 8.2)]]) if (b > a) for (const s of w) core.push(...quad([s[0], s[1], a], [s[2], s[3], a], [s[2], s[3], b], [s[0], s[1], b])); solid(cam, core, { col: [.212, .212, .212] });
      const sz = i => SZ[Math.min(n, i)] * lerp(1, .88, rise); parts.forEach(c => G.points(c, cam, { sh, size: sz(3), min: 1.15 * k, max: 24 * k, cut: [[0, 0, 1, -z]], cutW: z < 8.35 ? 0 : .06, cutC: SKY, a: r.map((v, i) => v + (i % 2 ? -.06 : .06) * rise), b: [sz(2), 0, z, 0] }));
      /* the cut: nothing stands above it */
      const cut = () => { if (z > 8.4) {
        gl.useProgram(R.p); gl.uniformMatrix4fv(R.u.uV, false, cam.V); gl.uniformMatrix4fv(R.u.uP, false, cam.P); gl.uniform4fv(R.u.uR, RMAP); gl.uniform1i(R.u.uT, 0); gl.uniform1f(R.u.uZ, z); gl.uniform2f(R.u.uE, .05 / RMAP[2], .05 / RMAP[3]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, roof); gl.depthFunc(gl.ALWAYS); put(quad([RMAP[0], RMAP[1] - RMAP[3], z], [RMAP[0] + RMAP[2], RMAP[1] - RMAP[3], z], [RMAP[0] + RMAP[2], RMAP[1], z], [RMAP[0], RMAP[1], z])); gl.depthFunc(gl.LEQUAL);
        const d = DOME, w = z > d[3] ? d[2] * Math.sqrt(Math.max(0, 1 - ((z - d[3]) / (d[4] - d[3])) ** 2)) : z > 10.95 ? 2.12 : 0; if (w) { const i = z > d[3] ? Math.max(0, w - .12) : 1.25; solid(cam, band(circle(w + .05, z), circle(Math.max(0, i - .05), z)), { col: SKY, top: 1 }); solid(cam, band(circle(w, z), circle(i, z)), { col: NAVY, top: 1 }); }
      } else {
        const m = z > 7.9 ? [1, 1, 0] : z > 7.2 ? [1, 2, step(7.9, 7.75, z)] : z > 4.38 ? [2, 3, step(7.2, 7, z)] : z > 3.96 ? [3, 4, step(4.38, 4.32, z)] : z > 3.05 ? [4, 5, step(3.96, 3.84, z)] : [5, 6, step(3.05, 2.85, z)];
        solid(cam, flat(z + .004), { t1: cutTex(m[0]), t2: cutTex(m[1]), mix: [1, m[2], 0], top: 1 });
      } }; cut();
      const i = h > 9.9 ? 0 : h > 8.1 ? 1 : h > 4.1 ? 2 : 3, al = o && o.al != null ? o.al : 1 - step(T[3] + .02, T[3] + .2, q);
      G.end(cam, { edl: .55 * Math.pow(cam.D / 56, .9), rad: 1.2 * k });
      /* the plane is a sheet of sky-blue glass: what lies under it is seen through it, what it cuts stays clean */
      const gls = (o && o.gl != null ? o.gl : .2) * (1 - rise); if (gls > .01) { solid(cam, flat(z), { t1: glass, map: [r[0], r[3], r[1] - r[0], r[3] - r[2]], mix: [2, 0, 0], al: gls }); cut(); }
      /* its height stands upright on the far corner of the plane, on wide screens on the right one */
      const f = px([...c[ph ? 3 : 2], z]), tx = '+' + TM.num(h, 2) + '\u00a0m'; if (flag.textContent !== tx) flag.textContent = tx; flag.style.opacity = al; flag.style.transform = `translate(${clamp(f[0], fw / (ph ? 2 : 1) + 8, W - (ph ? fw / 2 : sf + 6)).toFixed(1)}px,${f[1].toFixed(1)}px) translate(${ph ? -50 : -100}%,-100%)`;
      /* the plane itself is one thin frame; seen from above it is the frame of the drawing */
      red.setAttribute('d', 'M' + c.map(p => px([...p, z]).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'); const d = clamp((q - T[4]) / (T[5] - T[4]), 0, 1);
      const hot = q > (ph ? .18 : .3) && q < T[4] - .24 ? i : -1; if (hot !== lvl) { lvl = hot; lv.forEach((l, j) => l.classList.toggle('on', j === hot)); }
      red.style.stroke = `rgb(${[0, 1, 2].map(i => Math.round(255 * lerp(SKY[i], NAVY[i], d)))})`; red.style.strokeWidth = lerp(3, 1.6, d); tool.scroll(d); pl.classList.toggle('near', q > T[4] - (ph ? .06 : .2)); hero.classList.toggle('off', q > (ph ? .7 : .5)); if (!ph) hero.style.opacity = 1 - step(.1, .4, q);
      if (!shown && parts.length) { shown = 1; cv.classList.add('on'); mod.classList.add('off'); }
    }
    let raf = 0, last = 0;
    function loop(t) {
      raf = 0; if (dead || scrollY > top0 + (end + 1) * H + 60) { last = 0; return; } const gap = t - last, dt = last ? Math.min(.05, gap / 1000) : .016; last = t; const to = clamp((scrollY - top0) / H, 0, end); if (q < 0) q = to;
      const d = to - q; q = Math.abs(d) < .0006 ? to : q + d * (1 - Math.exp(-dt * 10)); if ((d || dirty) && parts.length) { dirty = 0; draw(); }
      if (q !== to) { slow.n = gap > 34 && gap < 400 ? slow.n + 1 : Math.max(0, slow.n - 1); if (slow.n > 14 && slow.k > .55) { slow.k *= .72; slow.n = 0; layout(); } kick(); } else last = 0; /* a weak computer gets a coarser picture, not a slower one */
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); }, again = () => { if (dead) return; layout(); dirty = 1; kick(); };
    /* the phone may take the graphics memory away while the page sleeps: start again on a new canvas, after three times stay with the pictures */
    cv.dataset.own = 1; cv.addEventListener('webglcontextlost', () => { dead = true; scene.lost = (scene.lost || 0) + 1; mod.classList.toggle('off', q > .3); const c = cv.cloneNode(); c.className = ''; cv.replaceWith(c); if (scene.lost < 4) setTimeout(scene, 500); else { mod.classList.remove('off'); body.classList.remove('live', 'drawn'); hero.classList.remove('off'); hero.style.opacity = ''; } });
    let w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (ph && innerWidth === w0 && Math.abs(innerHeight - h0) < 140) return; w0 = innerWidth; h0 = innerHeight; again(); });
    addEventListener('scroll', kick, { passive: true }); document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); raf = 0; dirty = 1; kick(); });
    if (document.fonts) { document.fonts.load('800 40px "Encode Sans"').then(again, () => 0); document.fonts.ready.then(again); }
    layout(); (async () => { for (let i = 0; i < (ph ? 2 : 4); i++) try { const r = await TMC.get(`../duom/d23/${i}.bin`); parts.push(G.cloud(r.o, r.s).add(r.data, r.n)); dirty = 1; kick(); } catch (e) { return; } })();
    TM.pj = { still(v, z, o, k) { dead = true; q = v; if (k) SZ.fill(k); draw({ ...KEY[0], ...o }, z); }, y: i => top0 + (T[i] + .46) * H, get q() { return q; } }; /* still() makes the pictures in duom/d23 */
  }

  /* ------------------------------------------------ 2 the drawing as a tool: rooms, distances, the line between scan and drawing */
  const tool = (function () {
    const pl = $('.plan'); if (!pl) return { scroll() { } };
    const sheet = $('.sheet', pl), bar = $('.cut', sheet), out = $('.mo', sheet), line = $$('.ml', sheet), rows = $$('.exp [data-r]', pl), hit = $$('.hit [data-r]', sheet), VW = 2550, VH = 1840, REST = .6; /* centimetres of the drawing */ let pos = REST, own = false, on = null;
    let wide = 0; const put = v => { pos = clamp(v, 0, 1); bar.classList.toggle('no-l', pos * wide < 84); bar.classList.toggle('no-r', (1 - pos) * wide < 78); sheet.style.setProperty('--x', (pos * 100).toFixed(2) + '%'); bar.setAttribute('aria-valuenow', Math.round(pos * 100)); }; put(REST); new ResizeObserver(() => { wide = sheet.clientWidth; put(pos); }).observe(sheet);
    /* the line follows the finger, or the arrow keys */
    let drag = null; bar.addEventListener('pointerdown', e => { drag = e.pointerId; bar.setPointerCapture(drag); own = true; e.preventDefault(); }); bar.addEventListener('pointermove', e => { if (drag === e.pointerId) { const r = sheet.getBoundingClientRect(); put((e.clientX - r.left) / r.width); } }); for (const n of ['pointerup', 'pointercancel']) bar.addEventListener(n, () => { drag = null; });
    bar.addEventListener('keydown', e => { const k = { ArrowLeft: -.03, ArrowRight: .03, ArrowDown: -.03, ArrowUp: .03, Home: -1, End: 1 }[e.key]; if (k) { own = true; put(pos + k); e.preventDefault(); } });
    /* a room */
    const room = r => { if (r === on) return; on = r; for (const e of [...rows, ...hit]) e.classList.toggle('on', e.dataset.r === r); const row = r && rows.find(e => e.dataset.r === r), n = $('.rn', sheet); n.hidden = !r; if (!r) return; const lb = $(`.lb .n[data-r="${r}"]`, sheet); n.style.left = lb.style.left; n.style.top = lb.style.top; n.textContent = ''; for (const t of [$('span', row).textContent, $('i', row).textContent + ' m²']) n.appendChild(document.createElement('b')).textContent = t; };
    hit.forEach(p => { p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') room(p.dataset.r); }); p.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') room(null); }); });
    rows.forEach(b => { b.addEventListener('mouseenter', () => room(b.dataset.r)); b.addEventListener('mouseleave', () => room(null)); b.addEventListener('focus', () => room(b.dataset.r)); b.addEventListener('blur', () => room(null)); b.addEventListener('click', () => { on = null; room(b.dataset.r); }); });
    /* a distance between two places; near a corner of a wall it takes the corner, almost straight becomes straight */
    const V = []; $('.wl', sheet).getAttribute('d').replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { V.push([+x, +y]); }); let A = null, B = null, key = null;
    const near = (p, k) => { let b = null, m = k; for (const v of V) { const d = Math.hypot(v[0] - p[0], v[1] - p[1]); if (d < m) { m = d; b = v; } } return b; };
    const place = e => { const r = sheet.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH], v = near(p, (e.pointerType === 'mouse' ? 12 : 22) / r.width * VW); if (v) return v; if (A && !B) { const dx = Math.abs(p[0] - A[0]), dy = Math.abs(p[1] - A[1]); if (dx < dy * .05) p[0] = A[0]; if (dy < dx * .05) p[1] = A[1]; } return p; };
    function show(b, ready) {
      const k = VW / sheet.clientWidth, x = p => `M${p[0] - 7 * k} ${p[1]}h${14 * k}M${p[0]} ${p[1] - 7 * k}v${14 * k}`, d = !A ? (key ? x(key) : '') : x(A) + (b ? `M${A[0]} ${A[1]}L${b[0]} ${b[1]}` + x(b) : key ? x(key) : ''); line.forEach(l => l.setAttribute('d', d)); out.hidden = !(A && b); if (out.hidden) return;
      out.style.left = (A[0] + b[0]) / VW * 50 + '%'; out.style.top = (A[1] + b[1]) / VH * 50 + '%'; out.textContent = TM.num(Math.hypot(b[0] - A[0], b[1] - A[1]) / 100, 2) + ' m'; out.classList.toggle('ok', !!ready);
    }
    const mark = p => { if (!A || B) { A = p; B = null; show(null); } else { B = p; show(B, true); } }, ms = $('.ms', sheet); let dn = null;
    ms.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); ms.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 9) return; mark(place(e)); if (e.pointerType !== 'mouse') { const p = e.target.closest('[data-r]'); room(p && !B ? p.dataset.r : null); } });
    ms.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && A && !B) show(place(e)); });
    ms.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); const c = key || [126, 142]; let b = null, m = 1e9; for (const v of V) { const x = v[0] - c[0], y = v[1] - c[1], f = x * d[0] + y * d[1], s = Math.abs(x * d[1]) + Math.abs(y * d[0]), g = f + s * 2.5; if (f > 1 && g < m) { m = g; b = v; } } if (b) key = b; show(A && !B ? key : B, !!B); } if ((e.key === 'Enter' || e.key === ' ') && key) { e.preventDefault(); mark(key); } if (e.key === 'Escape') { A = B = null; show(null); } });
    return { scroll(d) { pl.classList.toggle('on', d > 0); body.classList.toggle('drawn', d > .97); if (d < 1 && !drag) { own = false; put(d * REST); } else if (!own && pos !== REST) put(REST); } };
  })();
  scene();

  /* ------------------------------------------------ 3 pictures follow the list: the plane cuts the old one away */
  $$('.sv').forEach(sv => {
    const f = $('.pic', sv), L = $$('[data-pic]', sv); if (!f || !matchMedia('(hover:hover)').matches) return;
    const show = a => { const k = a.dataset.pic; if (a.classList.contains('on')) return; L.forEach(x => x.classList.toggle('on', x === a)); const cp = $('figcaption', f); $('b', cp).textContent = $('b', a).textContent; $('span', cp).textContent = $('span', a).textContent; const i = new Image(); i.alt = ''; if (/^brez/.test(k)) i.className = 'dwg'; i.onload = () => { if (!a.classList.contains('on')) return; $$('u', f).forEach(u => u.remove()); i.classList.add('new'); cp.before(i, document.createElement('u')); setTimeout(() => $$('img', f).slice(0, -1).forEach(o => o.remove()), 600); }; i.src = `../${/^(sulinys-debesis|debesis-(fasadas|kolonos)|stogas-modelis)$/.test(k) ? 'duom/d23' : 'img'}/${k}.webp`; i.style.setProperty('--p', a.dataset.at || '50%'); };
    L.forEach(a => { a.addEventListener('mouseenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
  });

  /* ------------------------------------------------ 4 the staff: where on the page we are */
  (function () {
    const nav = $('.staff'); if (!nav) return; const A = $$('a', nav), mark = $('i', nav), sc = $('.pj'), T = A.map(a => $(a.hash)); let raf = 0;
    const tops = () => { const H = innerHeight, y = scrollY, live = body.classList.contains('live'), p = sc.getBoundingClientRect().top + y, end = p + sc.offsetHeight - (live ? H * .55 : 0); return T.map((t, i) => i === 0 ? 0 : i === 1 && live ? p + H * .92 * 1.9 : i === 2 && live ? end : t.getBoundingClientRect().top + y - H * .45).concat(document.documentElement.scrollHeight - H); };
    const upd = () => { raf = 0; const P = tops(), y = scrollY; let i = 0; while (i < A.length - 1 && y >= P[i + 1]) i++; const f = clamp((y - P[i]) / Math.max(1, P[i + 1] - P[i]), 0, 1); mark.style.top = (i + f) / A.length * 100 + '%'; A.forEach((a, j) => { a.classList.toggle('on', i === j); if (i === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); addEventListener('load', kick); upd();
    A[1].addEventListener('click', e => { if (!TM.pj) return; e.preventDefault(); scrollTo({ top: TM.pj.y(4), behavior: 'smooth' }); });
  })();

  /* ------------------------------------------------ 5 inner pages: the key plan is drawn from the real rooms, the current one is sky blue */
  (function () {
    const fp = $('.fp'), key = $('.key'); if (!fp || !key) return; const R = $$('.r,.wing', fp), L = $$('ol a', key), NS = 'http://www.w3.org/2000/svg', b = $('.key-b', key), N = Math.max(...R.map(r => +r.dataset.n || 0)); let svg = null, raf = 0;
    const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
    const boxes = () => { const o = fp.getBoundingClientRect(); return R.map(r => { const q = r.getBoundingClientRect(); return { e: r, x: q.left - o.left, y: q.top - o.top, r: q.right - o.left, b: q.bottom - o.top }; }); };
    function build() {
      const k = 1000 / fp.offsetWidth, B = boxes(), rect = (o, m, c, p) => el('rect', { class: c, x: o.x * k - m, y: o.y * k - m, width: (o.r - o.x) * k + 2 * m, height: (o.b - o.y) * k + 2 * m }, p);
      if (svg) svg.remove(); svg = el('svg', { viewBox: `-30 -30 1060 ${fp.offsetHeight * k + 60}`, 'aria-hidden': 'true' }); for (const o of B) rect(o, 30, 'bg', svg);
      for (const o of B) rect(o, 0, o.e.id ? '' : 'ph', o.e.id ? el('a', { href: '#' + o.e.id, tabindex: -1 }, svg) : svg); key.prepend(svg); openings(B); upd();
    }
    /* doors lead from every room to the next one that shares a wall with it, windows sit in the outer walls */
    function openings(B) {
      $$('.door,.wdw', fp).forEach(e => e.remove()); const cs = getComputedStyle(fp), w = parseFloat(cs.rowGap), wo = parseFloat(cs.getPropertyValue('--wo')), ph = innerWidth < 1000, r = ph ? 26 : 31, D = r * 2, T = B.filter(o => o.e.id && !o.e.matches('.wing,.black'));
      const put = (cls, x, y, a, b, to) => { const e = document.createElement(to ? 'a' : 'i'); e.className = cls; e.setAttribute('aria-hidden', 'true'); if (to) { e.href = '#' + to.id; e.tabIndex = -1; } e.style.cssText = `left:${x}px;top:${y}px;width:${a}px;height:${b}px`; fp.appendChild(e); return e; };
      const leaves = (e, d, x, y) => { const g = el('svg', { width: r, height: r }, e); g.style.cssText = `left:${x}px;top:${y}px`; el('path', { d }, g); };
      const link = (a, b, pic) => {
        const side = Math.abs(b.x - a.r - w) < 3 ? 1 : Math.abs(a.x - b.r - w) < 3 ? -1 : 0, y = Math.min(a.b, b.b) - D - 24, x = Math.min(a.r - (ph ? 56 : 22), b.r - (ph ? 56 : 72)) - D, x0 = Math.max(a.x, b.x) + 20, up = Math.abs(a.y - b.b - w) < 3;
        if (side && y > Math.max(a.y, b.y) + 70) { const s = b.e.matches('.s') ? -side : side, wx = side > 0 ? a.r : b.r; leaves(put('door', wx, y, w, D, pic ? null : b.e), `M0 0H${s * r}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} 0 ${r}M0 ${D}H${s * r}A${r} ${r} 0 0 ${s > 0 ? 0 : 1} 0 ${r}`, s > 0 ? w : 0, 0); return true; }
        if (!pic && (up || Math.abs(b.y - a.b - w) < 3) && x > x0) { leaves(put('door', x, up ? b.b : a.b, D, w, b.e), `M0 0V${r}A${r} ${r} 0 0 0 ${r} 0M${D} 0V${r}A${r} ${r} 0 0 1 ${r} 0`, 0, w); return true; }
      };
      T.forEach((a, i) => { for (let j = i + 1; j < T.length; j++) if (link(a, T[j])) break; }); if (ph) return;
      for (const q of B) if (!q.e.id && q.e.matches('.ph')) for (const t of T) if (link(q, t, true)) break; /* a picture is a room one looks into: its door opens towards the text */
      const free = (x, y) => !B.some(q => x > q.x - w - 2 && x < q.r + w + 2 && y > q.y - w - 2 && y < q.b + w + 2);
      for (const q of B) { if (q.e.matches('.black')) continue; const h = q.b - q.y, W = q.r - q.x, l = Math.min(210, h * .42), y = q.y + (h - l) * (q.e.id ? .62 : .5), m = Math.min(230, W * .4), x = q.x + (W - m) * .5;
        if (h > 120) { if (free(q.x - 40, y) && free(q.x - 40, y + l)) put('wdw y', q.x - wo, y, wo, l); if (free(q.r + 40, y) && free(q.r + 40, y + l)) put('wdw y', q.r, y, wo, l); }
        if (q.y < 5) put('wdw x', x, -wo, m, wo); }
    }
    function upd() { raf = 0; const m = innerHeight * .42; let c = null, d = 1e9; for (const r of R) if (r.id) { const q = r.getBoundingClientRect(), e = q.top > m ? q.top - m : q.bottom < m ? m - q.bottom : 0; if (e < d) { d = e; c = r; } } if (scrollY < 60) c = R.find(r => r.id); for (const r of R) r.classList.toggle('cur', r === c); for (const a of [...L, ...$$('svg a', key)]) a.classList.toggle('cur', !!c && a.getAttribute('href') === '#' + c.id); b.textContent = c && c.dataset.n ? c.dataset.n + ' iš ' + N : ''; }
    const kick = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', kick, { passive: true }); let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 120); }).observe(fp); build();
    /* on a narrow screen the schedule of rooms opens from the header */
    const home = key.parentNode, put = () => { const m = innerWidth < 1200; if (m !== (key.parentNode !== home)) (m ? $('.hd') : home).insertBefore(key, m ? $('.hd nav') : null); }, open = v => { key.classList.toggle('shown', v); b.setAttribute('aria-expanded', !!v); }; put(); addEventListener('resize', put);
    b.addEventListener('click', () => open(!key.classList.contains('shown'))); document.addEventListener('click', e => { if (!e.target.closest('.key-b')) open(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
    const q = $('[data-find]', fp), n = $('.fnd', fp); if (q) q.addEventListener('input', () => { const c = $$('.wing li:not([hidden])', fp).length; n.textContent = q.value.trim() && c ? `Rasta: ${c}` : ''; fp.classList.toggle('seek', !!q.value.trim()); });
  })();

  /* ------------------------------------------------ 6 pictures of one view: the line stands still while the page moves; the vertical cut has two of them */
  (function () {
    const P = $$('.pr-in'), X = $$('.tr-in'); if (!(P.length + X.length) || TM.calm) return; let raf = 0;
    for (const p of X) if (p.parentNode.matches('.pin') && innerHeight > 519) p.parentNode.classList.add('go'); /* on the first page the picture waits until both lines have passed it */
    const upd = () => { raf = 0;
      for (const p of X) {
        const r = p.getBoundingClientRect(), f = p.parentNode, F = f.getBoundingClientRect(), go = f.classList.contains('go'), t = go ? (parseFloat(getComputedStyle(p).top) - F.top - f.clientTop) / (f.clientHeight - r.height) : 0; if (F.bottom < 0 || F.top > innerHeight) continue;
        for (const [n, m, a] of [[1, .34, .44], [2, .68, .04]]) { const y = clamp(go ? (t - a) / .5 : (56 + (innerHeight - 56) * m - r.top) / r.height, 0, 1); p.style.setProperty('--y' + n, (y * 100).toFixed(2) + '%'); $('.l' + n, p).classList.toggle('nil', y <= 0 || y >= 1); }
      }
      const m = innerHeight * .56; for (const p of P) { const r = p.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const y = clamp((m - r.top) / r.height, 0, 1); p.style.setProperty('--y', (y * 100).toFixed(2) + '%'); p.classList.toggle('all-a', y < .06); p.classList.toggle('all-b', y > .94); } }, kick = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); upd();
  })();
})();
