// check.js: looks a finished property over and reports anything that is not properly built.
import { Math } from './math.js';
import { polyDist, inPoly } from './core.js';
export function audit(P, A, H) {
  const { D, S } = P, out = []; const M = H.M; for (let i = 0; i < M.n * 9; i++) if (!isFinite(M.d[i])) { out.push('broken geometry'); break; }
  if (!H.doors.length) out.push('no way in'); if (P.kind !== 'castle' && (H.info.win < 3 || H.info.glass / Math.max(1, H.info.wallA) < (P.kind === 'lighthouse' ? .012 : .028))) out.push('too few windows');
  for (const d of H.doors) if (d.sk.S(d.o.c, d.o.v1 - .02)[1] - d.sk.S(d.o.c, d.o.v0 + .02)[1] < 1.75 || d.o.w < .75) { out.push('door too small'); break; }
  for (const v of D.vols) if (v.role === 'dormer') { const p = v.P[0]; if (!D.vols.some(q => q !== v && q.roofY(p[0], p[1]) > v.y0 - .3)) out.push('dormer off the roof'); }
  for (const c of D.stacks || []) if (!D.vols.some(q => polyDist(q.foot, c.x, c.z) < c.w * .6)) out.push('loose chimney');
  const e = D.entry; if (H.doors.length && e) { const d = H.doors[0], p = d.sk.S(d.o.c, d.o.v0), n = d.sk.N(d.o.c, d.o.v0); for (const k of [.4, 1.2, 2]) if (D.vols.some(v => v !== d.v && v.has(p[0] + n[0] * k, p[1] + 1, p[2] + n[2] * k))) { out.push('door blocked'); break; } }
  return [...new Set(out)];
}
