import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElectionState, runCampaignActivity, playerPollSummary, getCampaignEventForDay, resolveCampaignEvent } from '../src/election.js';
import { readSave, writeSave, buildElectionSaveRecord, recordElectionOutcome, freshSave } from '../src/save.js';
import { currentMayorId, indoorVisitForBear, residentLocationFor, residentDialogue, hallNoticeLines, ongoingCampaignNotice, buildElectionScheduleStatus, hasMayorPolicy, activePolicyEffectSummaries, scenePolicyEffectHints, getPolicySceneEffects, pickPolicyFishingLine, buildMayorHistoryRecords, MAYOR_SEAT, DAILY_ISLAND_EVENTS, dailyEventForDay, POLICY_DIALOGUES, LIBRARY_EXCERPTS, recordLeaderboardRun, buildRaceLeaderboard, BEAR_KEEPSAKES, TRACK_RIVALS, POLICY_RALLY_MAX_PER_CAMPAIGN, POLICY_RALLY_COOLDOWN_MINUTES, MAX_POLICY_RALLY_SUMMARIES, POLICY_RALLY_WINDOWS, policyRallyWindowFor, isNearTownHallPlaza, canStartPolicyRally, pickPolicyRallyReaction, buildPolicyRallyScript, evaluatePolicyRally, recordPolicyRally, buildPolicyRallyJournalSummary, canvassLineFor, CANDIDATE_SUPPORT_LABEL, isElectionCandidate, canSupportCandidate, pickCandidateSupportLine, expressCandidateSupport, MAX_ELECTION_CEREMONY_SUMMARIES, sanitizeElectionCeremony, resolveCeremonyStandings, pickCeremonyWinnerLine, pickCeremonyRunnerUpLine, pickCeremonyAudienceLine, canStartElectionCeremony, buildElectionCeremonyScript, evaluateElectionCeremony, recordElectionCeremony, buildElectionCeremonyJournalSummary, MAX_MAYOR_INAUGURATION_SUMMARIES, sanitizeMayorInauguration, isMayorInaugurationDay, pickInaugurationMayorLine, pickInaugurationCongratLine, canStartMayorInauguration, buildMayorInaugurationScript, evaluateMayorInauguration, recordMayorInauguration, buildMayorInaugurationJournalSummary, triggerEventLetter, setCampaignData } from '../src/activities.js';
import { walkable } from '../src/collision.mjs';

const residents = JSON.parse(fs.readFileSync(new URL('../assets/characters/residents.json', import.meta.url), 'utf8'));
const campaign = JSON.parse(fs.readFileSync(new URL('../assets/election/campaign.json', import.meta.url), 'utf8'));

// 1. Validate data-driven assets & counts
assert.equal(campaign.candidates.length, 3, 'Must have 3 candidates');
assert.equal(campaign.villagers.length, 6, 'Must have 6 villagers');
assert.ok(campaign.policies.length >= 5, 'Must have >= 5 policies');
assert.ok(campaign.activities.length >= 5, 'Must have >= 5 campaign activities');
assert.equal(campaign.totalDays, 3, 'Campaign lasts 3 days');

for (const c of campaign.candidates) {
  assert.equal(c.policies.length, 3, c.id + ' must have 3 policies');
  assert.ok(fs.existsSync(new URL('../' + c.portrait, import.meta.url)), c.portrait + ' exists');
}
for (const v of campaign.villagers) {
  assert.ok(fs.existsSync(new URL('../' + v.portrait, import.meta.url)), v.portrait + ' exists');
  assert.ok(v.likes.length >= 1 && v.dislikes.length >= 1, v.id + ' has likes and dislikes');
}

// 2. Full 3-day smart strategy run for bear-01 (小濤)
const smartState = createElectionState(campaign, 'bear-01');
assert.equal(smartState.day, 1);
assert.equal(smartState.phase, 'campaign');

const r1 = runCampaignActivity(smartState, campaign, 'speech', 'cafe');
assert.equal(smartState.day, 2);
assert.ok(r1.deltas.some(d => d.delta > 0), 'Speech boosts aligned villagers');
assert.ok(r1.deltas.some(d => d.delta < 0), 'Speech upsets villagers disliking cafe');

runCampaignActivity(smartState, campaign, 'visit', 'grandma');
assert.equal(smartState.day, 3);

runCampaignActivity(smartState, campaign, 'market');
assert.equal(smartState.phase, 'voting');
assert.ok(smartState.results);
assert.equal(smartState.results.ballots.length, 6);
assert.equal(smartState.results.standings.reduce((s, x) => s + x.votes, 0), 6);
assert.equal(smartState.results.standings.reduce((s, x) => s + x.rate, 0) <= 102, true);
assert.equal(smartState.results.playerWon, true, 'Thoughtful mixed campaign should let player win! Standings: ' + JSON.stringify(smartState.results.standings.map(s => [s.candidate.name, s.votes, s.avgSupport])));

// 3. Bounds check [0, 100] & spam diminishing returns (cannot automatically win just repeating 'cleanup' x3 as bear-01)
const spamState = createElectionState(campaign, 'bear-01');
const s1 = runCampaignActivity(spamState, campaign, 'cleanup');
const s2 = runCampaignActivity(spamState, campaign, 'cleanup');
const s3 = runCampaignActivity(spamState, campaign, 'cleanup');
const totalGain1 = s1.deltas.reduce((a, b) => a + b.delta, 0);
const totalGain2 = s2.deltas.reduce((a, b) => a + b.delta, 0);
const totalGain3 = s3.deltas.reduce((a, b) => a + b.delta, 0);
assert.ok(totalGain2 < totalGain1, 'Repeated activity must yield diminishing gains');
assert.ok(totalGain3 < totalGain2, '3rd repeat must yield even lower gains');
assert.equal(spamState.results.playerWon, false, 'Spamming mismatched single activity 3x must NOT win! Standings: ' + JSON.stringify(spamState.results.standings.map(s => [s.candidate.name, s.votes, s.avgSupport])));

for (const v of spamState.villagers) {
  for (const c of campaign.candidates) {
    assert.ok(v.supports[c.id] >= 0 && v.supports[c.id] <= 100, 'Support within 0..100');
  }
}

// 4. Full reset verification
const fresh = createElectionState(campaign, null);
assert.equal(fresh.phase, 'title');
assert.equal(fresh.day, 1);
assert.equal(fresh.history.length, 0);
assert.equal(fresh.results, null);

// Check poll summary helper works across all candidates
for (const c of campaign.candidates) {
  const st = createElectionState(campaign, c.id);
  const poll = playerPollSummary(st, campaign);
  assert.ok(Number.isFinite(poll.avg[c.id]));
}

// 5. Persistence & main-island mayor/hall integration tests (with in-memory storage mock)
const memStore = () => {
  const map = new Map();
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v))
  };
};

// 5a. Backward compatibility with legacy v1 save without `election`
const legacyStore = memStore();
legacyStore.setItem('bear-island.dev.v02', JSON.stringify({ version: 1, room: 'hall', day: 4, player: 'bear-04', badges: 3 }));
const loadedLegacy = readSave(legacyStore);
assert.equal(loadedLegacy.day, 4);
assert.equal(loadedLegacy.election, null, 'Legacy save keeps election null');
assert.equal(currentMayorId(loadedLegacy), 'bear-02', 'Default mayor remains bear-02 (Pangpang)');
assert.equal(residentLocationFor('bear-02', loadedLegacy), 'hall-3f');
assert.deepEqual(indoorVisitForBear('bear-02', loadedLegacy), MAYOR_SEAT);
assert.match(hallNoticeLines('公告', loadedLegacy)[1], /胖胖/);

// 5b. Corrupt election field safely falls back to default Pangpang
const corruptStore = memStore();
corruptStore.setItem('bear-island.dev.v02', JSON.stringify({ version: 1, election: { mayorId: 'invalid-bear' } }));
const loadedCorrupt = readSave(corruptStore);
assert.equal(loadedCorrupt.election, null);
assert.equal(currentMayorId(loadedCorrupt), 'bear-02');

// 5c. Save election winner (bear-01 小濤), reload save, verify hall-3f mayor & announcement update
const winStore = memStore();
const savedState = freshSave();
savedState.player = 'bear-04';
const firstRec = buildElectionSaveRecord(smartState.results, 'bear-01', savedState.election);
assert.equal(firstRec.term, 2);
assert.equal(firstRec.mayorId, 'bear-01');
savedState.election = firstRec;
assert.equal(writeSave(savedState, winStore), true);

const reloaded = readSave(winStore);
assert.equal(reloaded.election.mayorId, 'bear-01');
assert.equal(reloaded.election.mayorName, '小濤');
assert.equal(currentMayorId(reloaded), 'bear-01');
assert.equal(residentLocationFor('bear-01', reloaded), 'hall-3f');
assert.deepEqual(indoorVisitForBear('bear-01', reloaded), MAYOR_SEAT);
assert.notEqual(residentLocationFor('bear-02', reloaded), 'hall-3f', 'Retired Pangpang steps down from hall-3f seat');
assert.equal(indoorVisitForBear('bear-02', reloaded).room, 'bakery');
const hallNotes = hallNoticeLines('基礎公告', reloaded);
assert.match(hallNotes[1], /第 2 屆/);
assert.match(hallNotes[1], /小濤/);
assert.match(hallNotes[1], new RegExp(firstRec.winnerRate + '%'));
const xiaotao = residents.find(r => r.id === 'bear-01');
assert.match(residentDialogue(xiaotao, reloaded)[0], /第 2 屆小熊島長 小濤/);

// 5d. Completing another election overwrites incumbent mayor & increments term (bear-03 美美 wins term 3)
const meimeiRun = createElectionState(campaign, 'bear-03');
runCampaignActivity(meimeiRun, campaign, 'speech', 'park');
runCampaignActivity(meimeiRun, campaign, 'cleanup');
runCampaignActivity(meimeiRun, campaign, 'visit', 'keeper');
assert.equal(meimeiRun.results.winner.id, 'bear-03');
const secondRec = buildElectionSaveRecord(meimeiRun.results, 'bear-03', reloaded.election);
assert.equal(secondRec.term, 3);
assert.equal(secondRec.mayorId, 'bear-03');
reloaded.election = secondRec;
writeSave(reloaded, winStore);
const reloaded2 = readSave(winStore);
assert.equal(currentMayorId(reloaded2), 'bear-03');
assert.equal(residentLocationFor('bear-03', reloaded2), 'hall-3f');
assert.match(hallNoticeLines('基礎公告', reloaded2)[1], /第 3 屆.*紅毛熊美美/);

// 6. V2 Stage 1: Day 1/2/3 campaign events + island ongoing chatter
const evState = createElectionState(campaign, 'bear-01');
const ev1 = getCampaignEventForDay(evState, campaign);
assert.equal(ev1.day, 1);
assert.equal(ev1.handled, false);
const resEv1 = resolveCampaignEvent(evState, campaign, 0);
assert.ok(typeof resEv1 === 'string' && resEv1.length > 0);
assert.equal(getCampaignEventForDay(evState, campaign).handled, true, 'Day 1 event marked handled');
assert.equal(resolveCampaignEvent(evState, campaign, 0), null, 'Cannot handle same day event twice');

runCampaignActivity(evState, campaign, 'market');
const ev2 = getCampaignEventForDay(evState, campaign);
assert.equal(ev2.day, 2);
assert.match(ev2.summary, /紅毛熊美美與哈瑞寶小熊.*政見/, 'Day 2 debate dynamically names rivals and policies');
resolveCampaignEvent(evState, campaign, 1);

const parkCandEv = getCampaignEventForDay(createElectionState(campaign, 'bear-03'), campaign);
assert.match(parkCandEv.summary, /公園/, 'Day 1 summary reacts when player has park policy');

runCampaignActivity(evState, campaign, 'tea');
const ev3 = getCampaignEventForDay(evState, campaign);
assert.equal(ev3.day, 3);
resolveCampaignEvent(evState, campaign, 0);
for (const v of evState.villagers) {
  for (const c of campaign.candidates) {
    assert.ok(v.supports[c.id] >= 0 && v.supports[c.id] <= 100, 'Event boosts keep support in 0..100');
  }
}

const ongoingState = freshSave();
ongoingState.ongoingElectionDay = 2;
assert.match(ongoingCampaignNotice(ongoingState), /第 2 天/);
assert.match(hallNoticeLines('基礎公告', ongoingState)[1], /第 2 天進行中/);
assert.match(residentDialogue(xiaotao, ongoingState)[0], /政見差異/);

// 7. V2 Stage 2 & 3: recordElectionOutcome, policy activation & multi-term history preservation
const histStore = memStore();
const histState = freshSave();
histState.day = 6;
const term2Rec = recordElectionOutcome(histState, smartState.results, 'bear-01', campaign);
assert.equal(term2Rec.term, 2);
assert.deepEqual(term2Rec.mayorPolicies, ['festival', 'cafe', 'transit']);
assert.equal(hasMayorPolicy(histState, 'festival'), true);
assert.equal(hasMayorPolicy(histState, 'cafe'), true);
assert.equal(hasMayorPolicy(histState, 'transit'), true);
assert.equal(hasMayorPolicy(histState, 'park'), false);
assert.equal(histState.electionHistory.length, 1);

// Day 9: Bear-03 (美美) wins term 3 with ['park', 'eco', 'library']
histState.day = 9;
const term3Rec = recordElectionOutcome(histState, meimeiRun.results, 'bear-03', campaign);
assert.equal(term3Rec.term, 3);
assert.deepEqual(term3Rec.mayorPolicies, ['park', 'eco', 'library']);
assert.equal(hasMayorPolicy(histState, 'park'), true);
assert.equal(hasMayorPolicy(histState, 'eco'), true);
assert.equal(hasMayorPolicy(histState, 'library'), true);
assert.equal(hasMayorPolicy(histState, 'festival'), false);
assert.equal(histState.electionHistory.length, 2, 'Both term 2 and term 3 remain in electionHistory');
assert.equal(histState.electionHistory[0].mayorId, 'bear-01');
assert.equal(histState.electionHistory[1].mayorId, 'bear-03');
assert.equal(histState.electionHistory[0].electedDay, 6);
assert.equal(histState.electionHistory[1].electedDay, 9);

writeSave(histState, histStore);
const histReloaded = readSave(histStore);
assert.equal(histReloaded.electionHistory.length, 2);
assert.equal(histReloaded.electionHistory[0].mayorName, '小濤');
assert.equal(histReloaded.electionHistory[1].mayorName, '紅毛熊美美');
assert.equal(hasMayorPolicy(histReloaded, 'library'), true);
assert.ok(hallNoticeLines('基礎公告', histReloaded).some(l => l.includes('歷屆島長紀錄（共 2 屆）')));

// Legacy v82 save with election but without electionHistory safely migrates history
const v82Store = memStore();
v82Store.setItem('bear-island.dev.v02', JSON.stringify({
  version: 1,
  election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', winnerVotes: 4, winnerRate: 67, avgSupport: 65, standings: [] }
}));
const migrated = readSave(v82Store);
assert.equal(migrated.electionHistory.length, 1);
assert.equal(migrated.electionHistory[0].mayorId, 'bear-01');
assert.deepEqual(migrated.electionHistory[0].mayorPolicies, ['festival', 'cafe', 'transit']);

// 8. Regression checks: out-of-phase events blocked, unordered history term monotonicity, retired Pangpang cafe line
const endedState = createElectionState(campaign, 'bear-01');
endedState.phase = 'voting';
assert.equal(resolveCampaignEvent(endedState, campaign, 0), null, 'Events cannot fire outside campaign phase');

const pangpang = residents.find(r => r.id === 'bear-02');
assert.ok(residentDialogue(pangpang, migrated).some(l => l.includes('兩次免費點心')), 'Retired Pangpang reacts to active cafe policy');

const unorderedState = freshSave();
unorderedState.electionHistory = [
  { ...term2Rec, term: 4 },
  { ...term3Rec, term: 2 }
];
const nextMonotonic = recordElectionOutcome(unorderedState, smartState.results, 'bear-01', campaign);
assert.equal(nextMonotonic.term, 5, 'New term strictly exceeds max existing term in history');

// 9. V2.1 Checks: Policy dialogues, library excerpts, 4 daily island events, walkability & cross-day reset
for (const pid of ['park', 'festival', 'cafe', 'transit', 'library', 'eco']) {
  for (const r of residents) {
    assert.ok(POLICY_DIALOGUES[pid]?.[r.id]?.length >= 2, pid + ' has distinct lines for ' + r.id);
  }
}
assert.ok(LIBRARY_EXCERPTS.length >= 4, 'Library provides rotating book excerpts');

// Verify daily event drop coordinates are strictly walkable inside park.json and beach.json
const parkRoom = JSON.parse(fs.readFileSync(new URL('../assets/interiors/park.json', import.meta.url), 'utf8'));
const beachRoom = JSON.parse(fs.readFileSync(new URL('../assets/interiors/beach.json', import.meta.url), 'utf8'));
assert.equal(DAILY_ISLAND_EVENTS.length, 4, '4 optional daily island events defined');
assert.equal(walkable(parkRoom, ...DAILY_ISLAND_EVENTS[0].point), true, 'Lost item spot in park is walkable');
assert.equal(walkable(beachRoom, ...DAILY_ISLAND_EVENTS[2].point), true, 'Tidal conch spot in beach is walkable');

// Daily event rotation & save persistence + next-day reset check
const dailyStore = memStore();
const dailyState = freshSave();
dailyState.day = 1;
assert.equal(dailyEventForDay(1, dailyState).id, 'lost-item');
assert.equal(dailyEventForDay(1, dailyState).resolved, false);
dailyState.dailyEventDay = 1;
dailyState.libraryReadDay = 1;
dailyState.shopClaimedToday = ['cafe', 'cafe'];
assert.equal(dailyEventForDay(1, dailyState).resolved, true);
assert.equal(hallNoticeLines('基礎公告', dailyState).some(l => l.includes('今日島嶼日常小插曲')), false);
writeSave(dailyState, dailyStore);

const dailyReload = readSave(dailyStore);
assert.equal(dailyReload.dailyEventDay, 1);
assert.equal(dailyReload.libraryReadDay, 1);
assert.deepEqual(dailyReload.shopClaimedToday, ['cafe', 'cafe']);

// Cross-day advance (Day 2: plaza-tea, Day 3: tidal-conch, Day 4: stroll-invite with player guard)
dailyReload.day = 2;
dailyReload.shopClaimedToday = [];
assert.equal(dailyEventForDay(2, dailyReload).id, 'plaza-tea');
assert.equal(dailyEventForDay(2, dailyReload).resolved, false, 'Day 2 event unlocks cleanly');
assert.equal(dailyReload.libraryReadDay !== dailyReload.day, true, 'Day 2 library shelf resets cleanly');
assert.ok(hallNoticeLines('基礎公告', dailyReload).some(l => l.includes('廣場暖心午茶小聚')));

dailyReload.day = 3;
assert.equal(dailyEventForDay(3, dailyReload).id, 'tidal-conch');
dailyReload.day = 4;
dailyReload.player = 'bear-04';
assert.equal(dailyEventForDay(4, dailyReload).hostId, 'bear-01', 'Stroll invite falls back from player bear-04 to bear-01');

// 10. Running signboard leaderboard tests (ranking, Top 5 cap, legacy bestTrackRun migration)
let runs = [];
for (const t of [24.0, 19.5, 22.8, 21.0, 26.1, 18.2]) {
  runs = recordLeaderboardRun(runs, { bearId: 'bear-01', name: '小濤', time: t, rivalName: '胖胖', won: t < 22.5, day: 2 });
}
assert.equal(runs.length, 5, 'Keeps fastest 5 player runs');
assert.equal(runs[0].time, 18.2);
assert.equal(runs[4].time, 24.0);
const board = buildRaceLeaderboard('track', { trackRuns: runs }, residents);
assert.equal(board[0].rank, 1);
assert.equal(board[0].isPlayer, true);
assert.equal(board[0].time, 18.2);
assert.ok(board.some(r => !r.isPlayer && r.name === '紅毛熊美美'), 'Includes NPC benchmarks alongside player runs');

const lbStore = memStore();
lbStore.setItem('bear-island.dev.v02', JSON.stringify({
  version: 1,
  player: 'bear-03',
  bestTrackRun: 20.4,
  bestRun: 21.5
}));
const lbMigrated = readSave(lbStore);
assert.equal(lbMigrated.trackRuns.length, 1);
assert.equal(lbMigrated.trackRuns[0].time, 20.4);
assert.equal(lbMigrated.marathonRuns.length, 1);
assert.equal(lbMigrated.marathonRuns[0].time, 21.5);

// 11. 5th Bear (zion / bear-05) & resized Haribo (bear-04) checks
const bear01Cfg = JSON.parse(fs.readFileSync(new URL('../assets/characters/bear-01.json', import.meta.url), 'utf8'));
const bear02Cfg = JSON.parse(fs.readFileSync(new URL('../assets/characters/bear-02.json', import.meta.url), 'utf8'));
const bear04Cfg = JSON.parse(fs.readFileSync(new URL('../assets/characters/bear-04.json', import.meta.url), 'utf8'));
const bear05Cfg = JSON.parse(fs.readFileSync(new URL('../assets/characters/bear-05.json', import.meta.url), 'utf8'));
const zion = residents.find(r => r.id === 'bear-05');
assert.ok(zion && zion.name === 'zion' && zion.playable);
assert.equal(bear04Cfg.sizeScale, 0.9, 'Haribo scaled down to match Xiaotao silhouette');
assert.equal(bear05Cfg.sizeScale, 0.65, 'zion sized around 2/3 of Pangpang');
assert.equal((bear05Cfg.displayHeight * bear05Cfg.sizeScale).toFixed(1), (bear02Cfg.displayHeight * 0.65).toFixed(1));
assert.ok(BEAR_KEEPSAKES['bear-05'] && TRACK_RIVALS['bear-05']);
for (const rm of ['home', 'home-2', 'home-3', 'home-4', 'home-5']) {
  const rmJson = JSON.parse(fs.readFileSync(new URL(`../assets/interiors/${rm}.json`, import.meta.url), 'utf8'));
  const bed = rmJson.interactions.find(it => it.bed);
  assert.ok(fs.existsSync(new URL('../' + bed.bed.overlays['bear-05'].image, import.meta.url)), rm + ' has zion sleep overlay');
}
const zionSave = memStore();
zionSave.setItem('bear-island.dev.v02', JSON.stringify({ version: 1, player: 'bear-05' }));
assert.equal(readSave(zionSave).player, 'bear-05');

// 12. Data-driven policy effect hints & live switching
const sceneEffectsMap = getPolicySceneEffects(campaign);
for (const pol of campaign.policies) {
  const eff = sceneEffectsMap[pol.id];
  assert.ok(eff && eff.icon && eff.title && eff.journalHint && eff.sceneHint && eff.fishingLine && eff.scenes.length >= 1,
    pol.id + ' must have complete policySceneEffects entry in campaign.json');
}

// Legacy save without election falls back to MAYOR_POLICY_FALLBACK (park, festival)
const legacyPolicyHints = activePolicyEffectSummaries(loadedLegacy, campaign);
assert.deepEqual(legacyPolicyHints.map(h => h.id), ['park', 'festival']);
assert.equal(scenePolicyEffectHints('park', loadedLegacy, campaign).length, 1);
assert.match(scenePolicyEffectHints('park', loadedLegacy, campaign)[0].sceneHint, /公園/);
assert.equal(scenePolicyEffectHints('cafe', loadedLegacy, campaign).length, 0);

// Switching mayor from bear-01 (festival, cafe, transit) to bear-03 (park, eco, library) updates hints & scenes
const bear01PolicyState = { ...freshSave(), election: term2Rec };
assert.deepEqual(activePolicyEffectSummaries(bear01PolicyState, campaign).map(h => h.id), ['festival', 'cafe', 'transit']);
assert.equal(scenePolicyEffectHints('cafe', bear01PolicyState, campaign).length, 1);
assert.equal(scenePolicyEffectHints('bakery', bear01PolicyState, campaign).length, 1);
assert.equal(scenePolicyEffectHints('beach', bear01PolicyState, campaign).length, 0);

const bear03PolicyState = { ...freshSave(), election: term3Rec };
assert.deepEqual(activePolicyEffectSummaries(bear03PolicyState, campaign).map(h => h.id), ['park', 'eco', 'library']);
assert.equal(scenePolicyEffectHints('cafe', bear03PolicyState, campaign).length, 0);
assert.equal(scenePolicyEffectHints('beach', bear03PolicyState, campaign).length, 1);
assert.equal(scenePolicyEffectHints('hall-3f', bear03PolicyState, campaign).length, 1);
assert.equal(scenePolicyEffectHints('home-4', bear03PolicyState, campaign).length, 1);
assert.notEqual(
  pickPolicyFishingLine(bear01PolicyState, { day: 2, minutes: 495, variant: 0 }, campaign),
  pickPolicyFishingLine(bear03PolicyState, { day: 2, minutes: 495, variant: 0 }, campaign),
  'Policy fishing line updates when mayor policies change'
);

// Broken campaign / unknown scene / prototype pollution safety
assert.doesNotThrow(() => activePolicyEffectSummaries({ election: { mayorPolicies: ['__proto__', 'unknown'] } }, { policySceneEffects: null }));
assert.deepEqual(scenePolicyEffectHints('__proto__', bear01PolicyState, campaign), []);

// 13. Past-mayor chronicle (#97): friendly empty state, tenure calculation, one-line policy, and corrupt-data safety
const emptyChronicle = buildMayorHistoryRecords(freshSave(), campaign);
assert.equal(emptyChronicle.isEmpty, true);
assert.equal(emptyChronicle.totalTerms, 0);
assert.equal(emptyChronicle.records.length, 0);
assert.ok(emptyChronicle.emptyMessage.includes('胖胖'), 'Empty state greets player with founding Mayor Pangpang');
assert.ok(hallNoticeLines('基礎公告', freshSave()).some(l => l.includes('歷任市長展示')), 'Hall notice shows friendly empty state');

const multiTermChronicle = buildMayorHistoryRecords({
  ...freshSave(),
  day: 11,
  election: term3Rec,
  electionHistory: [term3Rec, term2Rec] // intentionally unsorted to test chronological sorting
}, campaign);
assert.equal(multiTermChronicle.isEmpty, false);
assert.equal(multiTermChronicle.totalTerms, 2);
assert.equal(multiTermChronicle.records[0].term, 3, 'Records ordered newest term first');
assert.equal(multiTermChronicle.records[0].mayorName, '紅毛熊美美');
assert.equal(multiTermChronicle.records[0].isCurrent, true);
assert.equal(multiTermChronicle.records[0].tenureDays, 3, 'Current mayor tenure counts inclusive from day 9 to day 11');
assert.match(multiTermChronicle.records[0].tenureLabel, /已任職 3 天/);
assert.match(multiTermChronicle.records[0].oneLinePolicy, /公園改善/);
assert.equal(multiTermChronicle.records[1].term, 2);
assert.equal(multiTermChronicle.records[1].mayorName, '小濤');
assert.equal(multiTermChronicle.records[1].isCurrent, false);
assert.equal(multiTermChronicle.records[1].tenureDays, 3, 'Former mayor tenure covers day 6 to day 9');
assert.match(multiTermChronicle.records[1].tenureLabel, /任期 3 天（第 6～9 天）/);
assert.match(multiTermChronicle.records[1].oneLinePolicy, /島嶼節慶/);

const sameDayChronicle = buildMayorHistoryRecords({
  ...freshSave(),
  day: 6,
  electionHistory: [
    { ...term2Rec, term: 2, electedDay: 6 },
    { ...term3Rec, term: 3, electedDay: 6 }
  ]
}, campaign);
assert.equal(sameDayChronicle.records[1].tenureDays, 1, 'Same-day handover clamps former tenure to at least 1 day');

const legacyOnlyElectionChronicle = buildMayorHistoryRecords({
  ...freshSave(),
  day: 4,
  election: { term: 2, electedDay: 2, mayorId: 'bear-04', mayorName: '哈瑞寶小熊', mayorPolicies: [] },
  electionHistory: []
}, campaign);
assert.equal(legacyOnlyElectionChronicle.totalTerms, 1);
assert.equal(legacyOnlyElectionChronicle.records[0].tenureDays, 3);
assert.ok(legacyOnlyElectionChronicle.records[0].oneLinePolicy.length > 0, 'Empty mayorPolicies falls back to candidate slogan');

for (const badState of [
  null,
  undefined,
  { electionHistory: 'oops', day: -2 },
  { electionHistory: [{ mayorId: '__proto__', mayorName: 'bad' }, { mayorId: 'bear-01', mayorName: '' }, null] }
]) {
  assert.doesNotThrow(() => buildMayorHistoryRecords(badState, campaign));
  assert.equal(buildMayorHistoryRecords(badState, campaign).isEmpty, true);
}

// 14. Election schedule & stage hints (#103): all 5 active stages + off-season estimate + Town Hall notice
{
  // Off-season with founding mayor (no election history yet)
  const offStart = { ...freshSave(), day: 2 };
  const offStartSnapshot = JSON.stringify(offStart);
  const offStatus = buildElectionScheduleStatus(offStart, { campaign });
  assert.equal(JSON.stringify(offStart), offStartSnapshot, 'buildElectionScheduleStatus must remain read-only');
  assert.equal(offStatus.stageId, 'offseason');
  assert.equal(offStatus.stageLabel, '非選戰期間');
  assert.equal(offStatus.isOngoing, false);
  assert.equal(offStatus.countdownDays, null);
  assert.equal(offStatus.mayorName, '胖胖');
  assert.match(offStatus.journalSummary, /胖胖/);
  assert.match(offStatus.journalSummary, /第 8 天/);
  assert.match(offStatus.journalSummary, /沒有期限壓力|無時間壓力/);
  assert.ok(hallNoticeLines('基礎公告', offStart).some(l => l.includes('非選戰期間') && l.includes('胖胖')));

  // Stage 1: 政見發表 (Day 1 / 3 -> countdown 2 days)
  const d1State = { ...freshSave(), day: 4, ongoingElectionDay: 1 };
  const d1Status = buildElectionScheduleStatus(d1State, { campaign });
  assert.equal(d1Status.stageId, 'platform');
  assert.equal(d1Status.stageLabel, '政見發表');
  assert.equal(d1Status.isOngoing, true);
  assert.equal(d1Status.countdownDays, 2);
  assert.match(d1Status.journalSummary, /政見發表.*倒數 2 天/);
  assert.ok(hallNoticeLines('基礎公告', d1State).some(l => l.includes('政見發表') && l.includes('倒數 2 天')));

  // Stage 2: 拉票 (Day 2 / 3 -> countdown 1 day)
  const d2State = { ...freshSave(), day: 4, ongoingElectionDay: 2 };
  const d2Status = buildElectionScheduleStatus(d2State, { campaign });
  assert.equal(d2Status.stageId, 'canvass');
  assert.equal(d2Status.stageLabel, '拉票');
  assert.equal(d2Status.countdownDays, 1);
  assert.match(d2Status.journalSummary, /拉票.*倒數 1 天/);
  assert.ok(hallNoticeLines('基礎公告', d2State).some(l => l.includes('拉票') && l.includes('倒數 1 天')));

  // Stage 3: 投票日 (Day 3 / 3 -> countdown 0 days)
  const d3State = { ...freshSave(), day: 4, ongoingElectionDay: 3 };
  const d3Status = buildElectionScheduleStatus(d3State, { campaign });
  assert.equal(d3Status.stageId, 'voting');
  assert.equal(d3Status.stageLabel, '投票日');
  assert.equal(d3Status.countdownDays, 0);
  assert.match(d3Status.journalSummary, /投票日.*倒數 0 天/);
  assert.ok(hallNoticeLines('基礎公告', d3State).some(l => l.includes('投票日') && l.includes('倒數 0 天')));

  // Stage 4: 開票 (live voting reveal phase)
  const countingStatus = buildElectionScheduleStatus(
    { ...freshSave(), day: 4, ongoingElectionDay: 0 },
    { campaign, electionState: { phase: 'voting', day: 3, totalDays: 3 } }
  );
  assert.equal(countingStatus.stageId, 'counting');
  assert.equal(countingStatus.stageLabel, '開票');
  assert.equal(countingStatus.isOngoing, true);
  assert.equal(countingStatus.countdownDays, 0);
  assert.ok(
    hallNoticeLines('基礎公告', { ...freshSave(), day: 4 }, { electionState: { phase: 'voting', totalDays: 3 } })
      .some(l => l.includes('開票'))
  );

  // Stage 5: 就職 (newly elected today)
  const inaugState = {
    ...freshSave(),
    day: 9,
    election: term3Rec,
    electionHistory: [term2Rec, term3Rec]
  };
  const inaugStatus = buildElectionScheduleStatus(inaugState, { campaign });
  assert.equal(inaugStatus.stageId, 'inauguration');
  assert.equal(inaugStatus.stageLabel, '就職');
  assert.equal(inaugStatus.mayorName, '紅毛熊美美');
  assert.match(inaugStatus.journalSummary, /今日就職/);
  assert.ok(hallNoticeLines('基礎公告', inaugState).some(l => l.includes('就職') && l.includes('紅毛熊美美')));

  // Off-season with multi-term history derives approximate next election day (term2=day 6, term3=day 9 -> ~day 12)
  const postInaugState = {
    ...freshSave(),
    day: 10,
    election: term3Rec,
    electionHistory: [term2Rec, term3Rec]
  };
  const postStatus = buildElectionScheduleStatus(postInaugState, { campaign });
  assert.equal(postStatus.stageId, 'offseason');
  assert.equal(postStatus.stageLabel, '非選戰期間');
  assert.equal(postStatus.mayorName, '紅毛熊美美');
  assert.match(postStatus.journalSummary, /第 12 天/);
  assert.match(postStatus.journalSummary, /無時間壓力/);

  // Same-day election history edge case falls back cleanly to season cadence without zero-day interval
  const sameDayPost = buildElectionScheduleStatus({
    ...freshSave(),
    day: 6,
    election: { ...term3Rec, electedDay: 5 },
    electionHistory: [
      { ...term2Rec, term: 2, electedDay: 5 },
      { ...term3Rec, term: 3, electedDay: 5 }
    ]
  }, { campaign });
  assert.equal(sameDayPost.stageId, 'offseason');
  assert.match(sameDayPost.journalSummary, /第 8 天/);

  // Corrupt inputs never throw
  for (const bad of [null, undefined, [], { day: -9, ongoingElectionDay: 'bad', election: { mayorId: '__proto__' } }]) {
    assert.doesNotThrow(() => buildElectionScheduleStatus(bad, { campaign: null, electionState: 'bad' }));
    assert.doesNotThrow(() => hallNoticeLines('公告', bad));
  }
}

// 15. Town Hall policy rally mini-event (#104): window, plaza bounds, 3-candidate + audience script, limits, cooldown, journal digest
{
  const islandMap = JSON.parse(fs.readFileSync(new URL('../assets/maps/island.json', import.meta.url), 'utf8'));
  const plazaPos = [431, 304];
  const beachPos = [720, 440];

  // Window checks
  assert.equal(POLICY_RALLY_WINDOWS.length, 2);
  assert.equal(policyRallyWindowFor({ weather: 'sunny', minutes: 495 }), null, '08:15 is before morning rally window');
  assert.equal(policyRallyWindowFor({ weather: 'sunny', minutes: 560 })?.id, 'morning');
  assert.equal(policyRallyWindowFor({ weather: 'sunny', minutes: 760 }), null, '12:40 is between windows');
  assert.equal(policyRallyWindowFor({ weather: 'cloudy', minutes: 900 })?.id, 'afternoon');
  assert.equal(policyRallyWindowFor({ weather: 'rain', minutes: 900 }), null, 'Rain cancels outdoor rally');
  assert.equal(isNearTownHallPlaza(plazaPos), true);
  assert.equal(isNearTownHallPlaza(beachPos), false);

  // Guard checks: off-season, wrong room, far from plaza, busy player
  const offRallyState = { ...freshSave(), player: 'bear-02', day: 2, minutes: 560, ongoingElectionDay: 0 };
  assert.equal(evaluatePolicyRally(offRallyState, { currentRoom: 'island', playerPos: plazaPos, campaign }), null);

  const activeRallyState = { ...freshSave(), player: 'bear-02', day: 2, minutes: 560, ongoingElectionDay: 1 };
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'hall', playerPos: plazaPos, campaign }), null);
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: beachPos, campaign }), null);
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, isPaused: true, campaign }), null);
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, talkingBearId: 'bear-01', campaign }), null);

  // Valid trigger: all 3 candidates speak reused canvassLineFor + audience bear reacts + all points walkable
  const rally1 = evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, campaign });
  assert.ok(rally1, 'Rally triggers during morning window in plaza');
  assert.equal(rally1.campaignDay, 1);
  assert.equal(rally1.windowId, 'morning');
  assert.equal(rally1.stageSlots.length, 3);
  assert.ok(rally1.audienceSlots.length >= 1);
  for (const s of [...rally1.stageSlots, ...rally1.audienceSlots]) {
    assert.equal(walkable(islandMap, ...s.point), true, `Rally spot ${s.point} must be walkable`);
  }
  assert.equal(walkable(islandMap, ...rally1.entryPoint), true, 'Rally entryPoint must be walkable');

  const candTurns = rally1.turns.filter(t => t.role === 'candidate');
  const audTurns = rally1.turns.filter(t => t.role === 'audience');
  assert.equal(candTurns.length, 3, 'All 3 candidates take turns speaking');
  assert.equal(audTurns.length, 3, 'Watching resident gives reaction lines');
  for (const t of candTurns) {
    assert.equal(t.text, canvassLineFor(t.speaker, 1, campaign), 'Candidate speech reuses existing canvassLineFor');
  }
  for (const t of audTurns) {
    assert.equal(t.text, pickPolicyRallyReaction(t.speaker, t.policyId, activeRallyState, { campaign }));
  }

  // Also works when player itself is one of the candidates (bear-01)
  const candPlayerState = { ...activeRallyState, player: 'bear-01' };
  const candRally = evaluatePolicyRally(candPlayerState, { currentRoom: 'island', playerPos: plazaPos, campaign });
  assert.ok(candRally);
  assert.equal(candRally.turns.filter(t => t.role === 'candidate').length, 3);
  assert.ok(candRally.audienceSlots.some(s => s.bearId === 'bear-02') && candRally.audienceSlots.some(s => s.bearId === 'bear-05'));

  // Notebook digest BEFORE watching live rally (missed-event zero-penalty fallback)
  const missedJournal = buildPolicyRallyJournalSummary(activeRallyState, { campaign });
  assert.equal(missedJournal.shouldShow, true);
  assert.equal(missedJournal.triggeredCount, 0);
  assert.equal(missedJournal.candidateDigest.length, 3, 'Notebook still shows all 3 candidate policy digests when missed');

  // Record rally #1 -> enters 90-min cooldown
  recordPolicyRally(activeRallyState, rally1);
  assert.equal(activeRallyState.policyRally.count, 1);
  assert.equal(activeRallyState.policyRally.summaries.length, 1);
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, campaign }), null, 'Cooldown blocks immediate re-trigger');

  // 89 minutes later: still in cooldown
  activeRallyState.minutes = 560 + POLICY_RALLY_COOLDOWN_MINUTES - 1;
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, campaign }), null);

  // Afternoon window (>= 90 mins later) on campaign day 2 -> Rally #2 triggers
  activeRallyState.minutes = 860;
  activeRallyState.ongoingElectionDay = 2;
  const rally2 = evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, campaign });
  assert.ok(rally2, 'Second rally triggers after cooldown in afternoon window');
  assert.equal(rally2.campaignDay, 2);
  assert.equal(rally2.windowId, 'afternoon');
  recordPolicyRally(activeRallyState, rally2);
  assert.equal(activeRallyState.policyRally.count, POLICY_RALLY_MAX_PER_CAMPAIGN);

  // Exceeding finite campaign cap: even next day/after cooldown on same campaign will not trigger a 3rd time
  activeRallyState.day = 3;
  activeRallyState.minutes = 560;
  activeRallyState.ongoingElectionDay = 3;
  assert.equal(evaluatePolicyRally(activeRallyState, { currentRoom: 'island', playerPos: plazaPos, campaign }), null, 'Finite campaign cap blocks 3rd rally');

  // Notebook journal shows recorded summaries (newest first) & hall notice includes schedule without shifting [0]/[1]
  const journalSummary = buildPolicyRallyJournalSummary(activeRallyState, { campaign });
  assert.equal(journalSummary.shouldShow, true);
  assert.equal(journalSummary.recordedSummaries.length, 2);
  assert.equal(journalSummary.recordedSummaries[0].campaignDay, 2);
  assert.equal(journalSummary.recordedSummaries[0].speeches.length, 3);
  assert.equal(journalSummary.recordedSummaries[0].speeches[0].line, canvassLineFor(journalSummary.recordedSummaries[0].speeches[0].bearId, 2, campaign));

  const rallyHallLines = hallNoticeLines('基礎公告', activeRallyState, { campaign });
  assert.equal(rallyHallLines[0], '基礎公告');
  assert.match(rallyHallLines[1], /投票前夕/);
  assert.ok(rallyHallLines.some(l => l.includes('政見發表會時刻表')));

  // Preserves residentDialogue(...)[0] priority order during campaign & after rally
  assert.match(residentDialogue(xiaotao, activeRallyState)[0], /明天就要正式投票/);
  const mayorDuringCampaign = { ...activeRallyState, election: term2Rec };
  assert.match(residentDialogue(xiaotao, mayorDuringCampaign)[0], /第 2 屆小熊島長 小濤/);

  // Completing election resets per-campaign rally count for the next term while preserving bounded summaries
  recordElectionOutcome(activeRallyState, smartState.results, 'bear-01', campaign);
  assert.equal(activeRallyState.policyRally.count, 0);
  assert.equal(activeRallyState.policyRally.term, 3);
  assert.equal(activeRallyState.policyRally.summaries.length, 2);

  // Summary array cap & corrupt input safety
  for (let k = 0; k < 5; k++) {
    recordPolicyRally(activeRallyState, buildPolicyRallyScript(activeRallyState, { campaign, campaignDay: (k % 3) + 1 }), { day: 10 + k, minutes: 560 });
  }
  assert.equal(activeRallyState.policyRally.summaries.length, MAX_POLICY_RALLY_SUMMARIES);
  assert.doesNotThrow(() => canStartPolicyRally(null, {}));
  assert.doesNotThrow(() => buildPolicyRallyJournalSummary({ ongoingElectionDay: 'bad', policyRally: { summaries: [null, { speeches: [{ bearId: '__proto__' }] }] } }, { campaign: null }));
}

// 16. Candidate support interaction (#105): campaign-only, multi-candidate without lock-in, daily variation, anti-spam, no % or vote impact
{
  assert.ok(CANDIDATE_SUPPORT_LABEL.includes('我支持你'));
  assert.equal(isElectionCandidate('bear-01', campaign), true);
  assert.equal(isElectionCandidate('bear-03', campaign), true);
  assert.equal(isElectionCandidate('bear-04', campaign), true);
  assert.equal(isElectionCandidate('bear-02', campaign), false);
  assert.equal(isElectionCandidate('bear-05', campaign), false);
  assert.equal(isElectionCandidate('__proto__', campaign), false);

  // Off-season blocks support option
  const offSupState = { ...freshSave(), player: 'bear-02', day: 2, ongoingElectionDay: 0 };
  assert.equal(canSupportCandidate('bear-01', offSupState, { campaign }), false);
  assert.equal(expressCandidateSupport(offSupState, 'bear-01', { campaign }).supported, false);

  // Active campaign Day 1: player (bear-02) can cheer for multiple candidates without locking in
  const supState = { ...freshSave(), player: 'bear-02', day: 2, ongoingElectionDay: 1 };
  assert.equal(canSupportCandidate('bear-02', supState, { campaign }), false, 'Player cannot support self');
  assert.equal(canSupportCandidate('bear-05', supState, { campaign }), false, 'Non-candidate zion has no support option');
  assert.equal(canSupportCandidate('bear-01', supState, { campaign }), true);
  assert.equal(canSupportCandidate('bear-03', supState, { campaign }), true);
  assert.equal(canSupportCandidate('bear-04', supState, { campaign }), true);

  // Express support to Xiaotao on Day 1
  const outTaoD1 = expressCandidateSupport(supState, 'bear-01', { campaign });
  assert.equal(outTaoD1.supported, true);
  assert.equal(outTaoD1.alreadySupportedToday, false);
  assert.ok(typeof outTaoD1.line === 'string' && outTaoD1.line.length > 0);
  assert.equal(outTaoD1.line.includes('%'), false, 'Response must not show support percentage');

  // Cannot spam Xiaotao on the same day, but CAN support Meimei & Haribo on the same day (no lock-in)
  assert.equal(canSupportCandidate('bear-01', supState, { campaign }), false, 'Anti-spam blocks repeat support same day');
  const repeatTao = expressCandidateSupport(supState, 'bear-01', { campaign });
  assert.equal(repeatTao.supported, false);
  assert.equal(repeatTao.alreadySupportedToday, true);

  assert.equal(canSupportCandidate('bear-03', supState, { campaign }), true, 'Supporting Xiaotao does not lock out Meimei');
  assert.equal(canSupportCandidate('bear-04', supState, { campaign }), true, 'Supporting Xiaotao does not lock out Haribo');
  const outMeimeiD1 = expressCandidateSupport(supState, 'bear-03', { campaign });
  const outHariboD1 = expressCandidateSupport(supState, 'bear-04', { campaign });
  assert.equal(outMeimeiD1.supported, true);
  assert.equal(outHariboD1.supported, true);
  assert.notEqual(outTaoD1.line, outMeimeiD1.line);
  assert.notEqual(outMeimeiD1.line, outHariboD1.line);
  assert.equal(outMeimeiD1.line.includes('%'), false);
  assert.equal(outHariboD1.line.includes('%'), false);

  // Preserves residentDialogue(...)[0] priority order after supporting candidates
  assert.match(residentDialogue(xiaotao, supState)[0], /選戰第 1 天開始了/);
  const meimeiRes = residents.find(r => r.id === 'bear-03');
  assert.match(residentDialogue(meimeiRes, supState)[0], /選戰第 1 天開始了/);

  // Campaign Day 2 & Day 3 unlock again with distinct daily lines per candidate
  supState.ongoingElectionDay = 2;
  assert.equal(canSupportCandidate('bear-01', supState, { campaign }), true);
  const outTaoD2 = expressCandidateSupport(supState, 'bear-01', { campaign });
  const outMeimeiD2 = expressCandidateSupport(supState, 'bear-03', { campaign });
  const outHariboD2 = expressCandidateSupport(supState, 'bear-04', { campaign });
  assert.equal(outTaoD2.supported, true);
  assert.notEqual(outTaoD2.line, outTaoD1.line, 'Xiaotao response changes on Day 2');
  assert.notEqual(outMeimeiD2.line, outMeimeiD1.line, 'Meimei response changes on Day 2');
  assert.notEqual(outHariboD2.line, outHariboD1.line, 'Haribo response changes on Day 2');

  supState.ongoingElectionDay = 3;
  const outTaoD3 = expressCandidateSupport(supState, 'bear-01', { campaign });
  const outMeimeiD3 = expressCandidateSupport(supState, 'bear-03', { campaign });
  const outHariboD3 = expressCandidateSupport(supState, 'bear-04', { campaign });
  assert.equal(new Set([outTaoD1.line, outTaoD2.line, outTaoD3.line]).size, 3, 'Xiaotao has 3 distinct daily lines');
  assert.equal(new Set([outMeimeiD1.line, outMeimeiD2.line, outMeimeiD3.line]).size, 3, 'Meimei has 3 distinct daily lines');
  assert.equal(new Set([outHariboD1.line, outHariboD2.line, outHariboD3.line]).size, 3, 'Haribo has 3 distinct daily lines');

  // Advancing island day within the same campaignDay also unlocks & rotates response
  const islandDayState = { ...freshSave(), player: 'bear-05', day: 1, ongoingElectionDay: 1 };
  const firstIslandDay = expressCandidateSupport(islandDayState, 'bear-01', { campaign });
  islandDayState.day = 2;
  assert.equal(canSupportCandidate('bear-01', islandDayState, { campaign }), true);
  const nextIslandDay = expressCandidateSupport(islandDayState, 'bear-01', { campaign });
  assert.equal(nextIslandDay.supported, true);
  assert.notEqual(nextIslandDay.line, firstIslandDay.line);

  // Pure companionship: does not alter election.js vote calculation
  const elRunA = createElectionState(campaign, 'bear-01');
  const elRunB = createElectionState(campaign, 'bear-01');
  runCampaignActivity(elRunA, campaign, 'speech', 'cafe');
  runCampaignActivity(elRunA, campaign, 'visit', 'grandma');
  runCampaignActivity(elRunA, campaign, 'market');
  runCampaignActivity(elRunB, campaign, 'speech', 'cafe');
  runCampaignActivity(elRunB, campaign, 'visit', 'grandma');
  runCampaignActivity(elRunB, campaign, 'market');
  assert.deepEqual(elRunA.results, elRunB.results);

  // Completing election clears candidateSupport for next term
  recordElectionOutcome(supState, elRunA.results, 'bear-01', campaign);
  assert.deepEqual(supState.candidateSupport, { term: 3, byBear: {} });

  // Corrupt inputs never throw
  assert.doesNotThrow(() => canSupportCandidate('bear-01', null, { campaign: null }));
  assert.doesNotThrow(() => expressCandidateSupport(null, '__proto__', { campaign: null }));
  assert.equal(pickCandidateSupportLine('bear-02', supState, { campaign }), null);
}

// 17. Opening-night election result ceremony (#106): plaza gathering, winner/runner-up/audience personality voices, no-repeat, missed journal/mail fallback
{
  const islandMap = JSON.parse(fs.readFileSync(new URL('../assets/maps/island.json', import.meta.url), 'utf8'));
  const plazaPos = [431, 304];
  const beachPos = [720, 440];
  setCampaignData(campaign);

  // Campaign data checks for ceremony voices
  for (const c of campaign.candidates) {
    assert.ok(typeof c.ceremonyWin === 'string' && c.ceremonyWin.length > 0, `${c.id} has ceremonyWin`);
    assert.ok(typeof c.ceremonyConcede === 'string' && c.ceremonyConcede.includes('{winner}'), `${c.id} has ceremonyConcede`);
  }
  for (const id of ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']) {
    assert.ok(typeof campaign.ceremonyAudience?.[id] === 'string' && campaign.ceremonyAudience[id].length > 0, `${id} has ceremonyAudience`);
  }

  // Before any election: no ceremony triggers and notebook hides ceremony box
  const preState = { ...freshSave(), player: 'bear-02', day: 4, minutes: 1180 };
  assert.equal(evaluateElectionCeremony(preState, { currentRoom: 'island', playerPos: plazaPos, campaign }), null);
  assert.equal(buildElectionCeremonyJournalSummary(preState, { campaign }).shouldShow, false);

  // Finish term 2 election (bear-01 小濤 wins, bear-03 美美 & bear-04 哈瑞寶 run as runners-up)
  const cerState = { ...freshSave(), player: 'bear-02', day: 6, minutes: 1200 };
  const rec2 = recordElectionOutcome(cerState, smartState.results, 'bear-01', campaign);
  assert.equal(rec2.term, 2);
  assert.equal(rec2.electedDay, 6);

  // Blocked while election modal is still open, outside island, far from plaza, or during another activity/ongoing election
  assert.equal(evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: plazaPos, isElectionModalOpen: true, campaign }), null);
  assert.equal(evaluateElectionCeremony(cerState, { currentRoom: 'hall', playerPos: plazaPos, campaign }), null);
  assert.equal(evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: beachPos, campaign }), null);
  assert.equal(evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: plazaPos, isPaused: true, campaign }), null);
  assert.equal(evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: plazaPos, isRallyActive: true, campaign }), null);
  assert.equal(evaluateElectionCeremony({ ...cerState, ongoingElectionDay: 1 }, { currentRoom: 'island', playerPos: plazaPos, campaign }), null);

  // Valid trigger on electedDay at Town Hall plaza (works evening or daytime without time-pressure lockouts)
  const script2 = evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: plazaPos, campaign });
  assert.ok(script2, 'Ceremony should trigger once modal closes on electedDay at plaza');
  assert.equal(script2.term, 2);
  assert.equal(script2.mayorId, 'bear-01');
  assert.equal(script2.stageSlots.length, 3);
  assert.equal(script2.stageSlots[0].bearId, 'bear-01');
  assert.equal(script2.stageSlots[0].role, 'winner');
  assert.ok(script2.runnerUpIds.includes('bear-03') && script2.runnerUpIds.includes('bear-04'));

  for (const s of [...script2.stageSlots, ...script2.audienceSlots]) {
    assert.equal(walkable(islandMap, ...s.point), true, `Ceremony spot ${s.point} must be walkable`);
  }
  assert.equal(walkable(islandMap, ...script2.entryPoint), true, 'Ceremony entryPoint must be walkable');

  const winTurn = script2.turns.find(t => t.role === 'winner');
  const runnerTurns = script2.turns.filter(t => t.role === 'runnerUp');
  const audTurns = script2.turns.filter(t => t.role === 'audience');
  assert.equal(winTurn?.speaker, 'bear-01');
  assert.equal(runnerTurns.length, 2);
  assert.ok(audTurns.length >= 1);
  // Check personality-matched reactions & zero percentage anxiety
  const meimeiConcede = runnerTurns.find(t => t.speaker === 'bear-03');
  const hariboConcede = runnerTurns.find(t => t.speaker === 'bear-04');
  assert.match(meimeiConcede.text, /楓葉|水彩|花/);
  assert.match(meimeiConcede.text, /小濤/);
  assert.match(hariboConcede.text, /聽見|安靜/);
  assert.match(hariboConcede.text, /小濤/);
  for (const t of script2.turns) {
    assert.equal(t.text.includes('%'), false, 'Ceremony speeches must avoid support-% anxiety');
  }

  // Also test Xiaotao losing when Meimei wins (小濤慌張後釋懷)
  const meimeiWinState = { ...freshSave(), player: 'bear-05', day: 7, minutes: 580 };
  const recMeimei = recordElectionOutcome(meimeiWinState, meimeiRun.results, 'bear-03', campaign);
  assert.equal(recMeimei.mayorId, 'bear-03');
  const scriptMeimei = evaluateElectionCeremony(meimeiWinState, { currentRoom: 'island', playerPos: plazaPos, campaign });
  assert.ok(scriptMeimei, 'Daytime ceremony also triggers without time-pressure gate');
  const taoConcede = scriptMeimei.turns.find(t => t.role === 'runnerUp' && t.speaker === 'bear-01');
  assert.ok(taoConcede, 'Xiaotao appears as runner-up when Meimei wins');
  assert.match(taoConcede.text, /慌.*放心|慌/);
  assert.match(taoConcede.text, /紅毛熊美美/);

  // Missed ceremony fallback: BEFORE recording live trigger, notebook & election-result letter both expose summary
  const missedCerJournal = buildElectionCeremonyJournalSummary(cerState, { campaign });
  assert.equal(missedCerJournal.shouldShow, true);
  assert.equal(missedCerJournal.watchedLive, false);
  assert.equal(missedCerJournal.term, 2);
  assert.equal(missedCerJournal.winnerSpeech.bearId, 'bear-01');
  assert.equal(missedCerJournal.runnerUpReactions.length, 2);
  assert.ok(missedCerJournal.cheerNote?.line);

  const cerMail = triggerEventLetter(cerState, 'election-result', {
    day: 6,
    term: rec2.term,
    mayorId: rec2.mayorId,
    mayorName: rec2.mayorName,
    winnerRate: rec2.winnerRate,
    standings: rec2.standings,
    campaign
  });
  assert.equal(cerMail.triggered, true);
  assert.ok(cerMail.letter.pages.length >= 3 && cerMail.letter.pages.length <= 4);
  assert.ok(cerMail.letter.pages.join('\n').includes('開票之夜感言'));
  assert.ok(cerMail.letter.pages.join('\n').includes('候選人溫暖回應'));

  // Recording ceremony prevents repeating for same term (same day or later day)
  recordElectionCeremony(cerState, script2);
  assert.equal(cerState.electionCeremony.celebratedTerm, 2);
  assert.equal(evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: plazaPos, campaign }), null, 'Same term must not re-trigger');
  const watchedCerJournal = buildElectionCeremonyJournalSummary(cerState, { campaign });
  assert.equal(watchedCerJournal.watchedLive, true);

  // Moving to next day also does not trigger old missed ceremony
  const nextDayMissed = { ...meimeiWinState, day: 8 };
  assert.equal(evaluateElectionCeremony(nextDayMissed, { currentRoom: 'island', playerPos: plazaPos, campaign }), null);
  assert.equal(buildElectionCeremonyJournalSummary(nextDayMissed, { campaign }).shouldShow, true);

  // Completing term 3 unlocks ceremony again for term 3
  cerState.day = 10;
  recordElectionOutcome(cerState, meimeiRun.results, 'bear-03', campaign);
  const script3 = evaluateElectionCeremony(cerState, { currentRoom: 'island', playerPos: plazaPos, campaign });
  assert.ok(script3 && script3.term === 3 && script3.mayorId === 'bear-03');

  // Preserve residentDialogue(...)[0] priority order (mayor & campaign [0] unchanged)
  assert.match(residentDialogue(xiaotao, { ...cerState, election: rec2 })[0], /第 2 屆小熊島長 小濤/);
  assert.match(residentDialogue(xiaotao, { ...cerState, ongoingElectionDay: 1 })[0], /選戰第 1 天開始了/);

  // Summary cap & corrupt input safety
  for (let k = 0; k < 5; k++) {
    recordElectionCeremony(cerState, { term: 10 + k, islandDay: 20 + k, mayorId: 'bear-01', mayorName: '小濤', runnerUpIds: ['bear-03', 'bear-04'] });
  }
  assert.equal(cerState.electionCeremony.summaries.length, MAX_ELECTION_CEREMONY_SUMMARIES);
  assert.doesNotThrow(() => canStartElectionCeremony(null, {}));
  assert.doesNotThrow(() => buildElectionCeremonyJournalSummary({ election: { mayorId: '__proto__' }, electionCeremony: 'bad' }, { campaign: null }));
  assert.deepEqual(resolveCeremonyStandings({ mayorId: 'bear-01', standings: [] }, campaign).runnersUp.map(r => r.bearId), ['bear-03', 'bear-04']);
}

// 18. Mayor inauguration first day in Town Hall (#107): hall-3f office-hour mini-event, policy kickoff connection, once/term, missed notebook fallback, mayor schedule preserved
{
  const hall3f = JSON.parse(fs.readFileSync(new URL('../assets/interiors/hall-3f.json', import.meta.url), 'utf8'));
  setCampaignData(campaign);

  // Campaign data checks for all 5 bears (personality voices, no % anxiety)
  for (const id of ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']) {
    const mLine = campaign.inaugurationDay?.mayorSpeeches?.[id];
    const cLine = campaign.inaugurationDay?.residentCongrats?.[id];
    assert.ok(typeof mLine === 'string' && mLine.length > 0 && !mLine.includes('%'), `${id} has clean mayorSpeeches`);
    assert.ok(typeof cLine === 'string' && cLine.length > 0 && !cLine.includes('%'), `${id} has clean residentCongrats`);
  }

  // Before any election: no inauguration triggers and notebook hides inauguration box
  const preInaug = { ...freshSave(), player: 'bear-02', day: 3, minutes: 540 };
  assert.equal(isMayorInaugurationDay(preInaug), false);
  assert.equal(evaluateMayorInauguration(preInaug, { currentRoom: 'hall-3f', campaign }), null);
  assert.equal(buildMayorInaugurationJournalSummary(preInaug, { campaign }).shouldShow, false);

  // Complete term 2 election (bear-01 小濤 wins on day 6) during office hours (minutes: 600 = 10:00)
  const inaugState = { ...freshSave(), player: 'bear-02', day: 6, minutes: 600 };
  const term2InaugRec = recordElectionOutcome(inaugState, smartState.results, 'bear-01', campaign);
  assert.equal(term2InaugRec.term, 2);
  assert.equal(isMayorInaugurationDay(inaugState), true);

  // Blocked outside hall-3f, outside office hours (evening/night preserve existing schedule!), during modal/petition/ongoing campaign
  assert.equal(evaluateMayorInauguration(inaugState, { currentRoom: 'hall', campaign }), null);
  assert.equal(evaluateMayorInauguration(inaugState, { currentRoom: 'island', campaign }), null);
  assert.equal(evaluateMayorInauguration({ ...inaugState, minutes: 479 }, { currentRoom: 'hall-3f', campaign }), null);
  assert.equal(evaluateMayorInauguration({ ...inaugState, minutes: 1020 }, { currentRoom: 'hall-3f', campaign }), null, 'Evening mayor leaves office per existing schedule');
  assert.equal(evaluateMayorInauguration({ ...inaugState, minutes: 1260 }, { currentRoom: 'hall-3f', campaign }), null, 'Night mayor goes home per existing schedule');
  assert.equal(evaluateMayorInauguration(inaugState, { currentRoom: 'hall-3f', isElectionModalOpen: true, campaign }), null);
  assert.equal(evaluateMayorInauguration(inaugState, { currentRoom: 'hall-3f', isMayorPetitionActive: true, campaign }), null);
  assert.equal(evaluateMayorInauguration({ ...inaugState, ongoingElectionDay: 1 }, { currentRoom: 'hall-3f', campaign }), null);

  // Existing mayor office hours / evening / night schedule rules remain untouched
  assert.equal(residentLocationFor('bear-01', inaugState), 'hall-3f');
  assert.equal(residentLocationFor('bear-01', { ...inaugState, minutes: 1080 }), 'beach');
  assert.equal(residentLocationFor('bear-01', { ...inaugState, minutes: 1260 }), 'home-2');

  // Missed event fallback BEFORE watching live: notebook already shows inauguration speech, resident congrats & connected policy effects
  const missedInaugJournal = buildMayorInaugurationJournalSummary(inaugState, { campaign });
  assert.equal(missedInaugJournal.shouldShow, true);
  assert.equal(missedInaugJournal.watchedLive, false);
  assert.equal(missedInaugJournal.isInaugurationDay, true);
  assert.equal(missedInaugJournal.term, 2);
  assert.equal(missedInaugJournal.mayorSpeech.bearId, 'bear-01');
  assert.ok(missedInaugJournal.congratsReaction?.line.includes('小濤'));
  assert.deepEqual(missedInaugJournal.policyEffects.map(p => p.id), ['festival', 'cafe', 'transit']);
  assert.match(missedInaugJournal.policyKickoffLine, /島嶼節慶.*咖啡館擴建.*交通改善/);

  // Hall notice mentions inauguration day & policy start
  assert.ok(hallNoticeLines('基礎公告', inaugState).some(l => l.includes('市長就職第一天') && l.includes('小濤')));

  // Valid live trigger in hall-3f during office hours on electedDay
  const scriptInaug = evaluateMayorInauguration(inaugState, { currentRoom: 'hall-3f', campaign });
  assert.ok(scriptInaug, 'Inauguration triggers in hall-3f during office hours on electedDay');
  assert.equal(scriptInaug.term, 2);
  assert.equal(scriptInaug.mayorId, 'bear-01');
  assert.ok(scriptInaug.congratulatorId && scriptInaug.congratulatorId !== 'bear-01');
  assert.equal(walkable(hall3f, ...scriptInaug.entryPoint), true, 'Inauguration entryPoint must be walkable in hall-3f');
  assert.equal(walkable(hall3f, ...scriptInaug.standPoint), true, 'Inauguration standPoint must be walkable in hall-3f');
  assert.equal(walkable(hall3f, ...scriptInaug.exitPoint), true, 'Inauguration exitPoint must be walkable in hall-3f');
  assert.equal(scriptInaug.turns.some(t => t.role === 'mayor' && t.speaker === 'bear-01'), true);
  assert.equal(scriptInaug.turns.some(t => t.role === 'congratulator' && t.speaker === scriptInaug.congratulatorId), true);
  assert.equal(scriptInaug.turns.some(t => t.role === 'policyStart' && t.text.includes('島嶼節慶')), true);
  for (const t of scriptInaug.turns) {
    assert.equal(t.text.includes('%'), false, 'Inauguration lines must avoid support-% anxiety');
  }

  // Works cleanly even when player IS the newly elected mayor
  const playerMayorState = { ...inaugState, player: 'bear-01' };
  const playerMayorScript = evaluateMayorInauguration(playerMayorState, { currentRoom: 'hall-3f', campaign });
  assert.ok(playerMayorScript && playerMayorScript.congratulatorId && playerMayorScript.congratulatorId !== 'bear-01');

  // Record inauguration -> triggers only once per term
  recordMayorInauguration(inaugState, scriptInaug);
  assert.equal(inaugState.mayorInauguration.celebratedTerm, 2);
  assert.equal(evaluateMayorInauguration(inaugState, { currentRoom: 'hall-3f', campaign }), null, 'Same term must not re-trigger');
  assert.equal(buildMayorInaugurationJournalSummary(inaugState, { campaign }).watchedLive, true);

  // Moving to next day does not trigger old missed inauguration, while notebook keeps summary
  const nextDayInaug = { ...freshSave(), player: 'bear-02', day: 7, minutes: 600, election: term2InaugRec };
  assert.equal(isMayorInaugurationDay(nextDayInaug), false);
  assert.equal(evaluateMayorInauguration(nextDayInaug, { currentRoom: 'hall-3f', campaign }), null);
  const nextDayJournal = buildMayorInaugurationJournalSummary(nextDayInaug, { campaign });
  assert.equal(nextDayJournal.shouldShow, true);
  assert.equal(nextDayJournal.watchedLive, false);
  assert.equal(nextDayJournal.isInaugurationDay, false);

  // Completing term 3 unlocks inauguration event again for term 3
  inaugState.day = 9;
  recordElectionOutcome(inaugState, meimeiRun.results, 'bear-03', campaign);
  const scriptInaug3 = evaluateMayorInauguration(inaugState, { currentRoom: 'hall-3f', campaign });
  assert.ok(scriptInaug3 && scriptInaug3.term === 3 && scriptInaug3.mayorId === 'bear-03');
  assert.equal(scriptInaug3.turns.some(t => t.role === 'policyStart' && t.text.includes('公園改善')), true);

  // Resident dialogue includes inauguration / congrats while preserving mayor & ongoing election [0] priority
  assert.match(residentDialogue(xiaotao, { ...inaugState, election: term2InaugRec, day: 6 })[0], /第 2 屆小熊島長 小濤/);
  assert.ok(residentDialogue(xiaotao, { ...inaugState, election: term2InaugRec, day: 6 }, { room: 'hall-3f' }).some(l => l.includes('正式上任第 2 屆市長的第一天')));
  assert.ok(residentDialogue(pangpang, { ...inaugState, election: term2InaugRec, day: 6 }).some(l => l.includes('小濤 市長')));

  // Summary cap & corrupt input safety
  for (let k = 0; k < 5; k++) {
    recordMayorInauguration(inaugState, { term: 20 + k, islandDay: 30 + k, mayorId: 'bear-01', mayorName: '小濤', congratulatorId: 'bear-02', mayorPolicies: ['cafe'] });
  }
  assert.equal(inaugState.mayorInauguration.summaries.length, MAX_MAYOR_INAUGURATION_SUMMARIES);
  assert.doesNotThrow(() => canStartMayorInauguration(null, {}));
  assert.doesNotThrow(() => buildMayorInaugurationJournalSummary({ election: { mayorId: '__proto__' }, mayorInauguration: 'bad' }, { campaign: null }));
}

console.log('Election V2, V2.1, Leaderboard, Haribo sizing, 5th Bear zion, Past-Mayor Chronicle (#97), Schedule Hints (#103), Policy Rally (#104), Candidate Support (#105), Opening-Night Ceremony (#106) & Mayor Inauguration Day (#107) tests passed!');
