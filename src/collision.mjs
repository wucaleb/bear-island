export function inside(x, y, polygon) {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[i];
    const [c, d] = polygon[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) result = !result;
  }
  return result;
}

export function walkable(map, x, y, radius = 6) {
  for (const [dx, dy] of [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
    const px = x + dx;
    const py = y + dy;
    if (!map.land.some(polygon => inside(px, py, polygon))) return false;
    if (map.blocks.some(polygon => inside(px, py, polygon))) return false;
  }
  return true;
}

export function clearSegment(map, a, b, radius = 6) {
  const samples = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    if (!walkable(map, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, radius)) return false;
  }
  return true;
}

const MAX_PATH_CACHE_ENTRIES = 256;
const pathCache = new WeakMap();
let pathCacheEpoch = 0;
const pathCacheStats = { calls: 0, hits: 0, misses: 0, invalidations: 0 };

function mixCollisionHash(hash, value) {
  const num = Number.isFinite(value) ? Math.round(value * 1000) : 0;
  return (Math.imul(hash ^ (num & 0xffffffff), 16777619)) >>> 0;
}

function hashPolygons(polygons, h1, h2) {
  if (!Array.isArray(polygons)) return [h1, h2];
  h1 = mixCollisionHash(h1, polygons.length);
  h2 = (Math.imul(h2 + polygons.length + 17, 2654435761)) >>> 0;
  for (let i = 0; i < polygons.length; i++) {
    const poly = polygons[i];
    if (!Array.isArray(poly)) continue;
    h1 = mixCollisionHash(h1, poly.length);
    h2 = (Math.imul(h2 + poly.length + 31, 2246822519)) >>> 0;
    for (let j = 0; j < poly.length; j++) {
      const pt = poly[j];
      if (!Array.isArray(pt)) continue;
      h1 = mixCollisionHash(h1, pt[0]);
      h1 = mixCollisionHash(h1, pt[1]);
      h2 = (Math.imul(h2 ^ Math.round((pt[0] ?? 0) * 100), 2246822519)) >>> 0;
      h2 = (Math.imul(h2 ^ Math.round((pt[1] ?? 0) * 100), 3266489917)) >>> 0;
    }
  }
  return [h1, h2];
}

export function collisionSignature(map) {
  if (!map?.size) return 'none';
  let h1 = 2166136261;
  let h2 = 1315423911;
  h1 = mixCollisionHash(h1, map.size[0]);
  h1 = mixCollisionHash(h1, map.size[1]);
  h2 = (Math.imul(h2 + (map.size[0] ?? 0), 2654435761)) >>> 0;
  h2 = (Math.imul(h2 + (map.size[1] ?? 0), 2246822519)) >>> 0;
  [h1, h2] = hashPolygons(map.land, h1, h2);
  [h1, h2] = hashPolygons(map.blocks, h1, h2);
  return `${map.size[0]}x${map.size[1]}:${map.land?.length ?? 0}:${map.blocks?.length ?? 0}:${h1.toString(36)}:${h2.toString(36)}`;
}

export function invalidatePathCache(map) {
  if (map && typeof map === 'object') {
    if (pathCache.delete(map)) pathCacheStats.invalidations++;
    return;
  }
  pathCacheEpoch++;
  pathCacheStats.invalidations++;
}

export function getPathCacheStats() {
  return { ...pathCacheStats };
}

export function resetPathCacheStats() {
  pathCacheStats.calls = 0;
  pathCacheStats.hits = 0;
  pathCacheStats.misses = 0;
  pathCacheStats.invalidations = 0;
}

function clonePath(points) {
  return points.map(([x, y]) => [x, y]);
}

function computePath(map, start, goal, step = 10) {
  if (clearSegment(map, start, goal)) return [[goal[0], goal[1]]];
  const [w, h] = map.size;
  const cols = Math.ceil(w / step);
  const rows = Math.ceil(h / step);
  const toGrid = ([x, y]) => [
    Math.max(0, Math.min(cols - 1, Math.round(x / step))),
    Math.max(0, Math.min(rows - 1, Math.round(y / step)))
  ];
  const toWorld = (gx, gy) => [gx * step, gy * step];
  const nearestWalkable = (gx, gy, refPt) => {
    for (let r = 0; r <= 4; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = gx + dx, ny = gy + dy;
          if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
          const wp = toWorld(nx, ny);
          if (walkable(map, ...wp) && (!refPt || clearSegment(map, refPt, wp))) return [nx, ny];
        }
      }
    }
    return null;
  };
  const sCell = nearestWalkable(...toGrid(start), start) ?? nearestWalkable(...toGrid(start));
  const gCell = nearestWalkable(...toGrid(goal), goal) ?? nearestWalkable(...toGrid(goal));
  if (!sCell || !gCell) return [[goal[0], goal[1]]];
  const [sx, sy] = sCell, [gx, gy] = gCell;
  const total = cols * rows;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);
  const sIdx = sy * cols + sx, gIdx = gy * cols + gx;
  gScore[sIdx] = 0;
  fScore[sIdx] = Math.hypot(gx - sx, gy - sy);
  const open = [sIdx];
  inOpen[sIdx] = 1;
  const dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];

  while (open.length) {
    let bestPos = 0;
    for (let i = 1; i < open.length; i++) if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
    const cur = open[bestPos];
    open[bestPos] = open[open.length - 1];
    open.pop();
    if (cur === gIdx) {
      const raw = [];
      for (let p = cur; p !== -1 && p !== sIdx; p = cameFrom[p]) {
        raw.push(toWorld(p % cols, Math.floor(p / cols)));
      }
      raw.reverse();
      if (walkable(map, ...goal)) raw.push([goal[0], goal[1]]);
      // String-pull smoothing
      const smooth = [];
      let anchor = start;
      let i = 0;
      while (i < raw.length) {
        let furthest = i;
        for (let j = raw.length - 1; j > i; j--) {
          if (clearSegment(map, anchor, raw[j])) { furthest = j; break; }
        }
        smooth.push(raw[furthest]);
        anchor = raw[furthest];
        i = furthest + 1;
      }
      return smooth.length ? smooth : [[goal[0], goal[1]]];
    }
    closed[cur] = 1;
    const cx = cur % cols, cy = Math.floor(cur / cols);
    for (const [dx, dy, cost] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const nIdx = ny * cols + nx;
      if (closed[nIdx]) continue;
      const wp = toWorld(nx, ny);
      if (!clearSegment(map, toWorld(cx, cy), wp)) continue;
      const tent = gScore[cur] + cost;
      if (tent < gScore[nIdx]) {
        cameFrom[nIdx] = cur;
        gScore[nIdx] = tent;
        fScore[nIdx] = tent + Math.hypot(gx - nx, gy - ny);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }
  return [[goal[0], goal[1]]];
}

export function findPath(map, start, goal, step = 10) {
  pathCacheStats.calls++;
  if (!map?.size || !Array.isArray(start) || !Array.isArray(goal)) {
    pathCacheStats.misses++;
    return [goal];
  }
  const sx = Number(start[0]);
  const sy = Number(start[1]);
  const gx = Number(goal[0]);
  const gy = Number(goal[1]);
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(gx) || !Number.isFinite(gy)) {
    pathCacheStats.misses++;
    return [goal];
  }
  const sig = collisionSignature(map);
  let bucket = pathCache.get(map);
  if (!bucket) {
    bucket = { epoch: pathCacheEpoch, sig, entries: new Map() };
    pathCache.set(map, bucket);
  } else if (bucket.epoch !== pathCacheEpoch || bucket.sig !== sig) {
    bucket.entries.clear();
    bucket.epoch = pathCacheEpoch;
    bucket.sig = sig;
    pathCacheStats.invalidations++;
  }
  const key = `${sx},${sy}|${gx},${gy}|${step}`;
  if (bucket.entries.has(key)) {
    pathCacheStats.hits++;
    const cached = bucket.entries.get(key);
    bucket.entries.delete(key);
    bucket.entries.set(key, cached);
    return clonePath(cached);
  }
  pathCacheStats.misses++;
  const computed = computePath(map, [sx, sy], [gx, gy], step);
  if (bucket.entries.size >= MAX_PATH_CACHE_ENTRIES) {
    const oldestKey = bucket.entries.keys().next().value;
    if (oldestKey !== undefined) bucket.entries.delete(oldestKey);
  }
  bucket.entries.set(key, clonePath(computed));
  return computed;
}
