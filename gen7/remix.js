// remix.js: places given a second life. A real building of one sort, whole and properly built as itself, fitted out for a purpose nobody expects of it:
// a windmill bakery, a lighthouse library, a hangar theater. The shell is never cut about or stuck to another; what is new is what it was made into, down to its own rooms, fittings and yard.
// shell | short name | how often | square metres | narrow (small floors one above another) | a purpose it already has
const HOSTS = `
windmill house|windmill|1.2|130 260|1|bakery
lighthouse|lighthouse|1|190 330|1|library,art studio,laboratory
water tower conversion|water tower|1|140 280|1|
silo house|silo|.9|130 260|1|
clock tower home|clock tower|1|150 280|1|
tower house|stone tower|.8|140 280|1|
barn conversion|barn|1.6|190 420||
aircraft hangar|hangar|1|240 560||
chapel conversion|chapel|1.2|180 380||
greenhouse home|greenhouse|1.1|170 360||flower shop
geodesic dome|dome|1|160 340||
houseboat|riverboat|.8|120 220||
watermill|watermill|1.1|180 360||
container home|container|.8|150 300||
pagoda house|pagoda|.8|190 380||
roundhouse|roundhouse|.8|170 340||
A-frame|A-frame|.8|130 240||
stave house|stave hall|.7|180 360||
pyramid house|pyramid|.6|200 420||
château|château|.7|420 800||
covered bridge home|covered bridge|.7|130 240||
old fire station|firehouse|1|220 420||
`;
// what it became | whose rooms and fittings it takes | needs broad floors
const USES = `
library|old library|
bakery|old bakery|
theater|old theater|1
cinema|old cinema|1
recording studio|old recording studio|
winery|winery|1
brewery|brewery loft|1
distillery|distillery|1
observatory|old observatory|
museum|collector’s house|1
bathhouse|old bathhouse|1
art studio|artist studio|
dance hall|dance studio|1
toy workshop|old toy factory|
candy shop|old candy factory|
flower shop|old greenhouse nursery|
arcade|old arcade|
saloon|old saloon|
restaurant|old restaurant|
diner|diner conversion|
radio station|old radio station|
schoolhouse|old schoolhouse|
laboratory|laboratory|
pottery|pottery works|1
forge|blacksmith’s forge|1
hat shop|old hat shop|
gym|gymnasium|1
newspaper office|old newspaper office|1
apothecary|old pharmacy|
casino|old casino|1
creamery|cheese dairy|
aviary|bird observatory|
clockworks|clockwork house|
tea house|machiya townhouse|
library of maps|sea captain’s house|
music hall|music box palace|
`;
const rows = s => s.trim().split('\n').map(l => l.split('|'));
export function remixKinds(all, bones) { const out = [], by = new Map(all.map(k => [k.n, k])); for (const [host, short, w, a, slim, own] of rows(HOSTS)) { const h = by.get(host); if (!h) continue; for (const [use, key, broad] of rows(USES)) { if (slim && broad || own.split(',').includes(use) || !bones[key] || bones[host] === bones[key]) continue; out.push({ ...h, n: `${short} ${use}`, host: h, remix: key, only: 1, w: +w * .032, a: a.split(' ').map(Number), cat: h.cat === 'grand' ? 'grand' : 'fine' }); } } return out; }
