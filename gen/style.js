// style.js: invents one design language per property. Everything here is a continuous range or a rule, not a catalogue.
import { TAU, clamp, lerp, smooth, hyp } from './core.js';

// ---------- colour ----------
const lin = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
export function hsl(h, s, l) { h = ((h % 1) + 1) % 1; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h * 12) % 12; return lin(l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; }
export const lum = c => .21 * c[0] + .72 * c[1] + .07 * c[2];
const tint = (c, k) => c.map(x => clamp(x * k));

// pattern numbers are shared with the shader in view.js
export const PAT = { plain: 0, boards: 1, planks: 2, brick: 3, ashlar: 4, rubble: 5, shingle: 6, seam: 7, corrugated: 8, barrel: 9, concrete: 10, earth: 11, thatch: 12, grain: 13, logs: 14, metal: 15, turf: 16, scales: 17, tile: 18, panel: 19, gravel: 20, weave: 21, paving: 22, hex: 23, ripple: 24 };
export class Mats {
  constructor() { this.list = []; }
  add(o) { this.list.push({ p: 0, a: [.5, .5, .5], b: null, r: .85, s: [1, 1], k: .5, m: 0, v: .3, w: .3, ...o }); return this.list.length - 1; }
}

// ---------- material families, each one an open range of colour, size, relief and wear ----------
export const WALL = {
  boards: (r, t) => { const paint = r.c(.55 - t.rust * .4); const w = r.f(.09, .26); return paint ? { p: 1, ...pair(paintCol(r, t), .85), r: .62, s: [r.f(2, 5), w], k: r.f(.5, 1), v: .1, w: t.rust * .7 } : { p: 1, ...pair(woodCol(r, t), .55), r: .8, s: [r.f(2, 4.5), w], k: r.f(.5, 1), v: .55, w: t.rust }; },
  planks: (r, t) => { const paint = r.c(.35 - t.rust * .2); return { p: 2, ...pair(paint ? paintCol(r, t) : woodCol(r, t), paint ? .8 : .5), r: paint ? .6 : .82, s: [r.f(.08, .34), r.f(2.4, 6)], k: r.f(.4, 1), v: paint ? .1 : .5, w: t.rust * .8 }; },
  shingle: (r, t) => ({ p: r.c(.7) ? 6 : 17, ...pair(r.c(.6) ? woodCol(r, t) : paintCol(r, t), .6), r: .85, s: [r.f(.11, .3), r.f(.12, .26)], k: r.f(.6, 1.1), v: .5, w: t.rust * .7 }),
  logs: (r, t) => ({ p: 14, ...pair(woodCol(r, t), .45), r: .85, s: [r.f(3, 6), r.f(.22, .42)], k: 1.4, v: .4, w: .5 }),
  brick: (r, t) => { const h = r.w({ red: 4, brown: 2, buff: 2, grey: 1, black: 1, white: 1.2 }); const c = { red: () => hsl(r.f(.01, .045), r.f(.38, .6), r.f(.3, .44)), brown: () => hsl(r.f(.03, .07), r.f(.25, .4), r.f(.24, .36)), buff: () => hsl(r.f(.09, .12), r.f(.3, .48), r.f(.56, .7)), grey: () => hsl(r.f(.05, .6), .05, r.f(.4, .6)), black: () => hsl(.65, .06, r.f(.1, .18)), white: () => hsl(.1, .15, r.f(.84, .92)) }[h](); const lw = r.f(.2, .44), lh = r.c(.25) ? r.f(.035, .05) : r.f(.062, .09); return { p: 3, a: c, b: hsl(.1, .08, r.f(.45, .8)), r: .92, s: [lw, lh], k: r.f(.5, .9), v: r.f(.2, .7), w: t.rust * .6 }; },
  ashlar: (r, t) => ({ p: 4, ...pair(stoneCol(r), .6), r: .9, s: [r.f(.45, 1.5), r.f(.22, .62)], k: r.f(.4, 1), v: r.f(.15, .5), w: .5 }),
  rubble: (r, t) => ({ p: 5, a: stoneCol(r), b: hsl(.1, .12, r.f(.4, .72)), r: .95, s: [r.f(.2, .62), r.f(.2, .5)], k: r.f(.8, 1.5), v: r.f(.3, .7), w: .6 }),
  plaster: (r, t) => ({ p: 0, ...pair(plasterCol(r, t), .93), r: .93, s: [r.f(.5, 3), 1], k: r.f(.05, .7) * (.4 + t.rust), v: r.f(.05, .35), w: .25 + t.rust * .7 }),
  concrete: (r, t) => ({ p: 10, ...pair(hsl(r.f(.06, .14), r.f(.02, .1), r.c(.25) ? r.f(.2, .34) : r.f(.52, .74)), .85), r: .85, s: [r.f(1.1, 3), r.f(.5, 2.6)], k: r.f(.4, .9), v: r.f(.1, .4), w: .55 }),
  earth: (r, t) => ({ p: 11, a: hsl(r.f(.03, .09), r.f(.3, .55), r.f(.42, .62)), b: hsl(r.f(.04, .11), r.f(.25, .5), r.f(.55, .76)), r: .97, s: [r.f(3, 9), r.f(.08, .3)], k: r.f(.4, .9), v: .5, w: .4 }),
  seam: (r, t) => ({ p: 7, ...pair(metalCol(r, t), .85), r: r.f(.32, .55), m: .75, s: [r.f(.25, .6), 6], k: .8, v: .14, w: t.rust * .5 }),
  corrugated: (r, t) => ({ p: 8, ...pair(r.c(.5) ? metalCol(r, t) : paintCol(r, t), .7), r: .5, m: .5, s: [r.f(.07, .2), r.f(1.6, 3)], k: 1, v: .3, w: .3 + t.rust * .7 }),
  panel: (r, t) => ({ p: 19, ...pair(r.c(.5) ? metalCol(r, t) : hsl(hue(r), r.f(0, .12), r.c(.6) ? r.f(.82, .95) : r.f(.12, .3)), .9), r: r.f(.25, .5), m: r.f(.1, .7), s: [r.f(.7, 3), r.f(.5, 3)], k: .5, v: r.f(.02, .16), w: .1 }),
  scales: (r, t) => ({ p: 17, ...pair(jewel(r), .7), r: r.f(.16, .4), m: r.f(0, .5), s: [r.f(.14, .5), r.f(.12, .4)], k: 1, v: .4, w: .1 }),
  tile: (r, t) => ({ p: 18, a: r.c(.5) ? jewel(r) : plasterCol(r, t), b: hsl(.1, .05, r.f(.6, .9)), r: r.f(.15, .35), s: [r.f(.05, .3), r.f(.05, .3)], k: .5, v: r.f(.1, .6), w: .1 }),
  hex: (r, t) => ({ p: 23, ...pair(r.c(.5) ? metalCol(r, t) : jewel(r), .7), r: .35, m: .5, s: [r.f(.4, 1.6), 1], k: .8, v: r.f(.1, .4), w: .1 }),
  ripple: (r, t) => ({ p: 24, ...pair(hsl(r.n(), r.f(0, .16), r.f(.72, .93)), .9), r: r.f(.3, .6), m: r.f(0, .3), s: [r.f(.6, 3), r.f(.2, 1.2)], k: r.f(.5, 1.3), v: .08, w: .1 }),
};
export const ROOF = {
  slate: r => ({ p: 6, ...pair(hsl(r.f(.55, .72), r.f(.04, .16), r.f(.2, .38)), .7), r: .7, s: [r.f(.2, .4), r.f(.16, .3)], k: .8, v: .4, w: .4 }),
  clay: r => ({ p: r.c(.65) ? 9 : 6, ...pair(hsl(r.f(.02, .06), r.f(.45, .7), r.f(.38, .54)), .7), r: .85, s: [r.f(.2, .32), r.f(.3, .44)], k: 1.1, v: .5, w: .5 }),
  shake: (r, t) => ({ p: 6, ...pair(woodCol(r, { ...t, rust: 1 }), .5), r: .95, s: [r.f(.1, .24), r.f(.2, .36)], k: 1.2, v: .6, w: .7 }),
  thatch: r => ({ p: 12, a: hsl(r.f(.09, .12), r.f(.25, .45), r.f(.36, .55)), b: hsl(.09, .3, .25), r: 1, s: [.03, .5], k: 1.1, v: .4, w: .5 }),
  seam: (r, t) => WALL.seam(r, t), corrugated: (r, t) => WALL.corrugated(r, t),
  copper: r => ({ p: 7, a: hsl(r.f(.4, .47), r.f(.2, .38), r.f(.45, .6)), b: hsl(.06, .4, .3), r: .7, m: .2, s: [r.f(.35, .7), 5], k: .7, v: .4, w: .8 }),
  turf: r => ({ p: 16, a: hsl(r.f(.2, .28), r.f(.3, .5), r.f(.24, .36)), b: hsl(.14, .35, .4), r: 1, s: [1, 1], k: 1, v: .6, w: 0, turf: true }),
  stone: r => ({ p: 6, ...pair(stoneCol(r), .6), r: .95, s: [r.f(.35, .8), r.f(.3, .6)], k: 1.2, v: .5, w: .7 }),
  scales: (r, t) => WALL.scales(r, t), membrane: r => ({ p: 0, ...pair(hsl(.1, .04, r.c(.5) ? r.f(.7, .9) : r.f(.16, .3)), .9), r: .8, k: .15, v: .15, w: .3 }), gravel: r => ({ p: 20, ...pair(hsl(.1, .08, r.f(.4, .66)), .6), r: 1, k: 1, v: .5, w: .2 }),
  panel: (r, t) => WALL.panel(r, t), shingle: (r, t) => ({ p: 6, ...pair(hsl(hue(r), r.f(.02, .16), r.f(.18, .42)), .7), r: .95, s: [r.f(.25, .4), r.f(.13, .18)], k: .6, v: .4, w: .4 }), concrete: (r, t) => WALL.concrete(r, t), ripple: (r, t) => WALL.ripple(r, t),
};
const pair = (c, k) => ({ a: c, b: tint(c, k * .7) });
function woodCol(r, t) { const k = r.w({ honey: 3, grey: 1.5 + t.rust * 3, dark: 2, char: 1.4 - t.rust, red: 1.4 }); return { honey: () => hsl(r.f(.065, .095), r.f(.4, .6), r.f(.42, .6)), grey: () => hsl(r.f(.08, .12), r.f(.05, .16), r.f(.42, .62)), dark: () => hsl(r.f(.05, .08), r.f(.3, .5), r.f(.18, .3)), char: () => hsl(.06, .08, r.f(.07, .13)), red: () => hsl(r.f(.03, .055), r.f(.42, .6), r.f(.3, .42)) }[k](); }
function stoneCol(r) { return r.pick([() => hsl(r.f(.09, .13), r.f(.12, .34), r.f(.58, .76)), () => hsl(r.f(.55, .65), r.f(.02, .08), r.f(.4, .6)), () => hsl(r.f(.07, .1), r.f(.3, .48), r.f(.5, .64)), () => hsl(r.f(.6, .7), r.f(.04, .1), r.f(.22, .36)), () => hsl(r.f(.03, .07), r.f(.1, .24), r.f(.42, .56)), () => hsl(.12, .1, r.f(.78, .88))])(); }
function paintCol(r, t) { const k = r.w({ white: 3.4, soft: 3.2, deep: 3, dark: 1.6, bright: .7 }); return { white: () => hsl(r.f(.08, .16), r.f(.05, .3), r.f(.88, .95)), soft: () => hsl(hue(r), r.f(.12, .34), r.f(.64, .82)), deep: () => hsl(hue(r), r.f(.14, .36), r.f(.24, .4)), dark: () => hsl(r.f(.5, .72), r.f(.04, .16), r.f(.1, .2)), bright: () => hsl(r.pick([.005, .035, .1, .12, .47, .56]) + r.f(-.015, .015), r.f(.4, .6), r.f(.42, .56)) }[k](); }
// paint leans to colours that weather well: earth reds, ochres, greens, teals and blues
function hue(r) { return r.pick([r.f(-.02, .05), r.f(.07, .14), r.f(.2, .4), r.f(.4, .52), r.f(.53, .62)]); }
function plasterCol(r, t) { const k = r.w({ white: 4, cream: 2.5, ochre: 1.6, pink: 1.2, terra: 1.2, blue: .7, sage: .8, grey: 1, dark: .5 + t.era }); return { white: () => hsl(.1, r.f(.05, .25), r.f(.88, .95)), cream: () => hsl(r.f(.1, .13), r.f(.3, .5), r.f(.78, .87)), ochre: () => hsl(r.f(.09, .125), r.f(.45, .66), r.f(.56, .7)), pink: () => hsl(r.f(.96, 1.04), r.f(.3, .52), r.f(.7, .82)), terra: () => hsl(r.f(.03, .06), r.f(.4, .56), r.f(.46, .6)), blue: () => hsl(r.f(.54, .62), r.f(.25, .5), r.f(.5, .76)), sage: () => hsl(r.f(.22, .4), r.f(.12, .26), r.f(.55, .72)), grey: () => hsl(r.f(.05, .6), .05, r.f(.5, .72)), dark: () => hsl(r.n(), r.f(.03, .14), r.f(.13, .22)) }[k](); }
function metalCol(r, t) { const k = r.w({ zinc: 3, black: 2, rust: 1.4, bronze: 1, green: .7, white: 1, blue: .6 }); return { zinc: () => hsl(.6, .05, r.f(.5, .68)), black: () => hsl(.62, .06, r.f(.09, .16)), rust: () => hsl(r.f(.03, .055), r.f(.5, .66), r.f(.28, .4)), bronze: () => hsl(r.f(.08, .11), r.f(.35, .5), r.f(.3, .45)), green: () => hsl(r.f(.35, .46), r.f(.15, .35), r.f(.24, .4)), white: () => hsl(.1, .05, r.f(.84, .94)), blue: () => hsl(r.f(.55, .62), r.f(.15, .4), r.f(.28, .5)) }[k](); }
function jewel(r) { return hsl(hue(r), r.f(.25, .5), r.f(.28, .62)); }

// ---------- curves ----------
// how a roof climbs from its edge: two slopes and how gradually one becomes the other
export function fallCurve(r, t, reach, pitch) {
  const soft = r.c(.3 + t.curv * .6), bend = r.c(.45) ? r.f(-.8, 1.6) : 0; const s0 = pitch * Math.exp(-bend * .7), s1 = clamp(pitch * Math.exp(bend * .7), .02, 6), m = r.f(.2, .65); const cap = r.c(.12 + t.orn * .1) ? r.f(.45, .8) : 9; const n = bend ? (soft ? 9 : 2) : 1; const f = [[0, 0]]; let z = 0, d = 0;
  if (n === 1) f.push([Math.min(reach, cap * reach), Math.min(reach, cap * reach) * pitch]); else if (n === 2) { f.push([m * reach, m * reach * s0]); f.push([Math.min(1, cap) * reach, m * reach * s0 + (Math.min(1, cap) - m) * reach * s1]); if (f[2][0] <= f[1][0]) f.pop(); }
  else for (let i = 1; i <= n; i++) { const x = i / n * Math.min(1, cap); const s = lerp(s0, s1, smooth(m - .35, m + .35, x)); z += s * reach * Math.min(1, cap) / n; d = x * reach; f.push([d, z]); }
  const l = f[f.length - 1]; f.push([l[0] + 40, l[1] + (cap < 1 ? .4 : 40 * (n === 1 ? pitch : s1))]); return f;
}
// a roof seen from its end: any number of peaks, leaning any way, sharp or round, hollow or full. Third value marks a crease.
export function sectionCurve(r, t, { peaks, lean, full, drop, valley } = {}) {
  const n = peaks ?? (r.c(.12) ? r.i(2, 4) : 1), a = clamp(lean ?? (r.c(.4) ? r.f(-.85, .85) : 0), -.94, .94), q = full ?? (r.c(.25 + t.curv * .75) ? r.f(.25, 1) : r.c(.2) ? -r.f(.2, .7) : 0), dr = drop ?? (r.c(.25) ? r.f(-.4, .4) : 0), inv = valley ?? r.c(.1); const P = []; const step = q ? 7 : 1, rd = (a + 1) / 2;
  const shape = b => q > 0 ? lerp(b, Math.sin(b * Math.PI / 2), q) ** lerp(1, .82, q) : q < 0 ? b ** (1 - q * 1.4) : b;
  for (let k = 0; k < n; k++) { const amp = n > 1 ? r.f(.7, 1) : 1; const up = q ? (i => 1 - Math.cos(i / step * Math.PI / 2)) : (i => i / step); if (rd > .02) for (let i = 0; i <= step; i++) { const b = q > 0 ? Math.sin(i / step * Math.PI / 2) : i / step; P.push([-1 + 2 * (k + rd * b) / n, shape(b) * amp, i === step ? (q > 0 ? 0 : 1) : i === 0 ? 1 : 0]); } if (rd < .98) for (let i = rd > .02 ? 1 : 0; i <= step; i++) { const b = q > 0 ? Math.cos(i / step * Math.PI / 2) : 1 - i / step; P.push([-1 + 2 * (k + 1 - (1 - rd) * b) / n, shape(b) * amp, i === step ? 1 : 0]); } }
  const o = []; for (const p of P) { const l = o[o.length - 1]; if (l && Math.abs(l[0] - p[0]) < 1e-4 && Math.abs(l[1] - p[1]) < 1e-4) l[2] = 1; else o.push(p); } return o.map(p => [p[0], (inv ? 1 - p[1] : p[1]) + dr * (p[0] + 1) / 2, p[2]]);
}
// a whole cross-section, floor included: capsules, hulls, hexagons, teardrops
export function tubeSection(r, t) { const n = r.f(1.6, 7), k = 28, lean = r.f(-.25, .25), belly = r.f(-.18, .3), cut = r.c(.4) ? r.i(5, 9) : 0; const o = []; for (let i = 0; i <= (cut || k); i++) { const a = -Math.PI / 2 - i / (cut || k) * TAU, c = Math.cos(a), s = Math.sin(a); let x = Math.sign(c) * Math.abs(c) ** (2 / n), y = Math.sign(s) * Math.abs(s) ** (2 / n); x *= 1 - belly * y; o.push([x + lean * (y + 1) / 2, (y + 1) / 2, cut ? 1 : 0]); } const m = Math.max(...o.map(p => Math.abs(p[0]))); return o.map(p => [p[0] / m, p[1], p[2]]); }

// ---------- the language ----------
export function language(r, t, kind, shared) {
  const W = { boards: 2.2 * (1 - t.heavy) * (1.3 - t.era), planks: 2 * (1 - t.heavy) + t.era, shingle: .9 * (1 - t.era), logs: t.rust > .55 && t.era < .4 ? 1.4 : 0, brick: 2 * (1 - Math.abs(t.era - .5)), ashlar: 1.6 * t.heavy * (1.2 - t.era * .6), rubble: 1.7 * t.heavy * (1.1 - t.era), plaster: 2.4, concrete: 2 * t.era * (.4 + t.heavy), earth: .5 + t.heavy * .4, seam: 1.3 * t.era, corrugated: .5 + t.rust * .8 * t.era, panel: 2 * Math.max(0, t.era - .5) * 2, scales: .25 + t.orn * .5 * t.curv + t.era * .3, tile: .2 + t.orn * .4, hex: Math.max(0, t.era - .6), ripple: Math.max(0, t.era - .5) };
  if (t.era > .82) { for (const k of ['boards', 'shingle', 'logs', 'brick', 'rubble']) W[k] = 0; W.ashlar *= .2; W.planks *= .35; W.panel *= 1.3; W.ripple = 1.3; W.hex = .8; W.scales = .8; W.plaster = 1.8; } Object.assign(W, kind.walls || {}); const flatish = !!kind.flat;
  const w1 = r.w(W); const W2 = { ...W }; delete W2[w1]; const w2 = r.w(W2);
  const Rf = { slate: 1.8 * (1 - t.era * .7), clay: 1.8 * (1 - t.era * .8), shake: 1.4 * (1 - t.era), thatch: t.era < .4 ? 1.1 * (1 - t.lux * .5) * (.4 + t.rust) : 0, seam: 1.6 * (.3 + t.era), corrugated: t.rust * .9, copper: .4 + t.lux * .7, turf: .45, stone: .5 * t.heavy, scales: .2 + t.orn * .4, panel: Math.max(0, t.era - .55) * 3, shingle: 1.6 * (1 - Math.abs(t.era - .45)), concrete: t.era > .6 ? .8 : 0, ripple: Math.max(0, t.era - .7) }; if (t.era > .82) for (const k of ['slate', 'clay', 'shake', 'thatch', 'shingle', 'corrugated', 'stone']) Rf[k] = 0; Object.assign(Rf, kind.roofs || {});
  const rf = r.w(Rf), M = shared || new Mats(); const mA = WALL[w1](r, t), mB = WALL[w2](r, t), mono = t.era > .68 && !kind.roofs && r.c(.42), roof = mono ? { ...mA } : ROOF[rf](r, t);
  // keep the roof readable against the wall
  if (Math.abs(lum(mA.a) - lum(roof.a)) < .06 && !roof.turf && !mono) { const k = lum(mA.a) > .3 ? .42 : lum(mA.a) < .06 ? 3 : .5; roof.a = tint(roof.a, k); roof.b = tint(roof.b, k); }
  const wl = lum(mA.a), light = wl < .3 ? r.c(.62) : r.c(.3); const trimC = r.w({ wood: 1.2 + t.rust, white: light ? 3 : .8, dark: light ? .6 : 2.4, tone: 1.2, metal: t.era * 1.6 }); const tc = { wood: () => woodCol(r, t), white: () => hsl(.1, .1, r.f(.86, .94)), dark: () => hsl(r.n(), .1, r.f(.07, .14)), tone: () => tint(mA.a, wl > .4 ? r.f(.35, .6) : r.f(1.6, 2.3)), metal: () => metalCol(r, t) }[trimC]();
  const st = { p: r.pick([4, 5]), ...pair(stoneCol(r), .6), r: .95, s: [r.f(.35, .9), r.f(.2, .45)], k: 1, v: .4, w: .6 };
  const doorC = r.c(.5) ? hsl(r.c(.7) ? r.f(.32, .66) : r.f(.98, 1.13), r.f(.3, .62), r.f(.2, .42)) : woodCol(r, t);
  const m = { wall: M.add(mA), wall2: M.add(mB), roof: M.add(roof), trim: M.add({ p: trimC === 'wood' ? 13 : 0, a: tc, b: tint(tc, .6), r: trimC === 'metal' ? .4 : .6, m: trimC === 'metal' ? .7 : 0, s: [.12, 1], k: .25, v: .12, w: t.rust * .4 }), base: M.add(r.c(t.era > .6 ? .16 : .66) ? st : { p: 10, ...pair(hsl(.1, .05, r.f(.4, .65)), .85), r: .9, s: [2, 1], k: .5, v: .2, w: .5 }), door: M.add({ p: 13, a: doorC, b: tint(doorC, .55), r: .5, s: [.13, 1], k: .3, v: .15, w: 0 }), dark: M.add({ p: 15, a: hsl(.62, .08, .09), r: .45, m: .6, k: .1, v: .05, w: 0 }), metal: M.add({ p: 15, a: r.c(.5) ? hsl(.1, .3, .4) : hsl(.6, .04, .55), r: .3, m: .9, k: .1, v: .05, w: 0 }), wood: M.add({ p: 13, ...pair(woodCol(r, t), .5), r: .8, s: [.14, 1], k: .5, v: .3, w: t.rust * .6 }), deck: M.add({ p: 2, ...pair(woodCol(r, t), .5), r: .85, s: [r.f(.09, .16), 3], k: .7, v: .35, w: .4 }), stone: M.add(st), pave: M.add({ p: 22, ...pair(stoneCol(r), .65), r: .9, s: [r.f(.4, 1.3), r.f(.3, 1.1)], k: .6, v: .35, w: .5 }), soffit: M.add({ p: r.c(.6) ? 2 : 0, ...pair(r.c(.55) ? woodCol(r, t) : hsl(.1, .08, .85), .6), r: .7, s: [.12, 3], k: .4, v: .25, w: 0 }), shut: M.add({ p: 1, a: doorC, b: tint(doorC, .5), r: .6, s: [3, .07], k: .7, v: .08, w: t.rust * .4 }), slab: M.add({ p: 0, ...pair(t.era > .5 ? hsl(.1, .04, r.c(.6) ? r.f(.8, .93) : r.f(.14, .5)) : hsl(.1, .12, .6), .85), r: .8, k: .15, v: .12, w: .35 }), };
  m.turf = !!roof.turf; const pitch = clamp(kind.pitch ? r.f(...kind.pitch) : Math.exp(r.g(Math.log(.75 - t.era * .28), .5)), .08, 2.6);
  // windows: one shape family per property, stretched to suit each place it goes
  const headKind = r.f(0, 1), arch = headKind < (t.era > .6 ? (t.curv > .55 ? .5 : .05) : .16 + t.curv * .4 + t.orn * .15); const win = { w: clamp(Math.exp(r.g(Math.log(1.05 + t.glass * .9 + Math.max(0, t.era - .55) * 1.2), .32)), t.era > .6 ? .8 : .5, 3.8), asp: clamp(Math.exp(r.g(.25, .32)), .55, 3), rise: arch ? r.f(.25, 1) : 0, p: arch ? Math.exp(r.g(.62, .35)) : 2, q: arch ? r.f(1, 2.3) : 2, srise: arch && r.c(.2 + t.curv * .3) ? r.f(.4, 1) : 0, tilt: !arch && r.c(.1 + t.era * .16) ? r.f(-.5, .5) : 0, frame: r.f(.045, .13), depth: r.c(.25) ? r.f(.25, .6) : r.f(.08, .2), split: splitRule(r, t), sur: r.w({ none: 1.4 + t.era, band: 1.8 + t.orn, box: t.era * 1.6, hood: .6 + t.orn, lintel: 1.4 * (1 - t.era), shutter: kind.noShut ? 0 : 1.6 * (1 - t.era) * (1 - t.glass) }), sw: r.f(.08, .24), sd: r.f(.03, .14), boxd: r.f(.2, .75), sill: r.c(.75), gap: r.f(.5, 2.4), dark: r.c(.4 + t.era * .35) };
  if (t.era > .8) { win.sill = false; if (['hood', 'lintel', 'shutter'].includes(win.sur)) win.sur = 'none'; win.sw *= .6; win.sd *= .5; win.split.k = r.pick(['none', 'none', 'side', 'recur', 'transom']); }
  const col = { r: r.f(.09, .2) * (1 + t.heavy * .9), sides: r.w({ 4: 2, 16: 2, 6: .4, 8: .8 }) | 0, taper: r.c(.4) ? r.f(-.5, .5) : 0, belly: r.c(.3 + t.orn * .4) ? r.f(.04, .25) : 0, base: r.c(t.orn + .15) ? r.f(1.2, 1.9) : 0, cap: r.c(t.orn + .2) ? r.f(1.2, 2.2) : 0, fork: r.c(.15 + (1 - t.heavy) * .15) ? r.i(2, 4) : 0, waist: r.c(t.orn * .5) ? r.f(.2, .8) : 0, lean: r.c(.12 + t.era * .15) ? r.f(.1, .4) : 0 };
  const rail = { h: r.f(.95, 1.1), kind: r.w({ bars: 2, lines: .8 + t.era, glass: t.era * 2, cross: .6 * (1 - t.era), solid: .5 + t.heavy * .5, turned: t.orn * 1.6 }), gap: r.f(.09, .2), post: r.f(1.2, 2.2) };
  const G = { t, M, m, win, col, rail, pitch, w1, w2, rf, over: clamp(r.g(.45 + (1 - t.era) * .15, .3), .02, 1.5) * (flatish ? .7 : 1), endOver: clamp(r.g(.35, .25), 0, 1.6), thick: r.c(.2) ? r.f(.3, .7) : r.f(.12, .26), fall: r.f(0, 1), sym: t.sym, plinth: t.era > .6 ? (r.c(.7) ? 0 : r.f(.1, .4)) : r.c(.5) ? r.f(.15, .5) : r.f(.5, 1.1), trimOn: r.c(.8 - t.era * .45), string: r.c(.25 + t.orn * .5), cornice: r.c(t.orn * .9) ? r.f(.15, .55) : 0, quoin: t.era < .5 && r.c(t.heavy * .35 + t.orn * .15), frameWork: (w1 === 'plaster' || w1 === 'brick') && t.era < .4 && r.c(.3 + t.rust * .2) ? { gap: r.f(.8, 1.7), x: r.f(0, 1), w: r.f(.14, .26) } : null, battens: r.c(.1 + t.era * .12) ? r.f(.25, .9) : 0, fins: t.era > .45 && r.c(.3) ? { gap: r.f(.18, .8), d: r.f(.15, .6) } : null, rafters: r.c(.45 * (1 - t.era)), ivy: r.c(.22 * (1.2 - t.era)) ? r.f(.2, .8) : 0, crown: null };
  // one section and one fall reused at every size, so wings, dormers and porches belong to the same family
  const s = r.fork('sec'), sP = { peaks: s.c(.1) ? s.i(2, 3) : 1, lean: s.c(.35) ? s.f(-.9, .9) : 0, full: s.c(.12 + t.curv * .75) ? s.f(.35, 1) : s.c(.16) ? -s.f(.2, .7) : 0, drop: s.c(.18) ? s.f(-.35, .35) : 0, valley: s.c(.07 + t.era * .06) }; G.sec = (o = {}) => sectionCurve(s, t, { ...sP, ...o }); G.secP = sP; const fs = r.fork('fall').n() * 1e9 | 0; G.fallSeed = fs; return G;
}
// how glass is divided: a short recipe applied again and again to whatever space is left
function splitRule(r, t) { const k = r.w({ none: .5 + t.era * 2, grid: 2.4, transom: 1.4, side: 1, recur: .6 + t.era * .8, lattice: .3 + t.orn * .3, fan: .4 + t.orn * .6, bars: .5 }); return { k, cw: r.f(.28, .75) * (1 + t.era * .8), ch: r.f(.3, .8) * (1 + t.era * .8), at: r.f(.55, .82), bias: r.f(.25, .75), bar: r.f(.025, .055), seed: r.n() * 1e9 | 0 }; }
export { woodCol, stoneCol, plasterCol, metalCol, hue, pair, tint, paintCol };
