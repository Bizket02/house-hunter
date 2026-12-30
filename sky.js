// sky.js: the hour and the weather of a visit. Changes only the light and the air, never the house.
export const HOURS = { asis: 0, morning: 1, noon: 1, golden: 1, dusk: 1, night: 1 }, AIR = { fair: 1, cloudy: 1, rain: 1, storm: 1, snow: 1, fog: 1 };
export function skyFor(s, q, A) {
  if (s.space || s.under || s.mars) return; const az = A.az || 0; s.air = q.w; s.hour = q.h; const aur = s.mode === 3; const set = (el, off, li) => { s.sunEl = el; s.sunA = az + off; s.light = li; s.mode = 0; s.sky = undefined; };
  if (q.h === 'morning') set(.2 + q.k * .16, -1.15, 'gold'); else if (q.h === 'noon') set(.85 + q.k * .2, .75, 'day'); else if (q.h === 'golden') set(.17 + q.k * .1, 1.05, 'gold'); else if (q.h === 'dusk') set(-.005 + q.k * .03, 1.1, 'dusk');
  else if (q.h === 'night') { set(.62 + q.k * .25, -.8, 'dusk'); s.mode = aur ? 3 : 4; s.night = 1; const c = q.w === 'fair' ? 1 : .55; s.sky = { sun: [.3 * c, .38 * c, .56 * c], ambU: [.05, .066, .115], ambS: [.05, .06, .09], zen: [.0045, .0085, .024], hor: [.018, .026, .056], glow: [.5, .6, .9], haze: .0008, exp: 1.75, cloud: q.w === 'fair' ? .12 : .5, dusk: 1 }; }
  if (q.w === 'fair') { if (q.h !== 'asis') { s.soft = 0; s.cloud = Math.min(s.cloud ?? .3, .55); } return; }
  const n = q.h === 'night'; if (q.w === 'cloudy') { s.soft = .8; s.cloud = 1; } if (q.w === 'rain') { s.soft = .94; s.cloud = 1; s.gloom = n ? .1 : .28; s.fogs = .0042; } if (q.w === 'storm') { s.soft = .97; s.cloud = 1; s.gloom = n ? .2 : .5; s.fogs = .0055; } if (q.w === 'snow') { s.soft = .92; s.cloud = 1; s.gloom = n ? 0 : .08; s.fogs = .006; } if (q.w === 'fog') { s.soft = .95; s.cloud = 1; s.gloom = n ? 0 : .06; s.fogs = .019; }
  if (!n && q.h !== 'asis') s.sunEl = Math.max(s.sunEl, .45); if (!n && s.sunEl < .3) s.sunEl = .45; s.mode = n ? 4 : 0;
}
// what it is like today: chosen by the place, the listing and the day
export function today(f, r) {
  const p = f.site, b = f.base || f.site; if (/moon|mars|asteroid|sea floor|coral shallows/.test(p)) return null; const cold = /snow|ice|glacier|tundra|summit/.test(p + b), dry = /desert|dunes|canyon|buttes|badlands|salt|oasis|dry|savanna|volcano|crystal/.test(p + b), wet = /tropics|forest|swamp|mangrove|bamboo|moor|fjord|tea|coast|cliff/.test(p + b);
  const h = r.w({ asis: 3.6, morning: 1.4, noon: 1.4, golden: 1.5, dusk: 1.1, night: 1.5 }), w = r.w({ fair: 7, cloudy: 1.6, rain: dry ? .12 : wet ? 1.7 : 1.1, storm: dry ? .15 : .45, snow: cold ? 3 : 0, fog: dry ? .1 : wet ? .8 : .45 }); return h === 'asis' && w === 'fair' ? { h, w, k: 0 } : { h, w, k: r.n() };
}
