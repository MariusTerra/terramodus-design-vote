/* 23 Pjūvis: one red plane cuts a real scanned building while the page scrolls; what is cut becomes the drawing.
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

  /* ------------------------------------------------ 1 scene */
  const FLOOR = 18.69, TIP = 35.45, PLAN = FLOOR + 1.2, EAVES = 29.9, GROUND = 18.45, BLACK = [.067, .067, .067]; /* heights in the scan, metres */
  const BOX = [-712.8, -660.4, 750.7, 771.2], FRAME = [-683.6, -663.4, 754, 770.6]; /* section box around the building; frame of the drawing: x0 x1 y0 y1 */
  const BAY = [[-666.27, 756.62], [-665.86, 756.62], [-664.47, 758], [-664.47, 760.2], [-665.86, 761.58], [-666.27, 761.58]], ORIEL = [[-685.95, 754.8], [-685.2, 754], [-683.55, 754], [-682.85, 754.8]];
  const FOOT = [[-710.42, 754.75], [-701.95, 754.75], [-701.95, 755.33], [-694.37, 755.33], [-694.37, 754.75], [-674.43, 754.75], [-674.43, 755.31], [-666.27, 755.31], ...BAY, [-666.27, 762.89], [-666.89, 762.89], [-666.89, 769.53], [-674.43, 769.53], [-674.43, 770.11], [-694.4, 770.11], [-694.4, 769.51], [-701.95, 769.51], [-701.95, 770.09], [-710.42, 770.09]];

  const fan = (p, z) => p.slice(2).flatMap((c, i) => [...p[0], z, ...p[i + 1], z, ...c, z]);
  const FLOORS = [[[900, 815], [1745, 815], [1745, 946], [1867, 1070], [1867, 1230], [1745, 1354], [1745, 1488], [900, 1488]], ...[[114, 814, 870, 1545], [188, 535, 1222, 800], [631, 98, 871, 519], [1237, 547, 1646, 787]].map(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]])].flatMap(p => fan(p.map(([x, y]) => [FRAME[0] + x / 100, FRAME[3] - y / 100]), 18.62)); /* plain grey where furniture hid the floor */

  function scene() {
    const sc = $('.pj'); if (!sc || TM.calm || innerHeight < 520) return; const st = $('.st', sc), cv = $('canvas', st), ph = innerWidth < 1000, G = window.TM3D && TM3D(cv, { dpr: 3, w: 2, h: 2 }); if (!G) return;
    let dead = false; const gl = G.gl, mod = $('.mod', st), hero = $('.hero', sc), pl = $('.plan', st), sheet = $('.sheet', pl), red = $('.rl path', st), lv = $$('.lv li', st); body.classList.add('live');

    /* points: only the building, whatever stood or walked around it is left out */
    const sh = G.shader({ pos: 'if(p.x<uA.x||p.x>uA.y||p.y<uA.z||p.y>uA.w||p.x<-710.9||p.x>-664.2||p.y>770.25||(p.x>-674.3&&p.y>769.75)||(p.x>-666.1&&(p.y<756.4||p.y>761.8))||(p.y<754.45&&!(p.x>-686.3&&p.x<-682.5&&p.z>22.2&&p.y>753.7))||(p.z<18.95&&(p.y<754.95||p.x>-666.2||p.y>769.5||(p.y<755.5&&(p.x>-674.4||(p.x>-701.9&&p.x<-694.4)))))||(p.z<19.5&&(p.y<754.58||(p.y<755.12&&(p.x>-674.2||(p.x>-701.7&&p.x<-694.6)))))){gl_Position=vec4(2.);gl_PointSize=0.;return;}size=p.x<-690.?uB.y:uB.x;if(p.z>uB.z-.06)size*=.6;' });
    /* surfaces: 0 flat colour, 1 what the plane cuts (two states mixed), 2 text lying on the cut */
    const Q = G.prog('#version 300 es\nprecision highp float;layout(location=0) in vec3 p;uniform mat4 uV,uP;uniform vec4 uR;out vec2 uv;void main(){uv=vec2((p.x-uR.x)/uR.z,(uR.y-p.y)/uR.w);gl_Position=uP*uV*vec4(p,1.);}',
      '#version 300 es\nprecision highp float;in vec2 uv;uniform sampler2D uT,uN;uniform vec4 uC;uniform vec3 uM;out vec4 o;void main(){if(uM.x<.5){o=vec4(uC.rgb,1.);return;}vec4 c=texture(uT,uv);if(uM.x<1.5){c=mix(c,texture(uN,uv),uM.y);c.rgb=mix(c.rgb,vec3(.067)*c.a,uM.z);}else c*=uC.a;if(c.a<.03)discard;o=c;}');
    const va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindVertexArray(null);
    const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d], K = ph ? 30 : 48, MAP = [-712, 772, 50, 19], HATCH = [.8, .15], tex = []; /* hatch: distance and width of the lines, metres */
    function solid(cam, v, u) {
      gl.useProgram(Q.p); gl.uniformMatrix4fv(Q.u.uV, false, cam.V); gl.uniformMatrix4fv(Q.u.uP, false, cam.P); gl.uniform4fv(Q.u.uR, u.map || MAP); gl.uniform4fv(Q.u.uC, u.col ? [...u.col, 1] : [0, 0, 0, u.al == null ? 1 : u.al]); gl.uniform3fv(Q.u.uM, u.mix || [0, 0, 0]);
      gl.uniform1i(Q.u.uT, 0); gl.uniform1i(Q.u.uN, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, u.t2 || cutTex(0)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, u.t1 || cutTex(0));
      if (u.t1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.depthFunc(u.top ? gl.ALWAYS : gl.LEQUAL);
      gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, v.length / 3); gl.disable(gl.BLEND); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(null);
    }
    function upload(c, t) {
      t = t || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
    }
    /* what the plane cuts: 0 above the bay, 1 whole floor, 2 high rooms open, 3 all rooms open. Black = measured wall, hatched = cut, but nobody scanned inside */
    function cutTex(i) {
      if (tex[i]) return tex[i]; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = MAP[2] * K; c.height = MAP[3] * K;
      const plan = () => g.setTransform(K / 100, 0, 0, K / 100, (FRAME[0] - MAP[0]) * K, (MAP[1] - FRAME[3]) * K), room = r => new Path2D($(`.dr .rm [data-r="${r}"]`, pl).getAttribute('d')), walls = new Path2D($('.wl', pl).getAttribute('d'));
      const foot = new Path2D(); FOOT.forEach(([x, y], j) => foot[j ? 'lineTo' : 'moveTo'](((i || x < -666.2 ? x : -666.27) - MAP[0]) * K, (MAP[1] - y) * K)); foot.closePath();
      const hatch = () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#111'; g.lineWidth = HATCH[1] * K; g.beginPath(); for (let x = -c.height; x < c.width; x += HATCH[0] * K * 1.4142) { g.moveTo(x, 0); g.lineTo(x + c.height, c.height); } g.stroke(); g.restore(); };
      g.save(); g.clip(foot); hatch(); g.restore(); g.strokeStyle = '#111'; g.lineWidth = .34 * K; g.save(); g.clip(foot); g.stroke(foot); g.restore(); g.strokeStyle = '#DC140A'; g.lineWidth = .1 * K; g.stroke(foot); g.fillStyle = '#111';
      if (i > 1) {
        plan(); g.lineWidth = 9; const hi = [1, 2, 3, 6, 7];
        if (i === 2) { g.fill(walls, 'evenodd'); g.globalCompositeOperation = 'destination-out'; hi.forEach(r => g.fill(room(r))); g.globalCompositeOperation = 'source-over'; hi.forEach(r => g.stroke(room(r))); }
        else {
          g.clearRect(50, 0, 1960, 1660); g.save(); g.beginPath(); for (const r of [[44, 54, 14, 1528], [44, 1026, 46, 520], [44, 809, 120, 229], [44, 537, 122, 256], [44, 92, 570, 430], [892, 146, 742, 374], [351, 822, 62, 161]]) g.rect(...r); g.clip(); hatch(); g.restore();
          g.stroke(walls); g.fill(walls, 'evenodd');
        }
      }
      return tex[i] = upload(c);
    }
    /* the height of the plane lies on the cut itself, like the level mark in a section drawing */
    const tc = document.createElement('canvas'), tg = tc.getContext('2d'), TXT = [-700.4, 768.6, 18, 8]; let tt = null, told = ''; tc.width = 1152; tc.height = 512;
    function stamp(a) {
      if (told === a) return tt; told = a; tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, 1152, 512); tg.font = '800 270px "Encode Sans",Arial'; tg.fontStretch = 'condensed';
      const w = { '+': .52, ',': .27, ' ': .16, m: .84 }; let x = 44; tg.fillStyle = '#fff'; tg.fillRect(0, 6, [...a].reduce((n, ch) => n + (w[ch] || .53) * 270, 0) + 76, 500); tg.fillStyle = '#111'; tg.setTransform(1, 0, 0, 1.85, 0, 408); /* the hatch stops around the sign, as in a drawing */ for (const ch of a) { const k = (w[ch] || .53) * 270; tg.fillText(ch, x + Math.max(0, k - tg.measureText(ch).width) / 2, 0, k); x += k; } /* k: browsers without fontStretch squeeze the sign into its place */ return tt = upload(tc, tt);
    }

    /* ---- the layout decides: the still in the first screen and the sheet of the plan give scale and place, the camera follows */
    let W, H, V, S, KEY, top0, end; const deg = Math.PI / 180, slow = { n: 0, k: 1 };
    function layout() {
      W = st.clientWidth; H = st.clientHeight; V = Math.min(H, innerHeight - parseFloat(getComputedStyle(st).top) - (ph ? 60 : 0)); /* V: the part of the stage one sees */ S = Math.min(ph ? 1.75 : Math.max(1.5, Math.min(2, devicePixelRatio)), Math.sqrt(5.5e6 / (W * H))) * slow.k; G.opt.w = Math.round(W * S); G.opt.h = Math.round(H * S);
      const b = st.getBoundingClientRect(), m = mod.getBoundingClientRect(), s = sheet.getBoundingClientRect(), p = sc.getBoundingClientRect(); top0 = p.top + scrollY - parseFloat(getComputedStyle(st).top); end = (p.height - H) / H;
      KEY = {
        a: { x: -686.6, y: 761, z: 25, az: 40.5, el: 25, f: 2 * Math.atan(H * 62 / m.width / 2 / 86) / deg, ppm: m.width / 62, /* always 86 m away: the poster is the same view */ sx: m.left - b.left + m.width * .46, sy: m.top - b.top + m.height * .42 },
        b: { x: -686, y: 761.6, z: 23.5, az: ph ? 66 : 39, el: ph ? 38 : 33, f: 32, ppm: ph ? Math.min(W / 31, V / 58) : Math.min(W / 55, H / 30), sx: W * .5, sy: ph ? V * .4 : H * .52 },
        c: { x: ph ? -677.8 : -676.4, y: 761.6, z: 19.9, az: ph ? 48 : 33, el: ph ? 50 : 46, f: 26, ppm: ph ? Math.min(W / 21.5, V / 36) : Math.min(W / 35, H / 20), sx: W * (ph ? .5 : .54), sy: ph ? V * .41 : H * .52 },
        d: { x: -673.5, y: 762.3, z: PLAN, az: 0, el: 90, f: 1, ppm: s.width / 20.2, sx: s.left - b.left + s.width / 2, sy: s.top - b.top + s.height / 2 }
      };
    }
    const T = ph ? [0, .68, 1.28, 1.88, 2.32] : [0, .6, 1.28, 1.92, 2.36]; /* screens of scrolling: whole, roof cut, rooms open, seen from above, drawing ready */
    const zq = q => curve([[0, TIP], [T[1] * .5, 31.3], [T[1], 28.3], [T[1] + (T[2] - T[1]) * .55, 23.2], [T[2], PLAN]], q);
    function at(q) { const o = {}, k = KEY; for (const p in k.a) { const lg = p === 'ppm' || p === 'f', v = x => lg ? Math.log(x[p]) : x[p], r = curve([[T[0], v(k.a)], [T[1], v(k.b)], [T[2], v(k.c)], [T[3], v(k.d)]], q); o[p] = lg ? Math.exp(r) : r; } return o; }
    function camera(o) {
      const D = H / 2 / Math.tan(o.f * deg / 2) / o.ppm, e = o.el * deg, a = o.az * deg, hx = Math.sin(a), hy = -Math.cos(a), ce = Math.cos(e), se = Math.sin(e);
      const c = G.cam({ eye: [o.x + hx * ce * D, o.y + hy * ce * D, o.z + se * D], at: [o.x, o.y, o.z], up: [-hx * se, -hy * se, ce], fov: o.f, near: Math.max(4, D - 60), far: D + 90, shift: [o.sx / W * 2 - 1, 1 - o.sy / H * 2] }); c.D = D; return c;
    }

    /* ---- one picture for a scroll position q */
    const parts = [], SZ = [.36, .23, .135, .085]; let q = -1, dirty = 1, lvl = -1, shown = 0;
    function draw(o, zz) {
      G.begin([1, 1, 1]); const cam = camera(o || at(q)), z = zz || zq(q), h = z - FLOOR, rise = step(T[2], T[3], q), n = parts.length - 1, r = BOX.map((v, i) => lerp(v, FRAME[i], rise)), k = S / G.dpr, zt = Math.min(z, EAVES), low = z <= EAVES;
      const px = p => { const v = G.project(cam, p); return v ? [v.x * G.dpr / S, v.y * G.dpr / S] : [0, 0]; }, c = [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], flat = z => quad(...c.map(p => [...p, z]));
      /* the ground of the model: white paper on top, solid black where the section box cuts it */
      solid(cam, flat(GROUND - .04), { col: [1, 1, 1] }); solid(cam, [[0, 1], [1, 2], [3, 0]].flatMap(([a, b]) => quad([...c[a], GROUND - 1.1], [...c[b], GROUND - 1.1], [...c[b], GROUND], [...c[a], GROUND])), { col: BLACK });
      if (z < 22.4) solid(cam, FLOORS, { col: [.6, .6, .6] });
      /* a dark core behind the facades: the far side does not shine through the windows */
      const core = []; FOOT.forEach((a, i) => { const b = FOOT[(i + 1) % FOOT.length]; if (z < 22.27 && Math.max(a[0], b[0]) > -683) return; const top = Math.max(a[0], b[0]) > -666.2 ? Math.min(zt, 27.2) : zt, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * .42, ny = (b[0] - a[0]) / l * .42; core.push(...quad([a[0] + nx, a[1] + ny, GROUND + .3], [b[0] + nx, b[1] + ny, GROUND + .3], [b[0] + nx, b[1] + ny, top], [a[0] + nx, a[1] + ny, top])); }); if (core.length) solid(cam, core, { col: [.2, .19, .18] });
      const cut = [[0, 0, 1, -z]], sz = i => SZ[Math.min(n, i)] * lerp(1, .85, rise); parts.forEach(c => G.points(c, cam, { sh, size: 1, min: 1.15 * k, max: 24 * k, cut, cutW: z < 21.4 ? 0 : .06, cutC: [.87, .08, .04], a: r, b: [sz(3), sz(2), z, 0] }));
      /* the cut: nothing stands above it once the plane is below the eaves */
      if (z > 27.2) solid(cam, fan(BAY, 27.18), { col: BLACK }); if (z > 22.6) solid(cam, fan(ORIEL, Math.min(z, 27)), { col: BLACK, top: z < 27 });
      const m = z > 27.2 ? [0, 0, 0] : z > 22.45 ? [1, 1, 0] : z > 21.5 ? [1, 2, step(22.45, 22.2, z)] : [2, 3, step(21.5, 21.25, z)]; solid(cam, flat(zt + .004), { t1: cutTex(m[0]), t2: cutTex(m[1]), mix: [1, m[2], 0], top: low });
      const i = h > 11.7 ? 0 : h > 8.3 ? 1 : h > 4.5 ? 2 : 3, tk = ph ? lerp(1, .78, step(T[1] + .3, T[2] - .2, q)) : 1, tw = TXT[2] * tk, th = TXT[3] * tk, x = TXT[0] + (TXT[2] - tw) * .9, y = TXT[1] - (TXT[3] - th) / 2, al = 1 - step(T[2] + .1, T[2] + .45, q);
      if (al) solid(cam, quad([x, y - th, zt + .01], [x + tw, y - th, zt + .01], [x + tw, y, zt + .01], [x, y, zt + .01]), { t1: stamp('+' + TM.num(h, 2) + ' m'), map: [x, y, tw, th], mix: [2, 0, 0], al, top: low });
      G.end(cam, { edl: .55 * Math.pow(cam.D / 56, .9), rad: 1.2 * k });
      /* the plane itself is one thin red frame; seen from above it is the frame of the drawing */
      red.setAttribute('d', 'M' + c.map(p => px([...p, z]).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'); const d = clamp((q - T[3]) / (T[4] - T[3]), 0, 1);
      const hot = q > .3 && q < T[3] - .24 ? i : -1; if (hot !== lvl) { lvl = hot; lv.forEach((l, j) => l.classList.toggle('on', j === hot)); }
      red.style.stroke = `rgb(${Math.round(lerp(220, 17, d))},${Math.round(lerp(20, 17, d))},${Math.round(lerp(10, 17, d))})`; tool.scroll(d); pl.classList.toggle('near', q > T[3] - .2); hero.classList.toggle('off', q > (ph ? .7 : .5)); if (!ph) hero.style.opacity = 1 - step(.1, .4, q);
      if (!shown && parts.length) { shown = 1; cv.classList.add('on'); mod.classList.add('off'); }
    }
    let raf = 0, last = 0;
    function loop(t) {
      raf = 0; if (dead || scrollY > top0 + (end + 1) * H + 60) { last = 0; return; } const gap = t - last, dt = last ? Math.min(.05, gap / 1000) : .016; last = t; const to = clamp((scrollY - top0) / H, 0, end); if (q < 0) q = to;
      const d = to - q; q = Math.abs(d) < .0006 ? to : q + d * (1 - Math.exp(-dt * 10)); if ((d || dirty) && parts.length) { dirty = 0; draw(); }
      if (q !== to) { slow.n = gap > 34 && gap < 400 ? slow.n + 1 : Math.max(0, slow.n - 1); if (slow.n > 14 && slow.k > .55) { slow.k *= .72; slow.n = 0; layout(); } kick(); } else last = 0; /* a weak computer gets a coarser picture, not a slower one */
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); }, again = () => { if (dead) return; layout(); told = ''; dirty = 1; kick(); };
    /* the phone may take the graphics memory away while the page sleeps: start again on a new canvas, after three times stay with the pictures */
    cv.dataset.own = 1; cv.addEventListener('webglcontextlost', () => { dead = true; scene.lost = (scene.lost || 0) + 1; mod.classList.toggle('off', q > .3); const c = cv.cloneNode(); c.className = ''; cv.replaceWith(c); if (scene.lost < 4) setTimeout(scene, 500); else { mod.classList.remove('off'); body.classList.remove('live', 'drawn'); hero.classList.remove('off'); hero.style.opacity = ''; } });
    let w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (ph && innerWidth === w0 && Math.abs(innerHeight - h0) < 140) return; w0 = innerWidth; h0 = innerHeight; again(); });
    addEventListener('scroll', kick, { passive: true }); document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); raf = 0; dirty = 1; kick(); });
    if (document.fonts) { document.fonts.load('800 40px "Encode Sans"').then(again, () => 0); document.fonts.ready.then(again); }
    layout(); (async () => { for (let i = 0; i < (ph ? 2 : 4); i++) try { const r = await TMC.get(`../duom/pjuvis/${i}.bin`); parts.push(G.cloud(r.o, r.s).add(r.data, r.n)); dirty = 1; kick(); } catch (e) { return; } })();
    TM.pj = { still(v, z, o) { dead = true; q = v; draw({ ...KEY.a, ...o }, z); }, y: i => top0 + (T[i] + .5) * H, get q() { return q; } }; /* still() makes the pictures in duom/d23 */
  }

  /* ------------------------------------------------ 2 the drawing as a tool: rooms, distances, the line between scan and drawing */
  const tool = (function () {
    const pl = $('.plan'); if (!pl) return { scroll() { } };
    const sheet = $('.sheet', pl), bar = $('.cut', sheet), out = $('.mo', sheet), line = $$('.ml', sheet), rows = $$('.exp [data-r]', pl), hit = $$('.hit [data-r]', sheet), REST = .6; let pos = REST, own = false, on = null;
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
    const place = e => { const r = sheet.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * 2020, (e.clientY - r.top) / r.height * 1660], v = near(p, (e.pointerType === 'mouse' ? 12 : 22) / r.width * 2020); if (v) return v; if (A && !B) { const dx = Math.abs(p[0] - A[0]), dy = Math.abs(p[1] - A[1]); if (dx < dy * .05) p[0] = A[0]; if (dy < dx * .05) p[1] = A[1]; } return p; };
    function show(b, ready) {
      const k = 2020 / sheet.clientWidth, x = p => `M${p[0] - 7 * k} ${p[1]}h${14 * k}M${p[0]} ${p[1] - 7 * k}v${14 * k}`, d = !A ? (key ? x(key) : '') : x(A) + (b ? `M${A[0]} ${A[1]}L${b[0]} ${b[1]}` + x(b) : key ? x(key) : ''); line.forEach(l => l.setAttribute('d', d)); out.hidden = !(A && b); if (out.hidden) return;
      out.style.left = (A[0] + b[0]) / 40.4 + '%'; out.style.top = (A[1] + b[1]) / 33.2 + '%'; out.textContent = TM.num(Math.hypot(b[0] - A[0], b[1] - A[1]) / 100, 2) + ' m'; out.classList.toggle('ok', !!ready);
    }
    const mark = p => { if (!A || B) { A = p; B = null; show(null); } else { B = p; show(B, true); } }, ms = $('.ms', sheet); let dn = null;
    ms.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); ms.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 9) return; mark(place(e)); if (e.pointerType !== 'mouse') { const p = e.target.closest('[data-r]'); room(p && !B ? p.dataset.r : null); } });
    ms.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && A && !B) show(place(e)); });
    ms.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); const c = key || [900, 815]; let b = null, m = 1e9; for (const v of V) { const x = v[0] - c[0], y = v[1] - c[1], f = x * d[0] + y * d[1], s = Math.abs(x * d[1]) + Math.abs(y * d[0]), g = f + s * 2.5; if (f > 1 && g < m) { m = g; b = v; } } if (b) key = b; show(A && !B ? key : B, !!B); } if ((e.key === 'Enter' || e.key === ' ') && key) { e.preventDefault(); mark(key); } if (e.key === 'Escape') { A = B = null; show(null); } });
    return { scroll(d) { pl.classList.toggle('on', d > 0); body.classList.toggle('drawn', d > .97); if (d < 1 && !drag) { own = false; put(d * REST); } else if (!own && pos !== REST) put(REST); } };
  })();
  scene();

  /* ------------------------------------------------ 3 pictures follow the list: the red line cuts the old one away */
  $$('.sv').forEach(sv => {
    const f = $('.pic', sv), L = $$('[data-pic]', sv); if (!f || !matchMedia('(hover:hover)').matches) return;
    const show = a => { const k = a.dataset.pic; if (a.classList.contains('on')) return; L.forEach(x => x.classList.toggle('on', x === a)); const cp = $('figcaption', f); $('b', cp).textContent = $('b', a).textContent; $('span', cp).textContent = $('span', a).textContent; const i = new Image(); i.alt = ''; if (/^brez/.test(k)) i.className = 'dwg'; i.onload = () => { if (!a.classList.contains('on')) return; $$('u', f).forEach(u => u.remove()); i.classList.add('new'); cp.before(i, document.createElement('u')); setTimeout(() => $$('img', f).slice(0, -1).forEach(o => o.remove()), 600); }; i.src = `../img/${k}.webp`; i.style.setProperty('--p', a.dataset.at || '50%'); };
    L.forEach(a => { a.addEventListener('mouseenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
  });

  /* ------------------------------------------------ 4 the staff: where on the page we are */
  (function () {
    const nav = $('.staff'); if (!nav) return; const A = $$('a', nav), mark = $('i', nav), sc = $('.pj'), T = A.map(a => $(a.hash)); let raf = 0;
    const tops = () => { const H = innerHeight, y = scrollY, live = body.classList.contains('live'), p = sc.getBoundingClientRect().top + y, end = p + sc.offsetHeight - (live ? H * .55 : 0); return T.map((t, i) => i === 0 ? 0 : i === 1 && live ? p + H * .92 * 2.2 : i === 2 && live ? end : t.getBoundingClientRect().top + y - H * .45).concat(document.documentElement.scrollHeight - H); };
    const upd = () => { raf = 0; const P = tops(), y = scrollY; let i = 0; while (i < A.length - 1 && y >= P[i + 1]) i++; const f = clamp((y - P[i]) / Math.max(1, P[i + 1] - P[i]), 0, 1); mark.style.top = (i + f) / A.length * 100 + '%'; A.forEach((a, j) => { a.classList.toggle('on', i === j); if (i === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); addEventListener('load', kick); upd();
    A[1].addEventListener('click', e => { if (!TM.pj) return; e.preventDefault(); scrollTo({ top: TM.pj.y(3), behavior: 'smooth' }); });
  })();

  /* ------------------------------------------------ 5 inner pages: the key plan is drawn from the real rooms, the current one is red */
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

  /* ------------------------------------------------ 6 two pictures of one view: the red line stands still while the page moves */
  (function () {
    const P = $$('.pr-in'); if (!P.length || TM.calm) return; let raf = 0; const upd = () => { raf = 0; const m = innerHeight * .56; for (const p of P) { const r = p.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const y = clamp((m - r.top) / r.height, 0, 1); p.style.setProperty('--y', (y * 100).toFixed(2) + '%'); p.classList.toggle('all-a', y < .06); p.classList.toggle('all-b', y > .94); } }, kick = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); upd();
  })();
})();
