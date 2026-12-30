// light.js: sun and sky for a place and hour, shared by the light tracing and the picture.
import { Math } from './math.js';
import { clamp, lerp, smooth, mix3 } from './core.js';
// places with a sky of their own
function other(s) { const el = s.sunEl, a = s.sunA, c = Math.cos(el), sun = [Math.sin(a) * c, Math.sin(el), Math.cos(a) * c], k = s.sky, m = (v, f) => v.map(x => x * f); return { sun, sunC: k.sun, skyC: m(mix3(k.ambU, k.ambS, .5), 1), ambU: k.ambU, ambS: k.ambS, zen: k.zen, hor: k.hor, low: 0, dusk: k.dusk || 0, soft: k.soft || 0, cloud: k.cloud || 0, exposure: k.exp || 1, glow: k.glow || [1, 1, 1], haze: k.haze ?? .0006 }; }
export function lighting(s) { const L = lit0(s), g = s.gloom || 0; if (g) for (const k of ['sunC', 'skyC', 'ambU', 'ambS', 'zen', 'hor']) L[k] = L[k].map(v => v * (1 - g)); if (g) L.dusk = Math.max(L.dusk, g > .3 ? .5 : 0); if (s.fogs) { L.haze = Math.max(L.haze, s.fogs); } return L; }
function lit0(s) {
  if (s.sky) return other(s);
  const el = s.sunEl, a = s.sunA, c = Math.cos(el), sun = [Math.sin(a) * c, Math.sin(el), Math.cos(a) * c]; const h = clamp(el / .9), low = 1 - smooth(.02, .5, el), dusk = 1 - smooth(-.03, .14, el), so = s.soft; const warm = [1, lerp(.93, .52, low), lerp(.82, .2, low)]; const pw = lerp(4.3, 3.3, low) * (1 - so * .88) * smooth(-.09, .12, el);
  const sunC = warm.map(x => x * pw); let zen = mix3([.11, .29, .74], [.13, .25, .56], low), hor = mix3([.46, .66, .92], [.98, .72, .5], low * .8); zen = mix3(zen, [.055, .1, .3], dusk); hor = mix3(hor, [.92, .5, .4], dusk * .75); const grey = [.7, .74, .79]; zen = mix3(zen, grey.map(x => x * .8), so); hor = mix3(hor, grey, so); if (s.tmp > .85 && s.moi < .3) hor = mix3(hor, [.98, .85, .68], .35); const k = lerp(1, .52, dusk); zen = zen.map(x => x * k); hor = hor.map(x => x * k); const cool = mix3([.46, .58, .82], mix3([.5, .55, .72], [.3, .36, .6], dusk), low), am = mix3(cool, grey, so * .8), ak = lerp(.92, 1.1, dusk) * lerp(1, 1.12, so); const ambU = am.map(x => x * ak * 1.12), ambS = mix3(am, hor, .35).map(x => x * ak * .86), skyC = mix3(ambU, ambS, .5);
  return { sun, sunC, skyC, ambU, ambS, zen, hor, low, dusk, soft: so, cloud: s.cloud, exposure: lerp(1, 1.55, dusk) * lerp(1, 1.12, so), glow: warm, haze: lerp(.0004, .0014, s.haze) };
}
