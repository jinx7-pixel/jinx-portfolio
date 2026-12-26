// The winter side of Koko's page: loaded by dost.js from 1 December to the end of February only, so the rest of the year it costs nothing.
// Light snow behind the hero, snow that settles on the code box, the two buttons and Koko's hood, a muffler, and a sled in place of the skateboard.
// The settled snow can be wiped off by finger or mouse, and a button in the top bar turns the winter off and on.
window.dostWinter = ({hero, sky, calm, phone, pane, mul, move, turn, block, join, dress}) => {
const {sin, cos, abs, min, max, sqrt, hypot, random, round, PI} = Math, NS = 'http://www.w3.org/2000/svg';
const W = {on: true, snow: 0, shiver: 0, puff: 0, off: false}, soft = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
const css = document.createElement('style'); css.textContent = `
.dost-fall { position: absolute; inset: 0; width: 100%; height: 100%; }
.dost-cap { position: absolute; pointer-events: none; }
.dost-fall, .dost-cap { transition: opacity .45s, visibility 0s; } .dost-bare .dost-fall, .dost-bare .dost-cap { opacity: 0; visibility: hidden; transition: opacity .45s, visibility 0s .45s; }
#home:not(.dost-bare) [class*=backdrop-blur] { -webkit-backdrop-filter: none; backdrop-filter: none; }      /* blurring what is behind them again for every snow frame was the heaviest part; no flake shows behind these boxes instead */
.dost-snowy { touch-action: pan-y pinch-zoom; }
.dost-flake { position: absolute; border-radius: 50%; background: #f1f6ff; }
.dost-snow { position: absolute; right: calc(100% + 12px); top: 50%; width: 40px; height: 40px; margin-top: -20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; border: 1px solid rgba(255, 255, 255, .1); background: rgba(255, 255, 255, .05); color: #94a3b8; transition: background .15s, color .15s, border-color .15s; -webkit-tap-highlight-color: transparent; }
.dost-snow:hover { background: rgba(255, 255, 255, .1); } .dost-snow svg { width: 22px; height: 22px; }
.dost-snow[aria-pressed=true] { background: rgba(99, 102, 241, .22); border-color: rgba(129, 140, 248, .5); color: #e0e7ff; }
.dost-snow .no { transition: opacity .15s; } .dost-snow[aria-pressed=true] .no { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .dost-fall, .dost-cap { transition: none !important; } }`; document.head.append(css);

// ---------- falling snow: one canvas behind everything in the hero. Flakes fade where there are words in front of them
const small = phone(), back = hero.querySelector('.-z-10') || hero, cv = document.createElement('canvas'), g = cv.getContext('2d'), k = min(devicePixelRatio || 1, small ? 1 : 1.25);
let w = 0, h = 0, flakes = [], words = [], raf = 0, last = 0, seen = false, slow = 0, wind = random() * 9, share = 1, beat = 30;
const dot = document.createElement('canvas'); { dot.width = dot.height = 32; const d = dot.getContext('2d'), r = d.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.42, 'rgba(240,246,255,.95)'); r.addColorStop(1, 'rgba(199,218,255,0)'); d.fillStyle = r; d.fillRect(0, 0, 32, 32); }
const flake = (y) => { const z = random(), near = z > .84, mid = z > .42; return {x: random() * w, y, r: near ? 4.2 + random() * 1.8 : mid ? 2.7 + random() * 1.2 : 1.7 + random() * .8, v: near ? 34 + random() * 10 : mid ? 22 + random() * 7 : 13 + random() * 5, a: near ? .85 : mid ? .7 : .45, s: random() * 7, dim: 1}; };
const many = () => round(min(small ? 32 : 90, w * h / 10500) * share);
function read() {                                    // where the words are, and the boxes flakes don't show behind at all; read again once the page has slid into place
  const o = hero.getBoundingClientRect(), at = (r, dim, pad) => [r.left - o.left - pad, r.top - o.top - pad * 2, r.right - o.left + pad, r.bottom - o.top + pad, dim];
  words = [...[...hero.querySelectorAll('[class*=backdrop-blur]')].map(e => at(e.getBoundingClientRect(), 0, 9)), ...[...document.querySelectorAll('header a, #home :is(h1, p, #typed, a, .text-sm)')].filter(e => e.offsetWidth).map(e => { const t = document.createRange(); t.selectNodeContents(e.id ? e.parentElement : e); return at(t.getBoundingClientRect(), .22, 7); })]; }
function measure() { w = hero.clientWidth; h = hero.clientHeight; cv.width = round(w * k); cv.height = round(h * k); read();
  const n = many(); while (flakes.length < n) flakes.push(flake(random() * h)); flakes.length = n; for (const f of flakes) { f.x %= w; if (f.y > h) f.y = random() * h; } }
// Koko's own loop calls W.draw after drawing Koko, so both land in the same frame and the page is put together once; fall() does it only when Koko rests
const fall = (now) => { raf = requestAnimationFrame(fall); if (now - last > beat + 10) W.draw(now); };
W.draw = (now) => { const gap = now - last; if (!raf || gap < beat) return; last = now; const dt = min(.06, gap / 1000); wind += dt; settle(gap / 1000);
  if (gap > beat + 25 && gap < 400 && share > .4 && ++slow > 40) { slow = 0; share -= .3; beat += 15; flakes.length = min(flakes.length, many()); }      // a slow phone gets less snow, drawn less often
  const push = sin(wind * .23) * 9 + sin(wind * .61) * 5; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
  for (const f of flakes) { f.y += f.v * dt; f.x += (push * f.v / 24 + sin(wind * .9 + f.s) * 7) * dt; if (f.y > h + 6) Object.assign(f, flake(-6)); if (f.x < -6) f.x += w + 12; else if (f.x > w + 6) f.x -= w + 12;
    const over = words.find(r => f.x > r[0] && f.x < r[2] && f.y > r[1] && f.y < r[3]); f.dim += ((over ? over[4] : 1) - f.dim) * min(1, dt * 9); g.globalAlpha = f.a * f.dim * min(1, (f.y + 6) / 60); g.drawImage(dot, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); } };
function run() { const on = W.on && seen && !document.hidden; if (!on) { cancelAnimationFrame(raf); raf = 0; } else if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(fall); } }
if (!calm) { cv.className = 'dost-fall'; cv.setAttribute('aria-hidden', 'true'); back.append(cv); new ResizeObserver(measure).observe(hero); document.fonts?.ready.then(measure); for (const t of [2500, 5000]) setTimeout(read, t); }
new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; run(); }).observe(hero); document.addEventListener('visibilitychange', run);

// ---------- settled snow: a soft white edge on the top of a box, one small canvas each. It lies over the edge only, so no size changes.
// Every 3 px have an age of their own (0 bare, 1 full), so a finger can clear a part, which fills up again
const bumps = (x, s) => .5 + .22 * sin(x * .071 + s) + .17 * sin(x * .157 + s * 2.3) + .11 * sin(x * .31 + s * 4.1), caps = [], GROW = 24, K2 = min(devicePixelRatio || 1, 2.5);
function cap(el, tall, seed, reach, low) {           // reach: how far above and below the edge a finger or mouse clears it
  const c = document.createElement('canvas'), q = {el, c, g: c.getContext('2d'), tall, reach, age: [], gone: 0, full: false}; c.className = 'dost-cap'; c.setAttribute('aria-hidden', 'true'); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.classList.add('dost-snowy'); el.append(c); caps.push(q);
  const lay = () => { const w = el.offsetWidth; if (!w || w === q.w) return; q.w = w; const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, x0 = q.x0 = r * .22, n = Math.ceil((w - 2 * x0) / 3), old = q.age; q.cols = []; q.top = tall + 3; q.dx = (w - 2 * x0) / n;
    for (let i = 0; i <= n; i++) { const x = x0 + q.dx * i, e = min(x, w - x), y = e < r ? r - sqrt(r * r - (r - e) ** 2) : 0, end = sqrt(soft((e - x0) / 26)), step = low ? 1 - .62 * soft(1.25 - abs(x - low[0]) / low[1]) : 1; q.cols.push([x, y, tall * end * step * (.55 + .75 * bumps(x, seed)), end * (1 + 3.4 * bumps(x * 1.7, seed + 2) ** 1.6)]); }
    q.age = q.cols.map((_, i) => old.length ? old[round(i / n * (old.length - 1))] : calm ? 1 : 0); const h = q.top + 9; c.width = round(w * K2); c.height = round(h * K2); c.style.cssText = `left:${-el.clientLeft}px;top:${-el.clientTop - q.top}px;width:${w}px;height:${h}px`; paint(q); };
  q.lay = lay; new ResizeObserver(lay).observe(el); lay(); }
const depth = (a) => a <= 0 ? 0 : a >= 1 ? 1 : 1 - (1 - a) ** 2.2;
function paint(q) {
  const {g, cols, age, tall} = q, F = age.map(depth); g.setTransform(K2, 0, 0, K2, 0, q.top * K2); g.clearRect(0, -q.top, q.w, q.top + 9); if (!q.ink) { q.ink = g.createLinearGradient(0, -tall, 0, 4); q.ink.addColorStop(0, '#fff'); q.ink.addColorStop(.55, '#eef4ff'); q.ink.addColorStop(1, '#b9cdf6'); }
  for (let i = 0; i < cols.length;) { if (F[i] < .015) { i++; continue; } let j = i; while (j + 1 < cols.length && F[j + 1] >= .015) j++; const path = new Path2D(); path.moveTo(cols[i][0] - (i ? q.dx * .7 : 0), cols[i][1]);
    for (let m = i; m <= j; m++) path.lineTo(cols[m][0], cols[m][1] - cols[m][2] * F[m]); path.lineTo(cols[j][0] + (j < cols.length - 1 ? q.dx * .7 : 0), cols[j][1]); for (let m = j; m >= i; m--) path.lineTo(cols[m][0], cols[m][1] + cols[m][3] * min(1, F[m] * 1.5)); path.closePath();
    g.save(); g.translate(0, 1.6); g.globalAlpha = .35; g.fillStyle = '#0b1030'; g.fill(path); g.restore(); g.fillStyle = q.ink; g.fill(path); i = j + 1; } }
let grown = 0; function settle(s) { grown += s; if (grown < .24) return; for (const q of caps) if (q.w && !q.full) { let full = true; q.age = q.age.map(a => { a = min(1, a + grown / GROW * (a > .001 && a < .12 ? 2 : 1)); if (a < 1) full = false; return a; }); q.full = full; paint(q); } grown = 0; }      // a few times a second is enough, and nothing at all once it lies there
const card = hero.querySelector('.dost-card pre')?.parentElement; if (card) cap(card, 13, 1, [30, 40], [97, 62]); if (pane) cap(pane, 6, 5, [18, 30]);
const buttons = [...hero.querySelectorAll('a[href="#projects"].inline-flex, a[href="#contact"].inline-flex')]; buttons.forEach((a, i) => cap(a, 7, 8 + i * 3, [16, 99]));

// ---------- wiping it off: with a finger that moves sideways on it, or the mouse passing over it. Up and down the page still scrolls, and a wipe never presses the button
let from = null, press = null, wiped = false, again = 0;
function wipe(x0, y0, x1, y1) { let hit = false; for (const q of caps) { if (!q.w || !q.el.offsetWidth) continue; const b = q.el.getBoundingClientRect(), y = y1 - b.top; if (y < -q.reach[0] || y > min(q.reach[1], b.height + 4) || max(x0, x1) < b.left - 12 || min(x0, x1) > b.right + 12 || getComputedStyle(q.el).visibility === 'hidden') continue;
    const k = q.w / b.width, l = (min(x0, x1) - b.left) * k, r = (max(x0, x1) - b.left) * k, o = hero.getBoundingClientRect(); let cut = false; q.cols.forEach(([x, y, up], i) => { const d = x < l ? l - x : x > r ? x - r : 0; if (d > 15) return; const keep = d < 8 ? -.15 : (d - 8) / 7 * .35, was = depth(q.age[i]); if (q.age[i] > keep) { q.age[i] = keep; cut = true; q.gone += max(0, was - depth(keep)); if (q.gone > 1.5) { q.gone = 0; drop(b.left - o.left + x / k, b.top - o.top + y - up * was * .5, x1 - x0); } } });
    if (cut) { q.full = false; hit = true; paint(q); } }
  if (hit && calm) { clearTimeout(again); again = setTimeout(() => { for (const q of caps) { q.age = q.age.map(() => 1); if (q.w) paint(q); } }, 25e3); } return hit; }
hero.addEventListener('pointerdown', e => { const mouse = e.pointerType === 'mouse'; wiped = false; press = {x: e.clientX, y: e.clientY, on: mouse}; from = mouse ? [e.clientX, e.clientY] : null; }, {passive: true, capture: true});
hero.addEventListener('pointermove', e => { const x = e.clientX, y = e.clientY; if (!W.on || e.target.closest('#dost, .dost-grip') || e.pointerType !== 'mouse' && !press) { from = null; return; }
  if (press && !press.on) { const dx = abs(x - press.x); if (dx < 6 || dx < abs(y - press.y)) return; press.on = true; from = [press.x, press.y]; }
  const hit = wipe(...(from || [x, y]), x, y); from = [x, y]; if (press && abs(x - press.x) > 8 && (hit || buttons.some(a => a.contains(e.target)))) wiped = true; }, {passive: true});
for (const t of ['pointerup', 'pointercancel']) hero.addEventListener(t, () => { press = null; }, {passive: true}); hero.addEventListener('pointerleave', () => { from = null; });
hero.addEventListener('click', e => { if (wiped && e.detail) { e.preventDefault(); e.stopPropagation(); } wiped = false; }, true);
for (const a of buttons) a.addEventListener('dragstart', e => { if (W.on) e.preventDefault(); });      // the mouse would pull the link along otherwise
let falling = 0; function drop(x, y, dx) { if (calm || falling > 60) return; falling++; const p = document.createElement('i'), r = 2.5 + random() ** 2 * 7; p.className = 'dost-flake'; p.style.cssText = `left:${x - r / 2 + (random() - .5) * 11}px;top:${y - r / 2 + (random() - .5) * 7}px;width:${r}px;height:${r * (.65 + random() * .3)}px`; sky.append(p); const side = max(-26, min(26, dx * .9)) + (random() - .5) * 16, deep = 46 + random() * 60;
  p.animate([{transform: 'none', opacity: 1, easing: 'cubic-bezier(.4, 0, .9, .7)'}, {opacity: 1, offset: .65}, {transform: `translate(${side}px, ${deep}px) scale(.6)`, opacity: 0}], {duration: 480 + random() * 260 + deep * 4, delay: random() * 130, fill: 'both'}).finished.catch(() => {}).finally(() => { p.remove(); falling--; }); }

// ---------- the button in the top bar. What the visitor picks is kept on their device, where the browser allows it
const bar = document.getElementById('menu-toggle')?.parentElement, KEY = 'portfolio-snow', sw = document.createElement('button'); try { W.on = localStorage.getItem(KEY) !== 'off'; } catch {}
const show = () => { hero.classList.toggle('dost-bare', !W.on); sw.setAttribute('aria-pressed', W.on); sw.title = W.on ? 'Turn the snow off' : 'Turn the snow on'; if (!W.on) for (const p of sky.querySelectorAll('.dost-flake')) p.getAnimations()[0]?.finish(); run(); };
sw.type = 'button'; sw.className = 'dost-snow'; sw.setAttribute('aria-label', 'Snow'); sw.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.500v19M3.800 7.250l16.400 9.500M3.800 16.750l16.400-9.500M9.500 4l2.500 2.300L14.500 4M9.500 20l2.500-2.300 2.500 2.300M4 10.600l3.300-.9-.8-3.300M20 13.400l-3.300.9.800 3.300M4 13.400l3.300.9-.8 3.300M20 10.600l-3.300-.9.800-3.300"/><path class="no" d="M4 20L20 4" stroke="#10162c" stroke-width="6.5"/><path class="no" d="M4 20L20 4" stroke="#cbd5e1" stroke-width="2.1"/></svg>';
sw.addEventListener('click', () => { W.on = !W.on; try { localStorage.setItem(KEY, W.on ? 'on' : 'off'); } catch {} if (W.on) { W.snow = 0; W.off = W.drop = false; for (const q of caps) { q.age = q.age.map(() => calm ? 1 : 0); q.full = false; if (q.w) paint(q); } } show(); dress(W.on); });
if (bar) { bar.style.position = 'relative'; bar.prepend(sw); } show();

// ---------- a few flakes thrown up: from the hood on a tap, and from under the sled
function toss(x, y, n, wide, rise, fall) { if (calm) return; for (let i = 0; i < n; i++) { const p = document.createElement('i'), r = 3 + random() * 5, a = (i + .5) / n * 2 - 1, dx = a * wide * (.6 + random() * .6), up = rise * (.5 + random() * .7); p.className = 'dost-flake'; p.style.cssText = `left:${x + a * wide * .35 - r / 2}px;top:${y - r / 2}px;width:${r}px;height:${r}px`; sky.append(p);
  p.animate([{transform: 'none', opacity: 1, easing: 'cubic-bezier(.2, .7, .5, 1)'}, {transform: `translate(${dx * .6}px, ${-up}px)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.5, 0, .8, .6)'}, {transform: `translate(${dx}px, ${fall * (.7 + random() * .5)}px) scale(.5)`, opacity: 0}], {duration: 620 + random() * 380, fill: 'forwards'}).finished.catch(() => {}).finally(() => p.remove()); } }
W.shake = (box, still) => { if (still ? W.off : W.snow < .12) return false;      // still: reduced motion or no 3D, the snow is there or not
  const b = box.getBoundingClientRect(), o = hero.getBoundingClientRect(); toss(b.left - o.left + b.width / 2, b.top - o.top + b.height * .20, round(8 + (still || W.snow) * 12), b.width * .55, 14, b.height * .55); if (still) W.off = true; else { W.shiver = 1; W.drop = true; } return true; };
W.spray = (dt, x, y, dir) => { W.puff += dt; if (W.puff > .045) { W.puff = 0; toss(x - dir * 14, y, 2, 9, 9, 14); } };
W.bump = (x, y) => toss(x, y, 10, 46, 12, 8);

// ---------- what the shaders need to know: snow lies on the hood where it looks up, wool, and the sled's paint
W.shade = (s) => s.replace('uniform float rise, sit;', 'uniform float rise, sit, snow; varying float vS;')
  .replace('  bool leg=', `  vS=0.; if(snow>0.&&m<.5){ float k=nr.y+.06*sin(p.x*7.+1.)*cos(p.z*6.); vS=smoothstep(.98-.62*snow,1.14-.46*snow,k); p.y+=vS*snow*(.085+.022*sin(p.x*8.+2.))*(1.-smoothstep(.22,.50,p.z)); }\n  bool leg=`)
  .replace('uniform float lid, whole, drop;', 'uniform float lid, whole, drop; varying float vS;')
  .replace('bool toy=vM>9.5;', 'bool wool=vM>19.5&&vM<21.5, toy=vM>9.5&&!wool; float lies=smoothstep(.30,.62,vS+(t.g-.5)*.25); base=mix(base,vec3(.56,.74,1.10),lies); if(wool) base=vM<20.5?vec3(.20,.085,.74):vec3(.70,.76,1.15);')
  .replace(':vec3(.75,.75,.95);', ':vM<19.5?vec3(.75,.75,.95):vM<22.5?vec3(.60,.22,.055):vec3(.95,.13,.05);');

// ---------- the muffler (a ring, a short end in front, a long one behind) and the sled, in the model's own units
let ring, front, tail, sled; const K = [-.255, .85, .60], B = [.16, .86, -.50];
function tube(path, wa, wb, m, n = 10, wide = () => 1) {             // a tube along a path; ra across, rb up
  const V = [], I = []; path.forEach((p, i) => { const ra = wa * wide(i), rb = wb * wide(i), a = path[i - 1] || p, b = path[i + 1] || p, t = b.map((v, j) => v - a[j]), l = hypot(...t), T = t.map(v => v / l); let U = [0, 1, 0]; const d = T[1]; if (abs(d) > .95) U = [0, 0, 1]; const e = T[0] * U[0] + T[1] * U[1] + T[2] * U[2]; U = U.map((v, j) => v - T[j] * e); const q = hypot(...U); U = U.map(v => v / q); const S = [U[1] * T[2] - U[2] * T[1], U[2] * T[0] - U[0] * T[2], U[0] * T[1] - U[1] * T[0]];
    for (let j = 0; j <= n; j++) { const f = j / n * 2 * PI, c = cos(f), s = sin(f), N = S.map((v, x) => v * c / ra + U[x] * s / rb), o = hypot(...N); V.push(...p.map((v, x) => (v + S[x] * c * ra + U[x] * s * rb) / 2.5), ...N.map(v => v / o), ...N.map(v => v / o), .55 + .45 * s, m(i, p) / 255); } });
  for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } return [V, I]; }
W.make = () => {
  const N = 40, loop = Array.from({length: N + 1}, (_, i) => { const a = i / N * 2 * PI; return [.535 * sin(a), .845 + .035 * cos(a) + .012 * sin(a * 2 + 1), .05 + .53 * cos(a)]; });
  ring = join([tube(loop, .105, .118, i => i % 8 < 2 ? 21 : 20, 9)]);
  const end = (c, half, z, stripes) => { const ys = [0, .02, ...stripes.flatMap(s => [s - .062, s - .06, s + .06, s + .062]), .985, 1], in_ = (v) => stripes.some(s => abs(v - s) < .061); return [tube(ys.map(v => [c[0], c[1] + .02 - (half * 2 + .02) * v, z]), .092, .040, i => in_(ys[i]) ? 21 : 20, 8, i => i === 0 || i === ys.length - 1 ? .75 : 1), ...[-2, -1, 0, 1, 2].map(i => block([c[0] + i * .036, c[1] - half * 2 - .05, z], [.014, .055, .016], 3, i % 2 ? 21 : 20, 0, 3, 1))]; };
  front = join([block([K[0], K[1] - .02, K[2] + .045], [.115, .105, .085], 2.6, 20, 0, 8, 1), ...end(K, .165, K[2] + .055, [.62, .86])]); tail = join(end(B, .30, B[2] - .06, [.55, .72, .89]));
  const rail = (x) => tube([[x, .30, .98], [x, .37, .93], [x, .36, .84], [x, .25, .78], [x, .12, .70], [x, .045, .58], [x, .03, .40], [x, .03, .10], [x, .03, -.25], [x, .03, -.60], [x, .06, -.78]], .034, .034, () => 23, 8);
  sled = join([rail(-.30), rail(.30), ...[-.235, 0, .235].map(x => block([x, .235, .02], [.105, .030, .80], 6, 22, 0, 8, 3)), ...[-.48, .46].flatMap(z => [block([0, .185, z], [.33, .026, .05], 6, 23, 0, 8, 3), ...[-.30, .30].map(x => block([x, .11, z], [.028, .09, .034], 5, 23, 0, 6, 3))]), block([0, .355, .90], [.32, .026, .026], 5, 23, 0, 8, 3)]);
};
let sway = 0, stream = 0, clock = 0;
W.step = (dt, {home, sled, vx, vy, walk, held}) => { clock += dt; const go = (a, b, r) => a + (b - a) * (1 - Math.exp(-dt * r)); W.shiver = max(0, W.shiver - dt / .75);
  if (calm) { W.snow = home && !W.off ? 1 : 0; return; } if (W.drop) { W.snow = max(0, W.snow - dt * 4); if (!W.snow) W.drop = false; } else if (!home) W.snow = 0; else W.snow = min(1, W.snow + dt / 26 * (W.snow < .25 ? 2.5 : 1));
  sway = go(sway, max(-.7, min(.7, -vx * .0011)) + sin(clock * 1.7) * .05 + walk * sin(clock * 9) * .10, 7); stream = go(stream, sled ? 1.25 + sin(clock * 17) * .12 : held ? max(0, min(1.2, .15 + vy * .0014)) : walk * (.30 + .12 * sin(clock * 9)), 8); };
W.wear = (toy, root, sit) => { toy(ring, root); const at = (p, m) => mul(root, mul(move(...p), mul(m, move(-p[0], -p[1], -p[2])))), short = 1 - .38 * sit; toy(front, at(K, mul(turn(0, 0, 1, sway * .7 + .06), [1, 0, 0, 0, 0, short, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))); toy(tail, at(B, mul(turn(0, 0, 1, sway), turn(1, 0, 0, stream)))); };
W.sled = (toy, model) => toy(sled, model);
return W; };
