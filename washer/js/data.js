'use strict';
// Super Splash: game data (areas, level recipe, shop, nozzles, story)
const GROUND = 460;
// ponds in the ground (v1.32): water surface, pond bottom, and the underwater tunnels between ponds
const LAKE_SURF = GROUND + 30, LAKE_BOT = GROUND + 270, TUN_TOP = GROUND + 165, TUN_BOT = GROUND + 270;

const NOZZLES = {
  fan:   { name: 'Fan',   color: '#36c25b', r: 20, range: 1,    pow: 1 },
  jet:   { name: 'Jet',   color: '#ef4a3c', r: 11, range: 1,    pow: 1.8 },
  wide:  { name: 'Wide',  color: '#f2f2f2', r: 32, range: 0.85, pow: 0.8 },
  turbo: { name: 'Turbo', color: 'rainbow', r: 28, range: 1,    pow: 1.8 }
};
// Spray reach is the same for everyone (upgrades only add power), so high-up things need climbing.
const MAX_REACH = 300;
// Things standing this high above the ground can only be washed when the kid is up near them (feet at most CLIMB_GAP below their base).
const HIGH_ABOVE = 100, CLIMB_GAP = 85;
const NOZZLE_ORDER = ['fan', 'jet', 'wide', 'turbo'];
const NOZZLE_COST = { jet: 20, wide: 45, turbo: 120 };
const PRESSURE = [
  { psi: 1500, pow: 1,    range: 250 },
  { psi: 2000, pow: 1.35, range: 275 },
  { psi: 2700, pow: 1.75, range: 300 },
  { psi: 3400, pow: 2.2,  range: 325 },
  { psi: 4200, pow: 2.8,  range: 350 },
  { psi: 5000, pow: 3.4,  range: 375 }
];
const PRESSURE_COST = [30, 60, 100, 150, 220];
const TANK = [100, 150, 210, 280, 360];
const TANK_COST = [20, 45, 80, 120];
// extras (v1.30): soap needs Pressure maxed; the fire hose hooks onto red hydrants
const SOAP_COST = 200, HOSE_COST = 150, LONGHOSE_COST = 100, HUGEHOSE_COST = 250;
// fire hose reach from its hydrant before it unhooks; the Long hose (v1.35, needs the Fire hose) doubles it, the Giant hose (v1.43, needs the Long hose) makes it 4x
const HOSE_LEN = 450;
// coins floating in rows (coin rows, tunnels) are worth 5 each (v1.43)
const ROW_COIN = 5;
// gadgets (v1.36): jet boots hover, water balloons, rainbow water (looks only)
const BOOTS_COST = 150, RAINBOW_COST = 60, SHOWER_COST = 100, BALLOON_COST = 120; // SHOWER_COST, BALLOON_COST: only for refunding removed items (v1.49, v1.53)
const JET_TIME = 1.2, JET_UP = 2, JET_UP_COST = [120, 200, 300]; // seconds of hover per jump; +2 s per jet boots power upgrade (3, v1.48)
// storm machine (v1.37): each refill is one thunderstorm, here and now, washing monsters (and Sir Sludgington) in its area
const STORM_COST = 250, STORM_REFILL_COST = 40, STORM_MAX = 9;  // the machine comes with 1 storm; refills up to STORM_MAX
const STORM_ON = false; // storm machine hidden (v1.53, owner may bring it back): no shop rows, no tool button, no hint; set true to restore
const STORM_TIME = 8, STORM_W = 600, STORM_POW = 1.6; // seconds, half-width of the rain, monster (and boss) damage/s
const HATS = { none: 0, cap: 15, helmet: 25, cowboy: 30, pirate: 40, wizard: 45, propeller: 60, crown: 80 };
const HAT_NAMES = { none: 'No hat', cap: 'Cap', helmet: 'Fire helmet', cowboy: 'Cowboy hat', pirate: 'Pirate hat', wizard: 'Wizard hat', propeller: 'Propeller hat', crown: 'Crown' };
const WCOLORS = { yellow: ['#ffc928', 0], red: ['#ef4a3c', 10], blue: ['#3a8cf0', 10], green: ['#43c46b', 10], purple: ['#9b5de5', 15], pink: ['#ff7eb6', 15] };

// 10 areas x 3 levels. The 3rd level of each area ends with a Sir Sludgington fight.
// ground: the things to wash, in order; up high there are only coins and treasure chests (v1.41)
const AREAS = [
  { name: 'Sunny Street', theme: 'street', dirt: 'mud', block: 'crate', icon: 'house', scenes: [
    // story: a walk down a sunny morning street
    { name: 'Sunny Street', story: true, ground: [['house', 0], ['mailbox'], ['car', 0], ['doghouse'], ['fence'], ['lemonade'], ['house', 2], ['kiddiepool'], ['grill'], ['birdbath'], ['car', 3], ['treehouse'], ['mower'], ['house', 1], ['redwagon'], ['trash'], ['bike'], ['car', 2]] },
    // story: Saturday on Garage Lane: fixing, tinkering, a yard sale, a camper getting ready for a trip
    { name: 'Garage Lane', story: true, ground: [['garage'], ['car', 1], ['toolbench'], ['motorcycle'], ['hoop'], ['garagesale'], ['van'], ['redwagon'], ['rv'], ['boat', 0], ['house', 1], ['grill'], ['car', 2], ['mower'], ['doghouse'], ['fence'], ['mailbox'], ['bike']] },
    // story: shops at the corner: bus stop, newspapers, fruit, flowers, a cafe, the market
    { name: 'Corner Market', story: true, ground: [['busstop'], ['bus', 0], ['newsstand'], ['shop', 0], ['fruitstand'], ['flowerstand'], ['cafe'], ['shop', 1], ['vending'], ['bench'], ['car', 4], ['trash'], ['mailbox'], ['car', 2]] } ] },
  { name: 'Puddle Park', theme: 'park', dirt: 'mud', block: 'crate', icon: 'fountain', scenes: [
    // story (v1.32): a morning at the park: strollers, the playground, the splash pad, a hot dog for lunch
    { name: 'Playground', story: true, ground: [['stroller'], ['bench'], ['slide'], ['swing'], ['sandbox'], ['springrider'], ['seesaw'], ['splashpad'], ['merrygo'], ['monkeybars'], ['tires'], ['hotdog'], ['picnic'], ['drinkfountain'], ['climbwall'], ['playhouse'], ['tunnel'], ['balloonstand'], ['icecream', 1], ['trash'], ['bike'], ['fence']] },
    // story: boats and ducks around the pond (always has ponds with tunnels)
    { name: 'Duck Pond', story: true, lake: true, ground: [['boatrental'], ['duckhouse'], ['swanboat'], ['footbridge'], ['frogstatue'], ['bench'], ['fountain'], ['boat', 0], ['statue'], ['birdbath'], ['picnic'], ['birdhouse'], ['gazebo'], ['stroller'], ['lemonade'], ['trash'], ['bike'], ['boat', 1]] },
    // story: an evening walk through the flower garden
    { name: 'Flower Garden', story: true, ground: [['rosearch'], ['tulipbed'], ['gazebo'], ['sunflowers'], ['wheelbarrow'], ['greenhouse'], ['beehive'], ['topiary'], ['birdbath'], ['garden'], ['birdhouse'], ['bench'], ['picnic'], ['flowerstand']] } ] },
  { name: 'Big City', theme: 'city', dirt: 'soot', block: 'crate', icon: 'shop', scenes: [
    // story (v1.32): a busy morning downtown: buses, traffic lights, pizza, a taco truck
    { name: 'Downtown', story: true, ground: [['busstop'], ['bus', 0], ['trafficlight'], ['car', 4], ['newsstand'], ['pizzeria'], ['phonebooth'], ['foodtruck'], ['cafe'], ['bikeshare'], ['shop', 1], ['hotdog'], ['billboard'], ['car', 1], ['vending'], ['bench'], ['mailbox'], ['trash'], ['bus', 1], ['car', 2]] },
    // story: a day on the building site, from the site office to the steamroller
    { name: 'Construction Site', story: true, ground: [['siteoffice'], ['cones'], ['digger'], ['crane'], ['dumptruck'], ['portapotty'], ['mixer'], ['pipestack'], ['bulldozer'], ['steamroller'], ['toolbench'], ['van'], ['trash'], ['foodtruck']] },
    // story: the fire station and its helpers
    { name: 'Fire Station', story: true, ground: [['firehouse'], ['firetruck'], ['firedog'], ['hosereel'], ['ambulance'], ['watertower'], ['policecar'], ['bell'], ['car', 4], ['trafficlight'], ['bench'], ['mailbox']] } ] },
  { name: 'Sandy Beach', theme: 'beach', dirt: 'sand', block: 'stone', icon: 'lighthouse', scenes: [
    { name: 'Boardwalk', story: true, ground: [['busstop'], ['bus', 1], ['bikeshare'], ['surfshop'], ['surfrack'], ['hut', 0], ['bench'], ['icecream', 0], ['beachshower'], ['arcade'], ['popcorn'], ['trash'], ['hut', 1], ['foodtruck'], ['lifeguard'], ['bench'], ['car', 2], ['vending']] },
    { name: 'Harbor', story: true, ground: [['baitshop'], ['boat', 0], ['pickup', 1], ['forklift'], ['container', 0], ['boat', 1], ['jetski'], ['boatrental'], ['crane'], ['container', 2], ['van'], ['boat', 2], ['policecar'], ['bench'], ['lighthouse'], ['trash']] },
    { name: 'Sand Dunes', story: true, ground: [['dunebuggy'], ['beachshower'], ['lifeguard'], ['surfrack'], ['hut', 0], ['jetski'], ['icecream', 1], ['pickup', 0], ['dunebuggy']] } ] },
  { name: 'Happy Farm', theme: 'farm', dirt: 'mud', block: 'hay', icon: 'barn', scenes: [
    { name: 'Barnyard', story: true, ground: [['mailbox'], ['house', 1], ['pickup', 0], ['barn', 0], ['trough'], ['pig', 0], ['coop'], ['wheelbarrow'], ['tractor', 0], ['windmill'], ['fence'], ['haywagon'], ['cow'], ['silo'], ['barn', 1], ['trough']] },
    { name: 'Corn Fields', story: true, ground: [['fruitstand'], ['pickup', 2], ['tractor', 0], ['scarecrow'], ['combine'], ['haywagon'], ['windmill'], ['fence'], ['tractor', 1], ['silo'], ['dumptruck'], ['scarecrow'], ['combine'], ['barn', 1]] },
    { name: 'Orchard', story: true, ground: [['fruitstand'], ['pickup', 1], ['wheelbarrow'], ['tractor', 1], ['haywagon'], ['cow'], ['trough'], ['windmill'], ['barn', 0], ['silo']] } ] },
  { name: 'Sudsy School', theme: 'school', dirt: 'mud', block: 'crate', icon: 'school', scenes: [
    // story: arriving at school in the morning, then walking all around the schoolyard
    { name: 'Schoolyard', story: true, ground: [['guard'], ['car', 1], ['bus', 2], ['bikerack'], ['flagpole'], ['school'], ['bench'], ['lunchtable'], ['drinkfountain'], ['hoop'], ['tetherball'], ['dome'], ['garden'], ['hutch'], ['portable'], ['lostfound'], ['greenhouse'], ['vending'], ['clock'], ['statue'], ['trash'], ['van'], ['picnic'], ['car', 3], ['icecream', 0], ['mailbox'], ['bike'], ['fence'], ['bell'], ['playhouse'], ['bleachers'], ['cones']] },
    // story: the bell rings and everyone runs out to play
    { name: 'Recess', story: true, ground: [['bell'], ['drinkfountain'], ['slide'], ['swing'], ['springrider'], ['seesaw'], ['sandbox'], ['merrygo'], ['monkeybars'], ['tunnel'], ['tires'], ['climbwall'], ['pirateship'], ['playhouse'], ['chalkboard'], ['ballcart'], ['puppetshow'], ['balloonstand'], ['popcorn'], ['picnic'], ['bench'], ['gazebo'], ['fountain'], ['garden'], ['dome'], ['hoop'], ['trash'], ['fence'], ['lostfound'], ['lunchtable'], ['tetherball'], ['hutch']] },
    // story: game day at the sports field
    { name: 'Sports Field', story: true, ground: [['bus', 2], ['bleachers'], ['goal'], ['scoreboard'], ['snackbar'], ['dugout'], ['cones'], ['medalstand'], ['goalpost'], ['ballcart'], ['bench'], ['van'], ['drinkfountain'], ['trash'], ['fence']] } ] },
  { name: 'Busy Airport', theme: 'airport', dirt: 'soot', block: 'crate', icon: 'plane', scenes: [
    { name: 'Runway', story: true, ground: [['bus', 0], ['cart'], ['stairtruck'], ['plane', 0], ['fueltruck'], ['windsock'], ['tower'], ['cart'], ['plane', 1], ['firetruck'], ['stairtruck'], ['plane', 2], ['van'], ['windsock']] },
    { name: 'Hangar', story: true, ground: [['hangar'], ['helicopter'], ['toolbench'], ['forklift'], ['fueltruck'], ['plane', 1], ['pickup', 1], ['cart'], ['hangar'], ['helicopter'], ['stairtruck'], ['van'], ['windsock']] },
    { name: 'Terminal', story: true, ground: [['car', 4], ['busstop'], ['bus', 0], ['cart'], ['bench'], ['vending'], ['newsstand'], ['cafe'], ['van'], ['cart']] } ] },
  { name: 'Carnival', theme: 'carnival', dirt: 'slime', block: 'crate', icon: 'ferris', scenes: [
    { name: 'Big Rides', story: true, ground: [['ticketbooth'], ['carousel'], ['bumpercar', 0], ['bumpercar', 1], ['teacup', 0], ['ferris'], ['popcorn'], ['teacup', 1], ['bench'], ['bumpercar', 2], ['carousel'], ['trash'], ['ferris'], ['balloonstand']] },
    { name: 'Game Alley', story: true, ground: [['gamebooth', 0], ['popcorn'], ['gamebooth', 1], ['balloonstand'], ['hotdog'], ['gamebooth', 2], ['icecream', 0], ['bench'], ['foodtruck'], ['trash'], ['gamebooth', 1], ['popcorn']] },
    { name: 'Big Top', story: true, ground: [['ticketbooth'], ['circuswagon'], ['popcorn'], ['balloonstand'], ['cannon'], ['circuswagon'], ['bench'], ['circustent']] } ] },
  { name: 'Train Station', theme: 'station', dirt: 'soot', block: 'crate', icon: 'train', scenes: [
    { name: 'Platform 9', story: true, ground: [['busstop'], ['ticketbooth'], ['clock'], ['bench'], ['vending'], ['train'], ['wagon', 0], ['newsstand'], ['cart'], ['phonebooth'], ['wagon', 1], ['bench'], ['trash'], ['clock']] },
    { name: 'Freight Yard', story: true, ground: [['forklift'], ['container', 0], ['freightcar', 0], ['tanker'], ['container', 1], ['crane'], ['freightcar', 1], ['dumptruck'], ['container', 3], ['tanker'], ['pipestack'], ['forklift'], ['freightcar', 0]] },
    { name: 'Ticket Hall', story: true, ground: [['ticketbooth'], ['clock'], ['bench'], ['vending'], ['newsstand'], ['cafe'], ['phonebooth'], ['trash']] } ] },
  { name: 'Sludge Castle', theme: 'swamp', dirt: 'slime', block: 'stone', icon: 'gate', scenes: [
    { name: 'Stinky Swamp', story: true, ground: [['swamphut'], ['boat', 0], ['footbridge'], ['frogstatue'], ['well'], ['swamphut'], ['cauldron'], ['wheelbarrow'], ['gargoyle'], ['footbridge']] },
    { name: 'Castle Gate', story: true, ground: [['haywagon'], ['well'], ['catapult'], ['knight'], ['gargoyle'], ['cannon'], ['statue'], ['catapult'], ['fountain'], ['knight'], ['gate']] },
    { name: 'Throne Room', story: true, ground: [['knight'], ['statue'], ['knight'], ['fountain'], ['machine'], ['throne']] } ] }
];
const LEVEL_COUNT = AREAS.length * 3;

// Builds one level from the recipe. Needs OBJ (art.js) for object widths, so it runs after art.js has loaded.
// Level shape: objs [type,x,variant,baseY], solids [kind,x,w,h], plats [x,y,w,style,(liftTopY)], blobs [x,range], birds [x,range,y]
// seed: a new one each time a level is played (ui.js play) -> same ingredients, new order; level 1 is always the fixed tutorial
function buildLevel(i, seed) {
  const a = Math.floor(i / 3), k = i % 3, A = AREAS[a], SC = A.scenes[k], r = rng(i === 0 || seed == null ? i * 7919 + 13 : seed), boss = k === 2;
  const d = i / (LEVEL_COUNT - 1);
  const L = { name: SC.name, area: a, step: k, bgv: k, tough: 2 + 5 * i / (LEVEL_COUNT - 1), theme: A.theme, dirt: A.dirt, objs: [], solids: [], plats: [], hydrants: [], blobs: [], birds: [], signs: [], holes: [], toggles: [], ladders: [], pipes: [], towers: [], belts: [], pools: [], lakes: [], tunnels: [], wet: [], birdZones: [], infest: [], puddles: [] };
  const blk = A.block;
  let gc = SC.story ? 0 : Math.floor(r() * 7), x = 300; // story scenes (v1.31) walk their list in order
  const W = t => OBJ[t].w;
  const flat = [];
  // monster scale by difficulty (easy ×0.5, medium ×0.75, hard ×1, ultra ×2; v1.21)
  const mm = i === 0 ? 1 : ({ easy: 0.5, medium: 0.75, hard: 1, ultra: 2 })[typeof SAVE !== 'undefined' && SAVE.diff] || 0.75;
  const ground = () => {
    const n = d > 0.45 && r() < 0.6 ? 2 : 1;
    for (let j = 0; j < n; j++) { const [t, v] = SC.ground[gc++ % SC.ground.length]; const x0 = x; L.objs.push([t, x, v || 0]); x += W(t) + 80 + Math.floor(r() * 60); flat.push([x0, x - 60]); }
  };
  // ---- climbs (v1.41): every climb has a reason (sky path over monsters, a wall in the way, a bonus ledge);
  // up high there are only coins and sometimes a muddy treasure chest, never things that belong on the ground;
  // no mirrored up-and-down pyramids: up one way, down another
  const pickOf = list => list[Math.floor(r() * list.length)];
  const ladder = (lx, top) => L.ladders.push([lx, top]);
  const coinRow = (x0, x1, y) => { const n = Math.max(2, Math.min(6, Math.floor((x1 - x0) / 50))); for (let q = 0; q < n; q++) L.wet.push([Math.round(x0 + (x1 - x0) * (q + 0.5) / n), y - 45, 'c']); };
  // what waits on top of a high part from x0 to x1 at height y: a chest (wash it, it opens: coins) or a row of coins
  const treat = (x0, x1, y, chest) => { if (chest && x1 - x0 >= W('chest') + 40) L.objs.push(['chest', Math.round((x0 + x1 - W('chest')) / 2), 0, y]); else coinRow(x0 + 20, x1 - 20, y); };
  // get up to height h starting at x (ladder, one-sided block steps, a lift ride, or two floating steps the ground path runs under); x ends where the high part starts
  const upTo = (h, how) => {
    if (how === 'float') { L.plats.push([x, GROUND - 80, 110, 'float'], [x + 160, GROUND - 155, 110, 'float']); x += 290; }
    else if (how === 'steps') { for (let s = 1; s * 70 < h; s++) { L.solids.push([blk, x, 70, s * 70]); x += 70; } }
    else if (how === 'lift') { L.plats.push([x, GROUND - 20, 110, 'lift', GROUND - h]); x += 122; }
    else if (how === 'tog') { L.toggles.push([x, 110, 24, h - 30]); x += 110; }
    else if (how === 'ladder') ladder(x - 4, GROUND - h);
  };
  // come down from height h at x (the right edge of the high part): a ladder (walking off the edge grabs it), two floating steps, or block steps of under 130
  const downFrom = (h, how) => {
    if (how === 'ladder') { ladder(x + 14, GROUND - h); x += 50; }
    else if (how === 'float') { L.plats.push([x + 40, GROUND - 155, 110, 'float'], [x + 200, GROUND - 80, 110, 'float']); x += 310; }
    else { let y = h; while (y > 120) { y -= 110; L.solids.push([blk, x, 70, y]); x += 70; } }
    x += 110;
  };
  // sky path: an optional walkway up high over a stretch crawling with mud monsters (skip them with weak gear);
  // nothing on the ground blocks the path below, so the kid chooses: go up, or walk on and fight (owner, 2026-11-27)
  const sky = () => {
    const h = 200 + Math.round(r() * 30), up = pickOf(['ladder', 'float']);
    upTo(h, up);
    const x0 = x, len = 600 + Math.round(d * 200) + Math.round(r() * 120);
    L.plats.push([x0, GROUND - h, len, 'wood']);
    treat(x0, x0 + len * 0.45, GROUND - h, false); treat(x0 + len * 0.55, x0 + len, GROUND - h, r() < 0.3);
    for (let j = 0, n = Math.max(2, Math.round((3 + d * 5) * mm)); j < n; j++) L.blobs.push([Math.round(x0 + 80 + (len - 160) * (j + 0.5) / n), 70]);
    x = x0 + len;
    downFrom(h, up === 'float' ? 'ladder' : pickOf(['ladder', 'float']));
  };
  // a wall too tall to jump: climb it one way, get down the other side another way; coins or a chest on top
  const wall = (h, up, down) => {
    h = h || (d > 0.5 ? 250 : 210);
    upTo(h, up || pickOf(['ladder', 'steps', 'lift', 'tog']));
    const cw = 150 + Math.round(r() * 60);
    L.solids.push([blk, x, cw, h]);
    treat(x, x + cw, GROUND - h, h > 150 && r() < 0.3);
    x += cw;
    downFrom(h, down || pickOf(['ladder', 'steps']));
  };
  // bonus ledge above the path: up a ladder (or up floating steps), a chest or coins, down a ladder at the far end
  const bonus = () => {
    const h = 220 + Math.round(r() * 20), lw = 240;
    if (r() < 0.5) upTo(h, 'ladder');
    else upTo(h, 'float');
    L.plats.push([x, GROUND - h, lw, 'wood']);
    treat(x, x + lw, GROUND - h, r() < 0.6);
    x += lw;
    downFrom(h, 'ladder');
  };
  // pit too wide to jump: an elevator up, a ledge with coins across, an elevator down (v1.17; pit v1.41)
  const elev = () => {
    const ew = 110, ly = GROUND - 230, ledge = 240;
    L.plats.push([x, GROUND - 20, ew, 'mover', 0, 0, 210, 1.3, 0]);
    const lx = x + ew + 12;
    L.plats.push([lx, ly, ledge, 'wood']); L.holes.push([lx + 10, ledge - 20]);
    treat(lx, lx + ledge, ly, false);
    L.plats.push([lx + ledge + 12, GROUND - 20, ew, 'mover', 0, 0, 210, 1.3, Math.PI]);
    x = lx + ledge + 12 + ew + 110;
  };
  // Mario-style run: a sewer pit with 2-4 platforms sliding left and right over it (v1.17)
  const movers = () => {
    const n = Math.min(4, 2 + (d > 0.35 ? 1 : 0) + (d > 0.7 ? 1 : 0) + (r() < 0.3 ? 1 : 0)), pw = 120, gap = 230, amp = 60 + Math.round(d * 30);
    const spd = 1.7 + d * 0.7, opp = d > 0.25, px = x + 40;
    for (let j = 0; j < n; j++) {
      const y = GROUND - (j % 2 ? 110 : 70) - (d > 0.5 && j === n - 1 ? 40 : 0);
      L.plats.push([px + 10 + j * gap, y, pw, 'mover', 0, amp, 0, spd, opp && j % 2 ? Math.PI : 0]);
    }
    const pitW = 10 + (n - 1) * gap + pw + 50;
    L.holes.push([px, pitW]);
    x = px + pitW + 90;
  };
  const plainH = new Set(), hydrant = () => { L.hydrants.push(x - 40); plainH.add(x - 40); x += 60; };
  const hole = () => { x += 50; const w = 80 + Math.floor(r() * 25); L.holes.push([x, w]); x += w + 70; };
  // sewer entrance (v1.23): a wide hole with a SEWER ENTRANCE sign; falling in leads to an underground level
  const sewerIn = () => { x += 200; L.signs.push([x - 165, 'sewer']); L.holes.push([x, 130, 1]); x += 130 + 90; };
  const pipe = () => { x += 260; L.pipes.push(x); x += 90 + 130; };
  // slime tower (v1.18): 80-110 tall (under the 130 fall-damage drop, v1.30), shoots slime at kid height; stomp its top to plug it
  const tower = () => { x += 90; L.towers.push([x, 70, 80 + Math.round(r() * 30)]); x += 70 + 150; };
  // bird alley (v1.30): up to 10 birds fly in one after another over this stretch
  const birdZone = () => { const x0 = x; ground(); ground(); L.birdZones.push([x0, x, Math.min(10, Math.max(3, Math.round((6 + d * 5) * mm)))]); };
  // conveyor belt (v1.30): runs backwards at walking speed; jump while walking to get across; mud monsters keep coming from its right end
  const belt = () => { x += 80; const w = 520 + Math.round(d * 200); L.belts.push([x, w, Math.round((2.6 - d) / mm * 10) / 10]); x += w + 90; };
  // swimming pool (v1.30): steps up, a tiled wall, water with 1-2 hearts at the bottom, wall and steps down
  const pool = () => {
    L.solids.push([blk, x, 70, 70], [blk, x + 70, 70, 140], ['poolwall', x + 140, 30, 200]);
    const ix = x + 170, iw = 380;
    L.pools.push([ix, iw]);
    for (let k = 0, n = r() < 0.5 ? 1 : 2; k < n; k++) L.pools[L.pools.length - 1].push(ix + Math.round(iw * (n === 1 ? 0.5 : 0.3 + 0.4 * k)));
    L.solids.push(['poolwall', ix + iw, 30, 200], [blk, ix + iw + 30, 70, 140], [blk, ix + iw + 100, 70, 70]);
    x = ix + iw + 170 + 110;
  };
  // ponds in the ground (v1.32): 2-3 ponds joined by underwater tunnels with coins; a big rock between two of them
  // can only be passed by diving through the tunnel under it; hearts lie on the pond bottoms
  const lake = () => {
    x += 70; const n = d > 0.4 && r() < 0.6 ? 3 : 2, cliffAt = Math.floor(r() * (n - 1));
    for (let j = 0; j < n; j++) {
      const w = 270 + Math.round(r() * 70);
      L.lakes.push([x, w]);
      if (j === 0 || r() < 0.4) L.wet.push([x + Math.round(w * (0.3 + r() * 0.4)), LAKE_BOT - 34, 'h']);
      x += w;
      if (j === n - 1) break;
      const lw = 220 + Math.round(r() * 60);
      L.tunnels.push([x - 80, lw + 160]);
      for (let q = 0; q < 5; q++) L.wet.push([x + Math.round(lw * (q + 0.5) / 5), TUN_TOP + 52, 'c']);
      if (j === cliffAt) L.solids.push(['cliff', x + 8, lw - 16, 250]);
      x += lw;
    }
    x += 100;
  };
  // infested stretch (v1.30): dozens of mud monsters and slime puddles; a fire truck to drive (or hydrants for the fire hose), road closed at the end
  const infest = () => {
    const truck = r() < 0.6, x0 = x + 60;
    if (truck) { L.objs.push(['firehouse', x0, 0]); const tx = x0 + W('firehouse') + 30; L.truck = [tx, 0]; x = tx + 300; } // the truck waits at a fire station (v1.31) else { L.hydrants.push(x0 + 40); x = x0 + 160; }
    const a = x;
    for (let k = 0; k < 5; k++) { ground(); if (!truck && k === 2) { L.hydrants.push(x - 20); x += 60; } }
    const b = x, nb = Math.max(8, Math.round((truck ? 30 + d * 12 : 16 + d * 8) * mm));
    L.infest.push([a, b, nb]);
    for (let k = 0, np = 5 + Math.round(d * 5); k < np; k++) L.puddles.push(Math.round(a + 60 + (b - a - 120) * (k + r() * 0.6) / np));
    x += 40; L.solids.push(['hurdle', x, 64, 70]);
    if (truck) L.truck[1] = x - 280;
    L.signs.push([x - 170, 'closed']);
    x += 64 + 150;
  };
  // construction barriers in a row, like hurdles: jump over them (v1.19)
  const hurdles = () => { x += 60; for (let j = 0, n = 2 + (d > 0.5 ? 1 : 0) + (r() < 0.3 ? 1 : 0); j < n; j++) { L.solids.push(['hurdle', x, 64, 50 + Math.round(r() * 20)]); x += 64 + 170 + Math.round(r() * 60); } x += 20; };
  const spinner = () => { L.objs.push(['spinner', x, 0]); x += W('spinner') + 90; };
  let plan;
  if (i === 0) {
    L.signs.push([70, 'move'], [240, 'spray']); x = 420;
    plan = ['g', 'g', 'H', 'jump', 'low', 'g', 'g', 'H', 'climb', 'g', 'g', 'bonus', 'g', 'O', 'g', 'H', 'tog', 'g'];
  } else {
    // the level's ingredients (v1.12): every gadget from level 2 on, more of them later
    const feats = boss
      ? ['O', 'tog', 'M', 'K', 'B', pickOf(['sky', 'wall', 'bonus'])].concat(i >= 5 ? ['P'] : [])
      : ['F', 'P', 'tog', 'M', 'K', 'B'];
    if (!boss) {
      for (let h = 0, nh = 2 + Math.round(d * 1.4); h < nh; h++) feats.push('O');
      if (d > 0.5) feats.push('tog'); if (d > 0.6) feats.push('P');
      if (d > 0.4) feats.push('M'); if (d > 0.2) feats.push('E'); if (d > 0.3) feats.push('K'); if (d > 0.65) feats.push('K'); if (d > 0.35) feats.push('B');
      for (let c = 0, nc = 1 + Math.round(d * 2); c < nc; c++) feats.push(pickOf(['sky', 'wall', 'bonus']));
      if (r() < 0.75) feats.push('S');
      if (i >= 2 && r() < 0.5) feats.push('Y');
      if (i >= 2 && r() < 0.55) feats.push('C');
      if (r() < 0.45) feats.push('W');
      if (SC.lake || (i >= 1 && r() < 0.5)) feats.push('D');
      if (i >= 3 && r() < 0.45) feats.push('X');
    }
    // shuffle, then never the same gadget twice in a row
    for (let j = feats.length - 1; j > 0; j--) { const m = Math.floor(r() * (j + 1)); [feats[j], feats[m]] = [feats[m], feats[j]]; }
    for (let j = 1; j < feats.length; j++) if (feats[j] === feats[j - 1]) { const m = feats.findIndex((f, q) => q > j && f !== feats[j] && f !== feats[j - 2]); if (m > 0) [feats[j], feats[m]] = [feats[m], feats[j]]; }
    plan = ['g'];
    feats.forEach((f, j) => { plan.push(f); if (r() < 0.6 || j === feats.length - 1) plan.push('g'); if (j % 3 === 0) plan.push('H'); });
  }
  for (const p of plan) {
    if (p === 'g') ground();
    else if (p === 'F') spinner();
    else if (p === 'H') {
      if (i !== 0) hydrant();
      else if (!L.signs.some(s => s[1] === 'tank')) { L.hydrants.push(x + 20); L.signs.push([x + 90, 'tank']); x += 250; }
      else { L.hydrants.push(x + 20); plainH.add(x + 20); x += 120; }
    }
    else if (p === 'jump') { L.signs.push([x, 'jump']); x += 170; }
    else if (p === 'low') wall(140, 'jump', 'steps'); // tutorial: a wall low enough to jump onto
    else if (p === 'climb') wall(210, 'ladder', 'ladder'); // tutorial: first ladder
    else if (p === 'sky') sky();
    else if (p === 'wall') wall();
    else if (p === 'bonus') bonus();
    else if (p === 'tog') wall(0, 'tog');
    else if (p === 'O') hole();
    else if (p === 'S') sewerIn();
    else if (p === 'P') pipe();
    else if (p === 'M') movers();
    else if (p === 'E') elev();
    else if (p === 'K') tower();
    else if (p === 'B') hurdles();
    else if (p === 'Y') birdZone();
    else if (p === 'C') belt();
    else if (p === 'W') pool();
    else if (p === 'X') infest();
    else if (p === 'D') lake();
  }
  if (i === 3 && !L.signs.length) L.signs.push([120, 'nozzle']);
  // enemies on flat stretches only
  // difficulty scales monster counts: easy ×0.5, medium ×0.75, hard ×1, ultra ×2 (v1.21)
  const nb = i === 0 ? 2 : Math.max(1, Math.round((4 + Math.floor(d * 7) + (r() < 0.5 ? 1 : 0)) * mm));
  for (let j = 0; j < nb && flat.length; j++) { const [x0, x1] = flat[Math.floor(j * flat.length / nb)]; if (x0 > 500 && !L.infest.some(([a, b]) => x0 >= a && x0 < b)) L.blobs.push([Math.round((x0 + x1) / 2) + ((j * 37) % 60) - 30, Math.max(40, Math.min(130, (x1 - x0) / 2))]); }
  const nbird = i < 1 ? 0 : Math.max(1, Math.round((2 + Math.floor(d * 5)) * mm));
  for (let j = 0; j < nbird; j++) L.birds.push([Math.round(700 + (x - 900) * (j + 0.5) / nbird), 180, 190 + Math.floor(r() * 50)]);
  // infested stretches: dozens of slow-shooting monsters (flag 1)
  for (const [a, b, n] of L.infest) for (let j = 0; j < n; j++) L.blobs.push([Math.round(a + 40 + (b - a - 80) * (j + r()) / n), 50 + Math.round(r() * 50), 1]);
  if (i > 0) L.hydrants.unshift(60);
  // no two (sick) hydrants within 350 (v1.51; every hydrant starts sick since v1.53): a plain hydrant next to a slime tower is
  // dropped; a needed one (start, tank sign, infested stretch) keeps its place and the tower goes.
  for (const t of L.towers.slice()) {
    const near = L.hydrants.filter(h => Math.abs(h - (t[0] + t[1] / 2)) < 350);
    if (near.some(h => !plainH.has(h))) L.towers.splice(L.towers.indexOf(t), 1);
    else L.hydrants = L.hydrants.filter(h => !near.includes(h));
  }
  L.waveEvery = i >= 1 ? Math.round(32 - d * 16) : 0;
  // bouncing slime balls (v1.46): groups of 1-4 hop in from the right; bigger groups more likely later
  L.bounceEvery = i >= 2 ? Math.round((30 - d * 12) / mm) : 0; L.bounceD = d;
  // mud monsters keep dropping in while the slime wall is shut (v1.11)
  L.blobEvery = i === 0 ? 0 : Math.round((10 - d * 5.5) / mm * 10) / 10; L.blobMax = Math.max(1, Math.round((2 + Math.round(d * 3)) * mm));
  L.pipeEvery = Math.round((3.2 - 1.4 * d) / mm * 10) / 10; L.pipeMax = Math.max(1, Math.round((3 + (d > 0.5 ? 1 : 0)) * mm)); L.pipeWaves = i >= 9;
  L.towerEvery = Math.round((3 - 1.4 * d) * 10) / 10;
  L.wall = x + 40;
  if (boss) { L.boss = { fight: a + 1, x: L.wall + 120 }; L.len = L.boss.x + 1100; }
  else { L.finish = L.wall + 200; L.len = L.finish + 160; }
  return L;
}
// underground sewer level (v1.23): slime worms, a few blobs, slime pits, crates, and a lift up at the end
function buildSewer(i, seed) {
  const r = rng(seed), d = i / (LEVEL_COUNT - 1);
  const mm = ({ easy: 0.5, medium: 0.75, hard: 1, ultra: 2 })[typeof SAVE !== 'undefined' && SAVE.diff] || 0.75;
  const L = { name: 'Sewer', theme: 'sewer', dirt: 'slime', tough: 2 + 5 * d, objs: [], solids: [], plats: [], holes: [], hydrants: [240], blobs: [], birds: [], worms: [], signs: [],
    waveEvery: 0, blobEvery: 0, towerEvery: 3, startX: 140, sewer: true };
  let x = 520; const flat = [];
  for (let k = 0, n = 3 + Math.floor(r() * 2); k < n; k++) {
    flat.push([x, x + 240]); x += 260;
    const f = r();
    if (f < 0.4) { L.holes.push([x, 90 + Math.floor(r() * 20)]); x += 200; }
    else if (f < 0.7) { L.solids.push(['stone', x, 70, 70]); if (r() < 0.5) L.solids.push(['stone', x + 70, 70, 140], ['stone', x + 140, 70, 70]); x += 300; }
    else { L.plats.push([x, GROUND - 80, 110, 'wood'], [x + 170, GROUND - 125, 110, 'wood'], [x + 340, GROUND - 80, 110, 'wood']); x += 470; }
  }
  flat.push([x, x + 300]); x += 340;
  const nw = Math.max(1, Math.round((3 + Math.floor(d * 4)) * mm));
  for (let j = 0; j < nw; j++) { const [a, b] = flat[j % flat.length]; L.worms.push([Math.round(a + (b - a) * (0.3 + 0.4 * ((j * 0.37) % 1))), 90]); }
  if (d > 0.3) { const [a, b] = flat[1 % flat.length]; L.blobs.push([Math.round((a + b) / 2), 80]); }
  // slime-jet cracks (v1.25): 2 per walkway stretch, none near the start/hydrant or on the exit lift
  L.cracks = [];
  for (const [a, b] of flat) for (let k = 0; k < 2; k++) { const cx = Math.round(a + 40 + r() * (b - a - 80)); if (cx > 360 && !L.cracks.some(q => Math.abs(q - cx) < 90)) L.cracks.push(cx); }
  // Slime King arena (v1.38): a hydrant, then the king guarding the exit lift; the lift works once he is washed
  L.hydrants.push(x + 40); L.king = x + 400; x += 560;
  L.lift = [x, 130]; L.len = x + 150;
  return L;
}
const LEVELS = [];
function buildLevels() { LEVELS.length = 0; for (let i = 0; i < LEVEL_COUNT; i++) LEVELS.push(buildLevel(i)); }

const STORY = {
  intro: [
    ['town', 'This is Sudsy Town, the sparkliest town in the world!'],
    ['boss', 'But oh no! Here comes Sir Sludgington. He LOVES mud and slime!'],
    ['splat', 'SPLAT! He slimed the whole town. Cars, houses, even the doghouse!'],
    ['hero', 'Grab your pressure washer! Wash the town clean and catch Sir Sludgington!']
  ],
  ending: [
    ['end1', 'You did it! Sir Sludgington is squeaky clean! "I never knew clean felt so nice!" he said.'],
    ['end2', "Now he's called Sir Sparklington, and he helps keep Sudsy Town sparkly. THE END!"]
  ]
};
const FLEE_TEXT = ['Sir Sludgington got away! He ran to {n}. After him!', 'He got away again! Now he is making a mess at {n}!', "He's a little cleaner, but he ran off to {n}! Let's go!"];
function fleeStory(a) {
  const next = AREAS[a + 1];
  return [['flee:' + next.theme + ':' + bossTarget(a + 1).toFixed(2), FLEE_TEXT[a % FLEE_TEXT.length].replace('{n}', next.name)]];
}
// how clean he must get before he runs away (fight 1..10)
function bossTarget(f) { return f >= AREAS.length ? 0.93 : 0.55 + 0.035 * (f - 1); }
function bossDiff(f) { return f <= 3 ? 1 : f <= 7 ? 2 : 3; }

const BOSS_TAUNTS = ['Mwa-ha-ha! Mud is marvelous!', 'Slime time!', "You'll never clean me!", 'Catch this, little washer!', 'Dirt is delightful!', 'Messy is the best!'];
const BOSS_OUCH = ['Stop! That tickles!', 'Eek! Water!', 'Not the bubbles!', 'I was dirty on purpose!'];
const BOSS_INTRO = ['You again?! Try to clean THIS!', 'Back for more? Mwa-ha-ha!', 'I made this place extra muddy for you!', 'You will never wash me!'];
const BOSS_FINAL_INTRO = 'Welcome to my castle! Now get SLIMED!';
const BOSS_FLEE = ["Curses! You'll never catch me!", 'Too clean! Too clean! I must run!', 'I need more mud! Bye-bye!'];
const CHEERS = ['Squeaky clean!', 'Sparkly!', 'Wow!', 'Shiny!', 'So clean!'];
