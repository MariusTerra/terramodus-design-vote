/* Terra Modus: small point-cloud engine, WebGL2, no libraries.
   Point = 12 bytes: x, y, z, extra (uint16) + r, g, b, a (uint8). Depth edges are shaded in a second pass, so a sparse cloud reads as a solid object. */
(function (W) {
  'use strict';
  const M = W.M4 = {
    id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    ortho(h, asp, n, f) { const y = 2 / h; return new Float32Array([y / asp, 0, 0, 0, 0, y, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]); },
    look(e, a, u) {
      let zx = e[0] - a[0], zy = e[1] - a[1], zz = e[2] - a[2], l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
      u = u || [0, 0, 1];
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
    },
    rigid(ang, tx, ty, tz) { const c = Math.cos(ang), s = Math.sin(ang); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, tx, ty, tz, 1]); },
    pt(m, p) { const x = p[0], y = p[1], z = p[2]; return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; }
  };
  const VS = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in uvec4 q;layout(location=1) in vec4 c;
uniform mat4 uM,uV,uP;uniform vec3 uO,uS;uniform vec4 uPt;uniform vec4 uCut[3];uniform float uCutW,uKeep,uT,uPersp;uniform vec3 uCutC,uTint;uniform vec4 uFog;uniform float uTintK;uniform vec4 uA,uB;
out vec3 vC;out float vK;flat out float vR;
float hash(float n){return fract(sin(n*.0137+3.1)*43758.5453);}
//HEAD
void main(){
vec3 p=uO+vec3(q.xyz)*uS;vec3 col=c.rgb;float size=uPt.x,keep=uKeep;vK=1.;vR=1.;
float id=float(gl_VertexID%1000003);
//POS
vec4 w=uM*vec4(p,1.);
for(int i=0;i<3;i++){float d=dot(uCut[i].xyz,w.xyz)+uCut[i].w;if(d>0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
if(uCutW>0.&&d>-uCutW&&dot(uCut[i].xyz,uCut[i].xyz)>.5){col=mix(col,uCutC,smoothstep(-uCutW,-uCutW*.55,d));size*=1.15;}}
if(hash(id)>keep){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
vec4 v=uV*w;gl_Position=uP*v;float z=uPersp>.5?-v.z:1.;
gl_PointSize=clamp(size*uPt.y/max(z,.001),uPt.z,uPt.w);
if(uPersp>.5&&z<uFog.z*0.+.02){gl_Position=vec4(2.,2.,2.,1.);}
col=mix(col,uTint,uTintK);
vK=1.-smoothstep(uFog.x,uFog.y,z);
//COL
vC=col;}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vC;in float vK;flat in float vR;uniform vec3 uFogC;uniform float uSq;out vec4 o;
void main(){vec2 d=gl_PointCoord-.5;if(uSq<.5&&dot(d,d)>.25)discard;o=vec4(mix(uFogC,vC,vK),vK);}`;
  const QV = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
  const PF = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 uv;uniform sampler2D uC,uD;uniform vec2 uPx,uNF;uniform float uE,uRad,uPersp,uLine,uHole;uniform vec3 uBg,uInk;out vec4 o;
float ln(float z){return uPersp>.5?uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)):uNF.x+z*(uNF.y-uNF.x);}
const vec2 K[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.71,.71),vec2(-.71,.71),vec2(.71,-.71),vec2(-.71,-.71));
void main(){
float z=texture(uD,uv).r;vec4 c=texture(uC,uv);
if(uHole>.5){float n=0.,m=z;vec4 s=vec4(0.);float l0=z>=1.?1e9:ln(z);for(int i=0;i<8;i++){vec2 u=uv+K[i]*uPx*1.42;float d=texture(uD,u).r;if(d<1.&&ln(d)<l0*.97-.05){n+=1.;s+=texture(uC,u);m=min(m,d);}}if(n>4.5){c=s/n;z=m;}}
bool bg=z>=1.;float a=bg?0.:c.a;float l=bg?0.:log2(ln(z));float s=0.,e=0.;
for(int i=0;i<8;i++){float d=texture(uD,uv+K[i]*uPx*uRad).r;if(d>=1.){e+=bg?0.:1.;continue;}float m=log2(ln(d));if(bg){e+=1.;continue;}s+=max(0.,l-m);e+=step(.02,abs(l-m));}
float sh=bg?1.:exp(-s*.125*300.*uE*.1);
vec3 col=mix(uBg,c.rgb,a);col=mix(col*mix(1.,sh,a),mix(uBg,uInk,bg?0.:clamp(e*.34,0.,1.)*a),uLine);
o=vec4(col,1.);}`;

  W.TM3D = function (cv, opt) {
    opt = Object.assign({ dpr: 2, edl: 1, rad: 1.4, bg: [1, 1, 1], ink: [.05, .06, .08], keepBuffer: false }, opt || {});
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: opt.keepBuffer });
    if (!gl) return null;
    const blank = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(opt.bg[0], opt.bg[1], opt.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); }; blank(); /* an opaque canvas is black until something is drawn */
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + '\n' + s.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n')); return o; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    const shader = x => prog(VS.replace('//HEAD', (x && x.head) || '').replace('//POS', (x && x.pos) || '').replace('//COL', (x && x.col) || ''), (x && x.fs) || FS);
    const P0 = shader(), Q = prog(QV, opt.post || PF), empty = gl.createVertexArray();
    let fb, tc, td, w = 0, h = 0, dpr = 1;
    function size(force) {
      dpr = Math.min(W.devicePixelRatio || 1, opt.dpr); const cw = Math.max(2, Math.round((opt.w || cv.clientWidth) * (opt.w ? 1 : dpr))), ch = Math.max(2, Math.round((opt.h || cv.clientHeight) * (opt.h ? 1 : dpr)));
      if (!force && cw === w && ch === h) return; w = cw; h = ch; cv.width = w; cv.height = h; blank();
      if (fb) { gl.deleteFramebuffer(fb); gl.deleteTexture(tc); gl.deleteTexture(td); }
      const tx = (i, f, t) => { const o = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.texStorage2D(gl.TEXTURE_2D, 1, i, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return o; };
      tc = tx(gl.RGBA8); td = tx(gl.DEPTH_COMPONENT24); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tc, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, td, 0);
    }
    function Cloud(o, s) { this.o = o; this.s = s; this.parts = []; this.n = 0; }
    Cloud.prototype.add = function (buf, n) {
      const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8); gl.bindVertexArray(null);
      this.parts.push({ va, b, n }); this.n += n; return this;
    };
    Cloud.prototype.free = function () { this.parts.forEach(p => { gl.deleteVertexArray(p.va); gl.deleteBuffer(p.b); }); this.parts = []; this.n = 0; };
    const I = M.id(), Z3 = [0, 0, 0], bad = [0, 0, 0, 0];
    const E = {
      gl, opt, shader, prog, cloud: (o, s) => new Cloud(o, s), size, M,
      get w() { return w; }, get h() { return h; }, get dpr() { return dpr; },
      cam(c) { /* {eye,at,up,fov(deg, vertical)|ortho(height m),near,far} */
        const near = c.near || .2, far = c.far || 1500, asp = w / h, V = M.look(c.eye, c.at, c.up), per = !c.ortho, fy = (c.fov || 45) * Math.PI / 180;
        let P = per ? M.persp(fy, asp, near, far) : M.ortho(c.ortho, asp, near, far);
        if (c.shift) { P = new Float32Array(P); if (per) { P[8] -= c.shift[0]; P[9] -= c.shift[1]; } else { P[12] += c.shift[0]; P[13] += c.shift[1]; } }
        return { V, P, near, far, per, foc: per ? h / 2 / Math.tan(fy / 2) : h / c.ortho, VP: M.mul(P, V), eye: c.eye };
      },
      project(cam, p) { const q = M.pt(cam.VP, p); return q[3] <= 0 && cam.per ? null : { x: (q[0] / q[3] * .5 + .5) * w / dpr, y: (.5 - q[1] / q[3] * .5) * h / dpr, z: q[3] }; },
      begin(bg) { size(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (bg) opt.bg = bg; },
      clearDepth() { gl.clear(gl.DEPTH_BUFFER_BIT); },
      points(cl, cam, u) {
        u = u || {}; const p = u.sh || P0, k = p.u; gl.useProgram(p.p);
        gl.uniformMatrix4fv(k.uM, false, u.model || I); gl.uniformMatrix4fv(k.uV, false, cam.V); gl.uniformMatrix4fv(k.uP, false, cam.P); gl.uniform3fv(k.uO, cl.o); gl.uniform3fv(k.uS, cl.s);
        gl.uniform4f(k.uPt, u.size || .1, cam.foc, (u.min || 1) * dpr, (u.max || 40) * dpr); gl.uniform1f(k.uPersp, cam.per ? 1 : 0); gl.uniform1f(k.uKeep, u.keep == null ? 2 : u.keep); gl.uniform1f(k.uCutW, u.cutW || 0);
        const cu = new Float32Array(12); (u.cut || []).forEach((c, i) => cu.set(c, i * 4)); gl.uniform4fv(k.uCut, cu); gl.uniform3fv(k.uCutC, u.cutC || Z3); gl.uniform3fv(k.uTint, u.tint || Z3); gl.uniform1f(k.uTintK, u.tintK || 0);
        gl.uniform4f(k.uFog, u.fog ? u.fog[0] : 1e8, u.fog ? u.fog[1] : 2e8, 0, 0); gl.uniform3fv(k.uFogC, opt.bg); gl.uniform1f(k.uSq, u.square ? 1 : 0);
        if (k.uT) gl.uniform1f(k.uT, u.t || 0); if (k.uA) gl.uniform4fv(k.uA, u.a || bad); if (k.uB) gl.uniform4fv(k.uB, u.b || bad);
        if (u.set) u.set(k, gl);
        let left = u.n || 1e12; for (const q of cl.parts) { if (left <= 0) break; gl.bindVertexArray(q.va); gl.drawArrays(gl.POINTS, 0, Math.min(q.n, left)); left -= q.n; } gl.bindVertexArray(null);
      },
      end(cam, u) {
        u = u || {}; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.p); const k = Q.u;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tc); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, td); gl.uniform1i(k.uC, 0); gl.uniform1i(k.uD, 1);
        gl.uniform2f(k.uPx, 1 / w, 1 / h); gl.uniform2f(k.uNF, cam.near, cam.far); gl.uniform1f(k.uE, u.edl == null ? opt.edl : u.edl); gl.uniform1f(k.uRad, (u.rad || opt.rad) * dpr); gl.uniform1f(k.uPersp, cam.per ? 1 : 0);
        gl.uniform1f(k.uLine, u.line || 0); gl.uniform1f(k.uHole, u.hole ? 1 : 0); gl.uniform3fv(k.uBg, u.bg || opt.bg); gl.uniform3fv(k.uInk, u.ink || opt.ink); if (u.set) u.set(k, gl);
        gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
      }
    };
    size(true); return E;
  };

  /* .tmc file: gzip of [u32 n][f32 min x3][f32 step x3] and byte planes of deltas along a space-filling curve */
  W.TMC = {
    async get(url, onp) {
      const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
      const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return W.TMC.dec(b);
    },
    dec(b) {
      const d = new DataView(b), n = d.getUint32(0, true), o = [4, 8, 12].map(i => d.getFloat32(i, true)), s = [16, 20, 24].map(i => d.getFloat32(i, true)), B = new Uint8Array(b, 28), out = new ArrayBuffer(n * 12), q = new Uint16Array(out), c = new Uint8Array(out);
      for (let a = 0; a < 3; a++) { let v = 0; const H = a * 2 * n, L = H + n; for (let i = 0; i < n; i++) { const z = B[H + i] << 8 | B[L + i]; v = v + ((z >>> 1) ^ -(z & 1)) & 65535; q[i * 6 + a] = v; } }
      let p = 6 * n; for (let a = 0; a < 3; a++, p += n) for (let i = 0; i < n; i++) c[i * 12 + 8 + a] = B[p + i];
      if (B.length >= p + n) for (let i = 0; i < n; i++) q[i * 6 + 3] = B[p + i] * 257;
      for (let i = 0; i < n; i++) c[i * 12 + 11] = 255;
      return { n, o, s, data: out };
    }
  };
})(window);
