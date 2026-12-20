import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  residentActivityFor,
  residentLocationFor,
  indoorVisitForBear,
  residentDialogue,
  residentSchedule,
  validateScheduleSlots,
  matchScheduleSlot,
  normalizeScheduleMinutes,
  currentMayorId,
  BEAR_HOMES,
  deriveResidentPose,
  createResidentSyncManager,
  isMayorOfficeHours,
  mayorPetitionTimingFor,
  pickMayorPetition,
  evaluateMayorPetition,
  resolveMayorPetitionReturnPose,
  RESIDENT_IDLE_ACTIONS,
  BEAR_IDLE_PROFILES,
  deriveResidentIdleAction,
  evaluateResidentIdlePose,
  WHEREABOUTS_AREA_INFO,
  residentWhereaboutsFor,
  buildResidentWhereaboutsList
} from '../src/activities.js';
import { walkable, clearSegment, findPath } from '../src/collision.mjs';
import { freshSave } from '../src/save.js';

const readJson = rel => JSON.parse(fs.readFileSync(new URL('../assets/' + rel, import.meta.url), 'utf8'));

const residents = readJson('characters/residents.json');
const schedules = readJson('characters/schedules.json');
const map = readJson('maps/island.json');
const roomIds = readJson('interiors/rooms.json');
const rooms = Object.fromEntries(roomIds.map(id => [id, readJson('interiors/' + id + '.json')]));
const validRooms = new Set(roomIds);
const outdoorAreas = new Set(['island', 'park', 'beach']);

// 1. All 5 bears have valid schedules covering all 1440 minutes with no gaps and no overlaps
assert.equal(residents.length, 5, 'Expected 5 bears in residents.json');
for (const bear of residents) {
  const entry = schedules.bears?.[bear.id];
  assert.ok(entry, `${bear.id} must have a schedule entry in schedules.json`);
  const check = validateScheduleSlots(entry.slots, validRooms);
  assert.equal(check.valid, true, `${bear.id} schedule coverage invalid: ${check.errors.join('; ')}`);

  const periods = new Set(entry.slots.map(s => s.period));
  for (const requiredPeriod of ['morning', 'afternoon', 'evening', 'night']) {
    assert.ok(periods.has(requiredPeriod), `${bear.id} missing period ${requiredPeriod}`);
  }

  // Every slot has non-empty dialogue & walkable points/segments
  for (const slot of entry.slots) {
    assert.ok(typeof slot.activity === 'string' && slot.activity.trim().length > 0, `${bear.id} ${slot.period} activity missing`);
    assert.ok(typeof slot.dialogue === 'string' && slot.dialogue.trim().length > 0, `${bear.id} ${slot.period} dialogue missing`);
    const world = slot.room === 'island' ? map : rooms[slot.room];
    assert.ok(world, `${bear.id} ${slot.period} unknown room ${slot.room}`);
    const pts = slot.points ?? [slot.point];
    assert.ok(pts.length >= 1, `${bear.id} ${slot.period} must have at least one coordinate`);
    if (slot.point) {
      assert.equal(walkable(world, ...slot.point), true, `${bear.id} ${slot.period} point ${slot.point} not walkable in ${slot.room}`);
      assert.ok(findPath(world, world.spawn, slot.point).length >= 1, `${bear.id} ${slot.period} point unreachable from spawn in ${slot.room}`);
    }
    for (let i = 0; i < pts.length; i++) {
      assert.equal(walkable(world, ...pts[i]), true, `${bear.id} ${slot.period} point ${pts[i]} not walkable in ${slot.room}`);
      if (pts.length > 1) {
        assert.equal(
          clearSegment(world, pts[i], pts[(i + 1) % pts.length]),
          true,
          `${bear.id} ${slot.period} segment ${i} blocked in ${slot.room}`
        );
      }
    }
    const pathFromSpawn = findPath(world, world.spawn, pts[0]);
    assert.ok(pathFromSpawn.length >= 1, `${bear.id} ${slot.period} target unreachable from spawn in ${slot.room}`);

    if (slot.idleType === 'sit') {
      const seatItem = (world.interactions ?? []).find(it => it.kind === 'rest' && (!slot.seatName || it.name === slot.seatName) && (it.seat || it.seats?.length));
      assert.ok(seatItem, `${bear.id} ${slot.period} sit slot missing rest interaction in ${slot.room}`);
      const slotCount = seatItem.seats?.length ?? 1;
      assert.ok((slot.seatSlot ?? 0) < slotCount, `${bear.id} ${slot.period} seatSlot out of range`);
    }
    if (slot.idleType === 'sleep') {
      const bedItem = (world.interactions ?? []).find(it => it.kind === 'sleep' && it.bed && (!slot.bedName || it.name === slot.bedName));
      assert.ok(bedItem, `${bear.id} ${slot.period} sleep slot missing bed interaction in ${slot.room}`);
      assert.equal(walkable(world, ...bedItem.point), true, `${bear.id} ${slot.period} bed point not walkable in ${slot.room}`);
      assert.ok(bedItem.bed.overlays?.[bear.id], `${bear.id} missing sleep overlay in ${slot.room}`);
    }
  }

  // Rain shelter must be a valid walkable indoor room (all idle points & seats valid)
  assert.ok(entry.rainShelter, `${bear.id} missing rainShelter`);
  assert.equal(outdoorAreas.has(entry.rainShelter.room), false, `${bear.id} rainShelter must be indoors`);
  const shelterWorld = rooms[entry.rainShelter.room];
  assert.ok(shelterWorld && walkable(shelterWorld, ...entry.rainShelter.point), `${bear.id} rainShelter point not walkable`);
  assert.ok(findPath(shelterWorld, shelterWorld.spawn, entry.rainShelter.point).length >= 1, `${bear.id} rainShelter point unreachable from spawn`);
  const shelterPts = entry.rainShelter.points ?? [entry.rainShelter.point];
  for (let i = 0; i < shelterPts.length; i++) {
    assert.equal(walkable(shelterWorld, ...shelterPts[i]), true, `${bear.id} rainShelter point ${shelterPts[i]} not walkable`);
    if (shelterPts.length > 1) {
      assert.equal(clearSegment(shelterWorld, shelterPts[i], shelterPts[(i + 1) % shelterPts.length]), true, `${bear.id} rainShelter segment ${i} blocked`);
    }
  }
  if (entry.rainShelter.idleType === 'sit') {
    const seatItem = (shelterWorld.interactions ?? []).find(it => it.kind === 'rest' && (!entry.rainShelter.seatName || it.name === entry.rainShelter.seatName) && (it.seat || it.seats?.length));
    assert.ok(seatItem, `${bear.id} rainShelter sit missing rest interaction in ${entry.rainShelter.room}`);
  }
}

// 2. Deterministic schedule lookup for given minutes (sunny non-mayor state)
const nonMayorState = (minutes, weather = 'sunny') => ({
  ...freshSave(),
  player: 'bear-01',
  weather,
  minutes,
  // Elect bear-05 temporarily? No, bear-05 is also scheduled; use custom election test cases across bears.
  election: {
    term: 2,
    mayorId: 'bear-01',
    mayorName: '小濤',
    winnerVotes: 4,
    winnerRate: 67,
    avgSupport: 65,
    mayorPolicies: ['cafe'],
    standings: []
  }
});

// When bear-01 is mayor (daytime), bear-01 is in hall-3f; bear-02..bear-05 follow their time slots
assert.equal(residentLocationFor('bear-01', nonMayorState(495)), 'hall-3f');
assert.equal(residentLocationFor('bear-02', nonMayorState(495)), 'bakery');
assert.equal(residentLocationFor('bear-03', nonMayorState(495)), 'island');
assert.equal(residentLocationFor('bear-04', nonMayorState(495)), 'home-4');
assert.equal(residentLocationFor('bear-05', nonMayorState(495)), 'grocer');

// Afternoon (minutes: 800 = 13:20)
assert.equal(residentLocationFor('bear-02', nonMayorState(800)), 'island');
assert.equal(residentLocationFor('bear-03', nonMayorState(800)), 'home-3');
assert.equal(residentLocationFor('bear-04', nonMayorState(800)), 'cafe');
assert.equal(residentLocationFor('bear-05', nonMayorState(800)), 'island');

// Check bear-01 afternoon & evening when bear-02 is mayor
const mayorPangpangState = minutes => ({ ...freshSave(), player: 'bear-04', weather: 'sunny', minutes });
assert.equal(residentLocationFor('bear-01', mayorPangpangState(495)), 'island');
assert.equal(residentLocationFor('bear-01', mayorPangpangState(800)), 'park');
assert.equal(residentLocationFor('bear-01', mayorPangpangState(1080)), 'beach');
assert.equal(residentActivityFor('bear-01', mayorPangpangState(800)).period, 'afternoon');
assert.equal(residentActivityFor('bear-01', mayorPangpangState(1080)).period, 'evening');

// Evening (minutes: 1080 = 18:00)
assert.equal(residentLocationFor('bear-02', nonMayorState(1080)), 'harbor');
assert.equal(residentLocationFor('bear-03', nonMayorState(1080)), 'park');
assert.equal(residentLocationFor('bear-04', nonMayorState(1080)), 'island');
assert.equal(residentLocationFor('bear-05', nonMayorState(1080)), 'lighthouse');

// Determinism check: repeated lookups with identical inputs yield identical results
assert.deepEqual(residentActivityFor('bear-03', nonMayorState(1080)), residentActivityFor('bear-03', nonMayorState(1080)));

// 3. Rain override: all bears must stay indoors (never island, park, or beach)
for (const minutes of [360, 495, 800, 1080]) {
  for (const bear of residents) {
    const rainState = { ...nonMayorState(minutes, 'rain'), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01' };
    const loc = residentLocationFor(bear.id, rainState);
    assert.equal(outdoorAreas.has(loc), false, `Rain override failed: ${bear.id} at ${minutes} resolved to outdoor ${loc}`);
    assert.ok(validRooms.has(loc), `Rain override for ${bear.id} at ${minutes} must resolve to valid indoor room (got ${loc})`);
  }
}
// Specifically confirm bears whose sunny schedule is outdoor (island/park/beach) move indoors on rain
assert.equal(residentLocationFor('bear-01', mayorPangpangState(800)), 'park');
assert.equal(residentLocationFor('bear-01', { ...mayorPangpangState(800), weather: 'rain' }), 'cafe');
assert.equal(residentLocationFor('bear-03', nonMayorState(1080, 'sunny')), 'park');
assert.equal(residentLocationFor('bear-03', nonMayorState(1080, 'rain')), 'home-3');

// 4. Night override: every bear (including current mayor!) returns to their own home and sleeps at walkable bedside point
for (const nightMin of [0, 180, 329, 1200, 1260, 1439]) {
  for (const bear of residents) {
    const sunnyNight = { ...freshSave(), minutes: nightMin, weather: 'sunny' };
    const rainNight = { ...freshSave(), minutes: nightMin, weather: 'rain' };
    const homeRoom = rooms[bear.home];
    const bedItem = (homeRoom.interactions ?? []).find(it => it.kind === 'sleep' && it.bed);
    assert.ok(bedItem, `${bear.home} must have a bed interaction`);
    for (const st of [sunnyNight, rainNight]) {
      const act = residentActivityFor(bear.id, st);
      assert.equal(act.room, bear.home, `${bear.id} should be home at night (${nightMin})`);
      assert.equal(act.idleType, 'sleep', `${bear.id} night idleType must be sleep (${nightMin})`);
      assert.deepEqual(act.point, bedItem.point, `${bear.id} night point must be bedside walkable point`);
      assert.equal(walkable(homeRoom, ...act.point), true, `${bear.id} night bedside point must be walkable`);
      const visit = indoorVisitForBear(bear.id, st);
      assert.equal(visit?.idleType, 'sleep');
      assert.deepEqual(visit?.point, bedItem.point);
    }
    assert.equal(BEAR_HOMES[bear.id], bear.home);
  }
}

// 4b. Indoor idle phase determinism & gentle indoor pacing
const sitCycleCases = [
  ['bear-04', 330, 720, 'home-4', '高背閱讀椅'],
  ['bear-04', 720, 1020, 'cafe', '海窗座位'],
  ['bear-02', 1020, 1200, 'harbor', '候船長椅']
];
for (const [bearId, start, end, expectedRoom, expectedSeat] of sitCycleCases) {
  const seenTypes = new Set();
  for (let m = start; m < end; m += 10) {
    const st = { ...nonMayorState(m, 'sunny'), player: 'bear-05' };
    const act1 = residentActivityFor(bearId, st);
    const act2 = residentActivityFor(bearId, { ...st });
    assert.deepEqual(act1, act2, `${bearId} at ${m} must be deterministic across clients`);
    assert.equal(act1.room, expectedRoom);
    seenTypes.add(act1.idleType);
    if (act1.idleType === 'sit') {
      assert.equal(act1.seatName, expectedSeat);
      assert.equal(walkable(rooms[expectedRoom], ...act1.point), true);
    } else if (act1.idleType === 'walk') {
      assert.ok(Array.isArray(act1.points) && act1.points.length >= 2);
      assert.equal(walkable(rooms[expectedRoom], ...act1.point), true);
    }
  }
  assert.ok(seenTypes.has('sit') && seenTypes.has('walk'), `${bearId} in ${expectedRoom} should alternate between sitting and walking`);
}

// Indoor pacing is gentler (slower speed, longer pause) than outdoor pacing
const outdoorTiming = residentSchedule({ minutes: 495, weather: 'sunny' }, false);
const indoorTiming = residentSchedule({ minutes: 495, weather: 'sunny' }, true);
assert.ok(indoorTiming.speed < outdoorTiming.speed, 'Indoor speed should be slower than outdoor speed');
assert.ok(indoorTiming.pauseSeconds > outdoorTiming.pauseSeconds, 'Indoor pause should be longer than outdoor pause');

// 5. Mayor office-hours (08:00-17:00) vs off-duty schedule, rain, night, and dialogue priority
for (const officeMin of [480, 495, 800, 1019]) {
  const actMayor1 = residentActivityFor('bear-01', nonMayorState(officeMin));
  assert.equal(actMayor1.room, 'hall-3f', `Elected mayor bear-01 should be in hall-3f at ${officeMin}`);
  assert.equal(actMayor1.source, 'mayor');
  assert.equal(actMayor1.seated, true);
  assert.equal(residentLocationFor('bear-02', mayorPangpangState(officeMin)), 'hall-3f');
}

// Before 08:00 (05:30-07:59) and evening (17:00-19:59): mayor follows own schedule or rain shelter
assert.equal(residentLocationFor('bear-01', nonMayorState(479, 'sunny')), 'island');
assert.equal(residentLocationFor('bear-01', nonMayorState(479, 'rain')), 'cafe');
assert.equal(residentLocationFor('bear-02', mayorPangpangState(479)), 'bakery');

for (const eveningMin of [1020, 1080, 1199]) {
  const electedEvening = residentActivityFor('bear-01', nonMayorState(eveningMin, 'sunny'));
  assert.equal(electedEvening.room, 'beach', `Elected mayor bear-01 should follow evening schedule at ${eveningMin}`);
  assert.equal(electedEvening.source, 'schedule');
  assert.equal(residentLocationFor('bear-01', nonMayorState(eveningMin, 'rain')), 'cafe');
  assert.equal(residentLocationFor('bear-02', mayorPangpangState(eveningMin)), 'harbor');
}
assert.equal(residentLocationFor('bear-02', { ...mayorPangpangState(1080), weather: 'rain' }), 'harbor');

// Night (20:00-05:30): mayor returns home
for (const nightMin of [0, 329, 1200, 1260]) {
  assert.equal(residentLocationFor('bear-01', nonMayorState(nightMin)), 'home-2');
  assert.equal(residentLocationFor('bear-02', mayorPangpangState(nightMin)), 'home');
}

// Non-mayor residents remain unaffected across office/off-duty boundaries
assert.equal(residentLocationFor('bear-03', mayorPangpangState(479)), 'island');
assert.equal(residentLocationFor('bear-03', mayorPangpangState(800)), 'home-3');
assert.equal(residentLocationFor('bear-03', mayorPangpangState(1080)), 'park');
assert.equal(residentLocationFor('bear-04', nonMayorState(1080)), 'island');

// 6. Dialogue integration: schedule activity line appears, mayor [0] & weather lines preserved
for (const bear of residents) {
  const st = { ...nonMayorState(800, 'sunny'), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01' };
  const lines = residentDialogue(bear, st);
  const act = residentActivityFor(bear.id, st);
  if (act.source !== 'mayor' && act.dialogue) {
    assert.ok(lines.includes(act.dialogue), `${bear.id} dialogue should include current activity line`);
  }
}
const defaultMayorEveningLines = residentDialogue(
  residents.find(r => r.id === 'bear-02'),
  { ...freshSave(), player: 'bear-01', minutes: 1080, weather: 'sunny' }
);
assert.match(defaultMayorEveningLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved in evening');
assert.ok(
  defaultMayorEveningLines.includes(residentActivityFor('bear-02', { ...freshSave(), minutes: 1080, weather: 'sunny' }).dialogue),
  'Mayor evening dialogue includes evening activity line'
);
const electedMayorEveningLines = residentDialogue(
  residents.find(r => r.id === 'bear-01'),
  { ...nonMayorState(1080, 'rain'), player: 'bear-04' }
);
assert.match(electedMayorEveningLines[0], /第 2 屆小熊島長 小濤/, 'Elected mayor [0] priority preserved outside office hours');
const defaultMayorNightLines = residentDialogue(
  residents.find(r => r.id === 'bear-02'),
  { ...freshSave(), player: 'bear-01', minutes: 1260, weather: 'sunny' }
);
assert.match(defaultMayorNightLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved at night');

// 7. Missing / malformed / corrupt schedule data falls back safely without throwing
const brokenSchedules = [
  null,
  undefined,
  {},
  { bears: null },
  { bears: { 'bear-01': { slots: [] } } },
  { bears: { 'bear-01': { slots: [{ period: 'bad', start: -5, end: 9999, room: '', point: null }] } } },
  { bears: { 'bear-01': { rainShelter: { room: 'island', point: [1, 2] }, slots: 'not-an-array' } } }
];
for (const bad of brokenSchedules) {
  assert.doesNotThrow(() => {
    for (const m of [NaN, -100, 495, 800, 1260, Infinity]) {
      const st = { ...freshSave(), minutes: m, weather: 'sunny' };
      const loc = residentLocationFor('bear-01', st, bad);
      assert.ok(typeof loc === 'string' && loc.length > 0);
      const visit = indoorVisitForBear('bear-01', st, bad);
      assert.ok(visit === null || typeof visit.room === 'string');
      const rainLoc = residentLocationFor('bear-01', { ...st, weather: 'rain' }, bad);
      assert.equal(outdoorAreas.has(rainLoc), false, 'Fallback rain location must still be indoors');
    }
  });
}
assert.equal(residentLocationFor('__proto__', freshSave()), 'island');
assert.equal(currentMayorId(null), 'bear-02');
assert.equal(normalizeScheduleMinutes(NaN), 495);
assert.equal(matchScheduleSlot([], 495), null);

// Check validateScheduleSlots detects gaps and overlaps
assert.equal(validateScheduleSlots([
  { period: 'morning', start: 330, end: 720, room: 'island', point: [450, 360], activity: 'a' },
  { period: 'afternoon', start: 700, end: 1020, room: 'island', point: [450, 360], activity: 'b' },
  { period: 'evening', start: 1020, end: 1200, room: 'island', point: [450, 360], activity: 'c' },
  { period: 'night', start: 1200, end: 330, room: 'home-2', point: [360, 225], activity: 'd' }
]).valid, false, 'Overlapping schedule must fail validation');

assert.equal(validateScheduleSlots([
  { period: 'morning', start: 400, end: 720, room: 'island', point: [450, 360], activity: 'a' },
  { period: 'afternoon', start: 720, end: 1020, room: 'island', point: [450, 360], activity: 'b' },
  { period: 'evening', start: 1020, end: 1200, room: 'island', point: [450, 360], activity: 'c' },
  { period: 'night', start: 1200, end: 330, room: 'home-2', point: [360, 225], activity: 'd' }
]).valid, false, 'Schedule with gap must fail validation');

assert.equal(validateScheduleSlots([
  { period: 'morning', start: 330, end: 720, room: 'bakery', idleType: 'bad-type', point: [280, 248], activity: 'a' },
  { period: 'afternoon', start: 720, end: 1020, room: 'island', point: [450, 360], activity: 'b' },
  { period: 'evening', start: 1020, end: 1200, room: 'island', point: [450, 360], activity: 'c' },
  { period: 'night', start: 1200, end: 330, room: 'home-2', point: [715, 197], activity: 'd' }
]).valid, false, 'Invalid idleType must fail validation');

// Single-point fallback without idleType or points works cleanly without throwing
const singlePointFallback = {
  bears: {
    'bear-02': {
      slots: [
        { period: 'morning', start: 330, end: 720, room: 'bakery', point: [280, 248], activity: 'a' },
        { period: 'afternoon', start: 720, end: 1020, room: 'island', point: [476, 359], activity: 'b' },
        { period: 'evening', start: 1020, end: 1200, room: 'harbor', point: [270, 232], activity: 'c' },
        { period: 'night', start: 1200, end: 330, room: 'home', point: [196, 182], activity: 'd' }
      ]
    }
  }
};
const fallbackAct = residentActivityFor('bear-02', { ...nonMayorState(495, 'sunny'), player: 'bear-01' }, singlePointFallback);
assert.equal(fallbackAct.room, 'bakery');
assert.equal(fallbackAct.idleType, 'walk');
assert.deepEqual(fallbackAct.point, [280, 248]);
assert.equal(fallbackAct.points, null);

// 8. Resident sync throttling & immediate scene-switch pose consistency
const poseContext = {
  map,
  rooms,
  getWorld: roomId => (roomId === 'island' ? map : rooms[roomId]),
  topLevelRoomFor: roomId => {
    let cur = rooms[roomId];
    while (cur?.parent && rooms[cur.parent]) cur = rooms[cur.parent];
    return cur ?? null;
  },
  isWalkable: walkable
};

// Every derived pose across key periods & weather is walkable (or seated mayor with walkable talkPoint)
for (const weather of ['sunny', 'rain']) {
  for (const minutes of [180, 495, 800, 1080, 1260]) {
    const st = { ...nonMayorState(minutes, weather), player: 'bear-05' };
    for (const bear of residents) {
      const pose = deriveResidentPose(bear, st, poseContext);
      const world = poseContext.getWorld(pose.room);
      assert.ok(world, `Missing world for ${pose.room}`);
      if (pose.seated) {
        assert.equal(pose.room, 'hall-3f');
        assert.equal(walkable(world, ...pose.visit.talkPoint), true);
      } else {
        assert.equal(walkable(world, ...pose.point), true, `${bear.id} derived pose not walkable in ${pose.room} at ${minutes}`);
      }
    }
  }
}

// Simulate staying in 'bakery' across minutes 340..470: off-scene bears are throttled,
// then switching scenes immediately produces exact unthrottled poses for any given minute.
const syncMgr = createResidentSyncManager({ offSceneIntervalMinutes: 10 });
const simState = { ...nonMayorState(340, 'sunny'), player: 'bear-05' };
syncMgr.sync(simState, 'bakery', residents, poseContext, { force: true });
for (let m = 341; m <= 470; m++) {
  simState.minutes = m;
  syncMgr.sync(simState, 'bakery', residents, poseContext, { force: false });
}
const bakeryStats = syncMgr.getStats();
assert.ok(bakeryStats.throttled > bakeryStats.evaluated, `Expected off-scene throttling (${JSON.stringify(bakeryStats)})`);

// Check boundary trigger at 720 (when bear-02 is mayor, bear-01 enters 'park' at 720)
const parkSimState = { ...mayorPangpangState(715), player: 'bear-05' };
syncMgr.sync(parkSimState, 'park', residents, poseContext, { force: true });
for (let m = 716; m <= 720; m++) {
  parkSimState.minutes = m;
  const res = syncMgr.sync(parkSimState, 'park', residents, poseContext, { force: false });
  if (m === 720) {
    assert.ok(res.updated.includes('bear-01'), 'Schedule boundary at 720 must immediately sync bear-01 entering park');
    assert.equal(res.poses.get('bear-01').room, 'park');
  }
}

// Switch scenes at arbitrary mid-interval minutes and assert exact equality with unthrottled deriveResidentPose
for (const [targetScene, checkMinute, weather] of [
  ['island', 507, 'sunny'],
  ['cafe', 753, 'sunny'],
  ['home-4', 507, 'rain'],
  ['home-2', 1234, 'sunny']
]) {
  const st = { ...nonMayorState(checkMinute, weather), player: 'bear-05' };
  const switched = syncMgr.sync(st, targetScene, residents, poseContext, { force: false });
  assert.equal(switched.force, true, `Switching to ${targetScene} must force immediate sync`);
  for (const bear of residents) {
    const expected = deriveResidentPose(bear, st, poseContext);
    assert.deepEqual(switched.poses.get(bear.id), expected, `Synced pose for ${bear.id} in ${targetScene} at ${checkMinute} must match unthrottled`);
    if (!expected.seated) {
      const world = poseContext.getWorld(expected.room);
      assert.equal(walkable(world, ...expected.point), true);
    }
  }
}

// 9. Mayor petition hall-3f path walkability, doorway non-blocking, and return to scheduled location
const hall3f = rooms['hall-3f'];
const petTiming = mayorPetitionTimingFor();
assert.equal(walkable(hall3f, ...petTiming.entryPoint), true, 'Petition entryPoint must be walkable in hall-3f');
assert.equal(walkable(hall3f, ...petTiming.standPoint), true, 'Petition standPoint must be walkable in hall-3f');
assert.equal(walkable(hall3f, ...petTiming.exitPoint), true, 'Petition exitPoint must be walkable in hall-3f');
assert.equal(clearSegment(hall3f, petTiming.entryPoint, petTiming.standPoint), true, 'entryPoint -> standPoint must be clear');
assert.equal(clearSegment(hall3f, petTiming.standPoint, petTiming.exitPoint), true, 'standPoint -> exitPoint must be clear');
assert.ok(findPath(hall3f, petTiming.entryPoint, petTiming.standPoint).length >= 1, 'A* path entryPoint -> standPoint exists');
assert.ok(findPath(hall3f, petTiming.standPoint, petTiming.exitPoint).length >= 1, 'A* path standPoint -> exitPoint exists');
assert.ok(Math.hypot(hall3f.spawn[0] - petTiming.standPoint[0], hall3f.spawn[1] - petTiming.standPoint[1]) >= 40, 'standPoint must not block hall-3f stairs spawn');
for (const it of hall3f.interactions ?? []) {
  assert.ok(
    Math.hypot(it.point[0] - petTiming.standPoint[0], it.point[1] - petTiming.standPoint[1]) >= 40,
    `standPoint must stay clear of ${it.name}`
  );
}

for (const weather of ['sunny', 'rain']) {
  for (const m of [495, 615, 735, 855, 975]) {
    const st = { ...nonMayorState(m, weather), player: 'bear-05', day: 1 };
    const petition = evaluateMayorPetition(st, { currentRoom: 'hall-3f' });
    assert.ok(petition, `Expected active petition at minute ${m}`);
    const returnPose = resolveMayorPetitionReturnPose(petition.visitorId, st, poseContext);
    assert.notEqual(returnPose.room, 'hall-3f', 'Visitor must return to their own scheduled room after petition');
    assert.equal(returnPose.room, residentActivityFor(petition.visitorId, st).room);
    const targetWorld = poseContext.getWorld(returnPose.room);
    assert.equal(walkable(targetWorld, ...returnPose.point), true, `Return pose in ${returnPose.room} must be walkable`);
    assert.ok(findPath(targetWorld, targetWorld.spawn, returnPose.point).length >= 1, `Return pose in ${returnPose.room} must be reachable`);
  }
}

// Outside office hours (including evening and night), petitions do not trigger and mayor/visitors follow normal schedule
for (const offMin of [479, 1020, 1080, 1260]) {
  const st = { ...nonMayorState(offMin, 'sunny'), player: 'bear-05', day: 1 };
  assert.equal(isMayorOfficeHours(st), false);
  assert.equal(pickMayorPetition(st), null);
  assert.equal(evaluateMayorPetition(st, { currentRoom: 'hall-3f' }), null);
}

// 10. Resident idle micro-actions (#183): personality distribution, deterministic multiplayer consistency, rain safety
assert.deepEqual(Object.keys(RESIDENT_IDLE_ACTIONS).sort(), ['gazeSea', 'smellFlower', 'stretch', 'yawn']);
const seenAllActions = new Set();
for (const bear of residents) {
  const profilePool = BEAR_IDLE_PROFILES[bear.id];
  assert.ok(Array.isArray(profilePool) && profilePool.length >= 3, `${bear.id} has personality idle pool`);
  for (let slot = 0; slot < 12; slot++) {
    const mins = slot * 8 + 3;
    const actionA = deriveResidentIdleAction(bear.id, { day: 2, minutes: mins, weather: 'sunny' }, { room: 'island' });
    const actionB = deriveResidentIdleAction(bear.id, { day: 2, minutes: mins, weather: 'sunny' }, { room: 'island' });
    assert.deepEqual(actionA, actionB, 'idle micro-action derivation must match across clients');
    if (actionA) {
      seenAllActions.add(actionA.actionId);
      assert.ok(profilePool.includes(actionA.actionId), `${bear.id} action ${actionA.actionId} stays within personality pool`);
      const pose = evaluateResidentIdlePose(actionA, 1200, 0);
      assert.ok(pose.scaleX >= 0.94 && pose.scaleX <= 1.06, 'subtle squash/stretch scaleX bound');
      assert.ok(pose.scaleY >= 0.94 && pose.scaleY <= 1.06, 'subtle squash/stretch scaleY bound');
      assert.ok(Math.abs(pose.angle) <= 3, 'subtle idle tilt bound');
    }
    const rainAction = deriveResidentIdleAction(bear.id, { day: 2, minutes: mins, weather: 'rain' }, { room: 'island' });
    if (rainAction) assert.notEqual(rainAction.actionId, 'smellFlower', 'no smelling flowers outdoors in rain');
  }
  assert.equal(deriveResidentIdleAction(bear.id, { day: 1, minutes: 500 }, { isMoving: true }), null);
  assert.equal(deriveResidentIdleAction(bear.id, { day: 1, minutes: 500 }, { seated: true }), null);
  assert.equal(deriveResidentIdleAction(bear.id, { day: 1, minutes: 500 }, { sleeping: true }), null);
}
assert.deepEqual([...seenAllActions].sort(), ['gazeSea', 'smellFlower', 'stretch', 'yawn'], 'all 4 idle actions represented across bears');
const calmBreath = evaluateResidentIdlePose(null, 500, 0);
assert.equal(calmBreath.active, false);
assert.equal(calmBreath.angle, 0);

// 11. Resident daily whereabouts drawer derivation (#188): matches schedule, handles unknown room safely, player marked
assert.ok(Object.hasOwn(WHEREABOUTS_AREA_INFO, 'island'), 'WHEREABOUTS_AREA_INFO covers island');
for (const roomId of roomIds) {
  assert.ok(Object.hasOwn(WHEREABOUTS_AREA_INFO, roomId), `WHEREABOUTS_AREA_INFO covers room ${roomId}`);
}
for (const weather of ['sunny', 'rain']) {
  for (const minutes of [495, 740, 1080, 1250]) {
    const checkState = { ...mayorPangpangState(minutes, weather), player: 'bear-01' };
    const list = buildResidentWhereaboutsList(checkState);
    assert.equal(list.entries.length, 5);
    assert.equal(list.drawerLines.length, 5);
    for (const entry of list.entries) {
      if (entry.bearId === 'bear-01') {
        assert.equal(entry.isPlayer, true);
        assert.ok(entry.summaryLine.includes('（你）'));
      } else {
        assert.equal(entry.isPlayer, false);
        assert.equal(entry.room, residentLocationFor(entry.bearId, checkState), `${entry.bearId} whereabouts matches residentLocationFor`);
        assert.ok(entry.areaIcon && entry.areaLabel);
      }
    }
  }
}

// Bad/unknown schedule room falls back safely to island walk without throwing
const unknownSchedule = {
  'bear-03': {
    slots: [{ start: 0, end: 1440, period: 'morning', room: 'secret-unknown-room', point: [10, 10] }]
  }
};
const safeUnknown = residentWhereaboutsFor('bear-03', { minutes: 500, weather: 'sunny' }, unknownSchedule);
assert.equal(safeUnknown.room, 'island');
assert.equal(safeUnknown.areaLabel, '島上散步');
assert.equal(residentWhereaboutsFor('bear-99', { minutes: 500 }), null);
assert.doesNotThrow(() => buildResidentWhereaboutsList(null));
assert.equal(buildResidentWhereaboutsList(null).entries.length, 5);

console.log('Resident daily schedule coverage, indoor idle behavior, walkability, rain/night overrides, dialogue integration, throttling sync, fallback safety, and mayor petition path/return tests passed!');
