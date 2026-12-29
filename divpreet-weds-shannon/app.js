// Playing the invitation: music keeps the time, guests can tap, look around, skip and pause
import {build, CUE, END} from './world.js';
const $ = q => document.querySelector(q), root = document.documentElement, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---- guests' details: change the RSVP number or wording here ---- */
const RSVP = '919268562080';
const REPLY = 'Sat Sri Akal! Thank you for the invitation to Divpreet and Shannon\u2019s wedding on 7 March 2027.\n\nName: \nNumber of guests: \nWe will attend: ';
$('#rsvp').href = `https://wa.me/${RSVP}?text=${encodeURIComponent(REPLY)}`;
const cal = (t, a, b, where, d) => 'https://calendar.google.com/calendar/render?action=TEMPLATE&' + new URLSearchParams({text: t, dates: a + '/' + b, ctz: 'Asia/Kolkata', location: where, details: d});
$('#cal6').href = cal('Haldi, Mehendi & Jaggo: Divpreet and Shannon', '20270306T110000', '20270306T220000', 'Gulati Bhawan, Plot No. 1, Sector 33A, Chandigarh 160020', 'Mehendi 11:00 AM\nLunch 1:00 PM\nHaldi 3:00 PM\nLight Music 5:00 PM\nJaggo 7:30 PM\nDinner 8:30 PM');
$('#cal7').href = cal('Wedding: Divpreet and Shannon', '20270307T080000', '20270307T140000', 'Gurudwara Sahib Bagh Shaheedan, Sector 44A, Chandigarh (Burail)', 'Sehra Bandi 8:00 AM at Gulati Bhawan, Sector 33A\nDeparture of Barat 10:00 AM\nAnand Karaj 11:00 AM at Gurudwara Sahib Bagh Shaheedan');
const WED = Date.parse('2027-03-07T11:00:00+05:30');

// the card's own lettering on the last page
{ const p = (n, w) => { const o = CARD[n]; return `<svg viewBox="0 0 ${o.w} ${o.h}" width="${w}" stroke-width="${o.sw}">${o.d.map(d => `<path d="${d}"/>`).join('')}</svg>`; };
  $('#from').innerHTML = ['parentsG:250', 'cordial:134', 'parentsE:310', 'addr:340', 'ph:180'].map(s => p(...s.split(':'))).join('') + `<div><span>${p('dadkeG', 96)}${p('dadkeE', 100)}</span><span>${p('relG', 126)}${p('relE', 158)}</span></div>`; }
const U = [['days', 864e5], ['hours', 36e5], ['minutes', 6e4], ['seconds', 1e3]], cnt = $('#count'); cnt.innerHTML = U.map(u => `<div><b></b>${u[0]}</div>`).join('');
const nums = [...cnt.querySelectorAll('b')]; let sec = -1;
function count() { let l = Math.max(0, WED - Date.now()), s = l / 1e3 | 0; if (s == sec) return; sec = s; if (!l) { cnt.innerHTML = '<p>The celebrations have begun</p>'; return; } U.forEach((u, i) => { nums[i].textContent = l / u[1] | 0; l %= u[1]; }); }

/* ---- music: a normal audio player, so it is heard even when an iPhone is on silent ---- */
const A = {el: new Audio(), off: false, seekAt: 0}; A.el.preload = 'auto'; A.el.setAttribute('playsinline', '');
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
const file = fetch('assets/music.mp3').then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (!A.el.src) A.el.src = URL.createObjectURL(new Blob([b], {type: 'audio/mpeg'})); }).catch(() => 0);
function seekMusic(t) { try { if (Math.abs(A.el.currentTime - t) > .06) A.el.currentTime = t; } catch {} A.seekAt = performance.now(); }
function cueMusic(t) { if (!A.el.src) A.el.src = 'assets/music.mp3'; if (t >= END - .3) return; seekMusic(t); const p = A.el.play(); if (p) p.then(() => { A.no = false; if (!CALM && Math.abs(A.el.currentTime - T) > .3) seekMusic(T); }).catch(e => { if (e.name != 'AbortError') A.no = true; }); }
function stopMusic() { A.el.pause(); }
// if the browser held the sound back, the next touch starts it
addEventListener('pointerup', () => { if (opened && A.el.paused && !A.off && (CALM || (playing && !held && T < END - 1))) cueMusic(T); }, true);

/* ---- time ---- */
let T = 0, playing = false, opened = false, held = false, clock = 0, last = 0, world, look = {x: 0, y: 0}, want = {x: 0, y: 0};
const STILL = [13.6, 23.6, 28.8, 36.2, 48.6, 60, 62.8, 65, 66.9, 70.9, END];
const part = () => { let i = 0; while (i < CUE.length - 1 && T >= CUE[i + 1] - .02) i++; return i; };
const label = ['Blessing', 'The names', 'Divpreet and Shannon', 'The families', 'Haldi, Mehendi and Jaggo', 'The wedding day', 'Reply and details'];
$('#prog').innerHTML = label.map((l, i) => `<button aria-label="Go to: ${l}" data-i="${i + 1}"><i><b></b></i></button>`).join(''); const bars = [...document.querySelectorAll('#prog b')];
function flag(id, on, l) { const b = $(id); b.classList.toggle('no', !on); b.setAttribute('aria-label', l); }
function play(v) { playing = v; flag('#pause', v, v ? 'Pause' : 'Play'); v && T < END ? cueMusic(T) : stopMusic(); }
function open() { if (opened || !world) return; opened = true; $('#open').classList.add('gone'); $('#open').tabIndex = -1; T = 2.4; root.classList.add('live'); if (CALM) { cueMusic(0); still(STILL[0]); } else play(true); }
const veil = $('#veil');
function jump(t) { if (!opened) return; veil.classList.add('on'); setTimeout(() => { T = clamp(t, 2.4, END); hints = ''; veil.classList.remove('on'); if (T < END) play(true); }, 240); }
function still(t) { T = t; }
const next = () => { if (CALM) return still(STILL.find(s => s > T + .1) ?? END); const i = part(); i < CUE.length - 1 && jump(CUE[i + 1] + .05); };
const prev = () => { if (CALM) return still([...STILL].reverse().find(s => s < T - .1) ?? STILL[0]); const i = part(); jump(T - CUE[i] > 3 || i <= 1 ? Math.max(CUE[Math.max(i, 1)], 7.4) : CUE[i - 1] + .05); };
let hints = ''; const HINT = CALM ? [[2.4, END - .1, 'Tap to continue']] : [[9.6, 13, 'Tap for petals, drag to look around'], [41.2, 45, 'Tap anywhere to throw haldi'], [52, 54.8, 'Tap to shower the dancers']];
function hint() { const h = HINT.find(h => T >= h[0] && T < h[1]), s = opened && A.no && !A.off && T < END - 2 ? 'Tap for music' : opened && h ? h[2] : ''; if (s == hints) return; hints = s; const e = $('#hint'); if (s) e.innerHTML = `<span>${s}</span>`; e.classList.toggle('on', !!s); }

/* ---- touch ---- */
const c = $('#c'); let down = null, holdT;
const at = (x, y, d) => world.hit(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, d);
c.addEventListener('pointerdown', e => { if (!opened) return; down = {x: e.clientX, y: e.clientY, t: performance.now(), far: 0}; c.setPointerCapture(e.pointerId); holdT = setTimeout(() => { if (down && down.far < 10 && playing) { held = true; stopMusic(); } }, 380); });
c.addEventListener('pointermove', e => { if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; down.far = Math.max(down.far, Math.hypot(dx, dy)); want.x = clamp(-dx / innerWidth * 1.7, -1, 1); want.y = clamp(dy / innerHeight * 1.5, -.7, 1); if (Math.random() < .16) world.burst(at(e.clientX, e.clientY, 7), 1, .5); } else if (e.pointerType == 'mouse' && !CALM) { want.x = (e.clientX / innerWidth - .5) * .3; want.y = (.5 - e.clientY / innerHeight) * .2; } });
const up = e => { clearTimeout(holdT); if (!down) return; const d = down, dx = e.clientX - d.x, fast = performance.now() - d.t; down = null; want.x = want.y = 0; if (held) { held = false; if (playing) cueMusic(T); return; } if (e.type == 'pointercancel') return;
  if (fast < 280 && Math.abs(dx) > 70) return dx < 0 ? next() : prev(); if (d.far > 12) return; if (CALM) return next(); if (T > 38.4 && T < 48.5) world.throwHaldi(at(e.clientX, e.clientY, 8.5)); else world.burst(at(e.clientX, e.clientY, 7), T > 49 && T < 57 ? 30 : 16, 1.1); };
c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
$('#open').addEventListener('click', open); $('#pause').addEventListener('click', () => CALM ? next() : T < END && play(!playing)); $('#again').addEventListener('click', () => { setEnd(false); CALM ? still(STILL[0]) : jump(7.4); });
$('#mute').addEventListener('click', () => { A.off = !A.off; A.el.muted = A.off; if (!A.off && A.el.paused && playing) cueMusic(T); flag('#mute', !A.off, A.off ? 'Turn music on' : 'Turn music off'); });
$('#prog').addEventListener('click', e => { const b = e.target.closest('button'); if (b) CALM ? still(STILL.find(s => s >= CUE[+b.dataset.i] + 1) ?? END) : jump(CUE[+b.dataset.i] + .05); });
addEventListener('keydown', e => { if (e.target.closest('button,a') && /Enter| /.test(e.key)) return; if (e.key == 'ArrowRight') next(); else if (e.key == 'ArrowLeft') prev(); else if (e.key == ' ') { e.preventDefault(); opened ? T < END && play(!playing) : open(); } });
document.addEventListener('visibilitychange', () => { last = 0; if (!opened) return; if (document.hidden) stopMusic(); else if (playing) cueMusic(T); });
const end = $('#end'); let ended = false; function setEnd(v) { if (v == ended) return; ended = v; end.classList.toggle('on', v); end.inert = !v; $("#pause").style.visibility = v ? "hidden" : ""; }

/* ---- frame loop, easing quality down on slower phones ---- */
let q = Math.min(devicePixelRatio || 1, 2), slow = 0, seen = 0;
const fit = () => world.size(innerWidth, innerHeight, q);
function frame(now) {
  requestAnimationFrame(frame); const dt = last ? Math.min(.1, (now - last) / 1e3) : 0; last = now; clock += dt; if (document.hidden) return;
  if (!opened) T = CALM ? 2.3 : Math.min(2.34, T + dt); else if (playing && !held) { T += dt; const e = A.el; if (!e.paused && !e.seeking && e.readyState > 2 && !e.ended) { const off = e.currentTime - T; if (Math.abs(off) < .35) T += off * Math.min(1, dt * 4); else if (now - A.seekAt > 1200) seekMusic(T); } if (T >= END) { T = END; playing = false; } }
  look.x += (want.x - look.x) * Math.min(1, dt * 5); look.y += (want.y - look.y) * Math.min(1, dt * 5); world.look.x = look.x; world.look.y = look.y;
  world.draw(T, clock); setEnd(opened && T > 74); if (ended) count(); hint(); root.classList.toggle('night', T > 45.6 && T < 56.8);
  bars.forEach((b, i) => { const a = CUE[i + 1], z = CUE[i + 2] ?? END; b.style.transform = `scaleX(${clamp((T - a) / (z - a), 0, 1)})`; });
  if (dt && opened && T > 5) { seen++; if (dt > .03) slow++; if (seen >= 50) { if (slow > 28) { if (q > 1) q = Math.max(1, q - .4); else if (q == 1) { world.shadows(false); q = .99; } else q = Math.max(.7, q - .15); fit(); } seen = slow = 0; } }
}
const bar = $('#load b'); let pct = 8; const creep = setInterval(() => bar.style.width = (pct += (92 - pct) * .12) + '%', 160);
try { world = await build(c, false); fit(); addEventListener('resize', fit); world.draw(0, 0); clearInterval(creep); bar.style.width = '100%'; $('#load').classList.add('done'); requestAnimationFrame(frame); }
catch (err) { console.error(err); clearInterval(creep); root.classList.add('plain'); end.inert = false; { const v = document.createElement('video'); Object.assign(v, {controls: true, playsInline: true, poster: 'assets/poster.jpg', preload: 'none', src: 'assets/invite.mp4'}); v.setAttribute('aria-label', 'Video of the invitation'); $('main').prepend(v); $('#again').textContent = 'Play the video'; $('#again').onclick = () => { scrollTo(0, 0); v.play(); }; } setInterval(count, 1000); count(); }
window.__inv = {get T() { return T; }, set T(v) { T = v; }, open, jump, play, get playing() { return playing; }, get music() { return [!A.el.paused, +A.el.currentTime.toFixed(2), A.el.muted, A.el.webkitAudioDecodedByteCount]; }, get q() { return q; }};
