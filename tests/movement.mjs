import assert from 'node:assert/strict';
import {moveOnFoot,faceAlong,gaitFrame,seatMotion} from '../src/movement.mjs';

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
console.log('Movement, collision, gait, planted feet, and seat weight transfer passed.');
