// squad.js: the helper that shapes pieces of the land while you move around it.
import { Field } from './field.js';
import { cube } from './mesh.js';
let F = null; onmessage = e => { const m = e.data; if (m.L) { F = new Field(m.L); return; } let c = null; try { c = cube(F, m.x, m.y, m.z, m.c); } catch (err) { console.error(err); } const t = c ? [c.pos.buffer, c.nor.buffer, c.a.buffer, c.b.buffer, c.e.buffer, c.idx.buffer] : []; if (c?.tuft) t.push(c.tuft.buffer); postMessage({ id: m.id, c }, t); };
