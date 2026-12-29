(() => {
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], stage = $('#stage'), sc = $('#scroll'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const secs = $$('.s'), bgs = secs.map(s => $(`.bg[data-for=${s.id}]`)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); let H = 1, cur = 0;
$$('.col').forEach(c => [...c.children].forEach((e, i) => e.style.setProperty('--i', i)));

/* ---- links ---- */
const WA = '919268562080';
const MAP = {gulati: 'Gulati Bhawan, Plot No. 1, Sector 33A, Chandigarh 160020', gurdwara: 'Gurudwara Sahib Bagh Shaheedan, Sector 44A, Chandigarh'};
const cal = (t, a, b, where, d) => 'https://calendar.google.com/calendar/render?action=TEMPLATE&' + new URLSearchParams({text: t, dates: a + '/' + b, ctz: 'Asia/Kolkata', location: where, details: d});
const N = 'Divpreet weds Shannon', CAL = {
  haldi: cal(N + ': Haldi & Mehendi', '20270306T110000', '20270306T170000', MAP.gulati, 'Mehendi 11:00 am, Lunch 1:00 pm, Haldi 3:00 pm'),
  jaggo: cal(N + ': Jaggo', '20270306T170000', '20270306T230000', MAP.gulati, 'Light music 5:00 pm, Jaggo 7:30 pm, Dinner 8:30 pm'),
  wedding: cal(N, '20270307T080000', '20270307T150000', MAP.gurdwara, 'Sehra Bandi 8:00 am at Gulati Bhawan, Sector 33A. Departure of Barat 10:00 am. Anand Karaj 11:00 am at Gurudwara Sahib Bagh Shaheedan, Sector 44A')};
$$('[data-map]').forEach(a => { a.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(MAP[a.dataset.map]); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-cal]').forEach(a => { a.href = CAL[a.dataset.cal]; a.target = '_blank'; a.rel = 'noopener'; });

/* ---- music: to change the song, replace assets/music.mp3 ---- */
const au = new Audio(); au.loop = true; au.preload = 'auto'; au.setAttribute('playsinline', ''); let muted = false;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
fetch('assets/music.mp3').then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (!au.src) au.src = URL.createObjectURL(new Blob([b], {type: 'audio/mpeg'})); }).catch(() => 0);
const play = () => { if (!au.src) au.src = 'assets/music.mp3'; if (!muted) au.play().catch(() => 0); };
$('#snd').onclick = e => { muted = !muted; e.currentTarget.setAttribute('aria-pressed', !muted); e.currentTarget.setAttribute('aria-label', muted ? 'Turn music on' : 'Turn music off'); muted ? au.pause() : play(); };
document.addEventListener('visibilitychange', () => { document.hidden ? au.pause() : opened && play(); });

/* ---- scroll: painted scenes dissolve into each other behind the words ---- */
function paint() {
  const p = sc.scrollTop / H; bgs.forEach((b, i) => { const q = p - i, o = i ? clamp((q + .8) / .6) : 1, hide = q > 1.05 || o <= 0; b.style.visibility = hide ? 'hidden' : 'visible'; if (hide) return; b.style.opacity = o; b.style.transform = calm ? '' : `scale(${1.02 + .07 * Math.abs(clamp(q, -1, 1))})`; });
  const n = Math.round(p); if (n !== cur) { cur = n; $('#down').classList.toggle('gone', cur >= secs.length - 1); }
}
sc.addEventListener('scroll', paint, {passive: true});
const go = i => sc.scrollTo({top: clamp(i, 0, secs.length - 1) * H, behavior: calm ? 'auto' : 'smooth'});
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && opened) e.target.classList.add('in'); }), {root: sc, threshold: .5}).observe(secs[0]);
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {root: sc, threshold: .45}); secs.slice(1).forEach(s => io.observe(s));
$('#down').onclick = () => go(cur + 1);
const menu = v => { $('#menu').hidden = !v; $('#mbtn').setAttribute('aria-expanded', v); $('#mbtn').setAttribute('aria-label', v ? 'Close menu' : 'Menu'); }; $('#mbtn').onclick = () => menu($('#menu').hidden);
$$('#menu a').forEach(a => a.onclick = e => { e.preventDefault(); menu(false); go(secs.findIndex(s => '#' + s.id === a.getAttribute('href'))); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); if (/INPUT/.test(document.activeElement.tagName) || !opened) return; if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); } });

/* ---- the cover ---- */
let opened = false; const cover = $('#cover'), tas = $('#tassel'); stage.classList.add('shut'); sc.classList.add('held'); $$('main button, main a, main input').forEach(b => b.tabIndex = -1);
function open() {
  if (opened) return; opened = true; play(); cover.classList.add('opening'); const r = stage.getBoundingClientRect(); burst(r.width / 2, r.height * .57, 34, 'petal', 1);
  setTimeout(() => { secs[0].classList.add('in'); stage.classList.remove('shut'); sc.classList.remove('held'); $$('main button, main a, main input').forEach(b => b.removeAttribute('tabindex')); }, calm ? 300 : 1900); setTimeout(() => cover.classList.add('gone'), calm ? 700 : 2950);
}
let y0 = null, pulled = 0; tas.addEventListener('pointerdown', e => { y0 = e.clientY; tas.setPointerCapture(e.pointerId); tas.style.transition = 'none'; });
tas.addEventListener('pointermove', e => { if (y0 === null) return; pulled = Math.max(0, e.clientY - y0); const d = 90 * (1 - Math.exp(-pulled / 90)); tas.style.transform = `translateY(${d}px)`; if (pulled > 70) { y0 = null; tas.style.cssText = ''; open(); } });
['pointerup', 'pointercancel'].forEach(k => tas.addEventListener(k, () => { if (y0 === null) return; y0 = null; tas.style.cssText = 'transition:transform .4s'; tas.style.transform = ''; }));
cover.addEventListener('click', open);
$('#replay').onclick = () => { au.pause(); try { au.currentTime = 0; } catch {} sc.style.scrollBehavior = 'auto'; sc.scrollTop = 0; paint(); secs.forEach(s => s.classList.remove('in')); $('#finale').classList.remove('lit'); page(0); cover.classList.remove('gone', 'opening'); tas.style.cssText = ''; stage.classList.add('shut'); sc.classList.add('held'); opened = false; tas.focus({preventScroll: true}); };

/* ---- countdown, in Chandigarh time ---- */
const T0 = Date.parse('2027-03-07T11:00:00+05:30'), tickC = () => { const m = Math.max(0, T0 - Date.now()) / 6e4 | 0; $('#count').innerHTML = m ? [[m / 1440 | 0, 'day'], [(m / 60 | 0) % 24, 'hour'], [m % 60, 'minute']].map(([n, w]) => `<span><b>${n}</b>${w}${n === 1 ? '' : 's'}</span>`).join('') : '<span><b>Today</b>is the day</span>'; }; tickC(); setInterval(tickC, 15000);

/* ---- album ---- */
const leaves = $$('.leaf').reverse(); let pg = 0; const page = n => { pg = clamp(n, 0, leaves.length - 1); leaves.forEach((l, i) => l.classList.toggle('over', i < pg)); $('#pg').textContent = `${pg + 1} of ${leaves.length}`; $('#prev').disabled = !pg; $('#next').disabled = pg === leaves.length - 1; }; page(0);
$('#prev').onclick = () => page(pg - 1); $('#next').onclick = () => page(pg + 1); let bx = null; const bk = $('#book'); bk.addEventListener('pointerdown', e => bx = e.clientX); addEventListener('pointerup', e => { if (bx === null) return; const d = e.clientX - bx; bx = null; if (Math.abs(d) > 30) page(pg + (d < 0 ? 1 : -1)); else if (e.target.closest('#book')) page(pg === leaves.length - 1 ? 0 : pg + 1); });

/* ---- RSVP ---- */
let n = 2; $$('#step button').forEach(b => b.onclick = () => { n = clamp(n + +b.dataset.n, 1, 20); $('#n').textContent = n; }); const yes = () => $('#form').yes.value === '1'; $$('.yn input').forEach(r => r.onchange = () => $('#step').classList.toggle('off', !yes()));
// a plain link that always carries the latest answer
const send = $('#send'), link = () => { const who = $('#who').value.trim() || 'a guest', msg = yes() ? `Hello! This is ${who}. We'd love to join Divpreet and Shannon's wedding celebrations on 6 and 7 March 2027. Number of guests: ${n}.` : `Hello! This is ${who}. Thank you for the invitation to Divpreet and Shannon's wedding. Sadly I can't make it, but I'm sending all my love and best wishes.`; send.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`; };
$('#form').addEventListener('input', link); $('#step').addEventListener('click', link); link();
send.addEventListener('click', e => { if (!$('#who').value.trim()) { e.preventDefault(); $('#note').textContent = 'Please add your name first.'; $('#who').focus(); } else $('#note').textContent = 'WhatsApp is opening. Press send there to finish.'; });
$('#form').onsubmit = e => { e.preventDefault(); $('#who').blur(); };

/* ---- the air: petals, marigolds, fireflies and fireworks ---- */
const cv = $('#air'), fv = $('#fore'), bk2 = cv.getContext('2d'), fr = fv.getContext('2d'); let g = bk2, busy = false; let W = 1, HH = 1, D = 1, P = [], F = [], last = 0; const R = Math.random;
function size() { const r = stage.getBoundingClientRect(); W = r.width; HH = H = r.height; D = Math.min(2, devicePixelRatio || 1); [cv, fv].forEach(c => { c.width = W * D; c.height = HH * D; }); sc.style.scrollBehavior = 'auto'; sc.scrollTop = cur * H; paint(); }
const sprite = (s, f) => { const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.translate(s / 2, s / 2); f(x, s / 2); return c; };
const petal = ['#f6c6c0', '#eaa3a3', '#fbe6da', '#f3b7a6'].map(c => sprite(64, (x, r) => { const f = x.createLinearGradient(0, r, 0, -r); f.addColorStop(0, '#c97c80'); f.addColorStop(.5, c); f.addColorStop(1, '#fff3ec'); x.fillStyle = f; x.beginPath(); x.moveTo(0, r * .92); x.bezierCurveTo(-r * 1.05, r * .3, -r * .9, -r * .95, -r * .08, -r * .72); x.bezierCurveTo(r * .9, -r * 1.02, r * 1.05, r * .3, 0, r * .92); x.fill(); }));
const mari = ['#f7a823', '#ffc93c', '#ef7f1a'].map(c => sprite(96, (x, r) => { for (let k = 0; k < 5; k++) { const m = 15 - k * 2, q = r * (.72 - k * .165); for (let i = 0; i < m; i++) { const a = i / m * 6.283 + k * .7; x.save(); x.translate(Math.cos(a) * q, Math.sin(a) * q); x.rotate(a); const f = x.createLinearGradient(-r * .2, 0, r * .26, 0); f.addColorStop(0, '#c96a0c'); f.addColorStop(.55, c); f.addColorStop(1, '#ffdf70'); x.fillStyle = f; x.beginPath(); x.ellipse(0, 0, r * .25, r * .17, 0, 0, 7); x.fill(); x.restore(); } } }));
const puff = sprite(128, (x, r) => { const f = x.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, 'rgba(255,196,40,.34)'); f.addColorStop(1, 'rgba(255,190,30,0)'); x.fillStyle = f; x.fillRect(-r, -r, 2 * r, 2 * r); }), glow = sprite(64, (x, r) => { const f = x.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, '#fff6d8'); f.addColorStop(.18, 'rgba(255,205,110,.9)'); f.addColorStop(1, 'rgba(255,170,70,0)'); x.fillStyle = f; x.fillRect(-r, -r, 2 * r, 2 * r); });
const MOOD = ['petal', 'petal', 'mari', 'fly', 'petal', 'petal', 'petal', 'fly'];
function drift(k) { return k === 'fly' ? {k, x: R() * W, y: HH * (.2 + R() * .75), vx: (R() - .5) * 9, vy: -5 - R() * 8, s: 6 + R() * 9, t: 0, l: 4 + R() * 4, p: R() * 6} : {k, i: R() * 9 | 0, x: R() * W * 1.1, y: -20, vx: -8 + R() * 14, vy: 26 + R() * 26, s: k === 'mari' ? 7 + R() * 6 : 8 + R() * 9, r: R() * 6, vr: (R() - .5) * 2, t: 0, l: 40, p: R() * 6}; }
function burst(x, y, c, k, f = 1) { if (calm) c = Math.min(c, 8); for (let i = 0; i < c; i++) { const a = R() * 6.283, v = (60 + R() * 240) * f; P.push(k === 'puff' ? {k, x, y, vx: Math.cos(a) * v * .5, vy: Math.sin(a) * v * .4 - 20, s: 50 + R() * 90, t: 0, l: 1.6 + R(), d: 1} : {k, i: R() * 9 | 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130 * f, s: (k === 'mari' ? 9 : 9) + R() * 9, r: R() * 6, vr: (R() - .5) * 9, t: 0, l: 3 + R() * 1.4, d: 1, p: R() * 6}); } }
const HUE = [[255, 214, 140], [255, 150, 170], [255, 240, 215], [210, 160, 255], [255, 180, 90]];
function rocket(x = W * (.15 + R() * .7), y = HH * (.08 + R() * .3)) { F.push({x: W * .5 + (x - W * .5) * .7, y: HH * .62, tx: x, ty: y, t: 0, up: .75 + R() * .25, c: HUE[R() * 5 | 0]}); }
function boom(f) { const c = calm ? 26 : 92, ring = R() < .35, sz = W * (.34 + R() * .24); f.b = 1; f.t = 0; f.s = Array.from({length: c}, () => { const a = R() * 6.283, v = (ring ? .85 + R() * .15 : Math.sqrt(R())) * sz; return [Math.cos(a) * v, Math.sin(a) * v, .7 + R() * .6]; }); f.f = {x: f.tx, y: f.ty}; }
function frame(ts) {
  requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; for (const c of busy ? [bk2, fr] : [bk2]) { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, HH); } busy = P.some(p => p.d); if (!opened && !P.length && calm) return;
  const k = MOOD[cur], want = calm ? 0 : !opened ? 0 : k === 'fly' ? 22 : cur === 0 ? 12 : 8; if (P.filter(p => !p.d && p.k === k).length < want && R() < dt * 4) P.push(drift(k));
  P = P.filter(p => { p.t += dt; if (p.t > p.l || p.y > HH + 40) return false; if (p.d) { const q = Math.exp(-dt * 1.7); p.vx *= q; p.vy = p.vy * q + (p.k === 'puff' ? -4 : 150) * dt; } p.x += p.vx * dt + (p.k === 'puff' ? 0 : Math.sin(ts / 900 + p.p) * 12 * dt); p.y += p.vy * dt; p.r += (p.vr || 0) * dt; const end = clamp((p.l - p.t) * 1.4) * (p.k === k || p.d ? 1 : (p.l = Math.min(p.l, p.t + 1), 1)); g = p.d ? fr : bk2; g.save(); g.translate(p.x, p.y); if (p.k === 'puff') { g.globalAlpha = end * .8; const s = p.s * (1 + p.t); g.drawImage(puff, -s / 2, -s / 2, s, s); } else if (p.k === 'fly') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = end * clamp(p.t) * (.55 + .45 * Math.sin(ts / 420 + p.p)); g.drawImage(glow, -p.s, -p.s, p.s * 2, p.s * 2); } else { g.globalAlpha = end * .94; g.rotate(p.r); g.scale(1, .45 + .55 * Math.abs(Math.cos(ts / 700 + p.p))); const im = p.k === 'mari' ? mari[p.i % 3] : petal[p.i % 4]; g.drawImage(im, -p.s, -p.s, p.s * 2, p.s * 2); } g.restore(); return true; });
  g = bk2; if (F.length) { g.globalCompositeOperation = 'lighter'; F = F.filter(f => { f.t += dt; const [r, gg, b] = f.c; if (!f.b) { const q = clamp(f.t / f.up), e = 1 - (1 - q) ** 2, x = f.x + (f.tx - f.x) * e, y = f.y + (f.ty - f.y) * e; g.strokeStyle = `rgba(255,225,170,${.8 - q * .4})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (f.tx - f.x) * .04, y + 26 * (1 - q) + 5); g.stroke(); if (q >= 1) boom(f); return true; } if (f.t > 2.3) return false; const m = 1 - Math.exp(-2.6 * f.t), a = clamp((2.3 - f.t) / 1.5), m0 = 1 - Math.exp(-2.6 * Math.max(0, f.t - .24)); if (f.t < .35) { const s = W * (.7 - f.t); g.globalAlpha = (.35 - f.t) * 1.6; g.drawImage(glow, f.tx - s / 2, f.ty - s / 2, s, s); g.globalAlpha = 1; } const fall = 34 * f.t * f.t, fall0 = 34 * Math.max(0, f.t - .24) ** 2; g.lineWidth = 1.25; for (const [vx, vy, z] of f.s) { const tw = f.t > 1 ? .4 + .6 * R() : 1; g.strokeStyle = `rgba(${r},${gg},${b},${a * tw * z})`; g.beginPath(); g.moveTo(f.tx + vx * m0, f.ty + vy * m0 + fall0); g.lineTo(f.tx + vx * m + .6, f.ty + vy * m + fall + .6); g.stroke(); } return true; }); g.globalCompositeOperation = 'source-over'; }
}
requestAnimationFrame(frame);
const at = e => { const r = stage.getBoundingClientRect(); return e.clientX || e.clientY ? [e.clientX - r.left, e.clientY - r.top] : [r.width / 2, r.height * .72]; };
$('#shower').onclick = e => { const [x, y] = at(e); burst(x, y - 10, 6, 'puff'); burst(x, y - 10, 30, 'mari', 1.35); };
$('#march').onclick = e => { const m = $('#march'); m.classList.remove('go'); void m.offsetWidth; m.classList.add('go'); const [x, y] = at(e); burst(x, y - 20, 20, 'petal', 1.2); }; $('#march').addEventListener('animationend', e => { if (e.animationName === 'dance') $('#march').classList.remove('go'); });
const show = () => { const c = calm ? 3 : 11; for (let i = 0; i < c; i++) setTimeout(() => cur === secs.length - 1 && rocket(), i * 330 + R() * 160); };
$('#sky').onclick = () => { $('#finale').classList.add('lit'); show(); }; $('#again').onclick = show; $('#finale').addEventListener('click', e => { if (!e.target.closest('button') && $('#finale').classList.contains('lit')) rocket(...at(e)); });
addEventListener('resize', size); size(); paint(); if (document.fonts) document.fonts.ready.then(paint);
window.__inv = {open, go, page, au, get cur() { return cur; }};
})();
