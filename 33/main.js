/* 33 Gyvas skenavimas. One stage with real scans stands beside the text; the text says which view it needs (data-v), the scanner beam passes and shows it.
   V: one line per view. To show another object, change the files in CL and the numbers in V; the rest of the page does not know what is scanned. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], { clamp } = TM, body = document.body, st = $('.st');
  if (!st) return; /* every page of this design has the stage */
  const D = '../duom/d33/', BG = [27 / 255, 41 / 255, 104 / 255], cv = $('canvas', st), still = $('.still', st), free = $('.fr', st);

  /* ---- scans: files from coarse to fine, how many of them a phone takes, point size (m), the way the scanner passes: [x, y, 0 turns round x,y | 1 along y | 2 along x, start or scale] ---- */
  const CL = {
    a: { f: ['a0', 'a1', 'a2', 'a3'], ph: 2, s: [1.2, .78, .44, .34], S: [58, -90, 0, .12], k: 0, th: .5 },
    b: { f: ['b0', 'b1', 'b2', 'b3'], ph: 3, s: [.5, .29, .155, .096], S: [-678.4, 762.3, 0, .35], k: 1, th: .22 },
    s: { f: ['s0', 's1', 's2', 's3'], ph: 3, s: [.95, .58, .31, .28], S: [0, 0, 1, 1 / 98], k: 2, th: .3 },
    g: { f: ['g0'], ph: 1, s: [.078], S: [-692, 0, 2, 1 / 27], k: 3, th: .05 },
    w: { f: ['w0', 'w1'], ph: 1, s: [.215, .096], S: [-692.5, 0, 2, 1 / 28], k: 4, th: .05 }
  };
  /* modes: 0 dim, 1 height, 2 true colours, 3 lines, 4 plaster, 5 kinds of surface, 6 deviation, 7 nothing */
  const M = { h: 1, c: 2, l: 3, p: 4, t: 5, d: 6 };
  /* view: c scan · v [turn, tilt, distance, target x, y, z, field of view] · z heights for the colours · m mode · t modes to choose · o zero height · l step of the legend · mk points whose height is written
     cut height of the cut · also/alsoCut a second scan as an outline · mod walls as a model · sel only this kind of surface in full colour · pic a picture instead of a scan */
  const V = {
    pradzia: { s: 'Tikras skenavimas: spalva rodo aukštį nuo kiemo', c: 'a', v: [210, 15, 214, 64, -88, 158, 34], z: [146, 190], m: 'h', t: 'hcl', o: 151.8, l: 10, ar: 1.12, mk: [[70.64, -51.66, 189.63], [10.34, -131.51, 182.61, 1], [71.36, -143.08, 181.48, 1], [23.03, -50.67, 181.03, 1]] },
    /* clients */
    architektai: { s: 'Bokštų aukštis nuo kiemo, metrais', c: 'a', v: [172, 15, 124, 80, -50, 166, 34], z: [148, 189], m: 'h', t: 'hcl', o: 151.8, l: 10, ar: 1.05, mk: [[70.64, -51.66, 189.63], [101.72, -49.32, 181.91]] },
    statyba: { s: 'Antras aukštas, perpjautas 1,2 m virš grindų', c: 'b', v: [147, 42, 38.3, -678, 760.7, 20.7, 33], z: [22.88, 24.58], m: 'h', ln: 2, t: 'hcl', o: 23.385, l: .5, cut: 24.55, cw: .05, only: 1, cap: 1, ar: 1.36 },
    pramone: { s: 'Grindų nelygumai, reljefas padidintas 14 kartų', c: 'g', v: [206, 40, 36, -678.4, 761.6, 22.9, 32], z: [23.3, 23.5], m: 'd', o: 23.385, l: 25, ex: 14, mod: 1, wall: .13, ar: 1.46 },
    savivaldybe: { s: 'Gatvė, nuskenuota važiuojant automobiliu', c: 's', v: [200, 21, 72, 3, 44, 2, 34], z: [-1.4, 12], m: 'h', t: 'hct', l: 2, ar: 1.1, lum: .8, mk: [[1.73, 24.33, 9.19], [14.02, 41.45, 13.84], [-11.72, 51.92, 13.63, 1]] },
    valdytojai: { s: 'Patalpų plotai iš skenavimo', c: 'b', v: [180, 89, 60, -678.45, 762.3, 23.4, 18.6], z: [22.88, 24.58], m: 'h', t: 'hc', cut: 24.55, cw: .05, only: 1, cap: 1, ar: 1.32, o: 23.385, l: .5, rooms: 1 },
    /* services */
    'pastatu-breziniai': { s: 'Mūsų nubraižytas fasadas ant taškų debesies, aukščiai nuo žemės', c: 'b', v: [180, 2, 177, -678.3, 762, 25.4, 5.4], z: [18, 32.5], m: 'l', ln: 1, t: 'hcl', o: 18.1, l: 5, th: .07, ar: 1.7, mk: [[-668.7, 756, 32.4], [-690.6, 755, 27.4, 1], [-681.6, 762.5, 30.4, 1]] },
    fotogrametrija: { s: 'Mūras ir stogai tikromis spalvomis', c: 'a', v: [221, 13, 92, 78, -46, 169, 36], z: [146, 190], m: 'c', t: 'hcl', o: 151.8, l: 10 },
    ortofoto: { s: 'Vaizdas tiesiai iš viršaus, visur vienas mastelis', c: 'a', v: [180, 89.4, 2400, 60, -91, 152, 5.4], z: [146, 190], m: 'c', t: 'hc', o: 151.8, l: 10, ar: 1 },
    'teksturuoti-modeliai': { s: 'Pavyzdinis skenavimas: forma ir tikros spalvos kartu', c: 'a', v: [25, 22, 215, 62, -84, 160, 34], z: [146, 190], m: 'c', t: 'hc', o: 151.8, l: 10, ar: 1.1 },
    'modeliai-maketams': { s: 'Tik forma, kaip ją mato 3D spausdintuvas', c: 'a', v: [214, 27, 244, 60, -88, 158, 34], z: [146, 190], m: 'p', ar: 1.1 },
    'pastatu-skenavimas': { s: 'Pastatas ir kiemas, kaip juos užfiksavo skeneris', c: 'b', v: [144, 18, 50, -678.3, 761.6, 23.1, 28], z: [18, 32.5], m: 'c', ln: 1, t: 'hcl', o: 18.1, l: 5, th: .07, ar: 1.3 },
    'statybos-kontrole': { s: 'Kiek sienos nukrypusios nuo vertikalios plokštumos', c: 'w', v: [322, 16, 60, -678.4, 762, 23.8, 22], z: [18, 32], m: 'd', l: 10, ar: 1.5 },
    deformacijos: { s: 'Balta – vertikalu, mėtinė – išsikišę, žydra – įlinkę', c: 'w', v: [0, 2, 136, -678, 762, 25, 7.4], z: [18, 32], m: 'd', l: 10, ar: 1.86 },
    'reljefo-modeliai': { s: 'Žemė be pastatų ir medžių, linijos kas 1 m', c: 'a', v: [200, 38, 250, 60, -88, 152, 34], z: [148.6, 155.4], m: 'h', o: 151.8, l: 1, only: 1, iso: 1, ar: 1.1 },
    'modeliavimas-is-tasku-debesies': { s: 'Priekyje dar taškai, už jų – jau modelis', c: 'b', v: [147, 42, 38.3, -678, 760.7, 20.7, 33], z: [22.88, 24.58], m: 'c', cut: 24.55, cw: .05, only: 1, mod: 1, stop: .5, ar: 1.24 },
    'irenginiu-skenavimas': { s: 'Skeneris gamykloje tarp vamzdynų ir įrenginių', pic: 'mep' },
    'grindu-lygumas': { s: 'Balta – lygu, mėtinė – aukščiau, žydra – žemiau', c: 'g', v: [180, 88, 60, -678.45, 762.3, 23.4, 18.6], z: [23.3, 23.5], m: 'd', l: 25, ex: 1, mod: 1, wall: .13, ar: 1.32 },
    'turiu-skaiciavimai': { s: 'Statybos aikštelės modelis tūriams skaičiuoti', pic: 'kasinys-modelis' },
    'matavimai-dronu': { s: 'Visa teritorija iš oro', c: 'a', v: [150, 44, 250, 62, -90, 156, 34], z: [146, 190], m: 'c', t: 'hc', o: 151.8, l: 10, ar: 1.1 },
    'mobilusis-skenavimas': { s: 'Taip gatvę mato važiuojantis skeneris', c: 's', v: [186, 6, 46, 0, 42, 3, 42], z: [-1.4, 12], m: 'h', t: 'hct', l: 2, lum: .8, ar: 1.1 },
    'gatviu-panoramos': { s: 'Gatvė tikromis spalvomis', c: 's', v: [188, 3, 20, 1, 24, 3.6, 62], z: [-1.4, 12], m: 'c', t: 'hc', l: 2, ar: 1.2 },
    'kelio-zenklu-duomenu-baze': { s: 'Kelio ženklai ir jų viršaus aukštis nuo dangos', c: 's', v: [214, 9, 21, 8.8, 16, 2.2, 34], z: [-1.4, 8], m: 'c', t: 'hct', l: 2, ar: 1.05, lum: .8, mk: [[7.78, 19.06, 4.47], [10.7, 12.21, 3.59]] },
    'gis-duomenu-bazes': { s: 'Dangos, medžiai ir stulpai atskirais sluoksniais', c: 's', v: [196, 56, 92, 3, 45, 0, 34], z: [-1.4, 12], m: 't', t: 'hct', l: 2, ar: .8 },
    'zeldiniu-inventorizacija': { s: 'Medžių aukščiai, išmatuoti taškų debesyje', c: 's', v: [163, 17, 74, -1, 62, 5, 34], z: [0, 16], m: 'h', t: 'hct', l: 2, sel: 4, ar: 1.1, mk: [[-15.19, 66.32, 16.99], [10.59, 48.86, 14.08], [-11.72, 51.92, 13.63], [9.49, 91.57, 17]] },
    sedr: { s: 'Kelio ženklai žemėlapyje GIS sistemoje', pic: 'zenklai-gis' },
    'suliniu-skenavimas': { s: 'Šulinio vidus: atvamzdžiai ir jų aukščiai', pic: 'sulinys-debesis' },
    'plotu-ataskaitos': { s: 'Kiekvienos patalpos plotas iš skenavimo', c: 'b', v: [180, 89, 60, -678.45, 762.3, 23.4, 18.6], z: [22.88, 24.58], m: 'h', t: 'hc', cut: 24.55, cw: .05, only: 1, cap: 1, ar: 1.32, o: 23.385, l: .5, rooms: 1 },
    'bim-modeliai': { s: 'Sienų ir laiptų modelis pagal skenavimą', c: 'b', v: [147, 42, 38.3, -678, 760.7, 20.7, 33], z: [22.88, 24.58], m: 'h', cut: 24.55, cw: .05, only: 1, mod: 1, ar: 1.24 },
    /* price page: the same object smaller, drawn, modelled, with fewer points */
    dydis1: { s: 'Vienas pastatas', c: 'a', v: [172, 15, 124, 80, -50, 166, 34], z: [146, 190], m: 'h', o: 151.8, l: 10, ar: 1.05, crop: [[-1, 0, 0, 61], [0, -1, 0, -77]], only: -1 },
    dydis2: { s: 'Visas pastatų ansamblis: daugiau skenavimo vietų', c: 'a', v: [172, 26, 262, 60, -88, 160, 34], z: [146, 190], m: 'h', o: 151.8, l: 10, ar: 1.1 },
    rez1: { s: 'Taškų debesis: užtenka nuskenuoti', c: 'b', v: [147, 42, 38.3, -678, 760.7, 20.7, 33], z: [22.88, 24.58], m: 'c', cut: 24.55, cw: .05, only: 1, ar: 1.24 },
    rez2: { s: 'Brėžinys: linijas reikia nubraižyti', c: 'b', v: [180, 89, 60, -678.45, 762.3, 23.4, 18.6], z: [22.88, 24.58], m: 'l', ln: 2, th: .3, cut: 24.55, cw: .05, only: 1, ar: 1.32 },
    rez3: { s: 'Modelis: kiekviena siena sumodeliuojama', c: 'b', v: [147, 42, 38.3, -678, 760.7, 20.7, 33], z: [22.88, 24.58], m: 'h', cut: 24.55, cw: .05, only: 1, mod: 1, ar: 1.24 },
    det1: { s: 'Mažiau detalių – mažiau darbo', c: 'b', v: [146, 8, 60, -677.2, 758, 24.7, 20.2], z: [18, 32.5], m: 'c', lv: 1, ar: 1.3 },
    det2: { s: 'Daugiau detalių: matyti kiekvienas langas ir karnizas', c: 'b', v: [146, 8, 60, -677.2, 758, 24.7, 20.2], z: [18, 32.5], m: 'c', ar: 1.3 },
    'virtualus-turas': { s: 'Vaizdas iš skenerio vietos: apsidairykite', c: 'b', pano: '27', at: [['27', 'Bokštelis', 192, 8], ['23', 'Bokštelio viršus', 168, 4], ['20', 'Laiptinė', 24, 2]], v: [192, 8, 5, -668, 756.3, 25, 78], z: [18, 22], m: 'c' }
  };
const ROOMS = [[-687.6, 767.75, 23.4, 28.35, 'Kambarys'], [-677.53, 767.75, 23.4, 26.06, 'Kambarys'], [-677.3, 763, 23.4, 22.71, 'Holas'], [-686.23, 759.56, 23.4, 23.62, 'Kambarys'], [-680.98, 758, 23.4, 28.21, 'Kambarys'], [-676.35, 758.97, 23.4, 13.2, 'Kambarys'], [-672.33, 756.96, 23.4, 15.62, 'Kambarys'], [-672.28, 764.21, 23.4, 12.93, 'Kambarys'], [-668.76, 764.49, 23.4, 14.52, 'Kambarys'], [-681.99, 767.7, 23.4, 15.97, 'Laiptinė'], [-668.85, 755.69, 23.4, 6.13], [-672.99, 761.74, 23.4, 7.36], [-669.51, 758.67, 23.4, 5.86], [-687.99, 764.2, 23.4, 6.61], [-682.1, 761.98, 23.4, 6.51], [-685.35, 764.22, 23.4, 4.8]];
  const small = () => TM.phone || innerWidth < 700;
  const NAMES = { h: 'Pagal aukštį', c: 'Tikros spalvos', l: 'Kontūrai', t: 'Dangos ir medžiai', d: 'Nuokrypis' }; /* where our own drawing lies on the scan, the third one is called „Brėžinys“ */

  /* ---- drawing ---- */
  /* the brand strip as a height scale; the ground is its navy, so the lowest place starts a quarter up the strip and never sinks into the ground (the legend says the same) */
  const RAMP = 'vec3 tmRamp(float t){t=.26+.74*clamp(t,0.,1.);return mix(mix(vec3(.106,.161,.408),vec3(.247,.678,.886),smoothstep(.06,.5,t)),vec3(0.,.859,.71),smoothstep(.5,.86,t));}';
  const ORDER = 'float order(vec3 p){return uSc.z<.5?fract(atan(p.x-uSc.x,p.y-uSc.y)/6.283185+uSc.w):uSc.z<1.5?(p.y-uSc.y)*uSc.w:(p.x-uSc.x)*uSc.w;}';
  const SH = {
    head: RAMP + 'uniform vec4 uSc,uKd;uniform vec3 uBgc;uniform float uIso,uDp;flat out vec4 vG;' + ORDER,
    /* uA: z from, z to, mode before the beam, mode after it; uB: beam 0…1, visible 0…1, relief ×, thin out at the left; uKd: kind of scan, share of the photograph in the height colour, ground only, chosen kind of surface */
    pos: 'float e8=floor(float(q.w)/257.+.5),k=uKd.x,so=order(p),md=so<uB.x?uA.w:uA.z,bm=uB.x>.001&&uB.x<.999?1.-smoothstep(0.,uSc.z<.5?.007:.011,abs(so-uB.x)):0.;' +
      'float pl=0.,cs=0.;if(k<.5){pl=step(150.,e8);size*=pl>.5?1.3:e8>50.?2.3:1.;}else if(k<1.5){cs=floor(e8/60.+.5);pl=step(.5,cs)*step(cs,2.5);size*=cs>.5&&cs<1.5?3.6:cs>1.5&&cs<2.5?1.5:e8>cs*60.+9.?1.85:1.;}else if(k<2.5){cs=floor(e8/40.+.5);pl=step(3.5,cs)*step(cs,4.5);size*=cs>.5&&cs<3.5?1.55:.8;}else if(k>3.5&&e8<4.)size*=2.1;' +
      'float dv=(e8/255.-.5)*(k<3.5?120.:100.);if(k>2.5&&k<3.5)p.z+=dv*uB.z*.001;' +
      'if((md>6.5&&md<7.5)||((md>7.5||(md>2.5&&md<3.5))&&pl>.5)||(uKd.z>.5&&k<.5&&(e8<50.||e8>150.))||(uKd.z<-.5&&pl>.5)||(uKd.z>.5&&k>.5&&k<1.5&&pl>.5)){gl_Position=vec4(2.);gl_PointSize=0.;return;}size*=1.+bm*.6;',
    col: 'float gd=k<.5?step(50.,e8)*step(e8,150.):k<1.5?step(.5,cs)*step(cs,1.5):k<2.5?step(.5,cs)*step(cs,3.5):0.;vG=vec4(0.);if(gd>.5){vec3 un=(uV*vec4(0.,0.,1.,0.)).xyz;float dn=dot(v.xyz,un);vR=clamp(abs(dn)/length(v.xyz),.12,1.);vG=vec4(un,dn);}if(k>1.5&&k<2.5&&cs>5.5)gl_PointSize=min(gl_PointSize*.6,3.*uDp);' +
      'float nx=gl_Position.x/gl_Position.w;if(uB.w>.5&&hash(id+.5)>smoothstep(-.74,-.42,nx)){gl_Position=vec4(2.);gl_PointSize=0.;return;}' +
      'float l=dot(c.rgb,vec3(.3,.59,.11)),cf=uCutW>0.&&uCut[0].z>.5?smoothstep(-uCutW,-uCutW*.55,w.z+uCut[0].w):0.;vec3 h=tmRamp((w.z-uA.x)/(uA.y-uA.x))*mix(1.,.5+l*1.1,uKd.y);if(pl>.5&&k<1.5)h=mix(uBgc,h,.62);if(uKd.w>.5&&abs(cs-uKd.w)>.5)h=mix(uBgc,h,.34);if(uIso>0.){float f=abs(fract(w.z/uIso+.5)-.5)*uIso;h=mix(h,vec3(1.),(1.-smoothstep(uIso*.03,uIso*.06,f))*.85);}' +
      'vK=1.;if(md<.5)col=mix(uBgc,h,.3);else if(md>7.5){col=mix(uBgc,c.rgb*vec3(.8,.9,1.1),.34);cf*=.3;}else if(md<1.5)col=h;else if(md<2.5)col=c.rgb*(pl>.5?.8:1.);else if(md<3.5){col=h;vK=0.;}else if(md<4.5)col=vec3(.93,.95,.97)*(.62+.42*l)*(pl>.5?.72:1.);' +
      'else if(md<5.5)col=(cs<.5?vec3(.882):cs<1.5?vec3(.698,.706,.702):cs<2.5?vec3(.882):cs<3.5?vec3(.247,.678,.886):cs<4.5?vec3(0.,.859,.71):cs<5.5?vec3(1.,.612,0.):vec3(.698,.706,.702))*(cs>.5&&cs<1.5?.62+.9*l:.72+.5*l);' +
      'else if(k>3.5&&e8<4.)col=mix(uBgc,vec3(.698,.706,.702)*(.45+.85*l),.62);else{float t=clamp(dv/(k<3.5?60.:32.),-1.,1.);col=mix(vec3(.96,.97,.98),t<0.?vec3(.247,.678,.886):vec3(0.,.859,.71),smoothstep(0.,1.,abs(t)));}col=mix(col,uCutC,cf*(md<.5?.4:1.));col=mix(col,vec3(1.),bm*.9);col=mix(uBgc,col,uB.y);',
    /* transparency of the picture tells the last pass what a point is: 1 surface, .5 line drawing, 0 nothing */
    fs: '#version 300 es\nprecision highp float;in vec3 vC;in float vK;flat in float vR;flat in vec4 vG;uniform mat4 uP;uniform vec2 uVp;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;d.y/=vR;if(dot(d,d)>.25)discard;o=vec4(vC,.5+.5*vK);float z=gl_FragCoord.z;' +
      /* ground: every disc lies in its own plane, so neighbours meet without a step */
      'if(vG.w!=0.){vec2 n=gl_FragCoord.xy/uVp*2.-1.;float t=vG.w/dot(vG.xyz,vec3((n.x+uP[2][0])/uP[0][0],(n.y+uP[2][1])/uP[1][1],-1.));if(t>0.)z=(uP[3][2]/t-uP[2][2])*.5+.5;}gl_FragDepth=z;}'
  };
  /* first pass closes the gaps between points, second shades by depth, towards the navy of the page and never to black, and draws the lines where the depth breaks */
  const QV = '#version 300 es\nout vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
  const LN = 'uniform vec2 uNF,uPx;float ln(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}const vec2 K[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.71,.71),vec2(-.71,-.71),vec2(.71,-.71),vec2(-.71,.71));';
  const FILL = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D uC,uD;uniform float uHole,uTh;out vec4 o;' + LN +
    'void main(){float z=texture(uD,uv).r,l=z>=1.?1e9:ln(z),n=0.,m=1.;vec4 s=vec4(0.);for(int i=0;i<8;i++){vec2 q=uv+K[i]*uPx*uHole;float d=texture(uD,q).r;if(d<1.&&ln(d)<l-uTh){n+=1.;s+=texture(uC,q);m=min(m,d);}}if(n>4.5){o=s/n;gl_FragDepth=m;}else{o=texture(uC,uv);gl_FragDepth=z;}}';
  const POST = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D uC,uD;uniform float uRad,uFoc,uTh,uE,uPersp;uniform vec3 uBg;out vec4 o;' + LN +
    'void main(){float d0=texture(uD,uv).r;vec4 c=texture(uC,uv);bool bg=d0>=1.;float z=bg?0.:ln(d0),e=0.,s=0.,li=0.,L[8];' +
    'for(int i=0;i<8;i++){vec2 q=uv+K[i]*uPx*uRad;float d=texture(uD,q).r;L[i]=d>=1.?-1.:ln(d);if(bg&&d<1.&&texture(uC,q).a<.7)li=1.;}' +
    'if(bg){o=vec4(mix(uBg,vec3(.96,.98,1.),li*uPersp),1.);return;}bool dr=c.a<.7;for(int i=0;i<8;i+=2){float a=L[i],b=L[i+1];if(a<0.||b<0.){e=1.;s+=.5;continue;}e=max(e,smoothstep(uTh*.5,uTh*1.2,abs((a+b)*.5-z)));s+=clamp((z-min(a,b))*uFoc/z*.02,0.,1.);}' +
    'vec3 k=mix(uBg,c.rgb,exp(-s*uE));if(dr)k=mix(mix(uBg,c.rgb,.13),mix(uBg,vec3(.96,.98,1.),uPersp),e);o=vec4(k,1.);}';
  /* walls as a solid model */
  const MV = '#version 300 es\nprecision highp float;layout(location=0) in vec4 a;uniform mat4 uV,uP;uniform vec4 uSc,uB;uniform float uZk,uFz;out vec3 vN;out vec3 vP;out float vO;' + ORDER + 'void main(){vec3 p=vec3(-691.2,753.1,23.385)+vec3(a.xy,uZk<.9?(a.z>1.?a.z*uZk:-uFz*100.):a.z)*.01;float n=a.w;vN=n>99.?vec3(0,0,n-99.):vec3(cos(n*.174533),sin(n*.174533),0.);vP=p;vO=order(p);gl_Position=uP*(uV*vec4(p,1.));}';
  const MF = '#version 300 es\nprecision highp float;in vec3 vN;in vec3 vP;in float vO;uniform vec4 uB;uniform vec3 uBgc;uniform float uZk;out vec4 o;void main(){if(uZk>.9&&vO>uB.x)discard;vec3 c;if(vN.z>4.5)c=vec3(.17,.33,.60);else if(vN.z>3.5)c=vec3(.40,.52,.76);else if(vN.z>2.5)c=vec3(.20,.42,.70);else if(vN.z>1.5)c=vec3(.84,.87,.91);else if(vN.z>.5)c=uZk>1.5?vec3(.86,.93,.98):uZk>.9?vec3(0.,.859,.71):vec3(.698,.706,.702);else{float k=dot(normalize(vN),normalize(vec3(.45,-.75,.0)));c=mix(vec3(.42,.52,.76),vec3(.96,.97,.99),smoothstep(-.9,.95,k));}float bm=uZk>.9&&uB.x<.999?1.-smoothstep(0.,.007,uB.x-vO):0.;o=vec4(mix(uBgc,mix(c,vec3(1.),bm),uB.y),1.);}';

  /* the drawing itself: the lines our draughtsmen drew, laid on the scan (kinds: 0 outline, 1 detail, 2 windows and doors, +10 for every next facade; 5 walls of the plan, 6 the rest of the plan) */
  const LV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in float k;uniform mat4 uV,uP;uniform vec4 uSc,uL;uniform vec2 uVp;uniform vec3 uE;out float vS;out float vO;out float vW;out float vK;' + ORDER + 'vec4 at(vec3 p){vec4 e=uV*vec4(p,1.);e.xyz*=1.-uL.y/length(e.xyz);return uP*e;}' +
    'void main(){float f=floor(k/10.),kd=k-f*10.;bool pl=kd>4.5;if(pl!=(uL.z>.5)){gl_Position=vec4(2.);return;}const vec3 O=vec3(-691.2,753.1,23.385);vec3 pa=O+a*.01,pb=O+b*.01;bool big=kd<.5||(pl&&kd<5.5);vW=(big?1.9:1.15)*uL.x;vK=big?1.:kd<1.5?.66:.86;if(!pl){vec2 n=f<.5?vec2(0.,-1.):f<1.5?vec2(1.,0.):f<2.5?vec2(0.,1.):vec2(-1.,0.);vK*=smoothstep(.05,.2,dot(n,normalize(uE.xy-pa.xy)));}vec4 A=at(pa),B=at(pb);vec2 d=(B.xy/B.w-A.xy/A.w)*uVp;float l=length(d);d=l>.001?d/l:vec2(1.,0.);float t=float(gl_VertexID&1),s=float(gl_VertexID>>1)*2.-1.;vS=s*(vW*.5+1.);vec4 q=t<.5?A:B;vO=order(t<.5?pa:pb);q.xy+=(vec2(-d.y,d.x)*vS+d*(t*2.-1.)*vW*.5)/uVp*2.*q.w;gl_Position=q;}';
  const LF = '#version 300 es\nprecision highp float;precision highp sampler2D;in float vS;in float vO;in float vW;in float vK;uniform sampler2D uD;uniform vec2 uVp;uniform vec3 uF;out vec4 o;void main(){if((vO>uF.x)==(uF.y>.5))discard;if(texture(uD,gl_FragCoord.xy/uVp).r<gl_FragCoord.z)discard;o=vec4(.95,.98,1.,clamp(vW*.5+.5-abs(vS),0.,1.)*vK*uF.z);}';
  let lp = null, ln = null;
  function loadLines() { if (ln !== null) return; ln = 0; fetch(D + 'l.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b => {
    const h = new Uint32Array(b, 0, 2), m = h[0], k = h[1], B = new Uint8Array(b, 8), out = new Int16Array(k * 8), g = (o, n, i) => { const z = B[o + i] << 8 | B[o + n + i]; return (z >>> 1) ^ -(z & 1); }, S = 2 * m, E = S + 6 * m; let e = 0, j = 0; const s = [0, 0, 0];
    for (let i = 0; i < m; i++) { const p = [0, 1, 2].map(a => s[a] += g(S + a * 2 * m, m, i)); for (let c = 1; c < B[i]; c++, e++) { for (let a = 0; a < 3; a++) { out[j + a] = p[a]; p[a] += g(E + a * 2 * k, k, e); out[j + 3 + a] = p[a]; } out[j + 6] = B[m + i]; j += 8; } }
    const gl = G.gl, va = gl.createVertexArray(), q = gl.createBuffer(); lp = G.prog(LV, LF); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 6], [2, 1, 12]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.SHORT, false, 16, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); ln = { va, n: k }; dirty = 1; idle(0); }).catch(() => 0); }
  function lines(front, vis) {
    const inn = mB === M.l, out = mA === M.l && sw < 1; if (!ln || !ln.va || !(inn || out)) return; const gl = G.gl, u = lp.u; gl.useProgram(lp.p); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(u.uV, false, cam.V); gl.uniformMatrix4fv(u.uP, false, cam.P); gl.uniform4fv(u.uSc, CL.b.S); gl.uniform4f(u.uL, G.dpr * (small() ? .62 : 1), S.ln === 2 ? .4 : .16, S.ln === 2 ? 1 : 0, 0); gl.uniform2f(u.uVp, G.w, G.h); gl.uniform1i(u.uD, 1); gl.uniform3fv(u.uE, cam.eye); gl.uniform3f(u.uF, front, inn ? 1 : 0, vis);
    gl.bindVertexArray(ln.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ln.n); gl.bindVertexArray(null); gl.disable(gl.BLEND);
  }

  /* a room as the scanner sees it from its own place */
  const PV = '#version 300 es\nprecision highp float;in vec2 uv;uniform sampler2D uT;uniform vec4 uA,uB;uniform vec3 uBgc;uniform vec2 uH;out vec4 o;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
    'void main(){vec2 p=(uv*2.-1.-uH)*vec2(uA.w,1.)*uA.z;vec3 d=normalize(vec3(p.x,1.,p.y));float c=cos(uA.y),s=sin(uA.y);d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);float az=atan(d.x,d.y)+uA.x,el=asin(d.z);float i=texture(uT,vec2(fract(az/6.283185),.5-el/3.141593)).g;' +
    'vec3 k=mix(vec3(.07,.11,.28),vec3(.97,.98,1.),pow(i,1.35));float so=uv.x;k=mix(uBgc,k,so<uB.x?1.:.3);if(uB.x>.001&&uB.x<.999)k=mix(k,vec3(1.),(1.-smoothstep(0.,.004,abs(so-uB.x)))*.9);if(uB.z>.5&&hs(floor(gl_FragCoord.xy/uB.w))>smoothstep(.14,.3,uv.x))k=uBgc;o=vec4(mix(uBgc,k,uB.y),1.);}';
  const PAN = {}; let pp = null, pva = null;
  function loadPano(k) { if (PAN[k]) return; PAN[k] = {}; const i = new Image(); i.onload = () => { const gl = G.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); PAN[k].t = t; dirty = 1; idle(0); }; i.src = D + 't' + k + (TM.phone ? '-m' : '') + '.webp'; }
  function drawPano(front, vis, thin) {
    const gl = G.gl, q = cur; if (!pp) { pp = G.prog(QV, PV); pva = gl.createVertexArray(); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.w, G.h); gl.disable(gl.DEPTH_TEST); gl.useProgram(pp.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, PAN[S.pano].t); gl.uniform1i(pp.u.uT, 0);
    gl.uniform4f(pp.u.uA, (q[0] - userAz) * Math.PI / 180, (q[1] - userEl) * Math.PI / 180, q[6] * box.h / box.fh, box.w / box.h); gl.uniform4f(pp.u.uB, front, vis, thin, G.dpr * 1.5); gl.uniform3fv(pp.u.uBgc, BG); gl.uniform2f(pp.u.uH, ((box.x + box.fw / 2) / box.w - .5) * 2, (.5 - (box.y + box.fh / 2) / box.h) * 2); gl.bindVertexArray(pva); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }

  let G = null, sh, pf = null, pm, mod = null;
  let live = !TM.calm && !!window.TM3D && (() => { try { G = TM3D(cv, { dpr: TM.phone ? 2 : 1.5, bg: BG, post: POST }); return !!G; } catch (e) { return false; } })();
  body.classList.add(live ? 'live' : 'flat');

  /* ---- what the visitor sees: state of the stage ---- */
  const N = 13; /* az, el, log distance, x, y, z, tan(fov/2), z from, z to, cut height, relief, -, - */
  const num = v => { const c = v.v; return [c[0], c[1], Math.log(c[2]), c[3], c[4], c[5], Math.tan(c[6] * Math.PI / 360), v.z[0], v.z[1], v.cut || 99, v.ex || 0, 0, 0]; };
  let key = '', S = null, cur = null, to = null, vel = new Float64Array(N), userAz = 0, userEl = 0, mA = 0, mB = 1, sw = 1, swTo = 1, swT = 1, fade = 1, next = null, wish = '', dirty = 1, first = 1, still0 = 1;
  const modeOf = v => M[(wish && v.t && v.t.includes(wish)) ? wish : v.m];
  const E = window.TMS = { V, CL, live, get key() { return key; }, show, set wish(w) { wish = w; if (S) sweep(modeOf(S), 1.1); tools(); } };

  /* ---- data ---- */
  function load(id, deep) {
    const c = CL[id], max = TM.slow ? 1 : TM.phone ? c.ph : c.f.length; c.lv = c.lv || []; c.ask = c.ask || 0; if (c.bad) { c.bad = 0; c.ask = 0; }
    const step = () => { if (c.ask >= (deep ? max : 1)) return; const i = c.ask++; TMC.get(D + c.f[i] + '.bin').then(r => { if (i < 2) c.raw = c.raw || []; if (i < 2) c.raw[i] = r; c.lv[i] = G.cloud(r.o, r.s).add(r.data, r.n); dirty = 1; if (S && S.c === id) count(); idle(0); step(); }).catch(() => { if (!i) { c.bad = (c.tries = (c.tries || 0) + 1); if (c.tries < 3) setTimeout(() => load(id, deep), 1200); else plain(); } }); };
    step();
  }
  /* no data (bad connection): the still pictures take over */
  function plain() { if (!live) return; live = E.live = false; const k = key; body.classList.remove('live', 'drawn'); body.classList.add('flat'); clearMarks(); next = null; key = ''; show(k); }
  function loadModel() { if (mod !== null) return; mod = 0; fetch(D + 'm.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b => { const gl = G.gl; pm = G.prog(MV, MF); const va = gl.createVertexArray(), q = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 8, 0); gl.bindVertexArray(null); const A = new Int16Array(b), n = A.length / 4; let c = 0, f = 0; while (c < n && A[c * 4 + 3] === 100) c++; while (f < n && A[f * 4 + 2] > -40) f++; mod = { va, n, c, f }; /* c: the cut walls, f: the open floor */ dirty = 1; idle(0); }).catch(() => 0); }
  const got = id => CL[id].lv && CL[id].lv[0], ready = v => v.pic ? 1 : v.pano ? PAN[v.pano] && PAN[v.pano].t : got(v.c);

  /* ---- change of view: the same scan turns, another scan fades in and is scanned again ---- */
  const near = (a, b) => a + Math.round((b - a) / 360) * 360;
  function show(k, quick) {
    if (!V[k] || k === key && !next) return; const v = V[k]; if (!live) { key = k; S = v; v.pic ? picture(v) : (picture(v), pic(k)); tools(); return; }
    if (v.pano) loadPano(v.pano); else if (!v.pic) load(v.c, 1); if (v.also) load(v.also, 1); if (v.mod || v.cap) loadModel(); if (v.ln) loadLines();
    userAz = userEl = 0; const change = !S || !!v.pic || S.c !== v.c || !!S.pano !== !!v.pano || (!!S.also) !== (!!v.also), nm = v.pic ? 0 : modeOf(v), n = v.pic ? null : num(v); key = k; picture(v);
    if (!S && v.pic) { S = v; } else if (!S) { S = v; cur = n.slice(); to = n; vel.fill(0); mA = mB = 0; sw = 1; fade = 1; }
    else if (change) { next = { v, n, nm, quick }; }
    else { next = null; n[0] = near(n[0], cur[0]); to = n; if (solid(S) && !solid(v) && mB > 6.5) mB = 0; S = v; sweep(nm, .95, v.stop); }
    clearMarks(); setTimeout(() => key === k && marks(), change ? 700 : 500); tools(); idle(0);
  }
  const solid = v => !!v && !!v.mod && !v.wall;
  function sweep(m, T, stop) { stop = stop || 1; if (m === mB && stop === swTo && !solid(S)) return; mA = sw < .5 && first ? mA : mB; if (solid(S)) { mA = M.h; m = 7; } mB = m; sw = 0; swTo = stop; swT = T; dirty = 1; }

  /* ---- frame ---- */
  let last = 0, box = null, shown = true, running = 0;
  function measure() { const a = st.getBoundingClientRect(), b = free.getBoundingClientRect(), c = cv.getBoundingClientRect(); box = { w: c.width, h: c.height, x: b.left - c.left, y: b.top - c.top, fw: b.width, fh: b.height, sx: c.left - a.left, sy: c.top - a.top }; dirty = 1; }
  function camOf(q) {
    const az = (q[0] + userAz) * Math.PI / 180, el = clamp(q[1] + userEl, -3, 89.4) * Math.PI / 180, d = Math.exp(q[2]), at = [q[3], q[4], q[5]], ar = (S && S.ar) || 1.05;
    const eye = [at[0] + d * Math.sin(az) * Math.cos(el), at[1] + d * Math.cos(az) * Math.cos(el), at[2] + d * Math.sin(el)], k = box.h / box.fh * Math.max(1, ar * box.fh / box.fw);
    return G.cam({ eye, at, fov: 2 * Math.atan(q[6] * k) * 180 / Math.PI, near: Math.max(.4, d * .06), far: d * 3 + 160, shift: [((box.x + box.fw / 2) / box.w - .5) * 2, (.5 - (box.y + box.fh / 2) / box.h) * 2] });
  }
  let cam = null;
  function frame(t) {
    running = 0; if (document.hidden || !shown) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = 0;
    if (next) { fade = Math.max(0, fade - dt / .16); busy = 1; if (fade === 0 && next.v.pic) { S = next.v; next = null; busy = 0; G.begin(BG); G.end(cam || G.cam({ eye: [0, 0, 1], at: [0, 1, 1], fov: 30, near: 1, far: 9 }), { set: post }); count(); } else if (fade === 0 && ready(next.v)) { const v = next.v; S = v; to = next.n; cur = to.slice(); vel.fill(0); cur[0] -= next.quick ? 0 : 14; first = 0; mB = 0; mA = 0; sweep(next.nm, 1.15, v.stop); next = null; count(); } else if (fade === 0) busy = 0; }
    else if (fade < 1 && !S.pic) { fade = Math.min(1, fade + dt / .22); busy = 1; }
    if (cur && to) { let r = 0; const k = 30, c = 2 * Math.sqrt(k); for (let i = 0, h = dt / 2; i < N; i++) { for (let j = 0; j < 2; j++) { const a = k * (to[i] - cur[i]) - c * vel[i]; vel[i] += a * h; cur[i] += vel[i] * h; } r = Math.max(r, Math.abs(vel[i]) / (i === 6 ? .01 : 1), Math.abs(to[i] - cur[i]) / (i === 6 ? .01 : 1)); } if (r < .004) { cur = to.slice(); vel.fill(0); } else busy = 1; }
    if (sw < swTo && !S.pic) { if (ready(S)) sw = Math.min(swTo, sw + dt / swT); busy = 1; }
    if (S && !S.pic && ready(S) && box) { draw(); if (still0 && live) { still0 = 0; body.classList.add('drawn'); } }
    dirty = 0; if (busy || dirty) idle(0);
  }
  function idle() { if (!running) { running = 1; requestAnimationFrame(frame); } }
  const cutOf = (z, crop) => { const a = z < 60 ? [[0, 0, 1, -z]] : []; return crop ? (a.length ? a : [[0, 0, 0, 0]]).concat(crop) : a.length ? a : null; };
  function scan(id, a, b, o) {
    const c = CL[id]; if (!c.lv) return; let n = 0; while (c.lv[n] && n < (S.lv || 9)) n++; if (!n) return; const s = c.s[n - 1] * (o.fat || 1);
    for (let i = 0; i < n; i++) G.points(c.lv[i], cam, { sh, size: s, min: 1.2, max: 70, cut: cutOf(o.cut, o.crop), cutW: o.cw || .05, cutC: o.cc || [1, 1, 1], a, b, set: (u, gl) => { gl.uniform4fv(u.uSc, c.S); gl.uniform4f(u.uKd, c.k, S.lum == null ? .5 : S.lum, o.only || S.only || 0, S.sel || 0); gl.uniform1f(u.uIso, S.iso || 0); gl.uniform1f(u.uDp, G.dpr); gl.uniform2f(u.uVp, G.w, G.h); gl.uniform3fv(u.uBgc, BG); } });
  }
  function draw() {
    const q = cur, thin = TM.phone || innerWidth < 1000 ? 0 : 1; G.begin(BG); cam = camOf(q); const front = E.hold != null ? E.hold : sw >= .999 ? 2 : sw, vis = fade; if (S.pano) return drawPano(front, vis, thin);
    const md = m => S.ln && m === M.l ? 8 : m; scan(S.c, [q[7], q[8], md(mA), md(mB)], [front, vis, q[10], thin], { cut: q[9], cw: S.cw, crop: S.crop });
    if (S.also) scan(S.also, [18.3, 21, 0, 0], [2, vis, 0, thin], { cut: S.alsoCut, cw: .28, fat: 1, only: 1, crop: S.crop });
    if ((S.mod || S.cap) && mod && mod.va) { const gl = G.gl; gl.useProgram(pm.p); gl.uniformMatrix4fv(pm.u.uV, false, cam.V); gl.uniformMatrix4fv(pm.u.uP, false, cam.P); gl.uniform4fv(pm.u.uSc, CL.b.S); gl.uniform4f(pm.u.uB, front, vis, 0, 0); gl.uniform3fv(pm.u.uBgc, BG); gl.uniform1f(pm.u.uZk, S.cap ? 2 : S.wall || 1); gl.uniform1f(pm.u.uFz, .03 + q[10] * .072); gl.bindVertexArray(mod.va); gl.drawArrays(gl.TRIANGLES, 0, S.cap ? mod.c : S.wall ? mod.f : mod.n); gl.bindVertexArray(null); }
    G.end(cam, { set: post }); if (S.ln) lines(front, vis); place();
  }
  function post(k, gl) {
    if (!pf || pf.w !== G.w || pf.h !== G.h) {
      if (pf) { gl.deleteFramebuffer(pf.fb); gl.deleteTexture(pf.c); gl.deleteTexture(pf.d); } const tx = f => { const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, o); gl.texStorage2D(gl.TEXTURE_2D, 1, f, G.w, G.h); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); return o; };
      const c = tx(gl.RGBA8), d = tx(gl.DEPTH_COMPONENT24), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
      pf = { w: G.w, h: G.h, c, d, fb, p: pf ? pf.p : G.prog(QV, FILL), q: gl.getParameter(gl.CURRENT_PROGRAM), va: pf ? pf.va : gl.createVertexArray() };
    }
    const th = S.pic ? 1 : S.th || CL[S.c].th, main = gl.getParameter(gl.CURRENT_PROGRAM), u = pf.p.u; gl.bindFramebuffer(gl.FRAMEBUFFER, pf.fb); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.useProgram(pf.p.p); gl.uniform1i(u.uC, 0); gl.uniform1i(u.uD, 1); gl.uniform2f(u.uNF, cam.near, cam.far); gl.uniform2f(u.uPx, 1 / G.w, 1 / G.h); gl.uniform1f(u.uHole, G.dpr * 1.15); gl.uniform1f(u.uTh, th);
    gl.bindVertexArray(pf.va); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(main);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pf.d); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pf.c);
    gl.uniform1f(k.uRad, G.dpr * .8); gl.uniform1f(k.uFoc, cam.foc); gl.uniform1f(k.uTh, th); gl.uniform1f(k.uE, .8); gl.uniform1f(k.uPersp, fade); /* uPersp: how strong the lines are */
  }

  /* ---- words on the scan ---- */
  const mk = $('.mks', st), tool = $('.tl', st), leg = $('.lg', st), cnt = $('.cn', st), cap = $('.cp', st); let ms = [];
  function clearMarks() { ms.forEach(m => m.e.classList.remove('on')); const old = ms; ms = []; setTimeout(() => old.forEach(m => m.e.remove()), 260); }
  function marks() { if (!mk || !S || !live) return; clearMarks(); const o = S.o || 0; ms = (S.mk || []).filter(m => !(small() && m[3])).map(m => [m, '<span>' + (m[2] < o ? '−' : '+') + TM.num(Math.abs(m[2] - o), 1) + '</span>', 'h']).concat(S.rooms ? ROOMS.filter(r => !small() || r[3] > (innerWidth < 380 ? 13 : 9)).map(r => [r, `<b>${TM.num(r[3], 1)}${small() ? '' : ' m²'}</b>${small() || !r[4] ? '' : '<small>' + r[4] + '</small>'}`, r[4] ? 'n' : 'n nz']) : []).map(([p, h, c]) => { const e = document.createElement('p'); e.className = 'mk ' + c; e.innerHTML = h; mk.append(e); return { p, e, c }; }); place(); requestAnimationFrame(() => ms.forEach((m, i) => setTimeout(() => m.e.classList.add('on'), i * 60))); }
  function place() { if (!cam) return; for (const m of ms) { const a = G.project(cam, m.p); if (!a) { m.e.style.visibility = 'hidden'; continue; } const x = a.x + box.sx, y = a.y + box.sy; m.e.style.visibility = Math.abs(userAz) > 55 && m.c === 'h' ? 'hidden' : ''; m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } if (tip) tipAt(); }
  function count() { if (!cnt || !S) return; if (S.pic || S.pano) { cnt.textContent = ''; return; } const c = CL[S.c]; let n = 0; (c.lv || []).forEach(l => { if (l) n += l.n; }); cnt.textContent = n.toLocaleString('lt-LT') + ' taškų'; }
  function tools() {
    const v = V[key]; if (!v) return; st.classList.toggle('is-pic', !!v.pic); if (cap && v.s) cap.textContent = v.s + (v.rooms && small() ? ', m²' : ''); const on = v.pic ? '' : Object.keys(M).find(k => M[k] === (live ? modeOf(v) : M[v.m]));
    if (tool) { tool.hidden = !live || !(v.t || v.at); if (live && v.at) tool.innerHTML = v.at.map(([k, n]) => `<button type="button" data-p="${k}" aria-pressed="${k === v.pano}">${n}</button>`).join(''); if (live && v.t) tool.innerHTML = [...v.t].map(k => `<button type="button" data-m="${k}" aria-pressed="${k === on}">${k === 'c' && v.cut ? 'Kaip nuskenuota' : k === 'l' && v.ln ? 'Brėžinys' : NAMES[k]}</button>`).join(''); if (live && (v.t || v.at)) tool.insertAdjacentHTML('afterbegin', `<span>${v.t ? 'Rodyti:' : 'Vieta:'}</span>`); }
    if (leg) { const kind = !v.l && on !== 't' ? 'no' : on === 'h' || on === 'd' || on === 't' ? on : 'no', T = []; leg.className = 'lg ' + kind; if (st.classList.contains('mm') !== (kind === 'd')) { st.classList.toggle('mm', kind === 'd'); measure(); }
      if (kind === 'h') { const o = v.o || 0; for (let t = Math.ceil((v.z[0] - o) / v.l) * v.l; t <= v.z[1] - o + 1e-6; t += v.l) T.push([(t + o - v.z[0]) / (v.z[1] - v.z[0]), TM.num(t, v.l < 1 ? 1 : 0) + ' m']); }
      if (kind === 'd') { const R = CL[v.c].k < 3.5 ? 60 : 32; const l = v.l * (small() && v.l > 5 ? 2 : 1); for (let t = -Math.floor(R / l) * l; t <= R; t += l) T.push([.5 + t / R / 2, (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ' mm']); }
      if (kind === 'h' || kind === 'd') leg.innerHTML = '<i></i>' + T.map(([p, t]) => `<span style="bottom:${(p * 100).toFixed(1)}%">${t.replace(/^-/, '−')}</span>`).join(''); else if (kind === 't') leg.innerHTML = [['a', 'Asfaltas'], ['p', 'Trinkelės'], ['z', 'Veja'], ['m', 'Medžiai'], ['s', 'Stulpai, ženklai']].map(([c, t]) => `<b class="${c}">${t}</b>`).join(''); }
  }
  const pv = $('.pv', st);
  function picture(v) { if (!pv) return; if (v.pic) { const i = $('img', pv); i.src = '../img/' + v.pic + '.webp'; i.alt = v.alt || ''; pv.classList.remove('on'); void pv.offsetWidth; pv.classList.add('on'); } else pv.classList.remove('on'); }
  function pic(k) { if (still && still.dataset.k !== k) { still.dataset.k = k; const m = innerWidth < 600, pc = still.closest('picture'); if (pc) $$('source', pc).forEach(x => x.remove()); still.src = D + k + (m ? '-m' : '') + '.webp'; } }

  /* ---- height under the pointer ---- */
  let tip = null, px = 0, py = 0, pick = 0; const tipE = $('.tip', st);
  function tipAt() { const a = G.project(cam, tip.p); if (a) tipE.style.transform = `translate(${(a.x + box.sx).toFixed(1)}px,${(a.y + box.sy).toFixed(1)}px)`; }
  function find() {
    pick = 0; if (!S || S.pic || S.pano || !cam || !tipE || solid(S) || next) return hide(); const c = CL[S.c], VP = cam.VP, W = box.w, H = box.h, R = 9; let best = 1e9, bp = null, bd = 0; const cz = cur[9] < 60 ? cur[9] : 1e9;
    for (const r of c.raw || []) { if (!r) continue; const q = new Uint16Array(r.data), o = r.o, s = r.s, ex = cur[10] * .001; for (let i = 0; i < r.n; i++) { const j = i * 6, x = o[0] + q[j] * s[0], y = o[1] + q[j + 1] * s[1]; let z = o[2] + q[j + 2] * s[2]; if (z > cz) continue; if (c.k === 3) z += ((q[j + 3] / 65535 - .5) * 120) * ex; if (c.k === 4 && q[j + 3] < 1100) continue; const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (w <= 0) continue; const X = ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * W - px; if (X > R || X < -R) continue; const Y = (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * H - py; if (Y > R || Y < -R) continue; const f = w + (X * X + Y * Y) * .02 * w / 100; if (f < best) { best = f; bp = [x, y, z]; bd = q[j + 3] / 65535; } } }
    if (!bp) return hide(); tip = { p: bp }; const dv = c.k > 2.5 ? (bd - .5) * (c.k < 3.5 ? 120 : 100) : null; tipE.innerHTML = '<b>' + (dv == null ? (bp[2] - (S.o || 0) < 0 ? '−' : '+') + TM.num(Math.abs(bp[2] - (S.o || 0)), 1) + ' m' : (dv < -.5 ? '−' : dv > .5 ? '+' : '') + Math.abs(Math.round(dv)) + ' mm') + '</b>'; tipE.classList.add('on'); tipAt();
  }
  function hide() { tip = null; tipE && tipE.classList.remove('on'); }

  if (live) {
    sh = G.shader(SH); measure(); new ResizeObserver(() => { measure(); idle(0); }).observe(st); addEventListener('resize', () => { measure(); idle(0); });
    new IntersectionObserver(e => { shown = e[e.length - 1].isIntersecting; if (shown) { dirty = 1; idle(0); } }).observe(st); document.addEventListener('visibilitychange', () => idle(0));
    /* turning: with the mouse, a finger (sideways), or the two buttons */
    let d = null; free.addEventListener('pointerdown', e => { if (e.button) return; d = { x: e.clientX, y: e.clientY, a: userAz, l: userEl, id: e.pointerId, m: 0 }; hide(); });
    addEventListener('pointermove', e => { if (d && e.pointerId === d.id) { const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.m && Math.hypot(dx, dy) > 4) { d.m = 1; free.setPointerCapture && free.setPointerCapture(d.id); st.classList.add('grab'); } if (d.m) { userAz = d.a + dx * (TM.phone ? .5 : .28); userEl = clamp(d.l + (e.pointerType === 'touch' ? 0 : dy * .16), 4 - to[1], 86 - to[1]); dirty = 1; idle(0); } } });
    const up = e => { if (d && !d.m && e.type === 'pointerup' && e.pointerType !== 'mouse') { const c = cv.getBoundingClientRect(); px = e.clientX - c.left; py = e.clientY - c.top; find(); } d = null; st.classList.remove('grab'); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    free.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || d) return; const c = cv.getBoundingClientRect(); px = e.clientX - c.left; py = e.clientY - c.top; if (!pick) pick = requestAnimationFrame(find); }); free.addEventListener('pointerleave', hide);
    st.addEventListener('click', e => { const b = e.target.closest('[data-m]'), r = e.target.closest('[data-turn]'), p = e.target.closest('[data-p]'); if (p) { const v = V[key], a = v.at.find(x => x[0] === p.dataset.p); v.pano = a[0]; v.v[0] = a[2]; v.v[1] = a[3]; loadPano(a[0]); userAz = userEl = 0; next = { v, n: num(v), nm: modeOf(v), quick: 1 }; tools(); idle(0); } if (b) { wish = b.dataset.m; sweep(modeOf(S), 1.1); tools(); idle(0); } if (r) { spin(+r.dataset.turn * 30); } });
  } else measure();
  function spin(a) { const from = userAz, t0 = performance.now(); (function f(t) { const k = clamp((t - t0) / 600, 0, 1); userAz = from + a * TM.ease(k); dirty = 1; idle(0); if (k < 1) requestAnimationFrame(f); })(t0); }
  E.first = k => { show(k); first = 1; if (live) { mA = mB = 0; sw = 1; const go = () => { if (S && S.pic) return; if (S && ready(S)) { sweep(modeOf(S), 2.2); idle(0); } else setTimeout(go, 60); }; setTimeout(go, 250); } };

  /* ---- the page: the section you read and the row you point at tell the scanner what to show ---- */
  const lab = $('.lab'), secs = $$('[data-sec]', lab), rows = $$('a[data-v],li[data-v]', lab), rail = $$('.rail a', lab), narrow = matchMedia('(max-width:999px)'), side = matchMedia('(max-width:999px) and (max-height:520px)'); let sec = null, row = null, timer = 0;
  const say = (k, d) => { clearTimeout(timer); timer = setTimeout(() => { if (k === key) return; wish = ''; show(k); }, d); };
  const mark = r => { if (r === row) return; row && row.classList.remove('on'); row = r; r && r.classList.add('on'); };
  function read(now) {
    const n = narrow.matches, sb = st.getBoundingClientRect(), line = side.matches ? innerHeight * .52 : n ? Math.max(sb.bottom, 58) + (rail.length ? 104 : 52) : innerHeight * .46; let s = secs[0]; for (const x of secs) if (x.getBoundingClientRect().top <= line) s = x;
    if (s !== sec) { sec = s; rail.forEach(a => { if (a.getAttribute('href') !== '#' + s.id) return a.removeAttribute('aria-current'); a.setAttribute('aria-current', 'true'); const p = a.parentNode; if (p.scrollWidth > p.clientWidth) p.scrollTo({ left: a.offsetLeft - 20, behavior: TM.calm ? 'auto' : 'smooth' }); }); mark(null); if (!now) say(s.dataset.sec, 110); }
    if (n && !now) { let r = null; for (const x of rows) { const b = x.getBoundingClientRect(); if (b.height && b.top <= line && b.bottom > line) r = x; } if (r !== row) { mark(r); say(r ? r.dataset.v : sec.dataset.sec, 150); } }
    return s;
  }
  if (secs.length) {
    let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; read(); }); }, { passive: true });
    rows.forEach(r => { r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { mark(r); say(r.dataset.v, 110); } }); r.addEventListener('focusin', () => { if (!narrow.matches && r.matches(':has(:focus-visible),:focus-visible')) { mark(r); say(r.dataset.v, 60); } }); });
    lab.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; $$('button[data-v]', lab).forEach(x => x.setAttribute('aria-pressed', x === b)); say(b.dataset.v, 0); });
    const s = read(1); E.first(s.dataset.sec);
  } else E.first(st.dataset.v);
  /* cards of finished work: one step left or right */
  $$('[data-roll]').forEach(h => { const l = $(h.dataset.roll), b = $$('[data-by]', h); const upd = () => { b[0].disabled = l.scrollLeft < 8; b[1].disabled = l.scrollLeft > l.scrollWidth - l.clientWidth - 8; }; b.forEach(x => x.addEventListener('click', () => l.scrollBy({ left: +x.dataset.by * (l.firstElementChild.offsetWidth + 24), behavior: TM.calm ? 'auto' : 'smooth' }))); l.addEventListener('scroll', upd, { passive: true }); upd(); });
})();
