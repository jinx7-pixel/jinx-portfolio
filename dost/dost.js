// Koko, the hoodie dost, moves to the part of the page in view (one canvas, one model):
// home: walks aside and says hello | project cards: excited on a tap | skills: thinks or puts on sunglasses | contact: points at the mail button, love on a tap | footer: sleeps in a bed, a tap wakes Koko for a bye.
// Raw WebGL2, no library. Loaded last; until it is ready, or if 3D can't run, a still picture stands in.
// It draws only while on screen in a visible tab. Reduced motion: no movement, only the face and the arms change.
{
const box = document.getElementById('dost'), here = document.currentScript.src.replace(/[^/]*$/, '');
const {sin, cos, abs, exp, min, max, hypot, acos, PI} = Math;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 768px)');
const img = box.querySelector('img'), cv = box.querySelector('canvas'), stack = document.querySelector('.project-card-stack'), cards = [...stack.querySelectorAll('.project-card')];
const slots = [document.querySelector('.dost-slot-phone'), document.querySelector('.dost-slot-wide')];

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
uniform float ext, wob, squash; uniform vec3 armA, armD, cam; uniform vec4 lens; uniform float legs, bob; uniform vec3 stepR, stepL; uniform vec4 heel; uniform mat4 bone, model; uniform vec2 sway;
varying vec3 vP, vO, vN, vB, vW; varying float vA, vM;
void main(){
  float m=floor(am.y*255.+.5); vec3 p=position*2.5, nr=normal, be=bent; vP=p;
  if(dot(armD,armD)>0.){ float t=dot(p-armA,armD), w=smoothstep(-.10,.16,t); p+=armD*clamp(t,0.,.379)*ext;
    p=mix(p,(bone*vec4(p,1.)).xyz,w); nr=mix(nr,mat3(bone)*nr,w); be=mix(be,mat3(bone)*be,w); }
  if(m>1.5&&m<2.5){ float h=max(p.y-2.02,0.); p.xz+=sway*h*(1.+h); p.y-=wob*h*.5; }
  bool leg=legs>.5&&m>.5&&m<1.5;                                             // each foot moves as one piece, a little less at the hem
  if(leg){ float r=smoothstep(-.05,.05,p.x), roll=dot(p.xz-vec2(0.,.03),heel.xy)*mix(heel.w,heel.z,r); p+=mix(stepL,stepR,r)*mix(.62,1.,smoothstep(.26,.10,p.y)); p.y+=roll;
    vec2 q=p.xz-vec2(0.,.057); float out_=length(q/vec2(.555,.505)); p.xz=vec2(0.,.057)+q*mix(1.,min(1.,.86/max(out_,.01)),smoothstep(.12,.19,p.y-bob)); }      // whatever rises to the hem stays inside the hoodie
  if(leg&&legs>1.5) p=vec3(0.,.34,0.);                                        // in bed the legs are under the sheet and not drawn
  vec4 w=model*vec4(p,1.); if(!leg) w.y+=bob; w.y*=1.-squash; w.xz*=1.+squash*.5;
  vW=w.xyz; vN=mat3(model)*nr; vB=mat3(model)*be; vA=am.x; vO=normal; vM=m;
  vec3 r=w.xyz-cam, e=vec3(r.x,r.y*lens.y-r.z*lens.x,r.y*lens.x+r.z*lens.y); gl_Position=vec4(e.x*lens.z,e.y*lens.w,-e.z*1.0408-1.0204,-e.z); }`;
const FRAG = `
precision highp float; varying vec3 vP, vO, vN, vB, vW; varying float vA, vM;
uniform sampler2D fluff, face; uniform float lid, whole, drop; uniform vec3 cam;
vec4 part(vec2 p,vec2 c,vec2 h){ vec2 d=p-c; d.y/=max(lid,.05); if(abs(d.x)>h.x||abs(d.y)>h.y) return vec4(0.); vec2 q=c+d; return texture2D(face,vec2((q.x-(${FX0}))/${FW},(q.y-${FY0}.)/${FH})); }
void main(){
  vec3 n=normalize(vN), v=normalize(cam-vW), k=pow(abs(normalize(vO)),vec3(5.)); k/=k.x+k.y+k.z;
  vec4 t=texture2D(fluff,vP.zy*2.5)*k.x+texture2D(fluff,vP.xz*2.5+.37)*k.y+texture2D(fluff,vP.xy*2.5+.71)*k.z;
  float edge=1.-clamp(dot(n,v),0.,1.); vec3 base; bool dark=vM>.5&&vM<1.5||vM>2.5&&vM<3.5;
  if(vM<.5) base=vec3(.885,.650,.500); else if(dark) base=vec3(.0120,.0100,.0105); else if(vM<2.5) base=vec3(.92,.205,.020); else if(vM<4.5) base=vec3(.88,.20,.030); else if(vM<5.5) base=vec3(.83,.575,.405);
  else if(vM<6.5) base=vec3(.42,.41,.56); else if(vM<7.5) base=vec3(.52,.55,.80); else if(vM<8.5) base=vec3(.52,.125,.034); else base=vec3(.20,.085,.040);      // mattress, pillow and hem, sheet, wood
  if(vM>5.5&&!gl_FrontFacing) n=-n;
  vec3 L=normalize(vec3(-.30,.78,.62)); float c=sqrt(max(1.-vA,0.)), vis=mix(.12,1.,smoothstep(c-.42,c+.24,dot(normalize(vB),L)));
  vec3 nn=normalize(n+(t.rgb-.5)*(vM<2.5?.22:.10)); float d=clamp((dot(nn,L)+.38)/1.38,0.,1.); d*=d*.45+.55;
  float up=nn.y*.5+.5; vec3 amb=mix(vec3(.36,.24,.20),vec3(.46,.40,.40),up)*mix(.22,1.,vA);
  vec3 col=base*(amb+vec3(1.02,.93,.83)*d*vis*.98+vec3(.20,.155,.125)*clamp(dot(nn,v),0.,1.)*mix(.35,1.,vA)); col*=mix(vec3(1.),vec3(1.10,.93,.80),(1.-vis)*.5);
  if(vM>4.5&&vM<5.5){ vec2 q=(vec2(abs(vP.x),vP.y)-vec2(.425,1.300))/vec2(.078,.050); col=mix(col,vec3(.98,.33,.10)*(amb+d*vis*.95),(1.-smoothstep(.80,1.10,length(q)))*.72);
    vec4 e=whole>.5?texture2D(face,vec2((vP.x-(${FX0}))/${FW},(vP.y-drop-${FY0}.)/${FH})):part(vP.xy,vec2(-${EX},${EY}),vec2(.20,.18))+part(vP.xy,vec2(${EX},${EY}),vec2(.20,.18))+part(vP.xy,vec2(0.,1.25),vec2(.085,.10)); e.a=min(e.a,1.);
    col=mix(col,pow(e.rgb/max(e.a,.001),vec3(2.2))*(amb*1.1+d*vis*.9+.02),e.a); }
  // on the dark page the black pads and legs need a lit edge: the site's own blue and violet
  float fz=pow(edge,2.2); vec3 rim=dark?mix(vec3(.30,.20,.62),vec3(.16,.30,.75),smoothstep(-.4,.4,-vW.x)):(vM<.5||vM>5.5&&vM<7.5?vec3(.40,.38,.46):vec3(.40,.17,.10));
  if(vM<2.6||vM>5.5||dark) col+=rim*fz*(.35+.65*up)*mix(.25,1.,vA); if(dark) col+=vec3(.012,.012,.020);
  col*=.95+.10*t.a; col=col*(1.+col*.10)/(1.+col*.32); gl_FragColor=vec4(pow(max(col*1.20,0.),vec3(1./2.2)),1.); }`;

// ---------- small matrix helpers (column order, as WebGL wants)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const turn = (x, y, z, a) => { const c = cos(a), s = sin(a), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]; };

// ---------- model
const DIST = 9, SPAN = 1.45, eyeOf = (lean, mid, span, x) => ({s: sin(lean), c: cos(lean), f: DIST / span, eye: [x, mid + sin(lean) * DIST, cos(lean) * DIST]});
const STAND = eyeOf(5 * PI / 180, 1.35, SPAN, 0), BEDSIDE = eyeOf(11 * PI / 180, 1.34, 1.47, -.19);
const AX = .440, AY = .770, DL = hypot(.232, .30), DX = .232 / DL, DY = -.30 / DL;
let G = null, U = {}, parts = [], tex = {}, mesh = null;
function setup() {
  G = cv.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power'}); if (!G) return false;
  const p = G.createProgram(); for (const [t, s] of [[G.VERTEX_SHADER, VERT], [G.FRAGMENT_SHADER, FRAG]]) { const h = G.createShader(t); G.shaderSource(h, s); G.compileShader(h); G.attachShader(p, h); }
  const names = ['position', 'normal', 'bent', 'am']; names.forEach((n, i) => G.bindAttribLocation(p, i, n)); G.linkProgram(p); if (!G.getProgramParameter(p, G.LINK_STATUS)) throw new Error('hoodie shader ' + G.getProgramInfoLog(p)); G.useProgram(p);
  for (const n of ['ext', 'wob', 'squash', 'armA', 'armD', 'cam', 'lens', 'bone', 'model', 'sway', 'fluff', 'face', 'lid', 'legs', 'bob', 'stepR', 'stepL', 'heel', 'whole', 'drop']) U[n] = G.getUniformLocation(p, n);
  parts = Object.entries({head: 1, face: 1, body: 0, armR: 2, armL: -2}).map(([k, kind]) => { const m = mesh[k === 'armL' ? 'armR' : k], bin = Uint8Array.from(atob(m.b), c => c.charCodeAt(0)), v = m.v, idx = new Uint16Array(bin.buffer.slice(v * 14));
    if (k === 'armL') { const q = new Int16Array(bin.buffer, 0, v * 3), s = new Int8Array(bin.buffer, v * 6, v * 6); for (let i = 0; i < q.length; i += 3) q[i] *= -1; for (let i = 0; i < s.length; i += 3) s[i] *= -1; for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } }   // the other arm is this one mirrored
    const vao = G.createVertexArray(); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, bin.subarray(0, v * 14), G.STATIC_DRAW);
    [[3, G.SHORT, 0], [3, G.BYTE, 6], [3, G.BYTE, 9], [2, G.UNSIGNED_BYTE, 12]].forEach(([n, type, at], i) => { G.vertexAttribPointer(i, n, type, true, 0, v * at); G.enableVertexAttribArray(i); });
    G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, idx, G.STATIC_DRAW); return {vao, n: idx.length, kind}; });
  const put = (src, w) => { const t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); src ? G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, src) : G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, 64, 64, 0, G.RGBA, G.UNSIGNED_BYTE, Uint8Array.from({length: 16384}, () => Math.random() * 256));
    G.generateMipmap(G.TEXTURE_2D); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, w); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, w); return t; };
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false); tex.fluff = put(null, G.REPEAT);
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, true); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); for (const n of ['happy', 'excited', 'think', 'cool', 'love', 'sleep']) tex[n] = put(paintFace(n), G.CLAMP_TO_EDGE);
  G.uniform1i(U.fluff, 1); G.uniform1i(U.face, 0); G.activeTexture(G.TEXTURE1); G.bindTexture(G.TEXTURE_2D, tex.fluff); G.activeTexture(G.TEXTURE0); makeBed();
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
function makeBed() {
  const all = [block([-.22, .30, 0], [1.56, .20, .80], 7, 6), block([-.22, .12, 0], [1.60, .09, .83], 8, 9), block([-1.84, .60, 0], [.085, .60, .86], 6, 9), block([1.42, .36, 0], [.075, .36, .86], 6, 9), pillow()], V = [], I = [];
  for (const [v, i] of all) { const o = V.length / 11; V.push(...v); I.push(...i.map(k => k + o)); }
  const vao = (data, idx, how) => { const a = G.createVertexArray(), buf = G.createBuffer(); G.bindVertexArray(a); G.bindBuffer(G.ARRAY_BUFFER, buf); G.bufferData(G.ARRAY_BUFFER, new Float32Array(data), how); [[3, 0], [3, 3], [3, 6], [2, 9]].forEach(([n, at], i) => { G.vertexAttribPointer(i, n, G.FLOAT, false, 44, at * 4); G.enableVertexAttribArray(i); }); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), G.STATIC_DRAW); return {vao: a, buf, n: idx.length}; };
  bed = vao(V, I, G.STATIC_DRAW); const d = drape(), rows = d.length / 11 / (ACROSS + 1), T = []; for (let i = 0; i < rows - 1; i++) if (i !== 2) for (let j = 0; j < ACROSS; j++) { const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1; T.push(a, a + 1, b, b, a + 1, b + 1); } sheet = vao(d, T, G.DYNAMIC_DRAW);
}

// ---------- walking: one cycle is two steps. Where the feet are comes from the distance covered, so a foot on the ground stays put
const STEP = .19, LIFT = .11, SIDE = 1.02;
let pos = 0, trip = null, facing = 0, feet = {amp: 0, dir: 0, r: [0, 0, 0], l: [0, 0, 0]};
const foot = (f) => { f = (f % 1 + 1) % 1; return f < .5 ? [STEP * (1 - 4 * f), 0, 0] : [-STEP * cos(PI * (f * 2 - 1)), LIFT * sin(PI * (f * 2 - 1)), -.30 * sin(2 * PI * (f * 2 - 1))]; };      // half the time on the ground, half in the air: heel up first, then toe up
function place(x) { pos = x; slots[0].style.transform = x ? `translateX(${x}px)` : ''; }
function stop() { trip = null; feet.amp = 0; facing = 0; }
function walkTo(x, then) {
  if (spot !== homes[0] || x === pos) return then?.();
  if (calm || !G) { box.classList.add('down'); setTimeout(() => { if (spot === homes[0]) place(x); box.classList.remove('down'); then?.(); }, calm ? 0 : 170); return; }   // the still picture can't walk: it ducks and comes up there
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
const base = () => ({mail: 'point', foot: 'sleep', open: spot?.face})[spot?.kind] || 'happy', now = () => act ? act.k : base(), want = () => ({point: 'happy', bye: 'happy'})[now()] || now();
const LOOKS = {point: [-.30, -.34, .15, .05], think: [.12, 0, -.02, -.10], cool: [-.18, .10, -.04, .05], love: [0, 0, .02, .09], sleep: [0, 0, .06, 0]};     // body turn, head turn, nod, tilt
const ARMS = {wave: [.92, .62, .50, .22, .02, .02, .10], up: [.88, .52, .42, .16, 0, 0, .06], think: [-.30, .44, .80, .74, -.05, -.05, .16], point: [.86, -.42, .42, .44, .04, -.02, .06], tuck: [-.30, -.90, .34, 0, -.13, .02, .02], bed: [1, -.42, .34, .52, .0, .03, .10]};   // direction, reach, shoulder offset
function bone(a) {                                   // where one arm points
  let [x, y, z, ext, ox, oy, oz] = ARMS[a.k]; const r = calm ? 0 : a.k === 'wave' || a.k === 'bed' ? sin(clock * 13) * .30 : a.k === 'up' ? sin(clock * 15 + a.s) * .12 : 0; if (a.k === 'wave' || a.k === 'bed') { x += a.k === 'bed' ? 0 : r * .5; y -= r * .9; } else y += r; if (a.k === 'point' && !calm) ext += sin(clock * 5) * .14;
  const l = hypot(x, y, z); x *= a.s / l; y /= l; z /= l; const dx = DX * a.s, cx = DY * z, cy = -dx * z, cz = dx * y - DY * x, cl = hypot(cx, cy, cz) || 1, ang = acos(max(-1, min(1, dx * x + DY * y)));
  const rest = calm ? 0 : (sin(clock * 1.7 + a.s) * .02 + sx * .35 * a.s) * (1 - a.w), swing = feet.amp * (a.s > 0 ? feet.r : feet.l)[0] / STEP * .55;      // each arm goes against the leg on its side
  return [ext * a.w, mul(mul(move((AX + ox * a.w) * a.s, AY + oy * a.w, oz * a.w), mul(turn(cx / cl, cy / cl, cz / cl, ang * a.w), mul(turn(1, 0, 0, swing), turn(0, 0, 1, rest)))), move(-AX * a.s, -AY, 0))];
}
function draw() {
  const inBed = spot?.kind === 'foot', cam = inBed ? BEDSIDE : STAND, sway = calm || inBed ? 0 : 1, yaw = facing + sway * sin(clock * .6) * .16 * max(0, 1 - abs(facing) * 2), nod = look.nod + (calm ? 0 : sin(clock * 1.15) * .012), tilt = look.tilt + sway * (sin(clock * .9) * .02 - sx * .12 + (wave > 0 ? -.05 : 0) + feet.amp * (feet.r[1] - feet.l[1]) * .7);
  let root = mul(move(0, max(0, hop), 0), turn(0, 1, 0, yaw)), neck = root; const flat = (k) => mul(mul(mul(move(HIP[0], HIP[1], 0), turn(0, 0, 1, lean().body)), move(0, -.25, 0)), [k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  if (inBed) { const a = lean(); root = flat(FLAT); neck = mul(flat(1), mul(move(0, .88, 0), mul(turn(0, 0, 1, a.head - a.body), move(-.05, -.92, 0)))); }
  const head = mul(neck, mul(move(0, .88, 0), mul(mul(turn(0, 1, 0, look.side - (trip ? facing * .22 : 0)), mul(turn(1, 0, 0, nod + feet.amp * .05), turn(0, 0, 1, tilt))), move(0, -.88, 0))));
  G.viewport(0, 0, cv.width, cv.height); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT); G.bindTexture(G.TEXTURE_2D, tex[face]);
  G.uniform3fv(U.cam, cam.eye); G.uniform4f(U.lens, cam.s, cam.c, cam.f * cv.height / cv.width, cam.f); G.uniform1f(U.lid, lid); G.uniform1f(U.squash, inBed ? 0 : max(-.10, min(.14, sq * .10 + (calm ? 0 : sin(clock * 2.3) * .005)))); G.uniform1f(U.wob, 0); G.uniform2f(U.sway, sx + (calm ? 0 : sin(clock * 1.6) * .03), hopV * -.03);
  const along = (f) => [cos(yaw) * feet.dir * f[0] * feet.amp, f[1] * feet.amp, sin(yaw) * feet.dir * f[0] * feet.amp];
  G.uniform3fv(U.stepR, along(feet.r)); G.uniform3fv(U.stepL, along(feet.l)); G.uniform4f(U.heel, cos(yaw) * feet.dir, sin(yaw) * feet.dir, feet.r[2] * feet.amp, feet.l[2] * feet.amp); G.uniform1f(U.bob, feet.amp * (.035 + max(feet.r[1], feet.l[1]) * .40)); G.uniform1f(U.whole, face === 'cool' ? 1 : 0); G.uniform1f(U.drop, drop);
  // in bed the body is drawn flatter; the waving arm keeps its shape and grows out from behind the head, so it never passes through the sheet
  for (const {vao, n, kind} of parts) { G.uniform1f(U.legs, kind === 0 ? (inBed ? 2 : 1) : 0); G.uniformMatrix4fv(U.model, false, kind === 1 ? head : root);
    if (abs(kind) === 2) { const a = arm[kind > 0 ? 0 : 1], [e, b] = bone(a); if (inBed && kind > 0) { const g = a.k === 'bed' ? max(0, a.w * 2 - 1) : 0; if (g < .02) continue; G.uniformMatrix4fv(U.model, false, mul(flat(1), [g, 0, 0, 0, 0, g, 0, 0, 0, 0, g, 0, AX * (1 - g) - .15, AY * (1 - g), 0, 1])); } G.uniform1f(U.ext, e); G.uniformMatrix4fv(U.bone, false, b); G.uniform3f(U.armA, AX * a.s, AY, 0); G.uniform3f(U.armD, DX * a.s, DY, 0); } else G.uniform3f(U.armD, 0, 0, 0);
    G.bindVertexArray(vao); G.drawElements(G.TRIANGLES, n, G.UNSIGNED_SHORT, 0); }
  if (inBed) { G.uniform1f(U.legs, 0); G.uniform3f(U.armD, 0, 0, 0); G.uniformMatrix4fv(U.model, false, move(0, 0, 0)); G.disable(G.CULL_FACE); G.bindBuffer(G.ARRAY_BUFFER, sheet.buf); G.bufferSubData(G.ARRAY_BUFFER, 0, new Float32Array(drape())); for (const {vao, n} of [bed, sheet]) { G.bindVertexArray(vao); G.drawElements(G.TRIANGLES, n, G.UNSIGNED_SHORT, 0); } G.enable(G.CULL_FACE); }
}
function step(real) {                                // real: seconds on screen since the last step
  const dt = min(.05, real), go = (a, b, k) => calm ? b : a + (b - a) * (1 - exp(-dt * k)); clock += dt; wave = max(0, wave - real); if (act && (act.left -= real) <= 0) { act = null; watch(); }
  const k = now(), joy = k === 'excited' ? act.left : 0, L = LOOKS[k] || [0, 0, 0, 0]; look.turn = L[0]; look.side = go(look.side, L[1], 6); look.nod = go(look.nod, L[2], 6); look.tilt = go(look.tilt, L[3], 6); up = go(up, act ? 1 : 0, act ? 7 : 4.5);
  for (const a of arm) { const to = k === 'excited' ? 'up' : k === 'point' && a.s < 0 ? 'point' : k === 'think' && a.s > 0 ? 'think' : k === 'bye' && (up > .5 || calm) && a.s > 0 ? 'bed' : wave > 0 && a.s > 0 ? 'wave' : spot?.kind === 'foot' ? 'tuck' : null; if (to && to !== a.k && a.w > .05 && !calm) a.w = go(a.w, 0, 22); else { if (to) a.k = to; a.w = go(a.w, to ? 1 : 0, 10); } }
  if (want() !== face) { lid -= dt * 11; if (lid <= .06 || calm) { lid = calm ? 1 : .06; face = want(); if (face === 'cool' && !calm) drop = .42; } } else { lid = min(1, lid + dt * 8); if (face === 'think' && !calm && (blink -= dt) < .2) { lid = max(.08, abs(blink / .1 - 1)); if (blink <= 0) { blink = 2.6 + Math.random() * 2; lid = 1; } } }
  drop = go(drop, 0, 9); if (calm) { facing = look.turn; return; }
  if (hop > 0 || hopV > 0) { hopV -= 9 * dt; hop += hopV * dt; if (hop <= 0) { hop = 0; sqV += min(2.2, -hopV * 1.3); hopV = joy > .5 ? 1.35 : 0; } }     // keeps bouncing while excited
  stride(dt);
  for (let i = 0; i < 2; i++) { sqV += (-sq * 170 - sqV * 11) * dt / 2; sq += sqV * dt / 2; } sx = go(sx, joy > 0 ? sin(clock * 9) * .10 : 0, 6);
}

// ---------- drawing only while he can be seen
let raf = 0, last = 0, seen = false, dpr = min(devicePixelRatio || 1, 2.5), slow = 0;
function size() { const w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } if (G && w) draw(); }
function tick(now) { raf = 0; const gap = now - last, busy = !!act || wave > 0 || hop > 0 || !!trip || abs(facing - look.turn) > .01 || lid < 1 || up > .005 || face !== want() || arm.some(a => a.w > .01 && a.w < .99);
  if (gap >= (busy ? 12 : 30)) { last = now; step(gap / 1000); draw(); mood(); if (gap > 45 && gap < 400 && dpr > 1.25 && ++slow > 40) { slow = 0; dpr = max(1.25, dpr - .5); size(); } }
  if (calm && !busy) return; raf = requestAnimationFrame(tick); }                   // reduced motion: a still picture until something happens
function play() { const run = seen && G && !document.hidden; if (!run) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
// marks beside the head, and the still picture when there is no 3D
let stillT = 0;
function mood() { const k = now(); if (box.dataset.mood !== k) box.dataset.mood = k; if (cv.hidden) { const src = here + k + '.webp'; if (img.src !== src) img.src = src; } }
function begin() { try { if (!setup()) { G = null; return; } size(); cv.hidden = false; img.hidden = true; play(); } catch (e) { console.warn(e); fail(); } }
function fail() { G = null; if (trip) { const {to, then} = trip; stop(); place(to); then?.(); } play(); cv.hidden = true; img.hidden = false; mood(); }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); }); cv.addEventListener('webglcontextrestored', begin);
document.addEventListener('visibilitychange', play);
new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; play(); }).observe(box);

// ---------- places. el: what Koko stands on, host: the box it is placed in
const skillStack = document.querySelector('.skills-card-stack'), skills = [...skillStack.querySelectorAll('.skill-card')], mail = document.querySelector('.dost-mail'), footLine = document.querySelector('.dost-foot');
const homes = slots.map(el => ({kind: 'home', el, host: el})), onCard = cards.map(el => ({kind: 'card', el, host: stack}));
const onSkill = skills.map(el => ({kind: 'skill', el, host: skillStack})), inSkill = skills.map((el, i) => ({kind: 'open', el: el.querySelector('.flex-wrap'), host: el.querySelector('.flex-wrap'), face: i % 2 ? 'think' : 'cool'}));
const atMail = {kind: 'mail', el: mail, host: mail.closest('.glass-card')}, atFoot = {kind: 'foot', el: footLine, host: footLine};

// ---------- what Koko does
let talk = 0; const bubble = (on) => { for (const h of [...homes, atFoot]) h.el.querySelector('.dost-hello').classList.toggle('on', on && h === spot); };
function start(k, secs) { act = {k, left: secs}; wave = 0; mood(); if (!G) { clearTimeout(stillT); stillT = setTimeout(() => { act = null; mood(); watch(); }, secs * 1000); } play(); }
function hello() {                                   // phone: walk aside, face front, wave and speak, then walk back to the middle
  if (trip || spot.kind !== 'home') return; clearTimeout(talk);
  walkTo(wide.matches ? 0 : -56, () => { wave = 2.4; if (!calm) hopV = 1.1; bubble(true); play(); talk = setTimeout(() => { bubble(false); talk = setTimeout(walkTo, 250, 0); }, 4300); });
}
function bye() { if (act) return; clearTimeout(talk); start('bye', 3.4); talk = setTimeout(() => { bubble(true); talk = setTimeout(bubble, 2700, false); }, calm || !G ? 0 : 450); }
function excite() { start('excited', 2.4); if (!calm && hop === 0) hopV = 1.6; }
function love() { start('love', 3); if (!calm && hop === 0 && spot.kind !== 'foot') hopV = 1.3; }
box.addEventListener('click', e => { e.stopPropagation(); if (spot.kind === 'home') hello(); if (spot.kind === 'foot') bye(); });

// ---------- where Koko is: the place in view
let spot = null, placed = null, moving = 0;      // spot: where Koko is going, placed: where Koko is
const NAV = 72, homeSpot = () => homes[wide.matches ? 1 : 0], openSkill = () => wide.matches ? null : inSkill[skills.findIndex(c => c.classList.contains('is-open'))];
function put(where) { if (where !== placed) { clearTimeout(talk); stop(); place(0); bubble(false); act = null; wave = 0; } spot = placed = where; const {kind, el, host} = where, st = box.style;
  box.dataset.at = kind; host.prepend(box); if (kind === 'home' || kind === 'foot' || kind === 'open') st.left = st.top = '';      // the stylesheet places these
  else { let x = 0, y = 0; for (let n = el; n && n !== host; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } st.left = x + el.offsetWidth - box.offsetWidth - (kind === 'mail' ? min(26, el.offsetWidth * .04) : 14) + 'px'; st.top = y - box.offsetHeight + 2 + 'px'; }
  up = 0; for (const a of arm) a.w = kind === 'foot' ? 1 : min(a.w, .99); if (kind === 'foot') for (const a of arm) a.k = 'tuck'; mood(); if (G && calm) { step(0); step(0); } size(); play(); }
function go(where, then) { if (where === spot && !moving) return then?.(); clearTimeout(moving); box.classList.add('down');
  moving = setTimeout(() => { put(where); moving = setTimeout(() => { moving = 0; box.classList.remove('down'); then?.(); }, 30); }, where === spot || then ? 0 : 160); spot = where; }
function fits(w) { if (!w) return false; const r = w.el.getBoundingClientRect(), y = w.kind === 'open' ? r.bottom : r.top; return y > NAV + 60 && y < innerHeight - (w.kind === 'foot' ? 70 : 30); }
function choose() { const h = homeSpot().el.getBoundingClientRect(); if (act && act.left < 90 && spot.kind !== 'home' && fits(spot)) return spot;
  if (h.height && h.bottom > NAV) return homeSpot(); if (fits(atFoot)) return atFoot; const o = openSkill(); if (fits(o)) return o;
  if (spot.kind !== 'open' && spot.kind !== 'foot' && spot.kind !== 'home' && fits(spot)) return spot; return [...onCard, onSkill[0], atMail].find(fits) || spot; }
let queued = 0; const watch = () => { queued ||= requestAnimationFrame(() => { queued = 0; const w = choose(); if (w && w !== spot) go(w); }); };
addEventListener('scroll', watch, {passive: true});
addEventListener('resize', () => { if (!moving) put(choose()); });
const again = new ResizeObserver(() => { if (!moving && spot && /card|skill|mail/.test(spot.kind)) put(spot); }); for (const h of [stack, skillStack, atMail.host]) again.observe(h);
cards.forEach((c, i) => { const me = onCard[i]; c.addEventListener('click', () => go(fits(me) ? me : choose(), excite));
  c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && fits(me) && !act) go(me); }); });
skills.forEach((c, i) => c.addEventListener('click', () => { const f = inSkill[i].face;                // the page's own code has opened or closed the row by now
  if (wide.matches) go(fits(onSkill[i]) ? onSkill[i] : choose(), () => start(f, 3.2)); else if (c.classList.contains('is-open')) go(inSkill[i], () => {}); else { const w = choose(); go(w.kind === 'open' ? onSkill[0] : w); } }));
for (const b of [mail, document.getElementById('copy-email')]) b.addEventListener('click', () => { if (fits(atMail)) go(atMail, love); else if (fits(spot)) love(); });      // the link still opens the mail and the button still copies
put(homeSpot());

// ---------- start: first the page and its opening animation, then the model
const intro = document.querySelector('.portfolio-intro')?.getAnimations?.()[0]?.finished.catch(() => {});
const file = new Promise((ok, no) => { const get = () => { const t = document.createElement('script'); t.src = here + 'mesh.js'; t.onload = () => ok(window.dostMesh); t.onerror = () => no(new Error('mesh')); document.head.append(t); }; document.readyState === 'complete' ? get() : addEventListener('load', get); });
Promise.all([file.then(m => { mesh = m; }).catch(e => console.warn(e)), intro]).then(() => { if (mesh) begin(); mood(); if (spot.kind === 'home') setTimeout(hello, 150); });
}
