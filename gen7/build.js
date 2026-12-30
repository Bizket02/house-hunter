// build.js: turns a designed volume (any plan, any profile, any roof surface) into walls, openings, roofs and edges.
import { Math } from './math.js';
import { TAU, clamp, lerp, hyp, area, ccw, bbox, clip, outN, offset, dedupe, isConvex, inPoly, sub, add, mul, mad, dot, cross, norm, mix3 } from './core.js';

const uniq = (a, e = .004) => { a = a.slice().sort((x, y) => x - y); const o = []; for (const x of a) if (!o.length || x - o[o.length - 1] > e) o.push(x); return o; };
const refine = (a, max) => { const o = [a[0]]; for (let i = 1; i < a.length; i++) { const n = Math.ceil((a[i] - a[i - 1]) / max); if (!(n < 900)) throw new Error('runaway wall ' + a[i - 1] + ' ' + a[i]); for (let k = 1; k <= n; k++) o.push(lerp(a[i - 1], a[i], k / n)); } return o; };

// ---------- skins: any surface addressed in metres along (u) and up (v) ----------
export function planSkin(pts, nrm, T, q) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = cum[cum.length - 1];
  const at = u => { u = clamp(u, 0, L); let i = 0, j = cum.length - 1; while (j - i > 1) { const m = (i + j) >> 1; cum[m] <= u ? i = m : j = m; } const t = (u - cum[i]) / (cum[i + 1] - cum[i] || 1); return [i, t]; };
  const xz = u => { const [i, t] = at(u); return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; };
  const nn = u => { const [i, t] = at(u); const a = nrm[i], b = nrm[i + 1], x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), l = hyp(x, z) || 1; return [x / l, z / l]; };
  const ex = (u, p) => { const o = u < 0 ? u : u > L ? u - L : 0; if (!o) return p; const n = nn(u); return [p[0] - n[1] * o, p[1] + n[0] * o]; };
  const sk = { L, cum, xz, nn, br: cum.slice(1, -1), curved: pts.length > 2, id: !T, q: q && (u => { const [i, t] = at(u); return [lerp(q[i][0], q[i + 1][0], t), lerp(q[i][1], q[i + 1][1], t)]; }) };
  if (!T) { sk.S = (u, v) => { const p = ex(u, xz(u)); return [p[0], v, p[1]]; }; sk.N = u => { const n = nn(u); return [n[0], 0, n[1]]; }; }
  else { sk.S = (u, v) => { const p = T(ex(u, xz(u)), v); return [p[0], v, p[1]]; }; sk.N = (u, v) => { const e = .02, a = sk.S(u, v - e), b = sk.S(u, v + e), tv = norm(sub(b, a)), n = nn(u), o = T([0, 0], v), k = T(n, v), hn = norm([k[0] - o[0], 0, k[1] - o[1]]), tu = [-hn[2], 0, hn[0]]; let N = norm(cross(tu, tv)); return dot(N, hn) < 0 ? mul(N, -1) : N; }; }
  return sk;
}
export const at = (sk, u, v, d) => mad(sk.S(u, v), sk.N(u, v), d);

// split a closed plan into faces at its corners; smooth runs stay together
export function planFaces(plan, T, q, corner = .42) {
  const n = plan.length, N = plan.map((p, i) => outN(p, plan[(i + 1) % n])), turn = i => { const a = N[(i + n - 1) % n], b = N[i]; return Math.acos(clamp(a[0] * b[0] + a[1] * b[1], -1, 1)); };
  const C = []; for (let i = 0; i < n; i++) if (turn(i) > corner) C.push(i); const F = [], loop = !C.length; if (loop) C.push(0);
  for (let k = 0; k < C.length; k++) { const a = C[k], b = C[(k + 1) % C.length], m = loop ? n : ((b - a + n) % n || n), P = [], M = [], Q = []; for (let j = 0; j <= m; j++) { const i = (a + j) % n; P.push(plan[i]); if (q) Q.push(q[i]); const A = N[(i + n - 1) % n], B = N[i]; const o = !loop && j === 0 ? B : !loop && j === m ? A : [A[0] + B[0], A[1] + B[1]]; const l = hyp(o[0], o[1]) || 1; M.push([o[0] / l, o[1] / l]); } const f = planSkin(P, M, T, q && Q); f.loop = loop; const mid = f.nn(f.L / 2); f.dir = mid; F.push(f); }
  return F;
}

// ---------- openings: a region of a skin between a lower and an upper curve ----------
export function opening(o) {
  const w = o.u1 - o.u0, c = (o.u0 + o.u1) / 2, hw = w / 2, H = o.v1 - o.v0, rise = Math.min(o.rise || 0, H * .96), srise = Math.min(o.srise || 0, H * .5), p = o.p || 2, q = o.q || 2, tilt = clamp(o.tilt || 0, -H * .6, H * .6);
  const k = u => clamp((u - c) / hw, -1, 1), arc = x => 1 - Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), p)), 1 / q);
  o.hi = u => o.v1 - rise * arc(k(u)) - (tilt > 0 ? tilt * (1 - k(u)) / 2 : tilt < 0 ? -tilt * (1 + k(u)) / 2 : 0); o.lo = u => o.v0 + srise * arc(k(u));
  const seg = rise > .02 || srise > .02 ? (w > 2.2 ? 18 : 12) : 1; o.ub = Array.from({ length: seg + 1 }, (_, i) => rise || srise ? c - hw * Math.cos(i / seg * Math.PI) : lerp(o.u0, o.u1, i / seg)); o.c = c; o.w = w; o.h = H;
  o.path = br => { const U = uniq(o.ub.concat((br || []).filter(u => u > o.u0 + .02 && u < o.u1 - .02))); const a = U.map(u => [u, o.lo(u)]), b = U.map(u => [u, o.hi(u)]).reverse(); return dedupe(a.concat(b), .004); };
  o.has = (u, v) => u >= o.u0 && u <= o.u1 && v >= o.lo(u) && v <= o.hi(u);
  return o;
}

// wall surface with its openings cut out. top/bot are functions of u, bands choose the material by height
export function wall(M, sk, { v0 = 0, top, tbr = [], vbr = [], holes = [], mat, max = 1.5, bot, uv0 = 0, d = 0 }) {
  const L = sk.L, mf = typeof mat === 'function' ? mat : () => mat; let U = uniq([0, L, ...sk.br, ...tbr.filter(u => u > 0 && u < L), ...holes.flatMap(h => [h.u0, h.u1, ...(h.rise || h.srise || h.tilt ? h.ub : [])])]); U = refine(U, max);
  let vm = -1e9; for (const u of U) vm = Math.max(vm, top(u)); if (vm <= v0 + .01) return; const V = refine(uniq([v0, vm, ...vbr.filter(v => v > v0 && v < vm), ...holes.flatMap(h => [h.v0, h.v1]).filter(v => v > v0 && v < vm)]), max);
  const put = (P, m) => { if (P.length < 3) return; const X = P.map(p => [d ? at(sk, p[0], p[1], d) : sk.S(p[0], p[1]), sk.N(p[0], p[1])]); for (let i = 2; i < P.length; i++) M.tri(X[0][0], X[i - 1][0], X[i][0], X[0][1], X[i - 1][1], X[i][1], [P[0][0] + uv0, P[0][1]], [P[i - 1][0] + uv0, P[i - 1][1]], [P[i][0] + uv0, P[i][1]], m); };
  for (let i = 0; i < U.length - 1; i++) {
    const a = U[i], b = U[i + 1], mu = (a + b) / 2, ta = top(a), tb = top(b), hs = holes.filter(h => mu > h.u0 && mu < h.u1), ba = bot ? bot(a) : -1e9, bb = bot ? bot(b) : -1e9;
    const cell = (v, w, m) => { let P = [[a, v], [b, v], [b, w], [a, w]]; if (w > Math.min(ta, tb)) { const k = (tb - ta) / (b - a); P = clip(P, -k, 1, ta - k * a); } if (bot && v < Math.max(ba, bb)) { const k = (bb - ba) / (b - a); P = clip(P, k, -1, -(ba - k * a)); } put(dedupe(P, .001), m); };
    for (let j = 0; j < V.length - 1; j++) { const v = V[j], w = V[j + 1], mv = (v + w) / 2; if (v >= Math.max(ta, tb)) break; if (hs.some(h => mv > h.v0 && mv < h.v1)) continue; cell(v, w, mf(mv, mu)); }
    for (const h of hs) { if (!(h.rise || h.srise || h.tilt) || hs.some(o => o !== h && o.v0 <= h.v0 && o.v1 >= h.v1)) continue; const m = mf(h.v1, mu); const ha = h.hi(a), hb = h.hi(b), la = h.lo(a), lb = h.lo(b), k = (tb - ta) / (b - a); if (h.v1 - Math.min(ha, hb) > .002) put(dedupe(clip([[a, Math.min(ha, h.v1)], [b, Math.min(hb, h.v1)], [b, h.v1], [a, h.v1]], -k, 1, ta - k * a), .001), m); if (Math.max(la, lb) - h.v0 > .002) put(dedupe([[a, h.v0], [b, h.v0], [b, lb], [a, la]], .001), m); }
  }
}

// ---------- detail tools that ride on a skin ----------
export function strip(M, sk, a, b, w, d0, d1, m, ends = true) { // bar from uv a to uv b
  const du = b[0] - a[0], dv = b[1] - a[1], l = hyp(du, dv); if (l < .02) return; const px = -dv / l * w / 2, py = du / l * w / 2; const T = uniq([0, 1, ...(Math.abs(du) > .01 && sk.curved ? sk.br.map(u => (u - a[0]) / du).filter(t => t > .01 && t < .99) : [])], .001); const TT = refine(T, Math.max(.05, 2 / l));
  const P = (t, s, d) => at(sk, a[0] + du * t + px * s, a[1] + dv * t + py * s, d);
  for (let i = 0; i < TT.length - 1; i++) { const s = TT[i], t = TT[i + 1], n = sk.N(a[0] + du * (s + t) / 2, a[1] + dv * (s + t) / 2), up = sub(P(s, 1, d1), P(s, -1, d1)); M.face(P(s, -1, d1), P(t, -1, d1), P(t, 1, d1), P(s, 1, d1), m, 0, n); M.face(P(s, 1, d0), P(t, 1, d0), P(t, 1, d1), P(s, 1, d1), m, 0, up); M.face(P(s, -1, d0), P(t, -1, d0), P(t, -1, d1), P(s, -1, d1), m, 0, mul(up, -1)); }
  if (ends) for (const [t, q] of [[0, -1], [1, 1]]) M.face(P(t, -1, d0), P(t, 1, d0), P(t, 1, d1), P(t, -1, d1), m, 0, mul(sub(P(1, 0, 0), P(0, 0, 0)), q));
}
export function band(M, sk, path, wi, wo, d0, d1, m, { inner = true, outer = true } = {}) { // moulding around an outline
  const A = offset(path, -wi), B = offset(path, wo), n = path.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = A[i], b = A[j], c = B[j], e = B[i]; const mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2, N = sk.N(mu, mv), O = sub(at(sk, (e[0] + c[0]) / 2, (e[1] + c[1]) / 2, 0), at(sk, mu, mv, 0)); const p = (q, d) => at(sk, q[0], q[1], d); M.face(p(a, d1), p(b, d1), p(c, d1), p(e, d1), m, 0, N); if (inner) M.face(p(a, d0), p(b, d0), p(b, d1), p(a, d1), m, 0, mul(O, -1)); if (outer) M.face(p(e, d0), p(c, d0), p(c, d1), p(e, d1), m, 0, O); }
}
export function reveal(M, sk, path, d0, d1, m) { const n = path.length, c = [0, 0]; for (const p of path) { c[0] += p[0] / n; c[1] += p[1] / n; } for (let i = 0; i < n; i++) { const a = path[i], b = path[(i + 1) % n], N = outN(a, b), mu = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], I = sub(at(sk, mu[0] - N[0] * .1, mu[1] - N[1] * .1, 0), at(sk, mu[0], mu[1], 0)); M.face(at(sk, a[0], a[1], d0), at(sk, b[0], b[1], d0), at(sk, b[0], b[1], d1), at(sk, a[0], a[1], d1), m, 1.2, I); } }
// pane: fills lo..hi of an opening at depth d
export function pane(M, sk, o, d, m, uvf, inset = 0) { const U = refine(uniq(o.ub.concat(sk.br.filter(u => u > o.u0 && u < o.u1))).map(u => clamp(u, o.u0 + inset, o.u1 - inset)), 3); for (let i = 0; i < U.length - 1; i++) { const a = U[i], b = U[i + 1]; if (b - a < .001) continue; const Q = [[a, o.lo(a)], [b, o.lo(b)], [b, o.hi(b)], [a, o.hi(a)]], X = Q.map(q => at(sk, q[0], q[1], d)), N = Q.map(q => sk.N(q[0], q[1])), W = Q.map(q => uvf ? uvf(q[0], q[1]) : q); M.tri(X[0], X[1], X[2], N[0], N[1], N[2], W[0], W[1], W[2], m); M.tri(X[0], X[2], X[3], N[0], N[2], N[3], W[0], W[2], W[3], m); } }
// longest piece of a line that lies inside an opening
export function within(o, a, b, k = 28) { let best = null, s = null; for (let i = 0; i <= k; i++) { const t = i / k, u = lerp(a[0], b[0], t), v = lerp(a[1], b[1], t), ok = u >= o.u0 - 1e-6 && u <= o.u1 + 1e-6 && v >= o.lo(u) - 1e-6 && v <= o.hi(u) + 1e-6; if (ok && s === null) s = t; if (s !== null && (!ok || i === k)) { const e = ok ? t : (i - 1) / k; if (!best || e - s > best[1] - best[0]) best = [s, e]; s = null; } } if (!best || best[1] - best[0] < .02) return null; return best.map(t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }

// ---------- curves used for roof sections and falls ----------
export const curveAt = (P, x) => { if (x <= P[0][0]) { const [a, b] = P; return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0] || 1); } for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } const n = P.length, a = P[n - 2], b = P[n - 1]; return b[1] + (x - b[0]) * (b[1] - a[1]) / (b[0] - a[0] || 1); };

// ---------- roofs over plans ----------
// fall roofs: every plan edge may push a surface inward (w>0) or stay vertical (w=0). f maps distance to height.
export function fallRoof(plan, w, f, over, thick) {
  const n = plan.length, wt = i => typeof w === 'function' ? w(i) : Array.isArray(w) ? w[i % w.length] : w, ov = i => typeof over === 'function' ? over(i, wt(i)) : over;
  const E = plan.map((p, i) => { const N = outN(p, plan[(i + 1) % n]); return { N, k: N[0] * p[0] + N[1] * p[1], w: wt(i), t: [-N[1], N[0]] }; }); const A = E.map((e, i) => [e, i]).filter(([e]) => e.w > .001);
  const D = (x, z) => { let d = 1e9; for (const [e] of A) d = Math.min(d, (e.k - e.N[0] * x - e.N[1] * z) * e.w); return d; }, H = (x, z) => curveAt(f, D(x, z)); const out = offset(plan, ov); const lev = f.slice(1).map(p => p[0]);
  const facets = []; for (const [e] of A) { let P = out; for (const [g] of A) { if (g === e) continue; const a = -e.N[0] * e.w + g.N[0] * g.w, b = -e.N[1] * e.w + g.N[1] * g.w, c = g.k * g.w - e.k * e.w; P = clip(P, a, b, c); if (P.length < 3) break; } if (P.length < 3) continue; let R = P; const cut = [...lev.filter(l => l < 1e8)]; let prev = P; for (const l of cut) { const nx = e.N[0] * e.w, nz = e.N[1] * e.w, c = e.k * e.w - l; const lo = clip(prev, -nx, -nz, -c), hi = clip(prev, nx, nz, c); if (lo.length > 2 && Math.abs(area(lo)) > 1e-4) facets.push({ P: lo, e }); prev = hi; if (prev.length < 3) break; } if (prev.length > 2 && Math.abs(area(prev)) > 1e-4) facets.push({ P: prev, e }); }
  return { out, H, facets, thick, uv: (e) => (x, z) => { const d = (e.k - e.N[0] * x - e.N[1] * z); return [e.t[0] * x + e.t[1] * z, d * hyp(1, slopeAt(f, d * e.w) * e.w)]; } };
}
const slopeAt = (f, d) => { for (let i = 1; i < f.length; i++) if (d <= f[i][0]) return (f[i][1] - f[i - 1][1]) / (f[i][0] - f[i - 1][0] || 1); return 0; };
// section roofs: a height curve g across an axis, optionally varying along it
export function sectionRoof(plan, ang, g, over, thick, along = () => 1, lift = () => 0, smoothG = false) {
  const c = Math.cos(ang), s = Math.sin(ang), tx = [c, s], ax = [-s, c]; let lo = 1e9, hi = -1e9, a0 = 1e9, a1 = -1e9; for (const p of plan) { const t = p[0] * c + p[1] * s, a = -p[0] * s + p[1] * c; lo = Math.min(lo, t); hi = Math.max(hi, t); a0 = Math.min(a0, a); a1 = Math.max(a1, a); } const mid = (lo + hi) / 2, hw = (hi - lo) / 2, am = (a0 + a1) / 2, ah = (a1 - a0) / 2 || 1;
  const H = (x, z) => { const t = (x * c + z * s - mid) / hw, a = (-x * s + z * c - am) / ah; return curveAt(g, t) * along(a, t) + lift(a, t); }; const out = offset(plan, typeof over === 'function' ? i => { const N = outN(plan[i], plan[(i + 1) % plan.length]); return over(i, Math.abs(N[0] * c + N[1] * s)); } : over); const facets = []; let prev = out;
  const len = [0]; for (let i = 1; i < g.length; i++) len.push(len[i - 1] + hyp((g[i][0] - g[i - 1][0]) * hw, g[i][1] - g[i - 1][1]));
  for (let i = 1; i < g.length; i++) { if (i === g.length - 1) { if (prev.length > 2) facets.push({ P: prev, k: i }); break; } const k = mid + g[i][0] * hw; const a = clip(prev, c, s, k); prev = clip(prev, -c, -s, -k); if (a.length > 2 && Math.abs(area(a)) > 1e-4) facets.push({ P: a, k: i }); if (prev.length < 3) break; }
  return { out, H, facets, thick, smoothG, uv: f => (x, z) => { const t = (x * c + z * s - mid) / hw; return [-x * s + z * c, curveAt(g.map((q, i) => [q[0], len[i]]), t)]; }, sec: true };
}
export function putRoof(M, R, y, m, { under, edge, cell = 1.3, skip } = {}) {
  const { out, H, thick, facets } = R, e = .02; const oe = out.map((p, i) => [p, out[(i + 1) % out.length]]);
  for (const F of facets) {
    const c = F.P.reduce((a, p) => [a[0] + p[0] / F.P.length, a[1] + p[1] / F.P.length], [0, 0]);
    const grad = (x, z) => { const X = R.smoothG ? x : lerp(x, c[0], .04), Z = R.smoothG ? z : lerp(z, c[1], .04), h = H(X, Z); let gx = (H(X + e, Z) - H(X - e, Z)) / (2 * e), gz = (H(X, Z + e) - H(X, Z - e)) / (2 * e); return norm([-gx, 1, -gz]); };
    const uv = R.uv(F.e || F); M.fill(F.P, (x, z) => y + H(x, z), m, { cell, N: grad, uv }); M.fill(F.P, (x, z) => y + H(x, z) - thick, under ?? m, { up: -1, cell: 2, N: (x, z) => mul(grad(x, z), -1), uv });
    const n = F.P.length; for (let i = 0; i < n; i++) { const a = F.P[i], b = F.P[(i + 1) % n], q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const [p, r] of oe) { const N = outN(p, r), k = N[0] * p[0] + N[1] * p[1]; if (Math.abs(N[0] * a[0] + N[1] * a[1] - k) < 2e-3 && Math.abs(N[0] * b[0] + N[1] * b[1] - k) < 2e-3) { const S = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 1.2)); for (let s = 0; s < S; s++) { const A = [lerp(a[0], b[0], s / S), lerp(a[1], b[1], s / S)], B = [lerp(a[0], b[0], (s + 1) / S), lerp(a[1], b[1], (s + 1) / S)], ha = y + H(...A), hb = y + H(...B); M.face([A[0], ha - thick, A[1]], [B[0], hb - thick, B[1]], [B[0], hb, B[1]], [A[0], ha, A[1]], edge ?? m, 0, [N[0], 0, N[1]]); } break; } } }
  }
}

// kinks of a height function along a wall, found exactly for straight pieces
export function kinks(f, L) { const n = Math.max(6, Math.ceil(L / .35)), y = Array.from({ length: n + 1 }, (_, i) => f(L * i / n)), o = []; for (let i = 1; i < n - 1; i++) { const a = y[i] - y[i - 1], b = y[i + 2] - y[i + 1], m = y[i + 1] - y[i]; if (Math.abs(a - b) > 1e-4 && (Math.abs(m - a) > 1e-4 || Math.abs(m - b) > 1e-4)) { const t = (y[i + 1] - y[i] - b) / (a - b); if (t > -.01 && t < 1.01) o.push(L * (i + clamp(t)) / n); } } return o; }

// ---------- swept volumes: one section drawn along any path ----------
export function pathFrames(P, closed) { const n = P.length, N = []; for (let i = 0; i < n; i++) { const a = closed ? P[(i + n - 1) % n] : P[Math.max(0, i - 1)], b = P[i], c = closed ? P[(i + 1) % n] : P[Math.min(n - 1, i + 1)]; const p = i || closed ? outN(a, b) : outN(b, c), q = i < n - 1 || closed ? outN(b, c) : p; let x = p[0] + q[0], z = p[1] + q[1]; const l = hyp(x, z) || 1; x /= l; z /= l; const k = 1 / Math.max(.45, x * p[0] + z * p[1]); N.push([x * k, z * k]); } return N; }
export function sweepPlan(P, w, closed) { const N = pathFrames(P, closed), n = P.length, W = i => typeof w === 'function' ? w(n > 1 ? i / (closed ? n : n - 1) : 0) / 2 : w / 2; const R = P.map((p, i) => [p[0] + N[i][0] * W(i), p[1] + N[i][1] * W(i)]), L = P.map((p, i) => [p[0] - N[i][0] * W(i), p[1] - N[i][1] * W(i)]); return { N, W, R, L }; }
export class Sweep {
  // P path, w width(t), sec section [[c,z],...] left to right with c in -1..1 of half width, hw(t) wall height at c, rise(t) scale of section, y0
  constructor(o) { Object.assign(this, { closed: false, rise: () => 1, wallH: () => 3, over: .4, endOver: .4, thick: .2, y0: 0, lift: () => 0 }, o); const { P, closed } = this; this.f = sweepPlan(P, this.w, closed); this.n = P.length; const cum = [0]; for (let i = 1; i < P.length + (closed ? 1 : 0); i++) cum.push(cum[i - 1] + hyp(P[i % P.length][0] - P[i - 1][0], P[i % P.length][1] - P[i - 1][1])); this.cum = cum; this.L = cum[cum.length - 1]; }
  pt(i, c, z) { const n = this.n, p = this.P[i % n], N = this.f.N[i % n], W = this.f.W(i % n); return [p[0] + N[0] * W * c, z, p[1] + N[1] * W * c]; }
  t(i) { return i / (this.closed ? this.n : this.n - 1); }
  Y(i, c, z) { const t = this.t(i % this.n); return this.y0 + this.wallH(t, c) + z * this.rise(t) + this.lift(t); }
  locate(x, z) { if (this._x === x && this._z === z && this._lp === this.P) return this._lo; let bd = 1e18, bi = 0, bt = 0, br = 0; const n = this.n, m = this.closed ? n : n - 1, P = this.P; for (let i = 0; i < m; i++) { const a = P[i], c = P[(i + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], raw = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), t = raw < 0 ? 0 : raw > 1 ? 1 : raw, ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = ex * ex + ez * ez; if (d < bd - 1e-10) { bd = d; bi = i; bt = t; br = raw; } } const a = P[bi], c = P[(bi + 1) % n], N = outN(a, c), px = a[0] + (c[0] - a[0]) * bt, pz = a[1] + (c[1] - a[1]) * bt; this._x = x; this._z = z; this._lp = P; return this._lo = [Math.sqrt(bd), bi + bt, ((x - px) * N[0] + (z - pz) * N[1]) / lerp(this.f.W(bi), this.f.W((bi + 1) % n), bt), br]; }
  height(x, z) { const [, i, c, raw] = this.locate(x, z); if (Math.abs(c) > 1 || (!this.closed && ((i <= 0 && raw < -.001) || (i >= this.n - 1 && raw > 1.001)))) return -1e9; const k = Math.floor(i), t = i - k; return lerp(this.Y(k, c, curveAt(this.mono, c)), this.Y(Math.min(k + 1, this.closed ? k + 1 : this.n - 1), c, curveAt(this.mono, c)), t); }
  get mono() { if (this._m) return this._m; if (this.tube) { const S = this.sec, n = S.length, lo = Math.min(...S.map(p => p[0])), hi = Math.max(...S.map(p => p[0])), o = []; for (let k = 0; k <= 48; k++) { const x = lo + (hi - lo) * (.0005 + .999 * k / 48); let y = -9; for (let i = 0; i < n; i++) { const a = S[i], b = S[(i + 1) % n]; if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue; y = Math.max(y, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } if (y > -9) o.push([x, y]); } return this._m = o; } const o = []; for (const p of this.sec) if (!o.length || p[0] > o[o.length - 1][0] + 1e-4) o.push([p[0], p[1]]); else if (Math.abs(p[0] - o[o.length - 1][0]) < 1e-3) o[o.length - 1][1] = Math.max(p[1], o[o.length - 1][1]); return this._m = o.length > 1 ? o : [[-1, 0], [1, 0]]; }
  // roof surface as skins, one between each pair of creases
  skins() {
    const S = this.sec, out = [], cr = [0]; for (let k = 1; k < S.length - 1; k++) if (S[k][2]) cr.push(k); cr.push(S.length - 1); const W0 = this.f.W(0) || 1; const m = this.closed ? this.n + 1 : this.n;
    for (let q = 0; q < cr.length - 1; q++) { const ks = S.slice(cr[q], cr[q + 1] + 1), cl = [0]; for (let k = 1; k < ks.length; k++) cl.push(cl[k - 1] + hyp((ks[k][0] - ks[k - 1][0]) * W0, (ks[k][1] - ks[k - 1][1]) * this.rise(.5)));
      const V = cl[cl.length - 1], cum = this.cum, fi = u => { u = clamp(u, 0, this.L); let i = 0; while (i < cum.length - 2 && cum[i + 1] <= u) i++; return [i, (u - cum[i]) / (cum[i + 1] - cum[i])]; }, fv = v => { v = clamp(v, 0, V); let k = 0; while (k < cl.length - 2 && cl[k + 1] <= v) k++; return [k, (v - cl[k]) / (cl[k + 1] - cl[k] || 1)]; };
      const G = (i, k) => { const s = ks[k]; return this.pt(i, s[0], this.Y(i, s[0], s[1])); }, Sf = (u, v) => { const [i, a] = fi(u), [k, b] = fv(v); return mix3(mix3(G(i, k), G(i + 1, k), a), mix3(G(i, k + 1), G(i + 1, k + 1), a), b); };
      const cN = ks.map((s, k) => { const a = ks[Math.max(0, k - 1)], b = ks[Math.min(ks.length - 1, k + 1)]; return norm([-(b[1] - a[1]), b[0] - a[0], 0]); });
      const Nf = (u, v) => { const [i, a] = fi(u), [k, b] = fv(v); const n = this.n, q0 = this.P[i % n], q1 = this.P[(i + 1) % n], T = norm([q1[0] - q0[0], 0, q1[1] - q0[1]]); const e = .03, r = this.rise(this.t(i % n)), W = this.f.W(i % n) || 1; const cn = mix3(cN[k], cN[k + 1], b), NN = mix3([...this.f.N[i % n], 0], [...this.f.N[(i + 1) % n], 0], this.kinked ? 0 : a); const h = norm([NN[0], 0, NN[1]]); let nx = cn[0] * r, ny = cn[1] * W; const l = hyp(nx, ny) || 1; nx /= l; ny /= l; let Nn = [h[0] * nx, ny, h[2] * nx]; if (!this.flatAlong) { const p = Sf(clamp(u - e, 0, this.L), v), g = Sf(clamp(u + e, 0, this.L), v), d = sub(g, p), ll = Math.hypot(...d) || 1, tu = mul(d, 1 / ll); Nn = norm(sub(Nn, mul(tu, dot(Nn, tu)))); } return Nn; };
      out.push({ L: this.L, V, S: Sf, N: Nf, br: cum.slice(1, -1), vbr: cl.slice(1, -1), curved: cum.length > 2, k0: cr[q], k1: cr[q + 1], up: Nf(this.L / 2, V / 2)[1], cl }); }
    return out;
  }
  // flat end faces
  ends() { if (this.closed) return []; return [0, this.n - 1].map((i, e) => { const a = this.pt(i, -1, 0), b = this.pt(i, 1, 0), s = e ? [b, a] : [a, b], Lh = hyp(a[0] - b[0], a[2] - b[2]), q = this.P[i], r = this.P[e ? i - 1 : 1], dir = norm([q[0] - r[0], 0, q[1] - r[1]]); let A = s[0], B = s[1]; if (cross(sub(B, A), [0, 1, 0]).reduce((t, x, k) => t + x * dir[k], 0) < 0) [A, B] = [B, A]; const ca = A === a ? -1 : 1; return { L: Lh, S: (u, v) => { const t = u / Lh; return [lerp(A[0], B[0], t), v, lerp(A[2], B[2], t)]; }, N: () => dir, dir: [dir[0], dir[2]], br: [], curved: false, end: true, c: u => ca * (1 - 2 * u / Lh), i, top: u => { const c = ca * (1 - 2 * u / Lh); return this.Y(i, c, curveAt(this.mono, c)); } }; }); }
}
