/* 38 Aukštai: the scanned building taken apart floor by floor, exact isometric view.
   A view (V) says how high every storey is lifted, which are lit and how they are coloured; scrolling goes from view to view like a lift.
   Storeys: 0 basement, 1 first floor, 2 second floor, 3 attic with the timber of the roof, 4 roof with tower and dome, 5 street (another scan), 6 the yard of the building.
   Metres everywhere: u along the main facade, v into the building, h above the floor of the first storey (that floor lies at .10, so a height mark is h − .10).
   The surfaces are small tiles of 20, 10 and 5 cm, each lying in its wall; the walls are solid bodies made from the plan, so where a storey is cut they are filled, as on a drawing.
   The attic is shown by the points of the scan and by the model of its timber, every beam fitted to those points: sp says which share of the picture is points. */
(() => {
  'use strict';
  const $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)], body = document.body, st = $('.st'), lab = $('.lab'), HM = body.classList.contains('k-home'), CT = body.classList.contains('k-cat');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const D = '../duom/d38/', N = 7, SE = 1 / Math.sqrt(3), CE = Math.sqrt(2 / 3), PH = matchMedia('(max-width:899px),(max-width:1100px) and (max-aspect-ratio:1/1)');
  /* files keep every storey in its own ten metres of height: h = z − 10·storey + H0; walls stand on FL and are cut at TOP */
  const H0 = [-3.2, -1.6, 3.6, 7.4, 7.4], FL = [-2.9, .03, 4.3, 8.26], TOP = [-.72, 3.88, 7.8, 99, 99], HEAD = [-1.72, 3.08, 7.36];
  const HOUSE = [[-14.65, 7.3], [-12.7, .3], [-8.4, -.6], [5.9, -1.71], [8.87, -1.71], [9.54, -.93], [10.1, 5], [10, 12.2], [7.8, 16], [2.2, 15.9], [-14.6, 15.6]], ATTIC = HOUSE.filter(p => p[1] < 16), CELLAR = [[1.85, -.3], [5.6, -1.36], [9.3, -1.36], [9.3, 11.1], [2.6, 11.1], [1.85, 5.5]], YARD = [[-12.3, -4.6], [10.9, -4.6], [13.9, -2.1], [13.9, 12], [7.3, 20], [-11.3, 20], [-17.5, 15.5], [-17.5, 1.7]];
  const ST0 = [-24.5, 9.5, -1.5, 19.5], ST1 = [-15.2, 9.5, -1, 16.4], rect = b => [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]], RIM = [7.35, .49, 2.39, 11.5]; /* the street: whole and cut to the size of the building; the edge of the dome */
  const BOX = [[CELLAR, -2.8, -.72], [HOUSE, -1.1, 3.88], [HOUSE, 3.88, 7.8], [ATTIC, 7.85, 11.2], [HOUSE, 7.9, 12.6], [rect(ST0), -1, 5.4], [YARD, -2.1, -.6]];

  /* ---- shaders ---- */
  const RAMP = 'vec3 tmRamp(float t){t=clamp(t,0.,1.);return mix(mix(vec3(.106,.161,.408),vec3(.247,.678,.886),smoothstep(.06,.5,t)),vec3(0.,.859,.71),smoothstep(.5,.86,t));}uniform vec2 uHr;float hr(float h){return(h-uHr.x)/uHr.y;}vec3 tmDeep(float t,float s){vec3 c=tmRamp(t);return mix(c,vec3(.33,.45,.76),(1.-smoothstep(.0,.42,t))*s);}';
  const HIDE = '{gl_Position=vec4(2.);gl_PointSize=0.;return;}';
  const SH = {
    head: RAMP + 'uniform vec4 uL[7],uK[7];uniform float uH[5];uniform vec3 uN[64];uniform vec4 uBx,uX;uniform vec3 uSp;uniform vec2 uPk;flat out vec4 vM;flat out vec4 vQ;flat out vec4 vD;flat out vec2 vS;' +
      'vec3 dec(vec3 c){c*=255.;float Y=c.r,a=(floor(c.g/8.+.01)*8.-128.)/.9,b=(floor(c.b/8.+.01)*8.-128.)/.9,R=Y+a,B=Y+b;return clamp(vec3(R,(Y-.3*R-.11*B)/.59,B)/255.,0.,1.);}' +
      'float q0(float k,vec3 p){return k>8.5&&k<9.5?(dot(uSp.xy,p.xy)<uSp.z?11.:3.):k;}bool nogl(float k){return k>2.5&&k<4.5||k>8.5;}' +
      /* the building: 1 height, 2 true colours, 3 model, 4 plan, 7 and 8 model with deviations of floor and wall, 9 half points half model, 11 points by height, 12 true colours outside and pale rooms, 22 only the equipment is coloured. pt: 0 outside, 1 inside, 2 glass, 3 timber or equipment */
      'vec3 look(float k,float pt,vec3 n,vec3 w,vec3 c,float l){float sd=.80*n.x*n.x+.94*n.y*n.y+n.z*n.z;k=q0(k,w);' +
      'if(k<1.5)return tmDeep(hr(w.z),n.z*n.z*.72+n.y*n.y*.42+.12)*mix(1.,.55+l*.72,pt==2.?.9:pt==1.?.16:.5)*mix(1.,sd,.8);if(k>10.5&&k<11.5){vec3 a=tmRamp(hr(w.z))*mix(1.,sd,.6);return n.z>.9&&w.z>8.2&&w.z<8.62?mix(a,vec3(1.),.55):a;}' +
      'if(k<2.5)return pt==1.||pt==3.?vec3(clamp(.76+(l-.745)*2.2,.10,1.))*vec3(.985,1.,1.02)*mix(1.,sd,.45):pow(c,vec3(.80))*1.05*mix(1.,sd,.5);' +
      'if(k<12.5&&k>11.5)return pt==1.||pt==3.?vec3(.955,.96,.965)*mix(.74+.32*l,1.,.35)*mix(1.,sd,.8):pow(c,vec3(.80))*1.05*mix(1.,sd,.5);if(k>21.5)return pt==3.?vec3(.247,.678,.886)*(.66+.42*sd):vec3(.965,.972,.98)*sd;' +
      'return(pt==2.?vec3(.80,.86,.92):vec3(.975,.982,.99)*mix(1.,.72+.36*l,pt==0.?.5:.25))*sd;}' +
      /* the street: 2 true colours, 6 kinds of surface, 20+n only kind n */
      'vec3 look5(float k,float cs,float fl,vec3 c,float l){if(k<2.5)return pow(c,vec3(.82))*1.06;vec3 a=(cs<.5?vec3(.90,.92,.94):cs<1.5?vec3(.16,.24,.52):cs<2.5?vec3(.247,.678,.886):cs<3.5?vec3(0.,.859,.71):cs<4.5?vec3(.05,.56,.50):vec3(.106,.161,.408))*(cs>.5&&cs<1.5?.75+.9*l:.75+.45*l);return k>19.5?(abs(cs-k+20.)<.5?a:vec3(.945,.955,.965)*(fl>.5?1.:.93)):a;}',
    pos: 'int e8=int(float(q.w)/257.+.5),f=5;float part=0.,dv=0.,hs=uX.w*.5,cs=0.,fa=1.;bool sq=false;vec3 nw=vec3(0.),w0=p;' +
      'if(uX.x>1.5&&uX.x<2.5){int a=e8&7;cs=float(e8>>3);nw=a<1?vec3(0.):a<2?vec3(1.,0.,0.):a<3?vec3(0.,1.,0.):vec3(0.,0.,1.);if(p.x<uBx.x||p.x>uBx.y||p.y<uBx.z||p.y>uBx.w)' + HIDE + '}' +
      'else{f=int(p.z*.1);p.z+=uH[f]-10.*float(f);w0=p;int i=uX.x<.5?e8&63:int(c.r*255.+.5);nw=uN[i];sq=i<5;fa=sq?1.03:1.32;if(uX.x<.5){int g=e8>>6;hs=.5*max(uX.w,g<1?.2:g<2?.1:.05);part=mod(floor(c.g*255.+.5),8.);}else{dv=(float(e8)-128.)*.5;part=8.;}}' +
      'vec4 L=uL[f],K=uK[f];float vis=L.y,ka=q0(K.x,w0),kb=q0(K.y,w0),pt=K.z<.5?(abs(ka-11.)<.5?1.:0.):(abs(kb-11.)<.5?1.:0.);if(f==3&&pt<.5)vis=0.;if(part>7.5){float d=uX.x<1.5?7.:8.;vis=(abs(K.x-d)<.5?1.-K.z:0.)+(abs(K.y-d)<.5?K.z:0.);}' +
      'if(vis<.01||hash(id+.7)>vis*1.02||((part==1.||part==3.)&&K.w<.5)||(part==2.&&K.w>.5&&nogl(K.z<.5?ka:kb))||p.z-hs*sqrt(max(0.,1.-nw.z*nw.z))>L.w)' + HIDE +
      'vM=vec4(0.);vQ=vec4(0.);vD=vec4(0.,0.,-1.,-1.);vS=vec2(0.);p.z+=L.x;if(pt>.5){float q=hs*uPt.y/uPk.y*(f==3?1.1:.68);if(q<1.){if(hash(id+.31)>q*q*uPk.x)' + HIDE + 'vS=vec2(1.,0.);}else vS=vec2(min(floor(q+.5),12.),hash(id+.9)*97.+1.);}' +
      'if(dot(nw,nw)>.5){hs=max(hs*fa,.72/uPt.y);vec3 a1=normalize(abs(nw.z)>.96?cross(vec3(0.,1.,0.),nw):cross(vec3(0.,0.,1.),nw)),b1=cross(nw,a1),av=(uV*vec4(a1,0.)).xyz*hs,bv=(uV*vec4(b1,0.)).xyz*hs;float dt=av.x*bv.y-av.y*bv.x;if(abs(dt)<hs*hs*.06)' + HIDE +
      'vM=vec4(bv.y,-av.y,-bv.x,av.x)/dt;vQ=vec4(av.z,bv.z,a1.z*hs,b1.z*hs);vD.z=w0.z-L.w;vD.w=sq?1.:0.;size=2.*max(abs(av.x)+abs(bv.x),abs(av.y)+abs(bv.y))+1./uPt.y;}',
    col: 'vec3 cc=uX.x<.5?dec(c.rgb):c.rgb,a;float l=dot(cc,vec3(.3,.59,.11));if(part>7.5){float t=clamp(dv/30.,-1.,1.);a=mix(vec3(.955,.965,.975),t<0.?vec3(.16,.50,.86):vec3(0.,.78,.64),smoothstep(0.,.95,abs(t)));}' +
      'else if(f==5)a=mix(look5(K.x,cs,nw.z,cc,l),look5(K.y,cs,nw.z,cc,l),K.z);else{a=look(K.x,part,nw,w0,cc,l);if(K.z>.001)a=mix(a,look(K.y,part,nw,w0,cc,l),K.z);}' +
      'float sd=.80*nw.x*nw.x+.94*nw.y*nw.y+nw.z*nw.z;if(sd<.5)sd=.96;col=mix(vec3(.975,.98,.985)*mix(1.,sd,.75),a,L.z);vK=pt>.5?-.3:L.z*(part==1.?.62:1.);vD.x=gl_PointSize/uPt.y;vD.y=v.z+(part>7.5?.05:0.);',
    /* every point is a tile lying in its wall or floor, with exact depth: walls become smooth, edges straight, and lines appear only where something really ends */
    fs: '#version 300 es\nprecision highp float;in vec3 vC;in float vK;flat in float vR;flat in vec4 vM;flat in vec4 vQ;flat in vec4 vD;flat in vec2 vS;uniform mat4 uP;uniform vec2 uPk;uniform float uDp;out vec4 o;void main(){vec2 e=gl_PointCoord-.5;e.y=-e.y;float z=vD.y;' +
      'if(vD.w<-.5){if(dot(e,e)>.25)discard;}else{vec2 s=mat2(vM.xy,vM.zw)*(e*vD.x);if(vD.w>.5?max(abs(s.x),abs(s.y))>1.:dot(s,s)>1.)discard;if(vD.z+dot(vQ.zw,s)>0.)discard;z+=dot(vQ.xy,s);if(vS.x>.5){vec2 q=clamp((s*.5+.5)*vS.x,vec2(0.),vec2(vS.x-.01)),c=floor(q),r=vS.y<.5?vec2(.5):fract(sin(vec2(dot(c,vec2(12.99,78.2)),dot(c,vec2(39.3,11.1)))+vS.y)*4375.5);if(vS.y>.5&&fract(r.x*7.3+r.y*3.1)>uPk.x)discard;vec2 d=inverse(mat2(vM.xy,vM.zw))*((c+.18+r*.64)/vS.x*2.-1.-s);if(dot(d,d)>uDp*uDp)discard;}}o=vec4(vC,.3+.7*vK);gl_FragDepth=clamp((uP[2][2]*z+uP[3][2])*.5+.5,0.,1.);}'
  };
  const QV = '#version 300 es\nout vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
  const LN = 'uniform vec2 uNF,uPx;float ln(float z){return uNF.x+z*(uNF.y-uNF.x);}const vec2 K[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.71,.71),vec2(-.71,-.71),vec2(.71,-.71),vec2(-.71,.71));';
  /* closes the gaps between points; then lines where the depth breaks: navy on what is lit, grey on the rest */
  const FILL = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D uC,uD;uniform float uHole,uTh;out vec4 o;' + LN +
    'void main(){float z=texture(uD,uv).r,l=z>=1.?1e9:ln(z),n=0.,m=1.;vec4 s=vec4(0.);for(int i=0;i<8;i++){vec2 q=uv+K[i]*uPx*uHole;float d=texture(uD,q).r;if(d<1.&&ln(d)<l-uTh){n+=1.;s+=texture(uC,q);m=min(m,d);}}if(n>4.5){o=s/n;gl_FragDepth=m;}else{o=texture(uC,uv);gl_FragDepth=z;}}';
  const POST = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D uC,uD;uniform float uRad,uTh,uE,uPersp;uniform vec3 uBg;out vec4 o;' + LN +
    'void main(){float d0=texture(uD,uv).r;vec4 c=texture(uC,uv);if(d0>=1.){o=vec4(uBg,1.);return;}if(c.a<.2){o=vec4(c.rgb,1.);return;}float z=ln(d0),e=0.,s=0.,rim=0.;' +
    'for(int i=0;i<8;i+=2){vec2 k=K[i]*uPx*uRad;float a=texture(uD,uv+k).r,b=texture(uD,uv-k).r;if(a>=1.||b>=1.){rim=1.;continue;}if(texture(uC,uv+k).a<.2||texture(uC,uv-k).a<.2)continue;a=ln(a);b=ln(b);float q=(a+b)*.5-z;e=max(e,smoothstep(uTh*.45,uTh,abs(q))*(q>0.?1.:.55));if(max(a,b)-z>1.6)rim=1.;' +
    'if(texture(uC,uv+k*4.).a<.2||texture(uC,uv-k*4.).a<.2)continue;float a2=texture(uD,uv+k*4.).r,b2=texture(uD,uv-k*4.).r;if(a2<1.&&b2<1.){float q2=z-(ln(a2)+ln(b2))*.5;s+=clamp(q2,0.,.8)*(1.-smoothstep(1.,2.2,q2));}}' +
    'float li=clamp((c.a-.3)/.7,0.,1.);vec3 ink=mix(vec3(.64,.66,.67),vec3(.106,.161,.408),li);vec3 k=c.rgb*exp(-s*mix(.10,uE,li));k=mix(k,ink,max(e*mix(1.,.62,li),rim*mix(1.,.9,li)));o=vec4(k,1.);}';
  /* solid parts: walls, plates, timber, the block of ground. a = u, v, share of the height between uZ.x and uZ.y, shade; uSp: an upright plane that cuts the timber, uTop: the height where bodies are cut; the cut is navy. uA below zero: a white body without lines that only hides what lies behind the points */
  const MV = '#version 300 es\nprecision highp float;layout(location=0) in vec4 a;uniform mat4 uV,uP;uniform vec3 uZ;out vec3 vT;out vec2 vP;void main(){float h=mix(uZ.x,uZ.y,a.z);vP=a.xy;vT=vec3(h,abs(a.w),a.w<0.?1.:0.);gl_Position=uP*(uV*vec4(a.xy,h+uZ.z,1.));}';
  const MF = '#version 300 es\nprecision highp float;in vec3 vT;in vec2 vP;uniform vec3 uC,uO;uniform vec4 uSp;uniform float uLit,uR,uA,uTop;out vec4 o;' + RAMP + 'void main(){if(vT.x>uTop||uSp.w>.5&&dot(uSp.xy,vP)<uSp.z)discard;if(uA<-.5){o=vec4(1.,1.,1.,.1);return;}vec3 c=mix(mix(uC,uO,step(.5,vT.z)),tmDeep(hr(vT.x),(vT.y-.78)*2.6)*1.01,uR)*vT.y;if(uSp.w>.5&&!gl_FrontFacing)c=vec3(.106,.161,.408);o=vec4(mix(vec3(.975,.98,.985)*mix(1.,vT.y,.75),c,uLit),.3+.7*uA);}';
  /* the yard: heights from the scan, colours from the drone, contour lines every 10 cm; laid flat (uZ.z = 0) it carries the orthophoto with the roof */
  const YV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 a;uniform mat4 uV,uP;uniform vec3 uZ;uniform vec4 uT;out vec3 vW;out vec2 vT;void main(){vW=a;vT=(a.xy-uT.xy)*uT.zw;gl_Position=uP*(uV*vec4(a.xy,uZ.y+(a.z-uZ.y)*uZ.z+uZ.x,1.));}';
  const YF = '#version 300 es\nprecision highp float;in vec3 vW;in vec2 vT;uniform sampler2D uS,uS2;uniform vec3 uO[8];uniform vec2 uKy;uniform float uLit,uEx;out vec4 o;' + RAMP + 'void main(){for(int i=0;i<8;i++)if(dot(uO[i].xy,vW.xy)>uO[i].z)discard;vec3 t=mix(texture(uS,vT).rgb,texture(uS2,vT).rgb,uKy.y);' +
    'float g=vW.z*10.,d=abs(fract(g+.5)-.5)/max(fwidth(g),1e-4);vec3 q=vW,n=normalize(cross(dFdx(vec3(q.xy,q.z*uEx)),dFdy(vec3(q.xy,q.z*uEx))));vec3 r=tmRamp(.04+(vW.z+1.15)/.68*.86)*(.72+.30*abs(dot(n,vec3(-.35,-.2,.91))));r=mix(vec3(1.),r,smoothstep(.7,1.7,d));o=vec4(mix(vec3(.985),mix(t,r,uKy.x),uLit),.3+.7*uLit);}';

  let G = null, sh, pf = null, pm, py, MS = null, YD = null, NB = null;
  const LOW = matchMedia('(max-height:479px) and (max-width:999px)'); /* a phone held sideways: still pictures, the text needs the height */
  let live = !TM.calm && !!st && getComputedStyle(st.parentNode).display !== 'none' && !!window.TM3D && (() => { try { G = TM3D($('canvas', st), { dpr: 2, bg: [1, 1, 1], post: POST }); return !!G; } catch (e) { console.error(e); return false; } })();
  const can = live, mode = () => { live = can && !E0.bad && !LOW.matches; body.classList.toggle('live', live); body.classList.toggle('flat', !live); }, E0 = {}; mode();

  /* ---- data ---- w: 0 building, 1 deviations of the floor, 2 street, 3 deviations of the facades; ph: how many files a phone loads; s: size of a tile when only so many files are there */
  const CL = { a: { f: ['a0', 'a1', 'a2'], ph: 2, s: [.2, .12, .05], lv: [], w: 0 }, t: { f: ['t0', 't1'], ph: 1, s: [.095, .05], lv: [], w: 0 }, g: { f: ['g0', 'g1', 'g2'], ph: 2, s: [.46, .25, .17], lv: [], w: 2, o: [-687.9, 771.5, -19.585] }, f: { f: ['f0'], ph: 1, s: [.1], lv: [], w: 1 }, v: { f: ['v0'], ph: 1, s: [.12], lv: [], w: 3 } };
  function load(id) { const c = CL[id]; if (c.ask) return; c.ask = 1; const max = TM.slow ? 1 : PH.matches ? c.ph : c.f.length; let i = 0; const step = () => { if (i >= max) return; const j = i++; TMC.get(D + c.f[j] + '.bin').then(r => { c.lv[j] = G.cloud(c.o ? r.o.map((v, q) => (q < 2 ? -v : v) + c.o[q]) : r.o, c.o ? r.s.map((v, q) => q < 2 ? -v : v) : r.s).add(r.data, r.n); idle(); step(); }).catch(() => { if (!j) { c.ask = 0; c.bad = (c.bad || 0) + 1; if (c.bad < 3) setTimeout(() => load(id), 1200); else if (id === 'a') plain(); } }); }; step(); }
  const unzip = u => fetch(D + u).then(r => { if (!r.ok) throw new Error(u); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))); });
  function plain() { E0.bad = 1; body.classList.remove('drawn'); mode(); }

  /* ---- views ----
     l lift of every storey ('lv' = one above another, wide apart), p there or not, t lit or grey, k kind of colouring, f storeys that fill the picture, cut {storey: height where it is cut}, ar the part of the picture that is free (function: x0, y0, x1, y1 in pixels)
     alt: other ways to show the same storey, with the services they belong to; lg legend, lb labels, dm measured lines: beside an upright thing (o where it stands, z from and to, w its neighbour: the line stands on the other side) or along a wall (a to b, n outwards, az the turns in which the wall is seen) */
  const num = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d).replace('.', ','), one = i => [0, 1, 2, 3, 4, 5, 6].map(j => +(j === i)), ALL = [1, 1, 1, 1, 1, 1, 1], M = 3, W = 9, kinds1 = (i, k) => [M, M, M, W, M, 6, 5].map((v, j) => j === i ? k : v); /* W: the attic, points and timber */
  const FN = ['S', '3', '2', '1', '0', '-1'], ORD = [4, 3, 2, 1, 5, 0], ST = n => ORD[FN.indexOf(n)], NM = s => FN[ORD.indexOf(s)];
  const POSN = [-2, 0, 1, 2, 3, -1, 0], spread = () => POSN.map(q => q * (PH.matches ? 38 : 24)), STACK = [1, 1, 1, 1, 1, 1, 0], HR = [-2.8, 16.1], WH = [1, 1, 1, 1, 1, 0, 1];
  const KINDS = [['Važiuojamoji dalis', '#29407F'], ['Šaligatvis', '#3FADE2'], ['Veja', '#00DBB5'], ['Medžiai', '#0E8F80'], ['Stulpai ir ženklai', '#1B2968']];
  const LG = { h: ['Aukštis nuo pirmo aukšto grindų', '−2,8', '+13,3 m'], r: ['Kiemo aukštis pirmo aukšto grindų atžvilgiu', '−1,2', '−0,6 m'], w: ['Nuokrypis nuo vertikalios plokštumos', '−30', '+30 mm'], f: ['Nuokrypis nuo bendro grindų lygio', '−30', '+30 mm'], p: ['Aukštis nuo pirmo aukšto grindų', '+8,2', '+11,2 m'] };
  const ROOMS = [[-10.84, 11.07, '41,9'], [-1.23, 12.1, '35,0'], [6.86, 8.9, '20,9'], [-5.83, 3.53, '18,0'], [-.36, 1.9, '16,7'], [-5.89, 9.3, '16,2'], [3.83, 13.79, '16,0'], [-10.11, 2.86, '15,8'], [3.6, 1.76, '15,1'], [3.29, 9.98, '11,8'], [7.37, .44, '7,3']];
  /* the orthophoto: the yard laid flat under the roof as it is seen from exactly above. Lines: from the edge of the roof (a0, b0) to the line beside the sheet (a, b) */
  const AXL = [-14.92, 10.24], SHEET = { k: [M, 2, 2, W, 2, 6, 27], l: [15, 15, 15, 15, 15, -60, 0], p: [0, 0, 0, 0, 0, 0, 1], ex: 0, f: [6], cap: 'Ortofoto: vaizdas iš viršaus, jame galima matuoti',
    dm: [[[AXL[0], -6], [AXL[1], -6], [AXL[0], 7.07], [AXL[1], 4.8], [0, -1], [135, 225], '25,2 m'], [[AXL[0], 21.4], [AXL[1], 21.4], [AXL[0], 15.9], [AXL[1], 12.5], [0, 1], [45, 315], '25,2 m'], [[-18.9, 7.07], [-18.9, 15.9], [AXL[0], 7.07], [AXL[0], 15.9], [-1, 0], [225, 315], '8,8 m'], [[15.3, 4.8], [15.3, 12.5], [AXL[1], 4.8], [AXL[1], 12.5], [1, 0], [45, 135], '7,7 m']].map(([a, b, a0, b0, n, az, t]) => { const h = p => [p[0], p[1], -.6]; return { a: h(a), b: h(b), a0: h(a0), b0: h(b0), n, az, t, s: 6 }; }) };
  const V = {
    h: { hero: 1, k: [12, 12, 12, W, 12, 6, 5], lg: '' },
    S: { l: [0, 0, 0, 0, 0, -60, 0], p: WH, t: ALL, k: [M, 2, 2, W, 2, 6, 2], f: [4, 6], cap: 'Pastatas ir kiemas tikromis spalvomis',
      alt: [['Tikros spalvos', 'matavimai-dronu', {}], ['Ortofoto', 'ortofoto', SHEET], ['Reljefas', 'reljefo-modeliai turiu-skaiciavimai', { k: [M, M, M, W, M, 6, 5], lg: 'r', cap: 'Kiemo horizontalės kas 10 cm' }]] },
    3: { l: 'lv', p: STACK, t: one(3), k: kinds1(3, W), sp: .5, f: [3], r0: 8.3, r1: 3.3, lg: 'p', cap: 'Palėpė: kairėje taškų debesis, dešinėje modelis',
      alt: [['Taškai ir modelis', 'modeliavimas-is-tasku-debesies', {}], ['Taškai', 'pastatu-skenavimas', { sp: 1, cap: 'Taškų debesis: spalva rodo aukštį' }], ['Modelis', 'bim-modeliai modeliai-maketams', { sp: 0, lg: '', cap: 'Stogo medinių konstrukcijų modelis' }]] },
    2: { l: 'lv', p: STACK, t: one(2), k: kinds1(2, 12), f: [2], cap: 'Antro aukšto fasadai tikromis spalvomis', dm: [{ a: [-12.68, .33, 3.9], b: [-12.68, 7.29, 3.9], n: [-1, 0], az: [225], t: '7,0 m' }, { a: [-14.6, 7.3, 3.9], b: [-14.6, 15.59, 3.9], n: [-1, 0], az: [315], t: '8,3 m' }, { a: [9.95, 5, 3.9], b: [9.95, 12.17, 3.9], n: [1, 0], az: [45, 135], t: '7,2 m' }],
      alt: [['Tikros spalvos', 'fotogrametrija teksturuoti-modeliai', {}], ['Nuokrypiai', 'deformacijos statybos-kontrole', { k: kinds1(2, 8), lg: 'w', dm: [], cap: 'Kiek siena nutolusi nuo vertikalės' }]] },
    1: { l: 'lv', p: STACK, t: one(1), k: kinds1(1, 4), f: [1], cut: { 1: 1.4 }, cap: 'Pirmo aukšto patalpos, nupjautos 1,3 m virš grindų', lb: ROOMS.map(r => [[r[0], r[1], .12], 1, r[2] + ' m²']),
      alt: [['Planas', 'pastatu-breziniai plotu-ataskaitos', {}], ['Grindų lygumas', 'grindu-lygumas', { k: kinds1(1, 7), lg: 'f', lb: [], cap: 'Kur grindys aukščiau ir kur žemiau' }], ['Lazerio vaizdas', 'virtualus-turas', { k: kinds1(1, 2), lb: [], cap: 'Patalpos, kokias mato skenerio lazeris' }]] },
    0: { l: 'lv', p: STACK, t: one(5), k: [M, M, M, W, M, 6, 5], f: [5], lg: 'c', cap: 'Kito objekto skenavimas: 34 m gatvės', dm: [{ o: [-8.25, 7.15], z: [-.76, 8.29], w: [-3.95, 6.5], t: '9,05 m' }],
      alt: [['Dangos', 'gis-duomenu-bazes sedr zeldiniu-inventorizacija', {}], ['Tikros spalvos', 'mobilusis-skenavimas gatviu-panoramos', { k: [M, M, M, W, M, 2, 5], lg: '' }], ['Ženklai', 'kelio-zenklu-duomenu-baze', { k: [M, M, M, W, M, 25, 5], lg: '' }]] },
    '-1': { l: 'lv', p: STACK, t: one(0), k: [22, M, M, W, M, 6, 5], f: [0], da: 180, cap: 'Rūsys: vamzdžiai, radiatoriai ir santechnika paryškinti',
      alt: [['Įranga', 'irenginiu-skenavimas', {}], ['Lazerio vaizdas', 'suliniu-skenavimas', { k: [2, M, M, W, M, 6, 5], cap: 'Rūsys, kokį mato skenerio lazeris' }]] }
  };
  const BASE = { th: 1, pk: 1, l: [0, 0, 0, 0, 0, 0, 0], p: WH, t: ALL, z: TOP, bx: ST0, ex: 1, r0: HR[0], r1: HR[1], da: 0, sp: 0, dt: 1 }; /* dt 0: without the scanned details, only the bodies of the model */

  /* inner pages. Service: the building with the storey of the service taken out, then the storey itself. Catalogue and clients: the whole stack, the storey of the line under the pointer is lit. Prices: size, result and detail change the building */
  const where = s => { for (const n of FN) { const i = V[n].alt.findIndex(a => a[1].split(' ').includes(s)); if (i >= 0) return { n, i }; } return null; };
  const WHO = { l: [0, 0, 0, 0, 0, -30, 0], p: [1, 1, 1, 1, 1, 0, 0], t: ALL, f: [1, 4], cut: {}, dm: [], lb: [], whole: 1 }, dmUp = (x, y, z, h, w) => ({ o: [x, y], z: [z, z + h], w, t: num(h, 1).slice(1) + ' m' });
  const SV = {
    'turiu-skaiciavimai': { ex: 4, cap: 'Kiemo aukščiai paveiksle padidinti 4 kartus' },
    'teksturuoti-modeliai': { ...WHO, p: WH, k: [M, 2, 2, W, 2, 6, 2], f: [4, 6], cap: 'Pastatas ir kiemas tikromis spalvomis' },
    'deformacijos': { ...WHO, k: [M, 8, 8, W, M, 6, 5], lg: 'w', cap: 'Kiek fasadai nutolę nuo vertikalės' },
    'plotu-ataskaitos': { cap: 'Pirmas aukštas: 25 patalpos, iš viso 259,9 m²' },
    'pastatu-skenavimas': { ...WHO, k: [11, 11, 11, W, 11, 6, 5], sp: 1, r0: HR[0], r1: HR[1], lg: 'h', cap: 'Viso pastato taškų debesis: spalva rodo aukštį' },
    'modeliai-maketams': { ...WHO, k: [M, M, M, W, M, 6, 5], cap: 'Visas pastatas kaip modelis' },
    'zeldiniu-inventorizacija': { nm: 'Medžiai', k: [M, M, M, W, M, 24, 5], lg: '', dm: [dmUp(1.65, 6.9, -.585, 5.3, [-3.95, 6.5]), dmUp(-3.95, 6.5, -.575, 5.6, [1.65, 6.9])], cap: 'Kito objekto skenavimas: medžiai ir jų aukštis' },
    'kelio-zenklu-duomenu-baze': { dm: [dmUp(-13.45, 1.8, -.465, 2.6, [-8.25, 7.15])], cap: 'Kito objekto skenavimas: ženklai ir stulpai' }
  };
  const OUT = { S: [0, 0, 0, 0, 5, -30, 0], 3: [0, 0, 0, 3, 10, -30, 0], 2: [0, 0, 6, 12, 12, -30, 0], 1: [0, 0, 9, 9, 9, -30, 0], 0: [0, 0, 0, 0, 0, -16, 0], '-1': [-8, 0, 0, 0, 0, -30, 0] };
  const STK = { l: [-15, 0, 7, 13.5, 21, -8, 0], p: [1, 1, 1, 1, 1, 1, 0], t: ALL, k: [1, 1, 1, 1, 1, 6, 5], bx: ST1, f: [0, 1, 4, 5], lg: 'h', cap: '', whole: 1 };
  const stack = (n, i) => { const w = n === 'S' ? { k: V.S.k, cap: 'Stogas tikromis spalvomis' } : i ? { ...V[n], ...V[n].alt[i][2] } : V[n], j = ST(n); return { ...STK, t: one(j), ...(CT ? CTK(236) : PL ? CTK(164) : {}), k: STK.k.map((q, m) => m === j ? w.k[m] : q), lg: w.lg || '', cap: w.cap || '', cut: w.cut, sp: w.sp || 0 }; };
  const CTK = (t = 236) => ({ ar: () => [16, t, box.w - 16, box.h - 96] }); /* catalogue: the stack stands under the heading and the search field */
  const PR = { d: 1, r: 2, t: 1 }; /* prices: size, result, detail */
  const price = () => { const q = PR.r === 1, k = [11, 4, 3][PR.r], b = !!PR.d; return { ...WHO, l: q && b ? [-11, 0, 11, 11, 11, -40, 0] : WHO.l, p: b ? (q ? [1, 1, 1, 0, 0, 0, 0] : WHO.p) : [0, 1, 0, 0, 0, 0, 0], k: [k, k, k, W, k, 6, 5], sp: PR.r ? 0 : 1, f: b ? (q ? [0, 1, 2] : [1, 4]) : [1], cut: q ? { 0: -1.42, 1: 1.4, 2: 5.68 } : {}, th: PR.t ? 1 : 7, pk: PR.t ? 1 : .46, dt: PR.t || !PR.r ? 1 : 0, lg: PR.r ? '' : 'h', cap: PR.r ? 'Pastatas keičiasi pagal jūsų pasirinkimą' : '' }; };
  function pages() {
    const s = lab && lab.dataset.slug, n = lab && lab.dataset.floor, a = body.classList;
    if (s) { const { i } = where(s), w = V[n], c0 = w.alt[i][2].cap || w.cap, o = { ...w.alt[i][2], ...(SV[s] || {}) }, m = { ...w, ...o }; w.alt[i] = [o.nm || w.alt[i][0], w.alt[i][1], o]; ALT[n] = i; over[n] = i || SV[s] ? o : null; const j = ST(n), wh = m.whole, or = m.k[6] === 27;
      V.s = { l: or ? [15, 15, 15, 15, 15, -30, 0] : OUT[n], p: n === 'S' ? WH : [1, 1, 1, 1, 1, +(n === '0'), 0], t: wh && n !== '2' ? ALL : n === 'S' ? [0, 0, 0, 0, 1, 0, 1] : one(j), k: m.k, f: n === 'S' ? [4, 6] : n === '0' ? [4, 5] : n === '-1' ? [0, 4] : [1, 4], bx: ST0, ex: m.ex == null ? 1 : m.ex, cut: m.cut, lg: m.lg, da: m.da || 0, sp: m.sp || 0, r0: m.r0 == null ? HR[0] : m.r0, r1: m.r1 || HR[1], cap: wh && n === '2' ? c0 : m.cap, dm: SV[s] && SV[s].dm && j === 5 ? SV[s].dm : [], whole: 1, side: 1 }; if (o.whole) o.whole = 0; } /* further down the row of buttons takes a part of the height; the caption says what is coloured in the first picture: one storey */
    if (a.contains('k-aud')) { const L = $$('[data-s]', lab).map(e => where(e.dataset.s)).filter(Boolean), Q = new Set(L.map(q => q.n)); if (Q.size === 1) { const n = [...Q][0]; V.aud = V[n]; } else V.aud = { ...STK, side: 1, t: [0, 1, 2, 3, 4, 5, 6].map(j => L.some(q => ST(q.n) === j) ? 1 : 0) }; }
    if (a.contains('k-pri')) Object.defineProperty(V, 'pr', { get: price });
  }

  /* ---- layout: the picture is measured in shares of its own height, so rows of text and storeys always meet ---- */
  const box = { w: 700, h: 780, vis: 780 }, HERO = { d: { s: .0184, x: .088, y: .348, p: .108 }, m: { s: .0109, x: 0, y: .145, p: .155 } };
  const axes = az => { const a = az * Math.PI / 180, x = Math.sin(a) * CE, y = Math.cos(a) * CE, n = Math.hypot(x, y), rx = -y / n, ry = x / n; return { d: [x, y, SE], r: [rx, ry, 0], u: [-SE * ry, SE * rx, x * ry - y * rx] }; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], right = (P, A) => P.reduce((m, p) => p[0] * A.r[0] + p[1] * A.r[1] > m[0] * A.r[0] + m[1] * A.r[1] ? p : m);
  /* where the line from a row of text meets its storey: the right corner at the level of the floor; the roof is met at the edge of the dome when the tower stands on the right */
  const LEVEL = [-2.72, .1, 4.38, 8.28, 8.4, -.9], MARK = ['−2,82', '±0,00', '+4,28', '+8,18', '+8,3', '']; const tower = az => norm(az) === 225;
  const anchor = (j, A, az) => { if (j === 4 && tower(az)) return [RIM[0] + A.r[0] * RIM[2], RIM[1] + A.r[1] * RIM[2], RIM[3]]; const p = right(j === 5 ? rect(ST1) : j === 3 ? ATTIC : j ? HOUSE : CELLAR, A); return [p[0], p[1], LEVEL[j]]; };
  function heroOf(az) {
    const h = box.h, q = PH.matches ? HERO.m : HERO.d, s = q.s * h, A = axes(az), A0 = axes(AZ), l = [], X = PH.matches ? box.w * .512 : box.w - q.x * h, c0 = right(HOUSE, A), c1 = right(HOUSE, A0); /* the rows meet the storeys in the first position of the building; when it turns the lifts stay and the lines bend */
    ORD.forEach((j, i) => { const g = anchor(j, A0, AZ), dy = dot(A0.u, [g[0] - c1[0], g[1] - c1[1], 0]); l[j] = 60 - g[2] - (i * q.p * h + dy * s) / (s * CE); });
    const low = Math.max(...CELLAR.map(p => q.y * h - dot(A.u, [p[0] - c0[0], p[1] - c0[1], l[0] - 62.8]) * s)), up = Math.max(0, low - h + 14); /* turned round, the basement comes to the front: everything moves up until it is on the picture */
    l[6] = l[1]; return { ...BASE, l, p: [1, 1, 1, 1, 1, 1, 0], bx: ST1, s, c: [c0[0], c0[1], 60], a: [X / box.w, q.y - up / h] };
  }
  function viewOf(k, az) {
    let v = typeof k === 'string' ? V[k] : k; if (v.hero) return heroOf(az); az += v.da || 0; const ph = PH.matches, nar = ph && box.w < 600, l = v.l === 'lv' ? spread() : v.l;
    const g = v.ar ? v.ar() : ph ? [v.side && nar ? box.w * .40 : 8, v.side ? 8 : 36, box.w - 8, (v.whole ? box.h : box.vis) - (v.side ? 8 : 54)] : [18, 20, box.w - 18, box.h - 122], r = { ...BASE, ...v, l, z: TOP.map((t, i) => v.cut && v.cut[i] != null ? v.cut[i] : t) };
    const A = axes(az), P = []; for (const j of v.f) { const [Q, a, b] = BOX[j], z1 = Math.min(b, r.z[j] == null ? 99 : r.z[j]), ex = j === 6 ? r.ex : 1; for (const p of j === 5 && r.bx !== ST0 ? rect(r.bx) : Q) P.push([p[0], p[1], (j === 6 ? -.6 + (a + .6) * (ex > 1 ? 2 : ex) : a) + l[j]], [p[0], p[1], z1 + l[j]]); } if (v.f.includes(4)) for (const q of [-1, 1]) P.push([RIM[0], RIM[1], 13.4 + l[4]], [RIM[0] + q * 1.7 * A.r[0], RIM[1] + q * 1.7 * A.r[1], 12 + l[4]]); for (const q of v.dm || []) if (q.a && q.az.includes(norm(az))) { const w = q.a0 ? (ph ? 3.4 : 2.2) : ph ? 8 : 3.2, h = q.a[2] + l[q.s || 2]; P.push([(q.a[0] + q.b[0]) / 2 + q.n[0] * w, (q.a[1] + q.b[1]) / 2 + q.n[1] * w, h]); if (q.a0) P.push([q.a[0], q.a[1], h], [q.b[0], q.b[1], h]); } /* room for the number of a measured line */
    const m = q => { const V = P.map(p => dot(q, p)), a = Math.min(...V), b = Math.max(...V); return [b - a, (a + b) / 2]; }, X = m(A.r), Y = m(A.u), c = [-2.4, 7, v.f.reduce((a, j) => a + l[j], 0) / v.f.length + (v.f.includes(5) && v.f.length < 2 ? 1 : 3)];
    r.s = Math.min((g[2] - g[0]) / X[0], (g[3] - g[1]) / Y[0]); r.c = c; r.a = [((g[0] + g[2]) / 2 - (X[1] - dot(A.r, c)) * r.s) / box.w, ((g[1] + g[3]) / 2 + (Y[1] - dot(A.u, c)) * r.s) / box.h]; return r;
  }

  /* ---- state ---- */
  const NUM = ['s', 'az', 'ex', 'th', 'pk', 'r0', 'r1', 'da', 'sp', 'dt'], ARR = ['l', 'p', 't', 'c', 'a', 'bx', 'z'], norm = a => ((a % 360) + 360) % 360, AZ = 225, S = { ...viewOf('h', AZ), az: AZ }, E = window.TMA = { CL, V, S, box, HERO, view: null, get live() { return live; } };
  let inL = '', pin = null, k = V.h.k.slice(), kb = k.slice(), kt = Array(N).fill(0), last = 0, run = 0, shown = 1, cam = null, azT = AZ, hov = -1, rate = 11, born = 0, secs = [], f = 0, cur = 'h', over = {}, ALT = {}, first = $('[data-f]') ? $('[data-f]').dataset.f : 'h';
  for (const q of ARR) S[q] = S[q].slice(); pages(); cur = first;
  const kinds = a => a.forEach((v, i) => { if (v !== kb[i]) { if (kt[i] > .5) k[i] = kb[i]; kb[i] = v; kt[i] = 0; } });
  const mixV = (A, B, m) => { if (!B || m <= 0) return A; const o = {}; for (const i of NUM) if (i in A) o[i] = A[i] + (B[i] - A[i]) * m; for (const i of ARR) o[i] = A[i].map((v, j) => v + (B[i][j] - v) * m); o.s = A.s * Math.pow(B.s / A.s, m); for (const [j, a, b] of [[5, .03, .6], [6, .8, .2]]) o.p[j] = B.p[j] > A.p[j] ? +(m > a) : B.p[j] < A.p[j] ? +(m < b) : A.p[j]; return o; }; /* street and yard are either there or not */
  /* between floors the storeys pass quickly, so that a picture at rest is always a whole one */
  const pass = () => { const i = Math.floor(f), m = f - i; return i < 1 && !CT ? f : i + (PH.matches ? sm(.34, .66, m) : sm(.14, .86, m)); };
  let FND = null; /* catalogue: the floors that still have something in the list while a word is being searched */
  const wanted = q => { if (pin) return stack(pin.n, pin.i); if (FND) return { ...STK, ...CTK(), t: [0, 1, 2, 3, 4, 5, 6].map(j => FND.some(n => ST(n) === j) ? 1 : 0) }; if (CT && V[q]) return scrollY < 24 ? { ...STK, ...CTK() } : stack(q, 0); const v = V[q], o = over[q]; return o ? { ...v, ...o } : v; };

  /* ---- drawing ---- */
  function camOf() { const A = axes(S.az + S.da), d = 400, H = box.h / S.s; return G.cam({ eye: S.c.map((v, i) => v + A.d[i] * d), at: S.c, ortho: H, near: 200, far: 600, shift: [(S.a[0] - .5) * 2, (.5 - S.a[1]) * 2] }); }
  const vbuf = (a, n) => { const gl = G.gl, va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return va; };
  const shade = (dx, dy) => { const l = Math.hypot(dx, dy) || 1; return .8 * (dy / l) ** 2 + .94 * (dx / l) ** 2; };
  /* walls and plates from the plan: whole numbers of 5 mm. c walls with openings, f walls above the openings, p plates */
  async function solids() {
    const J = await (await unzip('p0.bin')).json(), v = [], at = {}, q = .005; NB = new Float32Array(J.n.map(x => x / 100)); for (let i = 0; i < NB.length; i += 3) { const l = Math.hypot(NB[i], NB[i + 1], NB[i + 2]); NB[i] /= l; NB[i + 1] /= l; NB[i + 2] /= l; }
    for (const n in J) if (n !== 'n' && n !== 'h') { const o = J[n], a = v.length / 4; for (const [m, r] of o.r.entries()) for (let i = 0; i < r.length; i += 2) { const x = r[i] * q, y = r[i + 1] * q, X = r[(i + 2) % r.length] * q, Y = r[(i + 3) % r.length] * q, s = shade(X - x, Y - y) * (o.e && o.e[m][i / 2] === '1' ? -1 : 1); v.push(x, y, 1, s, x, y, 0, s, X, Y, 1, s, X, Y, 1, s, x, y, 0, s, X, Y, 0, s); } const b = v.length / 4; for (const i of o.t) v.push(o.v[i * 2] * q, o.v[i * 2 + 1] * q, 1, 1); at[n] = [a, b - a, b, v.length / 4 - b]; }
    /* beams, posts, chimneys, the terrace with its balcony: eight corners each, in centimetres; every face looks outwards */
    for (const n in J.h) { const a = v.length / 4, q = J.h[n]; for (let i = 0; i < q.length; i += 24) { const P = [0, 1, 2, 3, 4, 5, 6, 7].map(j => [q[i + j * 3] / 100, q[i + j * 3 + 1] / 100, q[i + j * 3 + 2] / 100]), m = [0, 1, 2].map(j => P.reduce((s, p) => s + p[j] / 8, 0));
      for (const [F, top] of [[[0, 1, 2, 3], 0], [[4, 5, 6, 7], 1], [[0, 1, 5, 4], 0], [[1, 2, 6, 5], 0], [[2, 3, 7, 6], 0], [[3, 0, 4, 7], 0]]) { const [A, B, C, E] = F.map(j => P[j]), x = [0, 1, 2].map(j => C[j] - A[j]), y = [0, 1, 2].map(j => E[j] - B[j]), c = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...c) || 1, out = c.reduce((s, w, j) => s + w * (A[j] + C[j] - 2 * m[j]), 0) > 0, s = (.8 * c[0] * c[0] + .94 * c[1] * c[1] + c[2] * c[2]) / l / l * (top && n === 'k' ? -1 : 1); for (const p of out ? [A, B, C, A, C, E] : [A, C, B, A, E, C]) v.push(p[0], p[1], p[2], s); } } at['h' + n] = [a, v.length / 4 - a]; }
    MS = { va: vbuf(new Float32Array(v), 4), at }; idle();
  }
  async function yard() {
    if (YD) return; YD = { ok: 0 }; const b = new DataView(await (await unzip('y0.bin')).arrayBuffer()), nx = b.getUint16(0, true), ny = b.getUint16(2, true), [x0, y0, st, hs] = [4, 8, 12, 16].map(i => b.getFloat32(i, true)), n = nx * ny, h = new Float32Array(n), a = new Float32Array(n * 3), ix = new Uint16Array((nx - 1) * (ny - 1) * 6), gl = G.gl; let v = 0, w = 0, c = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, z = b.getUint8(20 + q) << 8 | b.getUint8(20 + n + q), d = (z >>> 1) ^ -(z & 1); if (!i) { w += d; v = w; } else v += d; h[q] = v * hs - 3; a.set([x0 + i * st, y0 + j * st, h[q]], q * 3); if (i && j) { ix.set([q - nx - 1, q - nx, q, q - nx - 1, q, q - 1], c); c += 6; } }
    const H = (x, y) => { const i = clamp((x - x0) / st, 0, nx - 1.01), j = clamp((y - y0) / st, 0, ny - 1.01), p = i | 0, q = j | 0, s = i - p, t = j - q, k = q * nx + p; return (h[k] * (1 - s) + h[k + 1] * s) * (1 - t) + (h[k + nx] * (1 - s) + h[k + nx + 1] * s) * t; }, e = [];
    YARD.forEach((p, i) => { const q = YARD[(i + 1) % 8], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .3), s = shade(q[0] - p[0], q[1] - p[1]); for (let j = 0; j < m; j++) { const A = [p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m], B = [p[0] + (q[0] - p[0]) * (j + 1) / m, p[1] + (q[1] - p[1]) * (j + 1) / m], u = H(...A), w = H(...B); e.push(...A, u, s, ...A, -1.75, s, ...B, w, s, ...B, w, s, ...A, -1.75, s, ...B, -1.75, s); } });
    YD.va = vbuf(a, 3); gl.bindVertexArray(YD.va); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null); YD.n = c; YD.sv = vbuf(new Float32Array(e), 4); YD.sn = e.length / 4; YD.T = [x0, y0, 1 / ((nx - 1) * st), 1 / ((ny - 1) * st)];
    YD.O = new Float32Array(24); YARD.forEach((p, i) => { const q = YARD[(i + 1) % 8], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nX = (q[1] - p[1]) / l, nY = (p[0] - q[0]) / l; YD.O.set([nX, nY, nX * p[0] + nY * p[1]], i * 3); });
    YD.tx = await picture('y.webp'); YD.ok = 1; idle();
  }
  async function picture(f) {
    const im = new Image(), gl = G.gl; im.src = D + f; await im.decode(); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); return t;
  }
  function sheet() { if (!YD || !YD.ok || YD.o1) return; YD.o1 = 1; picture(PH.matches ? 'o-m.webp' : 'o.webp').then(t => { YD.to = t; idle(); }).catch(() => 0); }
  /* the attic: the plane between points and timber, square to the look */
  const split = () => { const A = axes(S.az + S.da).r, v = ATTIC.map(p => p[0] * A[0] + p[1] * A[1]), a = Math.min(...v) - .4, b = Math.max(...v) + .4; return [A[0], A[1], a + (b - a) * S.sp]; };
  const share = (i, q) => (k[i] === q ? 1 - kt[i] : 0) + (kb[i] === q ? kt[i] : 0), NAVY = [.106, .161, .408], WHITE = [.975, .982, .99], CAP0 = [.80, .825, .85], PLINTH = [.668, .507, .414], WALL = [.855, .834, .788], WOOD = [.77, .89, .955]; /* natural colours of the plinth and the plaster: the middle values of the facades */
  function solid() {
    if (!MS) return; const gl = G.gl, u = pm.u, tri = (a, n) => n && gl.drawArrays(gl.TRIANGLES, a, n), set = (z0, z1, c, r) => { gl.uniform3f(u.uZ, z0, z1, set.l); gl.uniform3fv(u.uC, c); gl.uniform1f(u.uR, r || 0); };
    gl.useProgram(pm.p); gl.uniformMatrix4fv(u.uV, false, cam.V); gl.uniformMatrix4fv(u.uP, false, cam.P); gl.uniform2f(u.uHr, S.r0, S.r1); gl.uniform4f(u.uSp, 0, 0, 0, 0); gl.uniform1f(u.uTop, 999); gl.bindVertexArray(MS.va);
    for (let s = 0; s < 4; s++) if (S.p[s] > .5) {
      const t = S.t[s], at = MS.at, w = share(s, 11), r = share(s, 1), open = S.l[s + 1] - S.l[s] > .06 || S.p[s + 1] < .5 || S.z[s] < TOP[s] - .1, tone = share(s, 2) + share(s, 12), cap = open ? CAP0.map((v, i) => v + (NAVY[i] - v) * t) : WHITE.map((v, i) => v + (WALL[i] - v) * tone * t), P = at['p' + s], bare = (s === 3 ? Math.min(S.sp, share(4, 11)) : w) > .5; set.l = S.l[s]; gl.uniform1f(u.uLit, t); const hide = bare && (s < 3 || !open); gl.uniform1f(u.uA, hide ? -1 : t); if (hide) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 5200); } else gl.disable(gl.POLYGON_OFFSET_FILL); { set(FL[s] - (s ? .32 : .22), FL[s], WHITE, s === 3 ? 0 : r); tri(P[0], P[1]); tri(P[2], P[3]); }
      if (s === 3) { if (!open) continue; const e = at.r3, r = share(3, 1); set(FL[3], 8.56, WHITE, r); gl.uniform3fv(u.uO, WHITE); tri(e[0], e[1]); set(8.56, 8.56, WHITE, r); tri(e[2], e[3]); if (S.sp < .999) { gl.uniform4f(u.uSp, ...split(), 1); set(0, 1, WOOD, r); tri(...at.ht); set(0, 1, WHITE, r); gl.uniform3fv(u.uO, CAP0.map((v, i) => v + (NAVY[i] - v) * t)); tri(...at.hk); tri(...at.hj); gl.uniform4f(u.uSp, 0, 0, 0, 0); } continue; }
      gl.uniform4f(u.uSp, 0, 0, -1, 1); gl.uniform1f(u.uTop, S.z[s]); if (at['h' + s]) { set(0, 1, WHITE.map((v, i) => v + (WALL[i] - v) * tone * .6), r); tri(...at['h' + s]); } gl.uniform4f(u.uSp, 0, 0, 0, 0); gl.uniform1f(u.uTop, 999); /* terrace and balcony */
      const wall = (n, a, b) => { const o = at[n + s]; set(a, b, WHITE.map(v => v * (1 - .06 * tone)), r); gl.uniform3fv(u.uO, WHITE.map((v, i) => v + (WALL[i] - v) * tone)); tri(o[0], o[1]); }, lid = (n, b) => { const o = at[n + s]; gl.uniform1f(u.uLit, 1); set(b, b, cap, 0); tri(o[2], o[3]); gl.uniform1f(u.uLit, t); };
      { if (s === 1) { const o = at.b1, q = share(1, 2) + share(1, 12); set(-.965, FL[1], WHITE.map((v, i) => v + (PLINTH[i] - v) * q), r); tri(o[0], o[1]); } const z = Math.min(S.z[s], TOP[s]), m = Math.min(z, HEAD[s]); wall('c', FL[s], m); if (z > m) { wall('f', m, z); lid('f', z); } else lid('c', z); }
    } gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindVertexArray(null);
  }
  function ground() {
    if (!YD || !YD.ok) return; const gl = G.gl, u = py.u, m = pm.u, zb = -.6; gl.useProgram(pm.p); gl.uniform1f(m.uTop, 999); gl.uniformMatrix4fv(m.uV, false, cam.V); gl.uniformMatrix4fv(m.uP, false, cam.P); gl.uniform3f(m.uZ, 0, 1, S.l[6]); gl.uniform3fv(m.uC, [.90, .91, .92]); gl.uniform1f(m.uR, 0); gl.uniform2f(m.uHr, S.r0, S.r1); gl.uniform1f(m.uLit, S.t[6]); gl.uniform1f(m.uA, S.t[6]); gl.bindVertexArray(YD.sv); gl.uniform3f(m.uZ, zb - zb * S.ex, zb + (1 - zb) * S.ex, S.l[6]); gl.drawArrays(gl.TRIANGLES, 0, YD.sn);
    gl.useProgram(py.p); gl.uniformMatrix4fv(u.uV, false, cam.V); gl.uniformMatrix4fv(u.uP, false, cam.P); gl.uniform3f(u.uZ, S.l[6], zb, S.ex); gl.uniform1f(u.uEx, S.ex); gl.uniform4fv(u.uT, YD.T); gl.uniform3fv(u.uO, YD.O); gl.uniform2f(u.uKy, share(6, 5), YD.to ? share(6, 27) : 0); gl.uniform1f(u.uLit, S.t[6]); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, YD.to || YD.tx); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, YD.tx); gl.uniform1i(u.uS, 3); gl.uniform1i(u.uS2, 4); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(YD.va); gl.drawElements(gl.TRIANGLES, YD.n, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
  }
  function cloud(id) {
    const c = CL[id]; let n = 0; while (c.lv[n]) n++; if (!n) return; const L = new Float32Array(28), K = new Float32Array(28), open = i => i > 4 ? 1 : +(i === 4 ? 0 : S.l[i + 1 + 0] - S.l[i] > .25 || S.p[i + 1] < .5 || S.z[i] < TOP[i] - .1); for (let i = 0; i < N; i++) { L.set([S.l[i], i < 3 && id === 'a' ? S.p[i] * S.dt : S.p[i], S.t[i], i < 5 && S.z[i] < TOP[i] - .01 ? S.z[i] : 99], i * 4); K.set([k[i], kb[i], kt[i], open(i)], i * 4); }
    for (let i = 0; i < n; i++) G.points(c.lv[i], cam, { sh, size: c.s[n - 1], min: 1, max: 60, set: (u, gl) => { gl.uniform4fv(u.uL, L); gl.uniform4fv(u.uK, K); gl.uniform1fv(u.uH, H0); gl.uniform2f(u.uHr, S.r0, S.r1); gl.uniform1f(u.uDp, .86 / S.s); gl.uniform3fv(u.uN, NB); gl.uniform4fv(u.uBx, S.bx); gl.uniform4f(u.uX, c.w, 0, 0, c.s[n - 1]); gl.uniform3f(u.uSp, ...split()); gl.uniform2f(u.uPk, S.pk, px()); } });
  }
  function draw() {
    G.begin([1, 1, 1]); cam = camOf(); const has = q => k.includes(q) || kb.includes(q); solid(); cloud('a'); if (S.p[3] > .5 && S.sp > .004) { load('t'); cloud('t'); } if (S.p[5] > .01) { load('g'); cloud('g'); } if (S.p[6] > .01) { yard(); if (has(27) || (cur === 'S' && f > .9 && !TM.slow)) sheet(); ground(); } if (has(7)) { load('f'); cloud('f'); } if (has(8)) { load('v'); cloud('v'); } G.end(cam, { set: post }); overlay();
  }
  function post(u, gl) {
    if (!pf || pf.w !== G.w || pf.h !== G.h) {
      if (pf) { gl.deleteFramebuffer(pf.fb); gl.deleteTexture(pf.c); gl.deleteTexture(pf.d); } const tx = f => { const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, o); gl.texStorage2D(gl.TEXTURE_2D, 1, f, G.w, G.h); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); return o; };
      const c = tx(gl.RGBA8), d = tx(gl.DEPTH_COMPONENT24), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
      pf = { w: G.w, h: G.h, c, d, fb, p: pf ? pf.p : G.prog(QV, FILL), va: pf ? pf.va : gl.createVertexArray() };
    }
    const main = gl.getParameter(gl.CURRENT_PROGRAM), v = pf.p.u; gl.bindFramebuffer(gl.FRAMEBUFFER, pf.fb); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.useProgram(pf.p.p); gl.uniform1i(v.uC, 0); gl.uniform1i(v.uD, 1); gl.uniform2f(v.uNF, cam.near, cam.far); gl.uniform2f(v.uPx, 1 / G.w, 1 / G.h); gl.uniform1f(v.uHole, px() * 1.05); gl.uniform1f(v.uTh, .3);
    gl.bindVertexArray(pf.va); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(main);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pf.d); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pf.c); gl.uniform1f(u.uRad, Math.max(.75, px() * .55)); gl.uniform1f(u.uTh, Math.max(.15, 4.4 / S.s) * S.th); gl.uniform1f(u.uE, .15);
  }
  const px = () => G.w / box.w; /* pixels of the picture in one pixel of the page */
  let overlay = () => 0;
  function idle() { if (!run && live) { run = 1; requestAnimationFrame(frame); } }
  function frame(t) {
    run = 0; if (document.hidden || !shown || !CL.a.lv[0] || !MS) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = 0;
    if (!born) { born = t; start(); } const r = t - born < 1900 ? 3.4 : rate, q = 1 - Math.exp(-dt * r), T = target(), near = (a, b, e) => Math.abs(a - b) < e;
    for (const i of NUM) if (i in T && i in S) { const e = i === 'az' ? .02 : 2e-3; if (near(T[i], S[i], e)) S[i] = T[i]; else { S[i] += (T[i] - S[i]) * q; busy = 1; } }
    for (const i of ARR) for (let j = 0; j < S[i].length; j++) { const e = i === 'a' ? 2e-4 : 2e-3; if (near(T[i][j], S[i][j], e)) S[i][j] = T[i][j]; else { S[i][j] += (T[i][j] - S[i][j]) * q; busy = 1; } }
    for (let i = 0; i < N; i++) if (kt[i] < 1 && k[i] !== kb[i]) { kt[i] = Math.min(1, kt[i] + dt / .42); busy = 1; }
    draw(); if (!body.classList.contains('drawn')) body.classList.add('drawn'); if (busy) idle();
  }
  function start() { if (body.classList.contains('late')) { st.style.background = ''; return jump(); } if (first !== 'h' && !CT && f < .1 && !E.view && first !== 'pr') { jump(); if (!PH.matches || 1) S.l = S.l.map((v, i) => i === 0 || i === 5 ? v * .2 : 0); } else if (first === 'h' && f < .1 && !E.view) { const T = heroOf(azT), m = T.l[2]; S.l = [m - .1, m, m, m, m, m - 1.2, m]; } /* the building comes whole and is taken apart */ else jump(); }
  function jump() { const T = target(); for (const i of NUM) if (i in T) S[i] = T[i]; for (const i of ARR) S[i] = T[i].slice(); k = kb.slice(); kt = Array(N).fill(0); }

  function target() {
    if (E.view) { const v = V[E.view] || E.view; kinds(v.k); return { ...viewOf(v, azT), az: azT }; }
    const g = pass(), i = Math.min(secs.length - 1, Math.floor(g)), m = g - i, A = secs[i], B = secs[i + 1], a = A ? A.f : first, T = { ...mixV(viewOf(wanted(a), azT), B && viewOf(wanted(B.f), azT), m), az: azT }; let K = wanted(m > .5 && B ? B.f : a).k;
    if (HM && hov >= 0 && f < .3) { const v = V[NM(hov)]; T.t = one(hov); K = K.map((q, j) => j === hov ? v.k[j] : q); }
    rate = i < 1 ? 11 : 6.5; kinds(K); return T;
  }
  E.idle = idle; E.jump = () => { jump(); idle(); }; E.over = over; E.wanted = wanted;
  E.set = o => { Object.assign(E, o); idle(); };
  /* ---- page ---- */
  const lift = $('.lift'), cab = $('.cab', lift || body), btn = lift ? $$('a', lift) : [], rows = $$('.rows li'), rw = $('.rows'), AU = $$('.aud [data-s]'), hd = $('.hd'), ov = $('.ov', st || body), lbs = $('.lbs', st || body), un = $('.un', st || body);
  secs = $$('[data-f]').map(e => ({ e, f: e.dataset.f, a: 0 }));
  const HOVER = {};
  E.turnTo = z => { azT = z; idle(); };
  const free = () => { const e = $('.srv .top .tx'); if (!e || !live) return; body.style.removeProperty('--h'); if (PH.matches) body.style.setProperty('--h', Math.round(clamp(innerHeight - 108 - e.getBoundingClientRect().bottom - scrollY, st.clientHeight, innerWidth < 600 ? 480 : 760)) + 'px'); };
  function measure() { const y = scrollY, h = hd.offsetHeight; secs.forEach((s, i) => { s.a = i ? s.e.getBoundingClientRect().top + y - h : 0; }); if (lab) lab.end = lab.getBoundingClientRect().bottom + y; }
  const R = () => PH.matches ? innerHeight - hd.offsetHeight - 104 - (live && !CT ? box.vis : 0) : live ? box.h : innerHeight - hd.offsetHeight;
  function onScroll() {
    const y = scrollY, r = R(); let v = 0; for (let i = 1; i < secs.length; i++) v += i === 1 && PH.matches ? (HM ? sm(secs[1].a * .12, secs[1].a * .8, y) : sm(secs[1].a * .3, secs[1].a * .85, y)) : CT ? sm(secs[i].a - r * .42, secs[i].a - r * .1, y) : sm(secs[i].a - r * .8, secs[i].a - r * .22, y); if (v !== f) { f = v; const c = secs[Math.round(f)]; if (c && c.f !== cur) { cur = c.f; ui(); } idle(); }
    if (AU.length && PH.matches && V.aud !== V[0]) { const m = y < 60 ? null : AU.reduce((a, l) => { const q = l.getBoundingClientRect(), d = Math.abs(q.top + q.height / 2 - hd.offsetHeight - r * .42); return !a || d < a.d ? { d, l } : a; }, null), w = m && m.d < 90 ? where(m.l.dataset.s) : null; if ((w && w.n + w.i) !== (pin && pin.n + pin.i)) { pin = w; ui(); idle(); } AU.forEach(l => l.classList.toggle('cur', !!w && l === m.l)); } /* phone, clients: the line that is read lights its floor */
    if (HM && un) { const o = cur === 'h' && !PH.matches && live ? clamp(1.5 - f * 8, 0, 1) : 1; un.style.opacity = o < 1 ? o : ''; un.style.visibility = o ? '' : 'hidden'; } /* the legend makes room for the street that slides away */
    if (CT && live) idle(); list(); liftMove(y);
  }
  /* prices, the long list: the lift stands at the floor of the lines that are read, on the computer the building comes along */
  const PL = $('.a24'), PG = PL ? $$('.grp', PL) : [], SW = $('.sw'), SP = SW && SW.parentNode; let hovL = null;
  function list() {
    if (!PL) return; const b = PL.getBoundingClientRect(), H = innerHeight, own = b.bottom > 0 && b.top < H * .8 && live && !PH.matches && SP.getBoundingClientRect().bottom < hd.offsetHeight, to = own ? PL : SP, go = SW.parentNode !== to;
    const g = b.top < H * .8 ? PG.filter(q => q.getBoundingClientRect().top < H * .5).pop() || PG[0] : null, w = own ? hovL || { n: g.dataset.n, i: 0 } : null; inL = g && b.top < H * .56 && b.bottom > H * .5 ? w ? w.n : g.dataset.n : ''; if (go) to.prepend(SW);
    if (go || (w && w.n + w.i) !== (pin && pin.n + pin.i)) { pin = w; ui(); go ? E.jump() : idle(); }
  }
  if (PL) { PG.forEach(g => $$('dl div', g).forEach(l => { const w = where($('a', l).getAttribute('href').replace('.html', '')), set = on => { hovL = on ? w : null; list(); liftMove(scrollY); }; l.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(1)); l.addEventListener('pointerleave', () => set(0)); l.addEventListener('focusin', () => set(1)); l.addEventListener('focusout', () => set(0)); }));
    if (lift) $$('a', lift).forEach(b => b.addEventListener('click', e => { if (inL && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); PG.find(g => g.dataset.n === b.dataset.n).scrollIntoView(); } })); }
  const step = x => { const n = Math.floor(x); return n + sm(.4, .6, x - n); }; /* the cab waits at a floor and passes quickly between floors */
  /* the buttons of the lift first stand at the storeys, then come together */
  function liftMove(y) {
    if (!lift) return; const ph = PH.matches, many = HM || CT, i = many ? step(clamp(CT ? f : f - 1, 0, 5)) : PL ? FN.indexOf(inL) : pin ? FN.indexOf(pin.n) : FN.indexOf(lift.dataset.act), on = FND ? false : many ? ((f > .5 || (CT && y >= 24)) && lab && y < lab.end - innerHeight * .45) || (hov >= 0 && f <= .3) : i >= 0, n = f <= .3 && hov >= 0 && many ? FN.findIndex(a => ST(a) === hov) : i;
    lift.classList.toggle('on', !!on); btn.forEach((b, j) => { if (many) on && j === Math.round(n) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); if (CT) secs.forEach((q, j) => q.e.classList.toggle('cur', !!on && j === Math.round(i)));
    if (ph && live && st && (HM || box.h > box.vis + 2)) { const t = clamp(y / 200, 0, 1), d = box.h - box.vis; st.style.transform = t < 1 ? `translateY(${(-d * (1 - t)).toFixed(1)}px)` : ''; st.classList.toggle('open', t < 1); st.classList.toggle('line', y > 6); const o = clamp(1 - y / 66, 0, 1); if (rw) rw.style.opacity = o < 1 ? o : ''; if (rw) rw.style.visibility = o ? '' : 'hidden'; } else if (st) { st.style.transform = ''; if (rw) rw.style.opacity = rw.style.visibility = ''; }
    if (ph) { cab.style.transform = `translateX(${n * 100}%)`; btn.forEach(b => { b.style.transform = ''; }); return; }
    const H = innerHeight - hd.offsetHeight, home = HM, t = home ? sm(0, box.h * .42, y) : 1, Y = j => { const c = (j - 2.5) * 55; if (t >= 1) return c; const q = HERO.d, top = hd.getBoundingClientRect().bottom - hd.offsetHeight; return ((q.y + j * q.p) * box.h + (secs[0].e.getBoundingClientRect().top - hd.offsetHeight) - H / 2) * (1 - t) + c * t; };
    btn.forEach((b, j) => { b.style.margin = 0; b.style.transform = `translateY(${Y(j).toFixed(1)}px)`; }); cab.style.transform = `translateY(${(Y(Math.floor(n)) + (Y(Math.min(5, Math.ceil(n))) - Y(Math.floor(n))) * (n % 1)).toFixed(1)}px)`; lift.classList.toggle('apart', t < 1);
  }
  /* what stands under the picture: ways to show it, one sentence, legend */
  const GRAD = 'linear-gradient(90deg,#1B2968 6%,#3FADE2 50%,#00DBB5 86%)', DIV = 'linear-gradient(90deg,#2980DB,#F4F6F9 50%,#00C7A3)';
  function ui() {
    if (!st) return; const v = wanted(cur) || V.h, w = V[cur] || V.h, tl = $('.tl', st), lg = $('.lg', st), g = v.lg, L = LG[g]; if (tl.dataset.v !== cur) { tl.dataset.v = cur; tl.innerHTML = (CT || pin ? [] : w.alt || []).map((a, i) => `<button type="button" data-i="${i}">${a[0]}</button>`).join(''); }
    const on = ALT[cur] || 0; $$('button', tl).forEach((b, i) => b.setAttribute('aria-pressed', String(i === (HOVER[cur] == null ? on : HOVER[cur])))); $('.cp p', st).textContent = (v.cap || '').replace(/(\d) (?=\S)/g, '$1\u00a0');
    lg.innerHTML = g === 'c' ? KINDS.map(k => `<s style="--c:${k[1]}">${k[0]}</s>`).join('') : L ? `<span>${v.cap && g !== 'r' ? '' : L[0]}</span><span class="sc">${L[1]}<i style="background:${g === 'w' || g === 'f' ? DIV : GRAD}"></i>${L[2]}</span>` : ''; st.dataset.v = cur; marks(v);
  }
  function pick(n, i) { const w = V[n]; if (!w || !w.alt) return; over[n] = i ? w.alt[i][2] : null; ui(); idle(); }
  const byService = s => { const w = V[cur]; return w && w.alt ? w.alt.findIndex(a => a[1].split(' ').includes(s)) : -1; };
  /* labels and measured lines */
  let mk = [], lv = [];
  function marks(v) { lbs.innerHTML = ''; mk = []; lv = []; const add = (c, h) => { const e = document.createElement('span'); e.className = c; e.innerHTML = h; lbs.append(e); return e; }; if (v.hero && !PH.matches) MARK.forEach((m, j) => { if (m) lv[j] = add('lv', m); }); for (const r of v.lb || []) mk.push({ p: [r[0]], s: r[1], e: add('rm', r[2]) }); for (const r of v.dm || []) mk.push({ ...r, s: r.o ? 5 : r.s || 2, e: add('dm', r.t) }); }
  const scr = p => { const q = G.project(cam, p), k = G.dpr / px(); return { x: q.x * k, y: q.y * k }; };
  overlay = () => {
    let o = ''; const pt = (p, s) => scr([p[0], p[1], p[2] + S.l[s]]), az = norm(azT), i = Math.round(f), near1 = E.view ? 1 : 1 - clamp(Math.abs(pass() - i) * 5, 0, 1);
    if (!E.view && f < .3 && HM) { const q = PH.matches ? HERO.m : HERO.d, al = PH.matches ? clamp(1 - scrollY / 30, 0, 1) : 1 - f / .3, A = axes(S.az); ORD.forEach((s, j) => { const a = pt(anchor(s, A, S.az), s), y = (q.y + j * q.p) * box.h, x1 = PH.matches ? box.w * .56 : box.w; const dy = y - a.y, dx = Math.min(Math.abs(dy), Math.max(0, x1 - a.x - 52)); const und = s === 0 && !tower(S.az); if (und) o += `<clipPath id="und"><path clip-rule="evenodd" d="M0 0H4000V4000H0ZM${rect(ST1).map(p => { const a = pt([p[0], p[1], -.8], 5); return a.x.toFixed(1) + ' ' + a.y.toFixed(1); }).join('L')}Z"/></clipPath>`; /* the line of the basement passes under the street */
      o += `<path class="ld${hov === s ? ' on' : ''}"${und ? ' clip-path="url(#und)"' : ''} style="opacity:${al}" d="M${(a.x + 3).toFixed(1)} ${a.y.toFixed(1)}L${(a.x + 3 + dx).toFixed(1)} ${y.toFixed(1)}L${x1} ${y.toFixed(1)}"/>`; const e = lv[s]; if (e) { const t = s === 4 && tower(S.az) ? '+11,4' : MARK[s]; if (e.textContent !== t) e.textContent = t; e.style.opacity = al; e.style.transform = `translate(${(und ? x1 - 44 : Math.min(a.x + 6 + dx, x1 - 44)).toFixed(1)}px,${(y - 17).toFixed(1)}px)`; } }); }
    const used = [], xy = p => p.x.toFixed(1) + ' ' + p.y.toFixed(1);
    for (const m of mk) {
      m.w0 = m.w0 || m.e.offsetWidth; let x, y, al = near1;
      if (m.t) { /* a measured line of true length, its number on the outer side */
        const R = axes(S.az + S.da).r; let A, B, a, b, n;
        if (m.o) { const q = dot(R, [m.o[0] - m.w[0], m.o[1] - m.w[1], 0]) < 0 ? -1 : 1, d = [1.75 * q * R[0], 1.75 * q * R[1]], at = (h, k) => pt([m.o[0] + d[0] * k, m.o[1] + d[1] * k, h], 5); A = at(m.z[0], 1); B = at(m.z[1], 1); a = [at(m.z[0], .12), at(m.z[0], 1.12)]; b = [at(m.z[1], .3), at(m.z[1], 1.12)]; n = q; }
        else if (m.a0) { const E = p => pt([p[0] + m.n[0] * .35, p[1] + m.n[1] * .35, p[2]], m.s); A = pt(m.a, m.s); B = pt(m.b, m.s); a = [pt(m.a0, m.s), E(m.a)]; b = [pt(m.b0, m.s), E(m.b)]; n = 0; al *= clamp(1 - S.ex * 5, 0, 1); }
        else { const at = (p, k) => pt([p[0] + m.n[0] * k, p[1] + m.n[1] * k, p[2]], m.s); A = at(m.a, 1); B = at(m.b, 1); a = [at(m.a, .1), at(m.a, 1.25)]; b = [at(m.b, .1), at(m.b, 1.25)]; n = 0; } if (m.az && (!m.az.includes(norm(azT)) || Math.abs(S.az - azT) > 24)) al = 0;
        const l = Math.hypot(B.x - A.x, B.y - A.y) || 1, tx = (B.x - A.x) / l, ty = (B.y - A.y) / l, k = 5, f = n || (-ty * (a[1].x - a[0].x) + tx * (a[1].y - a[0].y) < 0 ? -1 : 1), nx = -ty * f, ny = tx * f, g = 8 + Math.abs(nx) * m.w0 / 2 + Math.abs(ny) * 11;
        const x2 = `M${xy(a[0])}L${xy(a[1])}M${xy(b[0])}L${xy(b[1])}`; if (m.a0) o += `<path class="xw" style="opacity:${al * .8}" d="${x2}"/>`; /* white under the thin lines that cross the picture */
        o += `<path class="xt${m.a0 ? ' xn' : ''}" style="opacity:${al}" d="${x2}"/><path style="opacity:${al}" d="M${xy(A)}L${xy(B)}${[A, B].map(p => `M${(p.x - k).toFixed(1)} ${(p.y + k).toFixed(1)}L${(p.x + k).toFixed(1)} ${(p.y - k).toFixed(1)}`).join('')}"/>`;
        x = (A.x + B.x) / 2 + nx * g; y = (A.y + B.y) / 2 + ny * g;
      } else { const A = pt(m.p[0], m.s), r = [A.x - m.w0 / 2, A.y - 13, A.x + m.w0 / 2, A.y + 13]; x = A.x; y = A.y; if (used.some(q => r[0] < q[2] + 3 && r[2] > q[0] - 3 && r[1] < q[3] + 3 && r[3] > q[1] - 3)) al = 0; else used.push(r); }
      m.e.style.opacity = al; m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    }
    ov.innerHTML = o;
  };
  /* storey under the pointer */
  const inside = (P, x, y) => { let c = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > y) !== (P[j].y > y) && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; return c; };
  function hit(x, y) { if (!cam) return -1; for (const s of ORD) { if (S.p[s] < .5) continue; const [Q, a, b] = BOX[s], F = h => (s === 5 ? rect(S.bx) : Q).map(p => scr([p[0], p[1], h + S.l[s]])); if (inside(F(s === 5 ? -.9 : a), x, y) || (s < 4 && inside(F(b), x, y)) || (s === 4 && inside(F(9.5), x, y))) return s; } return -1; }
  function hover(s) { if (s === hov) return; hov = s; rows.forEach(r => r.classList.toggle('on', ST(r.dataset.h) === s)); st && st.classList.toggle('hit', s >= 0); liftMove(scrollY); idle(); }
  const go = s => { const b = btn.find(b => b.dataset.n === NM(s)); b && b.click(); };
  rows.forEach(r => { const s = ST(r.dataset.h); r.addEventListener('pointerenter', e => e.pointerType === 'mouse' && hover(s)); r.addEventListener('pointerleave', () => hover(-1)); r.addEventListener('focusin', () => hover(s)); r.addEventListener('focusout', () => hover(-1)); });
  btn.forEach(b => { const s = ST(b.dataset.n); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && f < .3 && HM && hover(s)); b.addEventListener('pointerleave', () => hover(-1)); });
  if (lab && !HM && !lab.dataset.slug) $$('[data-s]', lab).forEach(l => { const w = where(l.dataset.s), set = on => { if (V.aud && V.aud === V[w.n]) { over.aud = on && w.i ? V[w.n].alt[w.i][2] : null; } else pin = on ? w : null; ui(); idle(); liftMove(scrollY); }; l.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(1)); l.addEventListener('pointerleave', e => e.pointerType === 'mouse' && set(0)); l.addEventListener('focusin', () => set(1)); l.addEventListener('focusout', () => set(0)); });
  /* prices: three choices */
  const PN = { d: ['vienas aukštas', 'visas pastatas'], r: ['taškų debesis', 'brėžinys', 'modelis'], t: ['mažesnis detalumas', 'didesnis detalumas'] };
  const priced = () => { const n = PR.d + Math.min(1, PR.r) + PR.t, w = ['d', 'r', 't'].map(q => PN[q][PR[q]]).join(', '); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(PR[b.dataset.p] === +b.dataset.v))); $$('.stp i').forEach((e, i) => e.classList.toggle('on', i <= n)); const o = $('.stp b'); if (o) o.textContent = w[0].toUpperCase() + w.slice(1); const m = $('textarea[name=zinute]'); if (m && (!m.value || m.dataset.auto === m.value)) m.value = m.dataset.auto = priced.on ? w[0].toUpperCase() + w.slice(1) + '. ' : ''; };
  $$('[data-p]').forEach(b => b.addEventListener('click', () => { PR[b.dataset.p] = +b.dataset.v; priced.on = 1; priced(); ui(); idle(); })); if ($('[data-p]')) priced();
  $$('.cat [data-find]').forEach(i => i.addEventListener('input', () => setTimeout(() => { FND = i.value.trim() ? $$('.grp', lab).filter(g => g.offsetParent).map(g => g.dataset.f) : null; again(); ui(); idle(); }, 60)));
  $$('.fl [data-s]').forEach(l => { const set = on => { const i = on ? byService(l.dataset.s) : -1; if (on && i < 0) return; if (on) { HOVER[cur] = i; over[cur] = i ? V[cur].alt[i][2] : null; } else { delete HOVER[cur]; const j = ALT[cur] || 0; over[cur] = j ? V[cur].alt[j][2] : null; } ui(); idle(); }; l.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(1)); l.addEventListener('pointerleave', e => e.pointerType === 'mouse' && set(0)); l.addEventListener('focusin', () => setTimeout(() => document.activeElement === l && set(1), 420)); l.addEventListener('focusout', () => set(0)); });
  if (st) {
    st.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.i) { ALT[cur] = +b.dataset.i; pick(cur, +b.dataset.i); } else if (b && b.dataset.turn) { azT += 90 * b.dataset.turn; idle(); } });
    const cv = $('canvas', st); let x0 = null, y0 = 0, moved = 0; cv.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; moved = 0; });
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); if (e.pointerType === 'mouse' && f < .3 && HM && x0 == null) hover(hit(e.clientX - r.left, e.clientY - r.top)); if (x0 != null && Math.abs(e.clientX - x0) > 56 && Math.abs(e.clientX - x0) > Math.abs(e.clientY - y0) * 1.4) { azT += e.clientX > x0 ? -90 : 90; x0 = null; moved = 1; idle(); } });
    cv.addEventListener('pointerup', e => { if (x0 != null && !moved && Math.hypot(e.clientX - x0, e.clientY - y0) < 8) { const r = cv.getBoundingClientRect(), s = hit(e.clientX - r.left, e.clientY - r.top); if (s >= 0 && (HM || CT)) go(s); } x0 = null; }); cv.addEventListener('pointercancel', () => { x0 = null; }); cv.addEventListener('pointerleave', () => { x0 = null; hover(-1); });
  }
  function again() { measure(); onScroll(); } addEventListener('scroll', onScroll, { passive: true }); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; free(); } again(); }); addEventListener('load', again); document.fonts && document.fonts.ready.then(() => { free(); again(); }); free(); again(); ui();
  /* the points are late: a still picture stands in for them */
  setTimeout(() => { body.classList.add('late'); const s = $(HM ? '.hero .fig source' : '.sw .fig source'); if (live && !born && PH.matches && s && !CT) st.style.background = `#fff url(${s.srcset}) ${HM ? '51% 0/auto var(--h)' : '50%/contain'} no-repeat`; }, 1400);
  if (lab && window.ResizeObserver) { let q = 0; new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(again); }).observe(lab); }
  LOW.addEventListener('change', () => { mode(); free(); again(); idle(); });
  if (can) { sh = G.shader(SH); pm = G.prog(MV, MF); py = G.prog(YV, YF); solids().catch(plain); load('a'); const cv = $('canvas', st), m = () => { const b = cv.getBoundingClientRect(); box.w = b.width || 700; box.h = b.height || 780; box.vis = PH.matches ? st.clientHeight : box.h; const q = Math.max(1, Math.min(2, TM.slow ? 1.25 : 2)); G.opt.w = Math.round(box.w * q); G.opt.h = Math.round(box.h * q); idle(); liftMove(scrollY); }; m(); new ResizeObserver(m).observe(cv); new IntersectionObserver(e => { shown = e[e.length - 1].isIntersecting; idle(); }).observe(st); document.addEventListener('visibilitychange', idle); }
})();
