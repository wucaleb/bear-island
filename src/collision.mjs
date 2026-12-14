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
      // String-pull smoothing (prefer 8px margin in open space so corners are not grazed)
      const smooth = [];
      let anchor = start;
      let i = 0;
      while (i < raw.length) {
        let furthest = i;
        for (let j = raw.length - 1; j > i; j--) {
          const margin = walkable(map, anchor[0], anchor[1], 8) && walkable(map, raw[j][0], raw[j][1], 8) ? 8 : 6;
          if (clearSegment(map, anchor, raw[j], margin)) { furthest = j; break; }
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

/**
 * Verify that every segment from start through all waypoints stays inside walkable terrain.
 */
export function isRouteClear(map, start, route, radius = 6) {
  if (!map || !Array.isArray(start) || start.length < 2 || !Array.isArray(route) || !route.length) return false;
  let prev = start;
  for (const pt of route) {
    if (!Array.isArray(pt) || pt.length < 2 || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return false;
    if (!clearSegment(map, prev, pt, radius)) return false;
    prev = pt;
  }
  return true;
}

const roadGraphCache = new WeakMap();

function polylineLength(start, pts, floorScale = 1) {
  let prev = start;
  let total = 0;
  for (const pt of pts) {
    total += Math.hypot(pt[0] - prev[0], (pt[1] - prev[1]) * floorScale);
    prev = pt;
  }
  return total;
}

function projectToRoadSeg(pt, a, b) {
  const vx = b[0] - a[0];
  const vy = b[1] - a[1];
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 1e-6) return null;
  const t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * vx + (pt[1] - a[1]) * vy) / lenSq));
  if (t <= 0.02 || t >= 0.98) return null;
  return [Number((a[0] + vx * t).toFixed(1)), Number((a[1] + vy * t).toFixed(1))];
}

function buildRoadGraph(map) {
  const nodes = [];
  const nodeIndex = new Map();
  const adj = [];
  const segments = [];
  const edgeKeys = new Set();

  const ensureNode = pt => {
    if (!Array.isArray(pt) || pt.length < 2 || !walkable(map, pt[0], pt[1], 6)) return -1;
    const key = `${pt[0]},${pt[1]}`;
    if (nodeIndex.has(key)) return nodeIndex.get(key);
    const id = nodes.length;
    nodes.push([pt[0], pt[1]]);
    nodeIndex.set(key, id);
    adj.push([]);
    return id;
  };

  for (const poly of map.roads ?? []) {
    if (!Array.isArray(poly)) continue;
    for (let i = 0; i < poly.length; i++) {
      const idB = ensureNode(poly[i]);
      if (i === 0 || idB === -1) continue;
      const idA = ensureNode(poly[i - 1]);
      if (idA === -1 || idA === idB) continue;
      const a = nodes[idA];
      const b = nodes[idB];
      if (!clearSegment(map, a, b, 6)) continue;
      const eKey = idA < idB ? `${idA}:${idB}` : `${idB}:${idA}`;
      if (edgeKeys.has(eKey)) continue;
      edgeKeys.add(eKey);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      adj[idA].push({ to: idB, len });
      adj[idB].push({ to: idA, len });
      segments.push({ idA, idB, a, b });
    }
  }
  return { nodes, adj, segments };
}

function getRoadGraph(map) {
  if (!map || !Array.isArray(map.roads) || !map.roads.length) return null;
  const sig = collisionSignature(map);
  const [rh1, rh2] = hashPolygons(map.roads, 2166136261, 1315423911);
  const roadsSig = `${map.roads.length}:${rh1.toString(36)}:${rh2.toString(36)}`;
  const cached = roadGraphCache.get(map);
  if (cached && cached.sig === sig && cached.roadsSig === roadsSig) return cached.graph;
  const graph = buildRoadGraph(map);
  roadGraphCache.set(map, { sig, roadsSig, graph });
  return graph;
}

function connectPointToRoadGraph(map, graph, pt, floorScale, step, asExit) {
  const connectors = [];
  const seenKey = new Set();

  // Check road segment projections (closest 3 valid projections)
  const projCandidates = [];
  for (let sIdx = 0; sIdx < graph.segments.length; sIdx++) {
    const seg = graph.segments[sIdx];
    const q = projectToRoadSeg(pt, seg.a, seg.b);
    if (!q) continue;
    if (!walkable(map, q[0], q[1], 6)) continue;
    if (!clearSegment(map, seg.a, q, 6) || !clearSegment(map, q, seg.b, 6)) continue;
    const dist = Math.hypot(q[0] - pt[0], (q[1] - pt[1]) * floorScale);
    projCandidates.push({ sIdx, seg, coord: q, dist });
  }
  projCandidates.sort((a, b) => a.dist - b.dist);
  for (const cand of projCandidates.slice(0, 3)) {
    const segPath = asExit ? [pt] : [cand.coord];
    const clear = asExit
      ? clearSegment(map, cand.coord, pt, 6)
      : clearSegment(map, pt, cand.coord, 6);
    if (clear) {
      connectors.push({
        type: 'proj',
        sIdx: cand.sIdx,
        seg: cand.seg,
        coord: cand.coord,
        via: segPath,
        cost: cand.dist
      });
    }
  }

  // Sort road vertices by distance
  const nodeDists = graph.nodes.map((coord, id) => ({
    id,
    coord,
    dist: Math.hypot(coord[0] - pt[0], (coord[1] - pt[1]) * floorScale)
  }));
  nodeDists.sort((a, b) => a.dist - b.dist);

  let directCount = 0;
  for (const cand of nodeDists.slice(0, 12)) {
    const clear = asExit
      ? clearSegment(map, cand.coord, pt, 6)
      : clearSegment(map, pt, cand.coord, 6);
    if (clear) {
      seenKey.add(cand.id);
      connectors.push({
        type: 'node',
        nodeId: cand.id,
        coord: cand.coord,
        via: asExit ? [pt] : [cand.coord],
        cost: cand.dist
      });
      directCount++;
    }
  }

  // If nearby road nodes were blocked, scan all remaining road nodes for direct line-of-sight
  if (directCount < 2) {
    for (const cand of nodeDists.slice(12)) {
      if (seenKey.has(cand.id)) continue;
      const clear = asExit
        ? clearSegment(map, cand.coord, pt, 6)
        : clearSegment(map, pt, cand.coord, 6);
      if (clear) {
        seenKey.add(cand.id);
        connectors.push({
          type: 'node',
          nodeId: cand.id,
          coord: cand.coord,
          via: asExit ? [pt] : [cand.coord],
          cost: cand.dist
        });
        directCount++;
        if (directCount >= 4) break;
      }
    }
  }

  // If still no direct line-of-sight to any road node, use A* to reach up to 3 closest nodes
  if (!connectors.length) {
    for (const cand of nodeDists.slice(0, 3)) {
      const from = asExit ? cand.coord : pt;
      const to = asExit ? pt : cand.coord;
      const sub = findPath(map, from, to, step);
      if (!isRouteClear(map, from, sub, 6)) continue;
      connectors.push({
        type: 'node',
        nodeId: cand.id,
        coord: cand.coord,
        via: sub,
        cost: polylineLength(from, sub, floorScale)
      });
    }
  }

  return connectors;
}

/**
 * Find the nearest reachable road node (or projection) from point, useful for stuck recovery.
 */
export function findNearestRoadNode(map, point, options = {}) {
  const { floorScale = 1, minDistance = 0, step = 6 } = options;
  if (!map || !Array.isArray(point) || point.length < 2) return null;
  const graph = getRoadGraph(map);
  if (!graph || !graph.nodes.length) return null;

  const sorted = graph.nodes
    .map(coord => ({
      coord,
      dist: Math.hypot(coord[0] - point[0], (coord[1] - point[1]) * floorScale)
    }))
    .filter(item => item.dist >= minDistance)
    .sort((a, b) => a.dist - b.dist);

  for (const cand of sorted) {
    if (clearSegment(map, point, cand.coord, 6)) {
      return { point: cand.coord, path: [cand.coord], distance: cand.dist };
    }
  }
  for (const cand of sorted.slice(0, 6)) {
    const sub = findPath(map, point, cand.coord, step);
    if (isRouteClear(map, point, sub, 6)) {
      return { point: cand.coord, path: sub, distance: polylineLength(point, sub, floorScale) };
    }
  }
  return null;
}

/**
 * Plan a path on maps with a road network, prioritizing road segments before taking the final off-road step.
 */
export function findRoadPath(map, start, goal, options = {}) {
  const {
    floorScale = 1,
    step = 10,
    directDistance = 48,
    offRoadWeight = 2.5
  } = options;
  if (!map?.size || !Array.isArray(start) || !Array.isArray(goal)) return [goal];
  const sx = Number(start[0]);
  const sy = Number(start[1]);
  const gx = Number(goal[0]);
  const gy = Number(goal[1]);
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(gx) || !Number.isFinite(gy)) {
    return [goal];
  }
  const sPt = [sx, sy];
  const gPt = [gx, gy];
  const directDist = Math.hypot(gx - sx, (gy - sy) * floorScale);
  if (directDist <= directDistance && clearSegment(map, sPt, gPt, 6)) {
    return [[gx, gy]];
  }
  const graph = getRoadGraph(map);
  if (!graph || !graph.nodes.length) {
    return findPath(map, sPt, gPt, step);
  }

  const startConns = connectPointToRoadGraph(map, graph, sPt, floorScale, step, false);
  const goalConns = connectPointToRoadGraph(map, graph, gPt, floorScale, step, true);
  if (!startConns.length || !goalConns.length) {
    return findPath(map, sPt, gPt, step);
  }

  // Augmented graph indices:
  // 0 .. N-1: graph.nodes
  // N .. N + startProjs.length - 1: start projection nodes
  // N + startProjs.length .. + goalProjs.length - 1: goal projection nodes
  // START_IDX, GOAL_IDX
  const N = graph.nodes.length;
  const startProjs = startConns.filter(c => c.type === 'proj');
  const goalProjs = goalConns.filter(c => c.type === 'proj');
  const S_PROJ_BASE = N;
  const G_PROJ_BASE = N + startProjs.length;
  const START_IDX = G_PROJ_BASE + goalProjs.length;
  const GOAL_IDX = START_IDX + 1;
  const totalV = GOAL_IDX + 1;

  const vCoords = graph.nodes.slice();
  const vAdj = graph.adj.map(list => list.map(e => ({ to: e.to, cost: e.len })));
  if (floorScale !== 1) {
    for (let u = 0; u < N; u++) {
      vAdj[u] = graph.adj[u].map(e => ({
        to: e.to,
        cost: Math.hypot(graph.nodes[e.to][0] - graph.nodes[u][0], (graph.nodes[e.to][1] - graph.nodes[u][1]) * floorScale)
      }));
    }
  }
  for (let i = 0; i < totalV - N; i++) vAdj.push([]);
  for (const c of startProjs) vCoords.push(c.coord);
  for (const c of goalProjs) vCoords.push(c.coord);
  vCoords.push(sPt, gPt);

  // Connect projection nodes to their road segment endpoints
  for (let i = 0; i < startProjs.length; i++) {
    const c = startProjs[i];
    const vIdx = S_PROJ_BASE + i;
    const dA = Math.hypot(c.coord[0] - c.seg.a[0], (c.coord[1] - c.seg.a[1]) * floorScale);
    const dB = Math.hypot(c.coord[0] - c.seg.b[0], (c.coord[1] - c.seg.b[1]) * floorScale);
    vAdj[vIdx].push({ to: c.seg.idA, cost: dA });
    vAdj[c.seg.idA].push({ to: vIdx, cost: dA });
    vAdj[vIdx].push({ to: c.seg.idB, cost: dB });
    vAdj[c.seg.idB].push({ to: vIdx, cost: dB });
  }
  for (let i = 0; i < goalProjs.length; i++) {
    const c = goalProjs[i];
    const vIdx = G_PROJ_BASE + i;
    const dA = Math.hypot(c.coord[0] - c.seg.a[0], (c.coord[1] - c.seg.a[1]) * floorScale);
    const dB = Math.hypot(c.coord[0] - c.seg.b[0], (c.coord[1] - c.seg.b[1]) * floorScale);
    vAdj[vIdx].push({ to: c.seg.idA, cost: dA });
    vAdj[c.seg.idA].push({ to: vIdx, cost: dA });
    vAdj[vIdx].push({ to: c.seg.idB, cost: dB });
    vAdj[c.seg.idB].push({ to: vIdx, cost: dB });
  }
  // Connect startProj <-> goalProj directly when on the same road segment
  for (let i = 0; i < startProjs.length; i++) {
    for (let j = 0; j < goalProjs.length; j++) {
      if (startProjs[i].sIdx === goalProjs[j].sIdx && clearSegment(map, startProjs[i].coord, goalProjs[j].coord, 6)) {
        const d = Math.hypot(
          goalProjs[j].coord[0] - startProjs[i].coord[0],
          (goalProjs[j].coord[1] - startProjs[i].coord[1]) * floorScale
        );
        vAdj[S_PROJ_BASE + i].push({ to: G_PROJ_BASE + j, cost: d });
      }
    }
  }

  let sProjCounter = 0;
  const startEdgeMap = new Map();
  for (const c of startConns) {
    const vIdx = c.type === 'proj' ? S_PROJ_BASE + (sProjCounter++) : c.nodeId;
    startEdgeMap.set(vIdx, c);
    vAdj[START_IDX].push({ to: vIdx, cost: c.cost * offRoadWeight });
  }
  let gProjCounter = 0;
  const goalEdgeMap = new Map();
  for (const c of goalConns) {
    const vIdx = c.type === 'proj' ? G_PROJ_BASE + (gProjCounter++) : c.nodeId;
    goalEdgeMap.set(vIdx, c);
    vAdj[vIdx].push({ to: GOAL_IDX, cost: c.cost * offRoadWeight });
  }

  // Dijkstra
  const dist = new Float64Array(totalV).fill(Infinity);
  const prev = new Int32Array(totalV).fill(-1);
  const visited = new Uint8Array(totalV);
  dist[START_IDX] = 0;
  const heap = [[0, START_IDX]];
  while (heap.length) {
    let best = 0;
    for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[best][0]) best = i;
    const [d, u] = heap[best];
    heap[best] = heap[heap.length - 1];
    heap.pop();
    if (visited[u]) continue;
    visited[u] = 1;
    if (u === GOAL_IDX) break;
    for (const edge of vAdj[u]) {
      if (visited[edge.to]) continue;
      const nd = d + edge.cost;
      if (nd < dist[edge.to]) {
        dist[edge.to] = nd;
        prev[edge.to] = u;
        heap.push([nd, edge.to]);
      }
    }
  }

  if (!Number.isFinite(dist[GOAL_IDX])) {
    return findPath(map, sPt, gPt, step);
  }

  // Reconstruct vertex chain excluding START_IDX and GOAL_IDX
  const chain = [];
  for (let v = prev[GOAL_IDX]; v !== -1 && v !== START_IDX; v = prev[v]) {
    chain.push(v);
  }
  chain.reverse();
  if (!chain.length) {
    return findPath(map, sPt, gPt, step);
  }

  const entryConn = startEdgeMap.get(chain[0]);
  const exitConn = goalEdgeMap.get(chain[chain.length - 1]);
  if (!entryConn || !exitConn) {
    return findPath(map, sPt, gPt, step);
  }

  // If going to and from the road requires more off-road walking than a direct off-road A* path, prefer off-road
  const roadOffRoadDist = entryConn.cost + exitConn.cost;
  if (roadOffRoadDist > 24) {
    const directOffRoad = findPath(map, sPt, gPt, step);
    if (isRouteClear(map, sPt, directOffRoad, 6)) {
      const offRoadTotal = polylineLength(sPt, directOffRoad, floorScale);
      if (roadOffRoadDist > offRoadTotal) {
        return directOffRoad;
      }
    }
  }

  const assembled = [];
  const pushPoint = pt => {
    const last = assembled.length ? assembled[assembled.length - 1] : sPt;
    if (Math.hypot(pt[0] - last[0], (pt[1] - last[1]) * floorScale) > 0.5) {
      assembled.push([pt[0], pt[1]]);
    }
  };
  for (const pt of entryConn.via) pushPoint(pt);
  for (let i = 1; i < chain.length; i++) pushPoint(vCoords[chain[i]]);
  for (const pt of exitConn.via) pushPoint(pt);

  if (!assembled.length) {
    return walkable(map, gx, gy, 6) ? [[gx, gy]] : [];
  }
  if (!isRouteClear(map, sPt, assembled, 6)) {
    return findPath(map, sPt, gPt, step);
  }
  return assembled;
}
