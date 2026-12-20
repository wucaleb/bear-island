import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  weatherLines,
  pickWeatherLine,
  pickLocationLine,
  pickPolicyFeedbackLine,
  canvassLineFor,
  YEAR_LENGTH_DAYS,
  ISLAND_HOLIDAYS,
  NEW_YEAR_DIALOGUES,
  CHERRY_BLOSSOM_DIALOGUES,
  yearInfoForDay,
  evaluateHolidayForDay,
  getHolidayCalendarStatus,
  pickHolidayLine,
  shouldIncludeHolidayLine,
  pickWakeUpDreamPrompt,
  buildYesterdayRecapSnapshot,
  formatDreamJournalEntry,
  getDreamJournalSummary,
  ISLAND_DIARY_CATEGORIES,
  ISLAND_DIARY_LINES,
  pickIslandDiaryAuthor,
  buildIslandDiarySnapshot,
  formatIslandDiaryEntry,
  getIslandDiarySummary,
  BEAR_ROOM_TRACES,
  HOME_HOST_GREETINGS,
  normalizeRoomTrace,
  isOwnBearHome,
  roomTracesForVisit,
  pickHomeHostLine,
  PHOTO_BEAR_REACTIONS,
  PHOTO_SCENE_CAPTIONS,
  buildPhotoMetadata,
  residentDialogue,
  residentActivityFor,
  residentLocationFor,
  residentPairKey,
  canResidentInteract,
  isEncounterOnCooldown,
  hasSpecialEncounterPair,
  pickEncounterDialogue,
  relationshipEventForDay,
  isRelationshipEventDay,
  pickRelationshipEvent,
  evaluateResidentEncounter,
  evaluateCompanionStroll,
  isOutdoorRoom,
  DEFAULT_ENCOUNTER_COOLDOWN_MINUTES,
  FISH_CATALOG,
  FISHING_WEATHERS,
  FISHING_PERIODS,
  FISHING_AMBIENT_LINES,
  FISHING_BEAR_REACTIONS,
  fishWeightFor,
  pickRandomCatch,
  pickFishingLine,
  pickPolicyFishingLine,
  activePolicyEffectSummaries,
  scenePolicyEffectHints,
  countCaughtFish,
  FISH_CATALOG_CONGRATS,
  isFishCatalogComplete,
  pickFishCatalogCongrats,
  getFishCatalogMemorial,
  recordFishCatch,
  periodFromMinutes,
  MARATHON_CHECKPOINT_INDICES,
  createWalkChallengeSession,
  advanceWalkChallenge,
  recordWalkChallengeCompletion,
  walkChallengeStats,
  formatWalkChallengeStatus,
  pickWalkChallengeCongrats,
  TREASURES,
  DAILY_GOAL_POOL,
  dailyFindsForRoom,
  countCollectedTreasures,
  fishConditionHint,
  fishMissingHint,
  treasureMissingHint,
  pickMissingCollectionHint,
  pickDailyCollectionGoal,
  dailyGoalsForDay,
  getResidentPersonality,
  residentPersonalitySummary,
  pickCatchphraseLine,
  shouldIncludeCatchphrase,
  pickWeatherMoodLine,
  getWeatherMoodDialogues,
  isSunnyNightOutdoors,
  pickStargazeLine,
  getStargazeDialogues,
  isMorningPeriod,
  pickMorningDreamLine,
  markMorningDreamTalked,
  getMorningDreamDialogues,
  DAILY_WISH_CONGRATS,
  pickDailyWishCongrats,
  completeDailyWishGoal,
  recordDailyWishCompletion,
  getDailyWishJournalSummary,
  getMayorPetitions,
  isMayorOfficeHours,
  mayorPetitionTimingFor,
  mayorPetitionSlotFor,
  pickMayorPetition,
  canStartMayorPetition,
  isMayorPetitionOnCooldown,
  evaluateMayorPetition,
  approachTimingFor,
  canResidentApproachPlayer,
  isResidentApproachLimitReached,
  isResidentApproachOnCooldown,
  pickApproachDialogue,
  evaluateResidentApproach,
  recordResidentApproach,
  NICKNAME_INTERACTION_THRESHOLD,
  BEAR_NICKNAMES,
  deriveBearInteractionCount,
  recordResidentInteraction,
  getAcceptedNickname,
  evaluateNicknameProposal,
  acceptNicknameProposal,
  declineNicknameProposal,
  shouldUseNicknameInDialogue,
  pickNicknameLine,
  EVENT_LETTER_SCENARIOS,
  EVENT_LETTER_TEMPLATES,
  MAX_UNREAD_EVENT_LETTERS,
  MAX_EVENT_LETTERS,
  nextMailboxLetter,
  triggerEventLetter,
  updateRainStreak,
  recordWeatherAndCheckRainLetter,
  markEventLetterRead,
  getNotebookLetters,
  SHOP_TREATS,
  ARTISAN_TREATS,
  DAILY_SPECIAL_SHOPS,
  dailyShopSpecial,
  dailyShopSpecialsForDay,
  getDailyShopSpecialsSummary,
  dailyTreatForShop,
  pickShopSpecialLine,
  treatById,
  TOMORROW_WEATHER_META,
  TOMORROW_WEATHER_REMINDERS,
  predictWeatherForDay,
  resolveTomorrowWeather,
  pickDutyBearForDay,
  getTomorrowWeatherForecast,
  WEEKLY_CLOSING_LINES,
  pickWeeklyDutyBear,
  recordWeeklyMilestone,
  buildWeeklyJournalSummary,
  SEASON_LENGTH_DAYS,
  SEASON_ORDER,
  SEASON_META,
  POSTCARD_DAILY_LIMIT,
  POSTCARD_REPLY_DELAY_MINUTES,
  POSTCARD_SCENES,
  POSTCARD_SCENE_IDS,
  POSTCARD_CONTENT,
  getPostcardSceneMeta,
  buildPostcardDraft,
  getPostcardRecipientOptions,
  sendLocationPostcard,
  advancePostcardReplies,
  deliverDuePostcardReplies,
  resetPostcardDay,
  SEASON_DIALOGUES,
  WINTER_SOLSTICE_DIALOGUES,
  seasonForDay,
  pickSeasonLine,
  shouldIncludeSeasonLine,
  pickWinterSolsticeLine,
  shouldIncludeWinterSolsticeLine,
  SHOP_PERIOD_ORDER,
  SHOP_PERIOD_LABELS,
  SHOP_PERIOD_MENUS,
  shopMenuForPeriod,
  BEACH_SHELLS,
  EFFECT_ASSETS,
  BEAR_PORTRAIT_SCALES,
  bearPortraitScaleFor,
  resolveItemImage,
  resolveEffectImage,
  resolveGoalImage,
  clothingItems,
  dailyClothingSpecials,
  seasonalClothingItems,
  getClothingShopHighlights,
  clothingItemsForCatalog,
  pickOutfitCommentLine,
  markOutfitCommented,
  ISLAND_DECOR_DIALOGUES,
  shouldIncludeIslandDecorLine,
  pickIslandDecorLine,
  PLAYER_DIALOGUE_CHOICES,
  pickPlayerDialogueChoices,
  setHarborVisitors,
  harborVisitorForDay,
  harborVisitorDialogue,
  pickHarborVisitorResidentLine,
  setDailySurprises,
  getDailySurprises,
  dailySurpriseForDay,
  recordDailySurprise,
  pickDailySurpriseResidentLine,
  HALL_GALLERY_DIALOGUES,
  pickHallGalleryLine,
  HABIT_THRESHOLDS,
  PLAYER_HABIT_DIALOGUES,
  derivePlayerHabits,
  shouldIncludePlayerHabitLine,
  pickPlayerHabitLine,
  DEFAULT_PLAYER_STROLL_MAX_SECONDS,
  PLAYER_STROLL_LANDMARKS,
  PLAYER_STROLL_DIALOGUES,
  canInviteResidentStroll,
  pickPlayerStrollLandmarks,
  evaluatePlayerStrollStatus,
  pickPlayerStrollLine,
  FISHING_TIMING_DEFAULTS,
  createFishingSession,
  advanceFishingSession,
  evaluateFishingReel,
  GATHER_FEEDBACK_DEFAULTS,
  buildGatherPrompt,
  createGatherFeedback,
  advanceGatherFeedback,
  createGatherNotifyThrottler
} from '../src/activities.js';
import { freshSave, readSave, writeSave } from '../src/save.js';

const residents = JSON.parse(fs.readFileSync(new URL('../assets/characters/residents.json', import.meta.url), 'utf8'));
const interactions = JSON.parse(fs.readFileSync(new URL('../assets/characters/interactions.json', import.meta.url), 'utf8'));
const locationDialogues = JSON.parse(fs.readFileSync(new URL('../assets/characters/location-dialogues.json', import.meta.url), 'utf8'));
const weatherMoods = JSON.parse(fs.readFileSync(new URL('../assets/characters/weather-moods.json', import.meta.url), 'utf8'));
const stargazeDialogues = JSON.parse(fs.readFileSync(new URL('../assets/characters/stargaze-dialogues.json', import.meta.url), 'utf8'));
const morningDreams = JSON.parse(fs.readFileSync(new URL('../assets/characters/morning-dreams.json', import.meta.url), 'utf8'));
const roomIds = JSON.parse(fs.readFileSync(new URL('../assets/interiors/rooms.json', import.meta.url), 'utf8'));
const weathers = ['sunny', 'cloudy', 'rain'];

assert.equal(residents.length, 5, 'Expected 5 bears in residents.json');

// 1. Every bear has distinct, non-empty dialogue sets across sunny / cloudy / rain
for (const bear of residents) {
  const seenByWeather = new Map();
  for (const weather of weathers) {
    const entry = weatherLines[weather]?.[bear.id];
    assert.ok(entry && Array.isArray(entry.lines) && entry.lines.length >= 2, `${bear.id} missing multi-line entry for ${weather}`);
    assert.equal(typeof entry.indoors, 'string', `${bear.id} missing indoors line for ${weather}`);
    assert.equal(typeof entry.night, 'string', `${bear.id} missing night line for ${weather}`);

    const pickedDay = pickWeatherLine(bear.id, { ...freshSave(), weather, day: 1, minutes: 720 }, 'day');
    assert.ok(typeof pickedDay === 'string' && pickedDay.length > 0, `${bear.id} ${weather} daytime line should be non-empty`);
    seenByWeather.set(weather, pickedDay);

    const dialogue = residentDialogue(bear, { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather, day: 1, minutes: 720 });
    assert.ok(dialogue.every(l => typeof l === 'string' && l.length > 0), `${bear.id} ${weather} dialogue must not contain empty/undefined lines`);
    assert.ok(dialogue.includes(pickedDay), `${bear.id} ${weather} residentDialogue output must include selected weather line`);
  }

  // Ensure sunny / cloudy / rain produce different lines for each bear
  const uniquePerBear = new Set(seenByWeather.values());
  assert.equal(uniquePerBear.size, 3, `${bear.id} should have distinct lines across sunny, cloudy, and rain`);
}

// 2. Across days/time periods & indoor shelter during rain, multiple weather line variants become reachable
for (const bear of residents) {
  const rainVariants = new Set();
  for (let day = 1; day <= 6; day++) {
    for (const [minutes, period] of [[495, 'morning'], [720, 'day'], [1260, 'night']]) {
      const line = pickWeatherLine(bear.id, { ...freshSave(), weather: 'rain', day, minutes }, period);
      assert.ok(line && line.length > 0);
      rainVariants.add(line);
    }
  }
  assert.ok(rainVariants.size >= 3, `${bear.id} should cycle through base, indoors, and night rain variants (got ${rainVariants.size})`);

  const nightSunny = new Set();
  for (let day = 1; day <= 4; day++) {
    nightSunny.add(pickWeatherLine(bear.id, { ...freshSave(), weather: 'sunny', day, minutes: 1260 }, 'night'));
  }
  assert.ok(nightSunny.has(weatherLines.sunny[bear.id].night), `${bear.id} should reach sunny night variant`);
}

// 3. Invalid or missing weather values must not throw or emit undefined
for (const badWeather of [undefined, null, '', 'typhoon', '__proto__', 'constructor']) {
  for (const bear of residents) {
    assert.equal(pickWeatherLine(bear.id, { ...freshSave(), weather: badWeather }, 'day'), null);
    const lines = residentDialogue(bear, { ...freshSave(), player: 'bear-05', weather: badWeather, minutes: 720 });
    assert.ok(Array.isArray(lines) && lines.length >= 2, `Fallback dialogue must still work for invalid weather ${String(badWeather)}`);
    assert.ok(lines.every(l => typeof l === 'string' && l.length > 0));
  }
}

// 4. Preserve residentDialogue(...)[0] priority order (mayor & ongoing election lines stay at index 0)
const xiaotao = residents.find(r => r.id === 'bear-01');
const pangpang = residents.find(r => r.id === 'bear-02');

const defaultMayorLines = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'rain', minutes: 720 });
assert.match(defaultMayorLines[0], /第一屆小熊島市長胖胖/);
assert.ok(defaultMayorLines.some(l => Object.values(weatherLines.rain['bear-02']).flat().includes(l)), 'Mayor still includes rain weather line');

const electedState = {
  ...freshSave(),
  player: 'bear-04',
  weather: 'rain',
  minutes: 720,
  election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', winnerVotes: 4, winnerRate: 67, avgSupport: 65, mayorPolicies: ['cafe'], standings: [] }
};
const electedMayorLines = residentDialogue(xiaotao, electedState);
assert.match(electedMayorLines[0], /第 2 屆小熊島長 小濤/);

const campaignState = { ...freshSave(), player: 'bear-04', weather: 'cloudy', ongoingElectionDay: 2, minutes: 720 };
const campaignLines = residentDialogue(xiaotao, campaignState);
assert.match(campaignLines[0], /政見差異/);
assert.ok(campaignLines.some(l => Object.values(weatherLines.cloudy['bear-01']).flat().includes(l)), 'Ongoing election dialogue still includes cloudy line');

// 5. Resident-to-resident encounter data integrity, determinism, cooldown, do-not-disturb, and fallback safety
for (let i = 0; i < residents.length; i++) {
  for (let j = i + 1; j < residents.length; j++) {
    const key = residentPairKey(residents[i].id, residents[j].id);
    assert.ok(key && Array.isArray(interactions.pairs?.[key]) && interactions.pairs[key].length >= 2, `Missing encounter exchanges for ${key}`);
    for (const ex of interactions.pairs[key]) {
      assert.ok(Array.isArray(ex.lines) && ex.lines.length >= 3 && ex.lines.length <= 5, `Exchange in ${key} must have 3-5 turns`);
      for (let k = 0; k < ex.lines.length; k++) {
        const turn = ex.lines[k];
        assert.ok(turn.speaker === residents[i].id || turn.speaker === residents[j].id, `Invalid speaker ${turn.speaker} in ${key}`);
        assert.ok(typeof turn.text === 'string' && turn.text.trim().length > 0, `Blank text in ${key}`);
        if (k > 0) assert.notEqual(turn.speaker, ex.lines[k - 1].speaker, `Turns must alternate in ${key}`);
      }
    }
  }
}

// Deterministic pairing & dialogue selection across clients regardless of candidate order
const cafeRainState = { ...freshSave(), player: 'bear-05', weather: 'rain', day: 2, minutes: 780 };
const cafeCandidatesA = [
  { bearId: 'bear-04', room: 'cafe', x: 520, y: 223 },
  { bearId: 'bear-01', room: 'cafe', x: 540, y: 225 }
];
const cafeCandidatesB = [
  { bearId: 'bear-01', room: 'cafe', x: 540, y: 225 },
  { bearId: 'bear-04', room: 'cafe', x: 520, y: 223 }
];
const encA = evaluateResidentEncounter(cafeCandidatesA, cafeRainState, { currentRoom: 'cafe' });
const encB = evaluateResidentEncounter(cafeCandidatesB, { ...cafeRainState }, { currentRoom: 'cafe' });
assert.ok(encA && encB, 'Close bears in cafe on rainy afternoon should trigger encounter');
assert.deepEqual(encA, encB, 'Encounter matching and dialogue must be deterministic for identical minutes/day/weather');
assert.equal(encA.pairKey, 'bear-01:bear-04');
assert.ok(encA.lines.length >= 3 && encA.lines.length <= 5, 'Encounter exchange should have 3-5 turns');

const sunnyPick = pickEncounterDialogue('bear-01', 'bear-04', { ...cafeRainState, weather: 'sunny' });
const rainPick = pickEncounterDialogue('bear-01', 'bear-04', cafeRainState);
assert.notDeepEqual(sunnyPick.lines, rainPick.lines, 'Weather should influence encounter dialogue selection');

// Cooldown prevents repeat triggers within cooldown window (including across bucket boundary & midnight)
const cooldownMap = new Map([[encA.pairKey, { day: encA.day, minutes: encA.minutes }]]);
assert.equal(isEncounterOnCooldown(encA.pairKey, cafeRainState, cooldownMap), true);
assert.equal(
  evaluateResidentEncounter(cafeCandidatesA, { ...cafeRainState, minutes: 780 + 20 }, { currentRoom: 'cafe', cooldownMap }),
  null,
  'Must not re-trigger within cooldown window'
);
assert.equal(
  evaluateResidentEncounter(cafeCandidatesA, { ...cafeRainState, minutes: 780 + DEFAULT_ENCOUNTER_COOLDOWN_MINUTES - 1 }, { currentRoom: 'cafe', cooldownMap }),
  null,
  'Must stay on cooldown until full cooldownMinutes elapse'
);
const afterCooldown = evaluateResidentEncounter(
  cafeCandidatesA,
  { ...cafeRainState, minutes: 780 + DEFAULT_ENCOUNTER_COOLDOWN_MINUTES },
  { currentRoom: 'cafe', cooldownMap }
);
assert.ok(afterCooldown, 'Encounter should be allowed again after cooldown expires');

// Midnight wrap cooldown check (same day wrap & day increment)
const lateCooldown = new Map([['bear-01:bear-03', { day: 1, minutes: 1430 }]]);
assert.equal(isEncounterOnCooldown('bear-01:bear-03', { day: 1, minutes: 10 }, lateCooldown), true, 'Same-day midnight wrap keeps cooldown');
assert.equal(isEncounterOnCooldown('bear-01:bear-03', { day: 2, minutes: 10 }, lateCooldown), true, 'Cross-day within 45m keeps cooldown');
assert.equal(isEncounterOnCooldown('bear-01:bear-03', { day: 2, minutes: 40 }, lateCooldown), false, 'Cross-day past 45m clears cooldown');

// Do-not-disturb guards: night sleep, mayor office hours, player dialogue, seated, different rooms, too far
const nightSleepState = { ...freshSave(), player: 'bear-02', weather: 'sunny', day: 1, minutes: 1260 };
assert.equal(canResidentInteract('bear-01', nightSleepState), false, 'Sleeping bear must not interact at night');
assert.equal(canResidentInteract('bear-05', nightSleepState), false, 'Sleeping bear-05 must not interact at night');
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-01', room: 'home-2', x: 715, y: 197 },
      { bearId: 'bear-05', room: 'home-2', x: 715, y: 197 }
    ],
    nightSleepState,
    { currentRoom: 'home-2' }
  ),
  null,
  'Roommates sleeping in home-2 at night must not trigger encounter'
);

const mayorOfficeState = { ...freshSave(), player: 'bear-05', weather: 'sunny', day: 1, minutes: 600 };
assert.equal(canResidentInteract('bear-02', mayorOfficeState), false, 'Mayor on office duty must not trigger resident encounter');
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-02', room: 'hall-3f', x: 447, y: 174 },
      { bearId: 'bear-03', room: 'hall-3f', x: 455, y: 185 }
    ],
    mayorOfficeState,
    { currentRoom: 'hall-3f' }
  ),
  null,
  'Seated mayor in hall-3f during office hours must not trigger encounter'
);

assert.equal(
  evaluateResidentEncounter(cafeCandidatesA, cafeRainState, { currentRoom: 'cafe', talkingBearId: 'bear-01' }),
  null,
  'Must not trigger encounter while player is talking to one of the bears'
);
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-01', room: 'cafe', x: 540, y: 225 },
      { bearId: 'bear-04', room: 'cafe', x: 540, y: 225, isSeated: true }
    ],
    cafeRainState,
    { currentRoom: 'cafe' }
  ),
  null,
  'Seated bear must not be interrupted by encounter'
);
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-01', room: 'cafe', x: 540, y: 225 },
      { bearId: 'bear-04', room: 'cafe', x: 640, y: 225 }
    ],
    cafeRainState,
    { currentRoom: 'cafe' }
  ),
  null,
  'Bears outside encounter distance must not trigger encounter'
);

// 5b. Pair-specific special encounter dialogues (#46): >= 5 special pairs, non-special fallback, guards & malformed data safety
const specialPairKeys = Object.keys(interactions.specialPairs ?? {});
assert.ok(specialPairKeys.length >= 5, `Must define at least 5 special encounter pairs, found ${specialPairKeys.length}`);
const allPairKeys = [];
for (let i = 0; i < residents.length; i++) {
  for (let j = i + 1; j < residents.length; j++) {
    allPairKeys.push(residentPairKey(residents[i].id, residents[j].id));
  }
}
const nonSpecialPairKeys = allPairKeys.filter(k => !specialPairKeys.includes(k));
assert.ok(nonSpecialPairKeys.length >= 1, 'Must keep non-special pairs to verify general greeting fallback');

for (const key of specialPairKeys) {
  const [idA, idB] = key.split(':');
  assert.equal(hasSpecialEncounterPair(idA, idB), true, `${key} should be recognized as special pair`);
  assert.equal(hasSpecialEncounterPair(idB, idA), true, `${key} symmetry should hold`);
  const list = interactions.specialPairs[key];
  assert.ok(Array.isArray(list) && list.length >= 2, `Special pair ${key} must have at least 2 exchanges`);
  for (const ex of list) {
    assert.ok(Array.isArray(ex.lines) && ex.lines.length >= 3 && ex.lines.length <= 5, `Special exchange in ${key} must have 3-5 lines`);
    for (let k = 0; k < ex.lines.length; k++) {
      const turn = ex.lines[k];
      assert.ok(turn.speaker === idA || turn.speaker === idB, `Invalid speaker ${turn.speaker} in specialPairs.${key}`);
      assert.ok(typeof turn.text === 'string' && turn.text.trim().length > 0, `Blank text in specialPairs.${key}`);
      if (k > 0) assert.notEqual(turn.speaker, ex.lines[k - 1].speaker, `Turns must alternate in specialPairs.${key}`);
    }
  }

  const picked = pickEncounterDialogue(idA, idB, { ...freshSave(), player: 'bear-01' === idA || 'bear-01' === idB ? 'bear-04' : 'bear-01', weather: 'sunny', day: 2, minutes: 780 });
  assert.equal(picked.isSpecialPair, true, `${key} must select special encounter dialogue`);
  assert.equal(picked.exchangeSource, 'special', `${key} exchangeSource must be 'special'`);
  const specialLineSets = list.map(ex => ex.lines.map(l => `${l.speaker}:${l.text}`));
  assert.ok(
    specialLineSets.some(set => JSON.stringify(set) === JSON.stringify(picked.lines.map(l => `${l.speaker}:${l.text}`))),
    `Selected dialogue for ${key} must come from specialPairs`
  );
}

// Roommates (bear-01 & bear-05) match room-specific special exchange in home-2 when awake (morning/afternoon)
const roommateAfternoonState = { ...freshSave(), player: 'bear-02', weather: 'cloudy', day: 1, minutes: 780 };
const roommateHomeEncounter = evaluateResidentEncounter(
  [
    { bearId: 'bear-05', room: 'home-2', x: 500, y: 205 },
    { bearId: 'bear-01', room: 'home-2', x: 520, y: 205 }
  ],
  roommateAfternoonState,
  { currentRoom: 'home-2' }
);
assert.ok(roommateHomeEncounter, 'Awake roommates close together in home-2 should trigger special encounter');
assert.equal(roommateHomeEncounter.isSpecialPair, true);
assert.equal(roommateHomeEncounter.exchangeSource, 'special');
assert.equal(roommateHomeEncounter.theme, 'roommates-home');

// Special pair still respects cooldown & do-not-disturb guards
const roommateCooldown = new Map([[roommateHomeEncounter.pairKey, { day: roommateHomeEncounter.day, minutes: roommateHomeEncounter.minutes }]]);
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-05', room: 'home-2', x: 500, y: 205 },
      { bearId: 'bear-01', room: 'home-2', x: 520, y: 205 }
    ],
    { ...roommateAfternoonState, minutes: 780 + 10 },
    { currentRoom: 'home-2', cooldownMap: roommateCooldown }
  ),
  null,
  'Special pair must remain subject to encounter cooldown'
);
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-02', room: 'hall-3f', x: 447, y: 174 },
      { bearId: 'bear-03', room: 'hall-3f', x: 455, y: 185 }
    ],
    mayorOfficeState,
    { currentRoom: 'hall-3f' }
  ),
  null,
  'Special pair bear-02:bear-03 must still respect mayor office hours guard'
);

// Non-special pairs fall back cleanly to general greetings (pairs), never marked as special
for (const key of nonSpecialPairKeys) {
  const [idA, idB] = key.split(':');
  assert.equal(hasSpecialEncounterPair(idA, idB), false, `${key} should not be a special pair`);
  const picked = pickEncounterDialogue(idA, idB, { ...freshSave(), player: 'bear-05', weather: 'sunny', day: 2, minutes: 780 });
  assert.equal(picked.isSpecialPair, false, `Non-special pair ${key} must not be marked special`);
  assert.equal(picked.exchangeSource, 'general', `Non-special pair ${key} must fall back to general pairs`);
  const generalLineSets = (interactions.pairs[key] ?? []).map(ex => ex.lines.map(l => `${l.speaker}:${l.text}`));
  assert.ok(
    generalLineSets.some(set => JSON.stringify(set) === JSON.stringify(picked.lines.map(l => `${l.speaker}:${l.text}`))),
    `Non-special pair ${key} must pick from general pairs`
  );
}

// Malformed or missing specialPairs falls back safely to general pairs or generic fallback without throwing
for (const brokenSpecial of [
  { ...interactions, specialPairs: null },
  { ...interactions, specialPairs: { 'bear-01:bear-05': [null, { lines: [] }, { lines: [{ speaker: 'bear-03', text: 'wrong' }, { speaker: 'bear-01', text: 'ok' }] }] } },
  { specialPairs: 'bad', pairs: interactions.pairs, fallback: interactions.fallback },
  { specialPairs: null, pairs: null, fallback: null }
]) {
  assert.doesNotThrow(() => {
    const picked = pickEncounterDialogue('bear-01', 'bear-05', roommateAfternoonState, brokenSpecial, { room: 'home-2' });
    assert.ok(picked && Array.isArray(picked.lines) && picked.lines.length >= 3 && picked.lines.length <= 5);
    assert.equal(picked.isSpecialPair, false);
    assert.ok(picked.exchangeSource === 'general' || picked.exchangeSource === 'fallback');
    assert.ok(picked.lines.every(l => typeof l.text === 'string' && l.text.trim().length > 0));
  });
}

// Missing or malformed interaction data falls back safely without crashing
for (const broken of [null, undefined, {}, { pairs: null }, { pairs: { 'bear-01:bear-04': [{ lines: [] }, null] } }]) {
  assert.doesNotThrow(() => {
    const fb = pickEncounterDialogue('bear-01', 'bear-04', cafeRainState, broken);
    assert.ok(fb && Array.isArray(fb.lines) && fb.lines.length >= 3 && fb.lines.length <= 5);
    assert.ok(fb.lines.every(l => typeof l.text === 'string' && l.text.trim().length > 0));
    const ev = evaluateResidentEncounter(cafeCandidatesA, cafeRainState, { currentRoom: 'cafe', interactions: broken });
    assert.ok(ev && ev.lines.length >= 3 && ev.lines.length <= 5);
  });
}
assert.equal(residentPairKey('bear-01', 'bear-01'), null);
assert.equal(residentPairKey('__proto__', 'bear-01'), null);
assert.equal(pickEncounterDialogue('bear-01', 'bear-01', cafeRainState), null);

// 5c. Companion stroll after encounter (#47): determinism, occasional trigger, outdoor-only, do-not-disturb guards
assert.equal(isOutdoorRoom('island'), true);
assert.equal(isOutdoorRoom('park'), true);
assert.equal(isOutdoorRoom('beach'), true);
assert.equal(isOutdoorRoom('cafe'), false);
assert.equal(isOutdoorRoom('home-2'), false);
assert.equal(isOutdoorRoom('hall-3f'), false);

// bear-02 and bear-05 are both scheduled on 'island' in the sunny afternoon (minutes 720..1019)
const outdoorPairResults = [];
for (let day = 1; day <= 6; day++) {
  for (const minutes of [730, 780, 840, 900, 960]) {
    const st = { ...freshSave(), player: 'bear-01', weather: 'sunny', day, minutes, election: { mayorId: 'bear-01' } };
    const r1 = evaluateCompanionStroll('bear-02', 'bear-05', st, { room: 'island' });
    const r2 = evaluateCompanionStroll('bear-05', 'bear-02', { ...st }, { room: 'island' });
    assert.deepEqual(r1, r2, 'Companion stroll decision must be deterministic and symmetric across clients');
    outdoorPairResults.push(Boolean(r1));
  }
}
assert.ok(outdoorPairResults.some(Boolean), 'Companion stroll should trigger on some synced outdoor encounters');
assert.ok(outdoorPairResults.some(v => !v), 'Companion stroll should be occasional (not trigger on every encounter)');

const triggeredSampleIdx = outdoorPairResults.indexOf(true);
const triggeredDay = Math.floor(triggeredSampleIdx / 5) + 1;
const triggeredMin = [730, 780, 840, 900, 960][triggeredSampleIdx % 5];
const triggeredState = {
  ...freshSave(),
  player: 'bear-01',
  weather: 'sunny',
  day: triggeredDay,
  minutes: triggeredMin,
  election: { mayorId: 'bear-01' }
};
const triggeredStroll = evaluateCompanionStroll('bear-02', 'bear-05', triggeredState, { room: 'island' });
assert.ok(triggeredStroll && triggeredStroll.pairKey === 'bear-02:bear-05');

// Indoor rooms must never trigger companion stroll
for (const indoorRoom of ['cafe', 'bakery', 'grocer', 'home', 'home-2', 'hall-3f', 'harbor', 'lighthouse']) {
  assert.equal(
    evaluateCompanionStroll('bear-02', 'bear-05', triggeredState, {
      room: indoorRoom,
      interactions: { ...interactions, companionStrollChance: 1 }
    }),
    null,
    `Indoor room ${indoorRoom} must not trigger companion stroll`
  );
}

// Do-not-disturb guards: night sleep, mayor office hours, talking to player, player bear, seated, sleeping, transitioning, room mismatch
assert.equal(
  evaluateCompanionStroll('bear-01', 'bear-05', { ...triggeredState, player: 'bear-03', minutes: 1260 }, {
    room: 'island',
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Night sleep hours must not trigger companion stroll'
);
assert.equal(
  evaluateCompanionStroll('bear-01', 'bear-02', { ...triggeredState, player: 'bear-03', minutes: 600, election: { mayorId: 'bear-01' } }, {
    room: 'island',
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Mayor office hours must not trigger companion stroll'
);
assert.equal(
  evaluateCompanionStroll('bear-02', 'bear-05', triggeredState, {
    room: 'island',
    talkingBearId: 'bear-05',
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Talking to player must not trigger companion stroll'
);
assert.equal(
  evaluateCompanionStroll('bear-01', 'bear-02', triggeredState, {
    room: 'island',
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Player bear must not trigger companion stroll'
);
assert.equal(
  evaluateCompanionStroll('bear-02', 'bear-05', triggeredState, {
    room: 'island',
    isSeatedA: true,
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Seated bear must not trigger companion stroll'
);
assert.equal(
  evaluateCompanionStroll('bear-02', 'bear-05', triggeredState, {
    room: 'island',
    isTransitioningB: true,
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Transitioning bear must not trigger companion stroll'
);
assert.equal(
  evaluateCompanionStroll('bear-02', 'bear-05', { ...triggeredState, weather: 'rain' }, {
    room: 'island',
    interactions: { ...interactions, companionStrollChance: 1 }
  }),
  null,
  'Rain weather when residents belong indoors must not trigger outdoor stroll'
);
assert.doesNotThrow(() => {
  const fb = evaluateCompanionStroll('bear-02', 'bear-05', triggeredState, {
    room: 'island',
    interactions: null
  });
  assert.ok(fb === null || fb.distance > 0);
});

// 6. Location-specific dialogue data integrity, selection, non-clobbering rotation, fallback safety, and [0] priority
const majorRooms = ['island', 'cafe', 'bakery', 'grocer', 'beach', 'park', 'lighthouse', 'harbor', 'hall', 'hall-3f'];
for (const bear of residents) {
  for (const room of ['island', ...roomIds]) {
    const entries = locationDialogues.bears?.[bear.id]?.[room];
    assert.ok(Array.isArray(entries) && entries.length >= 1, `${bear.id} missing location dialogue for ${room}`);
    assert.ok(entries.every(line => typeof line === 'string' && line.trim().length > 0), `${bear.id} ${room} has blank location dialogue`);
  }

  // Different major rooms produce distinct lines & appear in residentDialogue alongside activity + weather lines
  const seenLocations = new Set();
  for (const room of majorRooms) {
    const state = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day: 1, minutes: 800 };
    const pickedLoc = pickLocationLine(bear.id, room, state);
    assert.ok(typeof pickedLoc === 'string' && pickedLoc.trim().length > 0, `${bear.id} ${room} picked location line should be non-empty`);
    seenLocations.add(pickedLoc);

    const lines = residentDialogue(bear, state, { room });
    assert.ok(lines.includes(pickedLoc), `${bear.id} in ${room} should include location line in dialogue`);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0), `${bear.id} in ${room} must not emit blank lines`);

    const pickedWeather = pickWeatherLine(bear.id, state, 'day');
    assert.ok(lines.includes(pickedWeather), `${bear.id} in ${room} should still include weather line`);
    const act = residentActivityFor(bear.id, state);
    if (act?.dialogue && act.source !== 'mayor') {
      assert.ok(lines.includes(act.dialogue), `${bear.id} in ${room} should still include activity line`);
    }
  }
  assert.equal(seenLocations.size, majorRooms.length, `${bear.id} should have distinct lines across major rooms`);

  // Implicit room resolution (without options.room) uses residentLocationFor
  const implicitState = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day: 2, minutes: 800 };
  const scheduledRoom = residentLocationFor(bear.id, implicitState);
  const expectedImplicitLoc = pickLocationLine(bear.id, scheduledRoom, implicitState);
  const implicitLines = residentDialogue(bear, implicitState);
  assert.ok(implicitLines.includes(expectedImplicitLoc), `${bear.id} should include location line for scheduled room ${scheduledRoom}`);
}

// Multi-line rotation across days/time buckets for location lines
const cafeVariants = new Set();
for (let day = 1; day <= 4; day++) {
  cafeVariants.add(pickLocationLine('bear-01', 'cafe', { ...freshSave(), day, minutes: 495 }));
}
assert.ok(cafeVariants.size >= 2, 'Should rotate across multiple location lines in cafe');

// Missing or invalid rooms / malformed location dialogue data fall back safely without blank lines
for (const badRoom of [undefined, null, '', 'unknown-room', '__proto__', 'constructor']) {
  for (const bear of residents) {
    assert.equal(pickLocationLine(bear.id, badRoom, freshSave()), null);
    const lines = residentDialogue(bear, { ...freshSave(), player: 'bear-05', weather: 'sunny', minutes: 720 }, { room: badRoom });
    assert.ok(Array.isArray(lines) && lines.length >= 2, `Fallback dialogue must remain valid for bad room ${String(badRoom)}`);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  }
}
for (const brokenLoc of [null, {}, { bears: null }, { bears: { 'bear-01': {} } }, { bears: { 'bear-01': { cafe: ['', '   ', null] } } }]) {
  assert.doesNotThrow(() => {
    assert.equal(pickLocationLine('bear-01', 'cafe', freshSave(), brokenLoc), null);
    const lines = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-04', weather: 'rain', minutes: 800 }, { room: 'cafe', locationDialogues: brokenLoc });
    assert.ok(Array.isArray(lines) && lines.length >= 2);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  });
}

// Election / Mayor [0] priority remains intact when location dialogue is present
const mayorCafeLines = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'sunny', minutes: 800 }, { room: 'cafe' });
assert.match(mayorCafeLines[0], /第一屆小熊島市長胖胖/);
assert.ok(mayorCafeLines.includes(pickLocationLine('bear-02', 'cafe', { ...freshSave(), minutes: 800 })));

const electedBeachLines = residentDialogue(xiaotao, electedState, { room: 'beach' });
assert.match(electedBeachLines[0], /第 2 屆小熊島長 小濤/);
assert.ok(electedBeachLines.includes(pickLocationLine('bear-01', 'beach', electedState)));

const campaignLighthouseLines = residentDialogue(xiaotao, campaignState, { room: 'lighthouse' });
assert.match(campaignLighthouseLines[0], /政見差異/);
assert.ok(campaignLighthouseLines.includes(pickLocationLine('bear-01', 'lighthouse', campaignState)));

// Fishing: weather & period weights, deterministic selection, full reachability, ambient/bear lines, legacy catalog compatibility
const validFishIds = new Set(FISH_CATALOG.map(f => f.id));
assert.equal(FISH_CATALOG.length, 6, 'Expected 6 fish entries in FISH_CATALOG');
assert.equal(periodFromMinutes(495), 'morning');
assert.equal(periodFromMinutes(800), 'afternoon');
assert.equal(periodFromMinutes(1080), 'evening');
assert.equal(periodFromMinutes(1260), 'night');
assert.equal(periodFromMinutes(120), 'night');

for (const fish of FISH_CATALOG) {
  for (const w of FISHING_WEATHERS) {
    assert.ok(Number.isFinite(fish.weatherWeights?.[w]) && fish.weatherWeights[w] > 0, `${fish.id} missing positive weather weight for ${w}`);
    assert.ok(typeof fish.catchLines?.weather?.[w] === 'string' && fish.catchLines.weather[w].trim().length > 0, `${fish.id} missing weather catchLine for ${w}`);
  }
  for (const p of FISHING_PERIODS) {
    assert.ok(Number.isFinite(fish.periodWeights?.[p]) && fish.periodWeights[p] > 0, `${fish.id} missing positive period weight for ${p}`);
    assert.ok(typeof fish.catchLines?.period?.[p] === 'string' && fish.catchLines.period[p].trim().length > 0, `${fish.id} missing period catchLine for ${p}`);
  }
}

// Deterministic selection & legal catalog membership for every weather x period
const reachableFishIds = new Set();
for (const w of FISHING_WEATHERS) {
  for (const p of FISHING_PERIODS) {
    assert.ok(typeof FISHING_AMBIENT_LINES[w]?.[p] === 'string' && FISHING_AMBIENT_LINES[w][p].trim().length > 0, `Missing ambient line for ${w}/${p}`);
    for (let i = 0; i < 40; i++) {
      const roll = i / 40;
      const a = pickRandomCatch(roll, { weather: w, period: p });
      const b = pickRandomCatch(roll, { weather: w, period: p });
      assert.equal(a.id, b.id, `pickRandomCatch must be deterministic for ${w}/${p} roll=${roll}`);
      assert.ok(validFishIds.has(a.id), `Picked fish ${a.id} must be in FISH_CATALOG`);
      reachableFishIds.add(a.id);
    }
  }
}
for (const fish of FISH_CATALOG) {
  assert.ok(reachableFishIds.has(fish.id), `Fish ${fish.id} must be reachable under valid weather/period conditions`);
}

// Minutes-based period lookup matches explicit period lookup
assert.equal(
  pickRandomCatch(0.62, { weather: 'rain', minutes: 1260 }).id,
  pickRandomCatch(0.62, { weather: 'rain', period: 'night' }).id,
  'minutes should resolve to matching fishing period'
);

// Weather & period noticeably adjust weights without locking out any species
const sardine = FISH_CATALOG.find(f => f.id === 'salt-sardine');
const squid = FISH_CATALOG.find(f => f.id === 'sea-squid');
assert.ok(fishWeightFor(sardine, { weather: 'sunny', period: 'morning' }) > fishWeightFor(sardine, { weather: 'rain', period: 'night' }));
assert.ok(fishWeightFor(squid, { weather: 'rain', period: 'night' }) > fishWeightFor(squid, { weather: 'sunny', period: 'morning' }));

// Bear & ambient fishing lines are deterministic, vary by weather/period, and handle invalid inputs safely
const lineRainNightA = pickFishingLine(squid, { weather: 'rain', period: 'night', bearId: 'bear-04', day: 2, minutes: 1260 });
const lineRainNightB = pickFishingLine(squid, { weather: 'rain', period: 'night', bearId: 'bear-04', day: 2, minutes: 1260 });
const lineSunnyMorning = pickFishingLine(squid, { weather: 'sunny', period: 'morning', bearId: 'bear-04', day: 2, minutes: 495 });
assert.equal(lineRainNightA, lineRainNightB, 'pickFishingLine must be deterministic');
assert.notEqual(lineRainNightA, lineSunnyMorning, 'pickFishingLine should vary across weather & period');

for (const bear of residents) {
  for (const w of FISHING_WEATHERS) {
    assert.ok(typeof FISHING_BEAR_REACTIONS[bear.id]?.weather?.[w] === 'string' && FISHING_BEAR_REACTIONS[bear.id].weather[w].trim().length > 0);
  }
  for (const p of FISHING_PERIODS) {
    assert.ok(typeof FISHING_BEAR_REACTIONS[bear.id]?.period?.[p] === 'string' && FISHING_BEAR_REACTIONS[bear.id].period[p].trim().length > 0);
  }
}

assert.doesNotThrow(() => {
  for (const badWeather of [undefined, null, '', 'typhoon', '__proto__']) {
    for (const badPeriod of [undefined, null, '', 'midnight', '__proto__']) {
      const fish = pickRandomCatch(NaN, { weather: badWeather, period: badPeriod });
      assert.ok(validFishIds.has(fish.id));
      const line = pickFishingLine(null, { weather: badWeather, period: badPeriod, bearId: 'bear-99' });
      assert.ok(typeof line === 'string' && line.trim().length > 0);
    }
  }
});

// Catalog count remains compatible when legacy fish IDs exist in save data
assert.equal(countCaughtFish(['anchovy', 'sea-bream']), 0);
assert.equal(countCaughtFish(['anchovy', 'salt-sardine', 'salt-sardine', 'coral-bream']), 2);

// Fishing catalog completion reward: completeness check, one-time celebration, personality lines & memorial safety
assert.equal(isFishCatalogComplete([]), false);
assert.equal(isFishCatalogComplete(null), false);
assert.equal(isFishCatalogComplete(['anchovy', 'sea-bream', 'a', 'b', 'c', 'd']), false);
assert.equal(isFishCatalogComplete(['salt-sardine', 'salt-sardine', 'salt-sardine', 'salt-sardine', 'salt-sardine', 'salt-sardine']), false);
assert.equal(isFishCatalogComplete(FISH_CATALOG.slice(0, -1).map(f => f.id)), false);
assert.equal(isFishCatalogComplete(FISH_CATALOG.map(f => f.id)), true);

const fishCongratsStyleChecks = {
  'bear-01': /……|呀|呢/,
  'bear-02': /慢慢|不急不趕/,
  'bear-03': /銀藍|粉橘|色彩|水彩|光澤/,
  'bear-04': /……/,
  'bear-05': /哇|超級|我也可以/
};
for (const bear of residents) {
  const entry = FISH_CATALOG_CONGRATS[bear.id];
  assert.ok(entry && entry.name === bear.name, `Missing fish congrats entry for ${bear.id}`);
  assert.ok(Array.isArray(entry.lines) && entry.lines.length >= 2, `${bear.id} fish congrats needs >= 2 lines`);
  assert.ok(entry.lines.every(l => typeof l === 'string' && l.trim().length > 0));
  assert.ok(entry.lines.some(l => fishCongratsStyleChecks[bear.id].test(l)), `${bear.id} fish congrats should match personality`);

  const cA = pickFishCatalogCongrats({ player: bear.id, day: 3, minutes: 720 });
  const cB = pickFishCatalogCongrats({ player: bear.id, day: 3, minutes: 720 });
  assert.deepEqual(cA, cB, 'pickFishCatalogCongrats must be deterministic');
  assert.notEqual(cA.bearId, bear.id, 'Congratulating resident should not be the player bear');
}
assert.doesNotThrow(() => {
  const bad = pickFishCatalogCongrats({ player: '__proto__', day: -1, minutes: NaN }, { bearId: '__proto__' });
  assert.ok(bad && bad.line && bad.speakerName);
});

const fishProgressState = { ...freshSave(), player: 'bear-01', day: 4, minutes: 600 };
for (const fish of FISH_CATALOG.slice(0, -1)) {
  const res = recordFishCatch(fishProgressState, fish.id, { day: 4, minutes: 600 });
  assert.equal(res.isNewFish, true);
  assert.equal(res.complete, false);
  assert.equal(res.newlyCompleted, false);
  assert.equal(res.reward, null);
  assert.equal(res.congrats, null);
  assert.equal(getFishCatalogMemorial(fishProgressState), null, 'Incomplete fish catalog must not unlock memorial');
}

// Catching the final species triggers celebration & memorial exactly once
const lastFish = FISH_CATALOG[FISH_CATALOG.length - 1];
const completeRes = recordFishCatch(fishProgressState, lastFish.id, { day: 4, minutes: 600, variant: 1 });
assert.equal(completeRes.isNewFish, true);
assert.equal(completeRes.complete, true);
assert.equal(completeRes.newlyCompleted, true);
assert.ok(completeRes.congrats && completeRes.congrats.bearId !== 'bear-01');
assert.equal(completeRes.reward.completedDay, 4);
assert.equal(completeRes.reward.celebrated, true);
assert.equal(completeRes.reward.legacy, false);
const unlockedMemorial = getFishCatalogMemorial(fishProgressState);
assert.ok(unlockedMemorial && unlockedMemorial.completed === true && unlockedMemorial.totalFish === FISH_CATALOG.length);
assert.equal(unlockedMemorial.speakerId, completeRes.congrats.bearId);
assert.equal(unlockedMemorial.line, completeRes.congrats.line);

// Subsequent catches never re-trigger celebration or overwrite original memorial speaker/day
fishProgressState.day = 9;
const repeatFishRes = recordFishCatch(fishProgressState, 'salt-sardine', { day: 9, minutes: 900, variant: 2 });
assert.equal(repeatFishRes.isNewFish, false);
assert.equal(repeatFishRes.complete, true);
assert.equal(repeatFishRes.newlyCompleted, false);
assert.equal(repeatFishRes.congrats, null);
assert.equal(fishProgressState.fishCatalogReward.completedDay, 4);
assert.equal(fishProgressState.fishCatalogReward.speakerId, completeRes.congrats.bearId);

// Un-migrated in-memory legacy full state catching a fish backfills quietly without repeat congrats spam
const legacyMemFishState = { ...freshSave(), player: 'bear-03', day: 10, fishCaught: FISH_CATALOG.map(f => f.id) };
assert.ok(getFishCatalogMemorial(legacyMemFishState), 'Legacy full state must render memorial even before save migration');
const legacyCatchRes = recordFishCatch(legacyMemFishState, 'coral-bream', { day: 10 });
assert.equal(legacyCatchRes.complete, true);
assert.equal(legacyCatchRes.newlyCompleted, false);
assert.equal(legacyCatchRes.congrats, null);
assert.equal(legacyMemFishState.fishCatalogReward?.legacy, true);
assert.equal(legacyMemFishState.fishCatalogReward?.celebrated, true);

// 7. Walk challenge (環島散步挑戰): sequential checkpoints, incomplete non-recording, save round-trip & data-driven congrats
const scenery = JSON.parse(fs.readFileSync(new URL('../assets/scenery/island.json', import.meta.url), 'utf8'));
const walkData = JSON.parse(fs.readFileSync(new URL('../assets/characters/walk-challenge.json', import.meta.url), 'utf8'));
const campaignData = JSON.parse(fs.readFileSync(new URL('../assets/election/campaign.json', import.meta.url), 'utf8'));

// Asset integrity check
for (const w of FISHING_WEATHERS) {
  assert.ok(typeof walkData.weatherNotes?.[w] === 'string' && walkData.weatherNotes[w].trim().length > 0);
}
for (const p of FISHING_PERIODS) {
  assert.ok(typeof walkData.periodNotes?.[p] === 'string' && walkData.periodNotes[p].trim().length > 0);
}
for (const bear of residents) {
  const bEntry = walkData.bears?.[bear.id];
  assert.ok(bEntry, `Missing walk challenge congrats for ${bear.id}`);
  for (const w of FISHING_WEATHERS) {
    assert.ok(Array.isArray(bEntry.weather?.[w]) && bEntry.weather[w].length >= 2, `${bear.id} missing weather congrats for ${w}`);
  }
  for (const p of FISHING_PERIODS) {
    assert.ok(typeof bEntry.period?.[p] === 'string' && bEntry.period[p].trim().length > 0, `${bear.id} missing period congrats for ${p}`);
  }
}

// Sequential checkpoint enforcement & incomplete non-recording
const walkSession = createWalkChallengeSession(scenery.marathon, MARATHON_CHECKPOINT_INDICES);
assert.ok(walkSession && walkSession.checkpoints.length === 5);
assert.match(formatWalkChallengeStatus(freshSave()), /尚未完圈/);

// Visiting checkpoints #2..#5 out of order must not advance step 0
for (let outIdx = 1; outIdx < walkSession.checkpoints.length; outIdx++) {
  const [ox, oy] = walkSession.checkpoints[outIdx].point;
  const outRes = advanceWalkChallenge(walkSession, ox, oy, 1.5);
  assert.equal(outRes.status, 'progress', `Out-of-order checkpoint ${outIdx} must not advance step 0`);
  assert.equal(walkSession.step, 0);
}

// Incomplete challenge state must not pollute save stats
const walkState = { ...freshSave(), player: 'bear-01', day: 2, weather: 'sunny', minutes: 540 };
assert.deepEqual(walkChallengeStats(walkState), { count: 0, bestTime: null });

// Walk through checkpoints 1..4 -> checkpoint status, then checkpoint 5 -> completed
for (let i = 0; i < 4; i++) {
  const [cx, cy] = walkSession.checkpoints[i].point;
  const stepRes = advanceWalkChallenge(walkSession, cx, cy, 4.0);
  assert.equal(stepRes.status, 'checkpoint');
  assert.equal(stepRes.step, i + 1);
  assert.equal(walkChallengeStats(walkState).count, 0, 'Must not record before final checkpoint');
}
const [endX, endY] = walkSession.checkpoints[4].point;
const doneRes = advanceWalkChallenge(walkSession, endX, endY, 5.2);
assert.equal(doneRes.status, 'completed');
assert.equal(doneRes.step, 5);
assert.equal(doneRes.finalTime, 27.2);

const rec1 = recordWalkChallengeCompletion(walkState, { bearId: 'bear-01', name: '小濤', time: doneRes.finalTime, day: 2 });
assert.deepEqual(rec1, { count: 1, bestTime: 27.2, finalTime: 27.2, isRecord: true });
assert.match(formatWalkChallengeStatus(walkState), /已完成 1 圈.*27\.2 秒/);

// Additional completions (including slower time & >5 runs) increment count while keeping bestRun
for (const [t, expectedBest] of [[31.5, 27.2], [24.8, 24.8], [29.0, 24.8], [26.3, 24.8], [28.4, 24.8]]) {
  recordWalkChallengeCompletion(walkState, { bearId: 'bear-01', name: '小濤', time: t, day: 3 });
  assert.equal(walkState.bestRun, expectedBest);
}
assert.equal(walkState.marathonCount, 6);
assert.equal(walkState.marathonRuns.length, 5, 'Leaderboard run history caps at 5 while marathonCount tracks all laps');

// Round-trip save write & read preserves count, bestRun, and runs
const walkMem = new Map();
const walkStorage = {
  getItem: k => (walkMem.has(k) ? walkMem.get(k) : null),
  setItem: (k, v) => { walkMem.set(k, String(v)); }
};
assert.equal(writeSave(walkState, walkStorage), true);
const walkReloaded = readSave(walkStorage);
assert.equal(walkReloaded.marathonCount, 6);
assert.equal(walkReloaded.bestRun, 24.8);
assert.equal(walkReloaded.marathonRuns.length, 5);

// Data-driven congratulation lines vary by weather & period, exclude player, and fall back safely
const congratsSunnyMorning = pickWalkChallengeCongrats({ ...walkReloaded, weather: 'sunny', minutes: 510 });
const congratsRainNight = pickWalkChallengeCongrats({ ...walkReloaded, weather: 'rain', minutes: 1290 });
assert.notEqual(congratsSunnyMorning.bearId, 'bear-01', 'Congratulating bear should be another island bear');
assert.notEqual(congratsSunnyMorning.line, congratsRainNight.line);
assert.notEqual(congratsSunnyMorning.atmosphereLine, congratsRainNight.atmosphereLine);
assert.doesNotThrow(() => {
  const fb = pickWalkChallengeCongrats({ weather: 'typhoon', minutes: NaN, player: 'bear-99' }, { dialogues: null });
  assert.ok(fb.speakerName && fb.line && fb.atmosphereLine);
});

// 8. Mayor policy feedback (campaign.json data-driven): mayor rotation, non-clobbering, no-mayor fallback, broken-data safety, [0] priority
const feedbackData = campaignData.policyFeedback;
assert.ok(feedbackData && typeof feedbackData === 'object', 'campaign.json must define policyFeedback');
for (const cand of campaignData.candidates) {
  for (const bear of residents) {
    const lines = feedbackData.byMayor?.[cand.id]?.[bear.id];
    assert.ok(Array.isArray(lines) && lines.length >= 2, `Missing byMayor feedback for mayor=${cand.id}, bear=${bear.id}`);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  }
}
for (const pol of campaignData.policies) {
  for (const bear of residents) {
    const lines = feedbackData.byPolicy?.[pol.id]?.[bear.id];
    assert.ok(Array.isArray(lines) && lines.length >= 2, `Missing byPolicy feedback for policy=${pol.id}, bear=${bear.id}`);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  }
}

// With an elected mayor, residentDialogue includes policy feedback (even when mayorPolicies is resolved from campaign.json) and rotates across days/periods
for (const cand of campaignData.candidates) {
  const mayorTermState = {
    ...freshSave(),
    player: 'bear-05',
    weather: 'sunny',
    day: 1,
    minutes: 800,
    election: { term: 2, mayorId: cand.id, mayorName: cand.name, winnerVotes: 4, winnerRate: 67, avgSupport: 65, standings: [] }
  };
  const listener = residents.find(r => r.id === (cand.id === 'bear-03' ? 'bear-01' : 'bear-03'));
  const seenFeedback = new Set();
  for (let day = 1; day <= 6; day++) {
    for (const min of [495, 720, 1080, 1260]) {
      const st = { ...mayorTermState, day, minutes: min };
      const picked = pickPolicyFeedbackLine(listener.id, st);
      assert.ok(typeof picked === 'string' && picked.trim().length > 0, `Mayor ${cand.id} should yield policy feedback`);
      assert.equal(picked.includes('{mayor}'), false, 'Policy feedback must replace {mayor} placeholder');
      seenFeedback.add(picked);
    }
  }
  assert.ok(seenFeedback.size >= 4, `Resident should rotate across multiple policy/mayor feedback lines for mayor ${cand.id} (got ${seenFeedback.size})`);

  // Feedback does not overwrite activity, location, or weather lines
  const lines = residentDialogue(listener, mayorTermState, { room: 'cafe' });
  const expectedFeedback = pickPolicyFeedbackLine(listener.id, mayorTermState);
  const expectedLoc = pickLocationLine(listener.id, 'cafe', mayorTermState);
  const expectedWeather = pickWeatherLine(listener.id, mayorTermState, 'day');
  const act = residentActivityFor(listener.id, mayorTermState);
  assert.ok(lines.includes(expectedFeedback), 'residentDialogue should include mayor policy feedback');
  assert.ok(lines.includes(expectedLoc), 'residentDialogue should still include location line');
  assert.ok(lines.includes(expectedWeather), 'residentDialogue should still include weather line');
  if (act?.dialogue && act.source !== 'mayor') {
    assert.ok(lines.includes(act.dialogue), 'residentDialogue should still include activity line');
  }
}

// Without an elected mayor or with empty policies, policy feedback safely falls back to null and preserves existing lines
for (const noMayorState of [
  { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 800, election: null },
  { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 800, election: undefined },
  { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 800, election: { mayorId: 'invalid-bear' } },
  { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 800, election: { mayorId: '__proto__' } },
  { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 800, election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', mayorPolicies: [] } }
]) {
  assert.equal(pickPolicyFeedbackLine('bear-03', noMayorState), null);
  const meimei = residents.find(r => r.id === 'bear-03');
  const fallbackLines = residentDialogue(meimei, noMayorState, { room: 'park' });
  assert.ok(Array.isArray(fallbackLines) && fallbackLines.length >= 3);
  assert.ok(fallbackLines.every(l => typeof l === 'string' && l.trim().length > 0));
  assert.ok(fallbackLines.includes(pickLocationLine('bear-03', 'park', noMayorState)));
  assert.ok(fallbackLines.includes(pickWeatherLine('bear-03', noMayorState, 'day')));
}

// Missing or corrupt campaign data falls back safely without throwing
for (const brokenCampaign of [
  null,
  {},
  { policyFeedback: null },
  { policyFeedback: { byMayor: null, byPolicy: { park: { 'bear-01': ['', '   ', null] } } } }
]) {
  assert.doesNotThrow(() => {
    assert.equal(pickPolicyFeedbackLine('bear-01', electedState, brokenCampaign), null);
    const lines = residentDialogue(xiaotao, electedState, { room: 'cafe', campaign: brokenCampaign });
    assert.ok(Array.isArray(lines) && lines.length >= 2);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
    assert.ok(lines.includes(pickLocationLine('bear-01', 'cafe', electedState)));
  });
}

// [0] priority remains intact when elected mayor has policy feedback and during ongoing election
const meimeiMayorState = {
  ...freshSave(),
  player: 'bear-05',
  weather: 'sunny',
  day: 2,
  minutes: 800,
  election: { term: 3, mayorId: 'bear-03', mayorName: '紅毛熊美美', winnerVotes: 5, winnerRate: 83, avgSupport: 72, mayorPolicies: ['park', 'eco', 'library'], standings: [] }
};
const meimei = residents.find(r => r.id === 'bear-03');
const meimeiMayorLines = residentDialogue(meimei, meimeiMayorState, { room: 'hall-3f' });
assert.match(meimeiMayorLines[0], /第 3 屆小熊島長 紅毛熊美美/);
assert.ok(meimeiMayorLines.includes(pickPolicyFeedbackLine('bear-03', meimeiMayorState)));

const ongoingWithMayorState = { ...meimeiMayorState, ongoingElectionDay: 2 };
const ongoingXiaotaoLines = residentDialogue(xiaotao, ongoingWithMayorState, { room: 'park' });
assert.match(ongoingXiaotaoLines[0], /政見差異/);
assert.ok(ongoingXiaotaoLines.includes(pickPolicyFeedbackLine('bear-01', ongoingWithMayorState)));
assert.ok(ongoingXiaotaoLines.includes(pickLocationLine('bear-01', 'park', ongoingWithMayorState)));

// Missing collection hints & daily wish linkage
// 1. All treasures across island/beach/park are reachable via dailyFindsForRoom across days
const reachableTreasures = new Set();
for (let d = 1; d <= 10; d++) {
  for (const r of ['island', 'beach', 'park']) {
    for (const item of dailyFindsForRoom(r, d, [])) reachableTreasures.add(item.id);
  }
}
for (const t of TREASURES) {
  assert.ok(reachableTreasures.has(t.id), `Treasure ${t.id} should be reachable across days`);
  const th = treasureMissingHint(t);
  assert.ok(typeof th === 'string' && th.includes(t.hint), `Treasure missing hint should include area ${t.hint}`);
  assert.ok(!th.includes(String(t.point[0])) && !th.includes(String(t.point[1])), 'Treasure hint must not leak exact coordinates');
}
for (const fish of FISH_CATALOG) {
  const cond = fishConditionHint(fish);
  const fh = fishMissingHint(fish);
  assert.ok(FISHING_WEATHERS.includes(cond.weather));
  assert.ok(FISHING_PERIODS.includes(cond.period));
  assert.ok(typeof fh === 'string' && fh.includes('碼頭'));
}

// 2. Missing hint selection is deterministic and avoids already-collected items & coordinate leaks
const partialColState = {
  ...freshSave(),
  day: 2,
  treasures: ['pearl-shell', 'pine-cone', 'strawberry-candy'],
  fishCaught: ['salt-sardine']
};
const hintTreasureA = pickMissingCollectionHint(partialColState, { day: 2, kind: 'treasure' });
const hintTreasureB = pickMissingCollectionHint(partialColState, { day: 2, kind: 'treasure' });
assert.deepEqual(hintTreasureA, hintTreasureB, 'Missing treasure hint selection must be deterministic');
assert.ok(hintTreasureA && !partialColState.treasures.includes(hintTreasureA.id));
assert.equal(Object.hasOwn(hintTreasureA, 'point'), false);
const pickedTreasureObj = TREASURES.find(t => t.id === hintTreasureA.id);
assert.ok(!hintTreasureA.message.includes(String(pickedTreasureObj.point[0])));
assert.ok(!hintTreasureA.message.includes(String(pickedTreasureObj.point[1])));

const hintFishA = pickMissingCollectionHint(partialColState, { day: 2, kind: 'fish' });
const hintFishB = pickMissingCollectionHint(partialColState, { day: 2, kind: 'fish' });
assert.deepEqual(hintFishA, hintFishB, 'Missing fish hint selection must be deterministic');
assert.ok(hintFishA && !partialColState.fishCaught.includes(hintFishA.id));

// Corrupt/missing collection arrays safely fall back without throwing
assert.doesNotThrow(() => {
  const badHint = pickMissingCollectionHint({ treasures: null, fishCaught: [123, null], day: -5 });
  assert.ok(badHint && (badHint.kind === 'treasure' || badHint.kind === 'fish'));
  assert.equal(countCollectedTreasures(null), 0);
  assert.equal(countCollectedTreasures(['pine-cone', 'pine-cone', 'legacy-unknown']), 1);
});

// 3. Daily wishes point to uncollected items when missing (with relaxed days still allowed)
const goalDays1 = dailyGoalsForDay(1, { ...freshSave(), day: 1, treasures: ['pearl-shell'], fishCaught: [] });
assert.equal(goalDays1.length, 3);
const colGoal1 = goalDays1.find(g => g.id === 'collect-treasure' || g.id === 'collect-fish');
assert.ok(colGoal1, 'Day 1 with missing collection items should include a collection-linked wish');
assert.ok(!['pearl-shell'].includes(colGoal1.targetId));

// Only fish missing -> points to missing fish
const onlyFishMissingState = {
  ...freshSave(),
  day: 1,
  treasures: TREASURES.map(t => t.id),
  fishCaught: FISH_CATALOG.slice(0, -1).map(f => f.id)
};
const missingLastFish = FISH_CATALOG[FISH_CATALOG.length - 1].id;
const fishOnlyGoal = pickDailyCollectionGoal(1, onlyFishMissingState);
assert.equal(fishOnlyGoal?.id, 'collect-fish');
assert.equal(fishOnlyGoal?.targetId, missingLastFish);
assert.ok(dailyGoalsForDay(1, onlyFishMissingState).some(g => g.id === 'collect-fish' && g.targetId === missingLastFish));

// Only treasure missing -> points to missing treasure
const onlyTreasureMissingState = {
  ...freshSave(),
  day: 2,
  treasures: TREASURES.slice(0, -1).map(t => t.id),
  fishCaught: FISH_CATALOG.map(f => f.id)
};
const missingLastTreasure = TREASURES[TREASURES.length - 1].id;
const treasureOnlyGoal = pickDailyCollectionGoal(2, onlyTreasureMissingState);
assert.equal(treasureOnlyGoal?.id, 'collect-treasure');
assert.equal(treasureOnlyGoal?.targetId, missingLastTreasure);
assert.ok(dailyGoalsForDay(2, onlyTreasureMissingState).some(g => g.id === 'collect-treasure' && g.targetId === missingLastTreasure));

// Mid-day latched collectionGoal remains stable after collecting the target item
const latchedState = {
  ...onlyFishMissingState,
  dailyGoals: { day: 1, done: [], bonusClaimed: false, collectionGoal: fishOnlyGoal },
  fishCaught: FISH_CATALOG.map(f => f.id)
};
assert.ok(
  dailyGoalsForDay(1, latchedState).some(g => g.id === 'collect-fish' && g.targetId === missingLastFish),
  'Latched daily collection goal should stay stable mid-day even after catching the item'
);

// 4. When all treasures and fish are collected, daily wishes fall back cleanly to general lifestyle goals
const fullCollectionState = {
  ...freshSave(),
  treasures: TREASURES.map(t => t.id),
  fishCaught: FISH_CATALOG.map(f => f.id)
};
assert.equal(pickMissingCollectionHint(fullCollectionState, { day: 1, kind: 'treasure' }), null);
assert.equal(pickMissingCollectionHint(fullCollectionState, { day: 1, kind: 'fish' }), null);
assert.equal(pickMissingCollectionHint(fullCollectionState, { day: 1, kind: 'any' }), null);
const lifestyleIds = new Set(DAILY_GOAL_POOL.map(g => g.id));
for (let d = 1; d <= 10; d++) {
  assert.equal(pickDailyCollectionGoal(d, fullCollectionState), null);
  const fullGoals = dailyGoalsForDay(d, fullCollectionState);
  const baseGoals = dailyGoalsForDay(d);
  assert.deepEqual(fullGoals, baseGoals, `Day ${d} should fall back to general lifestyle wishes when fully collected`);
  assert.ok(fullGoals.every(g => lifestyleIds.has(g.id)));
}

// 9. Resident personality profiles, catchphrase interspersing, [0] priority, and missing-data fallback
const expectedCatchphrases = {
  'bear-01': ['好我會在思考看看！'],
  'bear-02': ['慢慢來就好。', '繞遠路是最快的捷徑！'],
  'bear-03': ['今年的楓葉緩緩的飄落……'],
  'bear-04': ['……嗯，我聽見了。', '書中的故事還是要靠自己的努力去實踐'],
  'bear-05': ['我也可以！']
};

for (const bear of residents) {
  const p = getResidentPersonality(bear);
  assert.ok(p, `${bear.id} must have normalized personality profile`);
  assert.ok(typeof p.summary === 'string' && p.summary.length > 0, `${bear.id} missing personality summary`);
  assert.ok(typeof p.description === 'string' && p.description.length > 0, `${bear.id} missing personality description`);
  assert.ok(typeof p.speechStyle === 'string' && p.speechStyle.length > 0, `${bear.id} missing personality speechStyle`);
  assert.ok(Array.isArray(p.catchphrases) && p.catchphrases.length >= 1, `${bear.id} missing catchphrases`);
  assert.deepEqual(p.catchphrases, expectedCatchphrases[bear.id], `${bear.id} catchphrases must match confirmed spec`);
  assert.ok(residentPersonalitySummary(bear).length > 0, `${bear.id} summary helper should return non-empty text`);

  // Catchphrases can be selected in dialogue across days/periods without appearing in every single dialogue
  const seenPicked = new Set();
  const seenInDialogue = new Set();
  let withCatchphraseCount = 0;
  let withoutCatchphraseCount = 0;
  for (let day = 1; day <= 6; day++) {
    for (const minutes of [495, 720, 1080]) {
      const st = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day, minutes };
      const cp = pickCatchphraseLine(bear, st);
      assert.ok(p.catchphrases.includes(cp), `${bear.id} pickCatchphraseLine must return valid catchphrase`);
      seenPicked.add(cp);

      const dialogue = residentDialogue(bear, st, { room: 'island' });
      const matched = dialogue.filter(line => p.catchphrases.includes(line));
      if (matched.length > 0) {
        withCatchphraseCount++;
        for (const m of matched) seenInDialogue.add(m);
      } else {
        withoutCatchphraseCount++;
      }
    }
  }
  assert.equal(seenPicked.size, p.catchphrases.length, `${bear.id} should rotate through all catchphrases`);
  assert.equal(seenInDialogue.size, p.catchphrases.length, `${bear.id} catchphrases should be selectable inside residentDialogue`);
  assert.ok(withCatchphraseCount > 0 && withoutCatchphraseCount > 0, `${bear.id} catchphrases should intersperse naturally, not appear in every dialogue`);
}

// [0] priority remains intact even when catchphrase is explicitly included
const mayorPangWithCatchphrase = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'sunny', minutes: 720 }, { includeCatchphrase: true });
assert.match(mayorPangWithCatchphrase[0], /第一屆小熊島市長胖胖/);
assert.ok(mayorPangWithCatchphrase.some(l => expectedCatchphrases['bear-02'].includes(l)), 'Mayor dialogue can include catchphrase without displacing [0]');

const electedWithCatchphrase = residentDialogue(xiaotao, electedState, { includeCatchphrase: true });
assert.match(electedWithCatchphrase[0], /第 2 屆小熊島長 小濤/);
assert.ok(electedWithCatchphrase.some(l => expectedCatchphrases['bear-01'].includes(l)));

const campaignWithCatchphrase = residentDialogue(xiaotao, campaignState, { includeCatchphrase: true });
assert.match(campaignWithCatchphrase[0], /政見差異/);
assert.ok(campaignWithCatchphrase.some(l => expectedCatchphrases['bear-01'].includes(l)));
assert.equal(shouldIncludeCatchphrase('bear-01', freshSave(), { includeCatchphrase: false }), false);

// Missing, null, or malformed personality data falls back safely without throwing
for (const brokenPersonality of [undefined, null, '', {}, { catchphrases: null }, { catchphrases: ['', '   ', null, 123] }]) {
  assert.doesNotThrow(() => {
    const brokenBear = { id: 'bear-01', name: '小濤', dialogue: [], personality: brokenPersonality };
    assert.equal(pickCatchphraseLine(brokenBear, freshSave()), null);
    assert.ok(residentPersonalitySummary(brokenBear).length > 0);
    const lines = residentDialogue(brokenBear, { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 720 }, { includeCatchphrase: true });
    assert.ok(Array.isArray(lines) && lines.length >= 2);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  });
}
assert.doesNotThrow(() => {
  assert.equal(getResidentPersonality(null), null);
  assert.equal(getResidentPersonality('__proto__'), null);
  assert.equal(pickCatchphraseLine({ id: 'bear-99' }, freshSave(), { residents: null }), null);
  const lines = residentDialogue({ id: 'bear-99', name: '訪客' }, freshSave(), { personality: null, residents: null });
  assert.ok(Array.isArray(lines) && lines.length >= 2);
  assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
});

// 10. Weather-linked mood dialogues (data-driven, selectable per weather, non-overwriting, [0] priority intact, missing-data safe)
assert.ok(getWeatherMoodDialogues()?.bears, 'weather-moods.json should be loaded via getWeatherMoodDialogues');
const moodSignatureKeywords = {
  sunny: /出門|走出門|外出/,
  cloudy: /散步/,
  rain: /室內|屋裡|屋子/
};
const requiredCatchphraseInMood = {
  'bear-01': '好我會在思考看看！',
  'bear-02': '慢慢來就好。',
  'bear-03': '今年的楓葉緩緩的飄落……',
  'bear-04': '……嗯，我聽見了。',
  'bear-05': '我也可以'
};

for (const bear of residents) {
  const allMoodLinesForBear = [];
  for (const w of weathers) {
    const entries = weatherMoods.bears?.[bear.id]?.[w];
    assert.ok(Array.isArray(entries) && entries.length >= 2, `${bear.id} missing weather mood entries for ${w}`);
    assert.ok(entries.every(l => typeof l === 'string' && l.trim().length > 0), `${bear.id} ${w} mood lines must be non-empty`);
    assert.ok(entries.some(l => moodSignatureKeywords[w].test(l)), `${bear.id} ${w} mood lines should reflect ${w} mood theme`);
    allMoodLinesForBear.push(...entries);

    const pickedSeen = new Set();
    const inDialogueSeen = new Set();
    for (let day = 1; day <= 6; day++) {
      for (const minutes of [495, 720, 1080]) {
        const st = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: w, day, minutes };
        const moodLine = pickWeatherMoodLine(bear.id, st);
        assert.ok(entries.includes(moodLine), `${bear.id} ${w} pickWeatherMoodLine must return valid mood line`);
        pickedSeen.add(moodLine);

        const dialogue = residentDialogue(bear, st, { room: 'island' });
        assert.ok(dialogue.includes(moodLine), `${bear.id} ${w} residentDialogue must include selected weather mood line`);
        const expectedWeather = pickWeatherLine(bear.id, st, periodFromMinutes(minutes) === 'night' ? 'night' : 'day');
        if (expectedWeather) {
          assert.ok(dialogue.includes(expectedWeather), `${bear.id} ${w} weather mood line must not overwrite weather observation line`);
        }
        const expectedLoc = pickLocationLine(bear.id, 'island', st);
        if (expectedLoc) {
          assert.ok(dialogue.includes(expectedLoc), `${bear.id} ${w} weather mood line must not overwrite location line`);
        }
        inDialogueSeen.add(moodLine);
      }
    }
    assert.equal(pickedSeen.size, entries.length, `${bear.id} should rotate through all ${w} mood lines`);
    assert.equal(inDialogueSeen.size, entries.length, `${bear.id} ${w} mood lines should all be reachable via residentDialogue`);
  }
  assert.ok(
    allMoodLinesForBear.some(l => l.includes(requiredCatchphraseInMood[bear.id])),
    `${bear.id} weather mood lines should naturally intersperse catchphrase`
  );
}

// [0] priority remains intact across sunny / cloudy / rain when weather mood lines are included
for (const w of weathers) {
  const mayorPangMood = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: w, minutes: 720 });
  assert.match(mayorPangMood[0], /第一屆小熊島市長胖胖/);
  assert.ok(mayorPangMood.includes(pickWeatherMoodLine('bear-02', { ...freshSave(), weather: w, minutes: 720 })));

  const electedMood = residentDialogue(xiaotao, { ...electedState, weather: w });
  assert.match(electedMood[0], /第 2 屆小熊島長 小濤/);
  assert.ok(electedMood.includes(pickWeatherMoodLine('bear-01', { ...electedState, weather: w })));

  const campaignMood = residentDialogue(xiaotao, { ...campaignState, weather: w });
  assert.match(campaignMood[0], /政見差異/);
  assert.ok(campaignMood.includes(pickWeatherMoodLine('bear-01', { ...campaignState, weather: w })));
}

// Missing / invalid weather, unknown bear, or malformed weather-moods data falls back safely without throwing
for (const badWeather of [undefined, null, '', 'typhoon', '__proto__', 'constructor']) {
  assert.equal(pickWeatherMoodLine('bear-01', { ...freshSave(), weather: badWeather }), null);
  const lines = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-04', weather: badWeather, minutes: 720 });
  assert.ok(Array.isArray(lines) && lines.length >= 2);
  assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
}
for (const brokenMoods of [
  null,
  {},
  [],
  { bears: null },
  { bears: { 'bear-01': null } },
  { bears: { 'bear-01': { sunny: ['', '   ', null, 123] } } }
]) {
  assert.doesNotThrow(() => {
    assert.equal(pickWeatherMoodLine('bear-01', { ...freshSave(), weather: 'sunny' }, brokenMoods), null);
    const lines = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-04', weather: 'sunny', minutes: 720 }, { weatherMoods: brokenMoods });
    assert.ok(Array.isArray(lines) && lines.length >= 2);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  });
}
assert.doesNotThrow(() => {
  assert.equal(pickWeatherMoodLine(null, freshSave()), null);
  assert.equal(pickWeatherMoodLine('__proto__', freshSave()), null);
  assert.equal(pickWeatherMoodLine('bear-99', freshSave()), null);
});

// 11. Clear night outdoor stargazing dialogues (sunny + night + outdoor only, [0] priority intact, encounter rotation, fallback safety)
assert.ok(getStargazeDialogues()?.bears, 'stargaze-dialogues.json should be loaded via getStargazeDialogues');

const stargazeStyleChecks = {
  'bear-01': /……|原來|呢|呀/,
  'bear-02': /慢慢|不趕時間/,
  'bear-03': /靛藍|銀|粉金|淺金|微光|光澤/,
  'bear-04': /……/,
  'bear-05': /哇！|超級|我也可以/
};

for (const min of [1180, 1185, 1260, 120, 329]) {
  assert.equal(isSunnyNightOutdoors({ weather: 'sunny', minutes: min }, 'island'), true, `minutes=${min} sunny island should be stargaze eligible`);
  assert.equal(isSunnyNightOutdoors({ weather: 'sunny', minutes: min }, 'beach'), true, `minutes=${min} sunny beach should be stargaze eligible`);
  assert.equal(isSunnyNightOutdoors({ weather: 'sunny', minutes: min }, 'park'), true, `minutes=${min} sunny park should be stargaze eligible`);
  assert.equal(isSunnyNightOutdoors({ weather: 'cloudy', minutes: min }, 'beach'), false, `cloudy night must not trigger stargaze`);
  assert.equal(isSunnyNightOutdoors({ weather: 'rain', minutes: min }, 'beach'), false, `rain night must not trigger stargaze`);
  assert.equal(isSunnyNightOutdoors({ weather: 'sunny', minutes: min }, 'cafe'), false, `indoor cafe must not trigger stargaze`);
  assert.equal(isSunnyNightOutdoors({ weather: 'sunny', minutes: min }, 'home-2'), false, `indoor home-2 must not trigger stargaze`);
}
for (const min of [330, 495, 720, 1020, 1080, 1179]) {
  assert.equal(isSunnyNightOutdoors({ weather: 'sunny', minutes: min }, 'beach'), false, `non-night minutes=${min} must not trigger stargaze`);
}
assert.equal(isSunnyNightOutdoors({ weather: 'sunny' }, 'beach'), false, 'Missing minutes must not trigger stargaze');

for (const bear of residents) {
  const entries = stargazeDialogues.bears?.[bear.id];
  assert.ok(Array.isArray(entries) && entries.length >= 2, `${bear.id} missing stargaze dialogue entries`);
  assert.ok(entries.every(l => typeof l === 'string' && l.trim().length > 0), `${bear.id} stargaze lines must be non-empty`);
  assert.ok(entries.some(l => stargazeStyleChecks[bear.id].test(l)), `${bear.id} stargaze lines should match confirmed personality`);

  const pickedSeen = new Set();
  const dialogueSeen = new Set();
  for (const room of ['island', 'beach', 'park']) {
    for (let day = 1; day <= 4; day++) {
      for (const minutes of [1185, 1260]) {
        const st = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day, minutes };
        const line = pickStargazeLine(bear.id, st, { room });
        assert.ok(entries.includes(line), `${bear.id} sunny night ${room} should pick valid stargaze line`);
        pickedSeen.add(line);

        const dialogue = residentDialogue(bear, st, { room });
        assert.ok(dialogue.includes(line), `${bear.id} sunny night ${room} residentDialogue should include stargaze line`);
        const expectedLoc = pickLocationLine(bear.id, room, st);
        if (expectedLoc) assert.ok(dialogue.includes(expectedLoc), 'Stargaze line must not overwrite location line');
        dialogueSeen.add(line);
      }
    }
  }
  assert.equal(pickedSeen.size, entries.length, `${bear.id} should rotate through all stargaze lines`);
  assert.equal(dialogueSeen.size, entries.length, `${bear.id} stargaze lines should all be selectable in residentDialogue`);

  // Non-trigger conditions: cloudy night, rain night, indoors at night (explicit & implicit home), daytime/sunset outdoors
  const forbiddenCases = [
    [{ ...freshSave(), weather: 'cloudy', day: 1, minutes: 1260 }, { room: 'beach' }, 'cloudy night beach'],
    [{ ...freshSave(), weather: 'rain', day: 1, minutes: 1260 }, { room: 'park' }, 'rain night park'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 1260 }, { room: 'cafe' }, 'sunny night indoors (cafe)'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 1260 }, { room: 'home-2' }, 'sunny night indoors (home-2)'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 1260 }, {}, 'sunny night implicit home room'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 720 }, { room: 'beach' }, 'sunny day beach'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 1080 }, { room: 'park' }, 'sunny sunset park']
  ];
  for (const [st, opts, label] of forbiddenCases) {
    assert.equal(pickStargazeLine(bear.id, st, opts), null, `${bear.id} must not pick stargaze line for ${label}`);
    const dialogue = residentDialogue(bear, st, opts);
    assert.ok(!dialogue.some(l => entries.includes(l)), `${bear.id} residentDialogue must not include stargaze line for ${label}`);
  }
}

// [0] priority remains intact during sunny night outdoors
const mayorPangStargaze = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 1, minutes: 1260 }, { room: 'beach' });
assert.match(mayorPangStargaze[0], /第一屆小熊島市長胖胖/);
assert.ok(mayorPangStargaze.includes(pickStargazeLine('bear-02', { ...freshSave(), weather: 'sunny', day: 1, minutes: 1260 }, { room: 'beach' })));

const electedStargaze = residentDialogue(xiaotao, { ...electedState, weather: 'sunny', minutes: 1260 }, { room: 'park' });
assert.match(electedStargaze[0], /第 2 屆小熊島長 小濤/);
assert.ok(electedStargaze.includes(pickStargazeLine('bear-01', { ...electedState, weather: 'sunny', minutes: 1260 }, { room: 'park' })));

const campaignStargaze = residentDialogue(xiaotao, { ...campaignState, weather: 'sunny', minutes: 1260 }, { room: 'island' });
assert.match(campaignStargaze[0], /政見差異/);
assert.ok(campaignStargaze.includes(pickStargazeLine('bear-01', { ...campaignState, weather: 'sunny', minutes: 1260 }, { room: 'island' })));

// Encounter rotation includes stargaze exchanges ONLY during sunny night outdoors
for (const [idA, idB, expectedSpecial] of [['bear-01', 'bear-05', true], ['bear-01', 'bear-02', false]]) {
  let sawStargaze = false;
  let sawNormal = false;
  for (let day = 1; day <= 12; day++) {
    const st = { ...freshSave(), player: 'bear-04', weather: 'sunny', day, minutes: 1185 };
    const encA = pickEncounterDialogue(idA, idB, st, interactions, { room: 'beach' });
    const encB = pickEncounterDialogue(idB, idA, st, interactions, { room: 'beach' });
    assert.deepEqual(encA, encB, `Sunny night outdoor encounter for ${idA}:${idB} must be symmetric`);
    assert.equal(encA.isSpecialPair, expectedSpecial);
    if (encA.theme === 'stargaze') {
      sawStargaze = true;
      for (const turn of encA.lines) {
        assert.ok(stargazeDialogues.bears[turn.speaker].includes(turn.text), `Stargaze encounter line for ${turn.speaker} must come from stargaze-dialogues.json`);
      }
    } else {
      sawNormal = true;
    }
  }
  assert.ok(sawStargaze && sawNormal, `${idA}:${idB} sunny night outdoor encounter should rotate between stargaze and regular exchanges`);

  // Must NEVER pick stargaze during cloudy/rain night, indoor rooms, or daytime
  for (const [st, room, label] of [
    [{ ...freshSave(), weather: 'cloudy', day: 1, minutes: 1260 }, 'beach', 'cloudy night'],
    [{ ...freshSave(), weather: 'rain', day: 1, minutes: 1260 }, 'park', 'rain night'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 1260 }, 'cafe', 'indoor night'],
    [{ ...freshSave(), weather: 'sunny', day: 1, minutes: 720 }, 'island', 'sunny day']
  ]) {
    for (let day = 1; day <= 6; day++) {
      const enc = pickEncounterDialogue(idA, idB, { ...st, day }, interactions, { room });
      assert.notEqual(enc.theme, 'stargaze', `${idA}:${idB} must not pick stargaze during ${label}`);
    }
  }
}

// evaluateResidentEncounter on sunny night outdoors (19:45 before 20:00 sleep) can trigger stargaze encounter without throwing
let evalSawStargaze = false;
for (let day = 1; day <= 10; day++) {
  const ev = evaluateResidentEncounter(
    [
      { bearId: 'bear-01', room: 'beach', x: 430, y: 175 },
      { bearId: 'bear-03', room: 'beach', x: 445, y: 180 }
    ],
    { ...freshSave(), player: 'bear-02', weather: 'sunny', day, minutes: 1185 },
    { currentRoom: 'beach' }
  );
  assert.ok(ev && ev.lines.length >= 3 && ev.lines.length <= 5);
  if (ev.theme === 'stargaze') evalSawStargaze = true;
}
assert.ok(evalSawStargaze, 'evaluateResidentEncounter should reach stargaze exchange across sunny night rotations outdoors');

// Missing or malformed stargaze data falls back safely without throwing
for (const brokenStargaze of [
  null,
  {},
  [],
  { bears: null },
  { bears: { 'bear-01': null } },
  { bears: { 'bear-01': ['', '   ', null, 123] } }
]) {
  assert.doesNotThrow(() => {
    const st = { ...freshSave(), player: 'bear-04', weather: 'sunny', day: 1, minutes: 1260 };
    assert.equal(pickStargazeLine('bear-01', st, { room: 'beach', stargazeDialogues: brokenStargaze }), null);
    const lines = residentDialogue(xiaotao, st, { room: 'beach', stargazeDialogues: brokenStargaze });
    assert.ok(Array.isArray(lines) && lines.length >= 2);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
    const enc = pickEncounterDialogue('bear-01', 'bear-05', st, interactions, { room: 'beach', stargazeDialogues: brokenStargaze });
    assert.ok(enc && enc.lines.length >= 3 && enc.lines.length <= 5 && enc.theme !== 'stargaze');
  });
}
assert.doesNotThrow(() => {
  const st = { ...freshSave(), weather: 'sunny', minutes: 1260 };
  assert.equal(pickStargazeLine(null, st, { room: 'beach' }), null);
  assert.equal(pickStargazeLine('__proto__', st, { room: 'beach' }), null);
  assert.equal(pickStargazeLine('bear-99', st, { room: 'beach' }), null);
  assert.equal(pickStargazeLine('bear-01', st, { room: '__proto__' }), null);
});

// Daily wish completion feedback, resident rotation & non-punishing cumulative history
for (const bear of residents) {
  const entry = DAILY_WISH_CONGRATS[bear.id];
  assert.ok(entry && entry.name === bear.name, `Missing daily wish congrats for ${bear.id}`);
  assert.ok(Array.isArray(entry.lines) && entry.lines.length >= 2);
  assert.ok(entry.lines.every(l => typeof l === 'string' && l.trim().length > 0));
}

const wishCongratsSpeakers = new Set();
const wishCongratsLines = new Set();
for (let d = 1; d <= 12; d++) {
  const c = pickDailyWishCongrats({ ...freshSave(), player: 'bear-01', day: d, dailyWishRecord: { totalCompleted: d - 1, completedDays: [], lastCongrats: null } });
  assert.notEqual(c.bearId, 'bear-01', 'Player bear should not congratulate itself');
  assert.ok(c.line.trim().length > 0);
  wishCongratsSpeakers.add(c.bearId);
  wishCongratsLines.add(c.line);
}
assert.ok(wishCongratsSpeakers.size >= 4, 'Daily wish congrats must rotate across resident bears');
assert.ok(wishCongratsLines.size >= 6, 'Daily wish congrats must rotate across personality lines');
assert.doesNotThrow(() => {
  const fb = pickDailyWishCongrats({ player: '__proto__', day: -3 });
  assert.ok(fb && fb.bearId && fb.line.trim().length > 0);
});

const wishState = { ...freshSave(), player: 'bear-02', day: 1 };
const day1Goals = dailyGoalsForDay(1, wishState);
assert.equal(day1Goals.length, 3);
const step1 = completeDailyWishGoal(wishState, day1Goals[0].id);
assert.equal(step1.completedGoal?.id, day1Goals[0].id);
assert.equal(step1.allCompleted, false);
assert.equal(step1.newlyCompletedDay, false);
assert.equal(step1.record.totalCompleted, 0);

const step2 = completeDailyWishGoal(wishState, day1Goals[1].id);
assert.equal(step2.allCompleted, false);
assert.equal(wishState.badges, 0);

const step3 = completeDailyWishGoal(wishState, day1Goals[2].id);
assert.equal(step3.allCompleted, true);
assert.equal(step3.newlyCompletedDay, true);
assert.equal(step3.badgeAwarded, true);
assert.ok(step3.congrats && step3.congrats.bearId !== 'bear-02');
assert.equal(wishState.badges, 1);
assert.equal(wishState.dailyWishRecord.totalCompleted, 1);
assert.deepEqual(wishState.dailyWishRecord.completedDays, [1]);

// Same-day duplicate completion must not double-count or award duplicate badge
const dupStep = completeDailyWishGoal(wishState, day1Goals[2].id);
assert.equal(dupStep.completedGoal, null);
assert.equal(dupStep.newlyCompletedDay, false);
assert.equal(dupStep.badgeAwarded, false);
const dupDirect = recordDailyWishCompletion(wishState, { day: 1 });
assert.equal(dupDirect.recorded, false);
assert.equal(wishState.dailyWishRecord.totalCompleted, 1);
assert.deepEqual(wishState.dailyWishRecord.completedDays, [1]);
assert.equal(wishState.badges, 1);

// Skipping day 2 (interruption) and completing day 3 preserves cumulative count without resetting
wishState.day = 3;
wishState.dailyGoals = { day: 3, done: [], bonusClaimed: false };
const day3Goals = dailyGoalsForDay(3, wishState);
for (const g of day3Goals) {
  completeDailyWishGoal(wishState, g.id);
}
assert.equal(wishState.dailyWishRecord.totalCompleted, 2);
assert.deepEqual(wishState.dailyWishRecord.completedDays, [1, 3]);
assert.equal(wishState.badges, 2);
const journalSummary = getDailyWishJournalSummary(wishState);
assert.equal(journalSummary.totalCompleted, 2);
assert.deepEqual(journalSummary.completedDays, [1, 3]);
assert.equal(journalSummary.completedToday, true);
assert.equal(journalSummary.lastCongrats?.day, 3);

// 13. Morning wake-up dream dialogues (data-driven, morning-only, first-talk tracking, [0] priority intact, fallback safety)
assert.ok(getMorningDreamDialogues()?.bears, 'morning-dreams.json should be loaded via getMorningDreamDialogues');

const dreamStyleChecks = {
  'bear-01': /……|原來|呢/,
  'bear-02': /慢慢|不趕時間|從容/,
  'bear-03': /粉橘|淡金|水彩|微光|光芒|閃閃發亮|白袍|名校/,
  'bear-04': /……/,
  'bear-05': /哇|超級|我也可以/
};

for (const min of [330, 390, 495, 599]) {
  assert.equal(isMorningPeriod({ minutes: min }), true, `minutes=${min} should be morning period`);
}
for (const min of [0, 120, 329, 600, 720, 1020, 1080, 1180, 1260, NaN, undefined]) {
  assert.equal(isMorningPeriod({ minutes: min }), false, `minutes=${String(min)} must not be morning period`);
}
assert.equal(isMorningPeriod(null), false);

for (const bear of residents) {
  const entries = morningDreams.bears?.[bear.id];
  assert.ok(Array.isArray(entries) && entries.length >= 2, `${bear.id} missing morning dream dialogue entries`);
  assert.ok(entries.every(l => typeof l === 'string' && l.trim().length > 0), `${bear.id} morning dream lines must be non-empty`);
  assert.ok(entries.some(l => dreamStyleChecks[bear.id].test(l)), `${bear.id} morning dream lines should match confirmed personality`);

  // Morning period selects & rotates through all dream lines for first talk
  const pickedSeen = new Set();
  const dialogueSeen = new Set();
  for (let day = 1; day <= 6; day++) {
    for (const minutes of [390, 495, 570]) {
      const st = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day, minutes };
      const line = pickMorningDreamLine(bear.id, st);
      assert.ok(entries.includes(line), `${bear.id} morning minutes=${minutes} should pick valid dream line`);
      pickedSeen.add(line);

      const dialogue = residentDialogue(bear, st, { room: 'island' });
      assert.ok(dialogue.includes(line), `${bear.id} morning residentDialogue should include dream line`);
      if (bear.id !== 'bear-02') {
        assert.equal(dialogue[0], line, `${bear.id} non-mayor morning wake-up first line should be dream line`);
      }
      dialogueSeen.add(line);
    }
  }
  assert.equal(pickedSeen.size, entries.length, `${bear.id} should rotate through all morning dream lines`);
  assert.equal(dialogueSeen.size, entries.length, `${bear.id} morning dream lines should all be reachable via residentDialogue`);

  // Non-morning periods never trigger dream lines
  for (const [min, label] of [[600, 'day start'], [720, 'afternoon'], [1080, 'sunset'], [1260, 'night'], [120, 'late night']]) {
    const nonMorningState = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day: 2, minutes: min };
    assert.equal(pickMorningDreamLine(bear.id, nonMorningState), null, `${bear.id} must not pick dream line at ${label} (${min})`);
    const dialogue = residentDialogue(bear, nonMorningState, { room: 'island' });
    assert.ok(!dialogue.some(l => entries.includes(l)), `${bear.id} residentDialogue must not include dream line at ${label} (${min})`);
  }

  // First-morning-talk tracking: first talk includes dream line, second talk same morning omits it, next morning resets
  const talkState = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day: 2, minutes: 390 };
  const firstTalk = residentDialogue(bear, talkState, { room: 'island' });
  assert.ok(firstTalk.some(l => entries.includes(l)), `${bear.id} first talk in morning should include dream line`);
  assert.equal(markMorningDreamTalked(bear.id, talkState), true, `${bear.id} markMorningDreamTalked should mark first morning talk`);
  assert.equal(markMorningDreamTalked(bear.id, talkState), false, `${bear.id} duplicate morning talk mark should return false`);
  assert.equal(pickMorningDreamLine(bear.id, talkState), null, `${bear.id} second talk same morning must not repeat dream line`);
  const secondTalk = residentDialogue(bear, talkState, { room: 'island' });
  assert.ok(!secondTalk.some(l => entries.includes(l)), `${bear.id} second residentDialogue same morning must omit dream line`);

  // Next day morning automatically resets dream eligibility
  const nextDayState = { ...talkState, day: 3, minutes: 390 };
  assert.ok(entries.includes(pickMorningDreamLine(bear.id, nextDayState)), `${bear.id} next day morning should be eligible for dream line again`);
}

// markMorningDreamTalked does not mark outside morning or with invalid inputs
const noonState = { ...freshSave(), day: 2, minutes: 720 };
assert.equal(markMorningDreamTalked('bear-01', noonState), false);
assert.equal(markMorningDreamTalked('bear-99', { ...freshSave(), minutes: 495 }), false);
assert.equal(markMorningDreamTalked('__proto__', { ...freshSave(), minutes: 495 }), false);

// [0] priority remains intact for default mayor, elected mayor, and ongoing election during morning
const morningMayorPang = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 1, minutes: 495 });
assert.match(morningMayorPang[0], /第一屆小熊島市長胖胖/);
assert.ok(morningMayorPang.includes(pickMorningDreamLine('bear-02', { ...freshSave(), day: 1, minutes: 495 })));

const morningElectedState = { ...electedState, minutes: 495 };
const morningElectedLines = residentDialogue(xiaotao, morningElectedState);
assert.match(morningElectedLines[0], /第 2 屆小熊島長 小濤/);
assert.ok(morningElectedLines.includes(pickMorningDreamLine('bear-01', morningElectedState)));

const morningCampaignState = { ...campaignState, minutes: 495 };
const morningCampaignLines = residentDialogue(xiaotao, morningCampaignState);
assert.match(morningCampaignLines[0], /政見差異/);
assert.ok(morningCampaignLines.includes(pickMorningDreamLine('bear-01', morningCampaignState)));

// Missing or malformed morning-dreams data & corrupt morningDreamTalked fall back safely without throwing
for (const brokenDreams of [
  null,
  {},
  [],
  { bears: null },
  { bears: { 'bear-01': null } },
  { bears: { 'bear-01': ['', '   ', null, 123] } }
]) {
  assert.doesNotThrow(() => {
    const st = { ...freshSave(), player: 'bear-04', weather: 'sunny', day: 1, minutes: 495 };
    assert.equal(pickMorningDreamLine('bear-01', st, { morningDreams: brokenDreams }), null);
    const lines = residentDialogue(xiaotao, st, { room: 'island', morningDreams: brokenDreams });
    assert.ok(Array.isArray(lines) && lines.length >= 2);
    assert.ok(lines.every(l => typeof l === 'string' && l.trim().length > 0));
  });
}
assert.doesNotThrow(() => {
  const corruptTalkedState = { ...freshSave(), player: 'bear-04', day: 1, minutes: 495, morningDreamTalked: 'bad-data' };
  assert.ok(morningDreams.bears['bear-01'].includes(pickMorningDreamLine('bear-01', corruptTalkedState)));
  assert.equal(pickMorningDreamLine(null, corruptTalkedState), null);
  assert.equal(pickMorningDreamLine('__proto__', corruptTalkedState), null);
  assert.equal(pickMorningDreamLine('bear-99', corruptTalkedState), null);
});

// 14. Mayor office-hour resident petition data integrity, determinism, policy matching, and do-not-disturb guards
const mayorPetitions = JSON.parse(fs.readFileSync(new URL('../assets/characters/mayor-petitions.json', import.meta.url), 'utf8'));
assert.deepEqual(getMayorPetitions(), mayorPetitions, 'getMayorPetitions should load mayor-petitions.json');
const allPolicyIds = ['park', 'festival', 'cafe', 'transit', 'library', 'eco'];
for (const bear of residents) {
  const petEntry = mayorPetitions.petitions?.[bear.id];
  const repEntry = mayorPetitions.mayorReplies?.[bear.id];
  const closingEntry = mayorPetitions.closings?.[bear.id];
  assert.ok(petEntry && typeof petEntry === 'object', `${bear.id} missing petitions in mayor-petitions.json`);
  assert.ok(repEntry && typeof repEntry === 'object', `${bear.id} missing mayorReplies in mayor-petitions.json`);
  assert.ok(Array.isArray(closingEntry) && closingEntry.length >= 1, `${bear.id} missing closings in mayor-petitions.json`);
  for (const pid of [...allPolicyIds, 'general']) {
    assert.ok(Array.isArray(petEntry[pid]) && petEntry[pid].length >= 1 && petEntry[pid].every(l => typeof l === 'string' && l.trim()), `${bear.id} missing petition lines for ${pid}`);
    assert.ok(Array.isArray(repEntry[pid]) && repEntry[pid].length >= 1 && repEntry[pid].every(l => typeof l === 'string' && l.trim()), `${bear.id} missing mayor reply lines for ${pid}`);
  }
}

// Determinism & multiplayer consistency (independent of state.player)
const petitionStateA = {
  ...freshSave(),
  player: 'bear-01',
  day: 1,
  minutes: 495,
  weather: 'sunny',
  election: { term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', mayorPolicies: ['park', 'eco', 'library'] }
};
const petitionStateB = { ...petitionStateA, player: 'bear-04' };
const petA = pickMayorPetition(petitionStateA);
const petB = pickMayorPetition(petitionStateB);
assert.ok(petA && petB, 'Active office-hour slot should produce a mayor petition');
assert.deepEqual(petA, petB, 'Mayor petition visitor and lines must be identical across multiplayer clients');
assert.equal(petA.room, 'hall-3f');
assert.equal(petA.mayorId, 'bear-03');
assert.notEqual(petA.visitorId, petA.mayorId, 'Visitor must never be the mayor');
assert.ok(['park', 'eco', 'library'].includes(petA.policyId), 'Selected policy should come from active mayor policies');
assert.equal(petA.lines.length, 3);
assert.equal(petA.lines[0].speaker, petA.visitorId);
assert.equal(petA.lines[1].speaker, petA.mayorId);
assert.equal(petA.lines[2].speaker, petA.visitorId);
assert.ok(mayorPetitions.petitions[petA.visitorId][petA.policyId].includes(petA.lines[0].text));
assert.ok(mayorPetitions.mayorReplies[petA.mayorId][petA.policyId].includes(petA.lines[1].text));

// Different active mayorPolicies & different mayors change petition topics & replies
const transitOnlyState = {
  ...petitionStateA,
  election: { term: 3, mayorId: 'bear-04', mayorName: '哈瑞寶小熊', mayorPolicies: ['transit'] }
};
const transitPet = pickMayorPetition(transitOnlyState);
assert.ok(transitPet);
assert.equal(transitPet.policyId, 'transit');
assert.equal(transitPet.mayorId, 'bear-04');
assert.ok(mayorPetitions.petitions[transitPet.visitorId].transit.includes(transitPet.lines[0].text));
assert.ok(mayorPetitions.mayorReplies['bear-04'].transit.includes(transitPet.lines[1].text));

// Across active slots in a day, all 4 non-mayor residents get turns visiting
const seenVisitorsDay1 = new Set();
for (const min of [495, 615, 735, 855, 975]) {
  const p = pickMayorPetition({ ...petitionStateA, minutes: min });
  assert.ok(p, `Expected active petition at minute ${min} on day 1`);
  assert.notEqual(p.visitorId, 'bear-03');
  seenVisitorsDay1.add(p.visitorId);
}
assert.equal(seenVisitorsDay1.size, 4, 'All 4 non-mayor bears should rotate through active slots');

// Quiet office slots return null (occasional visits, not nonstop)
assert.equal(pickMayorPetition({ ...petitionStateA, minutes: 555 }), null, 'Quiet office slot on day 1 should return null');
assert.ok(pickMayorPetition({ ...petitionStateA, day: 2, minutes: 555 }), 'Slot 1 becomes active on day 2');

// Outside office hours (early morning, evening, night, invalid minutes) never triggers
for (const offMin of [0, 329, 360, 479, 1020, 1080, 1200, 1260, 1439, NaN, Infinity]) {
  const offState = { ...petitionStateA, minutes: offMin };
  assert.equal(isMayorOfficeHours(offState), false, `Minute ${offMin} must be outside mayor office hours`);
  assert.equal(pickMayorPetition(offState), null, `pickMayorPetition must return null at minute ${offMin}`);
  assert.equal(evaluateMayorPetition(offState, { currentRoom: 'hall-3f' }), null, `evaluateMayorPetition must not trigger at minute ${offMin}`);
}

// Do-not-disturb guards: talking to mayor or visitor, modal open, other room, or same-slot/cooldown
assert.equal(canStartMayorPetition(petitionStateA, { currentRoom: 'island' }), false);
assert.equal(evaluateMayorPetition(petitionStateA, { currentRoom: 'hall-3f', talkingBearId: petA.mayorId }), null, 'Must not trigger while talking to mayor');
assert.equal(evaluateMayorPetition(petitionStateA, { currentRoom: 'hall-3f', talkingBearId: petA.visitorId }), null, 'Must not trigger while talking to visitor');
assert.equal(evaluateMayorPetition(petitionStateA, { currentRoom: 'hall-3f', detailsOpen: true }), null, 'Must not trigger while dialogue details are open');
assert.equal(evaluateMayorPetition(petitionStateA, { currentRoom: 'hall-3f', isPaused: true }), null, 'Must not trigger while UI modal is paused');
assert.equal(evaluateMayorPetition(petitionStateA, { currentRoom: 'hall-3f', isSleeping: true }), null, 'Must not trigger while sleeping');

const triggeredPet = evaluateMayorPetition(petitionStateA, { currentRoom: 'hall-3f' });
assert.deepEqual(triggeredPet, petA);
assert.equal(
  evaluateMayorPetition(petitionStateA, {
    currentRoom: 'hall-3f',
    lastPetition: { day: petA.day, slotIndex: petA.slotIndex, slotKey: petA.slotKey, minutes: petA.minutes }
  }),
  null,
  'Must not re-trigger in the same slot'
);
assert.equal(
  isMayorPetitionOnCooldown({ ...petitionStateA, minutes: 520 }, { day: 1, slotIndex: 0, slotKey: '1:0', minutes: 495 }),
  true
);
assert.equal(
  isMayorPetitionOnCooldown({ ...petitionStateA, minutes: 615 }, { day: 1, slotIndex: 0, slotKey: '1:0', minutes: 495 }),
  false
);

// Malformed petition asset or corrupt election fields fall back safely without throwing
for (const brokenPetitions of [null, {}, [], { petitions: null, mayorReplies: null, closings: null }]) {
  assert.doesNotThrow(() => {
    const fb = pickMayorPetition(
      { ...freshSave(), day: 1, minutes: 495, election: { mayorId: '__proto__', mayorPolicies: ['__proto__', 'unknown'] } },
      { petitions: brokenPetitions }
    );
    assert.ok(fb && fb.mayorId === 'bear-02');
    assert.ok(fb.lines.every(l => typeof l.text === 'string' && l.text.trim().length > 0));
  });
}
assert.deepEqual(mayorPetitionTimingFor(null).standPoint, [492, 238]);
assert.equal(mayorPetitionSlotFor({ day: 1, minutes: 200 }), null);

// Mayor [0] dialogue priority remains unchanged during active petition hours
const mayorDuringPetition = residentDialogue(
  residents.find(r => r.id === 'bear-03'),
  petitionStateA,
  { room: 'hall-3f' }
);
assert.match(mayorDuringPetition[0], /第 2 屆小熊島長 紅毛熊美美/);

// 14. Resident spontaneous approach (thought bubble random encounter): data integrity, personality match, guards, cooldown & daily limit
const approachData = JSON.parse(fs.readFileSync(new URL('../assets/characters/approach-dialogues.json', import.meta.url), 'utf8'));
const approachTiming = approachTimingFor(approachData);
assert.ok(approachTiming.chance > 0 && approachTiming.chance < 0.5, 'Approach chance should be low probability');
assert.ok(approachTiming.cooldownMinutes >= 30);
assert.ok(approachTiming.dailyLimit >= 1);

const approachStyleChecks = {
  'bear-01': /好我會在思考看看|……|貝殼/,
  'bear-02': /慢慢來就好|繞遠路是最快的捷徑|長椅/,
  'bear-03': /楓葉|水彩|醫學院|蜜桃金|粉彩/,
  'bear-04': /……嗯|書中的故事|咖啡|海風/,
  'bear-05': /哇|超級|我也可以|三分之二/
};

for (const bear of residents) {
  const entries = approachData.bears?.[bear.id];
  assert.ok(Array.isArray(entries) && entries.length >= 3, `${bear.id} must have >= 3 approach openers`);
  const kinds = new Set(entries.map(e => e.kind));
  assert.ok(kinds.has('greeting') && kinds.has('sharing') && kinds.has('invite'), `${bear.id} must cover greeting, sharing, and invite openers`);
  for (const entry of entries) {
    assert.ok(typeof entry.thought === 'string' && entry.thought.trim().length > 0, `${bear.id} approach entry missing thought`);
    assert.ok(Array.isArray(entry.lines) && entry.lines.length >= 2 && entry.lines.every(l => typeof l === 'string' && l.trim().length > 0), `${bear.id} approach lines invalid`);
  }
  const allText = entries.flatMap(e => e.lines).join(' ');
  assert.match(allText, approachStyleChecks[bear.id], `${bear.id} approach dialogue must reflect confirmed personality`);

  // Cycling across variants reaches all 3 openers
  const seenPicked = new Set();
  for (let v = 0; v < entries.length; v++) {
    const picked = pickApproachDialogue(bear.id, { ...freshSave(), day: 1 }, { variant: v });
    assert.ok(picked && picked.lines.length >= 2);
    seenPicked.add(picked.lines[0]);
  }
  assert.equal(seenPicked.size, entries.length, `${bear.id} should cycle through all approach openers`);
}

// Malformed approach dialogue data falls back safely without throwing
for (const brokenApproach of [null, {}, [], { bears: null }, { bears: { 'bear-01': [{ lines: [] }, null] } }]) {
  assert.doesNotThrow(() => {
    const fb = pickApproachDialogue('bear-01', freshSave(), { approachDialogues: brokenApproach });
    assert.ok(fb && fb.thought && fb.lines.length >= 2);
    assert.deepEqual(approachTimingFor(brokenApproach).dailyLimit, 3);
  });
}
assert.equal(pickApproachDialogue('__proto__', freshSave()), null);

// Eligible outdoor bear (bear-05 is on island in sunny afternoon 13:00) triggers on low roll when nearby
const approachState = { ...freshSave(), player: 'bear-04', weather: 'sunny', day: 2, minutes: 780 };
const approachCandidates = [
  { bearId: 'bear-05', room: 'island', x: 470, y: 380 }
];
assert.equal(
  evaluateResidentApproach(approachCandidates, approachState, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.99
  }),
  null,
  'High roll above chance must not trigger approach'
);
const triggeredApproach = evaluateResidentApproach(approachCandidates, approachState, {
  currentRoom: 'island',
  playerPos: [410, 380],
  roll: 0.01
});
assert.ok(triggeredApproach && triggeredApproach.bearId === 'bear-05');
assert.ok(triggeredApproach.thought.includes('💭'));
assert.ok(triggeredApproach.lines.length >= 2);

// Distance boundaries (too close or too far must not trigger)
assert.equal(
  evaluateResidentApproach([{ bearId: 'bear-05', room: 'island', x: 420, y: 380 }], approachState, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.01
  }),
  null,
  'Bear already right next to player must not trigger approach'
);
assert.equal(
  evaluateResidentApproach([{ bearId: 'bear-05', room: 'island', x: 700, y: 380 }], approachState, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.01
  }),
  null,
  'Bear far away must not trigger approach'
);

// Do-not-disturb guards: rain/indoors, night sleep, mayor office hours, player busy, bear busy
assert.equal(
  evaluateResidentApproach(approachCandidates, { ...approachState, weather: 'rain' }, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.01
  }),
  null,
  'Rainy weather must not trigger outdoor approach'
);
assert.equal(
  evaluateResidentApproach([{ bearId: 'bear-05', room: 'cafe', x: 470, y: 225 }], approachState, {
    currentRoom: 'cafe',
    playerPos: [410, 225],
    roll: 0.01
  }),
  null,
  'Indoor room must not trigger approach'
);
assert.equal(
  evaluateResidentApproach(approachCandidates, { ...approachState, minutes: 1260 }, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.01
  }),
  null,
  'Night sleep hours must not trigger approach'
);
assert.equal(canResidentApproachPlayer('bear-02', { ...approachState, minutes: 600 }, { currentRoom: 'island' }), false, 'Mayor during office hours must not approach');
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', isFishing: true }), false, 'Must not interrupt player while fishing');
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', detailsOpen: true }), false, 'Must not interrupt player while dialogue box is open');
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', talkingBearId: 'bear-03' }), false, 'Must not interrupt while talking to another bear');
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', isPaused: true }), false);
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', isSleeping: true }), false);
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', isRacing: true }), false);
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', isMiniGame: true }), false);
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', hasActiveEncounter: true }), false);
assert.equal(canResidentApproachPlayer('bear-05', approachState, { currentRoom: 'island', hasActiveStroll: true }), false);

// Cooldown & daily limit tracking + cross-day reset + avoiding repeating same bear consecutively
// bear-01 and bear-03 are both on island in sunny morning (330..720)
const morningApproachState = { ...approachState, day: 2, minutes: 500 };
recordResidentApproach(morningApproachState, 'bear-01');
assert.equal(morningApproachState.residentApproach.count, 1);
assert.equal(isResidentApproachOnCooldown(morningApproachState, 60), true, 'Same-minute check must be on cooldown');
assert.equal(
  evaluateResidentApproach([{ bearId: 'bear-01', room: 'island', x: 470, y: 380 }], { ...morningApproachState, minutes: 530 }, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.01
  }),
  null,
  'Must stay on cooldown within 60 in-game minutes'
);

// After cooldown expires (500 + 60 = 560), another nearby bear is preferred over lastBearId
const afterCooldownApproach = evaluateResidentApproach(
  [
    { bearId: 'bear-01', room: 'island', x: 465, y: 380 },
    { bearId: 'bear-03', room: 'island', x: 485, y: 380 }
  ],
  { ...morningApproachState, minutes: 560 },
  { currentRoom: 'island', playerPos: [410, 380], roll: 0.01 }
);
assert.ok(afterCooldownApproach && afterCooldownApproach.bearId === 'bear-03', 'Should prefer a bear other than lastBearId after cooldown');

// Daily limit caps approaches on the same day, then resets on next day
const limitState = { ...approachState, day: 2, minutes: 780 };
for (let k = 0; k < approachTiming.dailyLimit; k++) {
  recordResidentApproach(limitState, 'bear-05', { day: 2, minutes: 750 + k * 70 });
}
assert.equal(isResidentApproachLimitReached(limitState, approachTiming.dailyLimit), true);
assert.equal(
  evaluateResidentApproach(approachCandidates, { ...limitState, minutes: 960 }, {
    currentRoom: 'island',
    playerPos: [410, 380],
    roll: 0.01
  }),
  null,
  'Must not trigger once daily limit is reached'
);
assert.equal(isResidentApproachLimitReached({ ...limitState, day: 3 }, approachTiming.dailyLimit), false, 'Daily limit must reset on a new day');

// Midnight cooldown wrap check
const midnightApproachState = {
  ...approachState,
  day: 3,
  minutes: 15,
  residentApproach: { day: 2, count: 1, lastDay: 2, lastMinutes: 1430, lastBearId: 'bear-05' }
};
assert.equal(isResidentApproachOnCooldown(midnightApproachState, 60), true, 'Cross-day within 60m keeps cooldown');
assert.equal(isResidentApproachOnCooldown({ ...midnightApproachState, minutes: 60 }, 60), false, 'Cross-day past 60m clears cooldown');

// 17. Nickname system (#63): personality-driven nicknames, cumulative derivation, accept/decline & mayor [0] priority
const nickMemStore = () => {
  const store = new Map();
  return { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
};
const bearNames = new Set(residents.map(r => r.name));
for (const bear of residents) {
  const entry = BEAR_NICKNAMES[bear.id];
  assert.ok(entry, `Missing BEAR_NICKNAMES entry for ${bear.id}`);
  assert.ok(Array.isArray(entry.candidates) && entry.candidates.length >= 2, `${bear.id} must define >= 2 nickname candidates`);
  assert.ok(entry.proposalLines.length >= 1 && entry.acceptLines.length >= 1 && entry.declineLines.length >= 1 && entry.addressedLines.length >= 2);
  for (const cand of entry.candidates) {
    assert.ok(typeof cand === 'string' && cand.trim().length > 0);
    assert.equal(bearNames.has(cand), false, `${bear.id} nickname ${cand} must not collide with bear names`);
  }
}

// Style distinctiveness checks for personalities (胖胖溫吞、zion 活潑、美美浪漫等)
assert.ok(BEAR_NICKNAMES['bear-02'].proposalLines.some(l => /慢慢來|長椅|暖呼呼/.test(l)));
assert.ok(BEAR_NICKNAMES['bear-05'].proposalLines.some(l => /哇|超級|冒險/.test(l)));
assert.ok(BEAR_NICKNAMES['bear-03'].proposalLines.some(l => /夕陽|水彩|花/.test(l)));
assert.ok(BEAR_NICKNAMES['bear-04'].proposalLines.some(l => /……|海聲|書/.test(l)));
assert.ok(BEAR_NICKNAMES['bear-01'].proposalLines.some(l => /偷偷|思考|細節|發現/.test(l)));

// Below threshold on fresh save -> no proposal; never proposes for player's own bear
const nickFresh = { ...freshSave(), player: 'bear-01', day: 2, minutes: 720 };
assert.equal(deriveBearInteractionCount('bear-02', nickFresh), 0);
assert.equal(evaluateNicknameProposal('bear-02', nickFresh), null);
assert.equal(recordResidentInteraction(nickFresh, 'bear-01'), 0);
assert.equal(evaluateNicknameProposal('bear-01', nickFresh), null);

// Reaching threshold via conversation interactions
for (let i = 1; i < NICKNAME_INTERACTION_THRESHOLD; i++) {
  assert.equal(recordResidentInteraction(nickFresh, 'bear-02'), i);
  assert.equal(evaluateNicknameProposal('bear-02', nickFresh), null);
}
assert.equal(recordResidentInteraction(nickFresh, 'bear-02'), NICKNAME_INTERACTION_THRESHOLD);
const pangpangProposal = evaluateNicknameProposal('bear-02', nickFresh);
assert.ok(pangpangProposal, 'Should propose nickname once cumulative interaction reaches threshold');
assert.equal(pangpangProposal.bearId, 'bear-02');
assert.equal(pangpangProposal.nickname, BEAR_NICKNAMES['bear-02'].candidates[0]);
assert.ok(pangpangProposal.line.includes(pangpangProposal.nickname));

// Existing save records (friendship + dailyWishRecord) also derive cumulative interaction without extra UI numbers
const legacyBondState = {
  ...freshSave(),
  player: 'bear-01',
  day: 4,
  friendship: { 'bear-03': 2 },
  dailyWishRecord: { totalCompleted: 1, completedDays: [3], lastCongrats: null }
};
assert.ok(deriveBearInteractionCount('bear-03', legacyBondState) >= NICKNAME_INTERACTION_THRESHOLD);
const meimeiProposal = evaluateNicknameProposal('bear-03', legacyBondState);
assert.ok(meimeiProposal && meimeiProposal.nickname === BEAR_NICKNAMES['bear-03'].candidates[0]);

// Accept nickname -> stored in save, prevents re-proposal, occasionally used in dialogue while preserving mayor/election [0]
const acceptRes = acceptNicknameProposal(nickFresh, 'bear-02', pangpangProposal.nickname);
assert.equal(acceptRes.accepted, true);
assert.equal(getAcceptedNickname('bear-02', nickFresh), pangpangProposal.nickname);
assert.ok(acceptRes.reaction.includes(pangpangProposal.nickname));
assert.equal(evaluateNicknameProposal('bear-02', nickFresh), null, 'Accepted bear must not re-propose nickname');

const nickRoundTripStore = nickMemStore();
assert.equal(writeSave(nickFresh, nickRoundTripStore), true);
const nickReloaded = readSave(nickRoundTripStore);
assert.equal(getAcceptedNickname('bear-02', nickReloaded), pangpangProposal.nickname);

// Occasional use: across time buckets, some include nickname and some do not; forced includeNickname always includes it
let sawWithNickname = false;
let sawWithoutNickname = false;
for (let bucket = 0; bucket < 6; bucket++) {
  const probe = { ...nickReloaded, minutes: 360 + bucket * 120 };
  const lines = residentDialogue(pangpang, probe);
  assert.match(lines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority must remain untouched when nickname is active');
  if (lines.some(l => l.includes(pangpangProposal.nickname))) sawWithNickname = true;
  else sawWithoutNickname = true;
}
assert.equal(sawWithNickname, true, 'Accepted nickname should occasionally appear in bear dialogue');
assert.equal(sawWithoutNickname, true, 'Accepted nickname should appear occasionally, not forced on every bucket');

const forcedNickLines = residentDialogue(pangpang, { ...nickReloaded, ongoingElectionDay: 2 }, { includeNickname: true });
assert.match(forcedNickLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority remains first even during election with nickname');
assert.ok(forcedNickLines.some(l => l.includes(pangpangProposal.nickname)), 'Forced includeNickname adds nickname line');
assert.ok(pickNicknameLine('bear-02', nickReloaded).includes(pangpangProposal.nickname));

const zionNickState = { ...freshSave(), player: 'bear-01', day: 3, minutes: 720 };
acceptNicknameProposal(zionNickState, 'bear-05', BEAR_NICKNAMES['bear-05'].candidates[0]);
const campaignWithNick = residentDialogue(residents.find(r => r.id === 'bear-05'), { ...zionNickState, ongoingElectionDay: 1 }, { includeNickname: true });
assert.match(campaignWithNick[0], /選戰第 1 天/, 'Ongoing election [0] priority remains untouched when non-mayor uses nickname');
assert.ok(campaignWithNick.some(l => l.includes(BEAR_NICKNAMES['bear-05'].candidates[0])));

// Decline nickname -> respects player choice, does not use declined nickname, no same-day re-proposal
const declineState = {
  ...freshSave(),
  player: 'bear-01',
  day: 3,
  minutes: 720,
  nicknames: { byBear: {}, declined: {}, interactions: { 'bear-05': NICKNAME_INTERACTION_THRESHOLD } }
};
const zionOffer1 = evaluateNicknameProposal('bear-05', declineState);
assert.ok(zionOffer1);
const declineRes1 = declineNicknameProposal(declineState, 'bear-05');
assert.equal(declineRes1.declined, true);
assert.equal(getAcceptedNickname('bear-05', declineState), null);
assert.equal(evaluateNicknameProposal('bear-05', declineState), null, 'Must not re-propose on same day after decline');
assert.equal(shouldUseNicknameInDialogue('bear-05', declineState, { includeNickname: true }), false);
const declinedBearLines = residentDialogue(residents.find(r => r.id === 'bear-05'), declineState, { includeNickname: true });
assert.equal(declinedBearLines.some(l => l.includes(zionOffer1.nickname)), false, 'Declined nickname must never be used');

// Later day + enough extra interactions can gently propose alternate candidate once; second decline stops permanently
declineState.day = 5;
declineState.nicknames.interactions['bear-05'] += 4;
const zionOffer2 = evaluateNicknameProposal('bear-05', declineState);
assert.ok(zionOffer2 && zionOffer2.nickname === BEAR_NICKNAMES['bear-05'].candidates[1]);
declineNicknameProposal(declineState, 'bear-05');
declineState.day = 20;
declineState.nicknames.interactions['bear-05'] += 20;
assert.equal(evaluateNicknameProposal('bear-05', declineState), null, 'Second decline permanently respects player preference');

// Missing or malformed nicknames state never throws
assert.doesNotThrow(() => {
  const broken = { ...freshSave(), player: 'bear-01', nicknames: null };
  assert.equal(getAcceptedNickname('bear-02', broken), null);
  assert.equal(pickNicknameLine('bear-02', broken), null);
  const lines = residentDialogue(pangpang, broken);
  assert.ok(Array.isArray(lines) && lines.length >= 2);
});

// 18. Event-triggered bear letters: 5 scenarios, personality voice, same-day dedupe, no offline backfill burst, mailbox & notebook integration
assert.deepEqual(EVENT_LETTER_SCENARIOS, [
  'daily-wish',
  'rare-fish',
  'rain-streak',
  'election-result',
  'mayor-inauguration'
]);
for (const scenario of EVENT_LETTER_SCENARIOS) {
  for (const id of ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']) {
    const tpl = EVENT_LETTER_TEMPLATES[scenario]?.[id];
    assert.ok(tpl, `Missing event letter template for ${scenario} / ${id}`);
    if (scenario === 'mayor-inauguration') {
      assert.ok(Array.isArray(tpl.self) && tpl.self.length >= 2, `Missing self inauguration template for ${id}`);
      assert.ok(Array.isArray(tpl.congrats) && tpl.congrats.length >= 2, `Missing congrats inauguration template for ${id}`);
    } else {
      assert.ok(Array.isArray(tpl.pages) && tpl.pages.length >= 2, `Missing pages for ${scenario} / ${id}`);
    }
  }
}

const letterBaseState = () => ({
  ...freshSave(),
  player: 'bear-01',
  day: 3,
  lettersRead: ['mail-welcome', 'mail-day2-pangpang', 'mail-meimei-garden', 'mail-haribo-night', 'mail-lighthouse-run']
});

// 18a. Daily wish completion letter & same-day dedupe
const wishLetterState = letterBaseState();
const wishRes = triggerEventLetter(wishLetterState, 'daily-wish', { day: 3, bearId: 'bear-02', totalCompleted: 2 });
assert.equal(wishRes.triggered, true);
assert.equal(wishRes.letter.senderId, 'bear-02');
assert.equal(wishRes.letter.gift, undefined);
assert.ok(wishRes.letter.pages.join('\n').includes('慢慢來就好'), 'bear-02 letter should reflect Pangpang personality');
assert.equal(triggerEventLetter(wishLetterState, 'daily-wish', { day: 3, bearId: 'bear-03', totalCompleted: 3 }).triggered, false, 'Must not duplicate daily-wish letter on same day');
assert.equal(nextMailboxLetter(wishLetterState)?.id, wishRes.letter.id, 'Mailbox should surface unread event letter once story letters are read');

// 18b. Rare fish letter & same-day dedupe
const fishLetterState = letterBaseState();
const rareRes = triggerEventLetter(fishLetterState, 'rare-fish', { day: 3, fishId: 'bottle-note', fishName: '舊時光漂流瓶' });
assert.equal(rareRes.triggered, true);
assert.notEqual(rareRes.letter.senderId, 'bear-01', 'Sender must not be player bear');
assert.ok(rareRes.letter.pages.join('\n').includes('舊時光漂流瓶'), 'Rare fish letter should mention caught fish name');
assert.equal(triggerEventLetter(fishLetterState, 'rare-fish', { day: 3, fishId: 'puffer-bear', fishName: '圓滾滾刺豚君' }).triggered, false, 'Must not duplicate rare-fish letter on same day');

// 18c. Consecutive rainy days (rain-streak) & gap/offline anti-backfill
const rainState = letterBaseState();
rainState.day = 1;
rainState.weather = 'rain';
const day1Rain = recordWeatherAndCheckRainLetter(rainState, { day: 1, weather: 'rain' });
assert.equal(day1Rain.streak.count, 1);
assert.equal(day1Rain.letterResult.triggered, false, 'Single rainy day should not trigger rain-streak letter');

rainState.day = 2;
rainState.weather = 'rain';
const day2Rain = recordWeatherAndCheckRainLetter(rainState, { day: 2, weather: 'rain' });
assert.equal(day2Rain.streak.count, 2);
assert.equal(day2Rain.letterResult.triggered, true, '2nd consecutive rainy day should trigger rain-streak letter');
assert.ok(day2Rain.letterResult.letter.pages.join('\n').includes('2'), 'Rain-streak letter should mention streak length');
assert.equal(recordWeatherAndCheckRainLetter(rainState, { day: 2, weather: 'rain' }).letterResult.triggered, false, 'Repeated rain check on same day must not duplicate');

// Day gap (offline/skipped days) resets streak and never backfills missed days
rainState.day = 7;
rainState.weather = 'rain';
const skippedDayRain = recordWeatherAndCheckRainLetter(rainState, { day: 7, weather: 'rain' });
assert.equal(skippedDayRain.streak.count, 1, 'Day gap must reset rain streak instead of continuing or backfilling');
assert.equal(skippedDayRain.letterResult.triggered, false);

// Non-rain resets streak
rainState.day = 8;
rainState.weather = 'sunny';
const sunnyReset = recordWeatherAndCheckRainLetter(rainState, { day: 8, weather: 'sunny' });
assert.equal(sunnyReset.streak.count, 0);
assert.equal(rainState.eventLetters.length, 1, 'No backfill burst should occur across skipped days');

// 18d. Election result & mayor inauguration letters (both NPC mayor and player-bear mayor)
const npcElectionState = letterBaseState();
const elMailNpc = triggerEventLetter(npcElectionState, 'election-result', {
  day: 4, term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', winnerRate: 80
});
const mayorMailNpc = triggerEventLetter(npcElectionState, 'mayor-inauguration', {
  day: 4, term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', mayorPolicies: ['park', 'eco']
});
assert.equal(elMailNpc.triggered, true);
assert.notEqual(elMailNpc.letter.senderId, 'bear-01');
assert.notEqual(elMailNpc.letter.senderId, 'bear-03');
assert.equal(mayorMailNpc.triggered, true);
assert.equal(mayorMailNpc.letter.senderId, 'bear-03', 'Newly inaugurated NPC mayor should send inauguration letter');
assert.ok(mayorMailNpc.letter.pages.join('\n').includes('紅毛熊美美'));
assert.equal(triggerEventLetter(npcElectionState, 'mayor-inauguration', { day: 4, term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美' }).triggered, false);

const playerMayorState = letterBaseState(); // player is bear-01
const mayorMailPlayer = triggerEventLetter(playerMayorState, 'mayor-inauguration', {
  day: 5, term: 3, mayorId: 'bear-01', mayorName: '小濤', mayorPolicies: ['cafe']
});
assert.equal(mayorMailPlayer.triggered, true);
assert.notEqual(mayorMailPlayer.letter.senderId, 'bear-01', 'When player bear wins, another resident sends inauguration congrats');
assert.ok(mayorMailPlayer.letter.pages.join('\n').includes('小濤'));

// 18e. Mailbox -> Notebook sync & unread cap anti-burst
const boxSummaryBefore = getNotebookLetters(npcElectionState);
assert.equal(boxSummaryBefore.unreadEventCount, 2);
assert.equal(nextMailboxLetter(npcElectionState)?.id, elMailNpc.letter.id);
assert.equal(markEventLetterRead(npcElectionState, elMailNpc.letter.id), true);
assert.equal(nextMailboxLetter(npcElectionState)?.id, mayorMailNpc.letter.id);
const boxSummaryAfter = getNotebookLetters(npcElectionState);
assert.equal(boxSummaryAfter.unreadEventCount, 1);
assert.ok(boxSummaryAfter.letters.some(l => l.id === elMailNpc.letter.id && l.read === true), 'Read event letter remains archived in notebook');

const capState = letterBaseState();
for (let d = 1; d <= MAX_UNREAD_EVENT_LETTERS + 4; d++) {
  triggerEventLetter(capState, 'daily-wish', { day: d, totalCompleted: d });
}
assert.equal(capState.eventLetters.length, MAX_UNREAD_EVENT_LETTERS, 'Unread event letters must stop at anti-burst cap');

// 18f. Verify mayor/election [0] dialogue priority remains unchanged with eventLetters present
const mayorCheckState = {
  ...npcElectionState,
  ongoingElectionDay: 0,
  election: { term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', mayorPolicies: ['park'], winnerVotes: 4, winnerRate: 80, avgSupport: 72, standings: [] }
};
const meimeiRes = residents.find(r => r.id === 'bear-03');
const meimeiLines = residentDialogue(meimeiRes, mayorCheckState);
assert.match(meimeiLines[0], /第 2 屆小熊島長/, 'Mayor [0] priority must stay intact with eventLetters present');

// 19. Daily shop specials (#65): data-driven bakery & grocer specials, determinism, treat reuse, personality comments, & [0] priority
const shopSpecialsData = JSON.parse(fs.readFileSync(new URL('../assets/buildings/shop-specials.json', import.meta.url), 'utf8'));
assert.deepEqual(DAILY_SPECIAL_SHOPS, ['bakery', 'grocer']);
assert.equal(shopSpecialsData.badge, '今日特選');

const knownTreatIds = new Set([...SHOP_TREATS, ...ARTISAN_TREATS].map(t => t.id));
for (const shopId of DAILY_SPECIAL_SHOPS) {
  const entries = shopSpecialsData.shops?.[shopId];
  assert.ok(Array.isArray(entries) && entries.length >= 3, `${shopId} should define >= 3 data-driven specials`);
  for (const entry of entries) {
    assert.ok(knownTreatIds.has(entry.treatId), `${entry.id} must reuse existing treatId`);
    assert.equal(treatById(entry.treatId)?.shop, shopId, `${entry.id} treatId must belong to ${shopId}`);
    assert.ok(typeof entry.headline === 'string' && entry.headline.trim().length > 0);
    assert.ok(typeof entry.surpriseNote === 'string' && entry.surpriseNote.trim().length > 0);
    assert.ok(typeof entry.flavorText === 'string' && entry.flavorText.trim().length > 0);
    for (const bear of residents) {
      assert.ok(typeof entry.bearComments?.[bear.id] === 'string' && entry.bearComments[bear.id].trim().length > 0, `Missing ${bear.id} comment for ${entry.id}`);
    }
  }
}

// Determinism across repeated calls (multiplayer consistency) and rotation across days
for (const shopId of DAILY_SPECIAL_SHOPS) {
  const seenIds = new Set();
  for (let d = 1; d <= 5; d++) {
    const first = dailyShopSpecial(shopId, d);
    const second = dailyShopSpecial(shopId, d);
    assert.deepEqual(first, second, `${shopId} day ${d} special must be deterministic across clients`);
    assert.equal(first.badge, '今日特選');
    assert.equal(dailyTreatForShop(shopId, d)?.id, first.treatId, 'dailyTreatForShop must align with dailyShopSpecial');
    seenIds.add(first.id);
  }
  assert.ok(seenIds.size >= 3, `${shopId} should rotate across multiple specials across days`);
}
assert.equal(dailyTreatForShop('cafe', 1)?.shop, 'cafe', 'Cafe daily treat must remain unchanged');
assert.equal(dailyShopSpecial('cafe', 1), null, 'Cafe is not part of bakery/grocer special rotation');
assert.equal(dailyShopSpecial('__proto__', 1), null);

// Safe fallback for invalid days & malformed override data
for (const badDay of [undefined, null, 0, -2, 'bad']) {
  const fb = dailyShopSpecial('bakery', badDay);
  assert.ok(fb && fb.id === dailyShopSpecial('bakery', 1).id, `Invalid day ${String(badDay)} falls back to day 1`);
}
assert.doesNotThrow(() => {
  const malformed = { badge: '', shops: { bakery: [{ id: 'bad', treatId: 'nonexistent' }], __proto__: { hacked: true } } };
  const fb = dailyShopSpecial('bakery', 2, malformed);
  assert.ok(fb && fb.treat && fb.treat.shop === 'bakery');
  assert.equal(({}).hacked, undefined);
});

// Notebook summary reflects both shops and claim state
const specialsList = dailyShopSpecialsForDay(2);
assert.deepEqual(specialsList.map(s => s.shop), ['bakery', 'grocer']);
const specialState = { ...freshSave(), day: 2, player: 'bear-01', shopClaimedToday: ['bakery'] };
const specialSummary = getDailyShopSpecialsSummary(specialState);
assert.equal(specialSummary.specials.find(s => s.shop === 'bakery')?.claimed, true);
assert.equal(specialSummary.specials.find(s => s.shop === 'grocer')?.claimed, false);

// 5-bear personality comments in bakery/grocer + preserving mayor/election [0] priority
assert.ok(pickShopSpecialLine('bear-02', specialState, { room: 'bakery' }).match(/慢慢|幸福|穩重|暖呼呼|繞遠路|鬆/));
assert.ok(pickShopSpecialLine('bear-05', specialState, { room: 'grocer' }).includes('哇'));
assert.ok(pickShopSpecialLine('bear-04', specialState, { room: 'grocer' }).includes('……'));
assert.equal(pickShopSpecialLine('__proto__', specialState, { room: 'bakery' }), null);

const bakeryMayorLines = residentDialogue(pangpang, { ...freshSave(), day: 2, player: 'bear-01', minutes: 720 }, { room: 'bakery' });
assert.match(bakeryMayorLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved when talking in bakery');
assert.ok(bakeryMayorLines.includes(pickShopSpecialLine('bear-02', { day: 2 }, { room: 'bakery' })));

const grocerElectionLines = residentDialogue(xiaotao, { ...freshSave(), day: 2, player: 'bear-04', ongoingElectionDay: 1, minutes: 720 }, { room: 'grocer' });
assert.match(grocerElectionLines[0], /選戰第 1 天/, 'Election [0] priority preserved when talking in grocer');
assert.ok(grocerElectionLines.includes(pickShopSpecialLine('bear-01', { day: 2 }, { room: 'grocer' })));

// 19. Tomorrow weather forecast (#66): deterministic weather, multiplayer consistency, 5-bear duty/mayor personalities
const predictedSet = new Set([1, 2, 3, 4, 5, 6].map(d => predictWeatherForDay(d)));
assert.deepEqual([...predictedSet].sort(), ['cloudy', 'rain', 'sunny'], 'predictWeatherForDay must cover all 3 climates');
assert.equal(predictWeatherForDay(0), predictWeatherForDay(1), 'Invalid day falls back safely to day 1');
assert.equal(predictWeatherForDay(-3), predictWeatherForDay(1));

for (const badTomorrow of [undefined, null, '', 'typhoon', '__proto__']) {
  assert.equal(resolveTomorrowWeather({ day: 2, tomorrowWeather: badTomorrow }), predictWeatherForDay(2));
}
assert.equal(resolveTomorrowWeather({ day: 2, tomorrowWeather: 'sunny' }), 'sunny');

// Multiplayer consistency: different local players on the same day & election see identical forecast & speaker
const mpClientA = { day: 2, player: 'bear-01' };
const mpClientB = { day: 2, player: 'bear-05' };
assert.deepEqual(getTomorrowWeatherForecast(mpClientA), getTomorrowWeatherForecast(mpClientB));
assert.equal(getTomorrowWeatherForecast(mpClientA).weather, 'rain');
assert.equal(getTomorrowWeatherForecast(mpClientA).forecastDay, 3);
assert.equal(
  getTomorrowWeatherForecast({ ...freshSave(), day: 2, tomorrowWeather: predictWeatherForDay(2), player: 'bear-01' }).weather,
  'rain'
);

// Duty rotation covers all 5 bears across days 1..5 with mayor on day 1 & elected mayor respected
const dutyIds = new Set();
for (let d = 1; d <= 5; d += 1) {
  const duty = pickDutyBearForDay({ ...freshSave(), day: d });
  dutyIds.add(duty.speakerId);
  assert.equal(duty.role, d === 1 ? 'mayor' : 'duty');
}
assert.equal(dutyIds.size, 5, 'All 5 bears rotate through duty/mayor forecast responsibility');

const meimeiMayorForecast = getTomorrowWeatherForecast({
  ...freshSave(),
  day: 1,
  tomorrowWeather: 'rain',
  election: { term: 3, mayorId: 'bear-03', mayorName: '紅毛熊美美', winnerVotes: 4, winnerRate: 80, avgSupport: 72, mayorPolicies: ['park'], standings: [] }
});
assert.equal(meimeiMayorForecast.speakerId, 'bear-03');
assert.equal(meimeiMayorForecast.role, 'mayor');
assert.match(meimeiMayorForecast.roleLabel, /第 3 屆島長/);
assert.match(meimeiMayorForecast.line, /明天可能會下雨/);

for (const bear of residents) {
  for (const role of ['duty', 'mayor']) {
    for (const weather of Object.keys(TOMORROW_WEATHER_META)) {
      const f = getTomorrowWeatherForecast({ ...freshSave(), day: 2 }, { bearId: bear.id, role, weather });
      assert.equal(f.speakerId, bear.id);
      assert.equal(f.role, role);
      assert.equal(f.weather, weather);
      assert.ok(typeof f.line === 'string' && f.line.trim().length > 8, `Missing ${bear.id} ${role} ${weather} forecast line`);
      if (weather === 'rain') assert.match(f.line, /明天可能會下雨/, `${bear.id} ${role} rain line should mention tomorrow rain`);
    }
  }
}
assert.match(TOMORROW_WEATHER_REMINDERS['bear-02'].duty.rain[0], /慢慢來/);
assert.match(TOMORROW_WEATHER_REMINDERS['bear-04'].duty.rain[0], /……/);
assert.match(TOMORROW_WEATHER_REMINDERS['bear-05'].duty.sunny[0], /哇|超級/);

// 20. Seasonal text layer (#84): deterministic 7-day season cycle, safe fallbacks, 5-bear seasonal lines, & priority preservation
assert.equal(SEASON_LENGTH_DAYS, 7);
assert.deepEqual(SEASON_ORDER, ['spring', 'summer', 'autumn', 'winter']);
for (const seasonId of SEASON_ORDER) {
  const meta = SEASON_META[seasonId];
  assert.ok(meta && meta.id === seasonId);
  assert.ok(typeof meta.label === 'string' && meta.label.trim().length > 0);
  assert.ok(typeof meta.icon === 'string' && meta.icon.trim().length > 0);
  assert.ok(typeof meta.description === 'string' && meta.description.trim().length >= 10);
}

const seasonBoundaryCases = [
  [1, 'spring', 1],
  [7, 'spring', 7],
  [8, 'summer', 1],
  [14, 'summer', 7],
  [15, 'autumn', 1],
  [21, 'autumn', 7],
  [22, 'winter', 1],
  [28, 'winter', 7],
  [29, 'spring', 1],
  [56, 'winter', 7],
  [57, 'spring', 1]
];
for (const [dayNum, expectedSeason, expectedDayOfSeason] of seasonBoundaryCases) {
  const resolved = seasonForDay(dayNum);
  assert.equal(resolved.id, expectedSeason, `Day ${dayNum} should resolve to ${expectedSeason}`);
  assert.equal(resolved.dayOfSeason, expectedDayOfSeason, `Day ${dayNum} dayOfSeason should be ${expectedDayOfSeason}`);
  assert.equal(resolved.day, dayNum);
}

for (const badDay of [0, -1, -42, 1.5, NaN, Infinity, -Infinity, null, undefined, 'abc', {}, []]) {
  assert.doesNotThrow(() => {
    const fb = seasonForDay(badDay);
    assert.equal(fb.id, 'spring', `Invalid day ${String(badDay)} must fall back to spring`);
    assert.equal(fb.day, 1);
    assert.equal(fb.dayOfSeason, 1);
    assert.equal(pickSeasonLine('bear-01', { day: badDay }), SEASON_DIALOGUES['bear-01'].spring);
  });
}

assert.equal(pickSeasonLine('__proto__', { day: 8 }), null);
assert.equal(shouldIncludeSeasonLine('__proto__', { day: 8, minutes: 720 }), false);

// All 5 bears have complete, mutually distinct seasonal lines matching confirmed personalities
const allSeasonLines = new Set();
for (const seasonId of SEASON_ORDER) {
  const perSeasonLines = new Set();
  for (const bear of residents) {
    const line = SEASON_DIALOGUES[bear.id]?.[seasonId];
    assert.ok(typeof line === 'string' && line.trim().length >= 12, `Missing ${bear.id} seasonal line for ${seasonId}`);
    perSeasonLines.add(line);
    allSeasonLines.add(line);
  }
  assert.equal(perSeasonLines.size, residents.length, `All 5 bears must have distinct lines in ${seasonId}`);
}
assert.equal(allSeasonLines.size, residents.length * SEASON_ORDER.length, 'All 20 bear-season lines should be unique');

assert.match(SEASON_DIALOGUES['bear-01'].spring, /……|仔細看|悄悄/);
assert.match(SEASON_DIALOGUES['bear-02'].spring, /慢慢來|長椅/);
assert.match(SEASON_DIALOGUES['bear-03'].spring, /微光|淡粉|水彩|嫩綠/);
assert.match(SEASON_DIALOGUES['bear-04'].spring, /……/);
assert.match(SEASON_DIALOGUES['bear-05'].spring, /哇！|超級/);

// Occasional appearance in general chitchat + priority order preservation (mayor/election [0], location, weatherMood, stargaze)
const seasonChatBear = residents.find(r => r.id === 'bear-03');
let sawSeasonInChat = false;
let sawNoSeasonInChat = false;
for (const min of [600, 720, 900]) {
  const probeState = { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 15, minutes: min };
  const expectedSeason = pickSeasonLine('bear-03', probeState);
  const dialogue = residentDialogue(seasonChatBear, probeState, { room: 'island' });
  const expectedLoc = pickLocationLine('bear-03', 'island', probeState);
  const expectedMood = pickWeatherMoodLine('bear-03', probeState);
  assert.ok(dialogue.includes(expectedLoc) && dialogue.includes(expectedMood));
  if (dialogue.includes(expectedSeason)) {
    sawSeasonInChat = true;
    assert.ok(dialogue.indexOf(expectedSeason) > dialogue.indexOf(expectedLoc), 'locationLine must precede seasonal line');
    assert.ok(dialogue.indexOf(expectedSeason) > dialogue.indexOf(expectedMood), 'weatherMoodLine must precede seasonal line');
  } else {
    sawNoSeasonInChat = true;
  }
}
assert.equal(sawSeasonInChat, true, 'Seasonal line should occasionally appear in general daytime chitchat');
assert.equal(sawNoSeasonInChat, true, 'Seasonal line should appear occasionally rather than on every time bucket');

// Special contexts (stargaze, ongoing election) keep priority over unforced seasonal lines
const stargazeSeasonProbe = residentDialogue(
  seasonChatBear,
  { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 15, minutes: 1260 },
  { room: 'beach' }
);
assert.ok(stargazeSeasonProbe.includes(pickStargazeLine('bear-03', { ...freshSave(), weather: 'sunny', day: 15, minutes: 1260 }, { room: 'beach' })));
assert.equal(stargazeSeasonProbe.includes(SEASON_DIALOGUES['bear-03'].autumn), false, 'Stargazing context must not be crowded by unforced seasonal line');

// Mayor [0] & ongoing election [0] priority must never be overwritten even when seasonal line is included
const mayorPangAutumn = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 15, minutes: 720 }, { room: 'island', includeSeason: true });
assert.match(mayorPangAutumn[0], /第一屆小熊島市長胖胖/, 'Default mayor [0] priority preserved when seasonal line is included');
assert.ok(mayorPangAutumn.includes(SEASON_DIALOGUES['bear-02'].autumn));

const electedXiaotaoWinter = residentDialogue(
  xiaotao,
  {
    ...freshSave(),
    player: 'bear-04',
    weather: 'sunny',
    day: 22,
    minutes: 720,
    election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', winnerVotes: 4, winnerRate: 67, avgSupport: 65, mayorPolicies: ['cafe'], standings: [] }
  },
  { room: 'island', includeSeason: true }
);
assert.match(electedXiaotaoWinter[0], /第 2 屆小熊島長 小濤/, 'Elected mayor [0] priority preserved when seasonal line is included');
assert.ok(electedXiaotaoWinter.includes(SEASON_DIALOGUES['bear-01'].winter));

const electionCampaignSummer = residentDialogue(
  xiaotao,
  { ...freshSave(), player: 'bear-04', weather: 'cloudy', day: 8, minutes: 720, ongoingElectionDay: 1 },
  { room: 'island', includeSeason: true }
);
assert.match(electionCampaignSummer[0], /選戰第 1 天/, 'Ongoing election [0] priority preserved even with includeSeason: true');
assert.ok(electionCampaignSummer.includes(SEASON_DIALOGUES['bear-01'].summer));

// 21. Shop period menus (#87): 3 shops x 4 periods, existing same-shop treats, periodFromMinutes boundaries, invalid minutes & unknown shop safety
const menuShops = ['cafe', 'bakery', 'grocer'];
assert.deepEqual(SHOP_PERIOD_ORDER, ['morning', 'afternoon', 'evening', 'night']);
assert.deepEqual(Object.keys(SHOP_PERIOD_MENUS).sort(), [...menuShops].sort());
assert.deepEqual(SHOP_PERIOD_LABELS, { morning: '早上', afternoon: '下午', evening: '傍晚', night: '夜裡' });

const seenMenuDescriptions = new Set();
const periodSampleMinutes = { morning: 495, afternoon: 840, evening: 1080, night: 1320 };
for (const shopId of menuShops) {
  for (const periodId of SHOP_PERIOD_ORDER) {
    const rawEntry = SHOP_PERIOD_MENUS[shopId]?.[periodId];
    assert.ok(rawEntry, `Missing SHOP_PERIOD_MENUS entry for ${shopId}.${periodId}`);
    assert.equal(rawEntry.period, periodId);
    assert.equal(rawEntry.periodLabel, SHOP_PERIOD_LABELS[periodId]);
    assert.ok(typeof rawEntry.description === 'string' && rawEntry.description.trim().length >= 10);
    assert.equal(/錯過就沒了|最後機會|限時搶購/.test(rawEntry.description), false, `Menu description for ${shopId}.${periodId} must stay pressure-free`);
    seenMenuDescriptions.add(rawEntry.description);

    const treat = treatById(rawEntry.treatId);
    assert.ok(treat, `${shopId}.${periodId} treatId ${rawEntry.treatId} must exist via treatById()`);
    assert.equal(treat.shop, shopId, `${shopId}.${periodId} treatId ${rawEntry.treatId} must belong to ${shopId}`);

    const resolved = shopMenuForPeriod(shopId, periodSampleMinutes[periodId]);
    assert.ok(resolved);
    assert.equal(resolved.shop, shopId);
    assert.equal(resolved.period, periodId);
    assert.equal(resolved.periodLabel, SHOP_PERIOD_LABELS[periodId]);
    assert.equal(resolved.description, rawEntry.description);
    assert.equal(resolved.treatId, treat.id);
    assert.deepEqual(resolved.treat, treat);
    assert.ok(resolved.line.includes(resolved.periodLabel));
    assert.ok(resolved.line.includes(resolved.description));
    assert.ok(resolved.line.includes(treat.icon) && resolved.line.includes(treat.name));
  }
}
assert.equal(seenMenuDescriptions.size, menuShops.length * SHOP_PERIOD_ORDER.length, 'All 12 shop period menu descriptions must be mutually distinct');

// Period boundaries strictly match periodFromMinutes()
const menuBoundaryCases = [
  [329, 'night', '夜裡'],
  [330, 'morning', '早上'],
  [719, 'morning', '早上'],
  [720, 'afternoon', '下午'],
  [1019, 'afternoon', '下午'],
  [1020, 'evening', '傍晚'],
  [1199, 'evening', '傍晚'],
  [1200, 'night', '夜裡']
];
for (const [minutes, expectedPeriod, expectedLabel] of menuBoundaryCases) {
  assert.equal(periodFromMinutes(minutes), expectedPeriod);
  for (const shopId of menuShops) {
    const m = shopMenuForPeriod(shopId, minutes);
    assert.equal(m.period, expectedPeriod, `${shopId} at ${minutes}m should resolve to ${expectedPeriod}`);
    assert.equal(m.periodLabel, expectedLabel);
  }
}

// Invalid minutes fall back to morning (495) without throwing; unknown shopId safely returns null
for (const badMin of [undefined, null, NaN, Infinity, -Infinity, 'bad', {}, []]) {
  assert.doesNotThrow(() => {
    for (const shopId of menuShops) {
      const fb = shopMenuForPeriod(shopId, badMin);
      assert.equal(fb.period, 'morning', `Invalid minutes ${String(badMin)} must fall back to morning for ${shopId}`);
      assert.equal(fb.periodLabel, '早上');
      assert.deepEqual(fb, shopMenuForPeriod(shopId, 495));
    }
  });
}
for (const badShop of ['unknown', '', null, undefined, 123, 'hall', '__proto__', 'constructor', 'toString']) {
  assert.doesNotThrow(() => {
    assert.equal(shopMenuForPeriod(badShop, 600), null, `Unknown shopId ${String(badShop)} must return null`);
  });
}

// 22. First-batch watercolor assets (#88): item id mapping, 4 portraits + relative sizes, 8 effects, & missing-asset fallback safety
for (const shell of BEACH_SHELLS) {
  const img = resolveItemImage(shell);
  assert.ok(img, `BEACH_SHELLS item ${shell.id} must have an image path`);
  assert.equal(img.includes('incoming/'), false, `${shell.id} must not point to incoming/`);
  assert.ok(fs.existsSync(new URL('../' + img, import.meta.url)), `Missing beach shell asset: ${img}`);
}

const mappedItems = [
  ...TREASURES.filter(t => t.image),
  ...FISH_CATALOG.filter(f => f.image),
  ...SHOP_TREATS.filter(t => t.image),
  ...ARTISAN_TREATS.filter(t => t.image)
];
assert.ok(mappedItems.length >= 10, 'Expected at least 10 mapped item assets across treasures, fish, and treats');
for (const item of mappedItems) {
  const resolved = resolveItemImage(item);
  assert.equal(resolved, item.image);
  assert.equal(resolveItemImage(item.id), item.image);
  assert.equal(item.image.includes('incoming/'), false, `${item.id} must not reference incoming/`);
  assert.ok(fs.existsSync(new URL('../' + item.image, import.meta.url)), `Missing item asset for ${item.id}: ${item.image}`);
}

for (const [fxKey, fxPath] of Object.entries(EFFECT_ASSETS)) {
  assert.equal(resolveEffectImage(fxKey), fxPath);
  assert.equal(fxPath.includes('incoming/'), false, `Effect ${fxKey} must not reference incoming/`);
  assert.ok(fs.existsSync(new URL('../' + fxPath, import.meta.url)), `Missing effect asset for ${fxKey}: ${fxPath}`);
}

// All five bear portraits must exist, be referenced, & render at a unified UI size (#101)
const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const interfaceSrc = fs.readFileSync(new URL('../src/interface.js', import.meta.url), 'utf8');
const styleCss = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');

assert.match(mainSrc, /kind:\s*'portrait'/, 'Dialogue UI calls in src/main.js must pass portrait art');
assert.match(interfaceSrc, /detailArt\.onerror\s*=/, 'Dialogue UI portrait must safely handle load failure');
assert.match(interfaceSrc, /img\.addEventListener\('error'/, 'Avatar visual helper must keep load-failure fallback');
assert.equal(interfaceSrc.includes('--portrait-scale'), false, 'UI portraits must not apply per-bear --portrait-scale');

for (const bearId of ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']) {
  const res = residents.find(r => r.id === bearId);
  assert.ok(res?.portrait, `Resident ${bearId} missing portrait`);
  assert.equal(res.portrait, `assets/characters/${bearId}-portrait.webp`, `Unexpected portrait path for ${bearId}`);
  assert.equal(res.portrait.includes('incoming/'), false, `Resident ${bearId} portrait must not reference incoming/`);
  const fileUrl = new URL('../' + res.portrait, import.meta.url);
  assert.ok(fs.existsSync(fileUrl), `Missing portrait file: ${res.portrait}`);
  const bytes = fs.readFileSync(fileUrl);
  assert.equal(bytes.subarray(0, 4).toString('ascii'), 'RIFF', `${res.portrait} must be valid WebP`);
  assert.equal(bytes.subarray(8, 12).toString('ascii'), 'WEBP', `${res.portrait} must be valid WebP`);
  assert.ok(bytes.length > 1024 && bytes.length < 100 * 1024, `${res.portrait} size (${bytes.length}B) must be compressed`);
  assert.equal(BEAR_PORTRAIT_SCALES[bearId], 1, `${bearId} UI portrait scale must be unified to 1`);
  assert.equal(bearPortraitScaleFor(bearId), 1, `bearPortraitScaleFor(${bearId}) must return 1`);
}
assert.equal(campaignData.host?.portrait, 'assets/characters/bear-02-portrait.webp');
for (const bearId of ['bear-01', 'bear-03', 'bear-04']) {
  const cand = campaignData.candidates.find(c => c.id === bearId);
  assert.equal(cand?.portrait, `assets/characters/${bearId}-portrait.webp`);
}
assert.equal(bearPortraitScaleFor('unknown-bear'), 1);

const portraitBoxMatch = styleCss.match(/\.rpg-art-box\[data-kind="portrait"\]\{([^}]*)\}/);
assert.ok(portraitBoxMatch, 'Dialogue portrait box rule must exist in style.css');
assert.match(portraitBoxMatch[1], /width:\d+px;height:\d+px;padding:\d+px;place-items:center/);

const portraitArtMatch = styleCss.match(/\.rpg-art-box\[data-kind="portrait"\]\s+#detail-art\{([^}]*)\}/);
assert.ok(portraitArtMatch, 'Dialogue portrait image rule must exist in style.css');
assert.match(portraitArtMatch[1], /object-fit:contain/);
assert.match(portraitArtMatch[1], /object-position:center/);
assert.equal(portraitArtMatch[1].includes('--portrait-scale'), false, 'Dialogue portrait image must not scale via --portrait-scale');

assert.equal(styleCss.includes('--portrait-scale'), false, 'style.css must not scale any UI portrait via --portrait-scale');
assert.equal(styleCss.includes('--bear-scale'), false, 'Character picker cards must not scale bears by body size via --bear-scale');

for (const cls of ['.friendship-avatar', '.chat-avatar', '.lb-avatar', '.mayor-hall-avatar', '.postcard-avatar']) {
  const rule = styleCss.match(new RegExp(`${cls.replace('.', '\\.')}\\{([^}]*)\\}`));
  assert.ok(rule, `${cls} rule must exist in style.css`);
  assert.match(rule[1], /object-fit:contain/, `${cls} must use object-fit:contain to avoid cropping ears`);
  assert.match(rule[1], /object-position:center/, `${cls} must center portrait inside frame`);
}

// In-world character body size differences must remain untouched
const bear04Profile = JSON.parse(fs.readFileSync(new URL('../assets/characters/bear-04.json', import.meta.url), 'utf8'));
const bear05Profile = JSON.parse(fs.readFileSync(new URL('../assets/characters/bear-05.json', import.meta.url), 'utf8'));
assert.equal(bear04Profile.sizeScale, 0.9, 'In-world Haribo sizeScale must remain unchanged');
assert.equal(bear05Profile.sizeScale, 0.65, 'In-world zion sizeScale must remain unchanged');

// Missing, unmatched, or unsafe asset paths must safely fall back to null without throwing
for (const missingCase of [
  null,
  undefined,
  '',
  'unknown-item-id',
  'sea-squid',
  'sea-glass',
  'chamomile-tea',
  { id: 'fake', image: '' },
  { id: 'evil', image: 'assets/incoming/shells/clam.png' },
  { id: 'evil2', image: 'http://example.com/x.png' },
  '__proto__',
  'constructor'
]) {
  assert.doesNotThrow(() => {
    assert.equal(resolveItemImage(missingCase), null, `Expected null fallback for ${JSON.stringify(missingCase)}`);
  });
}
assert.equal(resolveItemImage('salt-sardine', { exists: () => false }), null, 'Missing disk file predicate must fall back to null');
assert.equal(resolveItemImage('pearl-shell', { availableAssets: new Set() }), null, 'Empty availableAssets set must fall back to null');
assert.equal(resolveEffectImage('missing-fx'), null);
assert.equal(resolveEffectImage('sparkle', { exists: () => false }), null);
assert.equal(resolveGoalImage({ id: 'fish' }), 'assets/items/fish/salt-sardine.webp');
assert.equal(resolveGoalImage({ id: 'beach' }), 'assets/items/shells/scallop.webp');
assert.equal(resolveGoalImage({ id: 'collect-fish', targetId: 'sea-squid' }), null);
assert.equal(resolveGoalImage(null), null);

// 22. Candidate canvass lines (#93): 3x3 policy-keyed lines, deterministic day 1-3 lookup, safe fallbacks, residentDialogue integration & priority
const allCanvassTexts = [];
const candidateIds = ['bear-01', 'bear-03', 'bear-04'];
for (const bearId of candidateIds) {
  const cand = campaignData.candidates.find(c => c.id === bearId);
  assert.ok(cand && cand.canvassLines && typeof cand.canvassLines === 'object', `Missing canvassLines for ${bearId}`);
  assert.deepEqual(
    Object.keys(cand.canvassLines).sort(),
    [...cand.policies].sort(),
    `canvassLines keys for ${bearId} must match policies`
  );
  const perCandidateDayLines = [];
  for (let day = 1; day <= 3; day++) {
    const line = canvassLineFor(bearId, day);
    const policyId = cand.policies[(day - 1) % cand.policies.length];
    assert.equal(line, cand.canvassLines[policyId], `${bearId} day ${day} should pick policy ${policyId}`);
    assert.equal(canvassLineFor(bearId, day), line, `${bearId} day ${day} canvassLineFor must be deterministic`);
    assert.ok(typeof line === 'string' && line.trim().length > 0);
    perCandidateDayLines.push(line);
    allCanvassTexts.push(line);
  }
  assert.equal(new Set(perCandidateDayLines).size, 3, `${bearId} should cover 3 distinct policy lines across days 1-3`);
}
assert.equal(new Set(allCanvassTexts).size, 9, 'All 9 candidate canvass lines must be distinct');

// Non-candidates, invalid election days, and broken/missing campaign data safely return null
for (const nonCand of ['bear-02', 'bear-05', 'unknown-bear', '__proto__', 'constructor', '', null, undefined]) {
  assert.equal(canvassLineFor(nonCand, 1), null, `Non-candidate ${String(nonCand)} must return null`);
}
for (const badDay of [0, -1, 4, 99, 1.5, NaN, '1', null, undefined]) {
  assert.equal(canvassLineFor('bear-01', badDay), null, `Invalid day ${String(badDay)} must return null`);
}
for (const brokenCampaign of [
  null,
  {},
  { candidates: null },
  { candidates: [{ id: 'bear-01', policies: ['festival'], canvassLines: null }] },
  { candidates: [{ id: 'bear-01', policies: ['festival'], canvassLines: { festival: '   ' } }] },
  { candidates: [{ id: 'bear-01', policies: [], canvassLines: { festival: 'ok' } }] }
]) {
  assert.doesNotThrow(() => {
    assert.equal(canvassLineFor('bear-01', 1, brokenCampaign), null);
  });
}

// Ongoing election integrates candidate canvass line into residentDialogue while preserving [0] priority and existing weather/location/season layers
for (const bearId of candidateIds) {
  const candRes = residents.find(r => r.id === bearId);
  const viewer = bearId === 'bear-04' ? 'bear-01' : 'bear-04';
  for (let electionDay = 1; electionDay <= 3; electionDay++) {
    const ongoingSt = { ...freshSave(), player: viewer, weather: 'cloudy', day: 8, minutes: 720, ongoingElectionDay: electionDay };
    const lines = residentDialogue(candRes, ongoingSt, { room: 'park', includeSeason: true });
    const expectedCanvass = canvassLineFor(bearId, electionDay);
    assert.ok(lines.includes(expectedCanvass), `${bearId} day ${electionDay} dialogue must include canvass line`);
    assert.ok(lines.includes(pickLocationLine(bearId, 'park', ongoingSt)), 'Location line preserved during canvass');
    assert.ok(lines.includes(pickWeatherLine(bearId, ongoingSt, 'day')), 'Weather line preserved during canvass');
    assert.ok(lines.includes(SEASON_DIALOGUES[bearId].summer), 'Season line preserved when requested during canvass');
    if (electionDay === 1) assert.match(lines[0], /選戰第 1 天/);
    if (electionDay === 2) assert.match(lines[0], /政見差異/);
    if (electionDay === 3) assert.match(lines[0], /明天就要正式投票/);
  }

  // Non-election state must NEVER include any canvass line
  const offSeasonSt = { ...freshSave(), player: viewer, weather: 'cloudy', day: 8, minutes: 720, ongoingElectionDay: 0 };
  const offLines = residentDialogue(candRes, offSeasonSt, { room: 'park' });
  const cand = campaignData.candidates.find(c => c.id === bearId);
  for (const cLine of Object.values(cand.canvassLines)) {
    assert.equal(offLines.includes(cLine), false, `${bearId} outside election must not emit canvass line`);
  }
}

// Incumbent mayor who is also a candidate keeps [0] mayor priority while including canvass line during election
const mayorCanvassState = {
  ...freshSave(),
  player: 'bear-05',
  weather: 'sunny',
  day: 4,
  minutes: 720,
  ongoingElectionDay: 3,
  election: { term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', winnerVotes: 5, winnerRate: 83, avgSupport: 72, mayorPolicies: ['park', 'eco', 'library'], standings: [] }
};
const mayorCanvassLines = residentDialogue(residents.find(r => r.id === 'bear-03'), mayorCanvassState, { room: 'hall-3f' });
assert.match(mayorCanvassLines[0], /第 2 屆小熊島長 紅毛熊美美/, 'Mayor [0] priority stays intact during election');
assert.ok(mayorCanvassLines.includes(canvassLineFor('bear-03', 3)), 'Mayor-candidate still speaks day-3 canvass line during election');

// 25. Weekly journal (#94): 7-day derivation, seasonal transitions, duty bear personalities, and legacy empty/collection fallback
for (const bear of residents) {
  const entry = WEEKLY_CLOSING_LINES[bear.id];
  assert.ok(entry, `Missing WEEKLY_CLOSING_LINES for ${bear.id}`);
  assert.ok(Array.isArray(entry.rich) && entry.rich.length >= 1);
  assert.ok(Array.isArray(entry.cozy) && entry.cozy.length >= 1);
  for (const line of [...entry.rich, ...entry.cozy]) {
    assert.ok(typeof line === 'string' && line.trim().length > 0);
    assert.doesNotMatch(line, /連續天數|扣分|懲罰|排行榜/);
  }
}

const weekDutySeen = new Set();
for (let w = 1; w <= 5; w++) {
  const duty = pickWeeklyDutyBear(freshSave(), w);
  weekDutySeen.add(duty.bearId);
  assert.equal(duty.roleLabel, '當週值日小熊');
}
assert.equal(weekDutySeen.size, 5, 'All 5 bears rotate as weekly duty bear');

// Fresh/empty save returns friendly empty state
const emptyWeekly = buildWeeklyJournalSummary(freshSave());
assert.equal(emptyWeekly.hasRecords, false);
assert.equal(emptyWeekly.entries.length, 0);
assert.match(emptyWeekly.emptyMessage, /週記/);

// Multi-week state derives wishes, collections, letters, elections, and seasonal changes
const multiWeekState = {
  ...freshSave(),
  player: 'bear-01',
  day: 15,
  dailyWishRecord: { totalCompleted: 3, completedDays: [2, 6, 10], lastCongrats: null },
  electionHistory: [{ term: 2, electedDay: 9, mayorId: 'bear-02', mayorName: '胖胖', mayorPolicies: ['park'], activeEffects: [], winnerVotes: 4, winnerRate: 80, avgSupport: 75, playerId: 'bear-01', playerWon: false, standings: [] }]
};
recordFishCatch(multiWeekState, FISH_CATALOG[0].id, { day: 3 });
recordWeeklyMilestone(multiWeekState, 'treasureNew', 4);
triggerEventLetter(multiWeekState, 'daily-wish', { day: 6, bearId: 'bear-03', totalCompleted: 2 });
triggerEventLetter(multiWeekState, 'rain-streak', { day: 11, rainDays: 2 });

const multiSummary = buildWeeklyJournalSummary(multiWeekState);
assert.equal(multiSummary.hasRecords, true);
assert.equal(multiSummary.currentWeek, 3);
assert.equal(multiSummary.currentSeason.id, 'autumn');
assert.equal(multiSummary.entries.length, 2, 'Quiet in-progress week 3 omitted; completed weeks 2 & 1 shown');
const w2 = multiSummary.entries[0];
const w1 = multiSummary.entries[1];
assert.equal(w2.week, 2);
assert.equal(w2.isCompleted, true);
assert.equal(w2.season.id, 'summer');
assert.equal(w2.prevSeason.id, 'spring');
assert.match(w2.seasonChangeNote, /春天.*夏天/);
assert.equal(w2.wishCount, 1);
assert.equal(w2.letterCount, 1);
assert.match(w2.electionNote, /胖胖/);
assert.equal(w1.week, 1);
assert.equal(w1.isCompleted, true);
assert.equal(w1.season.id, 'spring');
assert.equal(w1.wishCount, 2);
assert.equal(w1.fishNew, 1);
assert.equal(w1.treasureNew, 1);
assert.equal(w1.letterCount, 1);
assert.ok(w1.dutyBear.line.length > 0 && w2.dutyBear.line.length > 0);

// Legacy save with cumulative collections but no weeklyJournal still shows friendly collection summary
const legacyCollectionSummary = buildWeeklyJournalSummary({
  ...freshSave(),
  day: 10,
  fishCaught: [FISH_CATALOG[0].id, FISH_CATALOG[1].id],
  treasures: ['pine-cone']
});
assert.equal(legacyCollectionSummary.hasRecords, true);
assert.equal(legacyCollectionSummary.entries.length, 1);
assert.match(legacyCollectionSummary.entries[0].legacyCollectionNote, /釣獲 2 種海魚/);
assert.match(legacyCollectionSummary.entries[0].legacyCollectionNote, /收藏 1 件島嶼小物/);

// Broken/invalid inputs never throw
for (const badState of [null, undefined, {}, { day: -3, weeklyJournal: 'oops', dailyWishRecord: null }]) {
  assert.doesNotThrow(() => buildWeeklyJournalSummary(badState));
}

// 24. Mayor policy effect hints & fishing line variation (Issue #95)
const policyStateCafe = {
  ...freshSave(),
  day: 3,
  minutes: 600,
  election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', mayorPolicies: ['cafe'], standings: [] }
};
const policyStateEco = {
  ...freshSave(),
  day: 3,
  minutes: 600,
  election: { term: 3, mayorId: 'bear-03', mayorName: '紅毛熊美美', mayorPolicies: ['eco'], standings: [] }
};
const cafeFishLine = pickPolicyFishingLine(policyStateCafe, { day: 3, minutes: 600, bearId: 'bear-01', variant: 1 }, campaignData);
const ecoFishLine = pickPolicyFishingLine(policyStateEco, { day: 3, minutes: 600, bearId: 'bear-01', variant: 1 }, campaignData);
assert.ok(cafeFishLine && ecoFishLine && cafeFishLine !== ecoFishLine, 'Policy fishing line varies across policies');
assert.equal(
  pickPolicyFishingLine(policyStateCafe, { day: 3, minutes: 600, bearId: 'bear-01', variant: 1 }, campaignData),
  cafeFishLine,
  'pickPolicyFishingLine is deterministic'
);
const fishingPoolWithCafe = new Set();
const fishingPoolWithEco = new Set();
for (let v = 0; v < 10; v++) {
  fishingPoolWithCafe.add(pickFishingLine(FISH_CATALOG[0], { weather: 'sunny', period: 'morning', bearId: 'bear-01', day: 3, minutes: 600, variant: v, state: policyStateCafe, campaign: campaignData }));
  fishingPoolWithEco.add(pickFishingLine(FISH_CATALOG[0], { weather: 'sunny', period: 'morning', bearId: 'bear-01', day: 3, minutes: 600, variant: v, state: policyStateEco, campaign: campaignData }));
}
assert.ok(fishingPoolWithCafe.has(cafeFishLine), 'pickFishingLine surfaces active cafe policy fishing line');
assert.ok(fishingPoolWithEco.has(ecoFishLine), 'pickFishingLine surfaces active eco policy fishing line');
assert.equal(fishingPoolWithCafe.has(ecoFishLine), false, 'Inactive eco policy fishing line does not appear under cafe mayor');
assert.equal(activePolicyEffectSummaries(null, null).length, 2, 'Fallback policy summaries stay safe when state and campaign are null');
assert.deepEqual(scenePolicyEffectHints('', policyStateCafe, campaignData), []);

// 26. Location postcards (Issue #98): scene & recipient personality copy, daily limit, delayed mailbox reply, and priority preservation
for (const reqScene of ['beach', 'lighthouse', 'harbor', 'cafe', 'park']) {
  assert.ok(POSTCARD_SCENE_IDS.includes(reqScene), `Required postcard scene ${reqScene} must exist`);
}
assert.equal(POSTCARD_SCENES.length, POSTCARD_SCENE_IDS.length);

const seenBodies = new Set();
const seenReplies = new Set();
for (const sceneId of POSTCARD_SCENE_IDS) {
  const meta = getPostcardSceneMeta(sceneId);
  assert.equal(meta.id, sceneId);
  for (const bear of residents) {
    const entry = POSTCARD_CONTENT[sceneId]?.[bear.id];
    assert.ok(entry, `Missing postcard content for ${sceneId} / ${bear.id}`);
    assert.ok(typeof entry.cardTitle === 'string' && entry.cardTitle.trim().length > 0);
    assert.ok(typeof entry.cardBody === 'string' && entry.cardBody.trim().length > 0);
    assert.ok(Array.isArray(entry.replyPages) && entry.replyPages.length >= 2);
    for (const text of [entry.cardBody, ...entry.replyPages]) {
      assert.doesNotMatch(text, /郵票|金幣|扣分|排名|輸贏/);
    }
    seenBodies.add(entry.cardBody);
    seenReplies.add(entry.replyPages.join('|'));
  }
}
assert.equal(seenBodies.size, POSTCARD_SCENE_IDS.length * 5, 'Every (scene, bear) postcard draft must be distinct');
assert.equal(seenReplies.size, POSTCARD_SCENE_IDS.length * 5, 'Every (scene, bear) postcard reply must be distinct');

// Personality markers in postcard replies across all 5 bears
assert.match(buildPostcardDraft('beach', 'bear-01').replyPages.join(' '), /好我會在思考看看/);
assert.match(buildPostcardDraft('beach', 'bear-02').replyPages.join(' '), /慢慢來就好/);
assert.match(buildPostcardDraft('beach', 'bear-03').replyPages.join(' '), /楓葉|醫學院|水彩/);
assert.match(buildPostcardDraft('beach', 'bear-04').replyPages.join(' '), /……/);
assert.match(buildPostcardDraft('beach', 'bear-05').replyPages.join(' '), /超級|我也可以/);

const pcState = {
  ...freshSave(),
  player: 'bear-01',
  day: 3,
  lettersRead: ['mail-welcome', 'mail-day2-pangpang', 'mail-meimei-garden', 'mail-haribo-night', 'mail-lighthouse-run']
};
const beachOpts = getPostcardRecipientOptions(pcState, 'beach', residents);
assert.equal(beachOpts.recipients.length, 4, 'Recipient list excludes player bear');
assert.equal(beachOpts.recipients.some(r => r.bearId === 'bear-01'), false);
assert.equal(beachOpts.remainingToday, POSTCARD_DAILY_LIMIT);

// Self-recipient & invalid inputs rejected cleanly
assert.equal(sendLocationPostcard(pcState, 'beach', 'bear-01').reason, 'self-recipient');
assert.equal(sendLocationPostcard(pcState, 'unknown-room', 'bear-02').reason, 'invalid-scene');
assert.equal(sendLocationPostcard(pcState, 'beach', 'unknown-bear').reason, 'invalid-recipient');

// Send 1st postcard from beach to bear-02
const send1 = sendLocationPostcard(pcState, 'beach', 'bear-02', { day: 3 });
assert.equal(send1.sent, true);
assert.equal(send1.remainingToday, 1);
assert.equal(nextMailboxLetter(pcState), null, 'Reply must not appear instantaneously before delay/next day');

// Duplicate recipient same day blocked
const dupSend = sendLocationPostcard(pcState, 'cafe', 'bear-02', { day: 3 });
assert.equal(dupSend.sent, false);
assert.equal(dupSend.reason, 'duplicate-recipient-today');

// Send 2nd postcard from lighthouse to bear-03
const send2 = sendLocationPostcard(pcState, 'lighthouse', 'bear-03', { day: 3 });
assert.equal(send2.sent, true);
assert.equal(send2.remainingToday, 0);

// Daily cap (2/day) blocks 3rd postcard
const capSend = sendLocationPostcard(pcState, 'park', 'bear-04', { day: 3 });
assert.equal(capSend.sent, false);
assert.equal(capSend.reason, 'daily-limit');

// Partial wait (< 120 game minutes) keeps pending; full wait delivers both replies to mailbox
advancePostcardReplies(pcState, 60);
assert.equal(deliverDuePostcardReplies(pcState, { day: 3 }).delivered.length, 0);
advancePostcardReplies(pcState, POSTCARD_REPLY_DELAY_MINUTES);
const deliveredSameDay = deliverDuePostcardReplies(pcState, { day: 3 });
assert.equal(deliveredSameDay.delivered.length, 2);
assert.equal(deliveredSameDay.remainingPending, 0);

const firstMail = nextMailboxLetter(pcState);
assert.equal(firstMail?.scenario, 'postcard-reply');
assert.equal(firstMail?.senderId, 'bear-02');
assert.equal(firstMail?.sceneId, 'beach');
markEventLetterRead(pcState, firstMail.id);
const secondMail = nextMailboxLetter(pcState);
assert.equal(secondMail?.scenario, 'postcard-reply');
assert.equal(secondMail?.senderId, 'bear-03');
assert.equal(secondMail?.sceneId, 'lighthouse');
markEventLetterRead(pcState, secondMail.id);
assert.equal(nextMailboxLetter(pcState), null);
assert.equal(getNotebookLetters(pcState).letters.filter(l => l.scenario === 'postcard-reply').length, 2);

// Next day reset clears daily cap & delivers any pending reply immediately on dawn
pcState.day = 4;
pcState.postcards = resetPostcardDay(pcState.postcards, 4);
const send3 = sendLocationPostcard(pcState, 'cafe', 'bear-04', { day: 4 });
assert.equal(send3.sent, true);
pcState.day = 5;
pcState.postcards = resetPostcardDay(pcState.postcards, 5);
const dawnDelivered = deliverDuePostcardReplies(pcState, { day: 5 });
assert.equal(dawnDelivered.delivered.length, 1);
assert.equal(dawnDelivered.delivered[0].senderId, 'bear-04');
assert.equal(dawnDelivered.delivered[0].sceneId, 'cafe');

// Mayor/election [0] priority unaffected when postcard state & replies exist
const pcMayorState = {
  ...pcState,
  minutes: 720,
  election: { term: 2, mayorId: 'bear-03', mayorName: '紅毛熊美美', mayorPolicies: ['park'], winnerVotes: 5, winnerRate: 83, avgSupport: 72, standings: [] }
};
const pcMayorLines = residentDialogue(residents.find(r => r.id === 'bear-03'), pcMayorState, { room: 'cafe' });
assert.match(pcMayorLines[0], /第 2 屆小熊島長 紅毛熊美美/, 'Mayor [0] priority must stay intact with postcard replies');

// Mayor inauguration day lines preserve mayor [0] and morning dream [0] priority while adding inauguration & congrats
const inaugDiaState = {
  ...freshSave(),
  player: 'bear-05',
  day: 6,
  minutes: 420, // morning
  election: { term: 2, electedDay: 6, mayorId: 'bear-01', mayorName: '小濤', mayorPolicies: ['festival', 'cafe', 'transit'], winnerVotes: 4, winnerRate: 67, avgSupport: 70, standings: [] }
};
const inaugMayorDia = residentDialogue(residents.find(r => r.id === 'bear-01'), inaugDiaState, { room: 'hall-3f' });
assert.match(inaugMayorDia[0], /第 2 屆小熊島長 小濤/, 'Mayor [0] priority preserved on inauguration day');
assert.ok(inaugMayorDia.some(l => l.includes('正式上任第 2 屆市長的第一天')));
const inaugMorningResDia = residentDialogue(residents.find(r => r.id === 'bear-03'), inaugDiaState, { room: 'island' });
assert.ok(inaugMorningResDia.some(l => l.includes('小濤 市長')));
assert.equal(inaugMorningResDia[0].includes('小濤 市長'), false, 'Morning dream [0] priority preserved for non-mayor on inauguration day');

// Clothing shop phase 3 (#127): daily featured rotation, 7-day seasonal items, off-season retention, and 5-bear daily outfit comments
const allClothes = clothingItems();
assert.ok(allClothes.length >= 10);

// 1) Daily specials determinism & rotation within season
const day1ClothA = dailyClothingSpecials(1);
const day1ClothB = dailyClothingSpecials(1);
assert.deepEqual(day1ClothA, day1ClothB, 'dailyClothingSpecials must be deterministic');
assert.equal(day1ClothA.badge, '今日主打');
assert.ok(day1ClothA.items.length >= 1 && day1ClothA.items.length <= 2);
const rotatedClothIds = new Set();
for (let d = 1; d <= 4; d++) {
  const sp = dailyClothingSpecials(d);
  assert.equal(sp.season.id, 'spring');
  for (const it of sp.items) rotatedClothIds.add(it.id);
}
assert.ok(rotatedClothIds.size >= 4, 'dailyClothingSpecials must rotate across multiple hats/scarves');

// 2) Seasonal mapping across 7-day seasons (spring 1-7, summer 8-14, autumn 15-21, winter 22-28)
assert.equal(seasonalClothingItems(1).items[0]?.id, 'sakura-beret');
assert.equal(seasonalClothingItems(7).items[0]?.id, 'sakura-beret');
assert.equal(seasonalClothingItems(8).items[0]?.id, 'seashell-straw-hat');
assert.equal(seasonalClothingItems(15).items[0]?.id, 'maple-plaid-scarf');
assert.equal(seasonalClothingItems(22).items[0]?.id, 'snowpine-scarf');

// Off-season items remain in catalog (isOffSeason=true) and are not featured
const autumnCatalog = clothingItemsForCatalog(null, 15);
assert.equal(autumnCatalog.length, allClothes.length, 'off-season items must not vanish from catalog');
const sakuraInAutumn = autumnCatalog.find(e => e.item.id === 'sakura-beret');
assert.equal(sakuraInAutumn?.isOffSeason, true);
assert.equal(sakuraInAutumn?.isCurrentSeason, false);
assert.equal(sakuraInAutumn?.isDailySpecial, false);
const autumnHighlights = getClothingShopHighlights({ day: 15 });
assert.equal(autumnHighlights.season.id, 'autumn');
assert.equal(autumnHighlights.seasonalItems[0]?.id, 'maple-plaid-scarf');

// 3) 5-bear confirmed personality comments on all clothing items
for (const item of allClothes) {
  assert.match(item.bearComments['bear-01'], /……|滿|低調|仔細看|挺適合|不錯/, `bear-01 tactful voice on ${item.id}`);
  assert.match(item.bearComments['bear-02'], /慢慢來|不急不趕|剛剛好|療癒/, `bear-02 slow-pace voice on ${item.id}`);
  assert.match(item.bearComments['bear-03'], /色|光/, `bear-03 color/light comment on ${item.id}`);
  assert.match(item.bearComments['bear-04'], /……/, `bear-04 concise pause voice on ${item.id}`);
  assert.ok(item.bearComments['bear-05'].includes('超級'), `bear-05 zion super voice on ${item.id}`);
}

// 4) Outfit comments trigger once per bear per day and preserve [0] mayor/election priority
const outfitCommentState = {
  ...freshSave(),
  day: 1,
  minutes: 720,
  player: 'bear-01',
  outfit: { hat: 'sakura-beret', scarf: null },
  outfitCommentedToday: { day: 1, bears: [] }
};
// Empty outfit gives no comment
assert.equal(pickOutfitCommentLine('bear-03', { ...outfitCommentState, outfit: { hat: null, scarf: null } }), null);

const meimeiComment = pickOutfitCommentLine('bear-03', outfitCommentState);
assert.ok(meimeiComment && meimeiComment.includes('櫻花'));
const zionComment = pickOutfitCommentLine('bear-05', outfitCommentState);
assert.ok(zionComment && zionComment.includes('超級'));

// Resident dialogue includes comment AND preserves mayor [0] & election [0] priority
const mayorPangLinesWithOutfit = residentDialogue(pangpang, { ...outfitCommentState, outfit: { hat: 'straw-hat', scarf: null } }, { room: 'island' });
assert.match(mayorPangLinesWithOutfit[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved when outfit comment is active');
assert.ok(mayorPangLinesWithOutfit.some(l => l.includes('編織草帽')), 'Mayor pangpang still gives outfit comment');

const electionMeimeiLinesWithOutfit = residentDialogue(meimeiRes, { ...outfitCommentState, ongoingElectionDay: 2 }, { room: 'island' });
assert.match(electionMeimeiLinesWithOutfit[0], /候選人的政見差異/, 'Election [0] priority preserved when outfit comment is active');
assert.ok(electionMeimeiLinesWithOutfit.includes(meimeiComment));

// Marking commented prevents repeat on same day for that bear, allows other bears, resets on next day
markOutfitCommented('bear-03', outfitCommentState);
assert.equal(pickOutfitCommentLine('bear-03', outfitCommentState), null, 'same bear must not repeat outfit comment on same day');
assert.ok(pickOutfitCommentLine('bear-05', outfitCommentState), 'other bear can still comment today');
const nextDayOutfitState = { ...outfitCommentState, day: 2 };
assert.ok(pickOutfitCommentLine('bear-03', nextDayOutfitState), 'new day resets outfit comment allowance');

// Winter solstice tangyuan lines (#131): winter-only 5-bear pool, non-winter exclusion, priority [0] preservation, & bad-input safety
const allSolsticeLines = new Set();
for (const bear of residents) {
  const pool = WINTER_SOLSTICE_DIALOGUES[bear.id];
  assert.ok(Array.isArray(pool) && pool.length === 2, `${bear.id} must have 2 winter solstice lines`);
  for (const line of pool) {
    assert.ok(typeof line === 'string' && line.trim().length >= 10);
    assert.equal(/扣分|排名|輸贏|限時搶購|任務獎勵/.test(line), false, `${bear.id} solstice line must stay warm and pressure-free`);
    allSolsticeLines.add(line);
  }
}
assert.equal(allSolsticeLines.size, residents.length * 2, 'All 10 winter solstice lines must be unique');

// Personality & catchphrase fidelity (each bear's catchphrase appears in its solstice lines)
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-01'].join(' '), /好我會在思考看看！/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-02'].join(' '), /慢慢來就好/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-02'].join(' '), /繞遠路是最快的捷徑/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-03'].join(' '), /今年的楓葉緩緩的飄落……/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-04'].join(' '), /……嗯，我聽見了。/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-04'].join(' '), /書中的故事還是要靠自己的努力去實踐/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-05'].join(' '), /我也可以！/);
assert.match(WINTER_SOLSTICE_DIALOGUES['bear-05'].join(' '), /超級/);

// Non-winter days (spring/summer/autumn + invalid days) must never emit winter solstice lines
for (const nonWinterDay of [1, 7, 8, 14, 15, 21, 29, 35, 0, -1, NaN, null, undefined, '22']) {
  for (const bear of residents) {
    assert.equal(pickWinterSolsticeLine(bear.id, { day: nonWinterDay, minutes: 720 }), null, `day=${String(nonWinterDay)} must not pick solstice line`);
    assert.equal(shouldIncludeWinterSolsticeLine(bear.id, { day: nonWinterDay, minutes: 720 }), false);
    assert.equal(shouldIncludeWinterSolsticeLine(bear.id, { day: nonWinterDay, minutes: 720 }, { includeWinterSolstice: true }), false);
    const nonWinterLines = residentDialogue(
      bear,
      { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day: nonWinterDay, minutes: 720 },
      { room: 'island', includeWinterSolstice: true }
    );
    assert.equal(
      nonWinterLines.some(l => allSolsticeLines.has(l)),
      false,
      `${bear.id} must never emit winter solstice line outside winter (day=${String(nonWinterDay)})`
    );
  }
}

// In winter (days 22..28 & 50..56), all 5 bears can reach both lines in residentDialogue general rotation
for (const bear of residents) {
  const pickedSet = new Set();
  const dialogueSet = new Set();
  let includedCount = 0;
  let omittedCount = 0;
  for (let day = 22; day <= 28; day++) {
    for (const minutes of [600, 720, 900, 1080]) {
      const st = { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day, minutes };
      const picked = pickWinterSolsticeLine(bear, st);
      assert.ok(WINTER_SOLSTICE_DIALOGUES[bear.id].includes(picked), `${bear.id} winter day ${day} must pick valid solstice line`);
      pickedSet.add(picked);

      const lines = residentDialogue(bear, st, { room: 'island' });
      const hits = lines.filter(l => WINTER_SOLSTICE_DIALOGUES[bear.id].includes(l));
      if (hits.length > 0) {
        includedCount++;
        for (const h of hits) dialogueSet.add(h);
      } else {
        omittedCount++;
      }
    }
  }
  assert.equal(pickedSet.size, 2, `${bear.id} pickWinterSolsticeLine must rotate through both lines in winter`);
  assert.equal(dialogueSet.size, 2, `${bear.id} residentDialogue must reach both winter solstice lines in winter`);
  assert.ok(includedCount > 0 && omittedCount > 0, `${bear.id} winter solstice lines should rotate naturally in daily chitchat`);

  const suppressed = residentDialogue(
    bear,
    { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather: 'sunny', day: 22, minutes: 720 },
    { room: 'island', includeWinterSolstice: false }
  );
  assert.equal(suppressed.some(l => WINTER_SOLSTICE_DIALOGUES[bear.id].includes(l)), false, 'includeWinterSolstice: false suppresses solstice line');
}

// Second winter cycle (day 50) also activates winter solstice lines
assert.ok(WINTER_SOLSTICE_DIALOGUES['bear-02'].includes(pickWinterSolsticeLine('bear-02', { day: 50, minutes: 720 })));

// Special contexts in winter are not crowded by unforced solstice lines, and [0] priority is preserved when forced
const winterStargazeProbe = residentDialogue(
  seasonChatBear,
  { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 22, minutes: 1260 },
  { room: 'beach' }
);
assert.equal(winterStargazeProbe.some(l => allSolsticeLines.has(l)), false, 'Stargazing context must not be crowded by unforced solstice line');

const winterMayorPang = residentDialogue(
  pangpang,
  { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 22, minutes: 720 },
  { room: 'island', includeWinterSolstice: true }
);
assert.match(winterMayorPang[0], /第一屆小熊島市長胖胖/, 'Default mayor [0] priority preserved with winter solstice line');
assert.ok(winterMayorPang.some(l => WINTER_SOLSTICE_DIALOGUES['bear-02'].includes(l)));

const winterElectedMayor = residentDialogue(
  xiaotao,
  {
    ...freshSave(),
    player: 'bear-04',
    weather: 'sunny',
    day: 23,
    minutes: 720,
    election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', winnerVotes: 4, winnerRate: 67, avgSupport: 65, mayorPolicies: ['cafe'], standings: [] }
  },
  { room: 'island', includeWinterSolstice: true }
);
assert.match(winterElectedMayor[0], /第 2 屆小熊島長 小濤/, 'Elected mayor [0] priority preserved with winter solstice line');
assert.ok(winterElectedMayor.some(l => WINTER_SOLSTICE_DIALOGUES['bear-01'].includes(l)));

const winterElectionCampaign = residentDialogue(
  xiaotao,
  { ...freshSave(), player: 'bear-04', weather: 'cloudy', day: 22, minutes: 720, ongoingElectionDay: 1 },
  { room: 'island', includeWinterSolstice: true }
);
assert.match(winterElectionCampaign[0], /選戰第 1 天/, 'Ongoing election [0] priority preserved with winter solstice line');
assert.ok(winterElectionCampaign.some(l => WINTER_SOLSTICE_DIALOGUES['bear-01'].includes(l)));

const winterMorningDreamBear = residents.find(r => r.id === 'bear-03');
const winterMorningDreamState = { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 22, minutes: 420 };
const expectedWinterDream = pickMorningDreamLine('bear-03', winterMorningDreamState);
assert.ok(expectedWinterDream);
const winterMorningUnforced = residentDialogue(winterMorningDreamBear, winterMorningDreamState, { room: 'island' });
assert.equal(winterMorningUnforced[0], expectedWinterDream, 'Morning dream [0] priority preserved in winter');
assert.equal(winterMorningUnforced.some(l => allSolsticeLines.has(l)), false, 'Morning dream context not crowded by unforced solstice line');
const winterMorningForced = residentDialogue(winterMorningDreamBear, winterMorningDreamState, { room: 'island', includeWinterSolstice: true });
assert.equal(winterMorningForced[0], expectedWinterDream, 'Morning dream [0] priority preserved even with includeWinterSolstice: true');
assert.ok(winterMorningForced.some(l => WINTER_SOLSTICE_DIALOGUES['bear-03'].includes(l)));

// Prototype-pollution & malformed winterSolsticeDialogues override safety
for (const badId of [null, undefined, '', 'bear-99', '__proto__', 'constructor']) {
  assert.equal(pickWinterSolsticeLine(badId, { day: 22, minutes: 720 }), null);
  assert.equal(shouldIncludeWinterSolsticeLine(badId, { day: 22, minutes: 720 }), false);
}
for (const brokenData of [null, undefined, [], {}, { 'bear-01': [] }, { 'bear-01': ['', '   ', null, 123] }]) {
  assert.doesNotThrow(() => {
    assert.equal(pickWinterSolsticeLine('bear-01', { day: 22, minutes: 720 }, { winterSolsticeDialogues: brokenData }), null);
  });
}

// Island visible decorations (#134): silent when locked, 5-bear personality comments when unlocked, [0] priority preserved
const emptyDecorState = { ...freshSave(), day: 2, minutes: 720, player: 'bear-01' };
assert.equal(pickIslandDecorLine('bear-01', emptyDecorState, { includeIslandDecor: true }), null, 'no decor comment when 0 milestones unlocked');
assert.equal(shouldIncludeIslandDecorLine('bear-01', emptyDecorState), false);

const unlockedDecorState = {
  ...freshSave(),
  day: 2,
  minutes: 720,
  player: 'bear-01',
  dailyWishRecord: { totalCompleted: 3, completedDays: [1, 2] },
  treasures: ['pine-cone', 'sea-glass', 'clover-bookmark']
};
for (const bear of residents) {
  const pool = ISLAND_DECOR_DIALOGUES[bear.id];
  assert.ok(pool?.flower && pool?.lantern && pool?.bench, `${bear.id} defines flower/lantern/bench decor comments`);
  const picked = pickIslandDecorLine(bear.id, unlockedDecorState, { includeIslandDecor: true });
  assert.ok(typeof picked === 'string' && picked.length > 0, `${bear.id} picks valid decor line`);
}
assert.match(ISLAND_DECOR_DIALOGUES['bear-03'].flower, /色|光|水彩|浪漫/);
assert.match(ISLAND_DECOR_DIALOGUES['bear-05'].flower, /超級/);
assert.match(ISLAND_DECOR_DIALOGUES['bear-02'].flower, /慢慢/);
assert.match(ISLAND_DECOR_DIALOGUES['bear-04'].flower, /……/);

const mayorWithDecor = residentDialogue(pangpang, unlockedDecorState, { room: 'island', includeIslandDecor: true });
assert.match(mayorWithDecor[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved with island decor line');
assert.ok(mayorWithDecor.some(l => Object.values(ISLAND_DECOR_DIALOGUES['bear-02']).includes(l)));

const electionWithDecor = residentDialogue(xiaotao, { ...unlockedDecorState, ongoingElectionDay: 1 }, { room: 'island', includeIslandDecor: true });
assert.match(electionWithDecor[0], /選戰第 1 天/, 'Ongoing election [0] priority preserved with island decor line');
assert.ok(electionWithDecor.some(l => Object.values(ISLAND_DECOR_DIALOGUES['bear-01']).includes(l)));

// Interactive back-and-forth dialogue (#135): 3-5 turn alternating bear encounters + 2-3 player reply choices + [0] priority
assert.equal(Object.keys(PLAYER_DIALOGUE_CHOICES).length, 5);
for (const bear of residents) {
  for (const [topic, st] of [
    ['general', { ...freshSave(), weather: 'sunny', minutes: 720, ongoingElectionDay: 0 }],
    ['rain', { ...freshSave(), weather: 'rain', minutes: 720, ongoingElectionDay: 0 }],
    ['night', { ...freshSave(), weather: 'sunny', minutes: 1200, ongoingElectionDay: 0 }],
    ['election', { ...freshSave(), weather: 'sunny', minutes: 720, ongoingElectionDay: 2 }]
  ]) {
    const picked = pickPlayerDialogueChoices(bear.id, st);
    assert.ok(picked && picked.topic === topic, `${bear.id} resolves ${topic} choices`);
    assert.ok(picked.choices.length >= 2 && picked.choices.length <= 3, `${bear.id} ${topic} must have 2-3 choices`);
    for (const ch of picked.choices) {
      assert.ok(typeof ch.label === 'string' && ch.label.trim().length > 0 && ch.label.length <= 18, `short choice label for ${bear.id}`);
      assert.ok(typeof ch.reply === 'string' && ch.reply.trim().length > 0, `valid reply for ${bear.id} ${ch.id}`);
    }
  }
}
for (const badId of [null, undefined, '', 'bear-99', '__proto__']) {
  assert.equal(pickPlayerDialogueChoices(badId, freshSave()), null);
}

// Verify Mayor [0] & Election [0] priority remain untouched when player dialogue choices exist
const mayorWithChoicesLines = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', minutes: 720 });
assert.match(mayorWithChoicesLines[0], /第一屆小熊島市長胖胖/);
assert.ok(pickPlayerDialogueChoices('bear-02', { ...freshSave(), player: 'bear-01', minutes: 720 })?.choices.length === 3);

const electionWithChoicesState = { ...freshSave(), player: 'bear-01', minutes: 720, ongoingElectionDay: 3 };
const electionWithChoicesLines = residentDialogue(xiaotao, electionWithChoicesState);
assert.match(electionWithChoicesLines[0], /明天就要正式投票了/);
assert.equal(pickPlayerDialogueChoices('bear-01', electionWithChoicesState)?.topic, 'election');

// Harbor daily visitor (#139): deterministic schedule, 3-visitor rotation, once-per-day gift dialogue, 5-bear reactions, and [0] priority
const harborVisitorsData = JSON.parse(fs.readFileSync(new URL('../assets/characters/harbor-visitors.json', import.meta.url), 'utf8'));
setHarborVisitors(harborVisitorsData);

for (const offDay of [1, 3, 4, 6, 7, 9, 10]) {
  assert.equal(harborVisitorForDay(offDay), null, `day ${offDay} must not spawn a harbor visitor`);
}
const vDay2 = harborVisitorForDay(2);
const vDay5 = harborVisitorForDay(5);
const vDay8 = harborVisitorForDay(8);
const vDay11 = harborVisitorForDay(11);
assert.ok(vDay2 && vDay5 && vDay8 && vDay11);
assert.deepEqual([vDay2.id, vDay5.id, vDay8.id], ['otter-lulu', 'puffin-lanlan', 'hedgehog-lizi'], 'visit days rotate deterministically across 3 visitors');
assert.equal(vDay11.id, vDay2.id, '4th visit cycles back to first visitor');
assert.deepEqual(harborVisitorForDay(2), vDay2, 'same day always produces identical harbor visitor');

for (const v of [vDay2, vDay5, vDay8]) {
  assert.ok(treatById(v.giftTreatId), `${v.id} giftTreatId (${v.giftTreatId}) must exist in SHOP_TREATS`);
  const firstTalk = harborVisitorDialogue(v, false);
  const repeatTalk = harborVisitorDialogue(v, true);
  assert.ok(firstTalk.length >= 2 && firstTalk.length <= 3 && firstTalk.every(l => l.trim().length > 0));
  assert.equal(repeatTalk.length, 1);
  assert.ok(repeatTalk[0] !== firstTalk[0], 'repeat dialogue after claiming gift switches to chat-only line');

  const visitState = { ...freshSave(), player: 'bear-01', day: v.day, minutes: 720, weather: 'sunny' };
  for (const bear of residents) {
    const comment = pickHarborVisitorResidentLine(bear.id, visitState, { includeHarborVisitor: true });
    assert.ok(typeof comment === 'string' && comment.includes(v.name), `${bear.id} mentions visitor ${v.name}`);
  }
}

const mayorVisitorLines = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', day: 2, minutes: 720 }, { room: 'island', includeHarborVisitor: true });
assert.match(mayorVisitorLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved on harbor visit day');
assert.ok(mayorVisitorLines.some(l => l.includes('露露')), 'Mayor still appends harbor visitor comment after greeting');

const electionVisitorLines = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-02', day: 2, minutes: 720, ongoingElectionDay: 1 }, { room: 'island', includeHarborVisitor: true });
assert.match(electionVisitorLines[0], /選戰第 1 天/, 'Election [0] priority preserved on harbor visit day');

// Resident relationship events phase 1 (#142): misunderstanding -> warm reconciliation, deterministic cadence, fallback safety, & [0] priority
const relEventsMap = interactions.relationshipEvents ?? {};
const relPairKeys = Object.keys(relEventsMap);
assert.ok(relPairKeys.length >= 4, 'relationshipEvents must configure at least 4 distinct bear pairs');

const allRelLinesText = [];
for (const key of relPairKeys) {
  const [idA, idB] = key.split(':');
  assert.ok(residentPairKey(idA, idB) === key, `Invalid pair key ${key} in relationshipEvents`);
  const list = relEventsMap[key];
  assert.ok(Array.isArray(list) && list.length >= 1, `Missing events for ${key}`);
  for (const ev of list) {
    assert.ok(typeof ev.id === 'string' && ev.id.trim().length > 0, `Missing id in ${key}`);
    assert.ok(Array.isArray(ev.lines) && ev.lines.length >= 4 && ev.lines.length <= 6, `${key}/${ev.id} must have 4-6 alternating lines`);
    for (let k = 0; k < ev.lines.length; k++) {
      const turn = ev.lines[k];
      assert.ok(turn.speaker === idA || turn.speaker === idB, `Invalid speaker ${turn.speaker} in ${key}/${ev.id}`);
      assert.ok(typeof turn.text === 'string' && turn.text.trim().length > 0);
      assert.equal(/扣分|好感|懲罰|罰款|冷戰/.test(turn.text), false, `${key}/${ev.id} must stay warm and non-punitive`);
      if (k > 0) assert.notEqual(turn.speaker, ev.lines[k - 1].speaker, `${key}/${ev.id} turns must alternate`);
      allRelLinesText.push(turn.text);
    }
    const speakers = new Set(ev.lines.map(l => l.speaker));
    assert.equal(speakers.size, 2, `${key}/${ev.id} must include both bears`);
    const closingText = ev.lines.slice(-2).map(l => l.text).join(' ');
    assert.match(closingText, /沒關係|謝謝|和好|一起|更好吃|對不起|暖|更溫柔|最好/, `${key}/${ev.id} must end with clear reconciliation`);
  }
}

// Personality & catchphrase fidelity across relationship events
const joinedRelText = allRelLinesText.join('\n');
assert.match(joinedRelText, /好我會在思考看看/);
assert.match(joinedRelText, /慢慢來就好/);
assert.match(joinedRelText, /今年的楓葉緩緩的飄落……/);
assert.match(joinedRelText, /……嗯，我聽見了。/);
assert.match(joinedRelText, /哇！.*超級/);

// Deterministic day + pair rotation (not every day, not every encounter bucket; same day + same pair is consistent)
for (const key of relPairKeys) {
  const [idA, idB] = key.split(':');
  // Days 1 & 2 are non-event days
  assert.equal(isRelationshipEventDay(idA, idB, 1), false, `${key} day 1 must not trigger relationship event`);
  assert.equal(isRelationshipEventDay(idA, idB, 2), false, `${key} day 2 must not trigger relationship event`);

  const eventDays = [];
  const offDays = [];
  for (let d = 3; d <= 10; d++) {
    const evA = relationshipEventForDay(idA, idB, d);
    const evB = relationshipEventForDay(idB, idA, d);
    assert.deepEqual(evA, evB, `${key} relationshipEventForDay must be symmetric on day ${d}`);
    if (evA) eventDays.push(d);
    else offDays.push(d);
  }
  assert.equal(eventDays.length, 2, `${key} should trigger on 2 out of 8 days (every 4 days)`);
  assert.equal(offDays.length, 6, `${key} should not trigger on non-event days`);

  const evDay = eventDays[0];
  const offDay = offDays[0];
  assert.equal(pickRelationshipEvent(idA, idB, { day: offDay, minutes: 720 }), null, `${key} must not pick relationship event on non-event day ${offDay}`);
  assert.notEqual(pickEncounterDialogue(idA, idB, { ...freshSave(), day: offDay, minutes: 720 }).exchangeSource, 'relationship');

  let sawRelEncounter = false;
  let sawRegularEncounter = false;
  for (let b = 0; b < 6; b++) {
    const minutes = 540 + b * DEFAULT_ENCOUNTER_COOLDOWN_MINUTES;
    const enc = pickEncounterDialogue(idA, idB, { ...freshSave(), weather: 'sunny', day: evDay, minutes }, interactions, { room: 'island' });
    const encSym = pickEncounterDialogue(idB, idA, { ...freshSave(), weather: 'sunny', day: evDay, minutes }, interactions, { room: 'island' });
    assert.deepEqual(enc, encSym, `${key} encounter selection must be deterministic & symmetric`);
    if (enc.exchangeSource === 'relationship') {
      sawRelEncounter = true;
      assert.equal(enc.relationshipEventId, relationshipEventForDay(idA, idB, evDay).id);
      assert.ok(enc.lines.length >= 4 && enc.lines.length <= 6);
    } else {
      sawRegularEncounter = true;
    }
  }
  assert.equal(sawRelEncounter, true, `${key} must trigger relationship event on event day ${evDay}`);
  assert.equal(sawRegularEncounter, true, `${key} must also allow regular chitchat on event day (not every encounter)`);
}

// evaluateResidentEncounter surfaces relationship event when pair meets on active bucket & respects mayor guard & [0] priority
const pangZionEventDay = [3, 4, 5, 6].find(d => isRelationshipEventDay('bear-02', 'bear-05', d));
assert.ok(pangZionEventDay, 'bear-02:bear-05 must have an event day in days 3..6');
let activeRelBucketMinutes = null;
for (let b = 0; b < 4; b++) {
  const m = 1020 + b * DEFAULT_ENCOUNTER_COOLDOWN_MINUTES; // evening after 17:00 mayor office hours
  if (pickRelationshipEvent('bear-02', 'bear-05', { day: pangZionEventDay, minutes: m })) {
    activeRelBucketMinutes = m;
    break;
  }
}
assert.ok(activeRelBucketMinutes !== null);
const relEvalState = { ...freshSave(), player: 'bear-01', weather: 'sunny', day: pangZionEventDay, minutes: activeRelBucketMinutes };
const relEvaluated = evaluateResidentEncounter(
  [
    { bearId: 'bear-05', room: 'island', x: 430, y: 310 },
    { bearId: 'bear-02', room: 'island', x: 445, y: 315 }
  ],
  relEvalState,
  { currentRoom: 'island' }
);
assert.ok(relEvaluated && relEvaluated.exchangeSource === 'relationship' && relEvaluated.relationshipEventId === 'missed-stroll-time');
assert.equal(
  evaluateResidentEncounter(
    [
      { bearId: 'bear-05', room: 'hall-3f', x: 430, y: 180 },
      { bearId: 'bear-02', room: 'hall-3f', x: 445, y: 180 }
    ],
    { ...relEvalState, minutes: 600 },
    { currentRoom: 'hall-3f' }
  ),
  null,
  'Mayor office hours guard must still block relationship encounter during duty'
);

// residentDialogue(...)[0] mayor / election / morning dream priority remains untouched on relationship event days
const relMayorDialogue = residentDialogue(pangpang, { ...relEvalState, minutes: 720 }, { room: 'island' });
assert.match(relMayorDialogue[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority unaffected on relationship event day');
const relElectionDialogue = residentDialogue(xiaotao, { ...relEvalState, ongoingElectionDay: 1 }, { room: 'island' });
assert.match(relElectionDialogue[0], /選戰第 1 天/, 'Election [0] priority unaffected on relationship event day');
const relMorningState = { ...freshSave(), player: 'bear-01', weather: 'sunny', day: pangZionEventDay, minutes: 420 };
const relDreamExpected = pickMorningDreamLine('bear-03', relMorningState);
assert.equal(residentDialogue(residents.find(r => r.id === 'bear-03'), relMorningState, { room: 'island' })[0], relDreamExpected, 'Morning dream [0] priority unaffected on relationship event day');

// Invalid inputs & malformed relationshipEvents override fall back safely without throwing
for (const badPair of [['bear-01', 'bear-01'], ['__proto__', 'bear-01'], ['bear-99', 'bear-02'], [null, 'bear-01']]) {
  assert.equal(relationshipEventForDay(badPair[0], badPair[1], 4), null);
  assert.equal(isRelationshipEventDay(badPair[0], badPair[1], 4), false);
  assert.equal(pickRelationshipEvent(badPair[0], badPair[1], { day: 4, minutes: 720 }), null);
}
for (const badDay of [0, -2, 1.5, NaN, null, undefined, '4']) {
  assert.equal(relationshipEventForDay('bear-02', 'bear-05', badDay), null);
}
for (const brokenRel of [
  { ...interactions, relationshipEvents: null },
  { ...interactions, relationshipEvents: [] },
  {
    ...interactions,
    relationshipEvents: {
      'bear-02:bear-05': [
        null,
        { id: 'too-short', lines: [{ speaker: 'bear-02', text: 'a' }, { speaker: 'bear-05', text: 'b' }] },
        { id: 'non-alt', lines: [{ speaker: 'bear-02', text: 'a' }, { speaker: 'bear-02', text: 'b' }, { speaker: 'bear-05', text: 'c' }, { speaker: 'bear-02', text: 'd' }] },
        { id: 'bad-speaker', lines: [{ speaker: 'bear-01', text: 'a' }, { speaker: 'bear-05', text: 'b' }, { speaker: 'bear-02', text: 'c' }, { speaker: 'bear-05', text: 'd' }] }
      ]
    }
  }
]) {
  assert.doesNotThrow(() => {
    assert.equal(relationshipEventForDay('bear-02', 'bear-05', pangZionEventDay, brokenRel), null);
    const enc = pickEncounterDialogue('bear-02', 'bear-05', relEvalState, brokenRel, { room: 'island' });
    assert.ok(enc && enc.lines.length >= 3 && enc.exchangeSource !== 'relationship');
  });
}

// Daily rare surprises (#144): deterministic rotation, weather/time conditions, max 1 per day lock, 5-bear lines & [0] priority
const dailySurprisesData = JSON.parse(fs.readFileSync(new URL('../assets/scenery/daily-surprises.json', import.meta.url), 'utf8'));
setDailySurprises(dailySurprisesData);
assert.equal(getDailySurprises().length, 5);

// Sunny days 1..5 cover all 5 distinct surprises deterministically
const sunnyCycle = [1, 2, 3, 4, 5].map(d => dailySurpriseForDay(d, { weather: 'sunny', minutes: 600 }));
assert.equal(new Set(sunnyCycle.map(s => s.id)).size, 5, '5 consecutive sunny days rotate through all 5 surprises');
assert.deepEqual(dailySurpriseForDay(1, { weather: 'sunny', minutes: 600 }), sunnyCycle[0], 'same day+weather always yields identical surprise');

// Weather conditions enforced
for (let d = 1; d <= 10; d++) {
  const rainSurprise = dailySurpriseForDay(d, { weather: 'rain', minutes: 720 });
  assert.ok(rainSurprise && ['beach-bottle', 'lighthouse-ship'].includes(rainSurprise.id), `rain day ${d} never picks meteor/rainbow/butterflies`);
  const cloudySurprise = dailySurpriseForDay(d, { weather: 'cloudy', minutes: 720 });
  assert.ok(cloudySurprise && !['meteor-shower', 'plaza-rainbow'].includes(cloudySurprise.id), `cloudy day ${d} never picks sunny-only meteor or rainbow`);
}

// Rain -> sunny transition triggers plaza rainbow
const afterRain = dailySurpriseForDay(2, { weather: 'sunny', previousWeather: 'rain', minutes: 720 });
assert.equal(afterRain.id, 'plaza-rainbow', 'rain to sunny transition picks plaza-rainbow');
assert.equal(afterRain.activeNow, true);

// Time window gating: meteor-shower active only at night, rainbow/butterflies only daytime
assert.equal(dailySurpriseForDay(1, { weather: 'sunny', minutes: 720 }).activeNow, false, 'meteor-shower inactive at noon');
assert.equal(dailySurpriseForDay(1, { weather: 'sunny', minutes: 1200 }).activeNow, true, 'meteor-shower active at sunny night');
assert.equal(dailySurpriseForDay(3, { weather: 'sunny', minutes: 1320 }).activeNow, false, 'plaza-rainbow inactive at midnight');

// Max 1 main surprise per day: resolving rain surprise locks that day even if weather clears later
const sameDayState = { ...freshSave(), day: 2, weather: 'rain', minutes: 720 };
const morningSurprise = dailySurpriseForDay(2, sameDayState);
const recRes = recordDailySurprise(sameDayState, morningSurprise);
assert.equal(recRes.isNewToday, true);
assert.equal(recRes.isFirstCollection, true);
const clearedLater = dailySurpriseForDay(2, { ...sameDayState, weather: 'sunny', previousWeather: 'rain' });
assert.equal(clearedLater.id, morningSurprise.id, 'same day remains locked to already-experienced surprise (max 1 per day)');
assert.equal(clearedLater.resolved, true);

// 5-bear reactions & [0] priority preserved
for (const bear of residents) {
  for (const sp of getDailySurprises()) {
    assert.ok(typeof sp.bearComments[bear.id] === 'string' && sp.bearComments[bear.id].trim().length > 0, `${sp.id} defines comment for ${bear.id}`);
  }
  const line = pickDailySurpriseResidentLine(bear.id, { ...freshSave(), day: 1, weather: 'sunny' }, { includeDailySurprise: true });
  assert.ok(line.includes('流星'), `${bear.id} mentions meteor-shower on day 1 sunny`);
}
const mayorSurpriseLines = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', day: 1, weather: 'sunny', minutes: 720 }, { room: 'island', includeDailySurprise: true });
assert.match(mayorSurpriseLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved on daily surprise day');
assert.ok(mayorSurpriseLines.some(l => l.includes('流星')), 'Mayor includes surprise comment after greeting');
const electionSurpriseLines = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-02', day: 1, weather: 'sunny', minutes: 720, ongoingElectionDay: 1 }, { room: 'island', includeDailySurprise: true });
assert.match(electionSurpriseLines[0], /選戰第 1 天/, 'Election [0] priority preserved on daily surprise day');

// Hall collection showcase dialogue (#146): 5-bear personality comments & [0] priority preserved
assert.equal(Object.keys(HALL_GALLERY_DIALOGUES).length, 5);
const galleryProgressState = { ...freshSave(), player: 'bear-01', day: 2, treasures: ['pine-cone'], fishCaught: ['sea-bream'] };
for (const bear of residents) {
  const emptyLine = pickHallGalleryLine(bear.id, freshSave());
  const progressLine = pickHallGalleryLine(bear.id, galleryProgressState);
  assert.ok(emptyLine.trim().length > 0 && progressLine.trim().length > 0 && emptyLine !== progressLine);
}
assert.match(HALL_GALLERY_DIALOGUES['bear-02'].empty, /慢慢/);
assert.match(HALL_GALLERY_DIALOGUES['bear-03'].empty, /水彩|色彩/);
assert.match(HALL_GALLERY_DIALOGUES['bear-04'].empty, /……/);
assert.match(HALL_GALLERY_DIALOGUES['bear-05'].empty, /超級/);

const mayorGalleryLines = residentDialogue(pangpang, { ...galleryProgressState, minutes: 720 }, { room: 'hall', includeHallGallery: true });
assert.match(mayorGalleryLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved with hall gallery comment');
assert.ok(mayorGalleryLines.includes(HALL_GALLERY_DIALOGUES['bear-02'].progress));

const electionGalleryLines = residentDialogue(xiaotao, { ...galleryProgressState, player: 'bear-02', minutes: 720, ongoingElectionDay: 1 }, { room: 'hall', includeHallGallery: true });
assert.match(electionGalleryLines[0], /選戰第 1 天/, 'Election [0] priority preserved with hall gallery comment');

// Player habit memory phase 1 (#148): conservative thresholds, 3 habit categories, 5-bear voices, bad-data safety, & [0] priority
assert.equal(Object.keys(PLAYER_HABIT_DIALOGUES).length, 5);
for (const bear of residents) {
  const pool = PLAYER_HABIT_DIALOGUES[bear.id];
  assert.ok(pool && typeof pool.places === 'string' && typeof pool.outfit === 'string' && typeof pool.activity === 'string', `${bear.id} must define places, outfit, and activity habit lines`);
  for (const line of [pool.places, pool.outfit, pool.activity]) {
    assert.equal(/扣分|排名|輸贏|落後|快一點/.test(line), false, `${bear.id} habit line must stay warm and pressure-free`);
  }
}
assert.match(PLAYER_HABIT_DIALOGUES['bear-01'].places, /……|好我會在思考看看/);
assert.match(PLAYER_HABIT_DIALOGUES['bear-02'].places, /慢慢來就好/);
assert.match(PLAYER_HABIT_DIALOGUES['bear-03'].outfit, /陽光|水彩|色/);
assert.match(PLAYER_HABIT_DIALOGUES['bear-04'].places, /……/);
assert.match(PLAYER_HABIT_DIALOGUES['bear-05'].activity, /哇！|超級/);

// Empty & below-threshold saves must NOT trigger habit lines
const emptyHabits = derivePlayerHabits(freshSave());
assert.deepEqual(emptyHabits.signals, [], 'freshSave must produce 0 habit signals');
assert.equal(pickPlayerHabitLine('bear-01', freshSave()), null);
assert.equal(shouldIncludePlayerHabitLine('bear-01', freshSave(), { includePlayerHabit: true }), false);

const belowThresholdState = {
  ...freshSave(),
  day: 1,
  discovered: ['cafe', 'bakery', 'grocer', 'beach'], // 4 < 5
  wardrobe: ['straw-hat'], // 1 < 2 and day 1 < 3
  outfit: { hat: 'straw-hat', scarf: null },
  fishCaught: [FISH_CATALOG[0].id, FISH_CATALOG[1].id], // 2 < 3
  treasures: ['pine-cone', 'sea-glass', 'clover-bookmark'], // 3 < 4
  dailyWishRecord: { totalCompleted: 2, completedDays: [1] }, // 2 < 3
  marathonCount: 1, // 1 < 2
  postcards: { day: 1, sentToday: [], pending: [], totalSent: 2 } // 2 < 3
};
assert.deepEqual(derivePlayerHabits(belowThresholdState).signals, [], 'below-threshold progress must not guess habits');
assert.equal(pickPlayerHabitLine('bear-03', belowThresholdState), null);
const belowDialogue = residentDialogue(residents.find(r => r.id === 'bear-03'), belowThresholdState, { room: 'island', includePlayerHabit: true });
assert.equal(belowDialogue.some(l => l.includes('編織草帽') && l.includes('固定的溫暖筆觸')), false);

// Full 3-category habit state triggers cleanly and varies across bears on the same day
const fullHabitState = {
  ...freshSave(),
  player: 'bear-01',
  day: 4,
  minutes: 720,
  weather: 'sunny',
  discovered: ['cafe', 'bakery', 'grocer', 'beach', 'park'], // >= 5
  wardrobe: ['straw-hat', 'sakura-beret'], // >= 2
  outfit: { hat: 'straw-hat', scarf: null },
  fishCaught: [FISH_CATALOG[0].id, FISH_CATALOG[1].id, FISH_CATALOG[2].id], // >= 3
  treasures: ['pine-cone', 'sea-glass', 'clover-bookmark', 'drift-bottle'],
  dailyWishRecord: { totalCompleted: 3, completedDays: [1, 2, 3] },
  marathonCount: 2,
  postcards: { day: 4, sentToday: [], pending: [], totalSent: 3 }
};
const derivedFull = derivePlayerHabits(fullHabitState, { room: 'cafe' });
assert.deepEqual(derivedFull.signals.map(s => s.category), ['places', 'outfit', 'activity']);
assert.equal(derivedFull.signals[0].placeId, 'cafe');
assert.equal(derivedFull.signals[0].placeName, '海濱咖啡廳');
assert.equal(derivedFull.signals[1].itemName, '編織草帽');

const sameDayHabitLines = new Set();
const sameDayCategories = new Set();
for (const bear of residents) {
  const picked = pickPlayerHabitLine(bear, fullHabitState, { room: 'cafe' });
  assert.ok(typeof picked === 'string' && picked.trim().length > 0, `${bear.id} picks habit line`);
  sameDayHabitLines.add(picked);
  const bearNum = Number(bear.id.split('-')[1]);
  sameDayCategories.add(derivedFull.signals[(fullHabitState.day + bearNum) % derivedFull.signals.length].category);
}
assert.equal(sameDayHabitLines.size, 5, 'All 5 bears produce distinct habit lines on the same day');
assert.equal(sameDayCategories.size, 3, 'Same day rotates across all 3 habit categories across the 5 bears');

// Intermittent natural appearance in residentDialogue (not spamming every time bucket) & suppressible
let sawHabitInChat = false;
let sawNoHabitInChat = false;
for (let d = 4; d <= 8; d++) {
  for (const min of [600, 720, 900, 1080]) {
    const st = { ...fullHabitState, day: d, minutes: min, outfitCommentedToday: { day: d, bears: ['bear-03'] } };
    const expected = pickPlayerHabitLine('bear-03', st, { room: 'cafe' });
    const dia = residentDialogue(residents.find(r => r.id === 'bear-03'), st, { room: 'cafe' });
    if (dia.includes(expected)) sawHabitInChat = true;
    else sawNoHabitInChat = true;
  }
}
assert.equal(sawHabitInChat, true, 'Habit line appears naturally in general chitchat');
assert.equal(sawNoHabitInChat, true, 'Habit line does not spam every time bucket');

const suppressedHabitDia = residentDialogue(
  residents.find(r => r.id === 'bear-03'),
  fullHabitState,
  { room: 'cafe', includePlayerHabit: false }
);
assert.equal(suppressedHabitDia.includes(pickPlayerHabitLine('bear-03', fullHabitState, { room: 'cafe' })), false);

// Mayor / election / morning dream [0] priority remains intact when habit line is included
const mayorHabitLines = residentDialogue(pangpang, fullHabitState, { room: 'cafe', includePlayerHabit: true });
assert.match(mayorHabitLines[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved with habit line');
assert.ok(mayorHabitLines.includes(pickPlayerHabitLine('bear-02', fullHabitState, { room: 'cafe' })));

const electionHabitLines = residentDialogue(xiaotao, { ...fullHabitState, player: 'bear-02', ongoingElectionDay: 2 }, { room: 'cafe', includePlayerHabit: true });
assert.match(electionHabitLines[0], /候選人的政見差異/, 'Election [0] priority preserved with habit line');
assert.ok(electionHabitLines.includes(pickPlayerHabitLine('bear-01', fullHabitState, { room: 'cafe' })));

const morningHabitState = { ...fullHabitState, minutes: 420 };
const morningDreamHabitBear = residents.find(r => r.id === 'bear-03');
const expectedDreamHabit = pickMorningDreamLine('bear-03', morningHabitState);
const morningHabitDia = residentDialogue(morningDreamHabitBear, morningHabitState, { room: 'island', includePlayerHabit: true });
assert.equal(morningHabitDia[0], expectedDreamHabit, 'Morning dream [0] priority preserved with habit line');

// Bad/malformed inputs & prototype pollution safety
for (const badId of [null, undefined, '', 'bear-99', '__proto__', 'constructor']) {
  assert.equal(pickPlayerHabitLine(badId, fullHabitState), null);
  assert.equal(shouldIncludePlayerHabitLine(badId, fullHabitState), false);
}
for (const brokenState of [
  null,
  undefined,
  [],
  { discovered: ['__proto__', 'unknown-room', 123], wardrobe: null, outfit: { hat: '__proto__' }, fishCaught: 'bad', treasures: {}, marathonCount: -5, dailyWishRecord: null, postcards: 'oops' }
]) {
  assert.doesNotThrow(() => {
    const res = derivePlayerHabits(brokenState);
    assert.deepEqual(res.signals, []);
    assert.equal(pickPlayerHabitLine('bear-01', brokenState), null);
  });
}

// Player-invited companion stroll (#150): eligibility, max-1 limit, destination selection, end reasons, 5-bear lines & [0] priority
{
  assert.equal(DEFAULT_PLAYER_STROLL_MAX_SECONDS, 45);
  assert.equal(Object.keys(PLAYER_STROLL_DIALOGUES).length, 5);
  const baseSt = { ...freshSave(), player: 'bear-01', weather: 'sunny', day: 2, minutes: 720 };

  // Eligible outdoors for another bear (mayor bear-02 after office hours, or non-mayor anytime daytime)
  assert.equal(canInviteResidentStroll('bear-02', { ...baseSt, minutes: 1050 }, { room: 'island' }).ok, true);
  assert.equal(canInviteResidentStroll('bear-03', baseSt, { room: 'island' }).ok, true);
  assert.equal(canInviteResidentStroll('bear-03', baseSt, { room: 'park' }).ok, true);
  assert.equal(canInviteResidentStroll('bear-05', baseSt, { room: 'beach' }).ok, true);

  // Blocked indoors, rain, night sleep, mayor duty, self, busy, or when another bear is already strolling (max 1)
  assert.equal(canInviteResidentStroll('bear-02', baseSt, { room: 'cafe' }).ok, false);
  assert.equal(canInviteResidentStroll('bear-02', { ...baseSt, weather: 'rain' }, { room: 'island' }).ok, false);
  assert.equal(canInviteResidentStroll('bear-02', { ...baseSt, minutes: 1260 }, { room: 'island' }).ok, false);
  assert.equal(canInviteResidentStroll('bear-02', { ...baseSt, minutes: 600 }, { room: 'island' }).ok, false, 'mayor duty blocks bear-02');
  assert.equal(canInviteResidentStroll('bear-01', baseSt, { room: 'island' }).ok, false, 'cannot invite player bear');
  assert.equal(canInviteResidentStroll('bear-03', baseSt, { room: 'island', isSeated: true }).ok, false);
  assert.equal(
    canInviteResidentStroll('bear-03', baseSt, { room: 'island', activePlayerStroll: { bearId: 'bear-05' } }).ok,
    false,
    'at most one companion bear at a time'
  );
  assert.equal(
    canInviteResidentStroll('bear-05', baseSt, { room: 'island', activePlayerStroll: { bearId: 'bear-05' } }).ok,
    true
  );

  // Destination choices (2-3 nearby landmarks) & invalid input safety
  const islandChoices = pickPlayerStrollLandmarks('island', { x: 453, y: 365 });
  assert.ok(islandChoices.length >= 2 && islandChoices.length <= 3);
  assert.ok(pickPlayerStrollLandmarks('park', { x: 443, y: 267 }).length >= 2);
  assert.ok(pickPlayerStrollLandmarks('beach', { x: 448, y: 88 }).length >= 2);
  assert.deepEqual(pickPlayerStrollLandmarks('cafe', { x: 100, y: 100 }), []);
  assert.deepEqual(pickPlayerStrollLandmarks(null, null), []);

  // End status evaluation: arrive / timeout / leave / schedule / active
  const stroll = {
    bearId: 'bear-03',
    room: 'island',
    landmark: PLAYER_STROLL_LANDMARKS.island[1],
    elapsed: 5,
    maxDuration: 45
  };
  assert.deepEqual(evaluatePlayerStrollStatus(stroll, baseSt, { room: 'island', playerPos: { x: 453, y: 365 }, followerPos: { x: 465, y: 365 } }), { active: true, reason: null });
  assert.deepEqual(evaluatePlayerStrollStatus(stroll, baseSt, { room: 'island', playerPos: stroll.landmark.point, followerPos: stroll.landmark.point }), { active: false, reason: 'arrive' });
  assert.deepEqual(evaluatePlayerStrollStatus({ ...stroll, elapsed: 45 }, baseSt, { room: 'island' }), { active: false, reason: 'timeout' });
  assert.deepEqual(evaluatePlayerStrollStatus(stroll, baseSt, { room: 'cafe' }), { active: false, reason: 'leave' });
  assert.deepEqual(evaluatePlayerStrollStatus(stroll, { ...baseSt, minutes: 1205 }, { room: 'island' }), { active: false, reason: 'schedule' });
  assert.deepEqual(evaluatePlayerStrollStatus({ ...stroll, bearId: 'bear-02' }, { ...baseSt, minutes: 600 }, { room: 'island' }), { active: false, reason: 'schedule' });
  assert.deepEqual(evaluatePlayerStrollStatus(null, baseSt, {}), { active: false, reason: 'invalid' });

  // All 5 bears have distinct personality accept/arrive/end/decline lines
  for (const bear of residents) {
    for (const kind of ['accept', 'arrive', 'end', 'decline']) {
      const line = pickPlayerStrollLine(bear.id, kind, '中央廣場噴泉');
      assert.ok(typeof line === 'string' && line.trim().length > 0, `${bear.id} stroll ${kind} line exists`);
    }
  }
  assert.match(pickPlayerStrollLine('bear-01', 'accept', '南岸碼頭棧道'), /思考|看看/);
  assert.match(pickPlayerStrollLine('bear-02', 'accept', '南岸碼頭棧道'), /慢慢/);
  assert.match(pickPlayerStrollLine('bear-03', 'accept', '南岸碼頭棧道'), /光線|色彩|水彩/);
  assert.match(pickPlayerStrollLine('bear-04', 'accept', '南岸碼頭棧道'), /……/);
  assert.match(pickPlayerStrollLine('bear-05', 'accept', '南岸碼頭棧道'), /超級|哇/);

  // [0] priority untouched even when stroll is invite-eligible
  const mayorLines = residentDialogue(pangpang, { ...baseSt, minutes: 1050 }, { room: 'island' });
  assert.match(mayorLines[0], /第一屆小熊島市長胖胖/);
  const electionLines = residentDialogue(xiaotao, { ...baseSt, player: 'bear-02', ongoingElectionDay: 1 }, { room: 'island' });
  assert.match(electionLines[0], /選戰第 1 天/);
}

// Fishing feel & timing state machine (#152): waiting -> approaching -> nibble -> bite -> caught/miss, generous window, zero penalty
{
  assert.equal(FISHING_TIMING_DEFAULTS.biteWindow, 2.4, 'generous 2.4s bite window');
  const seedA = createFishingSession({ seed: 42 });
  const seedB = createFishingSession({ seed: 42 });
  assert.deepEqual(seedA, seedB, 'seed produces deterministic fishing session timings');

  const s = createFishingSession({
    waitingDuration: 0.6,
    approachDuration: 1.6,
    nibbleDuration: 0.85,
    biteWindow: 2.4
  });
  assert.equal(s.phase, 'waiting');

  let t = advanceFishingSession(s, 0.3);
  assert.equal(t.phase, 'waiting');
  assert.equal(t.event, null);

  t = advanceFishingSession(s, 0.35); // total 0.65 -> approaching (0.05/1.6)
  assert.equal(t.phase, 'approaching');
  assert.equal(t.event, 'approaching');
  assert.ok(t.approachProgress > 0 && t.approachProgress < 1);

  t = advanceFishingSession(s, 0.8); // midpoint of approaching
  assert.equal(t.phase, 'approaching');
  assert.ok(t.approachProgress > 0.5 && t.approachProgress < 1);

  t = advanceFishingSession(s, 0.8); // past approachDuration 1.6 -> nibble
  assert.equal(t.phase, 'nibble');
  assert.equal(t.event, 'nibble');
  assert.equal(t.approachProgress, 1);

  t = advanceFishingSession(s, 0.9); // past nibbleDuration 0.85 -> bite
  assert.equal(t.phase, 'bite');
  assert.equal(t.event, 'bite');
  assert.ok(t.biteRemainingRatio > 0.9);

  // Advance close to the end of generous 2.4s window and reel -> caught
  t = advanceFishingSession(s, 2.1);
  assert.equal(t.phase, 'bite');
  const reelWin = evaluateFishingReel(s);
  assert.equal(reelWin.outcome, 'caught');
  assert.equal(s.phase, 'caught');

  // Timeout past 2.4s -> gentle miss, zero penalty, can immediately recast
  const missSession = createFishingSession({ waitingDuration: 0.5, approachDuration: 1.5, nibbleDuration: 0.8, biteWindow: 2.4 });
  advanceFishingSession(missSession, 2.9); // into bite
  assert.equal(missSession.phase, 'bite');
  const over = advanceFishingSession(missSession, 2.45);
  assert.equal(over.phase, 'miss');
  assert.equal(over.event, 'miss');
  assert.equal(missSession.missReason, 'timeout');
  const afterTimeout = evaluateFishingReel(missSession);
  assert.equal(afterTimeout.outcome, 'miss');
  assert.equal(afterTimeout.reason, 'timeout');

  // Early reel during approaching / nibble -> gentle miss & immediate recast ok
  const earlySession = createFishingSession({ waitingDuration: 0.5, approachDuration: 1.5, nibbleDuration: 0.8, biteWindow: 2.4 });
  advanceFishingSession(earlySession, 1.0); // approaching
  const earlyRes = evaluateFishingReel(earlySession);
  assert.equal(earlyRes.outcome, 'miss');
  assert.equal(earlyRes.reason, 'early');
  assert.ok(earlyRes.message.includes('！'));
  const recast = createFishingSession({ seed: 43 });
  assert.equal(recast.phase, 'waiting');

  // Invalid inputs safe fallback
  assert.equal(advanceFishingSession(null, 1).phase, 'miss');
  assert.equal(evaluateFishingReel(null).outcome, 'miss');
}

// Gathering feedback (#154): start -> float -> fade -> done, first/repeat prompts, anti-spam throttle, safe fallbacks
{
  assert.equal(GATHER_FEEDBACK_DEFAULTS.totalDuration, 1.0);
  const firstPrompt = buildGatherPrompt(TREASURES[0], { isFirstTime: true });
  const repeatPrompt = buildGatherPrompt(TREASURES[0], { isFirstTime: false });
  assert.match(firstPrompt, /第一次撿到/);
  assert.ok(!repeatPrompt.includes('第一次撿到') && repeatPrompt.includes(TREASURES[0].name));
  assert.match(buildGatherPrompt(null), /島上小物/);

  const fb = createGatherFeedback(BEACH_SHELLS[0], { category: 'shell', point: [200, 180], isFirstTime: false });
  assert.equal(fb.phase, 'start');
  assert.equal(fb.particles.length, 5);

  const f1 = advanceGatherFeedback(fb, 0.25); // 0.25s < 0.55s -> float
  assert.equal(f1.phase, 'float');
  assert.ok(f1.offsetY < 0 && f1.scale > 1 && f1.alpha === 1);

  const f2 = advanceGatherFeedback(fb, 0.45); // total 0.70s in fade [0.55, 1.0)
  assert.equal(f2.phase, 'fade');
  assert.ok(f2.alpha > 0 && f2.alpha < 1);

  const f3 = advanceGatherFeedback(fb, 0.4); // total 1.10s >= 1.0s -> done
  assert.equal(f3.phase, 'done');
  assert.equal(f3.alpha, 0);
  assert.equal(advanceGatherFeedback(fb, 0.5).phase, 'done');

  // Anti-spam notify throttle for rapid beach shell pickups
  const throttler = createGatherNotifyThrottler(900);
  const r1 = throttler.record(1000, BEACH_SHELLS[0], false);
  assert.equal(r1.shouldNotify, true);
  assert.equal(r1.batchCount, 1);

  const r2 = throttler.record(1200, BEACH_SHELLS[1], false);
  assert.equal(r2.shouldNotify, false, 'rapid second pickup within 900ms throttled to prevent toast spam');
  assert.equal(r2.batchCount, 2);

  const r3 = throttler.record(1400, TREASURES[0], true);
  assert.equal(r3.shouldNotify, true, 'first-time discovery still notifies');

  const r4 = throttler.record(2400, BEACH_SHELLS[2], false);
  assert.equal(r4.shouldNotify, true, 'after cooldown notifies again');
  assert.equal(r4.batchCount, 1);

  // Malformed input safety
  assert.equal(advanceGatherFeedback(null, 1).phase, 'done');
  assert.doesNotThrow(() => createGatherFeedback(null, { point: 'bad', riseDuration: -1 }));
}

// Photo Mode phase 1 (#168): 5-bear personality photo captions, scene short phrases & [0] priority safety
assert.equal(Object.keys(PHOTO_BEAR_REACTIONS).length, 5);
for (const bear of residents) {
  const meta = buildPhotoMetadata({
    sceneId: 'beach',
    sceneName: '貝殼沙灘',
    day: 4,
    periodText: '午後',
    weatherLabel: '晴天',
    nearbyBear: { id: bear.id, name: bear.name }
  });
  assert.equal(meta.bearId, bear.id);
  assert.equal(meta.bearName, bear.name);
  assert.equal(meta.caption, PHOTO_BEAR_REACTIONS[bear.id]);
  assert.ok(meta.title.includes(bear.name));
  assert.ok(meta.dateLabel.includes('第 4 天'));
}
assert.match(PHOTO_BEAR_REACTIONS['bear-02'], /慢慢/);
assert.match(PHOTO_BEAR_REACTIONS['bear-03'], /水彩|光線/);
assert.match(PHOTO_BEAR_REACTIONS['bear-04'], /……/);
assert.match(PHOTO_BEAR_REACTIONS['bear-05'], /超級|哇/);

const soloPhotoMeta = buildPhotoMetadata({ sceneId: 'cafe', sceneName: '海濱咖啡廳', day: 2, periodText: '清晨', weatherLabel: '晴天' });
assert.equal(soloPhotoMeta.bearId, '');
assert.equal(soloPhotoMeta.caption, PHOTO_SCENE_CAPTIONS.cafe);
const customNoteMeta = buildPhotoMetadata({ sceneId: 'island', sceneName: '小熊島環島散步', nearbyBear: { id: 'bear-01', name: '小濤' }, customNote: '今日晴朗散步' });
assert.equal(customNoteMeta.caption, '今日晴朗散步');
assert.doesNotThrow(() => buildPhotoMetadata(null));

// Holiday Calendar phase 1 (#170): 3 fixed holidays, cross-year boundary, countdown math, 5-bear lines & [0] priority
assert.equal(YEAR_LENGTH_DAYS, 28);
assert.deepEqual(ISLAND_HOLIDAYS.map(h => h.id), ['cherry-blossom', 'winter-solstice', 'new-year']);

// Day 1 (Year 1 Spring Day 1): New Year active & Cherry Blossom in 2 days
const calDay1 = getHolidayCalendarStatus(1);
assert.equal(calDay1.year, 1);
assert.equal(calDay1.activeHoliday?.id, 'new-year');
assert.equal(calDay1.nextHoliday?.id, 'cherry-blossom');
assert.equal(calDay1.nextHoliday?.daysUntil, 2);

// Multi-day Cherry Blossom window (Spring days 3..5)
for (const d of [3, 4, 5]) {
  const cal = getHolidayCalendarStatus(d);
  assert.equal(cal.activeHoliday?.id, 'cherry-blossom', `Day ${d} must be cherry-blossom`);
  assert.equal(evaluateHolidayForDay('cherry-blossom', d).daysUntil, 0);
}
// Day 6 -> next holiday is winter-solstice (day 25 -> 19 days left)
const calDay6 = getHolidayCalendarStatus(6);
assert.equal(calDay6.activeHoliday, null);
assert.equal(calDay6.nextHoliday?.id, 'winter-solstice');
assert.equal(calDay6.nextHoliday?.daysUntil, 19);

// Winter Solstice on Day 25 (Winter Day 4) directly reuses WINTER_SOLSTICE_DIALOGUES
const calDay25 = getHolidayCalendarStatus(25);
assert.equal(calDay25.activeHoliday?.id, 'winter-solstice');
assert.equal(calDay25.nextHoliday?.id, 'new-year');
assert.equal(calDay25.nextHoliday?.daysUntil, 3);
for (const bear of residents) {
  const line = pickHolidayLine(bear.id, { day: 25, minutes: 720 });
  assert.ok(WINTER_SOLSTICE_DIALOGUES[bear.id].includes(line), `${bear.id} winter-solstice reuses existing tangyuan lines`);
}

// Cross-year boundary: Day 28 (Year 1 Winter Day 7) -> Day 29 (Year 2 Spring Day 1) -> Day 31 (Year 2 Cherry Blossom)
const calDay28 = getHolidayCalendarStatus(28);
assert.equal(calDay28.year, 1);
assert.equal(calDay28.activeHoliday?.id, 'new-year');
assert.equal(calDay28.nextHoliday?.id, 'cherry-blossom');
assert.equal(calDay28.nextHoliday?.daysUntil, 3);

const calDay29 = getHolidayCalendarStatus(29);
assert.equal(calDay29.year, 2);
assert.equal(calDay29.dayOfYear, 1);
assert.equal(calDay29.activeHoliday?.id, 'new-year');
assert.equal(calDay29.nextHoliday?.id, 'cherry-blossom');
assert.equal(calDay29.nextHoliday?.daysUntil, 2);

assert.equal(getHolidayCalendarStatus(56).year, 2);
assert.equal(getHolidayCalendarStatus(56).activeHoliday?.id, 'new-year');
assert.equal(getHolidayCalendarStatus(0).day, 1);
assert.equal(evaluateHolidayForDay('unknown', 1), null);

// 5-bear personality lines for New Year & Cherry Blossom, pressure-free, [0] priority preserved
assert.equal(Object.keys(NEW_YEAR_DIALOGUES).length, 5);
assert.equal(Object.keys(CHERRY_BLOSSOM_DIALOGUES).length, 5);
for (const bear of residents) {
  const ny = pickHolidayLine(bear.id, { day: 28, minutes: 720 });
  const cb = pickHolidayLine(bear.id, { day: 3, minutes: 720 });
  assert.ok(ny && cb);
  assert.equal(/扣分|排名|輸贏|限時|錯過就/.test(ny + cb), false);
}
assert.match(NEW_YEAR_DIALOGUES['bear-02'][0], /慢慢/);
assert.match(NEW_YEAR_DIALOGUES['bear-03'][0], /亮亮|微光|粉色/);
assert.match(NEW_YEAR_DIALOGUES['bear-04'][0], /……/);
assert.match(NEW_YEAR_DIALOGUES['bear-05'][0], /哇|超級/);
assert.match(CHERRY_BLOSSOM_DIALOGUES['bear-03'][0], /水彩/);
assert.match(CHERRY_BLOSSOM_DIALOGUES['bear-04'][0], /……/);
assert.match(CHERRY_BLOSSOM_DIALOGUES['bear-05'][0], /哇|超級/);

const mayorBlossom = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', day: 3, minutes: 720 }, { room: 'island', includeHoliday: true });
assert.match(mayorBlossom[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved during cherry-blossom');
assert.ok(mayorBlossom.some(l => CHERRY_BLOSSOM_DIALOGUES['bear-02'].includes(l)));
const electionNewYear = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-02', day: 28, minutes: 720, ongoingElectionDay: 1 }, { room: 'island', includeHoliday: true });
assert.match(electionNewYear[0], /選戰第 1 天/, 'Election [0] priority preserved on New Year');
assert.equal(shouldIncludeHolidayLine('bear-01', { day: 10 }, { includeHoliday: true }), false);

// Dream Journal phase 1 (#172): wake-up dream reuse, rich vs calm day recap, null-safety & [0] priority untouched
for (const bear of residents) {
  const prompt = pickWakeUpDreamPrompt(bear.id, 3);
  assert.equal(prompt.bearId, bear.id);
  assert.equal(prompt.bearName, bear.name);
  assert.ok(morningDreams.bears[bear.id].includes(prompt.line), `${bear.id} reuses morning-dreams.json line`);
}
const richSnap = buildYesterdayRecapSnapshot({
  player: 'bear-03',
  weather: 'sunny',
  dailyGoals: { day: 3, done: ['fish', 'bake', 'photo'] },
  foundToday: ['pine-cone', 'sea-glass'],
  postcards: { day: 3, sentToday: ['bear-02'] },
  dailySurprise: { day: 3, seen: true },
  dailyEventDay: 3,
  giftedToday: ['bear-01']
}, 3, { albumCount: 2 });
const formattedRich = formatDreamJournalEntry(richSnap);
assert.equal(formattedRich.isCalmDay, false);
assert.ok(formattedRich.recapLine.includes('🌸 櫻花季'));
assert.ok(formattedRich.recapLine.includes('📷 拍照×2'));
assert.ok(formattedRich.recapLine.includes('✿ 心願 3/3'));
assert.ok(formattedRich.recapLine.includes('🐚 拾遺×2'));
assert.ok(formattedRich.recapLine.includes('🌠 小驚喜'));

const calmSnap = buildYesterdayRecapSnapshot({ player: 'bear-02', weather: 'cloudy' }, 6, { albumCount: 0 });
const formattedCalm = formatDreamJournalEntry(calmSnap);
assert.equal(formattedCalm.isCalmDay, true);
assert.match(formattedCalm.recapLine, /平靜散步|什麼都不做也很棒/);

const emptySummary = getDreamJournalSummary(null);
assert.equal(emptySummary.hasRecords, false);
assert.ok(emptySummary.summaryLine.includes('晨夢'));
assert.doesNotThrow(() => getDreamJournalSummary({ dreamJournal: 'bad' }));

const morningMayorDream = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', day: 3, minutes: 390 }, { room: 'island' });
assert.match(morningMayorDream[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority untouched by Dream Journal');

// Bear room visits & life traces phase 1 (#174): 2 traces per bear, own-home suppression, host greetings & [0] priority
assert.equal(BEAR_ROOM_TRACES.length, 10);
assert.equal(Object.keys(HOME_HOST_GREETINGS).length, 5);
for (const bear of residents) {
  const mine = BEAR_ROOM_TRACES.filter(t => t.bearId === bear.id);
  assert.equal(mine.length, 2, `${bear.id} must have 2 room traces`);
  assert.equal(isOwnBearHome(bear.home, bear.id), true);
  assert.deepEqual(roomTracesForVisit(bear.home, bear.id), [], `${bear.id} visiting own home triggers 0 traces`);
  assert.ok(typeof pickHomeHostLine(bear.id, bear.home, { player: bear.id === 'bear-02' ? 'bear-01' : 'bear-02' }) === 'string');
  assert.equal(pickHomeHostLine(bear.id, bear.home, { player: bear.id }), null);
}
// Shared roommate home-2: both bear-01 and bear-05 see 0 traces at home-2; visiting bears see all 4
assert.deepEqual(roomTracesForVisit('home-2', 'bear-05'), []);
assert.equal(roomTracesForVisit('home-2', 'bear-02').length, 4);
assert.equal(roomTracesForVisit('home', 'bear-01').length, 2);
assert.equal(roomTracesForVisit('cafe', 'bear-01').length, 0);
assert.equal(normalizeRoomTrace(null), null);
assert.equal(normalizeRoomTrace({ id: 'x', bearId: 'bear-99' }), null);
assert.deepEqual(roomTracesForVisit('home', 'bear-01', [null, 'bad', BEAR_ROOM_TRACES[2]]), [BEAR_ROOM_TRACES[2]]);

// Mayor & Election [0] priorities remain untouched when host is at home
const mayorAtHome = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', day: 3, minutes: 720 }, { room: 'home' });
assert.match(mayorAtHome[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority preserved in own home');
assert.ok(mayorAtHome.includes(HOME_HOST_GREETINGS['bear-02']));
const electionAtHome = residentDialogue(xiaotao, { ...freshSave(), player: 'bear-02', day: 3, minutes: 720, ongoingElectionDay: 1 }, { room: 'home-2' });
assert.match(electionAtHome[0], /選戰第 1 天/, 'Election [0] priority preserved when visiting host home');

// Island Diary cozy edition phase 1 (#176): zero-scoring gentle lines, all 5 bear voices, calm blank days, no dream duplication
const allDreamTexts = new Set(Object.values(morningDreams.bears).flat());
const forbiddenDiaryPattern = /[0-9０-９]|%|評分|等級|排名|第一名|連續|扣分|漏了|太少|可惜|不及格|還沒完成|應該要/;
assert.equal(Object.keys(ISLAND_DIARY_LINES).length, Object.keys(ISLAND_DIARY_CATEGORIES).length);
for (const [category, byBear] of Object.entries(ISLAND_DIARY_LINES)) {
  for (const bear of residents) {
    const line = byBear[bear.id];
    assert.equal(typeof line, 'string', `Diary missing ${category}.${bear.id}`);
    assert.ok(line.length >= 8, `Diary line too short for ${category}.${bear.id}`);
    assert.equal(forbiddenDiaryPattern.test(line), false, `Forbidden score/negative word in ${category}.${bear.id}: ${line}`);
    assert.equal(allDreamTexts.has(line), false, `Diary line must not duplicate morning dreams: ${line}`);
    assert.equal(line.includes('什麼都不做也很棒'), false, `Diary must not repeat dream recap literal string: ${line}`);
  }
}

// Rotating 5 authors across days 1..5
const rotatedAuthors = [1, 2, 3, 4, 5].map(pickIslandDiaryAuthor);
assert.deepEqual(rotatedAuthors, ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']);

// Calm blank day produces gentle entry without any activity
const calmDiarySnap = buildIslandDiarySnapshot({ player: 'bear-01', weather: 'rain' }, 6, { albumCount: 0 });
assert.equal(calmDiarySnap.c, 'calm');
const calmDiaryFormatted = formatIslandDiaryEntry(calmDiarySnap);
assert.equal(calmDiaryFormatted.isCalmDay, true);
assert.equal(calmDiaryFormatted.shortLabel, '空白留白');
assert.equal(calmDiaryFormatted.weather.id, 'rain');
assert.equal(calmDiaryFormatted.authorId, 'bear-01');

// Room trace visit day assembly & dreamJournal recap reuse
const visitDiarySnap = buildIslandDiarySnapshot({ ...freshSave(), day: 6, roomTraceDay: 6, weather: 'cloudy' }, 6, { albumCount: 0 });
assert.equal(visitDiarySnap.c, 'visit');
const photoFromRecapSnap = buildIslandDiarySnapshot({
  dreamJournal: [{ d: 7, b: 'bear-02', i: 0, w: 's', g: 0, f: 0, p: 0, a: 2, m: 0 }]
}, 7);
assert.equal(photoFromRecapSnap.c, 'photo');
const postcardSnap = buildIslandDiarySnapshot({ postcards: { day: 8, sentToday: ['bear-03'] }, weather: 'sunny' }, 8, { albumCount: 0 });
assert.equal(postcardSnap.c, 'postcard');
const wishSnap = buildIslandDiarySnapshot({ dailyGoals: { day: 9, done: ['fish'] }, weather: 'sunny' }, 9, { albumCount: 0 });
assert.equal(wishSnap.c, 'wish');
const gatherSnap = buildIslandDiarySnapshot({ foundToday: ['shell-1'], weather: 'sunny' }, 10, { albumCount: 0 });
assert.equal(gatherSnap.c, 'gather');
const holidaySnap = buildIslandDiarySnapshot({ weather: 'sunny' }, 3, { albumCount: 0 });
assert.equal(holidaySnap.c, 'festival');

// Null/corrupt-safe summary & [0] dialogue priority untouched
const emptyDiarySummary = getIslandDiarySummary(null);
assert.equal(emptyDiarySummary.hasRecords, false);
assert.ok(emptyDiarySummary.summaryLine.includes('島嶼日記'));
assert.doesNotThrow(() => getIslandDiarySummary({ islandDiary: 'corrupt' }));
const diaryMayorLine = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', day: 6, minutes: 390, islandDiary: [calmDiarySnap] }, { room: 'island' });
assert.match(diaryMayorLine[0], /第一屆小熊島市長胖胖/, 'Mayor [0] priority untouched by Island Diary');

console.log('Weather dialogue variants, invalid-weather safety, location dialogues, priority ordering, resident encounter, fishing, walk challenge, mayor policy feedback, collection hint/wish, personality/catchphrase, weather mood, stargaze, daily wish feedback, morning dream, mayor petition, resident approach, nickname, event-triggered letter, daily shop special, tomorrow weather forecast, seasonal text layer, winter solstice tangyuan lines, shop period menu, watercolor asset mapping/fallback, candidate canvass lines, weekly journal, location postcard, clothing shop daily/seasonal/bear-comment, island milestone decor, two-way conversation, harbor visitor, relationship event, daily surprise, hall collection gallery, player habit memory, invited player stroll, fishing feel, and gathering feedback tests passed!');
