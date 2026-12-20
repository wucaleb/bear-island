import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createServer } from '../server.mjs';
import { createMultiplayer, applyWorldSync } from '../src/multiplayer.js';
import { setResidentSchedules, residentActivityFor, deriveResidentIdleAction } from '../src/activities.js';

const schedules = JSON.parse(fs.readFileSync(new URL('../assets/characters/schedules.json', import.meta.url), 'utf8'));
setResidentSchedules(schedules);

function makeMemoryStorage() {
  const store = new Map();
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => { store.set(key, String(val)); }
  };
}

function createClientViaModule(port, island, name, handlers) {
  const prevLocation = globalThis.location;
  const prevLocalStorage = globalThis.localStorage;
  const prevSessionStorage = globalThis.sessionStorage;

  const ls = makeMemoryStorage();
  ls.setItem('bear-island.mp.v1', JSON.stringify({ island, name }));
  const ss = makeMemoryStorage();

  globalThis.location = {
    protocol: 'http:',
    host: `127.0.0.1:${port}`,
    search: `?island=${encodeURIComponent(island)}`,
    href: `http://127.0.0.1:${port}/?island=${encodeURIComponent(island)}`
  };
  globalThis.localStorage = ls;
  globalThis.sessionStorage = ss;

  try {
    return createMultiplayer(handlers);
  } finally {
    if (prevLocation === undefined) delete globalThis.location;
    else globalThis.location = prevLocation;
    if (prevLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLocalStorage;
    if (prevSessionStorage === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = prevSessionStorage;
  }
}

function waitUntil(predicate, label = 'condition', timeoutMs = 2500) {
  if (predicate()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      if (predicate()) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - start >= timeoutMs) {
        clearInterval(timer);
        reject(new Error(`Timed out waiting for ${label}`));
      }
    }, 10);
  });
}

function connectClient(port, query) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?${query}`);
    const queue = [];
    const waiters = [];
    ws.addEventListener('message', event => {
      const msg = JSON.parse(event.data);
      if (waiters.length) waiters.shift()(msg);
      else queue.push(msg);
    });
    ws.addEventListener('open', () => {
      resolve({
        ws,
        send: obj => ws.send(JSON.stringify(obj)),
        next: (predicate = () => true, timeoutMs = 2000) => new Promise((res, rej) => {
          const check = msg => {
            if (predicate(msg)) { clearTimeout(timer); res(msg); return true; }
            return false;
          };
          const timer = setTimeout(() => rej(new Error('Timed out waiting for WS message')), timeoutMs);
          while (queue.length) {
            if (check(queue.shift())) return;
          }
          const waitNext = msg => {
            if (!check(msg)) waiters.push(waitNext);
          };
          waiters.push(waitNext);
        }),
        drain: () => { const items = [...queue]; queue.length = 0; return items; },
        close: () => new Promise(res => {
          if (ws.readyState === WebSocket.CLOSED) return res();
          ws.addEventListener('close', () => res(), { once: true });
          ws.close();
        })
      });
    });
    ws.addEventListener('error', reject);
  });
}

const server = createServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

try {
  // 1. Static HTTP & health check
  const home = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /mp-toggle/);

  const health = await fetch(`http://127.0.0.1:${port}/health`);
  assert.equal(health.status, 200);
  const healthJson = await health.json();
  assert.equal(healthJson.ok, true);

  // 2. Client A & B join same island channel
  const a = await connectClient(port, 'island=sunny&name=%E5%B0%8F%E6%BF%A4&bear=bear-01');
  const welcomeA = await a.next(m => m.type === 'welcome');
  assert.equal(welcomeA.island, 'sunny');
  assert.equal(welcomeA.players.length, 0);

  const b = await connectClient(port, 'island=sunny&name=%E8%83%96%E8%83%96&bear=bear-02');
  const welcomeB = await b.next(m => m.type === 'welcome');
  assert.equal(welcomeB.island, 'sunny');
  assert.equal(welcomeB.players.length, 1);
  assert.equal(welcomeB.players[0].name, '小濤');

  const joinSeenByA = await a.next(m => m.type === 'join');
  assert.equal(joinSeenByA.player.id, welcomeB.id);
  assert.equal(joinSeenByA.player.name, '胖胖');
  assert.equal(joinSeenByA.player.bear, 'bear-02');

  // 3. Movement / room state sync + seated pose sync for co-sitting
  b.send({
    type: 'state', room: 'home-2', x: 298, y: 185, facing: 'down', moving: false, seated: true,
    seatPose: { name: '看海窗座', slot: 0, x: 298, y: 126, view: 'front', facing: 'down', angle: 0 }
  });
  const stateSeenByA = await a.next(m => m.type === 'state' && m.id === welcomeB.id);
  assert.equal(stateSeenByA.room, 'home-2');
  assert.equal(stateSeenByA.seated, true);
  assert.equal(stateSeenByA.seatPose.name, '看海窗座');
  assert.equal(stateSeenByA.seatPose.slot, 0);
  assert.equal(stateSeenByA.seatPose.x, 298);
  assert.equal(stateSeenByA.seatPose.y, 126);

  // 4. Separate private channel isolation
  const c = await connectClient(port, 'island=secret&name=%E7%BE%8E%E7%BE%8E&bear=bear-03');
  const welcomeC = await c.next(m => m.type === 'welcome');
  assert.equal(welcomeC.island, 'secret');
  assert.equal(welcomeC.players.length, 0);

  // 5. Chat broadcast within channel only
  a.send({ type: 'chat', text: '哈囉大家！一起去海邊玩吧' });
  const chatA = await a.next(m => m.type === 'chat');
  const chatB = await b.next(m => m.type === 'chat');
  assert.equal(chatA.text, '哈囉大家！一起去海邊玩吧');
  assert.equal(chatB.text, '哈囉大家！一起去海邊玩吧');
  assert.equal(chatB.name, '小濤');
  await new Promise(r => setTimeout(r, 80));
  assert.equal(c.drain().length, 0, 'Private channel must not receive other channel chat');

  // 5b. Shared world weather/time sync & overhead emotes & sleeping sync
  a.send({ type: 'world', weather: 'rain', minutes: 1210 });
  const worldSeenByB = await b.next(m => m.type === 'world');
  assert.equal(worldSeenByB.weather, 'rain');
  assert.equal(worldSeenByB.minutes, 1210);

  a.send({ type: 'emote', emote: 'heart' });
  const emoteA = await a.next(m => m.type === 'emote');
  const emoteB = await b.next(m => m.type === 'emote');
  assert.equal(emoteA.emote, 'heart');
  assert.equal(emoteB.emote, 'heart');

  b.send({ type: 'state', room: 'home-2', x: 715, y: 197, facing: 'up', moving: false, seated: false, sleeping: true });
  const sleepSeenByA = await a.next(m => m.type === 'state' && m.id === welcomeB.id);
  assert.equal(sleepSeenByA.sleeping, true);

  // 6. Character locking: duplicate claim rejected, released on switch or disconnect
  b.send({ type: 'claim_bear', bear: 'bear-01' });
  const rejected = await b.next(m => m.type === 'bear_rejected');
  assert.equal(rejected.bear, 'bear-01');
  assert.equal(rejected.holder, '小濤');
  assert.equal(rejected.currentBear, 'bear-02');

  // Joining with an already-taken bear produces conflict + null bear
  const d = await connectClient(port, 'island=sunny&name=%E6%96%B0%E6%9C%8B%E5%8F%8B&bear=bear-01');
  const welcomeD = await d.next(m => m.type === 'welcome');
  assert.equal(welcomeD.bear, null);
  assert.equal(welcomeD.conflict.bear, 'bear-01');
  assert.equal(welcomeD.conflict.holder, '小濤');
  assert.ok(welcomeD.taken['bear-01']);
  assert.ok(welcomeD.taken['bear-02']);

  // Claiming bear-04 and zion (bear-05) succeeds
  d.send({ type: 'claim_bear', bear: 'bear-05' });
  const claimedZion = await d.next(m => m.type === 'bear_claimed');
  assert.equal(claimedZion.bear, 'bear-05');

  d.send({ type: 'claim_bear', bear: 'bear-04' });
  const claimedD = await d.next(m => m.type === 'bear_claimed');
  assert.equal(claimedD.bear, 'bear-04');

  // 7. Leave broadcast on disconnect frees the bear immediately
  await b.close();
  const leaveSeenByA = await a.next(m => m.type === 'leave');
  assert.equal(leaveSeenByA.id, welcomeB.id);

  // Now bear-02 is free and D can claim it!
  d.send({ type: 'claim_bear', bear: 'bear-02' });
  const claimedAfterLeave = await d.next(m => m.type === 'bear_claimed');
  assert.equal(claimedAfterLeave.bear, 'bear-02');

  // 8. Input sanitization & invalid claim / blank chat safety
  d.send({ type: 'claim_bear', bear: 'non-existent-bear' });
  d.send({ type: 'chat', text: '   ' });
  await new Promise(r => setTimeout(r, 60));
  assert.equal(d.drain().filter(m => m.type === 'bear_claimed').length, 0, 'Invalid bear id must be ignored');
  assert.equal(a.drain().filter(m => m.type === 'chat').length, 0, 'Blank chat must not broadcast');

  // Racing state sync on park track
  d.send({ type: 'state', room: 'park', x: 230, y: 400, facing: 'right', moving: true, seated: false });
  const parkSync = await a.next(m => m.type === 'state' && m.id === welcomeD.id && m.room === 'park');
  assert.equal(parkSync.moving, true);
  assert.equal(parkSync.x, 230);

  await a.close();
  await c.close();
  await d.close();

  // 9. Client createMultiplayer world sync: remote weather change -> onWorldSync + resident visibility
  const makeWorldHarness = (portNum, island, name, initialState) => {
    const state = { ...initialState };
    const worldEvents = [];
    const peerEvents = [];
    const statusEvents = [];
    let visibilitySyncs = 0;
    const syncResidentVisibility = () => { visibilitySyncs += 1; };

    const mp = createClientViaModule(portNum, island, name, {
      onStatus: status => statusEvents.push(status),
      onPeerUpdate: peer => peerEvents.push(peer),
      onWorldSync: (world, isInitial) => {
        const result = applyWorldSync(state, world);
        if (result.changed) syncResidentVisibility();
        worldEvents.push({ world, isInitial, result });
      }
    });
    return { mp, state, worldEvents, peerEvents, statusEvents, getSyncs: () => visibilitySyncs };
  };

  const hA = makeWorldHarness(port, 'sync-world', '小濤', { weather: 'sunny', minutes: 740, election: { mayorId: 'bear-02' } });
  const hB = makeWorldHarness(port, 'sync-world', '胖胖', { weather: 'sunny', minutes: 740, election: { mayorId: 'bear-02' } });
  await waitUntil(() => hA.mp.connected && hB.mp.connected, 'mp A & B connected');

  // At sunny 740, bear-05 is outdoors on the island and bear-01 is at park
  assert.equal(residentActivityFor('bear-05', hB.state).room, 'island');
  assert.equal(residentActivityFor('bear-01', hB.state).room, 'park');

  hA.mp.sendWorld({ weather: 'rain', minutes: 740 });
  await waitUntil(() => hB.state.weather === 'rain', 'B receives rain sync');
  assert.equal(hB.getSyncs(), 1, 'onWorldSync must trigger syncResidentVisibility on weather change');
  assert.equal(hB.worldEvents.at(-1).isInitial, false);
  assert.equal(residentActivityFor('bear-05', hB.state).room, 'grocer', 'bear-05 shelters indoors in grocer on rain');
  assert.equal(residentActivityFor('bear-01', hB.state).room, 'cafe', 'bear-01 shelters indoors in cafe on rain');

  // Late joiner receives initial world state via welcome.world with isInitial=true
  const hC = makeWorldHarness(port, 'sync-world', '美美', { weather: 'sunny', minutes: 495, election: { mayorId: 'bear-02' } });
  await waitUntil(() => hC.mp.connected && hC.worldEvents.length >= 1, 'C receives initial world sync');
  assert.equal(hC.worldEvents[0].isInitial, true);
  assert.equal(hC.state.weather, 'rain');
  assert.equal(hC.state.minutes, 740);
  assert.equal(hC.getSyncs(), 1);
  assert.equal(residentActivityFor('bear-05', hC.state).room, 'grocer');

  // Switching back to sunny restores outdoor visibility
  hA.mp.sendWorld({ weather: 'sunny', minutes: 740 });
  await waitUntil(() => hB.state.weather === 'sunny' && hC.state.weather === 'sunny', 'B & C restore sunny');
  assert.equal(residentActivityFor('bear-05', hB.state).room, 'island');
  assert.equal(residentActivityFor('bear-05', hC.state).room, 'island');

  // 10. Time-of-day advance sync (374 -> 740 -> 1080 -> 1250 + wraparound)
  const expectedIslandBears = [
    [374, ['bear-01', 'bear-03']],
    [740, ['bear-05']],
    [1080, ['bear-04']],
    [1250, []]
  ];
  const allBears = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];
  for (const [mins, onIsland] of expectedIslandBears) {
    const prevSyncs = hB.getSyncs();
    hA.mp.sendWorld({ weather: 'sunny', minutes: mins });
    await waitUntil(() => hB.state.minutes === mins, `time sync to ${mins}`);
    assert.ok(hB.getSyncs() > prevSyncs, `syncResidentVisibility must fire on time advance to ${mins}`);
    const actualOnIsland = allBears.filter(id => residentActivityFor(id, hB.state).room === 'island');
    assert.deepEqual(actualOnIsland, onIsland, `Unexpected island residents at minutes=${mins}`);
    await waitUntil(() => hC.state.minutes === mins, `C time sync to ${mins}`);
    for (const id of allBears) {
      assert.deepEqual(
        deriveResidentIdleAction(id, hB.state, { room: 'island' }),
        deriveResidentIdleAction(id, hC.state, { room: 'island' }),
        `Consistent idle micro-action for ${id} at minutes=${mins}`
      );
    }
  }

  // Wraparound normalization (> 1440 and < 0)
  hA.mp.sendWorld({ weather: 'sunny', minutes: 1500 });
  await waitUntil(() => hB.state.minutes === 60, 'wrap > 1440 to 60');
  hA.mp.sendWorld({ weather: 'sunny', minutes: -60 });
  await waitUntil(() => hB.state.minutes === 1380, 'wrap < 0 to 1380');

  // 11. Player entering and leaving indoor rooms sync via createMultiplayer
  hA.mp.publish({ name: '小濤', bear: 'bear-01', room: 'island', x: 430, y: 350, facing: 'down', moving: false }, true);
  await waitUntil(() => hB.mp.peers.some(p => p.id === hA.mp.selfId && p.room === 'island'), 'B sees A on island');

  hA.mp.publish({ name: '小濤', bear: 'bear-01', room: 'cafe', x: 450, y: 239, facing: 'up', moving: false }, true);
  await waitUntil(() => hB.mp.peers.some(p => p.id === hA.mp.selfId && p.room === 'cafe' && p.x === 450), 'B sees A enter cafe');

  hA.mp.publish({ name: '小濤', bear: 'bear-01', room: 'hall-3f', x: 447, y: 174, facing: 'down', moving: false }, true);
  await waitUntil(() => hB.mp.peers.some(p => p.id === hA.mp.selfId && p.room === 'hall-3f'), 'B sees A move to hall-3f');

  hA.mp.publish({ name: '小濤', bear: 'bear-01', room: 'island', x: 520, y: 290, facing: 'down', moving: true }, true);
  await waitUntil(() => hB.mp.peers.some(p => p.id === hA.mp.selfId && p.room === 'island' && p.x === 520), 'B sees A exit back to island');

  hA.mp.dispose();
  hB.mp.dispose();
  hC.mp.dispose();

  // Direct WS join with valid indoor room preserves room
  const indoorJoiner = await connectClient(port, 'island=room-check&name=%E5%B0%8F%E6%BF%A4&bear=bear-01&room=bakery');
  const indoorWatcher = await connectClient(port, 'island=room-check&name=%E8%83%96%E8%83%96&bear=bear-02');
  const welcomeWatcher = await indoorWatcher.next(m => m.type === 'welcome');
  assert.equal(welcomeWatcher.players[0].room, 'bakery');
  indoorJoiner.send({ type: 'state', room: 'clothing-shop', x: 450, y: 245, facing: 'down', moving: false });
  const clothingState = await indoorWatcher.next(m => m.type === 'state' && m.room === 'clothing-shop');
  assert.equal(clothingState.x, 450);
  await indoorJoiner.close();
  await indoorWatcher.close();

  // 12. Invalid sync data (unknown weather, bad minutes, prototype keys, unknown rooms) safely ignored
  const invA = await connectClient(port, 'island=invalid-sync&name=%E5%B0%8F%E6%BF%A4&bear=bear-01&room=unknown-dungeon');
  const welcomeInvA = await invA.next(m => m.type === 'welcome');
  assert.equal(welcomeInvA.world, null);

  const invB = await connectClient(port, 'island=invalid-sync&name=%E8%83%96%E8%83%96&bear=bear-02');
  const welcomeInvB = await invB.next(m => m.type === 'welcome');
  assert.equal(welcomeInvB.players[0].room, 'island', 'Unknown query room must fall back to island');

  // Completely invalid world payloads must not broadcast or corrupt channel world
  invA.send({ type: 'world', weather: 'typhoon', minutes: 'not-a-number' });
  invA.send({ type: 'world', weather: 'constructor', minutes: null });
  invA.send({ type: 'world', weather: '__proto__', minutes: Infinity });
  await new Promise(r => setTimeout(r, 60));
  assert.equal(invB.drain().filter(m => m.type === 'world').length, 0, 'Invalid world sync must be ignored without broadcast');

  // Partial valid payload ignores invalid weather while accepting finite minutes
  invA.send({ type: 'world', weather: 'typhoon', minutes: 600 });
  const partialWorld = await invB.next(m => m.type === 'world');
  assert.equal(partialWorld.weather, undefined);
  assert.equal(partialWorld.minutes, 600);

  // Unknown room updates in state must be ignored without overwriting valid room
  invA.send({ type: 'state', room: 'cafe', x: 300, y: 210 });
  const cafeState = await invB.next(m => m.type === 'state' && m.id === welcomeInvA.id);
  assert.equal(cafeState.room, 'cafe');

  for (const badRoom of ['nonexistent-room', '../../etc/passwd', '', null, '   ']) {
    invA.send({ type: 'state', room: badRoom, x: 310, y: 220 });
    const afterBadRoom = await invB.next(m => m.type === 'state' && m.id === welcomeInvA.id);
    assert.equal(afterBadRoom.room, 'cafe', `Unknown room ${String(badRoom)} must not overwrite valid room`);
  }

  // Client applyWorldSync helper safety checks
  const clientState = { weather: 'sunny', minutes: 495 };
  assert.deepEqual(applyWorldSync(clientState, null), { changed: false, weatherChanged: false, minutesChanged: false });
  assert.deepEqual(applyWorldSync(clientState, { weather: 'typhoon', minutes: Number.NaN }), { changed: false, weatherChanged: false, minutesChanged: false });
  assert.deepEqual(applyWorldSync(clientState, { weather: 'constructor', minutes: Infinity }), { changed: false, weatherChanged: false, minutesChanged: false });
  assert.deepEqual(applyWorldSync(clientState, { weather: 'toString', minutes: '900' }), { changed: false, weatherChanged: false, minutesChanged: false });
  assert.equal(clientState.weather, 'sunny');
  assert.equal(clientState.minutes, 495);
  assert.deepEqual(applyWorldSync(clientState, { weather: 'cloudy', minutes: 900 }), { changed: true, weatherChanged: true, minutesChanged: true });
  assert.equal(clientState.weather, 'cloudy');
  assert.equal(clientState.minutes, 900);

  // 13. Regression guard: src/main.js onWorldSync uses applyWorldSync and calls syncResidentVisibility()
  const mainJs = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(mainJs, /onWorldSync\s*:\s*\(\s*world\s*,\s*isInitial\s*\)\s*=>\s*\{[\s\S]*?applyWorldSync\(\s*state\s*,\s*world\s*\)[\s\S]*?this\.syncResidentVisibility\(\)/, 'main.js onWorldSync must apply world sync and update resident visibility');

  // 14. Clothing outfit sync round-trip, unequipping, unknown ID sanitization, and legacy client compatibility (#126)
  const mpOutfitA = makeWorldHarness(port, 'outfit-room', '小濤', { weather: 'sunny', minutes: 495 });
  const mpOutfitB = makeWorldHarness(port, 'outfit-room', '胖胖', { weather: 'sunny', minutes: 495 });
  await waitUntil(() => mpOutfitA.mp.connected && mpOutfitB.mp.connected, 'outfit A & B connected');

  mpOutfitA.mp.publish({
    name: '小濤', bear: 'bear-01', room: 'clothing-shop', x: 450, y: 245, facing: 'down', moving: false,
    outfit: { hat: 'straw-hat', scarf: 'moss-check-scarf' }
  }, true);
  await waitUntil(
    () => mpOutfitB.mp.peers.some(p => p.id === mpOutfitA.mp.selfId && p.outfit?.hat === 'straw-hat' && p.outfit?.scarf === 'moss-check-scarf'),
    'B receives A outfit round-trip'
  );

  // Changing only outfit (no x/y change, non-forced publish after throttle window) still bypasses sig dedup
  await new Promise(r => setTimeout(r, 75));
  mpOutfitA.mp.publish({
    name: '小濤', bear: 'bear-01', room: 'clothing-shop', x: 450, y: 245, facing: 'down', moving: false,
    outfit: { hat: 'berry-beanie', scarf: null }
  }, false);
  await waitUntil(
    () => mpOutfitB.mp.peers.some(p => p.id === mpOutfitA.mp.selfId && p.outfit?.hat === 'berry-beanie' && p.outfit?.scarf === null),
    'B receives A outfit change without position movement'
  );

  // Unequipping all accessories clears peer outfit cleanly
  mpOutfitA.mp.publish({
    name: '小濤', bear: 'bear-01', room: 'clothing-shop', x: 450, y: 245, facing: 'down', moving: false,
    outfit: { hat: null, scarf: null }
  }, true);
  await waitUntil(
    () => mpOutfitB.mp.peers.some(p => p.id === mpOutfitA.mp.selfId && p.outfit === null),
    'B receives A unequipped outfit'
  );

  mpOutfitA.mp.dispose();
  mpOutfitB.mp.dispose();

  // Direct WS sanitization of invalid/malicious outfit payloads + legacy client without outfit field
  const rawOutfitA = await connectClient(port, 'island=outfit-sanitize&name=%E5%B0%8F%E6%BF%A4&bear=bear-01');
  const welcomeRawOutfitA = await rawOutfitA.next(m => m.type === 'welcome');
  const rawOutfitB = await connectClient(port, 'island=outfit-sanitize&name=%E8%83%96%E8%83%96&bear=bear-02');
  const welcomeRawOutfitB = await rawOutfitB.next(m => m.type === 'welcome');
  assert.equal(welcomeRawOutfitB.players[0].outfit, null, 'legacy client without outfit defaults to null');

  // Legacy client state update without outfit leaves outfit null without error
  rawOutfitA.send({ type: 'state', room: 'clothing-shop', x: 450, y: 245, facing: 'down', moving: false });
  const legacyStateMsg = await rawOutfitB.next(m => m.type === 'state' && m.id === welcomeRawOutfitA.id);
  assert.equal(legacyStateMsg.outfit, null);

  // Malicious / unknown / cross-category outfit fields get sanitized cleanly
  rawOutfitA.send({
    type: 'state',
    room: 'clothing-shop',
    x: 450,
    y: 245,
    outfit: { hat: 'moss-check-scarf', scarf: 'unknown-scarf', __proto__: { polluted: true }, hacked: 'straw-hat' }
  });
  const sanitizedBadOutfitMsg = await rawOutfitB.next(m => m.type === 'state' && m.id === welcomeRawOutfitA.id);
  assert.equal(sanitizedBadOutfitMsg.outfit, null);
  assert.equal(({}).polluted, undefined);

  rawOutfitA.send({
    type: 'state',
    room: 'clothing-shop',
    x: 450,
    y: 245,
    outfit: { hat: 'sakura-beret', scarf: 'snowpine-scarf' }
  });
  const seasonalValidOutfitMsg = await rawOutfitB.next(m => m.type === 'state' && m.id === welcomeRawOutfitA.id);
  assert.deepEqual(seasonalValidOutfitMsg.outfit, { hat: 'sakura-beret', scarf: 'snowpine-scarf' });

  rawOutfitA.send({
    type: 'state',
    room: 'clothing-shop',
    x: 450,
    y: 245,
    outfit: { hat: 'seabreeze-beret', scarf: 'bad-id' }
  });
  const partialValidOutfitMsg = await rawOutfitB.next(m => m.type === 'state' && m.id === welcomeRawOutfitA.id);
  assert.deepEqual(partialValidOutfitMsg.outfit, { hat: 'seabreeze-beret', scarf: null });

  await rawOutfitA.close();
  await rawOutfitB.close();

  await invA.close();
  await invB.close();
  console.log('Multiplayer HTTP, WebSocket sync, channel isolation, chat, character locking, world sync, room sync, outfit sync, and invalid input tests passed.');
} finally {
  server.close();
}
