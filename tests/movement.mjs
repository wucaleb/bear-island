import assert from 'node:assert/strict';
import {moveOnFoot,faceAlong,gaitFrame,seatMotion,planWalkerRoute} from '../src/movement.mjs';
import {findPath,invalidatePathCache,getPathCacheStats,resetPathCacheStats,walkable} from '../src/collision.mjs';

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

console.log('Movement, collision, gait, planted feet, path cache, and route reuse passed.');
