import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

// Minimal, standards-compliant RFC 6455 WebSocket framing (text, ping, pong, close).
function encodeFrame(opcode, payloadBuffer) {
  const len = payloadBuffer.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payloadBuffer]);
}

function createWsPeer(socket, onMessage, onClose) {
  let buffer = Buffer.alloc(0);
  let closed = false;
  let alive = true;

  const sendRaw = (opcode, data) => {
    if (closed || socket.destroyed || !socket.writable) return;
    const payload = Buffer.isBuffer(data) ? data : Buffer.from(String(data ?? ''), 'utf8');
    try { socket.write(encodeFrame(opcode, payload)); } catch {}
  };

  const sendJson = obj => sendRaw(0x1, JSON.stringify(obj));

  const close = () => {
    if (closed) return;
    closed = true;
    try { sendRaw(0x8, Buffer.alloc(0)); } catch {}
    try { socket.end(); } catch {}
    onClose();
  };

  socket.on('data', chunk => {
    if (closed) return;
    buffer = Buffer.concat([buffer, chunk]);
    if (buffer.length > 65536) { close(); return; }

    while (buffer.length >= 2) {
      const b0 = buffer[0];
      const b1 = buffer[1];
      const opcode = b0 & 0x0f;
      const masked = Boolean(b1 & 0x80);
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        const bigLen = buffer.readBigUInt64BE(2);
        if (bigLen > 32768n) { close(); return; }
        payloadLen = Number(bigLen);
        offset = 10;
      }

      if (payloadLen > 32768) { close(); return; }
      const frameLen = offset + (masked ? 4 : 0) + payloadLen;
      if (buffer.length < frameLen) return;

      let payload = buffer.subarray(offset + (masked ? 4 : 0), frameLen);
      if (masked) {
        const mask = buffer.subarray(offset, offset + 4);
        const unmasked = Buffer.alloc(payloadLen);
        for (let i = 0; i < payloadLen; i++) unmasked[i] = payload[i] ^ mask[i & 3];
        payload = unmasked;
      }
      buffer = buffer.subarray(frameLen);

      if (opcode === 0x8) { close(); return; }
      if (opcode === 0x9) { sendRaw(0xA, payload); continue; }
      if (opcode === 0xA) { alive = true; continue; }
      if (opcode === 0x1) {
        alive = true;
        try { onMessage(JSON.parse(payload.toString('utf8'))); } catch {}
      }
    }
  });

  socket.on('close', () => { if (!closed) { closed = true; onClose(); } });
  socket.on('error', () => { if (!closed) { closed = true; onClose(); } });

  return {
    sendJson,
    ping() {
      if (!alive) { close(); return; }
      alive = false;
      sendRaw(0x9, Buffer.alloc(0));
    },
    close
  };
}

// Island channels: channelName -> Map<clientId, ClientRecord>
const channels = new Map();
const channelWorlds = new Map();
let nextId = 1;

const VALID_BEARS = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];
const VALID_WEATHERS = ['sunny', 'cloudy', 'rain'];
const VALID_EMOTES = ['wave', 'heart', 'music', 'sleepy', 'sparkle'];
const VALID_ROOMS = new Set([
  'island',
  ...JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/interiors/rooms.json'), 'utf8'))
]);
const CLOTHING_CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/characters/clothing.json'), 'utf8'));
const VALID_CLOTHING_CATEGORIES = new Set((CLOTHING_CATALOG.categories ?? []).map(c => c.id));
const CLOTHING_BY_ID = new Map((CLOTHING_CATALOG.items ?? []).map(item => [item.id, item]));
const sanitizeIsland = raw => {
  const cleaned = String(raw || 'main').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return cleaned || 'main';
};
const sanitizeName = raw => String(raw || '').trim().slice(0, 14) || '島上旅人';
const sanitizeBear = raw => VALID_BEARS.includes(raw) ? raw : null;
const sanitizeFacing = raw => ['up', 'down', 'left', 'right'].includes(raw) ? raw : 'down';
const parseValidRoom = raw => {
  const cleaned = String(raw || '').trim().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return VALID_ROOMS.has(cleaned) ? cleaned : null;
};
const sanitizeRoom = raw => parseValidRoom(raw) || 'island';
const sanitizeSeatPose = raw => {
  if (!raw || typeof raw !== 'object') return null;
  if (!Number.isFinite(raw.x) || !Number.isFinite(raw.y)) return null;
  const view = ['front', 'frontLeft'].includes(raw.view) ? raw.view : null;
  const facing = ['up', 'down', 'left', 'right'].includes(raw.facing) ? raw.facing : 'down';
  const angle = Number.isFinite(raw.angle) ? Math.max(-45, Math.min(45, Math.round(raw.angle))) : 0;
  const slot = Number.isInteger(raw.slot) && raw.slot >= 0 && raw.slot <= 3 ? raw.slot : 0;
  const name = String(raw.name || '').trim().slice(0, 24);
  return {
    name,
    slot,
    x: Math.round(raw.x * 10) / 10,
    y: Math.round(raw.y * 10) / 10,
    view,
    facing,
    angle
  };
};
const sanitizeOutfit = raw => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const clean = {};
  let hasAny = false;
  for (const cat of VALID_CLOTHING_CATEGORIES) {
    const val = Object.hasOwn(raw, cat) ? raw[cat] : null;
    const item = typeof val === 'string' && val !== '__proto__' ? CLOTHING_BY_ID.get(val) : null;
    if (item && item.category === cat) {
      clean[cat] = item.id;
      hasAny = true;
    } else {
      clean[cat] = null;
    }
  }
  return hasAny ? clean : null;
};

function findBearHolder(channel, bearId, exceptId = null) {
  if (!bearId) return null;
  for (const [id, c] of channel.entries()) {
    if (id !== exceptId && c.bear === bearId) return c;
  }
  return null;
}

function takenBearsMap(channel, exceptId = null) {
  const taken = {};
  for (const [id, c] of channel.entries()) {
    if (id !== exceptId && c.bear) taken[c.bear] = { id, name: c.name };
  }
  return taken;
}

function getChannel(name) {
  let ch = channels.get(name);
  if (!ch) {
    ch = new Map();
    channels.set(name, ch);
  }
  return ch;
}

function broadcast(channel, message, exceptId = null) {
  for (const [id, client] of channel.entries()) {
    if (id !== exceptId) client.peer.sendJson(message);
  }
}

function publicPlayer(client) {
  const { id, name, bear, room, x, y, facing, moving, seated, seatPose, sleeping, racing, outfit } = client;
  return { id, name, bear, room, x, y, facing, moving, seated, seatPose, sleeping, racing, outfit: outfit ?? null };
}

function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let relPath = decodeURIComponent(url.pathname);
  if (relPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, channels: channels.size }));
    return;
  }
  if (relPath === '/') relPath = '/index.html';
  const resolved = path.resolve(ROOT, '.' + relPath);
  if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    const noCache = ['.html', '.js', '.mjs', '.css', '.json'].includes(ext);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': noCache ? 'no-store, no-cache, must-revalidate' : 'no-cache'
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

export function createServer() {
  const server = http.createServer(serveStatic);

  server.on('upgrade', (req, socket) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname !== '/ws') {
      socket.destroy();
      return;
    }
    const key = req.headers['sec-websocket-key'];
    if (!key) {
      socket.destroy();
      return;
    }
    const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );

    const island = sanitizeIsland(url.searchParams.get('island'));
    const channel = getChannel(island);
    const sid = String(url.searchParams.get('sid') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    // Evict any ghost/previous connection from the exact same browser tab (e.g., F5 refresh or 4G reconnect)
    if (sid) {
      for (const [oldId, oldClient] of [...channel.entries()]) {
        if (oldClient.sid === sid) {
          channel.delete(oldId);
          oldClient.evicted = true;
          try { oldClient.peer.close(); } catch {}
          broadcast(channel, { type: 'leave', id: oldId });
        }
      }
    }
    const id = 'p' + (nextId++);
    const requestedBear = sanitizeBear(url.searchParams.get('bear'));
    const initialHolder = findBearHolder(channel, requestedBear, id);
    const client = {
      id,
      sid,
      island,
      name: sanitizeName(url.searchParams.get('name')),
      bear: initialHolder ? null : requestedBear,
      room: sanitizeRoom(url.searchParams.get('room')),
      x: 430,
      y: 350,
      facing: 'down',
      moving: false,
      seated: false,
      seatPose: null,
      sleeping: false,
      outfit: null,
      lastChat: 0,
      lastEmote: 0,
      peer: null
    };

    const peer = createWsPeer(
      socket,
      msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'claim_bear') {
          const wanted = sanitizeBear(msg.bear);
          if (!wanted) return;
          const holder = findBearHolder(channel, wanted, id);
          if (holder) {
            peer.sendJson({
              type: 'bear_rejected',
              bear: wanted,
              holder: holder.name,
              currentBear: client.bear,
              taken: takenBearsMap(channel, id)
            });
            return;
          }
          client.bear = wanted;
          if (msg.name !== undefined) client.name = sanitizeName(msg.name);
          peer.sendJson({
            type: 'bear_claimed',
            bear: wanted,
            taken: takenBearsMap(channel, id)
          });
          broadcast(channel, { type: 'state', ...publicPlayer(client) }, id);
        } else if (msg.type === 'hello' || msg.type === 'state') {
          if (msg.name !== undefined) client.name = sanitizeName(msg.name);
          if (msg.bear !== undefined) {
            const wanted = sanitizeBear(msg.bear);
            if (wanted && wanted !== client.bear) {
              const holder = findBearHolder(channel, wanted, id);
              if (holder) {
                peer.sendJson({
                  type: 'bear_rejected',
                  bear: wanted,
                  holder: holder.name,
                  currentBear: client.bear,
                  taken: takenBearsMap(channel, id)
                });
              } else {
                client.bear = wanted;
              }
            }
          }
          if (msg.room !== undefined) {
            const nextRoom = parseValidRoom(msg.room);
            if (nextRoom) client.room = nextRoom;
          }
          if (Number.isFinite(msg.x)) client.x = Math.round(msg.x * 10) / 10;
          if (Number.isFinite(msg.y)) client.y = Math.round(msg.y * 10) / 10;
          if (msg.facing !== undefined) client.facing = sanitizeFacing(msg.facing);
          if (typeof msg.moving === 'boolean') client.moving = msg.moving;
          if (typeof msg.seated === 'boolean') client.seated = msg.seated;
          if (typeof msg.sleeping === 'boolean') client.sleeping = msg.sleeping;
          if (typeof msg.racing === 'boolean') client.racing = msg.racing;
          if (msg.seatPose !== undefined) client.seatPose = client.seated ? sanitizeSeatPose(msg.seatPose) : null;
          else if (!client.seated) client.seatPose = null;
          if (msg.outfit !== undefined) client.outfit = sanitizeOutfit(msg.outfit);
          broadcast(channel, { type: 'state', ...publicPlayer(client) }, id);
        } else if (msg.type === 'world') {
          const hasWeather = VALID_WEATHERS.includes(msg.weather);
          const hasMinutes = Number.isFinite(msg.minutes);
          if (!hasWeather && !hasMinutes) return;
          const prev = channelWorlds.get(island) || {};
          const next = { ...prev };
          if (hasWeather) next.weather = msg.weather;
          if (hasMinutes) next.minutes = ((msg.minutes % 1440) + 1440) % 1440;
          channelWorlds.set(island, next);
          broadcast(channel, { type: 'world', by: client.name, ...next }, id);
        } else if (msg.type === 'emote') {
          const now = Date.now();
          if (now - client.lastEmote < 300) return;
          if (!VALID_EMOTES.includes(msg.emote)) return;
          client.lastEmote = now;
          broadcast(channel, { type: 'emote', id, name: client.name, room: client.room, emote: msg.emote, ts: now });
        } else if (msg.type === 'chat') {
          const now = Date.now();
          if (now - client.lastChat < 350) return;
          const text = String(msg.text || '').trim().slice(0, 80);
          if (!text) return;
          client.lastChat = now;
          broadcast(channel, {
            type: 'chat',
            id,
            name: client.name,
            bear: client.bear,
            room: client.room,
            text,
            ts: now
          });
        }
      },
      () => {
        if (client.evicted) return;
        channel.delete(id);
        broadcast(channel, { type: 'leave', id });
        if (channel.size === 0) {
          channels.delete(island);
          channelWorlds.delete(island);
        }
      }
    );

    client.peer = peer;
    channel.set(id, client);

    peer.sendJson({
      type: 'welcome',
      id,
      island,
      bear: client.bear,
      conflict: initialHolder ? { bear: requestedBear, holder: initialHolder.name } : null,
      taken: takenBearsMap(channel, id),
      world: channelWorlds.get(island) || null,
      players: [...channel.values()].filter(p => p.id !== id).map(publicPlayer)
    });
    broadcast(channel, { type: 'join', player: publicPlayer(client) }, id);
  });

  const heartbeat = setInterval(() => {
    for (const channel of channels.values()) {
      for (const client of channel.values()) client.peer.ping();
    }
  }, 10000);
  heartbeat.unref();

  server.on('close', () => clearInterval(heartbeat));
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`Bear Island multiplayer server listening on http://${HOST === '0.0.0.0' ? '127.0.0.1' : HOST}:${PORT}`);
  });
}
