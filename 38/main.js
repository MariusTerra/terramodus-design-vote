/* 38 Aukštai: the scanned building taken apart floor by floor, exact isometric view.
   A view (V) says how high every storey is lifted, which are lit and how they are coloured; scrolling goes from view to view like a lift.
   Storeys: 0 ground floor with rooms, 1, 2, 3 gables, 4 street (another scan), 5 yard. Kinds of colouring are listed at look(). */
(() => {
  'use strict';
  const $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)], body = document.body, st = $('.st'), lab = $('.lab'), HM = body.classList.contains('k-home'), CT = body.classList.contains('k-cat');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const D = '../duom/d38/', Z = [18.6, 22.42, 26.42, 30.45, 18.685, 18.6], SE = 1 / Math.sqrt(3), CE = Math.sqrt(2 / 3), PH = matchMedia('(max-width:899px),(max-width:1100px) and (max-aspect-ratio:1/1)');
  const BAY = [[-674.3, 754.74], [-674.3, 755.29], [-666.2, 755.29], [-666.2, 756.35], [-664.44, 757.5], [-664.44, 760.2], [-666.2, 761.6], [-666.2, 762.95], [-666.85, 762.95]], REAR = [[-666.85, 769.55], [-674.25, 769.55], [-674.25, 770.13], [-694.5, 770.13]];
  const ORIEL = [[-686.1, 754.74], [-685.3, 754], [-683.4, 754], [-682.6, 754.74]], W0 = [-694.5, 754.74], FOOT = [[W0, ...BAY, ...REAR], [W0, ...ORIEL, ...BAY, ...REAR], [W0, ...ORIEL, ...BAY, ...REAR], [W0, BAY[0], BAY[1], BAY[2], [-666.2, 762.95], BAY[8], ...REAR]];

  /* ---- shaders ---- */
  const RAMP = 'vec3 tmRamp(float t){t=clamp(t,0.,1.);return mix(mix(vec3(.106,.161,.408),vec3(.247,.678,.886),smoothstep(.06,.5,t)),vec3(0.,.859,.71),smoothstep(.5,.86,t));}';
  const SH = {
    head: RAMP + 'uniform vec4 uL[6],uK[6];uniform vec4 uBx,uCz;uniform vec3 uX;uniform float uPk,uPd;flat out vec4 vN;flat out vec2 vD;' +
      'float q0(float k,float x){return k>8.5&&k<9.5?(x<uX.z?11.:3.):k;}' +
      /* 1 height, 2 true colours, 3 model, 4 plan: walls white, furniture blue, 5 relief with contour lines, 6 kinds of surface, 7 and 8 model with deviations of floor and wall, 9 half points half model, 11 points by height, 12 relief without lines, 20+n only kind n */
      'vec3 look(float k,float cs,float ax,float dk,vec3 w,vec3 c,float l){float sd=ax<.5?.93:ax<1.5?.80:ax<2.5?.95:1.;k=q0(k,w.x);' +
      'if(k<1.5||(k>10.5&&k<11.5)){vec3 h=tmRamp((w.z-18.2)/17.2)*mix(1.,.45+l*1.25,.55)*mix(1.,sd,.6);return cs>.5?mix(h,vec3(.66,.74,.90),.52*sd):h;}if(k<2.5)return pow(c,vec3(.82))*1.06;' +
      'if(k<3.5||(k>6.5&&k<8.5))return vec3(.97,.98,.99)*mix(1.,.62+.5*l,.45)*sd;if(k<4.5)return cs>1.5&&cs<2.5?vec3(.247,.678,.886)*(.72+.5*l):vec3(.98,.985,.99)*mix(1.,.62+.5*l,.3)*sd;' +
      'if(k<5.5||(k>11.5&&k<12.5)){float t=(w.z-17.75)/.95;if(cs>1.5)return vec3(0.,.70,.60)*(.55+.75*l);vec3 h=tmRamp(.06+t*.72);return k<5.5?mix(vec3(1.),h,smoothstep(.055,.10,dk)):h;}' +
      'vec3 a=(cs<.5?vec3(.90,.92,.94):cs<1.5?vec3(.16,.24,.52):cs<2.5?vec3(.247,.678,.886):cs<3.5?vec3(0.,.859,.71):cs<4.5?vec3(.05,.56,.50):vec3(.106,.161,.408))*(cs>.5&&cs<1.5?.75+.9*l:.75+.45*l);' +
      'if(k>19.5)return abs(cs-k+20.)<.5?a:vec3(.945,.955,.965)*(ax>2.5?1.:.93);return a;}',
    pos: 'float e8=floor(float(q.w)/257.+.5),cs=floor(e8/8.),ax=e8-cs*8.,dk=1.,dv=0.;vec3 w0=p;int f=p.z<22.42?0:p.z<26.42?1:p.z<30.45?2:3;' +
      'if(uX.x>3.5){dv=(e8/255.-.5)*100.;cs=8.;ax=2.;}else if(uX.x>2.5){dv=(e8/255.-.5)*50.;cs=7.;ax=3.;f=0;}else if(uX.x>1.5)f=4;else if(uX.x>.5){f=5;if(e8>127.5){dk=(e8-128.)*.01;cs=1.;ax=3.;}p.z=18.6+(p.z-18.6)*uX.y;}' +
      'vec4 L=uL[f],K=uK[f];float vis=L.y;if(cs>6.5){vis=(abs(K.x-cs)<.5?1.-K.z:0.)+(abs(K.y-cs)<.5?K.z:0.);}' +
      'if(vis<.01||hash(id+.7)>vis*1.02||(uX.x<.5&&f==0&&p.z>uCz.x)||(f==4&&(p.x<uBx.x||p.x>uBx.y||p.y<uBx.z||p.y>uBx.w||p.z>uCz.y))){gl_Position=vec4(2.);gl_PointSize=0.;return;}p.z+=L.x;if(ax>2.5&&uX.x>.5&&uX.x<2.5)size*=1.12;' +
      'float pt=mix(q0(K.x,w0.x)>10.5&&q0(K.x,w0.x)<11.5?1.:0.,q0(K.y,w0.x)>10.5&&q0(K.y,w0.x)<11.5?1.:0.,step(.5,K.z));if(pt>.5){if(hash(id+.31)>uPk){gl_Position=vec4(2.);gl_PointSize=0.;return;}size=1.7/uPt.y*uPd;}',
    col: 'float l=dot(c.rgb,vec3(.3,.59,.11));vec3 a;if(cs>6.5){float t=clamp(dv/(cs<7.5?15.:20.),-1.,1.);a=mix(vec3(.955,.965,.975),t<0.?vec3(.16,.50,.86):vec3(0.,.78,.64),smoothstep(0.,.95,abs(t)));}else{a=look(K.x,cs,ax,dk,w0,c.rgb,l);if(K.z>.001)a=mix(a,look(K.y,cs,ax,dk,w0,c.rgb,l),K.z);}' +
      'float gs=ax<.5?.965:ax<1.5?.915:ax<2.5?.955:.985;col=mix(vec3(gs,gs+.004,gs+.008),a,L.z);if(f==0&&uX.x<.5&&uCz.z>.01&&w0.z>uCz.x-.13)col=mix(col,vec3(.106,.161,.408),uCz.z*mix(.3,1.,L.z));vK=pt>.5?-.3:L.z;' +
      'vec3 nw=ax<.5||pt>.5?vec3(0.):ax<1.5?vec3(1.,0.,0.):ax<2.5?vec3(0.,1.,0.):vec3(0.,0.,1.);vec3 nv=(uV*vec4(nw,0.)).xyz;vN=vec4(nv,ax<.5||pt>.5?0.:1.);vD=vec2(gl_PointSize/uPt.y,v.z);',
    /* every point is a small disc lying in its wall or floor, with exact depth: walls become smooth and lines appear only at real edges */
    fs: '#version 300 es\nprecision highp float;in vec3 vC;in float vK;flat in float vR;flat in vec4 vN;flat in vec2 vD;uniform mat4 uP;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;d.y=-d.y;float z=vD.y;' +
      'if(vN.w>.5){float r=max(abs(vN.z),.2),m=length(vN.xy);if(m>.01){vec2 n=vN.xy/m;d+=n*dot(d,n)*(1./r-1.);vec2 e=gl_PointCoord-.5;e.y=-e.y;z-=dot(vN.xy,e*vD.x)/vN.z;}}if(dot(d,d)>.25)discard;o=vec4(vC,.3+.7*vK);gl_FragDepth=clamp((uP[2][2]*z+uP[3][2])*.5+.5,0.,1.);}'
  };
  const QV = '#version 300 es\nout vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
  const LN = 'uniform vec2 uNF,uPx;float ln(float z){return uNF.x+z*(uNF.y-uNF.x);}const vec2 K[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.71,.71),vec2(-.71,-.71),vec2(.71,-.71),vec2(-.71,.71));';
  /* closes the gaps between points; then lines where the depth breaks: navy on what is lit, grey on the rest */
  const FILL = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D uC,uD;uniform float uHole,uTh;out vec4 o;' + LN +
    'void main(){float z=texture(uD,uv).r,l=z>=1.?1e9:ln(z),n=0.,m=1.;vec4 s=vec4(0.);for(int i=0;i<8;i++){vec2 q=uv+K[i]*uPx*uHole;float d=texture(uD,q).r;if(d<1.&&ln(d)<l-uTh){n+=1.;s+=texture(uC,q);m=min(m,d);}}if(n>4.5){o=s/n;gl_FragDepth=m;}else{o=texture(uC,uv);gl_FragDepth=z;}}';
  const POST = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D uC,uD;uniform float uRad,uTh,uE,uPersp;uniform vec3 uBg;out vec4 o;' + LN +
    'void main(){float d0=texture(uD,uv).r;vec4 c=texture(uC,uv);if(d0>=1.){o=vec4(uBg,1.);return;}if(c.a<.2){o=vec4(c.rgb,1.);return;}float z=ln(d0),e=0.,s=0.,rim=0.;' +
    'for(int i=0;i<8;i+=2){vec2 k=K[i]*uPx*uRad;float a=texture(uD,uv+k).r,b=texture(uD,uv-k).r;if(a>=1.||b>=1.){rim=1.;continue;}a=ln(a);b=ln(b);float q=(a+b)*.5-z;e=max(e,smoothstep(uTh*.45,uTh,abs(q))*(q>0.?1.:.55));if(max(a,b)-z>1.6)rim=1.;' +
    'float a2=texture(uD,uv+k*4.).r,b2=texture(uD,uv-k*4.).r;if(a2<1.&&b2<1.){float q2=z-(ln(a2)+ln(b2))*.5;s+=clamp(q2,0.,.8)*(1.-smoothstep(1.,2.2,q2));}}' +
    'float li=clamp((c.a-.3)/.7,0.,1.);vec3 ink=mix(vec3(.64,.66,.67),vec3(.106,.161,.408),li);vec3 k=c.rgb*exp(-s*mix(.10,uE,li));k=mix(k,ink,max(e*mix(1.,.62,li),rim*mix(1.,.9,li)));o=vec4(k,1.);}';
  /* floor plates, 28 cm thick */
  const MV = '#version 300 es\nprecision highp float;layout(location=0) in vec4 a;uniform mat4 uV,uP;uniform vec2 uZ;out float vT;void main(){vT=a.w;vec3 p=vec3(a.xy,uZ.x+uZ.y+a.z);gl_Position=uP*(uV*vec4(p,1.));}';
  const MF = '#version 300 es\nprecision highp float;in float vT;uniform float uLit;out vec4 o;void main(){vec3 c=vT>.5?mix(vec3(1.),vec3(.925,.94,.955),uLit):mix(vec3(.93),vec3(.80,.84,.88),uLit);o=vec4(c,.3+.7*uLit);}';

  let G = null, sh, pf = null, pm, plate = null;
  const LOW = matchMedia('(max-height:479px) and (max-width:999px)'); /* a phone held sideways: still pictures, the text needs the height */
  let live = !TM.calm && !!st && getComputedStyle(st.parentNode).display !== 'none' && !!window.TM3D && (() => { try { G = TM3D($('canvas', st), { dpr: 2, bg: [1, 1, 1], post: POST }); return !!G; } catch (e) { console.error(e); return false; } })();
  const can = live, mode = () => { live = can && !E0.bad && !LOW.matches; body.classList.toggle('live', live); body.classList.toggle('flat', !live); }, E0 = {}; mode();

  /* ---- data ---- */
  const CL = { a: { f: ['a0', 'a1', 'a2'], ph: 2, s: [.27, .172, .108], lv: [], w: 0 }, y: { f: ['y0', 'y1'], ph: 2, s: [.46, .25], lv: [], w: 1 }, g: { f: ['g0', 'g1', 'g2'], ph: 2, s: [.46, .25, .17], lv: [], w: 2 }, f: { f: ['f0'], ph: 1, s: [.17], lv: [], w: 3 }, v: { f: ['v0'], ph: 1, s: [.2], lv: [], w: 4 } };
  function load(id) { const c = CL[id]; if (c.ask) return; c.ask = 1; const max = TM.slow ? 1 : PH.matches ? c.ph : c.f.length; let i = 0; const step = () => { if (i >= max) return; const j = i++; TMC.get(D + c.f[j] + '.bin').then(r => { c.lv[j] = G.cloud(r.o, r.s).add(r.data, r.n); idle(); step(); }).catch(() => { if (!j) { c.ask = 0; c.bad = (c.bad || 0) + 1; if (c.bad < 3) setTimeout(() => load(id), 1200); else if (id === 'a') plain(); } }); }; step(); }
  function plain() { E0.bad = 1; body.classList.remove('drawn'); mode(); }

  /* ---- views ----
     l lift of every storey, p there or not, t lit or grey, k kind of colouring, e metres that must fit into the picture (width, height; phone), c point of the scene at a (share of width and height)
     alt: other ways to show the same storey, with the services they belong to; lg legend, lb labels, dm measured lines */
  const G1 = 22, up = G1 * 1, MID = [-679.5, 762.4], num = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d).replace('.', ',');
  const LV = [0, G1, 2 * G1, 3 * G1, -2 * G1, 0], at = (z, y = .5, x = .5) => ({ c: [...MID, z], a: [x, y] }), one = i => [0, 1, 2, 3, 4, 5].map(j => +(j === i));
  const KINDS = [['Važiuojamoji dalis', '#29407F'], ['Šaligatvis', '#3FADE2'], ['Veja', '#00DBB5'], ['Medžiai', '#0E8F80'], ['Stulpai ir ženklai', '#1B2968']];
  const LG = { h: ['Aukštis nuo pirmo aukšto grindų', '0', '+16,5 m'], r: ['Kiemo aukštis pirmo aukšto grindų atžvilgiu', '−0,9', '0 m'], w: ['Nuokrypis nuo vertikalios plokštumos', '−20', '+20 mm'], f: ['Nuokrypis nuo bendro grindų lygio', '−15', '+15 mm'] };
  const ROOMS = [[-669.76, 759.1, 'Poilsio kambarys', '58,6 m²'], [-676.75, 757.9, 'Kabinetas', '20,4 m²'], [-680.6, 757.6, 'Kabinetas', '22,7 m²'], [-676.6, 764.4, 'Koridorius', '24,7 m²']];
  const V = {
    h: { hero: 1, k: [1, 1, 1, 1, 6, 5], lg: 'h' },
    3: { l: [0, 0, 0, 0, -52, 0], p: [1, 1, 1, 1, 0, 1], t: [1, 1, 1, 1, 0, 1], k: [3, 3, 3, 3, 6, 5], e: [47, 40], ep: [45, 36.5], c: [-679.5, 757.6, 23.6], a: [.55, .53], lg: 'r', cap: 'Kiemo horizontalės kas 10 cm',
      alt: [['Reljefas', 'reljefo-modeliai turiu-skaiciavimai', {}], ['Tikros spalvos', 'matavimai-dronu ortofoto', { k: [2, 2, 2, 2, 6, 2], lg: '', cap: 'Pastatas ir kiemas tikromis spalvomis' }]] },
    2: { l: LV, p: [1, 1, 1, 1, 0, 0], t: one(2), k: [3, 3, 2, 3, 6, 5], e: [34.5, 27], ep: [34, 23.5], ...at(28.6 + G1 * 2, .52), cap: 'Vieno aukšto fasadai tikromis spalvomis', dm: [[[-680.53, 752.9, 26.42], [-676.8, 752.9, 26.42], 2, '3,7 m', [[-680.53, 754.7, 27.4], [-680.53, 754.7, 26.42], [-680.53, 752.5, 26.42]], [[-676.8, 754.7, 27.4], [-676.8, 754.7, 26.42], [-676.8, 752.5, 26.42]]]],
      alt: [['Tikros spalvos', 'fotogrametrija teksturuoti-modeliai', {}], ['Nuokrypiai', 'deformacijos statybos-kontrole', { k: [3, 3, 8, 3, 6, 5], lg: 'w', dm: [], cap: 'Kiek siena nutolusi nuo vertikalės' }]] },
    1: { l: LV, p: [1, 1, 1, 1, 0, 0], t: one(1), k: [3, 9, 3, 3, 6, 5], e: [34.5, 27], ep: [34, 23.5], ...at(24.6 + G1, .52), cap: 'Kairėje – taškų debesis, dešinėje – modelis',
      alt: [['Taškai ir modelis', 'modeliavimas-is-tasku-debesies', {}], ['Taškai', 'pastatu-skenavimas', { k: [3, 11, 3, 3, 6, 5], cap: 'Taškų debesis: spalva rodo aukštį', lg: 'h' }], ['Modelis', 'bim-modeliai modeliai-maketams', { k: [3, 3, 3, 3, 6, 5], cap: 'Aukštas kaip modelis' }]] },
    0: { l: LV, p: [1, 1, 1, 1, 0, 0], t: one(0), k: [4, 3, 3, 3, 6, 5], e: [35, 24], ep: [34.5, 19.5], ...at(19.2), cz: 20.2, cw: 1, cap: 'Patalpos, nupjautos 1,5 m virš grindų', lb: ROOMS.map((r, i) => [[r[0], r[1], 18.7], 0, '', r[3], i]),
      alt: [['Planas', 'pastatu-breziniai plotu-ataskaitos', {}], ['Grindų lygumas', 'grindu-lygumas', { k: [7, 3, 3, 3, 6, 5], lg: 'f', lb: [], cap: 'Kur grindys aukščiau ir kur žemiau' }], ['Tikros spalvos', 'virtualus-turas irenginiu-skenavimas', { k: [2, 3, 3, 3, 6, 5], lb: [], cap: 'Patalpos tikromis spalvomis' }]] },
    '-1': { l: [0, G1, 2 * G1, 3 * G1, -24, 0], p: [1, 1, 1, 1, 1, 0], t: one(4), k: [3, 3, 3, 3, 6, 5], e: [42, 31], ep: [41, 29.5], c: [-680.4, 762.4, -3.4], a: [.5, .6], lg: 'c', cap: 'Kito objekto skenavimas: 34 m gatvės', dm: [[[-679.65, 764.35, 18.82], [-679.65, 764.35, 27.87], 4, '9,05 m']],
      alt: [['Dangos', 'gis-duomenu-bazes sedr zeldiniu-inventorizacija', {}], ['Tikros spalvos', 'mobilusis-skenavimas gatviu-panoramos suliniu-skenavimas', { k: [3, 3, 3, 3, 2, 5], lg: '' }], ['Ženklai', 'kelio-zenklu-duomenu-baze', { k: [3, 3, 3, 3, 25, 5], lg: '' }]] }
  };
  const BASE = { th: 1, pk: 1, l: [0, 0, 0, 0, 0, 0], p: [1, 1, 1, 1, 0, 0], t: [1, 1, 1, 1, 1, 1], cz: 22.42, cw: 0, bx: [-697.4, -663.4, 752, 773], gh: 24, ex: 1, sx: -681 };

  /* inner pages. Service: the building with the floor of the service lifted out, then the floor itself. Catalogue and clients: the whole stack, the floor of the line under the pointer is lit. Prices: size, result and detail change the building */
  const FN = ['3', '2', '1', '0', '-1'], ST = n => n === '-1' ? 4 : +n, where = s => { for (const n of FN) { const i = V[n].alt.findIndex(a => a[1].split(' ').includes(s)); if (i >= 0) return { n, i }; } return null; };
  const WH = { l: [0, 0, 0, 0, -30, 0], p: [1, 1, 1, 1, 0, 0], t: [1, 1, 1, 1, 0, 0], e: [37, 37], ep: [37, 37], c: [-679.5, 762.4, 27], a: [.5, .52], dm: [], lb: [], whole: 1 }, dmTree = (x, y, z, h) => [[x, y, z], [x, y, z + h], 4, num(h, 1).slice(1) + ' m'];
  const SV = {
    'turiu-skaiciavimai': { k: [3, 3, 3, 3, 6, 12], ex: 4, lg: 'r', cap: 'Kiemo aukščiai paveiksle padidinti 4 kartus' },
    'teksturuoti-modeliai': { ...WH, p: [1, 1, 1, 1, 0, 1], t: [1, 1, 1, 1, 0, 1], k: [2, 2, 2, 2, 6, 2], e: [47, 40], ep: [45, 36.5], c: [-679.5, 757.6, 23.6], a: [.55, .53], cap: 'Pastatas ir kiemas tikromis spalvomis' },
    'deformacijos': { ...WH, k: [8, 8, 8, 8, 6, 5], lg: 'w', cap: 'Kiek visas fasadas nutolęs nuo vertikalės' },
    'pastatu-skenavimas': { ...WH, k: [11, 11, 11, 11, 6, 5], lg: 'h', cap: 'Viso pastato taškų debesis: spalva rodo aukštį' },
    'modeliai-maketams': { ...WH, k: [3, 3, 3, 3, 6, 5], cap: 'Visas pastatas kaip modelis' },
    'irenginiu-skenavimas': { nm: 'Įranga', k: [22, 3, 3, 3, 6, 5], lb: [], cap: 'Patalpų įranga ir baldai atskirti nuo sienų' },
    'zeldiniu-inventorizacija': { nm: 'Medžiai', k: [3, 3, 3, 3, 24, 5], lg: '', dm: [dmTree(-689.55, 764.6, 19, 5.3), dmTree(-683.95, 765, 19.01, 5.6)], cap: 'Kito objekto skenavimas: medžiai ir jų aukštis' },
    'kelio-zenklu-duomenu-baze': { k: [3, 3, 3, 3, 25, 5], lg: '', dm: [dmTree(-674.45, 769.7, 19.12, 2.6)], cap: 'Kito objekto skenavimas: ženklai ir stulpai' }
  };
  const OUT = { 3: [0, 0, 0, 5, -30, 0], 2: [0, 0, 6.5, 13, -30, 0], 1: [0, 6.5, 13, 13, -30, 0], 0: [0, 9, 9, 9, -30, 0], '-1': [0, 0, 0, 0, -17, 0] }, OE = { 3: [47.5, 45, 25.4], 2: [37, 47, 33.4], 1: [37, 47, 33.4], 0: [37, 43, 31.4], '-1': [49, 53, 20.6] };
  const STK = { l: [0, 7, 14, 21, -16, 0], p: [1, 1, 1, 1, 1, 0], t: [1, 1, 1, 1, 1, 1], k: [1, 1, 1, 1, 6, 5], e: [50, 67], ep: [70, 53], c: [-679.5, 762.4, 27.8], a: [.5, .5], ap: [.7, .5], lp: .57, lg: 'h', cap: '', whole: 1 };
  const stack = (n, i) => { const w = i ? { ...V[n], ...V[n].alt[i][2] } : V[n], j = ST(n); return { ...STK, t: [0, 1, 2, 3, 4, 5].map(q => q === j ? 1 : 0), ...(CT ? CTK(236) : PL ? CTK(164) : {}), k: STK.k.map((q, m) => m === j ? (n === '3' ? (i ? 2 : 1) : w.k[m]) : q), lg: n === '3' ? 'h' : w.lg, cap: w.cap && n !== '3' ? w.cap : '', cz: w.cz || 22.42, cw: w.cw || 0 }; };
  const CTK = (t = 236) => { const h = box.h, b = 84, H = h - 110; return { e: [50, 70 * H / Math.max(180, h - t - b)], a: [.5, (t + (h - t - b) / 2) / H] }; }; /* catalogue: the stack stands under the heading and the search field */
  const PR = { d: 1, r: 2, t: 1 }; /* prices: size, result, detail */
  const price = () => { const q = PR.r === 1, k = [11, 4, 3][PR.r]; return { l: q && PR.d ? [0, 9, 18, 27, -30, 0] : [0, 0, 0, 0, -30, 0], p: PR.d ? [1, 1, 1, 1, 0, 0] : [1, 0, 0, 0, 0, 0], t: [1, 1, 1, 1, 0, 0], k: [k, k, k, k, 6, 5], e: PR.d ? [37, q ? 60 : 37] : [34, 24], ep: PR.d ? [37, q ? 58 : 37] : [34, 24], c: [-679.5, 762.4, PR.d ? (q ? 40.5 : 27) : 20.4], a: [.5, .52], cz: q ? 20.2 : 22.42, cw: +q, th: PR.t ? 1 : 7, pk: PR.t ? 1 : .2, whole: 1, lg: PR.r ? '' : 'h', cap: PR.r ? 'Pastatas keičiasi pagal jūsų pasirinkimą' : '' }; };
  function pages() {
    const s = lab && lab.dataset.slug, n = lab && lab.dataset.floor, a = body.classList;
    if (s) { const { i } = where(s), w = V[n], c0 = w.alt[i][2].cap || w.cap, o = { ...w.alt[i][2], ...(SV[s] || {}) }, m = { ...w, ...o }, q = OE[n]; w.alt[i] = [o.nm || w.alt[i][0], w.alt[i][1], o]; ALT[n] = i; over[n] = i || SV[s] ? o : null; const j = ST(n), wh = m.whole;
      V.s = { l: OUT[n], p: n === '3' ? [1, 1, 1, 1, 0, 1] : n === '-1' ? [1, 1, 1, 1, 1, 0] : [1, 1, 1, 1, 0, 0], t: wh && n !== '2' ? [1, 1, 1, 1, 0, 0] : n === '3' ? [0, 0, 0, 1, 0, 1] : one(j), k: m.k, e: [q[0], q[1]], ep: [q[0] * 1.55, q[1] * .94], lp: n === '3' ? .7 : n === '-1' ? 1 : .75, c: [-679.5, n === '3' ? 759.4 : 762.4, q[2]], a: [n === '3' ? .555 : .5, .5], ap: [.72, .5], ex: m.ex || 1, cz: m.cz || 22.42, cw: m.cw || 0, lg: m.lg, cap: wh && n === '2' ? c0 : m.cap, whole: 1 }; } /* the caption says what is coloured in the first picture: one storey */
    if (a.contains('k-aud')) { const L = $$('[data-s]', lab).map(e => where(e.dataset.s)).filter(Boolean), N = new Set(L.map(q => q.n)); if (N.size === 1) { const n = [...N][0]; V.aud = V[n]; } else V.aud = { ...STK, t: [0, 1, 2, 3, 4, 5].map(j => L.some(q => ST(q.n) === j) ? 1 : 0) }; }
    if (a.contains('k-pri')) Object.defineProperty(V, 'pr', { get: price });
  }

  /* ---- layout: the picture is measured in shares of its own height, so rows of text and storeys always meet ---- */
  const box = { w: 700, h: 780, vis: 780 }, HERO = { d: { s: .016, x: .088, y: .355, p: .122 }, m: { s: .0109, x: 0, y: .16, p: .185 } };
  const axes = az => { const a = az * Math.PI / 180, x = Math.sin(a) * CE, y = Math.cos(a) * CE, n = Math.hypot(x, y), rx = -y / n, ry = x / n; return { d: [x, y, SE], r: [rx, ry, 0], u: [-SE * ry, SE * rx, x * ry - y * rx] }; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const CORNER = { 135: [-666.85, 769.55], 225: [-666.2, 755.29], 315: [-694.5, 754.74], 45: [-694.5, 770.13] }, SCORNER = { 135: [-663.4, 773], 225: [-663.4, 752], 315: [-697.4, 752], 45: [-697.4, 773] };
  function heroOf(az) {
    const h = box.h, q = PH.matches ? HERO.m : HERO.d, s = q.s * h, c = CORNER[az], A = axes(az), l = [], X = PH.matches ? box.w * .512 : box.w - q.x * h; let c3 = [c[0], c[1], Z[3] + 17]; /* the right corner of the top storey stands beside the first row */
    for (let i = 0; i < 4; i++) l[i] = c3[2] - Z[i] - (3 - i) * q.p * h / (s * CE);
    const g = SCORNER[az], dy = dot(A.u, [g[0] - c[0], g[1] - c[1], 0]); l[4] = c3[2] - Z[4] - (4 * q.p * h + dy * s) / (s * CE); l[5] = l[0];
    return { ...BASE, l, p: [1, 1, 1, 1, 1, 0], s, c: c3, a: [X / box.w, q.y], gh: 7.4 };
  }
  function viewOf(k, az) { let v = typeof k === 'string' ? V[k] : k; if (v.hero) return heroOf(az); const ph = PH.matches, i = ph && !v.whole ? v.t.indexOf(1) : -1; if (i >= 0 && v.t.indexOf(1, i + 1) < 0) { const add = j => (j === 4 ? -1 : j) * 14, z = add(i); v = { ...v, l: v.l.map((q, j) => j === 5 ? q : q + add(j)), c: [v.c[0], v.c[1], v.c[2] + z] }; } if (ph && v.lp) v = { ...v, l: v.l.map((q, j) => j === 4 && v.p[4] === 0 ? q : q * v.lp) }; const e = ph && v.ep || v.e, y0 = ph ? 34 : 0, H = ph ? (v.lp ? box.h - 56 : box.vis - 90) : box.h - 110, a = ph && box.w < 600 && v.ap || v.a, r = { ...BASE, ...v, s: Math.min(box.w / e[0], H / e[1]), a: [a[0], (y0 + a[1] * H) / box.h] }; return v.p[5] && !(ph && v.ap && box.w < 600) ? fit(r, az, y0, H) : r; }
  /* the yard lies on one side of the building: the picture is centred anew for every quarter turn */
  function fit(r, az, y0, H) {
    const A = axes(az), B = [[-694.5, 754.7], [-666.2, 754.7], [-666.2, 770.1], [-694.5, 770.1]], P = [...[[-698.6, 741.4], [-658.6, 741.4], [-658.6, 756.7], [-698.6, 756.7]].map(p => [...p, 18 + r.l[5]]), ...B.map(p => [...p, 35.3 + r.l[3]]), ...B.map(p => [...p, 18.6 + r.l[0]])];
    const m = q => { const V = P.map(p => dot(q, p)), a = Math.min(...V), b = Math.max(...V); return [b - a, (a + b) / 2 - dot(q, r.c)]; }, X = m(A.r), Y = m(A.u); r.s = Math.min(box.w / X[0] * .97, H / Y[0] * .95); r.a = [.5 - X[1] * r.s / box.w, (y0 + H / 2 + Y[1] * r.s) / box.h]; return r;
  }

  /* ---- state ---- */
  const NUM = ['s', 'az', 'cz', 'cw', 'gh', 'ex', 'sx', 'th', 'pk'], ARR = ['l', 'p', 't', 'c', 'a', 'bx'], S = { ...viewOf('h', 135), az: 135 }, E = window.TMA = { CL, V, S, box, view: null, get live() { return live; } };
  let inL = '', pin = null, k = V.h.k.slice(), kb = k.slice(), kt = [0, 0, 0, 0, 0, 0], last = 0, run = 0, shown = 1, cam = null, turn = 0, azT = 135, hov = -1, rate = 11, born = 0, secs = [], f = 0, cur = 'h', over = {}, ALT = {}, first = $('[data-f]') ? $('[data-f]').dataset.f : 'h';
  for (const q of ['l', 'p', 't', 'c', 'a', 'bx']) S[q] = S[q].slice(); pages(); cur = first;
  const kinds = a => a.forEach((v, i) => { if (v !== kb[i]) { if (kt[i] > .5) k[i] = kb[i]; kb[i] = v; kt[i] = 0; } });
  const mixV = (A, B, m) => { if (!B || m <= 0) return A; const o = {}; for (const i of NUM) if (i in A) o[i] = A[i] + (B[i] - A[i]) * m; for (const i of ARR) o[i] = A[i].map((v, j) => v + (B[i][j] - v) * m); o.s = A.s * Math.pow(B.s / A.s, m); for (const j of [4, 5]) o.p[j] = B.p[j] > A.p[j] ? +(m > (j === 4 ? .03 : .8)) : B.p[j] < A.p[j] ? +(m < (j === 4 ? .6 : .2)) : A.p[j]; return o; }; /* street and yard are either there or not */
  /* between floors the storeys pass quickly, so that a picture at rest is always a whole one */
  const pass = () => { const i = Math.floor(f), m = f - i; return i < 1 && !CT ? f : i + (PH.matches ? sm(.34, .66, m) : sm(.14, .86, m)); };
  let FND = null; /* catalogue: the floors that still have something in the list while a word is being searched */
  const wanted = q => { if (pin) return stack(pin.n, pin.i); if (FND) return { ...STK, ...CTK(), t: [0, 1, 2, 3, 4, 5].map(j => FND.some(n => ST(n) === j) ? 1 : 0) }; if (CT && V[q]) return scrollY < 24 ? { ...STK, ...CTK() } : stack(q, 0); const v = V[q], o = over[q]; return o ? { ...v, ...o } : v; };

  /* ---- drawing ---- */
  function camOf() { const A = axes(S.az), d = 300, H = box.h / S.s; return G.cam({ eye: S.c.map((v, i) => v + A.d[i] * d), at: S.c, ortho: H, near: 150, far: 450, shift: [(S.a[0] - .5) * 2, (.5 - S.a[1]) * 2] }); }
  function meshOf() {
    const gl = G.gl, v = [], at = [], m = [-680, 762.4], T = .28; for (const F of FOOT) { const n = F.length, a0 = v.length / 4; for (let i = 0; i < n; i++) { const a = F[i], b = F[(i + 1) % n]; v.push(m[0], m[1], 0, 1, a[0], a[1], 0, 1, b[0], b[1], 0, 1, a[0], a[1], 0, 0, a[0], a[1], -T, 0, b[0], b[1], 0, 0, b[0], b[1], 0, 0, a[0], a[1], -T, 0, b[0], b[1], -T, 0); } at.push([a0, v.length / 4 - a0]); }
    const va = gl.createVertexArray(), q = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); pm = G.prog(MV, MF); return { va, at };
  }
  function cloud(id) {
    const c = CL[id]; let n = 0; while (c.lv[n]) n++; if (!n) return; const L = new Float32Array(24), K = new Float32Array(24); for (let i = 0; i < 6; i++) { L.set([S.l[i], S.p[i], S.t[i], 0], i * 4); K.set([k[i], kb[i], kt[i], 0], i * 4); }
    for (let i = 0; i < n; i++) G.points(c.lv[i], cam, { sh, size: c.s[n - 1], min: 1, max: 60, set: (u, gl) => { gl.uniform4fv(u.uL, L); gl.uniform4fv(u.uK, K); gl.uniform4fv(u.uBx, S.bx); gl.uniform4f(u.uCz, S.cz, S.gh + 18.685, S.cw, 0); gl.uniform3f(u.uX, c.w, S.ex, S.sx); const v = [.15, .098, .062][n - 1] || .062; gl.uniform1f(u.uPk, clamp(Math.pow(S.s * v / 3, 2), .04, 1) * S.pk); gl.uniform1f(u.uPd, px()); } });
  }
  function draw() {
    G.begin([1, 1, 1]); cam = camOf(); const gl = G.gl, has = q => k.includes(q) || kb.includes(q); gl.useProgram(pm.p); gl.uniformMatrix4fv(pm.u.uV, false, cam.V); gl.uniformMatrix4fv(pm.u.uP, false, cam.P); gl.bindVertexArray(plate.va);
    for (let i = 0; i < 4; i++) if (S.p[i] > .5) { gl.uniform2f(pm.u.uZ, Z[i], S.l[i]); gl.uniform1f(pm.u.uLit, S.t[i]); gl.drawArrays(gl.TRIANGLES, ...plate.at[i]); } gl.bindVertexArray(null);
    cloud('a'); if (S.p[4] > .01) { load('g'); cloud('g'); } if (S.p[5] > .01) { load('y'); cloud('y'); } if (has(7)) { load('f'); cloud('f'); } if (has(8)) { load('v'); cloud('v'); } G.end(cam, { set: post }); overlay();
  }
  function post(u, gl) {
    if (!pf || pf.w !== G.w || pf.h !== G.h) {
      if (pf) { gl.deleteFramebuffer(pf.fb); gl.deleteTexture(pf.c); gl.deleteTexture(pf.d); } const tx = f => { const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, o); gl.texStorage2D(gl.TEXTURE_2D, 1, f, G.w, G.h); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); return o; };
      const c = tx(gl.RGBA8), d = tx(gl.DEPTH_COMPONENT24), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
      pf = { w: G.w, h: G.h, c, d, fb, p: pf ? pf.p : G.prog(QV, FILL), va: pf ? pf.va : gl.createVertexArray() };
    }
    const main = gl.getParameter(gl.CURRENT_PROGRAM), v = pf.p.u; gl.bindFramebuffer(gl.FRAMEBUFFER, pf.fb); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.useProgram(pf.p.p); gl.uniform1i(v.uC, 0); gl.uniform1i(v.uD, 1); gl.uniform2f(v.uNF, cam.near, cam.far); gl.uniform2f(v.uPx, 1 / G.w, 1 / G.h); gl.uniform1f(v.uHole, px() * 1.05); gl.uniform1f(v.uTh, .3);
    gl.bindVertexArray(pf.va); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(main);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pf.d); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pf.c); gl.uniform1f(u.uRad, Math.max(.75, px() * .55)); gl.uniform1f(u.uTh, Math.max(.15, 4.4 / S.s) * S.th); gl.uniform1f(u.uE, .28);
  }
  const px = () => G.w / box.w; /* pixels of the picture in one pixel of the page */
  let overlay = () => 0;
  function idle() { if (!run && live) { run = 1; requestAnimationFrame(frame); } }
  function frame(t) {
    run = 0; if (document.hidden || !shown || !CL.a.lv[0]) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = 0;
    if (!born) { born = t; start(); } const r = t - born < 1900 ? 3.4 : rate, q = 1 - Math.exp(-dt * r), T = target(), near = (a, b, e) => Math.abs(a - b) < e;
    for (const i of NUM) if (i in T && i in S) { const e = i === 'az' ? .02 : 2e-3; if (near(T[i], S[i], e)) S[i] = T[i]; else { S[i] += (T[i] - S[i]) * q; busy = 1; } }
    for (const i of ARR) for (let j = 0; j < S[i].length; j++) { const e = i === 'a' ? 2e-4 : 2e-3; if (near(T[i][j], S[i][j], e)) S[i][j] = T[i][j]; else { S[i][j] += (T[i][j] - S[i][j]) * q; busy = 1; } }
    for (let i = 0; i < 6; i++) if (kt[i] < 1 && k[i] !== kb[i]) { kt[i] = Math.min(1, kt[i] + dt / .42); busy = 1; }
    draw(); if (!body.classList.contains('drawn')) body.classList.add('drawn'); if (busy) idle();
  }
  function start() { if (body.classList.contains('late')) { st.style.background = ''; return jump(); } if (first !== 'h' && !CT && f < .1 && !E.view && first !== 'pr') { jump(); if (!PH.matches || 1) S.l = S.l.map((v, i) => i > 3 ? v * .2 : 0); } else if (first === 'h' && f < .1 && !E.view) { const T = heroOf(azT); S.l = [0, 0, 0, 0, 0, 0].map((_, i) => (T.l[1] + T.l[2]) / 2 - (i === 4 ? 1.2 : 0)); } else jump(); }
  function jump() { const T = target(); for (const i of NUM) if (i in T) S[i] = T[i]; for (const i of ARR) S[i] = T[i].slice(); k = kb.slice(); kt = [0, 0, 0, 0, 0, 0]; }

  function target() {
    if (E.view) { const v = V[E.view] || E.view; kinds(v.k); return { ...viewOf(v, azT), az: azT }; }
    const g = pass(), i = Math.min(secs.length - 1, Math.floor(g)), m = g - i, A = secs[i], B = secs[i + 1], a = A ? A.f : first, T = { ...mixV(viewOf(wanted(a), azT), B && viewOf(wanted(B.f), azT), m), az: azT }; let K = wanted(m > .5 && B ? B.f : a).k;
    if (HM && hov >= 0 && f < .3) { const n = hov === 4 ? '-1' : String(hov), v = V[n]; T.t = T.t.map((_, j) => j === hov || (hov === 3 && j === 9) ? 1 : 0); K = K.map((q, j) => j === hov ? (hov === 3 ? 1 : v.k[j]) : q); }
    rate = i < 1 ? 11 : 6.5; kinds(K); return T;
  }
  E.idle = idle; E.jump = () => { jump(); idle(); }; E.over = over; E.wanted = wanted;
  E.set = o => { Object.assign(E, o); idle(); };
  /* ---- page ---- */
  const lift = $('.lift'), cab = $('.cab', lift || body), btn = lift ? $$('a', lift) : [], rows = $$('.rows li'), rw = $('.rows'), AU = $$('.aud [data-s]'), hd = $('.hd'), ov = $('.ov', st || body), lbs = $('.lbs', st || body), un = $('.un', st || body);
  secs = $$('[data-f]').map(e => ({ e, f: e.dataset.f, a: 0 }));
  const norm = a => ((a % 360) + 360) % 360, HOVER = {};
  E.turnTo = z => { azT = z; idle(); };
  const free = () => { const e = $('.srv .top .tx'); if (!e || !live) return; body.style.removeProperty('--h'); if (PH.matches) body.style.setProperty('--h', Math.round(clamp(innerHeight - 108 - e.getBoundingClientRect().bottom - scrollY, st.clientHeight, innerWidth < 600 ? 480 : 760)) + 'px'); };
  function measure() { const y = scrollY, h = hd.offsetHeight; secs.forEach((s, i) => { s.a = i ? s.e.getBoundingClientRect().top + y - h : 0; }); if (lab) lab.end = lab.getBoundingClientRect().bottom + y; }
  const R = () => PH.matches ? innerHeight - hd.offsetHeight - 104 - (live && !CT ? box.vis : 0) : live ? box.h : innerHeight - hd.offsetHeight;
  function onScroll() {
    const y = scrollY, r = R(); let v = 0; for (let i = 1; i < secs.length; i++) v += i === 1 && PH.matches ? (HM ? sm(secs[1].a * .12, secs[1].a * .8, y) : sm(secs[1].a * .3, secs[1].a * .85, y)) : CT ? sm(secs[i].a - r * .42, secs[i].a - r * .1, y) : sm(secs[i].a - r * .8, secs[i].a - r * .22, y); if (v !== f) { f = v; const c = secs[Math.round(f)]; if (c && c.f !== cur) { cur = c.f; ui(); } idle(); }
    if (AU.length && PH.matches && V.aud !== V['-1']) { const m = y < 60 ? null : AU.reduce((a, l) => { const q = l.getBoundingClientRect(), d = Math.abs(q.top + q.height / 2 - hd.offsetHeight - r * .42); return !a || d < a.d ? { d, l } : a; }, null), w = m && m.d < 90 ? where(m.l.dataset.s) : null; if ((w && w.n + w.i) !== (pin && pin.n + pin.i)) { pin = w; ui(); idle(); } AU.forEach(l => l.classList.toggle('cur', !!w && l === m.l)); } /* phone, clients: the line that is read lights its floor */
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
    if (!lift) return; const ph = PH.matches, many = HM || CT, i = many ? step(clamp(CT ? f : f - 1, 0, 4)) : PL ? FN.indexOf(inL) : pin ? FN.indexOf(pin.n) : FN.indexOf(lift.dataset.act), on = FND ? false : many ? ((f > .5 || (CT && y >= 24)) && lab && y < lab.end - innerHeight * .45) || (hov >= 0 && f <= .3) : i >= 0, n = f <= .3 && hov >= 0 && many ? FN.findIndex(a => ST(a) === hov) : i;
    lift.classList.toggle('on', !!on); btn.forEach((b, j) => { if (many) on && j === Math.round(n) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); if (CT) secs.forEach((q, j) => q.e.classList.toggle('cur', !!on && j === Math.round(i)));
    if (ph && live && st && (HM || box.h > box.vis + 2)) { const t = clamp(y / 200, 0, 1), d = box.h - box.vis; st.style.transform = t < 1 ? `translateY(${(-d * (1 - t)).toFixed(1)}px)` : ''; st.classList.toggle('open', t < 1); st.classList.toggle('line', y > 6); const o = clamp(1 - y / 66, 0, 1); if (rw) rw.style.opacity = o < 1 ? o : ''; if (rw) rw.style.visibility = o ? '' : 'hidden'; } else if (st) { st.style.transform = ''; if (rw) rw.style.opacity = rw.style.visibility = ''; }
    if (ph) { cab.style.transform = `translateX(${n * 100}%)`; btn.forEach(b => { b.style.transform = ''; }); return; }
    const H = innerHeight - hd.offsetHeight, home = HM, t = home ? sm(0, box.h * .42, y) : 1, Y = j => { const c = (j - 2) * 55; if (t >= 1) return c; const q = HERO.d, top = hd.getBoundingClientRect().bottom - hd.offsetHeight; return ((q.y + j * q.p) * box.h + (secs[0].e.getBoundingClientRect().top - hd.offsetHeight) - H / 2) * (1 - t) + c * t; };
    btn.forEach((b, j) => { b.style.margin = 0; b.style.transform = `translateY(${Y(j).toFixed(1)}px)`; }); cab.style.transform = `translateY(${(Y(Math.floor(n)) + (Y(Math.min(4, Math.ceil(n))) - Y(Math.floor(n))) * (n % 1)).toFixed(1)}px)`; lift.classList.toggle('apart', t < 1);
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
  let mk = [];
  function marks(v) { lbs.innerHTML = ''; mk = []; const add = (c, h) => { const e = document.createElement('span'); e.className = c; e.innerHTML = h; lbs.append(e); return e; }; for (const r of PH.matches ? (v.lb || []).filter(r => r[4] !== 1) : v.lb || []) mk.push({ p: [r[0]], s: r[1], e: add('rm', `${r[2]}<b>${r[3]}</b>`) }); for (const r of v.dm || []) mk.push({ p: [r[0], r[1]], s: r[2], e: add('dm', r[3]), x: [r[4], r[5]] }); }
  const scr = p => { const q = G.project(cam, p), k = G.dpr / px(); return { x: q.x * k, y: q.y * k }; };
  overlay = () => {
    let o = ''; const pt = (p, s) => scr([p[0], p[1], p[2] + S.l[s]]), az = norm(azT), i = Math.round(f), near1 = E.view ? 1 : 1 - clamp(Math.abs(pass() - i) * 5, 0, 1);
    if (!E.view && f < .3 && HM) { const c = CORNER[az], g = SCORNER[az], q = PH.matches ? HERO.m : HERO.d, a = PH.matches ? clamp(1 - scrollY / 30, 0, 1) : 1 - f / .3; if (c && a > 0) for (let j = 0; j < 5; j++) { const s = 3 - j, A = s < 0 ? pt([g[0], g[1], Z[4]], 4) : pt([c[0], c[1], Z[s]], s), y = (q.y + j * q.p) * box.h, x1 = PH.matches ? box.w * .56 : box.w; if (A) o += `<path class="ld${hov === (s < 0 ? 4 : s) ? ' on' : ''}" style="opacity:${a}" d="M${(A.x + 3).toFixed(1)} ${A.y.toFixed(1)}L${x1} ${y.toFixed(1)}"/>`; } }
    const used = []; for (const m of mk) { const A = pt(m.p[0], m.s), B = m.p[1] && pt(m.p[1], m.s); m.e.style.opacity = near1; for (const q of m.x || []) if (q) o += `<path class="xt" style="opacity:${near1}" d="M${q.map(p => { const a = pt(p, m.s); return a.x.toFixed(1) + ' ' + a.y.toFixed(1); }).join('L')}"/>`; if (B) { const l = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / l, ny = (B.x - A.x) / l, k = 9; o += `<path style="opacity:${near1}" d="M${A.x} ${A.y}L${B.x} ${B.y}M${A.x + nx * k} ${A.y + ny * k}L${A.x - nx * k} ${A.y - ny * k}M${B.x + nx * k} ${B.y + ny * k}L${B.x - nx * k} ${B.y - ny * k}"/>`; } let x = A.x, y = A.y; if (B) { const l = Math.hypot(B.x - A.x, B.y - A.y) || 1; const nx = -(B.y - A.y) / l, ny = (B.x - A.x) / l; m.w = m.w || m.e.offsetWidth; const o = 8 + Math.abs(nx) * m.w / 2 + Math.abs(ny) * 10; x = (A.x + B.x) / 2 + nx * o; y = (A.y + B.y) / 2 + ny * o; } else { m.w = m.w || m.e.offsetWidth; const r = [x - m.w / 2, y - 13, x + m.w / 2, y + 13]; if (used.some(q => r[0] < q[2] - 2 && r[2] > q[0] + 2 && r[1] < q[3] - 2 && r[3] > q[1] + 2)) m.e.style.opacity = 0; else used.push(r); } m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
    ov.innerHTML = o;
  };
  /* storey under the pointer */
  const inside = (P, x, y) => { let c = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > y) !== (P[j].y > y) && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; return c; };
  function hit(x, y) { if (!cam) return -1; const Q = [[-694.5, 754.7], [-666.2, 754.7], [-666.2, 770.1], [-694.5, 770.1]], g = [[-697.4, 752], [-663.4, 752], [-663.4, 773], [-697.4, 773]]; for (const s of [3, 2, 1, 0, 4]) { if (S.p[s] < .5) continue; const F = h => (s === 4 ? g : Q).map(p => scr([p[0], p[1], Z[s] + S.l[s] + h])); if (inside(F(0), x, y) || (s < 4 && inside(F(3.6), x, y))) return s; } return -1; }
  function hover(s) { if (s === hov) return; hov = s; rows.forEach(r => r.classList.toggle('on', ST(r.dataset.h) === s)); st && st.classList.toggle('hit', s >= 0); liftMove(scrollY); idle(); }
  const go = s => { const n = s === 4 ? '-1' : String(s), b = btn.find(b => b.dataset.n === n); b && b.click(); };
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
  if (can) { sh = G.shader(SH); plate = meshOf(); load('a'); const cv = $('canvas', st), m = () => { const b = cv.getBoundingClientRect(); box.w = b.width || 700; box.h = b.height || 780; box.vis = PH.matches ? st.clientHeight : box.h; const q = Math.max(1, Math.min(2, TM.slow ? 1.25 : 2)); G.opt.w = Math.round(box.w * q); G.opt.h = Math.round(box.h * q); idle(); liftMove(scrollY); }; m(); new ResizeObserver(m).observe(cv); new IntersectionObserver(e => { shown = e[e.length - 1].isIntersecting; idle(); }).observe(st); document.addEventListener('visibilitychange', idle); }
})();
