import assert from 'node:assert/strict';
import fs from 'node:fs';
import {moveOnFoot,faceAlong,gaitFrame,seatMotion,planWalkerRoute,clearWalkerRoute,stepWalkerRoute,rescueStuckWalker,MAX_STUCK_RESCUE_ATTEMPTS,planCompanionStroll,planPlayerFollowStep,islandInitialZoom,computeFollowCenter,clampCameraScroll} from '../src/movement.mjs';
import {findPath,findRoadPath,isRouteClear,invalidatePathCache,getPathCacheStats,resetPathCacheStats,walkable,clearSegment} from '../src/collision.mjs';

const land = [[[0,0],[300,0],[300,300],[0,300]]];
const map = {land,blocks:[]};
const dt = 1/60;

function run(world,position,velocity,direction,frames=1,floorScale=1) {
  let distance = 0;
  for (let i=0;i<frames;i++) {
    distance += moveOnFoot(world,position,velocity,direction,dt,90,floorScale);
  }
  return distance;
}

const p = {x:45,y:60};
const v = {x:0,y:0};
const first = run(map,p,v,[1,0]);
assert.ok(first > 0 && first < 90*dt);
run(map,p,v,[1,0],15);
assert.equal(v.x,90);
const brake = run(map,p,v,[0,0],8);
assert.ok(brake < 3 && v.x === 0 && v.y === 0);
const stopped = {...p};
assert.equal(run(map,p,v,[0,0],8),0);
assert.deepEqual(p,stopped);

const horizontal = run(map,{x:40,y:40},{x:0,y:0},[1,0],20,.67);
const vertical = run(map,{x:40,y:40},{x:0,y:0},[0,1],20,.67);
const diagonal = run(map,{x:40,y:40},{x:0,y:0},[1,1],20,.67);
assert.ok(Math.abs(horizontal-vertical)<.001);
assert.ok(Math.abs(horizontal-diagonal)<.001);

const wall={land,blocks:[[[100,20],[111,20],[111,150],[100,150]]]};
const atWall={x:92,y:60};
const blocked={x:90,y:0};
run(wall,atWall,blocked,[1,0],10);
assert.ok(atWall.x<94);
assert.equal(blocked.x,0);
assert.equal(run(wall,atWall,blocked,[1,0],2),0);
assert.ok(run(wall,atWall,blocked,[0,1],8)>0);
assert.equal(faceAlong(1,1.00000001,'right'),'right');
assert.equal(faceAlong(1,1.00000001,'down'),'down');

const bear={idle:{right:10},walk:{right:[11,12,13,14]},stride:32,fps:7};
assert.equal(gaitFrame(bear,'right',false,40,2000),10);
assert.equal(gaitFrame(bear,'right',true,0,4000),11);
assert.equal(gaitFrame(bear,'right',true,12,4000),12);
assert.equal(gaitFrame(bear,'right',true,12,8000),12);
assert.equal(gaitFrame(bear,'right',true,26,4000),14);
assert.equal(gaitFrame(bear,'right',true,34,4000),11);
const planted = seatMotion(.2);
assert.ok(planted.flex > 0);
assert.equal(planted.travel,0);
assert.equal(planted.support,0);
const lowering = seatMotion(.5);
assert.ok(lowering.travel > 0 && lowering.travel < 1);
assert.equal(lowering.support,0);
assert.ok(seatMotion(.8).support > 0);
assert.deepEqual(seatMotion(1),{flex:1,travel:1,support:1});

// Pathfinding cache hit, safe cloning, and collision-change invalidation
resetPathCacheStats();
const cacheWorld = {
  size: [300, 300],
  land,
  blocks: [[[100, 20], [116, 20], [116, 180], [100, 180]]]
};
const firstPath = findPath(cacheWorld, [40, 80], [200, 80]);
assert.ok(firstPath.length > 1);
const statsAfterFirst = getPathCacheStats();
assert.equal(statsAfterFirst.calls, 1);
assert.equal(statsAfterFirst.misses, 1);
assert.equal(statsAfterFirst.hits, 0);

const expectedSnapshot = firstPath.map(([x, y]) => [x, y]);
firstPath.shift();
if (firstPath[0]) firstPath[0][0] = 9999;

const secondPath = findPath(cacheWorld, [40, 80], [200, 80]);
assert.deepEqual(secondPath, expectedSnapshot, 'Cache hit must return uncorrupted cloned path');
const statsAfterSecond = getPathCacheStats();
assert.equal(statsAfterSecond.hits, 1);
assert.equal(statsAfterSecond.misses, 1);

// Mutating blocks in-place must invalidate cache automatically and avoid the new obstacle
cacheWorld.blocks.push([[140, 150], [170, 150], [170, 290], [140, 290]]);
const thirdPath = findPath(cacheWorld, [40, 80], [200, 80]);
assert.ok(thirdPath.every(([x, y]) => walkable(cacheWorld, x, y)), 'Replanned path after collision change must stay walkable');
const statsAfterMutate = getPathCacheStats();
assert.equal(statsAfterMutate.invalidations, 1);
assert.equal(statsAfterMutate.misses, 2);

invalidatePathCache(cacheWorld);
findPath(cacheWorld, [40, 80], [200, 80]);
assert.equal(getPathCacheStats().misses, 3);

// Walker goal-unchanged reuse skips redundant pathfinding and invalidates on collision change
resetPathCacheStats();
const walker = { pos: { x: 40, y: 80 }, route: [], routeGoal: null };
const plan1 = planWalkerRoute(walker, cacheWorld, [200, 80]);
assert.equal(plan1.reused, false);
assert.equal(getPathCacheStats().calls, 1);

const plan2 = planWalkerRoute(walker, cacheWorld, [200, 80]);
assert.equal(plan2.reused, true);
assert.equal(getPathCacheStats().calls, 1, 'Unchanged goal must not call findPath again');

const plan3 = planWalkerRoute(walker, cacheWorld, [220, 100]);
assert.equal(plan3.reused, false);
assert.equal(getPathCacheStats().calls, 2);

cacheWorld.blocks.pop();
const plan4 = planWalkerRoute(walker, cacheWorld, [220, 100]);
assert.equal(plan4.reused, false, 'Collision change must invalidate walker routeGoal');
assert.equal(getPathCacheStats().calls, 3);

// Companion stroll path planning, walkability, doorway avoidance, same-direction side-by-side walk, and schedule return
const readJson = rel => JSON.parse(fs.readFileSync(new URL('../assets/' + rel, import.meta.url), 'utf8'));
const islandMap = readJson('maps/island.json');
const parkMap = readJson('interiors/park.json');
const beachMap = readJson('interiors/beach.json');
const roomIds = readJson('interiors/rooms.json');
const islandDoorPoints = roomIds
  .map(id => readJson('interiors/' + id + '.json').outdoor)
  .filter(Boolean);

const outdoorStrollCases = [
  { name: 'island', world: islandMap, posA: { x: 476, y: 359 }, posB: { x: 428, y: 392 }, scheduleA: [482, 373], scheduleB: [406, 398], avoidPoints: islandDoorPoints, floorScale: 1 },
  { name: 'park', world: parkMap, posA: { x: 420, y: 215 }, posB: { x: 445, y: 215 }, scheduleA: [310, 206], scheduleB: [443, 215], avoidPoints: [parkMap.exit], floorScale: 1.5 },
  { name: 'beach', world: beachMap, posA: { x: 430, y: 175 }, posB: { x: 458, y: 180 }, scheduleA: [520, 180], scheduleB: [370, 182], avoidPoints: [beachMap.exit], floorScale: 1.5 }
];

for (const tc of outdoorStrollCases) {
  for (let seed = 0; seed < 8; seed++) {
    const plan = planCompanionStroll(tc.world, tc.posA, tc.posB, {
      floorScale: tc.floorScale,
      directionSeed: seed,
      avoidPoints: tc.avoidPoints
    });
    assert.ok(plan, `Expected valid companion stroll plan in ${tc.name} for seed ${seed}`);
    assert.ok(plan.pathA.length >= 1 && plan.pathB.length >= 1);
    assert.equal(walkable(tc.world, plan.goalA[0], plan.goalA[1]), true);
    assert.equal(walkable(tc.world, plan.goalB[0], plan.goalB[1]), true);
    for (const pt of plan.pathA) assert.equal(walkable(tc.world, pt[0], pt[1]), true);
    for (const pt of plan.pathB) assert.equal(walkable(tc.world, pt[0], pt[1]), true);
    for (const ap of tc.avoidPoints) {
      assert.ok(Math.hypot(plan.goalA[0] - ap[0], (plan.goalA[1] - ap[1]) * tc.floorScale) >= 24);
      assert.ok(Math.hypot(plan.goalB[0] - ap[0], (plan.goalB[1] - ap[1]) * tc.floorScale) >= 24);
    }
    const goalGap = Math.hypot(plan.goalA[0] - plan.goalB[0], (plan.goalA[1] - plan.goalB[1]) * tc.floorScale);
    assert.ok(goalGap >= 16 && goalGap <= 28, `Side-by-side endpoints should stay ~22 units apart (got ${goalGap})`);
  }

  // Simulate walking the stroll segment with moveOnFoot, then returning to scheduled destinations
  const strollPlan = planCompanionStroll(tc.world, tc.posA, tc.posB, {
    floorScale: tc.floorScale,
    directionSeed: 2,
    avoidPoints: tc.avoidPoints
  });
  const wA = { pos: { ...tc.posA }, vel: { x: 0, y: 0 }, route: strollPlan.pathA.map(pt => [...pt]), routeGoal: null };
  const wB = { pos: { ...tc.posB }, vel: { x: 0, y: 0 }, route: strollPlan.pathB.map(pt => [...pt]), routeGoal: null };
  for (let frame = 0; frame < 360 && (wA.route.length || wB.route.length); frame++) {
    for (const w of [wA, wB]) {
      if (!w.route.length) continue;
      const tgt = w.route[0];
      if (Math.hypot(tgt[0] - w.pos.x, (tgt[1] - w.pos.y) * tc.floorScale) < 6) {
        w.route.shift();
        continue;
      }
      moveOnFoot(tc.world, w.pos, w.vel, [tgt[0] - w.pos.x, (tgt[1] - w.pos.y) * tc.floorScale], dt, 42, tc.floorScale);
      assert.equal(walkable(tc.world, w.pos.x, w.pos.y), true, `Stroll walker left walkable terrain in ${tc.name}`);
    }
  }
  assert.equal(wA.route.length, 0, `Bear A must complete companion stroll in ${tc.name}`);
  assert.equal(wB.route.length, 0, `Bear B must complete companion stroll in ${tc.name}`);

  // After companion stroll ends, both bears plan and walk back to their scheduled points
  const retA = planWalkerRoute(wA, tc.world, tc.scheduleA, { floorScale: tc.floorScale });
  const retB = planWalkerRoute(wB, tc.world, tc.scheduleB, { floorScale: tc.floorScale });
  assert.ok(retA.arrived || retA.route.length >= 1, `Bear A must have valid return route in ${tc.name}`);
  assert.ok(retB.arrived || retB.route.length >= 1, `Bear B must have valid return route in ${tc.name}`);
  for (let frame = 0; frame < 720 && (wA.route.length || wB.route.length); frame++) {
    for (const w of [wA, wB]) {
      if (!w.route.length) continue;
      const tgt = w.route[0];
      if (Math.hypot(tgt[0] - w.pos.x, (tgt[1] - w.pos.y) * tc.floorScale) < 6) {
        w.route.shift();
        continue;
      }
      moveOnFoot(tc.world, w.pos, w.vel, [tgt[0] - w.pos.x, (tgt[1] - w.pos.y) * tc.floorScale], dt, 42, tc.floorScale);
      assert.equal(walkable(tc.world, w.pos.x, w.pos.y), true, `Return walker left walkable terrain in ${tc.name}`);
    }
  }
  assert.equal(wA.route.length, 0, `Bear A must reach scheduled point after stroll in ${tc.name}`);
  assert.equal(wB.route.length, 0, `Bear B must reach scheduled point after stroll in ${tc.name}`);
}

// Completely enclosed tiny box must safely return null instead of walking through walls
const tinyBox = {
  size: [100, 100],
  land: [[[20, 20], [50, 20], [50, 50], [20, 50]]],
  blocks: []
};
assert.equal(planCompanionStroll(tinyBox, { x: 32, y: 35 }, { x: 38, y: 35 }), null);

// Desktop dynamic follow camera zoom, boundary clamping, and indoor dead-zone behavior
for (const [vw, vh] of [[1280, 720], [1440, 900], [1024, 768], [1920, 1080], [2560, 1080]]) {
  const fit = Math.min(vw / 900, vh / 600);
  const cover = Math.max(vw / 900, vh / 600);
  const desktopZoom = islandInitialZoom({ fitZoom: fit, coverZoom: cover, mobile: false, portrait: false });
  assert.ok(desktopZoom > cover, `Desktop zoom ${desktopZoom} must exceed coverZoom ${cover} for ${vw}x${vh}`);
  assert.ok(vw / desktopZoom < 900 && vh / desktopZoom < 600, `Desktop viewport must allow scrolling in both axes for ${vw}x${vh}`);
}

const zoom = 1.92;
const viewW = 1280;
const viewH = 720;
const halfW = viewW / (2 * zoom);
const halfH = viewH / (2 * zoom);
assert.deepEqual(
  computeFollowCenter({ x: 453, y: 365, worldWidth: 900, worldHeight: 600, viewWidth: viewW, viewHeight: viewH, zoom }),
  [453, 365],
  'Player near center of island stays centered in camera'
);
const cornerFocus = computeFollowCenter({ x: 40, y: 30, worldWidth: 900, worldHeight: 600, viewWidth: viewW, viewHeight: viewH, zoom });
assert.ok(Math.abs(cornerFocus[0] - halfW) < 1e-6 && Math.abs(cornerFocus[1] - halfH) < 1e-6, 'Follow target clamps cleanly near top-left edge');

const clampedScroll = clampCameraScroll({ scrollX: -500, scrollY: 999, worldWidth: 900, worldHeight: 600, viewWidth: viewW, viewHeight: viewH, zoom });
assert.ok(Math.abs((clampedScroll.scrollX + viewW / 2) - halfW) < 1e-6, 'Clamped scrollX never exposes left margin');
assert.ok(Math.abs((clampedScroll.scrollY + viewH / 2) - (600 - halfH)) < 1e-6, 'Clamped scrollY never exposes bottom margin');

// Scene transition (deadZone=0) snaps target to new room spawn rather than keeping previous camera center
const roomEnterFocus = computeFollowCenter({
  x: 803,
  y: 249,
  worldWidth: 900,
  worldHeight: 300,
  viewWidth: 1280,
  viewHeight: 720,
  zoom: 1.422 * 1.18,
  centerX: 120,
  centerY: 500,
  deadZone: 0,
  useDeadZone: true
});
assert.ok(roomEnterFocus[0] > 450 && Math.abs(roomEnterFocus[1] - 150) < 1e-6, 'Room transition ignores old camera center and centers vertically');

// Island road-network routing around buildings and tree trunks (never entering collision blocks)
const roadVertexKeys = new Set(
  islandMap.roads.flatMap(poly => poly.map(([x, y]) => `${x},${y}`))
);
const obstacleCases = [
  { name: 'home-to-bakery-buildings', start: [147, 273], goal: [587, 296], expectRoadNodes: true },
  { name: 'around-fountain', start: [410, 310], goal: [455, 360], expectRoadNodes: true },
  { name: 'around-town-hall', start: [540, 140], goal: [340, 270], expectRoadNodes: true },
  { name: 'around-tree-trunk', start: [520, 110], goal: [562, 110], expectRoadNodes: true }
];

for (const tc of obstacleCases) {
  assert.equal(clearSegment(islandMap, tc.start, tc.goal), false, `${tc.name} straight line must be blocked by obstacle`);
  const roadRoute = findRoadPath(islandMap, tc.start, tc.goal);
  assert.ok(roadRoute.length >= 2, `${tc.name} must detour around obstacle`);
  assert.equal(isRouteClear(islandMap, tc.start, roadRoute), true, `${tc.name} roadRoute must stay walkable`);
  if (tc.expectRoadNodes) {
    assert.ok(
      roadRoute.some(([x, y]) => roadVertexKeys.has(`${x},${y}`)),
      `${tc.name} should prioritize island road network nodes`
    );
  }

  const w = {
    pos: { x: tc.start[0], y: tc.start[1] },
    vel: { x: 0, y: 0 },
    facing: 'down',
    walkDistance: 0,
    stall: 0,
    route: [],
    routeGoal: null
  };
  const planned = planWalkerRoute(w, islandMap, tc.goal, { floorScale: 1 });
  assert.equal(planned.reachable, true, `${tc.name} must be reachable`);
  let arrived = false;
  for (let frame = 0; frame < 2400; frame++) {
    const step = stepWalkerRoute(w, islandMap, tc.goal, dt, 42, { floorScale: 1 });
    assert.equal(walkable(islandMap, w.pos.x, w.pos.y), true, `${tc.name} left walkable area on frame ${frame}`);
    if (step.arrived) {
      arrived = true;
      break;
    }
  }
  assert.equal(arrived, true, `${tc.name} walker must reach destination without getting stuck`);
  assert.ok(Math.hypot(w.pos.x - tc.goal[0], w.pos.y - tc.goal[1]) < 6.5, `${tc.name} final position must be near goal`);
}

// Stuck detection & self-rescue: walker pinned against fountain or jittering triggers replanning (including road backtrack) and recovers
{
  const stuckWalker = {
    pos: { x: 442, y: 315 },
    vel: { x: 0, y: 0 },
    facing: 'down',
    walkDistance: 0,
    stall: 0,
    route: [[442, 336], [455, 360]], // Straight down into the fountain collision block
    routeGoal: { map: islandMap, sig: '', point: [455, 360] }
  };
  let sawRescue = false;
  let arrived = false;
  for (let frame = 0; frame < 900; frame++) {
    const step = stepWalkerRoute(stuckWalker, islandMap, [455, 360], dt, 42, { floorScale: 1 });
    assert.equal(walkable(islandMap, stuckWalker.pos.x, stuckWalker.pos.y), true, 'Stuck walker must never enter collision block');
    if (step.rescued) sawRescue = true;
    if (step.arrived) {
      arrived = true;
      break;
    }
  }
  assert.equal(sawRescue, true, 'Stuck walker must trigger self-rescue replanning');
  assert.equal(arrived, true, 'Rescued walker must recover and reach destination');
  assert.equal(stuckWalker.stuckWaitingSlot, false);
}

// Micro-jittering (< 4px net displacement) still triggers stuck detection instead of resetting stall forever
{
  const jitterBox = {
    size: [200, 200],
    land: [[[0, 0], [200, 0], [200, 200], [0, 200]]],
    blocks: [[[90, 0], [110, 0], [110, 200], [90, 200]]],
    roads: []
  };
  const jitterWalker = {
    pos: { x: 83, y: 100 },
    vel: { x: 0, y: 0 },
    facing: 'right',
    walkDistance: 0,
    stall: 0,
    route: [[150, 100]], // Across sealed wall
    routeGoal: null
  };
  let rescuedOrCounted = false;
  for (let frame = 0; frame < 45; frame++) {
    // Artificial micro-jitter +/- 0.5px along the wall before stepping
    jitterWalker.pos.y = 100 + (frame % 2 === 0 ? 0.5 : -0.5);
    const step = stepWalkerRoute(jitterWalker, jitterBox, [150, 100], dt, 42, { floorScale: 1 });
    if (step.rescued || jitterWalker.rescueAttempts >= 1) {
      rescuedOrCounted = true;
      break;
    }
  }
  assert.equal(rescuedOrCounted, true, 'Sub-threshold jittering must still trigger stuck detection');
}

// Retry limit exhaustion: unreachable goal stops safely on walkable ground without wall clipping or infinite jitter
{
  const sealedMap = {
    size: [200, 200],
    land: [[[0, 0], [200, 0], [200, 200], [0, 200]]],
    blocks: [[[90, 0], [110, 0], [110, 200], [90, 200]]],
    roads: []
  };
  const trapped = {
    pos: { x: 50, y: 100 },
    vel: { x: 0, y: 0 },
    facing: 'right',
    walkDistance: 0,
    stall: 0,
    route: [],
    routeGoal: null
  };
  let stopped = false;
  for (let frame = 0; frame < 240; frame++) {
    const step = stepWalkerRoute(trapped, sealedMap, [160, 100], dt, 42, { floorScale: 1 });
    assert.equal(walkable(sealedMap, trapped.pos.x, trapped.pos.y), true, 'Walker must stay walkable during failed retries');
    assert.ok(trapped.pos.x < 90, 'Walker must never teleport or clip through sealed wall');
    if (step.stopped) {
      stopped = true;
      break;
    }
  }
  assert.equal(stopped, true, 'Walker must stop safely once max rescue attempts are exhausted');
  assert.equal(trapped.rescueAttempts, MAX_STUCK_RESCUE_ATTEMPTS);
  assert.equal(trapped.stuckWaitingSlot, true);
  assert.equal(trapped.route.length, 0);
  assert.equal(trapped.vel.x, 0);
  assert.equal(trapped.vel.y, 0);

  const settledPos = { ...trapped.pos };
  for (let frame = 0; frame < 60; frame++) {
    const step = stepWalkerRoute(trapped, sealedMap, [160, 100], dt, 42, { floorScale: 1 });
    assert.equal(step.stopped, true);
    assert.equal(step.moving, false);
    assert.deepEqual(trapped.pos, settledPos, 'Settled walker must not jitter while waiting for next schedule');
  }

  // Next schedule slot clears stuckWaitingSlot and allows walking again
  clearWalkerRoute(trapped);
  assert.equal(trapped.stuckWaitingSlot, false);
  const nextPlanned = planWalkerRoute(trapped, sealedMap, [30, 100], { floorScale: 1 });
  assert.equal(nextPlanned.reachable, true);
  assert.ok(trapped.route.length >= 1);
}

// Direct rescueStuckWalker road-backtrack test when pinned off-road near a tree/building corner
{
  const pinned = {
    pos: { x: 390, y: 318 },
    vel: { x: 0, y: 0 },
    facing: 'down',
    walkDistance: 0,
    stall: 0.6,
    rescueAttempts: 1, // Force attempt 2 (road-backtrack)
    route: [[420, 330], [455, 360]],
    routeGoal: null
  };
  const rescueRes = rescueStuckWalker(pinned, islandMap, [455, 360], { floorScale: 1 });
  assert.equal(rescueRes.rescued, true);
  assert.equal(rescueRes.strategy, 'road-backtrack');
  assert.equal(isRouteClear(islandMap, [pinned.pos.x, pinned.pos.y], pinned.route), true);
}

// Player-invited companion follow step planning (#150) across island, park & beach + safe return to schedule
{
  const parkWorld = JSON.parse(fs.readFileSync(new URL('../assets/interiors/park.json', import.meta.url), 'utf8'));
  const beachWorld = JSON.parse(fs.readFileSync(new URL('../assets/interiors/beach.json', import.meta.url), 'utf8'));
  for (const [label, world, followerPt, playerPt, scale] of [
    ['island plaza', islandMap, [431, 368], [492, 306], 1],
    ['park track', parkWorld, [443, 210], [443, 140], 1.5],
    ['beach shore', beachWorld, [450, 175], [143, 189], 1.5]
  ]) {
    for (const facing of ['up', 'down', 'left', 'right']) {
      const followPlan = planPlayerFollowStep(world, followerPt, playerPt, { floorScale: scale, facing });
      assert.ok(followPlan && followPlan.route.length >= 1, `${label} (${facing}) must produce walkable follow route`);
      assert.ok(walkable(world, ...followPlan.target), `${label} follow target must stay walkable`);
      assert.equal(isRouteClear(world, followerPt, followPlan.route), true, `${label} follow route must stay collision-free`);
    }
    const w = { pos: { x: playerPt[0], y: playerPt[1] }, vel: { x: 0, y: 0 }, route: [], routeGoal: null };
    const returnPlan = planWalkerRoute(w, world, world.spawn, { floorScale: scale });
    assert.equal(returnPlan.reachable, true, `${label} must plan route back to regular schedule after stroll`);
  }
  assert.equal(planPlayerFollowStep(islandMap, [10, 10], [450, 365]), null, 'non-walkable follower returns null safely');
  assert.equal(planPlayerFollowStep(null, [450, 365], [460, 365]), null, 'missing world returns null safely');
}

console.log('Movement, collision, gait, planted feet, path cache, route reuse, companion stroll, player follow stroll, camera follow, road pathfinding, and stuck recovery passed.');
