// bones.js: what a place was built for, and so what it still has. For each type: rooms only it would have, fittings that stay in its main room, and what stands outside.
// names | the rooms it is known for (one is always there) | rooms that go with them | fittings in the main room | outside
import { RNG, hash } from './core.js';
// rooms that exist only where they belong. Same line format as rooms.js
export const OWN_ROOMS = `
auditorium=auditorium;26 44 170 4.6 0;s;lux;velvet;!bigstage >cinema|royalbox*2 spotlight*2 candelabra*2 curtainwall marquee
cinemahall=screening hall;22 38 150 4 0;s;lux;velvet;!bigscreen >cinema|marquee filmcans popcorn curtainwall*2 speaker*2
foyer=theater foyer;12 22 60 3 0;s;lux;grand;!ticketbooth barrier|marquee popcorn bar banquette plinth mirrorwall
projection=projection room;6 11 26 2.4 0;s;old;dark;!projector filmcans|filmcans*2 desk armchair projector
bankhall=banking hall;18 32 120 3.8 0;s;lux;grand;!teller*2|teller coinscale barrier bench clockpost safe flagstand
bankvault=bank vault;9 17 60 2.9 0;s;lux;metal;!vaultdoor depositwall|depositwall*2 goldbars*2 safe casetable:coin coinscale
courtroom=courtroom;24 40 140 4.4 0;s;old;wood;!judgebench jurybox|pew*3 flagstand*2 clockwall
chambers=judge’s chambers;10 18 40 2.8 1;s;old;wood;desk ladderlib|ladderlib shelves*2 armchair*2 flagstand hearth safe
firebay=engine bay;34 58 200 4.4 0;s;work;concrete;!fireengine turnoutrack|hosereel*2 turnoutrack lockers toolchest
watchroomf=watch room;8 14 34 2.6 0;s;work;brick;!switchboard turnoutrack|hosereel lockers maptable bench
cellblock=cell block;16 30 110 3.4 0;s;work;concrete;!jailcell*2|jailcell*2 lockers bench desk
wardr=old ward;16 30 110 3.3 0;s;;tile;!hospitalbed*2|hospitalbed*3 privacyscreen*2 medcart
operating=operating theater;10 18 44 3 0;s;;tile;!optable medcart|medcart cabinetof laundrysink privacyscreen lockers
dispensary=dispensary;8 14 34 2.6 0;s;old;tile;!apothecary medcart|apothecary cabinetof tillcounter privacyscreen
classr=classroom;16 28 80 3.4 1;s;old;plain;!chalkboard >schooldesk|globe2 lockers skeleton shelves
lockerhall=locker hall;8 16 60 2.4 0;s;;checker;!lockers*2|lockers*3 bench cabinetof:trophy
readinghall=reading hall;22 40 150 3.8 0;s;lux;wood;!ladderlib*2 readingtable|ladderlib*3 cardcatalog globe2 armchair*2 bookarch
bookstacks=book stacks;10 20 80 2.8 0;s;old;wood;!ladderlib*3 cardcatalog|ladderlib*4 scribedesk armchair
scriptorium=scriptorium;10 18 50 2.9 0;s;old;stone;!scribedesk*2|scribedesk*3 shelves candelabra tapestry chest
mailroom=sorting room;10 18 50 2.9 0;s;old;wood;!mailwall|mailwall*2 teller sacks*2 table
exchangeroom=switchboard room;10 18 60 2.9 0;s;old;plain;!switchboard*2|switchboard*3 desk clockwall lockers
newsroom=newsroom;12 22 70 3 0;s;old;plain;!newsdesk*2|newsdesk*3 printpress corkboard clockwall cabinet
waitinghall=waiting hall;16 28 110 3.5 0;s;old;grand;!departures bench*2|ticketbooth clockpost luggagecart bench*2 teller
diningcar=dining car;9 16 44 2.6 0;s;lux;velvet;!trainseat*2|trainseat*3 bar barstool*2
departurelounge=departure lounge;14 26 100 3.3 0;s;new;plain;!gateseats*2 departures|gateseats*2 checkin bar luggagecart
turbinehall=turbine hall;24 44 170 4 0;s;work;metal;!turbine|turbine switchgear*2 gears boiler cablespool
switchroom=switch room;8 15 50 2.6 0;s;work;metal;!switchgear|switchgear*2 console2 gears cablespool
machinefloor=machine floor;20 38 170 3.8 0;s;work;concrete;!conveyor pressmachine|pressmachine conveyor*2 cablespool*2 gears toolchest workbench
stillroom=still room;14 26 90 3.3 0;s;work;brick;!copperstill|copperstill*2 barrelrow barrel*2 sacks
brewhall=brewhouse;14 26 90 3.3 0;s;work;tile;!copperstill vat|vat*2 barrelrow tillcounter sacks bar
presshouse=press house;12 22 80 3.1 0;s;farm;stone;!winepress barrel*2|winepress barrelrow winerack*2 tasting
millfloor=grinding floor;12 22 70 3.2 0;s;work;wood;!millstones|sacks*3 gears gearwork barrel
loomhall=loom hall;14 26 110 3.4 0;s;work;wood;!loom*2|loom fabricwall*2 dryingrack cablespool sacks
furnaceroom=furnace hall;14 26 100 3.3 0;s;work;brick;!forge anvil|kiln barrel gears toolrack workbench minecart
minehead=mine room;10 19 60 3 0;s;work;stone;!minecart|minecart ropewheel barrel toolrack lockers crystalcluster
carshop=repair shop;20 34 120 3.8 0;s;work;concrete;!carlift|car toolchest*2 motorbike workbench rack
apothecaryr=apothecary;10 18 50 2.9 0;s;old;wood;!apothecary tillcounter|apothecary*2 cabinetof coinscale
hatshop=hat shop;10 18 50 2.9 0;s;old;wood;!hatwall tillcounter|hatwall*2 mannequin mirrorwall
candyshop=candy shop;10 18 50 2.9 0;s;fun;pink;!candywall tillcounter|candywall*2 icecream popcorn barstool*2
toyshop=toy shop;12 22 60 3 0;s;fun;play;!traintable|dollhouse rocker teddy*2 cabinetof:robot cabinetof:car tillcounter
florist=flower shop;10 18 50 2.9 0;s;calm;pale;!flowerstand*2|flowerstand planter*2 tillcounter potting
grocer=general store;12 24 80 3 0;s;old;wood;!tillcounter producestand|pantry*2 sacks*2 producestand barrel candywall
fishshop=fish counter;10 18 50 2.9 0;s;old;tile;!fishslab|tillcounter iceblocks netrack barrel
recordshop=record shop;11 20 60 2.9 0;s;fun;dark;!recordbins*2|recordwall*2 tillcounter neon turntables guitarwall
dinerroom=diner;11 20 70 3 0;s;fun;checker;!dinerbooth|dinerbooth*3 jukebox bar barstool*3 neon
kitchenpro=restaurant kitchen;9 17 50 2.8 0;s;work;tile;!chefrange|butcher*2 rack counter pantry chefrange
icestore=ice store;8 16 50 2.8 0;s;old;stone;!iceblocks|iceblocks*2 sacks barrel toolrack
lanternroom=lantern room;8 14 40 2.9 0;s;calm;metal;!lightlens|telescope bench weatherdesk
weatherr=weather room;8 14 36 2.7 0;s;old;wood;!weatherdesk|telescope maptable globe2 desk
domeroom=telescope dome;11 21 80 3.5 0;s;calm;dark;!bigscope|orrery desk maptable shelves
netroom=net loft;10 18 60 2.9 0;s;old;wood;!netrack*2|anchor barrel canoe fishing chest
nave=nave;24 42 170 4.2 0;s;old;stone;!altar >pew|stainedglass*3 organ pulpit candelabra*2 confessional
vestry=vestry;7 13 34 2.5 0;s;old;stone;!confessional|wardrobe candelabra chest stainedglass
stateroom=reception room of state;14 26 100 3.4 0;s;lux;grand;!flagstand*2 lounge|barrier plinth*2 desk mirrorwall candelabra
swimhall=swimming hall;30 56 200 4.6 0;s;lux;tile;loungerow|loungerow*3 lockers*2 bench towels
changing=changing rooms;8 15 50 2.5 0;s;;tile;!lockers*2|lockers*2 bench*2 towels
commentary=commentary box;8 14 34 2.6 0;s;new;dark;!mic monitors|desk monitors armchair corkboard
bigtop=circus ring;18 34 120 4 0;s;fun;velvet;!bigstage|spotlight*2 chest pew*2 drums curtainwall
rinkside=skate hall;18 34 120 3.8 0;s;fun;palefloor;!discoball jukebox|lockers*2 bench*2 neon*2 dinerbooth
tankhall=tank hall;14 26 110 3.4 0;s;calm;night;!aquarium*3|aquarium*3 terrarium bench*2
meadhall=mead hall;24 44 200 4.1 0;s;old;wood;!longhearth|longTable shieldwall*3 throne barrel*2 antlers*2 chest
triclin=dining room of couches;14 26 90 3.8 0;s;lux;grand;!triclinium|amphorae*2 godstatue plinth brazier*2 fountain
shrine=shrine;8 16 70 2.8 0;s;old;stone;!godstatue brazier*2|altar amphorae hieroglyphs tapestry
painted=painted chamber;10 20 80 3 0;s;lux;stone;!hieroglyphs*2|sarcophagus godstatue amphorae brazier hoard
tatami=tatami room;8 16 60 2.8 0;s;calm;pale;!lowtable shoji|shoji samuraiarmor plinth:bonsai tapestry
dojo=dojo;14 28 120 3.4 0;s;calm;palefloor;!samuraiarmor swords|swords samuraiarmor shoji yogamat*2
suncourt=hall of the sun;12 24 100 3.3 0;s;old;stone;!sunstone|throne brazier*2 godstatue amphorae crystalcluster
bathhall=bath hall;18 34 130 3.8 0;s;lux;stone;!hottub|coldplunge bench*2 amphorae godstatue fountain planter*2
roundhall=hall of the round table;18 32 120 4 0;s;grand;stone;!roundtable|shieldwall*2 armor*2 tapestry*2 hearth
spelllib=spell library;11 20 80 3 0;s;odd;wood;!spellbook ladderlib|potionshelf crystalcluster ladderlib*2 globe2 orrery
potionroom=potion room;8 15 50 2.8 0;s;odd;stone;!potionshelf cauldron|potionshelf*2 broomrack labbench spellbook
scrying=scrying room;9 17 60 2.9 0;s;odd;night;!moonwell|crystalcluster*2 crystalball candelabra*2 tapestry
hatchery=hatchery;8 16 70 2.7 0;s;odd;stone;!dragonegg|dragonegg brazier*2 hoard crystalcluster
crystalroom=crystal chamber;8 16 70 2.7 0;s;odd;stone;!crystalcluster*3|crystalcluster*2 moonwell bench
greatforge=great forge;14 26 100 3.3 0;s;work;stone;!forge anvil brazier|anvil minecart toolrack shieldwall hoard
bridgedeck=bridge;12 24 100 3.2 0;s;odd;metal;!captainchair console2|console2*2 holotable monitors server
cryobay=cryo bay;8 16 70 2.7 0;s;odd;metal;!cryopod*2|cryopod*3 medcart console2
reactorcore=reactor room;10 19 80 3 0;s;odd;metal;!reactor|switchgear console2 server generator
airlockr=airlock;7 13 40 2.6 0;s;odd;metal;!airlock|lockers mechsuit rack
suitbay=suit bay;10 19 80 2.9 0;s;odd;concrete;!mechsuit*2|droidbay toolchest workbench airlock
robotbay=robot bay;9 17 60 2.8 0;s;odd;concrete;!droidbay|droidbay solder workbench printer3d
specimens=specimen lab;9 17 60 2.8 0;s;odd;tile;!specimentank*2|specimentank*2 labbench incubator console2
brood=brood chamber;8 16 70 2.8 0;s;odd;stone;!eggpods*2|eggpods*2 specimentank crystalcluster
neonbar=neon bar;11 20 70 3 0;s;fun;dark;!bar barstool*3|neon*3 holotable banquette arcade
spoolparlor=borrowers’ parlor;9 17 60 2.9 0;s;fun;warm;!spooltable buttonstools|teacupchair*2 matchboxchest pencilstand cardhouse
clockworks=works of the clock;9 17 60 2.8 0;s;old;brick;!gears gearwork|gears*2 clockwall clockpost
`;
const LIST = `
old theater,old ballroom|auditorium|foyer dressing costume|ticketbooth barrier|billboard lamps
grand opera house|auditorium|foyer dressing costume harproom ballroom|barrier royalbox|billboard lamps fountain
old cinema,drive-in|cinemahall|projection foyer|ticketbooth filmcans|billboard kiosk
old bank|bankhall bankvault|homeoffice meeting vault|teller coinscale|lamps clockpole
old courthouse,judge’s house,parliament|courtroom|chambers readinghall stateroom|flagstand clockpost|lamps lions flag
town hall,guildhall,embassy,customs house|stateroom|courtroom chambers meeting|flagstand clockpost|flag lamps lions
old fire station|firebay|watchroomf lockerhall gymn|hosereel turnoutrack|hosetower bell flag
lifeboat station|boatroom netroom|watchroomf gearroom|netrack anchor|buoys flag boat
old railway station,grand railway terminus,tram shed,locomotive roundhouse,goods shed,signal box|waitinghall|diningcar ticket mailroom|departures luggagecart clockpost|rails semaphore platformseats clockpole
train carriage home,long train home,tram home|diningcar|library bridgedeck|trainseat luggagecart|semaphore platformseats
old post office|mailroom|homeoffice exchangeroom|mailwall|postbox lamps
telephone exchange|exchangeroom|switchroom homeoffice|switchboard|mast
old library,old college|readinghall|bookstacks classr scriptorium|cardcatalog readingtable|lamps lions
old schoolhouse|classr|lockerhall readinghall gymn|chalkboard lockers|playground bell flag
student house,hostel,old barracks|dorm|lockerhall classr meeting|lockers|benches
abbey,convent,monastery,cliffside monastery|nave scriptorium|chapel vestry banquet brewery apiary|scribedesk candelabra|graves plots bell cloister
converted church,converted chapel,chapel conversion,rectory|nave|vestry organroom|pulpit stainedglass|graves bell
old jail,prison|cellblock|homeoffice lockerhall|jailcell|guardtower wallwire
fort,castle,crusader keep,manor,peel tower,fortified farmhouse,moated manor|roundhall armory|throneroom banquet dungeon|armor shieldwall|cannon banners stocks
old hospital,mountain sanatorium,doctor’s house|wardr operating|dispensary lab|medcart privacyscreen|benches parkedcar
old pharmacy|apothecaryr dispensary|lab storeroom|apothecary|lamps signboard
old hat shop|hatshop|tailor storeroom|hatwall|signboard lamps
old general store,farm shop,old supermarket,shop with a flat above,shophouse|grocer|florist storeroom fishshop|producestand tillcounter|signboard barrels crates
market hall,corn exchange|grocer florist|fishshop candyshop meeting|producestand flowerstand|crates stalls clockpole
old department store|hatshop recordshop|toyshop shopfloor tailor|tillcounter mannequin|billboard lamps
old candy factory|candyshop|machinefloor kitchenpro|candywall conveyor|signboard stacktower
old toy factory|toyshop|machinefloor woodshop|traintable conveyor|signboard crates
old piano factory|band|woodshop recording|piano2 harp|crates signboard
old boot factory|machinefloor|shoes tailor|pressmachine conveyor|stacktower crates
factory conversion,cannery,paper mill,warehouse loft,studio loft,foundry|machinefloor|furnaceroom lockerhall storeroom|conveyor pressmachine gears|stacktower drums crates
textile mill,silk mill|loomhall|machinefloor storeroom|loom|stacktower crates
print works,old newspaper office|newsroom printshop|darkroom machinefloor|newsdesk printpress|signboard crates
power station loft,old power plant,power plant,dam|turbinehall|switchroom control|switchgear turbine|pylon stacktower drums
old pump station|turbinehall|switchroom hydrob|valves switchgear|tankrow
brewery loft,hop barn,cider house|brewhall|wine pubroom|copperstill|beertables barrels
distillery|stillroom|whiskey wine barroom|copperstill|barrels stacktower
winery,vineyard house,finca,mas,quinta|presshouse|wine whiskey|winepress|vines barrels
olive mill|presshouse|storeroom kitchenpro|amphorae winepress|barrels millstonepile
watermill,granary,windmill,windmill house,rice barn|millfloor|bakery granaryr storeroom|millstones|millstonepile wagon
sawmill|woodshop|workshop storeroom|gears|logs wagon
blacksmith’s forge|furnaceroom metalshop|storeroom tackroom|anvil|wagon barrels
glassworks,brickworks,pottery works,kiln conversion|furnaceroom potteryr|storeroom painting|kiln|kilnpots stacktower
tannery,tobacco barn,smokehouse|smokehse|workshop storeroom|barrel|hayrick wagon
old bakery,cooking school|bakery kitchenpro|pantryroom coffee|ovenbrick|signboard beertables
old dairy,cheese dairy|cheese dairy|pantryroom storeroom|churn|churns paddock
old restaurant,oyster house|kitchenpro barroom|fishshop wine|bar|beertables signboard
diner conversion|dinerroom|kitchenpro|jukebox|billboard parkedcar
motel conversion|dinerroom games|laundry|neon|billboard parkedcar poolside
old saloon,old stagecoach inn,country pub|pubroom|casino barroom bunkroom|bar barrel|wagon hitching beertables
old casino|casino|barroom vault auditorium|roulette|billboard fountain
nightclub conversion|djroom|barroom disco neonbar|turntables|billboard
old arcade,amusement park|arcadehall|candyshop toyshop bigtop|arcade|kiosk billboard carousel
bowling alley|rinkside|dinerroom arcadehall|jukebox|billboard parkedcar
roller rink|rinkside disco|dinerroom arcadehall|jukebox lockers|billboard
swimming baths,old bathhouse,old pool house|bathhall swimhall|changing sauna spa plunge|lockers|poolside lamps
gymnasium,sports pavilion,tennis club,golf clubhouse|gymn changing|trophy lockerhall barroom|lockers|court scoreboard flag
stadium|changing commentary|trophy gymn barroom|lockers flagstand|scoreboard gates lamps
old recording studio,music house|recording|band instrumentmk|mixing|signboard
old radio station|radioroom recording|newsroom switchroom|mic switchboard|mast
gas station conversion,bus depot,parking garage loft,car showroom,garage apartment|carshop|cargallery motorshop|car toolchest|parkedcar drums tyrepile
aircraft hangar,aviator’s house,seaplane base|carshop departurelounge|robotics maproom|propeller workbench|landingpad windsock drums
old airport terminal,airport terminal,control tower conversion|departurelounge|control barroom gamer|departures gateseats|landingpad windsock
airplane home,helicopter home,shuttle home,seaplane home|departurelounge bridgedeck|barroom|gateseats console2|landingpad windsock
old ferry terminal,cruise ship|departurelounge|captain barroom stageroom|departures anchor|buoys benches
border post,toll house|homeoffice|watchroom cellblock|barrier|gates flag
old observatory,observatory house,observatory home,astronomer’s house,telescope array|domeroom|orreryr maproom|bigscope|dish benches
weather station,polar research station,field station,weather lookout|weatherr|lab radioroom gearroom|weatherdesk|vane mast
lighthouse,rock lighthouse,old lightship station,lighthouse keeper’s house|lanternroom|weatherr netroom captain|lightlens|buoys anchorstone
net loft,fishing hut,boathouse,sail loft,rope works,old whaling station,shipyard shed,fishing lodge|netroom boatroom|weatherr workshop fishshop|netrack anchor|nets buoys anchorstone boat
yacht club,sea captain’s house,ship home,yacht on land,shipwreck home,junk boat home,narrowboat,houseboat,aircraft carrier|captain|netroom maproom weatherr|shipwheel anchor|anchorstone buoys
submarine home,oil platform|bridgedeck switchroom|airlockr captain|console2 valves|drums buoys
ice house|icestore|storeroom kitchenpro|iceblocks|wagon
old greenhouse nursery,greenhouse home,botanist’s house,orangery,biome domes|florist conserv|pottingr butterfly growroom|flowerstand planter|greenhouse plots
stable conversion,riding school,coach house,carriage house,ranch house,cattle ranch|tackroom|saddle workshop|tack|hitching wagon paddock
barn conversion,barndominium,pole barn home,gambrel barn house,monitor barn home,farmhouse,sheep station,homestead,masseria,cortijo|dairy pottingr|workshop pantryroom|churn|wagon hayrick paddock
mine conversion,miner’s cottage,old assay office|minehead|vault workshop|minecart|orecart
data center conversion|serverroom|control powerroom|server|mast
laboratory|lab specimens|madlab serverroom|labbench|tankrow
office building|meeting homeoffice|callroom gymn|monitors|benches lamps
silo house,water tower conversion,gasometer conversion,cooling tower conversion|switchroom|hydrob orreryr|valves gears|tankrow drums
clock tower home|clockworks|clockshop bookstacks|gears|lamps
bunker conversion,sea fort|control bunkerlive|armory radioroom|console2|guardtower searchlight
rocket house,launch complex|bridgedeck|airlockr suitbay reactorcore|captainchair|landingpad tankrow searchlight
space station,lander,colony domes,asteroid base,orbital ring home,moon rover convoy|bridgedeck airlockr|cryobay growroom suitbay reactorcore|console2 airlock|rover dish solarfield
starship,crashed starship|bridgedeck|cryobay reactorcore airlockr specimens|captainchair|landingpad pods
cloud city,arcology,terraforming station,solar sail house|reactorcore growroom|bridgedeck robotbay neonbar|holotable|solarfield pods
underwater city|tankhall bridgedeck|reactorcore specimens airlockr|holotable|pods
cyberpunk stack|neonbar|robotbay serverroom arcadehall|neon holotable|drums crates
alien hive,biotech pod tree|brood|specimens crystalroom|eggpods|pods eggsout
giant robot home,android workshop|robotbay suitbay|bridgedeck reactorcore|droidbay|droidparts crates
quantum cube house,portal gate house|teleportr scrying|orreryr madlab|holotable crystalcluster|crystals
aquarium|tankhall|specimens teleportr boatroom|aquarium|fountain gates
ski jump,ski chalet,ski patrol hut,chalet hotel,snowcat home|skiroom|sauna lockerhall|skis|snowmen logs
suspension bridge,bridge house,covered bridge home,viaduct home,troll bridge|homeoffice|workshop watchroom|gears|lamps
theme hotel,grand seaside hotel,small hotel,boutique hotel|barroom casino|spa auditorium ballroom|luggagecart|poolside lamps fountain
container port|storeroom|workshop control|cablespool|crates drums
waterpark|swimhall|changing spa|lockers|poolside
circus caravan|bigtop|costume candyshop|chest|kiosk wagon banners
vardo wagon,shepherd’s hut,caravan,glamping tent,tipi,yurt|fortune|readnook|globe2|campfire wagon
motorhome,bus conversion,double-decker home|readnook|gamer|recordwall|campfire chairs
crawler home,rolling castle,giant wheel house,traction engine house,walking house,dig machine home|switchroom clockworks|workshop control|gears valves|drums crates
hover home,land yacht,airship fleet,airship home,hot-air balloon home|bridgedeck captain|maproom weatherr|shipwheel|windsock landingpad
sleigh house|skiroom|workshop sauna|toybox|snowmen logs
stagecoach home|barroom|storeroom|luggagecart|hitching wagon
tortoise-back house|jungle|observ apiary|planter|totem
machiya townhouse,minka farmhouse,tea house,hanok,ryokan,gassho farmhouse,samurai castle,zen retreat|tatami dojo|tearoom bathhall meditate|shoji samuraiarmor|stonelamps torii bonsais
pagoda house,siheyuan,tulou,shikumen,moon gate palace,wada|tearoom shrine|bathhall maproom|shoji|lions stonelamps
riad,haveli,dar,kasbah,palace,tower house of the desert,windcatcher house,Persian palace,Mughal pavilion|bathhall|sculptures jungle throneroom|amphorae|fountain palmpots
palazzo,château,stately home,country house,mansion,hunting palace,Byzantine palace|ballroom|stateroom twostorylib chapel|plinth|lions fountain topiary
hunting lodge,hunting cabin,shooting box,gamekeeper’s cottage,safari lodge,great camp|hunting|gearroom whiskey|antlers|logs totem
Roman villa,Greek temple house|triclin bathhall|shrine painted|amphorae godstatue|obelisks fountain amphorapots
Egyptian palace,pyramid house,obelisk house|painted|shrine treasure throneroom|hieroglyphs godstatue|sphinxes obelisks palmpots
Viking hall,long house,stave house,longhouse on stilts|meadhall|armory brewery sauna|shieldwall longhearth|shieldposts runes logs
Mayan temple,terrace house of the Andes|suncourt|shrine treasure painted|sunstone brazier|braziers totem
cliff city,stone enclosure,adobe house|shrine|potteryr storeroom suncourt|amphorae|kilnpots braziers
Khmer temple,rock-cut temple,sky temple|shrine|bathhall treasure meditate|godstatue|lions stonelamps braziers
broch,crannog,pit house,roundhouse,blackhouse|meadhall|weaving smokehse|longhearth|runes hayrick
Minoan palace|painted triclin|bathhall storeroom|amphorae|amphorapots braziers
wizard tower,enchanted castle,floating citadel|spelllib|potionroom scrying observ|spellbook potionshelf|crystals cauldronfire runes
witch cottage,hollow tree home,living tree house|potionroom|scrying pottingr|potionshelf broomrack|cauldronfire mushrooms
vampire manor,haunted mansion,dark keep|vampire crypt|dungeon organroom scrying|coffin candelabra|graves braziers
dwarf hall|greatforge meadhall|treasure minehead armory|anvil shieldwall|orecart braziers runes
elf treetop hall,druid grove,natural-form house|scrying|jungle harproom crystalroom|moonwell|mushrooms runes crystals
burrow house,gnome burrow,acorn and leaf lodge,nest house|spoolparlor|pantryroom pubroom|teacupchair|mushrooms plots teacups
dragon lair,phoenix roost|hatchery|treasure greatforge|dragonegg|bones braziers
giant’s castle,goblin town|meadhall|dungeon treasure cheese|roundtable|bones banners stocks
ice palace,igloo|crystalroom|throneroom icestore|crystalcluster|crystals snowmen
mermaid palace|tankhall|treasure bathhall|aquarium|crystals
crystal palace|crystalroom|scrying throneroom|crystalcluster|crystals
clockwork house,hourglass house|clockworks|clockshop|gears|dominoes
dollhouse mansion,toy block castle|toyshop playroom|ballroom spoolparlor|dollhouse|blocks dominoes
hedge maze house,sandcastle palace,birdhouse village,lantern village|spoolparlor|conserv aviary|cardhouse|topiary lamps
ship in a bottle|captain|maproom|shipwheel|anchorstone
chessboard palace,puzzle box house,marble run house|games|twostorylib spoolparlor|chess|chessmen dominoes
music box palace,jewelry box home|harproom|ballroom treasure|harp|topiary lamps
inkwell and books house|readinghall|scriptorium writing|scribedesk|pencilfence
terrarium house,matchbox and bottle-cap town,spool and thimble house,giant object house|spoolparlor|sewingr growroom|spooltable buttonstools|teacups pencilfence blocks
artist studio,sculptor’s studio,pottery studio,writing retreat,photographer’s loft|painting sculptst|potteryr writing photo|easel|kilnpots
dance studio,yoga retreat,wedding venue,spa|dance bathhall|yoga spa changing|mirrorwall|benches topiary
bird observatory,jungle lodge|aviary|watchroom reptile|cage|totem
collector’s house,folly|museum|maproom collection|vitrine|obelisks
experimental house,futuristic house,smart home,3D-printed house|robotics|gamer growroom|holotable|solarfield
creature house|jungle reptile|aquar aviary|terrarium|bones
`;
const MAP = {}; for (const l of LIST.trim().split('\n')) { const [n, star, more, fix, out] = l.split('|'); for (const k of n.split(',')) MAP[k] = { star: star.split(' ').filter(Boolean), more: (more || '').split(' ').filter(Boolean), fix: (fix || '').split(' ').filter(Boolean), out: (out || '').split(' ').filter(Boolean) }; }
export const BONES = MAP;
const mix = (r, L) => L.map(k => [r.n(), k]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
// what this one property kept: drawn from its type's list by its own seed, so two of a type rarely keep the same things
export function bonesOf(P) { if (P._bones !== undefined) return P._bones; const kd = P.D.kind, n = P.D.bodyO?.id, e = MAP[kd.remix] || MAP[P.D.bodyO?.key] || MAP[kd.n] || MAP[n]; if (!e) return P._bones = null; const r = RNG(hash(P.seed + 'bones')); return P._bones = { star: mix(r, e.star), more: mix(r, e.more), fix: mix(r, e.fix), out: mix(r, e.out) }; }
