import { walkable, findPath } from './collision.mjs?v=82';
import { moveOnFoot, faceAlong, gaitFrame, seatMotion, planWalkerRoute, clearWalkerRoute, stepWalkerRoute, planCompanionStroll, planPlayerFollowStep, computeFollowCenter, clampCameraScroll, islandInitialZoom } from './movement.mjs?v=100';
import { composeWalkingSheet, seatJoints, paintSeatPose, blendSeatIllustration, clothingAnchorProfile, paintClothingAccessory } from './walking-art.js?v=036';
import { controls } from './controls.js?v=100';
import { environment } from './environment.js?v=85';
import { scenery, floorDetails, renderMilestoneDecor, renderHarborVisitor, renderDailySurprise, renderHallCollectionWall, groundShadowSize, canopyAnchorDepth, computeForegroundAlpha, renderForegroundShrubs, createCritterTextures, spawnIslandCritters, updateIslandCritters, hitTestCritter } from './scenery.js';
import { bindInterface } from './interface.js?v=85';
import { readSave, writeSave, resolveSaveLocation, readAlbum, trySaveAlbumPhoto, deleteAlbumPhoto, MAX_ALBUM_PHOTOS, recordElectionOutcome } from './save.js?v=85';
import { islandSound, MUSIC_TRACKS } from './audio.js?v=85';
import { TREASURES, MARATHON_CHECKPOINT_INDICES, SHOP_TREATS, ARTISAN_TREATS, BEAR_KEEPSAKES, EMOTES, POSTCARD_STAMPS, TRACK_GATES, TRACK_BOOST_SPOTS, TRACK_RIVALS, FISH_CATALOG, BEACH_HUNT_SPOTS, BEACH_SHELLS, EFFECT_ASSETS, INDOOR_BEAR_VISITS, FOUNTAIN_FORTUNES, formatRunTime, dailyFindsForRoom, dailyTreatForShop, dailyShopSpecial, shopMenuForPeriod, treatById, dailyWishForBear, giftReaction, residentDialogue, pickPlayerDialogueChoices, residentSchedule, setResidents, setResidentSchedules, setResidentInteractions, setResidentLocationDialogues, setWeatherMoodDialogues, setStargazeDialogues, setMorningDreamDialogues, markMorningDreamTalked, setWalkChallengeDialogues, setMayorPetitions, setApproachDialogues, setCampaignData, setHiddenSpots, setShopSpecials, setClothingCatalog, setIslandMilestones, setHarborVisitors, harborVisitorForDay, harborVisitorDialogue, setDailySurprises, dailySurpriseForDay, recordDailySurprise, buildHallCollectionShowcase, buildPhotoMetadata, computeMayorSeatPlacement, DEFAULT_PLAYER_STROLL_MAX_SECONDS, canInviteResidentStroll, pickPlayerStrollLandmarks, evaluatePlayerStrollStatus, pickPlayerStrollLine, createFishingSession, advanceFishingSession, evaluateFishingReel, createGatherFeedback, advanceGatherFeedback, createGatherNotifyThrottler, unlockedIslandDecorations, clothingItems, clothingItemById, sanitizeOutfit, effectiveOutfit, getClothingShopHighlights, pickOutfitCommentLine, markOutfitCommented, resolveClothingImage, resolveClothingWearArt, clothingAssetTextureKey, getHiddenSpots, findNearbyHiddenSpot, recordHiddenSpotDiscovery, countDiscoveredHiddenSpots, residentPersonalitySummary, evaluateResidentEncounter, evaluateCompanionStroll, canResidentInteract, isOutdoorRoom, isMayorOfficeHours, evaluateMayorPetition, evaluateMayorInauguration, recordMayorInauguration, policyRallyWindowFor, isNearTownHallPlaza, evaluatePolicyRally, recordPolicyRally, evaluateElectionCeremony, recordElectionCeremony, approachTimingFor, canResidentApproachPlayer, evaluateResidentApproach, recordResidentApproach, residentActivityFor, nextMailboxLetter, triggerEventLetter, recordWeatherAndCheckRainLetter, markEventLetterRead, predictWeatherForDay, resolveTomorrowWeather, getTomorrowWeatherForecast, buildTrackMetrics, sampleTrackLoop, distanceToTrack, pickRandomCatch, pickFishingLine, countCaughtFish, recordFishCatch, countCollectedTreasures, periodFromMinutes, dailyGoalsForDay, ensureDailyGoalsState, completeDailyWishGoal, residentLocationFor, currentMayorId, indoorVisitForBear, hallNoticeLines, buildMayorHistoryRecords, hasMayorPolicy, scenePolicyEffectHints, LIBRARY_EXCERPTS, dailyEventForDay, recordLeaderboardRun, createWalkChallengeSession, advanceWalkChallenge, recordWalkChallengeCompletion, pickWalkChallengeCongrats, deriveResidentPose, createResidentSyncManager, deriveResidentIdleAction, evaluateResidentIdlePose, getAcceptedNickname, recordResidentInteraction, evaluateNicknameProposal, acceptNicknameProposal, declineNicknameProposal, resolveItemImage, resolveEffectImage, recordWeeklyMilestone, seasonForDay, consumeHolidayBannerNotice, pickWakeUpDreamPrompt, buildYesterdayRecapSnapshot, recordDreamJournalEntry, buildIslandDiarySnapshot, recordIslandDiaryEntry, roomTracesForVisit, recordRoomTraceVisit, countRoomTracesSeen, MAX_ROOM_TRACES, sendLocationPostcard, advancePostcardReplies, deliverDuePostcardReplies, resetPostcardDay, POSTCARD_REPLY_DELAY_MINUTES, CANDIDATE_SUPPORT_LABEL, canSupportCandidate, expressCandidateSupport } from './activities.js?v=85';
import { mountElectionUi } from './election-ui.js?v=85';
import { createMultiplayer, applyWorldSync } from './multiplayer.js?v=67';

const asset = path => path;
const bust = p => (typeof p === 'string' && !p.startsWith('data:') && !p.includes('?')) ? p + '?v=98' : p;
const scaleForProfile = (profile, roomHeight) => (profile.sizeScale ?? 1)
  * (roomHeight ? roomHeight / (profile.displayHeight * ((profile.bodyHeight ?? profile.frameHeight) / profile.frameHeight)) : 1);
const data = async path => {
  const response = await fetch(path,{cache:'no-cache'});
  if (!response.ok) throw new Error(path + ' · ' + response.status);
  return response.json();
};
const loading = document.querySelector('#loading');
const distance = (x,y,[px,py]) => Math.hypot(px-x,py-y);
const weatherNames = {sunny:'晴天',cloudy:'陰天',rain:'雨天'};
const isIndoors = scene => scene.id !== 'island' && scene.kind !== 'outdoor';

async function start() {
  if (!window.Phaser) throw new Error('找不到 Phaser 3');
  const [map, locations, residents, schedules, interactions, locationDialogues, weatherMoodDialogues, stargazeDialogues, morningDreamDialogues, walkChallengeDialogues, mayorPetitions, approachDialogues, canopies, effects, decoration, hiddenSpotsData, milestonesData, shopSpecialsData, clothingData, harborVisitorsData, dailySurprisesData, roomIds, campaign] = await Promise.all([
    data('assets/maps/island.json'), data('assets/buildings/locations.json'),
    data('assets/characters/residents.json'), data('assets/characters/schedules.json'),
    data('assets/characters/interactions.json').catch(() => null),
    data('assets/characters/location-dialogues.json').catch(() => null),
    data('assets/characters/weather-moods.json').catch(() => null),
    data('assets/characters/stargaze-dialogues.json').catch(() => null),
    data('assets/characters/morning-dreams.json').catch(() => null),
    data('assets/characters/walk-challenge.json').catch(() => null),
    data('assets/characters/mayor-petitions.json').catch(() => null),
    data('assets/characters/approach-dialogues.json').catch(() => null),
    data('assets/plants/canopies.json'),
    data('assets/animations/ambient.json'), data('assets/scenery/island.json'),
    data('assets/scenery/hidden-spots.json').catch(() => []),
    data('assets/scenery/milestones.json').catch(() => null),
    data('assets/buildings/shop-specials.json').catch(() => null),
    data('assets/characters/clothing.json').catch(() => null),
    data('assets/characters/harbor-visitors.json').catch(() => null),
    data('assets/scenery/daily-surprises.json').catch(() => null),
    data('assets/interiors/rooms.json'),
    data('assets/election/campaign.json')
  ]);
  setResidents(residents);
  setResidentSchedules(schedules);
  setResidentInteractions(interactions);
  setResidentLocationDialogues(locationDialogues);
  setWeatherMoodDialogues(weatherMoodDialogues);
  setStargazeDialogues(stargazeDialogues);
  setMorningDreamDialogues(morningDreamDialogues);
  setWalkChallengeDialogues(walkChallengeDialogues);
  setMayorPetitions(mayorPetitions);
  setApproachDialogues(approachDialogues);
  setCampaignData(campaign);
  setHiddenSpots(hiddenSpotsData);
  setIslandMilestones(milestonesData);
  setShopSpecials(shopSpecialsData);
  setClothingCatalog(clothingData);
  setHarborVisitors(harborVisitorsData);
  setDailySurprises(dailySurprisesData);
  const [rooms, profiles] = await Promise.all([
    Promise.all(roomIds.map(id => data('assets/interiors/' + id + '.json'))),
    Promise.all([...new Set(residents.map(r => r.sprite))].map(async path => [path,await data(path)]))
  ]);
  const roomById = new Map(rooms.map(room => [room.id,room]));
  const topLevelRoomFor = roomId => {
    let cur = roomById.get(roomId);
    while (cur?.parent && roomById.has(cur.parent)) cur = roomById.get(cur.parent);
    return cur ?? null;
  };
  const roomNameById = new Map([['island','小熊島'],...rooms.map(room => [room.id,room.name])]);
  const characters = new Map(profiles);
  const bears = residents.filter(r => r.playable).map(bear => ({...bear,portrait:bust(asset(bear.portrait))}));
  const bearById = new Map(bears.map(bear => [bear.id,bear]));
  const state = readSave();
  // An in-progress election modal never survives a full page reload.
  state.ongoingElectionDay = 0;
  const sound = islandSound();
  sound.setVolume(state.settings?.volume ?? 0.8);
  const initialSpawn = resolveSaveLocation(state, map, roomById, walkable);
  const exitById = new Map(rooms.filter(room => room.exit)
    .map(room => [room.id,{name:'出入口',label:'回到島上',point:room.exit,kind:'exit'}]));
  if (!bears.some(bear => bear.id === state.player)) state.player = null;
  map.id = 'island';
  const outdoorItems = [
    ...decoration.props.filter(([type]) => type === 'bench' || type === 'post' || type === 'sign')
      .map(([type,x,y],idx) => type === 'bench' ?
        {name:'島邊長椅 #' + (idx + 1),label:'坐下休息',point:[x,y+5],seat:[x,y-5],seatView:'front',kind:'rest',
          seats:[{point:[x-7,y+5],seat:[x-7,y-5]},{point:[x+7,y+5],seat:[x+7,y-5]}],
          text:'坐一會兒。遠處的帆船隨著海浪輕輕搖晃。'} :
        {name:type === 'post' ? '廣場郵筒' : '步道路標',label:'閱讀',point:[x,y-3],kind:'read',
          text:type === 'post' ? '今天的郵筒空空的。下次來，也許會有一封信。' : '沿著淺色步道可繞島一圈。環島路線記錄在市政廳。'}),
    { name: '南岸碼頭釣魚', label: '碼頭拋竿釣魚', point: [435, 530], kind: 'read', text: '清澈的南岸海水就在木棧道下，好多小魚在木柱邊閃閃游動！' },
    { name: '中央廣場許願噴泉', label: '向噴泉投幣許願', point: [430, 336], kind: 'wish', text: '陽光灑落噴泉的水霧上，聽說投下硬幣就能求得今日的島嶼好運！' }
  ];
  const resolveMusicTrack = scene => {
    if (state.music !== 'auto') return state.music;
    const id = scene.current?.id;
    if (id === 'cafe' || id === 'bakery' || id === 'grocer' || id === 'clothing-shop') return 'cafe';
    if (id === 'lighthouse') return 'waltz';
    const m = state.minutes ?? 495;
    if (m >= 1160 || m < 330) return 'lullaby';
    if (m >= 1000 && m < 1090) return 'waltz';
    if (m >= 1090 && m < 1160) return 'ghibli';
    return 'canon';
  };
  const restoreSound = scene => sound(state.sound,state.weather,isIndoors(scene.current),resolveMusicTrack(scene));

  class Island extends Phaser.Scene {
    preload() {
      this.load.image('island','assets/maps/island.webp');
      for (const [i] of canopies.entries()) this.load.image('canopy-' + i,'assets/plants/canopy-' + i + '.webp');
      for (const [i, place] of locations.entries()) {
        if (place.art) this.load.image('building-' + i,place.art.image);
        if (place.groundPatch) this.load.image('ground-' + i,place.groundPatch.image);
      }
      for (const room of rooms) {
        this.load.image('room-' + room.id, bust(asset(room.image)));
        for (const item of room.interactions ?? []) {
          for (const ov of Object.values(item.bed?.overlays ?? {})) {
            this.load.image(ov.image, bust(asset(ov.image)));
          }
        }
      }
      for (const [path,profile] of profiles) {
        if (profile.proceduralSteps) this.load.image(path, bust(asset(profile.image)));
        else this.load.spritesheet(path, bust(asset(profile.image)), {frameWidth:profile.frameWidth,frameHeight:profile.frameHeight});
        for (const image of Object.values(profile.seatIllustrations ?? {})) this.load.image(image, bust(asset(image)));
        if (profile.sleepIllustration) this.load.image(profile.sleepIllustration, bust(asset(profile.sleepIllustration)));
        if (profile.sleepBody) this.load.image(profile.sleepBody.image, bust(asset(profile.sleepBody.image)));
      }
      for (const shell of BEACH_SHELLS) {
        const img = resolveItemImage(shell);
        if (img) this.load.image('item-shell-' + shell.id, bust(asset(img)));
      }
      for (const treasure of TREASURES) {
        const img = resolveItemImage(treasure);
        if (img) this.load.image('item-treasure-' + treasure.id, bust(asset(img)));
      }
      for (const fish of FISH_CATALOG) {
        const img = resolveItemImage(fish);
        if (img) this.load.image('item-fish-' + fish.id, bust(asset(img)));
      }
      for (const treat of [...SHOP_TREATS, ...ARTISAN_TREATS]) {
        const img = resolveItemImage(treat);
        if (img) this.load.image('item-treat-' + treat.id, bust(asset(img)));
      }
      for (const key of Object.keys(EFFECT_ASSETS)) {
        const img = resolveEffectImage(key);
        if (img) this.load.image('fx-' + key, bust(asset(img)));
      }
      const queuedClothingPaths = new Set();
      for (const item of clothingItems()) {
        const paths = [
          resolveClothingImage(item),
          ...['down', 'left', 'right', 'up'].map(f => resolveClothingWearArt(item, f)?.path)
        ];
        for (const p of paths) {
          if (!p || queuedClothingPaths.has(p)) continue;
          queuedClothingPaths.add(p);
          const key = clothingAssetTextureKey(p);
          if (key) this.load.image(key, bust(asset(p)));
        }
      }
      this.load.on('loaderror', file => {
        if (file?.key?.startsWith('item-') || file?.key?.startsWith('fx-') || file?.key?.startsWith('clothing-')) return;
        loading.textContent = '素材載入失敗 · ' + file.src;
      });
    }

    create() {
      if (!this.textures.exists('island') || !profiles.every(([path]) => this.textures.exists(path))) return;
      for (const [path,profile] of profiles) {
        if (!profile.proceduralSteps) continue;
        const sheet = composeWalkingSheet(this.textures.get(path).getSourceImage(),profile);
        this.textures.remove(path);
        this.textures.addSpriteSheet(path,sheet,{frameWidth:profile.frameWidth,frameHeight:profile.frameHeight});
      }
      this.current = map;
      this.sceneHeight = map.size[1];
      this.floorScale = 1;
      this.world = [];
      this.facing = 'down';
      this.position = {x:map.spawn[0],y:map.spawn[1]};
      const groundShadowTex = this.textures.createCanvas('ground-shadow', 64, 32);
      const gsCtx = groundShadowTex.context;
      gsCtx.save();
      gsCtx.scale(1, 0.5);
      const gsBrush = gsCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      gsBrush.addColorStop(0, 'rgba(46, 56, 44, 0.42)');
      gsBrush.addColorStop(0.54, 'rgba(46, 56, 44, 0.22)');
      gsBrush.addColorStop(1, 'rgba(46, 56, 44, 0)');
      gsCtx.fillStyle = gsBrush;
      gsCtx.fillRect(0, 0, 64, 64);
      gsCtx.restore();
      groundShadowTex.refresh();
      createCritterTextures(this);
      this.weatherShadowFactor = 1;
      this.shadow = this.add.image(0, 0, 'ground-shadow').setOrigin(0.5, 0.55);
      this.player = this.add.sprite(0,0,profiles[0][0]);
      this.accessories = {};
      this.tryOnOutfit = null;
      this.quiltCanvas = this.textures.createCanvas('sleep-quilt',1,1);
      this.sleepBodyCanvas = this.textures.createCanvas('sleep-body-tinted',1,1);
      this.bedCoverCanvas = this.textures.createCanvas('sleep-room-cover',1,1);
      this.drapedCoverCanvas = this.textures.createCanvas('sleep-draped-cover',1,1);
      this.sleepingPlayer = this.add.image(0,0).setOrigin(1,1).setVisible(false);
      this.sleepShadow = this.add.ellipse(0,0,105,15,0x29313c,.24).setVisible(false);
      this.sleepCover = this.add.image(0,0,'sleep-room-cover').setOrigin(0,0).setVisible(false);
      this.sleepOverlay = this.add.image(0,0).setOrigin(0,0).setVisible(false);
      this.remoteSleepOverlay = this.add.image(0,0).setOrigin(0,0).setVisible(false);
      const {frameWidth,frameHeight} = profiles[0][1];
      this.seatCanvas = this.textures.createCanvas('seat-pose',frameWidth,frameHeight);
      this.seatedPlayer = this.add.image(0,0,'seat-pose').setVisible(false);
      const contact = this.textures.createCanvas('seat-contact',64,64);
      const brush = contact.context.createRadialGradient(32,32,0,32,32,31);
      brush.addColorStop(0,'rgba(52, 38, 30, .7)');
      brush.addColorStop(.5,'rgba(52, 38, 30, .48)');
      brush.addColorStop(1,'rgba(52, 38, 30, 0)');
      contact.context.fillStyle = brush;
      contact.context.fillRect(0,0,64,64);
      contact.refresh();
      this.seatShadow = this.add.image(0,0,'seat-contact').setVisible(false);
      this.sleepPillowShadow = this.add.image(0,0,'seat-contact').setVisible(false);
      this.sandLayer = this.add.graphics().setDepth(0.4);
      this.sandPrints = [];
      this.transitPuffs = [];
      this.trackMetrics = buildTrackMetrics();
      this.trackGraphics = this.add.graphics().setDepth(0.55);
      this.trackRace = null;
      this.trackRivalIdx = 0;
      this.fishing = null;
      this.ovenGame = null;
      this.beachHunt = null;
      this.marker = this.add.graphics().setDepth(900);
      this.sparkleLayer = this.add.graphics().setDepth(895);
      this.sparkleSprites = [];
      this.selection = this.add.graphics().setDepth(901);
      this.route = this.add.graphics().setDepth(0.6).setVisible(false);
      this.route.lineStyle(3,0xfff5d2,0.8).beginPath();
      decoration.marathon.forEach(([x,y],i) => i ? this.route.lineTo(x,y) : this.route.moveTo(x,y));
      this.route.strokePath();
      this.route.lineStyle(1.2,0x9f5c42,0.83).beginPath();
      decoration.marathon.forEach(([x,y],i) => i ? this.route.lineTo(x,y) : this.route.moveTo(x,y));
      this.route.strokePath();
      this.showRoute = false;
      this.lighthousePulseUntil = 0;
      this.talkingResident = null;
      this.activeEncounters = [];
      this.activeStrolls = [];
      this.playerStroll = null;
      this.residentEncounterCooldowns = new Map();
      this.mayorPetition = null;
      this.mayorPetitionCooldown = null;
      this.mayorInauguration = null;
      this.policyRally = null;
      this.policyRallyCheckAt = 0;
      this.electionCeremony = null;
      this.electionCeremonyCheckAt = 0;
      this.residentApproach = null;
      this.residentApproachCooldownAt = 0;
      this.residentApproachCheckAt = 0;
      this.residentSync = createResidentSyncManager({ offSceneIntervalMinutes: 10 });
      this.residentPoseContext = {
        map,
        getWorld: roomId => (roomId === 'island' ? map : roomById.get(roomId)),
        topLevelRoomFor,
        isWalkable: walkable
      };
      this.stepProgress = 0;
      this.marathon = null;
      this.walkTarget = null;
      this.walkQueue = [];
      this.walkStall = 0;
      this.companion = null;
      this.cozyHearts = [];
      this.gatherFeedbacks = [];
      this.gatherThrottle = createGatherNotifyThrottler(900);
      this.heartTimer = 0;
      this._coSitNotifiedKey = null;
      this.remotePeers = new Map();
      this.playerBubble = null;
      this.playerBubbleUntil = 0;
      this.mpStatus = {connected:false,id:null,island:'main',name:'',count:1,peers:[]};
      this._lastMoved = false;
      this.fit = this.fitZoom();
      this.inputState = controls(this);
      this.ui = bindInterface(state,bears,locations,{
        resolveAsset:p => (typeof p === 'string' && p.trim() && !p.includes('incoming/')) ? bust(asset(p.trim())) : null,
        clearSelection:() => this.selection.clear(),
        onCloseDetails:() => { this.talkingResident = null; },
        onType:() => sound.play('type'),
        onPage:() => sound.play('page'),
        onSettingsChange:next => {
          sound.setVolume(next.volume);
          this.save();
        },
        getTreasures:() => TREASURES,
        getHiddenSpots:() => getHiddenSpots(),
        getDailyGoals:() => {
          const day = state.day ?? 1;
          this.ensureDailyGoals(day);
          const done = new Set(state.dailyGoals.done ?? []);
          return dailyGoalsForDay(day, state).map(g => ({ ...g, done: done.has(g.id) }));
        },
        getFishCatalog:() => FISH_CATALOG,
        triggerOvenBake:() => this.triggerOvenBake(),
        closeOvenGame:() => this.closeOvenGame(),
        getBagSummary:() => {
          const bag = (state.bag ?? []).map(treatById).filter(Boolean);
          return bag.length
            ? '🎒 點心袋（' + bag.length + '/6）：點選點心可直接品嚐，或散步時送給小熊'
            : '🎒 點心袋空空的（可去咖啡廳、麵包店或雜貨店櫃檯領取今日免費點心！）';
        },
        getBagItems:() => (state.bag ?? []).map(treatById).filter(Boolean),
        consumeTreat:idx => this.consumeBagTreat(idx),
        getPhotoStamps:() => POSTCARD_STAMPS,
        getAlbumEntries:() => readAlbum(),
        getAlbumCount:() => readAlbum().length,
        getMaxAlbumCount:() => MAX_ALBUM_PHOTOS,
        saveAlbumEntry:entry => trySaveAlbumPhoto(entry),
        deleteAlbumEntry:id => deleteAlbumPhoto(id),
        sendPostcard:(sceneId, recipientId) => this.sendPostcardFromScene(sceneId, recipientId),
        getFriendshipRows:() => bears.filter(b => b.id !== state.player).map(b => {
          const lv = state.friendship?.[b.id] ?? 0;
          const hearts = '♥'.repeat(lv) + '♡'.repeat(Math.max(0, 5 - lv));
          const wish = dailyWishForBear(b.id, state.day ?? 1);
          const gifted = (state.giftedToday ?? []).includes(b.id);
          const nickname = getAcceptedNickname(b.id, state);
          return b.name + '  ' + hearts + (nickname ? ' · 叫你「' + nickname + '」' : '') + (gifted ? ' · 今日已送禮' : (wish ? ' · 想吃 ' + wish.icon + wish.name : ''));
        }),
        getFriendshipEntries:() => bears.filter(b => b.id !== state.player).map(b => {
          const lv = state.friendship?.[b.id] ?? 0;
          const hearts = '♥'.repeat(lv) + '♡'.repeat(Math.max(0, 5 - lv));
          const wish = dailyWishForBear(b.id, state.day ?? 1);
          const gifted = (state.giftedToday ?? []).includes(b.id);
          const nickname = getAcceptedNickname(b.id, state);
          return {
            bearId: b.id,
            name: b.name,
            portrait: b.portrait,
            wish: !gifted && wish ? wish : null,
            text: b.name + '  ' + hearts + (nickname ? ' · 叫你「' + nickname + '」' : '') + (gifted ? ' · 今日已送禮' : '')
          };
        }),
        getKeepsakes:() => (state.keepsakes ?? []).map(id => {
          const k = Object.values(BEAR_KEEPSAKES).find(x => x.id === id);
          return k ? (k.icon + ' ' + k.name + '（' + k.from + '贈送）') : null;
        }).filter(Boolean),
        isRunning:() => Boolean(this.marathon),
        inPark:() => this.current?.id === 'park',
        startTrackFromBoard:() => this.startTrackRace(),
        toggleMarathon:force => this.toggleMarathon(force),
        walkToPlace:place => this.walkToPlace(place),
        interact:() => this.interact(),
        openElection:() => this.election?.open(),
        getElectionState:() => this.election?.getState?.() ?? null,
        takePhoto:opts => this.takePhoto(opts),
        sendEmote:id => this.mp?.sendEmote(id),
        warpToPeer:peer => this.warpToPeer(peer),
        choose:id => {
          if (!bears.some(bear => bear.id === id)) return;
          if (this.sleep) return;
          if (id === state.player) {
            this.ui.closePickerModal();
            return;
          }
          const holder = this.mp?.isBearTaken(id);
          if (holder) {
            const bearName = bearById.get(id)?.name ?? '這隻小熊';
            this.ui.openPicker('「' + bearName + '」目前正由 ' + holder.name + ' 使用中，請選擇其他小熊！');
            return;
          }
          if (this.mp?.connected) {
            this.mp.claimBear(id, bearById.get(id)?.name);
          } else {
            this.applyClaimedBear(id);
          }
        },
        save:() => this.save(),
        setMpName:name => {
          this.mp?.setName(name);
          this.publishMp(true);
          this.syncMpUi();
        },
        setMpIsland:island => {
          this.mp?.setIsland(island);
          this.syncMpUi();
        },
        getInviteUrl:() => this.mp?.inviteUrl() ?? location.href,
        onOpenMp:() => this.syncMpUi(),
        sendChat:text => this.mp?.sendChat(text),
        toggleRoute:() => {
          this.showRoute = !this.showRoute;
          this.route.setVisible((this.showRoute || Boolean(this.marathon)) && this.current === map);
          return this.showRoute;
        }
      });
      this.mp = createMultiplayer({
        onStatus:status => {
          this.mpStatus = status;
          this.syncMpUi();
          this.syncResidentVisibility();
        },
        onPeerUpdate:peer => this.upsertRemotePeer(peer),
        onPeerJoin:peer => {
          const label = peer.name || bearById.get(peer.bear)?.name || '新朋友';
          this.ui?.pushChatLine('島嶼廣播',label + ' 登上了小熊島！',true);
          sound.play('ding');
        },
        onPeerLeave:(id,gone) => {
          this.removeRemotePeer(id);
          if (gone) {
            const label = gone.name || bearById.get(gone.bear)?.name || '朋友';
            this.ui?.pushChatLine('島嶼廣播',label + ' 離開了小熊島。',true);
          }
        },
        onBearClaimed:msg => {
          if (msg.bear) this.applyClaimedBear(msg.bear);
        },
        onBearConflict:(conflict,taken) => {
          const bearName = bearById.get(conflict.bear)?.name ?? '這隻小熊';
          state.player = null;
          this.mpStatus = {...this.mpStatus,taken:taken || this.mpStatus.taken};
          this.syncMpUi();
          this.ui?.openPicker('「' + bearName + '」目前正由 ' + (conflict.holder || '其他玩家') + ' 使用中，請改選其他小熊！');
        },
        onBearRejected:msg => {
          const bearName = bearById.get(msg.bear)?.name ?? '這隻小熊';
          if (!msg.currentBear) state.player = null;
          else state.player = msg.currentBear;
          this.mpStatus = {...this.mpStatus,taken:msg.taken || this.mpStatus.taken};
          this.syncMpUi();
          this.ui?.openPicker('「' + bearName + '」剛剛被 ' + (msg.holder || '其他玩家') + ' 選走了，請選擇其他小熊！');
        },
        onChat:msg => this.handleChatMessage(msg),
        onEmote:msg => this.handleEmote(msg),
        onWorldSync:(world,isInitial) => {
          const prevW = state.weather;
          const { changed, weatherChanged } = applyWorldSync(state, world);
          if (weatherChanged) {
            this.previousSurpriseWeather = prevW;
            const wBtn = document.querySelector('#weather');
            if (wBtn) wBtn.textContent = weatherNames[state.weather];
            if (!isInitial) {
              const { letterResult } = recordWeatherAndCheckRainLetter(state, { day: state.day, weather: state.weather });
              if (letterResult.triggered) this.save();
            }
            this.syncDailySurprise();
          }
          if (changed) {
            this.syncResidentVisibility();
            this.syncDailySurprise();
            if ((state.sound || state.music !== 'off') && this.soundUnlocked) void restoreSound(this);
            if (!isInitial && world.by) this.ui?.notify(world.by + ' 同步了島上的天氣與時段 ✿');
          }
        }
      });
      this.animateEnvironment = environment(this,effects,state,() => this.save(),() => {
        this.syncResidentVisibility();
        this.syncDailySurprise();
        advancePostcardReplies(state, POSTCARD_REPLY_DELAY_MINUTES);
        this.checkDeliveredPostcardReplies(true);
        if (state.music === 'auto' && this.soundUnlocked) void restoreSound(this);
        this.mp?.sendWorld({weather:state.weather,minutes:state.minutes});
      });
      let viewWidth = this.scale.width;
      let viewHeight = this.scale.height;
      this.scale.on('resize', () => {
        const camera = this.cameras.main;
        const centerX = camera.scrollX + viewWidth/2;
        const centerY = camera.scrollY + viewHeight/2;
        viewWidth = this.scale.width;
        viewHeight = this.scale.height;
        const previousFit = this.fit;
        this.fit = this.fitZoom();
        const minZ = this.minZoom();
        const maxZ = Math.max(2.35,minZ * 2.6,this.fit * 2.8);
        camera.setZoom(Phaser.Math.Clamp(camera.zoom * this.fit / previousFit,minZ,maxZ));
        if (this.inputState?.follow && this.position) {
          camera.centerOn(...this.followCenter(this.position.x, this.position.y * (this.floorScale || 1)));
        } else {
          camera.centerOn(centerX,centerY);
        }
        this.clampCamera();
      });
      const weather = document.querySelector('#weather');
      const audio = document.querySelector('#audio');
      const music = document.querySelector('#music');
      this.soundUnlocked = false;
      const syncMusicBtn = () => {
        if (!music) return;
        const info = MUSIC_TRACKS.find(t => t.id === state.music) ?? MUSIC_TRACKS[0];
        music.textContent = info.label;
        music.setAttribute('aria-pressed',String(state.music !== 'off'));
      };
      weather.textContent = weatherNames[state.weather];
      audio.setAttribute('aria-pressed',String(state.sound));
      syncMusicBtn();
      weather.onclick = () => {
        const names = Object.keys(weatherNames);
        const prevWeather = state.weather;
        this.previousSurpriseWeather = prevWeather;
        state.weather = names[(names.indexOf(state.weather)+1)%names.length];
        weather.textContent = weatherNames[state.weather];
        if (prevWeather === 'rain' && state.weather === 'sunny' && this.position) {
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 34, 'rainbow', '🌈', { targetPx: 36, life: 2.2 });
        }
        const { letterResult } = recordWeatherAndCheckRainLetter(state, { day: state.day, weather: state.weather });
        this.syncResidentVisibility();
        this.syncDailySurprise();
        this.save();
        this.mp?.sendWorld({weather:state.weather,minutes:state.minutes});
        if ((state.sound || state.music !== 'off') && this.soundUnlocked) void restoreSound(this);
        if (letterResult.triggered) {
          this.ui?.notify('🌧️ 連續雨天了，廣場郵筒收到「' + letterResult.letter.senderName + '」的問候來信 ✉️');
        }
      };
      audio.onclick = async () => {
        this.soundUnlocked = true;
        state.sound = !state.sound;
        audio.setAttribute('aria-pressed',String(state.sound));
        const wanted = state.sound;
        if (wanted && !await restoreSound(this) && state.sound === wanted) {
          state.sound = false;
          audio.setAttribute('aria-pressed','false');
          this.ui.notify('這個瀏覽器目前無法播放環境音');
        } else if (!wanted) {
          void restoreSound(this);
        }
        this.save();
      };
      if (music) {
        music.onclick = async () => {
          const wasUnlocked = this.soundUnlocked;
          this.soundUnlocked = true;
          if (!wasUnlocked && state.music !== 'off') {
            await restoreSound(this);
            const cur = MUSIC_TRACKS.find(t => t.id === state.music) ?? MUSIC_TRACKS[0];
            this.ui.notify('♪ 正在播放：' + cur.title);
            return;
          }
          const idx = MUSIC_TRACKS.findIndex(t => t.id === state.music);
          const next = MUSIC_TRACKS[(idx + 1) % MUSIC_TRACKS.length];
          state.music = next.id;
          syncMusicBtn();
          if (next.id !== 'off' && !await restoreSound(this)) {
            state.music = 'off';
            syncMusicBtn();
            this.ui.notify('這個瀏覽器目前無法播放輕音樂');
          } else {
            if (next.id === 'off') void restoreSound(this);
            this.ui.notify(next.id === 'off' ? '♪ ' + next.title : '♪ 正在播放：' + next.title);
          }
          this.save();
        };
      }
      const unlockAudio = e => {
        if (e.target === audio || e.target === music) return;
        if (this.soundUnlocked) return;
        this.soundUnlocked = true;
        if (state.sound || state.music !== 'off') void restoreSound(this);
      };
      window.addEventListener('pointerdown',unlockAudio,{once:true});
      window.addEventListener('keydown',unlockAudio,{once:true});
      window.addEventListener('pagehide',() => { this.save(); this.mp?.dispose(); });
      document.addEventListener('visibilitychange',() => { if (document.hidden) this.save(); });
      this.election = mountElectionUi(document.querySelector('#election-modal'), campaign, {
        asset: p => bust(asset(p)),
        playSound: kind => sound.play(kind),
        onDayChange: day => {
          if ((state.ongoingElectionDay ?? 0) !== day) {
            state.ongoingElectionDay = day;
            this.save();
          }
        },
        onResult: (results, elState) => {
          const record = recordElectionOutcome(state, results, elState.playerId, campaign);
          if (!record) return;
          const elMail = triggerEventLetter(state, 'election-result', {
            day: state.day,
            term: record.term,
            mayorId: record.mayorId,
            mayorName: record.mayorName,
            winnerRate: record.winnerRate,
            standings: record.standings,
            campaign
          });
          const mayorMail = triggerEventLetter(state, 'mayor-inauguration', {
            day: state.day,
            term: record.term,
            mayorId: record.mayorId,
            mayorName: record.mayorName,
            mayorPolicies: record.mayorPolicies
          });
          this.save();
          this.syncResidentVisibility();
          if (this.current?.id === 'hall-3f' || this.current?.id === 'park' || this.current?.id === 'home-4' || this.current === map) {
            this.openWorld(this.current, [this.position.x, this.position.y]);
          }
          this.ui?.notify(
            '🏛️ 第 ' + record.term + ' 屆小熊島長選舉結果已公告：恭喜 ' + record.mayorName + ' 當選！島嶼政見效果已生效'
            + ((elMail.triggered || mayorMail.triggered) ? ' · ✉️ 廣場郵筒收到新來信' : '')
          );
        },
        onClose: () => {
          this.electionCeremonyCheckAt = 0;
          if (!state.player) this.ui.openPicker();
        }
      });
      this.openWorld(initialSpawn.destination, initialSpawn.point);
      this.autosave = 0;
      loading.hidden = true;
      this.syncMpUi();
      this.publishMp(true);
      const electionMode = new URLSearchParams(window.location.search).get('mode') === 'election';
      if (electionMode) {
        this.election.open();
      } else if (!state.player) {
        this.ui.openPicker();
      } else {
        this.maybeNotifyHoliday();
      }
    }

    maybeNotifyHoliday() {
      const res = consumeHolidayBannerNotice(state, state.day);
      if (!res.shouldNotify) return false;
      this.save();
      this.ui.notify(res.message, 4600);
      return true;
    }

    isMobileView() {
      return window.matchMedia('(pointer: coarse)').matches || Math.min(this.scale.width,this.scale.height) < 520;
    }

    fitZoom() {
      return Math.min(this.scale.width / this.current.size[0],this.scale.height / this.sceneHeight);
    }

    coverZoom() {
      return Math.max(this.scale.width / this.current.size[0],this.scale.height / this.sceneHeight);
    }

    minZoom() {
      if (this.current === map) return Math.max(this.fit,this.coverZoom());
      return this.fit * 0.92;
    }

    followCenter(x,y,deadZone=0) {
      const camera = this.cameras.main;
      return computeFollowCenter({
        x,
        y,
        worldWidth: this.current.size[0],
        worldHeight: this.sceneHeight,
        viewWidth: camera.width,
        viewHeight: camera.height,
        zoom: camera.zoom,
        centerX: camera.scrollX + camera.width / 2,
        centerY: camera.scrollY + camera.height / 2,
        deadZone,
        useDeadZone: this.current !== map
      });
    }

    clampCamera() {
      if (!this.current) return;
      const camera = this.cameras.main;
      const { scrollX, scrollY } = clampCameraScroll({
        scrollX: camera.scrollX,
        scrollY: camera.scrollY,
        worldWidth: this.current.size[0],
        worldHeight: this.sceneHeight,
        viewWidth: camera.width,
        viewHeight: camera.height,
        zoom: camera.zoom
      });
      camera.scrollX = scrollX;
      camera.scrollY = scrollY;
    }

    applyCharacter() {
      const selected = bears.find(bear => bear.id === state.player) ?? bears[0];
      this.profile = characters.get(selected.sprite);
      const {origin,frameHeight,bodyHeight = frameHeight,displayWidth,displayHeight,idle} = this.profile;
      const roomHeight = this.current.characterHeight;
      const scale = scaleForProfile(this.profile, roomHeight);
      this.player.setTexture(selected.sprite,idle.down).setOrigin(...origin)
        .setDisplaySize(displayWidth*scale,displayHeight*scale);
      this.standingScale = [this.player.scaleX,this.player.scaleY];
      if (this.seatCanvas.width !== this.profile.frameWidth || this.seatCanvas.height !== frameHeight) {
        this.seatCanvas.setSize(this.profile.frameWidth,frameHeight);
        this.seatedPlayer.setSizeToFrame();
      }
      this.seatDrawn = null;
      const visibleHeight = bodyHeight*this.standingScale[1];
      this.seatShadow.setDisplaySize(visibleHeight*.64,visibleHeight*.19);
      this.setGroundShadowSize(this.shadow, scale, 1);
      this.walkDistance = 0;
      this.syncResidentVisibility();
    }

    applyClaimedBear(id) {
      const bear = bearById.get(id);
      if (!bear) return;
      state.player = id;
      this.ui.close();
      this.applyCharacter();
      this.renderPlayer(0,false);
      this.refreshInteractions();
      this.save();
      this.publishMp(true);
      this.syncMpUi();
      this.ui.closePickerModal();
      const holidayRes = consumeHolidayBannerNotice(state, state.day);
      if (holidayRes.shouldNotify) {
        this.save();
        this.ui.notify(bear.name + ' · ' + holidayRes.message, 4600);
      } else {
        this.ui.notify('現在由你操控' + bear.name + '。');
      }
    }

    syncResidentVisibility(force = true) {
      if (!this.current) return;
      const selected = bears.find(bear => bear.id === state.player) ?? null;
      const remoteOnIsland = new Set();
      if (this.current === map && this.remotePeers) {
        for (const peer of this.remotePeers.values()) {
          if (peer.data.room === 'island' && peer.data.bear) remoteOnIsland.add(peer.data.bear);
        }
      }
      const curId = this.current.id ?? 'island';
      if (this.current === map) {
        if (!this.walkers?.length) return;
        const syncResult = this.residentSync?.sync(state, 'island', residents, this.residentPoseContext, {
          force,
          isActiveInScene: (bearId, prev) => {
            const w = this.walkers?.find(item => item.data.id === bearId);
            return Boolean(w?.sprite?.visible || w?.enteringRoom || w?.targetRoom === 'island' || prev?.room === 'island');
          }
        });
        const updatedSet = syncResult ? new Set(syncResult.updated) : null;
        for (const resident of this.walkers) {
          const pose = syncResult?.poses.get(resident.data.id);
          const act = pose?.act ?? residentActivityFor(resident.data.id, state);
          const nextKey = act.room + ':' + act.period + ':' + act.source;
          const hiddenByRole = resident.data.id === selected?.id
            || resident.data.id === this.companion?.bear?.id
            || remoteOnIsland.has(resident.data.id);
          if (hiddenByRole) {
            this.cancelResidentEncounter(resident);
            this.cancelCompanionStroll(resident, false);
            if (this.residentApproach?.walker === resident) this.cancelResidentApproach(false);
            if (resident.policyRally) {
              resident.policyRally = null;
              resident.bubble?.setVisible(false);
            }
            if (resident.electionCeremony) {
              resident.electionCeremony = null;
              resident.bubble?.setVisible(false);
            }
            resident.enteringRoom = null;
            clearWalkerRoute(resident);
            resident.targetRoom = act.room;
            resident.slotKey = nextKey;
            resident.sprite.setVisible(false);
            resident.shadow?.setVisible(false);
            continue;
          }
          if (resident.policyRally && this.policyRally === resident.policyRally) {
            resident.sprite.setVisible(true);
            resident.shadow?.setVisible(true);
            continue;
          }
          if (resident.electionCeremony && this.electionCeremony === resident.electionCeremony) {
            resident.sprite.setVisible(true);
            resident.shadow?.setVisible(true);
            continue;
          }
          if (updatedSet && !updatedSet.has(resident.data.id) && resident.slotKey === nextKey && resident.targetRoom === act.room) {
            const visible = act.room === 'island' || Boolean(resident.enteringRoom);
            resident.sprite.setVisible(visible);
            resident.shadow?.setVisible(visible);
            continue;
          }
          if (resident.slotKey !== nextKey || resident.targetRoom !== act.room) {
            this.cancelResidentEncounter(resident);
            this.cancelCompanionStroll(resident, false);
            if (this.residentApproach?.walker === resident) this.cancelResidentApproach(false);
            resident.stuckWaitingSlot = false;
            resident.rescueAttempts = 0;
            resident.stall = 0;
            resident.stallAnchor = null;
            const nextPatrol = pose?.patrol ?? (act.room === 'island' && act.points?.length ? act.points : resident.data.activity);
            if (act.room === 'island') {
              if (resident.targetRoom !== 'island' && !resident.sprite.visible) {
                const prevDoor = topLevelRoomFor(resident.targetRoom)?.outdoor;
                if (prevDoor && walkable(map, ...prevDoor)) {
                  resident.pos.x = prevDoor[0];
                  resident.pos.y = prevDoor[1];
                }
              }
              const targetIdx = pose?.patrolIndex ?? 0;
              const targetPt = pose?.point ?? nextPatrol[targetIdx] ?? nextPatrol[0];
              resident.patrol = nextPatrol;
              resident.patrolIndex = targetIdx;
              resident.enteringRoom = null;
              planWalkerRoute(resident, map, targetPt, { floorScale: this.floorScale });
              resident.sprite.setPosition(resident.pos.x, resident.pos.y).setDepth(resident.pos.y).setVisible(true);
              resident.shadow?.setPosition(resident.pos.x, resident.pos.y).setDepth(resident.pos.y - 0.1).setVisible(true);
            } else {
              const destDoor = pose?.doorPoint ?? topLevelRoomFor(act.room)?.outdoor;
              if (resident.sprite.visible && destDoor && walkable(map, ...destDoor)) {
                resident.enteringRoom = act.room;
                const planned = planWalkerRoute(resident, map, destDoor, { floorScale: this.floorScale });
                if (planned.arrived) {
                  resident.enteringRoom = null;
                  clearWalkerRoute(resident);
                  resident.sprite.setVisible(false);
                  resident.shadow?.setVisible(false);
                }
              } else {
                if (destDoor && walkable(map, ...destDoor)) {
                  resident.pos.x = destDoor[0];
                  resident.pos.y = destDoor[1];
                }
                resident.enteringRoom = null;
                clearWalkerRoute(resident);
                resident.sprite.setVisible(false);
                resident.shadow?.setVisible(false);
              }
            }
            resident.targetRoom = act.room;
            resident.slotKey = nextKey;
          } else {
            const visible = act.room === 'island' || Boolean(resident.enteringRoom);
            resident.sprite.setVisible(visible);
            resident.shadow?.setVisible(visible);
          }
        }
        return;
      }

      if (!this.walkers) this.walkers = [];
      const syncResult = this.residentSync?.sync(state, curId, residents, this.residentPoseContext, {
        force,
        isActiveInScene: (bearId, prev) => Boolean(this.walkers?.some(w => w.data.id === bearId) || prev?.room === curId)
      });
      for (const r of residents) {
        const pose = syncResult?.poses.get(r.id);
        const act = pose?.act ?? residentActivityFor(r.id, state);
        const wantHere = act.room === curId
          && r.id !== selected?.id
          && r.id !== this.companion?.bear?.id;
        const existing = this.walkers.find(w => w.data.id === r.id);
        if (existing && (existing === this.mayorPetition?.visitor || existing === this.mayorInauguration?.visitor)) {
          if (curId === 'hall-3f' && isMayorOfficeHours(state) && r.id !== selected?.id && r.id !== this.companion?.bear?.id) {
            continue;
          }
          if (existing === this.mayorPetition?.visitor) {
            this.cancelMayorPetition(curId === 'hall-3f' && r.id !== selected?.id && r.id !== this.companion?.bear?.id);
          }
          if (existing === this.mayorInauguration?.visitor) {
            this.cancelMayorInauguration(curId === 'hall-3f' && r.id !== selected?.id && r.id !== this.companion?.bear?.id);
          }
        }
        if (!wantHere && !existing) continue;
        const visit = wantHere ? (pose?.visit ?? indoorVisitForBear(r.id, state)) : null;
        const nextKey = wantHere && visit ? this.residentSlotKey(act, visit) : '';
        if (wantHere && !existing) {
          if (visit?.room === curId) {
            this.walkers.push(this.spawnRoomWalker(r, visit, true, nextKey));
          }
        } else if (wantHere && existing) {
          if (visit?.room === curId) {
            if (!this.isWalkerVisible(existing)) {
              const doorPt = this.current.exit ?? this.current.spawn;
              if (doorPt && walkable(this.current, ...doorPt)) {
                existing.pos.x = doorPt[0];
                existing.pos.y = doorPt[1];
              }
              existing.sprite.setPosition(existing.pos.x, existing.pos.y * this.floorScale).setAlpha(1).setVisible(true);
              existing.shadow?.setPosition(existing.pos.x, existing.pos.y * this.floorScale).setAlpha(1).setVisible(true);
              existing.slotKey = '';
            }
            if (existing.slotKey !== nextKey || existing.leaving) {
              this.transitionRoomWalker(existing, visit, nextKey);
            }
          }
        } else if (!wantHere && existing) {
          const exitPt = this.current.exit ?? this.current.spawn;
          if (existing.indoorVisit?.seated || !exitPt || r.id === selected?.id || r.id === this.companion?.bear?.id) {
            this.hideWalkerVisuals(existing);
          } else if (!existing.leaving && this.isWalkerVisible(existing)) {
            this.cancelResidentEncounter(existing);
            this.cancelCompanionStroll(existing, false);
            existing.leaving = true;
            existing.patrol = null;
            if (existing.seatState && existing.seatState.phase !== 'rise') {
              existing.seatState.phase = 'rise';
            } else if (existing.sleepState) {
              this.clearResidentSleep(existing);
              planWalkerRoute(existing, this.current, exitPt, { floorScale: this.floorScale });
            } else if (!existing.seatState) {
              planWalkerRoute(existing, this.current, exitPt, { floorScale: this.floorScale });
            }
          }
        }
      }
    }

    syncMpUi() {
      if (!this.ui || !this.current) return;
      const selected = bears.find(bear => bear.id === state.player) ?? null;
      this.ui.updateMultiplayer(this.mpStatus,roomNameById,{
        name:this.mp?.prefs.name || selected?.name || '新島民',
        bearName:selected?.name || '選角中',
        room:this.current.id
      });
    }

    publishMp(force = false) {
      if (!this.mp || !this.current || !this.position) return;
      const selected = bears.find(bear => bear.id === state.player) ?? null;
      const activeSeat = this.seat && this.seat.progress > 0.2 ? this.seat.item : null;
      const seatPos = activeSeat ? (activeSeat.seat ?? [this.position.x, this.position.y]) : null;
      const seatPose = activeSeat ? {
        name: activeSeat.name,
        slot: activeSeat.slotIndex ?? 0,
        x: seatPos[0],
        y: seatPos[1],
        view: activeSeat.seatView ?? null,
        facing: activeSeat.seatFacing ?? 'down',
        angle: activeSeat.seatAngle ?? 0
      } : null;
      this.mp.publish({
        name:this.mp.prefs.name || selected?.name || '島上旅人',
        bear:selected?.id || null,
        room:this.current.id,
        x:this.position.x,
        y:this.position.y,
        facing:this.facing,
        moving:Boolean(this._lastMoved),
        seated:Boolean(activeSeat),
        sleeping:Boolean(this.sleep && this.sleep.phase === 'sleeping'),
        racing:Boolean(this.trackRace?.phase === 'racing'),
        seatPose,
        outfit:sanitizeOutfit(state.outfit)
      },force);
    }

    makeNameTag(text) {
      const bg = this.add.graphics();
      const label = this.add.text(0,0,'',{
        fontFamily:'"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',
        fontSize:'20px',
        fontStyle:'bold',
        color:'#243a33'
      }).setOrigin(0.5,1);
      const box = this.add.container(0,0,[bg,label]).setDepth(940).setVisible(false);
      box.bg = bg;
      box.label = label;
      box.pillH = 26;
      this.setNameTagText(box,text);
      return box;
    }

    setNameTagText(box,text) {
      const next = String(text || '島上旅人');
      if (box.currentText === next) return;
      box.currentText = next;
      box.label.setText(next);
      const padX = 10;
      const padY = 4;
      const w = Math.max(36,Math.ceil(box.label.width) + padX * 2);
      const h = Math.max(24,Math.ceil(box.label.height) + padY * 2);
      box.pillH = h;
      box.label.setPosition(0,-padY);
      box.bg.clear();
      box.bg.fillStyle(0xfffaf0,0.88).fillRoundedRect(-w / 2,-h,w,h,9);
      box.bg.lineStyle(1.8,0x3f5e52,0.55).strokeRoundedRect(-w / 2,-h,w,h,9);
    }

    makeBubbleText(depth) {
      const bg = this.add.graphics();
      const label = this.add.text(0,0,'',{
        fontFamily:'"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',
        fontSize:'22px',
        color:'#243a33',
        wordWrap:{width:260,useAdvancedWrap:true},
        align:'center'
      }).setOrigin(0.5,1);
      const box = this.add.container(0,0,[bg,label]).setDepth(depth).setVisible(false);
      box.bg = bg;
      box.label = label;
      return box;
    }

    setBubbleContent(box,text) {
      box.label.setText(text);
      const padX = 16;
      const padY = 9;
      const tailH = 9;
      const w = Math.max(54,Math.ceil(box.label.width) + padX * 2);
      const h = Math.max(36,Math.ceil(box.label.height) + padY * 2);
      box.label.setPosition(0,-tailH - padY);
      box.bg.clear();
      // Subtle soft drop shadow
      box.bg.fillStyle(0x1b332d,0.18).fillRoundedRect(-w / 2 + 2,-h - tailH + 3,w,h,13);
      // Warm cream bubble + forest green outline
      box.bg.fillStyle(0xfffaf0,0.97).fillRoundedRect(-w / 2,-h - tailH,w,h,13);
      box.bg.lineStyle(2.4,0x3f5e52,0.92).strokeRoundedRect(-w / 2,-h - tailH,w,h,13);
      // Pointer triangle tail
      box.bg.fillStyle(0xfffaf0,0.97).fillTriangle(-7,-tailH - 1,7,-tailH - 1,0,0);
      box.bg.lineStyle(2.4,0x3f5e52,0.92).beginPath();
      box.bg.moveTo(-7,-tailH);
      box.bg.lineTo(0,0);
      box.bg.lineTo(7,-tailH);
      box.bg.strokePath();
    }

    showPlayerBubble(text) {
      if (!this.playerBubble) this.playerBubble = this.makeBubbleText(965);
      this.setBubbleContent(this.playerBubble,text);
      this.playerBubble.setVisible(true);
      this.playerBubbleUntil = performance.now() + 5500;
    }

    handleChatMessage(msg) {
      const senderName = msg.name || bearById.get(msg.bear)?.name || '島上旅人';
      this.ui?.pushChatLine(senderName,msg.text,false,{
        bear:msg.bear,
        isSelf:Boolean(msg.isSelf),
        ts:msg.ts
      });
      sound.play('page');
      if (msg.isSelf) {
        this.showPlayerBubble(msg.text);
        return;
      }
      const peer = this.remotePeers?.get(msg.id);
      if (peer) {
        if (!peer.bubble) peer.bubble = this.makeBubbleText(960);
        this.setBubbleContent(peer.bubble,msg.text);
        peer.bubble.setVisible(Boolean(peer.data.bear) && peer.data.room === this.current?.id);
        peer.bubbleUntil = performance.now() + 5500;
      }
    }

    setGroundShadowSize(shadow, scale, visualFactor = 1) {
      if (!shadow) return;
      const { width, height } = groundShadowSize(scale, this.floorScale, visualFactor);
      shadow.setDisplaySize(width, height);
    }

    rescaleRemotePeer(peer) {
      if (!this.current) return;
      const bear = bearById.get(peer.data.bear) ?? bears[0];
      const profile = characters.get(bear.sprite);
      const {origin,frameHeight,bodyHeight = frameHeight,displayWidth,displayHeight,idle} = profile;
      const roomHeight = this.current.characterHeight;
      const scale = scaleForProfile(profile, roomHeight);
      peer.profile = profile;
      peer.scale = scale;
      peer.bearId = bear.id;
      peer.sprite.setTexture(bear.sprite,idle[peer.data.facing] ?? idle.down)
        .setOrigin(...origin)
        .setDisplaySize(displayWidth * scale,displayHeight * scale);
      this.setGroundShadowSize(peer.shadow, scale, 1);
    }

    upsertRemotePeer(data) {
      if (!this.remotePeers || !this.current) return;
      let peer = this.remotePeers.get(data.id);
      const bear = bearById.get(data.bear) ?? bears[0];
      const profile = characters.get(bear.sprite);
      const startX = Number.isFinite(data.x) ? data.x : map.spawn[0];
      const startY = Number.isFinite(data.y) ? data.y : map.spawn[1];
      if (!peer) {
        const shadow = this.add.image(startX,startY,'ground-shadow').setOrigin(0.5,0.55).setVisible(false);
        const sprite = this.add.sprite(startX,startY,bear.sprite,profile.idle.down).setVisible(false);
        const tag = this.makeNameTag(data.name || bear.name);
        peer = {data:{...data,x:startX,y:startY},x:startX,y:startY,walkDistance:0,shadow,sprite,tag,bubble:null,bubbleUntil:0,profile,scale:1,bearId:bear.id};
        this.remotePeers.set(data.id,peer);
        this.rescaleRemotePeer(peer);
      } else {
        const roomChanged = peer.data.room !== data.room;
        const bearChanged = peer.bearId !== bear.id;
        peer.data = {...peer.data,...data};
        if (roomChanged) {
          peer.x = Number.isFinite(data.x) ? data.x : peer.x;
          peer.y = Number.isFinite(data.y) ? data.y : peer.y;
          peer.walkDistance = 0;
        }
        if (bearChanged) this.rescaleRemotePeer(peer);
        this.setNameTagText(peer.tag,peer.data.name || bear.name);
      }
      this.syncResidentVisibility();
    }

    refreshRemotePeersForRoom() {
      if (!this.remotePeers) return;
      for (const peer of this.remotePeers.values()) {
        this.rescaleRemotePeer(peer);
        if (peer.data.room === this.current.id) {
          peer.x = Number.isFinite(peer.data.x) ? peer.data.x : this.current.spawn[0];
          peer.y = Number.isFinite(peer.data.y) ? peer.data.y : this.current.spawn[1];
        }
      }
      this.syncResidentVisibility();
    }

    removeRemotePeer(id) {
      const peer = this.remotePeers?.get(id);
      if (!peer) return;
      peer.sprite.destroy();
      peer.shadow.destroy();
      peer.seatedSprite?.destroy();
      peer.seatShadow?.destroy();
      if (peer.seatCanvasKey && this.textures.exists(peer.seatCanvasKey)) {
        this.textures.remove(peer.seatCanvasKey);
      }
      peer.tag.destroy();
      peer.bubble?.destroy();
      peer.accessories?.hat?.destroy();
      peer.accessories?.scarf?.destroy();
      this.remotePeers.delete(id);
      this.syncResidentVisibility();
    }

    ensureClothingTexture(item, facing = 'down') {
      const safeFacing = ['up', 'down', 'left', 'right'].includes(facing) ? facing : 'down';
      const art = resolveClothingWearArt(item, safeFacing);
      const artKey = art?.path ? clothingAssetTextureKey(art.path) : null;
      if (artKey && this.textures.exists(artKey)) {
        return { key: artKey, flipX: Boolean(art.flipX), isArtAsset: true };
      }
      const texKey = `clothing-proc-${item.id}-${safeFacing}`;
      if (!this.textures.exists(texKey)) {
        const canvasTex = this.textures.createCanvas(texKey, 128, 128);
        paintClothingAccessory(canvasTex.context, item, safeFacing, 128);
        canvasTex.refresh();
      }
      return { key: texKey, flipX: false, isArtAsset: false };
    }

    syncBearAccessories(holder, outfit, bearId, profile, opts) {
      if (!holder) return;
      const clean = sanitizeOutfit(outfit);
      const accessories = holder.accessories ?? (holder.accessories = {});
      if (!opts?.visible || !profile) {
        for (const sprite of Object.values(accessories)) sprite?.setVisible(false);
        return;
      }
      const bh = profile.bodyHeight ?? profile.frameHeight;
      const visibleHeight = bh * opts.scaleY;
      const seatProgress = opts.seatProgress ?? 0;
      const seatScale = opts.seatScale ?? 1;
      const seatMix = opts.seatMix ?? 0;
      const leanX = seatProgress > 0 && opts.seatView === 'frontLeft' && seatMix > 0.5
        ? (opts.mirror ? 1 : -1) * visibleHeight * 0.06
        : 0;
      const effectiveScale = seatProgress > 0 ? seatScale : 1;
      for (const cat of ['scarf', 'hat']) {
        const itemId = clean[cat];
        const item = itemId ? clothingItemById(itemId) : null;
        if (!item) {
          accessories[cat]?.setVisible(false);
          continue;
        }
        const anchor = clothingAnchorProfile(bearId, cat, opts.facing);
        const texInfo = this.ensureClothingTexture(item, opts.facing);
        let sprite = accessories[cat];
        if (!sprite) {
          sprite = accessories[cat] = this.add.image(0, 0, texInfo.key).setOrigin(0.5, 0.5);
        } else if (sprite.texture.key !== texInfo.key) {
          sprite.setTexture(texInfo.key);
        }
        const offset = item.anchorOffset ?? {};
        const itemScale = Number.isFinite(offset.scale) && offset.scale > 0 ? offset.scale : 1;
        const worldSize = visibleHeight * anchor.sizeScale * effectiveScale * itemScale;
        let dispW = worldSize;
        let dispH = worldSize;
        if (texInfo.isArtAsset) {
          const srcImg = sprite.texture.getSourceImage?.();
          if (srcImg?.width > 0 && srcImg?.height > 0) {
            const aspect = srcImg.width / srcImg.height;
            if (aspect >= 1) dispH = worldSize / aspect;
            else dispW = worldSize * aspect;
          }
        }
        const extraDx = (Number.isFinite(offset.dx) ? offset.dx : 0) * visibleHeight * effectiveScale;
        const extraDy = (Number.isFinite(offset.dy) ? offset.dy : 0) * visibleHeight * effectiveScale;
        const ax = opts.x + leanX + anchor.dx * visibleHeight * effectiveScale + extraDx;
        const ay = (seatProgress > 0 && opts.joints
          ? opts.y - (bh * anchor.ratio - (opts.joints.sole - opts.joints.hip)) * opts.scaleY * seatScale
          : opts.y - visibleHeight * anchor.ratio) + extraDy;
        const az = opts.depth + (seatProgress > 0 ? (cat === 'hat' ? 0.014 : 0.012) : (cat === 'hat' ? 0.004 : 0.002));
        sprite.setPosition(ax, ay).setDisplaySize(dispW, dispH).setFlipX(texInfo.flipX).setDepth(az).setAlpha(opts.alpha ?? 1).setVisible(true);
      }
    }

    ensureSeatedCanvas(holder, key, profile, spriteTexture, seatView, seatFacing, progress = 1) {
      const illustrationKey = profile.seatIllustrations?.[seatView];
      const illustration = illustrationKey && this.textures.exists(illustrationKey)
        ? this.textures.get(illustrationKey).getSourceImage() : null;
      const effectiveFacing = illustration ? 'down' : (seatFacing ?? 'down');
      const mirror = seatView === 'frontLeft' && seatFacing === 'right';
      const {flex} = seatMotion(progress);
      const joints = seatJoints(profile, effectiveFacing);
      const bend = Math.round(flex * 10) / 10;
      const mix = illustration ? Math.round(Phaser.Math.SmoothStep(progress, .88, 1) * 6) / 6 : 0;
      const seatScale = illustration ? (profile.seatScale?.[seatView] ?? 1) : 1;
      const keepOriginalAbove = profile.seatOriginalAbove ?? 0;
      const bodyScale = keepOriginalAbove ? seatScale : 1;
      const spriteScale = keepOriginalAbove ? 1 : Phaser.Math.Linear(1, seatScale, mix);
      const drawKey = `${profile.image}:${effectiveFacing}:${seatView}:${mirror}:${bend}:${mix}:${bodyScale}`;
      if (!holder.seatCanvas) {
        if (this.textures.exists(key)) this.textures.remove(key);
        holder.seatCanvasKey = key;
        holder.seatCanvas = this.textures.createCanvas(key, profile.frameWidth, profile.frameHeight);
        holder.seatedSprite = this.add.image(0, 0, key).setVisible(false);
        holder.seatShadow = this.add.image(0, 0, 'seat-contact').setVisible(false);
      } else if (holder.seatCanvas.width !== profile.frameWidth || holder.seatCanvas.height !== profile.frameHeight) {
        holder.seatCanvas.setSize(profile.frameWidth, profile.frameHeight);
        holder.seatedSprite.setSizeToFrame();
        holder.seatDrawn = null;
      }
      if (drawKey !== holder.seatDrawn?.key) {
        const seatedFrame = spriteTexture.get(profile.idle[effectiveFacing]);
        const ctx = holder.seatCanvas.context;
        const sole = paintSeatPose(ctx, seatedFrame, joints, bend);
        if (mix) blendSeatIllustration(ctx, illustration, mix, mirror, keepOriginalAbove, bodyScale, joints.hip);
        holder.seatCanvas.refresh();
        holder.seatDrawn = {key: drawKey, sole};
      }
      return {joints, spriteScale};
    }

    updateRemotePeers(time,dt) {
      const now = performance.now();
      const zoom = Math.max(0.5,this.cameras.main.zoom || 1);
      const tagScale = 0.48 / zoom;
      const bubbleScale = 0.52 / zoom;
      if (this.playerBubble?.visible) {
        if (now > this.playerBubbleUntil) {
          this.playerBubble.setVisible(false);
        } else if (this.profile && this.standingScale) {
          const ownHeight = (this.profile.bodyHeight ?? this.profile.frameHeight) * this.standingScale[1];
          const footY = this.position.y * this.floorScale;
          const bx = this.seat?.progress > 0.3 && this.seat.item.seat ? this.seat.item.seat[0] : this.position.x;
          const by = this.seat?.progress > 0.3 && this.seat.item.seat
            ? this.seat.item.seat[1] * this.floorScale - ownHeight * 0.62 - 8 / zoom
            : footY - ownHeight - 7 / zoom;
          this.playerBubble.setPosition(bx,by).setScale(bubbleScale);
        }
      }
      this.remoteSleepOverlay.setVisible(false);
      if (this.remotePeers?.size) {
        const lerp = 1 - Math.exp(-dt * 12);
        for (const peer of this.remotePeers.values()) {
          const sameRoom = Boolean(peer.data.bear) && peer.data.room === this.current.id;
          const isSleeping = sameRoom && Boolean(peer.data.sleeping);
          const isSeated = sameRoom && !isSleeping && Boolean(peer.data.seated && peer.data.seatPose);
          peer.sprite.setVisible(sameRoom && !isSeated && !isSleeping);
          peer.shadow.setVisible(sameRoom && !isSeated && !isSleeping);
          peer.seatedSprite?.setVisible(isSeated);
          peer.seatShadow?.setVisible(isSeated);
          peer.tag.setVisible(sameRoom);
          const bubbleActive = sameRoom && peer.bubble && now <= peer.bubbleUntil;
          if (peer.bubble) peer.bubble.setVisible(Boolean(bubbleActive));
          if (!sameRoom) {
            this.syncBearAccessories(peer, null, peer.bearId, peer.profile, { visible: false });
            continue;
          }
          const targetX = Number.isFinite(peer.data.x) ? peer.data.x : peer.x;
          const targetY = Number.isFinite(peer.data.y) ? peer.data.y : peer.y;
          const gap = Math.hypot(targetX - peer.x,targetY - peer.y);
          const prevX = peer.x;
          const prevY = peer.y;
          if (gap > 140) {
            peer.x = targetX;
            peer.y = targetY;
          } else {
            peer.x = Phaser.Math.Linear(peer.x,targetX,lerp);
            peer.y = Phaser.Math.Linear(peer.y,targetY,lerp);
          }
          const visibleHeight = (peer.profile.bodyHeight ?? peer.profile.frameHeight) * peer.sprite.scaleY;
          let tagX = peer.x;
          let tagY;
          if (isSleeping) {
            this.syncBearAccessories(peer, null, peer.bearId, peer.profile, { visible: false });
            const bedItem = (this.current.interactions ?? []).find(it => it.kind === 'sleep' && it.bed);
            const ov = bedItem?.bed?.overlays?.[peer.data.bear];
            if (ov && this.textures.exists(ov.image) && !this.sleep) {
              const roomArt = this.textures.get('room-' + this.current.id).getSourceImage();
              const ppu = roomArt.width / this.current.size[0];
              const [bx, by, bw, bh] = ov.box;
              this.remoteSleepOverlay.setTexture(ov.image)
                .setPosition(bx / ppu, by / ppu)
                .setDisplaySize(bw / ppu, bh / ppu)
                .setDepth(bedItem.point[1] + .01).setAlpha(1).setVisible(true);
            }
            const [px, py] = bedItem?.bed?.pillow ?? [peer.x, peer.y];
            tagX = px;
            tagY = py * this.floorScale - 26 / zoom;
            peer.zzzTimer = (peer.zzzTimer ?? 0) + dt;
            if (peer.zzzTimer >= 1.55) {
              peer.zzzTimer = 0;
              this.spawnFloatingGlyph(px, py * this.floorScale - 16, Math.random() < 0.5 ? 'Z' : 'z', '#fff8e2', '#30493e', 16);
            }
          } else if (isSeated) {
            const sp = peer.data.seatPose;
            const {joints, spriteScale} = this.ensureSeatedCanvas(
              peer, 'peer-seat-' + peer.data.id, peer.profile, peer.sprite.texture, sp.view, sp.facing, 1
            );
            const seatTop = sp.y * this.floorScale;
            const depthY = Math.max(peer.y, sp.y + 12);
            peer.seatShadow.setDisplaySize(visibleHeight * .64, visibleHeight * .19)
              .setPosition(sp.x, seatTop).setAngle(sp.angle || 0).setDepth(depthY - .05).setAlpha(1).setVisible(true);
            peer.seatedSprite.setOrigin(peer.profile.origin[0], joints.hip / peer.profile.frameHeight)
              .setPosition(sp.x, seatTop).setDepth(depthY + .01)
              .setScale(peer.sprite.scaleX * spriteScale, peer.sprite.scaleY * spriteScale).setVisible(true);
            const seatIllustrationKey = peer.profile.seatIllustrations?.[sp.view];
            const hasSeatArt = Boolean(seatIllustrationKey && this.textures.exists(seatIllustrationKey));
            const seatMirror = sp.view === 'frontLeft' && sp.facing === 'right';
            const seatFacing = hasSeatArt ? 'down' : (sp.facing ?? 'down');
            const accFacing = seatMirror ? 'right' : (hasSeatArt && sp.view === 'frontLeft' ? 'left' : seatFacing);
            this.syncBearAccessories(peer, peer.data.outfit, peer.bearId, peer.profile, {
              visible: true,
              x: sp.x,
              y: seatTop,
              depth: depthY,
              scaleX: peer.sprite.scaleX,
              scaleY: peer.sprite.scaleY,
              facing: accFacing,
              seatProgress: 1,
              seatScale: spriteScale,
              seatMix: hasSeatArt ? 1 : 0,
              seatView: sp.view,
              mirror: seatMirror,
              joints
            });
            tagX = sp.x;
            tagY = seatTop - visibleHeight * 0.62 - 6 / zoom;
            // If a real friend sits in the companion's slot, gently yield the companion seat
            if (this.companion && this.companion.itemName === sp.name && this.companion.slotIndex === sp.slot) {
              const cname = this.companion.bear.name;
              this.clearCompanion();
              this.ui.notify(cname + ' 把位子讓給朋友囉！');
            }
          } else {
            const stepDist = Math.hypot(peer.x - prevX,(peer.y - prevY) * this.floorScale);
            const moving = stepDist > 0.08 || (Boolean(peer.data.moving) && gap > 0.5);
            peer.walkDistance = moving ? peer.walkDistance + Math.max(stepDist,48 * dt) : 0;
            const strideScale = Math.sqrt(peer.sprite.scaleY * peer.profile.frameHeight / peer.profile.displayHeight);
            const frame = gaitFrame(peer.profile,peer.data.facing || 'down',moving,peer.walkDistance,time,strideScale);
            const footY = peer.y * this.floorScale;
            peer.shadow.setPosition(peer.x,footY).setDepth(peer.y - 0.1).setAlpha(this.weatherShadowFactor ?? 1);
            peer.sprite.setPosition(peer.x,footY).setDepth(peer.y).setFrame(frame);
            this.syncBearAccessories(peer, peer.data.outfit, peer.bearId, peer.profile, {
              visible: true,
              x: peer.x,
              y: footY,
              depth: peer.y,
              scaleX: peer.sprite.scaleX,
              scaleY: peer.sprite.scaleY,
              facing: peer.data.facing || 'down',
              seatProgress: 0
            });
            tagY = footY - visibleHeight - 4 / zoom;
          }
          const tagLabel = (peer.data.name || bearById.get(peer.data.bear)?.name || '朋友') + (peer.data.racing ? ' 🏃' : '');
          this.setNameTagText(peer.tag, tagLabel);
          peer.tag.setPosition(tagX,tagY).setScale(tagScale);
          if (bubbleActive) {
            peer.bubble.setPosition(tagX,tagY - (peer.tag.pillH * tagScale + 5 / zoom)).setScale(bubbleScale);
          }
        }
      }
      this.updateCompanion(time,dt,zoom,tagScale);
      this.updateCozyHearts(dt,zoom);
    }

    openWorld(destination, point) {
      if (destination !== map && !this.textures.exists('room-' + destination.id)) {
        this.ui.notify('這間房的插畫目前無法載入。');
        if (this.world.length) return;
        destination = map;
        point = map.spawn;
      }
      this.world.forEach(object => object.destroy());
      this.world = [];
      this.milestoneDecor?.objects?.forEach(object => object.destroy());
      this.milestoneDecor = null;
      this.walkers = [];
      this.canopySprites = [];
      this.foregroundOccluders = [];
      this.critters = [];
      this.seat = null;
      this.sleep = null;
      this.tryOnOutfit = null;
      this.walkTarget = null;
      this.walkQueue = [];
      this.walkStall = 0;
      this.sandPrints = [];
      this.transitPuffs = [];
      this.sandLayer?.clear();
      this.cancelTrackRace(true);
      this.cancelFishing(true);
      this.closeOvenGame();
      this.cancelBeachHunt(true);
      this.clearCompanion();
      this.clearCozyHearts();
      this.clearGatherFeedbacks();
      this.gatherThrottle?.reset();
      if (this.sparkleSprites?.length) {
        this.sparkleSprites.forEach(sp => sp.destroy());
        this.sparkleSprites = [];
      }
      this._coSitNotifiedKey = null;
      this.sleepingPlayer.setVisible(false);
      this.sleepShadow.setVisible(false);
      this.sleepPillowShadow.setVisible(false);
      this.sleepCover.setVisible(false);
      this.sleepOverlay.setVisible(false);
      this.remoteSleepOverlay.setVisible(false);
      const prevRoom = this.current;
      this.current = destination;
      this.talkingResident = null;
      this.activeEncounters = [];
      this.activeStrolls = [];
      if (this.playerStroll) this.endPlayerStroll('leave', false);
      this.playerStroll = null;
      this.mayorPetition = null;
      this.mayorInauguration = null;
      this.policyRally = null;
      this.electionCeremony = null;
      this.residentApproach = null;
      this.route.setVisible((this.showRoute || Boolean(this.marathon)) && destination === map);
      const [width,height] = destination.size;
      const separateArea = destination !== map;
      const outdoors = destination.kind === 'outdoor';
      // Render the illustration at its native ratio and preserve authored floor coordinates.
      const art = separateArea ? this.textures.get('room-' + destination.id).getSourceImage() : null;
      this.sceneHeight = art ? width * art.height / art.width : height;
      this.floorScale = this.sceneHeight / height;
      const safe = point?.every(Number.isFinite) && walkable(destination,...point) ? point : destination.spawn;
      this.position = {x:safe[0],y:safe[1]};
      this.velocity = {x:0,y:0};
      const camera = this.cameras.main;
      this.ui.close();
      this.marker.clear();
      this.selection?.clear();
      this.sceneEffects = {
        indoors:isIndoors(destination),
        isIsland:destination === map,
        floorScale:this.floorScale,
        ...(destination === map
          ? {
              ...effects,
              windows: decoration.windows,
              sunSpots: [
                ...canopies.slice(2, 10).map(([cx, cy, r]) => [cx, Math.round(cy + r * 0.55), Math.round(r * 0.72)]),
                ...decoration.props.filter(([type]) => type === 'flowers').slice(0, 4).map(([, fx, fy]) => [fx, fy, 15])
              ]
            }
          : destination.ambient)
      };
      if (destination === map) {
        this.world.push(this.add.image(0,0,'island').setOrigin(0).setDisplaySize(width,height));
        this.world.push(floorDetails(this,map.roads));
        for (const [i,place] of locations.entries()) {
          if (place.groundPatch && this.textures.exists('ground-' + i)) {
            const {position,size} = place.groundPatch;
            this.world.push(this.add.image(...position,'ground-' + i).setOrigin(0).setDisplaySize(...size));
          }
          if (place.art && this.textures.exists('building-' + i)) {
            const {foot,size,origin = [0.5,1]} = place.art;
            this.world.push(this.add.image(...foot,'building-' + i).setOrigin(...origin).setDisplaySize(...size).setDepth(foot[1]));
          }
        }
        const decor = scenery(this,decoration);
        this.world.push(...decor.objects);
        if (decor.foregrounds?.length) this.foregroundOccluders.push(...decor.foregrounds);
        this._baseSceneLamps = [...decor.lamps];
        this.sceneEffects.lamps = [...decor.lamps];
        this.syncMilestoneDecor(false);
        this.canopySprites = canopies.map(([x,y,r],i) => {
          const depth = canopyAnchorDepth(x, y, r);
          const sprite = this.add.image(x,y,'canopy-' + i).setDisplaySize(r*2,r*2).setDepth(depth);
          this.foregroundOccluders.push({ sprite, x, y, rx: r * 0.92, topY: y - r * 0.9, depth, minAlpha: 0.56 });
          return sprite;
        });
        this.world.push(...this.canopySprites);
        this.critters = spawnIslandCritters(this);
        const syncResult = this.residentSync?.sync(state, 'island', residents, this.residentPoseContext, { force: true });
        this.walkers = residents.map(r => {
          const pose = syncResult?.poses.get(r.id) ?? deriveResidentPose(r, state, this.residentPoseContext);
          const act = pose.act;
          const patrol = pose.patrol ?? (act.room === 'island' && act.points?.length ? act.points : r.activity);
          const patrolIndex = act.room === 'island' ? pose.patrolIndex : 0;
          const doorPt = pose.doorPoint ?? (act.room !== 'island' ? topLevelRoomFor(act.room)?.outdoor : null);
          const rawStart = act.room === 'island' ? pose.point : (doorPt ?? patrol[0]);
          const start = walkable(map, ...rawStart) ? rawStart : patrol[0];
          const profile = characters.get(r.sprite);
          const wScale = profile.sizeScale ?? 1;
          const baseDisplayWidth = profile.displayWidth * .83 * wScale;
          const baseDisplayHeight = profile.displayHeight * .83 * wScale;
          const sprite = this.add.sprite(...start, r.sprite, profile.idle[act.facing ?? 'down'] ?? profile.idle.down)
            .setOrigin(...profile.origin)
            .setDisplaySize(baseDisplayWidth, baseDisplayHeight)
            .setDepth(start[1]);
          const shadow = this.add.image(...start, 'ground-shadow')
            .setOrigin(0.5, 0.55)
            .setDepth(start[1] - 0.1);
          this.setGroundShadowSize(shadow, wScale, 0.83);
          this.world.push(shadow, sprite);
          return {
            sprite,
            shadow,
            scale: wScale,
            baseDisplayWidth,
            baseDisplayHeight,
            data: r,
            profile,
            pos: { x: start[0], y: start[1] },
            vel: { x: 0, y: 0 },
            facing: act.facing ?? 'down',
            walkDistance: 0,
            stall: 0,
            patrol,
            patrolIndex,
            pauseUntil: 0,
            route: [],
            routeGoal: null,
            targetRoom: act.room,
            enteringRoom: null,
            leaving: false,
            slotKey: act.room + ':' + act.period + ':' + act.source
          };
        });
        if (hasMayorPolicy(state, 'park')) {
          for (const [fx, fy, petal] of [[212, 444, 0xf6c5cc], [250, 442, 0xf8e5a8]]) {
            const fg = this.add.graphics().setDepth(fy);
            fg.fillStyle(0x7ca274, 0.7).fillEllipse(fx, fy + 2, 16, 6);
            fg.fillStyle(petal, 0.92).fillCircle(fx - 3.5, fy, 2.3).fillCircle(fx + 3.5, fy - 1, 2.2).fillCircle(fx, fy - 3, 2.4);
            this.world.push(fg);
          }
        }
        if (hasMayorPolicy(state, 'eco')) {
          const eg = this.add.graphics().setDepth(0.5);
          eg.lineStyle(1.3, 0x9ce8f5, 0.48).strokeEllipse(435, 548, 42, 14).strokeEllipse(610, 520, 34, 11);
          this.world.push(eg);
        }
        const harborVisitor = harborVisitorForDay(state.day ?? 1);
        this.harborVisitorRender = harborVisitor
          ? renderHarborVisitor(this, harborVisitor, harborVisitor.boatPoint, harborVisitor.point, this.floorScale)
          : null;
        if (this.harborVisitorRender) {
          this.harborVisitorRender.boatBaseY = this.harborVisitorRender.boat?.y ?? null;
          this.harborVisitorRender.visitor = harborVisitor;
          if (this.harborVisitorRender.objects?.length) {
            this.world.push(...this.harborVisitorRender.objects);
          }
        }
        this.dailySurpriseRender = null;
        this.hallGalleryRender = null;
        this.syncDailySurprise(true);
        this.refreshInteractions();
      } else {
        this.harborVisitorRender = null;
        this.dailySurpriseRender = null;
        this.hallGalleryRender = null;
        this.world.push(this.add.image(0,0,'room-' + destination.id).setOrigin(0).setDisplaySize(width,this.sceneHeight));
        this._baseSceneLamps = [...(this.sceneEffects.lamps ?? [])];
        if (destination.id === 'beach') this.syncMilestoneDecor(false);
        this.syncDailySurprise(true);
        this.renderCottageDecor(destination.id);
        if (destination.id === 'hall') {
          const galleryItem = destination.interactions?.find(it => it.kind === 'collection-gallery');
          const showcase = buildHallCollectionShowcase(state, { albumCount: readAlbum().length });
          this.hallGalleryRender = renderHallCollectionWall(this, showcase, galleryItem?.point ?? [365, 228], this.floorScale);
          if (this.hallGalleryRender?.objects?.length) {
            this.world.push(...this.hallGalleryRender.objects);
          }
        }
        if (hasMayorPolicy(state, 'library') && (destination.id === 'hall-3f' || destination.id === 'home-4')) {
          const shelf = destination.interactions?.find(it => it.name === '島嶼藏書架' || it.name === '胡桃木書架');
          if (shelf) {
            const [sx, sy] = shelf.point;
            const bg = this.add.graphics().setDepth(sy - 0.5);
            const y = sy * this.floorScale;
            // 以暖木紙卷質感小光暈取代原本生硬的紅黃藍三色方塊
            bg.fillStyle(0xf5ead2, 0.42).fillEllipse(sx - 12, y - 2, 12, 4);
            this.world.push(bg);
          }
        }
        if (outdoors) {
          const fgShrubs = renderForegroundShrubs(this, destination.id, this.floorScale);
          if (fgShrubs.objects.length) this.world.push(...fgShrubs.objects);
          if (fgShrubs.foregrounds.length) this.foregroundOccluders?.push(...fgShrubs.foregrounds);
        }
        if (destination.id === 'park' && hasMayorPolicy(state, 'park')) {
          for (const [fx, fy, petal] of [
            [185, 255, 0xf6c5cc],
            [705, 255, 0xf8e5a8],
            [245, 148, 0xd8d0f2],
            [645, 148, 0xf6c5cc]
          ]) {
            const g = this.add.graphics().setDepth(fy);
            const y = fy * this.floorScale;
            g.fillStyle(0x7ca274, 0.72).fillEllipse(fx, y + 3, 24, 9);
            g.fillStyle(petal, 0.92).fillCircle(fx - 5, y, 3.2).fillCircle(fx + 5, y - 1, 3).fillCircle(fx, y - 4, 3.3);
            g.fillStyle(0xfff4cf, 0.95).fillCircle(fx, y - 1, 1.5);
            this.world.push(g);
          }
        }
        // Spawn indoor/sub-area resident bears visiting this room (including current elected mayor in hall-3f)
        const syncResult = this.residentSync?.sync(state, destination.id, residents, this.residentPoseContext, { force: true });
        this.walkers = residents
          .map(r => {
            const pose = syncResult?.poses.get(r.id);
            return { r, act: pose?.act ?? residentActivityFor(r.id, state), visit: pose?.visit ?? indoorVisitForBear(r.id, state) };
          })
          .filter(({ r, visit }) => r.id !== state.player && visit?.room === destination.id)
          .map(({ r, act, visit }) => this.spawnRoomWalker(r, visit, false, this.residentSlotKey(act, visit)));
        this.refreshInteractions();
        this.drawRoomPins();
      }
      this._lastResidentMinute = Math.floor(state.minutes);
      this.ui.location(separateArea ? destination.name : '環島散步',outdoors ? 'outdoor' : separateArea ? 'room' : 'island');
      this.fit = this.fitZoom();
      const portrait = this.scale.height > this.scale.width;
      const mobile = this.isMobileView();
      let initialZoom;
      if (separateArea) {
        initialZoom = this.fit * (portrait ? (outdoors ? 1.85 : 2.2) : mobile ? 1.24 : 1.18);
      } else {
        initialZoom = islandInitialZoom({
          fitZoom: this.fit,
          coverZoom: this.coverZoom(),
          mobile,
          portrait
        });
      }
      const minZ = this.minZoom();
      const maxZ = Math.max(2.35, minZ * 2.6, this.fit * 2.8);
      camera.setZoom(Phaser.Math.Clamp(initialZoom, minZ, maxZ));
      camera.centerOn(...this.followCenter(safe[0], safe[1] * this.floorScale));
      this.clampCamera();
      this.inputState.setFollow(true);
      this.applyCharacter();
      this.refreshRemotePeersForRoom();
      this.renderPlayer(0,false);
      this.save();
      this.publishMp(true);
      this.syncMpUi();
      if (prevRoom && prevRoom !== destination && destination !== map) {
        const sceneHints = scenePolicyEffectHints(destination.id, state);
        if (sceneHints.length) this.ui.notify(sceneHints[0].sceneHint, 3600);
      }
      if ((state.sound || state.music !== 'off') && this.soundUnlocked) void restoreSound(this);
    }

    residentSlotKey(act, visit) {
      return `${act.room}:${act.period}:${act.source}:${visit?.idleType ?? act.idleType ?? 'walk'}:${visit?.seatName ?? ''}:${visit?.seatSlot ?? 0}:${visit?.bedName ?? ''}`;
    }

    isWalkerVisible(walker) {
      return Boolean(walker?.sprite?.visible || walker?.seatedSprite?.visible || walker?.sleepSprite?.visible);
    }

    walkerTalkPoint(walker) {
      if (walker.indoorVisit?.talkPoint) return walker.indoorVisit.talkPoint;
      if (walker.seatState?.slot?.point) return walker.seatState.slot.point;
      if (walker.sleepState?.targetPoint) return walker.sleepState.targetPoint;
      if (walker.pos) return [walker.pos.x, walker.pos.y];
      return [walker.sprite.x, walker.sprite.y / (this.floorScale || 1)];
    }

    clearResidentSleep(walker) {
      if (!walker) return;
      walker.sleepState = null;
      walker.sleepSprite?.setVisible(false);
      walker.sprite?.setAlpha(1).setVisible(true);
      walker.shadow?.setAlpha(1).setVisible(true);
    }

    positionWalkerBubble(walker, text) {
      if (!walker?.sprite?.visible || !walker.pos) {
        walker?.bubble?.setVisible(false);
        return;
      }
      if (!walker.bubble) {
        walker.bubble = this.makeBubbleText(964);
        this.world.push(walker.bubble);
      }
      if (walker.bubbleText !== text) {
        walker.bubbleText = text;
        this.setBubbleContent(walker.bubble, text);
      }
      const zoom = Math.max(0.5, this.cameras.main.zoom || 1);
      const bubbleScale = 0.52 / zoom;
      const visibleHeight = Math.max(
        18,
        walker.sprite.displayHeight * (walker.profile.bodyHeight ?? walker.profile.frameHeight) / walker.profile.frameHeight
      );
      walker.bubble
        .setPosition(walker.pos.x, walker.pos.y * this.floorScale - visibleHeight - 7 / zoom)
        .setScale(bubbleScale)
        .setVisible(!this.ui?.paused);
    }

    cancelResidentEncounter(walker) {
      const enc = walker?.encounter;
      if (!enc) return;
      for (const participant of enc.bears ?? []) {
        if (participant.encounter === enc) participant.encounter = null;
        participant.bubble?.setVisible(false);
        if (participant.vel) {
          participant.vel.x = 0;
          participant.vel.y = 0;
        }
      }
      if (this.activeEncounters) {
        const idx = this.activeEncounters.indexOf(enc);
        if (idx !== -1) this.activeEncounters.splice(idx, 1);
      }
    }

    cancelCompanionStroll(walker, restoreSchedule = true) {
      const stroll = walker?.stroll;
      if (!stroll) return;
      for (const participant of stroll.bears ?? []) {
        if (participant.stroll === stroll) participant.stroll = null;
        clearWalkerRoute(participant);
        if (participant.vel) {
          participant.vel.x = 0;
          participant.vel.y = 0;
        }
        participant.walkDistance = 0;
        participant.stall = 0;
        if (
          restoreSchedule
          && this.current
          && this.isWalkerVisible(participant)
          && !participant.leaving
          && !participant.enteringRoom
          && !participant.seatState
          && !participant.sleepState
        ) {
          const dest = participant.patrol?.length
            ? participant.patrol[(participant.patrolIndex ?? 0) % participant.patrol.length]
            : participant.indoorVisit?.point ?? null;
          if (dest) {
            planWalkerRoute(participant, this.current, dest, { floorScale: this.floorScale });
          }
        }
      }
      if (this.activeStrolls) {
        const idx = this.activeStrolls.indexOf(stroll);
        if (idx !== -1) this.activeStrolls.splice(idx, 1);
      }
    }

    tryStartCompanionStroll(walkerA, walkerB, liveState, decisionState) {
      if (!this.current || !isOutdoorRoom(this.current.id)) return false;
      if (this.current.id === 'park' && this.trackRace) return false;
      if (!walkerA || !walkerB || walkerA.stroll || walkerB.stroll) return false;
      if (!this.isWalkerVisible(walkerA) || !this.isWalkerVisible(walkerB)) return false;

      const decision = evaluateCompanionStroll(walkerA.data.id, walkerB.data.id, liveState, {
        room: this.current.id,
        talkingBearId: this.talkingResident?.data?.id ?? null,
        playerBearId: liveState.player,
        isSeatedA: Boolean(walkerA.seatState || walkerA.indoorVisit?.seated),
        isSeatedB: Boolean(walkerB.seatState || walkerB.indoorVisit?.seated),
        isSleepingA: Boolean(walkerA.sleepState),
        isSleepingB: Boolean(walkerB.sleepState),
        isTransitioningA: Boolean(walkerA.enteringRoom || walkerA.leaving),
        isTransitioningB: Boolean(walkerB.enteringRoom || walkerB.leaving),
        decisionState
      });
      if (!decision) return false;

      const wFirst = decision.bearA === walkerA.data.id ? walkerA : walkerB;
      const wSecond = wFirst === walkerA ? walkerB : walkerA;
      const avoidPoints = this.current === map
        ? rooms.map(r => r.outdoor).filter(Boolean)
        : (this.current.exit ? [this.current.exit] : []);
      const plan = planCompanionStroll(this.current, wFirst.pos, wSecond.pos, {
        floorScale: this.floorScale,
        directionSeed: decision.directionSeed,
        distance: decision.distance,
        maxDuration: decision.maxDuration,
        avoidPoints
      });
      if (!plan) return false;

      const stroll = {
        pairKey: decision.pairKey,
        room: this.current.id,
        bears: [wFirst, wSecond],
        arrived: new Set(),
        elapsed: 0,
        maxDuration: plan.maxDuration,
        facing: plan.facing
      };
      wFirst.stroll = stroll;
      wSecond.stroll = stroll;
      wFirst.route = plan.pathA;
      wSecond.route = plan.pathB;
      wFirst.routeGoal = null;
      wSecond.routeGoal = null;
      wFirst.patrolTargetIndex = null;
      wSecond.patrolTargetIndex = null;
      wFirst.stall = 0;
      wSecond.stall = 0;
      if (!this.activeStrolls) this.activeStrolls = [];
      this.activeStrolls.push(stroll);
      return true;
    }

    updateCompanionStrolls(time, dt) {
      if (!this.activeStrolls?.length) return;
      const curRoomId = this.current?.id ?? null;
      const outdoorOk = Boolean(curRoomId && isOutdoorRoom(curRoomId) && !(curRoomId === 'park' && this.trackRace));
      const talkingId = this.talkingResident?.data?.id ?? null;
      for (let i = this.activeStrolls.length - 1; i >= 0; i--) {
        const stroll = this.activeStrolls[i];
        const [a, b] = stroll.bears;
        const stillValid = outdoorOk
          && stroll.room === curRoomId
          && a && b
          && this.isWalkerVisible(a) && this.isWalkerVisible(b)
          && a !== this.talkingResident && b !== this.talkingResident
          && !a.seatState && !b.seatState
          && !a.sleepState && !b.sleepState
          && !a.indoorVisit?.seated && !b.indoorVisit?.seated
          && !a.enteringRoom && !b.enteringRoom
          && !a.leaving && !b.leaving
          && canResidentInteract(a.data.id, state, { talkingBearId: talkingId, playerBearId: state.player })
          && canResidentInteract(b.data.id, state, { talkingBearId: talkingId, playerBearId: state.player })
          && residentActivityFor(a.data.id, state).room === curRoomId
          && residentActivityFor(b.data.id, state).room === curRoomId;
        if (!stillValid) {
          this.cancelCompanionStroll(a, true);
          continue;
        }
        if (dt > 0) {
          stroll.elapsed += dt;
          if (stroll.arrived.size >= 2 || stroll.elapsed >= stroll.maxDuration) {
            this.cancelCompanionStroll(a, true);
            a.pauseUntil = time + 400;
            b.pauseUntil = time + 400;
          }
        }
      }
    }

    hideWalkerVisuals(walker) {
      if (!walker) return;
      this.cancelResidentEncounter(walker);
      this.cancelCompanionStroll(walker, false);
      if (this.residentApproach?.walker === walker) this.cancelResidentApproach(false);
      walker.leaving = false;
      clearWalkerRoute(walker);
      walker.patrol = null;
      walker.seatState = null;
      walker.sleepState = null;
      walker.sprite?.setVisible(false).setAlpha(1);
      walker.shadow?.setVisible(false).setAlpha(1);
      walker.seatedSprite?.setVisible(false);
      walker.seatShadow?.setVisible(false);
      walker.sleepSprite?.setVisible(false);
      walker.bubble?.setVisible(false);
    }

    isSeatSlotBusy(itemName, slotIndex, excludeWalkerId = null) {
      if (this.seat && (this.seat.item.baseItem ?? this.seat.item).name === itemName && (this.seat.item.slotIndex ?? 0) === slotIndex) {
        return true;
      }
      if (this.companion && this.companion.itemName === itemName && (this.companion.slotIndex ?? 0) === slotIndex) {
        return true;
      }
      if (this.remotePeers) {
        for (const peer of this.remotePeers.values()) {
          if (peer.data.room === this.current?.id && peer.data.seated && peer.data.seatPose?.name === itemName
            && (peer.data.seatPose.slot ?? 0) === slotIndex) {
            return true;
          }
        }
      }
      if (this.walkers) {
        for (const w of this.walkers) {
          if (w.data.id === excludeWalkerId || !w.seatState?.slot) continue;
          const bName = (w.seatState.slot.baseItem ?? w.seatState.slot).name;
          if (bName === itemName && (w.seatState.slot.slotIndex ?? 0) === slotIndex) return true;
        }
      }
      return false;
    }

    resolveResidentSeatSlot(visit, walkerId = null) {
      const interactions = this.current?.interactions ?? [];
      const item = (visit.seatName
        ? interactions.find(it => it.kind === 'rest' && it.name === visit.seatName && (it.seat || it.seats?.length))
        : null)
        ?? interactions.find(it => it.kind === 'rest' && (it.seat || it.seats?.length));
      if (!item) return null;
      const slots = this.seatSlots(item);
      const preferred = slots.find(s => s.slotIndex === (visit.seatSlot ?? 0));
      if (preferred && !this.isSeatSlotBusy(item.name, preferred.slotIndex, walkerId)) return preferred;
      return slots.find(s => !this.isSeatSlotBusy(item.name, s.slotIndex, walkerId)) ?? null;
    }

    resolveResidentBed(visit) {
      const interactions = this.current?.interactions ?? [];
      return (visit.bedName
        ? interactions.find(it => it.kind === 'sleep' && it.bed && it.name === visit.bedName)
        : null)
        ?? interactions.find(it => it.kind === 'sleep' && it.bed)
        ?? null;
    }

    positionSeatedPose(holder, key, profile, spriteTexture, slot, progress, scaleX, scaleY, footPos) {
      const wasNew = !holder.seatCanvas;
      const {joints, spriteScale} = this.ensureSeatedCanvas(
        holder, key, profile, spriteTexture, slot.seatView, slot.seatFacing, progress
      );
      if (wasNew && holder.data && holder.indoorVisit && holder.seatedSprite) {
        this.world.push(holder.seatShadow, holder.seatedSprite);
      }
      const {travel, support} = seatMotion(progress);
      const [seatX, seatY] = slot.seat;
      const footY = footPos.y * this.floorScale;
      const seatTop = seatY * this.floorScale;
      const plantHip = footY - (holder.seatDrawn.sole - joints.hip) * scaleY;
      const poseX = Phaser.Math.Linear(footPos.x, seatX, travel);
      const poseY = Phaser.Math.Linear(plantHip, seatTop, travel);
      const depthY = Math.max(footPos.y, seatY + 12);
      const visibleHeight = (profile.bodyHeight ?? profile.frameHeight) * scaleY;
      holder.seatShadow.setDisplaySize(visibleHeight * .64, visibleHeight * .19)
        .setPosition(seatX, seatTop).setAngle(slot.seatAngle ?? 0)
        .setDepth(depthY - .05).setAlpha(support).setVisible(support > 0);
      holder.seatedSprite.setOrigin(profile.origin[0], joints.hip / profile.frameHeight)
        .setPosition(poseX, poseY).setDepth(depthY + .01)
        .setScale(scaleX * spriteScale, scaleY * spriteScale).setAlpha(1).setVisible(true);
    }

    renderResidentSleep(walker, dt = 0) {
      const sleepState = walker.sleepState;
      const bedItem = sleepState?.item;
      if (!sleepState || sleepState.phase === 'approach' || !bedItem?.bed) return;
      const tucked = Phaser.Math.SmoothStep(sleepState.elapsed, 0, 0.55);
      const doneTucking = tucked >= 0.99;
      walker.sprite.setAlpha(1 - tucked).setVisible(!doneTucking);
      walker.shadow?.setAlpha((1 - tucked) * (this.weatherShadowFactor ?? 1)).setVisible(!doneTucking);
      if (!walker.sleepSprite) {
        walker.sleepSprite = this.add.image(0, 0).setVisible(false);
        this.world.push(walker.sleepSprite);
      }
      const earlierOnBed = this.walkers.findIndex(w =>
        w !== walker && w.sleepState && w.sleepState.phase !== 'approach' && w.sleepState.item === bedItem
      );
      const earlierBeforeMe = earlierOnBed !== -1 && earlierOnBed < this.walkers.indexOf(walker);
      const overlayBusy = Boolean(this.sleep || this.remoteSleepOverlay?.visible || earlierBeforeMe);
      const ov = !overlayBusy ? bedItem.bed.overlays?.[walker.data.id] : null;
      if (ov && this.textures.exists(ov.image)) {
        const roomArt = this.textures.get('room-' + this.current.id).getSourceImage();
        const ppu = roomArt.width / this.current.size[0];
        const [bx, by, bw, bh] = ov.box;
        walker.sleepSprite.setTexture(ov.image).setOrigin(0, 0).setFlipX(false).setAngle(0)
          .setPosition(bx / ppu, by / ppu)
          .setDisplaySize(bw / ppu, bh / ppu)
          .setDepth(bedItem.point[1] + 0.01).setAlpha(tucked).setVisible(true);
      } else if (walker.profile.sleepIllustration && this.textures.exists(walker.profile.sleepIllustration)) {
        const src = this.textures.get(walker.profile.sleepIllustration).getSourceImage();
        const headOnLeft = bedItem.bed.headSide === 'left';
        const bedWidth = bedItem.bed.width ?? 140;
        const [px, py] = bedItem.bed.pillow ?? [walker.pos.x, walker.pos.y - 45];
        const shift = overlayBusy ? (headOnLeft ? 1 : -1) * bedWidth * 0.28 : 0;
        const w = bedWidth * 0.56 * (walker.profile.sizeScale ?? 1);
        const h = w * src.height / src.width;
        const breathe = 1 + 0.008 * Math.sin(sleepState.elapsed * 3.8);
        walker.sleepSprite.setTexture(walker.profile.sleepIllustration)
          .setOrigin(headOnLeft ? 0.15 : 0.85, 0.88).setFlipX(headOnLeft).setAngle(0)
          .setPosition(px + shift, (py + 6) * this.floorScale)
          .setDisplaySize(w, h * breathe)
          .setDepth(bedItem.point[1] + 0.02).setAlpha(tucked).setVisible(true);
      } else {
        walker.sleepSprite.setVisible(false);
        walker.sprite.setAlpha(1).setVisible(true);
        walker.shadow?.setAlpha(this.weatherShadowFactor ?? 1).setVisible(true);
      }
      if (sleepState.phase === 'sleeping' && dt > 0) {
        sleepState.zzzTimer = (sleepState.zzzTimer ?? 0) + dt;
        if (sleepState.zzzTimer >= 1.85) {
          sleepState.zzzTimer = 0;
          const [px, py] = bedItem.bed.pillow ?? [walker.pos.x, walker.pos.y - 24];
          const headOnLeft = bedItem.bed.headSide === 'left';
          const shift = overlayBusy ? (headOnLeft ? 1 : -1) * (bedItem.bed.width ?? 140) * 0.26 : 0;
          this.spawnFloatingGlyph(px + shift + (Math.random() - 0.5) * 8, py * this.floorScale - 16, Math.random() < 0.55 ? 'Z' : 'z', '#fff8e2', '#30493e', 15, 1.8);
        }
      }
    }

    applyRoomWalkerVisit(walker, visit, atDoor = false) {
      const destination = this.current;
      walker.indoorVisit = visit;
      walker.leaving = false;
      walker.patrolTargetIndex = null;
      walker.stuckWaitingSlot = false;
      walker.rescueAttempts = 0;
      walker.stall = 0;
      walker.stallAnchor = null;
      const curPt = [walker.pos.x, walker.pos.y];
      if (visit.idleType === 'sleep') {
        const bedItem = this.resolveResidentBed(visit);
        const targetPt = bedItem && walkable(destination, ...bedItem.point)
          ? bedItem.point
          : (walkable(destination, ...visit.point) ? visit.point : destination.spawn);
        walker.patrol = null;
        walker.seatState = null;
        walker.seatedSprite?.setVisible(false);
        walker.seatShadow?.setVisible(false);
        if (!atDoor || Math.hypot(targetPt[0] - curPt[0], (targetPt[1] - curPt[1]) * this.floorScale) <= 6) {
          walker.pos.x = targetPt[0];
          walker.pos.y = targetPt[1];
          clearWalkerRoute(walker);
          walker.facing = 'up';
          walker.sleepState = bedItem ? { item: bedItem, targetPoint: targetPt, phase: 'sleeping', elapsed: 1, zzzTimer: Math.random() * 1.2 } : null;
          if (walker.sleepState) this.renderResidentSleep(walker, 0);
        } else {
          planWalkerRoute(walker, destination, targetPt, { floorScale: this.floorScale });
          walker.sleepState = bedItem ? { item: bedItem, targetPoint: targetPt, phase: 'approach', elapsed: 0, zzzTimer: 0 } : null;
        }
        return;
      }
      if (visit.idleType === 'sit' && !visit.seated) {
        this.clearResidentSleep(walker);
        const slot = performance.now() >= (walker.yieldSeatUntil ?? 0)
          ? this.resolveResidentSeatSlot(visit, walker.data.id)
          : null;
        walker.patrol = null;
        if (slot) {
          if (!atDoor || Math.hypot(slot.point[0] - curPt[0], (slot.point[1] - curPt[1]) * this.floorScale) <= 6) {
            walker.pos.x = slot.point[0];
            walker.pos.y = slot.point[1];
            clearWalkerRoute(walker);
            walker.facing = slot.seatFacing ?? visit.facing ?? 'down';
            walker.seatState = { slot, phase: 'seated', progress: 1, turnTime: 0 };
            this.positionSeatedPose(
              walker, 'resident-seat-' + walker.data.id, walker.profile, walker.sprite.texture,
              slot, 1, walker.scale, walker.scale, walker.pos
            );
            walker.sprite.setVisible(false);
            walker.shadow?.setVisible(false);
          } else {
            planWalkerRoute(walker, destination, slot.point, { floorScale: this.floorScale });
            walker.seatState = { slot, phase: 'approach', progress: 0, turnTime: 0 };
          }
          return;
        }
      }
      this.clearResidentSleep(walker);
      const pts = visit.points?.length ? visit.points : (visit.point ? [visit.point] : null);
      const startIndex = Number.isInteger(visit.phaseIndex) && pts?.length ? (visit.phaseIndex % pts.length) : 0;
      const rawTarget = pts?.[startIndex] ?? visit.point ?? destination.spawn;
      const targetPt = walkable(destination, ...rawTarget) ? rawTarget : destination.spawn;
      walker.patrol = pts;
      walker.patrolIndex = startIndex;
      walker.pauseUntil = atDoor ? 0 : performance.now() + 1400;
      if (atDoor && Math.hypot(targetPt[0] - curPt[0], (targetPt[1] - curPt[1]) * this.floorScale) > 6) {
        planWalkerRoute(walker, destination, targetPt, { floorScale: this.floorScale });
      } else {
        clearWalkerRoute(walker);
      }
    }

    transitionRoomWalker(walker, visit, nextKey) {
      this.cancelResidentEncounter(walker);
      this.cancelCompanionStroll(walker, false);
      walker.indoorVisit = visit;
      walker.slotKey = nextKey;
      walker.leaving = false;
      if (walker.seatState && visit.idleType !== 'sit') {
        if (walker.seatState.phase !== 'rise') walker.seatState.phase = 'rise';
        return;
      }
      if (walker.seatState && visit.idleType === 'sit') {
        const curSlot = walker.seatState.slot;
        const sameSeat = curSlot && (!visit.seatName || (curSlot.baseItem ?? curSlot).name === visit.seatName)
          && (visit.seatSlot === undefined || curSlot.slotIndex === visit.seatSlot);
        if (sameSeat) return;
        if (walker.seatState.phase !== 'rise') walker.seatState.phase = 'rise';
        return;
      }
      if (walker.sleepState && visit.idleType === 'sleep') {
        const bedItem = this.resolveResidentBed(visit);
        if (bedItem && walker.sleepState.item === bedItem) return;
      }
      this.applyRoomWalkerVisit(walker, visit, true);
    }

    spawnRoomWalker(r, visit, atDoor = false, slotKey = '') {
      const destination = this.current;
      const roomHeight = destination.characterHeight;
      const profile = characters.get(r.sprite);
      const scale = scaleForProfile(profile, roomHeight);
      if (visit.seated) {
        const placement = computeMayorSeatPlacement(profile, visit, this.floorScale, roomHeight);
        const texKey = 'mayor-seat-' + r.id;
        const srcTex = this.textures.get(r.sprite);
        const facing = visit.facing ?? 'down';
        const baseFrame = srcTex.get(profile.idle[facing] ?? profile.idle.down);
        const joints = seatJoints(profile, facing);
        const illustrationKey = profile.seatIllustrations?.front;
        const illustration = illustrationKey && this.textures.exists(illustrationKey)
          ? this.textures.get(illustrationKey).getSourceImage()
          : null;
        if (this.textures.exists(texKey)) this.textures.remove(texKey);
        const canvasTex = this.textures.createCanvas(texKey, profile.frameWidth, profile.frameHeight);
        const ctx = canvasTex.context;
        paintSeatPose(ctx, baseFrame, joints, 1);
        if (illustration) {
          const seatScale = profile.seatScale?.front ?? 1;
          blendSeatIllustration(ctx, illustration, 1, false, profile.seatOriginalAbove ?? 0, seatScale, joints.hip);
        }
        if (placement && placement.clipPx < profile.frameHeight) {
          ctx.clearRect(0, placement.clipPx, profile.frameWidth, profile.frameHeight - placement.clipPx);
        }
        canvasTex.refresh();
        const sprite = this.add.image(placement?.worldX ?? visit.point[0], placement?.worldY ?? (visit.point[1] * this.floorScale), texKey)
          .setOrigin(placement?.originX ?? 0.5, placement?.originY ?? profile.origin[1])
          .setDisplaySize(placement?.displayWidth ?? (profile.displayWidth * scale), placement?.displayHeight ?? (profile.displayHeight * scale))
          .setDepth(visit.point[1]);
        this.world.push(sprite);
        return {
          sprite,
          shadow: null,
          data: r,
          profile,
          scale: placement?.scale ?? scale,
          indoorVisit: visit,
          slotKey,
          pos: { x: placement?.x ?? visit.point[0], y: placement?.seatY ?? visit.point[1] },
          vel: { x: 0, y: 0 },
          facing,
          walkDistance: 0,
          stall: 0,
          patrol: null,
          patrolIndex: 0,
          patrolTargetIndex: null,
          pauseUntil: 0,
          route: [],
          routeGoal: null,
          seatState: null,
          sleepState: null,
          targetRoom: destination.id,
          enteringRoom: null,
          leaving: false
        };
      }
      const doorPt = destination.exit ?? destination.spawn;
      const pts = visit.points?.length ? visit.points : null;
      const startIndex = Number.isInteger(visit.phaseIndex) && pts?.length ? (visit.phaseIndex % pts.length) : 0;
      const initialTarget = (visit.idleType === 'walk' && pts) ? pts[startIndex] : visit.point;
      const targetPt = walkable(destination, ...initialTarget) ? initialTarget : destination.spawn;
      const startPt = atDoor && doorPt && walkable(destination, ...doorPt) ? doorPt : targetPt;
      const py = startPt[1] * this.floorScale;
      const baseDisplayWidth = profile.displayWidth * scale;
      const baseDisplayHeight = profile.displayHeight * scale;
      const sprite = this.add.sprite(startPt[0], py, r.sprite, profile.idle[visit.facing] ?? profile.idle.down)
        .setOrigin(...profile.origin)
        .setDisplaySize(baseDisplayWidth, baseDisplayHeight)
        .setDepth(startPt[1]);
      const shadow = this.add.image(startPt[0], py, 'ground-shadow')
        .setOrigin(0.5, 0.55)
        .setDepth(startPt[1] - 0.1);
      this.setGroundShadowSize(shadow, scale, 1);
      this.world.push(shadow, sprite);
      const walker = {
        sprite,
        shadow,
        baseDisplayWidth,
        baseDisplayHeight,
        data: r,
        profile,
        scale,
        indoorVisit: visit,
        slotKey,
        pos: { x: startPt[0], y: startPt[1] },
        vel: { x: 0, y: 0 },
        facing: visit.facing ?? 'down',
        walkDistance: 0,
        stall: 0,
        patrol: pts,
        patrolIndex: startIndex,
        patrolTargetIndex: null,
        pauseUntil: 0,
        route: [],
        routeGoal: null,
        seatState: null,
        sleepState: null,
        targetRoom: destination.id,
        enteringRoom: null,
        leaving: false
      };
      this.applyRoomWalkerVisit(walker, visit, atDoor);
      return walker;
    }

    pin([x,floorY],color,radius) {
      // 不再常駐繪製白底中心色點之甜甜圈標記；改由靠近時於 drawDynamicEffects 呈現柔和微光
      void x; void floorY; void color; void radius;
    }

    refreshInteractions() {
      const base = this.current === map
        ? outdoorItems
        : [...(exitById.has(this.current.id) ? [exitById.get(this.current.id)] : []),...this.current.interactions];
      const finds = dailyFindsForRoom(this.current.id,state.day,state.foundToday).map(t => ({
        name:t.icon + ' ' + t.name,label:'拾取 ' + t.name,point:t.point,kind:'treasure',treasure:t,text:t.text
      }));
      const ev = dailyEventForDay(state.day ?? 1, state);
      const evItems = (!ev.resolved && (ev.id === 'lost-item' || ev.id === 'tidal-conch') && this.current?.id === ev.room)
        ? [{ name: ev.itemName, label: ev.actionLabel, point: ev.point, kind: 'daily-event', event: ev, text: ev.itemText }]
        : [];
      const harborVisitor = this.current === map ? harborVisitorForDay(state.day ?? 1) : null;
      const harborItems = harborVisitor
        ? [{
          name: harborVisitor.title ? harborVisitor.title + '・' + harborVisitor.name : harborVisitor.name,
          label: '和' + harborVisitor.name + '打招呼',
          point: harborVisitor.point,
          kind: 'harbor-visitor',
          visitor: harborVisitor
        }]
        : [];
      const dailySurprise = this.activeDailySurprise();
      const surpriseItems = (dailySurprise && this.current?.id === dailySurprise.scene && dailySurprise.activeNow)
        ? [{
          name: dailySurprise.icon + ' ' + dailySurprise.title,
          label: dailySurprise.actionLabel,
          point: dailySurprise.point,
          kind: 'daily-surprise',
          surprise: dailySurprise
        }]
        : [];
      const roomTraceItems = this.current !== map && this.current?.id
        ? roomTracesForVisit(this.current.id, state.player).map(trace => ({
          name: trace.icon + ' ' + trace.label,
          label: trace.icon + ' 看看' + trace.label,
          point: trace.point,
          kind: 'room-trace',
          trace,
          text: trace.text
        }))
        : [];
      this.interactions = [...base,...finds,...evItems,...harborItems,...surpriseItems,...roomTraceItems];
    }

    activeDailySurprise() {
      return dailySurpriseForDay(state.day ?? 1, {
        ...state,
        previousWeather: this.previousSurpriseWeather ?? null
      });
    }

    syncDailySurprise(skipRefresh = false) {
      const surprise = this.activeDailySurprise();
      const shouldShow = Boolean(surprise && this.current?.id === surprise.scene && surprise.activeNow);
      const wantKey = shouldShow ? `${surprise.id}:${surprise.day}:${surprise.weather}` : null;
      const curKey = this.dailySurpriseRender?.key ?? null;
      if (wantKey === curKey) return;

      if (this.dailySurpriseRender?.objects?.length) {
        const oldSet = new Set(this.dailySurpriseRender.objects);
        for (const obj of oldSet) obj?.destroy?.();
        if (Array.isArray(this.world)) {
          this.world = this.world.filter(o => !oldSet.has(o));
        }
      }
      this.dailySurpriseRender = null;

      if (shouldShow) {
        const rendered = renderDailySurprise(this, surprise, this.floorScale);
        if (rendered?.objects?.length && Array.isArray(this.world)) {
          this.world.push(...rendered.objects);
        }
        this.dailySurpriseRender = { ...rendered, key: wantKey };
      }
      if (!skipRefresh) this.refreshInteractions();
    }

    drawRoomPins() {
      // 不在室內或島上常駐甜甜圈圓圈標記，維持繪本乾淨背景
      this.marker.clear();
    }

    drawDynamicEffects(time) {
      this.sparkleLayer.clear();
      const pulse = 0.5 + 0.5 * Math.sin(time / 280);
      if (this.walkTarget) {
        const wx = this.walkTarget.x;
        const wy = this.walkTarget.y * this.floorScale;
        const ring = 5.5 + pulse * 3.2;
        this.sparkleLayer.fillStyle(0xfff4d0, 0.14 + pulse * 0.1).fillEllipse(wx, wy, ring * 2, ring * 1.1);
        this.sparkleLayer.lineStyle(1.3, 0xfff7dc, 0.65).strokeEllipse(wx, wy, ring * 2, ring * 1.1);
      }
      if (this.position && !this.fishing && !this.trackRace && !this.seat && !this.sleep) {
        const nearDoor = this.nearbyEntrance(this.position.x, this.position.y);
        const nearObj = nearDoor ? null : this.nearbyInteraction(this.position.x, this.position.y)?.item;
        const focusPt = nearDoor?.point ?? nearObj?.point;
        if (focusPt && (!nearObj || (nearObj.kind !== 'treasure' && nearObj.kind !== 'daily-event' && nearObj.kind !== 'daily-surprise'))) {
          const fx = focusPt[0];
          const fy = focusPt[1] * this.floorScale;
          this.sparkleLayer.fillStyle(0xffe7a8, 0.18 + pulse * 0.14).fillEllipse(fx, fy, 18 + pulse * 4, 8 + pulse * 2);
        }
      }
      let sparkleIdx = 0;
      const hasSparkleTex = this.textures.exists('fx-sparkle');
      for (const item of this.interactions) {
        if (item.kind !== 'treasure' && item.kind !== 'daily-event' && item.kind !== 'daily-surprise') continue;
        if (item.kind === 'daily-surprise' && item.surprise?.resolved) continue;
        const [x,floorY] = item.point;
        const y = floorY * this.floorScale;
        const r = 4.2 + pulse * 2.2;
        this.sparkleLayer.fillStyle(0xffe79a, 0.24 + pulse * 0.22).fillCircle(x, y, r * 1.9);
        if (hasSparkleTex) {
          let sp = this.sparkleSprites[sparkleIdx];
          if (!sp) {
            sp = this.add.image(x, y, 'fx-sparkle').setOrigin(0.5, 0.5).setDepth(896);
            this.sparkleSprites.push(sp);
          }
          const size = 16 + pulse * 4;
          sp.setPosition(x, y - 3 - pulse * 2).setDisplaySize(size, size).setAlpha(0.75 + pulse * 0.25).setVisible(true);
          sparkleIdx += 1;
        } else {
          this.sparkleLayer.fillStyle(0xfff7d6, 0.92).fillCircle(x, y, 3.0);
          this.sparkleLayer.lineStyle(1.4, 0xf2b949, 0.85);
          this.sparkleLayer.beginPath();
          this.sparkleLayer.moveTo(x - r, y); this.sparkleLayer.lineTo(x + r, y);
          this.sparkleLayer.moveTo(x, y - r); this.sparkleLayer.lineTo(x, y + r);
          this.sparkleLayer.strokePath();
        }
      }
      for (let i = sparkleIdx; i < (this.sparkleSprites?.length ?? 0); i++) {
        this.sparkleSprites[i].setVisible(false);
      }
      if (this.current === map) {
        const mail = nextMailboxLetter(state);
        if (mail) {
          const mx = 320;
          const my = 232 - pulse * 2.5;
          this.sparkleLayer.fillStyle(0xffe79a, 0.24 + pulse * 0.16).fillCircle(mx, my, 8.5);
          this.sparkleLayer.fillStyle(0xfffaf0, 0.96).fillRoundedRect(mx - 6, my - 4, 12, 8, 1.5);
          this.sparkleLayer.lineStyle(1.3, 0xa35a38, 0.92).strokeRoundedRect(mx - 6, my - 4, 12, 8, 1.5);
          this.sparkleLayer.beginPath();
          this.sparkleLayer.moveTo(mx - 5.5, my - 3.5);
          this.sparkleLayer.lineTo(mx, my + 0.5);
          this.sparkleLayer.lineTo(mx + 5.5, my - 3.5);
          this.sparkleLayer.strokePath();
        }
        if (hasMayorPolicy(state, 'eco')) {
          const glints = [[422, 545], [449, 550], [608, 520]];
          glints.forEach(([gx, gy], idx) => {
            const wave = Math.sin(time * 0.004 + idx * 1.7);
            this.sparkleLayer.fillStyle(0xb9f3ff, 0.35 + (wave * 0.2)).fillEllipse(gx + wave * 3, gy, 5.5, 2.2);
          });
        }
        if (this.harborVisitorRender?.boat && Number.isFinite(this.harborVisitorRender.boatBaseY)) {
          this.harborVisitorRender.boat.y = this.harborVisitorRender.boatBaseY + Math.sin(time / 680) * 1.2;
          const v = this.harborVisitorRender.visitor;
          if (v && state.visitorGiftDay !== (state.day ?? 1)) {
            const [vx, vy] = v.point ?? [466, 458];
            const gx = vx + 9;
            const gy = vy * this.floorScale - 21 - pulse * 2;
            this.sparkleLayer.fillStyle(0xffe79a, 0.28 + pulse * 0.2).fillCircle(gx, gy, 5.2);
            this.sparkleLayer.fillStyle(0xfff5cf, 0.95).fillCircle(gx, gy, 2.3);
          }
        }
      }
      if (this.dailySurpriseRender?.surprise && this.current?.id === this.dailySurpriseRender.surprise.scene) {
        const sp = this.dailySurpriseRender.surprise;
        const [sx, sy] = sp.point ?? [0, 0];
        if (sp.effectKind === 'meteor') {
          const cycle = (time % 3400) / 3400;
          if (cycle < 0.36) {
            const p = cycle / 0.36;
            const mx = sx - 58 + p * 124;
            const my = (sy - 110 + p * 68) * this.floorScale;
            this.sparkleLayer.lineStyle(2.2, 0xfff8d8, (1 - p) * 0.85).lineBetween(mx, my, mx - 24, my - 13);
            this.sparkleLayer.fillStyle(0xffffff, 0.95).fillCircle(mx, my, 2.4);
          }
        } else if (sp.effectKind === 'butterflies') {
          for (let i = 0; i < 4; i++) {
            const bx = sx - 12 + i * 8 + Math.sin(time * 0.0024 + i * 1.6) * 9;
            const by = (sy - 10 + Math.cos(time * 0.0031 + i * 1.9) * 5) * this.floorScale;
            const flap = 2 + Math.abs(Math.sin(time * 0.015 + i * 1.3)) * 2.5;
            const col = i % 2 ? 0xa5d8f3 : 0xf9db9c;
            this.sparkleLayer.fillStyle(col, 0.9).fillEllipse(bx - flap * 0.7, by, flap, 2.4).fillEllipse(bx + flap * 0.7, by, flap, 2.4);
          }
        } else if (sp.effectKind === 'ship' && this.dailySurpriseRender.ship && Number.isFinite(this.dailySurpriseRender.shipBaseX)) {
          this.dailySurpriseRender.ship.x = this.dailySurpriseRender.shipBaseX + Math.sin(time / 2400) * 14;
        }
      }
      if (this.current?.id === 'park' && hasMayorPolicy(state, 'park')) {
        [[185, 255], [705, 255], [245, 148], [645, 148]].forEach(([fx, fy], idx) => {
          const flutter = Math.sin(time * 0.003 + idx * 1.4) * 5;
          const by = (fy - 8 + Math.cos(time * 0.004 + idx) * 2.5) * this.floorScale;
          this.sparkleLayer.fillStyle(idx % 2 ? 0xffefaa : 0xffcfd8, 0.8).fillCircle(fx + flutter, by, 1.9);
        });
      }
      if (hasMayorPolicy(state, 'cafe') && (this.current?.id === 'cafe' || this.current?.id === 'bakery')) {
        const counter = this.interactions.find(it => it.name === '咖啡吧檯' || it.name === '麵包櫃檯');
        if (counter) {
          const [cx, cy] = counter.point;
          const rise = ((time * 0.015) % 14);
          this.sparkleLayer.fillStyle(0xfff6e5, 0.45 * (1 - rise / 14)).fillCircle(cx - 4 + Math.sin(time * 0.004) * 2, (cy - 10 - rise) * this.floorScale, 2.2);
          this.sparkleLayer.fillStyle(0xfff6e5, 0.38 * (1 - ((rise + 7) % 14) / 14)).fillCircle(cx + 4 + Math.cos(time * 0.004) * 2, (cy - 10 - ((rise + 7) % 14)) * this.floorScale, 1.9);
        }
      }
      if (this.current?.id === 'bakery' || this.current?.id === 'grocer') {
        const claimedCount = (state.shopClaimedToday ?? []).filter(id => id === this.current.id).length;
        const maxClaims = (this.current.id === 'bakery' && hasMayorPolicy(state, 'cafe')) ? 2 : 1;
        if (claimedCount < maxClaims) {
          const counter = this.interactions.find(it => it.name === '麵包櫃檯' || it.name === '玻璃罐櫃檯');
          if (counter) {
            const [cx, cy] = counter.point;
            const glowY = (cy - 14) * this.floorScale;
            this.sparkleLayer.fillStyle(0xffdf90, 0.22 + pulse * 0.18).fillCircle(cx + 12, glowY, 5.5 + pulse * 1.8);
            this.sparkleLayer.fillStyle(0xfff7dc, 0.92).fillCircle(cx + 12, glowY, 2.2);
          }
        }
      }
      if (hasMayorPolicy(state, 'library') && state.libraryReadDay !== (state.day ?? 1) && (this.current?.id === 'hall-3f' || this.current?.id === 'home-4')) {
        const shelf = this.interactions.find(it => it.name === '島嶼藏書架' || it.name === '胡桃木書架');
        if (shelf) {
          const [sx, sy] = shelf.point;
          const glowY = (sy - 14) * this.floorScale;
          this.sparkleLayer.fillStyle(0xffe79a, 0.25 + pulse * 0.22).fillCircle(sx - 12, glowY, 6 + pulse * 2);
          this.sparkleLayer.fillStyle(0xfff7d6, 0.92).fillCircle(sx - 12, glowY, 2.4);
        }
      }
      if (this.current?.id === 'hall' && this.hallGalleryRender?.frameGlowCenter) {
        const [gx, gy] = this.hallGalleryRender.frameGlowCenter;
        this.sparkleLayer.fillStyle(0xffe8a8, 0.14 + pulse * 0.16).fillEllipse(gx, gy, 54, 34);
      }
      if (this.marathon && this.current === map) {
        const cp = this.marathon.checkpoints[this.marathon.step];
        if (cp) {
          const [cx,cy] = cp.point;
          const ring = 14 + pulse * 5;
          this.sparkleLayer.fillStyle(0xffdf78, 0.20 + pulse * 0.14).fillCircle(cx, cy, ring);
          this.sparkleLayer.lineStyle(2.5, 0xfff3c4, 0.95).strokeCircle(cx, cy, ring);
          this.sparkleLayer.lineStyle(1.6, 0x3b7a62, 0.9).strokeCircle(cx, cy, 8);
        }
      }
      if (this.playerStroll && this.current?.id === this.playerStroll.room) {
        const [tx, ty] = this.playerStroll.landmark.point;
        const ringY = ty * this.floorScale;
        const r = 12 + pulse * 4;
        this.sparkleLayer.fillStyle(0xb9e5c6, 0.22 + pulse * 0.14).fillEllipse(tx, ringY, r * 2, r * 1.1);
        this.sparkleLayer.lineStyle(2, 0x4f8a68, 0.9).strokeEllipse(tx, ringY, r * 2, r * 1.1);
        const fPos = this.playerStroll.walker?.pos;
        if (fPos) {
          this.sparkleLayer.fillStyle(0xffe7a8, 0.25 + pulse * 0.15).fillEllipse(fPos.x, fPos.y * this.floorScale, 20, 9);
        }
      }
      if (this.gatherFeedbacks?.length) {
        const fs = this.floorScale || 1;
        for (const fb of this.gatherFeedbacks) {
          const [fx, fy] = fb.point;
          const baseY = fy * fs;
          const p = fb.particleProgress ?? 0;
          for (const pt of fb.particles ?? []) {
            const px = fx + pt.dx * p;
            const py = baseY + pt.dy * p - p * 8;
            this.sparkleLayer.fillStyle(pt.color, Math.max(0, (1 - p) * 0.85)).fillCircle(px, py, 2.2 * (1 - p * 0.4));
          }
          if (fb.alpha > 0.05) {
            this.sparkleLayer.fillStyle(0xfff1ba, fb.alpha * 0.28).fillCircle(fx, baseY + (fb.offsetY ?? 0), 10 * (fb.scale ?? 1));
          }
        }
      }
    }

    toggleMarathon(force) {
      if (force === false && this.trackRace) {
        this.cancelTrackRace(false);
        return;
      }
      if (force === false && this.beachHunt) {
        this.cancelBeachHunt(false);
        return;
      }
      const shouldStart = force === undefined ? !this.marathon : Boolean(force);
      if (!shouldStart) {
        if (!this.marathon) return;
        this.marathon = null;
        this.ui.setRunHud(false);
        this.route.setVisible(this.showRoute && this.current === map);
        this.ui.notify('已結束環島散步挑戰。');
        return;
      }
      if (this.sleep || this.seat) {
        this.ui.notify('先起身再開始環島散步挑戰吧！');
        return;
      }
      if (this.trackRace) this.cancelTrackRace(true);
      const session = createWalkChallengeSession(decoration.marathon, MARATHON_CHECKPOINT_INDICES);
      if (!session) return;
      this.marathon = session;
      if (this.current !== map) {
        this.cameras.main.fadeIn(220,24,34,30);
        this.openWorld(map,decoration.marathon[0]);
      } else {
        this.route.setVisible(true);
      }
      sound.play('checkpoint');
      this.ui.setRunHud(true,'🐾 0/' + session.checkpoints.length + ' · 往' + session.checkpoints[0].name,'00:00.0');
      this.ui.notify('🐾 散步開始！依序經過 5 個光圈檢查點');
    }

    startTrackRace(rivalBear) {
      if (this.current?.id !== 'park') return;
      if (this.sleep || this.seat) {
        this.ui.notify('先起身再上場競速吧！');
        return;
      }
      this.marathon = null;
      this.cancelTrackRace(true);
      this.ui.close();
      this.walkTarget = null;
      this.velocity.x = this.velocity.y = 0;
      const rivals = bears.filter(b => b.id !== state.player);
      const rival = rivalBear && rivalBear.id !== state.player
        ? rivalBear
        : (rivals[this.trackRivalIdx % rivals.length] ?? bears[0]);
      const rProfile = characters.get(rival.sprite);
      const roomHeight = this.current.characterHeight;
      const rScale = scaleForProfile(rProfile, roomHeight);
      const startOuter = sampleTrackLoop(this.trackMetrics, 0, 6.5);
      const rivalShadow = this.add.image(startOuter.x, startOuter.y * this.floorScale, 'ground-shadow')
        .setOrigin(0.5, 0.55);
      this.setGroundShadowSize(rivalShadow, rScale, 1);
      const rivalSprite = this.add.sprite(startOuter.x, startOuter.y * this.floorScale, rival.sprite, rProfile.idle.left)
        .setOrigin(...rProfile.origin)
        .setDisplaySize(rProfile.displayWidth * rScale, rProfile.displayHeight * rScale);
      this.position = { x: 441, y: 198 };
      this.facing = 'left';
      this.trackRace = {
        phase: 'countdown',
        countdown: 2.5,
        lastBeep: 4,
        elapsed: 0,
        step: 0,
        perfectWindow: 0,
        perfectChecked: false,
        dashUntil: 0,
        cooldownUntil: 0,
        boostUntil: 0,
        dusts: [],
        dustTimer: 0,
        offTrackWarned: false,
        rival,
        rivalProfile: rProfile,
        rivalDist: 0,
        rivalFinished: false,
        rivalTime: null,
        rivalSprite,
        rivalShadow,
        orbs: TRACK_BOOST_SPOTS.map((pt, i) => ({ x: pt[0], y: pt[1], active: i % 2 === 0, respawnAt: 0 }))
      };
      this.drawRoomPins();
      this.ui.setRunHud(true, '🏁 準備起跑 · 對手 ' + rival.name, '3');
      this.ui.notify('🏁 跑 2 圈 · Space 衝刺！');
    }

    cancelTrackRace(silent = false) {
      if (!this.trackRace) {
        this.trackGraphics?.clear();
        return;
      }
      this.trackRace.rivalSprite?.destroy();
      this.trackRace.rivalShadow?.destroy();
      this.trackRace = null;
      this.trackGraphics?.clear();
      if (!this.marathon) this.ui?.setRunHud(false);
      if (this.current?.id === 'park') this.drawRoomPins();
      if (!silent) this.ui?.notify('已結束操場競速賽。');
    }

    triggerTrackDash() {
      const race = this.trackRace;
      if (!race || race.phase !== 'racing') return;
      if (!race.perfectChecked && race.elapsed <= race.perfectWindow) {
        race.perfectChecked = true;
        race.boostUntil = Math.max(race.boostUntil, race.elapsed + 1.45);
        sound.play('go');
        sound.play('dash');
        this.spawnFloatingGlyph(this.position.x, this.position.y * this.floorScale - 26, '⚡完美起跑!', '#e69b28', '#fffaf0', 22, 1.3);
        this.ui.notify('⚡ 完美起跑！搶得絕佳節奏！');
        return;
      }
      if (race.elapsed < race.cooldownUntil) return;
      race.dashUntil = race.elapsed + 0.9;
      race.cooldownUntil = race.elapsed + 2.6;
      sound.play('dash');
      this.spawnFloatingGlyph(this.position.x, this.position.y * this.floorScale - 24, '⚡', '#e69b28', '#fffaf0', 22, 1.0);
    }

    finishTrackRace() {
      const race = this.trackRace;
      if (!race) return;
      const finalTime = Math.round(race.elapsed * 10) / 10;
      const win = !race.rivalFinished;
      const rival = race.rival;
      const playerBear = bears.find(b => b.id === state.player);
      state.trackRuns = recordLeaderboardRun(state.trackRuns, {
        bearId: state.player ?? 'bear-01',
        name: playerBear?.name ?? '小熊選手',
        time: finalTime,
        rivalName: rival.name,
        won: win,
        day: state.day ?? 1
      });
      const isRecord = !state.bestTrackRun || finalTime < state.bestTrackRun;
      if (isRecord) state.bestTrackRun = finalTime;
      let rewardLine = '';
      if (win && !state.trackWinToday) {
        state.trackWinToday = true;
        state.friendship = state.friendship ?? {};
        const prev = state.friendship[rival.id] ?? 0;
        const next = Math.min(5, prev + 1);
        state.friendship[rival.id] = next;
        const prize = SHOP_TREATS[Math.floor(Math.random() * SHOP_TREATS.length)];
        state.bag = state.bag ?? [];
        if (prize && state.bag.length < 6) {
          state.bag.push(prize.id);
          rewardLine = rival.name + ' 敬佩地拍拍手，把 ' + prize.icon + ' ' + prize.name + ' 送進你的點心袋，兩人友誼升溫到 ' + '♥'.repeat(next) + '♡'.repeat(5 - next) + '！';
        } else {
          rewardLine = '贏得今日首勝！和 ' + rival.name + ' 的友誼升溫到 ' + '♥'.repeat(next) + '♡'.repeat(5 - next) + '！';
        }
      }
      let parkBadgeLine = '';
      if (hasMayorPolicy(state, 'park')) {
        state.badges = (state.badges ?? 0) + 1;
        parkBadgeLine = '🌸 公園政見加成：操場雙圈完賽額外 +1 島嶼徽章！';
      }
      this.cancelTrackRace(true);
      sound.play(win ? 'finish' : 'collect');
      this.spawnFloatingEffect(441, 180, win ? 'star' : 'sparkle', win ? '🏆' : '🏁', { targetPx: 32, life: 2.2 });
      this.save();
      const wishOutcome = this.completeDailyGoal('track');
      const lines = [
        (win ? '你比 ' + rival.name + ' 先衝過紅土終點線！' : rival.name + ' 只差一步先一步觸線了！') + '（完賽成績：' + finalTime.toFixed(1) + ' 秒）',
        isRecord ? '🏆 刷新操場雙圈最佳紀錄！' : '目前操場雙圈最佳紀錄：' + state.bestTrackRun.toFixed(1) + ' 秒',
        parkBadgeLine,
        rewardLine,
        ...this.formatWishOutcomeLines(wishOutcome)
      ].filter(Boolean);
      this.ui.show(
        '🏁 操場運動會 · 雙圈衝線',
        win ? '🎉 贏得雙圈競速冠軍！' : '✿ 帥氣完賽！',
        lines,
        '再比一場！',
        () => this.startTrackRace(rival),
        null,
        { label: '換對手再比', handler: () => { this.trackRivalIdx += 1; this.startTrackRace(); } }
      );
    }

    updateTrackRace(time, dt) {
      const race = this.trackRace;
      if (!race || this.current?.id !== 'park') return;
      const g = this.trackGraphics;
      g.clear();
      const fs = this.floorScale;
      // Draw checkered storybook start/finish strip at [441, 207]
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 2; col++) {
          const check = (row + col) % 2 === 0;
          g.fillStyle(check ? 0xfff8e6 : 0xa35a38, 0.85)
            .fillRect(438 + col * 3, (192 + row * 5.2) * fs, 3, 5.2 * fs);
        }
      }
      // Gentle directional chevrons pointing clockwise (left)
      for (const cx of [424, 412]) {
        g.lineStyle(1.8, 0xfff7dc, 0.72).beginPath();
        g.moveTo(cx + 4, 202 * fs);
        g.lineTo(cx, 207 * fs);
        g.lineTo(cx + 4, 212 * fs);
        g.strokePath();
      }
      const pulse = 0.5 + 0.5 * Math.sin(time / 220);
      const gate = TRACK_GATES[race.step % TRACK_GATES.length];
      if (gate) {
        const [gx, gy] = gate.point;
        const rad = 18 + pulse * 4;
        g.fillStyle(0x88d498, 0.16 + pulse * 0.1).fillCircle(gx, gy * fs, rad);
        g.lineStyle(2.2, 0xfff7dc, 0.88).strokeCircle(gx, gy * fs, rad);
      }
      for (const orb of race.orbs) {
        if (!orb.active) continue;
        const oy = orb.y * fs - 4 - pulse * 2.5;
        g.fillStyle(0xffdf6b, 0.3 + pulse * 0.2).fillCircle(orb.x, oy, 11);
        g.fillStyle(0xfff3a8, 0.95).fillCircle(orb.x, oy, 5.2);
        g.lineStyle(1.4, 0xd4852a, 0.9).strokeCircle(orb.x, oy, 5.2);
      }
      for (let i = race.dusts.length - 1; i >= 0; i--) {
        const d = race.dusts[i];
        d.age += dt;
        if (d.age >= 0.45) {
          race.dusts.splice(i, 1);
          continue;
        }
        g.fillStyle(0xf9ebd0, (1 - d.age / 0.45) * 0.48).fillCircle(d.x, d.y, 2.2 + d.age * 5);
      }

      if (race.phase === 'countdown') {
        race.countdown -= dt;
        const sec = Math.max(0, Math.ceil(race.countdown));
        if (sec >= 1 && sec < race.lastBeep) {
          race.lastBeep = sec;
          sound.play('countdown');
          this.spawnFloatingGlyph(this.position.x, this.position.y * fs - 26, String(sec), '#385c4e', '#fffaf0', 26, 0.75);
          this.ui.setRunHud(true, '🏁 準備起跑 · 對手 ' + race.rival.name, String(sec));
        }
        if (race.countdown <= 0) {
          race.phase = 'racing';
          race.perfectWindow = 0.38;
          sound.play('go');
          this.spawnFloatingGlyph(this.position.x, this.position.y * fs - 28, 'GO!', '#d47428', '#fffaf0', 26, 0.95);
          this.ui.notify('開跑囉！立刻按 Space 可觸發「完美起跑」！');
        }
        return;
      }

      if (race.phase !== 'racing') return;
      race.elapsed += dt;

      // Boost orbs respawn & pickup
      for (const orb of race.orbs) {
        if (!orb.active && race.elapsed >= orb.respawnAt) orb.active = true;
        if (orb.active && distance(this.position.x, this.position.y, [orb.x, orb.y]) < 24) {
          orb.active = false;
          orb.respawnAt = race.elapsed + 5.2;
          race.boostUntil = race.elapsed + 1.65;
          sound.play('dash');
          this.spawnFloatingEffect(this.position.x, this.position.y * fs - 26, 'star', '⚡', { targetPx: 26, life: 1.2 });
          this.ui.notify('撿到蜂蜜能量球！衝刺加速 ⚡');
        }
      }

      // Rival AI movement along outer lane
      const { total } = this.trackMetrics;
      const spec = TRACK_RIVALS[race.rival.id] ?? { baseSpeed: 128, waveAmp: 8 };
      const lap2Boost = race.rival.id === 'bear-04' && race.rivalDist > total ? 11 : 0;
      const rivalSpeed = spec.baseSpeed + lap2Boost + Math.sin(race.elapsed * 2.1) * spec.waveAmp;
      if (!race.rivalFinished) {
        race.rivalDist += rivalSpeed * dt;
        if (race.rivalDist >= total * 2) {
          race.rivalDist = total * 2;
          race.rivalFinished = true;
          race.rivalTime = race.elapsed;
        }
      }
      const rPos = sampleTrackLoop(this.trackMetrics, race.rivalDist, 6.5);
      const rFacing = race.rivalFinished ? 'down' : faceAlong(rPos.dx, rPos.dy, 'left');
      const rFrame = gaitFrame(race.rivalProfile, rFacing, !race.rivalFinished, race.rivalDist, time, 0.85);
      race.rivalShadow.setPosition(rPos.x, rPos.y * fs).setDepth(rPos.y - 0.1).setAlpha(this.weatherShadowFactor ?? 1);
      race.rivalSprite.setPosition(rPos.x, rPos.y * fs).setDepth(rPos.y).setFrame(rFrame);

      // Boost / dash dust puffs
      const boosting = race.elapsed < race.dashUntil || race.elapsed < race.boostUntil;
      if (boosting) {
        race.dustTimer += dt;
        if (race.dustTimer >= 0.08) {
          race.dustTimer = 0;
          race.dusts.push({ x: this.position.x + (Math.random() - 0.5) * 4, y: this.position.y * fs + 1, age: 0 });
        }
      }

      // Track off-track notice
      const distClay = distanceToTrack(this.trackMetrics, this.position.x, this.position.y);
      if (distClay > 26 && !race.offTrackWarned) {
        race.offTrackWarned = true;
        this.ui.notify('⚠️ 貼近紅土過彎最快');
      }

      // Gate checks (4 gates per lap, 2 laps)
      if (gate && distance(this.position.x, this.position.y, gate.point) < 38) {
        race.step += 1;
        if (race.step === TRACK_GATES.length) {
          sound.play('checkpoint');
          this.spawnFloatingGlyph(this.position.x, this.position.y * fs - 26, '第2圈!', '#385c4e', '#fffaf0', 22, 1.3);
          this.ui.notify('🏁 第 2 圈 · 衝刺！');
        } else if (race.step >= TRACK_GATES.length * 2) {
          this.finishTrackRace();
          return;
        } else {
          sound.play('checkpoint');
        }
      }

      const lap = Math.min(2, Math.floor(race.step / TRACK_GATES.length) + 1);
      const nextGateName = TRACK_GATES[race.step % TRACK_GATES.length].name;
      const playerProg = Math.min(1, race.step / (TRACK_GATES.length * 2) + 0.02);
      const rivalProg = race.rivalDist / (total * 2);
      const lead = race.rivalFinished ? '落後' + race.rival.name : playerProg >= rivalProg ? '領先' + race.rival.name : '緊追' + race.rival.name;
      const dashReady = race.elapsed >= race.cooldownUntil;
      this.ui.setRunHud(
        true,
        '🏅 ' + lap + '/2圈 · ' + lead + (dashReady ? ' · ⚡就緒' : ''),
        formatRunTime(race.elapsed)
      );
    }

    startFishing() {
      if (this.current !== map || this.fishing) return;
      this.ui.close();
      this.walkTarget = null;
      this.velocity.x = this.velocity.y = 0;
      this.position = { x: 435, y: 529 };
      this.facing = 'down';
      this.fishing = createFishingSession({ waterPt: [435, 566] });
      sound.play('cast');
      this.spawnFloatingEffect(435, 566 * this.floorScale - 6, 'splash', '💦', { targetPx: 26, life: 0.95 });
      this.ui.notify('🎣 拋竿！出現「！」按 Space 收竿');
    }

    cancelFishing(silent = false, reason = '') {
      if (!this.fishing) return;
      this.fishing = null;
      this.trackGraphics?.clear();
      if (!silent) this.ui.notify(reason || '收起釣竿了。');
    }

    reelFishing() {
      const f = this.fishing;
      if (!f) return;
      const evalRes = evaluateFishingReel(f);
      if (evalRes.outcome !== 'caught') {
        sound.play('miss');
        this.cancelFishing(false, evalRes.message);
        return;
      }
      const luckBoost = ((state.wishDay === (state.day ?? 1) && state.wishLuck === 'fishing') ? 0.14 : 0)
        + (hasMayorPolicy(state, 'eco') ? 0.12 : 0);
      const weather = state.weather ?? 'sunny';
      const period = periodFromMinutes(state.minutes);
      const caught = pickRandomCatch(Math.min(0.99, Math.random() + luckBoost), { weather, period });
      this.fishing = null;
      this.trackGraphics?.clear();
      this.ensureDailyGoals();
      this._fishingCount = (this._fishingCount ?? 0) + 1;
      const catchOutcome = recordFishCatch(state, caught.id, {
        day: state.day,
        minutes: state.minutes,
        variant: this._fishingCount
      });
      const isNew = catchOutcome.isNewFish;
      const reactionLine = pickFishingLine(caught, {
        weather,
        period,
        bearId: state.player,
        day: state.day,
        minutes: state.minutes,
        variant: this._fishingCount,
        state
      });
      const rareMailRes = caught.rarity === 'rare'
        ? triggerEventLetter(state, 'rare-fish', { day: state.day ?? 1, fishId: caught.id, fishName: caught.name })
        : { triggered: false, letter: null };
      sound.play(isNew ? 'finish' : 'collect');
      this.spawnFloatingEffect(435, 558 * this.floorScale, 'splash', '💦', { targetPx: 28, life: 1.0 });
      this.spawnFloatingEffect(
        435,
        540,
        catchOutcome.newlyCompleted ? 'rainbow' : (isNew || caught.rarity === 'rare' ? 'star' : 'sparkle'),
        catchOutcome.newlyCompleted ? '🏆' : caught.icon,
        { targetPx: catchOutcome.newlyCompleted ? 36 : 28, life: 2.0, color: '#243a33' }
      );
      this.save();
      if (isNew) this.syncMilestoneDecor(true);
      const fishWishRes = this.completeDailyGoal('fish');
      const fishGoal = dailyGoalsForDay(state.day ?? 1, state).find(g => g.id === 'collect-fish');
      let colFishWishRes = null;
      if (fishGoal && (isNew || caught.id === fishGoal.targetId)) {
        colFishWishRes = this.completeDailyGoal('collect-fish');
      }
      const wishOutcome = colFishWishRes?.newlyCompletedDay ? colFishWishRes : fishWishRes;
      if (catchOutcome.newlyCompleted) {
        this.ui.notify('🏆 釣魚圖鑑全收集！');
      }
      const ecoNote = hasMayorPolicy(state, 'eco')
        ? '🌿 環保政見：罕見魚更常靠近'
        : '';
      const rareMailNote = rareMailRes.triggered
        ? '✉️ 郵筒來信：' + rareMailRes.letter.senderName
        : '';
      const completionPages = catchOutcome.newlyCompleted
        ? [
            '🏆 釣魚圖鑑 ' + FISH_CATALOG.length + '／' + FISH_CATALOG.length + ' 集滿！（第 ' + catchOutcome.reward.completedDay + ' 天紀念頁 ✿）',
            catchOutcome.congrats.speakerName + '：「' + catchOutcome.congrats.line + '」'
          ]
        : [];
      const extraBtn = catchOutcome.newlyCompleted
        ? {
            label: '📖 查看紀念頁',
            handler: () => {
              this.ui.close();
              this.ui.openNotebook?.();
            }
          }
        : null;
      this.ui.show(
        catchOutcome.newlyCompleted
          ? '🏆 釣魚圖鑑全收集達成！'
          : (isNew ? '🎣 新魚種登錄！' : '🎣 南岸釣獲'),
        caught.icon + ' ' + caught.name,
        [
          caught.text,
          reactionLine,
          ...completionPages,
          ...this.formatWishOutcomeLines(wishOutcome),
          !catchOutcome.newlyCompleted
            ? '🎣 魚類圖鑑：' + countCaughtFish(state.fishCaught) + '／' + FISH_CATALOG.length
            : '',
          ecoNote,
          rareMailNote
        ].filter(Boolean),
        '再拋一竿！',
        () => this.startFishing(),
        null,
        { ...(extraBtn ?? {}), art: { kind: 'item', image: resolveItemImage(caught), alt: caught.name } }
      );
    }

    updateFishing(time, dt) {
      const f = this.fishing;
      if (!f || this.current !== map) return;
      const tick = advanceFishingSession(f, dt);
      const g = this.trackGraphics;
      g.clear();
      const [wx, wy] = f.waterPt;
      const bob = f.phase === 'bite'
        ? Math.sin(time * 0.036) * 4.2
        : (f.phase === 'nibble' ? tick.nibblePulse * 2.4 : Math.sin(time * 0.005) * 1.4);

      // Draw approaching / nibbling / biting watercolor fish shadow in water
      if (f.phase !== 'waiting') {
        const [ox, oy] = f.shadowStartOffset ?? [26, 16];
        const rem = f.phase === 'approaching' ? (1 - tick.approachProgress) : 0;
        const fx = wx + ox * rem + (f.phase === 'bite' ? Math.sin(time * 0.03) * 2.5 : 0);
        const fy = wy + 4 + oy * rem;
        const alpha = f.phase === 'approaching' ? (0.25 + tick.approachProgress * 0.4) : 0.65;
        const wag = Math.sin(time * 0.018) * 2.2;
        g.fillStyle(0x284d52, alpha).fillEllipse(fx, fy, 13, 5.2);
        const tailDir = ox >= 0 ? 1 : -1;
        g.fillStyle(0x284d52, alpha * 0.85).fillTriangle(
          fx + tailDir * 6, fy,
          fx + tailDir * 11, fy - 2.6 + wag * 0.5,
          fx + tailDir * 11, fy + 2.6 + wag * 0.5
        );
      }

      // Fishing rod & line
      g.lineStyle(2.2, 0x6f4b32, 0.95).lineBetween(this.position.x + 3, this.position.y - 12, this.position.x + 8, this.position.y - 25);
      g.lineStyle(1, 0xfff8e6, 0.72).lineBetween(this.position.x + 8, this.position.y - 25, wx, wy + bob);
      // Water ripples around bobber (soft gold hint on nibble, vivid ring on bite)
      const ringProg = (time % 1100) / 1100;
      const baseRad = f.phase === 'bite' ? 7 : (f.phase === 'nibble' ? 5 : 3);
      const spanRad = f.phase === 'bite' ? 16 : (f.phase === 'nibble' ? 10 : 7);
      const ringRad = baseRad + ringProg * spanRad;
      const ringColor = f.phase === 'bite' ? 0xffe494 : (f.phase === 'nibble' ? 0xfff1ba : 0xfff9e1);
      g.lineStyle(f.phase === 'bite' ? 2.0 : 1.2, ringColor, (1 - ringProg) * 0.7).strokeEllipse(wx, wy, ringRad * 2, ringRad);
      if (f.phase === 'bite') {
        const ring2Prog = ((time + 550) % 1100) / 1100;
        const ring2Rad = 6 + ring2Prog * 18;
        g.lineStyle(1.4, 0xff9d7a, (1 - ring2Prog) * 0.65).strokeEllipse(wx, wy, ring2Rad * 2, ring2Rad);
      }
      // Red & cream bobber
      g.fillStyle(0xe85a44, 0.96).fillCircle(wx, wy + bob - 1.5, 3.4);
      g.fillStyle(0xfff9ea, 0.96).fillCircle(wx, wy + bob + 1.5, 2.4);

      if (tick.event === 'nibble') {
        sound.play('nibble');
        this.spawnFloatingGlyph(wx + 10, wy - 12, '…', '#6c5a3e', '#fffaf0', 18, 0.9);
      } else if (tick.event === 'bite') {
        sound.play('bite');
        this.spawnFloatingEffect(wx, wy - 16, 'exclaim', '!', { targetPx: 28, life: 1.8, color: '#d94836' });
        this.ui.notify('魚兒咬鉤囉！趁現在按 Space 收竿！');
      } else if (tick.event === 'miss') {
        sound.play('miss');
        this.cancelFishing(false, '差一點點，魚兒悠悠游走啦…沒有關係，再拋一竿試試吧！');
      }
    }

    startOvenGame() {
      if (this.current?.id !== 'bakery') return;
      this.ui.close();
      this.ovenGame = { pos: 8, dir: 1, speed: 112 };
      this.ui.setOvenHud(true, 8);
      sound.play('page');
    }

    closeOvenGame() {
      if (!this.ovenGame) return;
      this.ovenGame = null;
      this.ui.setOvenHud(false, 0);
    }

    triggerOvenBake() {
      const o = this.ovenGame;
      if (!o) return;
      const pos = o.pos;
      if (pos >= 60 && pos <= 82) {
        this.closeOvenGame();
        state.bag = state.bag ?? [];
        const special = treatById('honey-croissant');
        let bagMsg = '點心袋已經滿 6 個囉！可以先品嚐或送給小熊再來烤。';
        if (special && state.bag.length < 6) {
          state.bag.push(special.id);
          bagMsg = '已放入點心袋（目前 ' + state.bag.length + '/6），送給任何小熊都能直接升溫雙倍好感 ♥♥！';
        }
        sound.play('finish');
        this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 28, 'sparkle', '🥐✨', { targetPx: 28, life: 1.8, color: '#c9782b' });
        this.save();
        const wishOutcome = this.completeDailyGoal('bake');
        this.ui.show('🥐✨ 完美金黃出爐！', '特濃蜂蜜可頌', [special?.text ?? '', bagMsg, ...this.formatWishOutcomeLines(wishOutcome)].filter(Boolean), '再烤一爐', () => this.startOvenGame(), null, { art: { kind: 'item', image: resolveItemImage(special), alt: '特濃蜂蜜可頌' } });
      } else if (pos >= 40 && pos <= 92) {
        this.closeOvenGame();
        state.bag = state.bag ?? [];
        const warmTreat = treatById('cinnamon-roll');
        let bagMsg = '點心袋已滿 6 個囉！';
        if (warmTreat && state.bag.length < 6) {
          state.bag.push(warmTreat.id);
          bagMsg = '烤出了一顆 🥐 熱呼呼肉桂捲，已放進點心袋！';
        }
        sound.play('oven');
        this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 28, 'sparkle', '🥐', { targetPx: 24, life: 1.5, color: '#b47238' });
        this.save();
        const wishOutcome = this.completeDailyGoal('bake');
        this.ui.show('🥐 溫柔出爐！', '熱呼呼肉桂捲', [bagMsg, '✨ 停在金色區間可得蜂蜜可頌', ...this.formatWishOutcomeLines(wishOutcome)], '再烤一爐', () => this.startOvenGame(), null, { art: { kind: 'item', image: resolveItemImage(warmTreat), alt: '熱呼呼肉桂捲' } });
      } else {
        sound.play('page');
        this.ui.notify('🔥 火候差一點（停金色區間按 Space）');
      }
    }

    updateOvenGame(dt) {
      const o = this.ovenGame;
      if (!o || this.current?.id !== 'bakery') return;
      o.pos += o.dir * o.speed * dt;
      if (o.pos >= 100) { o.pos = 100; o.dir = -1; }
      else if (o.pos <= 0) { o.pos = 0; o.dir = 1; }
      this.ui.setOvenHud(true, o.pos);
    }

    startBeachHunt() {
      if (this.current?.id !== 'beach') return;
      if (this.sleep || this.seat) {
        this.ui.notify('先起身再開始沙灘尋寶吧！');
        return;
      }
      this.ui.close();
      this.cancelBeachHunt(true);
      const ecoBeach = hasMayorPolicy(state, 'eco');
      const pool = [...BEACH_HUNT_SPOTS].sort(() => Math.random() - 0.5);
      const shellCount = ecoBeach ? 7 : 5;
      const fs = this.floorScale;
      const shells = pool.slice(0, shellCount).map(([x, y], i) => {
        const meta = BEACH_SHELLS[i % BEACH_SHELLS.length];
        const texKey = 'item-shell-' + meta.id;
        const sprite = this.textures.exists(texKey)
          ? this.add.image(x, y * fs - 2, texKey).setOrigin(0.5, 0.5).setDisplaySize(22, 22).setDepth(y - 0.05)
          : null;
        return { x, y, id: meta.id, icon: meta.icon, name: meta.name, image: meta.image, sprite };
      });
      this.beachHunt = { remaining: 25.0, score: 0, shells };
      sound.play('checkpoint');
      this.ui.setRunHud(true, '🐚 已拾取 0 顆 · 退潮尋寶' + (ecoBeach ? ' (🌿7顆)' : ''), '25.0');
      this.ui.notify(ecoBeach
        ? '🌿 25s 退潮尋寶 · 7 顆貝殼登場！'
        : '🐚 25s 退潮尋寶！踩過發亮貝殼');
    }

    cancelBeachHunt(silent = false) {
      if (!this.beachHunt) return;
      for (const s of this.beachHunt.shells ?? []) s.sprite?.destroy();
      this.beachHunt = null;
      this.trackGraphics?.clear();
      if (!this.marathon && !this.trackRace) this.ui?.setRunHud(false);
      if (!silent) this.ui?.notify('已結束退潮尋寶。');
    }

    finishBeachHunt() {
      const h = this.beachHunt;
      if (!h) return;
      const score = h.score;
      const isRecord = score > (state.bestBeachScore ?? 0);
      if (isRecord) state.bestBeachScore = score;
      this.cancelBeachHunt(true);
      let bonusLine = '';
      if (score >= 5) {
        state.bag = state.bag ?? [];
        const soda = treatById('shell-soda');
        if (soda && state.bag.length < 6) {
          state.bag.push(soda.id);
          bonusLine = '拾獲超過 5 顆！沙灘小店特別贈送一瓶 ' + soda.icon + ' ' + soda.name + ' 放進你的點心袋！';
        }
      }
      sound.play(score >= 5 ? 'finish' : 'collect');
      if (score >= 5 && this.position) {
        this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 28, 'star', '🌟', { targetPx: 28, life: 1.8 });
      }
      this.save();
      if (score >= 3) this.syncMilestoneDecor(true);
      const wishOutcome = score >= 3 ? this.completeDailyGoal('beach') : null;
      this.ui.show(
        '🐚 貝殼沙灘 · 退潮尋寶結算',
        isRecord ? '🏆 刷新沙灘尋寶紀錄！' : '✿ 尋寶時間到！',
        [
          '這次在 25 秒內一共撿到了 ' + score + ' 顆潮汐貝殼！',
          isRecord ? '新紀錄已寫進手札！' : '目前最高紀錄：' + state.bestBeachScore + ' 顆',
          bonusLine,
          ...this.formatWishOutcomeLines(wishOutcome)
        ].filter(Boolean),
        '再玩一次',
        () => this.startBeachHunt(),
        null,
        { art: { kind: 'item', image: resolveItemImage(BEACH_SHELLS[0]), alt: '貝殼沙灘尋寶' } }
      );
    }

    updateBeachHunt(time, dt) {
      const h = this.beachHunt;
      if (!h || this.current?.id !== 'beach') return;
      h.remaining = Math.max(0, h.remaining - dt);
      const fs = this.floorScale;
      const g = this.trackGraphics;
      g.clear();
      const pulse = 0.5 + 0.5 * Math.sin(time / 200);
      for (let i = 0; i < h.shells.length; i++) {
        const s = h.shells[i];
        if (distance(this.position.x, this.position.y, [s.x, s.y]) < 24) {
          h.score += 1;
          const pickedShell = { id: s.id, name: s.name, icon: s.icon, image: s.image, point: [s.x, s.y] };
          sound.play('gather');
          this.spawnGatherFeedback([s.x, s.y], pickedShell, { category: 'shell', isFirstTime: false });
          const used = new Set(h.shells.map(o => o.x + ',' + o.y));
          const free = BEACH_HUNT_SPOTS.filter(pt => !used.has(pt[0] + ',' + pt[1]));
          const pick = (free.length ? free : BEACH_HUNT_SPOTS)[Math.floor(Math.random() * Math.max(1, free.length || BEACH_HUNT_SPOTS.length))];
          const nextMeta = BEACH_SHELLS[Math.floor(Math.random() * BEACH_SHELLS.length)];
          s.x = pick[0];
          s.y = pick[1];
          s.id = nextMeta.id;
          s.icon = nextMeta.icon;
          s.name = nextMeta.name;
          s.image = nextMeta.image;
          const nextKey = 'item-shell-' + nextMeta.id;
          if (s.sprite && this.textures.exists(nextKey)) {
            s.sprite.setTexture(nextKey);
          }
          continue;
        }
        const sy = s.y * fs;
        if (s.sprite) {
          const sz = 21 + pulse * 2.5;
          g.fillStyle(0xffe79a, 0.22 + pulse * 0.16).fillEllipse(s.x, sy + 5, 18 + pulse * 4, 8 + pulse * 2);
          s.sprite.setPosition(s.x, sy - 2 - pulse * 1.8).setDisplaySize(sz, sz).setDepth(s.y - 0.05);
        } else {
          g.fillStyle(0xffe79a, 0.25 + pulse * 0.2).fillCircle(s.x, sy, 9 + pulse * 3);
          g.fillStyle(0xfff5db, 0.95).fillCircle(s.x, sy, 4.5);
          g.lineStyle(1.4, 0xd48d44, 0.9).strokeCircle(s.x, sy, 4.5);
        }
      }
      if (h.remaining <= 0) {
        this.finishBeachHunt();
        return;
      }
      this.ui.setRunHud(true, '🐚 已拾取 ' + h.score + ' 顆 · 退潮尋寶', h.remaining.toFixed(1));
    }

    clearGatherFeedbacks() {
      if (!this.gatherFeedbacks?.length) {
        this.gatherFeedbacks = [];
        return;
      }
      for (const fb of this.gatherFeedbacks) fb.visual?.destroy?.();
      this.gatherFeedbacks = [];
    }

    spawnGatherFeedback(point, item, opts = {}) {
      if (!point || !item) return null;
      this.gatherFeedbacks = this.gatherFeedbacks ?? [];
      while (this.gatherFeedbacks.length >= 10) {
        const oldest = this.gatherFeedbacks.shift();
        oldest?.visual?.destroy?.();
      }
      const fs = this.floorScale || 1;
      const fb = createGatherFeedback(item, { point, ...opts });
      const texKey = opts.category === 'shell' ? ('item-shell-' + item.id) : ('item-treasure-' + item.id);
      const baseY = fb.point[1] * fs - 8;
      let visual = null;
      if (this.textures.exists(texKey)) {
        const src = this.textures.get(texKey).getSourceImage?.();
        const maxSide = Math.max(src?.width || 24, src?.height || 24);
        const s = 24 / maxSide;
        visual = this.add.image(fb.point[0], baseY, texKey).setScale(s).setDepth(968);
        fb.baseScale = s;
      } else {
        visual = this.add.text(fb.point[0], baseY, fb.icon, {
          fontSize: '20px',
          color: '#2d5c4e',
          stroke: '#fffaf0',
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(968);
        fb.baseScale = 1;
      }
      fb.baseY = baseY;
      fb.visual = visual;
      this.gatherFeedbacks.push(fb);

      const throttleRes = this.gatherThrottle?.record(performance.now(), item, fb.isFirstTime);
      if (throttleRes?.shouldNotify) {
        this.ui.notify(throttleRes.message);
      }
      return fb;
    }

    updateGatherFeedbacks(dt) {
      if (!this.gatherFeedbacks?.length || dt <= 0) return;
      const keep = [];
      for (const fb of this.gatherFeedbacks) {
        const res = advanceGatherFeedback(fb, dt);
        if (res.phase === 'done') {
          fb.visual?.destroy?.();
        } else {
          if (fb.visual) {
            const sc = (fb.baseScale ?? 1) * (res.scale ?? 1);
            fb.visual.setPosition(fb.point[0], (fb.baseY ?? fb.point[1]) + (res.offsetY ?? 0)).setScale(sc).setAlpha(res.alpha ?? 1);
          }
          keep.push(fb);
        }
      }
      this.gatherFeedbacks = keep;
    }

    updateMarathon(dt) {
      if (!this.marathon || this.current !== map) return;
      const result = advanceWalkChallenge(this.marathon, this.position.x, this.position.y, dt, 28);
      if (result.status === 'invalid') return;
      if (result.status === 'completed') {
        const playerBear = bears.find(b => b.id === state.player);
        const summary = recordWalkChallengeCompletion(state, {
          bearId: state.player ?? 'bear-01',
          name: playerBear?.name ?? '小熊選手',
          time: result.finalTime,
          day: state.day ?? 1
        });
        const congrats = pickWalkChallengeCongrats(state);
        this.marathon = null;
        this.ui.setRunHud(false);
        this.route.setVisible(this.showRoute && this.current === map);
        sound.play('finish');
        if (this.position) {
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 28, 'rainbow', '🌈', { targetPx: 34, life: 2.0 });
        }
        this.save();
        const bestNote = summary?.bestTime ? ' · 最佳 ' + summary.bestTime.toFixed(1) + ' 秒' : '';
        this.ui.show(
          '🐾 環島散步挑戰完成！',
          summary?.isRecord ? '✨ 記下新的散步最佳時間！' : '🌿 悠閒完成第 ' + (summary?.count ?? 1) + ' 圈',
          [
            '你依序走過小熊島 5 個檢查點，完成一整圈環島散步！（耗時 ' + result.finalTime.toFixed(1) + ' 秒 · 累計完成 ' + (summary?.count ?? 1) + ' 圈' + bestNote + '）',
            congrats.speakerName + '：「' + congrats.line + '」',
            congrats.atmosphereLine
          ],
          '🐾 查看挑戰紀錄',
          () => { this.ui.close(); this.ui.openLeaderboard('marathon'); }
        );
        return;
      }
      if (result.status === 'checkpoint') {
        sound.play('checkpoint');
        if (this.position) {
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 24, 'star', '⭐', { targetPx: 24, life: 1.2 });
        }
        this.ui.notify('通過檢查點 ' + result.step + '/' + result.total + '：' + result.checkpoint.name + '！下一站：' + result.nextCheckpoint.name);
      }
      this.ui.setRunHud(true, '🐾 ' + result.step + '/' + result.total + ' · 往' + result.nextCheckpoint.name, formatRunTime(result.elapsed));
    }

    save() {
      Object.assign(state,{room:this.current.id,x:this.position.x,y:this.position.y});
      return writeSave(state);
    }

    ensureDailyGoals(day = state.day ?? 1) {
      return ensureDailyGoalsState(state, day);
    }

    formatWishOutcomeLines(wishOutcome) {
      if (!wishOutcome?.newlyCompletedDay || !wishOutcome?.congrats) return [];
      const total = wishOutcome.record?.totalCompleted ?? 1;
      return [
        '✿ 今日島嶼心願全部完成！（累計完成 ' + total + ' 次，已記進手札）',
        wishOutcome.congrats.speakerName + ' 祝賀你：「' + wishOutcome.congrats.line + '」'
      ];
    }

    completeDailyGoal(goalId) {
      const day = state.day ?? 1;
      const outcome = completeDailyWishGoal(state, goalId, { day, minutes: state.minutes });
      if (!outcome.completedGoal) return outcome;
      if (outcome.allCompleted) {
        sound.play('finish');
        if (this.position) {
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 28, 'rainbow', '✿', { targetPx: 34, life: 2.0, color: '#d97a4a' });
        }
        const wishMailRes = outcome.newlyCompletedDay
          ? triggerEventLetter(state, 'daily-wish', {
              day,
              bearId: outcome.congrats?.bearId,
              totalCompleted: outcome.record?.totalCompleted
            })
          : { triggered: false };
        const total = outcome.record?.totalCompleted ?? 1;
        const congratsLine = outcome.congrats
          ? ' · ' + outcome.congrats.speakerName + '：「' + outcome.congrats.line + '」'
          : '';
        this.ui.notify(
          '✿ 完成今日全部 3 項島嶼心願！獲得暖心徽章 🏅（累計 ' + total + ' 次）' + congratsLine
          + (wishMailRes.triggered ? ' ✉️ 郵筒收到小熊來信！' : ''),
          5400
        );
      } else {
        if (this.position) {
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 24, 'star', '★', { targetPx: 24, life: 1.4, color: '#d9a438' });
        }
        this.ui.notify('✓ 今日心願達成：' + outcome.completedGoal.icon + ' ' + outcome.completedGoal.label);
      }
      this.save();
      if (outcome.allCompleted) this.syncMilestoneDecor(true);
      return outcome;
    }

    syncMilestoneDecor(notifyNew = false) {
      if (!this.current) return;
      const allUnlocked = unlockedIslandDecorations(state);
      if (!this._knownMilestones) {
        this._knownMilestones = new Set(allUnlocked.map(s => s.id));
      } else if (notifyNew) {
        const newly = allUnlocked.filter(s => !this._knownMilestones.has(s.id));
        for (const s of newly) this._knownMilestones.add(s.id);
        if (newly.length) {
          this.ui?.notify('✨ 島嶼悄悄成長：' + newly.map(s => s.area + '開出了「' + s.name + '」').join('、') + ' ✿', 4600);
        }
      } else {
        for (const s of allUnlocked) this._knownMilestones.add(s.id);
      }

      this.milestoneDecor?.objects?.forEach(o => o.destroy());
      const sceneId = this.current === map ? 'island' : this.current.id;
      const sceneSpots = allUnlocked.filter(s => s.scene === sceneId);
      const rendered = renderMilestoneDecor(this, sceneSpots, this.floorScale);
      this.milestoneDecor = rendered;
      if (this.foregroundOccluders) {
        this.foregroundOccluders = this.foregroundOccluders.filter(o => !o.fromMilestone);
        if (rendered.foregrounds?.length) this.foregroundOccluders.push(...rendered.foregrounds);
      }
      if (this.sceneEffects) {
        this.sceneEffects.lamps = [...(this._baseSceneLamps ?? []), ...rendered.lamps];
      }
    }

    renderCottageDecor(roomId) {
      const unlocked = new Set([...(state.treasures ?? []), ...(state.keepsakes ?? [])]);
      if (!unlocked.size) return;
      const g = this.add.graphics().setDepth(155);
      let drawn = false;
      if (roomId === 'home') {
        // Low tea table (decor_home.jpg: [505, 160] & [570, 158])
        if (unlocked.has('pine-cone')) {
          g.fillStyle(0x7c5334, 0.94).fillEllipse(570, 158, 7, 9);
          g.lineStyle(1, 0x4f331e, 0.9).strokeEllipse(570, 158, 7, 9);
          drawn = true;
        }
        if (unlocked.has('keep-01')) {
          // Strawberry crocheted coaster
          g.fillStyle(0xd9616c, 0.95).fillCircle(505, 160, 5.5);
          g.fillStyle(0x638f5b, 0.95).fillTriangle(502, 155, 508, 155, 505, 152);
          drawn = true;
        }
        if (unlocked.has('sea-glass')) {
          g.fillStyle(0x88cde0, 0.92).fillEllipse(555, 161, 5.5, 4);
          drawn = true;
        }
      } else if (roomId === 'home-3') {
        // Conservatory potting bench (decor_home-3.jpg: [672, 146])
        if (unlocked.has('keep-03') || unlocked.has('clover-bookmark')) {
          g.fillStyle(0xe8f3ec, 0.9).fillRoundedRect(666, 141, 12, 7, 1.5);
          g.lineStyle(1, 0x628c6c, 0.9).strokeRoundedRect(666, 141, 12, 7, 1.5);
          g.fillStyle(0xec8ea0, 0.95).fillCircle(672, 144.5, 2.2);
          drawn = true;
        }
        if (unlocked.has('pearl-shell')) {
          g.fillStyle(0xf8dfe2, 0.95).fillEllipse(688, 146, 6.5, 5);
          drawn = true;
        }
      } else if (roomId === 'home-4') {
        // Library mantelpiece (hearth_grid.jpg: [462, 102])
        if (unlocked.has('keep-04')) {
          g.fillStyle(0xf7ecd2, 0.96).fillRoundedRect(458, 95, 7, 9, 1);
          g.fillStyle(0xffcb5c, 0.95).fillEllipse(461.5, 92.5, 3, 4.5);
          g.fillStyle(0xffe79a, 0.3).fillCircle(461.5, 93, 9);
          drawn = true;
        }
        if (unlocked.has('keep-02')) {
          g.fillStyle(0x8a9c6d, 0.95).fillRoundedRect(471, 97, 7, 7, 2);
          drawn = true;
        }
      }
      if (drawn) this.world.push(g);
      else g.destroy();
    }

    setWalkRoute(x, y) {
      const path = findPath(this.current, [this.position.x, this.position.y], [x, y]);
      this.walkQueue = path.map(([px, py]) => ({ x: px, y: py }));
      this.walkTarget = this.walkQueue.shift() ?? null;
      this.walkStall = 0;
      if (this.walkTarget && this.inputState && !this.inputState.follow) {
        this.inputState.setFollow(true);
      }
    }

    walkToPlace(place) {
      if (!place) return;
      if (this.current !== map) {
        this.ui.notify('請先走出戶外，再從手札自動散步前往「' + place.name + '」喔！');
        return;
      }
      const room = roomById.get(place.room);
      const target = room?.outdoor ?? place.pin;
      if (!target) return;
      this.setWalkRoute(target[0], target[1]);
      this.selection.clear().lineStyle(2, 0xfff2ca).strokeCircle(...target, 9);
      this.ui.notify(
        hasMayorPolicy(state, 'transit')
          ? '🚌 交通政見暢行中，正在輕快散步前往「' + place.name + '」…'
          : '正在悠閒散步前往「' + place.name + '」…'
      );
    }

    discover(place) {
      if (state.discovered.includes(place.id)) return;
      state.discovered.push(place.id);
      recordWeeklyMilestone(state, 'placeNew', state.day);
      this.ui.notify('手札已記下 · ' + place.name);
      this.save();
    }

    discoverHiddenSpot(spot) {
      if (!recordHiddenSpotDiscovery(state, spot)) return false;
      this.walkTarget = null;
      this.walkQueue = [];
      sound.play('collect');
      this.spawnFloatingGlyph(this.position.x, this.position.y * this.floorScale - 26, spot.icon ?? '✨', '#9c6428', '#fffaf0', 22, 1.8);
      const total = getHiddenSpots().length;
      const found = countDiscoveredHiddenSpots(state.hiddenSpots);
      this.ui.notify((spot.icon ?? '🧭') + ' ' + spot.title + '（' + found + '/' + total + '）');
      this.ui.show('✨ 秘密小角落', (spot.icon ? spot.icon + ' ' : '') + spot.title, [
        spot.text,
        ...(spot.bearQuote ? [spot.bearQuote] : []),
        '🧭 秘密角落：' + found + '／' + total
      ]);
      this.save();
      this.syncMilestoneDecor(true);
      return true;
    }

    selectPlace(place) {
      this.selection.clear().lineStyle(2,0xfff2ca).strokeCircle(...place.pin,9);
      this.discover(place);
      const room = roomById.get(place.room);
      this.ui.show(place.area,place.name,place.purpose,room && '進入',room && (() => this.enter(room)));
    }

    enter(room) {
      if (this.current !== map) return;
      if (distance(this.position.x,this.position.y,room.outdoor) > 42) {
        this.ui.notify('先走到入口附近，再按 E 或「互動」。');
        this.selection.clear().lineStyle(2,0xffe1a2).strokeCircle(...room.outdoor,10);
        return;
      }
      this.discover(locations.find(p => p.room === room.id));
      state.outdoor = room.outdoor;
      sound.play('door');
      this.cameras.main.fadeIn(180,24,34,30);
      this.openWorld(room,room.spawn);
    }

    use(item) {
      if (this.sleep) return;
      if (this.seat) return this.leaveSeat();
      if (distance(this.position.x,this.position.y,item.point) > 67 && this.itemDistance(this.position.x,this.position.y,item) > 67) {
        this.ui.notify('走近一點就能互動。');
        return;
      }
      if (item.kind === 'exit') {
        sound.play('door');
        this.cameras.main.fadeIn(180,24,34,30);
        this.openWorld(map,state.outdoor ?? this.current.outdoor);
      } else if (item.kind === 'portal') {
        const target = roomById.get(item.target);
        if (target) {
          sound.play('door');
          this.cameras.main.fadeIn(200,24,34,30);
          this.openWorld(target,item.spawn ?? target.spawn);
        }
      } else if (item.kind === 'elevator') {
        this.ui.openElevator(item.name,item.floors ?? [],this.current.id,floor => {
          const target = roomById.get(floor.target);
          if (target) {
            sound.play('ding');
            this.cameras.main.fadeIn(220,24,34,30);
            this.openWorld(target,floor.spawn ?? target.spawn);
          }
        });
      } else if (item.kind === 'room-trace') {
        const trace = item.trace;
        if (!trace) return;
        const isNew = recordRoomTraceVisit(state, trace.id);
        const visitedToday = state.roomTraceDay !== state.day;
        if (visitedToday) state.roomTraceDay = state.day;
        sound.play('page');
        if (isNew || visitedToday) this.save();
        if (isNew) {
          this.spawnFloatingGlyph(this.position.x, this.position.y * this.floorScale - 24, trace.icon ?? '✨', '#6f5538', '#fffaf0', 20, 1.4);
          this.ui.notify(trace.icon + ' 生活痕跡（' + countRoomTracesSeen(state.roomTraces) + '/' + MAX_ROOM_TRACES + '）');
        }
        this.ui.show(
          (this.current?.name ?? '小熊房間') + ' · ' + trace.bearName + '的小角落',
          trace.icon + ' ' + trace.label,
          [trace.text]
        );
      } else if (item.kind === 'treasure') {
        const t = item.treasure;
        this.ensureDailyGoals();
        const isNew = !state.treasures.includes(t.id);
        if (isNew) {
          state.treasures.push(t.id);
          recordWeeklyMilestone(state, 'treasureNew', state.day);
        }
        if (!state.foundToday.includes(t.id)) state.foundToday.push(t.id);
        sound.play('gather');
        this.spawnGatherFeedback(item.point, t, { category: t.room === 'beach' ? 'shell' : 'flower', isFirstTime: isNew });
        this.refreshInteractions();
        this.drawRoomPins();
        this.save();
        if (isNew) this.syncMilestoneDecor(true);
        const colGoal = dailyGoalsForDay(state.day ?? 1, state).find(g => g.id === 'collect-treasure');
        let wishOutcome = null;
        if (colGoal && (isNew || t.id === colGoal.targetId || t.room === colGoal.targetRoom)) {
          wishOutcome = this.completeDailyGoal('collect-treasure');
        }
        this.ui.show(isNew ? '✨ 新收藏登錄' : '島嶼小發現',t.icon + ' ' + t.name,[
          t.text,
          '🐚 收藏圖鑑：' + countCollectedTreasures(state.treasures) + '／' + TREASURES.length,
          ...this.formatWishOutcomeLines(wishOutcome)
        ], null, null, null, { art: { kind: 'item', image: resolveItemImage(t), alt: t.name } });
      } else if (item.kind === 'daily-event') {
        const ev = item.event;
        state.dailyEventDay = state.day ?? 1;
        state.badges = (state.badges ?? 0) + 1;
        let bonusLine = '✨ 完成今日島嶼日常小插曲，獲得 +1 島嶼徽章！';
        state.bag = state.bag ?? [];
        if (ev.id === 'lost-item') {
          state.friendship = state.friendship ?? {};
          const prev = state.friendship['bear-03'] ?? 0;
          state.friendship['bear-03'] = Math.min(5, prev + 1);
          const snack = treatById('strawberry-toast');
          if (snack && state.bag.length < 6) {
            state.bag.push(snack.id);
            bonusLine = '紅毛熊美美開心道謝！友誼升溫並獲得 ' + snack.icon + ' ' + snack.name + ' 與 +1 島嶼徽章！';
          }
        } else if (ev.id === 'tidal-conch') {
          const soda = treatById('shell-soda');
          if (soda && state.bag.length < 6) {
            state.bag.push(soda.id);
            bonusLine = '岸邊小店送你一瓶 ' + soda.icon + ' ' + soda.name + ' 作紀念，並獲得 +1 島嶼徽章！';
          }
        }
        sound.play('finish');
        this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'sparkle', '✨+1', { targetPx: 26, life: 1.8, color: '#9c6428' });
        this.refreshInteractions();
        this.drawRoomPins();
        this.save();
        this.ui.show('✨ 今日島嶼小插曲', ev.itemName, [ev.itemText, bonusLine]);
      } else if (item.kind === 'harbor-visitor') {
        const visitor = item.visitor ?? harborVisitorForDay(state.day ?? 1);
        if (!visitor) return;
        const today = state.day ?? 1;
        const giftedToday = state.visitorGiftDay === today;
        const lines = [...harborVisitorDialogue(visitor, giftedToday)];
        if (!giftedToday) {
          state.visitorGiftDay = today;
          state.bag = state.bag ?? [];
          const gift = treatById(visitor.giftTreatId);
          if (gift && state.bag.length < 6) {
            state.bag.push(gift.id);
            lines.push('🎁 收到來自 ' + visitor.name + ' 的見面禮：' + gift.icon + ' ' + gift.name + '（已放進背包）！');
          } else {
            state.badges = (state.badges ?? 0) + 1;
            const giftLabel = gift ? gift.icon + ' ' + gift.name : '港口心意小禮';
            lines.push('🎒 背包已經裝滿了！' + visitor.name + ' 把「' + giftLabel + '」的心意換成 +1 島嶼徽章送給你✨');
          }
          sound.play('finish');
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'sparkle', '🎁', { targetPx: 24, life: 1.8, color: '#9c6428' });
          this.save();
        } else {
          sound.play('talk');
        }
        const heading = visitor.title ? visitor.title + '・' + visitor.name : visitor.name;
        this.ui.show('⛵ 港口今日訪客', heading, lines);
      } else if (item.kind === 'daily-surprise') {
        const surprise = item.surprise ?? this.activeDailySurprise();
        if (!surprise) return;
        const freshToday = !surprise.resolved;
        if (freshToday) {
          recordDailySurprise(state, surprise);
          state.badges = (state.badges ?? 0) + 1;
          sound.play('finish');
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'sparkle', surprise.icon + '+1', { targetPx: 26, life: 1.9, color: '#9c6428' });
          this.refreshInteractions();
          this.save();
          const lines = [
            ...surprise.storyLines,
            '✨ 已將這刻記錄收進「手札」每日與稀有小驚喜紀錄，並獲得 +1 島嶼徽章！'
          ];
          const heading = surprise.icon + ' ' + surprise.title;
          const choices = Array.isArray(surprise.wishChoices) && surprise.wishChoices.length
            ? surprise.wishChoices.slice(0, 3).map(ch => ({
              label: ch.label,
              handler: () => {
                sound.play('page');
                recordDailySurprise(state, surprise, ch);
                this.save();
                this.ui.show(surprise.area, heading, [ch.reply]);
              }
            }))
            : null;
          this.ui.show(surprise.area, heading, lines, null, null, null, choices ? { choices } : null);
        } else {
          sound.play('talk');
          const lines = [...surprise.afterLines];
          if (surprise.wishLabel) lines.push('🌠 今晚許下的心願：「' + surprise.wishLabel + '」');
          this.ui.show(surprise.area, surprise.icon + ' ' + surprise.title, lines);
        }
      } else if (item.kind === 'collection-gallery') {
        sound.play('page');
        this.ui.openCollectionGallery?.();
      } else if (item.kind === 'journal') {
        this.ui.openNotebook();
      } else if (item.kind === 'rest') {
        const slotItem = this.resolveSeatSlot(item);
        if (!slotItem) return;
        sound.play('sit');
        this.approachSeat(slotItem);
      } else if (item.kind === 'sleep') {
        const image = this.profile.sleepIllustration;
        const overlay = item.bed?.overlays?.[state.player];
        if (item.bed && ((overlay && this.textures.exists(overlay.image)) || (image && this.textures.exists(image)))) {
          sound.play('sit');
          this.approachBed(item,image);
        } else this.wakeAtDawn();
      } else if (item.kind === 'clothing-catalog') {
        sound.play('page');
        this.openClothingShop('catalog', item.category ?? 'hat');
      } else if (item.kind === 'wardrobe') {
        sound.play('page');
        this.openClothingShop('wardrobe');
      } else if (item.kind === 'clothing-counter') {
        sound.play('page');
        const hl = getClothingShopHighlights(state);
        const dailyNames = hl.dailyItems.map(i => i.name).join('、') || '經典帽子與圍巾';
        const seasonalLine = hl.seasonalItems.length
          ? `${hl.season.icon} ${hl.season.label}主打限定款：${hl.seasonalItems.map(i => i.name + '（' + i.description.replace(/^[^。]*。/, '').trim() + '）').join('、')}。`
          : '';
        this.ui.show(
          this.current.area ?? '海濱商店街',
          item.name,
          [
            item.text,
            `🏷️ ${hl.dailyBadge}（第 ${hl.day} 天）：${dailyNames}。`,
            seasonalLine,
            '✨ 過季的季節款式不會下架消失，只是換季後改列一般常駐區，不必趕著搶購喔！'
          ].filter(Boolean),
          '👒 打開試穿目錄',
          () => { this.ui.close(); this.openClothingShop('catalog', hl.dailyItems[0]?.category ?? 'hat'); },
          null,
          {
            badge: hl.dailyBadge,
            label: '🪞 打開我的衣櫃',
            handler: () => { this.ui.close(); this.openClothingShop('wardrobe'); }
          }
        );
      } else if (item.kind === 'fitting-rug') {
        sound.play('page');
        this.ui.show(
          this.current.area ?? '海濱商店街',
          item.name,
          [item.text, '想先試穿店內配件，還是換穿衣櫃裡的收藏呢？'],
          '👒 打開試穿目錄',
          () => { this.ui.close(); this.openClothingShop('catalog', 'hat'); },
          null,
          { label: '🪞 打開我的衣櫃', handler: () => { this.ui.close(); this.openClothingShop('wardrobe'); } }
        );
      } else {
        sound.play('page');
        const shopCounters = { cafe: '咖啡吧檯', bakery: '麵包櫃檯', grocer: '玻璃罐櫃檯' };
        const shopPostcardLabels = { cafe: '咖啡廳', bakery: '麵包店', grocer: '雜貨店' };
        if (shopCounters[this.current.id] === item.name) {
          const periodMenu = shopMenuForPeriod(this.current.id, state.minutes);
          const special = dailyShopSpecial(this.current.id, state.day ?? 1);
          const treat = special?.treat ?? dailyTreatForShop(this.current.id, state.day ?? 1);
          const claimedCount = (state.shopClaimedToday ?? []).filter(id => id === this.current.id).length;
          const maxClaims = (['cafe', 'bakery'].includes(this.current.id) && hasMayorPolicy(state, 'cafe')) ? 2 : 1;
          const postcardBtnLabel = '📮 寄' + shopPostcardLabels[this.current.id] + '明信片';
          if (treat && claimedCount < maxClaims) {
            const extraHint = maxClaims > 1 ? '（☕ 咖啡館擴建政見：今日第 ' + (claimedCount + 1) + '/2 次招待）' : '';
            const btnLabel = (special ? '領取' + special.badge + ' ' : '領取 ') + treat.icon + ' ' + treat.name + (maxClaims > 1 ? '（' + (claimedCount + 1) + '/2）' : '');
            const pages = special
              ? [
                  item.text,
                  periodMenu?.line,
                  '🏷️ ' + special.badge + '：' + treat.icon + ' ' + treat.name + '（' + special.headline + '）——' + special.flavorText,
                  '✨ ' + special.surpriseNote + extraHint
                ].filter(Boolean)
              : [
                  item.text,
                  periodMenu?.line,
                  '今日免費招待：' + treat.icon + ' ' + treat.name + '——' + treat.text + extraHint
                ].filter(Boolean);
            this.ui.show(
              this.current.area ?? '海濱商店街',
              item.name,
              pages,
              btnLabel,
              () => this.claimShopTreat(this.current.id, treat, special),
              null,
              {
                ...(special ? { badge: special.badge } : {}),
                label: postcardBtnLabel,
                handler: () => this.openPostcardSender(this.current.id)
              }
            );
            return;
          }
          if (treat && claimedCount >= maxClaims) {
            const donePolicyHint = maxClaims > 1 ? '（☕ 咖啡館擴建政見：今日 2 次免費招待已領完）' : '';
            this.ui.show(
              this.current.area ?? '海濱商店街',
              item.name,
              [
                item.text,
                periodMenu?.line,
                (special
                  ? '今天已經領過' + special.badge + ' ' + treat.icon + ' ' + treat.name + '（' + special.headline + '）囉！明天睡醒後再來看看新的今日特選吧。'
                  : '今天已經領過 ' + treat.icon + ' ' + treat.name + ' 囉！明天睡醒後再來看看新菜單吧。') + donePolicyHint
              ].filter(Boolean),
              postcardBtnLabel,
              () => this.openPostcardSender(this.current.id),
              null,
              special ? { badge: special.badge } : null
            );
            return;
          }
        }
        if (this.current === map && item.name === '廣場郵筒') {
          const mail = nextMailboxLetter(state);
          if (mail) {
            sound.play('mail');
            const giftTreat = mail.gift ? treatById(mail.gift) : null;
            const body = giftTreat
              ? [...mail.pages, '💌 隨信附贈：' + giftTreat.icon + ' ' + giftTreat.name + '（領取後可品嚐或送給小熊）']
              : mail.pages;
            this.ui.show(
              '✉️ 廣場郵筒 · 收到來信',
              mail.sender,
              body,
              giftTreat ? '收下信件與 ' + giftTreat.icon + ' ' + giftTreat.name : '收下這封信',
              () => this.claimMailboxLetter(mail),
              null,
              { label: '📮 寄島嶼明信片', handler: () => this.openPostcardSender('island') }
            );
            return;
          }
          this.ui.show(
            '中央廣場',
            '廣場郵筒',
            '信箱裡的來信都讀過了！可以在這裡寄出「中央廣場」明信片給小熊，之後牠們也會回信到這個郵筒喔（可於「手札」重溫已收來信） ✿',
            '📮 寄島嶼明信片',
            () => this.openPostcardSender('island')
          );
          return;
        }
        if (this.current.id === 'home-4' && item.name === '鑄鐵壁爐') {
          const warm = state.fireplaceWarm !== false;
          this.ui.show(
            this.current.area ?? '西側住宅區',
            '鑄鐵壁爐',
            warm ? item.text : '壁爐裡的炭火暫時蓋起來了，添點柴就能再次點燃溫暖的光。',
            warm ? '輕輕蓋熄爐火' : '添柴點亮壁爐',
            () => {
              state.fireplaceWarm = !warm;
              sound.play('hearth');
              this.save();
              this.ui.close();
              this.ui.notify(state.fireplaceWarm ? '壁爐重新燃起暖呼呼的微光 🔥' : '已輕輕蓋上壁爐炭火。');
            }
          );
          return;
        }
        if (this.current.id === 'lighthouse' && item.name === '海圖桌') {
          this.ui.show(
            this.current.area ?? '東北海角',
            item.name,
            [item.text, '桌角備有海角燈室風景明信片，可以從這裡寄一張問候給島上的小熊！'],
            '📮 寄燈塔明信片',
            () => this.openPostcardSender('lighthouse')
          );
          return;
        }
        if (this.current.id === 'harbor' && item.name === '港口服務檯') {
          this.ui.show(
            this.current.area ?? '南岸',
            item.name,
            [item.text, '服務檯旁放著一疊南岸港口明信片，歡迎選一位小熊朋友寄出問候！'],
            '📮 寄港口明信片',
            () => this.openPostcardSender('harbor')
          );
          return;
        }
        if (this.current.id === 'lighthouse' && item.name === '燈塔透鏡') {
          state.tomorrowWeather = resolveTomorrowWeather(state);
          this.ui.show(
            this.current.area ?? '東北海角',
            '燈塔透鏡 · 海象觀測',
            [item.text, '🔮 觀測明日天氣預報：「' + weatherNames[state.tomorrowWeather] + '」（今晚睡到清晨就會迎接這個天氣喔！）'],
            '鳴響燈塔霧笛',
            () => {
              this.lighthousePulseUntil = (this.time?.now ?? performance.now()) + 1800;
              sound.play('horn');
              this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 36, 'music', '📯', { targetPx: 26, life: 1.9, color: '#c98e3a' });
              this.ui.notify('嗚—— 溫柔的燈塔霧笛傳向整片海灣 ✿');
            }
          );
          return;
        }
        if (this.current === map && item.name === '南岸碼頭釣魚') {
          this.ui.show(
            '南岸碼頭',
            '碼頭木棧道釣魚點',
            [
              item.text,
              '已釣獲 ' + countCaughtFish(state.fishCaught) + '／' + FISH_CATALOG.length + ' 種海域釣獲。不同天氣與早午晚都有不一樣的魚兒靠岸，拋竿後看到浮標冒出「！」時按 Space 拉起喔！'
            ],
            '拋竿釣魚 🎣',
            () => this.startFishing()
          );
          return;
        }
        if (this.current === map && item.kind === 'wish') {
          const day = state.day ?? 1;
          const todayEv = dailyEventForDay(day, state);
          const teaExtra = (todayEv.id === 'plaza-tea' && !todayEv.resolved)
            ? { label: '🍵 領取今日廣場午茶', handler: () => this.claimDailyPlazaTea() }
            : null;
          if (state.wishDay === day && state.wishText) {
            this.ui.show('中央廣場', '許願噴泉 · 今日籤詩', [
              item.text,
              '✨ 你今天已經許過願了：' + state.wishText,
              hasMayorPolicy(state, 'festival') ? '🏮 島嶼節慶政見生效中：今日許願獲得雙倍徽章（+2），傍晚燈串也會提前點亮！' : '',
              teaExtra ? '🍵 今天廣場正好有「暖心午茶小聚」，可以免費拿一杯茶點！' : ''
            ].filter(Boolean), teaExtra?.label, teaExtra?.handler);
            return;
          }
          const fortune = FOUNTAIN_FORTUNES[(day + Math.floor(Math.random() * FOUNTAIN_FORTUNES.length)) % FOUNTAIN_FORTUNES.length];
          state.wishDay = day;
          state.wishLuck = fortune.id;
          state.wishText = fortune.label + ' — ' + fortune.tip;
          const wishBadges = hasMayorPolicy(state, 'festival') ? 2 : 1;
          state.badges = (state.badges ?? 0) + wishBadges;
          sound.play('finish');
          this.spawnFloatingEffect(430, 326, 'star', '🪙✨', { targetPx: 28, life: 2.2, color: '#8f6015' });
          this.save();
          this.ui.show('中央廣場', '許願噴泉 · ' + fortune.label, [
            item.text,
            '🪙 投下許願金幣，獲得 +' + wishBadges + ' 島嶼徽章！' + (wishBadges > 1 ? '（🏮 島嶼節慶政見加倍）' : ''),
            fortune.tip
          ], null, null, null, teaExtra);
          return;
        }
        if (this.current.id === 'bakery' && item.name === '磚窯') {
          this.ui.show(
            '海濱商店街 · 晨光麵包店',
            '磚窯烘焙挑戰',
            [item.text, '幫麵包師顧磚窯！指針停在金色區間按 Space 出爐，就能烤出送小熊「雙倍好感」的 🥐 特濃蜂蜜可頌！'],
            '開始顧磚窯烤麵包 🥐',
            () => this.startOvenGame()
          );
          return;
        }
        if (this.current.id === 'beach' && item.name === '貝殼散步區') {
          const recText = state.bestBeachScore
            ? '目前 25 秒最高拾獲紀錄：' + state.bestBeachScore + ' 顆'
            : '限時 25 秒內拾獲 5 顆以上還有驚喜點心招待喔！';
          const ecoHint = hasMayorPolicy(state, 'eco')
            ? '🌿 環境保護政見生效中：退潮沙灘將一次冒出 7 顆閃亮貝殼！'
            : '';
          this.ui.show(
            '東南海岸 · 貝殼沙灘',
            '退潮貝殼尋寶',
            [item.text, recText, ecoHint].filter(Boolean),
            '開始 25 秒退潮尋寶 🐚',
            () => this.startBeachHunt(),
            null,
            { label: '📮 寄沙灘明信片', handler: () => this.openPostcardSender('beach') }
          );
          return;
        }
        if (this.current.id === 'hall-2f' && item.name === '島務辦公桌') {
          this.ui.show(
            this.current.area ?? '中央廣場',
            item.name,
            [item.text, '桌面上備有市政廳紀念明信片，可以挑一位小熊朋友寄出近況問候！'],
            '📮 寄市政廳明信片',
            () => this.openPostcardSender('hall-2f')
          );
          return;
        }
        if (this.current.id === 'hall-2f' && item.name === '島嶼檔案櫃') {
          const chronicle = buildMayorHistoryRecords(state);
          const summary = chronicle.isEmpty
            ? '🗂️ 目前由第一屆島長「胖胖」溫柔服務中，檔案櫃裡還沒有已完成選戰的歷任市長紀錄。'
            : '🗂️ 檔案櫃收錄了 ' + chronicle.totalTerms + ' 屆民選市長任期與政見（最近一任：第 ' + chronicle.records[0].term + ' 屆「' + chronicle.records[0].mayorName + '」，' + chronicle.records[0].tenureLabel + '）。';
          this.ui.show(
            '中央廣場 · 市政廳 2F 辦公區',
            '島嶼檔案櫃 · 歷任市長紀錄',
            [item.text, summary],
            '🏛️ 打開歷任市長展示',
            () => {
              this.ui.close();
              this.ui.openMayorHall?.();
            }
          );
          return;
        }
        if (this.current.id === 'hall-3f' && item.name === '市長辦公桌') {
          const scales = [
            { val: 1, label: '正常悠閒 (1×)' },
            { val: 0.45, label: '慢活散步 (0.45×)' },
            { val: 0, label: '星夜靜止 (暫停時間)' }
          ];
          const curScale = scales.find(s => s.val === (state.timeScale ?? 1)) ?? scales[0];
          const nextScale = scales[(scales.indexOf(curScale) + 1) % scales.length];
          this.ui.show(
            '中央廣場 · 市長辦公室',
            '市長辦公桌 · 島嶼榮譽總覽',
            [
              item.text,
              '🏅 心願徽章：' + (state.badges ?? 0) + ' 枚 · 🎣 釣魚：' + countCaughtFish(state.fishCaught) + '/' + FISH_CATALOG.length + ' · 💎 收藏：' + countCollectedTreasures(state.treasures) + '/' + TREASURES.length + ' · 目前時間流速：' + curScale.label
            ],
            '切換為「' + nextScale.label + '」',
            () => {
              state.timeScale = nextScale.val;
              sound.play('ding');
              this.save();
              this.ui.close();
              this.ui.notify('島嶼時間流速已切換為：' + nextScale.label);
            },
            null,
            {
              label: '🏛️ 歷任市長展示',
              handler: () => {
                this.ui.close();
                this.ui.openMayorHall?.();
              }
            }
          );
          return;
        }
        if (this.current.id === 'home-5' && item.name === '老式縫紉機') {
          this.ui.show(
            '西側住宅區 · 拼布木屋',
            '老式縫紉機',
            [item.text, '桌面鋪著軟軟的格子布料，可以替小熊整理一下圍巾或縫一顆小徽章。'],
            '替小熊整理圍巾 🧶',
            () => {
              sound.play('collect');
              this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'sparkle', '🧶✨', { targetPx: 26, life: 1.6, color: '#b45a3a' });
              this.ui.close();
              this.ui.notify('針線細細縫補好了，小熊看起來神清氣爽 ✿');
            }
          );
          return;
        }
        if ((this.current.id === 'hall-3f' && item.name === '島嶼藏書架') || (this.current.id === 'home-4' && item.name === '胡桃木書架')) {
          if (hasMayorPolicy(state, 'library')) {
            const today = state.day ?? 1;
            if (state.libraryReadDay !== today) {
              this.ui.show(
                this.current.area ?? '室內閱讀角',
                item.name,
                [item.text, '📚 海岸圖書館政見生效中：今日可借閱島長推薦特藏並獲得 +1 島嶼徽章！'],
                '借閱島長推薦特藏 📖',
                () => {
                  state.libraryReadDay = today;
                  state.badges = (state.badges ?? 0) + 1;
                  const excerpt = LIBRARY_EXCERPTS[(today - 1) % LIBRARY_EXCERPTS.length];
                  sound.play('collect');
                  this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'star', '📚+1', { targetPx: 26, life: 1.8, color: '#4a6b52' });
                  this.save();
                  this.ui.show('📚 海岸圖書館 · 今日精選書摘', item.name, [
                    excerpt,
                    '📖 已借閱今日島長推薦特藏，獲得 +1 島嶼徽章！'
                  ]);
                }
              );
              return;
            }
            this.ui.show(this.current.area ?? '室內閱讀角', item.name, [item.text, '📖 今天已經借閱過島長推薦特藏囉，明天再來翻翻新書吧！']);
            return;
          }
        }
        if (this.current.id === 'park' && item.name === '操場告示牌') {
          this.ui.show(
            '西南岸 · 環島操場',
            item.name,
            [item.text, '可以在這裡查看操場雙圈與環島散步排行榜，也可以寄一張公園明信片給小熊！'],
            '🏆 查看賽跑排行榜',
            () => { this.ui.close(); this.ui.openLeaderboard('track'); },
            null,
            { label: '📮 寄公園明信片', handler: () => this.openPostcardSender('park') }
          );
          return;
        }
        if (this.current.id === 'park' && item.name === '紅土起跑線') {
          const rivals = bears.filter(b => b.id !== state.player);
          const rival = rivals[this.trackRivalIdx % rivals.length] ?? bears[0];
          const rivalNote = TRACK_RIVALS[rival.id]?.style ?? '準備好起跑了！';
          const pbText = state.bestTrackRun
            ? '🏅 目前操場雙圈最佳紀錄：' + state.bestTrackRun.toFixed(1) + ' 秒'
            : '🏅 尚未建立操場雙圈紀錄，快來跑一場試試手感吧！';
          const parkHint = hasMayorPolicy(state, 'park')
            ? '🌸 公園改善政見生效中：完成雙圈競速可額外獲得 +1 島嶼徽章！'
            : '';
          this.ui.show(
            '🏁 操場運動會 · 雙圈競速賽',
            item.name,
            [
              item.text,
              pbText + ' 本場邀請對手：' + rival.name + '（' + rivalNote + '）——沿紅土順時針跑 2 圈，按 Space 衝刺、踩 ⚡ 能量球再加速！',
              parkHint
            ].filter(Boolean),
            '開始雙圈競速！（對戰 ' + rival.name + '）',
            () => this.startTrackRace(rival),
            null,
            { label: '換一位對手', handler: () => { this.trackRivalIdx += 1; this.use(item); } }
          );
          return;
        }
        const isMarathonSign = item.name === '島嶼地圖公告板' || item.name === '跑道告示牌';
        if (isMarathonSign) {
          const electionExtra = item.name === '島嶼地圖公告板'
            ? { label: '🗳️ 島長選戰', handler: () => { this.ui.close(); this.election?.open(); } }
            : null;
          const signBody = item.name === '島嶼地圖公告板'
            ? hallNoticeLines(item.text, state, { electionState: this.election?.getState?.() ?? null })
            : item.text;
          this.ui.show(this.current.area ?? '島嶼生活',item.name,signBody,
            this.marathon ? '結束散步挑戰' : '開始環島散步挑戰',() => { this.ui.close(); this.toggleMarathon(); }, null, electionExtra);
        } else if (item.name === '步道路標' && hasMayorPolicy(state, 'transit')) {
          this.ui.show(this.current.area ?? '島嶼生活', item.name, [
            item.text,
            '🚌 交通改善政見生效中：環島小巴士班次順暢，沿道路步行速度已提升（108 → 126）！'
          ]);
        } else {
          this.ui.show(this.current.area ?? '島嶼生活',item.name,item.text);
        }
      }
    }

    openClothingShop(mode = 'catalog', category = 'hat') {
      this.tryOnOutfit = mode === 'catalog' ? { ...sanitizeOutfit(state.outfit) } : null;
      this.ui.openWardrobe({
        mode,
        category,
        onPreview: previewOutfit => {
          this.tryOnOutfit = { ...sanitizeOutfit(previewOutfit) };
          this.renderPlayer(0, false);
          sound.play('page');
        },
        onConfirm: ({ addedIds }) => {
          this.tryOnOutfit = null;
          this.renderPlayer(0, false);
          this.save();
          this.publishMp(true);
          sound.play('collect');
          this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'sparkle', '✨', { targetPx: 26, life: 1.6 });
          this.ui.notify(addedIds.length ? '新配件已收進衣櫃並穿戴好囉 ✿' : '已換上試穿造型 ✿');
        },
        onCancel: () => {
          this.tryOnOutfit = null;
          this.renderPlayer(0, false);
        },
        onChange: (_outfit, item, actionType) => {
          this.tryOnOutfit = null;
          this.renderPlayer(0, false);
          this.save();
          this.publishMp(true);
          sound.play('page');
          if (actionType === 'unequip') {
            this.ui.notify(item ? ('已脫下「' + item.name + '」。') : '已脫下配件。');
          } else if (item) {
            this.ui.notify('已換上「' + item.name + '」✿');
          }
        }
      });
    }

    canApproach(point) {
      const {x,y} = this.position;
      const [targetX,targetY] = point;
      const steps = Math.max(1,Math.ceil(distance(x,y,point)));
      for (let i=1; i<=steps; i++) {
        const t = i/steps;
        if (!walkable(this.current,Phaser.Math.Linear(x,targetX,t),Phaser.Math.Linear(y,targetY,t))) return false;
      }
      return true;
    }

    approachBed(item,image) {
      if (!this.canApproach(item.point)) return this.ui.notify('請從床前靠近。');
      this.velocity.x = this.velocity.y = 0;
      const overlay = item.bed.overlays?.[state.player];
      if (overlay && this.textures.exists(overlay.image)) {
        const room = this.textures.get('room-'+this.current.id).getSourceImage();
        const pixelsPerUnit = room.width/this.current.size[0];
        const [bx,by,bw,bh] = overlay.box;
        this.sleep = {item,usesOverlay:true,elapsed:0,phase:'approach'};
        this.sleepOverlay.setTexture(overlay.image)
          .setPosition(bx/pixelsPerUnit,by/pixelsPerUnit)
          .setDisplaySize(bw/pixelsPerUnit,bh/pixelsPerUnit)
          .setDepth(item.point[1]+.01).setVisible(false);
        this.drawRoomPins();
        this.ui.close();
        return;
      }
      const source = this.textures.get(image).getSourceImage();
      const {anchor:[x,y],width,headSide = 'right',quiltTone} = item.bed;
      const headOnLeft = headSide === 'left';
      const body = this.profile.sleepBody;
      if (body && item.bed.cover && item.bed.pillow && this.textures.exists(body.image)) {
        this.prepareRoomBedding(item,body,headOnLeft);
        this.drawRoomPins();
        this.ui.close();
        return;
      }
      const texture = quiltTone ? this.tintQuilt(source,quiltTone) : image;
      const height = width*source.height/source.width;
      this.sleep = {item,width,height,elapsed:0,phase:'approach'};
      this.sleepingPlayer.setTexture(texture).setOrigin(headOnLeft ? 0 : 1,1).setFlipX(headOnLeft).setAngle(0)
        .setPosition(x,y*this.floorScale)
        .setDisplaySize(width,height).setDepth(item.point[1]+.01);
      this.sleepShadow.setDisplaySize(width*.68,12)
        .setPosition(x+(headOnLeft ? 1 : -1)*width*.46,y*this.floorScale-5).setDepth(item.point[1]-.05);
      this.drawRoomPins();
      this.ui.close();
    }

    drawClippedArtwork(canvas,source,polygon) {
      const left = Math.floor(Math.min(...polygon.map(([x])=>x)));
      const top = Math.floor(Math.min(...polygon.map(([,y])=>y)));
      const width = Math.ceil(Math.max(...polygon.map(([x])=>x)))-left;
      const height = Math.ceil(Math.max(...polygon.map(([,y])=>y)))-top;
      canvas.setSize(width,height);
      const ctx = canvas.context;
      ctx.clearRect(0,0,width,height);
      ctx.save();
      ctx.beginPath();
      for (const [i,[x,y]] of polygon.entries()) {
        if (i) ctx.lineTo(x-left,y-top);
        else ctx.moveTo(x-left,y-top);
      }
      ctx.closePath();
      ctx.filter = 'blur(1px)';
      ctx.fillStyle = '#000';
      ctx.fill();
      ctx.filter = 'none';
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(source,-left,-top);
      ctx.restore();
      canvas.refresh();
      return {left,top,width,height};
    }

    prepareRoomBedding(item,body,headOnLeft) {
      const {pillow:[x,y],headWidth,bodyAngle = 0,cover,coverDrape,sleepTint} = item.bed;
      const source = this.textures.get(body.image).getSourceImage();
      const [pillowX,pillowY] = body.pillowOrigin;
      const scale = headWidth/body.headWidth;
      const [width,height] = [source.width*scale,source.height*scale];
      const bodyTex = sleepTint ? this.tintSleepBody(source,sleepTint) : body.image;
      this.sleep = {item,width,height,usesRoomCover:true,elapsed:0,phase:'approach'};
      this.sleepingPlayer.setTexture(bodyTex)
        .setOrigin(headOnLeft ? 1-pillowX : pillowX,pillowY).setFlipX(headOnLeft).setAngle(bodyAngle)
        .setPosition(x,y*this.floorScale).setDisplaySize(width,height).setDepth(item.point[1]+.01);
      this.sleepPillowShadow.setDisplaySize(headWidth*1.12,headWidth*.42)
        .setPosition(x+(headOnLeft ? -1 : 1)*headWidth*.08,y*this.floorScale-3)
        .setAngle(bodyAngle).setDepth(item.point[1]-.03);

      const room = this.textures.get('room-'+this.current.id).getSourceImage();
      const pixelsPerUnit = room.width/this.current.size[0];
      const projectedCover = cover.map(([px,py]) => [px*pixelsPerUnit,py*this.floorScale*pixelsPerUnit]);
      const quilt = this.drawClippedArtwork(this.bedCoverCanvas,room,projectedCover);
      const texture = coverDrape
        ? this.drapeQuilt(quilt,coverDrape,pixelsPerUnit,headOnLeft)
        : this.bedCoverCanvas.key;
      this.sleepCover.setTexture(texture)
        .setPosition(quilt.left/pixelsPerUnit,quilt.top/pixelsPerUnit)
        .setDisplaySize(quilt.width/pixelsPerUnit,quilt.height/pixelsPerUnit).setDepth(item.point[1]+.02);
    }

    tintSleepBody(source,tint) {
      const {width,height} = source;
      const canvas = this.sleepBodyCanvas;
      canvas.setSize(width,height);
      const ctx = canvas.context;
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(source,0,0);
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = tint;
      ctx.fillRect(0,0,width,height);
      ctx.restore();
      canvas.refresh();
      return canvas.key;
    }

    drapeQuilt(quilt,[left,right,rise],pixelsPerUnit,headOnLeft = false) {
      const lift = Math.ceil(rise*this.floorScale*pixelsPerUnit);
      const pad = 8;
      const {width,height} = quilt;
      const canvas = this.drapedCoverCanvas;
      const ctx = canvas.context;
      canvas.setSize(width+pad*2,height+lift+pad*2);
      ctx.clearRect(0,0,width+pad*2,height+lift+pad*2);
      // Paint a subtle contact shadow behind the draped quilt edge so it rests naturally on the bear.
      ctx.save();
      ctx.shadowColor = 'rgba(38, 22, 16, 0.34)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = headOnLeft ? -3 : 3;
      ctx.shadowOffsetY = 1;
      for (let x=0; x<width; x++) {
        const worldX = (quilt.left+x+.5)/pixelsPerUnit;
        const t = Phaser.Math.Clamp((worldX-left)/(right-left),0,1);
        const offset = lift*Math.sin(Math.PI*t)**2;
        ctx.drawImage(this.bedCoverCanvas.canvas,x,0,1,height,pad+x,pad+lift-offset,1,height+offset);
      }
      ctx.restore();
      // Redraw crisp unshadowed quilt columns cleanly over the shadow pass.
      for (let x=0; x<width; x++) {
        const worldX = (quilt.left+x+.5)/pixelsPerUnit;
        const t = Phaser.Math.Clamp((worldX-left)/(right-left),0,1);
        const offset = lift*Math.sin(Math.PI*t)**2;
        ctx.drawImage(this.bedCoverCanvas.canvas,x,0,1,height,pad+x,pad+lift-offset,1,height+offset);
      }
      canvas.refresh();
      quilt.left -= pad;
      quilt.top -= lift+pad;
      quilt.width += pad*2;
      quilt.height += lift+pad*2;
      return canvas.key;
    }

    tintQuilt(source,[red,green,blue]) {
      const {width,height} = source;
      const canvas = this.quiltCanvas;
      canvas.setSize(width,height);
      const ctx = canvas.context;
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(source,0,0);
      const pixels = ctx.getImageData(0,0,width,height);
      const {data} = pixels;
      // Tint only the cool fabric dye, leaving warm fur and cream markings alone.
      for (let i=0; i<data.length; i+=4) {
        if (!data[i+3]) continue;
        const x = (i/4)%width;
        const dye = Phaser.Math.Clamp((data[i+2]-data[i]-6)/25,0,1)
          * Phaser.Math.Clamp((.81*width-x)/(.09*width),0,1);
        data[i] += red*dye;
        data[i+1] += green*dye;
        data[i+2] += blue*dye;
      }
      ctx.putImageData(pixels,0,0);
      canvas.refresh();
      return canvas.key;
    }

    claimDailyPlazaTea() {
      const today = state.day ?? 1;
      const ev = dailyEventForDay(today, state);
      if (ev.id !== 'plaza-tea' || ev.resolved) return;
      state.dailyEventDay = today;
      state.badges = (state.badges ?? 0) + 1;
      state.bag = state.bag ?? [];
      const tea = treatById('chamomile-tea');
      let bagNote = '已收下廣場午茶祝福，獲得 +1 島嶼徽章！';
      if (tea && state.bag.length < 6) {
        state.bag.push(tea.id);
        bagNote = '獲得一杯熱呼呼的 ' + tea.icon + ' ' + tea.name + ' 與 +1 島嶼徽章！';
      }
      sound.play('collect');
      this.spawnFloatingGlyph(430, 320, '🍵+1', '#3b7a62', '#fffaf0', 22, 1.8);
      this.save();
      this.ui.show('🍵 中央廣場暖心午茶', '今日限定茶聚', [
        '大家圍在噴泉邊分享剛泡好的洋甘菊熱茶，吹著微風心情也跟著亮了起來。',
        bagNote
      ]);
    }

    acceptDailyStroll(resident, ev) {
      const today = state.day ?? 1;
      if (ev.id !== 'stroll-invite' || ev.resolved) return;
      state.dailyEventDay = today;
      state.badges = (state.badges ?? 0) + 1;
      state.friendship = state.friendship ?? {};
      const prev = state.friendship[resident.data.id] ?? 0;
      const next = Math.min(5, prev + 1);
      state.friendship[resident.data.id] = next;
      sound.play('finish');
      this.spawnFloatingGlyph(this.position.x, this.position.y * this.floorScale - 26, '🐾♥', '#c66876', '#fffaf0', 24, 1.8);
      this.save();
      this.ui.close();
      this.ui.notify('和 ' + resident.data.name + ' 聊著風景悠閒同行，友誼升溫至 ' + '♥'.repeat(next) + '♡'.repeat(5 - next) + '（+1 徽章）！');
    }

    openPlayerStrollPrompt(resident, title, displayName, portraitArt, closeTalk) {
      const room = this.current?.id;
      const landmarks = pickPlayerStrollLandmarks(room, this.position, { floorScale: this.floorScale, maxChoices: 3 });
      if (!landmarks.length) {
        this.ui.notify('這裡已經很寬敞了，在旁邊自由逛逛吧！');
        return;
      }
      const choices = landmarks.map(lm => ({
        label: '前往 ' + lm.name,
        handler: () => {
          sound.play('collect');
          this.startPlayerStroll(resident, lm, title, displayName, portraitArt, closeTalk);
        }
      }));
      this.ui.show(
        title,
        displayName,
        ['想去附近哪裡散步看看呢？（隨意挑一個地方，不想走隨時能結束喔）'],
        '還是先不了',
        () => {
          sound.play('talk');
          const declineLine = pickPlayerStrollLine(resident.data.id, 'decline');
          this.ui.show(title, displayName, [declineLine || '好呀，有空再一起散步吧！'], null, null, closeTalk, { art: portraitArt });
        },
        closeTalk,
        { choices, art: portraitArt }
      );
    }

    startPlayerStroll(resident, landmark, title, displayName, portraitArt, closeTalk) {
      if (!resident || !landmark || !this.current?.id) return;
      if (this.playerStroll) this.endPlayerStroll('replace', false);
      this.cancelResidentEncounter(resident);
      this.cancelCompanionStroll(resident, false);
      if (this.residentApproach?.walker === resident) this.cancelResidentApproach(false);
      clearWalkerRoute(resident);
      resident.stall = 0;

      const st = {
        bearId: resident.data.id,
        walker: resident,
        room: this.current.id,
        landmark,
        elapsed: 0,
        maxDuration: DEFAULT_PLAYER_STROLL_MAX_SECONDS,
        repathTimer: 0
      };
      this.playerStroll = st;
      const acceptLine = pickPlayerStrollLine(resident.data.id, 'accept', landmark.name);
      this.ui.show(
        title ?? '結伴散步',
        displayName ?? resident.data.name,
        [acceptLine || `一起散步去「${landmark.name}」吧！`],
        '現在出發',
        () => this.ui.close(),
        closeTalk,
        { art: portraitArt }
      );
    }

    endPlayerStroll(reason = 'manual', showFeedback = true) {
      const st = this.playerStroll;
      if (!st) return;
      this.playerStroll = null;
      const walker = st.walker;
      if (walker) {
        clearWalkerRoute(walker);
        walker.vel.x = 0;
        walker.vel.y = 0;
        walker.walkDistance = 0;
        walker.stall = 0;
        // 結束散步後讓小熊銜接回既有作息位置
        if (this.current && walker.pos && walkable(this.current, walker.pos.x, walker.pos.y)) {
          const fallbackPt = walker.patrol?.[walker.patrolIndex ?? 0] ?? walker.indoorVisit?.point ?? null;
          if (fallbackPt && walkable(this.current, fallbackPt[0], fallbackPt[1])) {
            planWalkerRoute(walker, this.current, fallbackPt, { floorScale: this.floorScale });
          }
        }
      }
      if (!showFeedback || !walker) return;
      const name = walker.data.name;
      if (reason === 'arrive') {
        sound.play('finish');
        const msg = pickPlayerStrollLine(st.bearId, 'arrive', st.landmark.name);
        this.spawnFloatingGlyph(walker.pos.x, walker.pos.y * this.floorScale - 26, '🐾✨', '#3b7a62', '#fffaf0', 22, 1.8);
        this.ui.notify(name + '：「' + msg + '」');
      } else if (reason === 'schedule') {
        this.ui.notify(name + ' 提醒天色或作息時間到了，先各自回原行程休息囉。');
      } else if (reason === 'timeout') {
        this.ui.notify(name + ' 悠閒散步到一段落，準備慢慢回到平時的步調囉。');
      } else if (reason === 'manual') {
        const msg = pickPlayerStrollLine(st.bearId, 'end', st.landmark.name);
        this.ui.notify(name + '：「' + msg + '」');
      }
    }

    updatePlayerStroll(time, dt) {
      const st = this.playerStroll;
      if (!st || dt <= 0) return;
      st.elapsed += dt;
      const walker = st.walker;
      if (!walker || !this.isWalkerVisible(walker)) {
        this.endPlayerStroll('leave', false);
        return;
      }
      const check = evaluatePlayerStrollStatus(st, state, {
        room: this.current?.id,
        floorScale: this.floorScale,
        playerPos: this.position,
        followerPos: walker.pos,
        pausedActivity: Boolean(this.trackRace || this.sleep || this.fishing)
      });
      if (!check.active) {
        this.endPlayerStroll(check.reason, check.reason !== 'leave');
        return;
      }
      st.repathTimer = (st.repathTimer ?? 0) - dt;
      if (st.repathTimer <= 0 || !walker.route?.length) {
        st.repathTimer = 0.35;
        const plan = planPlayerFollowStep(this.current, walker.pos, this.position, {
          floorScale: this.floorScale,
          facing: this.facing
        });
        walker.route = plan?.route ? [...plan.route] : [];
      }
    }

    claimShopTreat(shopId, treat, special = null) {
      state.bag = state.bag ?? [];
      state.shopClaimedToday = state.shopClaimedToday ?? [];
      if (state.bag.length >= 6) {
        this.ui.notify('點心袋已經裝滿 6 份點心囉，先送給島上小熊再來領吧！');
        return;
      }
      state.bag.push(treat.id);
      state.shopClaimedToday.push(shopId);
      sound.play('collect');
      if (this.position) {
        this.spawnFloatingEffect(this.position.x, this.position.y * this.floorScale - 26, 'sparkle', treat.icon, { targetPx: 26, life: 1.5 });
      }
      this.save();
      const wishBear = bears.find(b => b.id !== state.player && dailyWishForBear(b.id, state.day ?? 1)?.id === treat.id);
      const hint = wishBear
        ? '聽說 ' + wishBear.name + ' 今天正好很想吃這個，去找牠聊天送禮吧！'
        : '可以帶去中央廣場送給任何一隻島上小熊提升好感度喔！';
      const body = special
        ? [special.flavorText, '✨ ' + special.surpriseNote, hint]
        : [treat.text, hint];
      const art = { kind: 'item', image: resolveItemImage(treat), alt: treat.name };
      this.ui.show(
        special ? '🎒 放進點心袋 · ' + special.badge : '🎒 放進點心袋',
        treat.icon + ' ' + treat.name,
        body,
        null,
        null,
        null,
        special ? { badge: special.badge, art } : { art }
      );
    }

    claimMailboxLetter(mail) {
      if (!mail) return;
      markEventLetterRead(state, mail.id);
      const giftTreat = mail.gift ? treatById(mail.gift) : null;
      let extraNote = '已經好好收起這封信了 ✿';
      if (giftTreat) {
        state.bag = state.bag ?? [];
        if (state.bag.length < 6) {
          state.bag.push(giftTreat.id);
          extraNote = '已將 ' + giftTreat.icon + ' ' + giftTreat.name + ' 放進點心袋！';
        } else {
          extraNote = '點心袋已滿，先把信件好好收下了。';
        }
      }
      sound.play('collect');
      this.spawnFloatingGlyph(320, 232, '✉️', '#b47238', '#fffaf0', 22, 1.8);
      this.save();
      this.ui.close();
      this.ui.notify(extraNote);
    }

    openPostcardSender(sceneId = this.current?.id ?? 'island') {
      this.ui.close();
      this.ui.openPostcardModal?.(sceneId);
    }

    sendPostcardFromScene(sceneId, recipientId) {
      const res = sendLocationPostcard(state, sceneId, recipientId, { day: state.day ?? 1 });
      if (!res.sent) {
        if (res.reason === 'daily-limit') this.ui.notify('📮 今日已寄滿 2 張明信片');
        else if (res.reason === 'duplicate-recipient-today') this.ui.notify('📮 今天已寄給這位小熊，換一位吧');
        return false;
      }
      sound.play('mail');
      if (this.position) {
        this.spawnFloatingGlyph(this.position.x, this.position.y * this.floorScale - 26, '📮', '#b45a38', '#fffaf0', 22, 1.8);
      }
      this.save();
      this.syncMilestoneDecor(true);
      this.ui.notify(
        '📮 已寄出給 ' + res.draft.recipientName + ' · 稍後至廣場郵筒看回信 ✉️',
        3600
      );
      return true;
    }

    checkDeliveredPostcardReplies(notifyOnDeliver = true) {
      const res = deliverDuePostcardReplies(state, { day: state.day ?? 1 });
      if (!res.delivered.length) return res;
      this.save();
      if (notifyOnDeliver) {
        const names = [...new Set(res.delivered.map(l => l.senderName))].join('、');
        sound.play('mail');
        this.ui.notify('✉️ 廣場郵筒收到「' + names + '」的明信片回信囉！', 4000);
      }
      return res;
    }

    consumeBagTreat(idx) {
      if (!Array.isArray(state.bag) || idx < 0 || idx >= state.bag.length) return false;
      const treat = treatById(state.bag[idx]);
      if (!treat) return false;
      state.bag.splice(idx, 1);
      sound.play('toast');
      const ownH = (this.profile?.bodyHeight ?? this.profile?.frameHeight ?? 76) * (this.standingScale?.[1] ?? 1);
      const bx = this.position?.x ?? 450;
      const by = (this.position?.y ?? 250) * this.floorScale - ownH - 6;
      this.spawnFloatingGlyph(bx - 10, by, treat.icon, '#243a33', '#fff9ec', 24, 1.9);
      this.spawnFloatingEffect(bx + 10, by - 8, 'heart', '♥', { targetPx: 22, life: 1.7, color: '#e36f7d' });
      this.showPlayerBubble('品嚐了 ' + treat.icon + ' ' + treat.name + '，心情暖呼呼的～ ✿');
      this.save();
      this.ui.notify('享用了 ' + treat.icon + ' ' + treat.name + '！');
      return true;
    }

    giftBear(resident, treat) {
      const {data, sprite} = resident;
      const idx = (state.bag ?? []).indexOf(treat.id);
      if (idx < 0) return;
      state.bag.splice(idx, 1);
      state.giftedToday = state.giftedToday ?? [];
      if (!state.giftedToday.includes(data.id)) state.giftedToday.push(data.id);
      state.friendship = state.friendship ?? {};
      state.keepsakes = state.keepsakes ?? [];
      const wish = dailyWishForBear(data.id, state.day ?? 1);
      const isWish = wish?.id === treat.id;
      const bonus = treat.bonusHearts ?? 1;
      const gain = isWish ? Math.max(2, bonus + 1) : bonus;
      const prev = state.friendship[data.id] ?? 0;
      const next = Math.min(5, prev + gain);
      state.friendship[data.id] = next;
      const ks = BEAR_KEEPSAKES[data.id];
      let unlocked = null;
      if (ks && next >= 3 && !state.keepsakes.includes(ks.id)) {
        state.keepsakes.push(ks.id);
        recordWeeklyMilestone(state, 'keepsakeNew', state.day);
        unlocked = ks;
      }
      sound.play(unlocked ? 'finish' : 'collect');
      for (let i = 0; i < (isWish ? 4 : 2); i++) {
        this.spawnFloatingEffect(
          sprite.x + (i - 1.5) * 10,
          sprite.y - 26 - i * 4,
          i % 2 ? (isWish ? 'sparkle' : 'heart') : 'heart',
          i % 2 ? '✿' : '♥',
          { targetPx: 22, life: 1.7, color: '#e36f7d' }
        );
      }
      if (unlocked) {
        this.spawnFloatingEffect(sprite.x, sprite.y - 38, 'rainbow', '🌈', { targetPx: 34, life: 2.2 });
      }
      this.save();
      const wishOutcome = this.completeDailyGoal('gift');
      const lines = [
        ...giftReaction(data, treat, isWish, next, unlocked),
        ...this.formatWishOutcomeLines(wishOutcome)
      ];
      this.ui.show('♥ 友誼升溫', data.name, lines, null, null, () => {
        if (this.talkingResident === resident) this.talkingResident = null;
      }, { art: { kind: 'portrait', bearId: data.id, image: bearById.get(data.id)?.portrait ?? data.portrait, alt: data.name } });
    }

    handleEmote(msg) {
      const info = EMOTES.find(e => e.id === msg.emote);
      if (!info) return;
      if (msg.room && msg.room !== this.current?.id && !msg.isSelf) return;
      sound.play(msg.emote === 'music' ? 'ding' : 'collect');
      let x = this.position?.x ?? 450;
      let y = (this.position?.y ?? 300) * this.floorScale - 36;
      if (msg.isSelf) {
        if (this.profile && this.standingScale) {
          const ownH = (this.profile.bodyHeight ?? this.profile.frameHeight) * this.standingScale[1];
          x = this.seat?.progress > 0.3 && this.seat.item.seat ? this.seat.item.seat[0] : this.position.x;
          y = this.seat?.progress > 0.3 && this.seat.item.seat
            ? this.seat.item.seat[1] * this.floorScale - ownH * 0.7
            : this.position.y * this.floorScale - ownH - 8;
        }
      } else {
        const peer = this.remotePeers?.get(msg.id);
        if (!peer || peer.data.room !== this.current?.id) return;
        const pH = (peer.profile.bodyHeight ?? peer.profile.frameHeight) * peer.sprite.scaleY;
        x = peer.data.seated && peer.data.seatPose ? peer.data.seatPose.x : peer.x;
        y = peer.data.seated && peer.data.seatPose
          ? peer.data.seatPose.y * this.floorScale - pH * 0.7
          : peer.y * this.floorScale - pH - 8;
      }
      const emoteEffectMap = { heart: 'heart', music: 'music', sparkle: 'sparkle' };
      const fxKey = emoteEffectMap[msg.emote];
      if (fxKey) {
        this.spawnFloatingEffect(x, y, fxKey, info.icon, { targetPx: 28, life: 2.1, color: '#243a33' });
      } else {
        this.spawnFloatingGlyph(x, y, info.icon, '#243a33', '#fff9ec', 26, 2.1);
      }
    }

    warpToPeer(peer) {
      if (!peer) return;
      if (this.sleep) this.wakeUpNow();
      if (this.seat) this.leaveSeat();
      const targetRoom = peer.room === 'island' ? map : roomById.get(peer.room);
      if (!targetRoom) return;
      const candidates = [
        [peer.x + 26, peer.y], [peer.x - 26, peer.y],
        [peer.x, peer.y + 18], [peer.x, peer.y - 18],
        [peer.x, peer.y], targetRoom.spawn
      ];
      const dest = candidates.find(p => p?.every(Number.isFinite) && walkable(targetRoom, p[0], p[1])) ?? targetRoom.spawn;
      sound.play('ding');
      this.cameras.main.fadeIn(220, 24, 34, 30);
      if (this.current.id === targetRoom.id) {
        this.position = {x: dest[0], y: dest[1]};
        this.velocity = {x: 0, y: 0};
        this.walkTarget = null;
        this.renderPlayer(0, false);
        this.publishMp(true);
      } else {
        if (targetRoom !== map && targetRoom.outdoor) state.outdoor = targetRoom.outdoor;
        this.openWorld(targetRoom, dest);
      }
      this.ui.notify('已來到 ' + (peer.name || '朋友') + ' 身邊 ✿');
    }

    findNearestPhotoBear(maxDistance = 95) {
      if (!this.position) return null;
      const candidates = [];
      for (const w of this.walkers ?? []) {
        if (!w?.data || !this.isWalkerVisible(w)) continue;
        const pt = this.walkerTalkPoint(w);
        if (pt) candidates.push({ id: w.data.id, name: w.data.name, pt });
      }
      if (this.companion?.bear && this.companion.slot?.point) {
        candidates.push({ id: this.companion.bear.id, name: this.companion.bear.name, pt: this.companion.slot.point });
      }
      if (this.playerStroll?.walker?.data) {
        const w = this.playerStroll.walker;
        const pt = this.walkerTalkPoint(w);
        if (pt) candidates.push({ id: w.data.id, name: w.data.name, pt });
      }
      let nearest = null;
      let bestDist = maxDistance;
      for (const c of candidates) {
        if (c.id === state.player) continue;
        const d = Math.hypot(c.pt[0] - this.position.x, c.pt[1] - this.position.y);
        if (d <= bestDist) {
          bestDist = d;
          nearest = { id: c.id, name: c.name };
        }
      }
      return nearest;
    }

    takePhoto(options = {}) {
      if (!this.game?.canvas) return;
      const quickSave = options?.quickSave === true;
      sound.play('shutter');
      // Capture clean storybook frame without interactive pins, selection rings, walk guides, or route overlay
      const hiddenLayers = [this.marker, this.selection, this.sparkleLayer, this.route]
        .filter(layer => layer?.visible);
      for (const layer of hiddenLayers) layer.setVisible(false);
      const renderer = this.game.renderer;
      const src = document.createElement('canvas');
      src.width = Math.max(1, this.game.canvas.width);
      src.height = Math.max(1, this.game.canvas.height);
      try {
        renderer.preRender();
        this.game.scene.render(renderer);
        renderer.postRender();
        src.getContext('2d').drawImage(this.game.canvas, 0, 0);
      } finally {
        for (const layer of hiddenLayers) layer.setVisible(true);
        renderer.preRender();
        this.game.scene.render(renderer);
        renderer.postRender();
      }
      this.cameras.main.flash(220, 255, 248, 232, false);

      const srcW = src.width;
      const srcH = src.height;
      let sx = 0, sy = 0, sw = srcW, sh = srcH;
      const cam = this.cameras.main;
      // Inside rooms, avoid capturing empty dark margins above/below panoramic interiors
      if (this.current !== map && cam?.worldView) {
        const resX = srcW / Math.max(1, cam.width);
        const resY = srcH / Math.max(1, cam.height);
        const wv = cam.worldView;
        const artLeft = Math.max(0, Math.round((0 - wv.x) * cam.zoom * resX));
        const artTop = Math.max(0, Math.round((0 - wv.y) * cam.zoom * resY));
        const artRight = Math.min(srcW, Math.round((this.current.size[0] - wv.x) * cam.zoom * resX));
        const artBottom = Math.min(srcH, Math.round((this.sceneHeight - wv.y) * cam.zoom * resY));
        const artW = artRight - artLeft;
        const artH = artBottom - artTop;
        if (artW > 140 && artH > 90) {
          sy = artTop;
          sh = artH;
          const targetMaxW = Math.round(sh * 1.92);
          if (artW > targetMaxW) {
            const bearScreenX = Math.round((this.position.x - wv.x) * cam.zoom * resX);
            sw = targetMaxW;
            sx = Phaser.Math.Clamp(Math.round(bearScreenX - sw / 2), artLeft, artRight - sw);
          } else {
            sx = artLeft;
            sw = artW;
          }
        }
      } else {
        const ratio = srcW / srcH;
        if (ratio < 1.32) {
          sh = Math.round(srcW / 1.45);
          sy = Math.max(0, Math.round((srcH - sh) / 2));
        } else if (ratio > 1.85) {
          sw = Math.round(srcH * 1.78);
          sx = Math.max(0, Math.round((srcW - sw) / 2));
        }
      }

      const maxW = 1080;
      const scale = Math.min(1, maxW / Math.max(1, sw));
      const drawW = Math.round(sw * scale);
      const drawH = Math.round(sh * scale);
      const padX = 28;
      const padTop = 26;
      const padBottom = 74;
      const sceneId = this.current?.id ?? 'island';
      const placeName = this.current === map ? '小熊島環島散步' : this.current.name;
      const periodText = document.querySelector('#period')?.textContent ?? '';
      const timeText = document.querySelector('#time')?.textContent ?? '';
      const weatherText = weatherNames[state.weather] ?? '晴天';
      const defaultMeta = '第 ' + (state.day ?? 1) + ' 天 · ' + (periodText ? periodText + ' ' : '') + timeText + ' · ' + weatherText;
      const nearbyBear = this.findNearestPhotoBear();
      const filename = 'bear-island-day' + (state.day ?? 1) + '-' + sceneId + '.png';
      const roomBg = this.current === map ? '#2b6973' : '#3b4339';

      const renderPostcard = noteText => {
        const cleanNote = String(noteText ?? '').trim().slice(0, 24);
        const meta = buildPhotoMetadata({
          sceneId,
          sceneName: placeName,
          day: state.day ?? 1,
          periodText,
          weatherLabel: weatherText,
          nearbyBear,
          customNote: cleanNote
        });
        const out = document.createElement('canvas');
        out.width = drawW + padX * 2;
        out.height = drawH + padTop + padBottom;
        const ctx = out.getContext('2d');
        ctx.fillStyle = '#faf0dc';
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.strokeStyle = '#d4c3a1';
        ctx.lineWidth = 2;
        ctx.strokeRect(9, 9, out.width - 18, out.height - 18);
        ctx.fillStyle = roomBg;
        ctx.fillRect(padX, padTop, drawW, drawH);
        ctx.drawImage(src, sx, sy, sw, sh, padX, padTop, drawW, drawH);
        ctx.strokeStyle = '#c2b08b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(padX, padTop, drawW, drawH);
        ctx.textBaseline = 'middle';
        if (cleanNote || meta.bearName) {
          ctx.fillStyle = '#2d453b';
          ctx.font = '700 18px Georgia, "Noto Serif CJK TC", serif';
          ctx.fillText(cleanNote || ('🐻 與「' + meta.bearName + '」合影'), padX + 4, padTop + drawH + 28);
          ctx.fillStyle = '#738170';
          ctx.font = '600 13px system-ui, "Noto Sans TC", sans-serif';
          ctx.fillText('✿ ' + placeName + ' · ' + defaultMeta, padX + 4, padTop + drawH + 53);
        } else {
          ctx.fillStyle = '#2d453b';
          ctx.font = '700 20px Georgia, "Noto Serif CJK TC", serif';
          ctx.fillText('✿ 小熊島 Bear Island · ' + placeName, padX + 4, padTop + drawH + 38);
          ctx.fillStyle = '#6c7969';
          ctx.font = '600 15px system-ui, "Noto Sans TC", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(defaultMeta, padX + drawW - 4, padTop + drawH + 38);
        }
        const thumbW = 360;
        const thumbH = Math.round(thumbW * out.height / out.width);
        const thumb = document.createElement('canvas');
        thumb.width = thumbW;
        thumb.height = thumbH;
        thumb.getContext('2d').drawImage(out, 0, 0, thumbW, thumbH);
        return {
          dataUrl: quickSave ? '' : out.toDataURL('image/png'),
          filename,
          meta,
          entry: {
            id: 'p-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000).toString(36),
            title: cleanNote ? cleanNote : meta.title,
            filename,
            sceneId: meta.sceneId,
            sceneName: meta.sceneName,
            day: meta.day,
            dateLabel: meta.dateLabel,
            bearId: meta.bearId,
            bearName: meta.bearName,
            caption: meta.caption,
            dataUrl: thumb.toDataURL('image/jpeg', 0.78)
          }
        };
      };

      this.completeDailyGoal('photo');
      if (quickSave) {
        const snapshot = renderPostcard('');
        const res = trySaveAlbumPhoto(snapshot.entry);
        if (res.saved) {
          this.ui.refreshAlbum?.();
          const label = snapshot.meta.bearName
            ? '📷 已存相簿（' + res.album.length + '/' + MAX_ALBUM_PHOTOS + '） · 🐻 ' + snapshot.meta.bearName
            : '📷 已存相簿（' + res.album.length + '/' + MAX_ALBUM_PHOTOS + '） · ' + snapshot.meta.sceneName;
          this.ui.notify(label, 3400);
        } else if (res.full) {
          this.ui.notify('📷 相簿已滿 ' + MAX_ALBUM_PHOTOS + ' 張，請先到手札「相簿」刪除舊照！', 4000);
        } else {
          this.ui.notify('瀏覽器儲存空間不足，請先刪除舊照片再試。');
        }
        return;
      }
      this.ui.openPhotoModal({ render: renderPostcard });
    }

    restoreSleepMusic() {
      const prev = this.sleep?.prevMusic;
      if (prev && state.music !== prev) {
        if (this.soundUnlocked) void sound(state.sound, state.weather, isIndoors(this.current), state.music);
      } else if (prev && this.soundUnlocked) {
        void sound(state.sound, state.weather, isIndoors(this.current), prev);
      }
    }

    showSleepPrompt() {
      if (!this.sleep) return;
      const forecast = getTomorrowWeatherForecast(state);
      state.tomorrowWeather = forecast.weather;
      const rolePrefix = forecast.role === 'mayor' ? '👑 ' : '📋 ';
      this.ui.show(
        this.current.area ?? '島嶼生活',
        this.sleep.item.name + ' · 睡前結算與明日預報',
        '溫暖的被窩讓人安心，準備好迎接明天時再按空白鍵睡到清晨（也可按 P 拍明信片留念）。'
          + rolePrefix + forecast.roleLabel + '「' + forecast.speakerName + '」提醒：「' + forecast.line + '」',
        '睡到清晨（隔天）',
        () => this.finishSleepToDawn(),
        null,
        {
          label: '先起床',
          handler: () => this.wakeUpNow(),
          badge: forecast.weatherIcon + ' 明日預報：' + forecast.weatherLabel
        }
      );
    }

    finishSleepToDawn() {
      if (!this.sleep || this.sleep.phase === 'dawn') return;
      this.sleep.phase = 'dawn';
      this.sleep.dawnElapsed = 0;
      this.ui.close();
      this.cameras.main.fadeOut(420, 29, 37, 61);
    }

    wakeUpNow() {
      if (!this.sleep) return;
      this.restoreSleepMusic();
      this.sleep = null;
      this.sleepingPlayer.setVisible(false);
      this.sleepShadow.setVisible(false);
      this.sleepPillowShadow.setVisible(false);
      this.sleepCover.setVisible(false);
      this.sleepOverlay.setVisible(false);
      this.player.setAlpha(1);
      this.shadow.setAlpha(1);
      this.facing = 'down';
      this.ui.close();
      this.drawRoomPins();
      this.publishMp(true);
      this.ui.notify('伸個懶腰起床了！');
    }

    wakeAtDawn(faded = false) {
      this.restoreSleepMusic();
      this.sleep = null;
      this.sleepingPlayer.setVisible(false);
      this.sleepShadow.setVisible(false);
      this.sleepPillowShadow.setVisible(false);
      this.sleepCover.setVisible(false);
      this.sleepOverlay.setVisible(false);
      this.player.setAlpha(1);
      this.shadow.setAlpha(1);
      this.facing = 'down';
      const prevDay = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
      const prevAlbumCount = readAlbum().filter(e => e.day === prevDay).length;
      const wakeDream = pickWakeUpDreamPrompt(state.player || 'bear-01', prevDay + 1);
      const recapSnap = buildYesterdayRecapSnapshot(state, prevDay, {
        albumCount: prevAlbumCount,
        dreamBearId: wakeDream.bearId,
        dreamIndex: wakeDream.index
      });
      recordDreamJournalEntry(state, recapSnap);
      const diarySnap = buildIslandDiarySnapshot(state, prevDay, {
        recap: recapSnap,
        visitedRoomTrace: state.roomTraceDay === prevDay,
        albumCount: prevAlbumCount
      });
      recordIslandDiaryEntry(state, diarySnap);
      const nextWeather = resolveTomorrowWeather(state);
      state.minutes = 390;
      state.day = prevDay + 1;
      state.foundToday = [];
      state.shopClaimedToday = [];
      state.giftedToday = [];
      state.morningDreamTalked = { day: state.day, bears: [] };
      state.outfitCommentedToday = { day: state.day, bears: [] };
      state.trackWinToday = false;
      this.previousSurpriseWeather = null;
      state.dailyGoals = { day: state.day, done: [], bonusClaimed: false };
      state.postcards = resetPostcardDay(state.postcards, state.day);
      deliverDuePostcardReplies(state, { day: state.day });
      this.ensureDailyGoals(state.day);
      this.syncResidentVisibility();
      state.weather = nextWeather;
      const wBtn = document.querySelector('#weather');
      if (wBtn) wBtn.textContent = weatherNames[state.weather];
      state.tomorrowWeather = predictWeatherForDay(state.day);
      recordWeatherAndCheckRainLetter(state, { day: state.day, weather: state.weather });
      if (faded) this.cameras.main.fadeIn(620,29,37,61);
      else this.cameras.main.flash(700,246,221,182,false);
      this.ui.close();
      this.refreshInteractions();
      this.drawRoomPins();
      this.save();
      this.publishMp(true);
      this.mp?.sendWorld({weather:state.weather,minutes:state.minutes});
      const hasMail = Boolean(nextMailboxLetter(state));
      const harborVisitor = harborVisitorForDay(state.day);
      const completedWeek = prevDay % 7 === 0 ? Math.floor((prevDay - 1) / 7) + 1 : 0;
      const newSeason = seasonForDay(state.day);
      const holidayNotice = consumeHolidayBannerNotice(state, state.day);
      if (holidayNotice.shouldNotify) this.save();
      const weekNotice = completedWeek
        ? '第 ' + completedWeek + ' 週「週記」完成（' + newSeason.icon + ' ' + newSeason.label + '）'
        : '';
      const dreamPart = '💭 ' + wakeDream.bearName + '：「' + wakeDream.shortLine + '」';
      this.ui.notify(
        '🌅 第 ' + state.day + ' 天（' + weatherNames[state.weather] + '）· '
        + (holidayNotice.shouldNotify
          ? holidayNotice.message
          : (weekNotice || (harborVisitor ? '⛵ 港口訪客：' + harborVisitor.name : (hasMail ? '✉️ 郵筒有新來信' : dreamPart)))),
        4600
      );
    }

    seatSlots(item) {
      if (item.seats?.length) {
        return item.seats.map((slot, i) => ({...item, ...slot, slotIndex: i, baseItem: item}));
      }
      return [{...item, slotIndex: 0, baseItem: item}];
    }

    itemDistance(x, y, item) {
      let best = distance(x, y, item.point);
      if (item.seats?.length) {
        for (const s of item.seats) best = Math.min(best, distance(x, y, s.point));
      }
      return best;
    }

    occupiedSeatPeers(item) {
      const mapSlots = new Map();
      if (!this.remotePeers || !this.current) return mapSlots;
      for (const peer of this.remotePeers.values()) {
        if (peer.data.room === this.current.id && peer.data.seated && peer.data.seatPose?.name === item.name) {
          mapSlots.set(peer.data.seatPose.slot ?? 0, peer);
        }
      }
      return mapSlots;
    }

    occupiedSeatResidents(item) {
      const mapSlots = new Map();
      if (!this.walkers?.length || !this.current) return mapSlots;
      for (const walker of this.walkers) {
        const slot = walker.seatState?.slot;
        if (!slot || walker.seatState.phase === 'rise') continue;
        if ((slot.baseItem ?? slot).name === item.name) {
          mapSlots.set(slot.slotIndex ?? 0, walker);
        }
      }
      return mapSlots;
    }

    resolveSeatSlot(item) {
      const slots = this.seatSlots(item);
      const occupied = this.occupiedSeatPeers(item);
      const residentOccupied = this.occupiedSeatResidents(item);
      const free = slots.filter(s => !occupied.has(s.slotIndex) && !residentOccupied.has(s.slotIndex));
      if (!free.length) {
        const peerFree = slots.filter(s => !occupied.has(s.slotIndex));
        if (!peerFree.length) {
          this.ui.notify('這張椅子已經坐滿兩隻小熊囉！');
          return null;
        }
        peerFree.sort((a, b) => distance(this.position.x, this.position.y, a.point) - distance(this.position.x, this.position.y, b.point));
        const chosen = peerFree[0];
        const resident = residentOccupied.get(chosen.slotIndex);
        if (resident?.seatState) {
          resident.seatState.phase = 'rise';
          resident.yieldSeatUntil = performance.now() + 14000;
        }
        return chosen;
      }
      free.sort((a, b) => distance(this.position.x, this.position.y, a.point) - distance(this.position.x, this.position.y, b.point));
      return free[0];
    }

    seatPromptLabel(item) {
      if (this.current === map && item.name === '廣場郵筒' && nextMailboxLetter(state)) return '讀取信件 ✉️';
      if (this.current?.id === 'bakery' && item.name === '麵包櫃檯') return '查看今日特選 🏷️';
      if (this.current?.id === 'grocer' && item.name === '玻璃罐櫃檯') return '查看今日特選 🏷️';
      if (item.kind !== 'rest' || !item.seats?.length) return item.label;
      const occupied = this.occupiedSeatPeers(item);
      if (occupied.size >= item.seats.length) return '已坐滿';
      if (occupied.size > 0) {
        const friend = [...occupied.values()][0];
        const fname = friend.data.name || bearById.get(friend.data.bear)?.name || '朋友';
        return '和 ' + fname + ' 一起坐';
      }
      const resOccupied = this.occupiedSeatResidents(item);
      if (resOccupied.size > 0 && resOccupied.size < item.seats.length) {
        const resident = [...resOccupied.values()][0];
        return '和 ' + resident.data.name + ' 一起坐';
      }
      return item.label;
    }

    clearCompanion() {
      if (!this.companion) return;
      this.companion.walkSprite?.destroy();
      this.companion.walkShadow?.destroy();
      this.companion.seatedSprite?.destroy();
      this.companion.seatShadow?.destroy();
      this.companion.tag?.destroy();
      if (this.companion.seatCanvasKey && this.textures.exists(this.companion.seatCanvasKey)) {
        this.textures.remove(this.companion.seatCanvasKey);
      }
      this.companion = null;
      this.syncResidentVisibility();
    }

    pathClear([ax, ay], [bx, by]) {
      const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        if (!walkable(this.current, Phaser.Math.Linear(ax, bx, t), Phaser.Math.Linear(ay, by, t))) return false;
      }
      return true;
    }

    findWalkPath(start, goal) {
      if (this.pathClear(start, goal)) return [goal];
      const [width, height] = this.current.size;
      const cell = this.current === map ? 14 : 16;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const key = (cx, cy) => cy * cols + cx;
      const toCell = ([x, y]) => [
        Phaser.Math.Clamp(Math.floor(x / cell), 0, cols - 1),
        Phaser.Math.Clamp(Math.floor(y / cell), 0, rows - 1)
      ];
      const toWorld = (cx, cy) => [cx * cell + cell * 0.5, cy * cell + cell * 0.5];
      const [sx, sy] = toCell(start);
      const [gx, gy] = toCell(goal);
      const visited = new Uint8Array(cols * rows);
      const parent = new Int32Array(cols * rows).fill(-1);
      const queue = [key(sx, sy)];
      visited[key(sx, sy)] = 1;
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
      let found = -1;
      const goalK = key(gx, gy);
      let head = 0;
      while (head < queue.length) {
        const cur = queue[head++];
        if (cur === goalK) { found = cur; break; }
        const cx = cur % cols;
        const cy = (cur - cx) / cols;
        for (const [dx, dy] of dirs) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const nk = key(nx, ny);
          if (visited[nk]) continue;
          const pt = toWorld(nx, ny);
          if (nk !== goalK && !walkable(this.current, pt[0], pt[1])) continue;
          visited[nk] = 1;
          parent[nk] = cur;
          queue.push(nk);
        }
      }
      if (found < 0) return [goal];
      const raw = [];
      for (let k = found; k >= 0; k = parent[k]) {
        const cx = k % cols;
        const cy = (k - cx) / cols;
        raw.push(k === goalK ? goal : toWorld(cx, cy));
      }
      raw.reverse();
      const smooth = [];
      let anchor = start;
      let i = 0;
      while (i < raw.length) {
        let best = i;
        for (let j = raw.length - 1; j > i; j--) {
          if (this.pathClear(anchor, raw[j])) { best = j; break; }
        }
        smooth.push(raw[best]);
        anchor = raw[best];
        i = best + 1;
      }
      if (!smooth.length || smooth[smooth.length - 1] !== goal) smooth.push(goal);
      return smooth;
    }

    pickCompanionStart(target, bearId) {
      if (this.current === map) {
        const walker = this.walkers?.find(w => w.data.id === bearId && w.sprite.visible);
        if (walker) {
          return {point: [walker.sprite.x, walker.sprite.y], fromEntrance: false};
        }
        return {point: [...map.spawn], fromEntrance: true};
      }
      // Enter directly from the room's actual entrance/spawn point!
      const entrance = this.current.spawn ?? this.current.exit ?? [target[0], target[1] + 40];
      return {point: [...entrance], fromEntrance: true};
    }

    clearCozyHearts() {
      for (const h of this.cozyHearts ?? []) h.obj.destroy();
      this.cozyHearts = [];
      this.heartTimer = 0;
    }

    inviteCompanion() {
      if (!this.seat || !this.current) return;
      const baseItem = this.seat.item.baseItem ?? this.seat.item;
      const slots = this.seatSlots(baseItem);
      if (slots.length < 2) return;
      const occupied = this.occupiedSeatPeers(baseItem);
      const resOccupied = this.occupiedSeatResidents(baseItem);
      const freeSlot = slots.find(s => s.slotIndex !== (this.seat.item.slotIndex ?? 0) && !occupied.has(s.slotIndex) && !resOccupied.has(s.slotIndex));
      if (!freeSlot) {
        this.ui.notify('旁邊已經有朋友坐著囉！');
        return;
      }
      const takenIds = new Set([state.player]);
      for (const peer of this.remotePeers?.values() ?? []) {
        if (peer.data.bear) takenIds.add(peer.data.bear);
      }
      const candidates = bears.filter(b => !takenIds.has(b.id));
      const bear = (candidates.length ? candidates : bears.filter(b => b.id !== state.player))[Math.floor(Math.random() * Math.max(1, candidates.length || bears.length - 1))] ?? bears[0];
      const profile = characters.get(bear.sprite);
      const roomHeight = this.current.characterHeight;
      const scale = scaleForProfile(profile, roomHeight);
      const sx = profile.displayWidth * scale / profile.frameWidth;
      const sy = profile.displayHeight * scale / profile.frameHeight;
      const {point: startPt, fromEntrance} = this.pickCompanionStart(freeSlot.point, bear.id);
      const waypoints = this.findWalkPath(startPt, freeSlot.point);
      const firstTarget = waypoints[0] ?? freeSlot.point;
      this.clearCompanion();
      const startFacing = faceAlong(firstTarget[0] - startPt[0], (firstTarget[1] - startPt[1]) * this.floorScale, 'down');
      const walkShadow = this.add.image(startPt[0], startPt[1] * this.floorScale, 'ground-shadow')
        .setOrigin(0.5, 0.55);
      this.setGroundShadowSize(walkShadow, scale, 1);
      const walkSprite = this.add.sprite(startPt[0], startPt[1] * this.floorScale, bear.sprite, profile.idle[startFacing])
        .setOrigin(...profile.origin)
        .setDisplaySize(profile.displayWidth * scale, profile.displayHeight * scale);
      const greetings = [
        '這裡的位子真舒服，我來陪你並肩坐一會兒吧！',
        '一起吹吹風聊聊天，比一個人坐著更開心呢 ✿',
        '剛剛就想坐這裡了，有你陪真好！'
      ];
      this.companion = {
        bear,
        profile,
        spriteKey: bear.sprite,
        scaleX: sx,
        scaleY: sy,
        slot: freeSlot,
        slotIndex: freeSlot.slotIndex,
        itemName: baseItem.name,
        baseItem,
        phase: 'walk',
        waypoints,
        waypointIndex: 0,
        x: startPt[0],
        y: startPt[1],
        facing: startFacing,
        walkDistance: 0,
        stepAccum: 0,
        fadeAlpha: fromEntrance ? 0 : 1,
        turnTime: 0,
        progress: 0,
        greeted: false,
        greeting: greetings[Math.floor(Math.random() * greetings.length)],
        walkSprite,
        walkShadow
      };
      this.syncResidentVisibility();
      sound.play(fromEntrance && isIndoors(this.current) ? 'door' : 'page');
      this.ui.show(
        this.current.area ?? '島嶼生活',
        baseItem.name,
        bear.name + (fromEntrance && isIndoors(this.current) ? ' 推門進來了，正朝你這邊走過來…' : ' 聽見你的呼喚，正朝這邊走過來…'),
        '站起來',
        () => this.leaveSeat()
      );
    }

    updateCompanion(time, dt, zoom, tagScale) {
      const c = this.companion;
      if (!c) return;
      const visibleHeight = (c.profile.bodyHeight ?? c.profile.frameHeight) * c.scaleY;
      c.fadeAlpha = Math.min(1, c.fadeAlpha + dt / 0.28);

      if (c.phase === 'walk') {
        const wp = c.waypoints[c.waypointIndex] ?? c.slot.point;
        const dx = wp[0] - c.x;
        const dy = wp[1] - c.y;
        const rem = Math.hypot(dx, dy * this.floorScale);
        const totalRem = Math.hypot(c.slot.point[0] - c.x, (c.slot.point[1] - c.y) * this.floorScale);
        const speed = totalRem > 180 ? 118 : isIndoors(this.current) ? 90 : 98;
        const travel = Math.min(rem, speed * dt);
        if (rem <= travel + 0.6) {
          c.x = wp[0];
          c.y = wp[1];
          c.waypointIndex += 1;
          if (c.waypointIndex >= c.waypoints.length) {
            c.x = c.slot.point[0];
            c.y = c.slot.point[1];
            c.phase = 'turn';
            c.turnTime = 0.14;
          }
        } else {
          c.x += dx * travel / rem;
          c.y += dy * travel / rem;
          c.walkDistance += travel;
          c.stepAccum += travel;
          if (c.stepAccum >= 28) {
            c.stepAccum -= 28;
            const surface = isIndoors(this.current) ? 'wood' : this.current.id === 'beach' ? 'sand' : 'grass';
            sound.play('step', surface);
          }
          c.facing = faceAlong(dx, dy * this.floorScale, c.facing);
        }
        const strideScale = Math.sqrt(c.scaleY * c.profile.frameHeight / c.profile.displayHeight);
        const frame = gaitFrame(c.profile, c.facing, c.phase === 'walk', c.walkDistance, time, strideScale);
        const footY = c.y * this.floorScale;
        const sf = this.weatherShadowFactor ?? 1;
        c.walkShadow.setPosition(c.x, footY).setDepth(c.y - 0.1).setAlpha(c.fadeAlpha * sf).setVisible(true);
        c.walkSprite.setPosition(c.x, footY).setDepth(c.y).setFrame(frame).setAlpha(c.fadeAlpha).setVisible(true);
        c.seatedSprite?.setVisible(false);
        c.seatShadow?.setVisible(false);
        return;
      }

      if (c.phase === 'turn') {
        c.turnTime -= dt;
        if (c.turnTime < 0.08 && c.facing === 'up') c.facing = c.slot.seatFacing ?? 'right';
        const footY = c.y * this.floorScale;
        c.walkShadow.setPosition(c.x, footY).setDepth(c.y - 0.1).setAlpha(this.weatherShadowFactor ?? 1).setVisible(true);
        c.walkSprite.setPosition(c.x, footY).setDepth(c.y).setFrame(c.profile.idle[c.facing]).setAlpha(1).setVisible(true);
        if (c.turnTime <= 0) {
          c.phase = 'lower';
          sound.play('sit');
        }
        return;
      }

      c.progress = Phaser.Math.Clamp(c.progress + dt / 0.64, 0, 1);
      const tex = this.textures.get(c.spriteKey);
      const {joints, spriteScale} = this.ensureSeatedCanvas(
        c, 'companion-seat', c.profile, tex, c.slot.seatView, c.slot.seatFacing, c.progress
      );
      const {travel, support} = seatMotion(c.progress);
      const [seatX, seatY] = c.slot.seat;
      const footY = c.y * this.floorScale;
      const seatTop = seatY * this.floorScale;
      const plantHip = footY - (c.seatDrawn.sole - joints.hip) * c.scaleY;
      const poseX = Phaser.Math.Linear(c.x, seatX, travel);
      const poseY = Phaser.Math.Linear(plantHip, seatTop, travel);
      const depthY = Math.max(c.y, seatY + 12);

      c.walkSprite.setVisible(false);
      c.walkShadow.setPosition(c.x, footY).setDepth(c.y - 0.1).setAlpha((1 - travel) * (this.weatherShadowFactor ?? 1)).setVisible(1 - travel > 0.02);
      c.seatShadow.setDisplaySize(visibleHeight * .64, visibleHeight * .19)
        .setPosition(seatX, seatTop).setAngle(c.slot.seatAngle ?? 0)
        .setDepth(depthY - .05).setAlpha(support).setVisible(support > 0);
      c.seatedSprite.setOrigin(c.profile.origin[0], joints.hip / c.profile.frameHeight)
        .setPosition(poseX, poseY).setDepth(depthY + .01)
        .setScale(c.scaleX * spriteScale, c.scaleY * spriteScale).setAlpha(1).setVisible(true);

      if (c.progress >= 0.92 && !c.greeted) {
        c.greeted = true;
        c.phase = 'seated';
        sound.play('collect');
        if (this.seat) {
          this.ui.show(
            this.current.area ?? '島嶼生活',
            c.baseItem.name + ' · 與 ' + c.bear.name + ' 同坐',
            c.bear.name + '：「' + c.greeting + '」',
            '一起站起來',
            () => this.leaveSeat()
          );
          this.spawnCozyHeart(
            (this.seat.item.seat[0] + seatX) / 2,
            Math.min(this.seat.item.seat[1], seatY) * this.floorScale - 24 / zoom
          );
        }
      }
    }

    spawnFloatingGlyph(x, y, glyph, color = '#e36f7d', stroke = '#fff9ec', fontSize = 20, life = 1.7) {
      const obj = this.add.text(x, y, glyph, {
        fontFamily: 'Georgia, "Noto Serif CJK TC", system-ui, sans-serif',
        fontSize: fontSize + 'px',
        fontStyle: 'bold',
        color,
        stroke,
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(968);
      this.cozyHearts.push({obj, baseX: x, y, age: 0, life, phase: Math.random() * Math.PI * 2, isSprite: false});
    }

    spawnFloatingEffect(x, y, effectKey, fallbackGlyph = '✨', opts = {}) {
      const life = opts.life ?? 1.7;
      const targetPx = opts.targetPx ?? 24;
      const texKey = 'fx-' + effectKey;
      if (this.textures.exists(texKey)) {
        const obj = this.add.image(x, y, texKey).setOrigin(0.5, 0.5).setDepth(968);
        this.cozyHearts.push({
          obj,
          baseX: x,
          y,
          age: 0,
          life,
          phase: Math.random() * Math.PI * 2,
          isSprite: true,
          targetPx
        });
        return;
      }
      this.spawnFloatingGlyph(x, y, fallbackGlyph, opts.color ?? '#e36f7d', opts.stroke ?? '#fff9ec', opts.fontSize ?? 20, life);
    }

    reactToCritter(critter, time = this.time?.now ?? 0) {
      if (!critter) return;
      critter.happyUntil = Math.max(critter.happyUntil ?? 0, time + 2600);
      const kind = critter.spec?.kind;
      const fx = kind === 'cat'
        ? { key: 'heart', glyph: '♥', color: '#e36f7d' }
        : (kind === 'bird'
          ? { key: 'music', glyph: '♪', color: '#5f8699' }
          : { key: 'sparkle', glyph: '✿', color: '#df9a57' });
      const sy = (critter.sprite?.y ?? critter.y) - 14;
      this.spawnFloatingEffect(critter.x, sy, fx.key, fx.glyph, { targetPx: 18, life: 1.4, color: fx.color });
    }

    spawnCozyHeart(x, y) {
      const isHeart = Math.random() < 0.72;
      this.spawnFloatingEffect(x, y, isHeart ? 'heart' : 'sparkle', isHeart ? '♥' : '✿', {
        targetPx: 22,
        life: 1.7,
        color: isHeart ? '#e36f7d' : '#e6a84c'
      });
    }

    updateCozyHearts(dt, zoom) {
      // Check if we are currently co-sitting with a remote friend OR companion
      if (this.seat && this.seat.progress >= 0.85 && this.seat.phase !== 'rise') {
        const baseItem = this.seat.item.baseItem ?? this.seat.item;
        const ownSeat = this.seat.item.seat ?? [this.position.x, this.position.y];
        let partnerPos = null;
        let friendKey = null;
        let friendName = null;
        const occupied = this.occupiedSeatPeers(baseItem);
        for (const peer of occupied.values()) {
          if (peer.data.seatPose) {
            partnerPos = [peer.data.seatPose.x, peer.data.seatPose.y];
            friendKey = baseItem.name + ':' + peer.data.id;
            friendName = peer.data.name || bearById.get(peer.data.bear)?.name || '朋友';
            break;
          }
        }
        if (!partnerPos && this.companion && this.companion.progress >= 0.85) {
          partnerPos = this.companion.slot.seat;
        }
        if (!partnerPos) {
          const resPartner = [...this.occupiedSeatResidents(baseItem).values()].find(w => (w.seatState?.progress ?? 0) >= 0.85);
          if (resPartner?.seatState?.slot?.seat) partnerPos = resPartner.seatState.slot.seat;
        }
        if (friendKey && friendKey !== this._coSitNotifiedKey) {
          this._coSitNotifiedKey = friendKey;
          sound.play('collect');
          this.ui.notify('和 ' + friendName + ' 並肩坐在一起 ✿');
        }
        if (partnerPos) {
          this.heartTimer += dt;
          if (this.heartTimer >= 1.35) {
            this.heartTimer = 0;
            const midX = (ownSeat[0] + partnerPos[0]) / 2 + (Math.random() - 0.5) * 8;
            const midY = Math.min(ownSeat[1], partnerPos[1]) * this.floorScale - 24 / zoom;
            this.spawnCozyHeart(midX, midY);
          }
        }
      } else {
        this._coSitNotifiedKey = null;
      }
      const scale = 0.55 / zoom;
      for (let i = this.cozyHearts.length - 1; i >= 0; i--) {
        const h = this.cozyHearts[i];
        h.age += dt;
        if (h.age >= h.life) {
          h.obj.destroy();
          this.cozyHearts.splice(i, 1);
          continue;
        }
        const t = h.age / h.life;
        h.y -= (24 / zoom) * dt;
        const sway = Math.sin(h.age * 4.5 + h.phase) * (5 / zoom);
        const pulseScale = 0.85 + 0.25 * Math.sin(t * Math.PI);
        const baseScale = h.isSprite
          ? (h.targetPx ?? 24) / (Math.max(1, h.obj.height) * zoom)
          : scale;
        h.obj.setPosition(h.baseX + sway, h.y)
          .setScale(baseScale * pulseScale)
          .setAlpha(t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.35) / 0.65));
      }
    }

    approachSeat(item) {
      if (!this.canApproach(item.point)) return this.ui.notify('請從座位前方靠近。');
      this.completeDailyGoal('sit');
      this.velocity.x = this.velocity.y = 0;
      this.seat = {item,phase:'approach',progress:0,publishedSeated:false};
      this.drawRoomPins();
      this.ui.close();
    }

    leaveSeat() {
      this.clearCompanion();
      this._coSitNotifiedKey = null;
      if (!this.seat) return;
      if (!this.seat.progress) {
        this.seat = null;
        this.drawRoomPins();
      } else this.seat.phase = 'rise';
      this.ui.close();
      this.publishMp(true);
    }

    updateSeat(dt) {
      const seat = this.seat;
      if (seat.phase === 'approach') {
        const {travel,arrived} = this.advanceToRestPoint(seat.item.point,dt);
        if (arrived) {
          seat.phase = 'turn';
          seat.turnTime = .14;
        }
        return travel;
      }
      if (seat.phase === 'turn') {
        seat.turnTime -= dt;
        if (seat.turnTime > 0) {
          if (seat.turnTime < .08 && this.facing === 'up') this.facing = seat.item.seatFacing ?? 'right';
          return 0;
        }
        seat.phase = 'lower';
        this.facing = this.seatIllustration(seat.item) ? 'down' : seat.item.seatFacing ?? 'down';
        const {item} = seat;
        const baseItem = item.baseItem ?? item;
        const slots = this.seatSlots(baseItem);
        const occupied = this.occupiedSeatPeers(baseItem);
        const resOccupied = this.occupiedSeatResidents(baseItem);
        const hasEmptyNeighbor = slots.length > 1 && (occupied.size + resOccupied.size) < slots.length - 1;
        const friend = [...occupied.values()][0];
        const resFriend = !friend ? [...resOccupied.values()][0] : null;
        const friendName = friend
          ? (friend.data.name || bearById.get(friend.data.bear)?.name || '朋友')
          : (resFriend ? resFriend.data.name : null);
        const text = friendName
          ? item.text + '（正和 ' + friendName + ' 並肩坐在一起 ✿）'
          : item.text;
        const extra = hasEmptyNeighbor ? {label:'邀小熊陪坐',handler:() => this.inviteCompanion()} : null;
        this.ui.show(this.current.area ?? '島嶼生活',item.name,text,'站起來',() => this.leaveSeat(),null,extra);
        this.save();
        return 0;
      }
      const rising = seat.phase === 'rise';
      seat.progress = Phaser.Math.Clamp(seat.progress + (rising ? -dt/.52 : dt/.64),0,1);
      if (!rising && seat.progress >= 0.3 && !seat.publishedSeated) {
        seat.publishedSeated = true;
        this.publishMp(true);
      }
      if (rising && seat.progress === 0) {
        this.seat = null;
        this.drawRoomPins();
        this.publishMp(true);
      }
      return 0;
    }

    advanceToRestPoint([x,y],dt) {
      const dx = x-this.position.x;
      const dy = y-this.position.y;
      const remaining = Math.hypot(dx,dy*this.floorScale);
      const travel = Math.min(remaining,82*dt);
      const arrived = remaining <= travel;
      if (arrived) this.position = {x,y};
      else {
        this.position.x += dx*travel/remaining;
        this.position.y += dy*travel/remaining;
      }
      return {travel,arrived};
    }

    updateSleep(dt) {
      const sleep = this.sleep;
      if (sleep.phase === 'approach') {
        const {travel,arrived} = this.advanceToRestPoint(sleep.item.point,dt);
        if (arrived) {
          sleep.phase = 'rest';
          sleep.elapsed = 0;
          sleep.zzzTimer = 0;
          this.facing = 'up';
        }
        return travel;
      }
      sleep.elapsed += dt;
      if (sleep.phase === 'rest' && sleep.elapsed >= 0.65) {
        sleep.phase = 'sleeping';
        this.publishMp(true);
        if (this.soundUnlocked && state.music !== 'off' && state.music !== 'lullaby') {
          sleep.prevMusic = state.music;
          void sound(state.sound, state.weather, true, 'lullaby');
        }
        this.showSleepPrompt();
      }
      if (sleep.phase === 'sleeping') {
        sleep.zzzTimer = (sleep.zzzTimer ?? 0) + dt;
        if (sleep.zzzTimer >= 1.35) {
          sleep.zzzTimer = 0;
          const [px, py] = sleep.item.bed?.pillow ?? [this.position.x, this.position.y - 24];
          this.spawnFloatingGlyph(px + (Math.random() - 0.5) * 8, py * this.floorScale - 16, Math.random() < 0.55 ? 'Z' : 'z', '#fff8e2', '#30493e', 17, 1.9);
        }
      }
      if (sleep.phase === 'dawn') {
        sleep.dawnElapsed = (sleep.dawnElapsed ?? 0) + dt;
        if (sleep.dawnElapsed >= 0.45) this.wakeAtDawn(true);
      }
      return 0;
    }

    renderSleep() {
      const sleep = this.sleep;
      if (!sleep || sleep.phase === 'approach') return;
      const tucked = Phaser.Math.SmoothStep(sleep.elapsed,0,.55);
      this.player.setAlpha(1-tucked);
      this.shadow.setAlpha((1-tucked)*(this.weatherShadowFactor ?? 1));
      for (const sp of Object.values(this.accessories ?? {})) if (sp?.visible) sp.setAlpha(1 - tucked);
      if (sleep.usesOverlay) {
        this.sleepOverlay.setVisible(true).setAlpha(tucked);
        this.sleepingPlayer.setVisible(false);
        this.sleepShadow.setVisible(false);
        this.sleepPillowShadow.setVisible(false);
        this.sleepCover.setVisible(false);
        return;
      }
      this.sleepOverlay.setVisible(false);
      this.sleepingPlayer.setVisible(true).setAlpha(tucked)
        .setDisplaySize(sleep.width,sleep.height*(1+.008*Math.sin(sleep.elapsed*3.8)));
      this.sleepShadow.setVisible(!sleep.usesRoomCover).setAlpha(tucked);
      this.sleepPillowShadow.setVisible(Boolean(sleep.usesRoomCover)).setAlpha(tucked*.94);
      this.sleepCover.setVisible(Boolean(sleep.usesRoomCover)).setAlpha(tucked);
    }

    seatIllustration(item) {
      const image = this.profile.seatIllustrations?.[item.seatView];
      return image && this.textures.exists(image) ? this.textures.get(image).getSourceImage() : null;
    }

    inspect(x,y) {
      if (this.ui.paused || this.sleep) return;
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const hit = ([px,py],radius) => distance(x,y,[px,py*this.floorScale]) < (coarse ? radius * 1.35 : radius);
      const residentPoseHit = this.walkers.find(walker => {
        if (walker.seatState && walker.seatedSprite?.visible) {
          const sp = walker.seatedSprite;
          const visibleHeight = Math.max(18, sp.displayHeight * (walker.profile.bodyHeight ?? walker.profile.frameHeight) / walker.profile.frameHeight);
          return Math.abs(x - sp.x) <= Math.max(13, sp.displayWidth * (coarse ? .46 : .33))
            && y >= sp.y - visibleHeight * 0.7 && y <= sp.y + visibleHeight * 0.35;
        }
        if (walker.sleepState && walker.sleepSprite?.visible && walker.sleepState.item?.bed) {
          const [px, py] = walker.sleepState.item.bed.pillow ?? [walker.pos.x, walker.pos.y - 35];
          const headOnLeft = walker.sleepState.item.bed.headSide === 'left';
          const bedWidth = walker.sleepState.item.bed.width ?? 140;
          const earlierIdx = this.walkers.findIndex(w =>
            w !== walker && w.sleepState && w.sleepState.phase !== 'approach' && w.sleepState.item === walker.sleepState.item
          );
          const shifted = (earlierIdx !== -1 && earlierIdx < this.walkers.indexOf(walker)) || this.sleep || this.remoteSleepOverlay?.visible;
          const shiftX = shifted ? (headOnLeft ? 1 : -1) * bedWidth * 0.28 : 0;
          return Math.hypot(x - (px + shiftX), y - py * this.floorScale) <= (coarse ? 30 : 22);
        }
        return false;
      });
      if (residentPoseHit) {
        this.walkTarget = null;
        return this.talk(residentPoseHit);
      }
      const item = this.interactions.find(p => hit(p.point,11) || (p.seat && hit(p.seat,16))
        || (p.seats && p.seats.some(s => hit(s.point,14) || hit(s.seat,18)))
        || (p.bed && hit([p.bed.anchor[0]+(p.bed.headSide === 'left' ? 1 : -1)*p.bed.width/2,
          p.bed.anchor[1]-8],p.bed.width*.46)));
      if (item) {
        this.walkTarget = null;
        const leaving = this.seat?.progress ? '站起來' : '取消';
        this.ui.show(this.current.area ?? '島嶼生活',item.name,item.text ?? '從這裡回到剛才的入口。',
          this.seat ? leaving : this.seatPromptLabel(item),() => this.use(item));
        return;
      }
      const resident = this.walkers.find(({sprite,profile}) => {
        if (!sprite.visible) return false;
        const visibleHeight = Math.max(18, sprite.displayHeight * (profile.bodyHeight ?? profile.frameHeight) / profile.frameHeight);
        return Math.abs(x-sprite.x) <= Math.max(13, sprite.displayWidth*(coarse ? .46 : .33)) && y >= sprite.y-visibleHeight && y <= sprite.y+5;
      });
      if (resident) {
        this.walkTarget = null;
        return this.talk(resident);
      }
      if (this.current === map) {
        const nearby = locations.find(p => distance(x,y,p.pin) < 12);
        if (nearby) {
          this.walkTarget = null;
          return this.selectPlace(nearby);
        }
        const tappedCritter = hitTestCritter(this.critters, x, y, coarse ? 18 : 13);
        if (tappedCritter) {
          this.reactToCritter(tappedCritter, this.time?.now ?? 0);
          return;
        }
        const place = locations.find(({hit:[l,t,r,b]}) => x >= l && x <= r && y >= t && y <= b);
        if (place) {
          this.walkTarget = null;
          return this.selectPlace(place);
        }
      }
      if (this.ui.detailsOpen) {
        this.ui.close();
        return;
      }
      const floorY = y / this.floorScale;
      if (walkable(this.current, x, floorY)) {
        if (this.seat && this.seat.phase !== 'rise') this.leaveSeat();
        this.setWalkRoute(x, floorY);
        return;
      }
      this.ui.close();
    }

    buildGiftExtra(resident) {
      const bagTreats = (state.bag ?? []).map(treatById).filter(Boolean);
      if (!bagTreats.length || (state.giftedToday ?? []).includes(resident.data.id)) return null;
      const wish = dailyWishForBear(resident.data.id, state.day ?? 1);
      const pick = bagTreats.find(t => t.id === wish?.id) ?? bagTreats[0];
      return {
        label: '送出 ' + pick.icon + ' ' + pick.name,
        handler: () => this.giftBear(resident, pick)
      };
    }

    buildSupportExtra(resident, title, displayName, onClose = null) {
      if (!canSupportCandidate(resident?.data?.id, state, { campaign })) return null;
      return {
        secondaryLabel: CANDIDATE_SUPPORT_LABEL,
        secondaryHandler: () => this.supportCandidate(resident, title, displayName, onClose)
      };
    }

    supportCandidate(resident, title, displayName, onClose = null) {
      const { data, sprite } = resident;
      const outcome = expressCandidateSupport(state, data.id, { campaign });
      if (!outcome.supported || !outcome.line) {
        this.ui.close();
        return;
      }
      sound.play('collect');
      if (sprite) {
        this.spawnFloatingGlyph(sprite.x - 8, sprite.y - 26, '💐', '#243a33', '#fff9ec', 20);
        this.spawnFloatingEffect(sprite.x + 8, sprite.y - 30, 'heart', '♥', { targetPx: 22, color: '#e36f7d' });
      }
      this.save();
      this.ui.show(
        title,
        displayName,
        [outcome.line],
        null,
        null,
        () => {
          if (this.talkingResident === resident) this.talkingResident = null;
          onClose?.();
        },
        { art: { kind: 'portrait', bearId: data.id, image: bearById.get(data.id)?.portrait ?? data.portrait, alt: displayName } }
      );
    }

    acceptNicknameChoice(resident, proposal, displayName) {
      const outcome = acceptNicknameProposal(state, resident.data.id, proposal.nickname);
      if (!outcome.accepted) return;
      sound.play('finish');
      const { sprite } = resident;
      if (sprite) {
        this.spawnFloatingGlyph(sprite.x - 8, sprite.y - 26, '💬', '#243a33', '#fff9ec', 20);
        this.spawnFloatingEffect(sprite.x + 8, sprite.y - 30, 'heart', '♥', { targetPx: 22, color: '#e36f7d' });
      }
      this.save();
      this.ui.show('♥ 專屬暱稱', displayName, [outcome.reaction], null, null, () => {
        if (this.talkingResident === resident) this.talkingResident = null;
      }, { art: { kind: 'portrait', bearId: resident.data.id, image: bearById.get(resident.data.id)?.portrait ?? resident.data.portrait, alt: displayName } });
    }

    declineNicknameChoice(resident, title, displayName) {
      const outcome = declineNicknameProposal(state, resident.data.id);
      if (!outcome.declined) return;
      sound.play('page');
      this.save();
      this.ui.show(title, displayName, [outcome.reaction], null, null, () => {
        if (this.talkingResident === resident) this.talkingResident = null;
      }, { art: { kind: 'portrait', bearId: resident.data.id, image: bearById.get(resident.data.id)?.portrait ?? resident.data.portrait, alt: displayName } });
    }

    buildReplyChoices(resident, { title, displayName, strollLabel = null, strollHandler = null, giftExtra = null, supportExtra = null, portraitArt = null, onClose = null }) {
      const choiceSet = pickPlayerDialogueChoices(resident.data.id, state, { room: this.current?.id });
      if (!choiceSet?.choices?.length) return [];
      return choiceSet.choices.map(ch => ({
        label: ch.label,
        handler: () => {
          sound.play('page');
          this.ui.show(
            title,
            displayName,
            [ch.reply],
            strollLabel,
            strollHandler,
            onClose,
            { ...(giftExtra ?? {}), ...(supportExtra ?? {}), art: portraitArt }
          );
        }
      }));
    }

    talk(resident) {
      const {data,sprite,profile,indoorVisit} = resident;
      const resPt = this.walkerTalkPoint(resident);
      const isMayor = data.id === currentMayorId(state);
      const title = isMayor
        ? (state.election ? '第 ' + state.election.term + ' 屆小熊島長' : '第一屆小熊島市長')
        : '島上小熊';
      const displayName = isMayor ? data.name + '市長' : data.name;
      const speak = () => {
        if (distance(this.position.x,this.position.y,resPt) > 48) {
          this.ui.notify('走近一點，就能和 ' + displayName + ' 說話。');
          return;
        }
        this.talkingResident = resident;
        this.cancelResidentEncounter(resident);
        this.cancelCompanionStroll(resident, true);
        if (this.residentApproach?.walker === resident) this.cancelResidentApproach(false);
        if (!indoorVisit?.seated && !resident.seatState && !resident.sleepState && sprite.setFrame) {
          const face = faceAlong(this.position.x - sprite.x,this.position.y * this.floorScale - sprite.y,'down');
          sprite.setFrame(profile.idle[face]);
        }
        recordResidentInteraction(state, data.id);
        const lines = residentDialogue(data, state, { room: this.current?.id });
        markMorningDreamTalked(data.id, state);
        if (pickOutfitCommentLine(data.id, state, { room: this.current?.id })) {
          markOutfitCommented(data.id, state);
        }
        this.save();
        const todayEv = dailyEventForDay(state.day ?? 1, state);
        const canStroll = todayEv.id === 'stroll-invite' && !todayEv.resolved && todayEv.hostId === data.id;
        const portraitArt = { kind: 'portrait', bearId: data.id, image: bearById.get(data.id)?.portrait ?? data.portrait, alt: displayName };
        const nicknameProposal = canStroll ? null : evaluateNicknameProposal(data.id, state);
        if (nicknameProposal) {
          const proposalLines = [...lines, nicknameProposal.line];
          this.ui.show(
            title,
            displayName,
            proposalLines,
            nicknameProposal.acceptLabel,
            () => this.acceptNicknameChoice(resident, nicknameProposal, displayName),
            () => {
              if (this.talkingResident === resident) this.talkingResident = null;
            },
            {
              label: nicknameProposal.declineLabel,
              handler: () => this.declineNicknameChoice(resident, title, displayName),
              art: portraitArt
            }
          );
          return;
        }
        const giftExtra = this.buildGiftExtra(resident);
        const supportExtra = this.buildSupportExtra(resident, title, displayName);
        const isCurrentCompanion = this.playerStroll?.bearId === data.id;
        const strollInviteCheck = canInviteResidentStroll(data.id, state, {
          room: this.current?.id,
          activePlayerStroll: this.playerStroll,
          isSeated: Boolean(indoorVisit?.seated || resident.seatState),
          isSleeping: Boolean(resident.sleepState),
          isTransitioning: Boolean(resident.enteringRoom || resident.leaving)
        });
        const closeTalk = () => {
          if (this.talkingResident === resident) this.talkingResident = null;
        };
        const strollLabel = canStroll
          ? '🐾 答應一起散步'
          : (isCurrentCompanion
            ? '🐾 結束結伴散步'
            : (strollInviteCheck.ok ? '🐾 邀請一起去附近散步' : null));
        const strollHandler = canStroll
          ? () => this.acceptDailyStroll(resident, todayEv)
          : (isCurrentCompanion
            ? () => {
              this.endPlayerStroll('manual', true);
              this.ui.close();
            }
            : (strollInviteCheck.ok
              ? () => {
                sound.play('page');
                this.openPlayerStrollPrompt(resident, title, displayName, portraitArt, closeTalk);
              }
              : null));
        const choices = this.buildReplyChoices(resident, {
          title,
          displayName,
          strollLabel,
          strollHandler,
          giftExtra,
          supportExtra,
          portraitArt,
          onClose: closeTalk
        });
        this.ui.show(title,displayName,lines,strollLabel,strollHandler,closeTalk,{ ...(giftExtra ?? {}), ...(supportExtra ?? {}), choices, art: portraitArt });
      };
      if (distance(this.position.x,this.position.y,resPt) > 48) {
        this.ui.show(title,displayName,residentPersonalitySummary(data),'打招呼',speak,null,{ art: { kind: 'portrait', bearId: data.id, image: bearById.get(data.id)?.portrait ?? data.portrait, alt: displayName } });
      } else speak();
    }

    nearbyEntrance(x,y) {
      if (this.current !== map) return null;
      let entrance = null;
      let closest = 35;
      for (const item of outdoorItems) {
        if (item.kind === 'rest') closest = Math.min(closest,distance(x,y,item.point));
      }
      for (const room of rooms) {
        if (!room.outdoor) continue;
        const range = distance(x,y,room.outdoor);
        if (range >= closest) continue;
        closest = range;
        entrance = room;
      }
      return entrance;
    }

    nearbyInteraction(x,y) {
      const d = point => distance(x,y,point);
      const di = it => this.itemDistance(x,y,it);
      const item = this.interactions.reduce((best,next) => di(next) < (best ? di(best) : 34) ? next : best,null);
      let resident = null;
      let closest = item ? Math.min(29,di(item)) : 29;
      for (const walker of this.walkers) {
        if (!this.isWalkerVisible(walker)) continue;
        const range = d(this.walkerTalkPoint(walker));
        if ((walker.indoorVisit?.seated || walker.seatState?.phase === 'seated') && range <= 36) {
          resident = walker;
          break;
        }
        if (walker.sleepState?.phase === 'sleeping' && item?.kind === 'sleep') continue;
        if (range >= closest) continue;
        closest = range;
        resident = walker;
      }
      return {item,resident};
    }

    interact() {
      if (this.ui.paused) return;
      if (this.fishing) {
        this.reelFishing();
        return;
      }
      if (this.trackRace) {
        if (this.trackRace.phase === 'racing') this.triggerTrackDash();
        return;
      }
      if (this.sleep) {
        if (this.sleep.phase === 'sleeping') this.showSleepPrompt();
        return;
      }
      if (this.seat) return this.leaveSeat();
      const {x,y} = this.position;
      const room = this.nearbyEntrance(x,y);
      if (room) return this.enter(room);
      const {item,resident} = this.nearbyInteraction(x,y);
      if (resident) return this.talk(resident);
      if (item) return this.use(item);
      if (!this.ui.perform()) this.ui.notify('走近門口、家具或小熊即可互動。');
    }

    beginMayorPetitionLeave(petition = this.mayorPetition) {
      if (!petition || petition.phase === 'leave') return;
      const visitor = petition.visitor;
      const mayorWalker = this.walkers?.find(w => w.data.id === petition.mayorId);
      visitor?.bubble?.setVisible(false);
      mayorWalker?.bubble?.setVisible(false);
      if (!visitor || !this.current || this.current.id !== 'hall-3f') {
        if (visitor) visitor.mayorPetition = null;
        if (this.mayorPetition === petition) this.mayorPetition = null;
        return;
      }
      petition.phase = 'leave';
      const exitPt = walkable(this.current, ...petition.exitPoint)
        ? petition.exitPoint
        : (this.current.exit ?? this.current.spawn);
      visitor.patrol = null;
      visitor.leaving = true;
      const planned = planWalkerRoute(visitor, this.current, exitPt, { floorScale: this.floorScale });
      if (planned.arrived || !visitor.route?.length) {
        this.hideWalkerVisuals(visitor);
        visitor.mayorPetition = null;
        visitor.indoorVisit = null;
        if (this.mayorPetition === petition) this.mayorPetition = null;
      }
    }

    cancelMayorPetition(walkOut = false) {
      const petition = this.mayorPetition;
      if (!petition) return;
      if (walkOut && this.current?.id === 'hall-3f' && this.isWalkerVisible(petition.visitor)) {
        this.beginMayorPetitionLeave(petition);
        return;
      }
      const mayorWalker = this.walkers?.find(w => w.data.id === petition.mayorId);
      mayorWalker?.bubble?.setVisible(false);
      if (petition.visitor) {
        this.hideWalkerVisuals(petition.visitor);
        petition.visitor.mayorPetition = null;
        petition.visitor.indoorVisit = null;
      }
      this.mayorPetition = null;
    }

    updateMayorPetition(time, dt) {
      if (!this.current || this.current.id !== 'hall-3f') {
        if (this.mayorPetition) this.cancelMayorPetition(false);
        return;
      }
      const busyModal = Boolean(this.ui?.paused || this.ui?.detailsOpen || this.talkingResident);
      if (this.mayorPetition) {
        const p = this.mayorPetition;
        const visitor = p.visitor;
        const mayorWalker = this.walkers?.find(w => w.data.id === p.mayorId) ?? null;
        const invalidVisitor = !visitor
          || !this.walkers?.includes(visitor)
          || visitor.data.id === state.player
          || visitor.data.id === this.companion?.bear?.id;
        if (invalidVisitor) {
          this.cancelMayorPetition(false);
          return;
        }
        if (p.phase !== 'leave' && !isMayorOfficeHours(state)) {
          this.beginMayorPetitionLeave(p);
          return;
        }
        if (p.phase === 'leave') {
          visitor.bubble?.setVisible(false);
          mayorWalker?.bubble?.setVisible(false);
          if (!visitor.leaving && !this.isWalkerVisible(visitor)) {
            visitor.mayorPetition = null;
            visitor.indoorVisit = null;
            this.mayorPetition = null;
          }
          return;
        }
        if (busyModal) {
          visitor.bubble?.setVisible(false);
          mayorWalker?.bubble?.setVisible(false);
        }
        if (p.phase === 'approach') {
          const distToStand = Math.hypot(
            p.standPoint[0] - visitor.pos.x,
            (p.standPoint[1] - visitor.pos.y) * this.floorScale
          );
          const arrived = distToStand < 8 || (!visitor.route?.length && (visitor.stall ?? 0) > 0.35);
          if (arrived && !busyModal) {
            clearWalkerRoute(visitor);
            visitor.vel.x = 0;
            visitor.vel.y = 0;
            visitor.walkDistance = 0;
            visitor.stall = 0;
            visitor.facing = 'up';
            p.phase = 'dialogue';
            p.turnIndex = 0;
            p.elapsed = 0;
            const lines = p.lines.filter(l => l.role !== 'mayor' || Boolean(mayorWalker));
            p.effectiveLines = lines.length ? lines : p.lines.filter(l => l.role === 'visitor');
            const first = p.effectiveLines[0];
            if (first) {
              const speaker = first.speaker === p.mayorId ? mayorWalker : visitor;
              if (speaker) this.positionWalkerBubble(speaker, first.text);
            }
          }
          return;
        }
        if (p.phase === 'dialogue') {
          visitor.facing = 'up';
          if (busyModal || dt <= 0) return;
          p.elapsed += dt;
          if (p.elapsed >= p.turnSeconds) {
            p.elapsed = 0;
            p.turnIndex += 1;
            if (p.turnIndex >= p.effectiveLines.length) {
              this.beginMayorPetitionLeave(p);
              return;
            }
          }
          const activeLine = p.effectiveLines[p.turnIndex];
          if (activeLine) {
            if (activeLine.speaker === p.mayorId && mayorWalker) {
              visitor.bubble?.setVisible(false);
              this.positionWalkerBubble(mayorWalker, activeLine.text);
            } else {
              mayorWalker?.bubble?.setVisible(false);
              this.positionWalkerBubble(visitor, activeLine.text);
            }
          }
          return;
        }
        return;
      }

      if (dt <= 0 || busyModal || this.sleep || this.mayorInauguration) return;
      const match = evaluateMayorPetition(state, {
        currentRoom: this.current.id,
        talkingBearId: this.talkingResident?.data?.id ?? null,
        isPaused: Boolean(this.ui?.paused),
        detailsOpen: Boolean(this.ui?.detailsOpen),
        isSleeping: Boolean(this.sleep),
        lastPetition: this.mayorPetitionCooldown
      });
      if (!match) return;

      const blockedByControl = match.visitorId === state.player
        || match.visitorId === this.companion?.bear?.id
        || (this.remotePeers && [...this.remotePeers.values()].some(
          peer => peer.data.room === 'hall-3f' && peer.data.bear === match.visitorId
        ));
      if (blockedByControl) {
        this.mayorPetitionCooldown = {
          day: match.day,
          slotIndex: match.slotIndex,
          slotKey: match.slotKey,
          minutes: match.minutes
        };
        return;
      }

      const residentData = residents.find(r => r.id === match.visitorId);
      if (!residentData) return;

      const entryPt = walkable(this.current, ...match.entryPoint)
        ? match.entryPoint
        : (this.current.exit ?? this.current.spawn);
      const standPt = walkable(this.current, ...match.standPoint)
        ? match.standPoint
        : this.current.spawn;
      const visit = {
        room: 'hall-3f',
        point: [...standPt],
        facing: 'up',
        idleType: 'walk'
      };
      let visitor = this.walkers?.find(w => w.data.id === match.visitorId) ?? null;
      if (!visitor) {
        visitor = this.spawnRoomWalker(residentData, visit, true, 'mayor-petition');
        if (!this.walkers) this.walkers = [];
        this.walkers.push(visitor);
      }
      visitor.pos.x = entryPt[0];
      visitor.pos.y = entryPt[1];
      visitor.vel.x = 0;
      visitor.vel.y = 0;
      visitor.walkDistance = 0;
      visitor.stall = 0;
      visitor.leaving = false;
      visitor.enteringRoom = null;
      visitor.patrol = null;
      visitor.seatState = null;
      visitor.sleepState = null;
      visitor.indoorVisit = visit;
      visitor.slotKey = 'mayor-petition';
      visitor.facing = faceAlong(standPt[0] - entryPt[0], (standPt[1] - entryPt[1]) * this.floorScale, 'left');
      visitor.sprite.setPosition(entryPt[0], entryPt[1] * this.floorScale).setDepth(entryPt[1]).setAlpha(1).setVisible(true);
      visitor.shadow?.setPosition(entryPt[0], entryPt[1] * this.floorScale).setDepth(entryPt[1] - 0.1).setAlpha(1).setVisible(true);
      planWalkerRoute(visitor, this.current, standPt, { floorScale: this.floorScale });

      this.mayorPetitionCooldown = {
        day: match.day,
        slotIndex: match.slotIndex,
        slotKey: match.slotKey,
        minutes: match.minutes
      };
      const petition = {
        ...match,
        standPoint: [...standPt],
        entryPoint: [...entryPt],
        visitor,
        phase: 'approach',
        turnIndex: 0,
        elapsed: 0,
        turnSeconds: match.turnDurationSeconds,
        effectiveLines: match.lines
      };
      visitor.mayorPetition = petition;
      this.mayorPetition = petition;
    }

    beginMayorInaugurationLeave(inaug = this.mayorInauguration) {
      if (!inaug || inaug.phase === 'leave') return;
      const visitor = inaug.visitor;
      const mayorWalker = this.walkers?.find(w => w.data.id === inaug.mayorId);
      visitor?.bubble?.setVisible(false);
      mayorWalker?.bubble?.setVisible(false);
      if (!visitor || !this.current || this.current.id !== 'hall-3f') {
        if (visitor) visitor.mayorInauguration = null;
        if (this.mayorInauguration === inaug) this.mayorInauguration = null;
        return;
      }
      inaug.phase = 'leave';
      const exitPt = walkable(this.current, ...inaug.exitPoint)
        ? inaug.exitPoint
        : (this.current.exit ?? this.current.spawn);
      visitor.patrol = null;
      visitor.leaving = true;
      const planned = planWalkerRoute(visitor, this.current, exitPt, { floorScale: this.floorScale });
      if (planned.arrived || !visitor.route?.length) {
        this.hideWalkerVisuals(visitor);
        visitor.mayorInauguration = null;
        visitor.indoorVisit = null;
        if (this.mayorInauguration === inaug) this.mayorInauguration = null;
      }
    }

    cancelMayorInauguration(walkOut = false) {
      const inaug = this.mayorInauguration;
      if (!inaug) return;
      if (walkOut && inaug.visitor && this.current?.id === 'hall-3f' && this.isWalkerVisible(inaug.visitor)) {
        this.beginMayorInaugurationLeave(inaug);
        return;
      }
      const mayorWalker = this.walkers?.find(w => w.data.id === inaug.mayorId);
      mayorWalker?.bubble?.setVisible(false);
      if (inaug.visitor) {
        this.hideWalkerVisuals(inaug.visitor);
        inaug.visitor.mayorInauguration = null;
        inaug.visitor.indoorVisit = null;
      }
      this.mayorInauguration = null;
    }

    updateMayorInauguration(time, dt) {
      if (!this.current || this.current.id !== 'hall-3f') {
        if (this.mayorInauguration) this.cancelMayorInauguration(false);
        return;
      }
      const busyModal = Boolean(this.ui?.paused || this.ui?.detailsOpen || this.talkingResident || this.isElectionModalOpen());
      if (this.mayorInauguration) {
        const inaug = this.mayorInauguration;
        const visitor = inaug.visitor;
        const mayorWalker = this.walkers?.find(w => w.data.id === inaug.mayorId) ?? null;
        const invalidVisitor = Boolean(
          visitor
          && (
            !this.walkers?.includes(visitor)
            || visitor.data.id === state.player
            || visitor.data.id === this.companion?.bear?.id
          )
        );
        if (invalidVisitor) {
          this.cancelMayorInauguration(false);
          return;
        }
        if (inaug.phase !== 'leave' && !isMayorOfficeHours(state)) {
          this.beginMayorInaugurationLeave(inaug);
          return;
        }
        if (inaug.phase === 'leave') {
          visitor?.bubble?.setVisible(false);
          mayorWalker?.bubble?.setVisible(false);
          if (!visitor || (!visitor.leaving && !this.isWalkerVisible(visitor))) {
            if (visitor) {
              visitor.mayorInauguration = null;
              visitor.indoorVisit = null;
            }
            this.mayorInauguration = null;
          }
          return;
        }
        if (busyModal) {
          visitor?.bubble?.setVisible(false);
          mayorWalker?.bubble?.setVisible(false);
        }
        if (inaug.phase === 'approach') {
          const distToStand = visitor
            ? Math.hypot(inaug.standPoint[0] - visitor.pos.x, (inaug.standPoint[1] - visitor.pos.y) * this.floorScale)
            : 0;
          const arrived = !visitor || distToStand < 8 || (!visitor.route?.length && (visitor.stall ?? 0) > 0.35);
          if (arrived && !busyModal) {
            if (visitor) {
              clearWalkerRoute(visitor);
              visitor.vel.x = 0;
              visitor.vel.y = 0;
              visitor.walkDistance = 0;
              visitor.stall = 0;
              visitor.facing = 'up';
            }
            const effectiveLines = inaug.turns.filter(t => (
              t.speaker === state.player
              || (visitor && t.speaker === visitor.data.id)
              || (mayorWalker && t.speaker === mayorWalker.data.id)
            ));
            if (!effectiveLines.length) {
              this.beginMayorInaugurationLeave(inaug);
              return;
            }
            inaug.effectiveLines = effectiveLines;
            inaug.phase = 'dialogue';
            inaug.turnIndex = 0;
            inaug.elapsed = 0;
            inaug.announcedTurn = -1;
          }
          return;
        }
        if (inaug.phase === 'dialogue') {
          if (visitor) visitor.facing = 'up';
          if (busyModal || dt <= 0) return;
          const turns = inaug.effectiveLines ?? [];
          let activeTurn = turns[inaug.turnIndex];
          if (!activeTurn) {
            this.beginMayorInaugurationLeave(inaug);
            return;
          }
          inaug.elapsed += dt;
          if (inaug.elapsed >= activeTurn.duration) {
            inaug.elapsed = 0;
            inaug.turnIndex += 1;
            activeTurn = turns[inaug.turnIndex];
            if (!activeTurn) {
              this.spawnFloatingEffect(447, 174 * this.floorScale - 24, 'sparkle', '✨', { targetPx: 26, life: 1.8 });
              this.spawnFloatingGlyph(447, 174 * this.floorScale - 36, '📜', '#243a33', '#fff9ec', 18, 1.7);
              sound.play('finish');
              if (inaug.policyEffects?.length) {
                this.ui.notify(
                  '📜 第 ' + inaug.term + ' 屆政見效果已開始生效：'
                  + inaug.policyEffects.map(p => p.icon + ' ' + p.title).join('、'),
                  4200
                );
              }
              this.beginMayorInaugurationLeave(inaug);
              return;
            }
          }
          if (inaug.announcedTurn !== inaug.turnIndex) {
            inaug.announcedTurn = inaug.turnIndex;
            if (activeTurn.role === 'policyStart') {
              this.spawnFloatingGlyph(447, 174 * this.floorScale - 34, '✨', '#243a33', '#fff9ec', 16, 1.5);
            }
            if (activeTurn.speaker === state.player) {
              this.showPlayerBubble(activeTurn.text);
              this.playerBubbleUntil = performance.now() + Math.ceil((activeTurn.duration + 0.5) * 1000);
            }
          }
          if (activeTurn.speaker === state.player) {
            visitor?.bubble?.setVisible(false);
            mayorWalker?.bubble?.setVisible(false);
          } else if (activeTurn.speaker === inaug.mayorId && mayorWalker) {
            visitor?.bubble?.setVisible(false);
            this.positionWalkerBubble(mayorWalker, activeTurn.text);
          } else if (visitor && activeTurn.speaker === visitor.data.id) {
            mayorWalker?.bubble?.setVisible(false);
            this.positionWalkerBubble(visitor, activeTurn.text);
          }
        }
        return;
      }

      if (dt <= 0 || busyModal || this.mayorPetition || this.sleep || this.seat) return;
      const remoteInHall = [];
      if (this.remotePeers) {
        for (const peer of this.remotePeers.values()) {
          if (peer.data.room === 'hall-3f' && peer.data.bear) remoteInHall.push(peer.data.bear);
        }
      }
      const match = evaluateMayorInauguration(state, {
        currentRoom: this.current.id,
        playerBearId: state.player,
        companionBearId: this.companion?.bear?.id ?? null,
        excludeBearIds: remoteInHall,
        talkingBearId: this.talkingResident?.data?.id ?? null,
        isPaused: Boolean(this.ui?.paused),
        detailsOpen: Boolean(this.ui?.detailsOpen),
        isSleeping: Boolean(this.sleep),
        isSeated: Boolean(this.seat),
        isElectionModalOpen: this.isElectionModalOpen(),
        isMayorPetitionActive: Boolean(this.mayorPetition)
      });
      if (!match) return;

      const residentData = match.congratulatorId
        ? residents.find(r => r.id === match.congratulatorId)
        : null;
      const entryPt = walkable(this.current, ...match.entryPoint)
        ? match.entryPoint
        : (this.current.exit ?? this.current.spawn);
      const standPt = walkable(this.current, ...match.standPoint)
        ? match.standPoint
        : this.current.spawn;

      let visitor = null;
      if (residentData) {
        const visit = {
          room: 'hall-3f',
          point: [...standPt],
          facing: 'up',
          idleType: 'walk'
        };
        visitor = this.walkers?.find(w => w.data.id === match.congratulatorId) ?? null;
        if (!visitor) {
          visitor = this.spawnRoomWalker(residentData, visit, true, 'mayor-inauguration');
          if (!this.walkers) this.walkers = [];
          this.walkers.push(visitor);
        }
        visitor.pos.x = entryPt[0];
        visitor.pos.y = entryPt[1];
        visitor.vel.x = 0;
        visitor.vel.y = 0;
        visitor.walkDistance = 0;
        visitor.stall = 0;
        visitor.leaving = false;
        visitor.enteringRoom = null;
        visitor.patrol = null;
        visitor.seatState = null;
        visitor.sleepState = null;
        visitor.indoorVisit = visit;
        visitor.slotKey = 'mayor-inauguration';
        visitor.facing = faceAlong(standPt[0] - entryPt[0], (standPt[1] - entryPt[1]) * this.floorScale, 'left');
        visitor.sprite.setPosition(entryPt[0], entryPt[1] * this.floorScale).setDepth(entryPt[1]).setAlpha(1).setVisible(true);
        visitor.shadow?.setPosition(entryPt[0], entryPt[1] * this.floorScale).setDepth(entryPt[1] - 0.1).setAlpha(1).setVisible(true);
        planWalkerRoute(visitor, this.current, standPt, { floorScale: this.floorScale });
      }

      recordMayorInauguration(state, match);
      this.save();
      sound.play('collect');
      this.ui.notify(
        '🏛️ 第 ' + match.term + ' 屆市長「' + match.mayorName + '」就職第一天！新政見效果已開始生效。',
        3800
      );

      const inaug = {
        ...match,
        standPoint: [...standPt],
        entryPoint: [...entryPt],
        visitor,
        phase: visitor ? 'approach' : 'dialogue',
        turnIndex: 0,
        elapsed: 0,
        announcedTurn: -1,
        effectiveLines: match.turns
      };
      if (visitor) visitor.mayorInauguration = inaug;
      this.mayorInauguration = inaug;
    }

    isElectionModalOpen() {
      return Boolean(document.querySelector('#election-modal')?.open);
    }

    getRemoteIslandBearIds() {
      const ids = new Set();
      if (this.remotePeers) {
        for (const peer of this.remotePeers.values()) {
          if (peer.data.room === 'island' && peer.data.bear) ids.add(peer.data.bear);
        }
      }
      return ids;
    }

    buildPlazaEventContext(remoteOnIsland) {
      const excludeBearIds = [state.player, this.companion?.bear?.id, ...remoteOnIsland].filter(Boolean);
      return {
        currentRoom: 'island',
        playerPos: [this.position.x, this.position.y],
        playerBearId: state.player,
        companionBearId: this.companion?.bear?.id ?? null,
        excludeBearIds,
        talkingBearId: this.talkingResident?.data?.id ?? null,
        isPaused: Boolean(this.ui?.paused),
        detailsOpen: Boolean(this.ui?.detailsOpen),
        isSleeping: Boolean(this.sleep),
        isFishing: Boolean(this.fishing),
        isSeated: Boolean(this.seat),
        isRacing: Boolean(this.trackRace),
        isMiniGame: Boolean(this.ovenGame),
        isRallyActive: Boolean(this.policyRally),
        isElectionModalOpen: this.isElectionModalOpen()
      };
    }

    endPlazaEvent(stateProp, walkerProp, restoreSchedule = true) {
      const ev = this[stateProp];
      if (!ev) return;
      for (const part of ev.participants ?? []) {
        const w = part.walker;
        if (!w) continue;
        w.bubble?.setVisible(false);
        if (w[walkerProp] === ev) w[walkerProp] = null;
        w.slotKey = '';
      }
      this[stateProp] = null;
      if (restoreSchedule && this.current === map) {
        this.syncResidentVisibility(true);
      }
    }

    startPlazaEvent(script, { stateProp, walkerProp, slotKey }) {
      if (!script || this.current !== map || this[stateProp]) return null;
      const remoteOnIsland = this.getRemoteIslandBearIds();
      const exclude = new Set([state.player, this.companion?.bear?.id, ...remoteOnIsland].filter(Boolean));
      const allSlots = [
        ...(script.stageSlots ?? []).map(s => ({ ...s, role: 'stage' })),
        ...(script.audienceSlots ?? []).map(s => ({ ...s, role: 'audience' }))
      ];
      const ev = {
        ...script,
        phase: 'gather',
        gatherElapsed: 0,
        turnIndex: 0,
        elapsed: 0,
        announcedTurn: -1,
        participants: []
      };

      const entryPt = walkable(map, ...script.entryPoint) ? script.entryPoint : map.spawn;
      for (const slot of allSlots) {
        if (exclude.has(slot.bearId)) continue;
        const walker = this.walkers?.find(w => w.data.id === slot.bearId) ?? null;
        if (!walker) continue;
        const targetPt = walkable(map, ...slot.point) ? slot.point : map.spawn;
        this.cancelResidentEncounter(walker);
        this.cancelCompanionStroll(walker, false);
        if (this.residentApproach?.walker === walker) this.cancelResidentApproach(false);
        if (!this.isWalkerVisible(walker)) {
          const spawnPt = slot.role === 'stage' ? entryPt : targetPt;
          walker.pos.x = spawnPt[0];
          walker.pos.y = spawnPt[1];
          walker.sprite.setPosition(spawnPt[0], spawnPt[1]).setDepth(spawnPt[1]).setAlpha(1).setVisible(true);
          walker.shadow?.setPosition(spawnPt[0], spawnPt[1]).setDepth(spawnPt[1] - 0.1).setAlpha(1).setVisible(true);
        }
        walker.enteringRoom = null;
        walker.leaving = false;
        walker.patrol = null;
        walker.vel.x = 0;
        walker.vel.y = 0;
        walker.walkDistance = 0;
        walker.stall = 0;
        walker.slotKey = slotKey;
        walker[walkerProp] = ev;
        planWalkerRoute(walker, map, targetPt, { floorScale: this.floorScale });
        ev.participants.push({
          walker,
          targetPoint: [...targetPt],
          facing: slot.facing,
          role: slot.role
        });
      }

      if (!ev.participants.length) return null;
      this[stateProp] = ev;
      return ev;
    }

    stepPlazaEvent(ev, { dt, busyModal, remoteOnIsland, stateProp, walkerProp, isValid, onTurnStart, onComplete }) {
      if (!isValid(ev)) {
        this.endPlazaEvent(stateProp, walkerProp, true);
        return;
      }
      for (let i = ev.participants.length - 1; i >= 0; i--) {
        const w = ev.participants[i].walker;
        const invalid = !w
          || !this.walkers?.includes(w)
          || w.data.id === state.player
          || w.data.id === this.companion?.bear?.id
          || remoteOnIsland.has(w.data.id);
        if (invalid) {
          if (w) {
            w.bubble?.setVisible(false);
            w[walkerProp] = null;
            clearWalkerRoute(w);
          }
          ev.participants.splice(i, 1);
        }
      }
      if (!ev.participants.length) {
        this.endPlazaEvent(stateProp, walkerProp, true);
        return;
      }

      if (busyModal) {
        for (const part of ev.participants) part.walker.bubble?.setVisible(false);
      }

      if (ev.phase === 'gather') {
        if (dt > 0) ev.gatherElapsed += dt;
        let allArrived = true;
        for (const part of ev.participants) {
          const w = part.walker;
          const dist = Math.hypot(part.targetPoint[0] - w.pos.x, (part.targetPoint[1] - w.pos.y) * this.floorScale);
          const settled = dist < 8 || (!w.route?.length && (w.stall ?? 0) > 0.35);
          if (!settled) {
            allArrived = false;
            break;
          }
        }
        if ((allArrived || ev.gatherElapsed >= 4.2) && !busyModal) {
          for (const part of ev.participants) {
            const w = part.walker;
            clearWalkerRoute(w);
            w.vel.x = 0;
            w.vel.y = 0;
            w.walkDistance = 0;
            w.stall = 0;
            w.facing = part.facing;
          }
          ev.phase = 'speech';
          ev.turnIndex = 0;
          ev.elapsed = 0;
          ev.announcedTurn = -1;
        }
        return;
      }

      if (ev.phase === 'speech') {
        for (const part of ev.participants) {
          if (part.walker !== this.talkingResident) part.walker.facing = part.facing;
        }
        if (busyModal || dt <= 0) return;
        const turns = ev.turns ?? [];
        let activeTurn = turns[ev.turnIndex];
        if (!activeTurn) {
          this.endPlazaEvent(stateProp, walkerProp, true);
          return;
        }
        ev.elapsed += dt;
        if (ev.elapsed >= activeTurn.duration) {
          ev.elapsed = 0;
          ev.turnIndex += 1;
          activeTurn = turns[ev.turnIndex];
          if (!activeTurn) {
            onComplete?.();
            this.endPlazaEvent(stateProp, walkerProp, true);
            return;
          }
        }

        if (ev.announcedTurn !== ev.turnIndex) {
          ev.announcedTurn = ev.turnIndex;
          onTurnStart?.(activeTurn);
          if (activeTurn.speaker === state.player) {
            if (isNearTownHallPlaza(this.position)) {
              this.showPlayerBubble(activeTurn.text);
              this.playerBubbleUntil = performance.now() + Math.ceil((activeTurn.duration + 0.5) * 1000);
            }
          } else {
            const speakerPart = ev.participants.find(p => p.walker.data.id === activeTurn.speaker);
            if ((!speakerPart || !this.isWalkerVisible(speakerPart.walker)) && isNearTownHallPlaza(this.position)) {
              this.ui.notify(activeTurn.speakerName + '：「' + activeTurn.text + '」', 3200);
            }
          }
        }
        for (const part of ev.participants) {
          if (part.walker.data.id !== activeTurn.speaker) {
            part.walker.bubble?.setVisible(false);
          }
        }
        if (activeTurn.speaker !== state.player) {
          const speakerPart = ev.participants.find(p => p.walker.data.id === activeTurn.speaker);
          if (speakerPart && this.isWalkerVisible(speakerPart.walker)) {
            this.positionWalkerBubble(speakerPart.walker, activeTurn.text);
          }
        }
      }
    }

    endPolicyRally(restoreSchedule = true) {
      this.endPlazaEvent('policyRally', 'policyRally', restoreSchedule);
    }

    startPolicyRally(script) {
      const ev = this.startPlazaEvent(script, {
        stateProp: 'policyRally',
        walkerProp: 'policyRally',
        slotKey: 'policy-rally'
      });
      if (!ev) return false;
      recordPolicyRally(state, script);
      this.save();
      this.ui.notify('📢 市政廳前政見發表會開始！可自由旁觀', 3200);
      return true;
    }

    updatePolicyRally(time, dt) {
      if (this.current !== map) {
        if (this.policyRally) this.endPolicyRally(false);
        return;
      }
      const busyModal = Boolean(this.ui?.paused || this.ui?.detailsOpen || this.talkingResident);
      const remoteOnIsland = this.getRemoteIslandBearIds();

      if (this.policyRally) {
        this.stepPlazaEvent(this.policyRally, {
          dt,
          busyModal,
          remoteOnIsland,
          stateProp: 'policyRally',
          walkerProp: 'policyRally',
          isValid: () => state.weather !== 'rain' && Boolean(policyRallyWindowFor(state)) && (state.ongoingElectionDay ?? 0) >= 1,
          onComplete: () => {
            if (isNearTownHallPlaza(this.position)) {
              this.spawnFloatingEffect(431, 290, 'sparkle', '✨', { targetPx: 26, life: 1.8 });
            }
          }
        });
        return;
      }

      if (dt <= 0 || busyModal || this.electionCeremony || this.sleep || this.seat || this.fishing || this.trackRace || this.marathon) return;
      if (time < (this.policyRallyCheckAt ?? 0)) return;
      this.policyRallyCheckAt = time + 1200;

      const match = evaluatePolicyRally(state, this.buildPlazaEventContext(remoteOnIsland));
      if (!match) return;
      this.startPolicyRally(match);
    }

    endElectionCeremony(restoreSchedule = true) {
      this.endPlazaEvent('electionCeremony', 'electionCeremony', restoreSchedule);
    }

    startElectionCeremony(script) {
      const ev = this.startPlazaEvent(script, {
        stateProp: 'electionCeremony',
        walkerProp: 'electionCeremony',
        slotKey: 'election-ceremony'
      });
      if (!ev) return false;
      recordElectionCeremony(state, script);
      this.save();
      sound.play('collect');
      this.ui.notify('🎊 第 ' + script.term + ' 屆開票之夜！居民在市政廳前慶祝', 3400);
      return true;
    }

    updateElectionCeremony(time, dt) {
      if (this.current !== map) {
        if (this.electionCeremony) this.endElectionCeremony(false);
        return;
      }
      const busyModal = Boolean(this.ui?.paused || this.ui?.detailsOpen || this.talkingResident || this.isElectionModalOpen());
      const remoteOnIsland = this.getRemoteIslandBearIds();

      if (this.electionCeremony) {
        this.stepPlazaEvent(this.electionCeremony, {
          dt,
          busyModal,
          remoteOnIsland,
          stateProp: 'electionCeremony',
          walkerProp: 'electionCeremony',
          isValid: cer => !this.isElectionModalOpen()
            && (state.ongoingElectionDay ?? 0) < 1
            && (Number.isInteger(state.day) ? state.day : 1) === cer.islandDay,
          onTurnStart: turn => {
            if (turn.role === 'winner' && isNearTownHallPlaza(this.position)) {
              this.spawnFloatingGlyph(431, 266, '🎊', '#243a33', '#fff9ec', 18, 1.6);
            }
          },
          onComplete: () => {
            if (isNearTownHallPlaza(this.position)) {
              this.spawnFloatingEffect(431, 286, 'sparkle', '✨', { targetPx: 26, life: 1.9 });
              this.spawnFloatingGlyph(431, 266, '🎉', '#243a33', '#fff9ec', 20, 1.8);
              sound.play('finish');
            }
          }
        });
        return;
      }

      if (dt <= 0 || busyModal || this.policyRally || this.sleep || this.seat || this.fishing || this.trackRace || this.marathon) return;
      if (time < (this.electionCeremonyCheckAt ?? 0)) return;
      this.electionCeremonyCheckAt = time + 800;

      const match = evaluateElectionCeremony(state, this.buildPlazaEventContext(remoteOnIsland));
      if (!match) return;
      this.startElectionCeremony(match);
    }

    updateResidentEncounters(time, dt) {
      if (!this.activeEncounters) this.activeEncounters = [];
      for (let i = this.activeEncounters.length - 1; i >= 0; i--) {
        const enc = this.activeEncounters[i];
        const [a, b] = enc.bears;
        const stillValid = a && b
          && this.isWalkerVisible(a) && this.isWalkerVisible(b)
          && a !== this.talkingResident && b !== this.talkingResident
          && !a.seatState && !b.seatState
          && !a.sleepState && !b.sleepState
          && !a.indoorVisit?.seated && !b.indoorVisit?.seated
          && !a.enteringRoom && !b.enteringRoom
          && !a.leaving && !b.leaving;
        if (!stillValid) {
          this.cancelResidentEncounter(a);
          continue;
        }
        if (dt > 0) {
          enc.elapsed += dt;
          if (enc.elapsed >= enc.turnSeconds) {
            enc.elapsed = 0;
            enc.turnIndex += 1;
            if (enc.turnIndex >= enc.lines.length) {
              const pairA = a;
              const pairB = b;
              const decisionState = {
                ...state,
                day: enc.day ?? state.day,
                minutes: enc.minutes ?? state.minutes
              };
              this.cancelResidentEncounter(a);
              const started = this.tryStartCompanionStroll(pairA, pairB, state, decisionState);
              if (!started) {
                pairA.pauseUntil = time + 400;
                pairB.pauseUntil = time + 400;
              }
              continue;
            }
          }
        }
        const activeLine = enc.lines[enc.turnIndex];
        for (const w of enc.bears) {
          const nearPlayer = Boolean(
            this.position && w.pos
            && Math.hypot(w.pos.x - this.position.x, (w.pos.y - this.position.y) * this.floorScale) <= 175
          );
          if (activeLine && w.data.id === activeLine.speaker && nearPlayer) {
            this.positionWalkerBubble(w, activeLine.text);
          } else {
            w.bubble?.setVisible(false);
          }
        }
      }

      if (this.ui?.paused || dt <= 0 || !this.current || (this.current.id === 'park' && this.trackRace)) return;
      const busyIds = new Set();
      if (this.talkingResident?.data?.id) busyIds.add(this.talkingResident.data.id);
      const candidates = [];
      for (const w of this.walkers ?? []) {
        if (!w.pos || !this.isWalkerVisible(w) || w.encounter || w.stroll || w.mayorPetition || w.mayorInauguration || w.policyRally || w.electionCeremony || busyIds.has(w.data.id)) continue;
        candidates.push({
          bearId: w.data.id,
          room: this.current.id,
          x: w.pos.x,
          y: w.pos.y,
          isSeated: Boolean(w.seatState || w.indoorVisit?.seated),
          isSleeping: Boolean(w.sleepState),
          isTransitioning: Boolean(w.enteringRoom || w.leaving)
        });
      }
      if (candidates.length < 2) return;
      const match = evaluateResidentEncounter(candidates, state, {
        currentRoom: this.current.id,
        talkingBearId: this.talkingResident?.data?.id ?? null,
        playerBearId: state.player,
        cooldownMap: this.residentEncounterCooldowns,
        floorScale: this.floorScale
      });
      if (!match) return;
      const walkerA = this.walkers.find(w => w.data.id === match.bearA);
      const walkerB = this.walkers.find(w => w.data.id === match.bearB);
      if (!walkerA || !walkerB) return;

      this.residentEncounterCooldowns.set(match.pairKey, { day: match.day, minutes: match.minutes });
      walkerA.facing = faceAlong(walkerB.pos.x - walkerA.pos.x, (walkerB.pos.y - walkerA.pos.y) * this.floorScale, walkerA.facing ?? 'down');
      walkerB.facing = faceAlong(walkerA.pos.x - walkerB.pos.x, (walkerA.pos.y - walkerB.pos.y) * this.floorScale, walkerB.facing ?? 'down');
      walkerA.vel.x = walkerA.vel.y = 0;
      walkerB.vel.x = walkerB.vel.y = 0;
      walkerA.walkDistance = 0;
      walkerB.walkDistance = 0;

      const enc = {
        pairKey: match.pairKey,
        day: match.day,
        minutes: match.minutes,
        bucket: match.bucket,
        bears: [walkerA, walkerB],
        lines: match.lines,
        turnIndex: 0,
        elapsed: 0,
        turnSeconds: match.turnDurationSeconds
      };
      walkerA.encounter = enc;
      walkerB.encounter = enc;
      this.activeEncounters.push(enc);
      const firstLine = enc.lines[0];
      if (firstLine) {
        const firstSpeaker = firstLine.speaker === walkerA.data.id ? walkerA : walkerB;
        const nearFirst = Boolean(
          this.position && firstSpeaker.pos
          && Math.hypot(firstSpeaker.pos.x - this.position.x, (firstSpeaker.pos.y - this.position.y) * this.floorScale) <= 175
        );
        if (nearFirst) this.positionWalkerBubble(firstSpeaker, firstLine.text);
      }
    }

    isPlayerBusyForApproach() {
      return Boolean(
        !state.player
        || this.ui?.paused
        || this.ui?.detailsOpen
        || this.talkingResident
        || this.fishing
        || this.sleep
        || this.seat
        || this.trackRace
        || this.ovenGame
        || this.beachHunt
        || this.marathon
      );
    }

    findApproachTarget(walker) {
      const px = this.position.x;
      const py = this.position.y;
      const dx = walker.pos.x - px;
      const dy = (walker.pos.y - py) * this.floorScale;
      const len = Math.hypot(dx, dy);
      if (len > 24 && this.current) {
        const ox = Math.round(px + (dx / len) * 22);
        const oy = Math.round(py + ((dy / len) * 22) / this.floorScale);
        if (walkable(this.current, ox, oy)) return [ox, oy];
      }
      return [px, py];
    }

    cancelResidentApproach(restorePatrol = true) {
      const ap = this.residentApproach;
      if (!ap) return;
      const walker = ap.walker;
      this.residentApproach = null;
      if (!walker) return;
      if (walker.approach === ap) walker.approach = null;
      if (!walker.encounter) walker.bubble?.setVisible(false);
      clearWalkerRoute(walker);
      if (walker.vel) {
        walker.vel.x = 0;
        walker.vel.y = 0;
      }
      walker.walkDistance = 0;
      walker.stall = 0;
      if (
        restorePatrol
        && this.current
        && this.isWalkerVisible(walker)
        && !walker.leaving
        && !walker.enteringRoom
        && !walker.seatState
        && !walker.sleepState
      ) {
        const dest = walker.patrol?.length
          ? walker.patrol[(walker.patrolIndex ?? 0) % walker.patrol.length]
          : walker.indoorVisit?.point ?? null;
        if (dest) {
          planWalkerRoute(walker, this.current, dest, { floorScale: this.floorScale });
        }
      }
    }

    triggerResidentApproachDialogue(ap) {
      const walker = ap?.walker;
      if (!walker || !walker.pos) {
        this.cancelResidentApproach(false);
        return;
      }
      const { data, profile, sprite } = walker;
      const outfitComment = pickOutfitCommentLine(data.id, state);
      const lines = outfitComment ? [...ap.lines, outfitComment] : ap.lines;
      if (outfitComment) markOutfitCommented(data.id, state);
      this.cancelResidentApproach(false);
      this.residentApproachCooldownAt = performance.now() + 20000;
      recordResidentApproach(state, data.id);
      recordResidentInteraction(state, data.id);
      this.save();

      walker.facing = faceAlong(this.position.x - walker.pos.x, (this.position.y - walker.pos.y) * this.floorScale, walker.facing ?? 'down');
      sprite?.setFrame?.(profile.idle[walker.facing]);
      this.facing = faceAlong(walker.pos.x - this.position.x, (walker.pos.y - this.position.y) * this.floorScale, this.facing);
      this.walkTarget = null;
      this.walkQueue = [];

      this.talkingResident = walker;
      const isMayor = data.id === currentMayorId(state);
      const title = isMayor
        ? (state.election ? '第 ' + state.election.term + ' 屆小熊島長 · 主動搭話' : '第一屆小熊島市長 · 主動搭話')
        : '💭 島上偶遇';
      const displayName = isMayor ? data.name + '市長' : data.name;
      const giftExtra = this.buildGiftExtra(walker);
      const resumeWalker = () => { walker.pauseUntil = performance.now() + 1200; };
      const supportExtra = this.buildSupportExtra(walker, title, displayName, resumeWalker);
      const portraitArt = { kind: 'portrait', bearId: data.id, image: bearById.get(data.id)?.portrait ?? data.portrait, alt: displayName };
      const closeApproach = () => {
        if (this.talkingResident === walker) this.talkingResident = null;
        resumeWalker();
      };
      const choices = this.buildReplyChoices(walker, {
        title,
        displayName,
        giftExtra,
        supportExtra,
        portraitArt,
        onClose: closeApproach
      });
      sound.play('page');
      this.ui.show(title, displayName, lines, null, null, closeApproach, { ...(giftExtra ?? {}), ...(supportExtra ?? {}), choices, art: portraitArt });
    }

    updateResidentApproach(time, dt) {
      if (this.residentApproach) {
        const ap = this.residentApproach;
        const w = ap.walker;
        const dist = w?.pos
          ? Math.hypot(this.position.x - w.pos.x, (this.position.y - w.pos.y) * this.floorScale)
          : Infinity;
        const stillValid = Boolean(
          w
          && this.walkers?.includes(w)
          && this.isWalkerVisible(w)
          && this.current
          && ap.room === this.current.id
          && isOutdoorRoom(this.current.id)
          && state.weather !== 'rain'
          && !this.isPlayerBusyForApproach()
          && !w.encounter
          && !w.stroll
          && !w.mayorPetition
          && !w.mayorInauguration
          && !w.policyRally
          && !w.electionCeremony
          && !w.seatState
          && !w.sleepState
          && !w.enteringRoom
          && !w.leaving
          && dist <= 200
          && canResidentApproachPlayer(w.data.id, state, {
            currentRoom: this.current.id,
            playerBearId: state.player
          })
        );
        if (!stillValid) {
          this.cancelResidentApproach(true);
          this.residentApproachCooldownAt = time + 12000;
          return;
        }
        this.positionWalkerBubble(w, ap.thought);
        if (dt <= 0) return;

        ap.elapsed += dt;
        if (ap.phase === 'think') {
          w.facing = faceAlong(this.position.x - w.pos.x, (this.position.y - w.pos.y) * this.floorScale, w.facing ?? 'down');
          if (ap.elapsed >= ap.thinkSeconds) {
            ap.phase = 'approach';
            ap.elapsed = 0;
            ap.replanAt = 0;
            this.spawnFloatingEffect(w.pos.x, w.pos.y * this.floorScale - 38, 'exclaim', '!', { targetPx: 24, life: 1.0 });
            const target = this.findApproachTarget(w);
            const planned = planWalkerRoute(w, this.current, target, {
              floorScale: this.floorScale,
              arrivalRadius: ap.triggerDistance * 0.7,
              force: true,
              preferRoads: false
            });
            if (!planned.arrived && !w.route?.length && dist > ap.triggerDistance) {
              this.cancelResidentApproach(true);
              this.residentApproachCooldownAt = time + 12000;
            }
          }
          return;
        }

        if (ap.phase === 'approach') {
          if (dist <= ap.triggerDistance) {
            this.triggerResidentApproachDialogue(ap);
            return;
          }
          if (ap.elapsed >= ap.maxApproachSeconds || (w.stall ?? 0) > 1.1) {
            this.cancelResidentApproach(true);
            this.residentApproachCooldownAt = time + 12000;
            return;
          }
          ap.replanAt -= dt;
          if (ap.replanAt <= 0 || !w.route?.length) {
            ap.replanAt = 0.45;
            const target = this.findApproachTarget(w);
            planWalkerRoute(w, this.current, target, {
              floorScale: this.floorScale,
              arrivalRadius: ap.triggerDistance * 0.7,
              force: true,
              preferRoads: false
            });
          }
        }
        return;
      }

      if (dt <= 0 || !this.current || !isOutdoorRoom(this.current.id) || state.weather === 'rain') return;
      if (this.isPlayerBusyForApproach()) return;
      if (this.activeEncounters?.length || this.activeStrolls?.length) return;

      const timing = approachTimingFor();
      if (time < (this.residentApproachCooldownAt ?? 0)) return;
      if (time < (this.residentApproachCheckAt ?? 0)) return;
      this.residentApproachCheckAt = time + timing.checkIntervalSeconds * 1000;

      const candidates = [];
      for (const w of this.walkers ?? []) {
        if (!w.pos || !this.isWalkerVisible(w) || w.encounter || w.stroll || w.mayorPetition || w.mayorInauguration || w.policyRally || w.electionCeremony || w.approach) continue;
        candidates.push({
          bearId: w.data.id,
          room: this.current.id,
          x: w.pos.x,
          y: w.pos.y,
          isSeated: Boolean(w.seatState || w.indoorVisit?.seated),
          isSleeping: Boolean(w.sleepState),
          isTransitioning: Boolean(w.enteringRoom || w.leaving)
        });
      }
      if (!candidates.length) return;

      const match = evaluateResidentApproach(candidates, state, {
        currentRoom: this.current.id,
        playerPos: [this.position.x, this.position.y],
        playerBearId: state.player,
        floorScale: this.floorScale
      });
      if (!match) return;

      const walker = this.walkers.find(w => w.data.id === match.bearId);
      if (!walker) return;
      clearWalkerRoute(walker);
      walker.vel.x = 0;
      walker.vel.y = 0;
      walker.walkDistance = 0;
      walker.stall = 0;
      walker.facing = faceAlong(this.position.x - walker.pos.x, (this.position.y - walker.pos.y) * this.floorScale, walker.facing ?? 'down');

      const ap = {
        ...match,
        walker,
        phase: 'think',
        elapsed: 0,
        replanAt: 0
      };
      walker.approach = ap;
      this.residentApproach = ap;
      this.positionWalkerBubble(walker, ap.thought);
      this.spawnFloatingEffect(walker.pos.x, walker.pos.y * this.floorScale - 36, 'question', '?', { targetPx: 26, life: ap.thinkSeconds });
    }

    animateResidents(time, dt = 0) {
      this.updateMayorInauguration(time, dt);
      this.updateMayorPetition(time, dt);
      this.updatePolicyRally(time, dt);
      this.updateElectionCeremony(time, dt);
      this.updateResidentEncounters(time, dt);
      this.updateCompanionStrolls(time, dt);
      this.updatePlayerStroll(time, dt);
      this.updateResidentApproach(time, dt);
      const indoors = isIndoors(this.current);
      const {speed,pauseSeconds} = residentSchedule(state, indoors);
      const strideScale = this.current === map ? 0.83 : 1;
      const moveWalkerAlong = (walker, targetPt) => {
        const {pos, vel} = walker;
        const dx = targetPt[0] - pos.x;
        const dy = (targetPt[1] - pos.y) * this.floorScale;
        const oldX = pos.x;
        const oldY = pos.y;
        const dist = moveOnFoot(this.current, pos, vel, [dx, dy], dt, speed, this.floorScale);
        const moving = dist > 0.001;
        walker.walkDistance = moving ? (walker.walkDistance ?? 0) + dist : 0;
        if (moving) walker.facing = faceAlong(pos.x - oldX, (pos.y - oldY) * this.floorScale, walker.facing ?? 'down');
        return moving;
      };
      const resetIdlePose = w => {
        if (w.baseDisplayWidth && w.baseDisplayHeight) {
          w.sprite.setDisplaySize(w.baseDisplayWidth, w.baseDisplayHeight);
        }
        w.sprite.setAngle(0);
      };
      const sf = this.weatherShadowFactor ?? 1;
      this.walkers.forEach((walker,i) => {
        const {sprite,shadow,profile,indoorVisit,pos,vel} = walker;
        if (indoorVisit?.seated || !pos || !this.isWalkerVisible(walker)) return;
        if (walker === this.talkingResident && !walker.seatState && !walker.sleepState) {
          const face = faceAlong(this.position.x - pos.x,(this.position.y - pos.y) * this.floorScale,walker.facing ?? 'down');
          walker.facing = face;
          resetIdlePose(walker);
          shadow?.setAlpha(sf);
          sprite.setFrame(profile.idle[face]);
          return;
        }
        if (walker.encounter || walker.approach?.phase === 'think') {
          const footY = pos.y * this.floorScale;
          resetIdlePose(walker);
          shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1).setAlpha(sf);
          sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(profile.idle[walker.facing ?? 'down']);
          return;
        }
        if (dt <= 0) {
          if (walker.seatState && walker.seatState.phase !== 'approach' && walker.seatState.phase !== 'turn') {
            this.positionSeatedPose(
              walker, 'resident-seat-' + walker.data.id, profile, sprite.texture,
              walker.seatState.slot, walker.seatState.progress, walker.scale, walker.scale, pos
            );
          } else if (walker.sleepState && walker.sleepState.phase !== 'approach') {
            this.renderResidentSleep(walker, 0);
          } else {
            resetIdlePose(walker);
            shadow?.setAlpha(sf);
            sprite.setFrame(profile.idle[walker.facing ?? 'down']);
          }
          return;
        }

        if (walker.seatState) {
          const seat = walker.seatState;
          if (seat.phase === 'approach') {
            const targetPt = walker.route?.[0] ?? seat.slot.point;
            if (Math.hypot(targetPt[0] - pos.x, (targetPt[1] - pos.y) * this.floorScale) < 6) {
              if (walker.route?.length) walker.route.shift();
              if (!walker.route?.length) {
                pos.x = seat.slot.point[0];
                pos.y = seat.slot.point[1];
                vel.x = vel.y = 0;
                walker.walkDistance = 0;
                walker.stall = 0;
                if (this.isSeatSlotBusy(seat.slot.baseItem.name, seat.slot.slotIndex, walker.data.id)) {
                  const alt = this.resolveResidentSeatSlot(indoorVisit, walker.data.id);
                  if (alt) {
                    seat.slot = alt;
                    planWalkerRoute(walker, this.current, alt.point, { floorScale: this.floorScale });
                  } else {
                    walker.seatState = null;
                    walker.facing = indoorVisit?.facing ?? 'down';
                  }
                } else {
                  seat.phase = 'turn';
                  seat.turnTime = 0.14;
                }
                return;
              }
            }
            const nextPt = walker.route?.[0] ?? seat.slot.point;
            const moving = moveWalkerAlong(walker, nextPt);
            if (!moving) {
              walker.stall = (walker.stall ?? 0) + dt;
              if (walker.stall > 0.6) {
                walker.stall = 0;
                clearWalkerRoute(walker);
                vel.x = vel.y = 0;
                seat.phase = 'turn';
                seat.turnTime = 0.14;
              }
            } else {
              walker.stall = 0;
            }
            const footY = pos.y * this.floorScale;
            const frame = gaitFrame(profile, walker.facing ?? 'down', moving, walker.walkDistance, time, strideScale);
            shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1);
            sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(frame);
            return;
          }
          if (seat.phase === 'turn') {
            seat.turnTime -= dt;
            if (seat.turnTime < 0.08) walker.facing = seat.slot.seatFacing ?? 'down';
            const footY = pos.y * this.floorScale;
            sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(profile.idle[walker.facing ?? 'down']);
            shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1);
            if (seat.turnTime <= 0) seat.phase = 'lower';
            return;
          }
          const rising = seat.phase === 'rise';
          seat.progress = Phaser.Math.Clamp(seat.progress + (rising ? -dt / 0.52 : dt / 0.64), 0, 1);
          if (seat.progress > 0) {
            this.positionSeatedPose(
              walker, 'resident-seat-' + walker.data.id, profile, sprite.texture,
              seat.slot, seat.progress, walker.scale, walker.scale, pos
            );
            sprite.setVisible(false);
            shadow?.setVisible(false);
          }
          if (!rising && seat.progress >= 1) seat.phase = 'seated';
          if (rising && seat.progress === 0) {
            walker.seatState = null;
            walker.seatedSprite?.setVisible(false);
            walker.seatShadow?.setVisible(false);
            sprite.setVisible(true);
            shadow?.setVisible(true);
            const exitPt = this.current.exit ?? this.current.spawn;
            if (walker.leaving && exitPt) {
              planWalkerRoute(walker, this.current, exitPt, { floorScale: this.floorScale });
            } else if (indoorVisit) {
              this.applyRoomWalkerVisit(walker, indoorVisit, true);
            }
          }
          return;
        }

        if (walker.sleepState) {
          const sleep = walker.sleepState;
          if (sleep.phase === 'approach') {
            const targetPt = walker.route?.[0] ?? sleep.targetPoint;
            if (Math.hypot(targetPt[0] - pos.x, (targetPt[1] - pos.y) * this.floorScale) < 6) {
              if (walker.route?.length) walker.route.shift();
              if (!walker.route?.length) {
                pos.x = sleep.targetPoint[0];
                pos.y = sleep.targetPoint[1];
                vel.x = vel.y = 0;
                walker.walkDistance = 0;
                walker.stall = 0;
                walker.facing = 'up';
                sleep.phase = 'rest';
                sleep.elapsed = 0;
                sleep.zzzTimer = 0;
                return;
              }
            }
            const nextPt = walker.route?.[0] ?? sleep.targetPoint;
            const moving = moveWalkerAlong(walker, nextPt);
            if (!moving) {
              walker.stall = (walker.stall ?? 0) + dt;
              if (walker.stall > 0.6) {
                walker.stall = 0;
                clearWalkerRoute(walker);
                vel.x = vel.y = 0;
                walker.facing = 'up';
                sleep.phase = 'rest';
                sleep.elapsed = 0;
              }
            } else {
              walker.stall = 0;
            }
            const footY = pos.y * this.floorScale;
            const frame = gaitFrame(profile, walker.facing ?? 'down', moving, walker.walkDistance, time, strideScale);
            shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1);
            sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(frame);
            return;
          }
          sleep.elapsed += dt;
          if (sleep.phase === 'rest' && sleep.elapsed >= 0.65) sleep.phase = 'sleeping';
          this.renderResidentSleep(walker, dt);
          return;
        }

        if (walker.approach?.phase === 'approach') {
          if (walker.route?.length) {
            const nextPt = walker.route[0];
            if (Math.hypot(nextPt[0] - pos.x, (nextPt[1] - pos.y) * this.floorScale) < 6) {
              walker.route.shift();
            }
          }
          const target = walker.route?.[0] ?? null;
          let moving = false;
          if (target) {
            moving = moveWalkerAlong(walker, target);
            walker.stall = moving ? 0 : (walker.stall ?? 0) + dt;
          } else {
            vel.x = 0;
            vel.y = 0;
            walker.walkDistance = 0;
            walker.stall = (walker.stall ?? 0) + dt;
          }
          const footY = pos.y * this.floorScale;
          const frame = gaitFrame(profile, walker.facing ?? 'down', moving, walker.walkDistance, time, strideScale);
          shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1);
          sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(frame);
          return;
        }

        if (this.playerStroll?.walker === walker) {
          if (walker.route?.length) {
            const nextPt = walker.route[0];
            if (Math.hypot(nextPt[0] - pos.x, (nextPt[1] - pos.y) * this.floorScale) < 6) {
              walker.route.shift();
            }
          }
          const nextTarget = walker.route?.[0] ?? null;
          let moving = false;
          if (nextTarget) {
            moving = moveWalkerAlong(walker, nextTarget);
          } else {
            vel.x = 0;
            vel.y = 0;
            walker.walkDistance = 0;
            walker.facing = faceAlong(this.position.x - pos.x, (this.position.y - pos.y) * this.floorScale, walker.facing ?? 'down');
          }
          const footY = pos.y * this.floorScale;
          const frame = gaitFrame(profile, walker.facing ?? 'down', moving, walker.walkDistance, time, strideScale);
          shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1);
          sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(frame);
          return;
        }

        if (walker.stroll) {
          if (walker.route?.length) {
            const nextPt = walker.route[0];
            if (Math.hypot(nextPt[0] - pos.x, (nextPt[1] - pos.y) * this.floorScale) < 6) {
              walker.route.shift();
              if (!walker.route.length) {
                walker.routeGoal = null;
                walker.stroll.arrived.add(walker);
                vel.x = 0;
                vel.y = 0;
                walker.walkDistance = 0;
                walker.facing = walker.stroll.facing;
              }
            }
          }
          const target = walker.route?.[0] ?? null;
          let moving = false;
          if (target) {
            moving = moveWalkerAlong(walker, target);
            if (!moving) {
              walker.stall = (walker.stall ?? 0) + dt;
              if (walker.stall > 0.6) {
                this.cancelCompanionStroll(walker, true);
              }
            } else {
              walker.stall = 0;
            }
          } else {
            vel.x = 0;
            vel.y = 0;
            walker.walkDistance = 0;
            walker.facing = walker.stroll?.facing ?? walker.facing;
          }
          const footY = pos.y * this.floorScale;
          const frame = gaitFrame(profile, walker.facing ?? 'down', moving, walker.walkDistance, time, strideScale);
          shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1);
          sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(frame);
          return;
        }

        let moving = false;
        if (walker.enteringRoom || walker.leaving) {
          const destPt = walker.routeGoal?.point ?? null;
          const step = stepWalkerRoute(walker, this.current, destPt, dt, speed, { floorScale: this.floorScale });
          moving = step.moving;
          if (step.arrived || step.stopped) {
            clearWalkerRoute(walker);
            vel.x = 0;
            vel.y = 0;
            walker.enteringRoom = null;
            walker.leaving = false;
            sprite.setVisible(false);
            shadow?.setVisible(false);
            return;
          }
        } else if (walker.stuckWaitingSlot) {
          vel.x = 0;
          vel.y = 0;
          walker.walkDistance = 0;
        } else {
          if (!walker.route?.length && !walker.routeGoal && walker.patrol?.length > 1 && time >= (walker.pauseUntil ?? 0)) {
            const nextIdx = (walker.patrolIndex + 1) % walker.patrol.length;
            const dest = walker.patrol[nextIdx];
            if (Math.hypot(dest[0] - pos.x, (dest[1] - pos.y) * this.floorScale) < 6) {
              walker.patrolIndex = nextIdx;
              walker.pauseUntil = time + pauseSeconds * 1000;
            } else {
              walker.patrolTargetIndex = nextIdx;
              planWalkerRoute(walker, this.current, dest, { floorScale: this.floorScale });
            }
          }
          if (walker.route?.length || walker.routeGoal) {
            const destPt = walker.routeGoal?.point
              ?? (walker.patrolTargetIndex != null ? walker.patrol?.[walker.patrolTargetIndex] : null);
            const step = stepWalkerRoute(walker, this.current, destPt, dt, speed, { floorScale: this.floorScale });
            moving = step.moving;
            if (step.arrived) {
              if (walker.patrolTargetIndex != null) {
                walker.patrolIndex = walker.patrolTargetIndex;
                walker.patrolTargetIndex = null;
              }
              walker.pauseUntil = time + pauseSeconds * 1000;
            } else if (step.stopped) {
              walker.patrolTargetIndex = null;
            }
          } else {
            vel.x = 0;
            vel.y = 0;
            walker.walkDistance = 0;
            if (!walker.patrol && indoorVisit?.facing) walker.facing = indoorVisit.facing;
          }
        }
        const footY = pos.y * this.floorScale;
        const allowIdleMicro = !moving && !walker.seatState && !walker.sleepState && !walker.approach && !walker.stroll && !(this.playerStroll && walker === this.playerStroll.resident);
        const idleAction = allowIdleMicro
          ? deriveResidentIdleAction(walker.data.id, state, { room: this.current?.id, isMoving: false })
          : null;
        const idlePose = allowIdleMicro ? evaluateResidentIdlePose(idleAction, time, i * 1.4) : null;
        const displayFacing = (idlePose?.facing && !indoorVisit?.facing) ? idlePose.facing : (walker.facing ?? 'down');
        const frame = gaitFrame(profile, displayFacing, moving, walker.walkDistance, time, strideScale);
        shadow?.setPosition(pos.x, footY).setDepth(pos.y - 0.1).setAlpha(this.weatherShadowFactor ?? 1);
        sprite.setPosition(pos.x, footY).setDepth(pos.y).setFrame(frame);
        if (idlePose && walker.baseDisplayWidth && walker.baseDisplayHeight) {
          sprite.setDisplaySize(walker.baseDisplayWidth * idlePose.scaleX, walker.baseDisplayHeight * idlePose.scaleY);
          sprite.setAngle(idlePose.angle);
        } else {
          resetIdlePose(walker);
        }
        if (idleAction && sprite.visible && !this.sleep && !this.seat && !this.trackRace
          && idleAction.slot !== walker.lastIdleSlot && idleAction.phase >= 0.12 && idleAction.phase <= 0.55
          && time - (walker.lastIdleGlyphAt ?? -30000) > 9000) {
          walker.lastIdleSlot = idleAction.slot;
          walker.lastIdleGlyphAt = time;
          this.spawnFloatingGlyph(pos.x, footY - 26, idleAction.icon, idleAction.color, '#fffaf0', 13, 1.25);
        }
        if (this.current === map && sprite.visible && !this.sleep && !this.seat && !this.trackRace) {
          const distToPlayer = Math.hypot(pos.x - this.position.x, pos.y - this.position.y);
          if (distToPlayer < 32 && time - (walker.lastGreetAt ?? -30000) > 22000) {
            walker.lastGreetAt = time;
            const glyphs = ['✿', '♪', '☀', '🐾'];
            const glyph = glyphs[Math.floor((time / 1000 + i) % glyphs.length)];
            this.spawnFloatingGlyph(pos.x, footY - 26, glyph, '#6a4d3b', '#fffaf0', 14, 1.4);
          }
        }
      });
    }

    renderPlayer(time,moving) {
      const {x,y} = this.position;
      const strideScale = Math.sqrt(this.standingScale[1]*this.profile.frameHeight / this.profile.displayHeight);
      const frame = gaitFrame(this.profile,this.facing,moving,this.walkDistance,time,strideScale);
      const footY = y*this.floorScale;
      const sf = this.weatherShadowFactor ?? 1;
      this.shadow.setPosition(x,footY).setDepth(y-.1).setAlpha(sf);
      const progress = this.seat?.progress ?? 0;
      this.player.setPosition(x,footY).setDepth(y).setFrame(frame).setAlpha(progress ? 0 : 1);
      this.seatedPlayer.setVisible(progress > 0);
      this.seatShadow.setVisible(false);
      if (!progress) {
        this.syncBearAccessories(this, effectiveOutfit(state, this.tryOnOutfit), state.player, this.profile, {
          visible: true,
          x,
          y: footY,
          depth: y,
          scaleX: this.standingScale[0],
          scaleY: this.standingScale[1],
          facing: this.facing,
          seatProgress: 0
        });
        return;
      }

      const {seat:cushion,seatView,seatAngle = 0} = this.seat.item;
      const illustration = this.seatIllustration(this.seat.item);
      const seatFacing = illustration ? 'down' : this.seat.item.seatFacing ?? 'down';
      const mirror = seatView === 'frontLeft' && this.seat.item.seatFacing === 'right';
      const {flex,travel,support} = seatMotion(progress);
      const seatedFrame = this.player.texture.get(this.profile.idle[seatFacing]);
      const joints = seatJoints(this.profile,seatFacing);
      const bend = Math.round(flex*10)/10;
      const mix = illustration ? Math.round(Phaser.Math.SmoothStep(progress,.88,1)*6)/6 : 0;
      const seatScale = illustration ? this.profile.seatScale?.[seatView] ?? 1 : 1;
      const keepOriginalAbove = this.profile.seatOriginalAbove ?? 0;
      const bodyScale = keepOriginalAbove ? seatScale : 1;
      const spriteScale = keepOriginalAbove ? 1 : Phaser.Math.Linear(1,seatScale,mix);
      const drawn = seatFacing+':'+seatView+':'+mirror+':'+bend+':'+mix+':'+bodyScale;
      if (drawn !== this.seatDrawn?.key) {
        const ctx = this.seatCanvas.context;
        const sole = paintSeatPose(ctx,seatedFrame,joints,bend);
        if (mix) blendSeatIllustration(ctx,illustration,mix,mirror,keepOriginalAbove,bodyScale,joints.hip);
        this.seatCanvas.refresh();
        this.seatDrawn = {key:drawn,sole};
      }
      const [seatX,seatY] = cushion ?? [x,y];
      const seatTop = seatY*this.floorScale;
      const plantHip = footY-(this.seatDrawn.sole-joints.hip)*this.standingScale[1];
      const poseX = Phaser.Math.Linear(x,seatX,travel);
      const poseY = Phaser.Math.Linear(plantHip,cushion ? seatTop : plantHip,travel);
      if (cushion) {
        this.shadow.setAlpha((1-travel)*sf);
        this.seatShadow.setVisible(support > 0).setPosition(seatX,seatTop)
          .setAngle(seatAngle).setDepth(y-.05).setAlpha(support);
      }
      this.seatedPlayer.setOrigin(this.profile.origin[0],joints.hip/this.profile.frameHeight)
        .setPosition(poseX,poseY).setDepth(y+.01)
        .setScale(this.standingScale[0]*spriteScale,this.standingScale[1]*spriteScale);
      const accFacing = mirror ? 'right' : (seatView === 'frontLeft' && mix > 0.5 ? 'left' : seatFacing);
      this.syncBearAccessories(this, effectiveOutfit(state, this.tryOnOutfit), state.player, this.profile, {
        visible: true,
        x: poseX,
        y: poseY,
        depth: y,
        scaleX: this.standingScale[0],
        scaleY: this.standingScale[1],
        facing: accFacing,
        seatProgress: progress,
        seatScale: spriteScale,
        seatMix: mix,
        seatView,
        mirror,
        joints
      });
    }

    update(time,delta) {
      if (!this.ui) return;
      const dt = Math.min(delta,50)/1000;
      const paused = this.ui.paused;
      const raceHold = this.trackRace?.phase === 'countdown';
      const [mdx,mdy] = paused || raceHold ? [0,0] : this.inputState.direction();
      if (paused || this.sleep || raceHold || mdx || mdy) {
        this.walkTarget = null;
        this.walkQueue = [];
        this.walkStall = 0;
      }
      if (!this.sleep && (mdx || mdy) && !this.inputState.follow) {
        this.inputState.setFollow(true);
      }
      let dx = mdx;
      let dy = mdy;
      if (!paused && !this.sleep && !this.seat && !raceHold && this.walkTarget) {
        const tx = this.walkTarget.x - this.position.x;
        const ty = (this.walkTarget.y - this.position.y) * this.floorScale;
        if (Math.hypot(tx,ty) < 7) {
          this.walkTarget = this.walkQueue?.shift() ?? null;
          this.walkStall = 0;
        }
        if (this.walkTarget) {
          dx = this.walkTarget.x - this.position.x;
          dy = (this.walkTarget.y - this.position.y) * this.floorScale;
        }
      }
      if (paused || raceHold) {
        this.velocity.x = 0;
        this.velocity.y = 0;
      }
      if ((dx || dy) && this.seat && this.seat.phase !== 'rise') this.leaveSeat();
      if ((dx || dy) && this.fishing) this.cancelFishing(true);
      if ((dx || dy) && this.ovenGame) this.closeOvenGame();
      const {x:oldX,y:oldY} = this.position;
      let distanceMoved = 0;
      let onRoad = false;
      if (this.sleep) {
        distanceMoved = this.updateSleep(dt);
      } else if (this.seat) {
        if (!paused) distanceMoved = this.updateSeat(dt);
      } else if (dx || dy || this.velocity.x || this.velocity.y) {
        onRoad = this.current.roads.some(points => points.some(([x,y],i) => {
          if (!i) return false;
          const [a,b] = points[i-1];
          const vx = x-a,vy = y-b;
          const t = Phaser.Math.Clamp(((oldX-a)*vx+(oldY-b)*vy)/(vx*vx+vy*vy),0,1);
          return Math.hypot(oldX-a-vx*t,oldY-b-vy*t) < 13;
        }));
        const transitBoost = hasMayorPolicy(state, 'transit') ? 18 : 0;
        let speed = onRoad ? (108 + transitBoost) : isIndoors(this.current) ? 88 : 96;
        if (this.trackRace?.phase === 'racing' && this.current?.id === 'park') {
          const distClay = distanceToTrack(this.trackMetrics, oldX, oldY);
          const dashOn = this.trackRace.elapsed < this.trackRace.dashUntil;
          const orbOn = this.trackRace.elapsed < this.trackRace.boostUntil;
          speed = distClay <= 26 ? 124 : 88;
          if (dashOn || orbOn) speed = dashOn && orbOn ? 190 : 172;
        }
        distanceMoved = moveOnFoot(this.current,this.position,this.velocity,[dx,dy],dt,speed,this.floorScale);
        if (this.walkTarget) {
          if (distanceMoved < 0.25) {
            this.walkStall += dt;
            if (this.walkStall > 0.28) {
              this.walkTarget = null;
              this.walkQueue = [];
              this.walkStall = 0;
            }
          } else {
            this.walkStall = 0;
          }
        }
      }
      const {x,y} = this.position;
      const moved = distanceMoved > .001;
      if (moved && !this.seat && !this.sleep) {
        this.stepProgress += distanceMoved;
        if (this.stepProgress >= 26) {
          this.stepProgress -= 26;
          const surface = isIndoors(this.current) ? 'wood' : this.current.id === 'beach' ? 'sand' : onRoad ? 'road' : 'grass';
          sound.play('step',surface);
          if (surface === 'sand' && this.sandPrints) {
            const side = this.sandPrints.length % 2 ? -2.8 : 2.8;
            this.sandPrints.push({ x: x + side, y: y * this.floorScale + 1, age: 0 });
            if (this.sandPrints.length > 26) this.sandPrints.shift();
          } else if (surface === 'road' && hasMayorPolicy(state, 'transit') && this.transitPuffs) {
            this.transitPuffs.push({ x: x + (Math.random() - 0.5) * 4, y: y * this.floorScale, age: 0 });
            if (this.transitPuffs.length > 18) this.transitPuffs.shift();
          }
        }
      } else if (!moved) {
        this.stepProgress = 0;
      }
      if (this.sandLayer && (this.sandPrints?.length || this.transitPuffs?.length)) {
        this.sandLayer.clear();
        for (let i = (this.sandPrints?.length ?? 0) - 1; i >= 0; i--) {
          const p = this.sandPrints[i];
          p.age += dt;
          if (p.age >= 4.2) {
            this.sandPrints.splice(i, 1);
            continue;
          }
          const alpha = (1 - p.age / 4.2) * 0.28;
          this.sandLayer.fillStyle(0x9b805b, alpha).fillEllipse(p.x, p.y, 4.4, 2.3);
          this.sandLayer.fillStyle(0x9b805b, alpha * 0.85)
            .fillCircle(p.x - 1.5, p.y - 1.6, 0.85)
            .fillCircle(p.x, p.y - 1.9, 0.85)
            .fillCircle(p.x + 1.5, p.y - 1.6, 0.85);
        }
        for (let i = (this.transitPuffs?.length ?? 0) - 1; i >= 0; i--) {
          const p = this.transitPuffs[i];
          p.age += dt;
          if (p.age >= 0.7) {
            this.transitPuffs.splice(i, 1);
            continue;
          }
          const alpha = (1 - p.age / 0.7) * 0.34;
          this.sandLayer.fillStyle(0xf6ebc6, alpha).fillCircle(p.x, p.y - p.age * 7, 2.4 + p.age * 3);
        }
      } else if (this.sandLayer) {
        this.sandLayer.clear();
      }
      if ((!this.seat || this.seat.phase === 'approach') && (!this.sleep || this.sleep.phase === 'approach')) {
        this.facing = moved ? faceAlong(x-oldX,(y-oldY)*this.floorScale,this.facing) : faceAlong(dx,dy,this.facing);
      }
      this.walkDistance = moved ? this.walkDistance+distanceMoved : 0;
      this._lastMoved = moved;
      this.renderPlayer(time,moved);
      this.renderSleep();
      if (!paused && this.trackRace && this.current?.id === 'park') this.updateTrackRace(time,dt);
      if (!paused && this.fishing && this.current === map) this.updateFishing(time,dt);
      if (!paused && this.ovenGame && this.current?.id === 'bakery') this.updateOvenGame(dt);
      if (!paused && this.beachHunt && this.current?.id === 'beach') this.updateBeachHunt(time,dt);
      this.updateRemotePeers(time,dt);
      this.publishMp(false);
      this.updateGatherFeedbacks(dt);
      this.drawDynamicEffects(time);
      this.animateResidents(time, paused ? 0 : dt);
      if (this.foregroundOccluders?.length) {
        const fgActors = this._fgActors ?? (this._fgActors = []);
        fgActors.length = 0;
        fgActors.push(this.position);
        for (const w of this.walkers) {
          if (w.pos && this.isWalkerVisible(w)) fgActors.push(w.pos);
        }
        for (const p of this.remotePeers?.values() ?? []) {
          if (p.data.room === this.current?.id) fgActors.push(p);
        }
        if (this.companion && this.companion.phase !== 'gone') fgActors.push(this.companion);
        const fadeStep = Math.min(1, dt * 8);
        for (const occ of this.foregroundOccluders) {
          const targetAlpha = computeForegroundAlpha(occ, fgActors);
          if (Math.abs(occ.sprite.alpha - targetAlpha) > 0.005) {
            occ.sprite.setAlpha(Phaser.Math.Linear(occ.sprite.alpha, targetAlpha, fadeStep));
          } else if (occ.sprite.alpha !== targetAlpha) {
            occ.sprite.setAlpha(targetAlpha);
          }
        }
      }
      if (this.current === map) {
        this.canopySprites.forEach((sprite,i) => { sprite.rotation = Math.sin(time/810+i*1.27)*(state.weather === 'rain' ? .049 : .023); });
        updateIslandCritters(this.critters, {
          weather: state.weather,
          minutes: state.minutes,
          time,
          playerPos: this.position,
          canReact: !paused && !this.sleep && !this.trackRace,
          shadowFactor: this.weatherShadowFactor ?? 1,
          onReact: c => this.reactToCritter(c, time)
        });
        if (!paused) this.updateMarathon(dt);
        if (moved) {
          const found = locations.find(p => !state.discovered.includes(p.id) && distance(x,y,roomById.get(p.room)?.outdoor ?? p.pin) < 24);
          if (found) this.discover(found);
        }
      }
      if (!paused && !this.sleep && !this.seat && !this.trackRace && !this.fishing && !this.ovenGame && !this.beachHunt && !this.ui.detailsOpen && this.current?.id) {
        const hiddenSpot = findNearbyHiddenSpot(this.current.id, x, y, state);
        if (hiddenSpot) this.discoverHiddenSpot(hiddenSpot);
      }
      const door = this.nearbyEntrance(x,y);
      const {item,resident} = door ? {} : this.nearbyInteraction(x,y);
      const action = resident ? '和' + resident.data.name + '聊天' : (item ? this.seatPromptLabel(item) : '互動');
      const racePrompt = this.trackRace
        ? (this.trackRace.phase === 'countdown' ? '準備起跑…' : (this.trackRace.elapsed >= this.trackRace.cooldownUntil ? '⚡ 衝刺' : '⚡ 充能中…'))
        : this.fishing
          ? (this.fishing.phase === 'bite' ? '🎣 快拉起！' : (this.fishing.phase === 'nibble' ? '浮標輕動了…' : '收起釣竿'))
          : null;
      this.ui.prompt(racePrompt ?? (this.sleep ? (this.sleep.phase === 'sleeping' ? '起床／迎向清晨' : '休息中') : this.seat ? (this.seat.progress ? '起身' : '取消') : door ? '進入 ' + door.name : action));
      this.animateEnvironment(time,dt,this.sceneEffects);
      const wholeMinute = Math.floor(state.minutes);
      if (wholeMinute !== this._lastResidentMinute) {
        const prevMin = Number.isInteger(this._lastResidentMinute) ? this._lastResidentMinute : wholeMinute;
        const deltaMin = (wholeMinute - prevMin + 1440) % 1440;
        this._lastResidentMinute = wholeMinute;
        if (deltaMin > 0 && deltaMin <= 60) {
          advancePostcardReplies(state, deltaMin);
          this.checkDeliveredPostcardReplies(true);
        }
        this.syncResidentVisibility(false);
        this.syncDailySurprise();
      }
      const camera = this.cameras.main;
      if (this.inputState.follow) {
        const lerp = 1-Math.exp(-dt*8);
        const [focusX,focusY] = this.followCenter(x,y * this.floorScale,isIndoors(this.current) ? 26 : 0);
        const centerX = camera.scrollX+camera.width/2;
        const centerY = camera.scrollY+camera.height/2;
        camera.centerOn(Math.abs(centerX-focusX)<.7 ? focusX : Phaser.Math.Linear(centerX,focusX,lerp),
          Math.abs(centerY-focusY)<.7 ? focusY : Phaser.Math.Linear(centerY,focusY,lerp));
      }
      this.clampCamera();
      this.autosave += dt;
      if (this.autosave > 5) { this.save(); this.autosave = 0; }
    }
  }
  const game = new Phaser.Game({
    type:Phaser.CANVAS,parent:'island',transparent:true,
    scale:{mode:Phaser.Scale.RESIZE,width:window.innerWidth,height:window.innerHeight},
    render:{antialias:true},scene:Island
  });
  game.events.once('ready',() => game.canvas.setAttribute('aria-label','水彩島嶼，可拖曳、縮放並點選地標'));
  if (new URLSearchParams(location.search).has('verify')) window.islandGame = game;
}

start().catch(error => {
  loading.textContent = '無法開啟小熊島 · ' + error.message;
  console.error(error);
});
