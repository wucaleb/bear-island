import assert from 'node:assert/strict';
import fs from 'node:fs';
import { freshSave, readSave, writeSave, resolveSaveLocation, sanitizeElectionSave, sanitizeRunRecords, sanitizeElectionHistory, readAlbum, saveAlbumPhoto, trySaveAlbumPhoto, deleteAlbumPhoto, sanitizeAlbumEntry, MAX_ALBUM_PHOTOS, DEFAULT_SETTINGS, sanitizeSettings, sanitizeResidentApproach, sanitizeNicknames, TEXT_SPEED_MS, FONT_SIZE_SCALE } from '../src/save.js';
import { islandSound } from '../src/audio.js';
import { pickMissingCollectionHint, dailyGoalsForDay, getHiddenSpots, findNearbyHiddenSpot, recordHiddenSpotDiscovery, countDiscoveredHiddenSpots, TREASURES, FISH_CATALOG, getFishCatalogMemorial, recordFishCatch, completeDailyWishGoal, recordDailyWishCompletion, MAX_WISH_HISTORY_DAYS, triggerEventLetter, recordWeatherAndCheckRainLetter, dailyShopSpecial, getDailyShopSpecialsSummary, predictWeatherForDay, resolveTomorrowWeather, getTomorrowWeatherForecast, MAX_WEEKLY_JOURNAL_WEEKS, sanitizeWeeklyJournal, recordWeeklyMilestone, buildWeeklyJournalSummary, POSTCARD_DAILY_LIMIT, MAX_PENDING_POSTCARDS, sanitizePostcards, sendLocationPostcard, advancePostcardReplies, deliverDuePostcardReplies, MAX_POLICY_RALLY_SUMMARIES, POLICY_RALLY_MAX_PER_CAMPAIGN, sanitizePolicyRally, sanitizeCandidateSupport, MAX_ELECTION_CEREMONY_SUMMARIES, sanitizeElectionCeremony, MAX_MAYOR_INAUGURATION_SUMMARIES, sanitizeMayorInauguration, clothingItems, sanitizeWardrobe, sanitizeOutfit, sanitizeOutfitCommentedToday, createTryOnSession, previewClothingItem, cancelTryOnSession, confirmTryOnOutfit, confirmTryOnItem, equipWardrobeItem, unequipClothingCategory, islandMilestoneSpots, evaluateIslandMilestone, unlockedIslandDecorations, buildHallCollectionShowcase, sanitizeHolidayNotified, consumeHolidayBannerNotice, MAX_DREAM_JOURNAL_DAYS, sanitizeDreamJournal, buildYesterdayRecapSnapshot, recordDreamJournalEntry, MAX_ISLAND_DIARY_DAYS, sanitizeIslandDiary, buildIslandDiarySnapshot, recordIslandDiaryEntry, BEAR_ROOM_TRACES, MAX_ROOM_TRACES, sanitizeRoomTracesSeen, recordRoomTraceVisit, countRoomTracesSeen } from '../src/activities.js';
import { walkable } from '../src/collision.mjs';

const SAVE_KEY = 'bear-island.dev.v02';
const ALBUM_KEY = 'bear-island.album.v1';

const readJson = rel => JSON.parse(fs.readFileSync(new URL('../assets/' + rel, import.meta.url), 'utf8'));
const map = readJson('maps/island.json');
const roomIds = readJson('interiors/rooms.json');
const rooms = roomIds.map(id => readJson('interiors/' + id + '.json'));
const roomById = new Map(rooms.map(room => [room.id, room]));

const memStore = (initial = {}) => {
  const store = new Map(Object.entries(initial));
  return {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    rawMap: store
  };
};

// 1. Fresh save baseline & round-trip writeSave -> readSave
const defaults = freshSave();
assert.equal(defaults.version, 1);
assert.equal(defaults.room, 'island');
assert.equal(defaults.x, null);
assert.equal(defaults.y, null);
assert.equal(defaults.player, null);
assert.equal(defaults.minutes, 495);
assert.equal(defaults.weather, 'sunny');
assert.equal(defaults.tomorrowWeather, 'cloudy');
assert.equal(defaults.music, 'canon');
assert.equal(defaults.day, 1);
assert.equal(defaults.visitorGiftDay, 0);

const roundTripStore = memStore();
const custom = {
  ...freshSave(),
  room: 'bakery',
  x: 450,
  y: 239,
  player: 'bear-03',
  discovered: ['hall', 'bakery', 'bakery'],
  minutes: 0,
  timeScale: 0.45,
  weather: 'rain',
  tomorrowWeather: 'sunny',
  sound: true,
  music: 'auto',
  guide: true,
  fireplaceWarm: false,
  outdoor: [587, 296],
  day: 7,
  treasures: ['pine-cone', 'shell'],
  foundToday: ['shell'],
  bestRun: 21.4,
  bestTrackRun: 19.2,
  trackRuns: [{ bearId: 'bear-03', name: '紅毛熊美美', time: 19.2, rivalName: '胖胖', won: true, day: 7 }],
  marathonRuns: [{ bearId: 'bear-03', name: '紅毛熊美美', time: 21.4, rivalName: '', won: false, day: 6 }],
  marathonCount: 6,
  bestBeachScore: 14,
  fishCaught: ['anchovy', 'sea-bream'],
  badges: 3,
  dailyGoals: { day: 7, done: ['walk', 'fish'], bonusClaimed: false },
  bag: ['honey-croissant', 'chamomile-tea'],
  shopClaimedToday: ['bakery'],
  friendship: { 'bear-01': 4.8, 'bear-02': 2 },
  giftedToday: ['bear-01'],
  morningDreamTalked: { day: 7, bears: ['bear-01', 'bear-03', 'bear-01', 'unknown-bear'] },
  keepsakes: ['keep-01'],
  lettersRead: ['letter-1'],
  trackWinToday: true,
  wishDay: 7,
  wishText: '大吉',
  wishLuck: '吉',
  libraryReadDay: 7,
  ongoingElectionDay: 2,
  dailyEventDay: 7,
  election: {
    term: 2,
    electedDay: 5,
    mayorId: 'bear-01',
    mayorName: '小濤',
    mayorPolicies: ['festival', 'cafe', 'transit'],
    activeEffects: ['慶典加倍'],
    winnerVotes: 4,
    winnerRate: 67,
    avgSupport: 65,
    playerId: 'bear-01',
    playerWon: true,
    standings: [{ id: 'bear-01', name: '小濤', votes: 4, rate: 67, avgSupport: 65 }]
  },
  electionHistory: []
};
assert.equal(writeSave(custom, roundTripStore), true);
const reloaded = readSave(roundTripStore);
assert.equal(reloaded.room, 'bakery');
assert.equal(reloaded.x, 450);
assert.equal(reloaded.y, 239);
assert.equal(reloaded.player, 'bear-03');
assert.deepEqual(reloaded.discovered, ['hall', 'bakery']);
assert.equal(reloaded.minutes, 0);
assert.equal(reloaded.timeScale, 0.45);
assert.equal(reloaded.weather, 'rain');
assert.equal(reloaded.tomorrowWeather, 'sunny');
assert.equal(reloaded.sound, true);
assert.equal(reloaded.music, 'auto');
assert.equal(reloaded.guide, true);
assert.equal(reloaded.fireplaceWarm, false);
assert.deepEqual(reloaded.outdoor, [587, 296]);
assert.equal(reloaded.day, 7);
assert.equal(reloaded.bestBeachScore, 14);
assert.deepEqual(reloaded.fishCaught, ['anchovy', 'sea-bream']);
assert.equal(reloaded.badges, 3);
assert.deepEqual(reloaded.dailyGoals, { day: 7, done: ['walk', 'fish'], bonusClaimed: false });
assert.deepEqual(reloaded.friendship, { 'bear-01': 4, 'bear-02': 2 });
assert.equal(reloaded.ongoingElectionDay, 2);
assert.equal(reloaded.marathonCount, 6);
assert.equal(reloaded.bestRun, 21.4);
assert.deepEqual(reloaded.morningDreamTalked, { day: 7, bears: ['bear-01', 'bear-03'] });
assert.equal(reloaded.election.mayorId, 'bear-01');
assert.equal(reloaded.electionHistory.length, 1);

// 2. Empty storage, private-browsing/storage errors & quota failures
assert.deepEqual(readSave(memStore()), freshSave());
const throwingStorage = {
  getItem() { throw new Error('SecurityError'); },
  setItem() { throw new Error('QuotaExceededError'); }
};
assert.deepEqual(readSave(throwingStorage), freshSave());
assert.deepEqual(readSave(null), freshSave());
assert.equal(writeSave(custom, throwingStorage), false);

// 3. Corrupt JSON & non-object JSON payloads safely recover to freshSave
for (const badPayload of [
  '',
  '{broken json',
  '{"version":1,"room":',
  'null',
  '123',
  '"string"',
  'true',
  '[]'
]) {
  const s = memStore({ [SAVE_KEY]: badPayload });
  assert.deepEqual(readSave(s), freshSave(), `Corrupt payload ${badPayload} must fall back to freshSave`);
}

// 4. Legacy / unknown / mismatched version numbers safely reset to freshSave
for (const legacyPayload of [
  { room: 'bakery', x: 450, y: 239, day: 12 },
  { version: 0, room: 'cafe', day: 5 },
  { version: 0.2, room: 'hall', day: 3 },
  { version: '1', room: 'bakery', day: 9 },
  { version: 2, room: 'park', day: 99 },
  { version: null, room: 'beach' }
]) {
  const s = memStore({ [SAVE_KEY]: JSON.stringify(legacyPayload) });
  assert.deepEqual(readSave(s), freshSave(), `Version ${String(legacyPayload.version)} must reset safely`);
}

// 5. Missing fields / partial v1 save fills in defaults without crashing
const partialStore = memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'cafe', day: 4 })
});
const partialLoaded = readSave(partialStore);
assert.equal(partialLoaded.room, 'cafe');
assert.equal(partialLoaded.day, 4);
assert.equal(partialLoaded.x, null);
assert.equal(partialLoaded.y, null);
assert.equal(partialLoaded.minutes, 495);
assert.equal(partialLoaded.weather, 'sunny');
assert.equal(partialLoaded.tomorrowWeather, 'cloudy');
assert.equal(partialLoaded.music, 'canon');
assert.deepEqual(partialLoaded.dailyGoals, { day: 1, done: [], bonusClaimed: false });

const partialGoalStore = memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 6,
    dailyGoals: { done: ['fish', 123, 'fish', null], bonusClaimed: 1 }
  })
});
const partialGoalLoaded = readSave(partialGoalStore);
assert.deepEqual(partialGoalLoaded.dailyGoals, { day: 6, done: ['fish'], bonusClaimed: true });

// 6. Illegal field values (weather, time, timeScale, music, player, room, day, collections, election)
const illegalStore = memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    room: '',
    player: 'bear-99',
    x: 'not-a-number',
    y: null,
    minutes: -30,
    timeScale: 5,
    weather: 'typhoon',
    tomorrowWeather: 'snow',
    music: 'heavy-metal',
    sound: 'yes',
    guide: 1,
    fireplaceWarm: 'no',
    outdoor: [100],
    day: 0,
    discovered: ['hall', 42, 'hall', null],
    bag: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 99],
    friendship: ['not-an-object', 5],
    bestBeachScore: -5,
    badges: -2,
    ongoingElectionDay: 9,
    wishDay: -1,
    libraryReadDay: 1.5,
    dailyEventDay: 'today',
    visitorGiftDay: -3,
    trackRuns: [{ time: -1 }, null, { bearId: 'unknown', name: '', time: 20.14, day: -2 }],
    marathonCount: -4,
    election: { mayorId: 'bear-99', mayorName: 'Ghost' },
    electionHistory: [{ mayorId: 'bear-02', mayorName: '胖胖', term: 1, winnerVotes: -3, winnerRate: 150 }]
  })
});
const illegalLoaded = readSave(illegalStore);
assert.equal(illegalLoaded.room, 'island');
assert.equal(illegalLoaded.player, null);
assert.equal(illegalLoaded.x, null);
assert.equal(illegalLoaded.y, null);
assert.equal(illegalLoaded.minutes, 495, 'Negative minutes falls back to 495');
assert.equal(illegalLoaded.timeScale, 1);
assert.equal(illegalLoaded.weather, 'sunny');
assert.equal(illegalLoaded.tomorrowWeather, 'cloudy');
assert.equal(illegalLoaded.music, 'canon');
assert.equal(illegalLoaded.sound, false);
assert.equal(illegalLoaded.guide, false);
assert.equal(illegalLoaded.fireplaceWarm, true);
assert.equal(illegalLoaded.outdoor, null);
assert.equal(illegalLoaded.day, 1);
assert.deepEqual(illegalLoaded.discovered, ['hall']);
assert.deepEqual(illegalLoaded.bag, ['a', 'b', 'c', 'd', 'e', 'f']);
assert.deepEqual(illegalLoaded.friendship, {});
assert.equal(illegalLoaded.bestBeachScore, 0);
assert.equal(illegalLoaded.badges, 0);
assert.equal(illegalLoaded.ongoingElectionDay, 0);
assert.equal(illegalLoaded.wishDay, 0);
assert.equal(illegalLoaded.libraryReadDay, 0);
assert.equal(illegalLoaded.dailyEventDay, 0);
assert.equal(illegalLoaded.visitorGiftDay, 0);
assert.equal(illegalLoaded.marathonCount, 0);
assert.equal(illegalLoaded.trackRuns.length, 1);
assert.equal(illegalLoaded.trackRuns[0].bearId, 'bear-01');
assert.equal(illegalLoaded.trackRuns[0].name, '小熊選手');
assert.equal(illegalLoaded.trackRuns[0].time, 20.1);
assert.equal(illegalLoaded.trackRuns[0].day, 1);
// Valid fallback from sanitized electionHistory when primary election is corrupt
assert.equal(illegalLoaded.election.mayorId, 'bear-02');
assert.equal(illegalLoaded.election.term, 2);
assert.equal(illegalLoaded.election.winnerVotes, 0);
assert.equal(illegalLoaded.election.winnerRate, 100);

// Illegal minutes boundary checks (>= 1440 or NaN/Infinity fall back to 495; [0, 1440) preserved)
for (const badMin of [-1, -0.01, 1440, 2000, '08:00', null]) {
  const s = memStore({ [SAVE_KEY]: JSON.stringify({ version: 1, minutes: badMin }) });
  assert.equal(readSave(s).minutes, 495, `Illegal minutes ${String(badMin)} must fall back to 495`);
}
for (const okMin of [0, 495, 1439.9]) {
  const s = memStore({ [SAVE_KEY]: JSON.stringify({ version: 1, minutes: okMin }) });
  assert.equal(readSave(s).minutes, okMin, `Valid minutes ${okMin} should be preserved`);
}

// Friendship clamping & prototype pollution guard
const friendStore = memStore({
  [SAVE_KEY]: '{"version":1,"friendship":{"bear-01":99,"bear-02":-2,"bear-03":3.7,"__proto__":5}}'
});
const friendLoaded = readSave(friendStore);
assert.equal(friendLoaded.friendship['bear-01'], 5);
assert.equal(friendLoaded.friendship['bear-02'], undefined);
assert.equal(friendLoaded.friendship['bear-03'], 3);
assert.equal(({}).polluted, undefined);

// 7. Unknown room & invalid/unwalkable coordinates -> safe spawn resolution
assert.equal(walkable(map, ...map.spawn), true, 'Island spawn must be walkable');
for (const room of rooms) {
  assert.equal(walkable(room, ...room.spawn), true, `${room.id} spawn must be walkable`);
}

// 7a. Unknown room (even if saved x/y happens to be walkable on island) falls back to island spawn
const unknownRoomState = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'deleted-room', x: map.spawn[0], y: map.spawn[1] })
}));
const unknownResolved = resolveSaveLocation(unknownRoomState, map, roomById, walkable);
assert.equal(unknownResolved.destination, map);
assert.deepEqual(unknownResolved.point, map.spawn);
assert.equal(unknownResolved.fallback, 'unknown-room');

// 7b. Island save with unwalkable sea / wall / out-of-bounds / missing coords falls back to map.spawn
for (const badCoords of [
  [10, 10],
  [432, 210],
  [-50, -50],
  [9999, 9999],
  [null, null],
  [453, null]
]) {
  const s = readSave(memStore({
    [SAVE_KEY]: JSON.stringify({ version: 1, room: 'island', x: badCoords[0], y: badCoords[1] })
  }));
  const res = resolveSaveLocation(s, map, roomById, walkable);
  assert.equal(res.destination, map);
  assert.deepEqual(res.point, map.spawn, `Island coords ${JSON.stringify(badCoords)} must recover to map.spawn`);
  assert.equal(res.fallback, 'unsafe-point');
}

// 7c. Known room ('bakery') with valid walkable point preserves exact position; unwalkable falls back to bakery.spawn
const bakery = roomById.get('bakery');
const validBakeryState = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'bakery', x: 193, y: 253 })
}));
const validBakeryResolved = resolveSaveLocation(validBakeryState, map, roomById, walkable);
assert.equal(validBakeryResolved.destination, bakery);
assert.deepEqual(validBakeryResolved.point, [193, 253]);
assert.equal(validBakeryResolved.fallback, null);

const badBakeryState = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'bakery', x: 20, y: 20 })
}));
const badBakeryResolved = resolveSaveLocation(badBakeryState, map, roomById, walkable);
assert.equal(badBakeryResolved.destination, bakery);
assert.deepEqual(badBakeryResolved.point, bakery.spawn);
assert.equal(badBakeryResolved.fallback, 'unsafe-point');

// 7d. Clothing shop ('clothing-shop') walkable save restores exact point; unwalkable furniture/wall falls back safely to spawn
const clothingShop = roomById.get('clothing-shop');
const validClothingState = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'clothing-shop', x: 620, y: 228 })
}));
const validClothingResolved = resolveSaveLocation(validClothingState, map, roomById, walkable);
assert.equal(validClothingResolved.destination, clothingShop);
assert.deepEqual(validClothingResolved.point, [620, 228]);
assert.equal(validClothingResolved.fallback, null);

const badClothingState = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'clothing-shop', x: 712, y: 182 })
}));
const badClothingResolved = resolveSaveLocation(badClothingState, map, roomById, walkable);
assert.equal(badClothingResolved.destination, clothingShop);
assert.deepEqual(badClothingResolved.point, clothingShop.spawn);
assert.equal(badClothingResolved.fallback, 'unsafe-point');

// 8. Sanitizer edge cases & album recovery under corrupt / quota-full storage
assert.equal(sanitizeElectionSave(null), null);
assert.equal(sanitizeElectionSave({ mayorId: 'bear-01', mayorName: '' }), null);
assert.deepEqual(sanitizeRunRecords('not-an-array'), []);
assert.deepEqual(sanitizeElectionHistory('not-an-array'), []);

const prevLocalStorage = globalThis.localStorage;
try {
  // Corrupt album JSON
  globalThis.localStorage = memStore({ [ALBUM_KEY]: '{broken' });
  assert.deepEqual(readAlbum(), []);

  // Non-array album JSON
  globalThis.localStorage = memStore({ [ALBUM_KEY]: '{"id":"1"}' });
  assert.deepEqual(readAlbum(), []);

  // Normal album save, cap at 24 without silently overwriting oldest when full, deduplicate by id, delete (#168)
  assert.equal(MAX_ALBUM_PHOTOS, 24);
  const albumMem = memStore();
  globalThis.localStorage = albumMem;
  for (let i = 1; i <= 24; i++) {
    const res = trySaveAlbumPhoto({
      id: 'p' + i,
      dataUrl: 'data:image/jpeg;base64,AA',
      sceneName: '中央廣場',
      bearId: 'bear-02',
      bearName: '胖胖',
      caption: '慢慢站著合照，這一刻安安穩穩的。'
    });
    assert.equal(res.saved, true);
    assert.equal(res.full, false);
  }
  assert.equal(readAlbum().length, 24);
  assert.equal(readAlbum()[0].id, 'p24');
  // Attempting to add a 25th new photo warns full and preserves existing 24 photos (never overwrites p1)
  const fullRes = trySaveAlbumPhoto({ id: 'p25', dataUrl: 'data:image/jpeg;base64,ZZ' });
  assert.equal(fullRes.saved, false);
  assert.equal(fullRes.full, true);
  assert.equal(fullRes.reason, 'full');
  assert.equal(saveAlbumPhoto({ id: 'p25', dataUrl: 'data:image/jpeg;base64,ZZ' }), null);
  assert.equal(readAlbum().length, 24);
  assert.equal(readAlbum().some(item => item.id === 'p1'), true);
  assert.equal(readAlbum().some(item => item.id === 'p25'), false);

  // Updating an existing photo id while full is allowed and moves it to top
  saveAlbumPhoto({ id: 'p2', dataUrl: 'data:image/png;base64,BB' });
  assert.equal(readAlbum()[0].id, 'p2');
  assert.equal(readAlbum().length, 24);
  const afterDelete = deleteAlbumPhoto('p2');
  assert.equal(afterDelete.some(item => item.id === 'p2'), false);
  assert.equal(readAlbum().length, 23);

  // Deleting a photo frees a slot so a new photo can be saved cleanly
  const afterFreeRes = trySaveAlbumPhoto({ id: 'p25', dataUrl: 'data:image/jpeg;base64,ZZ' });
  assert.equal(afterFreeRes.saved, true);
  assert.equal(readAlbum().length, 24);
  assert.equal(readAlbum()[0].id, 'p25');

  // Legacy 4-field album entry loads safely & sanitizer rejects malformed/oversized/unsafe URLs
  globalThis.localStorage = memStore({
    [ALBUM_KEY]: JSON.stringify([
      { id: 'legacy-1', title: '散步留念', filename: 'legacy.png', dataUrl: 'data:image/png;base64,OLD' },
      { id: 'bad-proto', dataUrl: 'javascript:alert(1)' },
      { id: 'bad-http', dataUrl: 'https://example.com/a.png' },
      { id: '', dataUrl: 'data:image/png;base64,AA' }
    ])
  });
  const legacyAlbum = readAlbum();
  assert.equal(legacyAlbum.length, 1);
  assert.equal(legacyAlbum[0].id, 'legacy-1');
  assert.equal(legacyAlbum[0].title, '散步留念');
  assert.equal(sanitizeAlbumEntry({ id: 'huge', dataUrl: 'data:image/png;base64,' + 'A'.repeat(200000) }), null);
  const longMeta = sanitizeAlbumEntry({
    id: 'trim-meta',
    dataUrl: 'data:image/png;base64,AA',
    bearName: '這是一段超過二十個字的超長名稱測試字串用來驗證裁切',
    caption: '長句'.repeat(50)
  });
  assert.ok(longMeta.bearName.length <= 20);
  assert.ok(longMeta.caption.length <= 64);

  // Quota-limited album storage trims oldest entries instead of crashing
  let storedAlbum = JSON.stringify([
    { id: 'old1', dataUrl: 'data:1' },
    { id: 'old2', dataUrl: 'data:2' }
  ]);
  globalThis.localStorage = {
    getItem: k => (k === ALBUM_KEY ? storedAlbum : null),
    setItem: (k, v) => {
      if (JSON.parse(v).length > 2) throw new Error('QuotaExceededError');
      storedAlbum = v;
    }
  };
  const trimmed = saveAlbumPhoto({ id: 'new3', dataUrl: 'data:3' });
  assert.equal(trimmed.length, 2);
  assert.equal(trimmed[0].id, 'new3');

  // Always throwing album storage returns null safely
  globalThis.localStorage = throwingStorage;
  assert.equal(saveAlbumPhoto({ id: 'x', dataUrl: 'data:x' }), null);
  assert.deepEqual(deleteAlbumPhoto('x'), []);
} finally {
  if (prevLocalStorage === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = prevLocalStorage;
}

// 9. Legacy walk challenge save compatibility (infers marathonCount from legacy bestRun/marathonRuns without losing records)
const legacyBestOnly = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, player: 'bear-02', bestRun: 25.8, day: 3 })
}));
assert.equal(legacyBestOnly.bestRun, 25.8);
assert.equal(legacyBestOnly.marathonRuns.length, 1);
assert.equal(legacyBestOnly.marathonCount, 1);

const legacyMultiRuns = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    player: 'bear-01',
    bestRun: 22.1,
    marathonRuns: [
      { bearId: 'bear-01', name: '小濤', time: 22.1, day: 2 },
      { bearId: 'bear-01', name: '小濤', time: 24.3, day: 1 }
    ]
  })
}));
assert.equal(legacyMultiRuns.marathonCount, 2);
assert.equal(legacyMultiRuns.bestRun, 22.1);

// 10. Collection record & collection-linked dailyGoals save compatibility
const legacyCollectionStore = memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    player: 'bear-01',
    day: 4,
    treasures: ['pine-cone', 'pearl-shell'],
    fishCaught: ['salt-sardine'],
    dailyGoals: { day: 4, done: ['bake'], bonusClaimed: false }
  })
});
const legacyCollectionLoaded = readSave(legacyCollectionStore);
assert.deepEqual(legacyCollectionLoaded.treasures, ['pine-cone', 'pearl-shell']);
assert.deepEqual(legacyCollectionLoaded.fishCaught, ['salt-sardine']);
assert.deepEqual(legacyCollectionLoaded.dailyGoals, { day: 4, done: ['bake'], bonusClaimed: false });
const hintFromLegacy = pickMissingCollectionHint(legacyCollectionLoaded, { day: 4 });
assert.ok(hintFromLegacy && hintFromLegacy.id !== 'pine-cone' && hintFromLegacy.id !== 'pearl-shell' && hintFromLegacy.id !== 'salt-sardine');
const goalsFromLegacy = dailyGoalsForDay(4, legacyCollectionLoaded);
assert.equal(goalsFromLegacy.length, 3);

// Round-trip & sanitization of dailyGoals.collectionGoal
const collectionGoalSave = {
  ...freshSave(),
  day: 5,
  treasures: ['pine-cone'],
  fishCaught: ['salt-sardine'],
  dailyGoals: {
    day: 5,
    done: ['collect-treasure'],
    bonusClaimed: false,
    collectionGoal: {
      id: 'collect-treasure',
      icon: '🧭',
      label: '去「貝殼沙灘」一帶找找看未收藏的島嶼小物',
      targetKind: 'treasure',
      targetId: 'sea-glass',
      targetRoom: 'beach',
      hint: '貝殼沙灘一帶（清晨輪替）'
    }
  }
};
const colGoalStore = memStore();
assert.equal(writeSave(collectionGoalSave, colGoalStore), true);
const colGoalReloaded = readSave(colGoalStore);
assert.deepEqual(colGoalReloaded.treasures, ['pine-cone']);
assert.deepEqual(colGoalReloaded.fishCaught, ['salt-sardine']);
assert.deepEqual(colGoalReloaded.dailyGoals, collectionGoalSave.dailyGoals);

const badCollectionGoalLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 5,
    treasures: ['pine-cone'],
    fishCaught: ['sea-squid'],
    dailyGoals: {
      day: 5,
      done: ['fish'],
      bonusClaimed: false,
      collectionGoal: { id: 'evil-goal', label: 'bad', targetKind: 'unknown' }
    }
  })
}));
assert.deepEqual(badCollectionGoalLoaded.treasures, ['pine-cone']);
assert.deepEqual(badCollectionGoalLoaded.fishCaught, ['sea-squid']);
assert.deepEqual(badCollectionGoalLoaded.dailyGoals, { day: 5, done: ['fish'], bonusClaimed: false });

// 8. Player settings: defaults, round-trip, legacy save compatibility, and boundary safety
assert.deepEqual(DEFAULT_SETTINGS, { volume: 0.8, textSpeed: 'medium', fontSize: 'medium' });
assert.deepEqual(defaults.settings, DEFAULT_SETTINGS);
assert.equal(TEXT_SPEED_MS.slow > TEXT_SPEED_MS.medium && TEXT_SPEED_MS.medium > TEXT_SPEED_MS.fast, true);
assert.equal(FONT_SIZE_SCALE.small < FONT_SIZE_SCALE.medium && FONT_SIZE_SCALE.medium < FONT_SIZE_SCALE.large, true);

const settingsStore = memStore();
assert.equal(writeSave({ ...freshSave(), settings: { volume: 0, textSpeed: 'fast', fontSize: 'large' } }, settingsStore), true);
const settingsReloaded = readSave(settingsStore);
assert.deepEqual(settingsReloaded.settings, { volume: 0, textSpeed: 'fast', fontSize: 'large' });

// Legacy v1 save without settings field
const legacySaveLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'island', day: 3 })
}));
assert.deepEqual(legacySaveLoaded.settings, DEFAULT_SETTINGS);

// Boundary and invalid values
assert.deepEqual(sanitizeSettings(null), DEFAULT_SETTINGS);
assert.deepEqual(sanitizeSettings([]), DEFAULT_SETTINGS);
assert.deepEqual(sanitizeSettings({ volume: -0.5, textSpeed: 'turbo', fontSize: 'huge' }), { volume: 0, textSpeed: 'medium', fontSize: 'medium' });
assert.deepEqual(sanitizeSettings({ volume: 2.5, textSpeed: 'slow', fontSize: 'small' }), { volume: 1, textSpeed: 'slow', fontSize: 'small' });
assert.deepEqual(sanitizeSettings({ volume: Number.NaN, textSpeed: 123, fontSize: null }), DEFAULT_SETTINGS);
assert.deepEqual(sanitizeSettings({ volume: 0.3333 }), { volume: 0.33, textSpeed: 'medium', fontSize: 'medium' });
assert.deepEqual(sanitizeSettings({ volume: Infinity, textSpeed: '__proto__', fontSize: 'toString' }), DEFAULT_SETTINGS);

const corruptSettingsLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'island', day: 4, settings: 'corrupt' })
}));
assert.deepEqual(corruptSettingsLoaded.settings, DEFAULT_SETTINGS);

const protoSettingsLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    room: 'island',
    day: 4,
    settings: { volume: -2, textSpeed: 'constructor', fontSize: 'valueOf' }
  })
}));
assert.deepEqual(protoSettingsLoaded.settings, { volume: 0, textSpeed: 'medium', fontSize: 'medium' });

// Audio master volume clamping (mute to max + invalid fallback)
const soundCtrl = islandSound();
assert.equal(soundCtrl.getVolume(), 0.8);
assert.equal(soundCtrl.setVolume(0), 0);
assert.equal(soundCtrl.getVolume(), 0);
assert.equal(soundCtrl.setVolume(1), 1);
assert.equal(soundCtrl.setVolume(-0.3), 0);
assert.equal(soundCtrl.setVolume(2.5), 1);
assert.equal(soundCtrl.setVolume(Number.NaN), 0.8);

// 9b. Hidden exploration spots: discovery trigger, no-repeat guard, save round-trip & legacy save compatibility
assert.deepEqual(defaults.hiddenSpots, []);
const spots = getHiddenSpots();
assert.equal(spots.length, 8);

// Legacy v1 save without hiddenSpots field loads safely with empty list
const legacyNoHidden = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'island', day: 5, discovered: ['hall'] })
}));
assert.deepEqual(legacyNoHidden.hiddenSpots, []);
assert.deepEqual(legacyNoHidden.discovered, ['hall']);

// Proximity trigger only fires in matching scene, records once, and persists across save/reload
const hiddenState = freshSave();
const islandSpot = spots.find(s => s.room === 'island');
const beachSpot = spots.find(s => s.room === 'beach');
assert.ok(islandSpot && beachSpot);
assert.equal(findNearbyHiddenSpot('island', map.spawn[0], map.spawn[1], hiddenState), null);
assert.equal(findNearbyHiddenSpot('park', islandSpot.point[0], islandSpot.point[1], hiddenState), null);
const hitSpot = findNearbyHiddenSpot('island', islandSpot.point[0] + 6, islandSpot.point[1] - 6, hiddenState);
assert.equal(hitSpot?.id, islandSpot.id);
assert.equal(recordHiddenSpotDiscovery(hiddenState, hitSpot), true);
assert.equal(countDiscoveredHiddenSpots(hiddenState.hiddenSpots), 1);
// Walking near the same spot again does not re-trigger
assert.equal(findNearbyHiddenSpot('island', islandSpot.point[0], islandSpot.point[1], hiddenState), null);
assert.equal(recordHiddenSpotDiscovery(hiddenState, hitSpot), false);

// Write & reload preserves discovered hiddenSpots and deduplicates/sanitizes invalid entries
const hiddenStore = memStore();
assert.equal(writeSave(hiddenState, hiddenStore), true);
const hiddenReloaded = readSave(hiddenStore);
assert.deepEqual(hiddenReloaded.hiddenSpots, [islandSpot.id]);
assert.equal(findNearbyHiddenSpot('island', islandSpot.point[0], islandSpot.point[1], hiddenReloaded), null);
assert.equal(findNearbyHiddenSpot('beach', beachSpot.point[0], beachSpot.point[1], hiddenReloaded)?.id, beachSpot.id);

const dirtyHiddenLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, hiddenSpots: [islandSpot.id, '', 42, null, islandSpot.id, beachSpot.id] })
}));
assert.deepEqual(dirtyHiddenLoaded.hiddenSpots, [islandSpot.id, beachSpot.id]);

// Batch-2 hidden spots (#166): legacy batch-1 save loads cleanly and can still discover all batch-2 corners
const batch2Spot = spots.find(s => s.id === 'hall-north-meadow');
const beachEastSpot = spots.find(s => s.id === 'beach-east-cove');
const parkEastSpot = spots.find(s => s.id === 'park-east-meadow');
assert.ok(batch2Spot && beachEastSpot && parkEastSpot);
assert.ok(typeof batch2Spot.bearQuote === 'string' && batch2Spot.bearQuote.includes('胖胖'));
const legacyBatch1Loaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, hiddenSpots: ['lighthouse-overlook', 'beach-tidepool', 'park-clover-corner'] })
}));
assert.equal(countDiscoveredHiddenSpots(legacyBatch1Loaded.hiddenSpots), 3);
assert.equal(findNearbyHiddenSpot('island', batch2Spot.point[0], batch2Spot.point[1], legacyBatch1Loaded)?.id, batch2Spot.id);
assert.equal(findNearbyHiddenSpot('beach', beachEastSpot.point[0], beachEastSpot.point[1], legacyBatch1Loaded)?.id, beachEastSpot.id);
assert.equal(findNearbyHiddenSpot('park', parkEastSpot.point[0], parkEastSpot.point[1], legacyBatch1Loaded)?.id, parkEastSpot.id);
assert.equal(recordHiddenSpotDiscovery(legacyBatch1Loaded, batch2Spot), true);
assert.equal(countDiscoveredHiddenSpots(legacyBatch1Loaded.hiddenSpots), 4);

// 10. Fish catalog completion reward: persistence, legacy save migration, no-spam & incomplete guard
assert.equal(defaults.fishCatalogReward, null);

// Legacy v1 save without fishCatalogReward that already caught all fish loads memorial & skips repeat celebration
const legacyCompletedFishLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 8,
    player: 'bear-02',
    fishCaught: FISH_CATALOG.map(f => f.id)
  })
}));
assert.ok(legacyCompletedFishLoaded.fishCatalogReward, 'Legacy completed fish save should backfill fishCatalogReward');
assert.equal(legacyCompletedFishLoaded.fishCatalogReward.celebrated, true);
assert.equal(legacyCompletedFishLoaded.fishCatalogReward.legacy, true);
assert.notEqual(legacyCompletedFishLoaded.fishCatalogReward.speakerId, 'bear-02');
assert.ok(getFishCatalogMemorial(legacyCompletedFishLoaded)?.completed === true, 'Legacy completed save must expose journal memorial');
const afterLegacyFishCatch = recordFishCatch(legacyCompletedFishLoaded, 'salt-sardine', { day: 9 });
assert.equal(afterLegacyFishCatch.newlyCompleted, false, 'Legacy completed save must not re-trigger celebration spam');

// Incomplete saves (including bogus legacy fish IDs or tampered reward payload) never unlock reward/memorial
for (const incompleteCaught of [
  [],
  ['salt-sardine', 'coral-bream'],
  ['anchovy', 'sea-bream', 'x', 'y', 'z', 'w'],
  FISH_CATALOG.slice(0, -1).map(f => f.id)
]) {
  const tamperedLoaded = readSave(memStore({
    [SAVE_KEY]: JSON.stringify({
      version: 1,
      day: 6,
      fishCaught: incompleteCaught,
      fishCatalogReward: { completed: true, celebrated: true, completedDay: 3, speakerId: 'bear-01', line: 'fake' }
    })
  }));
  assert.equal(tamperedLoaded.fishCatalogReward, null, 'Incomplete fishCaught must clear tampered fishCatalogReward');
  assert.equal(getFishCatalogMemorial(tamperedLoaded), null);
}

// Completed save round-trips cleanly and sanitizes corrupt reward subfields without prototype pollution
const completedFishState = { ...freshSave(), player: 'bear-05', day: 11, fishCaught: FISH_CATALOG.slice(0, -1).map(f => f.id) };
const unlockRes = recordFishCatch(completedFishState, FISH_CATALOG[FISH_CATALOG.length - 1].id, { day: 11, minutes: 800 });
assert.equal(unlockRes.newlyCompleted, true);
const fishRewardStore = memStore();
assert.equal(writeSave(completedFishState, fishRewardStore), true);
const reloadedFishState = readSave(fishRewardStore);
assert.deepEqual(reloadedFishState.fishCatalogReward, completedFishState.fishCatalogReward);
assert.equal(recordFishCatch(reloadedFishState, 'sea-squid', { day: 12 }).newlyCompleted, false);

const corruptRewardLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 5,
    player: 'bear-04',
    fishCaught: FISH_CATALOG.map(f => f.id),
    fishCatalogReward: { speakerId: '__proto__', completedDay: -4, line: '   ' }
  })
}));
assert.equal(({}).polluted, undefined);
assert.ok(corruptRewardLoaded.fishCatalogReward);
assert.equal(corruptRewardLoaded.fishCatalogReward.completedDay, 5);
assert.ok(corruptRewardLoaded.fishCatalogReward.line.trim().length > 0);

// 11. Daily wish completion record: defaults, round-trip, legacy save migration, duplicate & gap safety
assert.deepEqual(defaults.dailyWishRecord, { totalCompleted: 0, completedDays: [], lastCongrats: null });

// Legacy save without dailyWishRecord and incomplete day loads cleanly with 0 count
const legacyNoWishLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 4,
    player: 'bear-01',
    dailyGoals: { day: 4, done: ['fish'], bonusClaimed: false }
  })
}));
assert.deepEqual(legacyNoWishLoaded.dailyWishRecord, { totalCompleted: 0, completedDays: [], lastCongrats: null });

// Legacy save without dailyWishRecord that already finished all 3 wishes backfills without duplicate counting
const legacyDoneWishLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 6,
    player: 'bear-03',
    dailyGoals: { day: 6, done: ['fish', 'bake', 'gift'], bonusClaimed: true }
  })
}));
assert.equal(legacyDoneWishLoaded.dailyWishRecord.totalCompleted, 1);
assert.deepEqual(legacyDoneWishLoaded.dailyWishRecord.completedDays, [6]);
assert.equal(recordDailyWishCompletion(legacyDoneWishLoaded, { day: 6 }).recorded, false);
assert.equal(legacyDoneWishLoaded.dailyWishRecord.totalCompleted, 1);

// Round-trip save after completing day 1 & day 3 (skipping day 2) keeps cumulative count
const wishSaveState = { ...freshSave(), player: 'bear-01', day: 1 };
for (const g of dailyGoalsForDay(1, wishSaveState)) completeDailyWishGoal(wishSaveState, g.id);
wishSaveState.day = 3;
wishSaveState.dailyGoals = { day: 3, done: [], bonusClaimed: false };
for (const g of dailyGoalsForDay(3, wishSaveState)) completeDailyWishGoal(wishSaveState, g.id);
const wishStore = memStore();
assert.equal(writeSave(wishSaveState, wishStore), true);
const wishReloaded = readSave(wishStore);
assert.deepEqual(wishReloaded.dailyWishRecord, wishSaveState.dailyWishRecord);
assert.equal(wishReloaded.dailyWishRecord.totalCompleted, 2);
assert.deepEqual(wishReloaded.dailyWishRecord.completedDays, [1, 3]);

// Corrupt / tampered / large dailyWishRecord sanitizes cleanly without prototype pollution or unbounded array
const corruptWishLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 10,
    dailyWishRecord: {
      totalCompleted: -5,
      completedDays: [5, -1, 5, 'bad', 2, 0, null],
      lastCongrats: { speakerId: '__proto__', line: '  ', day: -2 }
    }
  })
}));
assert.equal(({}).polluted, undefined);
assert.equal(corruptWishLoaded.dailyWishRecord.totalCompleted, 2);
assert.deepEqual(corruptWishLoaded.dailyWishRecord.completedDays, [2, 5]);
assert.equal(corruptWishLoaded.dailyWishRecord.lastCongrats, null);

const zeroTamperedWishLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 3,
    dailyWishRecord: {
      totalCompleted: 0,
      completedDays: [],
      lastCongrats: { speakerId: 'bear-01', speakerName: '小濤', line: 'fake', day: 3 }
    }
  })
}));
assert.equal(zeroTamperedWishLoaded.dailyWishRecord.lastCongrats, null);

const manyDaysWishLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 100,
    dailyWishRecord: {
      totalCompleted: 85,
      completedDays: Array.from({ length: 85 }, (_, i) => i + 1)
    }
  })
}));
assert.equal(manyDaysWishLoaded.dailyWishRecord.totalCompleted, 85);
assert.equal(manyDaysWishLoaded.dailyWishRecord.completedDays.length, MAX_WISH_HISTORY_DAYS);

// 12. Resident spontaneous approach record: defaults, round-trip, legacy save compatibility & sanitization
assert.deepEqual(defaults.residentApproach, { day: 1, count: 0, lastDay: 0, lastMinutes: null, lastBearId: null });

const legacyNoApproach = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 5, player: 'bear-01' })
}));
assert.deepEqual(legacyNoApproach.residentApproach, { day: 5, count: 0, lastDay: 0, lastMinutes: null, lastBearId: null });

const approachSaveState = {
  ...freshSave(),
  day: 4,
  player: 'bear-01',
  residentApproach: { day: 4, count: 2, lastDay: 4, lastMinutes: 615, lastBearId: 'bear-05' }
};
const approachStore = memStore();
assert.equal(writeSave(approachSaveState, approachStore), true);
assert.deepEqual(readSave(approachStore).residentApproach, approachSaveState.residentApproach);

const corruptApproachLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 6,
    residentApproach: { day: 2, count: 9, lastDay: -3, lastMinutes: 2000, lastBearId: '__proto__' }
  })
}));
assert.equal(({}).polluted, undefined);
assert.deepEqual(corruptApproachLoaded.residentApproach, { day: 6, count: 0, lastDay: 0, lastMinutes: null, lastBearId: null });
assert.deepEqual(sanitizeResidentApproach({ day: 3, count: 99, lastDay: 3, lastMinutes: 480, lastBearId: 'bear-03' }, 3), {
  day: 3,
  count: 20,
  lastDay: 3,
  lastMinutes: 480,
  lastBearId: 'bear-03'
});

// 13. Nickname system record: defaults, round-trip, legacy save compatibility & sanitization
assert.deepEqual(defaults.nicknames, { byBear: {}, declined: {}, interactions: {} });

const legacyNoNicknames = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 8, player: 'bear-01', friendship: { 'bear-02': 3 } })
}));
assert.deepEqual(legacyNoNicknames.nicknames, { byBear: {}, declined: {}, interactions: {} });

const nicknameSaveState = {
  ...freshSave(),
  day: 9,
  player: 'bear-01',
  nicknames: {
    byBear: { 'bear-02': { nickname: '慢步夥伴', acceptedDay: 6 } },
    declined: { 'bear-05': { day: 8, score: 6, count: 1 } },
    interactions: { 'bear-02': 7, 'bear-05': 6 }
  }
};
const nicknameStore = memStore();
assert.equal(writeSave(nicknameSaveState, nicknameStore), true);
assert.deepEqual(readSave(nicknameStore).nicknames, nicknameSaveState.nicknames);

const corruptNicknameLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 5,
    nicknames: {
      byBear: {
        '__proto__': { nickname: 'hacker', acceptedDay: 1 },
        'bear-99': { nickname: 'ghost', acceptedDay: 1 },
        'bear-03': { nickname: '   ', acceptedDay: 2 },
        'bear-04': { nickname: '  小書籤  ', acceptedDay: -4 }
      },
      declined: {
        'bear-01': { day: 0, score: -5, count: 99 },
        'unknown': { day: 2, score: 4, count: 1 }
      },
      interactions: {
        'bear-02': 1500,
        'bear-03': -3,
        'bear-04': 4.9,
        '__proto__': 8
      }
    }
  })
}));
assert.equal(({}).polluted, undefined);
assert.deepEqual(corruptNicknameLoaded.nicknames, {
  byBear: { 'bear-04': { nickname: '小書籤', acceptedDay: 1 } },
  declined: { 'bear-01': { day: 1, score: 0, count: 10 } },
  interactions: { 'bear-02': 999, 'bear-04': 4 }
});
assert.deepEqual(sanitizeNicknames(['bad']), { byBear: {}, declined: {}, interactions: {} });

// 14. Event letters & rain streak: defaults, legacy compatibility, round-trip, and sanitization
assert.deepEqual(defaults.eventLetters, []);
assert.deepEqual(defaults.rainStreak, { count: 0, lastRainDay: 0 });

const legacyNoLetters = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 12,
    player: 'bear-02',
    dailyWishRecord: { totalCompleted: 5, completedDays: [2, 5, 8, 10, 12] },
    fishCaught: ['bottle-note'],
    election: { term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', mayorPolicies: ['park'], winnerVotes: 4, winnerRate: 80, avgSupport: 70, standings: [] }
  })
}));
assert.deepEqual(legacyNoLetters.eventLetters, []);
assert.deepEqual(legacyNoLetters.rainStreak, { count: 0, lastRainDay: 0 });

const letterSaveState = { ...freshSave(), day: 5, player: 'bear-01' };
recordWeatherAndCheckRainLetter(letterSaveState, { day: 4, weather: 'rain' });
recordWeatherAndCheckRainLetter(letterSaveState, { day: 5, weather: 'rain' });
const wishEvt = triggerEventLetter(letterSaveState, 'daily-wish', { day: 5, totalCompleted: 3 });
assert.equal(wishEvt.triggered, true);
letterSaveState.lettersRead.push(wishEvt.letter.id);
const letterStore = memStore();
assert.equal(writeSave(letterSaveState, letterStore), true);
const letterReloaded = readSave(letterStore);
assert.deepEqual(letterReloaded.rainStreak, { count: 2, lastRainDay: 5 });
assert.equal(letterReloaded.eventLetters.length, 2);
assert.equal(letterReloaded.eventLetters.find(l => l.id === wishEvt.letter.id)?.read, true);
assert.equal(letterReloaded.eventLetters.find(l => l.scenario === 'rain-streak')?.read, false);

const corruptLettersLoaded = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 4,
    lettersRead: ['evt:rare-fish:day-3'],
    rainStreak: { count: -2, lastRainDay: 'bad' },
    eventLetters: [
      null,
      { scenario: 'unknown-event', day: 2, senderId: 'bear-02', pages: ['x'] },
      { scenario: 'rare-fish', day: 0, senderId: 'bear-02', pages: ['x'] },
      { scenario: 'rare-fish', day: 3, senderId: '__proto__', pages: ['x'] },
      { scenario: 'rare-fish', day: 3, senderId: 'bear-03', pages: ['   '] },
      { scenario: 'rare-fish', day: 3, senderId: 'bear-03', pages: ['釣到稀有魚了！'], read: false },
      { scenario: 'rare-fish', day: 3, senderId: 'bear-04', pages: ['重複同一天應被過濾'], read: false }
    ]
  })
}));
assert.equal(({}).polluted, undefined);
assert.deepEqual(corruptLettersLoaded.rainStreak, { count: 0, lastRainDay: 0 });
assert.equal(corruptLettersLoaded.eventLetters.length, 1);
assert.equal(corruptLettersLoaded.eventLetters[0].senderId, 'bear-03');
assert.equal(corruptLettersLoaded.eventLetters[0].read, true, 'lettersRead should sync read status on load');

// 15. Daily shop specials (#65): legacy save compatibility, bag treat round-trip, & policy claim count
const legacyShopSave = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 3,
    player: 'bear-01',
    bag: ['honey-croissant'],
    shopClaimedToday: ['bakery']
  })
}));
const legacySpecials = getDailyShopSpecialsSummary(legacyShopSave);
assert.equal(legacySpecials.day, 3);
assert.equal(legacySpecials.badge, '今日特選');
assert.equal(legacySpecials.specials.length, 2);
assert.equal(legacySpecials.specials.find(s => s.shop === 'bakery')?.claimed, true);
assert.equal(legacySpecials.specials.find(s => s.shop === 'grocer')?.claimed, false);
assert.equal(dailyShopSpecial('bakery', 3)?.treatId, 'honey-croissant');

const cafePolicyShopState = {
  ...legacyShopSave,
  election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', mayorPolicies: ['cafe'], winnerVotes: 4, winnerRate: 80, avgSupport: 70, standings: [] }
};
const cafePolicySpecials = getDailyShopSpecialsSummary(cafePolicyShopState);
assert.equal(cafePolicySpecials.specials.find(s => s.shop === 'bakery')?.maxClaims, 2);
assert.equal(cafePolicySpecials.specials.find(s => s.shop === 'bakery')?.claimed, false);

// 16. Tomorrow weather forecast (#66): legacy save backfill & forecast-to-next-day consistency
for (const legacyDay of [1, 2, 3, 4]) {
  const legacyNoForecast = readSave(memStore({
    [SAVE_KEY]: JSON.stringify({ version: 1, day: legacyDay, weather: 'sunny' })
  }));
  assert.equal(legacyNoForecast.tomorrowWeather, predictWeatherForDay(legacyDay), `Legacy save day ${legacyDay} must backfill deterministic tomorrowWeather`);
}
const corruptForecast = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 2, tomorrowWeather: '__proto__' })
}));
assert.equal(({}).polluted, undefined);
assert.equal(corruptForecast.tomorrowWeather, predictWeatherForDay(2));

let sleepCycleState = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 1, weather: 'sunny' })
}));
for (let step = 0; step < 5; step += 1) {
  const forecast = getTomorrowWeatherForecast(sleepCycleState);
  const actualTomorrow = resolveTomorrowWeather(sleepCycleState);
  assert.equal(forecast.weather, actualTomorrow);
  sleepCycleState = {
    ...sleepCycleState,
    day: sleepCycleState.day + 1,
    weather: actualTomorrow,
    tomorrowWeather: predictWeatherForDay(sleepCycleState.day + 1)
  };
  assert.equal(sleepCycleState.weather, forecast.weather, 'Actual next-day weather must match prior forecast');
}

// 17. Weekly journal (#94): defaults, legacy fallback, sanitizer bounds, and milestone round-trip
assert.deepEqual(defaults.weeklyJournal, []);
const legacyEmptyWeekly = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 10, player: 'bear-01' })
}));
assert.deepEqual(legacyEmptyWeekly.weeklyJournal, []);
const legacyEmptySummary = buildWeeklyJournalSummary(legacyEmptyWeekly);
assert.equal(legacyEmptySummary.hasRecords, false);
assert.ok(legacyEmptySummary.emptyMessage.length > 0);

const dirtyWeekly = sanitizeWeeklyJournal([
  null,
  'bad',
  { week: 0, wishNew: 3 },
  { week: -2, fishNew: 2 },
  { week: 1, wishNew: 0, fishNew: 0 }, // all zero -> dropped
  { week: 2, wishNew: 4, fishNew: -1, treasureNew: 200 },
  { week: 2, wishNew: 5, spotNew: 2 }, // duplicate week merged & clamped
  ...Array.from({ length: 16 }, (_, i) => ({ week: i + 3, wishNew: 1 }))
]);
assert.equal(dirtyWeekly.length, MAX_WEEKLY_JOURNAL_WEEKS);
assert.equal(dirtyWeekly[0].week, 7);
assert.equal(dirtyWeekly[dirtyWeekly.length - 1].week, 18);

let weeklyState = { ...freshSave(), player: 'bear-01', day: 2 };
recordFishCatch(weeklyState, FISH_CATALOG[0].id, { day: 2 });
recordWeeklyMilestone(weeklyState, 'treasureNew', 3);
recordDailyWishCompletion(weeklyState, { day: 5 });
weeklyState.day = 9;
recordFishCatch(weeklyState, FISH_CATALOG[1].id, { day: 9 });
const weeklyStore = memStore();
assert.equal(writeSave(weeklyState, weeklyStore), true);
const weeklyReloaded = readSave(weeklyStore);
assert.equal(weeklyReloaded.weeklyJournal.length, 2);
assert.equal(weeklyReloaded.weeklyJournal[0].week, 1);
assert.equal(weeklyReloaded.weeklyJournal[0].fishNew, 1);
assert.equal(weeklyReloaded.weeklyJournal[0].treasureNew, 1);
assert.equal(weeklyReloaded.weeklyJournal[0].wishNew, 1);
assert.equal(weeklyReloaded.weeklyJournal[1].week, 2);
assert.equal(weeklyReloaded.weeklyJournal[1].fishNew, 1);
const weeklyReloadedSummary = buildWeeklyJournalSummary(weeklyReloaded);
assert.equal(weeklyReloadedSummary.hasRecords, true);
assert.equal(weeklyReloadedSummary.entries.length, 2);
assert.equal(weeklyReloadedSummary.entries[0].week, 2);
assert.equal(weeklyReloadedSummary.entries[1].week, 1);
assert.equal(weeklyReloadedSummary.entries[1].isCompleted, true);

// 18. Location postcards (#98): defaults, legacy compatibility, round-trip, reply persistence, and sanitizer bounds
assert.deepEqual(defaults.postcards, { day: 1, sentToday: [], pending: [], totalSent: 0 });
const legacyNoPostcards = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 8, player: 'bear-01' })
}));
assert.deepEqual(legacyNoPostcards.postcards, { day: 8, sentToday: [], pending: [], totalSent: 0 });

const pcSaveState = { ...freshSave(), day: 6, player: 'bear-01' };
sendLocationPostcard(pcSaveState, 'beach', 'bear-02', { day: 6 });
sendLocationPostcard(pcSaveState, 'harbor', 'bear-05', { day: 6 });
advancePostcardReplies(pcSaveState, 120);
deliverDuePostcardReplies(pcSaveState, { day: 6 });
pcSaveState.lettersRead.push('evt:postcard-reply:day-6:beach:bear-02');
const pcStore = memStore();
assert.equal(writeSave(pcSaveState, pcStore), true);
const pcReloaded = readSave(pcStore);
assert.equal(pcReloaded.postcards.day, 6);
assert.equal(pcReloaded.postcards.sentToday.length, 2);
assert.equal(pcReloaded.postcards.pending.length, 0);
assert.equal(pcReloaded.postcards.totalSent, 2);
const pcLetters = pcReloaded.eventLetters.filter(l => l.scenario === 'postcard-reply');
assert.equal(pcLetters.length, 2, 'Two distinct postcard replies on same day must survive save reload');
assert.equal(pcLetters.find(l => l.senderId === 'bear-02')?.read, true);
assert.equal(pcLetters.find(l => l.senderId === 'bear-05')?.read, false);

const dirtyPostcards = sanitizePostcards({
  day: 4,
  totalSent: -5,
  sentToday: [
    null,
    { recipientId: '__proto__', sceneId: 'beach' },
    { recipientId: 'bear-02', sceneId: 'bad-scene' },
    { recipientId: 'bear-02', sceneId: 'beach' },
    { recipientId: 'bear-02', sceneId: 'cafe' },
    { recipientId: 'bear-03', sceneId: 'park' },
    { recipientId: 'bear-04', sceneId: 'harbor' }
  ],
  pending: Array.from({ length: 10 }, (_, i) => ({
    id: 'evt:postcard-reply:day-5:beach:bear-0' + ((i % 5) + 1) + ':' + i,
    sentDay: 5,
    sceneId: i % 2 ? 'beach' : 'lighthouse',
    recipientId: 'bear-0' + ((i % 5) + 1),
    waitMinutes: 99999
  }))
}, 5);
assert.equal(({}).polluted, undefined);
assert.equal(dirtyPostcards.day, 5);
assert.deepEqual(dirtyPostcards.sentToday, [], 'Stale sentToday from prior day must clear on load');
assert.equal(dirtyPostcards.totalSent, 0);
assert.equal(dirtyPostcards.pending.length, MAX_PENDING_POSTCARDS);
assert.ok(dirtyPostcards.pending.every(p => p.waitMinutes <= 1440));
const sameDayClean = sanitizePostcards({
  day: 5,
  totalSent: 3,
  sentToday: [
    { recipientId: 'bear-02', sceneId: 'beach' },
    { recipientId: 'bear-02', sceneId: 'cafe' },
    { recipientId: 'bear-03', sceneId: 'park' },
    { recipientId: 'bear-04', sceneId: 'harbor' }
  ]
}, 5);
assert.equal(sameDayClean.sentToday.length, POSTCARD_DAILY_LIMIT);

// Policy rally save round-trip, legacy default & corrupt cleanup (#104)
assert.deepEqual(defaults.policyRally, { term: 2, count: 0, lastDay: 0, lastMinutes: null, lastCampaignDay: 0, summaries: [] });
const rallyStore = memStore();
const rallyState = {
  ...freshSave(),
  day: 4,
  ongoingElectionDay: 2,
  policyRally: {
    term: 2,
    count: 1,
    lastDay: 4,
    lastMinutes: 560,
    lastCampaignDay: 1,
    summaries: [{
      term: 2,
      campaignDay: 1,
      islandDay: 4,
      windowId: 'morning',
      speeches: [
        { bearId: 'bear-01', policyId: 'festival' },
        { bearId: 'bear-03', policyId: 'park' },
        { bearId: 'bear-04', policyId: 'library' }
      ]
    }]
  }
};
assert.equal(writeSave(rallyState, rallyStore), true);
const rallyReloaded = readSave(rallyStore);
assert.equal(rallyReloaded.policyRally.count, 1);
assert.equal(rallyReloaded.policyRally.lastMinutes, 560);
assert.equal(rallyReloaded.policyRally.summaries.length, 1);
assert.equal(rallyReloaded.policyRally.summaries[0].speeches[0].policyId, 'festival');

const dirtyRally = sanitizePolicyRally({
  term: 1,
  count: 99,
  lastDay: -4,
  lastMinutes: 1500,
  lastCampaignDay: 9,
  summaries: [
    null,
    { campaignDay: 1, speeches: [{ bearId: '__proto__', policyId: 'park' }] },
    ...Array.from({ length: 6 }, (_, idx) => ({
      term: 2,
      campaignDay: (idx % 3) + 1,
      islandDay: idx + 1,
      windowId: idx % 2 ? 'afternoon' : 'bad-window',
      speeches: [{ bearId: 'bear-01', policyId: 'cafe' }, { bearId: 'bear-99', policyId: 'park' }]
    }))
  ]
}, 2);
assert.equal(({}).polluted, undefined);
assert.equal(dirtyRally.term, 2);
assert.equal(dirtyRally.count, POLICY_RALLY_MAX_PER_CAMPAIGN);
assert.equal(dirtyRally.lastDay, 0);
assert.equal(dirtyRally.lastMinutes, null);
assert.equal(dirtyRally.lastCampaignDay, 0);
assert.equal(dirtyRally.summaries.length, MAX_POLICY_RALLY_SUMMARIES);
assert.ok(dirtyRally.summaries.every(s => s.speeches.length === 1 && s.speeches[0].bearId === 'bear-01'));

// Candidate support save round-trip, legacy default & corrupt cleanup (#105)
assert.deepEqual(defaults.candidateSupport, { term: 2, byBear: {} });
const supStore = memStore();
const supSaveState = {
  ...freshSave(),
  day: 4,
  ongoingElectionDay: 2,
  candidateSupport: {
    term: 2,
    byBear: {
      'bear-01': { campaignDay: 2, islandDay: 4 },
      'bear-03': { campaignDay: 1, islandDay: 4 }
    }
  }
};
assert.equal(writeSave(supSaveState, supStore), true);
const supReloaded = readSave(supStore);
assert.deepEqual(supReloaded.candidateSupport, {
  term: 2,
  byBear: {
    'bear-01': { campaignDay: 2, islandDay: 4 },
    'bear-03': { campaignDay: 1, islandDay: 4 }
  }
});

const legacyNoSupportStore = memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'island', day: 5, player: 'bear-02' })
});
assert.deepEqual(readSave(legacyNoSupportStore).candidateSupport, { term: 2, byBear: {} });

const dirtySupport = sanitizeCandidateSupport({
  term: 1,
  byBear: {
    '__proto__': { campaignDay: 1, islandDay: 1 },
    'bear-01': { campaignDay: 2, islandDay: 3 },
    'bear-03': { campaignDay: 9, islandDay: 1 },
    'bear-04': { campaignDay: 1, islandDay: 0 },
    'bear-99': { campaignDay: 1, islandDay: 1 }
  }
}, 2);
assert.equal(({}).polluted, undefined);
assert.equal(dirtySupport.term, 2);
assert.deepEqual(dirtySupport.byBear, {});

const dirtyEntriesSameTerm = sanitizeCandidateSupport({
  term: 3,
  byBear: {
    '__proto__': { campaignDay: 1, islandDay: 1 },
    'bear-01': { campaignDay: 2, islandDay: 3 },
    'bear-03': { campaignDay: 9, islandDay: 1 },
    'bear-04': { campaignDay: 1, islandDay: 0 },
    'bear-99': { campaignDay: 1, islandDay: 1 }
  }
}, 3);
assert.deepEqual(dirtyEntriesSameTerm, {
  term: 3,
  byBear: {
    'bear-01': { campaignDay: 2, islandDay: 3 }
  }
});

// Opening-night election ceremony save round-trip, legacy default & corrupt cleanup (#106)
assert.deepEqual(defaults.electionCeremony, { celebratedTerm: 0, summaries: [] });
const cerStore = memStore();
const cerSaveState = {
  ...freshSave(),
  day: 7,
  election: {
    term: 2,
    electedDay: 7,
    mayorId: 'bear-01',
    mayorName: '小濤',
    mayorPolicies: ['festival', 'cafe', 'transit'],
    activeEffects: [],
    winnerVotes: 4,
    winnerRate: 67,
    avgSupport: 72,
    playerId: 'bear-01',
    playerWon: true,
    standings: []
  },
  electionCeremony: {
    celebratedTerm: 2,
    summaries: [{
      term: 2,
      islandDay: 7,
      mayorId: 'bear-01',
      mayorName: '小濤',
      runnerUpIds: ['bear-03', 'bear-04']
    }]
  }
};
assert.equal(writeSave(cerSaveState, cerStore), true);
const cerReloaded = readSave(cerStore);
assert.equal(cerReloaded.electionCeremony.celebratedTerm, 2);
assert.equal(cerReloaded.electionCeremony.summaries.length, 1);
assert.deepEqual(cerReloaded.electionCeremony.summaries[0].runnerUpIds, ['bear-03', 'bear-04']);

// Legacy save with an existing election (no electionCeremony field) safely marks that term celebrated
const legacyWithElection = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    room: 'island',
    day: 5,
    election: { term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', winnerVotes: 4, winnerRate: 67, avgSupport: 68, standings: [] }
  })
}));
assert.deepEqual(legacyWithElection.electionCeremony, { celebratedTerm: 2, summaries: [] });

// Legacy save without election loads clean defaults
const legacyNoCeremony = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, room: 'island', day: 3 })
}));
assert.deepEqual(legacyNoCeremony.electionCeremony, { celebratedTerm: 0, summaries: [] });

// Corrupt electionCeremony sanitization & bounds
const dirtyCeremony = sanitizeElectionCeremony({
  celebratedTerm: -5,
  summaries: [
    null,
    { term: 1, mayorId: 'bear-01' },
    { term: 2, mayorId: '__proto__' },
    ...Array.from({ length: 6 }, (_, i) => ({
      term: 2 + i,
      islandDay: 4 + i,
      mayorId: 'bear-01',
      mayorName: '小濤',
      runnerUpIds: ['bear-01', 'bear-03', '__proto__', 'bear-03', 'bear-04']
    }))
  ]
});
assert.equal(({}).polluted, undefined);
assert.equal(dirtyCeremony.celebratedTerm, 0);
assert.equal(dirtyCeremony.summaries.length, MAX_ELECTION_CEREMONY_SUMMARIES);
assert.deepEqual(dirtyCeremony.summaries[0].runnerUpIds, ['bear-03', 'bear-04']);

// Mayor inauguration save round-trip, legacy default & corrupt cleanup (#107)
assert.deepEqual(defaults.mayorInauguration, { celebratedTerm: 0, summaries: [] });
const inaugStore = memStore();
const inaugSaveState = {
  ...freshSave(),
  day: 7,
  election: cerSaveState.election,
  mayorInauguration: {
    celebratedTerm: 2,
    summaries: [{
      term: 2,
      islandDay: 7,
      mayorId: 'bear-01',
      mayorName: '小濤',
      congratulatorId: 'bear-02',
      mayorPolicies: ['festival', 'cafe', 'transit']
    }]
  }
};
assert.equal(writeSave(inaugSaveState, inaugStore), true);
const inaugReloaded = readSave(inaugStore);
assert.equal(inaugReloaded.mayorInauguration.celebratedTerm, 2);
assert.equal(inaugReloaded.mayorInauguration.summaries.length, 1);
assert.equal(inaugReloaded.mayorInauguration.summaries[0].congratulatorId, 'bear-02');
assert.deepEqual(inaugReloaded.mayorInauguration.summaries[0].mayorPolicies, ['festival', 'cafe', 'transit']);

// Legacy saves with/without election load safe defaults for mayorInauguration
assert.deepEqual(legacyWithElection.mayorInauguration, { celebratedTerm: 2, summaries: [] });
assert.deepEqual(legacyNoCeremony.mayorInauguration, { celebratedTerm: 0, summaries: [] });

// Corrupt mayorInauguration sanitization & bounds
const dirtyInaug = sanitizeMayorInauguration({
  celebratedTerm: -3,
  summaries: [
    null,
    { term: 1, mayorId: 'bear-01' },
    { term: 2, mayorId: '__proto__' },
    ...Array.from({ length: 6 }, (_, i) => ({
      term: 2 + i,
      islandDay: 4 + i,
      mayorId: 'bear-01',
      mayorName: '小濤',
      congratulatorId: i === 0 ? 'bear-01' : 'bear-03',
      mayorPolicies: ['park', 'bad-policy', 'park', 'eco']
    }))
  ]
});
assert.equal(({}).polluted, undefined);
assert.equal(dirtyInaug.celebratedTerm, 0);
assert.equal(dirtyInaug.summaries.length, MAX_MAYOR_INAUGURATION_SUMMARIES);
assert.equal(dirtyInaug.summaries[0].congratulatorId, 'bear-03');
assert.deepEqual(dirtyInaug.summaries[0].mayorPolicies, ['park', 'eco']);

// Clothing wardrobe & outfit save round-trip, legacy defaults, sanitize, and try-on workflow (#126)
assert.deepEqual(defaults.wardrobe, []);
assert.deepEqual(defaults.outfit, { hat: null, scarf: null });

// Legacy save missing wardrobe/outfit fields safely initializes empty defaults
assert.deepEqual(legacyNoCeremony.wardrobe, []);
assert.deepEqual(legacyNoCeremony.outfit, { hat: null, scarf: null });

// Corrupt / unknown / wrong-slot / prototype pollution cleanup
assert.deepEqual(
  sanitizeWardrobe(['straw-hat', 'unknown-hat', 'straw-hat', '__proto__', 123, null, 'moss-check-scarf']),
  ['straw-hat', 'moss-check-scarf']
);
assert.deepEqual(
  sanitizeOutfit({ hat: 'moss-check-scarf', scarf: 'unknown-scarf', __proto__: { polluted: true }, extra: 'straw-hat' }),
  { hat: null, scarf: null }
);
assert.equal(({}).polluted, undefined);

const dirtyOutfitSave = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    room: 'clothing-shop',
    x: 450,
    y: 245,
    wardrobe: ['berry-beanie', 'bad-item', 'berry-beanie', 'sunset-coral-scarf'],
    outfit: { hat: 'berry-beanie', scarf: 'straw-hat' }
  })
}));
assert.deepEqual(dirtyOutfitSave.wardrobe, ['berry-beanie', 'sunset-coral-scarf']);
assert.deepEqual(dirtyOutfitSave.outfit, { hat: 'berry-beanie', scarf: null });

// Try-on cancel restores original outfit without modifying wardrobe
const outfitPlayState = freshSave();
confirmTryOnItem(outfitPlayState, 'straw-hat');
assert.deepEqual(outfitPlayState.wardrobe, ['straw-hat']);
assert.deepEqual(outfitPlayState.outfit, { hat: 'straw-hat', scarf: null });

const trySession = createTryOnSession(outfitPlayState);
previewClothingItem(trySession, 'berry-beanie');
previewClothingItem(trySession, 'cream-stripe-scarf');
assert.deepEqual(trySession.previewOutfit, { hat: 'berry-beanie', scarf: 'cream-stripe-scarf' });
cancelTryOnSession(trySession, outfitPlayState);
assert.deepEqual(outfitPlayState.outfit, { hat: 'straw-hat', scarf: null }, 'cancel try-on must restore original outfit');
assert.deepEqual(outfitPlayState.wardrobe, ['straw-hat'], 'cancel try-on must not add items to wardrobe');

// Confirming try-on adds new items to wardrobe and equips at most 1 per category
const trySession2 = createTryOnSession(outfitPlayState);
previewClothingItem(trySession2, 'seabreeze-beret');
previewClothingItem(trySession2, 'moss-check-scarf');
const confirmedOutfit = confirmTryOnOutfit(outfitPlayState, trySession2.previewOutfit);
assert.deepEqual(confirmedOutfit.addedIds, ['seabreeze-beret', 'moss-check-scarf']);
assert.deepEqual(outfitPlayState.wardrobe, ['straw-hat', 'seabreeze-beret', 'moss-check-scarf']);
assert.deepEqual(outfitPlayState.outfit, { hat: 'seabreeze-beret', scarf: 'moss-check-scarf' });

// Equipping owned item in same category keeps only one item equipped per category
assert.equal(equipWardrobeItem(outfitPlayState, 'straw-hat').ok, true);
assert.deepEqual(outfitPlayState.outfit, { hat: 'straw-hat', scarf: 'moss-check-scarf' });
assert.equal(equipWardrobeItem(outfitPlayState, 'berry-beanie').ok, false, 'cannot equip unowned item from wardrobe');

// Unequipping clears category cleanly
unequipClothingCategory(outfitPlayState, 'hat');
assert.deepEqual(outfitPlayState.outfit, { hat: null, scarf: 'moss-check-scarf' });
unequipClothingCategory(outfitPlayState, 'scarf');
assert.deepEqual(outfitPlayState.outfit, { hat: null, scarf: null });

// Round-trip writeSave -> readSave preserves wardrobe and outfit
equipWardrobeItem(outfitPlayState, 'seabreeze-beret');
equipWardrobeItem(outfitPlayState, 'moss-check-scarf');
const outfitStore = memStore();
assert.equal(writeSave(outfitPlayState, outfitStore), true);
const outfitReloaded = readSave(outfitStore);
assert.deepEqual(outfitReloaded.wardrobe, ['straw-hat', 'seabreeze-beret', 'moss-check-scarf']);
assert.deepEqual(outfitReloaded.outfit, { hat: 'seabreeze-beret', scarf: 'moss-check-scarf' });
assert.ok(clothingItems().length >= 10);

// Clothing outfitCommentedToday & off-season retention (#127)
assert.deepEqual(defaults.outfitCommentedToday, { day: 1, bears: [] });
assert.deepEqual(legacyNoCeremony.outfitCommentedToday, { day: 3, bears: [] });

assert.deepEqual(
  sanitizeOutfitCommentedToday({ day: 5, bears: ['bear-01', 'bear-99', 'bear-01', '__proto__', 'bear-03'] }, 5),
  { day: 5, bears: ['bear-01', 'bear-03'] }
);
assert.deepEqual(
  sanitizeOutfitCommentedToday({ day: 4, bears: ['bear-01'] }, 5),
  { day: 5, bears: [] },
  'mismatched day clears prior outfit comments'
);
assert.deepEqual(sanitizeOutfitCommentedToday({ __proto__: { polluted: true } }, 2), { day: 2, bears: [] });
assert.equal(({}).polluted, undefined);

// Out-of-season clothing items stay preserved in wardrobe and outfit across season changes
const offSeasonStore = memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 15, // autumn
    wardrobe: ['sakura-beret', 'snowpine-scarf', 'straw-hat'],
    outfit: { hat: 'sakura-beret', scarf: 'snowpine-scarf' },
    outfitCommentedToday: { day: 15, bears: ['bear-02', 'bad-bear', 'bear-02'] }
  })
});
const offSeasonLoaded = readSave(offSeasonStore);
assert.deepEqual(offSeasonLoaded.wardrobe, ['sakura-beret', 'snowpine-scarf', 'straw-hat']);
assert.deepEqual(offSeasonLoaded.outfit, { hat: 'sakura-beret', scarf: 'snowpine-scarf' });
assert.deepEqual(offSeasonLoaded.outfitCommentedToday, { day: 15, bears: ['bear-02'] });

// Island visible milestones derive purely from existing permanent progress (#134)
assert.equal(unlockedIslandDecorations(defaults).length, 0, 'fresh save starts with 0 unlocked decorations');
assert.equal(unlockedIslandDecorations(legacyNoCeremony).length, 0, 'legacy save with no progress unlocks 0 decorations');
assert.equal(evaluateIslandMilestone({ condition: { type: 'unknown', min: 1 } }, defaults), false);

const legacyProgressSave = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 8,
    dailyWishRecord: { totalCompleted: 3, completedDays: [1, 4, 7] },
    treasures: TREASURES.slice(0, 6).map(t => t.id),
    fishCaught: FISH_CATALOG.map(f => f.id),
    hiddenSpots: ['beach-tidepool'],
    postcards: { day: 8, sentToday: [], pending: [], totalSent: 2 },
    wardrobe: ['straw-hat'],
    marathonCount: 1
  })
}));
const unlockedAll = unlockedIslandDecorations(legacyProgressSave);
assert.equal(unlockedAll.length, islandMilestoneSpots().length, 'full milestone progress unlocks all fixed spots');
assert.ok(unlockedIslandDecorations(legacyProgressSave, 'beach').some(s => s.id === 'beach-sunset-garland'));

// Legacy save with bonusClaimed && 3 done (pre-dailyWishRecord) still unlocks first plaza flower milestone
const legacyWishBonusSave = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 4,
    dailyGoals: { day: 4, done: ['a', 'b', 'c'], bonusClaimed: true }
  })
}));
assert.ok(unlockedIslandDecorations(legacyWishBonusSave).some(s => s.id === 'plaza-flower-west'));

// Harbor visitor gift day persistence & legacy compatibility (#139)
const legacyNoVisitorGift = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 5, player: 'bear-01' })
}));
assert.equal(legacyNoVisitorGift.visitorGiftDay, 0, 'legacy save missing visitorGiftDay defaults to 0');
assert.deepEqual(legacyNoVisitorGift.dailySurprise, { day: 0, id: null, seen: false, wishLabel: '' }, 'legacy save missing dailySurprise defaults cleanly');
assert.deepEqual(legacyNoVisitorGift.surprisesSeen, [], 'legacy save missing surprisesSeen defaults to []');

const visitorGiftStore = memStore();
writeSave({ ...freshSave(), day: 5, visitorGiftDay: 5, bag: ['sea-latte'] }, visitorGiftStore);
const visitorGiftLoaded = readSave(visitorGiftStore);
assert.equal(visitorGiftLoaded.visitorGiftDay, 5, 'valid visitorGiftDay persists across save/load');
assert.deepEqual(visitorGiftLoaded.bag, ['sea-latte']);

for (const badGiftDay of [-1, 2.5, 'today', null]) {
  const sanitized = readSave(memStore({ [SAVE_KEY]: JSON.stringify({ version: 1, visitorGiftDay: badGiftDay }) }));
  assert.equal(sanitized.visitorGiftDay, 0, 'invalid visitorGiftDay sanitizes to 0');
}

// Daily surprise state round-trip & sanitization (#144)
assert.deepEqual(defaults.dailySurprise, { day: 0, id: null, seen: false, wishLabel: '' });
assert.deepEqual(defaults.surprisesSeen, []);

const surpriseStore = memStore();
writeSave({
  ...freshSave(),
  day: 4,
  dailySurprise: { day: 4, id: 'meteor-shower', seen: true, wishLabel: '願小熊島一直安穩溫柔' },
  surprisesSeen: ['plaza-rainbow', 'meteor-shower']
}, surpriseStore);
const surpriseLoaded = readSave(surpriseStore);
assert.deepEqual(surpriseLoaded.dailySurprise, { day: 4, id: 'meteor-shower', seen: true, wishLabel: '願小熊島一直安穩溫柔' });
assert.deepEqual(surpriseLoaded.surprisesSeen, ['plaza-rainbow', 'meteor-shower']);

const corruptSurprise = readSave(memStore({
  [SAVE_KEY]: '{"version":1,"day":3,"dailySurprise":{"day":-2,"id":"","seen":true,"__proto__":{"polluted":true}},"surprisesSeen":["beach-bottle",123,"beach-bottle",""]}'
}));
assert.deepEqual(corruptSurprise.dailySurprise, { day: 0, id: null, seen: false, wishLabel: '' });
assert.deepEqual(corruptSurprise.surprisesSeen, ['beach-bottle']);
assert.equal(({}).polluted, undefined);

// Hall collection showcase pure derivation (#146): empty, partial, full, malformed inputs & legacy save compatibility
const emptyShowcase = buildHallCollectionShowcase(defaults);
assert.equal(emptyShowcase.totalCollectedScore, 0);
assert.equal(emptyShowcase.completedCatalogs, 0);
assert.equal(emptyShowcase.entries.length, 5);
assert.equal(emptyShowcase.entries.find(e => e.id === 'treasures').collected, 0);
assert.match(emptyShowcase.entries.find(e => e.id === 'treasures').note, /慢慢遇見/);
assert.match(emptyShowcase.headline, /暖木框|慢慢/);

const partialShowcase = buildHallCollectionShowcase({
  treasures: [TREASURES[0].id, TREASURES[1].id, 'bad-id', TREASURES[0].id],
  fishCaught: [FISH_CATALOG[0].id],
  surprisesSeen: ['meteor-shower', 'plaza-rainbow'],
  postcards: { day: 4, totalSent: 3 },
  dailyWishRecord: { totalCompleted: 2 }
}, { albumCount: 2, surpriseTotal: 5 });
assert.equal(partialShowcase.entries.find(e => e.id === 'treasures').collected, 2);
assert.equal(partialShowcase.entries.find(e => e.id === 'fishes').collected, 1);
assert.equal(partialShowcase.entries.find(e => e.id === 'surprises').collected, 2);
assert.equal(partialShowcase.entries.find(e => e.id === 'postcards').collected, 3);
assert.match(partialShowcase.entries.find(e => e.id === 'postcards').progressLabel, /相簿 2 張/);
assert.equal(partialShowcase.entries.find(e => e.id === 'wishes').collected, 2);
assert.equal(partialShowcase.totalCollectedScore, 10);
assert.ok(partialShowcase.entries.find(e => e.id === 'treasures').items[0].image);
assert.ok(emptyShowcase.headline.length <= 24);
assert.ok(emptyShowcase.entries.every(e => typeof e.note === 'string' && e.note.length <= 24 && typeof e.detailNote === 'string' && e.detailNote.length >= e.note.length));

const fullShowcase = buildHallCollectionShowcase({
  treasures: TREASURES.map(t => t.id),
  fishCaught: FISH_CATALOG.map(f => f.id),
  surprisesSeen: ['meteor-shower', 'beach-bottle', 'plaza-rainbow', 'rare-butterflies', 'lighthouse-ship'],
  postcards: { day: 10, totalSent: 5 },
  dailyWishRecord: { totalCompleted: 7 }
}, { surpriseTotal: 5 });
assert.equal(fullShowcase.completedCatalogs, 3);
assert.ok(fullShowcase.entries.every(e => e.complete === true));

for (const badState of [null, undefined, 'bad', 123, { treasures: 'bad', fishCaught: null, surprisesSeen: {}, postcards: [], dailyWishRecord: 'bad' }]) {
  assert.doesNotThrow(() => {
    const safe = buildHallCollectionShowcase(badState);
    assert.equal(safe.entries.length, 5);
    assert.equal(safe.totalCollectedScore, 0);
  });
}

// Legacy save without surprisesSeen/dailySurprise safely yields valid hall showcase
const legacyShowcase = buildHallCollectionShowcase(legacyNoVisitorGift);
assert.equal(legacyShowcase.entries.length, 5);
assert.equal(legacyShowcase.entries.find(e => e.id === 'surprises').collected, 0);

const indexHtmlText = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const styleCssText = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const interfaceJsText = fs.readFileSync(new URL('../src/interface.js', import.meta.url), 'utf8');
assert.match(indexHtmlText, /<section id="guide"[^>]*>[\s\S]*<kbd>WASD<\/kbd>[\s\S]*<details class="ui-more-toggle">/);
assert.match(styleCssText, /\.ui-progress-track\b[\s\S]*\.ui-more-toggle\b/);
assert.match(interfaceJsText, /createStatProgressRow[\s\S]*createMoreDrawer/);

// Holiday Calendar persistence, once-per-year banner notice, year rollover & sanitizer (#170)
assert.deepEqual(defaults.holidayNotified, { year: 1, ids: [] });
const legacyNoHoliday = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 29, player: 'bear-01' })
}));
assert.deepEqual(legacyNoHoliday.holidayNotified, { year: 2, ids: [] });

const dirtyHolidaySave = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({
    version: 1,
    day: 4,
    holidayNotified: { year: 1, ids: ['cherry-blossom', 'bad-id', 99, 'cherry-blossom'] }
  })
}));
assert.deepEqual(dirtyHolidaySave.holidayNotified, { year: 1, ids: ['cherry-blossom'] });
assert.deepEqual(sanitizeHolidayNotified({ year: 1, ids: ['winter-solstice'] }, 29), { year: 2, ids: [] }, 'year rollover resets holiday notifications');

const bannerState = { ...freshSave(), day: 3 };
const firstBlossom = consumeHolidayBannerNotice(bannerState, 3);
assert.equal(firstBlossom.shouldNotify, true);
assert.equal(firstBlossom.holiday.id, 'cherry-blossom');
// Subsequent days inside same multi-day cherry blossom or reloads do not repeat
assert.equal(consumeHolidayBannerNotice(bannerState, 4).shouldNotify, false);
assert.equal(consumeHolidayBannerNotice(bannerState, 5).shouldNotify, false);
// Non-holiday does not notify
assert.equal(consumeHolidayBannerNotice(bannerState, 6).shouldNotify, false);
// Next year cherry blossom notifies cleanly again
const year2Blossom = consumeHolidayBannerNotice(bannerState, 31);
assert.equal(year2Blossom.shouldNotify, true);
assert.equal(bannerState.holidayNotified.year, 2);

// Dream Journal bounded 7-day history, legacy compatibility & sanitizer (#172)
assert.equal(MAX_DREAM_JOURNAL_DAYS, 7);
assert.deepEqual(defaults.dreamJournal, []);
const legacyNoDream = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 8, player: 'bear-02' })
}));
assert.deepEqual(legacyNoDream.dreamJournal, []);

const djState = freshSave();
for (let d = 1; d <= 10; d++) {
  const snap = buildYesterdayRecapSnapshot({ ...djState, player: 'bear-01', weather: d % 2 === 0 ? 'rain' : 'sunny' }, d, { albumCount: d });
  recordDreamJournalEntry(djState, snap);
}
assert.equal(djState.dreamJournal.length, 7);
assert.equal(djState.dreamJournal[0].d, 10);
assert.equal(djState.dreamJournal[6].d, 4);

const dirtyDream = sanitizeDreamJournal([
  { d: 0, b: 'bear-01' },
  null,
  'bad',
  { d: 5, b: 'bear-99', w: 'snow', i: 99, g: 50, f: -2, p: 1, a: 30, m: 999 },
  { d: 5, b: 'bear-02', w: 'rain' }
]);
assert.equal(dirtyDream.length, 1);
assert.deepEqual(dirtyDream[0], { d: 5, b: 'bear-01', i: 9, w: 's', g: 3, f: 0, p: 1, a: 24, m: 63 });

// Bear room traces persistence, max-10 cap, legacy compatibility & sanitizer (#174)
assert.equal(MAX_ROOM_TRACES, 10);
assert.deepEqual(defaults.roomTraces, []);
const legacyNoTraces = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 5, player: 'bear-01' })
}));
assert.deepEqual(legacyNoTraces.roomTraces, []);

const rtState = freshSave();
assert.equal(recordRoomTraceVisit(rtState, BEAR_ROOM_TRACES[0].id), true);
assert.equal(recordRoomTraceVisit(rtState, BEAR_ROOM_TRACES[0].id), false);
assert.equal(recordRoomTraceVisit(rtState, 'invalid-trace-id'), false);
assert.equal(countRoomTracesSeen(rtState.roomTraces), 1);

const dirtyTraces = sanitizeRoomTracesSeen([
  ...BEAR_ROOM_TRACES.map(t => t.id),
  BEAR_ROOM_TRACES[0].id,
  'bad-trace',
  42,
  null
]);
assert.equal(dirtyTraces.length, 10);
assert.deepEqual(dirtyTraces, BEAR_ROOM_TRACES.map(t => t.id));

// Island Diary bounded 10-day history, roomTraceDay, legacy compatibility & sanitizer (#176)
assert.equal(MAX_ISLAND_DIARY_DAYS, 10);
assert.deepEqual(defaults.islandDiary, []);
assert.equal(defaults.roomTraceDay, 0);
const legacyNoDiary = readSave(memStore({
  [SAVE_KEY]: JSON.stringify({ version: 1, day: 12, player: 'bear-03' })
}));
assert.deepEqual(legacyNoDiary.islandDiary, []);
assert.equal(legacyNoDiary.roomTraceDay, 0);

const diaryState = freshSave();
for (let d = 1; d <= 15; d++) {
  const snap = buildIslandDiarySnapshot({ ...diaryState, player: 'bear-01', weather: d % 2 === 0 ? 'rain' : 'sunny' }, d, { albumCount: d % 3 });
  recordIslandDiaryEntry(diaryState, snap);
}
assert.equal(diaryState.islandDiary.length, 10);
assert.equal(diaryState.islandDiary[0].d, 15);
assert.equal(diaryState.islandDiary[9].d, 6);

const dirtyDiary = sanitizeIslandDiary([
  { d: 0, b: 'bear-01', c: 'calm' },
  null,
  'bad',
  { d: 5, b: 'bear-99', c: 'unknown', w: 'snow' },
  { d: 5, b: 'bear-02', c: 'photo', w: 'rain' }
]);
assert.equal(dirtyDiary.length, 1);
assert.deepEqual(dirtyDiary[0], { d: 5, b: 'bear-05', c: 'calm', w: 's' });

assert.match(indexHtmlText, /<div id="island-diary-box" class="island-diary-box"><\/div>/);
assert.match(styleCssText, /\.island-diary-box\b/);
assert.match(interfaceJsText, /getIslandDiarySummary[\s\S]*📔 島嶼日記/);
assert.match(indexHtmlText, /<div id="resident-whereabouts-box" class="resident-whereabouts-box"><\/div>/);
assert.match(styleCssText, /\.resident-whereabouts-box\b/);
assert.match(interfaceJsText, /buildResidentWhereaboutsList[\s\S]*🐾 今日行蹤/);
assert.equal('whereabouts' in defaults, false, 'resident whereabouts does not bloat save schema');

console.log('Save round-trip, corruption recovery, illegal value fallback, safe spawn, album, collection, settings, hidden spot, daily wish record, resident approach, nickname, event letter, daily shop special, tomorrow weather forecast, weekly journal, location postcard, policy rally, candidate support, election ceremony, mayor inauguration, clothing wardrobe/outfit/comment, island milestone derivation, harbor visitor gift, daily surprise, and hall collection showcase tests passed.');
