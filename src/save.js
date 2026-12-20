import { isFishCatalogComplete, buildFishCatalogReward, sanitizeDailyWishRecord, sanitizeEventLetters, sanitizeRainStreak, sanitizeWeeklyJournal, sanitizePostcards, sanitizePolicyRally, sanitizeCandidateSupport, sanitizeElectionCeremony, sanitizeMayorInauguration, expectedCampaignTerm, predictWeatherForDay, sanitizeWardrobe, sanitizeOutfit, sanitizeOutfitCommentedToday, sanitizeDailySurprise, sanitizeSurprisesSeen, sanitizeHolidayNotified, sanitizeDreamJournal, sanitizeRoomTracesSeen, sanitizeRoomTraceDay, sanitizeIslandDiary } from './activities.js?v=85';

const key = 'bear-island.dev.v02';
const albumKey = 'bear-island.album.v1';
const climates = ['sunny', 'cloudy', 'rain'];
const musicModes = ['off', 'auto', 'canon', 'ghibli', 'lullaby', 'cafe', 'waltz'];
const validBearIds = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];
const validPolicies = ['park', 'library', 'transit', 'festival', 'cafe', 'eco'];
export const TEXT_SPEED_MS = Object.freeze({ slow: 42, medium: 22, fast: 8 });
export const FONT_SIZE_SCALE = Object.freeze({ small: 0.88, medium: 1, large: 1.18 });
export const DEFAULT_SETTINGS = Object.freeze({ volume: 0.8, textSpeed: 'medium', fontSize: 'medium' });

export function sanitizeSettings(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const volume = Number.isFinite(src.volume)
    ? Math.round(Math.max(0, Math.min(1, src.volume)) * 100) / 100
    : DEFAULT_SETTINGS.volume;
  const textSpeed = Object.hasOwn(TEXT_SPEED_MS, src.textSpeed) ? src.textSpeed : DEFAULT_SETTINGS.textSpeed;
  const fontSize = Object.hasOwn(FONT_SIZE_SCALE, src.fontSize) ? src.fontSize : DEFAULT_SETTINGS.fontSize;
  return { volume, textSpeed, fontSize };
}

export function sanitizeResidentApproach(raw, fallbackDay = 1) {
  const safeDay = Number.isInteger(fallbackDay) && fallbackDay >= 1 ? fallbackDay : 1;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const recordDay = Number.isInteger(src.day) && src.day >= 1 ? src.day : safeDay;
  const count = recordDay === safeDay && Number.isInteger(src.count) && src.count >= 0
    ? Math.min(20, src.count)
    : 0;
  const lastDay = Number.isInteger(src.lastDay) && src.lastDay >= 0 ? src.lastDay : 0;
  const lastMinutes = Number.isFinite(src.lastMinutes) && src.lastMinutes >= 0 && src.lastMinutes < 1440
    ? src.lastMinutes
    : null;
  const lastBearId = validBearIds.includes(src.lastBearId) ? src.lastBearId : null;
  return { day: safeDay, count, lastDay, lastMinutes, lastBearId };
}

export function sanitizeNicknames(raw) {
  const clean = { byBear: {}, declined: {}, interactions: {} };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;

  const byBearSrc = raw.byBear && typeof raw.byBear === 'object' && !Array.isArray(raw.byBear) ? raw.byBear : null;
  if (byBearSrc) {
    for (const id of validBearIds) {
      if (!Object.hasOwn(byBearSrc, id)) continue;
      const entry = byBearSrc[id];
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const nickname = typeof entry.nickname === 'string' ? entry.nickname.trim().slice(0, 16) : '';
      if (!nickname) continue;
      const acceptedDay = Number.isInteger(entry.acceptedDay) && entry.acceptedDay >= 1 ? entry.acceptedDay : 1;
      clean.byBear[id] = { nickname, acceptedDay };
    }
  }

  const declinedSrc = raw.declined && typeof raw.declined === 'object' && !Array.isArray(raw.declined) ? raw.declined : null;
  if (declinedSrc) {
    for (const id of validBearIds) {
      if (!Object.hasOwn(declinedSrc, id)) continue;
      const entry = declinedSrc[id];
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const day = Number.isInteger(entry.day) && entry.day >= 1 ? entry.day : 1;
      const score = Number.isInteger(entry.score) && entry.score >= 0 ? Math.min(999, entry.score) : 0;
      const count = Number.isInteger(entry.count) && entry.count >= 1 ? Math.min(10, entry.count) : 1;
      clean.declined[id] = { day, score, count };
    }
  }

  const interSrc = raw.interactions && typeof raw.interactions === 'object' && !Array.isArray(raw.interactions) ? raw.interactions : null;
  if (interSrc) {
    for (const id of validBearIds) {
      if (!Object.hasOwn(interSrc, id)) continue;
      const val = interSrc[id];
      if (Number.isFinite(val) && val > 0) {
        clean.interactions[id] = Math.min(999, Math.floor(val));
      }
    }
  }

  return clean;
}
export const DEFAULT_MAYOR_POLICIES = {
  'bear-01': ['festival', 'cafe', 'transit'],
  'bear-02': [],
  'bear-03': ['park', 'eco', 'library'],
  'bear-04': ['library', 'cafe', 'transit'],
  'bear-05': ['park', 'cafe']
};

export function sanitizeElectionSave(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!validBearIds.includes(raw.mayorId) || typeof raw.mayorName !== 'string' || !raw.mayorName) return null;
  const term = Number.isInteger(raw.term) && raw.term >= 2 ? raw.term : 2;
  const electedDay = Number.isInteger(raw.electedDay) && raw.electedDay >= 1 ? raw.electedDay : 1;
  const winnerVotes = Number.isInteger(raw.winnerVotes) && raw.winnerVotes >= 0 ? raw.winnerVotes : 0;
  const winnerRate = Number.isFinite(raw.winnerRate) ? Math.max(0, Math.min(100, Math.round(raw.winnerRate))) : 0;
  const avgSupport = Number.isFinite(raw.avgSupport) ? Math.max(0, Math.min(100, Math.round(raw.avgSupport))) : 0;
  const playerId = validBearIds.includes(raw.playerId) ? raw.playerId : null;
  const mayorPolicies = Array.isArray(raw.mayorPolicies)
    ? [...new Set(raw.mayorPolicies.filter(p => validPolicies.includes(p)))]
    : (DEFAULT_MAYOR_POLICIES[raw.mayorId] ?? []);
  const activeEffects = Array.isArray(raw.activeEffects)
    ? raw.activeEffects.filter(x => typeof x === 'string').slice(0, 6)
    : [];
  const standings = Array.isArray(raw.standings)
    ? raw.standings
        .filter(s => s && validBearIds.includes(s.id) && typeof s.name === 'string')
        .map(s => ({
          id: s.id,
          name: s.name,
          votes: Number.isInteger(s.votes) ? s.votes : 0,
          rate: Number.isFinite(s.rate) ? Math.round(s.rate) : 0,
          avgSupport: Number.isFinite(s.avgSupport) ? Math.round(s.avgSupport) : 0
        }))
    : [];
  return {
    term,
    electedDay,
    mayorId: raw.mayorId,
    mayorName: raw.mayorName,
    mayorPolicies,
    activeEffects,
    winnerVotes,
    winnerRate,
    avgSupport,
    playerId,
    playerWon: Boolean(raw.playerWon),
    standings
  };
}

export function sanitizeRunRecords(rawList) {
  if (!Array.isArray(rawList)) return [];
  const clean = [];
  for (const r of rawList) {
    if (!r || typeof r !== 'object' || !Number.isFinite(r.time) || r.time <= 0) continue;
    clean.push({
      bearId: validBearIds.includes(r.bearId) ? r.bearId : 'bear-01',
      name: typeof r.name === 'string' && r.name ? r.name : '小熊選手',
      time: Math.round(r.time * 10) / 10,
      rivalName: typeof r.rivalName === 'string' ? r.rivalName : '',
      won: Boolean(r.won),
      day: Number.isInteger(r.day) && r.day >= 1 ? r.day : 1
    });
  }
  return clean.sort((a, b) => a.time - b.time).slice(0, 5);
}

const MAX_ELECTION_HISTORY = 24;

export function sanitizeElectionHistory(rawList) {
  if (!Array.isArray(rawList)) return [];
  const clean = [];
  for (const item of rawList) {
    const parsed = sanitizeElectionSave(item);
    if (parsed) clean.push(parsed);
  }
  return clean.slice(-MAX_ELECTION_HISTORY);
}

export function buildElectionSaveRecord(results, playerId = null, prevElection = null, campaign = null, islandDay = 1) {
  if (!results?.winner?.id) return null;
  const top = results.standings?.[0] ?? {};
  const winnerPolicies = Array.isArray(results.winner.policies)
    ? results.winner.policies
    : (DEFAULT_MAYOR_POLICIES[results.winner.id] ?? []);
  const effectMap = campaign?.policyEffects ?? {};
  const activeEffects = winnerPolicies.map(pid => effectMap[pid]).filter(Boolean);
  return sanitizeElectionSave({
    term: (prevElection?.term ?? 1) + 1,
    electedDay: Number.isInteger(islandDay) && islandDay >= 1 ? islandDay : 1,
    mayorId: results.winner.id,
    mayorName: results.winner.name,
    mayorPolicies: winnerPolicies,
    activeEffects,
    winnerVotes: top.votes ?? 0,
    winnerRate: top.rate ?? 0,
    avgSupport: top.avgSupport ?? 0,
    playerId,
    playerWon: Boolean(results.playerWon),
    standings: (results.standings ?? []).map(s => ({
      id: s.candidate?.id,
      name: s.candidate?.name,
      votes: s.votes,
      rate: s.rate,
      avgSupport: s.avgSupport
    }))
  });
}

export function recordElectionOutcome(state, results, playerId = null, campaign = null) {
  const prevHistory = sanitizeElectionHistory(state.electionHistory);
  const maxTerm = Math.max(1, ...prevHistory.map(h => h.term), state.election?.term ?? 1);
  const record = buildElectionSaveRecord(results, playerId, { term: maxTerm }, campaign, state.day ?? 1);
  if (!record) return null;
  state.election = record;
  state.electionHistory = [...prevHistory, record].slice(-MAX_ELECTION_HISTORY);
  state.ongoingElectionDay = 0;
  const nextTerm = expectedCampaignTerm(state);
  const prevRally = sanitizePolicyRally(state.policyRally, nextTerm);
  state.policyRally = sanitizePolicyRally({
    ...prevRally,
    term: nextTerm,
    count: 0,
    lastCampaignDay: 0
  }, nextTerm);
  state.candidateSupport = sanitizeCandidateSupport(null, nextTerm);
  state.electionCeremony = sanitizeElectionCeremony(state.electionCeremony);
  state.mayorInauguration = sanitizeMayorInauguration(state.mayorInauguration);
  return record;
}

function sanitizeCollectionGoal(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.id !== 'collect-treasure' && raw.id !== 'collect-fish') return null;
  if (typeof raw.label !== 'string' || !raw.label.trim()) return null;
  const targetKind = raw.targetKind === 'fish' ? 'fish' : raw.targetKind === 'treasure' ? 'treasure' : null;
  if (!targetKind) return null;
  const out = {
    id: raw.id,
    icon: typeof raw.icon === 'string' && raw.icon ? raw.icon : (targetKind === 'fish' ? '🎣' : '🧭'),
    label: raw.label.trim().slice(0, 120),
    targetKind
  };
  if (typeof raw.targetId === 'string' && raw.targetId) out.targetId = raw.targetId;
  if (typeof raw.targetRoom === 'string' && raw.targetRoom) out.targetRoom = raw.targetRoom;
  if (typeof raw.hint === 'string' && raw.hint) out.hint = raw.hint.slice(0, 80);
  return out;
}

export const freshSave = () => ({
  version: 1, room: 'island', x: null, y: null, player: null,
  discovered: [], hiddenSpots: [], minutes: 495, timeScale: 1, weather: 'sunny', tomorrowWeather: 'cloudy',
  sound: false, music: 'canon', guide: false, fireplaceWarm: true,
  outdoor: null, day: 1, treasures: [], foundToday: [], bestRun: null, bestTrackRun: null,
  trackRuns: [], marathonRuns: [], marathonCount: 0,
  bestBeachScore: 0, fishCaught: [], fishCatalogReward: null, badges: 0,
  dailyGoals: { day: 1, done: [], bonusClaimed: false },
  dailyWishRecord: { totalCompleted: 0, completedDays: [], lastCongrats: null },
  bag: [], shopClaimedToday: [], friendship: {}, giftedToday: [], morningDreamTalked: { day: 1, bears: [] },
  residentApproach: { day: 1, count: 0, lastDay: 0, lastMinutes: null, lastBearId: null },
  nicknames: { byBear: {}, declined: {}, interactions: {} },
  keepsakes: [],
  lettersRead: [], eventLetters: [], rainStreak: { count: 0, lastRainDay: 0 }, trackWinToday: false,
  postcards: { day: 1, sentToday: [], pending: [], totalSent: 0 },
  wishDay: 0, wishText: '', wishLuck: '',
  libraryReadDay: 0, ongoingElectionDay: 0, dailyEventDay: 0, visitorGiftDay: 0,
  dailySurprise: sanitizeDailySurprise(null, 1), surprisesSeen: [],
  weeklyJournal: [],
  policyRally: sanitizePolicyRally(null),
  candidateSupport: sanitizeCandidateSupport(null),
  electionCeremony: sanitizeElectionCeremony(null),
  mayorInauguration: sanitizeMayorInauguration(null),
  election: null, electionHistory: [],
  wardrobe: [], outfit: sanitizeOutfit(null), outfitCommentedToday: { day: 1, bears: [] },
  holidayNotified: sanitizeHolidayNotified(null, 1),
  dreamJournal: [],
  roomTraces: [],
  roomTraceDay: 0,
  islandDiary: [],
  settings: { ...DEFAULT_SETTINGS }
});

export function readSave(storage = globalThis.localStorage) {
  const state = freshSave();
  try {
    const raw = JSON.parse(storage.getItem(key));
    if (raw?.version !== 1) return state;
    if (typeof raw.room === 'string' && raw.room) state.room = raw.room;
    if (validBearIds.includes(raw.player)) state.player = raw.player;
    for (const k of ['x','y']) if (Number.isFinite(raw[k])) state[k] = raw[k];
    if (Number.isFinite(raw.minutes) && raw.minutes >= 0 && raw.minutes < 1440) state.minutes = raw.minutes;
    if ([0, 0.45, 1].includes(raw.timeScale)) state.timeScale = raw.timeScale;
    for (const k of ['sound','guide','fireplaceWarm','trackWinToday']) if (typeof raw[k] === 'boolean') state[k] = raw[k];
    if (climates.includes(raw.weather)) state.weather = raw.weather;
    const hasValidTomorrow = climates.includes(raw.tomorrowWeather);
    if (hasValidTomorrow) state.tomorrowWeather = raw.tomorrowWeather;
    if (musicModes.includes(raw.music)) state.music = raw.music;
    if (Array.isArray(raw.discovered)) state.discovered = [...new Set(raw.discovered.filter(x => typeof x === 'string'))];
    if (Array.isArray(raw.hiddenSpots)) state.hiddenSpots = [...new Set(raw.hiddenSpots.filter(x => typeof x === 'string' && x))];
    if (Array.isArray(raw.outdoor) && raw.outdoor.length === 2 && raw.outdoor.every(Number.isFinite)) state.outdoor = raw.outdoor;
    if (Number.isInteger(raw.day) && raw.day >= 1) state.day = raw.day;
    if (!hasValidTomorrow) state.tomorrowWeather = predictWeatherForDay(state.day);
    if (Array.isArray(raw.treasures)) state.treasures = [...new Set(raw.treasures.filter(x => typeof x === 'string'))];
    if (Array.isArray(raw.foundToday)) state.foundToday = [...new Set(raw.foundToday.filter(x => typeof x === 'string'))];
    if (Number.isFinite(raw.bestRun) && raw.bestRun > 0) state.bestRun = raw.bestRun;
    if (Number.isFinite(raw.bestTrackRun) && raw.bestTrackRun > 0) state.bestTrackRun = raw.bestTrackRun;
    if (Number.isInteger(raw.marathonCount) && raw.marathonCount >= 0) state.marathonCount = raw.marathonCount;
    state.trackRuns = sanitizeRunRecords(raw.trackRuns);
    state.marathonRuns = sanitizeRunRecords(raw.marathonRuns);
    if (!state.trackRuns.length && state.bestTrackRun) {
      state.trackRuns = sanitizeRunRecords([{ bearId: state.player ?? 'bear-01', name: '玩家最佳紀錄', time: state.bestTrackRun, day: state.day, won: true }]);
    }
    if (!state.marathonRuns.length && state.bestRun) {
      state.marathonRuns = sanitizeRunRecords([{ bearId: state.player ?? 'bear-01', name: '玩家最佳紀錄', time: state.bestRun, day: state.day }]);
    }
    const inferredMarathonCount = Math.max(state.marathonRuns.length, state.bestRun ? 1 : 0);
    if (state.marathonCount < inferredMarathonCount) state.marathonCount = inferredMarathonCount;
    if (Number.isInteger(raw.bestBeachScore) && raw.bestBeachScore > 0) state.bestBeachScore = raw.bestBeachScore;
    if (Number.isInteger(raw.badges) && raw.badges >= 0) state.badges = raw.badges;
    if (raw.dailyGoals && typeof raw.dailyGoals === 'object') {
      const sanitizedGoals = {
        day: Number.isInteger(raw.dailyGoals.day) ? raw.dailyGoals.day : state.day,
        done: Array.isArray(raw.dailyGoals.done) ? [...new Set(raw.dailyGoals.done.filter(x => typeof x === 'string'))] : [],
        bonusClaimed: Boolean(raw.dailyGoals.bonusClaimed)
      };
      const cg = sanitizeCollectionGoal(raw.dailyGoals.collectionGoal);
      if (cg) sanitizedGoals.collectionGoal = cg;
      else if (raw.dailyGoals.collectionGoal === null) sanitizedGoals.collectionGoal = null;
      state.dailyGoals = sanitizedGoals;
    }
    if (raw.dailyWishRecord !== undefined) {
      state.dailyWishRecord = sanitizeDailyWishRecord(raw.dailyWishRecord, state.day);
    } else if (state.dailyGoals.bonusClaimed && state.dailyGoals.done.length >= 3) {
      state.dailyWishRecord = sanitizeDailyWishRecord(
        { totalCompleted: 1, completedDays: [state.dailyGoals.day] },
        state.dailyGoals.day
      );
    }
    if (Array.isArray(raw.fishCaught)) state.fishCaught = [...new Set(raw.fishCaught.filter(x => typeof x === 'string'))];
    if (isFishCatalogComplete(state.fishCaught)) {
      const rawReward = raw.fishCatalogReward && typeof raw.fishCatalogReward === 'object' && !Array.isArray(raw.fishCatalogReward)
        ? raw.fishCatalogReward
        : null;
      state.fishCatalogReward = rawReward
        ? buildFishCatalogReward(state, {
            speakerId: rawReward.speakerId,
            speakerName: rawReward.speakerName,
            line: rawReward.line,
            completedDay: rawReward.completedDay,
            celebrated: true,
            legacy: Boolean(rawReward.legacy)
          })
        : buildFishCatalogReward(state, { legacy: true, celebrated: true });
    } else {
      state.fishCatalogReward = null;
    }
    if (Array.isArray(raw.bag)) state.bag = raw.bag.filter(x => typeof x === 'string').slice(0, 6);
    if (Array.isArray(raw.shopClaimedToday)) state.shopClaimedToday = raw.shopClaimedToday.filter(x => typeof x === 'string').slice(0, 12);
    if (raw.friendship && typeof raw.friendship === 'object' && !Array.isArray(raw.friendship)) {
      for (const [k, v] of Object.entries(raw.friendship)) {
        if (k !== '__proto__' && Number.isFinite(v) && v >= 0) state.friendship[k] = Math.min(5, Math.floor(v));
      }
    }
    if (Array.isArray(raw.giftedToday)) state.giftedToday = [...new Set(raw.giftedToday.filter(x => typeof x === 'string'))];
    if (raw.morningDreamTalked && typeof raw.morningDreamTalked === 'object' && !Array.isArray(raw.morningDreamTalked)) {
      const talkedDay = Number.isInteger(raw.morningDreamTalked.day) && raw.morningDreamTalked.day >= 1
        ? raw.morningDreamTalked.day
        : state.day;
      const bears = talkedDay === state.day && Array.isArray(raw.morningDreamTalked.bears)
        ? [...new Set(raw.morningDreamTalked.bears.filter(id => validBearIds.includes(id)))]
        : [];
      state.morningDreamTalked = { day: state.day, bears };
    } else {
      state.morningDreamTalked = { day: state.day, bears: [] };
    }
    state.residentApproach = sanitizeResidentApproach(raw.residentApproach, state.day);
    state.nicknames = sanitizeNicknames(raw.nicknames);
    if (Array.isArray(raw.keepsakes)) state.keepsakes = [...new Set(raw.keepsakes.filter(x => typeof x === 'string'))];
    if (Array.isArray(raw.lettersRead)) state.lettersRead = [...new Set(raw.lettersRead.filter(x => typeof x === 'string'))];
    state.eventLetters = sanitizeEventLetters(raw.eventLetters, state.lettersRead);
    for (const mail of state.eventLetters) {
      if (mail.read && !state.lettersRead.includes(mail.id)) state.lettersRead.push(mail.id);
    }
    state.rainStreak = sanitizeRainStreak(raw.rainStreak);
    state.postcards = sanitizePostcards(raw.postcards, state.day);
    if (Number.isInteger(raw.wishDay) && raw.wishDay >= 0) state.wishDay = raw.wishDay;
    if (typeof raw.wishText === 'string') state.wishText = raw.wishText;
    if (typeof raw.wishLuck === 'string') state.wishLuck = raw.wishLuck;
    if (Number.isInteger(raw.libraryReadDay) && raw.libraryReadDay >= 0) state.libraryReadDay = raw.libraryReadDay;
    if (Number.isInteger(raw.dailyEventDay) && raw.dailyEventDay >= 0) state.dailyEventDay = raw.dailyEventDay;
    if (Number.isInteger(raw.visitorGiftDay) && raw.visitorGiftDay >= 0) state.visitorGiftDay = raw.visitorGiftDay;
    state.dailySurprise = sanitizeDailySurprise(raw.dailySurprise, state.day);
    state.surprisesSeen = sanitizeSurprisesSeen(raw.surprisesSeen);
    if (Number.isInteger(raw.ongoingElectionDay) && raw.ongoingElectionDay >= 0 && raw.ongoingElectionDay <= 3) state.ongoingElectionDay = raw.ongoingElectionDay;
    state.weeklyJournal = sanitizeWeeklyJournal(raw.weeklyJournal);
    state.election = sanitizeElectionSave(raw.election);
    state.electionHistory = sanitizeElectionHistory(raw.electionHistory);
    if (!state.electionHistory.length && state.election) {
      state.electionHistory = [state.election];
    } else if (state.electionHistory.length && !state.election) {
      state.election = state.electionHistory[state.electionHistory.length - 1];
    }
    state.policyRally = sanitizePolicyRally(raw.policyRally, expectedCampaignTerm(state));
    state.candidateSupport = sanitizeCandidateSupport(raw.candidateSupport, expectedCampaignTerm(state));
    if (raw.electionCeremony !== undefined) {
      state.electionCeremony = sanitizeElectionCeremony(raw.electionCeremony);
    } else if (state.election) {
      state.electionCeremony = sanitizeElectionCeremony({ celebratedTerm: state.election.term, summaries: [] });
    } else {
      state.electionCeremony = sanitizeElectionCeremony(null);
    }
    if (raw.mayorInauguration !== undefined) {
      state.mayorInauguration = sanitizeMayorInauguration(raw.mayorInauguration);
    } else if (state.election) {
      state.mayorInauguration = sanitizeMayorInauguration({ celebratedTerm: state.election.term, summaries: [] });
    } else {
      state.mayorInauguration = sanitizeMayorInauguration(null);
    }
    state.wardrobe = sanitizeWardrobe(raw.wardrobe);
    state.outfit = sanitizeOutfit(raw.outfit);
    state.outfitCommentedToday = sanitizeOutfitCommentedToday(raw.outfitCommentedToday, state.day);
    state.holidayNotified = sanitizeHolidayNotified(raw.holidayNotified, state.day);
    state.dreamJournal = sanitizeDreamJournal(raw.dreamJournal);
    state.roomTraces = sanitizeRoomTracesSeen(raw.roomTraces);
    state.roomTraceDay = sanitizeRoomTraceDay(raw.roomTraceDay);
    state.islandDiary = sanitizeIslandDiary(raw.islandDiary);
    state.settings = sanitizeSettings(raw.settings);
  } catch {
    // Private browsing and corrupt data both allow starting a fresh game.
  }
  return state;
}

export function resolveSaveLocation(state, map, roomById, isWalkable) {
  const roomId = typeof state?.room === 'string' ? state.room : 'island';
  const room = roomId && roomId !== 'island' ? roomById?.get(roomId) : null;
  if (roomId && roomId !== 'island' && !room) {
    return { destination: map, point: [...map.spawn], fallback: 'unknown-room' };
  }
  const destination = room ?? map;
  const pt = [state?.x, state?.y];
  const valid = pt.every(Number.isFinite) && isWalkable(destination, pt[0], pt[1]);
  return {
    destination,
    point: valid ? pt : [...destination.spawn],
    fallback: valid ? null : 'unsafe-point'
  };
}

export function writeSave(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export const ALBUM_KEY = albumKey;
export const MAX_ALBUM_PHOTOS = 24;
export const MAX_ALBUM_DATA_URL_LENGTH = 180000;

function cleanAlbumField(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

export function sanitizeAlbumEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = cleanAlbumField(raw.id, 48);
  const dataUrl = typeof raw.dataUrl === 'string' ? raw.dataUrl.trim() : '';
  if (!id || dataUrl.length < 5 || dataUrl.length > MAX_ALBUM_DATA_URL_LENGTH) return null;
  // Require data: URI (blocks javascript:, http:, arbitrary strings while keeping unit test fixtures compatible)
  if (!/^data:(?:image\/(?:png|jpeg|webp);base64,|[^,;]{1,32}$|[a-z0-9.+-]+\/[a-z0-9.+-]+|[0-9a-zA-Z+/=])/i.test(dataUrl) && !dataUrl.startsWith('data:')) {
    return null;
  }
  if (!dataUrl.startsWith('data:')) return null;
  if (/^data:text\/html/i.test(dataUrl)) return null;
  const entry = { id, dataUrl };
  const title = cleanAlbumField(raw.title, 48);
  const filename = cleanAlbumField(raw.filename, 64);
  const sceneId = cleanAlbumField(raw.sceneId, 32);
  const sceneName = cleanAlbumField(raw.sceneName, 32);
  const dateLabel = cleanAlbumField(raw.dateLabel, 40);
  const bearId = cleanAlbumField(raw.bearId, 16);
  const bearName = cleanAlbumField(raw.bearName, 20);
  const caption = cleanAlbumField(raw.caption, 64);
  if (title) entry.title = title;
  if (filename) entry.filename = filename;
  if (sceneId) entry.sceneId = sceneId;
  if (sceneName) entry.sceneName = sceneName;
  if (dateLabel) entry.dateLabel = dateLabel;
  if (Number.isInteger(raw.day) && raw.day >= 1) entry.day = raw.day;
  if (bearId) entry.bearId = bearId;
  if (bearName) entry.bearName = bearName;
  if (caption) entry.caption = caption;
  return entry;
}

export function sanitizeAlbum(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    const clean = sanitizeAlbumEntry(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
    if (out.length >= MAX_ALBUM_PHOTOS) break;
  }
  return out;
}

export function readAlbum(storage = globalThis.localStorage) {
  try {
    if (!storage?.getItem) return [];
    const raw = JSON.parse(storage.getItem(albumKey));
    return sanitizeAlbum(raw);
  } catch {
    return [];
  }
}

export function trySaveAlbumPhoto(entry, storage = globalThis.localStorage) {
  const clean = sanitizeAlbumEntry(entry);
  const current = readAlbum(storage);
  if (!clean) return { saved: false, full: false, reason: 'invalid', album: current };
  const exists = current.some(item => item.id === clean.id);
  if (!exists && current.length >= MAX_ALBUM_PHOTOS) {
    return { saved: false, full: true, reason: 'full', album: current };
  }
  const list = [clean, ...current.filter(item => item.id !== clean.id)];
  try {
    storage.setItem(albumKey, JSON.stringify(list));
    return { saved: true, full: false, reason: 'ok', album: list };
  } catch {
    // Trim oldest entries if localStorage quota is tight
    while (list.length > 1) {
      list.pop();
      try {
        storage.setItem(albumKey, JSON.stringify(list));
        return { saved: true, full: false, reason: 'trimmed', album: list };
      } catch {}
    }
    return { saved: false, full: false, reason: 'quota', album: current };
  }
}

export function saveAlbumPhoto(entry, storage = globalThis.localStorage) {
  const res = trySaveAlbumPhoto(entry, storage);
  return res.saved ? res.album : null;
}

export function deleteAlbumPhoto(id, storage = globalThis.localStorage) {
  const list = readAlbum(storage).filter(item => item.id !== id);
  try { storage?.setItem?.(albumKey, JSON.stringify(list)); } catch {}
  return list;
}
