// skins.js: walls, floors and ceilings for special rooms. Each name is a family of looks, drawn anew for every room that uses it.
import { hsl } from './style.js';
const cache = new WeakMap();
export function finishOf(F, name, base, q, x) {
  const add = o => F.add({ s: [1, 1], k: .1, v: .06, w: 0, ...o }), P = (h, s, l, o = {}) => add({ p: 0, a: hsl(h, s, l), b: hsl(h, s, l * .9), r: .9, s: [1.4, 1], k: .08, ...o }), wood = (h, s, l, up = 1) => add({ p: 2, a: hsl(h, s, l), b: hsl(h, s, l * .66), r: .55, s: up ? [q.f(.1, .2), 4] : [q.f(.09, .2), q.f(1.4, 2.6)], k: .35, v: .22 }), stone = (h, s, l) => add({ p: q.pick([4, 5]), a: hsl(h, s, l), b: hsl(h, s, l * .6), r: .95, s: [q.f(.35, .8), q.f(.22, .45)], k: .8, v: .3 }), slab = (h, s, l, r = .6) => add({ p: 22, a: hsl(h, s, l), b: hsl(h, s, l * .66), r, s: [q.f(.5, 1.1), q.f(.4, .9)], k: .4, v: .2 }), brick = () => add({ p: 3, a: q.c(.35) ? hsl(.1, .08, .74) : hsl(q.f(.02, .05), .4, q.f(.3, .4)), b: hsl(.1, .08, .55), r: .92, s: [.22, .072], k: .6, v: .4 }), conc = l => add({ p: 0, a: hsl(.1, .03, l), b: hsl(.1, .03, l * .84), r: q.f(.3, .8), s: [1, 1], k: .06, v: .1 }), tile = (h, s, l, z = q.f(.1, .4)) => add({ p: 18, a: hsl(h, s, l), b: hsl(.1, .05, .7), r: .2, s: [z, z], k: .35, v: .1 }), metal = l => add({ p: 19, a: hsl(.58, .06, l), b: hsl(.58, .06, l * .7), r: .4, m: .5, s: [q.f(.6, 1.2), q.f(.6, 1.2)], k: .2, v: .08 }), white = P(.1, .05, q.f(.84, .92));
  const o = { ...base }, set = (wall, floor, ceil, lower, dado) => { o.wall = wall; o.lower = lower ?? wall; o.dado = lower !== undefined ? dado ?? q.f(.9, 1.15) : 0; o.floor = floor; if (ceil !== undefined) o.ceil = ceil; };
  switch (name) {
    case 'velvet': { const h = q.pick([.97, .0, .6, .38, .78, .09]); set(P(h, .36, q.f(.3, .4)), P(h + .02, .28, q.f(.22, .3), { p: 25, x: 0, s: [.05, .05] }), q.c(.3) ? P(h, .2, .42) : base.ceil, q.c(.6) ? wood(.07, .4, .2) : undefined); break; }
    case 'dark': set(P(q.pick([.6, .47, .38, .93, .06, .75]), q.f(.12, .3), q.f(.3, .42)), q.c(.5) ? wood(.07, .35, .34, 0) : P(.62, .1, .34, { p: 25, x: 0, s: [.05, .05] }), q.c(.6) ? base.ceil : P(.6, .08, .46)); break;
    case 'night': set(P(q.f(.58, .68), .38, q.f(.3, .38)), P(.62, .2, .32, { p: 25, x: 0, s: [.05, .05] }), P(.63, .3, .34)); break;
    case 'red': set(P(.99, .42, .32), conc(.36), base.ceil); break;
    case 'green': set(P(q.f(.36, .44), q.f(.22, .4), q.f(.3, .42)), base.floor, base.ceil, q.c(.7) ? wood(.07, .42, .22) : undefined); break;
    case 'warm': set(P(q.pick([.05, .08, .11, .33, .0]), q.f(.25, .45), q.f(.42, .66)), base.floor, base.ceil, q.c(.4) ? wood(.08, .4, q.f(.24, .4)) : undefined); break;
    case 'plain': set(x.plain, base.floor); break;
    case 'white': set(white, q.c(.5) ? conc(.52) : wood(.1, .3, .5, 0)); break;
    case 'pink': set(P(q.pick([.95, .02, .5, .13, .75]), q.f(.3, .5), q.f(.74, .84)), q.c(.5) ? tile(.1, .05, .86) : wood(.1, .35, .56, 0)); break;
    case 'play': set(P(q.pick([.13, .55, .35, .08, .9]), q.f(.35, .6), q.f(.7, .82)), P(q.f(0, 1), .35, .5, { p: 25, x: 0, s: [.05, .05] })); break;
    case 'wood': set(wood(q.f(.06, .1), q.f(.3, .5), q.f(.24, .5)), wood(.08, .38, q.f(.2, .42), 0), q.c(.4) ? wood(.08, .35, .34) : base.ceil); break;
    case 'pale': set(q.c(.5) ? wood(.1, .32, q.f(.56, .68)) : P(.1, .12, .84), wood(.1, .34, .56, 0), q.c(.4) ? wood(.1, .32, .62) : base.ceil); break;
    case 'palefloor': set(white, wood(.1, .36, q.f(.5, .62), 0)); break;
    case 'sauna': { const m = wood(.09, .4, q.f(.46, .6)); set(m, wood(.09, .34, .4, 0), m); break; }
    case 'ship': { const m = wood(.07, .48, q.f(.2, .3)); set(q.c(.5) ? m : white, wood(.08, .4, .3, 0), wood(.1, .2, .7), m); break; }
    case 'stone': { const h = q.f(.06, .12), l = q.f(.36, .6); set(stone(h, q.f(.04, .16), l), slab(h, .06, l * .8), q.c(.45) ? stone(h, .06, l * .9) : q.c(.5) ? wood(.08, .35, .26) : base.ceil); break; }
    case 'brick': set(brick(), q.c(.6) ? conc(q.f(.3, .5)) : slab(.05, .2, .36), q.c(.4) ? wood(.08, .35, .3) : base.ceil); break;
    case 'concrete': set(q.c(.6) ? conc(q.f(.5, .72)) : brick(), conc(q.f(.3, .48)), q.c(.5) ? conc(.6) : base.ceil); break;
    case 'gallery': set(q.c(.6) ? white : P(.6, .06, .36), add({ p: 0, a: hsl(q.f(0, 1), .06, q.f(.5, .72)), b: hsl(.1, .05, .5), r: .08, k: 0, v: .02 }), base.ceil); break;
    case 'metal': set(metal(q.f(.36, .62)), q.c(.6) ? metal(.26) : conc(.3), q.c(.6) ? metal(.4) : base.ceil, q.c(.4) ? P(q.pick([.12, .06, .38, .58]), .5, .4) : undefined, .5); break;
    case 'rubber': set(q.c(.5) ? white : brick(), add({ p: 20, a: hsl(.6, .03, .13), b: hsl(.6, .05, .2), r: .95, s: [1, 1], k: .6, v: .2 })); break;
    case 'tile': { const h = q.f(0, 1); set(tile(h, q.f(.02, .3), q.f(.6, .88)), tile(h, .06, q.f(.4, .7)), undefined); if (q.c(.5)) { o.lower = o.wall; o.wall = x.plain; o.dado = q.f(1.1, 1.6); } break; }
    case 'checker': set(tile(.4, .1, .86, .15), add({ p: 18, a: hsl(.1, .04, .8), b: hsl(.6, .04, .1), r: .2, s: [.3, .3], k: .9, v: .5 })); break;
    case 'grand': { const h = q.pick([.1, .58, .36, .97, .12]); set(P(h, q.f(.12, .35), q.f(.5, .78)), q.c(.5) ? add({ p: 28, a: hsl(.1, .06, .84), b: hsl(q.f(0, 1), .1, .4), r: .1, s: [1, 1], k: 0, v: .1 }) : base.floor, base.ceil, q.c(.6) ? base.trim : undefined); break; }
    case 'barn': { const m = add({ p: 2, a: hsl(.08, .28, q.f(.26, .46)), b: hsl(.07, .25, .18), r: .9, s: [q.f(.14, .24), 4], k: .8, v: .35 }); set(m, q.c(.5) ? conc(.36) : slab(.09, .12, .34, .9), wood(.08, .28, .28)); break; }
  }
  return o;
}
