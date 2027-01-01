// make.js: a whole land, ready to be shown.
import { planLand } from './plan.js';
import { Field } from './field.js';
import { dress } from './flora.js';
import { waters, sheets, puffs } from './wet.js';
import { lighting } from '../gen/light.js';
export function makeLand(seed, o = {}) { const L = planLand(seed, o); if (o.sky) L.site = { ...L.site, ...o.sky }; return fill(L); }
export function fill(L) { L.sun = [...lighting(L.site).sun]; const F = new Field(L), D = dress(L, F), w = waters(L, F); return { L, D, wet: w, sheets: sheets(L), puffs: puffs(L, F) }; }
export function movers(P) { const t = new Set(); const go = o => { if (!o || typeof o !== 'object') return; if (ArrayBuffer.isView(o)) { t.add(o.buffer); return; } for (const k in o) go(o[k]); }; go(P); return [...t]; }
// the same shape of package a house comes in, with nothing in it but the sky
export function shell(L) { const z = () => new Float32Array(0), v = L.view || {}; return { site: L.site, mats: [{ p: 0, a: [1, 1, 1], r: 1, s: [1, 1], k: 0, m: 0, v: 0, w: 0 }], solid: z(), glass: z(), bake: [z(), z()], land: { pos: z(), nor: z(), col: z(), idx: new Uint16Array(0) }, landBake: z(), models: [], inst: [], leaf: z(), tufts: z(), pal: { a: L.pal.ga, b: L.pal.gb }, water: { level: null, mesh: z() }, shrubC: [1, 1, 1], flowerC: L.flowerC, view: { cx: v.x || 0, cz: v.z || 0, rad: v.rad || 100, h: 10, az: 0, el: .3, box: [[0, 0, 0]], grid: null } }; }
