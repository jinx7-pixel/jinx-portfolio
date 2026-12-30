// Koko, the hoodie dost, moves to the part of the page in view (one canvas, one model):
// home: walks aside and says hello, then (not on phones) sits down with a laptop and types the code box; can be picked up and dropped (rides back on a skateboard, or floats down on balloons); points at the two buttons | project cards: excited on a tap | skills: thinks or puts on sunglasses | contact: points at the mail button, love on a tap | footer: sleeps in a bed, a tap wakes Koko for a bye.
// From December to February winter.js adds snow, a muffler and a sled; from 31 December to 5 January newyear.js puts a New Year card in Koko's hands. The rest of the year nothing of either is loaded.
// Raw WebGL2, no library. Loaded last; until it is ready, or if 3D can't run, a still picture stands in.
// It draws only while on screen in a visible tab. Reduced motion: no movement, only the face and the arms change.
{
const box = document.getElementById('dost'), here = document.currentScript.src.replace(/[^/]*$/, '');
const {sin, cos, abs, exp, min, max, hypot, acos, PI} = Math;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 768px)');
const img = box.querySelector('img'), cv = box.querySelector('canvas'), stack = document.querySelector('.project-card-stack'), cards = [...stack.querySelectorAll('.project-card')];
const slots = [document.querySelector('.dost-slot-phone'), document.querySelector('.dost-slot-wide')];

// ---------- the season, by the visitor's own date. ?day=2027-03-01 (or ?day=2026-12-31T23:59:40) on the address shows the page as it is at another time, for checking
let W = null, kit = null, F = null; const day = new URLSearchParams(location.search).get('day') || '', asked = new Date(day.includes('T') ? day : day + 'T12:00'), shift = isNaN(asked) ? 0 : asked - Date.now(), time = () => new Date(Date.now() + shift), month = time().getMonth();
const winter = [11, 0, 1].includes(month), feast = month === 11 && time().getDate() === 31 || month === 0 && time().getDate() < 6;      // F: the New Year card, F.on: it is there

// ---------- face, in the model's own units
const EX = .289, EY = 1.445, FX0 = -.62, FY0 = 1, FW = 1.24, FH = .86, PX = 320;
function paintFace(name) {
  const c = document.createElement('canvas'); c.width = FW * PX; c.height = FH * PX; const g = c.getContext('2d');
  g.setTransform(PX, 0, 0, -PX, -FX0 * PX, (FY0 + FH) * PX); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#17110f';
  const curve = (w, a, b, c, d) => { g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); g.stroke(); };
  for (const s of [-1, 1]) { const x = s * EX;
    if (name === 'happy') curve(.060, [x - .108, EY - .035], [x - .085, EY + .085], [x + .085, EY + .085], [x + .108, EY - .035]);
    if (name === 'excited') { g.lineWidth = .056; g.beginPath(); g.moveTo(x + s * .085, EY + .088); g.lineTo(x - s * .092, EY); g.lineTo(x + s * .085, EY - .088); g.stroke(); }
    if (name === 'sleep') curve(.050, [x - .118, EY + .012], [x - .07, EY - .066], [x + .07, EY - .066], [x + .118, EY + .012]);
    if (name === 'think') { g.fillStyle = '#17110f'; g.beginPath(); g.ellipse(x, EY + .01, .064, .112, 0, 0, 7); g.fill(); }
    if (name === 'love') { g.fillStyle = '#e8432a'; g.beginPath(); g.moveTo(x, EY - .145); g.bezierCurveTo(x - .07, EY - .085, x - .17, EY - .03, x - .165, EY + .06); g.bezierCurveTo(x - .16, EY + .145, x - .04, EY + .155, x, EY + .075); g.bezierCurveTo(x + .04, EY + .155, x + .16, EY + .145, x + .165, EY + .06); g.bezierCurveTo(x + .17, EY - .03, x + .07, EY - .085, x, EY - .145); g.fill(); }
    if (name === 'cool') { g.fillStyle = '#0b0a0d'; g.beginPath(); g.moveTo(0, 1.585); g.bezierCurveTo(.20 * s, 1.625, .46 * s, 1.625, .665 * s, 1.625); g.lineTo(.600 * s, 1.545); g.bezierCurveTo(.590 * s, 1.36, .50 * s, 1.265, .345 * s, 1.265); g.bezierCurveTo(.18 * s, 1.265, .10 * s, 1.36, .078 * s, 1.500); g.lineTo(0, 1.530); g.fill();
      g.strokeStyle = '#8f9bd6'; g.lineWidth = .030; for (const d of [0, .075]) { g.beginPath(); g.moveTo(x - .06 + d, 1.375); g.lineTo(x + .045 + d, 1.52); g.stroke(); } g.strokeStyle = '#17110f'; } }
  if (name === 'sleep' || name === 'cool' || name === 'love') curve(.026, [-.045, 1.232], [-.025, 1.205], [.025, 1.205], [.045, 1.232]);
  if (name === 'excited') { curve(.026, [-.062, 1.275], [-.045, 1.245], [-.015, 1.250], [0, 1.268]); curve(.026, [0, 1.268], [.015, 1.250], [.045, 1.245], [.062, 1.275]); }
  return c;
}

// ---------- shaders: the plush look of the character page, without the fluff shells (under one pixel at this size)
const VERT = `
attribute vec3 position, normal, bent; attribute vec2 am;
uniform float ext, wob, squash; uniform vec3 armA, armD, cam; uniform vec4 lens; uniform float legs, bob; uniform vec3 stepR, stepL; uniform vec4 heel; uniform mat4 bone, model; uniform vec2 sway; uniform float rise, sit;
varying vec3 vP, vO, vN, vB, vW; varying float vA, vM;
void main(){
  float m=floor(am.y*255.+.5); vec3 p=position*2.5, nr=normal, be=bent; vP=p;
  if(dot(armD,armD)>0.){ float t=dot(p-armA,armD), w=smoothstep(-.10,.16,t); p+=armD*clamp(t,0.,.379)*ext;
    p=mix(p,(bone*vec4(p,1.)).xyz,w); nr=mix(nr,mat3(bone)*nr,w); be=mix(be,mat3(bone)*be,w); }
  if(m>1.5&&m<2.5){ float h=max(p.y-2.02,0.); p.xz+=sway*h*(1.+h); p.y-=wob*h*.5; }
  bool leg=legs>.5&&m>.5&&m<1.5;                                             // each foot moves as one piece, a little less at the hem
  if(leg){ float r=smoothstep(-.05,.05,p.x), roll=dot(p.xz-vec2(0.,.03),heel.xy)*mix(heel.w,heel.z,r); p+=mix(stepL,stepR,r)*mix(.62,1.,smoothstep(.26,.10,p.y)); p.y+=roll;
    vec2 q=p.xz-vec2(0.,.057); float out_=length(q/vec2(.555,.505)); p.xz=vec2(0.,.057)+q*mix(1.,min(1.,.86/max(out_,.01)),(1.-sit)*smoothstep(.12,.19,p.y-bob));
    if(sit>0.){ float a=-1.35*sit, C=cos(a), S=sin(a); vec3 o=vec3(sign(p.x)*.05*sit,.17+.13*sit,.10+.30*sit), d=p-vec3(0.,.17,.10); p=o+vec3(d.x,d.y*C-d.z*S,d.y*S+d.z*C); nr=vec3(nr.x,nr.y*C-nr.z*S,nr.y*S+nr.z*C); be=nr; } }      // sitting: the legs lie forward. Otherwise whatever rises to the hem stays inside the hoodie
  if(leg&&legs>1.5) p=vec3(0.,.34,0.);                                        // in bed the legs are under the sheet and not drawn
  vec4 w=model*vec4(p,1.); if(!leg) w.y+=bob; w.y*=1.-squash; w.xz*=1.+squash*.5;
  vW=w.xyz; vN=mat3(model)*nr; vB=mat3(model)*be; vA=am.x; vO=normal; vM=m;
  vec3 r=w.xyz-cam, e=vec3(r.x,r.y*lens.y-r.z*lens.x,r.y*lens.x+r.z*lens.y); gl_Position=vec4(e.x*lens.z,e.y*lens.w-rise*e.z,-e.z*1.0408-1.0204,-e.z); }`;
const FRAG = `
precision highp float; varying vec3 vP, vO, vN, vB, vW; varying float vA, vM;
uniform sampler2D fluff, face; uniform float lid, whole, drop; uniform vec3 cam; uniform vec4 glow;
vec4 part(vec2 p,vec2 c,vec2 h){ vec2 d=p-c; d.y/=max(lid,.05); if(abs(d.x)>h.x||abs(d.y)>h.y) return vec4(0.); vec2 q=c+d; return texture2D(face,vec2((q.x-(${FX0}))/${FW},(q.y-${FY0}.)/${FH})); }
void main(){
  vec3 n=normalize(vN), v=normalize(cam-vW), k=pow(abs(normalize(vO)),vec3(5.)); k/=k.x+k.y+k.z;
  vec4 t=texture2D(fluff,vP.zy*2.5)*k.x+texture2D(fluff,vP.xz*2.5+.37)*k.y+texture2D(fluff,vP.xy*2.5+.71)*k.z;
  float edge=1.-clamp(dot(n,v),0.,1.); vec3 base; bool dark=vM>.5&&vM<1.5||vM>2.5&&vM<3.5;
  if(vM<.5) base=vec3(.885,.650,.500); else if(dark) base=vec3(.0120,.0100,.0105); else if(vM<2.5) base=vec3(.92,.205,.020); else if(vM<4.5) base=vec3(.88,.20,.030); else if(vM<5.5) base=vec3(.83,.575,.405);
  else if(vM<6.5) base=vec3(.42,.41,.56); else if(vM<7.5) base=vec3(.52,.55,.80); else if(vM<8.5) base=vec3(.52,.125,.034); else if(vM<9.5) base=vec3(.20,.085,.040);      // mattress, pillow and hem, sheet, wood
  bool toy=vM>9.5; if(toy) base=vM<10.5?vec3(.24,.25,.44):vM<11.5?vec3(.95,.27,.03):vM<12.5?vec3(.30,.50,1.):vM<13.5?vec3(.07,.24,.98):vM<14.5?vec3(.34,.12,.98):vM<15.5?vec3(.98,.13,.42):vM<16.5?vec3(1.,.30,.03):vM<17.5?vec3(.30,.14,.90):vM<18.5?vec3(.98,.36,.06):vec3(.75,.75,.95);      // laptop, star, screen, four balloons, board, wheels, string
  if(vM>5.5&&!gl_FrontFacing) n=-n;
  vec3 L=normalize(vec3(-.30,.78,.62)); float c=sqrt(max(1.-vA,0.)), vis=mix(.12,1.,smoothstep(c-.42,c+.24,dot(normalize(vB),L)));
  vec3 nn=normalize(n+(t.rgb-.5)*(toy?0.:vM<2.5?.22:.10)); float d=clamp((dot(nn,L)+.38)/1.38,0.,1.); d*=d*.45+.55;
  float up=nn.y*.5+.5; vec3 amb=mix(vec3(.36,.24,.20),vec3(.46,.40,.40),up)*mix(.22,1.,vA);
  vec3 col=base*(amb+vec3(1.02,.93,.83)*d*vis*.98+vec3(.20,.155,.125)*clamp(dot(nn,v),0.,1.)*mix(.35,1.,vA)); col*=mix(vec3(1.),vec3(1.10,.93,.80),(1.-vis)*.5);
  if(toy){ col+=vec3(1.,.96,1.)*pow(max(dot(reflect(-L,n),v),0.),36.)*.55+base*pow(edge,2.5)*.6; if(vM>10.5&&vM<12.5) col=mix(col,base*(vM<11.5?.92:1.5),.92); }
  if(glow.w>0.&&!toy){ vec3 g=glow.xyz-vW; float r=dot(g,g); col+=vec3(.20,.42,1.05)*glow.w*max(dot(nn,g/sqrt(r)),0.)/(1.+r*2.2); }      // light from the laptop's screen
  if(vM>4.5&&vM<5.5){ vec2 q=(vec2(abs(vP.x),vP.y)-vec2(.425,1.300))/vec2(.078,.050); col=mix(col,vec3(.98,.33,.10)*(amb+d*vis*.95),(1.-smoothstep(.80,1.10,length(q)))*.72);
    vec4 e=whole>.5?texture2D(face,vec2((vP.x-(${FX0}))/${FW},(vP.y-drop-${FY0}.)/${FH})):part(vP.xy,vec2(-${EX},${EY}),vec2(.20,.18))+part(vP.xy,vec2(${EX},${EY}),vec2(.20,.18))+part(vP.xy,vec2(0.,1.25),vec2(.085,.10)); e.a=min(e.a,1.);
    col=mix(col,pow(e.rgb/max(e.a,.001),vec3(2.2))*(amb*1.1+d*vis*.9+.02),e.a); }
  // on the dark page the black pads and legs need a lit edge: the site's own blue and violet
  float fz=pow(edge,2.2); vec3 rim=dark?mix(vec3(.30,.20,.62),vec3(.16,.30,.75),smoothstep(-.4,.4,-vW.x)):(vM<.5||vM>5.5&&vM<7.5?vec3(.40,.38,.46):vec3(.40,.17,.10));
  if(vM<2.6||vM>5.5&&!toy||dark) col+=rim*fz*(.35+.65*up)*mix(.25,1.,vA); if(dark) col+=vec3(.012,.012,.020);
  col*=.95+.10*t.a; col=col*(1.+col*.10)/(1.+col*.32); gl_FragColor=vec4(pow(max(col*1.20,0.),vec3(1./2.2)),1.); }`;

// ---------- small matrix helpers (column order, as WebGL wants)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const turn = (x, y, z, a) => { const c = cos(a), s = sin(a), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]; };

// ---------- model
const DIST = 9, SPAN = 1.45, eyeOf = (lean, mid, span, x) => ({s: sin(lean), c: cos(lean), f: DIST / span, eye: [x, mid + sin(lean) * DIST, cos(lean) * DIST]});
const STAND = eyeOf(5 * PI / 180, 1.35, SPAN, 0), BEDSIDE = eyeOf(11 * PI / 180, 1.34, 1.47, -.19);
const AX = .440, AY = .770, DL = hypot(.232, .30), DX = .232 / DL, DY = -.30 / DL;
const WIDE = 2.2, UPPER = .82, LOWER = .34, TALL = 1 + UPPER + LOWER;      // picked up, the canvas is larger than Koko's box, with room for the balloons and the skateboard
let G = null, U = {}, parts = [], tex = {}, mesh = null;
function setup() {
  G = cv.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power'}); if (!G) return false;
  const p = G.createProgram(); for (const [t, s] of [[G.VERTEX_SHADER, VERT], [G.FRAGMENT_SHADER, FRAG]]) { const h = G.createShader(t); G.shaderSource(h, [kit, F].reduce((t, x) => x ? x.shade(t) : t, s)); G.compileShader(h); G.attachShader(p, h); }
  const names = ['position', 'normal', 'bent', 'am']; names.forEach((n, i) => G.bindAttribLocation(p, i, n)); G.linkProgram(p); if (!G.getProgramParameter(p, G.LINK_STATUS)) throw new Error('hoodie shader ' + G.getProgramInfoLog(p)); G.useProgram(p);
  for (const n of ['ext', 'wob', 'squash', 'armA', 'armD', 'cam', 'lens', 'bone', 'model', 'sway', 'fluff', 'face', 'lid', 'legs', 'bob', 'stepR', 'stepL', 'heel', 'whole', 'drop', 'rise', 'sit', 'glow', 'snow', 'card', 'glint']) U[n] = G.getUniformLocation(p, n);
  parts = Object.entries({head: 1, face: 1, body: 0, armR: 2, armL: -2}).map(([k, kind]) => { const m = mesh[k === 'armL' ? 'armR' : k], bin = Uint8Array.from(atob(m.b), c => c.charCodeAt(0)), v = m.v, idx = new Uint16Array(bin.buffer.slice(v * 14));
    if (k === 'armL') { const q = new Int16Array(bin.buffer, 0, v * 3), s = new Int8Array(bin.buffer, v * 6, v * 6); for (let i = 0; i < q.length; i += 3) q[i] *= -1; for (let i = 0; i < s.length; i += 3) s[i] *= -1; for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } }   // the other arm is this one mirrored
    const vao = G.createVertexArray(); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, bin.subarray(0, v * 14), G.STATIC_DRAW);
    [[3, G.SHORT, 0], [3, G.BYTE, 6], [3, G.BYTE, 9], [2, G.UNSIGNED_BYTE, 12]].forEach(([n, type, at], i) => { G.vertexAttribPointer(i, n, type, true, 0, v * at); G.enableVertexAttribArray(i); });
    G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, idx, G.STATIC_DRAW); return {vao, n: idx.length, kind}; });
  const put = (src, w) => { const t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); src ? G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, src) : G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, 64, 64, 0, G.RGBA, G.UNSIGNED_BYTE, Uint8Array.from({length: 16384}, () => Math.random() * 256));
    G.generateMipmap(G.TEXTURE_2D); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, w); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, w); return t; };
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false); tex.fluff = put(null, G.REPEAT);
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, true); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); for (const n of ['happy', 'excited', 'think', 'cool', 'love', 'sleep']) tex[n] = put(paintFace(n), G.CLAMP_TO_EDGE);
  G.uniform1i(U.fluff, 1); G.uniform1i(U.face, 0); G.activeTexture(G.TEXTURE1); G.bindTexture(G.TEXTURE_2D, tex.fluff); G.activeTexture(G.TEXTURE0); makeBed(); makeToys(); kit?.make(); F?.make(G, U);
  G.enable(G.DEPTH_TEST); G.enable(G.CULL_FACE); G.clearColor(0, 0, 0, 0); return true;
}

// ---------- the bed: rounded boxes, and a sheet that is laid over the body again whenever the body moves
// up: 0 lying, 1 sitting up a little. The body turns round a point at the hip; the head has an angle of its own, so it can rest on the pillow
const HIP = [.40, .80], FLAT = .62, HEM = .43, rad = PI / 180, lerp = (a, b, k) => a + (b - a) * k; let up = 0, bed = null, sheet = null;
const lean = () => ({body: lerp(72, 50, up) * rad, head: lerp(43, 19, up) * rad});
function block(c, h, p, m, tilt = 0, n = 14, open = 1) {       // a rounded box: middle, half sizes, roundness, material
  const V = [], I = [], C = cos(tilt), S = sin(tilt), e = (v, k) => Math.sign(v) * abs(v) ** k;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= 2 * n; j++) { const a = (i / n - .5) * PI, b = j / n * PI, d = [cos(a) * cos(b), sin(a), cos(a) * sin(b)], q = d.map((v, k) => e(v, 2 / p) * h[k]), l = hypot(...d.map((v, k) => e(v, 2 - 2 / p) / h[k])) || 1, g = d.map((v, k) => e(v, 2 - 2 / p) / h[k] / l);
    const x = c[0] + q[0] * C - q[1] * S, y = c[1] + q[0] * S + q[1] * C, nx = g[0] * C - g[1] * S, ny = g[0] * S + g[1] * C; V.push(x / 2.5, y / 2.5, (c[2] + q[2]) / 2.5, nx, ny, g[2], nx, ny, g[2], open * min(1, .45 + y * .9), m / 255); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2 * n; j++) { const a = i * (2 * n + 1) + j, b = a + 2 * n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } return [V, I]; }
const ACROSS = 20;
function drape() {                                   // the sheet: one curve along the body, hanging down on both sides
  const {body} = lean(), S = sin(body), C = cos(body), edge = lerp(.56, .38, up), breath = calm ? 0 : sin(clock * 1.3) * .012, path = [];
  for (let i = 0; i <= 7; i++) { const a = lerp(edge, -.24, i / 7), t = HEM + .05 * up * (1 - i / 7) + breath - .05 * max(0, a - .3); path.push([HIP[0] - a * S + t * C, HIP[1] + a * C + t * S, 1 - i / 14]); }
  const [lx, ly] = path[7]; for (const [x, y] of [[.22, .05], [.45, .25], [.68, .62], [.86, .90], [1, 1]]) path.push([lerp(lx, 1.30, x), lerp(ly, .56, y), .5 * (1 - x) ** 2]);
  const fine = path.flatMap((b, i) => { const a = path[i - 1] || b, c = path[i + 1], d = path[i + 2] || c; return c ? [b, b.map((v, k) => (9 * (v + c[k]) - a[k] - d[k]) / 16)] : [b]; });      // twice as many rows, on a smooth curve
  fine.unshift([fine[0][0] - .015 * S, fine[0][1] - .06, 1]);          // the first row is tucked under, so the edge looks thick
  const P = fine.map(([x, y, k], i) => Array.from({length: ACROSS + 1}, (_, j) => { const v = j / ACROSS * 2 - 1, a = min(1, abs(v) / .72) * PI / 2, low = max(0, abs(v) - .72) / .28, z = Math.sign(v) * (.84 * sin(a) ** .72 + low * .05 + (i ? 0 : -.03)), base = .50, h = low ? base - low * (.33 + .02 * sin(x * 9)) : base + max(0, y - base) * cos(a) ** .72;
    return [x + C / S * max(-.95, h - y) * k * k, h + (low ? 0 : .010 * sin(x * 8 + z * 5) * cos(a) ** .5), z + Math.sign(v) * (.020 * sin(x * 9 + 1) * sin(a) ** 2)]; }));
  const V = [], at = (i, j) => P[max(0, min(P.length - 1, i))][max(0, min(ACROSS, j))], row = (i, m) => { for (let j = 0; j <= ACROSS; j++) { const a = at(i + 1, j), b = at(i - 1, j), c = at(i, j + 1), d = at(i, j - 1), u = a.map((v, k) => v - b[k]), w = c.map((v, k) => v - d[k]), n = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], l = hypot(...n) || 1, q = at(i, j); V.push(q[0] / 2.5, q[1] / 2.5, q[2] / 2.5, n[0] / l, n[1] / l, n[2] / l, n[0] / l, n[1] / l, n[2] / l, min(1, .5 + q[1] * .7), m / 255); } };
  for (let i = 0; i < 3; i++) row(i, 7); for (let i = 2; i < P.length; i++) row(i, 8); return V;      // a light hem, then the sheet itself
}
function pillow() {                                 // a fat pillow with the dent of the sleeping head in it
  const [V, I] = block([-1.05, .76, 0], [.68, .31, .76], 2.7, 7, -.22, 16), {body, head} = {body: 72 * rad, head: 43 * rad}, nx = HIP[0] - .63 * sin(body), ny = HIP[1] + .63 * cos(body), S = sin(head), C = cos(head);
  for (let i = 0; i < V.length; i += 11) { const X = V[i] * 2.5 - nx, Y = V[i + 1] * 2.5 - ny, z = V[i + 2] * 2.5, x = X * C + Y * S, y = -X * S + Y * C - .51, d = hypot(x / .88, y / (y > 0 ? .69 : .59), z > 0 ? z / 4 : z / .72); if (d < 1.12) { V[i + 9] *= .35 + .55 * max(0, d - .5); if (d < 1) V[i + 1] -= (1 - d) * .66 / 2.5; } }
  return [V, I]; }
const solid = (data, idx, how) => { const a = G.createVertexArray(), buf = G.createBuffer(); G.bindVertexArray(a); G.bindBuffer(G.ARRAY_BUFFER, buf); G.bufferData(G.ARRAY_BUFFER, new Float32Array(data), how); [[3, 0], [3, 3], [3, 6], [2, 9]].forEach(([n, at], i) => { G.vertexAttribPointer(i, n, G.FLOAT, false, 44, at * 4); G.enableVertexAttribArray(i); }); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), G.STATIC_DRAW); return {vao: a, buf, n: idx.length}; };
function makeBed() {
  const all = [block([-.22, .30, 0], [1.56, .20, .80], 7, 6), block([-.22, .12, 0], [1.60, .09, .83], 8, 9), block([-1.84, .60, 0], [.085, .60, .86], 6, 9), block([1.42, .36, 0], [.075, .36, .86], 6, 9), pillow()], V = [], I = [];
  for (const [v, i] of all) { const o = V.length / 11; V.push(...v); I.push(...i.map(k => k + o)); }
  bed = solid(V, I, G.STATIC_DRAW); const d = drape(), rows = d.length / 11 / (ACROSS + 1), T = []; for (let i = 0; i < rows - 1; i++) if (i !== 2) for (let j = 0; j < ACROSS; j++) { const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1; T.push(a, a + 1, b, b, a + 1, b + 1); } sheet = solid(d, T, G.DYNAMIC_DRAW);
}

// ---------- the laptop, the skateboard and the balloons
const HAND = [.93, 1.24, .33], BALLOONS = [[-.60, 3.46, -.10, 13], [.12, 3.88, -.35, 15], [.74, 3.40, .02, 14], [.06, 3.24, .34, 16]]; let toys = {};
const join = (all) => { const V = [], I = []; for (const [v, i] of all) { const o = V.length / 11; V.push(...v); I.push(...i.map(k => k + o)); } return solid(V, I, G.STATIC_DRAW); };
function makeToys() {
  const flat = (P, m, n) => { const V = [], I = []; for (const p of P) V.push(p[0] / 2.5, p[1] / 2.5, p[2] / 2.5, ...n, ...n, 1, m / 255); for (let i = 1; i < P.length - 1; i++) I.push(0, i, i + 1); return [V, I]; };
  const T = .30, C = cos(T), S = sin(T), lid = (x, y, d) => [x, .03 + y * C - d * S, .27 + y * S + d * C], star = Array.from({length: 11}, (_, i) => { const a = i * PI / 5, r = i % 2 ? .052 : .115; return lid(sin(a) * r, .27 + cos(a) * r, .034); });      // the lid leans away from Koko
  const tip = ([V, I]) => { for (let i = 0; i < V.length; i += 11) for (const k of [0, 3, 6]) { const y = V[i + k + 1], z = V[i + k + 2]; V[i + k + 1] = y * C - z * S; V[i + k + 2] = y * S + z * C; if (!k) { V[i + 1] += .03 / 2.5; V[i + 2] += .27 / 2.5; } } return [V, I]; };
  toys.laptop = join([block([0, 0, 0], [.44, .028, .28], 9, 10, 0, 10, 3), tip(block([0, .27, 0], [.44, .28, .022], 9, 10, 0, 10, 3)), flat([lid(0, .27, .036), ...star], 11, [0, -S, C]), flat([lid(.40, .03, -.026), lid(-.40, .03, -.026), lid(-.40, .51, -.026), lid(.40, .51, -.026)], 12, [0, S, -C])]);
  const deck = block([0, .20, .04], [.98, .036, .30], 5, 17, 0, 16, 3); for (let i = 0; i < deck[0].length; i += 11) { const x = abs(deck[0][i] * 2.5); deck[0][i + 1] += max(0, x - .60) ** 1.5 * .55 / 2.5; }      // nose and tail bent up
  toys.board = join([deck, ...[-.56, .56].flatMap(x => [-.20, .26].map(z => block([x, .085, z], [.085, .085, .055], 2.4, 18, 0, 8, 3)))]);
  const line = (a, b, w = .011) => [[w, 0, 0], [0, 0, w]].map(o => flat([a.map((v, k) => v - o[k]), a.map((v, k) => v + o[k]), b.map((v, k) => v + o[k]), b.map((v, k) => v - o[k])], 19, [0, .3, .95]));
  toys.balloons = join(BALLOONS.flatMap(([x, y, z, m]) => [block([x, y, z], [.42, .50, .42], 2, m, -x * .22, 12, 3), block([x - x * .11, y - .52, z], [.055, .045, .055], 2, m, 0, 5, 3), ...line([x - x * .11, y - .55, z], HAND)]));
}

// ---------- walking: one cycle is two steps. Where the feet are comes from the distance covered, so a foot on the ground stays put
const STEP = .19, LIFT = .11, SIDE = 1.02;
let pos = 0, trip = null, facing = 0, feet = {amp: 0, dir: 0, r: [0, 0, 0], l: [0, 0, 0]};
const foot = (f) => { f = (f % 1 + 1) % 1; return f < .5 ? [STEP * (1 - 4 * f), 0, 0] : [-STEP * cos(PI * (f * 2 - 1)), LIFT * sin(PI * (f * 2 - 1)), -.30 * sin(2 * PI * (f * 2 - 1))]; };      // half the time on the ground, half in the air: heel up first, then toe up
const row = document.createElement('div'), pane = document.createElement('div');      // small tablets don't show the code box: a small one opens beside Koko, in the free room of the same row
const phone = () => min(screen.width, screen.height) < 600;      // on phones, upright or sideways, Koko only says hello and doesn't type
let rest = 0;
function place(x) { pos = x; slots[0].style.transform = x ? `translateX(${x}px)` : ''; }
function stop() { trip = null; feet.amp = 0; facing = 0; }
function walkTo(x, then) {
  if (spot !== homes[0] || x === pos) return then?.();
  if (calm || !G || F?.on) { box.classList.add('down'); setTimeout(() => { if (spot === homes[0]) place(x); box.classList.remove('down'); then?.(); }, calm ? 0 : 170); return; }   // the still picture can't walk: it ducks and comes up there. With the New Year card Koko doesn't walk either
  trip = {from: pos, to: x, t: -.14, units: abs(x - pos) / (box.clientHeight / (2 * SPAN)), then}; play();
}
function stride(dt) {
  const ease = (a, b, k) => a + (b - a) * (1 - exp(-dt * k)); if (!trip) { facing = ease(facing, look.turn, 9); feet.amp = 0; return; }
  trip.t += dt; const u = max(0, min(1, trip.t / (trip.units * 1.15))), e = u * .6 + u * u * (3 - 2 * u) * .4, way = e * trip.units / (4 * STEP); feet.dir = Math.sign(trip.to - trip.from); feet.amp = min(1, u / .10, (1 - u) / .10);
  feet.r = foot(way + .62); feet.l = foot(way + .12); facing = ease(facing, u < .95 ? feet.dir * SIDE : look.turn, 13); place(trip.from + (trip.to - trip.from) * e);
  if (u === 1) { const {then} = trip; trip = null; feet.amp = 0; then?.(); }
}

// ---------- state: every number eases towards what Koko is doing now
// act: something started by a tap, for a few seconds. Without one, the place decides: see base()
let act = null, face = 'happy', lid = 1, wave = 0, hop = 0, hopV = 0, sq = 0, sqV = 0, sx = 0, clock = 0, blink = 3, drop = 0; const arm = [{s: 1, w: 0, k: 'wave'}, {s: -1, w: 0, k: 'up'}], look = {turn: 0, side: 0, nod: 0, tilt: 0};
let air = null, aim = null, sit = 0, roll = 0, fly = 0, ride = 0, spin = 0, bend = 0;      // air: picked up or on the way home. aim: the button Koko points at. sit, fly (balloons), ride (board): from 0 to 1
const base = () => ({mail: 'point', foot: 'sleep', open: spot?.face})[spot?.kind] || 'happy', now = () => air ? air.k : aim ? 'aim' : act ? act.k : code.on ? 'code' : base(), want = () => ({point: 'happy', bye: 'happy', aim: 'happy', code: 'think', held: 'excited', back: 'happy', skate: W ? 'excited' : 'cool', float: 'happy'})[now()] || now();
const LOOKS = {point: [-.30, -.34, .15, .05], think: [.12, 0, -.02, -.10], cool: [-.18, .10, -.04, .05], love: [0, 0, .02, .09], sleep: [0, 0, .06, 0], code: [.62, -.06, .16, -.03], aim: [0, 0, .06, 0], skate: [.10, .12, .02, 0], held: [0, 0, -.05, 0], float: [0, .10, -.10, .03]};     // body turn, head turn, nod, tilt
const ARMS = {wave: [.92, .62, .50, .22, .02, .02, .10], up: [.88, .52, .42, .16, 0, 0, .06], think: [-.30, .44, .80, .74, -.05, -.05, .16], point: [.86, -.42, .42, .44, .04, -.02, .06], tuck: [-.30, -.90, .34, 0, -.13, .02, .02], bed: [1, -.42, .34, .52, .0, .03, .10], type: [-.42, -.50, 1, .30, .02, .02, .04], aim: [.86, -.42, .42, .50, .04, -.02, .06], hold: [.92, .72, .42, .30, .02, .02, .10], glide: [1, .16, .12, .26, .02, .02, .04]};   // direction, reach, shoulder offset
function bone(a) {                                   // where one arm points
  let [x, y, z, ext, ox, oy, oz] = a.k === 'card' ? F.reach(a.s) : ARMS[a.k]; const r = calm ? 0 : a.k === 'wave' || a.k === 'bed' ? sin(clock * 13) * .30 : a.k === 'up' ? sin(clock * 15 + a.s) * .12 : 0; if (a.k === 'wave' || a.k === 'bed') { x += a.k === 'bed' ? 0 : r * .5; y -= r * .9; } else y += r; if (a.k === 'type') { ext += typing * max(0, sin(clock * 21 + a.s * 1.57)) * -.10; y = -.50 + typing * max(0, sin(clock * 21 + a.s * 1.57)) * .22; } if (a.k === 'hold') y = .72; if (a.k === 'glide') y = .16 + sin(clock * 7 + a.s) * .16; if (/point|aim/.test(a.k) && !calm) ext += sin(clock * 5) * .14;
  const l = hypot(x, y, z); x *= a.s / l; y /= l; z /= l; const dx = DX * a.s, cx = DY * z, cy = -dx * z, cz = dx * y - DY * x, cl = hypot(cx, cy, cz) || 1, ang = acos(max(-1, min(1, dx * x + DY * y)));
  const rest = calm ? 0 : (sin(clock * 1.7 + a.s) * .02 + sx * .35 * a.s) * (1 - a.w), swing = feet.amp * (a.s > 0 ? feet.r : feet.l)[0] / STEP * .55 * (a.k === 'card' ? 1 - a.w : 1);      // each arm goes against the leg on its side
  return [ext * a.w, mul(mul(move((AX + ox * a.w) * a.s, AY + oy * a.w, oz * a.w), mul(turn(cx / cl, cy / cl, cz / cl, ang * a.w), mul(turn(1, 0, 0, swing), turn(0, 0, 1, rest)))), move(-AX * a.s, -AY, 0))];
}
function draw() {
  const inBed = spot?.kind === 'foot', cam = inBed ? BEDSIDE : STAND, sway = calm || inBed ? 0 : 1 - sit * .8, big = air ? 1 / TALL : 1, pivot = fly > .01 ? 3.5 : air?.k === 'held' ? 2.3 : .1, yaw = facing + sway * sin(clock * .6) * .16 * max(0, 1 - abs(facing) * 2) + spin, nod = look.nod + (calm ? 0 : sin(clock * 1.15) * .012), tilt = look.tilt + sway * (sin(clock * .9) * .02 - sx * .12 + (wave > 0 ? -.05 : 0) + feet.amp * (feet.r[1] - feet.l[1]) * .7);
  let root = mul(mul(move(0, pivot, 0), turn(0, 0, 1, roll)), mul(move(-.10 * sit, max(0, hop) - pivot + sit * .14 * (W ? 1 - ride : 1) + ride * .21, 0), turn(0, 1, 0, yaw))), neck = root; const flat = (k) => mul(mul(mul(move(HIP[0], HIP[1], 0), turn(0, 0, 1, lean().body)), move(0, -.25, 0)), [k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  if (inBed) { const a = lean(); root = flat(FLAT); neck = mul(flat(1), mul(move(0, .88, 0), mul(turn(0, 0, 1, a.head - a.body), move(-.05, -.92, 0)))); }
  const head = mul(neck, mul(move(0, .88, 0), mul(mul(turn(0, 1, 0, look.side - (trip ? facing * .22 : 0)), mul(turn(1, 0, 0, nod + feet.amp * .05), turn(0, 0, 1, tilt))), move(0, -.88, 0))));
  G.viewport(0, 0, cv.width, cv.height); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT); G.bindTexture(G.TEXTURE_2D, tex[face]);
  G.uniform3fv(U.cam, cam.eye); G.uniform4f(U.lens, cam.s, cam.c, cam.f * big * cv.height / cv.width, cam.f * big); G.uniform1f(U.rise, air ? (LOWER - UPPER) * big : 0); G.uniform1f(U.sit, sit); { const m = root, p = [0, .55, .70]; G.uniform4f(U.glow, ...[0, 1, 2].map(k => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]), (W && ride > .01 ? 0 : max(0, sit * 2 - 1)) * (.85 + .15 * sin(clock * 9) * typing)); } G.uniform1f(U.lid, lid); G.uniform1f(U.squash, inBed ? 0 : max(-.10, min(.14, sq * .10 + (calm ? 0 : sin(clock * 2.3) * .005)))); G.uniform1f(U.wob, 0); G.uniform2f(U.sway, sx + (calm ? 0 : sin(clock * 1.6) * .03), hopV * -.03);
  const along = (f) => [cos(yaw) * feet.dir * f[0] * feet.amp, f[1] * feet.amp, sin(yaw) * feet.dir * f[0] * feet.amp];
  const dangle = (s) => [0, -.05 * bend, (.05 + sin(clock * 6 + s) * .11) * bend]; G.uniform3fv(U.stepR, bend > .01 ? dangle(1.6) : ride > .01 ? [.10 * ride, 0, 0] : along(feet.r)); G.uniform3fv(U.stepL, bend > .01 ? dangle(-1.6) : ride > .01 ? [-.10 * ride, 0, 0] : along(feet.l)); G.uniform4f(U.heel, cos(yaw) * feet.dir, sin(yaw) * feet.dir, feet.r[2] * feet.amp, feet.l[2] * feet.amp); G.uniform1f(U.bob, feet.amp * (.035 + max(feet.r[1], feet.l[1]) * .40)); G.uniform1f(U.whole, face === 'cool' ? 1 : 0); G.uniform1f(U.drop, drop);
  // in bed the body is drawn flatter; the waving arm keeps its shape and grows out from behind the head, so it never passes through the sheet
  for (const {vao, n, kind} of parts) { G.uniform1f(U.legs, kind === 0 ? (inBed ? 2 : 1) : 0); if (kit) G.uniform1f(U.snow, W && kind === 1 ? W.snow : 0); G.uniformMatrix4fv(U.model, false, kind === 1 ? head : root);
    if (abs(kind) === 2) { const a = arm[kind > 0 ? 0 : 1], [e, b] = bone(a); if (inBed && kind > 0) { const g = a.k === 'bed' ? max(0, a.w * 2 - 1) : 0; if (g < .02) continue; G.uniformMatrix4fv(U.model, false, mul(flat(1), [g, 0, 0, 0, 0, g, 0, 0, 0, 0, g, 0, AX * (1 - g) - .15, AY * (1 - g), 0, 1])); } G.uniform1f(U.ext, e); G.uniformMatrix4fv(U.bone, false, b); G.uniform3f(U.armA, AX * a.s, AY, 0); G.uniform3f(U.armD, DX * a.s, DY, 0); } else G.uniform3f(U.armD, 0, 0, 0);
    G.bindVertexArray(vao); G.drawElements(G.TRIANGLES, n, G.UNSIGNED_SHORT, 0); }
  if (inBed) { G.uniform1f(U.legs, 0); G.uniform3f(U.armD, 0, 0, 0); G.uniformMatrix4fv(U.model, false, move(0, 0, 0)); G.disable(G.CULL_FACE); G.bindBuffer(G.ARRAY_BUFFER, sheet.buf); G.bufferSubData(G.ARRAY_BUFFER, 0, new Float32Array(drape())); for (const {vao, n} of [bed, sheet]) { G.bindVertexArray(vao); G.drawElements(G.TRIANGLES, n, G.UNSIGNED_SHORT, 0); } G.enable(G.CULL_FACE); }
  const toy = ({vao, n}, model) => { G.uniform1f(U.legs, 0); G.uniform3f(U.armD, 0, 0, 0); G.uniformMatrix4fv(U.model, false, model); G.disable(G.CULL_FACE); G.bindVertexArray(vao); G.drawElements(G.TRIANGLES, n, G.UNSIGNED_SHORT, 0); G.enable(G.CULL_FACE); }, grow = (x, y, z, k) => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, x * (1 - k), y * (1 - k), z * (1 - k), 1];
  if (W && !inBed) W.wear(toy, root, ride > .01 ? 0 : sit);
  if (F && !inBed) F.draw(toy, root, yaw, sit);
  if (sit > .4 && !(W && ride > .01)) { const k = min(1, (sit - .4) / .5); toy(toys.laptop, mul(mul(root, move(0, .47, .70)), grow(0, 0, 0, k))); }
  if (ride > .01) { const m = mul(mul(root, move(0, -.21, 0)), grow(0, .2, 0, min(1, ride * 1.2))); W ? W.sled(toy, m) : toy(toys.board, m); }
  if (fly > .01) toy(toys.balloons, mul(mul(root, move(0, air?.gone || 0, 0)), grow(...HAND, fly)));
}
function step(real) {                                // real: seconds on screen since the last step
  const dt = min(.05, real), go = (a, b, k) => calm ? b : a + (b - a) * (1 - exp(-dt * k)); clock += dt; wave = max(0, wave - real); if (act && (act.left -= real) <= 0) { act = null; watch(); }
  const k = now(), joy = k === 'excited' ? act.left : 0, L = LOOKS[k] || [0, 0, 0, 0]; look.turn = L[0]; look.side = go(look.side, L[1], 6) + (W?.shiver ? sin(clock * 34) * .10 * W.shiver : 0); look.nod = go(look.nod, L[2], 6); look.tilt = go(look.tilt, L[3], 6); up = go(up, act ? 1 : 0, act ? 7 : 4.5);
  const sledding = W && k === 'skate' && !air.down; if (W) { W.step(real, {home: spot?.kind === 'home', sled: sledding, held: k === 'held' || k === 'float', vx: air?.vx || 0, vy: air?.vy || 0, walk: feet.amp}); if (sledding) look.turn = max(-1.05, min(1.05, air.vx * .012)); }
  const seated = code.on && !air || sledding; sit = go(sit, seated ? 1 : 0, seated ? 7 : 11); if (sit < .004) sit = 0; bend = go(bend, k === 'held' ? 1 : k === 'float' && !air?.down ? .8 : 0, 8); if (bend < .004) bend = 0; type(real); if (air) soar(min(.12, real)); else { roll = go(roll, aim ? -aim.s * .09 : 0, 10); ride = fly = spin = 0; }
  if (aim) { const [x, y] = toward(aim.el), s = x < 0 ? -1 : 1; aim.s = s; ARMS.aim[0] = .80 + .15 * abs(x); ARMS.aim[1] = -.18 - .42 * max(0, -y) + .75 * max(0, y); look.turn = s * .30 + (sit > .5 ? .18 : 0); LOOKS.aim[1] = s * .30; LOOKS.aim[2] = .05 - y * .12; if ((aim.left -= real) <= 0) { aim = null; watch(); } }
  F?.step(real, {home: spot?.kind === 'home', beside: code.on && !air, one: k === 'aim' ? aim?.s || 0 : k === 'float' && !air?.down ? 1 : 0, lift: wave > 0 || joy > 0, walk: feet.amp}); const card = F?.held();
  for (const a of arm) { const to = card && !(k === 'aim' && a.s === aim?.s) && !(k === 'float' && !air?.down && a.s > 0) ? 'card' : k === 'excited' || k === 'held' ? 'up' : k === 'float' && !air?.down ? (a.s > 0 ? 'hold' : null) : k === 'skate' ? (W ? 'up' : 'glide') : k === 'aim' && a.s === aim?.s ? 'aim' : k === 'code' || k === 'aim' && code.on ? (wave > 0 && a.s > 0 ? 'wave' : 'type') : k === 'point' && a.s < 0 ? 'point' : k === 'think' && a.s > 0 ? 'think' : k === 'bye' && (up > .5 || calm) && a.s > 0 ? 'bed' : wave > 0 && a.s > 0 ? 'wave' : spot?.kind === 'foot' ? 'tuck' : null; if (to && to !== a.k && a.w > .05 && !calm) a.w = go(a.w, 0, 22); else { if (to) a.k = to; a.w = go(a.w, to ? 1 : 0, 10); } }
  if (want() !== face) { lid -= dt * 11; if (lid <= .06 || calm) { lid = calm ? 1 : .06; face = want(); if (face === 'cool' && !calm) drop = .42; } } else { lid = min(1, lid + dt * 8); if (face === 'think' && !calm && (blink -= dt) < .2) { lid = max(.08, abs(blink / .1 - 1)); if (blink <= 0) { blink = 2.6 + Math.random() * 2; lid = 1; } } }
  drop = go(drop, 0, 9); if (calm) { facing = look.turn; return; }
  if (hop > 0 || hopV > 0) { hopV -= 9 * dt; hop += hopV * dt; if (hop <= 0) { hop = 0; sqV += min(2.2, -hopV * 1.3); hopV = joy > .5 ? 1.35 : 0; } }     // keeps bouncing while excited
  stride(dt);
  for (let i = 0; i < 2; i++) { sqV += (-sq * 170 - sqV * 11) * dt / 2; sq += sqV * dt / 2; } sx = go(sx, joy > 0 ? sin(clock * 9) * .10 : 0, 6);
}

// ---------- drawing only while he can be seen
let raf = 0, last = 0, seen = false, dpr = min(devicePixelRatio || 1, 2.5), slow = 0;
function size() { const e = air && !cv.hidden ? cv : box, w = Math.round(e.clientWidth * dpr), h = Math.round(e.clientHeight * dpr); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } if (G && w) draw(); }
function tick(now) { raf = 0; if (!G) return; const gap = now - last, busy = !!act || !!air || !!aim || code.on || sit > 0 || wave > 0 || hop > 0 || !!trip || abs(facing - look.turn) > .01 || lid < 1 || up > .005 || face !== want() || arm.some(a => a.w > .01 && a.w < .99);
  if (gap >= (busy ? 12 : 30)) { last = now; step(gap / 1000); draw(); W?.draw(now); mood(); if (gap > 45 && gap < 400 && dpr > 1.25 && ++slow > 40) { slow = 0; dpr = max(1.25, dpr - .5); size(); } }
  if (calm && !busy) return; raf ||= requestAnimationFrame(tick); }                   // reduced motion: a still picture until something happens
function play() { const run = seen && G && !document.hidden; if (!run) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
// marks beside the head, and the still picture when there is no 3D
let stillT = 0;
const STILL = {aim: 'point', code: 'happy', held: 'excited', back: 'happy', skate: 'cool', float: 'happy'};
function mood() { const k = now(); if (box.dataset.mood !== k) box.dataset.mood = k; if (cv.hidden) { const n = STILL[k] || k, src = F?.still(k === 'happy' || k === 'code' || k === 'excited', !!W) || here + (W && !/sleep|bye/.test(n) ? 'winter/' + (n === 'happy' && spot?.kind === 'home' && !W.off ? 'snow' : n) : n) + '.webp'; if (img.src !== src) img.src = src; } }
function begin() { try { if (!setup()) { G = null; return; } size(); cv.hidden = false; img.hidden = true; F?.still(false); play(); } catch (e) { console.warn(e); fail(); } }
function fail() { G = null; codeDone(); if (air && air.k !== 'held') land(); if (trip) { const {to, then} = trip; stop(); place(to); then?.(); } play(); cv.hidden = true; img.hidden = false; mood(); }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); }); cv.addEventListener('webglcontextrestored', begin);
document.addEventListener('visibilitychange', play);
new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (!seen && !air) codeDone(); play(); }).observe(box);

// ---------- places. el: what Koko stands on, host: the box it is placed in
const skillStack = document.querySelector('.skills-card-stack'), skills = [...skillStack.querySelectorAll('.skill-card')], mail = document.querySelector('.dost-mail'), footLine = document.querySelector('.dost-foot');
const homes = slots.map(el => ({kind: 'home', el, host: el})), onCard = cards.map(el => ({kind: 'card', el, host: stack}));
const onSkill = skills.map(el => ({kind: 'skill', el, host: skillStack})), inSkill = skills.map((el, i) => ({kind: 'open', el: el.querySelector('.flex-wrap'), host: el.querySelector('.flex-wrap'), face: i % 2 ? 'think' : 'cool'}));
const atMail = {kind: 'mail', el: mail, host: mail.closest('.glass-card')}, atFoot = {kind: 'foot', el: footLine, host: footLine};

// ---------- what Koko does
let talk = 0; const bubble = (on) => { for (const h of [...homes, atFoot]) h.el.querySelector('.dost-hello').classList.toggle('on', on && h === spot); };
function start(k, secs) { act = {k, left: secs}; wave = 0; mood(); if (!G) { clearTimeout(stillT); stillT = setTimeout(() => { act = null; mood(); watch(); }, secs * 1000); } play(); }
let greeted = false;
function hello(tap) {                                   // phone: walk aside, face front, wave and speak, then on to the laptop or back to Koko's place
  if (trip || air || spot.kind !== 'home') return; clearTimeout(talk); greeted = true; code.wait = true; pane.classList.add('dim');
  walkTo(wide.matches ? 0 : F?.on ? stand() : min(pos, -56), () => { wave = 2.4; if (!calm) hopV = 1.1; bubble(true); if (tap) shake(); play(); talk = setTimeout(() => { bubble(false); talk = setTimeout(settle, 250); }, F?.on ? 6500 : 4300); });
}
function shake() { const still = !G || calm, show = () => { mood(); if (G && calm) { step(0); draw(); } }; if (W?.shake(box, still) && still) { show(); setTimeout(() => { kit.off = false; show(); }, 25e3); } }      // winter: the snow falls off the hood, and lies there again after a while
function settle() {                                  // after the hello, or back from the air: go on typing, or stand at the place
  code.wait = false; pane.classList.remove('dim'); if (air || spot.kind !== 'home') return;
  if (!code.on && !code.played && G && !calm && !phone() && !F?.near()) return write(); code.played = true; openPane(true); walkTo(rest, openPane); 
}

// ---------- the code box. Its text is always there, whole; typing only uncovers it line by line, so the box never changes size
const pre = document.querySelector('.dost-card pre'), code = {on: false, played: false, wait: false, at: 0, pause: 0, sets: []}; let typing = 0;
function linesOf(from, to, tight) {                  // the site's own coloured words, one box to a line
  const lines = [[]]; for (const n of [...from.childNodes]) { if (n.nodeType === 3) n.data.split('\n').forEach((t, i) => { if (i) lines.push([]); if (t) lines.at(-1).push(document.createTextNode(tight ? t.replace(/ {2,}/g, ' ') : t)); }); else lines.at(-1).push(n.cloneNode(true)); }
  to.replaceChildren(...lines.flatMap((l, i) => { const d = document.createElement('span'); d.className = 'dost-line'; d.append(...l); return i ? ['\n', d] : [d]; }));
  const set = [...to.querySelectorAll('.dost-line')].map(el => ({el, n: [...el.textContent].length})); for (const {el} of set) for (const w of el.querySelectorAll('span')) if (w.textContent.includes('🚀')) { const r = document.createElement('span'); r.className = 'dost-ship'; r.textContent = '🚀'; w.replaceChildren('"', r, '"'); }
  const caret = document.createElement('i'); caret.className = 'dost-caret'; caret.setAttribute('aria-hidden', 'true'); to.append(caret); set.caret = caret; set.box = to; return set; }
if (pre) { const src = pre.querySelector('code'); pane.className = 'dost-code font-mono'; pane.setAttribute('aria-hidden', 'true'); const small = document.createElement('code'); pane.append(small); code.sets = [linesOf(src, small, true), null]; code.sets[1] = linesOf(src, src); code.wideBox = pre.parentElement; }
row.className = 'dost-row'; slots[0].before(row); row.append(slots[0], pane);
const lines = () => code.sets[wide.matches ? 1 : 0], total = () => lines().reduce((a, l) => a + l.n, 0);
function show() { const set = lines(); let left = code.at, last = null; for (const l of set) { const k = min(l.n, max(0, Math.floor(left))); if (l.k !== k) { l.k = k; l.el.style.clipPath = k >= l.n ? '' : `inset(-2px ${100 - k / l.n * 100}% -2px -2px)`; } if (left > 0 || !last) last = [l, k]; left -= l.n; }
  const [l, k] = last, st = set.caret.style; st.left = l.el.offsetLeft + l.el.offsetWidth * k / l.n + 'px'; st.top = l.el.offsetTop + 'px'; st.height = l.el.offsetHeight + 'px'; }
function codeDone() { if (!code.on && code.at === Infinity) return; code.on = false; code.at = Infinity; typing = 0; if (greeted) code.played = true; for (const set of code.sets) { set?.box.classList.remove('writing'); for (const l of set || []) { l.k = l.n; l.el.style.clipPath = ''; } } }
code.at = Infinity;
function layPane() {                                 // Koko and the small box stand together in the middle of the row
  if (!code.sets.length) return; const w = row.clientWidth, widest = () => Math.ceil(max(...code.sets[0].map(l => l.el.getBoundingClientRect().width))); let font = 11.5, text = 0; do { pane.style.fontSize = font + 'px'; text = widest(); font -= .25; } while (text > w - 104 - 21 && font > 7); const wide_ = text + 21, all = 100 + wide_; pane.style.width = Math.ceil(wide_) + 'px'; pane.style.left = Math.round(w / 2 - all / 2 + 100) + 'px'; code.rest = Math.round(50 - all / 2); }
const stand = () => { if (wide.matches || !F?.on) return 0; if (!code.sets.length || phone()) return -56; layPane(); return code.rest; };      // with the New Year card Koko stands on the left the whole time (Jinx's wish), beside the bubble
function openPane(later) { if (wide.matches || !code.sets.length || phone()) { rest = stand(); pane.classList.remove('on'); return; } layPane(); rest = code.rest; if (!later) pane.classList.add('on'); }
function write() {                                   // sit down with the laptop and type the whole box
  if (!code.sets.length || phone() || !G || calm || air || trip || spot.kind !== 'home') return; clearTimeout(talk); bubble(false); act = null; codeDone(); code.wait = false; openPane(true); code.at = 0; code.pause = .5; lines().box.classList.add('writing'); show(); walkTo(rest, () => { openPane(); code.on = true; play(); });
}
function type(real) {
  const busy = code.on && !code.wait && !act && !air && !aim && sit > .9; typing += ((busy && code.pause <= 0 ? 1 : 0) - typing) * min(1, real * 14); if (!busy) return; if (code.pause > 0) { code.pause -= real; return; }
  const set = lines(); let end = 0; for (const l of set) { end += l.n; if (code.at < end) break; } const next = min(end, code.at + real * 31); if (next === end) code.pause = .16; code.at = next; show();
  if (next >= total()) { const ship = set.box.querySelector('.dost-ship'); codeDone(); start('excited', 2.8); hopV = 1.7; if (ship) launch(ship); }
}
const sky = document.createElement('div'), hero = document.getElementById('home'), NS = 'http://www.w3.org/2000/svg'; sky.id = 'dost-sky'; sky.setAttribute('aria-hidden', 'true'); hero.append(sky);
function launch(ship) {                              // the rocket of the last line lifts off, and is back in the code a little later
  const r = ship.getBoundingClientRect(), h = hero.getBoundingClientRect(), g = document.createElement('div'), x = r.left + r.width / 2 - h.left, y = r.top + r.height / 2 - h.top, side = x > h.width * .72 ? -1 : 1; g.className = 'dost-rocket'; g.style.left = x + 'px'; g.style.top = y + 'px';
  g.innerHTML = '<svg viewBox="-16 -26 32 60"><path class="flame" d="M-5 12C-7 20-3 24 0 32C3 24 7 20 5 12Z" fill="#fb923c"/><path class="flame" d="M-2.500 12C-3 17-1 20 0 24C1 20 3 17 2.500 12Z" fill="#fef3c7"/><path d="M-7 3L-13 11V15L-6 11ZM7 3L13 11V15L6 11Z" fill="#ef4444"/><path d="M0-25C8-17 9-4 6 12H-6C-9-4-8-17 0-25Z" fill="#e2e8f0"/><path d="M0-25C4-21 6-16 7-11H-7C-6-16-4-21 0-25Z" fill="#ef4444"/><circle cy="-3" r="4" fill="#60a5fa" stroke="#475569" stroke-width="1.500"/></svg>';
  sky.append(g); ship.classList.add('gone'); const s = max(.35, r.height / 46), at = (dx, dy, a, k, offset, easing) => ({transform: `translate(${dx}px, ${dy}px) rotate(${a}deg) scale(${k})`, offset, easing: easing || 'ease-in-out'});
  const top = -(y + 90), run = g.animate([at(0, 0, 45, s, 0), at(2, -3, 38, s * 1.25, .08), at(-2, -5, 34, s * 1.5, .15), at(2, -9, 26, s * 1.7, .22), at(0, -16, 16, 1, .32, 'cubic-bezier(.55, 0, .9, .6)'), at(side * 34, top * .45, side * 9, 1.05, .68, 'linear'), at(side * 62, top, side * 6, 1, 1)], {duration: 2300, fill: 'forwards'});
  for (let i = 0; i < 6; i++) { const p = document.createElement('i'); p.className = 'dost-puff'; p.style.left = x + 'px'; p.style.top = y + 8 + 'px'; sky.append(p); p.animate([{transform: 'scale(.3)', opacity: 0}, {opacity: .7, offset: .25}, {transform: `translate(${(i - 2.5) * 13}px, ${10 + (i % 3) * 7}px) scale(${1 + i % 2 * .5})`, opacity: 0}], {duration: 1100, delay: 480 + i * 40, fill: 'both'}).finished.finally(() => p.remove()).catch(() => {}); }
  run.finished.catch(() => {}).finally(() => { g.remove(); setTimeout(() => ship.classList.remove('gone'), 350); });
}
if (code.sets.length) for (const b of [pane, code.wideBox]) b.addEventListener('click', () => { if (!code.on && !air && !aim && spot.kind === 'home' && !getSelection()?.toString()) { code.played = true; write(); } });      // a tap on the code writes it again

// ---------- pointing at the two buttons. Koko only watches them: what they do is untouched
const toward = (el) => { const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = a.top + a.height * .6 - b.top - b.height / 2, l = hypot(x, y) || 1; return [x / l, y / l]; };
function pointAt(el, secs) { if (air || trip || spot.kind !== 'home') return; aim = {el, left: secs, s: toward(el)[0] < 0 ? -1 : 1}; box.dataset.side = aim.s; if (!calm && hop === 0) hopV = .9; mood(); if (G && calm) { step(0); step(0); draw(); } if (!G) { clearTimeout(stillT); if (secs < 90) stillT = setTimeout(unpoint, secs * 1000); } play(); }
function unpoint(el) { if (!aim || el && el !== aim.el) return; if (G && !calm) aim.left = min(aim.left, .25); else { aim = null; mood(); if (G) { step(0); step(0); draw(); } } }
for (const el of hero.querySelectorAll('a[href="#projects"].inline-flex, a[href="#contact"].inline-flex')) {
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pointAt(el, 99); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') unpoint(el); });
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') pointAt(el, 1.8); }, {passive: true}); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) pointAt(el, 99); }); el.addEventListener('blur', () => unpoint(el)); }

function bye() { if (act) return; clearTimeout(talk); start('bye', 3.4); talk = setTimeout(() => { bubble(true); talk = setTimeout(bubble, 2700, false); }, calm || !G ? 0 : 450); }
function hail() { if (spot.kind !== 'home' || air) return; clearTimeout(talk); stop(); codeDone(); bubble(false); code.wait = true; pane.classList.add('dim'); start('excited', 5); if (!calm) hopV = 1.7; walkTo(wide.matches ? 0 : F?.on ? stand() : min(pos, -56), () => { bubble(true); talk = setTimeout(() => { bubble(false); talk = setTimeout(settle, 250); }, 7000); }); }      // midnight on 31 December
function excite() { start('excited', 2.4); if (!calm && hop === 0) hopV = 1.6; }
function love() { start('love', 3); if (!calm && hop === 0 && spot.kind !== 'foot') hopV = 1.3; }
box.addEventListener('click', e => { e.stopPropagation(); if (carried) return; if (spot.kind === 'home') F?.on ? F.show(box, () => shake()) : hello(true); if (spot.kind === 'foot') bye(); });

// ---------- where Koko is: the place in view
let spot = null, placed = null, moving = 0;      // spot: where Koko is going, placed: where Koko is
const NAV = 72, homeSpot = () => homes[wide.matches ? 1 : 0], openSkill = () => wide.matches ? null : inSkill[skills.findIndex(c => c.classList.contains('is-open'))];
function put(where) { if (air) letGo(); if (where !== placed) { clearTimeout(talk); stop(); codeDone(); aim = null; code.wait = false; pane.classList.remove('dim'); openPane_(where); bubble(false); act = null; wave = 0; } spot = placed = where; const {kind, el, host} = where, st = box.style;
  box.dataset.at = kind; host.prepend(box); if (kind === 'home' || kind === 'foot' || kind === 'open') st.left = st.top = '';      // the stylesheet places these
  else { let x = 0, y = 0; for (let n = el; n && n !== host; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } st.left = x + el.offsetWidth - box.offsetWidth - (kind === 'mail' ? min(26, el.offsetWidth * .04) : 14) + 'px'; st.top = y - box.offsetHeight + 2 + 'px'; }
  up = 0; for (const a of arm) a.w = kind === 'foot' ? 1 : min(a.w, .99); if (kind === 'foot') for (const a of arm) a.k = 'tuck'; mood(); if (G && calm) { step(0); step(0); } size(); play(); }
function go(where, then) { if (where === spot && !moving) return then?.(); clearTimeout(moving); box.classList.add('down');
  moving = setTimeout(() => { put(where); moving = setTimeout(() => { moving = 0; box.classList.remove('down'); then?.(); }, 30); }, where === spot || then ? 0 : 160); spot = where; }
function fits(w) { if (!w) return false; const r = w.el.getBoundingClientRect(), y = w.kind === 'open' ? r.bottom : r.top; return y > NAV + 60 && y < innerHeight - (w.kind === 'foot' ? 70 : 30); }
function choose() { const h = homeSpot().el.getBoundingClientRect(); if (act && act.left < 90 && spot.kind !== 'home' && fits(spot)) return spot;
  if (h.height && h.bottom > NAV) return homeSpot(); if (fits(atFoot)) return atFoot; const o = openSkill(); if (fits(o)) return o;
  if (spot.kind !== 'open' && spot.kind !== 'foot' && spot.kind !== 'home' && fits(spot)) return spot; return [...onCard, onSkill[0], atMail].find(fits) || spot; }
const openPane_ = (where) => { if (code.played) openPane(); else rest = stand(); place(where.kind === 'home' ? rest : 0); if (where.kind === 'home' && ready && !code.played) talk = setTimeout(greeted ? settle : hello, 500); };      // back at the top: straight to Koko's place
let queued = 0; const watch = () => { queued ||= requestAnimationFrame(() => { queued = 0; const w = choose(); if (w && w !== spot) go(w); }); };
addEventListener('scroll', watch, {passive: true});
addEventListener('resize', () => { if (moving) return; const w = choose(); if (w === placed && w.kind === 'home' && !air) { if (code.played || code.on) { openPane(); if (!trip) place(rest); } } put(w); });

// ---------- picking Koko up at the top of the page, and the way home. x and y are screen pixels from Koko's own place
const soft = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); }; let grab = null, carried = false; const trail = document.createElementNS(NS, 'svg'); trail.innerHTML = '<defs><linearGradient id="dost-line" gradientUnits="userSpaceOnUse"><stop stop-color="#60a5fa" stop-opacity="0"/><stop offset="1" stop-color="#c084fc"/></linearGradient></defs><polyline fill="none" stroke="url(#dost-line)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'; sky.append(trail);
function limits() { const h = spot.el.getBoundingClientRect(), o = hero.getBoundingClientRect(), w = air?.w || box.offsetWidth, t = air?.h || box.offsetHeight, left = h.left + (h.width - w) / 2, top = h.top + h.height - t; return {w, h: t, left: left - o.left, top: top - o.top, x0: 2 - left, x1: document.documentElement.clientWidth - w - 2 - left, y0: max(4, o.top) - top, y1: min(o.bottom, innerHeight) - t - 4 - top}; }
function at(l = limits()) { const s = box.style; s.width = l.w + 'px'; s.height = l.h + 'px'; s.translate = (l.left + air.x).toFixed(1) + 'px ' + (l.top + air.y).toFixed(1) + 'px'; }
function liftOff() { clearTimeout(moving); moving = 0; clearTimeout(talk); bubble(false); stop(); act = aim = null; wave = 0; hop = hopV = 0; const l = limits(); air = {k: 'held', x: 0, y: 0, t: 0, vx: 0, vy: 0, w: l.w, h: l.h}; spot.el.classList.add('away'); box.classList.remove('down'); box.classList.add('air'); at(l); sky.append(box); size(); mood(); play(); }
function letGo() { if (!air) return; air = null; grab = null; fly = ride = spin = 0; trail.lastChild.setAttribute('points', ''); box.classList.remove('air'); box.style.cssText = ''; for (const h of homes) h.el.classList.remove('away'); }
function land(bump = 0) { sqV = max(sqV, bump); letGo(); put(spot); mood(); talk = setTimeout(settle, code.on ? 200 : 600); watch(); }
function press(e) { if (e.button || grab || spot.kind !== 'home' || moving) return; grab = {id: e.pointerId, px: e.clientX, py: e.clientY, x: air?.x || 0, y: air?.y || 0}; carried = !!air; e.currentTarget.setPointerCapture(e.pointerId); if (air) { box.style.transition = ''; air.k = 'held'; air.down = 0; air.gone = 0; air.to = [air.x, air.y]; mood(); play(); } }
function drag(e) { if (grab?.id !== e.pointerId) return; const dx = e.clientX - grab.px, dy = e.clientY - grab.py; if (!air) { if (hypot(dx, dy) < 7 || spot.kind !== 'home') return; carried = true; liftOff(); } const l = limits(); air.to = [max(l.x0, min(l.x1, grab.x + dx)), max(l.y0, min(l.y1, grab.y + dy))]; if (!G || calm) { [air.x, air.y] = air.to; at(l); if (G) { step(0); draw(); } } else play(); }
function release(e) { if (grab?.id !== e.pointerId) return; grab = null; if (!air) return; const far = hypot(air.x, air.y); if (air.to) [air.x, air.y] = air.to; air.t = 0; air.from = [air.x, air.y];
  if (calm || !G) { const a = air; a.k = 'back'; mood(); if (!calm) box.style.transition = 'translate .7s cubic-bezier(.4, 0, .2, 1)'; a.x = a.y = 0; at(); setTimeout(() => { if (air === a && a.k !== 'held') land(); }, calm ? 60 : 720); return; }
  const l = limits(), [x, y] = air.from; air.k = far < 16 ? 'back' : y >= 0 ? 'skate' : 'float'; air.time = air.k === 'back' ? .22 : air.k === 'skate' ? min(2.5, 1.35 + far / 560) : min(4.2, 2 + -y / 80 + abs(x) / 420);
  if (air.k === 'skate') { const dir = abs(x) > 40 ? Math.sign(x) : l.x1 > -l.x0 ? 1 : -1; air.via = abs(x) > 150 ? x * .62 : max(l.x0 * 1.6, min(l.x1 * 1.6, x + dir * 190)); air.points = []; }      // first a little away from home, to get speed
  mood(); play(); }
function soar(dt) {                                  // one step of the way through the air
  const l = limits(), a = air, ox = a.x, oy = a.y, go = (v, to, k) => v + (to - v) * (1 - exp(-dt * k)); a.t += dt;
  if (a.k === 'held') { if (a.to) { a.x = go(a.x, a.to[0], 30); a.y = go(a.y, a.to[1], 30); } fly = go(fly, 0, 14); ride = go(ride, 0, 14); spin = go(spin, 0, 10); if (a.points) a.points.splice(0, 2); }
  else if (a.k === 'back') { const u = soft(a.t / a.time); a.x = a.from[0] * (1 - u); a.y = a.from[1] * (1 - u); if (a.t >= a.time) return land(.8); }
  else if (a.k === 'skate') {                        // the board pops up under the feet, rolls off along a line of light, and jumps home
    const pop = .30, u = (a.t - pop) / a.time, [x, y] = a.from, w = soft(u), v = max(0, min(1, (u - .30) / .70)), high = min(l.top - 6, 34 + y * .10);
    ride = u < 1 ? go(ride, 1, 16) : go(ride, 0, 13); a.x = (1 - w) ** 2 * x + 2 * w * (1 - w) * a.via; a.y = y * (1 - soft(v)) - max(0, high) * 4 * v * (1 - v) * soft(v / .3) + (u < 0 ? -16 * sin(max(0, a.t / pop) * PI) : 7 * sin(min(1, u / .30) * PI)); spin = y > 150 ? 2 * PI * soft((v - .12) / .72) : 0;
    if (u > .2 && !a.push) { a.push = 1; sqV = 2.2; } if (u >= 1) { spin = 0; if (!a.down) { a.down = 1; sqV = 2.2; W?.bump(l.left + l.w / 2, l.top + l.h - 4); } if (a.t > pop + a.time + .34) return land(0); } }
  else { const u = max(0, min(1, (a.t - .2) / a.time)), [x, y] = a.from, o = min(1, a.t / .42); ride = go(ride, 0, 14);      // the balloons fill, Koko swings down, touches the place and lets go of them
    if (u < 1) { fly = max(fly, 1 + 2.4 * (o - 1) ** 3 + 1.4 * (o - 1) ** 2); a.x = x * (1 - soft(u)) + sin(a.t * 2.1) * 10 * (1 - u) * min(1, a.t * 2); a.y = y * (1 - u) + 5 * sin(min(1, a.t / .4) * PI); roll = sin(a.t * 2.1 + .5) * .13 * (1 - u * .8) * min(1, a.t * 2); }
    else { if (!a.down) { a.down = a.t; sqV = 1.7; } const q = (a.t - a.down) / .75; a.x = a.y = 0; a.gone = q * q * 1.5; fly = max(0, 1 - soft((q - .25) / .75)); roll = go(roll, 0, 12); if (q >= 1) return land(0); } }
  a.vx = go(a.vx, (a.x - ox) / max(dt, .004), 14); a.vy = go(a.vy, (a.y - oy) / max(dt, .004), 14); if (a.k !== 'float') roll = go(roll, a.k === 'held' ? max(-.5, min(.5, a.vx * .0011)) : a.k === 'skate' && a.t > .3 && !a.down ? a.vx / (abs(a.vx) + 120) * Math.atan2(-a.vy, 300 + abs(a.vx)) * .75 : 0, 10); at(l);
  if (a.points) { if (a.k === 'skate' && a.t > .3 && !a.down) { a.points.push([l.left + a.x + l.w / 2, l.top + a.y + l.h - 2]); if (a.t < .3 + a.time * .42) W?.spray(dt, ...a.points.at(-1), Math.sign(a.vx)); } if (a.points.length > 34 || a.down) a.points.splice(0, a.down ? 3 : 1); const p = a.points, g = trail.querySelector('linearGradient'); trail.lastChild.setAttribute('points', p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')); if (p.length > 1) { const [x1, y1] = p[0], [x2, y2] = p.at(-1); for (const [k, v] of Object.entries({x1, y1, x2, y2})) g.setAttribute(k, v); } }
}
for (const h of homes) { const grip = document.createElement('span'); grip.className = 'dost-grip'; h.el.append(grip); grip.addEventListener('click', e => { e.stopPropagation(); if (!carried) box.click(); }); for (const el of h === homes[0] ? [grip, box] : [grip]) { el.addEventListener('pointerdown', press); el.addEventListener('pointermove', drag); el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release); el.addEventListener('mousedown', e => { if (spot.kind === 'home') e.preventDefault(); }); } }
const again = new ResizeObserver(() => { if (!moving && spot && /card|skill|mail/.test(spot.kind)) put(spot); }); for (const h of [stack, skillStack, atMail.host]) again.observe(h);
cards.forEach((c, i) => { const me = onCard[i]; c.addEventListener('click', () => go(fits(me) ? me : choose(), excite));
  c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && fits(me) && !act) go(me); }); });
skills.forEach((c, i) => c.addEventListener('click', () => { const f = inSkill[i].face;                // the page's own code has opened or closed the row by now
  if (wide.matches) go(fits(onSkill[i]) ? onSkill[i] : choose(), () => start(f, 3.2)); else if (c.classList.contains('is-open')) go(inSkill[i], () => {}); else { const w = choose(); go(w.kind === 'open' ? onSkill[0] : w); } }));
for (const b of [mail, document.getElementById('copy-email')]) b.addEventListener('click', () => { if (fits(atMail)) go(atMail, love); else if (fits(spot)) love(); });      // the link still opens the mail and the button still copies
let ready = false; put(homeSpot());

// ---------- start: first the page and its opening animation, then the model
const intro = document.querySelector('.portfolio-intro')?.getAnimations?.()[0]?.finished.catch(() => {});
const plain = ARMS.think, tint = [...trail.querySelectorAll('stop')].map(s => s.getAttribute('stop-color'));
function dress(on) {                                 // muffler and sled on, or off again; the button in the top bar calls it too
  W = on ? kit : null; ARMS.think = on ? [-.36, .50, 1.05, .74, .05, -.03, .30] : plain; trail.querySelectorAll('stop').forEach((s, i) => s.setAttribute('stop-color', on ? ['#93c5fd', '#f8fafc'][i] : tint[i])); if (!ready) return;
  if (G && !calm && !air && !trip && hop === 0 && spot.kind !== 'foot') hopV = 1.1; mood(); if (G && calm) { step(0); step(0); draw(); } play(); }
const season = winter && new Promise(ok => { const t = document.createElement('script'); t.src = here + 'winter.js'; t.onload = () => { try { kit = window.dostWinter({hero, sky, calm, phone, pane: code.sets.length ? pane : null, mul, move, turn, block, join, dress}); dress(kit.on); } catch (e) { console.warn(e); } ok(); }; t.onerror = ok; document.head.append(t); });      // without it Koko is dressed as in the rest of the year
const file = new Promise((ok, no) => { const get = () => { const t = document.createElement('script'); t.src = here + 'mesh.js'; t.onload = () => ok(window.dostMesh); t.onerror = () => no(new Error('mesh')); document.head.append(t); }; document.readyState === 'complete' ? get() : addEventListener('load', get); });
const newYear = feast && new Promise(ok => { const t = document.createElement('script'); t.src = here + 'newyear.js'; t.onload = () => { try { F = window.dostNewYear({hero, box, calm, phone, time, here, mul, move, turn, block, join, halls: homes.map(h => h.el), hail, look: () => { mood(); if (G && calm) { step(0); step(0); draw(); } play(); }, greet: () => { if (ready && spot.kind === 'home' && !air) { clearTimeout(talk); stop(); act = null; codeDone(); code.played = false; hello(); } }}); if (spot.kind === 'home') place(rest = stand()); } catch (e) { console.warn(e); } ok(); }; t.onerror = ok; document.head.append(t); });
Promise.all([file.then(m => { mesh = m; }).catch(e => console.warn(e)), intro, season, newYear]).then(() => { if (mesh) begin(); mood(); ready = true; F?.start(); if (spot.kind === 'home') setTimeout(hello, 150); });
}
