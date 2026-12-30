// core.js: seeded randomness, 2D plan geometry and the triangle mesh everything is written into.
import { Math } from './math.js';
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hyp = Math.hypot;

export function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function RNG(seed) {
  let a = (typeof seed === 'number' ? seed : hash(seed)) >>> 0;
  const n = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < 4; i++) n();
  const r = {
    n, f: (lo, hi) => lo + (hi - lo) * n(), i: (lo, hi) => Math.floor(lo + (hi - lo + 1) * n()), c: p => n() < p,
    s: () => n() < .5 ? -1 : 1, pick: arr => arr[Math.floor(n() * arr.length)],
    g: (m = 0, s = 1) => { const u = Math.sqrt(-2 * Math.log(1 - n() * .999999)) * Math.cos(TAU * n()); return m + s * clamp(u, -2.6, 2.6); },
    w: o => { const e = Object.entries(o).filter(x => x[1] > 0); let t = 0; for (const x of e) t += x[1]; let k = n() * t; for (const x of e) { k -= x[1]; if (k <= 0) return x[0]; } return e[e.length - 1][0]; },
    fork: l => RNG(hash(l + ':' + Math.floor(n() * 1e9))),
  };
  return r;
}

// value noise for land and wear (same everywhere, no state)
const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise2(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); }
export function fbm(x, y, s = 0, o = 4) { let t = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { t += a * noise2(x, y, s + i * 17); n += a; a *= .5; x = x * 2.03 + 11.3; y = y * 2.03 + 7.1; } return t / n; }

// ---------- plan polygons: arrays of [x,z], counter-clockwise seen from above with x right, z toward the viewer flipped ----------
export const area = p => { let a = 0; for (let i = 0, n = p.length; i < n; i++) { const q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
export const ccw = p => area(p) < 0 ? p.slice().reverse() : p;
export const bbox = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
export const centroid = p => { let x = 0, y = 0, s = 0; for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n], k = a[0] * b[1] - b[0] * a[1]; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; s += k; } return Math.abs(s) < 1e-9 ? p[0].slice() : [x / 3 / s, y / 3 / s]; };
export const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const segDist = (a, b, x, z) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); return hyp(x - a[0] - dx * t, z - a[1] - dz * t); };
export const polyDist = (p, x, z) => { let d = 1e9; for (let i = 0; i < p.length; i++) d = Math.min(d, segDist(p[i], p[(i + 1) % p.length], x, z)); return inPoly(p, x, z) ? -d : d; };
export const isConvex = p => { for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-5) return false; } return true; };
// keep the side where a*x+b*z<=c
export function clip(p, a, b, c) { const o = []; for (let i = 0, n = p.length; i < n; i++) { const P = p[i], Q = p[(i + 1) % n], f = a * P[0] + b * P[1] - c, g = a * Q[0] + b * Q[1] - c; if (f <= 1e-9) o.push(P); if ((f < -1e-9 && g > 1e-9) || (f > 1e-9 && g < -1e-9)) { const t = f / (f - g); o.push([lerp(P[0], Q[0], t), lerp(P[1], Q[1], t)]); } } return o; }
// heights at which a curved wall is cut, the same outside and in, so that the two never cross
export const levels = v => v.shell ? Array.from({ length: 22 }, (_, k) => v.y0 + v.h * Math.sin((k + 1) / 23 * Math.PI / 2)) : v.prof ? Array.from({ length: 11 }, (_, k) => v.y0 + v.h * (k + 1) / 12) : [];
export const outN = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = hyp(dx, dz) || 1; return [dz / l, -dx / l]; };
// push every edge outward by d (number or per-edge function)
export function offset(p, d) {
  const n = p.length, L = []; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], N = outN(a, b), k = typeof d === 'function' ? d(i) : d; L.push([N[0], N[1], N[0] * a[0] + N[1] * a[1] + k]); }
  const o = []; for (let i = 0; i < n; i++) { const A = L[(i + n - 1) % n], B = L[i], D = A[0] * B[1] - A[1] * B[0]; if (Math.abs(D) < 1e-3) { const k = B[2] - (B[0] * p[i][0] + B[1] * p[i][1]); o.push([p[i][0] + B[0] * k, p[i][1] + B[1] * k]); } else o.push([(A[2] * B[1] - A[1] * B[2]) / D, (A[0] * B[2] - A[2] * B[0]) / D]); } return o;
}
export const xf = (p, x = 0, z = 0, r = 0, s = 1) => { const c = Math.cos(r) * s, k = Math.sin(r) * s; return p.map(q => [x + q[0] * c - q[1] * k, z + q[0] * k + q[1] * c]); };
export const rect = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
// any closed curve: |x/a|^n+|y/b|^n=1 with lobes and skew, sampled round
export function blobPlan(w, d, { n = 2, seg = 48, lobe = 0, k = 3, ph = 0, skew = 0 } = {}) { const o = []; for (let i = 0; i < seg; i++) { const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t), m = 1 + lobe * Math.cos(k * t + ph), x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * w / 2 * m, y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * d / 2 * m; o.push([x + skew * y, y]); } return ccw(o); }
export const ngon = (n, w, d = w, ph = 0) => Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * TAU + ph; return [Math.cos(t) * w / 2, Math.sin(t) * d / 2]; });
// round each corner by its own radius
export function fillet(p, rad, seg = 7) {
  const n = p.length, o = []; for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], la = hyp(a[0] - b[0], a[1] - b[1]), lc = hyp(c[0] - b[0], c[1] - b[1]); const r = Math.min(typeof rad === 'function' ? rad(i) : rad, la * .49, lc * .49);
    if (r < .15) { o.push(b); continue; } const A = [lerp(b[0], a[0], r / la), lerp(b[1], a[1], r / la)], C = [lerp(b[0], c[0], r / lc), lerp(b[1], c[1], r / lc)];
    for (let k = 0; k <= seg; k++) { const t = k / seg, u = 1 - t, w = .72, q = u * u + 2 * u * t * w + t * t; o.push([(u * u * A[0] + 2 * u * t * w * b[0] + t * t * C[0]) / q, (u * u * A[1] + 2 * u * t * w * b[1] + t * t * C[1]) / q]); }
  } return dedupe(o);
}
export const dedupe = (p, e = .02) => p.filter((q, i) => { const r = p[(i + p.length - 1) % p.length]; return hyp(q[0] - r[0], q[1] - r[1]) > e; });
// smooth open curve through points
export function spline(P, per = 8) { const o = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P[n - 1].slice()); return o; }
export function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = []; for (const p of P) { while (L.length > 1 && c(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); } for (const p of P.reverse()) { while (U.length > 1 && c(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); } return L.slice(0, -1).concat(U.slice(0, -1)); }
export function earclip(p) {
  const n = p.length, V = [...p.keys()], T = []; let g = 0; const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (V.length > 3 && g++ < n * n) { let ok = false; for (let i = 0; i < V.length; i++) { const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length]; if (cr(p[a], p[b], p[c]) <= 1e-10) continue; let bad = false; for (const q of V) { if (q === a || q === b || q === c) continue; if (cr(p[a], p[b], p[q]) > 1e-10 && cr(p[b], p[c], p[q]) > 1e-10 && cr(p[c], p[a], p[q]) > 1e-10) { bad = true; break; } } if (bad) continue; T.push([a, b, c]); V.splice(i, 1); ok = true; break; } if (!ok) V.splice(0, 1); }
  if (V.length === 3) T.push(V.slice()); return T;
}

// ---------- mesh ----------
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export class Mesh {
  constructor(cap = 60000) { this.cap = cap; this.d = new Float32Array(cap * 9); this.n = 0; } // x y z nx ny nz u v mat
  v(p, n, u, v, m) { if (this.n > 1600000) throw new Error('mesh too large'); if (this.n >= this.cap) { this.cap *= 2; const d = new Float32Array(this.cap * 9); d.set(this.d); this.d = d; } const o = this.n++ * 9, d = this.d; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = n[0]; d[o + 4] = n[1]; d[o + 5] = n[2]; d[o + 6] = u; d[o + 7] = v; d[o + 8] = m; }
  // triangles are wound to face their normal, so nothing can come out inside-out
  tri(a, b, c, na, nb, nc, ua, ub, uc, m) { const ab = sub(b, a), ac = sub(c, a), g = cross(ab, ac); if (dot(g, g) < 1e-12) return; if (dot(g, na) + dot(g, nb) + dot(g, nc) < 0) { this.v(a, na, ua[0], ua[1], m); this.v(c, nc, uc[0], uc[1], m); this.v(b, nb, ub[0], ub[1], m); } else { this.v(a, na, ua[0], ua[1], m); this.v(b, nb, ub[0], ub[1], m); this.v(c, nc, uc[0], uc[1], m); } }
  quad(a, b, c, d, n, ua, ub, uc, ud, m, max = 0) {
    if (max) { const lu = Math.max(Math.hypot(...sub(b, a)), Math.hypot(...sub(c, d))), lv = Math.max(Math.hypot(...sub(d, a)), Math.hypot(...sub(c, b))), nu = Math.min(40, Math.ceil(lu / max)), nv = Math.min(40, Math.ceil(lv / max)); if (nu * nv > 1) { const P = (s, t) => mix3(mix3(a, b, s), mix3(d, c, s), t), U = (s, t) => [0, 1].map(k => lerp(lerp(ua[k], ub[k], s), lerp(ud[k], uc[k], s), t)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const s = i / nu, S = (i + 1) / nu, t = j / nv, T = (j + 1) / nv; this.quad(P(s, t), P(S, t), P(S, T), P(s, T), n, U(s, t), U(S, t), U(S, T), U(s, T), m); } return; } }
    this.tri(a, b, c, n, n, n, ua, ub, uc, m); this.tri(a, c, d, n, n, n, ua, uc, ud, m);
  }
  // flat quad with uv in metres
  face(a, b, c, d, m, max = 1.6, nh) { let n = norm(cross(sub(b, a), sub(d, a))); if (nh && dot(n, nh) < 0) n = mul(n, -1); const U = Math.hypot(...sub(b, a)), V = Math.hypot(...sub(d, a)); this.quad(a, b, c, d, n, [0, 0], [U, 0], [U, V], [0, V], m, max); }
  // box from a centre, three half-axes
  box(c, x, y, z, m, max = 1.6) { const s = (i, j, k) => [c[0] + x[0] * i + y[0] * j + z[0] * k, c[1] + x[1] * i + y[1] * j + z[1] * k, c[2] + x[2] * i + y[2] * j + z[2] * k]; for (const [A, B, C] of [[x, y, z], [y, z, x], [z, x, y]]) for (const q of [-1, 1]) { const o = add(c, mul(A, q)), p = (i, j) => [o[0] + B[0] * i + C[0] * j, o[1] + B[1] * i + C[1] * j, o[2] + B[2] * i + C[2] * j]; const long = Math.hypot(...B) >= Math.hypot(...C); long ? this.face(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), m, max, mul(A, q)) : this.face(p(-1, -1), p(-1, 1), p(1, 1), p(1, -1), m, max, mul(A, q)); } }
  // axis-aligned-by-angle box standing on y
  block(x, z, w, d, y0, y1, r, m, max) { const c = Math.cos(r), s = Math.sin(r); this.box([x, (y0 + y1) / 2, z], [c * w / 2, 0, s * w / 2], [0, (y1 - y0) / 2, 0], [-s * d / 2, 0, c * d / 2], m, max); }
  // straight bar between two points
  beam(a, b, w, h, m, up = [0, 1, 0]) { const t = norm(sub(b, a)); let s = cross(t, up); if (dot(s, s) < 1e-6) s = cross(t, [1, 0, .01]); s = norm(s); const u = norm(cross(s, t)); const l = Math.hypot(...sub(b, a)) / 2; this.box(mix3(a, b, .5), mul(t, l), mul(s, w / 2), mul(u, h / 2), m, 2.5); }
  // round tube through points with radii
  tube(P, R, m, seg = 8, caps = true) {
    const n = P.length, fr = []; let ref = [0.13, .2, 1]; const T = P.map((p, i) => norm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])));
    let s = norm(cross(T[0], Math.abs(T[0][1]) > .9 ? [1, 0, .1] : [0, 1, 0])); let len = 0;
    for (let i = 0; i < n; i++) { s = norm(sub(s, mul(T[i], dot(s, T[i])))); const u = cross(T[i], s); if (i) len += Math.hypot(...sub(P[i], P[i - 1])); fr.push([s, u, len]); }
    const rad = i => typeof R === 'number' ? R : R[i];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const f = (j, q) => { const t = q / seg * TAU, N = add(mul(fr[j][0], Math.cos(t)), mul(fr[j][1], Math.sin(t))); return [mad(P[j], N, rad(j)), N, [q / seg * TAU * Math.max(rad(j), .05), fr[j][2]]]; }; const a = f(i, k), b = f(i, k + 1), c = f(i + 1, k + 1), d = f(i + 1, k); this.tri(a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], m); this.tri(a[0], c[0], d[0], a[1], c[1], d[1], a[2], c[2], d[2], m); }
    if (caps) for (const [i, q] of [[0, -1], [n - 1, 1]]) { if (rad(i) < .02) continue; const N = mul(T[i], q); for (let k = 0; k < seg; k++) { const f = j => mad(mad(P[i], fr[i][0], Math.cos(j / seg * TAU) * rad(i)), fr[i][1], Math.sin(j / seg * TAU) * rad(i)); this.tri(P[i], f(k), f(k + 1), N, N, N, [0, 0], [.1, 0], [0, .1], m); } }
  }
  // turned profile [[r,y],...] standing at x,z
  lathe(x, z, y, prof, m, seg = 14, creaseAt = .55) {
    let len = 0; for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], l = hyp(r1 - r0, y1 - y0); if (l < 1e-5) continue; const nr = (y1 - y0) / l, ny = -(r1 - r0) / l; const nb = (j, d) => { const q = prof[j + d], p = prof[j]; if (!q) return null; const L = hyp(q[0] - p[0], q[1] - p[1]) || 1; return d > 0 ? [(q[1] - p[1]) / L, -(q[0] - p[0]) / L] : [(p[1] - q[1]) / L, -(p[0] - q[0]) / L]; }; const mk = o => { if (!o || o[0] * nr + o[1] * ny < creaseAt) return [nr, ny]; const a = o[0] + nr, b = o[1] + ny, k = hyp(a, b); return [a / k, b / k]; }; const n0 = mk(nb(i, -1)), n1 = mk(nb(i + 1, 1));
      for (let k = 0; k < seg; k++) { const f = (r, h, n, q, v) => { const t = q / seg * TAU, c = Math.cos(t), s = Math.sin(t); return [[x + c * r, y + h, z + s * r], [c * n[0], n[1], s * n[0]], [q / seg * TAU * Math.max(prof[0][0], .1), v]]; }; const a = f(r0, y0, n0, k, len), b = f(r0, y0, n0, k + 1, len), c = f(r1, y1, n1, k + 1, len + l), d = f(r1, y1, n1, k, len + l); this.tri(a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], m); this.tri(a[0], c[0], d[0], a[1], c[1], d[1], a[2], c[2], d[2], m); } len += l; }
  }
  // fill any plan polygon on a height function, cut into cells so light can vary across it
  fill(poly, H, m, { up = 1, cell = 1.6, N, uv } = {}) {
    if (poly.length < 3 || Math.abs(area(poly)) < 1e-4) return; const [a, b, c, d] = bbox(poly), nx = Math.max(1, Math.min(60, Math.ceil((c - a) / cell))), nz = Math.max(1, Math.min(60, Math.ceil((d - b) / cell))), cx = (c - a) / nx, cz = (d - b) / nz, nn = N || (() => [0, up, 0]), U = uv || ((x, z) => [x, z]);
    for (let i = 0; i < nx; i++) { let s = nx > 1 ? clip(clip(poly, -1, 0, -(a + i * cx)), 1, 0, a + (i + 1) * cx) : poly; if (s.length < 3) continue; for (let j = 0; j < nz; j++) { const q = dedupe(nz > 1 ? clip(clip(s, 0, -1, -(b + j * cz)), 0, 1, b + (j + 1) * cz) : s, 1e-4); if (q.length < 3 || Math.abs(area(q)) < 1e-5) continue; const T = isConvex(q) ? q.slice(2).map((_, k) => [0, k + 1, k + 2]) : earclip(ccw(q)), Q = isConvex(q) ? q : ccw(q); const V = Q.map(p => [[p[0], H(p[0], p[1]), p[1]], nn(p[0], p[1], q), U(p[0], p[1])]); for (const t of T) { const [e, f, g] = t.map(k => V[k]); this.tri(e[0], f[0], g[0], e[1], f[1], g[1], e[2], f[2], g[2], m); } } }
  }
  append(o) { const n = o.n; for (let i = 0; i < n; i++) { const k = i * 9, d = o.d; this.v([d[k], d[k + 1], d[k + 2]], [d[k + 3], d[k + 4], d[k + 5]], d[k + 6], d[k + 7], d[k + 8]); } }
  get data() { return this.d.subarray(0, this.n * 9); }
}
// walk through every triangle of a mesh and write it again, whole, cut or not at all; the room labels move along
export function remesh(M, tags, fn) { const N = new Mesh(M.n + 3000), map = new Uint32Array(M.n / 3 + 1), g = i => Array.from(M.d.subarray(i * 9, i * 9 + 9)), put = (a, b, c) => { for (const q of [a, b, c]) N.v([q[0], q[1], q[2]], [q[3], q[4], q[5]], q[6], q[7], q[8]); }; for (let t = 0; t < M.n / 3; t++) { map[t] = N.n; const a = g(t * 3), b = g(t * 3 + 1), c = g(t * 3 + 2); if (fn(t, a, b, c, put)) put(a, b, c); } map[M.n / 3] = N.n; for (const q of tags) { q[0] = map[q[0] / 3]; q[1] = map[q[1] / 3]; } M.d = N.d; M.n = N.n; M.cap = N.cap; }
