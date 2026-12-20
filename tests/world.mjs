import assert from 'node:assert/strict';
import fs from 'node:fs';
import {walkable, findPath} from '../src/collision.mjs';
import {setHiddenSpots, getHiddenSpots, setClothingCatalog, getClothingCatalog, clothingCategories, clothingItems, resolveClothingImage, resolveClothingWearArt, clothingAssetTextureKey, setIslandMilestones, islandMilestoneSpots, setHarborVisitors, getHarborVisitors, harborVisitorForDay, setDailySurprises, getDailySurprises, PLAYER_STROLL_LANDMARKS, MAYOR_SEAT, computeMayorSeatPlacement, BEAR_ROOM_TRACES, MAX_ROOM_TRACES} from '../src/activities.js';
import {clothingAnchorProfile, paintClothingAccessory} from '../src/walking-art.js';
import {groundShadowSize, canopyAnchorDepth, computeForegroundAlpha, OUTDOOR_FOREGROUND_SHRUBS, ISLAND_CRITTERS, isCritterActive, critterPoseAt, spawnIslandCritters, updateIslandCritters, hitTestCritter} from '../src/scenery.js';

const read = path => JSON.parse(fs.readFileSync(new URL('../assets/' + path,import.meta.url),'utf8'));
const map = read('maps/island.json');
const rooms = read('interiors/rooms.json').map(id => read('interiors/' + id + '.json'));
const locations = read('buildings/locations.json');
const scenery = read('scenery/island.json');
const route = scenery.marathon;
const residents = read('characters/residents.json');
const hiddenSpotsRaw = read('scenery/hidden-spots.json');

const clearSegment = (world,a,b) => {
  const samples = Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));
  for (let i=0;i<=samples;i++) {
    const t = i/samples;
    if (!walkable(world,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)) return false;
  }
  return true;
};
const flood = (world,spawn) => {
  const points = [spawn];
  const seen = new Set([spawn.join(',')]);
  for (let i=0;i<points.length;i++) {
    const [x,y] = points[i];
    for (const [dx,dy] of [[3,0],[-3,0],[0,3],[0,-3]]) {
      const point = [x+dx,y+dy];
      const key = point.join(',');
      if (seen.has(key) || !clearSegment(world,[x,y],point)) continue;
      points.push(point);
      seen.add(key);
    }
  }
  return point => points.some(([x,y]) => Math.hypot(x-point[0],y-point[1]) < 12);
};
const enterablePlaces = locations.filter(place => place.room);
const roomById = new Map(rooms.map(room => [room.id,room]));
const topLevelRooms = rooms.filter(room => !room.parent);
assert.equal(rooms.filter(room => room.kind !== 'outdoor').length,14);
assert.deepEqual(rooms.filter(room => room.kind === 'outdoor').map(room => room.id).sort(),['beach','park']);
assert.deepEqual(topLevelRooms.map(room => room.id).sort(),enterablePlaces.map(place => place.room).sort());
assert.deepEqual(residents.map(r => r.id).sort(),['bear-01','bear-02','bear-03','bear-04','bear-05']);
assert.ok(residents.every(r => r.playable));
assert.equal(new Set(residents.map(r => r.id)).size,residents.length);
assert.ok(walkable(map,...map.spawn));
assert.deepEqual(route.at(-1),route[0]);
for (let i=1;i<route.length;i++) assert.ok(clearSegment(map,route[i-1],route[i]),'Blocked route segment '+i);
const reachable = flood(map,map.spawn);
const seatViews = new Set();
const benches = scenery.props.filter(([type]) => type === 'bench');
for (const [,x,y] of benches) {
  const approach = [x,y+5];
  assert.ok(walkable(map,...approach) && reachable(approach),'island bench approach '+approach);
}
for (const room of rooms) {
  if (room.parent) {
    assert.ok(roomById.has(room.parent),room.id + ' parent room exists');
    assert.ok(!room.outdoor && !room.exit,room.id + ' upper floor uses internal portals/elevators');
  } else {
    const nearbyRooms = topLevelRooms.filter(other => Math.hypot(other.outdoor[0]-room.outdoor[0],other.outdoor[1]-room.outdoor[1]) < 1);
    assert.equal(nearbyRooms.length,1,room.id + ' unique entrance');
    assert.ok(walkable(map,...room.outdoor) && reachable(room.outdoor),room.id + ' exterior door');
    assert.ok(locations.some(place => place.room === room.id));
  }
  assert.ok(walkable(room,...room.spawn),room.id + ' interior spawn');
  assert.ok(fs.existsSync(new URL('../'+room.image,import.meta.url)));
  const roomReachable = flood(room,room.spawn);
  const checkPoints = [...(room.exit ? [room.exit] : []),...room.interactions.map(item => item.point)];
  for (const point of checkPoints) {
    assert.ok(roomReachable(point),room.id + ' interaction ' + point);
  }
  for (const {kind,bed,point} of room.interactions.filter(item => item.bed)) {
    assert.equal(kind,'sleep',room.id + ' bed belongs to a sleep interaction');
    assert.ok(walkable(room,...point),room.id + ' sleeping approach remains walkable');
    assert.ok(bed.anchor.length === 2 && bed.anchor.every((value,i) => value >= 0 && value <= room.size[i])
      && bed.width > 0 && bed.width <= (bed.headSide === 'left' ? room.size[0]-bed.anchor[0] : bed.anchor[0]),
      room.id + ' sleeping artwork fits the room');
    if (bed.cover) {
      const inRoom = point => point.length === 2 && point.every((value,i) => value >= 0 && value <= room.size[i]);
      assert.ok(bed.cover.length >= 3 && bed.cover.every(inRoom),room.id + ' quilt crop fits the room');
      assert.ok(inRoom(bed.pillow) && bed.headWidth > 0 && Number.isFinite(bed.bodyAngle ?? 0),
        room.id + ' pillow anchor and angle are usable');
      if (bed.coverDrape) {
        const [left,right,rise] = bed.coverDrape;
        const columns = bed.cover.map(([x]) => x);
        assert.ok(Math.min(...columns) <= left && left < right && right <= Math.max(...columns)
          && rise > 0 && rise < Math.min(...bed.cover.map(([,y]) => y)),room.id + ' quilt drape fits the crop');
      }
    }
  }
  for (const item of room.interactions.filter(i => i.kind === 'portal')) {
    const target = roomById.get(item.target);
    assert.ok(target,room.id + ' portal target ' + item.target);
    assert.ok(walkable(target,...(item.spawn ?? target.spawn)),room.id + ' portal spawn walkable in ' + item.target);
  }
  for (const item of room.interactions.filter(i => i.kind === 'elevator')) {
    assert.ok(Array.isArray(item.floors) && item.floors.length >= 2,room.id + ' elevator has floors');
    for (const floor of item.floors) {
      const target = roomById.get(floor.target);
      assert.ok(target,room.id + ' elevator target ' + floor.target);
      assert.ok(walkable(target,...(floor.spawn ?? target.spawn)),room.id + ' elevator spawn walkable in ' + floor.target);
    }
  }
  for (const {point,seat,seatFacing,seatAngle,seatView} of room.interactions.filter(item => item.kind === 'rest')) {
    assert.ok(walkable(room,...point),room.id + ' usable approach '+point);
    if (seat) {
      assert.ok(seat.length === 2 && seat.every((value,i) => value >= 0 && value < room.size[i]),
        room.id + ' seat on the illustration');
      assert.ok(seatView,room.id + ' authored seat uses the matching illustrated pose');
    }
    if (seatFacing) assert.ok(seat && ['left','right'].includes(seatFacing),room.id + ' seat facing');
    if (seatAngle !== undefined) assert.ok(seat && Number.isFinite(seatAngle),room.id + ' seat shadow angle');
    if (seatView) {
      assert.ok(seat && (seatView === 'front' || (seatView === 'frontLeft' && seatFacing)),
        room.id + ' illustrated seat needs a contact point and matching view');
      seatViews.add(seatView);
    }
  }
}
for (const resident of residents) {
  assert.ok(resident.portrait && !resident.portrait.includes('incoming/'), resident.id + ' portrait path is valid');
  assert.ok(fs.existsSync(new URL('../' + resident.portrait, import.meta.url)), resident.id + ' portrait file exists');
  const sprite = read(resident.sprite.slice('assets/'.length));
  assert.ok(fs.existsSync(new URL('../'+sprite.image,import.meta.url)),resident.id+' shared pose art');
  if (sprite.sleepIllustration) {
    assert.ok(fs.existsSync(new URL('../'+sprite.sleepIllustration,import.meta.url)),resident.id+' sleeping pose art');
  }
  if (sprite.sleepBody) {
    const {image,pillowOrigin,headWidth} = sprite.sleepBody;
    assert.ok(fs.existsSync(new URL('../'+image,import.meta.url)),resident.id+' full-body sleeping pose art');
    assert.ok(pillowOrigin.length === 2 && pillowOrigin.every(value => value >= 0 && value <= 1)
      && headWidth > 0,resident.id+' full-body sleeping pose anchor');
  }
  if (sprite.seatOriginalAbove !== undefined) {
    assert.ok(Number.isInteger(sprite.seatOriginalAbove) && sprite.seatOriginalAbove >= 0
      && sprite.seatOriginalAbove+16 < sprite.frameHeight,resident.id+' original head cutoff is inside the frame');
  }
  for (const view of seatViews) assert.ok(sprite.seatIllustrations?.[view],resident.id+' supports seat view '+view);
  for (const [view,image] of Object.entries(sprite.seatIllustrations ?? {})) {
    assert.ok(seatViews.has(view),resident.id+' illustrated seat view exists');
    assert.ok(fs.existsSync(new URL('../'+image,import.meta.url)),resident.id+' illustrated pose art');
  }
  for (const [i,point] of resident.activity.entries()) {
    assert.ok(reachable(point),resident.id + ' reachable activity');
    assert.ok(clearSegment(map,point,resident.activity[(i+1)%resident.activity.length]),resident.id + ' activity ' + i);
  }
}
const beach = rooms.find(room => room.id === 'beach');
assert.equal(walkable(beach,460,260),false,'open sea');
assert.equal(walkable(beach,460,176),true,'dry sand');
const park = rooms.find(room => room.id === 'park');
for (const road of park.roads) {
  for (let i=1;i<road.length;i++) assert.ok(clearSegment(park,road[i-1],road[i]),'park track '+i);
}
const clothingShop = rooms.find(room => room.id === 'clothing-shop');
assert.ok(clothingShop, 'clothing-shop room must exist');
for (const [id, pt] of [
  ['clothing-rack', [97, 182]],
  ['hat-rack', [201, 182]],
  ['full-mirror', [620, 182]],
  ['fitting-booth', [712, 182]],
  ['shop-counter', [824, 186]]
]) {
  assert.equal(walkable(clothingShop, ...pt), false, 'clothing-shop ' + id + ' must block walking');
}
assert.equal(walkable(clothingShop, 450, 232), true, 'clothing-shop center round rug must remain walkable');
assert.equal(walkable(map,430,239),false);
assert.equal(walkable(map,430,531),true);
assert.equal(walkable(map,430,550),false);

// Building full-footprint collision guards (roof + wall interior must stay unwalkable)
for (const [id, pt] of [
  ['hall-roof', [432, 165]], ['hall-wall', [432, 210]],
  ['bakery-body', [598, 240]], ['grocer-body', [714, 285]], ['cafe-body', [618, 355]], ['clothing-shop-body', [804, 288]],
  ['lighthouse-tower', [744, 65]], ['home-body', [145, 240]],
  ['home-2-body', [213, 238]], ['home-3-body', [278, 238]],
  ['home-4-body', [179, 290]], ['home-5-body', [253, 292]],
  ['nw-trunk-1', [308, 82]], ['nw-trunk-3', [289, 158]],
  ['ne-trunk-1', [468, 74]], ['ne-trunk-3', [539, 110]]
]) {
  assert.equal(walkable(map, ...pt), false, id + ' must block walking');
}

// Plaza, shop alleys, and under-canopy walkways stay open (only building bodies & tree trunks block)
for (const [id, a, b] of [
  ['hall-left-alley', [326, 160], [326, 260]],
  ['hall-right-alley', [542, 160], [542, 260]],
  ['bakery-to-grocer-alley', [655, 240], [655, 295]],
  ['bakery-to-cafe-gap', [580, 302], [650, 302]],
  ['grocer-to-cafe-gap', [655, 330], [690, 338]],
  ['plaza-north-pass', [365, 268], [495, 268]]
]) {
  assert.ok(clearSegment(map, a, b), id + ' walkway must stay open');
}
for (const [id, pt] of [
  ['nw-signpost', [268, 106]],
  ['nw-grove-grass', [305, 130]],
  ['ne-meadow-grass', [510, 95]]
]) {
  assert.equal(walkable(map, ...pt), true, id + ' must be walkable');
}

// A* detour routing from plaza to every building entrance & back path
for (const target of [
  ...topLevelRooms.map(r => r.outdoor),
  [431, 108], [435, 530], [650, 443], [231, 438]
]) {
  const path = findPath(map, [431, 306], target);
  assert.ok(path.length >= 1, 'A* path exists to ' + target);
  let cur = [431, 306];
  for (const pt of path) {
    assert.ok(clearSegment(map, cur, pt), 'A* segment clear from ' + cur + ' to ' + pt);
    cur = pt;
  }
}

// Road network connectivity: all segments walkable, single connected graph from plaza, every entrance on road
const plazaPin = locations.find(place => place.id === 'plaza').pin;
const roadAdj = new Map();
const roadKey = ([x, y]) => `${x},${y}`;
const addRoadEdge = (a, b) => {
  const ka = roadKey(a);
  const kb = roadKey(b);
  if (!roadAdj.has(ka)) roadAdj.set(ka, new Set());
  if (!roadAdj.has(kb)) roadAdj.set(kb, new Set());
  roadAdj.get(ka).add(kb);
  roadAdj.get(kb).add(ka);
};
assert.ok(Array.isArray(map.roads) && map.roads.length >= 1, 'island must define road polylines');
for (const [ri, road] of map.roads.entries()) {
  assert.ok(road.length >= 2, `road ${ri} must have at least 2 points`);
  for (let i = 1; i < road.length; i++) {
    const a = road[i - 1], b = road[i];
    assert.ok(a[0] !== b[0] || a[1] !== b[1], `road ${ri} segment ${i - 1} must have non-zero length`);
    assert.ok(clearSegment(map, a, b), `road ${ri} segment ${i - 1} (${a} -> ${b}) must be walkable`);
    addRoadEdge(a, b);
  }
}
const plazaKey = roadKey(plazaPin);
assert.ok(roadAdj.has(plazaKey), 'plaza pin must be a node on the road network');
const roadReachable = new Set([plazaKey]);
const roadQueue = [plazaKey];
for (let i = 0; i < roadQueue.length; i++) {
  for (const next of roadAdj.get(roadQueue[i])) {
    if (roadReachable.has(next)) continue;
    roadReachable.add(next);
    roadQueue.push(next);
  }
}
assert.equal(roadReachable.size, roadAdj.size, 'all road segments must form a single connected network reaching the plaza');
for (const room of topLevelRooms) {
  assert.ok(roadReachable.has(roadKey(room.outdoor)), `${room.id} outdoor entrance (${room.outdoor}) must connect to plaza via roads`);
}
for (const pt of [map.spawn, locations.find(place => place.id === 'forest').pin]) {
  assert.ok(roadReachable.has(roadKey(pt)), `landmark (${pt}) must connect to plaza via roads`);
}

// Hidden exploration discovery spots: data-driven, walkable, reachable, non-blocking
setHiddenSpots(hiddenSpotsRaw);
const hiddenSpots = getHiddenSpots();
assert.equal(hiddenSpots.length, 8, 'exactly 8 hidden discovery spots must be configured (batch 1 + batch 2)');
assert.equal(new Set(hiddenSpots.map(s => s.id)).size, hiddenSpots.length, 'hidden spot IDs must be unique');
for (const spot of hiddenSpots) {
  const world = spot.room === 'island' ? map : roomById.get(spot.room);
  assert.ok(world, spot.id + ' references valid scene ' + spot.room);
  assert.ok(walkable(world, ...spot.point), spot.id + ' must be walkable at ' + spot.point);
  const roomReachable = spot.room === 'island' ? reachable : flood(world, world.spawn);
  assert.ok(roomReachable(spot.point), spot.id + ' must be reachable from scene spawn');
  const path = findPath(world, world.spawn, spot.point);
  assert.ok(path.length >= 1, spot.id + ' A* path exists from spawn');
  let cur = world.spawn;
  for (const pt of path) {
    assert.ok(clearSegment(world, cur, pt), spot.id + ' A* segment clear');
    cur = pt;
  }
  const nearbyBlockers = spot.room === 'island'
    ? [...topLevelRooms.map(r => r.outdoor), ...residents.flatMap(r => r.activity), ...route]
    : [world.spawn, ...(world.exit ? [world.exit] : []), ...(world.interactions ?? []).map(i => i.point)];
  for (const pt of nearbyBlockers) {
    assert.ok(Math.hypot(pt[0] - spot.point[0], pt[1] - spot.point[1]) >= 24, spot.id + ' must not overlap existing path/interaction ' + pt);
  }
}

// Clothing catalog & clothing-shop interactive points (#126)
const clothingCatalogRaw = read('characters/clothing.json');
setClothingCatalog(clothingCatalogRaw);
assert.ok(getClothingCatalog(), 'clothing.json catalog must load');
const clothCats = clothingCategories();
assert.deepEqual(clothCats.map(c => c.id), ['hat', 'scarf'], 'clothing catalog must define hat and scarf categories');
const clothItems = clothingItems();
assert.ok(clothItems.length >= 6, 'clothing catalog must have at least 6 items');
assert.equal(new Set(clothItems.map(i => i.id)).size, clothItems.length, 'clothing item IDs must be unique');
const hats = clothItems.filter(i => i.category === 'hat');
const scarves = clothItems.filter(i => i.category === 'scarf');
assert.ok(hats.length >= 3, 'clothing catalog must include at least 3 hats');
assert.ok(scarves.length >= 3, 'clothing catalog must include at least 3 scarves');
for (const expectedName of ['編織草帽', '莓紅毛帽', '海風貝雷帽']) {
  assert.ok(hats.some(h => h.name === expectedName), `hat catalog must include ${expectedName}`);
}
for (const item of clothItems) {
  assert.ok(item.id && item.name && item.style && item.colors?.primary, `clothing item ${item.id} must have valid metadata and colors`);
  for (const r of residents) {
    assert.ok(typeof item.bearComments?.[r.id] === 'string' && item.bearComments[r.id].trim().length > 0, `${item.id} must define bearComment for ${r.id}`);
  }
}
for (const seasonId of ['spring', 'summer', 'autumn', 'winter']) {
  assert.ok(clothItems.some(i => i.season === seasonId), `clothing catalog must include seasonal item for ${seasonId}`);
}
assert.ok(clothingShop.interactions.some(i => i.kind === 'clothing-catalog' && i.category === 'hat'), 'clothing-shop must have hat catalog interaction');
assert.ok(clothingShop.interactions.some(i => i.kind === 'clothing-catalog' && i.category === 'scarf'), 'clothing-shop must have scarf catalog interaction');
assert.ok(clothingShop.interactions.some(i => i.kind === 'wardrobe'), 'clothing-shop must have wardrobe interaction');
assert.ok(clothingShop.interactions.some(i => i.kind === 'fitting-rug'), 'clothing-shop must have fitting-rug interaction');
assert.ok(clothingShop.interactions.some(i => i.kind === 'clothing-counter'), 'clothing-shop must have clothing-counter interaction');

// Island visible milestone decoration points (#134)
const milestonesRaw = read('scenery/milestones.json');
setIslandMilestones(milestonesRaw);
const milestoneSpots = islandMilestoneSpots();
assert.ok(milestoneSpots.length >= 8, 'milestones.json must define at least 8 fixed decoration points');
assert.equal(new Set(milestoneSpots.map(s => s.id)).size, milestoneSpots.length, 'milestone spot IDs must be unique');
for (const area of ['中央廣場', '海濱商店街', '南岸港口', '貝殼沙灘']) {
  assert.ok(milestoneSpots.some(s => s.area === area), `milestones.json must cover ${area}`);
}
for (const spot of milestoneSpots) {
  const world = spot.scene === 'island' ? map : roomById.get(spot.scene);
  assert.ok(world, `${spot.id} references valid scene ${spot.scene}`);
  assert.ok(spot.point[0] >= 20 && spot.point[0] <= world.size[0] - 20, `${spot.id} x in scene bounds`);
  assert.ok(spot.point[1] >= 20 && spot.point[1] <= world.size[1] - 20, `${spot.id} y in scene bounds`);
  const blockers = spot.scene === 'island'
    ? [...topLevelRooms.map(r => r.outdoor), map.spawn]
    : [world.spawn, ...(world.exit ? [world.exit] : []), ...(world.interactions ?? []).map(i => i.point)];
  for (const pt of blockers) {
    assert.ok(Math.hypot(pt[0] - spot.point[0], pt[1] - spot.point[1]) >= 28, `${spot.id} must not crowd doorway/spawn/interaction ${pt}`);
  }
}

// Harbor daily visitor encounter zone & mooring validation (#139)
const harborVisitorsRaw = read('characters/harbor-visitors.json');
setHarborVisitors(harborVisitorsRaw);
const harborCfg = getHarborVisitors();
assert.equal(harborCfg.visitors.length, 3, 'harbor-visitors.json must define 3 rotating visitors');
assert.ok(walkable(map, ...harborCfg.point), 'harbor visitor standing point must be walkable');
assert.ok(!walkable(map, ...harborCfg.boatPoint), 'harbor visitor boat must moor on water (non-walkable)');
assert.ok(harborCfg.boatPoint[0] >= 20 && harborCfg.boatPoint[0] <= map.size[0] - 20 && harborCfg.boatPoint[1] >= 20 && harborCfg.boatPoint[1] <= map.size[1] - 20, 'harbor visitor boat must stay inside island bounds');
assert.ok(reachable(harborCfg.point), 'harbor visitor standing point must be reachable from island spawn');
const visitorPath = findPath(map, map.spawn, harborCfg.point);
assert.ok(visitorPath.length >= 1, 'harbor visitor standing point must have A* path from spawn');
const harborPlace = locations.find(l => l.room === 'harbor');
assert.ok(Math.hypot(harborPlace.pin[0] - harborCfg.point[0], harborPlace.pin[1] - harborCfg.point[1]) >= 36, 'harbor visitor must not overlap harbor door interaction zone');
assert.ok(Math.hypot(435 - harborCfg.point[0], 530 - harborCfg.point[1]) >= 40, 'harbor visitor must not overlap harbor fishing spot');
for (const mSpot of milestoneSpots.filter(s => s.scene === 'island')) {
  assert.ok(Math.hypot(mSpot.point[0] - harborCfg.point[0], mSpot.point[1] - harborCfg.point[1]) >= 28, 'harbor visitor must not overlap island milestone ' + mSpot.id);
}
assert.ok(harborVisitorForDay(2), 'day 2 must host a deterministic harbor visitor');

// Daily rare surprises (#144): at least 5 data-driven surprises, walkable, reachable, non-blocking
const surprisesRaw = read('scenery/daily-surprises.json');
setDailySurprises(surprisesRaw);
const surpriseSpots = getDailySurprises();
assert.ok(surpriseSpots.length >= 5, 'daily-surprises.json must define at least 5 surprises');
assert.equal(new Set(surpriseSpots.map(s => s.id)).size, surpriseSpots.length, 'surprise IDs must be unique');
for (const expectedId of ['meteor-shower', 'beach-bottle', 'plaza-rainbow', 'rare-butterflies', 'lighthouse-ship']) {
  assert.ok(surpriseSpots.some(s => s.id === expectedId), 'daily-surprises.json must include ' + expectedId);
}
for (const sp of surpriseSpots) {
  const world = sp.scene === 'island' ? map : roomById.get(sp.scene);
  assert.ok(world, `${sp.id} references valid scene ${sp.scene}`);
  assert.ok(walkable(world, ...sp.point), `${sp.id} interaction point must be walkable at ${sp.point}`);
  const sceneReach = sp.scene === 'island' ? reachable : flood(world, world.spawn);
  assert.ok(sceneReach(sp.point), `${sp.id} must be reachable from scene spawn`);
  const path = findPath(world, world.spawn, sp.point);
  assert.ok(path.length >= 1, `${sp.id} must have A* path from spawn`);
  const blockers = sp.scene === 'island'
    ? [...topLevelRooms.map(r => r.outdoor), map.spawn, harborCfg.point, ...milestoneSpots.filter(m => m.scene === 'island').map(m => m.point), ...hiddenSpots.filter(h => h.room === 'island').map(h => h.point)]
    : [world.spawn, ...(world.exit ? [world.exit] : []), ...(world.interactions ?? []).map(i => i.point), ...milestoneSpots.filter(m => m.scene === sp.scene).map(m => m.point), ...hiddenSpots.filter(h => h.room === sp.scene).map(h => h.point)];
  for (const pt of blockers) {
    assert.ok(Math.hypot(pt[0] - sp.point[0], pt[1] - sp.point[1]) >= 28, `${sp.id} must not overlap existing marker/door ${pt}`);
  }
  if (sp.visualPoint) {
    assert.ok(!walkable(world, ...sp.visualPoint), `${sp.id} distant ship visualPoint must stay on water`);
    assert.ok(sp.visualPoint[0] >= 10 && sp.visualPoint[0] <= world.size[0] - 10 && sp.visualPoint[1] >= 10 && sp.visualPoint[1] <= world.size[1] - 10);
  }
}

// Hall collection showcase wall (#146): walkable, reachable, non-blocking to doors/stairs/props/NPCs
const hallRoom = roomById.get('hall');
assert.ok(hallRoom, 'hall room must exist');
const gallerySpot = hallRoom.interactions.find(i => i.kind === 'collection-gallery');
assert.ok(gallerySpot, 'hall must define collection-gallery interaction');
assert.ok(walkable(hallRoom, ...gallerySpot.point), 'collection-gallery point must be walkable');
assert.ok(flood(hallRoom, hallRoom.spawn)(gallerySpot.point), 'collection-gallery point must be reachable from hall spawn');
assert.ok(findPath(hallRoom, hallRoom.spawn, gallerySpot.point).length >= 1, 'collection-gallery point must have clear path from hall spawn');
for (const other of [hallRoom.exit, hallRoom.spawn, [560, 238], ...hallRoom.interactions.filter(i => i !== gallerySpot).map(i => i.point)]) {
  assert.ok(Math.hypot(other[0] - gallerySpot.point[0], other[1] - gallerySpot.point[1]) >= 28, `collection-gallery must not block ${other}`);
}

// Player-invited companion stroll landmarks (#150): walkable, reachable, non-blocking to doors/exits
for (const [roomId, lmList] of Object.entries(PLAYER_STROLL_LANDMARKS)) {
  const world = roomId === 'island' ? map : roomById.get(roomId);
  assert.ok(world && (roomId === 'island' || world.kind === 'outdoor'), `stroll landmark scene ${roomId} must be outdoor`);
  assert.ok(lmList.length >= 3, `${roomId} must offer at least 3 stroll landmarks`);
  const sceneReach = roomId === 'island' ? reachable : flood(world, world.spawn);
  const doorPoints = roomId === 'island' ? topLevelRooms.map(r => r.outdoor) : [world.exit];
  for (const lm of lmList) {
    assert.ok(walkable(world, ...lm.point), `stroll landmark ${lm.id} must be walkable at ${lm.point}`);
    assert.ok(sceneReach(lm.point), `stroll landmark ${lm.id} must be reachable from ${roomId} spawn`);
    assert.ok(findPath(world, world.spawn, lm.point).length >= 1, `stroll landmark ${lm.id} must have A* path`);
    for (const dPt of doorPoints) {
      assert.ok(Math.hypot(dPt[0] - lm.point[0], dPt[1] - lm.point[1]) >= 36, `stroll landmark ${lm.id} must stay clear of doorway ${dPt}`);
    }
  }
}

// Mayor chair seated alignment across all 5 bear profiles + no permanent pin markers/color blocks (#157)
const hall3f = roomById.get('hall-3f');
assert.ok(hall3f, 'hall-3f room must exist');
const hall3fFloorScale = 199.8046875 / hall3f.size[1];
const placementsByBear = new Map();
for (const r of residents) {
  const profile = JSON.parse(fs.readFileSync(new URL('../' + r.sprite, import.meta.url), 'utf8'));
  const pl = computeMayorSeatPlacement(profile, MAYOR_SEAT, hall3fFloorScale, hall3f.characterHeight);
  assert.ok(pl, `${r.id} mayor seat placement must resolve`);
  assert.ok(pl.x >= MAYOR_SEAT.seatBounds.minX && pl.x <= MAYOR_SEAT.seatBounds.maxX, `${r.id} seat x within chair bounds`);
  assert.ok(pl.seatY >= MAYOR_SEAT.seatBounds.minY && pl.seatY <= MAYOR_SEAT.seatBounds.maxY, `${r.id} seatY (${pl.seatY}) within chair surface bounds`);
  assert.ok(pl.originY > 0.7 && pl.originY < 0.85, `${r.id} hip origin aligns to seat surface`);
  assert.ok(pl.clipPx > 0 && pl.clipPx < pl.frameHeight, `${r.id} desk clip ratio stays valid`);
  placementsByBear.set(r.id, pl);
}
assert.ok(placementsByBear.get('bear-04').scale < placementsByBear.get('bear-01').scale, 'Haribo sizeScale (0.9) scales smaller than standard');
assert.ok(placementsByBear.get('bear-05').scale < placementsByBear.get('bear-04').scale, 'zion sizeScale (0.65) scales smaller than Haribo');
assert.ok(placementsByBear.get('bear-04').seatY < placementsByBear.get('bear-01').seatY, 'smaller bear receives gentle cushion lift to avoid sinking');
assert.equal(computeMayorSeatPlacement(null), null);

const mainJsSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
assert.ok(!/drawRoomPins\s*\([^)]*\)\s*\{[\s\S]*?this\.pin\(/.test(mainJsSrc), 'drawRoomPins must not draw permanent donut pin circles');
assert.ok(!mainJsSrc.includes('0x4b778d') && !mainJsSrc.includes('0xc86d51'), 'library decor must not render garish RGB color blocks');
const sceneryJsSrc = fs.readFileSync(new URL('../src/scenery.js', import.meta.url), 'utf8');
assert.ok(!sceneryJsSrc.includes('slotColors'), 'hall collection wall must not render bright color-block grid');

// East clothing-shop proportion, groundPatch transition & coastal road alignment (#159)
const clothingPlace = locations.find(l => l.id === 'clothing-shop');
assert.ok(clothingPlace?.art?.image && clothingPlace.art.size[0] >= 55 && clothingPlace.art.size[1] >= 55, 'clothing-shop scale must match east street shops');
assert.ok(fs.existsSync(new URL('../' + clothingPlace.art.image, import.meta.url)), 'clothing-shop art asset must exist');
assert.ok(clothingPlace?.groundPatch?.image && fs.existsSync(new URL('../' + clothingPlace.groundPatch.image, import.meta.url)), 'clothing-shop groundPatch transition asset must exist');
assert.ok(clearSegment(map, roomById.get('clothing-shop').outdoor, [796, 336]), 'clothing-shop doorway must connect cleanly to east coastal path');

// Clothing accessory watercolor painting, 5-bear anchors, and replaceable asset interface (#161)
const noopGrad = () => ({ addColorStop() {} });
const mockCanvasCtx = () => ({
  save() {}, restore() {}, scale() {}, translate() {}, rotate() {},
  clearRect() {}, fillRect() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, quadraticCurveTo() {}, bezierCurveTo() {},
  arc() {}, ellipse() {}, clip() {}, fill() {}, stroke() {}, setLineDash() {},
  createLinearGradient: noopGrad, createRadialGradient: noopGrad,
  fillStyle: '', strokeStyle: '', lineWidth: 1, lineJoin: 'round', lineCap: 'round'
});
for (const r of residents) {
  for (const cat of ['hat', 'scarf']) {
    const downAnchor = clothingAnchorProfile(r.id, cat, 'down');
    const leftAnchor = clothingAnchorProfile(r.id, cat, 'left');
    const rightAnchor = clothingAnchorProfile(r.id, cat, 'right');
    assert.ok(Number.isFinite(downAnchor.ratio) && downAnchor.ratio > 0.4 && downAnchor.ratio < 1.0, `${r.id} ${cat} ratio valid`);
    assert.ok(Number.isFinite(downAnchor.sizeScale) && downAnchor.sizeScale > 0.6 && downAnchor.sizeScale < 1.1, `${r.id} ${cat} sizeScale valid`);
    assert.equal(downAnchor.dx, 0, `${r.id} ${cat} down dx must be centered`);
    assert.equal(leftAnchor.dx, -rightAnchor.dx, `${r.id} ${cat} left/right dx must mirror`);
  }
}
for (const item of clothItems) {
  assert.equal(resolveClothingImage(item), null, `${item.id} has no external PNG yet and falls back cleanly`);
  assert.equal(resolveClothingWearArt(item, 'down'), null, `${item.id} wear art falls back to procedural`);
  for (const facing of ['down', 'left', 'right', 'up']) {
    paintClothingAccessory(mockCanvasCtx(), item, facing, 128);
  }
}
const mockClothingItem = {
  id: 'mock-hat',
  category: 'hat',
  image: 'assets/clothing/mock-hat.png',
  wearImages: { down: 'assets/clothing/mock-hat-down.png', left: 'assets/clothing/mock-hat-side.png' }
};
assert.equal(resolveClothingImage(mockClothingItem), 'assets/clothing/mock-hat.png');
assert.deepEqual(resolveClothingWearArt(mockClothingItem, 'down'), { path: 'assets/clothing/mock-hat-down.png', flipX: false });
assert.deepEqual(resolveClothingWearArt(mockClothingItem, 'left'), { path: 'assets/clothing/mock-hat-side.png', flipX: false });
assert.deepEqual(resolveClothingWearArt(mockClothingItem, 'right'), { path: 'assets/clothing/mock-hat-side.png', flipX: true });
assert.deepEqual(resolveClothingWearArt(mockClothingItem, 'up'), { path: 'assets/clothing/mock-hat.png', flipX: false });
assert.equal(resolveClothingImage({ id: 'bad', image: 'assets/incoming/sheet.png' }), null, 'incoming/ path must be rejected');
assert.equal(resolveClothingImage(mockClothingItem, { exists: () => false }), null, 'missing disk file falls back to null');
assert.equal(clothingAssetTextureKey('assets/clothing/mock-hat.png'), 'clothing-art-assets/clothing/mock-hat.png');

// Bear room traces walkability, reachability, and non-overlap spacing (#174)
assert.equal(BEAR_ROOM_TRACES.length, 10);
assert.equal(MAX_ROOM_TRACES, 10);
for (const trace of BEAR_ROOM_TRACES) {
  const r = roomById.get(trace.room);
  assert.ok(r, `${trace.id} references valid room ${trace.room}`);
  assert.ok(walkable(r, ...trace.point), `${trace.id} must be walkable at ${trace.point}`);
  const path = findPath(r, r.spawn, trace.point);
  assert.ok(path.length >= 1, `${trace.id} must be reachable via A* from ${trace.room} spawn`);
  for (const pt of [r.exit, ...(r.interactions ?? []).map(i => i.point)].filter(Boolean)) {
    assert.ok(Math.hypot(pt[0] - trace.point[0], pt[1] - trace.point[1]) >= 40, `${trace.id} stays clear of existing room point ${pt}`);
  }
}

// Bear soft ground shadows & foreground canopy/shrub depth layer (#178)
const baseShadow = groundShadowSize(1, 1, 1);
const zionShadow = groundShadowSize(0.65, 1, 1);
const indoorShadow = groundShadowSize(1, 0.72, 1);
assert.equal(baseShadow.width, 24);
assert.ok(zionShadow.width < baseShadow.width && zionShadow.height < baseShadow.height, 'zion shadow scales down with sizeScale');
assert.equal(indoorShadow.width, baseShadow.width, 'horizontal shadow width matches scale');
assert.ok(indoorShadow.height < baseShadow.height, 'vertical shadow height scales with indoor floorScale');

const canopies = read('plants/canopies.json');
for (const [cx, cy, r] of canopies) {
  const depth = canopyAnchorDepth(cx, cy, r);
  assert.ok(depth > cy && depth < cy + r, `canopy anchor depth ${depth} sits between center ${cy} and rim ${cy + r}`);
  const testOcc = { x: cx, rx: r * 0.92, topY: cy - r * 0.9, depth, minAlpha: 0.56 };
  assert.equal(computeForegroundAlpha(testOcc, [{ x: cx, y: cy }]), 0.56, 'actor behind canopy softens foreground alpha');
  assert.equal(computeForegroundAlpha(testOcc, [{ x: cx, y: depth + 2 }]), 1, 'actor in front of canopy keeps full alpha');
}

for (const [sceneId, spots] of Object.entries(OUTDOOR_FOREGROUND_SHRUBS)) {
  const r = roomById.get(sceneId);
  assert.ok(r, `outdoor foreground shrubs reference valid area ${sceneId}`);
  for (const spot of spots) {
    assert.ok(Math.hypot(r.exit[0] - spot.x, r.exit[1] - spot.y) >= 40, `${sceneId} shrub clear of exit`);
    for (const it of r.interactions ?? []) {
      assert.ok(Math.hypot(it.point[0] - spot.x, it.point[1] - spot.y) >= 20, `${sceneId} shrub clear of ${it.name}`);
    }
  }
}

assert.match(mainJsSrc, /textures\.createCanvas\('ground-shadow', 64, 32\)/, 'shared soft radial ground-shadow texture created');
assert.match(mainJsSrc, /setGroundShadowSize\(/, 'ground shadow scaling helper wired');
assert.match(mainJsSrc, /canopyAnchorDepth\(/, 'canopy foreground anchor depth wired');
assert.match(mainJsSrc, /computeForegroundAlpha\(/, 'foreground occluder smooth fade wired');
assert.ok(!/this\.shadow\s*=\s*this\.add\.ellipse\(/.test(mainJsSrc), 'player shadow uses soft ground-shadow image instead of flat ellipse');
assert.ok(!/const shadow\s*=\s*this\.add\.ellipse\(/.test(mainJsSrc), 'NPC/peer shadows use soft ground-shadow image');

// Island wildlife critters (#179): butterflies, hopping birds, sun-basking plaza cats
const critterKinds = new Set(ISLAND_CRITTERS.map(c => c.kind));
assert.deepEqual([...critterKinds].sort(), ['bird', 'butterfly', 'cat']);
for (const c of ISLAND_CRITTERS) {
  assert.ok(walkable(map, ...c.point), `${c.id} must sit on walkable terrain`);
  assert.equal(isCritterActive(c, 'rain', 720), false, `${c.id} must hide when raining`);
  assert.equal(isCritterActive(c, 'sunny', 720), true, `${c.id} active during sunny daytime`);
  for (const r of topLevelRooms) {
    assert.ok(Math.hypot(r.outdoor[0] - c.point[0], r.outdoor[1] - c.point[1]) >= 28, `${c.id} stays clear of doorway ${r.id}`);
  }
}

const sampleCat = ISLAND_CRITTERS.find(c => c.kind === 'cat');
const catHappy = critterPoseAt(sampleCat, 5000, { happy: true, playerX: sampleCat.point[0] + 15 });
assert.equal(catHappy.x, sampleCat.point[0], 'cat does not flee on approach');
assert.equal(catHappy.frameVariant, 'happy');

const mockTexStore = new Set(['ground-shadow']);
const makeMockImage = (x, y, texKey) => {
  const obj = {
    x, y, texture: { key: texKey }, visible: true,
    setOrigin() { return obj; },
    setDepth() { return obj; },
    setPosition(nx, ny) { obj.x = nx; obj.y = ny; return obj; },
    setDisplaySize() { return obj; },
    setFlipX() { return obj; },
    setScale() { return obj; },
    setRotation() { return obj; },
    setAlpha() { return obj; },
    setTexture(k) { obj.texture = { key: k }; return obj; },
    setVisible(v) { obj.visible = v; return obj; }
  };
  return obj;
};
const noopCtx = () => ({
  save() {}, restore() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, quadraticCurveTo() {}, arc() {}, ellipse() {},
  fill() {}, stroke() {}, lineCap: 'round', lineJoin: 'round', fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1
});
const mockScene = {
  world: [],
  textures: {
    exists: k => mockTexStore.has(k),
    createCanvas: k => {
      mockTexStore.add(k);
      return { context: noopCtx(), refresh() {} };
    }
  },
  add: { image: makeMockImage }
};
const spawnedCritters = spawnIslandCritters(mockScene);
assert.equal(spawnedCritters.length, ISLAND_CRITTERS.length);
assert.equal(mockScene.world.length, ISLAND_CRITTERS.length * 2);

let reactCount = 0;
updateIslandCritters(spawnedCritters, {
  weather: 'sunny',
  minutes: 720,
  time: 40000,
  playerPos: { x: sampleCat.point[0] + 6, y: sampleCat.point[1] },
  canReact: true,
  onReact: () => { reactCount += 1; }
});
assert.equal(reactCount, 1, 'nearby critter triggers cozy reaction once');
const tapped = hitTestCritter(spawnedCritters, spawnedCritters[0].sprite.x, spawnedCritters[0].sprite.y - 6, 14);
assert.equal(tapped, spawnedCritters[0], 'hitTestCritter picks tapped active critter');

updateIslandCritters(spawnedCritters, {
  weather: 'rain',
  minutes: 720,
  time: 41000,
  playerPos: { x: sampleCat.point[0], y: sampleCat.point[1] },
  canReact: true,
  onReact: () => { reactCount += 1; }
});
assert.ok(spawnedCritters.every(c => !c.active && !c.sprite.visible && !c.shadow.visible), 'all critters hide in rain');
assert.equal(reactCount, 1, 'hidden rainy critters do not trigger reactions');
assert.equal(hitTestCritter(spawnedCritters, sampleCat.point[0], sampleCat.point[1], 18), null, 'hidden critters ignore taps');

// Night windows & outdoor area lamps bounds validation (#184)
assert.ok(Array.isArray(scenery.windows) && scenery.windows.length >= 20, 'all shops, hall and 5 bear cottages have night windows');
for (const [wx, wy, ww, wh] of scenery.windows) {
  assert.ok(wx > 0 && wx < 900 && wy > 0 && wy < 600 && ww > 0 && wh > 0, `valid window [${wx}, ${wy}, ${ww}, ${wh}]`);
}
for (const areaId of ['park', 'beach']) {
  const areaRoom = roomById.get(areaId);
  assert.ok(Array.isArray(areaRoom?.ambient?.lamps) && areaRoom.ambient.lamps.length >= 2, `${areaId} has ambient night lamps`);
  for (const [lx, ly] of areaRoom.ambient.lamps) {
    assert.ok(lx > 0 && lx < 900 && ly > 0 && ly < 338, `${areaId} lamp [${lx}, ${ly}] within area bounds`);
  }
}

console.log(rooms.length+' connected areas, both outdoor grounds, '+residents.length+' activity paths, '+hiddenSpots.length+' hidden spots, '+clothItems.length+' clothing items, '+milestoneSpots.length+' milestone spots, '+harborCfg.visitors.length+' harbor visitors, '+surpriseSpots.length+' daily surprises, hall collection gallery, mayor seat alignment, building/pier collision and '+(route.length-1)+' marathon sections passed.');
