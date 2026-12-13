import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  createResidentSyncManager,
  deriveResidentPose,
  residentActivityFor,
  evaluateResidentEncounter,
  predictWeatherForDay,
  dailyGoalsForDay,
  setResidentSchedules,
  setResidentInteractions
} from '../src/activities.js';
import { walkable, findPath, getPathCacheStats, resetPathCacheStats } from '../src/collision.mjs';
import { freshSave, readSave, writeSave, recordElectionOutcome } from '../src/save.js';
import { environment } from '../src/environment.js';

const readJson = rel => JSON.parse(fs.readFileSync(new URL('../assets/' + rel, import.meta.url), 'utf8'));
const readSrc = rel => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');

const residents = readJson('characters/residents.json');
const schedules = readJson('characters/schedules.json');
const residentInteractions = readJson('characters/interactions.json');
const map = readJson('maps/island.json');
const roomIds = readJson('interiors/rooms.json');
const rooms = Object.fromEntries(roomIds.map(id => [id, readJson('interiors/' + id + '.json')]));
const allSceneIds = ['island', ...roomIds];

setResidentSchedules(schedules);
setResidentInteractions(residentInteractions);

const worldForRoom = roomId => (roomId === 'island' ? map : rooms[roomId]);

// 1. Long-play simulation: 14 days, 15-minute steps, frequent scene switches & weather changes
const syncManager = createResidentSyncManager({ offSceneIntervalMinutes: 10 });
const cooldownMap = new Map();
const weathers = ['sunny', 'cloudy', 'rain'];
const mayors = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];

const state = {
  ...freshSave(),
  player: 'bear-01',
  day: 1,
  minutes: 390,
  weather: 'sunny'
};

let sceneSwitchCount = 0;
let poseCheckCount = 0;
let encounterChecks = 0;
let pathChecks = 0;
resetPathCacheStats();

for (let day = 1; day <= 14; day++) {
  state.day = day;
  state.weather = weathers[(day - 1) % weathers.length];
  const mayorId = mayors[Math.floor((day - 1) / 3) % mayors.length];
  state.election = {
    term: 2 + Math.floor((day - 1) / 3),
    electedDay: day,
    mayorId,
    mayorName: mayorId,
    mayorPolicies: ['park', 'cafe'],
    activeEffects: [],
    winnerVotes: 4,
    winnerRate: 80,
    avgSupport: 75,
    playerId: 'bear-01',
    playerWon: mayorId === 'bear-01',
    standings: []
  };

  for (let step = 0; step < 96; step++) {
    state.minutes = (step * 15) % 1440;
    const currentSceneId = allSceneIds[(day * 96 + step) % allSceneIds.length];
    sceneSwitchCount++;

    const syncResult = syncManager.sync(state, currentSceneId, residents, { schedules, rooms });
    assert.equal(syncResult.poses.size, residents.length, 'Pose map size must stay equal to resident count');

    for (const resident of residents) {
      const pose = syncResult.poses.get(resident.id) ?? deriveResidentPose(resident, state, { schedules, rooms });
      const act = residentActivityFor(resident.id, state);
      assert.ok(pose && pose.room, `${resident.id} must resolve a valid room on day ${day} min ${state.minutes}`);
      const targetWorld = worldForRoom(pose.room);
      assert.ok(targetWorld, `Unknown room ${pose.room} for ${resident.id}`);
      const checkPt = pose.visit?.seated ? (pose.visit.talkPoint ?? targetWorld.spawn) : pose.point;
      assert.equal(
        walkable(targetWorld, checkPt[0], checkPt[1]),
        true,
        `${resident.id} pose (${checkPt}) not walkable in ${pose.room} on day ${day} min ${state.minutes}`
      );
      assert.ok(act && act.period, `${resident.id} missing schedule period`);
      poseCheckCount++;

      // Exercise pathfinding cache across scenes over long play
      const path = findPath(targetWorld, targetWorld.spawn, checkPt);
      assert.ok(Array.isArray(path) && path.length >= 1, `findPath failed in ${pose.room}`);
      pathChecks++;
    }

    // Exercise resident encounter cooldown map across 14 days
    const islandWalkers = residents
      .filter(r => r.id !== state.player)
      .map(r => {
        const pose = syncResult.poses.get(r.id);
        return {
          data: r,
          pos: { x: pose.point[0], y: pose.point[1] },
          sprite: { visible: pose.room === 'island' }
        };
      });
    const match = evaluateResidentEncounter({
      walkers: islandWalkers,
      state,
      cooldownMap,
      playerId: state.player,
      maxDistance: 120
    });
    if (match) {
      cooldownMap.set(match.pairKey, { day: match.day, minutes: match.minutes });
    }
    encounterChecks++;
  }
}

// Cooldown map must remain bounded by C(5, 2) = 10 pairs
assert.ok(cooldownMap.size <= 10, `cooldownMap grew unexpectedly to ${cooldownMap.size}`);
const cacheStats = getPathCacheStats();
assert.ok(cacheStats.calls >= pathChecks, 'Path cache stats should track calls');
assert.ok(cacheStats.hits > 0, 'Path cache should hit during repeated long-play navigation');

// 2. Environment loop & timer/listener stability over 5,000+ frames and repeated #advance clicks
const activeIntervals = new Set();
const activeTimeouts = new Set();
let nextTimerId = 1;
const origSetInterval = globalThis.setInterval;
const origClearInterval = globalThis.clearInterval;
const origSetTimeout = globalThis.setTimeout;
const origClearTimeout = globalThis.clearTimeout;
const origDocument = globalThis.document;

globalThis.setInterval = (fn, ms) => {
  const id = nextTimerId++;
  activeIntervals.add(id);
  return id;
};
globalThis.clearInterval = id => {
  activeIntervals.delete(id);
};
globalThis.setTimeout = (fn, ms) => {
  const id = nextTimerId++;
  activeTimeouts.add(id);
  return id;
};
globalThis.clearTimeout = id => {
  activeTimeouts.delete(id);
};

const makeStubEl = () => ({
  textContent: '',
  onclick: null,
  listeners: new Map(),
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
  },
  removeEventListener(type, fn) {
    this.listeners.get(type)?.delete(fn);
  }
});

const stubEls = {
  '#period': makeStubEl(),
  '#time': makeStubEl(),
  '#sun': makeStubEl(),
  '#advance': makeStubEl()
};
globalThis.document = {
  querySelector: sel => stubEls[sel] ?? null
};

const makeGraphicsStub = () => ({
  depth: 0,
  calls: 0,
  setDepth(d) { this.depth = d; return this; },
  setScrollFactor() { return this; },
  clear() { this.calls = 0; return this; },
  lineStyle() { return this; },
  fillStyle() { return this; },
  fillCircle() { this.calls++; return this; },
  fillEllipse() { this.calls++; return this; },
  fillTriangle() { this.calls++; return this; },
  strokeCircle() { this.calls++; return this; },
  fillRect() { this.calls++; return this; },
  lineBetween() { this.calls++; return this; },
  strokeEllipse() { this.calls++; return this; },
  strokeRoundedRect() { this.calls++; return this; },
  beginPath() { return this; },
  moveTo() { return this; },
  lineTo() { return this; },
  strokePath() { return this; },
  fillRoundedRect() { return this; }
});

const envSceneStub = {
  sleep: null,
  current: map,
  cameras: { main: { width: 900, height: 600, zoom: 1, scrollX: 0, scrollY: 0 } },
  add: {
    graphics: () => makeGraphicsStub(),
    rectangle: () => ({
      setDepth() { return this; },
      setFillStyle() { return this; }
    })
  }
};

let envTick;
try {
  const envState = { ...freshSave(), minutes: 400, weather: 'sunny' };
  let advanceCount = 0;
  envTick = environment(envSceneStub, { dayMinutesPerSecond: 1 }, envState, () => {}, () => { advanceCount++; });
  const areaIsland = {
    indoors: false,
    floorScale: 1,
    isIsland: true,
    waves: [[100, 500]],
    clouds: [[200, 80, 1]],
    windows: [[300, 200]],
    lamps: []
  };

  for (let frame = 0; frame < 5000; frame++) {
    envState.weather = weathers[frame % 3];
    envTick(frame * 34, 0.25, areaIsland);
    assert.ok(envState.minutes >= 0 && envState.minutes < 1440, `Invalid minutes ${envState.minutes}`);
    if (frame % 250 === 0) {
      stubEls['#advance'].onclick();
    }
  }
  assert.equal(advanceCount, 20);
  assert.equal(activeIntervals.size, 0, 'environment loop must not leak intervals');
  assert.equal(activeTimeouts.size, 0, 'environment loop must not leak timeouts');
  for (const el of Object.values(stubEls)) {
    assert.equal(el.listeners.size, 0, 'environment loop must not accumulate DOM listeners');
  }
} finally {
  globalThis.setInterval = origSetInterval;
  globalThis.clearInterval = origClearInterval;
  globalThis.setTimeout = origSetTimeout;
  globalThis.clearTimeout = origClearTimeout;
  globalThis.document = origDocument;
}

// 3. Save size stability over 100+ days and 40+ elections
const storeMap = new Map();
const memStorage = {
  getItem: k => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => { storeMap.set(k, String(v)); }
};

let saveState = freshSave();
saveState.player = 'bear-01';
for (let day = 1; day <= 120; day++) {
  saveState.day = day;
  saveState.minutes = (day * 137) % 1440;
  saveState.weather = predictWeatherForDay(day);
  saveState.tomorrowWeather = predictWeatherForDay(day + 1);
  saveState.foundToday = [];
  saveState.shopClaimedToday = [];
  saveState.giftedToday = [];
  saveState.dailyGoals = { day, done: ['walk'], bonusClaimed: false };
  dailyGoalsForDay(day, saveState);

  saveState.trackRuns.push({
    bearId: 'bear-01',
    name: '小濤',
    time: 20 + (day % 7) * 0.3,
    rivalName: '胖胖',
    won: day % 2 === 0,
    day
  });
  saveState.marathonRuns.push({
    bearId: 'bear-01',
    name: '小濤',
    time: 30 + (day % 9) * 0.4,
    rivalName: '',
    won: false,
    day
  });

  if (day % 3 === 0) {
    const winnerId = mayors[(day / 3) % mayors.length];
    recordElectionOutcome(saveState, {
      winner: { id: winnerId, name: winnerId, policies: ['park', 'cafe', 'eco'] },
      playerWon: winnerId === 'bear-01',
      standings: mayors.map((id, idx) => ({
        candidate: { id, name: id },
        votes: 5 - idx,
        rate: 20,
        avgSupport: 70
      }))
    }, 'bear-01');
  }

  // Simulate periodic autosave + reload
  if (day % 10 === 0) {
    assert.equal(writeSave(saveState, memStorage), true);
    saveState = readSave(memStorage);
  }
}

assert.equal(writeSave(saveState, memStorage), true);
const rawSaved = memStorage.getItem('bear-island.dev.v02');
assert.ok(rawSaved && rawSaved.length < 16384, `Save size too large after 120 days: ${rawSaved?.length} bytes`);
const reloadedSave = readSave(memStorage);
assert.ok(reloadedSave.trackRuns.length <= 5, 'trackRuns must stay capped at 5');
assert.ok(reloadedSave.marathonRuns.length <= 5, 'marathonRuns must stay capped at 5');
assert.ok(reloadedSave.electionHistory.length <= 24, `electionHistory must stay capped (${reloadedSave.electionHistory.length})`);

// 4. Static regression checks for cleanup & bounded arrays in client modules
const mainSrc = readSrc('src/main.js');
assert.match(mainSrc, /this\.world\.forEach\(object => object\.destroy\(\)\)/, 'openWorld must destroy previous world objects');
assert.match(mainSrc, /this\.sandPrints = \[\]/, 'openWorld must reset sandPrints');
assert.match(mainSrc, /this\.transitPuffs = \[\]/, 'openWorld must reset transitPuffs');
assert.match(mainSrc, /this\.activeEncounters = \[\]/, 'openWorld must reset activeEncounters');
assert.match(mainSrc, /this\.clearCozyHearts\(\)/, 'openWorld must clear cozyHearts');

const interfaceSrc = readSrc('src/interface.js');
assert.match(interfaceSrc, /while \(chatLog\.children\.length > 82\)/, 'chatLog must remain bounded');
assert.match(interfaceSrc, /while \(chatPeek\.children\.length > 2\)/, 'chatPeek must remain bounded');
assert.match(interfaceSrc, /clearInterval\(typingTimer\)/, 'typingTimer must be cleared before reuse');
assert.match(interfaceSrc, /clearTimeout\(timer\)/, 'toast timer must be cleared before reuse');

console.log(
  `Long-play health check passed (${poseCheckCount} resident poses, ${sceneSwitchCount} scene switches, ${encounterChecks} encounter ticks, 5000 env frames, 120-day save ${rawSaved.length}B, cache hits ${cacheStats.hits}/${cacheStats.calls}).`
);
