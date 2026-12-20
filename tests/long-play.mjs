import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  createResidentSyncManager,
  deriveResidentPose,
  residentActivityFor,
  evaluateResidentEncounter,
  evaluateCompanionStroll,
  evaluateMayorPetition,
  predictWeatherForDay,
  dailyGoalsForDay,
  completeDailyWishGoal,
  markMorningDreamTalked,
  MAX_WISH_HISTORY_DAYS,
  FISH_CATALOG,
  TREASURES,
  ISLAND_LETTERS,
  BEAR_KEEPSAKES,
  setResidentSchedules,
  setResidentInteractions,
  setMayorPetitions,
  buildPolicyRallyScript,
  recordPolicyRally,
  MAX_POLICY_RALLY_SUMMARIES,
  MAX_DREAM_JOURNAL_DAYS,
  buildYesterdayRecapSnapshot,
  recordDreamJournalEntry,
  MAX_ISLAND_DIARY_DAYS,
  buildIslandDiarySnapshot,
  recordIslandDiaryEntry,
  BEAR_ROOM_TRACES,
  recordRoomTraceVisit
} from '../src/activities.js';
import { walkable, findPath, getPathCacheStats, resetPathCacheStats } from '../src/collision.mjs';
import { freshSave, readSave, writeSave, recordElectionOutcome } from '../src/save.js';
import { environment, WEATHER_VISUAL_PARAMS, DAY_NIGHT_LIGHT_PARAMS, initializeWeatherMix, advanceWeatherMix, computeWeatherShadowFactor, computeWeatherVeil, computeDayNightLighting } from '../src/environment.js';
import { createMultiplayer } from '../src/multiplayer.js';
import { mountElectionUi } from '../src/election-ui.js';

const readJson = rel => JSON.parse(fs.readFileSync(new URL('../assets/' + rel, import.meta.url), 'utf8'));
const readSrc = rel => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');

const residents = readJson('characters/residents.json');
const schedules = readJson('characters/schedules.json');
const residentInteractions = readJson('characters/interactions.json');
const mayorPetitions = readJson('characters/mayor-petitions.json');
const hiddenSpotsData = readJson('scenery/hidden-spots.json');
const campaignData = readJson('election/campaign.json');
const map = readJson('maps/island.json');
const roomIds = readJson('interiors/rooms.json');
const rooms = Object.fromEntries(roomIds.map(id => [id, readJson('interiors/' + id + '.json')]));
const allSceneIds = ['island', ...roomIds];

setResidentSchedules(schedules);
setResidentInteractions(residentInteractions);
setMayorPetitions(mayorPetitions);

const worldForRoom = roomId => (roomId === 'island' ? map : rooms[roomId]);

// 1. Long-play simulation: 14 days, 15-minute steps, frequent scene switches & weather changes
const syncManager = createResidentSyncManager({ offSceneIntervalMinutes: 10 });
const cooldownMap = new Map();
let lastPetition = null;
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
let petitionChecks = 0;
let strollChecks = 0;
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
    const islandCandidates = residents
      .filter(r => r.id !== state.player)
      .map(r => {
        const pose = syncResult.poses.get(r.id);
        return {
          bearId: r.id,
          room: pose.room,
          x: pose.point[0],
          y: pose.point[1],
          isSeated: Boolean(pose.visit?.seated),
          isSleeping: pose.visit?.idleType === 'sleep',
          isTransitioning: false
        };
      });
    const match = evaluateResidentEncounter(islandCandidates, state, {
      currentRoom: 'island',
      cooldownMap,
      playerBearId: state.player,
      distanceThreshold: 240,
      schedules,
      interactions: residentInteractions
    });
    if (match) {
      cooldownMap.set(match.pairKey, { day: match.day, minutes: match.minutes });
      const stroll = evaluateCompanionStroll(match.bearA, match.bearB, state, {
        room: match.room,
        playerBearId: state.player,
        schedules,
        interactions: residentInteractions
      });
      if (stroll) {
        assert.ok(stroll.pairKey && stroll.maxDuration > 0, 'Companion stroll metadata must remain valid');
      }
      strollChecks++;
    }
    encounterChecks++;

    if (currentSceneId === 'hall-3f') {
      const petition = evaluateMayorPetition(state, {
        currentRoom: 'hall-3f',
        lastPetition
      });
      if (petition) {
        assert.equal(walkable(rooms['hall-3f'], ...petition.standPoint), true, 'Petition standPoint must be walkable');
        assert.equal(walkable(rooms['hall-3f'], ...petition.entryPoint), true, 'Petition entryPoint must be walkable');
        assert.equal(walkable(rooms['hall-3f'], ...petition.exitPoint), true, 'Petition exitPoint must be walkable');
        lastPetition = {
          day: petition.day,
          slotIndex: petition.slotIndex,
          slotKey: petition.slotKey,
          minutes: petition.minutes
        };
      }
      petitionChecks++;
    }
  }
}

// Cooldown map must trigger encounters and remain bounded by C(5, 2) = 10 pairs
assert.ok(cooldownMap.size >= 1 && cooldownMap.size <= 10, `cooldownMap size out of bounds: ${cooldownMap.size}`);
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

  // 2a-2. Weather visual phase 1 (#182): caps, smooth blending, cloudy shadow softness, indoors rain-free
  assert.ok(WEATHER_VISUAL_PARAMS.rain.rainBackCap + WEATHER_VISUAL_PARAMS.rain.rainFrontCap <= 110, 'rain drops capped');
  assert.ok(WEATHER_VISUAL_PARAMS.rain.puddleRippleCap <= 16, 'puddle ripples capped');
  assert.ok(WEATHER_VISUAL_PARAMS.sunny.sunlightSpotsCap <= 14, 'sunlight spots capped');
  let mix = initializeWeatherMix('sunny');
  assert.deepEqual(mix, { sunny: 1, cloudy: 0, rain: 0 });
  mix = advanceWeatherMix(mix, 'rain', 0.15);
  assert.ok(mix.sunny > 0 && mix.rain > 0 && mix.rain < 1, 'weather transition fades smoothly rather than snapping');
  for (let s = 0; s < 30; s++) mix = advanceWeatherMix(mix, 'rain', 0.15);
  assert.equal(mix.rain, 1, 'weather transition converges to target');
  assert.equal(computeWeatherShadowFactor(mix, true), 1, 'indoors shadow unaffected by outdoor weather');
  assert.ok(computeWeatherShadowFactor(initializeWeatherMix('cloudy'), false) < 0.75, 'cloudy softens ground shadow');
  const cloudyDayVeil = computeWeatherVeil({ day: 1, twilight: 0, dark: 0, mix: initializeWeatherMix('cloudy'), indoors: false, sleepDim: 0 });
  assert.ok(cloudyDayVeil.alpha > 0 && cloudyDayVeil.alpha < 0.2, 'cloudy veil stays gentle and legible');

  const trackedGraphics = [];
  const trackScene = {
    sleep: null,
    current: { id: 'home' },
    cameras: { main: { width: 900, height: 600, zoom: 1, scrollX: 0, scrollY: 0 } },
    add: {
      graphics: () => {
        const g = makeGraphicsStub();
        trackedGraphics.push(g);
        return g;
      },
      rectangle: () => ({ setDepth() { return this; }, setFillStyle() { return this; } })
    }
  };
  const weatherState = { ...freshSave(), minutes: 720, weather: 'rain' };
  const trackTick = environment(trackScene, { dayMinutesPerSecond: 1 }, weatherState, () => {}, () => {});
  trackTick(100, 0.01, { indoors: true, floorScale: 1, isIsland: false });
  const indoorGround = trackedGraphics.find(g => g.depth === 0.28);
  const indoorRainFront = trackedGraphics.find(g => g.depth === 980);
  const indoorRainMid = trackedGraphics.find(g => g.depth === 620);
  assert.equal(indoorGround.calls, 0, 'indoors must not draw outdoor puddles or sunspots');
  assert.equal(indoorRainFront.calls, 0, 'indoors must not draw rain streaks');
  assert.equal(indoorRainMid.calls, 0, 'indoors must not draw mid-tier rain streaks');
  assert.equal(trackScene.weatherShadowFactor, 1, 'indoors keeps shadow factor at 1');

  trackScene.current = map;
  trackTick(200, 0.01, { indoors: false, floorScale: 1, isIsland: true, waves: [[100, 500]], clouds: [[200, 80, 1]], windows: [], lamps: [] });
  assert.ok(indoorGround.calls > 0, 'outdoor rain draws ground puddle ripples');
  assert.ok(indoorRainFront.calls > 0 && indoorRainMid.calls > 0, 'outdoor rain draws layered streaks');
  assert.ok(trackScene.weatherShadowFactor < 0.75, 'outdoor rain softens ground shadow factor');

  // 2a-3. Day/night lighting enhancement (#184): dusk warm glow, night windows & streetlamp ground spills, indoors isolation
  assert.ok(DAY_NIGHT_LIGHT_PARAMS.lampOuterRadius > DAY_NIGHT_LIGHT_PARAMS.lampMidRadius);
  const middayLight = computeDayNightLighting({ day: 1, twilight: 0, dark: 0, mix: initializeWeatherMix('sunny'), indoors: false });
  assert.equal(middayLight.duskWarmth, 0);
  assert.equal(middayLight.windowStrength, 0);
  assert.equal(middayLight.lampStrength, 0);
  const duskLight = computeDayNightLighting({ day: 0.4, twilight: 1, dark: 0.3, mix: initializeWeatherMix('sunny'), indoors: false });
  assert.equal(duskLight.duskWarmth, 1);
  assert.ok(duskLight.windowStrength > 0.5 && duskLight.lampStrength > 0.6 && duskLight.groundSpillStrength > 0.4);
  const rainNightLight = computeDayNightLighting({ day: 0, twilight: 0, dark: 1, mix: initializeWeatherMix('rain'), indoors: false });
  assert.ok(rainNightLight.warmFactor > 1.1 && rainNightLight.windowStrength === 1);
  const indoorDusk = computeDayNightLighting({ day: 0.4, twilight: 1, dark: 0.3, mix: initializeWeatherMix('sunny'), indoors: true });
  assert.deepEqual(indoorDusk, { duskWarmth: 0, windowStrength: 0, lampStrength: 0, groundSpillStrength: 0, warmFactor: 1 });

  const trackedLights = trackedGraphics.find(g => g.depth === 970);
  const trackedWaves = trackedGraphics.find(g => g.depth === 1);
  weatherState.weather = 'sunny';
  weatherState.minutes = 1080;
  trackScene.current = { id: 'bakery' };
  trackTick(300, 0.01, { indoors: true, floorScale: 1, isIsland: false });
  assert.equal(indoorGround.calls, 0, 'normal interior unaffected by dusk glow or window spills');
  assert.equal(trackedLights.calls, 0, 'normal interior does not draw outdoor window/lamp glow');
  assert.equal(trackedWaves.calls, 0, 'normal interior does not draw dusk sea waves');

  trackScene.current = map;
  for (let i = 0; i < 20; i++) {
    trackTick(400 + i * 50, 0.05, {
      indoors: false,
      floorScale: 1,
      isIsland: true,
      waves: [[100, 500]],
      clouds: [[200, 80, 1]],
      windows: [[130, 249, 6, 7], [349, 216, 7, 9]],
      lamps: [[336, 253]]
    });
  }
  assert.ok(indoorGround.calls > 0, 'dusk draws warm plaza glow and lamp ground spills');
  assert.ok(trackedWaves.calls > 0, 'dusk draws warm sunset sea horizon');
  assert.ok(trackedLights.calls > 0, 'dusk lights up windows and streetlamps early');

  // 2b. Multiplayer client rapid island switching & dispose must not leak reconnect timers
  const origLocation = globalThis.location;
  const origLocalStorage = globalThis.localStorage;
  const origSessionStorage = globalThis.sessionStorage;
  const origWebSocket = globalThis.WebSocket;
  try {
    const mpLs = new Map();
    const mpSs = new Map();
    const pendingCloseQueue = [];
    class StubWebSocket {
      static OPEN = 1;
      constructor(url) {
        this.url = url;
        this.readyState = 1;
        this.listeners = new Map();
        const openFns = this.listeners;
        queueMicrotask(() => {
          for (const fn of openFns.get('open') ?? []) fn({});
        });
      }
      addEventListener(type, fn) {
        if (!this.listeners.has(type)) this.listeners.set(type, new Set());
        this.listeners.get(type).add(fn);
      }
      send() {}
      close() {
        if (this.readyState === 3) return;
        this.readyState = 3;
        pendingCloseQueue.push(() => {
          for (const fn of this.listeners.get('close') ?? []) fn({});
        });
      }
    }
    globalThis.location = {
      protocol: 'http:',
      host: '127.0.0.1:4173',
      search: '?island=main',
      href: 'http://127.0.0.1:4173/?island=main'
    };
    globalThis.localStorage = {
      getItem: k => (mpLs.has(k) ? mpLs.get(k) : null),
      setItem: (k, v) => { mpLs.set(k, String(v)); }
    };
    globalThis.sessionStorage = {
      getItem: k => (mpSs.has(k) ? mpSs.get(k) : null),
      setItem: (k, v) => { mpSs.set(k, String(v)); }
    };
    globalThis.WebSocket = StubWebSocket;

    const mp = createMultiplayer({});
    for (let i = 1; i <= 20; i++) {
      mp.setIsland(`island-${i}`);
      assert.equal(activeTimeouts.size, 0, 'setIsland must not leave stale reconnect timers');
    }
    while (pendingCloseQueue.length) pendingCloseQueue.shift()();
    assert.equal(activeTimeouts.size, 0, 'stale socket close callbacks must not schedule reconnect timers');
    mp.dispose();
    while (pendingCloseQueue.length) pendingCloseQueue.shift()();
    assert.equal(activeTimeouts.size, 0, 'dispose must leave 0 active reconnect timers');
  } finally {
    if (origLocation === undefined) delete globalThis.location;
    else globalThis.location = origLocation;
    if (origLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = origLocalStorage;
    if (origSessionStorage === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = origSessionStorage;
    if (origWebSocket === undefined) delete globalThis.WebSocket;
    else globalThis.WebSocket = origWebSocket;
  }

  // 2c. Election UI revealTimer must clear cleanly on repeated close() and reset()
  const makeDomNode = tag => ({
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    id: '',
    dataset: {},
    style: {},
    children: [],
    listeners: new Map(),
    append(...nodes) { this.children.push(...nodes); },
    appendChild(node) { this.children.push(node); return node; },
    replaceChildren(...nodes) { this.children = [...nodes]; },
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    },
    showModal() { this.open = true; },
    close() { this.open = false; }
  });
  const findButtonsByText = (node, needle, out = []) => {
    if (!node || typeof node !== 'object') return out;
    if (node.tagName === 'BUTTON' && typeof node.textContent === 'string' && node.textContent.includes(needle)) {
      out.push(node);
    }
    for (const child of node.children ?? []) findButtonsByText(child, needle, out);
    return out;
  };
  globalThis.document = {
    querySelector: sel => stubEls[sel] ?? null,
    createElement: tag => makeDomNode(tag)
  };
  const electionModalStub = makeDomNode('dialog');
  electionModalStub.open = false;
  const electionCtrl = mountElectionUi(electionModalStub, campaignData, {});
  for (let round = 0; round < 5; round++) {
    electionCtrl.open();
    const startBtn = findButtonsByText(electionModalStub, '開始選戰')[0];
    startBtn?.onclick?.();
    const pickBtn = findButtonsByText(electionModalStub, '參選')[0];
    pickBtn?.onclick?.();
    for (let d = 0; d < 3; d++) {
      const findActBtn = () => electionModalStub.children
        .flatMap(function walk(n) { return [n, ...(n.children ?? []).flatMap(walk)]; })
        .find(n => n.tagName === 'BUTTON' && n.className.includes('el-act-btn') && !n.disabled);
      findActBtn()?.onclick?.();
      const subBtn = electionModalStub.children
        .flatMap(function walk(n) { return [n, ...(n.children ?? []).flatMap(walk)]; })
        .find(n => n.tagName === 'BUTTON' && (n.dataset?.policy || n.dataset?.villager));
      if (subBtn) subBtn.onclick?.();
    }
    assert.equal(electionCtrl.getState().phase, 'voting', 'Campaign round should enter voting reveal');
    assert.equal(activeIntervals.size, 1, 'Voting reveal should register exactly 1 revealTimer');
    if (round % 2 === 0) electionCtrl.close();
    else electionCtrl.reset('select');
    assert.equal(activeIntervals.size, 0, 'Election UI close/reset must clear revealTimer');
  }
} finally {
  globalThis.setInterval = origSetInterval;
  globalThis.clearInterval = origClearInterval;
  globalThis.setTimeout = origSetTimeout;
  globalThis.clearTimeout = origClearTimeout;
  globalThis.document = origDocument;
}

// 3. Save size stability & plateau over 240 days (80 elections, 240 daily wishes, full collections)
const storeMap = new Map();
const memStorage = {
  getItem: k => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => { storeMap.set(k, String(v)); }
};

const allFishIds = FISH_CATALOG.map(f => f.id);
const allTreasureIds = TREASURES.map(t => t.id);
const allLetterIds = ISLAND_LETTERS.map(l => l.id);
const allKeepsakeIds = Object.values(BEAR_KEEPSAKES).map(k => k.id);
const allHiddenSpotIds = (Array.isArray(hiddenSpotsData) ? hiddenSpotsData : (hiddenSpotsData?.spots ?? [])).map(s => s.id);
const allRoomTargets = allSceneIds.slice(0, 12);

let saveState = freshSave();
saveState.player = 'bear-01';
saveState.fishCaught = [...allFishIds];
saveState.treasures = [...allTreasureIds];
saveState.discovered = [...allRoomTargets];
saveState.hiddenSpots = [...allHiddenSpotIds];
saveState.keepsakes = [...allKeepsakeIds];
saveState.lettersRead = [...allLetterIds];
saveState.bag = ['honey-croissant', 'sea-salt-soda', 'matcha-latte'];
for (const trace of BEAR_ROOM_TRACES) {
  recordRoomTraceVisit(saveState, trace.id);
}

let day120Size = 0;
for (let day = 1; day <= 240; day++) {
  saveState.day = day;
  saveState.minutes = (day * 137) % 1440;
  saveState.weather = predictWeatherForDay(day);
  saveState.tomorrowWeather = predictWeatherForDay(day + 1);
  saveState.foundToday = [];
  saveState.shopClaimedToday = [];
  saveState.giftedToday = [];
  saveState.dailyGoals = { day, done: [], bonusClaimed: false };
  const goals = dailyGoalsForDay(day, saveState);
  for (const g of goals) {
    completeDailyWishGoal(saveState, g.id, { day });
  }
  for (const b of mayors) {
    markMorningDreamTalked(b, saveState);
  }
  const dreamSnap = buildYesterdayRecapSnapshot(saveState, day, { albumCount: day % 5 });
  recordDreamJournalEntry(saveState, dreamSnap);
  const diarySnap = buildIslandDiarySnapshot(saveState, day, { recap: dreamSnap, visitedRoomTrace: day % 3 === 0 });
  recordIslandDiaryEntry(saveState, diarySnap);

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
    const rallyScript = buildPolicyRallyScript(saveState, { campaign: campaignData, campaignDay: 1 });
    recordPolicyRally(saveState, rallyScript, { day, minutes: 560 });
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
  if (day === 120) {
    assert.equal(writeSave(saveState, memStorage), true);
    day120Size = memStorage.getItem('bear-island.dev.v02')?.length ?? 0;
  }
}

assert.equal(writeSave(saveState, memStorage), true);
const rawSaved = memStorage.getItem('bear-island.dev.v02');
assert.ok(day120Size > 0 && day120Size < 24576, `Day-120 save size too large: ${day120Size} bytes`);
assert.ok(rawSaved && rawSaved.length < 24576, `Day-240 save size too large: ${rawSaved?.length} bytes`);
assert.ok(
  Math.abs(rawSaved.length - day120Size) <= 128,
  `Save size must plateau after reaching history caps (day120=${day120Size}, day240=${rawSaved.length})`
);
const reloadedSave = readSave(memStorage);
assert.ok(reloadedSave.trackRuns.length <= 5, 'trackRuns must stay capped at 5');
assert.ok(reloadedSave.marathonRuns.length <= 5, 'marathonRuns must stay capped at 5');
assert.ok(reloadedSave.electionHistory.length <= 24, `electionHistory must stay capped (${reloadedSave.electionHistory.length})`);
assert.ok(reloadedSave.policyRally.summaries.length <= MAX_POLICY_RALLY_SUMMARIES, 'policyRally.summaries must stay capped');
assert.equal(reloadedSave.dailyWishRecord.totalCompleted, 240, 'dailyWishRecord.totalCompleted should preserve cumulative count');
assert.equal(
  reloadedSave.dailyWishRecord.completedDays.length,
  MAX_WISH_HISTORY_DAYS,
  `dailyWishRecord.completedDays must stay capped at ${MAX_WISH_HISTORY_DAYS}`
);
assert.equal(reloadedSave.morningDreamTalked.day, 240, 'morningDreamTalked must reset to active day');
assert.ok(reloadedSave.morningDreamTalked.bears.length <= 5, 'morningDreamTalked.bears must stay <= 5');
assert.equal(reloadedSave.dreamJournal.length, MAX_DREAM_JOURNAL_DAYS, 'dreamJournal must stay capped at MAX_DREAM_JOURNAL_DAYS');
assert.equal(reloadedSave.islandDiary.length, MAX_ISLAND_DIARY_DAYS, 'islandDiary must stay capped at MAX_ISLAND_DIARY_DAYS');

// 4. Static regression checks for cleanup & bounded arrays in client modules
const mainSrc = readSrc('src/main.js');
assert.match(mainSrc, /this\.world\.forEach\(object => object\.destroy\(\)\)/, 'openWorld must destroy previous world objects');
assert.match(mainSrc, /this\.sandPrints = \[\]/, 'openWorld must reset sandPrints');
assert.match(mainSrc, /this\.transitPuffs = \[\]/, 'openWorld must reset transitPuffs');
assert.match(mainSrc, /this\.activeEncounters = \[\]/, 'openWorld must reset activeEncounters');
assert.match(mainSrc, /this\.activeStrolls = \[\]/, 'openWorld must reset activeStrolls');
assert.match(mainSrc, /this\.mayorPetition = null/, 'openWorld must reset mayorPetition');
assert.match(mainSrc, /this\.policyRally = null/, 'openWorld must reset policyRally');
assert.match(mainSrc, /this\.electionCeremony = null/, 'openWorld must reset electionCeremony');
assert.match(mainSrc, /this\.foregroundOccluders = \[\]/, 'openWorld must reset foregroundOccluders');
assert.match(mainSrc, /this\.critters = \[\]/, 'openWorld must reset critters');
assert.match(mainSrc, /updateIslandCritters\(/, 'update loop must animate island critters');
assert.match(mainSrc, /this\.clearCozyHearts\(\)/, 'openWorld must clear cozyHearts');

const interfaceSrc = readSrc('src/interface.js');
assert.match(interfaceSrc, /while \(chatLog\.children\.length > 82\)/, 'chatLog must remain bounded');
assert.match(interfaceSrc, /while \(chatPeek\.children\.length > 2\)/, 'chatPeek must remain bounded');
assert.match(interfaceSrc, /clearInterval\(typingTimer\)/, 'typingTimer must be cleared before reuse');
assert.match(interfaceSrc, /clearTimeout\(timer\)/, 'toast timer must be cleared before reuse');

const mpSrc = readSrc('src/multiplayer.js');
assert.match(mpSrc, /if \(ws !== socket\) return;/, 'multiplayer socket handlers must ignore stale sockets');

const electionUiSrc = readSrc('src/election-ui.js');
assert.match(electionUiSrc, /const close = \(\) => \{\s*stopReveal\(\)/, 'election UI close must stop revealTimer');
assert.match(electionUiSrc, /const resetCampaign = [\s\S]*?stopReveal\(\)/, 'election UI resetCampaign must stop revealTimer');

console.log(
  `Long-play health check passed (${poseCheckCount} resident poses, ${sceneSwitchCount} scene switches, ${encounterChecks} encounter ticks, ${strollChecks} stroll checks, ${petitionChecks} petition checks, 5000 env frames, 20 mp island switches, 5 election cycles, save plateau day120=${day120Size}B/day240=${rawSaved.length}B, cache hits ${cacheStats.hits}/${cacheStats.calls}).`
);
