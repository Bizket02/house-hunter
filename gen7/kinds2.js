// kinds2.js: the places of legend, of the ancient world, the enormous, the travelling, the future and the very small.
// subject | how often | square metres | where | how it is priced and talked about
const T = `
wizard tower|1|110 340|forest hills cliff snow meadow|odd
witch cottage|1|60 170|forest meadow lake|odd
vampire manor|1|260 640|hills forest cliff snow|grand
dwarf hall|1|150 460|hills snow cliff|fine
elf treetop hall|1|90 280|forest tropics|odd
burrow house|1|90 260|meadow hills garden|fine
dragon lair|.7|140 420|hills cliff desert snow|odd
enchanted castle|1|260 720|hills lake cliff meadow|grand
floating citadel|.6|160 460|hills meadow cliff|odd
ice palace|.8|200 560|snow|grand
haunted mansion|1|180 420|hills forest meadow|fine
dark keep|.7|180 460|dry snow cliff desert|odd
mermaid palace|.6|180 480|coast tropics|odd
sky temple|.5|120 320|hills cliff|odd
crystal palace|.7|180 520|snow hills desert|grand
goblin town|.7|120 340|forest hills cliff|odd
druid grove|.6|80 220|forest meadow hills|odd
giant’s castle|.6|300 760|hills cliff meadow|grand
phoenix roost|.4|100 260|desert cliff dry|odd
troll bridge|.6|80 220|hills forest meadow|odd
Roman villa|1.2|180 520|dry garden coast hills|grand
Greek temple house|1|140 420|dry coast cliff hills|fine
Egyptian palace|1|220 640|desert|grand
Viking hall|1.2|140 420|snow coast forest meadow|fine
samurai castle|1|240 680|hills garden forest|grand
Mayan temple|.9|160 460|tropics forest|fine
cliff city|.8|140 420|desert dry cliff|fine
Persian palace|1|260 700|desert dry garden|grand
Khmer temple|.8|200 540|tropics forest|grand
rock-cut temple|.7|160 440|desert dry cliff|fine
broch|.7|120 320|coast hills meadow|fine
crannog|.7|60 200|lake|home
Minoan palace|.7|200 560|coast dry|grand
stone enclosure|.6|120 340|dry meadow hills|fine
terrace house of the Andes|.7|120 320|hills cliff|fine
Mughal pavilion|.8|220 600|garden desert lake|grand
Byzantine palace|.8|220 600|coast dry garden|grand
moon gate palace|.9|220 620|garden lake hills|grand
stadium|.8|460 1100|meadow street2 dry|work
amusement park|.8|240 620|meadow coast dry|work
aquarium|.8|300 760|coast street2 lake|work
dam|.6|320 820|hills forest|work
oil platform|.7|220 560|coast|work
prison|.8|360 900|meadow hills coast dry|work
ski jump|.7|120 340|snow|work
airport terminal|.7|340 900|meadow desert dry|work
grand opera house|.8|380 960|coast street2 garden|grand
suspension bridge|.6|140 380|coast hills|work
launch complex|.6|180 480|desert meadow coast|work
biome domes|.8|220 640|desert meadow snow garden|work
parliament|.7|460 1100|garden street2 lake|grand
cruise ship|.7|420 1000|coast tropics|work
aircraft carrier|.5|420 960|coast|work
power plant|.7|320 860|meadow coast dry|work
theme hotel|.8|380 960|desert coast street2 tropics|grand
container port|.5|180 460|coast street2|work
telescope array|.7|140 380|desert hills snow|work
waterpark|.7|200 520|tropics coast meadow|work
grand railway terminus|.8|360 900|street2 meadow garden|grand
vardo wagon|1|28 60|meadow forest coast|humble
tram home|.9|50 130|street2 meadow garden|home
snowcat home|.7|44 110|snow|humble
walking house|.7|80 220|meadow hills forest snow|odd
stagecoach home|.6|26 56|dry desert meadow|humble
long train home|.9|90 220|meadow dry hills|home
junk boat home|.8|90 240|coast tropics lake|home
traction engine house|.6|60 160|meadow hills|odd
crawler home|.6|160 420|desert dry|odd
tortoise-back house|.5|90 240|meadow forest dry|odd
sleigh house|.6|40 100|snow|humble
land yacht|.6|60 160|desert dry|odd
motorhome|1|36 90|meadow coast forest desert|humble
giant wheel house|.5|70 190|meadow desert hills|odd
airship fleet|.5|80 220|meadow hills cliff|odd
rolling castle|.6|150 400|meadow hills dry|odd
hover home|.7|90 240|coast desert meadow|fine
circus caravan|.6|90 240|meadow garden|odd
seaplane home|.7|70 190|lake coast tropics|home
cyberpunk stack|1|140 420|street2 coast desert|odd
alien hive|.6|120 360|desert dry snow|odd
asteroid base|.6|160 440|desert|odd
underwater city|.7|220 600|coast|odd
arcology|.6|460 1100|desert coast meadow|grand
giant robot home|.7|130 360|desert meadow street2|odd
starship|.9|150 440|desert meadow snow|odd
cloud city|.6|180 500|hills meadow|grand
colony domes|.8|120 340|desert|odd
orbital ring home|.6|200 560|desert snow meadow|odd
crashed starship|.7|110 320|desert forest snow|odd
biotech pod tree|.6|110 320|forest tropics meadow|odd
quantum cube house|.7|130 360|desert meadow coast|fine
terraforming station|.5|180 480|desert dry|work
solar sail house|.6|110 300|desert meadow snow|fine
android workshop|.6|180 460|street2 desert meadow|work
portal gate house|.6|140 380|desert hills snow|odd
moon rover convoy|.6|70 190|desert|odd
gnome burrow|.9|60 190|forest garden meadow|odd
clockwork house|.8|110 300|garden forest meadow|odd
dollhouse mansion|.8|180 440|garden meadow|fine
hedge maze house|.6|110 300|garden meadow|fine
sandcastle palace|.7|180 480|coast tropics desert|odd
toy block castle|.7|140 380|garden meadow|odd
ship in a bottle|.5|90 240|coast lake|odd
birdhouse village|.7|50 160|garden forest meadow|odd
marble run house|.5|110 280|garden meadow|odd
spool and thimble house|.6|90 260|garden meadow|odd
jewelry box home|.6|120 320|garden meadow|odd
inkwell and books house|.6|130 340|garden forest|odd
terrarium house|.7|110 320|garden desert forest|odd
lantern village|.7|90 260|garden forest lake|odd
chessboard palace|.6|160 420|garden meadow|odd
hourglass house|.6|120 300|desert garden|odd
puzzle box house|.6|130 340|garden hills|odd
music box palace|.6|140 380|garden snow|odd
matchbox and bottle-cap town|.6|100 300|garden meadow|odd
acorn and leaf lodge|.7|80 240|forest garden|odd
`;
const NAME = { 'burrow house': 'hill burrow', 'grand opera house': 'opera house', 'grand railway terminus': 'grand railway station', 'tortoise-back house': 'beast-back house', 'airship fleet': 'sky ship', 'seaplane home': 'flying boat home', 'lantern village': 'lantern house', 'birdhouse village': 'birdhouse', 'hedge maze house': 'maze house', 'spool and thimble house': 'sewing box house', 'matchbox and bottle-cap town': 'borrowed things village', 'inkwell and books house': 'stack of books home', 'acorn and leaf lodge': 'acorn lodge', 'terrace house of the Andes': 'Andean terrace house', 'Mughal pavilion': 'Mughal palace' };
export const REALM_KINDS = T.trim().split('\n').map(l => { const [k, w, a, at, cat] = l.split('|'); return { n: NAME[k] || k, w: +w * .95, a: a.split(' ').map(Number), fl: [1, 4], t: {}, forms: null, sites: at, idea: 1, fam: 'realms', subs: 'realms:' + k.replace(/ /g, '_'), cat, realm: 1 }; });
