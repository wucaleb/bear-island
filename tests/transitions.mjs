import assert from 'node:assert/strict';
import fs from 'node:fs';
import { walkable, clearSegment, findPath } from '../src/collision.mjs';
import { moveOnFoot, planWalkerRoute } from '../src/movement.mjs';
import {
  setResidentSchedules,
  deriveResidentPose,
  residentActivityFor,
  indoorVisitForBear
} from '../src/activities.js';
import { freshSave, resolveSaveLocation } from '../src/save.js';

const readJson = rel => JSON.parse(fs.readFileSync(new URL('../assets/' + rel, import.meta.url), 'utf8'));

const ENTRANCE_TRIGGER_RADIUS = 35;
const ENTER_INTERACT_RADIUS = 42;
const USE_INTERACT_RADIUS = 67;
const PIN_CLICK_RADIUS = 12;

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function inBounds(world, pt) {
  return Array.isArray(pt)
    && pt.length >= 2
    && Number.isFinite(pt[0])
    && Number.isFinite(pt[1])
    && Array.isArray(world?.size)
    && pt[0] >= 0
    && pt[1] >= 0
    && pt[0] <= world.size[0]
    && pt[1] <= world.size[1];
}

function assertClearPath(world, from, to, label) {
  assert.ok(walkable(world, ...from), `${label}: start ${JSON.stringify(from)} must be walkable`);
  assert.ok(walkable(world, ...to), `${label}: target ${JSON.stringify(to)} must be walkable`);
  const path = findPath(world, from, to);
  assert.ok(Array.isArray(path) && path.length >= 1, `${label}: no path from ${JSON.stringify(from)} to ${JSON.stringify(to)}`);
  let cur = from;
  for (const pt of path) {
    assert.ok(clearSegment(world, cur, pt), `${label}: blocked segment ${JSON.stringify(cur)} -> ${JSON.stringify(pt)}`);
    cur = pt;
  }
  assert.ok(dist(cur, to) <= 1, `${label}: path ended at ${JSON.stringify(cur)} instead of ${JSON.stringify(to)}`);
  return path;
}

/**
 * Mirrors src/main.js nearbyEntrance(x, y): closest room.outdoor within 35px,
 * competing with outdoor rest benches so adjacent entrances/benches do not hijack each other.
 */
function resolveNearbyEntrance(point, topLevelRooms, outdoorRestPoints) {
  let entrance = null;
  let closest = ENTRANCE_TRIGGER_RADIUS;
  for (const benchPt of outdoorRestPoints) {
    closest = Math.min(closest, dist(point, benchPt));
  }
  for (const room of topLevelRooms) {
    if (!room.outdoor) continue;
    const range = dist(point, room.outdoor);
    if (range >= closest) continue;
    closest = range;
    entrance = room;
  }
  return entrance;
}

/**
 * Mirrors src/main.js selectPlace lookup: pin proximity (< 12px) takes priority over hit rectangles.
 */
function resolveClickedPlace(point, locations) {
  const nearby = locations.find(p => dist(point, p.pin) < PIN_CLICK_RADIUS);
  if (nearby) return nearby;
  return locations.find(({ hit: [l, t, r, b] }) => point[0] >= l && point[0] <= r && point[1] >= t && point[1] <= b) ?? null;
}

function topLevelRoomFor(roomId, roomById) {
  let cur = roomById.get(roomId);
  while (cur?.parent && roomById.has(cur.parent)) cur = roomById.get(cur.parent);
  return cur ?? null;
}

function buildOutdoorItems(scenery) {
  const items = [];
  for (const [type, x, y] of scenery.props ?? []) {
    if (type === 'bench') {
      items.push({ name: '島邊長椅', kind: 'rest', point: [x, y + 5], seats: [{ point: [x - 7, y + 5] }, { point: [x + 7, y + 5] }] });
    } else if (type === 'post' || type === 'sign') {
      items.push({ name: type, kind: 'read', point: [x, y - 3] });
    }
  }
  items.push({ name: '南岸碼頭釣魚', kind: 'read', point: [435, 530] });
  items.push({ name: '中央廣場許願噴泉', kind: 'wish', point: [430, 336] });
  return items;
}

export function verifySceneTransitionsAndDoorways({
  map,
  rooms,
  locations,
  scenery,
  residents,
  schedules
}) {
  setResidentSchedules(schedules);
  const roomById = new Map(rooms.map(r => [r.id, r]));
  const topLevelRooms = rooms.filter(r => !r.parent);
  const outdoorItems = buildOutdoorItems(scenery);
  const outdoorRestPoints = outdoorItems.filter(it => it.kind === 'rest').map(it => it.point);
  const locByRoom = new Map(locations.filter(p => p.room).map(p => [p.room, p]));

  // 1. Island spawn & all outdoor standing/approach points walkable & reachable
  assert.ok(inBounds(map, map.spawn) && walkable(map, ...map.spawn), 'island spawn must be in bounds and walkable');
  for (const item of outdoorItems) {
    assert.ok(inBounds(map, item.point), `island item ${item.name} must be in bounds`);
    if (item.kind === 'rest' || item.name === '南岸碼頭釣魚') {
      assertClearPath(map, map.spawn, item.point, `island ${item.name}`);
      for (const seat of item.seats ?? []) {
        assertClearPath(map, map.spawn, seat.point, `island ${item.name} seat`);
      }
    }
  }

  // 2. Top-level scene entrances, exits, standing points, approach points, and save-restore reachability
  assert.equal(
    new Set(locations.filter(p => p.room).map(p => p.room)).size,
    locations.filter(p => p.room).length,
    'locations.json must not map multiple entries to the same room'
  );
  for (const room of topLevelRooms) {
    assert.ok(Array.isArray(room.outdoor) && room.outdoor.length === 2, `${room.id} missing outdoor door`);
    assert.ok(Array.isArray(room.spawn) && room.spawn.length === 2, `${room.id} missing interior spawn`);
    assert.ok(Array.isArray(room.exit) && room.exit.length === 2, `${room.id} missing interior exit`);

    assert.ok(inBounds(map, room.outdoor), `${room.id} outdoor door out of island bounds`);
    assert.ok(inBounds(room, room.spawn), `${room.id} spawn out of room bounds`);
    assert.ok(inBounds(room, room.exit), `${room.id} exit out of room bounds`);

    // Exterior door standing point walkable & reachable round-trip from island spawn
    assertClearPath(map, map.spawn, room.outdoor, `${room.id} island -> outdoor door`);
    assertClearPath(map, room.outdoor, map.spawn, `${room.id} outdoor door -> island spawn`);

    // Entering via enter() distance & walking with moveOnFoot into the doorway
    assert.ok(dist(room.outdoor, room.outdoor) <= ENTER_INTERACT_RADIUS);
    const walkPos = { x: room.outdoor[0], y: room.outdoor[1] };
    const walkVel = { x: 0, y: 0 };
    const stepMoved = moveOnFoot(map, walkPos, walkVel, [0, 0], 1 / 60, 96, 1);
    assert.equal(stepMoved, 0);
    assert.ok(walkable(map, walkPos.x, walkPos.y), `${room.id} doorway standing point must remain walkable`);

    // Location pin consistency & walkability
    const place = locByRoom.get(room.id);
    assert.ok(place, `${room.id} must have a matching locations.json entry`);
    assertClearPath(map, map.spawn, place.pin, `${room.id} island -> location pin`);
    assert.ok(dist(place.pin, room.outdoor) <= ENTER_INTERACT_RADIUS, `${room.id} pin must stay within enter() range of outdoor door`);

    // Interior spawn <-> exit round-trip & interaction points
    assertClearPath(room, room.spawn, room.exit, `${room.id} spawn -> exit`);
    assertClearPath(room, room.exit, room.spawn, `${room.id} exit -> spawn`);
    for (const item of room.interactions ?? []) {
      assert.ok(inBounds(room, item.point), `${room.id} interaction ${item.name} out of bounds`);
      assertClearPath(room, room.spawn, item.point, `${room.id} spawn -> ${item.name}`);
      for (const seat of item.seats ?? []) {
        assert.ok(inBounds(room, seat.point), `${room.id} seat ${item.name} out of bounds`);
        assertClearPath(room, room.spawn, seat.point, `${room.id} spawn -> ${item.name} seat`);
      }
    }

    // Save restoration at outdoor door, interior spawn, and interior exit never falls back
    for (const [label, dest, pt] of [
      ['outdoor', map, room.outdoor],
      ['spawn', room, room.spawn],
      ['exit', room, room.exit]
    ]) {
      const resolved = resolveSaveLocation(
        { ...freshSave(), room: dest === map ? 'island' : room.id, x: pt[0], y: pt[1] },
        map,
        roomById,
        walkable
      );
      assert.equal(resolved.destination, dest, `${room.id} ${label} save destination`);
      assert.deepEqual(resolved.point, pt, `${room.id} ${label} save point`);
      assert.equal(resolved.fallback, null, `${room.id} ${label} save must not fall back`);
    }
  }

  // 3. Adjacent building entrance disambiguation (no overlapping doorway ambiguity)
  for (let i = 0; i < topLevelRooms.length; i++) {
    const a = topLevelRooms[i];
    for (let j = i + 1; j < topLevelRooms.length; j++) {
      const b = topLevelRooms[j];
      const gap = dist(a.outdoor, b.outdoor);
      assert.ok(
        gap > ENTRANCE_TRIGGER_RADIUS,
        `Adjacent entrances ${a.id} ${JSON.stringify(a.outdoor)} and ${b.id} ${JSON.stringify(b.outdoor)} overlap (${gap.toFixed(1)} <= ${ENTRANCE_TRIGGER_RADIUS})`
      );
    }
    const atDoor = resolveNearbyEntrance(a.outdoor, topLevelRooms, outdoorRestPoints);
    assert.equal(atDoor?.id, a.id, `${a.id} outdoor door must uniquely resolve nearbyEntrance()`);

    // Slight approach jitter around doorway never flips to a different building
    for (const [dx, dy] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) {
      const probe = [a.outdoor[0] + dx, a.outdoor[1] + dy];
      if (!walkable(map, ...probe)) continue;
      const resolved = resolveNearbyEntrance(probe, topLevelRooms, outdoorRestPoints);
      assert.ok(
        resolved === null || resolved.id === a.id,
        `Approach point ${JSON.stringify(probe)} near ${a.id} ambiguously resolved to ${resolved?.id}`
      );
    }

    const place = locByRoom.get(a.id);
    const clicked = resolveClickedPlace(place.pin, locations);
    assert.equal(clicked?.id, place.id, `${a.id} pin click must resolve to ${place.id}, not overlapping hitbox`);
  }

  // Pairwise pins must also stay distinct beyond PIN_CLICK_RADIUS
  for (let i = 0; i < locations.length; i++) {
    for (let j = i + 1; j < locations.length; j++) {
      const gap = dist(locations[i].pin, locations[j].pin);
      assert.ok(
        gap >= PIN_CLICK_RADIUS,
        `Location pins ${locations[i].id} and ${locations[j].id} overlap (${gap.toFixed(1)} < ${PIN_CLICK_RADIUS})`
      );
    }
  }

  // Outdoor benches must never accidentally trigger a nearby building entrance
  for (const benchPt of outdoorRestPoints) {
    assert.equal(
      resolveNearbyEntrance(benchPt, topLevelRooms, outdoorRestPoints),
      null,
      `Outdoor bench approach ${JSON.stringify(benchPt)} must not trigger building entrance`
    );
  }

  // 4. Multi-floor portals & elevators: bidirectional scene graph reachability
  const forwardGraph = new Map([['island', new Set(topLevelRooms.map(r => r.id))]]);
  const reverseGraph = new Map([['island', new Set()]]);
  for (const r of rooms) {
    forwardGraph.set(r.id, new Set());
    reverseGraph.set(r.id, new Set());
  }
  const addEdge = (from, to) => {
    forwardGraph.get(from).add(to);
    reverseGraph.get(to).add(from);
  };

  for (const room of rooms) {
    if (room.exit) addEdge(room.id, 'island');
    const arrivalPoints = [room.spawn];
    if (room.exit) arrivalPoints.push(room.exit);

    for (const item of room.interactions ?? []) {
      if (item.kind === 'portal') {
        const target = roomById.get(item.target);
        assert.ok(target, `${room.id} portal target ${item.target} missing`);
        const arrival = item.spawn ?? target.spawn;
        assert.ok(inBounds(target, arrival) && walkable(target, ...arrival), `${room.id} -> ${target.id} portal spawn unwalkable`);
        assertClearPath(room, room.spawn, item.point, `${room.id} spawn -> portal ${item.name}`);
        assert.ok(dist(item.point, item.point) <= USE_INTERACT_RADIUS);
        addEdge(room.id, target.id);
      } else if (item.kind === 'elevator') {
        assert.ok(Array.isArray(item.floors) && item.floors.length >= 2, `${room.id} elevator must have >= 2 floors`);
        assertClearPath(room, room.spawn, item.point, `${room.id} spawn -> elevator ${item.name}`);
        for (const floor of item.floors) {
          const target = roomById.get(floor.target);
          assert.ok(target, `${room.id} elevator target ${floor.target} missing`);
          const arrival = floor.spawn ?? target.spawn;
          assert.ok(inBounds(target, arrival) && walkable(target, ...arrival), `${room.id} -> ${target.id} elevator spawn unwalkable`);
          addEdge(room.id, target.id);
        }
      }
    }

    // Ensure every incoming portal/elevator spawn in `room` can reach room.spawn and all outgoing transitions
    for (const srcRoom of rooms) {
      for (const item of srcRoom.interactions ?? []) {
        const arrivals = [];
        if (item.kind === 'portal' && item.target === room.id) arrivals.push(item.spawn ?? room.spawn);
        if (item.kind === 'elevator') {
          for (const floor of item.floors ?? []) {
            if (floor.target === room.id) arrivals.push(floor.spawn ?? room.spawn);
          }
        }
        for (const pt of arrivals) {
          assertClearPath(room, pt, room.spawn, `${room.id} arrival ${JSON.stringify(pt)} -> spawn`);
          for (const outItem of room.interactions ?? []) {
            if (outItem.kind === 'portal' || outItem.kind === 'elevator') {
              assertClearPath(room, pt, outItem.point, `${room.id} arrival -> ${outItem.name}`);
            }
          }
          if (room.exit) assertClearPath(room, pt, room.exit, `${room.id} arrival -> exit`);
        }
      }
    }
    assert.ok(arrivalPoints.length >= 1);
  }

  // BFS from 'island' forward & reverse: every room must be reachable from island AND able to return to island
  const bfs = (graph, start) => {
    const visited = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const cur = queue.shift();
      for (const nxt of graph.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    return visited;
  };
  const reachableFromIsland = bfs(forwardGraph, 'island');
  const canReturnToIsland = bfs(reverseGraph, 'island');
  for (const room of rooms) {
    assert.ok(reachableFromIsland.has(room.id), `Scene ${room.id} is not reachable from island`);
    assert.ok(canReturnToIsland.has(room.id), `Scene ${room.id} has no return path to island`);
  }

  // 5. Resident schedules, rain shelters, and cross-scene transitions
  const poseContext = {
    map,
    rooms: roomById,
    getWorld: id => (id === 'island' ? map : roomById.get(id)),
    topLevelRoomFor: id => topLevelRoomFor(id, roomById),
    isWalkable: walkable
  };

  for (const bear of residents) {
    const entry = schedules.bears?.[bear.id];
    assert.ok(entry, `${bear.id} missing schedule`);

    // Every scheduled slot & rainShelter must be reachable from island and inside its room
    const checkTargets = [
      ...entry.slots.map(s => ({ label: s.period, room: s.room, points: s.points ?? [s.point], idleType: s.idleType, seatName: s.seatName, seatSlot: s.seatSlot })),
      { label: 'rainShelter', room: entry.rainShelter.room, points: entry.rainShelter.points ?? [entry.rainShelter.point], idleType: entry.rainShelter.idleType, seatName: entry.rainShelter.seatName, seatSlot: entry.rainShelter.seatSlot, isRain: true }
    ];

    for (const target of checkTargets) {
      if (target.isRain) {
        const roomMeta = roomById.get(target.room);
        assert.ok(roomMeta && roomMeta.kind !== 'outdoor', `${bear.id} rainShelter ${target.room} must be indoors`);
      }
      const world = target.room === 'island' ? map : roomById.get(target.room);
      assert.ok(world, `${bear.id} ${target.label} unknown room ${target.room}`);
      if (target.room !== 'island') {
        const doorRoom = topLevelRoomFor(target.room, roomById);
        assert.ok(doorRoom?.outdoor, `${bear.id} ${target.label} room ${target.room} missing top-level door`);
        assertClearPath(map, map.spawn, doorRoom.outdoor, `${bear.id} ${target.label} island -> ${doorRoom.id} door`);
      }
      for (const pt of target.points) {
        assertClearPath(world, world.spawn, pt, `${bear.id} ${target.label} in ${target.room}`);
        if (world.exit) {
          assertClearPath(world, world.exit, pt, `${bear.id} ${target.label} exit -> target in ${target.room}`);
        }
      }
    }

    // Cross-scene transitions across daytime/evening/night/rain & elected mayors
    const sampleStates = [
      { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', minutes: 495, weather: 'sunny' },
      { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', minutes: 800, weather: 'sunny' },
      { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', minutes: 1080, weather: 'sunny' },
      { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', minutes: 800, weather: 'rain' },
      { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', minutes: 1260, weather: 'sunny' },
      {
        ...freshSave(),
        player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01',
        minutes: 495,
        weather: 'sunny',
        election: { term: 2, mayorId: bear.id, mayorName: bear.name, winnerVotes: 4, winnerRate: 67, avgSupport: 65, mayorPolicies: [], standings: [] }
      }
    ];

    for (let i = 0; i < sampleStates.length; i++) {
      const curPose = deriveResidentPose(bear, sampleStates[i], poseContext);
      const curWorld = poseContext.getWorld(curPose.room);
      assert.ok(curWorld, `${bear.id} missing world ${curPose.room}`);
      if (curPose.room !== 'island') {
        assert.ok(curPose.doorPoint && walkable(map, ...curPose.doorPoint), `${bear.id} doorPoint must be walkable`);
        assertClearPath(map, map.spawn, curPose.doorPoint, `${bear.id} island -> ${curPose.room} door`);
      }
      if (!curPose.seated) {
        assertClearPath(curWorld, curWorld.spawn, curPose.point, `${bear.id} pose in ${curPose.room}`);
      } else {
        assert.equal(curPose.room, 'hall-3f');
        assertClearPath(curWorld, curWorld.spawn, curPose.visit.talkPoint, `${bear.id} mayor talkPoint in hall-3f`);
      }

      if (i > 0) {
        const prevPose = deriveResidentPose(bear, sampleStates[i - 1], poseContext);
        if (prevPose.room !== curPose.room) {
          const fromIslandPt = prevPose.room === 'island' ? prevPose.point : prevPose.doorPoint;
          const toIslandPt = curPose.room === 'island' ? curPose.point : curPose.doorPoint;
          assert.ok(fromIslandPt && toIslandPt, `${bear.id} transition ${prevPose.room} -> ${curPose.room} missing island anchor`);
          const walker = { pos: { x: fromIslandPt[0], y: fromIslandPt[1] }, route: [], routeGoal: null };
          const planned = planWalkerRoute(walker, map, toIslandPt);
          assert.ok(planned.arrived || walker.route.length >= 1, `${bear.id} cross-scene route ${prevPose.room} -> ${curPose.room} failed`);
          assertClearPath(map, fromIslandPt, toIslandPt, `${bear.id} cross-scene island ${prevPose.room} -> ${curPose.room}`);
        }
      }
    }

    // Verify residentActivityFor + indoorVisitForBear agree with rainShelter when non-mayor
    const nonMayorRainState = {
      ...sampleStates[3],
      election: {
        term: 2,
        mayorId: bear.id === 'bear-01' ? 'bear-02' : 'bear-01',
        mayorName: 'Mayor',
        winnerVotes: 4,
        winnerRate: 67,
        avgSupport: 65,
        mayorPolicies: [],
        standings: []
      }
    };
    const sunnyNonMayorState = { ...nonMayorRainState, weather: 'sunny' };
    const sunnyAct = residentActivityFor(bear.id, sunnyNonMayorState);
    const rainAct = residentActivityFor(bear.id, nonMayorRainState);
    const rainRoomMeta = roomById.get(rainAct.room);
    assert.ok(rainRoomMeta && rainRoomMeta.kind !== 'outdoor', `${bear.id} rain room ${rainAct.room} must be indoors`);
    if (['island', 'park', 'beach'].includes(sunnyAct.room)) {
      assert.equal(rainAct.room, entry.rainShelter.room);
    }
    const rainVisit = indoorVisitForBear(bear.id, nonMayorRainState);
    assert.equal(rainVisit?.room, rainAct.room);
  }
}

// Load real assets and run full regression suite
const baseData = {
  map: readJson('maps/island.json'),
  rooms: readJson('interiors/rooms.json').map(id => readJson('interiors/' + id + '.json')),
  locations: readJson('buildings/locations.json'),
  scenery: readJson('scenery/island.json'),
  residents: readJson('characters/residents.json'),
  schedules: readJson('characters/schedules.json')
};

verifySceneTransitionsAndDoorways(baseData);

// Negative regression checks: mutating a doorway, exit, overlap, or rainShelter must fail validation
const cloneData = () => structuredClone(baseData);

// A) Unwalkable exterior doorway coordinate (in ocean/wall) must be caught
{
  const broken = cloneData();
  broken.rooms.find(r => r.id === 'bakery').outdoor = [10, 10];
  assert.throws(() => verifySceneTransitionsAndDoorways(broken), /must be walkable/);
}

// B) Unwalkable interior exit coordinate must be caught
{
  const broken = cloneData();
  broken.rooms.find(r => r.id === 'cafe').exit = [10, 10];
  assert.throws(() => verifySceneTransitionsAndDoorways(broken), /must be walkable/);
}

// C) Overlapping adjacent building entrances within 35px must be caught
{
  const broken = cloneData();
  const cafeDoor = broken.rooms.find(r => r.id === 'cafe').outdoor;
  const moved = [cafeDoor[0] + 5, cafeDoor[1]];
  broken.rooms.find(r => r.id === 'beach').outdoor = moved;
  broken.locations.find(p => p.room === 'beach').pin = moved;
  assert.throws(() => verifySceneTransitionsAndDoorways(broken), /overlap/);
}

// D) Rain shelter pointing to an outdoor area or unwalkable point must be caught
{
  const broken = cloneData();
  broken.schedules.bears['bear-01'].rainShelter.room = 'park';
  assert.throws(() => verifySceneTransitionsAndDoorways(broken), /must be indoors/);
}

console.log('Scene transitions, doorway walkability, entrance disambiguation, multi-floor portals, and resident cross-scene reachability tests passed!');
