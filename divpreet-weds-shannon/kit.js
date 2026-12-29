// Small helpers shared by the world: easing, time tracks, textures from the card's lettering
import * as T from './three.module.min.js';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  io: x => x * x * (3 - 2 * x), in: x => x * x * x, out: x => 1 - (1 - x) ** 4, expo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x),
  back: x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, spring: x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(11 * x), lin: x => x};
export const ph = (t, a, b, e = 'io') => E[e](clamp((t - a) / (b - a)));      // 0..1 progress between two times
export const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7032027);
export const css = h => new T.Color().setStyle(h, T.SRGBColorSpace);
export const raw = h => new T.Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));

// smooth path through keys, with flattened tangents so it settles on holds
export function track(keys) {                          // [[t, v0, v1, ...], ...]
  const n = keys[0].length - 1, m = keys.map((k, i) => Array.from({length: n}, (_, c) => {
    const a = keys[i - 1], b = keys[i + 1]; if (!a || !b) return 0;
    const l = (k[c + 1] - a[c + 1]) / (k[0] - a[0]), r = (b[c + 1] - k[c + 1]) / (b[0] - k[0]); if (l * r <= 0) return 0;
    const h0 = k[0] - a[0], h1 = b[0] - k[0]; return 3 * (h0 + h1) / ((2 * h1 + h0) / l + (h1 + 2 * h0) / r); }));
  return t => {
    if (t <= keys[0][0]) return keys[0].slice(1); const z = keys.length - 1; if (t >= keys[z][0]) return keys[z].slice(1);
    let i = 0; while (keys[i + 1][0] < t) i++; const h = keys[i + 1][0] - keys[i][0], x = (t - keys[i][0]) / h, x2 = x * x, x3 = x2 * x;
    return m[i].map((mi, c) => (2 * x3 - 3 * x2 + 1) * keys[i][c + 1] + (x3 - 2 * x2 + x) * h * mi + (3 * x2 - 2 * x3) * keys[i + 1][c + 1] + (x3 - x2) * h * m[i + 1][c]);
  };
}
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
export function tex(src, srgb = true) { const t = src instanceof HTMLCanvasElement ? new T.CanvasTexture(src) : new T.Texture(src); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }
export function drawPiece(g, name, x, y, w, col = '#000') {
  const o = CARD[name], k = w / o.w; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.strokeStyle = col; g.lineWidth = o.sw; g.lineJoin = g.lineCap = 'round';
  for (const d of o.d) { const p = new Path2D(d); g.fill(p, o.eo ? 'evenodd' : 'nonzero'); if (o.sw) g.stroke(p); } g.restore(); return o.h * k;
}
export const ratio = n => CARD[n].h / CARD[n].w;

const vs = 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
export const INK = {value: raw('#770a00')};            // every line shares this colour, so night can turn it to gold
// lettering that is written on, with a bright gold nib at the moving edge
export function ink(name, w, {x = 0, y = 0, z = 0, on = 0, d = .8, off = 1e9, col = INK, mid = false, src, asp} = {}) {
  const r = src ? asp : ratio(name), px = Math.min(1500, Math.round(w * 200)), pad = 10;
  const c = src || canvas(px + 2 * pad, Math.round(px * r) + 2 * pad, g => drawPiece(g, name, pad, pad, px));
  const W = w * (1 + 2 * pad / px), H = w * r + W * 2 * pad / (px + 2 * pad);
  const t = tex(c, false); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
  const m = new T.ShaderMaterial({transparent: true, depthWrite: false, depthTest: false, uniforms: {map: {value: t}, p: {value: 0}, a: {value: 1}, col, mid: {value: mid ? 1 : 0}}, vertexShader: vs,
    fragmentShader: `uniform sampler2D map;uniform float p,a,mid;uniform vec3 col;varying vec2 u;void main(){float m=texture2D(map,u,-.6).a;float q=mix(u.x,abs(u.x-.5)*2.,mid);float d=p*1.16-q;float r=smoothstep(0.,.03,d);float g=(1.-smoothstep(.0,.15,d))*step(p,.999);gl_FragColor=vec4(mix(col,vec3(1.,.78,.32),g*.95),m*r*a);if(gl_FragColor.a<.004)discard;}`});
  const o = new T.Mesh(new T.PlaneGeometry(W, H), m); o.position.set(x, y, z); o.renderOrder = 5; o.h = w * r;
  o.tick = t => { const p = ph(t, on, on + d, 'io'), q = 1 - ph(t, off, off + .45); m.uniforms.p.value = p; m.uniforms.a.value = q; o.visible = p > 0 && q > 0; }; return o;
}
// petals: one bent shape, painted once
export const PET = 'M0 50C-20 40 -50 8 -46 -22C-43 -46 -20 -56 -4 -42C2 -37 5 -37 11 -43C28 -56 48 -42 47 -18C46 12 20 42 0 50Z';
export const TONES = ['#f9d3cb', '#f1a8a2', '#fbe3d6', '#dd7a7c', '#f6bdb2', '#c9474f'];
export function petalGeo(s = 1) { const g = new T.PlaneGeometry(s, s, 4, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / s, y = p.getY(i) / s; p.setZ(i, s * (x * x * .9 + y * y * .45 - .1)); } g.computeVertexNormals(); return g; }
export const petalTex = () => tex(canvas(128, 128, g => { g.translate(64, 66); g.scale(1.14, 1.14); const p = new Path2D(PET), f = g.createRadialGradient(0, 46, 2, 0, 0, 74); f.addColorStop(0, '#d9a7a0'); f.addColorStop(.45, '#fff'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.fill(p); g.strokeStyle = 'rgba(190,110,105,.35)'; g.lineWidth = 1.2; g.stroke(new Path2D('M0 44C-14 20 -26 0 -30 -26M0 44C-3 14 0 -8 0 -32M0 44C12 20 26 0 30 -24')); }));
export {T};
