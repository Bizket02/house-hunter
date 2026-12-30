// helper.js: takes a share of the light tracing, so several cores can work on one home.
import { tracerFrom, gatherPts } from './bake.js';
onmessage = e => { const { tree, ctx, pts, a, b } = e.data; const r = gatherPts(tracerFrom(tree), ctx, pts, a, b); postMessage(r, [r.buffer]); };
