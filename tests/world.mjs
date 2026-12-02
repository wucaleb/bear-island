import assert from 'node:assert/strict';
import fs from 'node:fs';
import {walkable} from '../src/collision.mjs';

const read = path => JSON.parse(fs.readFileSync(new URL('../assets/' + path,import.meta.url),'utf8'));
const map = read('maps/island.json');
const rooms = read('interiors/rooms.json').map(id => read('interiors/' + id + '.json'));
const locations = read('buildings/locations.json');
const scenery = read('scenery/island.json');
const route = scenery.marathon;
const residents = read('characters/residents.json');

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
assert.equal(rooms.filter(room => room.kind !== 'outdoor').length,13);
assert.deepEqual(rooms.filter(room => room.kind === 'outdoor').map(room => room.id).sort(),['beach','park']);
assert.deepEqual(topLevelRooms.map(room => room.id).sort(),enterablePlaces.map(place => place.room).sort());
assert.deepEqual(residents.map(r => r.id).sort(),['bear-01','bear-02','bear-03','bear-04']);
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
  const sprite = read(resident.sprite.slice('assets/'.length));
  assert.ok(fs.existsSync(new URL('../'+sprite.image,import.meta.url)),resident.id+' shared pose art');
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
assert.equal(walkable(map,430,239),false);
assert.equal(walkable(map,430,531),true);
assert.equal(walkable(map,430,550),false);
console.log(rooms.length+' connected areas, both outdoor grounds, '+residents.length+' activity paths, building/pier collision and '+(route.length-1)+' marathon sections passed.');
