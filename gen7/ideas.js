// ideas.js: what a sculpted home is. Picks a subject, builds it from open rules, treats it, holds it up, and finishes it in a material.
import { REALMS } from './worlds.js';
import { Math } from './math.js';
import { TAU, RNG, hash, clamp, lerp, hyp } from './core.js';
import { hsl, WALL, ROOF, stoneCol, woodCol, plasterCol, paintCol, metalCol, tint } from './style.js';
import { Body, F, noise3 } from './sculpt.js';
import { NATURE } from './nature.js';
import { BEINGS } from './beings.js';
import { THINGS } from './things.js';
import { WORKS } from './works.js';
import { PURE } from './pure.js';
import { PURE2 } from './pure2.js';
import { build } from './parts.js';
import { NATURE2, BEINGS2 } from './atlas1.js';
import { THINGS2 } from './atlas2.js';
import { WORKS2 } from './atlas3.js';
import { mix } from './mix.js';

// ---------- finishes: made for the subject, never picked from a fixed set ----------
export function finishes(r, G, t) {
  const A = o => G.M.add(o), two = (c, k) => ({ a: c, b: tint(c, k) }); const q = {
    add: A, G, t,
    rock: (c = stoneCol(r)) => A({ p: 32, ...two(c, r.f(.45, .8)), r: .95, s: [r.f(.5, 1.6), r.f(.2, 1.4)], k: r.f(.6, 1.3), v: r.f(.2, .5), w: .5 }),
    bark: (c = hsl(r.f(.05, .1), r.f(.15, .4), r.f(.22, .42))) => A({ p: 33, ...two(c, .4), r: .97, s: [r.f(.12, .3), 1], k: 1.2, v: .4, w: .3 }),
    hide: (c, b) => A({ p: 34, a: c, b: b || tint(c, .55), r: r.f(.55, .9), s: [r.f(.5, 1.4), 1], k: r.f(.4, 1), v: .25, w: .1 }),
    ice: () => A({ p: 35, a: hsl(r.f(.5, .57), r.f(.25, .5), r.f(.78, .9)), b: hsl(r.f(.52, .58), .55, r.f(.42, .6)), r: .18, s: [r.f(1, 3), 1], k: .6, v: .2, w: 0 }),
    pore: (c = hsl(r.f(.0, .14), r.f(.2, .6), r.f(.55, .8))) => A({ p: 36, ...two(c, .4), r: .95, s: [r.f(.12, .5), 1], k: 1, v: .3, w: .2 }),
    plate: (c = metalCol(r, t)) => A({ p: 37, ...two(c, .6), r: r.f(.35, .6), m: r.f(.3, .75), s: [r.f(.8, 2), r.f(.6, 1.6)], k: .7, v: .12, w: .1 + t.rust * .7 }),
    hull: (c = r.c(.5) ? woodCol(r, t) : paintCol(r, t)) => A({ p: 38, ...two(c, .5), r: .7, s: [r.f(2, 5), r.f(.14, .28)], k: .9, v: .25, w: t.rust * .7 }),
    cloth: (c = hsl(r.f(.06, .13), r.f(.1, .4), r.f(.6, .9))) => A({ p: 39, ...two(c, .7), r: 1, s: [r.f(.8, 1.8), r.f(.8, 2.4)], k: .7, v: .12, w: .2 }),
    gem: (c = hsl(r.n(), r.f(.3, .7), r.f(.35, .75))) => A({ p: 40, ...two(c, .4), r: r.f(.06, .2), m: r.f(.1, .4), s: [r.f(.8, 2.5), 1], k: .4, v: .3, w: 0 }),
    glaze: (c = r.c(.5) ? hsl(r.n(), r.f(.25, .6), r.f(.3, .7)) : hsl(.1, .15, r.f(.82, .93)), b) => A({ p: 41, a: c, b: b || tint(c, r.f(.35, 1.4)), r: r.f(.1, .3), s: [r.f(.5, 2), 1], k: .4, v: .15, w: .05 }),
    stripes: (a, b, w = r.f(.3, 1.2), rough = .6) => A({ p: 42, a, b, r: rough, s: [w, 1], k: .2, v: .05, w: .1 }),
    dots: (a, b, w = r.f(.5, 1.4), rough = .5) => A({ p: 43, a, b, r: rough, s: [w, r.f(.2, .36)], k: .2, v: .05, w: .1 }),
    fur: (c = hsl(r.f(.05, .11), r.f(.2, .55), r.f(.25, .7))) => A({ p: 45, ...two(c, .5), r: 1, s: [1, 1], k: 1, v: .4, w: .1 }),
    moss: () => A({ p: 16, a: hsl(r.f(.2, .3), r.f(.3, .5), r.f(.24, .36)), b: hsl(.14, .35, .36), r: 1, s: [1, 1], k: 1, v: .6, w: 0 }),
    paint: (c = paintCol(r, t), rough = r.f(.25, .7)) => A({ p: 0, ...two(c, .8), r: rough, s: [1, 1], k: .08, v: .05, w: t.rust * .4 }),
    render: (c = plasterCol(r, t)) => A({ p: 0, ...two(c, .9), r: .93, s: [r.f(.6, 2.5), 1], k: r.f(.1, .6), v: .2, w: .3 }),
    steel: (c = metalCol(r, t)) => A({ p: 15, ...two(c, .7), r: r.f(.2, .45), m: r.f(.6, .95), k: .1, v: .05, w: t.rust * .3 }),
    brass: () => A({ p: 15, a: hsl(r.f(.09, .12), r.f(.45, .65), r.f(.42, .56)), b: hsl(.08, .5, .3), r: .28, m: .95, k: .1, v: .05, w: .1 }),
    wood: (c = woodCol(r, t)) => A({ p: 13, ...two(c, .5), r: .7, s: [.14, 1], k: .5, v: .3, w: t.rust * .4 }),
    dark: () => G.m.dark, wall: n => A(WALL[n](r, t)), roof: n => A(ROOF[n](r, t)), col: (h, s, l) => hsl(h, s, l), r,
    skin: (c) => c, any: (c) => { const k = r.pick(['render', 'glaze', 'paint', 'hide', 'plate', 'house', 'house', 'house', 'wood']); return k === 'house' ? 'wall' : q[k](c); },
  }; return q;
}

// ---------- ways of treating any subject ----------
const TREAT = {
  plain: null,
  facet: (r, B) => { const N = r.i(16, 34), P = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996 + r.f(-.4, .4), q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q]; }); const f0 = B.d.bind(B), sup = P.map(n => { let hi = 0; for (let t = 14; t > 0; t -= .15) { let hit = false; if (f0(n[0] * t, n[1] * t + 4, n[2] * t) < 0) { hi = t; break; } } return hi; }); if (sup.some(h => h <= .5)) return; const f = (x, y, z) => { let d = -1e9; for (let i = 0; i < N; i++) { const e = x * P[i][0] + (y - 4) * P[i][1] + z * P[i][2] - sup[i] * .97; if (e > d) d = e; } return d; }; B.keep(f); B.info.adj = 'faceted'; },
  ribbed: (r, B) => { const g = r.f(.5, 1.4), a = r.f(.08, .2); B.warp(f => F.ribs(f, a, g)); B.info.adj = 'ribbed'; },
  sliced: (r, B) => { const g = r.f(.5, 1.1); B.warp(f => F.steps(f, g)); B.info.adj = 'layered'; },
  twisted: (r, B) => { const k = r.f(.05, .12) * r.s(); B.warp(f => F.twist(f, k)); B.tf(p => { const c = Math.cos(k * p[1]), s = Math.sin(k * p[1]); return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c]; }); B.info.adj = 'twisted'; B.info.warped = 1; },
  leaning: (r, B) => { const a = r.f(-.28, .28), b = r.f(-.12, .12); B.warp(f => F.lean(f, a, b)); B.tf(p => [p[0] + a * p[1], p[1], p[2] + b * p[1]]); B.info.adj = 'leaning'; B.info.warped = 1; },
  tall: (r, B) => { const k = r.f(1.2, 1.55); B.size(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); B.info.adj = 'tall'; },
  broad: (r, B) => { const k = r.f(1.2, 1.5); B.size(k, .9, 1); B.info.adj = 'wide'; },
  rippled: (r, B) => { const a = r.f(.15, .4), k = r.f(.6, 1.3), ph = r.f(0, 6); B.warp(f => F.wave(f, a, k, ph)); B.tf(p => [p[0] - a * Math.sin(p[1] * k + ph), p[1], p[2] - a * .7 * Math.cos(p[1] * k * .8 + ph)]); B.info.adj = 'rippled'; B.info.warped = 1; },
  weathered: (r, B) => { const a = r.f(.12, .3), k = r.f(.5, 1.1), s = r.i(1, 999); B.warp(f => F.rough(f, a, k, s)); B.info.adj = 'weathered'; },
  sunk: (r, B) => { B.move(0, -r.f(.8, 2.2), 0); B.info.adj = 'half-buried'; },
  tilted: (r, B) => { B.turn('z', r.f(.1, .28) * r.s()); B.move(0, -.5, 0); B.info.adj = 'tilted'; },
};

// one-line descriptions become subjects like any other
const read = (T, w, still) => Object.fromEntries(T.trim().split('\n').map(l => { const p = l.split('|'), [n, fl, look] = p, text = p.slice(3).join('|'); const f = (r, B, m) => { build(r, B, m, text); const j = r.f(.86, 1.18), h = r.f(.86, 1.2); if (r.c(.7)) B.size(j, h, r.f(.9, 1.15)); B.info.name = n; B.info.look = look; B.info.S = { fl: Math.max(1, +fl + (r.c(.2) ? 1 : 0)) }; if (still) B.info.noraise = 1; B.info.organic = look === 'plates' || look === 'stone' || look === 'wood' ? 0 : 1; B.info.treats = { twisted: .15, sliced: .2, facet: B.info.organic ? .5 : 0, rippled: .15, tilted: .3 }; }; f.w = w; return [n, f]; }));
const FAMILIES = { nature: { ...NATURE, ...read(NATURE2, .5) }, beings: { ...BEINGS, ...read(BEINGS2, .5) }, things: { ...THINGS, ...read(THINGS2, .4) }, works: { ...WORKS, ...read(WORKS2, .55, 1) }, pure: { ...PURE, ...PURE2 }, realms: REALMS };
export const SUBJECTS = Object.entries(FAMILIES).flatMap(([k, o]) => Object.keys(o).map(n => k + ':' + n));

export function conceive(r, c) {
  const { t, G, S, s, kd } = c, m = finishes(r, G, t); const fam = kd.fam || r.w({ nature: 2.4, beings: 1.6, things: 2, works: 2.6, pure: 2.6 }), L = FAMILIES[fam], w = {}; const used = c.used || {}; for (const k in L) w[k] = (L[k].w ?? 1) / (1 + 3 * (used[fam + ':' + k] || 0)); const key = c.only ? c.only : kd.subs ? r.pick(kd.subs.split(' ')).replace(/_/g, ' ') : kd.only_ || fam + ':' + r.w(w), [fa, id] = (c.pinned || key).split(':'); let B, ok = 0; const re = kd.named && new RegExp('^(' + kd.named + ')$'), n0 = G.M.list.length; for (let i = 0; i < (re ? 90 : 1) && !ok; i++) { G.M.list.length = n0; B = new Body(); B.info = { name: id, key: id, S: {} }; B.r = r; if (FAMILIES[fa][id](r, B, m, c) !== false && (!re || re.test(B.info.name))) ok = 1; } if (!ok) return null;
  { const f = B.info; f.fam = fa; f.id = id; f.form = fa + '/' + id; } const mixR = r.fork ? r.fork('mix') : r; if (!kd.subs && (c.mix || mixR.c(.3) && !c.only)) { // a second idea, chosen from everything it knows
    const mk = (same, again) => { const w2 = mixR.w({ nature: 2.4, beings: 1.8, things: 2.4, works: 2.4, pure: .9 }), L2 = FAMILIES[w2], id2 = again ? id : mixR.w(Object.fromEntries(Object.keys(L2).map(k => [k, k === 'invented' || k === 'rule' ? .5 : L2[k].w ?? 1]))), fm = again ? fa : w2; const b = new Body(); b.info = { name: id2, S: {} }; b.r = mixR; return FAMILIES[fm][id2](mixR, b, m, c) === false || !b.ops.length || b.info.raised ? null : b; }; if (!B.info.raised) { const n1 = G.M.list.length, keep = [B.ops.slice(), B.mats.slice(), B.ex.slice(), { ...B.info, S: { ...B.info.S } }]; if (!mix(mixR, B, mk)) { [B.ops, B.mats, B.ex, B.info] = keep; G.M.list.length = n1; } else { B.info.form = fa + '/' + id + '+' + B.info.mixed; B.info.treats = { twisted: .1, sliced: .1, facet: .2, ribbed: .1, rippled: .1, tilted: .1, sunk: .4, leaning: .2, tall: .3, broad: .3, weathered: .3 }; } } }
  const f = B.info; const tr = f.treat === 0 ? 'plain' : kd.subs ? r.w({ plain: 9, tall: .5, broad: .6, weathered: f.crisp ? 0 : .5, ...Object.fromEntries(Object.entries(f.treats || {}).filter(q => q[1] > 1)) }) : r.w({ plain: 6, facet: f.organic === 0 ? 0 : .7, ribbed: .4, sliced: .5, twisted: .5, leaning: .6, tall: .6, broad: .6, rippled: .3, weathered: f.crisp ? .2 : .7, sunk: f.raised ? 0 : .7, tilted: f.raised ? 0 : .6, ...(f.treats || {}) }); if (TREAT[tr]) { B.freeze(); TREAT[tr](r, B); } f.tr = tr;
  if (/ship|submarine|aeroplane|rocket|saucer|diving|airship|bottle|barrel/.test(id) && r.c(.85)) { G.win.rise = 1; G.win.srise = 1; G.win.p = G.win.q = 2; G.win.asp = 1; G.win.w = r.f(.7, 1.3); G.win.tilt = 0; G.scheme = { front: 'phrase', side: 'phrase', gable: 'phrase' }; G.phrase = ['W']; G.win.sur = 'band'; f.glass = .3; G.win.split.k = 'none'; } if (f.yaw !== 0) B.turn('y', r.f(-.5, .5) * (f.yaw ?? 1)); if (r.c(.5) && !f.noflip) B.size(-1, 1, 1); hold(r, B, m, c); const n = f.name; f.noun = n; f.home = f.home || (/(house|home|tower|hall)$/.test(n) ? n : n + ' house'); return B;
}
// what carries it: most stand on the ground, some are lifted up
function hold(r, B, m, c) {
  const f = B.info; if (f.raised || f.noraise || c.kd.ground) return; const k = r.w({ none: 9, legs: 1.1, column: .6, rock: .6, }); if (k === 'none') return; const h = r.f(2.2, 3.6); f.lift = k; f.raised = 1; f.S.y0 = undefined; f.up = h; f.how = k; const mat = r.c(.5) ? 'trim' : r.pick([() => m.steel(), () => 'stone', () => m.wood()])();
  // legs are found by dropping lines from the underside, so they always meet the body
  f.stand = { k, h, mat, n: r.i(4, 9), rad: r.f(.09, .22), splay: r.c(.5) ? r.f(.05, .3) : 0, ph: r.f(0, 6) };
}
