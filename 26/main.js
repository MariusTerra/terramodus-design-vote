const W26={"order":["T1","T2","T3","T4","T5","T6","T7","T8","M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","G1","G2","G3","G4","G5","G6","G7","G8","G9"],"box":[[0.0575,0.3697,0.143,0.4947],[0.2156,0.388,0.254,0.4888],[0.2913,0.3874,0.3297,0.4894],[0.4065,0.3821,0.4868,0.49],[0.5525,0.3803,0.5905,0.49],[0.6544,0.3833,0.7354,0.4894],[0.8174,0.388,0.8555,0.4894],[0.8944,0.3886,0.9315,0.4894],[0.0388,0.5861,0.0818,0.7417],[0.1193,0.5896,0.1577,0.7323],[0.2163,0.5902,0.254,0.7323],[0.2918,0.5902,0.3295,0.7323],[0.3872,0.5908,0.4256,0.7329],[0.469,0.5914,0.5061,0.7329],[0.5466,0.5938,0.5939,0.7329],[0.6371,0.5914,0.674,0.7329],[0.7154,0.5914,0.7536,0.7329],[0.8187,0.5926,0.8555,0.7335],[0.8946,0.5932,0.9315,0.7341],[0.0388,0.819,0.0813,0.9452],[0.2156,0.8243,0.2542,0.9764],[0.2915,0.8249,0.3295,0.9764],[0.3879,0.8249,0.4247,0.9758],[0.4672,0.8249,0.5061,0.9758],[0.6362,0.8255,0.6744,0.9764],[0.7154,0.8261,0.7536,0.9764],[0.8182,0.8261,0.8555,0.9764],[0.8939,0.8267,0.9315,0.977]],"cell":[[0.36613,0.56467,0.31048,0.14395],[0.00806,0.87691,0.13952,0.11613],[0.62581,0.73853,0.13952,0.11752],[0.00806,0.73853,0.29113,0.12448],[0.69274,0.56467,0.1379,0.12656],[0.31532,0.73853,0.29435,0.12239],[0.78145,0.73853,0.1379,0.11683],[0.16371,0.87691,0.13468,0.11613],[0.00806,0.00695,0.15565,0.17942],[0.46694,0.20028,0.13952,0.16412],[0.62258,0.20028,0.1371,0.16342],[0.77581,0.20028,0.1371,0.16342],[0.00806,0.38734,0.13952,0.16342],[0.16371,0.38734,0.13468,0.16273],[0.00806,0.56467,0.17177,0.15994],[0.31452,0.38734,0.13387,0.16273],[0.46452,0.38734,0.13871,0.16273],[0.61935,0.38734,0.13387,0.16203],[0.76935,0.38734,0.13387,0.16203],[0.19597,0.56467,0.15403,0.14534],[0.17984,0.00695,0.14032,0.17524],[0.33629,0.00695,0.1379,0.17455],[0.49032,0.00695,0.13387,0.17385],[0.64032,0.00695,0.14113,0.17385],[0.79758,0.00695,0.13871,0.17385],[0.00806,0.20028,0.13871,0.17316],[0.1629,0.20028,0.13548,0.17316],[0.31452,0.20028,0.13629,0.17316]],"top":[0,0,119,119,119,119,119,120,122,125,127,129,132,134,137,139,141,144,146,149,151,153,156,164,155,153,150,148,146,144,141,139,137,134,132,130,127,125,123,120,119,119,119,119,114,114,114,114,117,117,117,118,121,123,131,123,121,119,117,117,117,117,114,114,114,117,117,117,117,120,122,124,126,122,120,117,117,117,117,114,113,113,119,119,119,119,119,120,123,125,127,130,132,135,137,139,142,144,146,149,151,153,156,164,155,153,151,148,146,143,141,139,136,134,132,129,127,125,122,120,119,119,119,119,122,122,122,122,123,125,128,133,130,127,125,123,122,122,122,121,119,119,119,119,120,122,125,127,129,132,134,136,139,141,143,145,148,150,152,155,164,155,153,151,148,146,143,141,139,136,134,132,129,127,125,122,120,119,119,119,119,119,113,113,113,113,117,117,117,117,118,121,123,131,123,121,119,117,117,117,117,113,113,113,117,117,117,117,119,122,124,129,122,120,118,117,117,117,113,113,113,113,111,87,87,87,87,81,86,0,0],"doors":{"D1":[0.1226,0.8343,0.1649,1.0071],"D2":[0.5486,0.8443,0.5928,1.0071]}};
/* 26 „24 langai“: a scanned front is the navigation. One small WebGL2 shader lights it: sun of the day, a lamp at the pointer, light behind the glass. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], root = document.documentElement, body = document.body;
  const ID = W26.order, BX = W26.box, CL = W26.cell, N = ID.length, MW = 46.1, MH = 16.96, AR = 3600 / 1324, D = '../duom/d26/';
  const { clamp, lerp, calm } = TM, cv = $('.cv'), wd = $('.wd');

  /* ---- 0. every page: the light switch in the footer; names of windows that the screen edge cuts are hidden ---- */
  const sun = $$('[data-sky-set]'), onSky = [], press = () => sun.forEach(b => b.setAttribute('aria-pressed', b.dataset.skySet === root.dataset.sky));
  function setSky(s) { root.dataset.sky = s; try { sessionStorage.dangus = s; } catch (e) { } press(); onSky.forEach(f => f(s)); }
  press(); sun.forEach(b => b.addEventListener('click', () => setSky(b.dataset.skySet)));
  const names = $$('.js-t li'); if (names.length) { const cut = () => names.forEach(l => { const r = l.firstChild.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(l.querySelector('span')); l.classList.toggle('cut', r.left < 8 || g.getBoundingClientRect().right > innerWidth - 8); }); cut(); addEventListener('resize', cut); addEventListener('load', cut); new ResizeObserver(cut).observe($('.js-w')); }
  let py = scrollY; addEventListener('scroll', () => { const y = scrollY, d = y - py; if (Math.abs(d) < 6) return; body.classList.toggle('up', d < 0 && y > 260); py = y; }, { passive: true });
  /* service page: above the line the bay is already drawn, below it is still the scan; it follows the reading or the pointer and tells the height */
  const bay = $('.bay'); if (bay) {
    const tag = $('i', bay); let hov = 0;
    const at = y => { const H = bay.clientHeight; if (!H) return; y = clamp(y, 0, H); bay.style.setProperty('--y', y + 'px'); tag.textContent = TM.num((H - y) / H * MH) + ' m'; tag.hidden = y < 24 || y > H - 4; };
    const sc = () => { if (!hov) at(innerHeight * .56 - bay.getBoundingClientRect().top); };
    addEventListener('scroll', sc, { passive: true }); addEventListener('resize', sc); sc();
    bay.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { hov = 1; bay.classList.add('hv'); at(e.clientY - bay.getBoundingClientRect().top); } }); bay.addEventListener('pointerleave', () => { hov = 0; bay.classList.remove('hv'); sc(); });
  }
  if (!wd) return;
  const out = $('.out'), host = $('.out,.fac'), ride = !!out && root.classList.contains('ride'), idx = k => ID.indexOf(k), box = k => BX[idx(k)] || W26.doors[k];

  /* ---- 1. light of the day: ambient, sun with direction, lamp, windows (linear colour) ---- */
  const DAY = {
    diena: { amb: [.33, .345, .37], sun: [1.0, .80, .51], lamp: .5, win: 1.3, own: .75, sd: [.52, .46, .72] },
    prieblanda: { amb: [.15, .12, .15], sun: [.68, .29, .10], lamp: 1.4, win: 2.05, own: 0, sd: [-.70, .28, .64] },
    naktis: { amb: [.062, .072, .088], sun: [0, 0, 0], lamp: 1.7, win: 1.65, own: 0, sd: [-.8, .3, .5] }
  };

  /* ---- 2. shader: the front is one flat picture with a relief map; panes and sky are holes ---- */
  const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D uT,uN,uW;uniform vec4 uV;uniform float uHt,uWin,uSplit,uDim,uBars;uniform int uOpen,uK;
uniform vec4 uB[${N}],uC[${N}];uniform vec2 uL[${N}],uPar;uniform vec3 uAmb,uSun,uSd,uLc;uniform vec4 uLamp;out vec4 o;
const vec2 M=vec2(${MW},${MH});float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
vec2 uv=(vec2(gl_FragCoord.x,uHt-gl_FragCoord.y)-uV.xy)/uV.zw,px=1.4/vec2(textureSize(uT,0));
vec4 t=texture(uT,uv);vec3 n=texture(uN,uv).rgb;
float my=lu(texture(uT,uv+vec2(0,px.y)).rgb)-lu(texture(uT,uv-vec2(0,px.y)).rgb),mx=lu(texture(uT,uv-vec2(px.x,0)).rgb)-lu(texture(uT,uv+vec2(px.x,0)).rgb);
if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){o=vec4(0);return;}
vec2 P=uv*M;float zo=clamp((uV.z/3600.-.22)*1.5,0.,1.);
vec2 nn=(n.rg-.5)*2.+vec2(mx,my)*zo*1.1;vec3 Nn=normalize(vec3(nn,sqrt(max(.06,1.-dot(nn,nn)))));
vec3 al=pow(clamp(t.rgb/max(t.a,.004),0.,1.),vec3(2.2));float ao=mix(1.,clamp(n.b*2.,0.,1.25),.6);
vec3 L=(uAmb*(.62+.38*(Nn.y*.5+.5))+uSun*max(0.,dot(Nn,uSd)))*ao*uDim;
vec3 d=vec3(uLamp.x-P.x,P.y-uLamp.y,uLamp.z);float q=dot(d,d);L+=uLc*uLamp.w*max(0.,dot(Nn,d)/sqrt(q))*ao/pow(1.+q/22.,1.7);
int hit=-1;float sp=0.;
for(int i=0;i<uK;i++){vec4 b=uB[i];vec2 a0=b.xy*M,a1=b.zw*M,e=max(max(a0-P,P-a1),0.);float dd=dot(e,e);if(dd<.6){vec2 c=(a0+a1)*.5-P;vec2 r=normalize(vec2(c.x,-c.y)+1e-4);float in1=dd<=0.?1.:0.;sp+=uL[i].x*(max(0.,dot(Nn.xy,r))*exp(-dd*5.)+in1*.13);if(in1>.5)hit=i;}}
vec3 col=al*(L+vec3(1.,.55,.2)*uWin*sp*1.5),w=vec3(0);
if(hit>=0){vec4 b=uB[hit],c=uC[hit];vec2 z=b.zw-b.xy,s=(uv-b.xy)/z,s2=clamp((s-.5)*.92+.5+uPar*.04,0.,1.),g=c.zw/(z*uV.zw)*.92;
vec3 p=textureGrad(uW,c.xy+s2*c.zw,vec2(g.x,0),vec2(0,g.y)).rgb;float l=smoothstep(.02,.98,lu(p));
vec3 du=mix(vec3(.34,.12,.02),vec3(1.,.66,.25),l);
float own=uL[hit].y,ex=mix(uL[hit].x*uWin,1.12,own*.9);
w=mix(du,pow(p,vec3(2.2))*vec3(1.16,1.02,.80),own*.86)*(1.16-.42*s.y)*ex;
vec2 h=(s-vec2(.5,.06))*vec2(1.3,2.6);w+=vec3(1.,.72,.34)*.30*exp(-dot(h,h)*3.)*ex*(1.-own*.5);}
float a=t.a;vec3 r=col;
if(uv.x>uSplit){r=vec3(.80,.37,.055)*uWin*(hit>=0?uL[hit].x:0.);a=hit>=0?1.:0.;}else if(hit>=0&&hit!=uOpen&&uOpen>-2){r=mix(w,col*(1.-.62*max(0.,1.-uL[hit].x)*min(uAmb.g*3.,1.)),t.a*(1.-uL[hit].y*uBars));a=1.;}
r=min(r,vec3(1.15));r=r/(1.+max(r-.8,0.)*.45);o=vec4(pow(r,vec3(1./2.2))*a,a);}`;

  function light() {
    const gl = cv && cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
    const U = {}, u = k => k in U ? U[k] : (U[k] = gl.getUniformLocation(p, k)), an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = {}, K = ['uT', 'uN', 'uW'];
    K.forEach((k, i) => gl.uniform1i(u(k), i));
    const bB = new Float32Array(N * 4), bC = new Float32Array(N * 4), bL = new Float32Array(N * 2);
    return {
      set(k, im) {
        const i = K.indexOf(k), x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === 'uT'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 2); if (tex[k]) gl.deleteTexture(tex[k]); tex[k] = x;
      },
      size(w, h) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } },
      draw(s) {
        const W = cv.width, H = cv.height, v = s.v; let n = 0, open = s.open < -1 ? -2 : -1;
        for (let i = 0; i < N; i++) { const b = BX[i], x0 = v[0] + b[0] * v[2], x1 = v[0] + b[2] * v[2], y0 = v[1] + b[1] * v[3], y1 = v[1] + b[3] * v[3], m = v[2] * .02; if (x1 < -m || x0 > W + m || y1 < -m || y0 > H + m) continue; bB.set(b, n * 4); bC.set(CL[i], n * 4); bL[n * 2] = s.L[i * 2]; bL[n * 2 + 1] = s.L[i * 2 + 1]; if (i === s.open) open = n; n++; }
        gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        const sx = Math.max(0, Math.floor(v[0])), sy = Math.max(0, Math.floor(H - v[1] - v[3])), ex = Math.min(W, Math.ceil(v[0] + v[2])), ey = Math.min(H, Math.ceil(H - v[1])); if (ex <= sx || ey <= sy) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, sy, ex - sx, ey - sy);
        gl.uniform4fv(u('uB'), bB); gl.uniform4fv(u('uC'), bC); gl.uniform2fv(u('uL'), bL); gl.uniform1i(u('uK'), n); gl.uniform1i(u('uOpen'), open);
        gl.uniform4f(u('uV'), ...v); gl.uniform1f(u('uHt'), H); gl.uniform1f(u('uWin'), s.win); gl.uniform1f(u('uSplit'), s.split); gl.uniform1f(u('uDim'), s.dim); gl.uniform1f(u('uBars'), s.on < 0 ? 0 : 1); gl.uniform2f(u('uPar'), ...s.par);
        gl.uniform3f(u('uAmb'), ...s.amb); gl.uniform3f(u('uSun'), ...s.sun); gl.uniform3f(u('uSd'), ...s.sd); gl.uniform3f(u('uLc'), 1, .66, .32); gl.uniform4f(u('uLamp'), ...s.lamp); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  /* ---- 3. state: S follows T, a frame is drawn only while something changes ---- */
  let G = null; try { G = light(); } catch (e) { console.warn(e); } body.classList.toggle('no-gl', !G);
  const LIT = (wd.dataset.lit || '').split(' ').filter(Boolean), panes = $$('.gl i');
  const S = { v: [0, 0, 1, 1], win: 1, split: 2, dim: 1, open: -1, L: new Float32Array(N * 2), par: [0, 0], amb: [0, 0, 0], sun: [0, 0, 0], sd: [0, 0, 1], lamp: [27, 9, 1.1, 1] };
  const T = { split: $('.brz') ? .787 : 2, dim: 1, lx: 27, ly: 10, lw: 1, on: -1, rest: 1, base: ID.map(k => !LIT.length ? .82 : LIT.includes(k) ? 1.2 : .03) };
  if (LIT.length) { let x = 0, y = 0; LIT.forEach(k => { const b = box(k); x += (b[0] + b[2]) / 2 / LIT.length; y = Math.max(y, b[1]); }); T.lx = S.lamp[0] = x * MW; T.ly = S.lamp[1] = y * MH - .8; T.lw = S.lamp[3] = 0; T.dim = T.rest = .8; } /* only the windows shine until a pointer comes */
  let day = DAY[root.dataset.sky] || DAY.prieblanda, last = 0, run = 0, first = 1, dpr = 1;
  function place() { /* where the front stands inside the canvas */
    if (ride && !S.fly) return; const c = cv.getBoundingClientRect(), w = wd.getBoundingClientRect();
    if (G) G.size(Math.round(c.width * dpr), Math.round(c.height * dpr)); S.v = [(w.left - c.left) * dpr, (w.top - c.top) * dpr, w.width * dpr, w.width / AR * dpr];
  }
  function ratio() { const a = cv.clientWidth * cv.clientHeight || 1; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / a)); }
  function step(t) {
    const dt = clamp((t - last) / 1000, 0, .05), /* a frame may carry an older time than the click before it */ k = r => first || calm ? 1 : 1 - Math.exp(-dt * r); last = t; let m = 0;
    const go = (o, i, to, r) => { const d = to - o[i]; o[i] += d * k(r); m = Math.max(m, Math.abs(d)); };
    go(S, 'split', T.split, 16); go(S, 'dim', T.dim, 9); go(S, 'win', day.win, 4); go(S.lamp, 0, T.lx, 8); go(S.lamp, 1, T.ly, 8); go(S.lamp, 3, day.lamp * T.lw, 6);
    for (let i = 0; i < 3; i++) { go(S.amb, i, day.amb[i], 4); go(S.sun, i, day.sun[i], 4); go(S.sd, i, day.sd[i], 4); }
    for (let i = 0; i < N; i++) { go(S.L, i * 2, T.on < 0 ? T.base[i] : T.on === i ? 1.12 : T.base[i] * .25, 10); go(S.L, i * 2 + 1, T.on === i ? 1 : T.on < 0 && T.base[i] > .5 ? day.own : 0, 10); }
    go(S.par, 0, .5 - S.lamp[0] / MW, 8); first = 0; S.on = T.on; if (ride) wd.style.setProperty('--s', S.split); if (G) G.draw(S); return m > .002;
  }
  function loop(t) { run = 0; if (!document.hidden && step(t)) kick(); }
  function kick() { if (!run && G) { run = 1; requestAnimationFrame(loop); } }
  const load = (k, u) => { const i = new Image(); i.decoding = 'async'; i.src = u; return i.decode().then(() => G.set(k, i)); };
  function focus(k) { T.on = k ? idx(k) : -1; if (!G) panes.forEach(p => p.classList.toggle('on', p.dataset.w === k)); body.classList.toggle('look', !!k); kick(); }
  if (G) {
    ratio(); const im = $('.mur'); Promise.all([load('uT', im.currentSrc || im.src), load('uN', D + 'n.webp'), load('uW', D + 'langai.webp')]).then(() => { place(); body.classList.add('gl-on'); kick(); }).catch(() => body.classList.add('no-gl'));
    let vw = innerWidth; addEventListener('resize', () => { if (TM.phone && innerWidth === vw && ride) return; vw = innerWidth; ratio(); place(); kick(); });
    document.addEventListener('visibilitychange', kick);
  }
  let place2 = 0; onSky.push(s => { if (place2) place2(s); else day = DAY[s]; kick(); }); window.D26 = { G, S, T, DAY, kick, set: setSky };

  /* ---- 4. a mouse over a window or a need: the sky writes what is behind the glass ---- */
  const links = $$('.w', wd), of = k => links.find(l => l.dataset.w === k), say = $('.say-n'), det = $('.ld-n'), way = $('.way path'); let off;
  function text(a) { return '<p>' + $('u', a).innerHTML + '</p>' + $$('em', a).map(e => '<p class="qk">' + e.innerHTML + '</p>').join(''); }
  function show(a, from) {
    clearTimeout(off); const k = a.dataset.w; T.dim = .5; focus(k); links.forEach(l => l.classList.toggle('on', l === a)); if (say) say.textContent = $('b', a).textContent; if (det) { det.innerHTML = text(a); det.classList.remove('sh'); det.classList.toggle('sh', det.getBoundingClientRect().top < $('.hd').getBoundingClientRect().bottom + 8); }
    if (way) { let d = ''; if (from) { const o = way.closest('svg').getBoundingClientRect(), r = from.getBoundingClientRect(), w = a.getBoundingClientRect(), y = r.top + r.height / 2 - o.top, x0 = r.right - o.left + 6, x = w.left + w.width / 2 - o.left, t = w.top - o.top, b = t + w.height; d = y > t - 4 && y < b + 4 ? `M${x0} ${y}H${w.left - o.left}` : `M${x0} ${y}H${x}V${y < t ? t : b}`; } way.setAttribute('d', d); }
  }
  function hide() { clearTimeout(off); off = setTimeout(() => { T.dim = T.rest; focus(); links.forEach(l => l.classList.remove('on')); if (way) way.setAttribute('d', ''); }, 220); }
  if (!ride) {
    links.forEach(a => { a.addEventListener('pointerenter', () => show(a)); a.addEventListener('pointerleave', hide); a.addEventListener('focus', () => show(a)); a.addEventListener('blur', hide); });
    $$('[data-to]').forEach(e => { const a = e.closest('a'), w = of(e.dataset.to); if (!w) return; a.addEventListener('pointerenter', () => show(w, a.closest('.nd') && a)); a.addEventListener('pointerleave', hide); a.addEventListener('focus', () => show(w, a.closest('.nd') && a)); a.addEventListener('blur', hide); });
    if (!calm && matchMedia('(hover:hover)').matches) host.addEventListener('pointermove', e => { const r = wd.getBoundingClientRect(); T.lx = clamp((e.clientX - r.left) / r.width, -.02, 1.02) * MW; T.ly = clamp((e.clientY - r.top) / r.width * AR, 0, 1) * MH; T.lw = 1; kick(); });
  }

  /* catalogue: while you type, only the windows that match stay lit */
  const q = $('.cat [data-find]');
  if (q) q.addEventListener('input', () => setTimeout(() => {
    const li = $$('.dir [data-q]'), on = li.filter(l => !l.hidden), all = !q.value.trim(), ks = on.map(l => $('[data-to]', l).dataset.to);
    T.base = ID.map(k => all ? .82 : ks.includes(k) ? 1 : .04); $$('.fac .mini g').forEach(g => g.classList.toggle('on', all || ks.includes(g.dataset.w))); panes.forEach(p => p.classList.toggle('off', !all && !ks.includes(p.dataset.w))); $('.cnt').textContent = all ? '' : on.length ? 'Rasta: ' + on.length : ''; kick();
  }));

  /* ---- 5. the handle between the scan and its drawing measures the front: height under the roof line, distance to both ends ---- */
  const hn = $('.hn'), signs = $$('.sg'); let sx = .787;
  function split(v) {
    sx = clamp(v, .012, .966); T.split = sx; const m = W26.top[Math.round(sx * MW / .2)] / 10 || 0, w = $('.out'); w.style.setProperty('--s', sx); w.style.setProperty('--t', 1 - m / MH);
    $('.hn-h').textContent = TM.num(m) + ' m'; const L = 44.1, a = clamp(sx * MW - .44, 0, L), dm = $$('.dm b'); dm.forEach((b, i) => { const v = i ? L - a : a; $('span', b).textContent = TM.num(v) + ' m'; b.classList.toggle('no', v < 6.5 || b.scrollWidth > b.clientWidth + 1); });
    $$('i[style]', hn).forEach(i => i.classList.toggle('no', parseFloat(i.dataset.m) > m - .5)); const X = sx * wd.offsetWidth; signs.forEach(g => g.classList.toggle('no', X > g.offsetLeft - 44 && X < g.offsetLeft + g.offsetWidth + 3)); hn.setAttribute('aria-valuenow', Math.round(sx * 100)); hn.setAttribute('aria-valuetext', 'Aukštis čia ' + TM.num(m) + ' m'); kick();
  }
  if (hn && !ride) {
    split(sx); const mv = e => split((e.clientX - wd.getBoundingClientRect().left) / wd.offsetWidth);
    hn.addEventListener('pointerdown', e => { e.preventDefault(); hn.setPointerCapture(e.pointerId); body.classList.add('drag'); hn.addEventListener('pointermove', mv); });
    ['pointerup', 'pointercancel'].forEach(n => hn.addEventListener(n, () => { hn.removeEventListener('pointermove', mv); body.classList.remove('drag'); }));
    hn.addEventListener('keydown', e => { const d = { ArrowLeft: -.02, ArrowRight: .02, Home: -2, End: 2 }[e.key]; if (d) { e.preventDefault(); split(sx + d); } });
  }

  /* ---- 5a. computer: the sun moves on its real path over Vilnius today; the light on the scanned relief follows the disc ---- */
  const sk = $('.sk'); if (sk && !ride && innerWidth > 760) {
    const d0 = new Date, Y = d0.getUTCFullYear(), n = Math.floor((d0 - Date.UTC(Y, 0, 0)) / 864e5), B = 6.2832 * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), dc = -.4093 * Math.cos(6.2832 * (n + 10) / 365);
    const el = m => Math.asin(.8166 * Math.sin(dc) + .5772 * Math.cos(dc) * Math.cos(((m + eot) / 60 + 1.686 - 12) * .2618)) * 57.3; /* height of the sun, m = minutes UTC */
    const zone = (() => { try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vilnius', hour: '2-digit', minute: '2-digit' }).format(d0).split(':'); let z = p[0] * 60 + +p[1] - d0.getUTCHours() * 60 - d0.getUTCMinutes(); return z < -60 ? z + 1440 : z; } catch (e) { return 120; } })();
    const noon = (12 - 1.686) * 60 - eot; let up = noon; while (el(up) > -.833 && up > noon - 719) up--; const dn = 2 * noon - up, a = up - 62, z = dn + 62, top = el(noon), hm = m => { const t = Math.round(m + zone); return Math.floor(t / 60) % 24 + '.' + String(t % 60).padStart(2, '0'); };
    const own = m => el(m) > 7 ? 'diena' : el(m) > -5 ? 'prieblanda' : 'naktis', mix3 = (k, a, b) => [0, 1, 2].map(i => lerp(lerp(DAY.naktis[k][i], DAY.prieblanda[k][i], a), DAY.diena[k][i], b)), mix1 = (k, a, b) => lerp(lerp(DAY.naktis[k], DAY.prieblanda[k], a), DAY.diena[k], b);
    const nw = d0.getUTCHours() * 60 + d0.getUTCMinutes(), by = root.dataset.sky, live = own(nw) === by; let cur, w = 1, h = 1, told = 0; const hl = $('.say h1');
    sk.innerHTML = '<svg aria-hidden="true"><path class="tw"/><path class="dy"/><path class="tk"/></svg><div class="sl" role="slider" tabindex="0" aria-label="Saulė virš Vilniaus šiandien: paros laikas"><b></b></div>'; const sl = $('.sl', sk), tag = $('b', sl);
    const X = m => (m - a) / (z - a) * w, y = m => { const e = el(m); return h - (e + 5) / (top + 5) * h; }, line = (f, t) => { let d = ''; for (let i = 0; i <= 60; i++) { const m = f + (t - f) * i / 60; d += (i ? 'L' : 'M') + X(m).toFixed(1) + ' ' + y(m).toFixed(1); } return d; };
    function set(m, sky) {
      cur = clamp(m, a, z); const e = el(cur), p = clamp((e + 5) / 5, 0, 1), q = clamp(e / Math.min(9, top * .8), 0, 1), u = clamp((cur - noon) / (dn - noon), -1, 1), v = [.86 * u, .24 + .3 * q, .6], l = Math.hypot(...v);
      day = { amb: mix3('amb', p, q), sun: mix3('sun', p, q), lamp: mix1('lamp', p, q), win: mix1('win', p, q), own: q > .6 ? .75 : 0, sd: v.map(c => c / l) };
      sl.style.transform = `translate(${X(cur)}px,${y(cur)}px)`; sl.classList.toggle('low', e < -.833); sl.classList.toggle('lf', X(cur) > w - 190); tag.textContent = told ? hm(cur) : (live ? hm(nw) + ' – ' : '') + 'patraukite saulę'; sl.setAttribute('aria-valuemin', 0); sl.setAttribute('aria-valuemax', Math.round(z - a)); sl.setAttribute('aria-valuenow', Math.round(cur - a)); sl.setAttribute('aria-valuetext', hm(cur));
      $$('span', sk).forEach(x => { const d = parseFloat(x.style.left) - X(cur); x.classList.toggle('no', X(cur) > w - 190 ? d > -210 && d < 44 : d > -44 && d < 104); });
      const s = own(cur); if (sky && s !== root.dataset.sky) { const f = place2; place2 = () => { }; setSky(s); place2 = f; } kick();
    }
    function fit() {
      const hd = $('.hd').offsetHeight, free = hl.getBoundingClientRect().top - out.getBoundingClientRect().top - hd; sk.classList.toggle('on', free > 62); if (free <= 62) return;
      h = Math.min(150, free - (free > 120 ? 66 : 38)); sk.style.height = h + 'px'; sk.style.top = hd + (free > 120 ? 28 : 21) + 'px'; w = sk.clientWidth;
      $('.tw', sk).setAttribute('d', line(a, up) + line(dn, z)); $('.dy', sk).setAttribute('d', line(up, dn)); $$('span', sk).forEach(x => x.remove()); let t = '';
      for (let H = Math.ceil((up + zone) / 60); H * 60 - zone < dn; H++) { const m = H * 60 - zone; t += `M${X(m).toFixed(1)} ${(y(m) - 4).toFixed(1)}v8`; if (H % 3 === 0 && free > 120) { const s = document.createElement('span'); s.textContent = H + '.00'; s.style.cssText = `left:${X(m)}px;top:${y(m)}px`; sk.append(s); } } $('.tk', sk).setAttribute('d', t); set(cur);
    }
    place2 = s => set(s === 'diena' ? noon + 70 : s === 'prieblanda' ? dn - 6 : z); cur = live ? nw : by === 'diena' ? noon + 70 : by === 'prieblanda' ? dn - 6 : z; fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
    const mv = e => { told = 1; const r = sk.getBoundingClientRect(); set(a + (e.clientX - r.left) / w * (z - a), 1); };
    sl.addEventListener('pointerdown', e => { e.preventDefault(); sl.setPointerCapture(e.pointerId); body.classList.add('drag'); sl.addEventListener('pointermove', mv); });
    ['pointerup', 'pointercancel'].forEach(n => sl.addEventListener(n, () => { sl.removeEventListener('pointermove', mv); body.classList.remove('drag'); }));
    sl.addEventListener('keydown', e => { const d = { ArrowLeft: -15, ArrowRight: 15, ArrowDown: -15, ArrowUp: 15, Home: -999, End: 999 }[e.key]; if (d) { e.preventDefault(); told = 1; set(cur + d, 1); } });
  }

  if (out && !calm) matchMedia('(max-width:760px),(pointer:coarse) and (max-width:1100px) and (orientation:portrait)').addEventListener('change', () => location.reload());

  /* ---- 6. phone: the view stands close to the wall and scrolling moves it like a window cleaner's cradle ---- */
  if (ride) cradle();
  function cradle() {
    const st = $('.stage'), fr = $('.fr'), intro = $('.intro'), pan = $('.pan'), pn = $('.pn'), map = $('.map svg'), marks = $$('.map [data-w]'), gd = $('.gd'); let vw, vh, W1, Y0, y1, up, ih, pts, cur, big, fine;
    const len = a => ($('em', a) ? 1 : .7) * Math.min(160, st.clientHeight * .19), mid = k => { const b = box(k); return [(b[0] + b[2]) / 2, (b[1] + Math.min(b[3], 1)) / 2]; };
    function layout() {
      vw = st.clientWidth; vh = pan.offsetTop; W1 = Math.min(vw / .122, 3300); Y0 = st.clientHeight - $('.bar').offsetHeight - vw / AR; fr.style.width = W1 + 'px'; fr.style.setProperty('--fh', W1 / AR + 'px');
      /* the roof never rises faster than the page, so it cannot reach the text: until y1 the front moves with the page (short phones), then it grows */
      ih = intro.offsetHeight; y1 = ih - vw / AR - Y0; up = Y0 - near(links[0].dataset.w)[1]; let y = y1 + 1.1 * up; pts = links.map(a => { const p = { a, k: a.dataset.w, y }; y += len(a); return p; }); st.parentNode.style.setProperty('--ride', y + st.clientHeight - intro.offsetHeight - 40 + 'px');
      ratio(); dpr = Math.min(devicePixelRatio || 1, 2); if (G) G.size(Math.round(st.clientWidth * dpr), Math.round(st.clientHeight * dpr)); move();
    }
    const near = k => { const c = mid(k); return [vw / 2 - c[0] * W1, vh * .54 - c[1] * W1 / AR, W1]; };
    function move() {
      if (S.fly) return; const y = scrollY - out.offsetTop, n = pts.length; let r, i = 0, f = 0;
      if (y < pts[0].y) { const x = Math.max(0, y - y1) / up, q = x < .9 ? x : Math.min(1, x - (x - .9) ** 2 / .4), b = near(pts[0].k); r = [lerp(0, b[0], q), lerp(Y0 + Math.max(0, y1 - y), b[1], q) + Math.min(0, y), lerp(vw, b[2], q)]; T.split = 2; }
      else { while (i < n - 1 && y >= pts[i + 1].y) i++; f = i < n - 1 ? clamp((y - pts[i].y) / (pts[i + 1].y - pts[i].y), 0, 1) : 0; const e = clamp((f - .22) / .56, 0, 1), g = e * e * (3 - 2 * e), a = near(pts[i].k), b = near(pts[Math.min(n - 1, i + 1)].k); r = [lerp(a[0], b[0], g), lerp(a[1], b[1], g), W1]; if (f > .5) i++; }
      wd.style.transform = `translate(${r[0]}px,${r[1]}px) scale(${r[2] / W1})`; S.v = [r[0] * dpr, r[1] * dpr, r[2] * dpr, r[2] / AR * dpr];
      const on = y > pts[0].y * .74, p = pts[i], c = mid(p.k); T.lx = (c[0] - .012) * MW; T.ly = c[1] * MH - 1.6; T.dim = on ? .72 : 1; T.lw = on ? .8 : 1; gd.style.transform = `translateY(${r[1] + r[2] / AR - 1}px)`;
      const cut = y > pts[0].y - 70 && (p.k === 'T1' || p.k === 'M4'), edge = (vw + 30 - r[0]) / r[2]; T.split = cut ? c[0] - .0115 : edge; if (!cut && S.split > edge - 30 / r[2]) S.split = edge; st.classList.toggle('cut', cut); if (!G) wd.style.setProperty('--s', Math.min(1, T.split)); /* a drawing service turns the wall into its drawing */
      if (on !== st.classList.contains('on')) st.classList.toggle('on', on);
      if (p !== cur || on !== big) { cur = p; big = on; focus(on ? p.k : ''); if (on) write(p); marks.forEach(m => m.classList.toggle('cur', on && m.dataset.w === p.k)); if (on && !fine) { fine = 1; if (G) load('uT', D + 'f.webp').then(kick); else $('.fr source').remove(); } }
      kick();
    }
    function write(p) { pn.href = p.a.href; pn.innerHTML = '<b>' + $('b', p.a).textContent + '</b>' + text(p.a) + '<s>' + $('s', p.a).textContent + '</s>'; }
    addEventListener('scroll', move, { passive: true }); let ow = 0; const re = () => { if (innerWidth !== ow) { ow = innerWidth; layout(); } }; addEventListener('resize', re); re(); new ResizeObserver(() => { if (intro.offsetHeight !== ih) layout(); }).observe(intro);
    const jump = k => { const p = pts.find(q => q.k === k); if (p) scrollTo({ top: out.offsetTop + p.y + 4, behavior: 'smooth' }); };
    map.addEventListener('click', e => { const b = map.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; let best, bd = 9; pts.forEach(p => { const c = mid(p.k), d = Math.hypot((c[0] - x) * AR, c[1] - y); if (d < bd) { bd = d; best = p.k; } }); jump(best); });
    links.forEach(a => a.addEventListener('focus', () => { if (a.matches(':focus-visible')) jump(a.dataset.w); }));
  }

  /* ---- 7. through the window: the front grows around it, the picture behind fills the screen, then the page opens ---- */
  function fly(a, e) {
    const k = a.dataset.w || (cradleAt() || {}).k, u = a.getAttribute('href'); if (!k || calm || !G || !a.dataset.p && !of(k).dataset.p || e.metaKey || e.ctrlKey || e.shiftKey || e.button || S.fly) return; e.preventDefault();
    const w = of(k), b = box(k), r0 = wd.getBoundingClientRect(), W0 = r0.width, t = document.createElement('div'), i = new Image(); i.src = w.dataset.p; i.alt = ''; t.className = 'thru'; t.append(i); body.append(t); S.fly = 1; T.split = 2; T.on = idx(k); S.open = idx(k); cv.classList.add('fly'); body.classList.add('fly');
    const vw = innerWidth, vh = innerHeight, bw = b[2] - b[0], bh = (b[3] - b[1]) / AR, W1 = Math.max(vw / bw, vh / bh) * 1.5, gd = $('.gd'), t0 = performance.now(), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 / AR], from = [r0.left, r0.top, W0], to = [vw / 2 - c[0] * W1, vh / 2 - c[1] * W1, W1];
    dpr = Math.min(1.5, devicePixelRatio || 1); G.size(Math.round(vw * dpr), Math.round(vh * dpr));
    (function f(n) {
      const q = clamp((n - t0) / 430, 0, 1), s = q * q * (3 - 2 * q), W = W0 * Math.pow(W1 / W0, s), g = (W - W0) / (W1 - W0), x = lerp(from[0], to[0], g), y = lerp(from[1], to[1], g);
      S.v = [x * dpr, y * dpr, W * dpr, W / AR * dpr]; step(n); const X = x + b[0] * W, Y = y + b[1] * W / AR, l = Math.max(0, X), o = Math.max(0, Y); t.style.transform = `translate(${l}px,${o}px)`; t.style.width = Math.min(vw, X + bw * W) - l + 'px'; t.style.height = Math.min(vh, Y + bh * W) - o + 'px'; /* the picture stops at the screen, */
        cv.style.opacity = 1 - clamp((q - .6) / .34, 0, 1); if (gd) gd.style.transform = `translateY(${y + W / AR}px)`; /* the glazing bars pass by and dissolve */
      if (q < 1) requestAnimationFrame(f); else { t.style.cssText = 'inset:0;width:100%;height:100%'; cv.style.visibility = 'hidden'; location.href = u; }
    })(t0);
  }
  const cradleAt = () => ride && $('.pn').href ? { k: (links.find(l => l.href === $('.pn').href) || {}).dataset?.w } : null;
  if (out) { links.forEach(a => a.addEventListener('click', e => fly(a, e))); const p = $('.pn'); if (p) p.addEventListener('click', e => fly(p, e)); }
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
