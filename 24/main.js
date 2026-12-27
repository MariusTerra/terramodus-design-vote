/* 24 Viduje: a really scanned interior. One camera walks through it (WebGL); pictures are painted on its walls, a list hangs on the first one (CSS matrix3d).
   Axes in metres: u right, v forward, z up from the level of the plan (first floor .09, second 4.37). Azimuth 0 looks along +v, 90 along +u. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const PI = Math.PI, TAU = PI * 2, RAD = PI / 180, { clamp, lerp } = TM, ph = TM.phone, root = document.documentElement;
  const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const DIR = '../duom/d24/', NC = 1024; // columns of the measuring mask
  /* scanner positions: u, v, eye height */
  const POS = { 11: [-6.237, 4.797, 1.787], 16: [-5.772, 7.818, 1.771], 20: [-6.095, 8.803, 1.321], 10: [-11.451, 11.574, 1.56], 7: [-1.83, 11.302, 1.546], 12: [-5.339, 8.913, 1.735], 14: [-5.382, 13.909, 3.886], 18: [-5.477, 8.796, 6.013], 8: [-9.171, 13.143, 6.079], 21: [.152, 3.662, 5.952], 23: [6.574, .951, 8.726], 27: [-3.236, 8.945, 5.99], 31: [2.38, 6.165, 5.964], 32: [3.596, 2.521, 5.943], 33: [6.637, 1.054, 5.978] };
  const LID = k => ({ 10: 3.86, 7: 3.86, 23: 99, 33: 99 })[k] || 7.76; // just under the ceiling, which is left out on a phone
  /* what a column of the room shows: 0 nothing yet, 1 points, 4 sparse points (seen while walking) */
  const NONE = 0, PTS = 1, FAR = 4;

  /* ---------- picture ---------- */
  const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
#define TAU 6.28318531
uniform mat4 uM;uniform vec3 uO,uPap,uInk,uLas;uniform sampler2D uD,uC;
vec3 dt(ivec2 t){return texelFetch(uD,ivec2(t.x&1023,clamp(t.y,0,511)),0).rgb;}
float dm(ivec2 t){vec3 c=dt(t);return (floor(c.r*255.+.5)*256.+floor(c.g*255.+.5))*.008;}
vec3 dir(vec2 b){float a=b.x*TAU,e=(.5-b.y)*TAU*.5;return vec3(sin(a)*cos(e),cos(a)*cos(e),sin(e));}
vec2 tex(vec3 d){return vec2(fract(atan(d.x,d.y)/TAU+1.),.5-asin(clamp(d.z/length(d),-1.,1.))/TAU*2.);}
vec2 col(float x){return texelFetch(uC,ivec2(int(fract(x)*1024.),0),0).rg*255.;}`;
  const V_MESH = HEAD + `
uniform ivec4 uW;uniform int uS;uniform float uB;out vec3 vP;
const ivec2 Q[6]=ivec2[6](ivec2(0,0),ivec2(0,1),ivec2(1,0),ivec2(1,0),ivec2(0,1),ivec2(1,1));
void main(){int c=gl_VertexID/6;ivec2 g=ivec2(uW.x+c%uW.z,uW.y+c/uW.z),t=(g+Q[gl_VertexID%6])*uS;float D=dm(t);
if(uB>.5){float f=0.;for(int i=0;i<uS*uS;i++)f=max(f,dt(g*uS+ivec2(i%uS,i/uS)).b);if(f>.5){float n=min(min(dm(g*uS),dm((g+ivec2(1,0))*uS)),min(dm((g+ivec2(0,1))*uS),dm((g+1)*uS)));if(D>n*1.15)D=n*1.03;}}
vP=uO+dir((vec2(t)+.5)/vec2(1024,512))*D;gl_Position=uM*vec4(vP,1);}`;
  const F_MESH = HEAD + `
in vec3 vP;out vec4 o;uniform sampler2D uT,uH;uniform vec4 uK;uniform float uZ;
float hs(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
void main(){float n=hs(gl_FragCoord.xy);bool me=uK.y>.5?n>=1.-uK.x:n<uK.x;gl_FragDepth=gl_FragCoord.z*.5+(me||uK.x>=1.?0.:.5);
vec2 b=tex(vP-uO);int s=int(col(b.x).r+.5);float t=1.;
float h=textureLod(uH,b,0.).r,v=1.-smoothstep(uZ-.4,uZ,vP.z);if(s==1||s==4){float k=clamp((1.-textureLod(uT,b,0.).r-.035)*1.22,0.,1.)*v;t=(1.-k*mix(uK.z,.97,k))*(1.-(1.-h)*uK.w*v);}o=vec4(mix(uInk,uPap,clamp(t,0.,1.)),1);}`;
  const V_DOT = HEAD + `
layout(location=0)in uint aT;uniform sampler2D uT;uniform ivec2 uG;uniform vec4 uQ;uniform int uS;uniform float uJ,uZ;out vec4 vC;
float hh(uvec2 v){uint n=v.x*1597334673u^v.y*3812015801u;n=(n^(n>>16))*2246822519u;n^=n>>13;n*=3266489917u;n^=n>>16;return float(n)/4294967295.;}
void main(){ivec2 n=uG/ivec2(64,32),g=ivec2(int(aT)%64,int(aT)/64)*n+ivec2(gl_VertexID%n.x,gl_VertexID/n.x);uvec2 u=uvec2(g);
vec2 b=(vec2(g)+.5+(vec2(hh(u),hh(u+uvec2(7919u,104729u)))-.5)*uJ)/vec2(uG);vec2 c=col(b.x);gl_Position=vec4(2,2,2,1);gl_PointSize=1.;vC=vec4(0);
if(int(c.r+.5)!=uS||hh(u+uvec2(31u,17u))>cos((.5-b.y)*TAU*.5)*uQ.z)return;
float k=1.-textureLod(uT,b,0.).r;k=(k-.055)/.945;if(k<=0.)return;
vec2 q=b*vec2(1024,512)-.5;ivec2 i=ivec2(floor(q));vec2 f=q-vec2(i);float D;
if(dt(i).b>.5)D=dm(ivec2(floor(q+.5)));else D=1./mix(mix(1./dm(i),1./dm(i+ivec2(1,0)),f.x),mix(1./dm(i+ivec2(0,1)),1./dm(i+1),f.x),f.y);
vec3 a=uO+dir(b)*D;if(a.z>uZ-.2)return;
vec4 p=uM*vec4(a,1);if(p.w<.05)return;p.z-=.006*p.w;p.z=(p.z-p.w)*.5;gl_Position=p;
float cell=uQ.x*D*TAU/float(uG.x)/p.w,fr=c.g/255.;
float r=cell*uQ.y*sqrt(clamp(k*1.2,0.,1.))*(1.+fr*.35);gl_PointSize=clamp(r,.9,uQ.w);
vC=vec4(mix(mix(mix(uInk,uPap,.66),uInk,smoothstep(.02,.34,k)),uLas,smoothstep(0.,.7,fr)),min(1.,r/.9));}`;
  const F_DOT = `#version 300 es
precision highp float;in vec4 vC;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.,w=fwidth(r);o=vec4(vC.rgb,vC.a*(1.-smoothstep(1.-w,1.,r)));if(o.a<.1)discard;}`;

  /* pictures on the walls: flat sheets, for the depth test a little (uQ) nearer than the wall, so they cover it and what stands in the room is before them. uR: left, right, bottom, top; uA: 0 wall u=…, 1 wall v=….
     Standing at the scanner (uK.z) the measured distances themselves say what is in front of the sheet: a smoother edge than the mesh gives. */
  const V_SH = HEAD + `
uniform vec4 uR,uU;uniform vec2 uA;uniform vec3 uE;uniform float uQ;out vec2 vU;out vec3 vP;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vU=mix(uU.xy,uU.zw,c);float a=mix(uR.x,uR.y,c.x);vP=vec3(uA.x<.5?vec2(uA.y,a):vec2(a,uA.y),mix(uR.w,uR.z,c.y));vec4 p=uM*vec4(mix(uE,vP,uQ),1);p.z=(p.z-p.w)*.5;gl_Position=p;}`;
  const F_SH = HEAD + `
in vec2 vU;in vec3 vP;out vec4 o;uniform sampler2D uP;uniform vec3 uK;uniform float uQ;
void main(){vec4 c=texture(uP,vU);float a=uK.x;if(uK.z>.5){vec3 v=vP-uO;float r=length(v)*uQ;vec2 q=tex(v)*vec2(1024,512)-.5,f=fract(q);ivec2 i=ivec2(floor(q));vec4 h=step(vec4(r),vec4(dm(i),dm(i+ivec2(1,0)),dm(i+ivec2(0,1)),dm(i+1)));a*=smoothstep(.4,.6,mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y));}if(a<.03)discard;
o=uK.y>.5?vec4(mix(vec3(1),c.rgb,a),1):c*a;}`;

  function Room(cv) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    /* colours of the room come from the stylesheet: --wall, --ink, --laser */
    const css = getComputedStyle(document.body), rgb = n => { const h = css.getPropertyValue(n).trim().slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); }, PAP = rgb('--wall'), INK = rgb('--ink'), LAS = rgb('--laser');
    const blank = () => { gl.disable(gl.SCISSOR_TEST); gl.clearColor(...PAP, 1); gl.clear(gl.COLOR_BUFFER_BIT); }; blank(); /* an opaque canvas is black until something is drawn */
    const P = {}, prog = (v, f) => {
      const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
      gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
    };
    const mesh = prog(V_MESH, F_MESH), dot = prog(V_DOT, F_DOT), flat = prog(V_SH, F_SH), none = gl.createVertexArray();
    const tileBuf = gl.createBuffer(), tileArr = new Uint32Array(2048), tileVao = gl.createVertexArray();
    gl.bindVertexArray(tileVao); gl.bindBuffer(gl.ARRAY_BUFFER, tileBuf); gl.bufferData(gl.ARRAY_BUFFER, tileArr, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 1, gl.UNSIGNED_INT, 0, 0); gl.vertexAttribDivisor(0, 1);
    /* directions of the tile corners, for culling */
    const TD = new Float32Array(65 * 33 * 3); for (let j = 0; j <= 32; j++) for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, e = (.5 - j / 32) * PI, o = (j * 65 + i) * 3; TD[o] = Math.sin(a) * Math.cos(e); TD[o + 1] = Math.cos(a) * Math.cos(e); TD[o + 2] = Math.sin(e); }
    const texture = (src, near, fmt) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, fmt === 'rgb' ? gl.RGB8 : gl.R8, fmt === 'rgb' ? gl.RGB : gl.RED, gl.UNSIGNED_BYTE, src); const q = near ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const bmp = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
    const R = {
      gl, w: 1, h: 1, dpr: 1, P, sheets: [], lid: false, /* lid: on a phone the text stands above the room, so ceilings are left out */
      /* a picture becomes a sheet on a wall; it hides what is behind it */
      sheet(src, o) {
        const t = gl.createTexture(), ani = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        const s = { t, a: 1, axis: 0, w: 0, r: [0, 0, 0, 0], ...o }; R.sheets.push(s); return s;
      },
      size() { const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (w === R.w && h === R.h && d === R.dpr) return false; R.w = w; R.h = h; R.dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); blank(); return true; },
      /* one scanner position: distances, picture, shading */
      load(k, big) {
        if (P[k]) return P[k].wait;
        const p = P[k] = { k, o: POS[k], ready: false, col: new Uint8Array(NC * 2), dirty: true };
        p.wait = Promise.all([bmp(DIR + k + '-d.webp'), bmp(DIR + k + (big ? '.webp' : '-m.webp')), bmp(DIR + k + '-s.webp')]).then(([d, t, s]) => {
          const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(d, 0, 0); const q = x.getImageData(0, 0, 1024, 512).data, D = p.D = new Float32Array(1024 * 512), B = p.B = new Uint8Array(1024 * 512);
          for (let i = 0; i < D.length; i++) { D[i] = (q[i * 4] * 256 + q[i * 4 + 1]) / 125; /* steps of 8 mm */ B[i] = q[i * 4 + 2] > 127; }
          const T = p.T = new Float32Array(4096); for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++) { let a = 99, b = 0; for (let y = j * 16; y < j * 16 + 16; y += 3) for (let z = i * 16; z < i * 16 + 16; z += 3) { const v = D[y * 1024 + z]; if (v < a) a = v; if (v > b) b = v; } T[(j * 64 + i) * 2] = a * .94; T[(j * 64 + i) * 2 + 1] = b * 1.06; }
          p.dep = texture(d, true, 'rgb'); p.tone = texture(t); p.shade = texture(s);
          p.ct = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, p.ct); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, NC, 1, 0, gl.RG, gl.UNSIGNED_BYTE, p.col); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(z => gl.texParameteri(gl.TEXTURE_2D, z, gl.NEAREST));
          [d, t, s].forEach(b => b.close && b.close()); p.ready = true; return p;
        });
        return p.wait;
      },
      cull(p, m, lx, ty) { // tiles of the sphere that can be in the window
        const o = p.o, T = p.T; let n = 0;
        for (let j = 2; j < 32; j++) for (let i = 0; i < 64; i++) {
          let l = 1, r = 1, t = 1, b = 1, z = 1;
          for (let c = 0; c < 4; c++) { const q = ((j + (c >> 1)) * 65 + i + (c & 1)) * 3; for (let e = 0; e < 2; e++) { const D = T[(j * 64 + i) * 2 + e], X = o[0] + TD[q] * D, Y = o[1] + TD[q + 1] * D, Z = o[2] + TD[q + 2] * D, x = m[0] * X + m[4] * Y + m[8] * Z + m[12], y = m[1] * X + m[5] * Y + m[9] * Z + m[13], w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; l &= x < lx * w; r &= x > w; t &= y < -w; b &= y > ty * w; z &= w < .05; } }
          if (!(l | r | t | b | z)) tileArr[n++] = j * 64 + i;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, tileBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tileArr, 0, n); return n;
      },
      /* list: [{p, w (share), inv, foc}], cam: matrix + eye, win: left and top of the part that shows the room, the rest is for the text */
      draw(list, m, eye, foc, still, win) {
        const lx = 2 * win[0] / R.w - 1, ty = 1 - 2 * win[1] / R.h, x0 = Math.round(win[0] * R.dpr);
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...PAP, 1); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, 0, cv.width - x0, cv.height - Math.round(win[1] * R.dpr)); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); let pts = 0;
        const use = (g, p) => { gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.uM, false, m); gl.uniform3fv(g.u.uO, p.o); gl.uniform3fv(g.u.uPap, PAP); gl.uniform3fv(g.u.uInk, INK); gl.uniform3fv(g.u.uLas, LAS); gl.uniform1f(g.u.uZ, R.lid ? LID(p.k) : 99); [['uD', p.dep], ['uC', p.ct], ['uT', p.tone], ['uH', p.shade]].forEach(([n, t], i) => { if (g.u[n] == null) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(g.u[n], i); }); };
        list.forEach(({ p }) => { if (p.dirty) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.ct); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NC, 1, gl.RG, gl.UNSIGNED_BYTE, p.col); p.dirty = false; } });
        gl.bindVertexArray(none);
        list.forEach(({ p, w, inv }) => { use(mesh, p); const far = Math.hypot(eye[0] - p.o[0], eye[1] - p.o[1]) > .03, s = ph ? 4 : 2, gw = 1024 / s, gh = 512 / s, r0 = Math.floor(gh * .04), r1 = gh - 2; gl.uniform4i(mesh.u.uW, 0, r0, gw, r1 - r0); gl.uniform1i(mesh.u.uS, s); gl.uniform1f(mesh.u.uB, far ? 1 : 0); gl.uniform4f(mesh.u.uK, w, inv ? 1 : 0, R.base, R.soft); gl.drawArrays(gl.TRIANGLES, 0, gw * (r1 - r0) * 6); });
        const sh = R.sheets.filter(s => s.a > .01); if (sh.length) {
          const p = list[0] && list[0].p, here = list.length === 1 && Math.hypot(eye[0] - p.o[0], eye[1] - p.o[1], eye[2] - p.o[2]) < .004;
          gl.useProgram(flat.p); gl.uniformMatrix4fv(flat.u.uM, false, m); gl.uniform1i(flat.u.uP, 0); gl.uniform1i(flat.u.uD, 1); if (p) { gl.uniform3fv(flat.u.uO, p.o); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.dep); } gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); if (here) gl.depthFunc(gl.ALWAYS); gl.uniform3fv(flat.u.uE, eye);
          sh.forEach(s => { gl.blendFunc(s.mul ? gl.DST_COLOR : gl.ONE, s.mul ? gl.ZERO : gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform4fv(flat.u.uR, s.r); gl.uniform2f(flat.u.uA, s.axis, s.w); gl.uniform3f(flat.u.uK, s.a, s.mul ? 1 : 0, here ? 1 : 0); gl.uniform1f(flat.u.uQ, s.tol || .965); gl.uniform4fv(flat.u.uU, s.uv || [0, 0, 1, 1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
          gl.disable(gl.BLEND); gl.depthFunc(gl.LEQUAL);
        }
        gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        list.forEach(({ p, w }) => {
          const has = p.has || {}; gl.bindVertexArray(tileVao); if (w < .01 || !(has[PTS] || has[FAR])) return; const n = R.cull(p, m, lx, ty); use(dot, p);
          [[PTS, R.cols(foc.rest), 1], [FAR, ph ? 1024 : 1536, .92]].forEach(([code, cols, keep]) => { if (!has[code]) return; const rows = Math.max(32, Math.round(cols / 64) * 32), c = Math.round(cols / 64) * 64; gl.uniform2i(dot.u.uG, c, rows); gl.uniform4f(dot.u.uQ, foc.now * R.dpr, R.dot, keep * w, (still ? 14 : 7) * R.dpr); gl.uniform1i(dot.u.uS, code); gl.uniform1f(dot.u.uJ, R.jit); const k = (c / 64) * (rows / 32); gl.drawArraysInstanced(gl.POINTS, 0, k, n); pts += k * n; });
        });
        gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); R.pts = pts;
      },
      base: .6, soft: .55, dot: 1.2, cell: 2.1, jit: .75,
      cols(f) { return TAU * f / (ph ? 1.9 : R.dpr > 1.4 ? 1.9 : R.cell); }
    };
    return R;
  }

  /* ---------- camera: level, with a shift lens, so walls stay square ---------- */
  const mat = (c, W, H) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), F = [s, k, 0], R = [k, -s, 0], n = .05, f = 60, zz = (f + n) / (f - n), zt = -2 * f * n / (f - n), E = c.e;
    const row = (a, b, z) => { const r = [a * R[0] + b * F[0], a * R[1] + b * F[1], z]; return [...r, -(r[0] * E[0] + r[1] * E[1] + r[2] * E[2])]; };
    const X = row(2 * c.f / W, 2 * c.cx / W - 1, 0), Y = row(0, 1 - 2 * c.cy / H, 2 * c.f / H), Z = row(0, zz, 0), Q = row(0, 1, 0); Z[3] += zt;
    return new Float32Array([X[0], Y[0], Z[0], Q[0], X[1], Y[1], Z[1], Q[1], X[2], Y[2], Z[2], Q[2], X[3], Y[3], Z[3], Q[3]]); };
  const toScreen = (c, p) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), x = p[0] - c.e[0], y = p[1] - c.e[1], z = x * s + y * k; return z < .05 ? null : [c.cx + c.f * (x * k - y * s) / z, c.cy - c.f * (p[2] - c.e[2]) / z, z]; };
  const wrap = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
  window.TM24 = { Room, POS, mat, toScreen, wrap, sm, NC, NONE, PTS, FAR, ph, RAD, TAU, PI };
})();

/* ---------- the stage: the text stands still beside the room (above it on a phone), the room walks from wall to wall ---------- */
/* what stands at the middle of the screen (the walls count only in the calm version: in the room they lie on one another), and a way to bring it back there after the page has been laid out anew */
const part24 = walls => { const y = innerHeight * .45; for (const e of document.querySelectorAll((walls ? '.walk .wall,' : '') + 'main>:not(.walk),footer')) { const r = e.getBoundingClientRect(); if (r.height && r.top <= y && r.bottom > y) return [e, (y - r.top) / r.height, scrollY]; } return null; };
const keep24 = at => { if (!at) return; const r = at[0].getBoundingClientRect(); scrollTo({ top: at[2] < 40 ? 0 : scrollY + r.top + at[1] * r.height - innerHeight * .45, behavior: 'instant' }); };
function stage24() {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const { Room, POS, mat, toScreen, wrap, sm, NC, NONE, PTS, FAR, ph, RAD, TAU, PI } = TM24, { clamp, lerp } = TM, root = document.documentElement;
  const stage = $('.stage'); if (!stage || !root.classList.contains('live')) return;
  const cv = $('canvas', stage), R = Room(cv); if (!R) { root.classList.remove('live'); root.classList.add('no-gl'); return; }
  const walk = stage.closest('.walk'), els = $$('.wall', stage), last = els.length - 1, now = () => performance.now(), slim = matchMedia('(max-width:1000px),(orientation:portrait)');
  const beam = $('.beam', stage), edge = $('.edge', stage), spot = $('.spot', stage), svg = $('.dims', stage), back = $('.back', stage), look = $('.look', stage), look0 = look ? look.innerHTML : '', look1 = look0.replace(/<i>.*?<\/i>/, ''), nx = $('[data-next]', stage), me = $('.me', stage), links = $$('[data-go]');
  let W = 1, H = 1, q = 0, vel = 0, auto = 0, off = 0, offV = 0, dirty = 3, on = true, raf = 0, lt = 0, first = true, idleAt = 0, home = false, drag = null, mpos = null, lastAz = null, pts = [], C = null, aim = 0, shown = -1, own = -1, low = 1, up0 = 0, flat = false; /* flat: the room is put away; own: the wall where the visitor is measuring; low: the upper edge of the black strip; up0: how much higher it stands at the very top of the page, when a bar lies above the header */

  /* a station = a text and a place in the rooms: panorama, azimuth, wall plane, zone on the wall (left, right, bottom, top), smallest scale in px/m, hang (0 top … 1 bottom), side */
  const read = () => els.map(el => {
    const d = el.dataset, v = (slim.matches && d.p || d.d).split(',').map(Number), fig = $('.mural', el), nar = (a, b) => (slim.matches && a != null ? a : b || '');
    return { el, fig, link: fig && $('.hp', fig), pic: fig && !fig.matches('.win,.list') && $('img', fig), list: !!fig && fig.matches('.list'), from: +d.from || -1, to: +d.to || 99, tol: +d.tol || 0, mix: (d.mix || '.22,.78').split(',').map(Number), /* the part of the way between two stations on which one gives way to the other */ tn: +d.turn || 0, name: d.n || '', cap: d.cap || '', hang: d.hang && d.hang.split(',').map(Number), low: d.low && d.low.split(',').map(Number), k: v[0], b: v[1], w: v[2], z: v.slice(3, 7), s0: v[7] || 100, ay: v[8] || 0, ax: v[9] == null ? .5 : v[9], way: nar(d.wayp, d.way).split(',').filter(Boolean).map(t => { const [k, p] = t.includes('/') && !t.includes(':') ? ['', t] : t.split(':'); return { k: +k, p: p && p.split('/').map(Number) }; }), dims: nar(d.dimp, d.dims).split(';').filter(t => /\d/.test(t)).map(t => t.split(',').map(Number)) };
  });
  let ST = read(), wasSlim = slim.matches;
  const here = () => ST[clamp(Math.round(q), 0, last)], box = el => { let x = 0, y = 0, e = el; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; };

  function layout() {
    ST.forEach(s => { if (s.want) show(s, null); }); // a new window size: every wall shows its own picture again, and its caption and address say so
    const fresh = wasSlim !== slim.matches; if (fresh) { wasSlim = slim.matches; ST = read().map((s, i) => Object.assign(s, { near: ST[i].near, sheet: ST[i].sheet })); } // the pictures already on the walls move along
    if (flat) return; R.size(); W = R.w; H = R.h; if (W < 2 || H < 2) return; { const b = $('.hud', stage); up0 = walk ? Math.max(0, walk.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0)) : 0; low = b && b.offsetHeight ? Math.min(H, box(b)[1] + (parseFloat(stage.style.getPropertyValue('--cut')) || 0)) : H; } // small phones have no strip: the room ends at the bar
   
    ST.forEach((s, i) => {
      const lo = low - (i ? 0 : up0);
      /* the scale follows the block that has its place on the wall: the picture, the list or the empty window; without one, the whole text */
      const pic = s.fig && s.fig.offsetWidth > 0, ref = pic ? s.pic || s.fig : slim.matches && $('.c-top', s.el), [x, y, w, h0] = box(ref || s.el), h = slim.matches && pic && s.fig.matches('.win') ? Math.max(60, lo - y) : h0, /* narrow: the empty window reaches down to the strip */ o = POS[s.k], al = s.b % 180 ? 1 : 0, [a0, a1, z0, z1] = s.z, sq = s.b % 90 === 0, sg = Math.sign(a1 - a0), zw = Math.abs(a1 - a0), zh = z1 - z0, d = sq ? Math.abs(s.w - o[1 - al]) : s.w; /* a view that is not square to a wall: w metres away, the zone counts from its axis */
      const sc = Math.max(w / zw, h / zh, s.s0), zt = z1 - Math.max(0, zh - h / sc) * s.ay, al0 = a0 + sg * Math.max(0, zw - w / sc) * s.ax, yaw = s.b * RAD;
      s.sc = sc; s.at = [x, y]; s.p0 = al ? [s.w, al0, zt] : [al0, s.w, zt]; s.r = [Math.cos(yaw), -Math.sin(yaw)]; s.rect = [al0, al0 + sg * w / sc, zt - h / sc, zt]; if (!pic) s.fit = null;
      /* the border between the text and the room */
      if (s.fig) s.fig.style.setProperty('--cut', slim.matches && pic ? Math.max(s.fig.matches('.ink') ? -46 : 0, Math.round(y + h - lo + 9)) + 'px' : '0px'); // what the strip hides of the poster: its label stands above that (under a drawing, if there is room)
      let bd = 0; if (s.fig) { const t = box(s.fig.previousElementSibling); bd = slim.matches ? pic ? (t[1] + t[3] + y) / 2 : t[1] + t[3] + 8 : t[0] + t[2] * 1.0735; }
      s.cam = { e: o.slice(), yaw, f: sc * d, cx: x - (al0 - (sq ? o[al] : 0)) * sg * sc, cy: y + (zt - o[2]) * sc, bd };
      if (pic) hang(s, al ? 0 : 1);
    });
    if (ST[0].low) { const h = slim.matches ? 0 : Math.ceil(toScreen(ST[0].cam, ST[0].low)[1] + 28) + stage.offsetHeight - H; if (Math.abs(h - (parseFloat(stage.style.height) || 0)) > 1) { stage.style.height = h ? h + 'px' : ''; return layout(); } } // the catalogue: the wall goes on below the list down to the floor and the thing that stands on it
    if (fresh) { undim(d => d.st != null); if (stage.classList.contains('done')) dimsFor(clamp(Math.round(q), 0, last)); } // the sample dimension of this screen
    { const t = !walk && $('.hint', stage), s = ST[0], seen = v => { const A = toScreen(s.cam, v.slice(0, 3)), Z = toScreen(s.cam, v.slice(3, 6)); return A && Z && Math.min(A[0], Z[0]) > s.cam.bd && Math.max(A[0], Z[0]) < W - 8 && Math.min(A[1], Z[1]) > 0 && Math.max(A[1], Z[1]) < low - 8; }; if (t && s.dims.length) { t.own = t.own || t.innerHTML; t.innerHTML = s.dims.some(seen) ? t.own : 'Patempkite vaizdą ir apsidairykite'; } } // the strip asks to measure a thing only where that thing is in view
    R.lid = slim.matches; legs(); scrollMap(); dirty = 3; if (look0 !== look1) caption(here());
  }

  /* the picture of a wall: an ordinary <img> for reading and for the calm version; in the room it is painted on the scanned wall, behind what stands before it */
  function hang(s, axis) {
    s.axis = axis; const im = s.pic; if (!im || !s.near) return; const put = () => {
      const c = getComputedStyle(im), A = im.offsetWidth / im.offsetHeight; if (!A || !ST.includes(s)) return;
      s.sheet = s.sheet || paintable(s, im, s.fig.matches('.ink')); Object.assign(s.sheet, { axis, w: s.w, r: s.rect, uv: crop(im, A, c.objectFit === 'cover' ? c.objectPosition : '') }); s.el.classList.add('painted'); dirty = 3; kick(); };
    if (s.sheet) put(); else if (im.complete && im.naturalWidth) put(); else if (!s.wait) { s.wait = true; im.loading = 'eager'; im.addEventListener('load', put, { once: true }); }
  }
  const paintable = (s, im, ink) => R.sheet(im, { mul: ink, tol: s.tol, k: 1 });
  const crop = (im, A, at) => { const I = im.naturalWidth / im.naturalHeight, [px, py] = at.split(' ').map(v => parseFloat(v) / 100), k = Math.min(A / I, I / A); return !at ? [0, 0, 1, 1] : I > A ? [(1 - k) * px, 0, (1 - k) * px + k, 1] : [0, (1 - k) * py, 1, (1 - k) * py + k]; };

  /* pointing at a service in the list puts its own picture on the wall */
  const PIC = {};
  function show(s, a) {
    const key = a && a.dataset.im || ''; if (s.want === key || !s.fig) return; s.want = key; if (!key) { s.alt = null; caption(s); lead(s); kick(); return; }
    const put = t => { if (s.want !== key) return; const [l, r, bt, top] = s.hang || s.rect, w = Math.abs(r - l), sg = Math.sign(r - l), I = t.im.naturalWidth / t.im.naturalHeight, port = s.fig.matches('.port'), hm = top - bt, h = port ? hm : Math.min(w / I, hm), ww = port ? w : h * I, x = l + sg * (s.hang ? (w - ww) / 2 : 0);
      Object.assign(t, { axis: s.axis, w: s.w, r: [x, x + sg * ww, top - h, top], uv: port ? crop(t.im, w / hm, a.dataset.at || '50% 50%') : [0, 0, 1, 1], st: s }); s.alt = t; caption(s, a.dataset.cap); lead(s, a, t.r); kick(); };
    if (PIC[key]) { if (PIC[key].t) put(PIC[key]); return; }
    PIC[key] = {}; const im = new Image(); im.onload = () => { PIC[key] = Object.assign(paintable(s, im, a.dataset.ink != null), { im, k: 0, a: 0 }); put(PIC[key]); }; im.src = `../${a.dataset.own != null ? 'duom/d24' : 'img'}/${key}${s.fig.offsetWidth * R.dpr > 720 ? '' : '-s'}.webp`;
  }
  function lead(s, a, r) { // where a press on the picture leads
    let l = s.link; if (!l) { if (!a) return; l = s.link = s.fig.appendChild(document.createElement('a')); l.className = 'hp'; l.draggable = false; l.append(document.createElement('span')); }
    const t = $('span', l), [x0, , , y1] = s.rect, k = s.sc, own = l.own || (l.own = [l.getAttribute('href'), t.textContent]); // the wall's own address and name
    l.hidden = !a && !own[0]; if (!l.hidden) l.href = a ? a.getAttribute('href') : own[0]; t.textContent = a ? $('b', a).textContent : own[1];
    l.style.cssText = r ? `left:${Math.abs(r[0] - x0) * k}px;top:${(y1 - r[3]) * k}px;width:${Math.abs(r[1] - r[0]) * k}px;height:${(r[3] - r[2]) * k}px;right:auto;bottom:auto` : '';
  }
  els.forEach((el, i) => $$('.tb a[data-im]', el).forEach(a => ['pointerenter', 'focus'].forEach(n => a.addEventListener(n, e => { if (e.pointerType !== 'touch' && !slim.matches) show(ST[i], a); }))));
  function caption(s, t) { if (!look || s !== here()) return; t = t || s.cap; const x = !t && s === ST[0] && look0 !== look1 && eg(s); look.innerHTML = t ? `<b>Ant sienos:</b> ${t}` : x ? look0.replace(/(<i>, pavyzdžiui, ).*?(,<\/i>)/, `$1${x[0]}$2`) : look1; }
  /* the example names a thing whose two ends are in view: a step of the stairs, else the opening before them */
  const EG = [['laiptų pakopos galus', [-5.89, 9.95, .45], [-4.66, 9.95, .45]], ['angos kraštus', [-6.98, 7.31, 1.35], [-4.76, 7.31, 1.35]]];
  const eg = s => { const r = stage.getBoundingClientRect(); return EG.find(e => e.slice(1).every(p => { const a = toScreen(s.cam, p); if (!a || a[1] < (slim.matches ? s.cam.bd : 0) + 12 || a[1] > low - up0 - 16 || a[0] < (slim.matches ? 0 : s.cam.bd) || a[0] > W - 8) return false; const h = document.elementFromPoint(r.left + a[0], r.top + a[1]); return !h || !h.closest('a,button,.sheet,.list,.tb'); })); };
  const share = s => Math.abs(C.e[2] - POS[s.k][2]) > 2.4 ? 0 /* the other storey: not through a gap of the scan */ : (s.from < 0 ? 1 : sm(s.from, s.from + .2, q)) * (1 - sm(s.to - .2, s.to, q)); // two pictures on one real wall take turns
  function sheets(dt) { // which pictures are up, and how much of them
    let busy = false; const ease = (t, to) => { if (Math.abs(t.k - to) < .004) { t.k = to; return; } t.k += (to - t.k) * (1 - Math.exp(-dt * 14)); busy = true; };
    ST.forEach(s => { if (!s.sheet) return; ease(s.sheet, s.alt ? 0 : 1); s.sheet.a = s.fig.offsetWidth ? s.sheet.k * share(s) : 0; });
    Object.values(PIC).forEach(t => { if (!t.st) return; ease(t, t.st.alt === t ? 1 : 0); t.a = t.k * share(t.st); }); return busy;
  }

  /* ---------- walking legs ---------- */
  const LEG = [];
  function legs() {
    LEG.length = 0;
    for (let i = 0; i < last; i++) {
      const A = ST[i], B = ST[i + 1], Y = [{ k: A.k }, ...B.way, { k: B.k }].filter((w, j, a) => !j || !w.k || w.k !== a[j - 1].k), P = Y.map(w => (w.p || POS[w.k]).slice()), L = { ks: Y.filter(w => w.k).map(w => w.k), a: A.cam, b: B.cam, still: P.length < 2 };
      P.forEach((p, j) => { if (p.length > 2) return; let n = j; while (P[n].length < 3) n++; p[2] = lerp(P[j - 1][2], P[n][2], 1 / (n - j + 1)); }); // a point of the path without a height of its own
      if (!L.still) { // smooth path through the scanner positions, equal steps
        const raw = [], at = [0]; for (let j = 0; j < P.length - 1; j++) { const p0 = P[j - 1] || P[j], p1 = P[j], p2 = P[j + 1], p3 = P[j + 2] || p2; for (let n = 0; n < 40; n++) { const t = n / 40, t2 = t * t, t3 = t2 * t; raw.push([0, 1, 2].map(c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); } } raw.push(P[P.length - 1].slice());
        const len = [0]; for (let n = 1; n < raw.length; n++) len[n] = len[n - 1] + Math.hypot(raw[n][0] - raw[n - 1][0], raw[n][1] - raw[n - 1][1], raw[n][2] - raw[n - 1][2]); const T = len[len.length - 1]; at.length = 0; P.forEach((_, j) => { if (Y[j].k) at.push(len[Math.min(raw.length - 1, j * 40)] / T); });
        const pos = u => { const g = clamp(u, 0, 1) * T; let n = 1; while (n < len.length - 1 && len[n] < g) n++; const t = (g - len[n - 1]) / (len[n] - len[n - 1] || 1); return [0, 1, 2].map(c => lerp(raw[n - 1][c], raw[n][c], t)); };
        let y = A.cam.yaw, turn = 0; const hd = [], one = wrap(B.cam.yaw - y); for (let n = 0; n <= 60; n++) { const u = n / 60, a = pos(u - .02), b = pos(u + .1), h = Math.atan2(b[0] - a[0], b[1] - a[1]); turn += Math.abs(wrap(h - y)); y += wrap(h - y); hd.push(y); } turn += Math.abs(wrap(B.cam.yaw - y));
        if (P.length < 3 && turn - Math.abs(one) > 1.4) for (let n = 0; n <= 60; n++) hd[n] = A.cam.yaw + one * sm(0, 1, n / 60); /* a short way with much turning: keep looking at the walls */ else for (let r = 0; r < 14; r++) for (let n = 1; n < 60; n++) hd[n] = (hd[n - 1] + 2 * hd[n] + hd[n + 1]) / 4;
        L.hd = u => { const g = clamp(u, 0, 1) * 60, n = Math.min(59, g | 0); return lerp(hd[n], hd[n + 1], g - n); }; L.pos = pos; L.at = at; L.y2 = hd[60] + wrap(B.cam.yaw - hd[60]); if (B.tn && (L.y2 - hd[60]) * B.tn < 0) L.y2 += B.tn * TAU;
        L.vh = clamp(.55 + T * .13, .8, 1.9); L.sec = clamp(1 + T * .24, 1.4, 4.4);
      } else { L.y2 = A.cam.yaw + wrap(B.cam.yaw - A.cam.yaw + .001); const a = Math.abs(L.y2 - A.cam.yaw) / TAU; L.vh = clamp(.3 + a * 1.2, .45, .9); L.sec = .9 + a * 1.8; }
      LEG.push(L);
    }
  }
  /* camera for a place on the way: whole numbers are stations */
  function camAt(v) {
    const i = clamp(Math.floor(v + 1e-6), 0, last), t = v - i, S = ST[i]; if (t < 1e-4 || i === last) return { ...S.cam, list: [[S.k, 1]], rest: i };
    const L = LEG[i], a = L.a, b = L.b, mix = (x, y, m) => x * Math.pow(y / x, m), bd = lerp(a.bd, b.bd, a.bd < b.bd ? sm(.1, .46, t) : sm(.5, .86, t)); /* the border makes room before the longer text comes, and closes up after it has gone */
    if (L.still) { const m = sm(0, 1, t); return { e: a.e, yaw: lerp(a.yaw, L.y2, m), f: mix(a.f, b.f, m) * (1 - Math.sin(m * PI) * .12), cx: lerp(a.cx, b.cx, m), cy: lerp(a.cy, b.cy, m), bd, list: [[S.k, 1]], rest: -1 }; }
    const u = sm(.05, .96, t), m1 = sm(0, .32, t), m2 = sm(.66, 1, t), s = slim.matches, w = s ? W : W - bd, h = s ? H - bd : H, fw = Math.max(w * .72, h * .7), mx = s ? W / 2 : bd + w / 2, my = H - h * .53, e = L.pos(u); let j = 0; while (j < L.at.length - 2 && L.at[j + 1] < u) j++;
    const x = sm(...ST[i + 1].mix, (u - L.at[j]) / (L.at[j + 1] - L.at[j]));
    return { e, yaw: lerp(lerp(a.yaw, L.hd(u), sm(0, .3, t)), L.y2, m2), f: mix(mix(a.f, fw, m1), b.f, m2), cx: lerp(lerp(a.cx, mx, m1), b.cx, m2), cy: lerp(lerp(a.cy, my, m1), b.cy, m2), bd, list: [[L.ks[j], 1 - x], [L.ks[j + 1], x]], rest: -1 };
  }

  /* ---------- scroll <-> way ---------- */
  const SEG = []; let top0 = 0;
  function scrollMap() {
    if (!walk) return; SEG.length = 0; let y = 0; const u = stage.clientHeight;
    ST.forEach((s, i) => { const h = u * (i === last ? .12 : i ? .62 : .42); SEG.push({ i, y0: y, y1: y + h }); y += h; if (i < last) y += u * LEG[i].vh; });
    walk.style.height = Math.round(y + u) + 'px'; top0 = walk.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0); cut();
  }
  const cut = () => stage.style.setProperty('--cut', Math.max(0, top0 - scrollY) + 'px');
  const qOf = y => { y -= top0; for (let i = 0; i <= last; i++) { const s = SEG[i]; if (y <= s.y1) return i; const n = SEG[i + 1]; if (!n) return last; if (y < n.y0) return i + (y - s.y1) / (n.y0 - s.y1); } return last; };
  const under = () => walk && SEG.length && scrollY >= top0 + SEG[last].y1 + H * .4; // the visitor has gone on to the form
  const yOf = i => Math.round(top0 + (i ? SEG[i].y0 + (SEG[i].y1 - SEG[i].y0) * .3 : 0));
  function go(i) { if (!walk) return; i = clamp(i, 0, last); if (Math.abs(q - i) > 2.2) { q = i + (q > i ? .42 : -.42); vel = off = 0; cv.animate([{ opacity: 0 }, { opacity: 1 }], 420); } scrollTo({ top: yOf(i), behavior: 'instant' }); aim = i; auto = 1; kick(); }

  /* ---------- measuring: columns of the room change one after another, as the scanner turns ---------- */
  const SW = [], left = c => slim.matches ? 0 : c.bd, inside = (x, y, c) => (slim.matches ? y : x) > c.bd && y < H, span = c => [c.yaw + Math.atan2(left(c) - c.cx, c.f), c.yaw + Math.atan2(W - c.cx, c.f)], colOf = a => ((a / TAU) % 1 + 1) % 1 * NC;
  function flags(p) { const h = {}; for (let i = 0; i < NC; i++) h[p.col[i * 2]] = 1; p.has = h; p.dirty = true; }
  function fill(p, code) { for (let i = 0; i < NC; i++) p.col[i * 2] = code; p.when = p.when || new Float64Array(NC); p.sig = code; flags(p); }
  function paint(p, a, b, code, t) { const n = Math.max(1, Math.round((b - a) / TAU * NC)), c = Math.floor(colOf(a)); for (let i = 0; i <= n; i++) { const j = (c + i) % NC; if (code == null) p.when[j] = t; else if (p.col[j * 2] !== code) { p.col[j * 2] = code; p.when[j] = t; } } p.live = Math.max(p.live || 0, t); flags(p); }
  function sweep(p, code, dur, c) { // the line leaves the text and goes across the room
    const [a, b] = span(c); for (let i = SW.length; i--;) if (SW[i].p === p) SW.splice(i, 1); SW.push({ p, code, t: now(), dur, a: a - .01, b: b + .03, at: a - .01 }); kick();
  }
  function measureStep(t, c) {
    let busy = false, x = null;
    for (let i = SW.length; i--;) { const s = SW[i], k = clamp((t - s.t) / s.dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, to = lerp(s.a, s.b, lerp(k, e, .55)); if (to !== s.at) { paint(s.p, s.at, to, s.code, t); s.at = to; } const d = wrap(to - c.yaw); if (Math.abs(d) < 1.45) x = c.cx + c.f * Math.tan(d); busy = true; if (k >= 1) { paint(s.p, s.b, s.a + TAU, s.code, t - 5000); s.p.sig = s.code; SW.splice(i, 1); x = null; settled(); } }
    Object.values(R.P).forEach(p => { if (!p.live) return; if (t - p.live > 1400) { for (let j = 0; j < NC; j++) p.col[j * 2 + 1] = 0; p.live = 0; p.dirty = true; return; } busy = true; for (let j = 0; j < NC; j++) p.col[j * 2 + 1] = Math.max(0, 255 * (1 - (t - p.when[j]) / 1100)); p.dirty = true; });
    const at = slim.matches ? 'top' : 'left', v = Math.round(c.bd); if (v !== measureStep.v) { measureStep.v = v; stage.style.setProperty('--bd', v + 'px'); svg.style.clipPath = at === 'top' ? `inset(${v}px 0 0 0)` : `inset(0 0 0 ${v}px)`; }
    x = x == null || x < left(c) || x > W ? null : x; beam.style.visibility = x == null ? 'hidden' : 'visible'; if (x != null) beam.style.transform = `translateX(${x.toFixed(1)}px)`;
    return busy;
  }
  function arrive(i, c, t) { // standing in front of a wall: measure it
    const S = ST[i], p = R.P[S.k]; if (!p || !p.ready || SW.length) return; if (p.sig === PTS) { if (!first) settled(); return; }
    if (first) { if (t < idleAt) return; first = false; sweep(p, PTS, walk ? ph ? 2000 : 2400 : 1500, c); } else sweep(p, PTS, 1200, c);
  }
  function settled() { stage.classList.add('done'); dimsFor(clamp(Math.round(q), 0, last)); }

  /* ---------- true distances ---------- */
  function pick(x, y, c) {
    const p = R.P[here().k]; if (!p || !p.ready || c.rest < 0 || !inside(x, y, c)) return null; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), X = (x - c.cx) / c.f, Y = (c.cy - y) / c.f, d = [s + X * k, k - X * s, Y], n = Math.hypot(...d), az = Math.atan2(d[0], d[1]), el = Math.asin(Y / n);
    const u = ((az / TAU) % 1 + 1) % 1 * 1024 - .5, v = (.5 - el / PI) * 512 - .5, a = Math.floor(u), b = clamp(Math.floor(v), 0, 510), fx = u - a, fy = v - b, g = (i, j) => p.D[(b + j) * 1024 + ((a + i) % 1024 + 1024) % 1024];
    const D = p.B[b * 1024 + (a % 1024 + 1024) % 1024] ? g(Math.round(fx), Math.round(fy)) : 1 / lerp(lerp(1 / g(0, 0), 1 / g(1, 0), fx), lerp(1 / g(0, 1), 1 / g(1, 1), fx), fy);
    return { P: [c.e[0] + d[0] / n * D, c.e[1] + d[1] / n * D, c.e[2] + d[2] / n * D], r: D, az, p };
  }
  const NS = 'http://www.w3.org/2000/svg', DL = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), tell = d => { const l = far(d.a, d.b); d.t.textContent = d.live && l < .03 ? 'Dabar antra vieta' : TM.num(l, 2) + ' m'; };
  function dim(a, b, o) { const g = document.createElementNS(NS, 'g'), t = document.createElement('span'); g.innerHTML = '<path class="w"/><path class="l"/>'; t.className = 'dl'; svg.append(g); stage.append(t); const d = { a, b, g, t, t0: now(), ...o }; tell(d); DL.push(d); kick(); return d; }
  function undim(f) { for (let i = DL.length; i--;) if (f(DL[i])) { DL[i].g.remove(); DL[i].t.remove(); DL.splice(i, 1); } }
  function dimsFor(i) { if (own === i || DL.some(d => d.st === i)) return; undim(d => d.st != null); ST[i].dims.forEach((v, n) => dim(v.slice(0, 3), v.slice(3, 6), { st: i, wait: n * 260 })); }
  function drawDims(c, t) {
    let busy = false; const f = v => v.toFixed(1), x0 = left(c), y0 = slim.matches ? c.bd : 0;
    DL.forEach(d => { const k = d.live ? 1 : clamp((t - d.t0 - (d.wait || 0)) / 520, 0, 1), A = toScreen(c, d.a), Z = toScreen(c, d.b); if (k < 1) busy = true; const ok = A && Z && k > 0 && (d.st == null || (Math.abs(q - d.st) < .5 && Math.max(A[1], Z[1]) < low - (q < .5 ? up0 : 0) - (slim.matches ? 34 : 12))) /* a sample stands only where the thing under it is seen */ && Math.max(A[0], Z[0]) > x0 + 30 && Math.min(A[0], Z[0]) < W - (Math.abs(A[0] - Z[0]) < 9 ? 34 : 8) && Math.max(A[1], Z[1]) > y0 + 8 && Math.min(A[1], Z[1]) < H - 10; d.g.style.display = ok ? '' : 'none'; d.t.style.visibility = ok ? 'visible' : 'hidden'; if (!ok) return;
      const e = 1 - Math.pow(1 - k, 3), B = [lerp(A[0], Z[0], e), lerp(A[1], Z[1], e)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, n = -dy / l * 8, m = dx / l * 8, p = `M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}M${f(A[0] - n)} ${f(A[1] - m)}l${f(2 * n)} ${f(2 * m)}M${f(B[0] - n)} ${f(B[1] - m)}l${f(2 * n)} ${f(2 * m)}`;
      d.g.children[0].setAttribute('d', p); d.g.children[1].setAttribute('d', p); const wd = d.t.offsetWidth / 2 + 6, up = Math.hypot(Z[0] - A[0], Z[1] - A[1]) < 2 * wd && Math.abs(Z[1] - A[1]) < 40 ? 24 : 0; d.t.style.transform = `translate(${f(clamp((A[0] + Z[0]) / 2, x0 + wd, W - wd))}px,${f(clamp((A[1] + Z[1]) / 2 - up, y0 + 16, H - 16))}px) translate(-50%,-50%)`; });
    return busy;
  }

  /* ---------- the text changes half way; a list that hangs on the wall follows the camera ---------- */
  function texts(c) {
    const s = Math.sin(c.yaw), k = Math.cos(c.yaw), rest = c.rest >= 0 && Math.abs(off) < 1e-4;
    ST.forEach((S, i) => {
      const dq = q - i, o = !walk ? 1 : dq < 0 ? sm(-.54, -.48, dq) : 1 - sm(.44, .5, dq); /* there is always one to read */ if (S.vis !== o) { S.el.style.opacity = o; S.vis = o; S.el.classList.toggle('on', o > .5); } if (!(S.link || S.list) || !o) return;
      const st = S.fig.style; if (S.link && slim.matches) S.link.style.visibility = rest ? '' : 'hidden'; if (slim.matches || (rest && c.rest === i)) { if (st.transform) st.transform = st.visibility = st.clipPath = ''; return; }
      const x = S.p0[0] - c.e[0], y = S.p0[1] - c.e[1], uz = S.p0[2] - c.e[2], z0 = x * s + y * k, rx = x * k - y * s, zx = (S.r[0] * s + S.r[1] * k) / S.sc, xx = (S.r[0] * k - S.r[1] * s) / S.sc; if (z0 < .12 || z0 + S.fig.offsetWidth * zx < .12) { st.visibility = 'hidden'; return; }
      const n = 1 / z0, X = c.cx - S.at[0], Y = c.cy - S.at[1], F = c.f, m = [X * zx + F * xx, Y * zx, 0, zx, 0, F / S.sc, 0, 0, 0, 0, 1, 0, X * z0 + F * rx, Y * z0 - F * uz, 0, z0].map((v, j) => j === 10 ? 1 : +(v * n).toPrecision(7)); st.visibility = ''; st.transform = `matrix3d(${m})`;
      if (S.list) { const b = c.bd - S.at[0], l = (b * m[15] - m[12]) / (m[0] - b * m[3]); st.clipPath = l > 0 ? `inset(-99px -99px -99px ${l.toFixed(1)}px)` : ''; } // upright lines stay upright: the border cuts the list along one of its own upright lines, so it never lies over the text
    });
  }

  /* ---------- frame ---------- */
  function kick() { if (raf && now() - lt > 700) { cancelAnimationFrame(raf); raf = 0; } if (!raf && on) { lt = now(); raf = requestAnimationFrame(frame); } }
  function frame() {
    raf = 0; if (!on || document.hidden || !ST[0].cam) return; /* no room on this screen: only the text */ const t = now(), dt = Math.min(.05, (t - lt) / 1000 || .016); lt = t; let busy = false;
    if (walk) {
      const d = aim - q; if (Math.abs(d) > 5e-4 || Math.abs(vel) > 1e-3) { const L = LEG[clamp(Math.floor(d < 0 ? q - 1e-4 : q), 0, last - 1)], vm = Math.max(1 / L.sec, Math.abs(d) * (auto ? .6 : 1.35)); vel += (clamp(d * 7, -vm, vm) - vel) * (1 - Math.exp(-dt * 9)); q = clamp(q + vel * dt, 0, last); if (Math.abs(aim - q) < 6e-4 && Math.abs(vel) < .02) { q = aim; vel = 0; } busy = true; }
      if (Math.abs(q - Math.round(q)) > .02) { if (off) { off *= Math.exp(-dt * 7); if (Math.abs(off) < 1e-3) off = 0; } if (first) { first = false; const p = R.P[ST[0].k]; if (p && p.when) sweep(p, FAR, 500, C || ST[0].cam); } }
    }
    if (offV && !drag) { off += offV * dt; offV *= Math.exp(-dt * 4); if (Math.abs(offV) < .004) offV = 0; busy = true; }
    if (home) { off = wrap(off) * Math.exp(-dt * 6); if (Math.abs(off) < 6e-4) { off = 0; home = false; } busy = true; }
    C = camAt(q); C.yaw += off; if (measureStep(t, C)) busy = true; if (C.rest >= 0 && aim === q) arrive(C.rest, C, t); else if (walk) undim(d => d.st == null);
    const list = C.list.map(([k, w]) => ({ p: R.P[k], w })).filter(x => x.p && x.p.ready); if (list.length === 1) list[0].w = 1; else if (list[1]) list[1].inv = 1;
    if (sheets(dt)) busy = true; R.draw(list, mat(C, W, H), C.e, { now: C.f, rest: here().cam.f }, C.rest >= 0, slim.matches ? [0, C.bd] : [C.bd, 0]);
    texts(C); if (drawDims(C, t)) busy = true; hover(); back.hidden = Math.abs(wrap(off)) < .3; stage.classList.toggle('away', Math.abs(wrap(off)) > .01); if (walk) nav();
    if (dirty > 0) { dirty--; busy = true; } if (!raf && (busy || SW.length || (first && R.P[ST[0].k] && R.P[ST[0].k].when))) raf = requestAnimationFrame(frame); // kick() may have asked already
  }

  /* ---------- pointer: the beam goes where it points; two clicks measure; dragging turns the view ---------- */
  const inter = 'a,button,input,select,textarea,summary,label';
  function hover() {
    const h = mpos && !mpos[2] && C && C.rest >= 0 && !drag ? pick(mpos[0], mpos[1], C) : null; spot.style.visibility = h ? 'visible' : 'hidden'; if (!h) return;
    const [x, y] = mpos; spot.style.transform = `translate(${x}px,${y}px)`;
    if (pts.length) { pts[0].d.b = h.P; tell(pts[0].d); }
  }
  const xy = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointermove', e => {
    if (flat) return; const [x, y] = xy(e);
    if (drag) { const dx = x - drag.x, dy = y - drag.y; if (!drag.on && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; stage.classList.add('turning'); try { stage.setPointerCapture(e.pointerId); } catch (_) { } undim(d => d.live); pts = []; } if (drag.on) { const f = here().cam.f, t = now(); off = drag.off - dx / f; offV = lerp(offV, -(x - drag.lx) / f / Math.max(.008, (t - drag.lt) / 1000), .4); drag.lx = x; drag.lt = t; home = false; mpos = null; kick(); return; } }
    if (e.pointerType === 'touch') return; mpos = [x, y, e.target.closest('.wall,.hud')]; stage.classList.toggle('room', !!C && inside(x, y, C));
    const h = C && C.rest >= 0 && !mpos[2] ? pick(x, y, C) : null; if (h) { const l = lastAz == null ? h.az : lastAz, d = wrap(h.az - l), a = l + Math.min(0, d), b = l + Math.max(0, d); if (first && h.p.when) { paint(h.p, a - .035, b + .035, PTS, now()); idleAt = now() + 1000; } else if (!SW.length && h.p.when) paint(h.p, a - .004, b + .004, null, now()); lastAz = h.az; } else lastAz = null;
    kick();
  });
  stage.addEventListener('pointerleave', () => { mpos = lastAz = null; spot.style.visibility = 'hidden'; });
  stage.addEventListener('pointerdown', e => { const [x, y] = xy(e), hp = e.target.closest('.hp'); if (e.button || flat || !C || !inside(x, y, C) || (slim.matches && stage.matches('.flow')) || (!hp && (e.target.closest(inter + ',.hud,.sheet') || (e.pointerType !== 'touch' && e.target.closest('.wall'))))) return; drag = { x, y, lx: x, lt: now(), off, t: now(), hp }; offV = 0; }); /* the view can be turned from a picture too, but a press on it is a link */
  const up = e => { if (!drag) return; const g = drag; drag = null; stage.classList.remove('turning'); if (g.on && g.hp) { const no = e => { e.preventDefault(); e.stopPropagation(); }; stage.addEventListener('click', no, { capture: true, once: true }); setTimeout(() => stage.removeEventListener('click', no, true), 90); } if (!g.on && !g.hp && e.type === 'pointerup' && now() - g.t < 500) { const [x, y] = xy(e); if (Math.hypot(x - g.x, y - g.y) < 8) tap(x, y); } if (now() - g.lt > 90) offV = 0; kick(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('click', e => { if (!flat && C && e.target.closest('.hp') && !inside(...xy(e), C)) e.preventDefault(); });
  function tap(x, y) {
    const h = C && pick(x, y, C); if (!h || first) return; if (pts.length) { const a = pts[0]; undim(() => true); pts = []; if (far(a.P, h.P) < .03) return again(); dim(a.P, h.P, {}); return; }
    own = clamp(Math.round(q), 0, last); undim(() => true); pts = [{ P: h.P, d: dim(h.P, h.P.slice(), { live: true }) }];
  }
  function again() { own = -1; pts = []; undim(d => d.st == null); dimsFor(clamp(Math.round(q), 0, last)); } /* the sample dimensions come back */
  back.addEventListener('click', () => { home = true; offV = 0; kick(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.target.closest('dialog') && own >= 0) again(); });

  /* ---------- where we are ---------- */
  function nav() {
    const i = clamp(Math.round(q), 0, last); if (me) me.setAttribute('transform', `translate(${(C.e[0] * 100 + (C.e[2] > 4.2 ? +me.dataset.up : 0)).toFixed(1)} ${(-C.e[1] * 100).toFixed(1)}) rotate(${(C.yaw / RAD).toFixed(1)})`); /* on the stairs the mark goes over to the plan of the second floor */ if (i === shown) return; shown = i; own = -1; links.forEach(a => +a.dataset.go === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); ahead(i); show(ST[i], null); caption(ST[i]);
    if (nx) { const n = ST[i + 1]; nx.href = '#' + (n ? n.el.id : 'uzklausa'); if (n) nx.dataset.go = i + 1; else delete nx.dataset.go; $('b', nx).textContent = n ? n.name : 'Užklausa'; }
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a && walk && root.matches('.live')) { e.preventDefault(); go(+a.dataset.go); } });
  if (walk) {
    history.scrollRestoration = 'manual';
    const h0 = location.hash.slice(1), i0 = els.findIndex(e => e.id === h0), y0 = +sessionStorage.getItem('d24') || 0, nv = performance.getEntriesByType('navigation')[0]; let idle = 0, finger = false, dir = 1, ly = scrollY;
    const rest = () => { // stopped between two walls: finish the walk in the same direction
      if (finger || flat || TM24.hold || !SEG.length) return; const v = qOf(scrollY), f = v - Math.floor(v); if (f < 1e-4) return; const i = Math.floor(v) + (dir > 0 ? +(f > .12) : +(f >= .88)), s = SEG[i]; scrollTo({ top: Math.round(top0 + (i > v ? s.y0 + 6 : s.y1 - 6)), behavior: 'instant' }); };
    addEventListener('scroll', () => { if (flat || !SEG.length) return; const y = scrollY; dir = y > ly ? 1 : y < ly ? -1 : dir; ly = y; const a = qOf(y); if (a !== aim) { aim = a; auto = 0; } on = y < top0 + SEG[last].y1 + H + 200; if (on) kick(); clearTimeout(idle); idle = setTimeout(rest, 220); cut(); }, { passive: true });
    addEventListener('touchstart', () => { finger = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { finger = false; clearTimeout(idle); idle = setTimeout(rest, 260); }, { passive: true }));
    stage.addEventListener('focusin', e => { if (flat) return; const i = els.findIndex(w => w.contains(e.target)); if (i >= 0 && i !== Math.round(aim)) go(i); stage.scrollTop = stage.scrollLeft = 0; });
    addEventListener('pagehide', () => flat ? sessionStorage.removeItem('d24') : sessionStorage.setItem('d24', scrollY));
    TM24.start = () => { if (i0 > 0) { go(i0); history.replaceState(null, '', location.pathname + location.search); addEventListener('load', () => setTimeout(() => go(i0), 50)); } /* the browser's own jump to a wall would miss it */ else if (y0 && !h0 && nv && nv.type !== 'navigate') scrollTo({ top: y0, behavior: 'instant' }); aim = qOf(scrollY); q = aim; if (q > .5) first = false; };
  } else new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) kick(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  /* ---------- loading: first the room we stand in, then the way ahead with its pictures ---------- */
  const big = k => !ph && ST.some(s => s.k === k);
  function get(k) { const was = R.P[k], w = R.load(k, big(k)); if (!was) w.then(p => { fill(p, k === ST[0].k && first ? NONE : FAR); if (k === ST[0].k) idleAt = now() + (walk && !ph ? 500 : 150); dirty = 2; kick(); }).catch(() => { }); return w; }
  const pic = s => { if (!s.near) { s.near = true; if (s.fig && s.fig.offsetWidth) hang(s, s.b % 180 ? 0 : 1); } };
  async function ahead(i) { for (let j = i; j <= Math.min(last, i + 2); j++) { if (j > i) for (const w of ST[j].way) if (w.k) await get(w.k); await get(ST[j].k); pic(ST[j]); } }
  cv.addEventListener('webglcontextlost', () => { on = false; root.classList.remove('live'); root.classList.add('no-gl'); if (walk) walk.style.height = ''; ST.forEach(s => { s.el.style.opacity = ''; if (s.fig) s.fig.style.transform = s.fig.style.visibility = ''; s.el.classList.remove('painted'); }); }); // the calm version is always there
  layout(); if (TM24.start) TM24.start(); pic(here()); get(here().k).then(() => ahead(clamp(Math.round(q), 0, last)));
  document.fonts && document.fonts.ready.then(() => { layout(); kick(); });
  let rt = 0; const fit = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { if (flat) return; const a = Math.round(q), h = H, at = under() && part24(); layout(); if (Math.abs(H - h) > 1) { if (at) keep24(at); else if (walk && a) scrollTo({ top: yOf(a), behavior: 'instant' }); } cancelAnimationFrame(raf); lt = now(); frame(); /* at once: a resized canvas is empty */ }); }, ro = new ResizeObserver(fit); els.forEach(e => ro.observe(e)); ro.observe(stage); addEventListener('resize', fit);
  TM24.go = go; TM24.R = R; TM24.pick = (x, y) => { const h = pick(x, y, C); return h && h.P.map(v => +v.toFixed(3)).join(',') + ' r ' + h.r.toFixed(2); }; TM24.state = () => ({ raf, lt, on, q, aim, off, pts: R.pts, list: C && C.list, cam: C, ST });
  TM24.at = v => { const i = Math.floor(v), s = SEG[i], n = SEG[i + 1]; scrollTo({ top: Math.round(top0 + s.y1 + (n.y0 - s.y1) * (v - i)), behavior: 'instant' }); };
  TM24.see = v => { TM24.hold = 1; q = aim = v; vel = 0; if (first) { first = false; const p = R.P[ST[0].k]; if (p) fill(p, FAR); } dirty = 3; kick(); };
  TM24.re = () => { R.sheets.length = 0; ST = read(); layout(); ST.forEach(s => { get(s.k); pic(s); }); TM24.redo(); };
  TM24.redo = () => { const p = R.P[here().k]; fill(p, NONE); first = true; idleAt = now() + 100; undim(() => true); kick(); };
  kick();
  return {
    leave() { // gives back the number of the wall the visitor stands at, or -1 below the walk
      const i = walk && !under() ? clamp(Math.round(q), 0, last) : -1;
      ST.forEach(s => { if (s.want) show(s, null); }); flat = true; on = false; cancelAnimationFrame(raf); raf = 0; SW.length = 0; drag = mpos = lastAz = null; pts = []; own = -1; off = offV = vel = 0; undim(() => true);
      root.classList.remove('live'); if (walk) { walk.style.height = ''; history.scrollRestoration = 'auto'; }
      ST.forEach(s => { s.vis = null; s.el.style.opacity = ''; s.el.classList.remove('on', 'painted'); if (s.fig) { s.fig.style.transform = s.fig.style.visibility = ''; s.fig.style.removeProperty('--cut'); } if (s.link) s.link.style.visibility = ''; }); return i;
    },
    enter(i, keep) {
      flat = false; on = true; root.classList.add('live'); shown = -1; measureStep.v = null; layout(); if (walk) history.scrollRestoration = 'manual'; if (i >= 0) scrollTo({ top: i ? yOf(i) : 0, behavior: 'instant' }); else keep(); if (walk) { aim = q = qOf(scrollY); if (q > .5) first = false; cut(); } dirty = 3; lt = now(); kick();
    }
  };
}

/* ---------- a phone held sideways is too low for the room: it shows the calm version, and the room again when it is turned upright; the visitor stays at the same place ---------- */
(function () {
  const root = document.documentElement, LOW = matchMedia('(min-width:560px) and (max-height:480px)'), still = matchMedia('(prefers-reduced-motion:reduce)'), walls = [...document.querySelectorAll('.walk .wall')], live = () => root.classList.contains('live');
  let room = live() ? stage24() : null, seen = null, w = innerWidth;
  const note = () => { if (!live() && innerWidth === w) seen = part24(true); }; // sideways: which part is being read
  const turn = () => {
    if (still.matches || root.classList.contains('no-gl') || live() === !LOW.matches) return;
    const f = document.activeElement; if (f && f.matches('input,textarea,select')) { f.addEventListener('blur', () => setTimeout(turn, 60), { once: true }); return; } // the keyboard of a tablet makes the window low too
    if (live()) { const at = part24(), i = room ? room.leave() : -1; root.classList.remove('live'); if (i > 0) walls[i].scrollIntoView({ behavior: 'instant' }); else if (!i) scrollTo({ top: 0, behavior: 'instant' }); else keep24(at); }
    else { const at = seen, i = at ? walls.indexOf(at[0]) : walls.length ? 0 : -1; root.classList.add('live'); room = room || stage24(); if (room) room.enter(i, () => keep24(at)); else keep24(at); }
    w = innerWidth; note();
  };
  LOW.addEventListener('change', turn); addEventListener('scroll', note, { passive: true }); addEventListener('resize', () => requestAnimationFrame(() => { w = innerWidth; note(); })); note();
})();

document.addEventListener('click', e => { const m = document.querySelector('.mn[open]'); if (m && (!m.contains(e.target) || e.target.closest('.mn a'))) m.open = false; });
