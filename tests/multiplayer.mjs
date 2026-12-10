import assert from 'node:assert/strict';
import { createServer } from '../server.mjs';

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
  console.log('Multiplayer HTTP, WebSocket sync, channel isolation, chat, character locking, and disconnect tests passed.');
} finally {
  server.close();
}
