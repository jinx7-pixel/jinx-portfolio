// Koko's New Year card: loaded by dost.js from 31 December to 5 January only, by the visitor's own clock.
// Koko holds a golden card at the top of the page. A tap opens it: a short wish and the way to the contact part. On 31 December the card counts down, and at midnight there are fireworks.
// The year on it is worked out from the date, so nothing needs changing next time.
window.dostNewYear = ({hero, box, calm, phone, time, here, mul, move, turn, block, join, halls, hail, look, greet}) => {
const {sin, cos, min, max, hypot, random, round, floor, exp, PI} = Math, F = {on: false}, two = (n) => String(n).padStart(2, '0');
const css = document.createElement('style'); css.textContent = `
.dost-hello.ny { white-space: normal; width: max-content; max-width: 176px; font-weight: 600; font-size: 13px; } .dost-hello.ny b { display: block; font-size: 14.5px; font-weight: 800; } .dost-hello.ny small { display: block; margin-top: 2px; font-size: 11.5px; color: #6d28d9; }
.dost-slot-phone .dost-hello.ny { top: 2px; max-width: 154px; } .dost-slot-wide .dost-hello.ny { top: 10px; max-width: 250px; }
#dost .dost-year { position: absolute; left: 50%; top: 84%; transform: translate(-50%, -50%); width: 52%; text-align: center; font: 800 18px/1 Inter, system-ui, sans-serif; color: #3b1a78; pointer-events: none; font-variant-numeric: tabular-nums; white-space: nowrap; } #dost .dost-year.small { font-size: 12px; } #dost canvas:not([hidden]) ~ .dost-year { display: none; }      /* the 3D card has its own numbers */
#dost:focus-visible { outline: 2px solid #a5b4fc; outline-offset: 2px; border-radius: 14px; }
.dost-fire { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.dost-nyc { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: transparent; color: #2a1a5e; overflow: hidden auto; overscroll-behavior: contain; }
.dost-nyc:not([open]) { display: none; } .dost-nyc::backdrop { background: rgba(2, 6, 23, .66); }
.dost-nyc > .room { position: relative; min-height: 100%; display: flex; align-items: center; justify-content: center; padding: 24px 16px; box-sizing: border-box; perspective: 2600px; }
.dost-nyc .fold { position: relative; width: min(340px, 100%); margin-top: min(17vh, 150px); transform-style: preserve-3d; }
.dost-nyc .in { position: relative; padding: 44px 24px 26px; outline: 0; border-radius: 6px 6px 18px 18px; text-align: center; background: linear-gradient(#f3dfae, #fff9ea 26px); box-shadow: 0 24px 60px rgba(0, 0, 0, .5), inset 0 0 0 1px #e2b04a, inset 0 0 0 6px #fff9ea, inset 0 0 0 7px #ecc873; }
.dost-nyc h2 { margin: 0 0 10px; font-size: 25px; line-height: 1.2; font-weight: 800; letter-spacing: -.01em; color: #3b1a78; } .dost-nyc p { margin: 0 0 12px; font-size: 15.5px; line-height: 1.55; color: #43366b; } .dost-nyc p.by { margin-bottom: 18px; font-weight: 700; color: #3b1a78; }
.dost-nyc .left { display: none; margin: 0 0 12px; font-size: 34px; line-height: 1.1; font-weight: 800; color: #b45309; font-variant-numeric: tabular-nums; } .dost-nyc.eve .left { display: block; }
.dost-nyc a { display: inline-flex; padding: 12px 26px; border-radius: 10px; font-weight: 700; font-size: 16px; color: #fff; background: linear-gradient(90deg, #3b82f6, #9333ea); box-shadow: 0 6px 18px rgba(99, 60, 220, .35); } .dost-nyc a:hover { filter: brightness(1.08); }
.dost-nyc .x { position: absolute; right: 7px; top: 7px; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; color: #6b5a93; } .dost-nyc .x:hover { color: #3b1a78; } .dost-nyc .x svg { width: 20px; height: 20px; }
.dost-nyc :is(a, .x):focus-visible { outline: 3px solid #7c3aed; outline-offset: 2px; }
.dost-nyc .cover { position: absolute; inset: 0; transform-origin: 50% 0; transform-style: preserve-3d; transform: rotateX(114deg); pointer-events: none; } .dost-nyc .cover > * { position: absolute; inset: 0; border-radius: 6px 6px 18px 18px; -webkit-backface-visibility: hidden; backface-visibility: hidden; }
.dost-nyc .front { display: flex; flex-direction: column; align-items: center; justify-content: center; background: linear-gradient(135deg, #ffe9a8, #f3b93f 45%, #d98a1e 70%, #ffdf8c); box-shadow: inset 0 0 0 7px rgba(255, 246, 214, .55), inset 0 0 0 9px #c47a16; color: #3b1a78; font-weight: 800; } .dost-nyc .front b { font-size: 84px; line-height: 1; letter-spacing: -.03em; } .dost-nyc .front span { margin-top: 8px; font-size: 17px; letter-spacing: .14em; text-transform: uppercase; }
.dost-nyc .lining { transform: rotateX(180deg); background: radial-gradient(circle, #ffe08a 0 2px, transparent 2.6px) 0 0 / 46px 46px, radial-gradient(circle, #c4b5fd 0 1.4px, transparent 2px) 23px 23px / 46px 46px, linear-gradient(#4c1d95, #312e81); box-shadow: inset 0 0 0 2px #e2b04a; }
@media (max-height: 560px) { .dost-nyc > .room { padding: 10px 16px; } .dost-nyc .fold { margin-top: 0; width: min(560px, 100%); } .dost-nyc .in { padding: 24px 40px 18px; } .dost-nyc p, .dost-nyc p.by, .dost-nyc h2, .dost-nyc .left { margin-bottom: 8px; } .dost-nyc .cover { opacity: 0; } }`; document.head.append(css);

// ---------- the clock: eve on 31 December, day from 1 to 5 January, otherwise nothing
const COUNT = true;      // the countdown on 31 December. false: that day the card reads as on the other days; the fireworks at midnight stay
let phase = '', year = 0, words = ['', ''], lit = false, shown = false;
const eve = () => COUNT && phase === 'eve', left = () => { const t = time(); return new Date(t.getFullYear() + 1, 0, 1) - t; };
function read() { const t = time(), m = t.getMonth(), d = t.getDate(), was = phase; phase = m === 11 && d === 31 ? 'eve' : m === 0 && d < 6 ? 'day' : ''; if (phase) year = t.getFullYear() + (phase === 'eve' ? 1 : 0); F.on = !!phase;
  const s = Math.ceil(left() / 1000); words = eve() ? s <= 10 ? ['', String(s)] : [year + ' in', `${two(floor(s / 3600))}:${two(floor(s / 60) % 60)}:${two(s % 60)}`] : [String(year), 'Happy New Year'];
  if (phase === 'eve') lit = false; return phase !== was; }
F.near = () => phase === 'eve' && left() < 45e3;      // no typing right before midnight
let timer = 0, inked = '';
function beat() { clearTimeout(timer); const was = phase, turned = read(); const now = phase + words; if (now !== inked) { inked = now; paint(); tell(); if (calm && shown) look(); }
  if (turned && shown) { dressUp(); if (phase === 'day' && was === 'eve' && firstHour()) party(); else { if (!phase) { shut(true); show?.end(); } look(); greet(); } } else if (!lit && phase === 'day' && shown) party();
  timer = setTimeout(beat, phase === 'eve' ? 1000 - time().getMilliseconds() + 8 : 1000); }
const firstHour = () => { const t = time(); return phase === 'day' && t.getDate() === 1 && t.getHours() === 0; };
F.start = () => { shown = true; dressUp(); };

// ---------- the words around it: Koko's bubble, the card in the still picture, and what a screen reader hears
const hello = halls.map(h => h.querySelector('.dost-hello')), before = hello.map(h => h.innerHTML), label = box.getAttribute('aria-label'), tag = document.createElement('span'); tag.className = 'dost-year'; tag.hidden = true; tag.setAttribute('aria-hidden', 'true'); box.append(tag);
function dressUp() { hello.forEach((h, i) => { h.classList.toggle('ny', F.on); h.innerHTML = F.on ? `<b>Happy New Year!</b>Let's build something new in ${year}<small>${matchMedia('(hover: hover)').matches ? 'Click' : 'Tap'} my card</small>` : before[i]; }); name(); }
const atHome = () => box.dataset.at === 'home';
function name() { const on = F.on && atHome(); if (on === (box.tabIndex === 0)) return; if (on) { box.tabIndex = 0; box.setAttribute('role', 'button'); box.setAttribute('aria-label', `Koko holds a New Year card for ${year}. Open the card`); } else { box.removeAttribute('tabindex'); box.setAttribute('role', 'img'); box.setAttribute('aria-label', label); } }
new MutationObserver(name).observe(box, {attributes: true, attributeFilter: ['data-at', 'data-mood']});
box.addEventListener('keydown', e => { if (F.on && atHome() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); box.click(); } });
F.still = (card, snow) => { const on = F.on && card && atHome() && !dlg.open; tag.hidden = !on; return on ? here + 'newyear/' + (snow ? 'snow' : 'plain') + '.webp' : ''; };

// ---------- the golden card in Koko's hands, in the model's own units
const HW = .72, HH = .36, face = document.createElement('canvas'); face.width = 512; face.height = 256; let G = null, U = null, tex = null, card = null, glint = -1, clock = 0;
function paint() { const g = face.getContext('2d'), f = g.createLinearGradient(0, 0, 512, 256); [[0, '#ffe9a6'], [.35, '#f8c64e'], [.62, '#e39a26'], [1, '#ffd877']].forEach(c => f.addColorStop(...c)); g.fillStyle = f; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#fff3cf'; g.lineWidth = 7; g.strokeRect(17, 17, 478, 222);
  g.fillStyle = '#35146e'; g.textAlign = 'center'; g.textBaseline = 'middle'; const put = (t, y, size, wide) => { g.font = `800 ${size}px Inter, system-ui, sans-serif`; g.fillText(t, 256, y, wide); };
  if (eve()) { if (words[0]) { put(words[0], 74, 66, 420); put(words[1], 166, 104, 404); } else put(words[1], 138, 210, 440); } else { put(words[0], 104, 156, 400); put(words[1], 204, 46, 380); }
  tag.textContent = eve() ? words[1] : words[0]; tag.classList.toggle('small', eve() && !!words[0]); send(); }
function send() { if (!tex) return; G.activeTexture(G.TEXTURE2); G.bindTexture(G.TEXTURE_2D, tex); G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, true); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, face); G.generateMipmap(G.TEXTURE_2D); G.activeTexture(G.TEXTURE0); }
F.make = (gl, uniforms) => { G = gl; U = uniforms; tex = G.createTexture(); send(); G.activeTexture(G.TEXTURE2); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE); G.activeTexture(G.TEXTURE0); G.uniform1i(U.card, 2);
  card = join([block([0, 0, 0], [HW, HH, .024], 16, 24, 0, 16, 3)]); };
F.shade = (s) => s.replace('precision highp float;', 'precision highp float; uniform sampler2D card; uniform float glint;')
  .replace('  if(glow.w>0.&&!toy)', `  if(vM>23.5){ vec2 u=vP.xy/vec2(${HW * 2},${HH * 2})+.5; vec3 g=vP.z>.010?pow(texture2D(card,u).rgb,vec3(2.2)):vec3(.80,.42,.07); float s=u.x+u.y*.35-glint;
    col=g*(.74+.42*clamp(dot(n,L),0.,1.))+vec3(1.,.86,.50)*(smoothstep(.13,0.,abs(s))*.42+smoothstep(.035,0.,abs(s-.21))*.30)*step(.010,vP.z)*smoothstep(.05,.40,g.g)+vec3(1.,.8,.4)*pow(edge,3.)*.5; }\n  if(glow.w>0.&&!toy)`);
// where it is: c is the middle of the card, r its roll, b 1 when it stands beside Koko (who is typing), k its size
const c = {x: 0, y: .46, z: .74, r: 0, p: -.10}; let k = 0, b = 0, home = false, away = false;
F.held = () => F.on && home && !dlg.open && !away;
F.step = (dt, s) => { dt = min(.05, dt); clock += dt; home = s.home; away = s.beside; const go = (v, to, n) => calm ? to : v + (to - v) * (1 - exp(-dt * n)), h = -s.one, up = s.lift ? 1 : 0;
  k = go(k, F.on && home && !dlg.open ? 1 : 0, 9); if (k < .01) k = 0; b = go(b, away ? 1 : 0, 8); c.x = go(c.x, h * .20, 10); c.y = go(c.y, .46 + up * .13 + h * h * .02, 9); c.z = go(c.z, .74 + up * .08 - h * h * .08, 9); c.r = go(c.r, h * -.10 + (calm ? 0 : up * sin(clock * 7) * .07 + s.walk * sin(clock * 9) * .03), 12); c.p = go(c.p, -.10 - up * .10, 9);
  glint = calm ? -1 : -.35 + (clock % 3.4) * 1.1; };
const edge = (s) => { const x = s * (HW + .03), y = -.10; return [c.x + x * cos(c.r) - y * sin(c.r), c.y + x * sin(c.r) + y * cos(c.r), c.z - .015]; };
F.reach = (s) => { const p = edge(s), d = [p[0] * s - .44, p[1] - .77, p[2]], l = hypot(...d); return [...d, max(-.1, min(1.5, l / .379 - 1)), 0, 0, 0]; };
F.draw = (toy, root, yaw, sit) => { if (!k) return; const q = 1 - .30 * b, m = (v, w) => v + (w - v) * b; G.uniform1f(U.glint, glint);
  toy(card, mul(mul(root, turn(0, 1, 0, -yaw * b)), mul(mul(move(m(c.x, -.73), m(c.y, .33 - .14 * sit), m(c.z, -.42)), mul(turn(0, 0, 1, m(c.r, .10)), turn(1, 0, 0, m(c.p, -.16)))), [k * q, 0, 0, 0, 0, k * q, 0, 0, 0, 0, k * q, 0, 0, 0, 0, 1]))); };

// ---------- the open card: it flies out of Koko's hands to the middle, and the cover folds up
const dlg = document.createElement('dialog'); dlg.className = 'dost-nyc'; dlg.setAttribute('aria-labelledby', 'dost-nyc-title');
dlg.innerHTML = `<div class="room"><div class="fold"><div class="in" tabindex="-1" autofocus><button type="button" class="x" aria-label="Close the card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="dost-nyc-title"></h2><div class="left" role="timer"></div><p>Thank you for stopping by. I hope the new year brings you good health, happy days and work you love.</p><p>Have an idea for <span class="yr"></span>? Let's build it together.</p><p class="by">Jinx</p><a href="#contact">Get in Touch</a></div><div class="cover" aria-hidden="true"><div class="front"><b></b><span>Happy New Year</span></div><div class="lining"></div></div></div></div>`;
document.body.append(dlg); const $ = (q) => dlg.querySelector(q), fold = $('.fold'), cover = $('.cover'), veil = {duration: 260, easing: 'ease-out'};
function tell() { dlg.classList.toggle('eve', eve()); const t = eve() ? `${year} is almost here` : `Happy New Year ${year}!`; if ($('h2').textContent !== t) $('h2').textContent = t; $('.left').textContent = words[1]; $('.yr').textContent = $('.front b').textContent = year; }
F.show = (from, then) => { if (dlg.open || !F.on) return; const a = from.getBoundingClientRect(); dlg.showModal(); dlg.scrollTop = 0; tell(); look(); then?.(); if (calm) return;
  const z = fold.getBoundingClientRect(), s = a.width * .5 / z.width, x = a.left + a.width / 2 - z.left - z.width / 2, y = a.top + a.height * .78 - z.top - z.height / 2;
  fold.animate([{transform: `translate(${x}px, ${y}px) scale(${s})`}, {transform: 'none'}], {duration: 520, easing: 'cubic-bezier(.2, .8, .3, 1)'}); cover.animate([{transform: 'rotateX(0deg)'}, {transform: 'rotateX(121deg)', offset: .8}, {transform: 'rotateX(114deg)'}], {duration: 900, delay: 430, easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'backwards'});
  dlg.animate([{opacity: 0}, {opacity: 1}], {...veil, pseudoElement: '::backdrop'}); };
let closing = false; function shut(now) { if (!dlg.open || closing) return; const end = () => { closing = false; if (dlg.open) dlg.close(); if (show) show.move(); look(); }; if (now || calm) return end(); closing = true; dlg.animate([{opacity: 1}, {opacity: 0}], {duration: 180, pseudoElement: '::backdrop', fill: 'forwards'}).finished.then(a => a.cancel()).catch(() => {}); const q = fold.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(26px) scale(.92)'}], {duration: 180, easing: 'ease-in', fill: 'forwards'}); q.finished.catch(() => {}).then(() => { end(); q.cancel(); }); }
dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); }); dlg.addEventListener('click', e => { if (e.target.closest('a')) shut(true); else if (e.target.closest('.x') || !e.target.closest('.in')) shut(); });

// ---------- midnight: Koko jumps, and fireworks behind the page's words. Played once, as soon as the top of the page is in view in the first hour of the year
let show = null, seen = false; new IntersectionObserver(es => { seen = es.at(-1).isIntersecting && es.at(-1).intersectionRatio > .2; }, {threshold: [0, .2, .5]}).observe(hero);
function party() { if (lit || !firstHour()) return; if (!seen && !dlg.open || document.hidden) return; lit = true; if (atHome()) hail(); if (!calm) show = fireworks(); }
const HUES = [['#fde68a', '#f59e0b'], ['#a5b4fc', '#6366f1'], ['#f0abfc', '#c026d3'], ['#93c5fd', '#3b82f6'], ['#fca5a5', '#ef4444'], ['#6ee7b7', '#10b981']];
function fireworks() { const cv = document.createElement('canvas'), g = cv.getContext('2d'), small = phone(), K = 1, sparks = [], rockets = [], back = hero.querySelector('.-z-10') || hero; cv.className = 'dost-fire'; cv.setAttribute('aria-hidden', 'true'); let w = 0, h = 0, y0 = 0, last = performance.now(), t = 0, next = 0, n = 0, raf = 0, over = false, rich = 1;
  const lay = () => { const inCard = dlg.open; (inCard ? dlg : back).prepend(cv); if (!inCard) back.append(cv); cv.style.position = inCard ? 'fixed' : ''; const r = inCard ? {width: innerWidth, height: innerHeight, top: 0} : hero.getBoundingClientRect(); w = r.width; h = r.height; y0 = max(0, -r.top); cv.width = round(w * K); cv.height = round(h * K); };
  const burst = (x, y, hue, big) => { const N = round((small ? 36 : 54) * big * rich), ring = random() < .3; for (let i = 0; i < N; i++) { const a = i / N * 2 * PI + random() * .1, v = (ring ? 1 : .25 + .75 * Math.sqrt(random())) * (small ? 135 : 190) * big; sparks.push({x, y, vx: cos(a) * v, vy: sin(a) * v - 20, age: 0, life: 1.1 + random() * .8, c: hue[random() < .65 ? 0 : 1], r: 1.1 + random() * 1.1, tw: random() * 9}); } };
  const send = () => { const vh = min(innerHeight, h - y0), side = n % 3 === 2 ? .5 : n % 2 ? .8 : .2, x = w * (side + (random() - .5) * .28), to = y0 + 80 + random() * vh * .42; rockets.push({x, to, from: y0 + vh, age: 0, time: .75 + random() * .25, hue: HUES[n % HUES.length], big: .8 + random() * .5}); n++; };
  const run = (now) => { raf = 0; const gap = now - last; if (gap < 24) { raf = requestAnimationFrame(run); return; } if (gap > 55) rich = max(.45, rich * .97); const dt = min(.06, gap / 1000); last = now;      // about 30 to 40 draws a second, and fewer sparks on a slow phone
    t += dt; if (t < 9 && t > next) { send(); if ((t > 6.5 || random() < .35) && rich > .6) send(); next = t + (t > 6.5 ? .25 : .45 + random() * .3); }
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = rockets.length; i--;) { const r = rockets[i]; r.age += dt; const u = min(1, r.age / r.time), y = r.from + (r.to - r.from) * (1 - (1 - u) ** 2), tail = 6 + 46 * (1 - u); g.strokeStyle = '#fde9c0'; for (const [q, a] of [[1, .25], [.45, .75]]) { g.globalAlpha = a; g.lineWidth = 2.2; g.beginPath(); g.moveTo(r.x, y + tail * q); g.lineTo(r.x, y); g.stroke(); } if (u === 1) { rockets.splice(i, 1); burst(r.x, y, r.hue, r.big); } }
    const drag = exp(-dt * 1.9); for (let i = sparks.length; i--;) { const s = sparks[i]; s.age += dt; if (s.age > s.life) { sparks.splice(i, 1); continue; } s.vx *= drag; s.vy = s.vy * drag + 62 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const f = 1 - s.age / s.life; g.strokeStyle = s.c;      // a spark and its short tail: where it was a moment ago
      for (const [q, a] of [[.17, .28], [.07, 1]]) { g.globalAlpha = a * f * (f < .45 ? .55 + .45 * sin(s.age * 40 + s.tw) : 1); g.lineWidth = s.r * 2 * (.5 + f * .5); g.beginPath(); g.moveTo(s.x - s.vx * q, s.y - s.vy * q); g.lineTo(s.x, s.y); g.stroke(); } }
    if (t > 9 && !rockets.length && !sparks.length || over) { end(); return; } raf = requestAnimationFrame(run); };
  const end = () => { over = true; cancelAnimationFrame(raf); cv.remove(); show = null; }; lay(); raf = requestAnimationFrame(run); return {move: lay, end}; }
read(); beat(); return F; };
