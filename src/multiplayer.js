const mpKey = 'bear-island.mp.v1';
const MP_VALID_WEATHERS = ['sunny', 'cloudy', 'rain'];

export function applyWorldSync(state, world) {
  if (!state || !world || typeof world !== 'object') {
    return { changed: false, weatherChanged: false, minutesChanged: false };
  }
  let weatherChanged = false;
  let minutesChanged = false;
  if (typeof world.weather === 'string' && MP_VALID_WEATHERS.includes(world.weather) && state.weather !== world.weather) {
    state.weather = world.weather;
    weatherChanged = true;
  }
  if (Number.isFinite(world.minutes)) {
    const normalized = ((world.minutes % 1440) + 1440) % 1440;
    if (state.minutes !== normalized) {
      state.minutes = normalized;
      minutesChanged = true;
    }
  }
  return {
    changed: weatherChanged || minutesChanged,
    weatherChanged,
    minutesChanged
  };
}

const cleanIsland = raw => {
  const cleaned = String(raw || 'main').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return cleaned || 'main';
};

function readPrefs() {
  const params = new URLSearchParams(location.search);
  const urlIsland = params.get('island');
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(mpKey)) || {}; } catch {}
  return {
    name: typeof stored.name === 'string' ? stored.name.trim().slice(0, 14) : '',
    island: cleanIsland(urlIsland || stored.island || 'main')
  };
}

function writePrefs(prefs) {
  try { localStorage.setItem(mpKey, JSON.stringify(prefs)); } catch {}
}

function tabSessionId() {
  try {
    let sid = sessionStorage.getItem('bear-island.sid.v1');
    if (!sid) {
      sid = 's' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      sessionStorage.setItem('bear-island.sid.v1', sid);
    }
    return sid;
  } catch {
    return 's' + Math.random().toString(36).slice(2, 10);
  }
}

export function createMultiplayer(handlers) {
  const prefs = readPrefs();
  const sid = tabSessionId();
  const peers = new Map();
  let ws = null;
  let selfId = null;
  let connected = false;
  let reconnectTimer = null;
  let retryMs = 1500;
  let lastSentAt = 0;
  let lastSignature = '';
  let lastSnapshot = null;
  let disposed = false;

  const canConnect = () => location.protocol === 'http:' || location.protocol === 'https:';

  const computeTaken = () => {
    const taken = {};
    for (const p of peers.values()) {
      if (p.bear) taken[p.bear] = { id: p.id, name: p.name || '島上旅人' };
    }
    return taken;
  };

  const emitStatus = () => {
    handlers.onStatus?.({
      connected,
      id: selfId,
      island: prefs.island,
      name: prefs.name,
      count: peers.size + 1,
      peers: [...peers.values()],
      taken: computeTaken()
    });
  };

  const send = obj => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(obj));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  };

  const connect = () => {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    if (disposed || !canConnect()) {
      emitStatus();
      return;
    }
    if (ws) {
      const prev = ws;
      ws = null;
      try { prev.close(); } catch {}
    }
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const qs = new URLSearchParams({ island: prefs.island, sid });
    if (prefs.name || lastSnapshot?.name) qs.set('name', prefs.name || lastSnapshot.name);
    if (lastSnapshot?.bear) qs.set('bear', lastSnapshot.bear);
    if (lastSnapshot?.room) qs.set('room', lastSnapshot.room);
    const url = `${proto}//${location.host}/ws?${qs.toString()}`;
    let socket;
    try {
      socket = new WebSocket(url);
    } catch {
      emitStatus();
      return;
    }
    ws = socket;

    socket.addEventListener('open', () => {
      if (ws !== socket) return;
      connected = true;
      retryMs = 1500;
      if (lastSnapshot) send({ type: 'hello', ...lastSnapshot, name: prefs.name || lastSnapshot.name });
      emitStatus();
    });

    socket.addEventListener('message', event => {
      if (ws !== socket) return;
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      if (msg.type === 'welcome') {
        selfId = msg.id;
        prefs.island = cleanIsland(msg.island || prefs.island);
        peers.clear();
        for (const p of msg.players ?? []) {
          peers.set(p.id, p);
          handlers.onPeerUpdate?.(p);
        }
        emitStatus();
        if (msg.world) handlers.onWorldSync?.(msg.world, true);
        if (msg.conflict) handlers.onBearConflict?.(msg.conflict, msg.taken || computeTaken());
      } else if (msg.type === 'world') {
        handlers.onWorldSync?.(msg, false);
      } else if (msg.type === 'emote' && msg.emote) {
        handlers.onEmote?.({ ...msg, isSelf: msg.id === selfId });
      } else if (msg.type === 'join' && msg.player) {
        peers.set(msg.player.id, msg.player);
        handlers.onPeerUpdate?.(msg.player);
        handlers.onPeerJoin?.(msg.player);
        emitStatus();
      } else if (msg.type === 'state' && msg.id) {
        const prev = peers.get(msg.id);
        const updated = { ...prev, ...msg };
        peers.set(msg.id, updated);
        handlers.onPeerUpdate?.(updated);
        if (!prev || prev.room !== updated.room || prev.name !== updated.name || prev.bear !== updated.bear) {
          emitStatus();
        }
      } else if (msg.type === 'leave' && msg.id) {
        const gone = peers.get(msg.id);
        peers.delete(msg.id);
        handlers.onPeerLeave?.(msg.id, gone);
        emitStatus();
      } else if (msg.type === 'bear_claimed') {
        handlers.onBearClaimed?.(msg);
      } else if (msg.type === 'bear_rejected') {
        handlers.onBearRejected?.(msg);
        emitStatus();
      } else if (msg.type === 'chat' && msg.text) {
        handlers.onChat?.({ ...msg, isSelf: msg.id === selfId });
      }
    });

    const handleDisconnect = () => {
      if (ws !== socket) return;
      const wasConnected = connected;
      connected = false;
      ws = null;
      if (wasConnected) {
        for (const id of [...peers.keys()]) {
          const gone = peers.get(id);
          peers.delete(id);
          handlers.onPeerLeave?.(id, gone);
        }
        emitStatus();
      }
      if (!disposed) {
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(connect, retryMs);
        retryMs = Math.min(8000, Math.round(retryMs * 1.6));
      }
    };

    socket.addEventListener('close', handleDisconnect);
    socket.addEventListener('error', () => {
      if (ws !== socket) return;
      try { socket.close(); } catch {}
    });
  };

  connect();

  return {
    get prefs() { return { ...prefs }; },
    get connected() { return connected; },
    get selfId() { return selfId; },
    get peers() { return [...peers.values()]; },
    get taken() { return computeTaken(); },
    isBearTaken(bearId) { return computeTaken()[bearId] || null; },
    claimBear(bearId, fallbackName) {
      if (!bearId) return;
      if (connected && send({ type: 'claim_bear', bear: bearId, name: prefs.name || fallbackName })) {
        return;
      }
      handlers.onBearClaimed?.({ bear: bearId, taken: {} });
    },
    inviteUrl() {
      const url = new URL(location.href);
      url.searchParams.set('island', prefs.island);
      return url.toString();
    },
    setName(name) {
      prefs.name = String(name || '').trim().slice(0, 14);
      writePrefs(prefs);
      if (lastSnapshot) {
        lastSnapshot = { ...lastSnapshot, name: prefs.name || lastSnapshot.name };
        send({ type: 'state', ...lastSnapshot });
      }
      emitStatus();
    },
    setIsland(island) {
      const next = cleanIsland(island);
      if (next === prefs.island && connected) return;
      prefs.island = next;
      writePrefs(prefs);
      for (const id of [...peers.keys()]) {
        const gone = peers.get(id);
        peers.delete(id);
        handlers.onPeerLeave?.(id, gone);
      }
      if (canConnect()) {
        try {
          const url = new URL(location.href);
          url.searchParams.set('island', prefs.island);
          history.replaceState(null, '', url.toString());
        } catch {}
        retryMs = 1500;
        connect();
      } else {
        emitStatus();
      }
    },
    publish(snapshot, force = false) {
      const effectiveName = prefs.name || snapshot.name || '島上旅人';
      const next = {
        name: effectiveName,
        bear: snapshot.bear,
        room: snapshot.room,
        x: Math.round(snapshot.x * 10) / 10,
        y: Math.round(snapshot.y * 10) / 10,
        facing: snapshot.facing,
        moving: Boolean(snapshot.moving),
        seated: Boolean(snapshot.seated),
        sleeping: Boolean(snapshot.sleeping),
        racing: Boolean(snapshot.racing),
        seatPose: snapshot.seated && snapshot.seatPose ? snapshot.seatPose : null
      };
      if (snapshot.outfit !== undefined) next.outfit = snapshot.outfit;
      lastSnapshot = next;
      if (!connected) return;
      const now = performance.now();
      const seatSig = next.seatPose ? `${next.seatPose.name}:${next.seatPose.slot}:${Math.round(next.seatPose.x)},${Math.round(next.seatPose.y)}` : '';
      const outfitSig = next.outfit && typeof next.outfit === 'object'
        ? Object.keys(next.outfit).sort().filter(k => typeof next.outfit[k] === 'string' && next.outfit[k]).map(k => `${k}:${next.outfit[k]}`).join(',')
        : '';
      const sig = `${next.room}|${next.bear}|${next.name}|${next.facing}|${next.moving}|${next.seated}|${next.sleeping}|${next.racing}|${seatSig}|${outfitSig}|${Math.round(next.x)}|${Math.round(next.y)}`;
      if (!force && sig === lastSignature) return;
      if (!force && now - lastSentAt < 65) return;
      lastSentAt = now;
      lastSignature = sig;
      send({ type: 'state', ...next });
    },
    sendChat(text) {
      const clean = String(text || '').trim().slice(0, 80);
      if (!clean) return false;
      if (connected) {
        send({ type: 'chat', text: clean });
      } else {
        handlers.onChat?.({
          id: 'local',
          isSelf: true,
          name: prefs.name || lastSnapshot?.name || '小熊',
          bear: lastSnapshot?.bear || 'bear-01',
          room: lastSnapshot?.room || 'island',
          text: clean,
          ts: Date.now()
        });
      }
      return true;
    },
    sendWorld(world) {
      if (!connected) return;
      send({ type: 'world', ...world });
    },
    sendEmote(emote) {
      if (!emote) return;
      if (connected && send({ type: 'emote', emote })) return;
      handlers.onEmote?.({ id: 'local', isSelf: true, room: lastSnapshot?.room || 'island', emote, ts: Date.now() });
    },
    dispose() {
      disposed = true;
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
      const prev = ws;
      ws = null;
      try { prev?.close(); } catch {}
    }
  };
}
