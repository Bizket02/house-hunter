// mega.js: the truly enormous houses. Each is laid out around one great hall that rises through the whole building with a staircase made for it,
// and everything else, wings, courts, pavilions, long galleries, is sized to match. Any style can be built this large, and no two share a plan.
import { Math } from './math.js';
import { Block } from './forms.js';
import { roofOn } from './forms.js';
import { clamp, lerp, hyp, rect, xf, ngon, blobPlan, area, bbox, centroid, inPoly, ccw, RNG, hash } from './core.js';

// name | how often | square metres (true to life; built three times as large) | floors | where | leanings | manners | extras
const T = `
mega mansion|2|520 900|2 3|garden hills lake coast meadow|lux 1 orn .5 glass .4|Palladian,Georgian,French mansard,Tudor,Colonial,Greek Revival,Arts and Crafts,Regency|formal
palatial estate|1.6|620 980|2 3|garden lake hills|lux 1 orn .9 sym .95 heavy .8 era .2|Baroque,Palladian,French mansard,Regency|formal
modern mega mansion|2|520 960|1 3|cliff coast hills desert garden|lux 1 era .88 orn .02 glass .85 sym .2|Bauhaus,mid-century,Brazilian modern,Brutalist,Streamline|modern pool
Mediterranean mega villa|1.6|520 940|2 3|coast hills garden dry|lux 1 era .2 heavy .8 orn .5|Tuscan,Spanish colonial,Provençal,Venetian,Andalusian|pool
great Tudor house|1|480 860|2 3|forest garden meadow hills|lux 1 era .1 orn .7 heavy .8|Tudor,half-timbered,Arts and Crafts|formal
Gothic great house|1|460 880|2 3|hills forest cliff lake|lux .95 era .2 orn .95 heavy .8 sym .3|Victorian Gothic,Scottish baronial,Transylvanian|
grand château estate|1.2|600 960|2 3|garden lake hills|lux 1 era .18 orn .9 sym .9|French mansard,Baroque|formal
alpine mega chalet|1.1|460 840|2 3|snow hills forest lake|lux .95 rust .4 heavy .6 glass .5|Alpine,Norwegian log,Himalayan|
desert mega mansion|1.1|500 900|1 2|desert dry|lux 1 era .7 heavy .85 glass .5 orn .1|Pueblo,Moorish,mid-century,Sahelian mud|flat pool
oceanfront mega mansion|1.2|520 940|2 3|coast cliff tropics|lux 1 glass .75 heavy .3|Caribbean,Colonial,Brazilian modern,Queenslander,Bauhaus|pool
Moorish palace estate|.8|500 900|1 2|dry garden desert coast|lux 1 era .15 orn 1 heavy .9|Moorish,Andalusian,Persian,Ottoman|pool
Art Deco mega mansion|.8|480 860|2 3|garden coast hills|lux 1 era .5 orn .7 curv .4|Art Deco,Streamline|pool
glass mega mansion|.9|480 860|1 3|forest cliff lake hills|lux 1 era .92 glass 1 orn .0|Bauhaus,mid-century|modern pool
tropical mega estate|1|480 900|1 2|tropics coast lake|lux 1 glass .6 heavy .3 orn .4|Balinese,Thai,Polynesian,Kerala,Brazilian modern|pool
Japanese great estate|.8|460 840|1 2|garden lake forest hills|lux 1 era .3 heavy .3 orn .3|Japanese timber,Korean hanok,Chinese courtyard|
great ranch estate|1|500 900|1 2|meadow dry hills desert|lux .95 rust .4 heavy .6|ranch,Craftsman,Prairie,Spanish colonial|pool
brutalist mega mansion|.8|480 880|1 3|hills cliff desert forest|lux 1 era .82 heavy 1 orn .0 glass .5|Brutalist|modern pool
Victorian mega mansion|1|460 820|2 3|garden street2 hills|lux 1 era .28 orn 1 sym .2|Queen Anne,Victorian Gothic|
great colonial estate|1|520 900|2 2|garden meadow lake|lux 1 era .25 sym .95 orn .5|Colonial,Greek Revival,Georgian,Cape Dutch|formal
futurist mega mansion|.9|500 900|2 3|cliff coast desert hills|lux 1 era .97 curv .8 glass .8 orn .05|Streamline,Bauhaus|modern pool
great Craftsman lodge|.9|460 840|2 3|forest lake hills snow|lux .9 era .4 rust .4 heavy .7 orn .4|Craftsman,Prairie,Arts and Crafts|
Indian palace estate|.7|520 900|2 3|dry garden lake|lux 1 era .15 orn 1 heavy .8|Rajasthani,Kerala,Persian|formal pool
Russian grand estate|.6|480 860|2 2|snow garden forest lake|lux 1 era .2 orn .9 sym .8|Russian izba,Baroque,Palladian|formal
Nordic mega house|.8|460 840|1 2|lake snow forest coast|lux .95 era .75 glass .7 orn .05|Danish brick,Swedish red,mid-century|modern
`;
export const MEGA_KINDS = T.trim().split('\n').map(l => { const [n, w, a, fl, sites, t, man, x] = l.split('|'), L = t.split(' '), tt = {}; for (let i = 0; i < L.length; i += 2) tt[L[i]] = +L[i + 1]; const has = k => x.split(' ').includes(k) ? 1 : 0; return { n, w: +w * .55, a: a.split(' ').map(Number), fl: fl.split(' ').map(Number), t: tt, forms: { mega: 1 }, only: 1, sites, manners: man.split(','), keepManners: 1, mega: 1, keepSite: 1, cat: 'grand', fam: 'mega', fh: 4.15, formal: has('formal'), modern: has('modern'), flat: has('modern') || has('flat'), pool: has('pool') ? .95 : .5 }; });

// ---------- the plan of the whole house, in units of half a hall ----------
// each part: [x0, x1, z0, z1, floors below the top (0 = full height), kind of end]; +z is the front. s: also mirrored to the other side
const PLANS = {
  // balanced houses
  H: r => [[1, r.f(2.8, 3.6), -.85, .75, 1, 0, 1], ['+', r.f(1.2, 1.6), -r.f(1, 1.5), r.f(1.1, 1.8), 0, 1, 1]],
  U: r => [[1, r.f(2.2, 2.8), -.9, .6, 0, 0, 1], ['+', r.f(1.2, 1.5), -1, r.f(2.2, 3.2), 1, 1, 1]],
  E: r => [[1, r.f(2.6, 3.2), -.8, .7, 1, 0, 1], ['+', r.f(1.1, 1.4), -1, r.f(1.2, 1.9), 0, 1, 1], [-r.f(1, 1.4), 0, -r.f(2.6, 3.4), -1, 1, 1, 2]],
  T: r => [[1, r.f(2.9, 3.8), -.8, .8, 1, 1, 1], [-r.f(1.1, 1.5), 0, -r.f(3.2, 4.4), -1, 0, 1, 2]],
  cross: r => [[1, r.f(2.6, 3.3), -.9, .9, 0, 1, 1], [-.95, 0, -r.f(2.9, 3.8), -1, 0, 1, 2]],
  court: r => { const w = r.f(2.9, 3.6), d = r.f(3.4, 4.4); return [[1, w, -.7, .9, 0, 0, 1], [w - r.f(1.1, 1.4), w, -d, -.7, 1, 0, 1], [-w, 0, -d - r.f(1.1, 1.4), -d, 0, 0, 2]]; },
  long: r => [[1, r.f(2, 2.3), -.8, .8, 1, 0, 1], ['+', r.f(1.2, 1.5), -1, 1.05, 0, 0, 1], ['+', r.f(.9, 1.1), -.8, .8, 1, 1, 1]],
  pavilions: r => [[1, r.f(1.6, 1.9), -.5, .4, 1, 0, 1], ['+', r.f(1.5, 1.8), -1.05, 1.05, 0, 1, 1], ['+', r.f(1.1, 1.3), -.8, 1.3, 1, 1, 1]],
  // free ones
  pinwheel: r => [[1, r.f(3.2, 4.4), -.95, r.f(.1, .4), 0, 1, 0], [-r.f(3.2, 4.4), -1, -r.f(0, .3), 1.05, 1, 1, 0], [-r.f(.2, .5), 1.1, -r.f(3, 4.2), -1, 1, 1, 0]],
  slip: r => [[-r.f(3.8, 5), -1, -1, r.f(.1, .5), 0, 1, 0], [1, r.f(2.8, 3.6), -r.f(.2, .5), 1.2, 1, 0, 0], ['+', r.f(1.3, 1.6), -.5, r.f(2.6, 3.8), 0, 1, 0]],
  L: r => [[1, r.f(3.6, 4.8), -.9, .8, 0, 0, 0], ['+', r.f(1.3, 1.7), -.9, r.f(2.8, 4), 1, 1, 0], [-r.f(2.6, 3.2), -1, -.7, .7, 1, 1, 0]],
  steps: r => [[1, r.f(2.7, 3.3), -1.25, .55, 0, 0, 0], ['+', r.f(1.7, 2.3), -1.9, -.1, 1, 1, 0], [-r.f(2.7, 3.4), -1, -.4, 1.35, 1, 1, 0]],
  Z: r => [[1, r.f(2.7, 3.5), -1, .6, 1, 0, 0], ['+', r.f(1.4, 1.7), -1, r.f(1.9, 2.8), 0, 1, 0], [-r.f(2.7, 3.5), -1, -.6, 1, 1, 0, 0], ['-', r.f(1.4, 1.7), -r.f(1.9, 2.8), 1, 0, 1, 0]],
  rear: r => [[-r.f(2.4, 3.2), 0, -r.f(2.4, 3), -1, 0, 1, 2], [1, r.f(2.3, 2.9), -1, .5, 1, 1, 1]],
};
export function mega(r, t, S) {
  const G = S.G, sym = t.sym > .55 || G.t.sym > .55, keys = sym ? { H: 1.4, U: 1.2, E: 1.2, T: 1, cross: .9, court: 1, long: 1, pavilions: .9, rear: .6 } : { pinwheel: 1.3, slip: 1.3, L: 1.2, steps: 1.2, Z: 1.2, T: .8, court: .8, rear: .9, U: .5, H: .4 };
  const k = S.cat(keys), hs = r.f(.86, 1.12); let P = []; const E = {}; for (const [a, b, z0, z1, dn, end, m] of PLANS[k](r)) { let x0 = a, x1 = b; if (a === '+') { x0 = E['+']; x1 = x0 + b; } else if (a === '-') { x1 = E['-']; x0 = x1 - b; } if (m === 2) { x0 = -Math.abs(a === '+' ? b : a); x1 = -x0; } if (x1 > 0 && m !== 2) E['+'] = x1; if (x0 < 0 && m !== 2 && m !== 1) E['-'] = x0; P.push([x0, x1, z0, z1, dn, end]); if (m === 1) P.push([-x1, -x0, z0, z1, dn, end]); }
  const fl = S.fl > 2 && S.area < 2300 ? 2 : S.fl, floors = dn => Math.max(1, fl - (dn && fl > 1 ? 1 : 0)); let sum = 4 * hs * fl; for (const p of P) sum += (p[1] - p[0]) * (p[3] - p[2]) * floors(p[4]); let u = Math.sqrt(S.area / sum); const W = Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[0])), D = Math.max(1, ...P.map(p => p[3])) - Math.min(-1, ...P.map(p => p[2])); u = clamp(Math.max(u, 7.3), 6.2, Math.min(10.5, 73 / W, 62 / D));
  const vols = [], add = (p, f, o) => { const v = new Block({ plan: ccw(p), y0: S.y0, h: f * S.fh * (o.k || 1), fl: f, role: o.role, hall: o.hall, mega: 1, glass: o.glass ?? null, roof: roofOn(r, G, p, o.roof || {}) }); vols.push(v); return v; };
  const w = 2 * u, d = 2 * u * hs, oct = r.c(.16) && t.era < .7, hall = oct ? ngon(8, w * 1.08, d * 1.08, 0) : rect(w, d), gab = r.c(.4); add(hall, Math.max(2, fl), { role: 'main', hall: 1, k: r.f(1.02, 1.1), glass: clamp(t.glass + .15), roof: { hip: gab ? 0 : 1, axis: gab ? Math.PI / 2 : 0, pitch: Math.min(G.pitch, r.f(.4, .8)) } });
  // the depth of the middle can differ from its width, so what stands against its front and back moves with it
  const zz = z => Math.abs(z + 1) < .001 ? -hs : z; for (const [x0, x1, z0, z1, dn, end] of P) { const a = [x0 * u, x1 * u], b = [zz(z0) * u, zz(z1) * u], pl = rect(a[1] - a[0], b[1] - b[0]).map(p => [p[0] + (a[0] + a[1]) / 2, p[1] + (b[0] + b[1]) / 2]), deep = b[1] - b[0] > a[1] - a[0]; add(pl, floors(dn), { role: 'wing', roof: { hip: end && r.c(.45) ? 0 : 1, axis: deep ? Math.PI / 2 : 0 } }); }
  // towers and turrets on the outer corners of houses that like them
  if (r.c(t.orn * .55 * (t.era < .55))) { const ends = P.filter(p => p[5]).slice(0, 4), R = r.f(2.8, 4.4), ro = r.c(.6), n = r.i(6, 8), rf = r.f(1.1, 2), h = (Math.max(2, fl)) * S.fh * r.f(1.1, 1.35); for (const p of ends) { const s = p[1] + p[0] >= 0 ? 1 : -1, x = (s > 0 ? p[1] : p[0]) * u - s * R * .1, z = p[3] * u - R * .1, q = xf(ro ? blobPlan(R, R, { seg: 28 }) : ngon(n, R * 1.05), x, z), v = add(q, Math.round(h / S.fh), { role: 'tower' }); v.h = h; v.roof = roofOn(r, G, q, { mode: 'fall', hip: 1, pitch: Math.max(.9, G.pitch) * rf }); } }
  return { vols, formal: sym && t.era < .6, mega: k, modern: t.era > .55 ? 1 : 0, view: k === 'court' ? 'high' : undefined };
}

// ---------- the great hall: open from floor to roof, galleries all round, and one of several monumental stairs ----------
export function hallSpace({ P, Z, stairs, H, polySub, doorsOut }) {
  const out = [], lo = Z.find(z => z.v.hall && !z.dead && !z.i), up = Z.filter(z => z.v.hall && !z.dead && z.i).sort((a, b) => a.i - b.i); if (!lo || !up.length) return out; const hi = up[0], r = RNG(hash(P.seed + 'hall')), pts = lo.pieces.flat(), cx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, cz = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2;
  // which way people come in
  let n = [0, -1], bd = 1e9; for (const d of doorsOut) if (Math.abs(d[1] - lo.y) < .9) { const x = d[0] - cx, z = d[2] - cz, l = hyp(x, z); if (l < bd) { bd = l; n = Math.abs(x) > Math.abs(z) ? [-Math.sign(x), 0] : [0, -Math.sign(z)]; } }
  const v_ = [-n[1], n[0]], ext = (e, L) => { const q = L.map(p => (p[0] - cx) * e[0] + (p[1] - cz) * e[1]); return (Math.max(...q) - Math.min(...q)) / 2; }, hp = hi.pieces.flat(), Du = Math.min(ext(n, pts), ext(n, hp)), Wv = Math.min(ext(v_, pts), ext(v_, hp)), at = (u, v) => [cx + n[0] * u + v_[0] * v, cz + n[1] * u + v_[1] * v];
  const g = clamp(Wv * r.f(.3, .38), 2.2, 3.6), gr = clamp(Du * r.f(.28, .36), 2.2, 3.4), gf = clamp(Du * r.f(.24, .34), 2, 3), vu0 = -Du + gf, vu1 = Du - gr, vv = Wv - g; if (vu1 - vu0 < 5 || vv < 2.8) return out;
  const p = ccw([at(vu0, -vv), at(vu1, -vv), at(vu1, vv), at(vu0, vv)]), rr = [Math.min(...p.map(q => lo.uv(...q)[0])), Math.max(...p.map(q => lo.uv(...q)[0])), Math.min(...p.map(q => lo.uv(...q)[1])), Math.max(...p.map(q => lo.uv(...q)[1]))], H2 = hi.y - lo.y, a = Math.atan2(n[1], n[0]), N = Math.round(H2 / .172), gaps = [], made = [];
  const mk = (o) => { const L = o.l, c = at(o.u, o.v || 0), ca = Math.cos(o.a ?? a), sa = Math.sin(o.a ?? a); const s = { arc: undefined, stack: undefined, dir: 1, x: c[0], z: c[1], a: o.a ?? a, w: o.w, l: L, n: o.n, lo, hi, y0: lo.y, y1: hi.y, sc: 99, grand: 1, kind: o.kind, g: o.g, p: (u, v) => [c[0] + ca * u - sa * v, c[1] + sa * u + ca * v], V: p }; made.push(s); return s; };
  const how = r.w({ imperial: 3, single: 1.3, twin: 1.6 }), mkImperial = () => { const cw = clamp(Wv * r.f(.34, .46), 2.4, 4.6), sd = clamp(cw * r.f(.5, .7), 1.6, 2.4), run = vv - cw / 2, n2 = clamp(Math.floor(run / r.f(.29, .33)), 7, N - 9), n1 = N - n2, l = sd + n1 * .3; if (run < 2 || run / n2 > .55 || vu1 - l < -Du + 3) return false; mk({ kind: 'imperial', u: vu1 - l / 2, l, w: vv * 2, n: N, g: [n1, cw, sd] }); for (const s of [-1, 1]) gaps.push([at(vu1 - sd / 2, s * vv), sd - .1]); return true; }, mkSingle = () => { const w = clamp(Wv * r.f(.36, .5), 2.4, 5), l = N * .29; if (vu1 - l < -Du + 3) return false; mk({ kind: 'line', u: vu1 - l / 2, l, w, n: N }); gaps.push([at(vu1, 0), w]); return true; }, mkTwin = () => { const w = clamp(Wv * .24, 1.5, 2.4), l = N * .29, o = vv - w / 2 - .02; if (vu1 - l < -Du + 2.6) return false; for (const s of [-1, 1]) { mk({ kind: 'line', u: vu1 - l / 2, v: s * o, l, w, n: N }); gaps.push([at(vu1, s * o), w]); } return true; };
  const tryAll = { imperial: [mkImperial, mkTwin, mkSingle], single: [mkSingle, mkImperial, mkTwin], twin: [mkTwin, mkImperial, mkSingle] }[how]; let ok = false; for (const f of tryAll) { made.length = gaps.length = 0; if (ok = f()) break; } if (!ok) { made.length = gaps.length = 0; }
  stairs.push(...made); let l = lo; for (const h of up) { h.holes = [...(h.holes || []), p]; h.pieces = polySub(h.pieces, p); out.push({ lo: l, hi: h, p, r: rr, ty: 'hall', b: bbox(p), gaps: h === hi ? gaps : [], hall: 1, n, at, dims: [vu0, vu1, vv, Du, Wv] }); l = h; } return out;
}
