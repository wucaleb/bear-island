import { walkable, clearSegment, findPath, findRoadPath, findNearestRoadNode, isRouteClear, collisionSignature } from './collision.mjs';

export function moveOnFoot(map, position, velocity, direction, dt, speed, floorScale) {
  const [dx,dy] = direction;
  const length = Math.hypot(dx,dy);
  const targetX = length ? dx * speed / length : 0;
  const targetY = length ? dy * speed / length : 0;
  const changeX = targetX - velocity.x;
  const changeY = targetY - velocity.y;
  const change = Math.hypot(changeX,changeY);
  if (change) {
    const reversing = velocity.x*targetX + velocity.y*targetY < 0;
    const response = !length ? 1900 : reversing ? 1650 : 980;
    const fraction = Math.min(1,response*dt/change);
    velocity.x += changeX*fraction;
    velocity.y += changeY*fraction;
  }
  // Speed is in projected ground units. The room collision layout uses logical coordinates.
  const travelX = velocity.x*dt;
  const travelY = velocity.y*dt/floorScale;
  const steps = Math.max(1,Math.ceil(Math.hypot(travelX,travelY)/2.5));
  let stepX = travelX/steps;
  let stepY = travelY/steps;
  const startX = position.x;
  const startY = position.y;
  for (let i=0; i<steps && (stepX || stepY); i++) {
    if (stepX && walkable(map,position.x+stepX,position.y)) {
      position.x += stepX;
    } else if (stepX) {
      velocity.x = 0;
      stepX = 0;
    }
    if (stepY && walkable(map,position.x,position.y+stepY)) {
      position.y += stepY;
    } else if (stepY) {
      velocity.y = 0;
      stepY = 0;
    }
  }
  return Math.hypot(position.x-startX,(position.y-startY)*floorScale);
}

export function faceAlong(dx,dy,facing) {
  if (!dx && !dy) return facing;
  const previousHorizontal = facing === 'left' || facing === 'right';
  const dominance = Math.abs(dx) - Math.abs(dy);
  if (dominance > .0001 || (Math.abs(dominance) <= .0001 && previousHorizontal)) {
    return dx < 0 ? 'left' : 'right';
  }
  return dy < 0 ? 'up' : 'down';
}

export function gaitFrame(profile,facing,moving,distance,time,strideScale=1) {
  if (!moving) return profile.idle[facing];
  const frames = profile.walk[facing];
  const phase = profile.stride ? distance*frames.length/(profile.stride*strideScale) : time*profile.fps/1000;
  return frames[Math.floor(phase)%frames.length];
}

export function seatMotion(progress) {
  const ease = (start,end) => {
    const t = Math.max(0,Math.min(1,(progress-start)/(end-start)));
    return t*t*(3-2*t);
  };
  return {
    flex: ease(0,.3),
    travel: ease(.25,.88),
    support: ease(.58,.93)
  };
}

function samePoint(a, b, tolerance = 0.01) {
  return Array.isArray(a) && Array.isArray(b)
    && Math.abs(a[0] - b[0]) <= tolerance
    && Math.abs(a[1] - b[1]) <= tolerance;
}

export const MAX_STUCK_RESCUE_ATTEMPTS = 3;

function shouldPreferRoads(map, preferRoads) {
  if (typeof preferRoads === 'boolean') return preferRoads;
  return Boolean(Array.isArray(map?.roads) && map.roads.length > 0 && map.id !== 'park' && map.kind !== 'outdoor');
}

function nearestLocalWalkable(map, x, y, maxRadius = 18) {
  if (walkable(map, x, y)) return [x, y];
  for (let r = 2; r <= maxRadius; r += 2) {
    for (let k = 0; k < 16; k++) {
      const ang = (k * Math.PI * 2) / 16;
      const nx = Number((x + Math.cos(ang) * r).toFixed(1));
      const ny = Number((y + Math.sin(ang) * r).toFixed(1));
      if (walkable(map, nx, ny)) return [nx, ny];
    }
  }
  return null;
}

function dedupeWaypoints(start, points) {
  const out = [];
  let prev = start;
  for (const pt of points ?? []) {
    if (!Array.isArray(pt) || pt.length < 2 || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 0.5) {
      out.push([pt[0], pt[1]]);
      prev = pt;
    }
  }
  return out;
}

/**
 * Reuse an active walker route when scene, collision state, and target point are unchanged.
 */
export function clearWalkerRoute(walker) {
  if (!walker) return;
  walker.route = [];
  walker.routeGoal = null;
  walker.patrolTargetIndex = null;
  walker.stall = 0;
  walker.stallAnchor = null;
  walker.rescueAttempts = 0;
  walker.stuckWaitingSlot = false;
}

/**
 * Plan or reuse a pathfinding route for a walker, invalidating automatically on scene/collision changes.
 */
export function planWalkerRoute(walker, map, targetPt, options = {}) {
  const {
    floorScale = 1,
    arrivalRadius = 6,
    step = 10,
    force = false,
    preferRoads,
    keepRescueState = false
  } = options;
  if (!walker?.pos || !map || !Array.isArray(targetPt) || targetPt.length < 2) {
    clearWalkerRoute(walker);
    return { reused: false, arrived: false, reachable: false, route: walker?.route ?? [] };
  }
  const gx = Number(targetPt[0]);
  const gy = Number(targetPt[1]);
  if (!Number.isFinite(gx) || !Number.isFinite(gy)) {
    clearWalkerRoute(walker);
    return { reused: false, arrived: false, reachable: false, route: walker.route };
  }
  const goal = [gx, gy];
  const sig = collisionSignature(map);
  if (Math.hypot(gx - walker.pos.x, (gy - walker.pos.y) * floorScale) < arrivalRadius) {
    walker.route = [];
    walker.routeGoal = { map, sig, point: goal };
    if (!keepRescueState) {
      walker.stall = 0;
      walker.stallAnchor = null;
      walker.rescueAttempts = 0;
      walker.stuckWaitingSlot = false;
    }
    return { reused: true, arrived: true, reachable: true, route: walker.route };
  }
  if (
    !force
    && walker.route?.length > 0
    && walker.routeGoal
    && walker.routeGoal.map === map
    && walker.routeGoal.sig === sig
    && samePoint(walker.routeGoal.point, goal)
  ) {
    return { reused: true, arrived: false, reachable: true, route: walker.route };
  }
  if (!keepRescueState) {
    walker.stall = 0;
    walker.stallAnchor = null;
    walker.rescueAttempts = 0;
    walker.stuckWaitingSlot = false;
  }
  const start = [walker.pos.x, walker.pos.y];
  const useRoads = shouldPreferRoads(map, preferRoads);
  const candidate = useRoads
    ? findRoadPath(map, start, goal, { floorScale, step })
    : findPath(map, start, goal, step);
  const reachable = isRouteClear(map, start, candidate);
  walker.route = reachable ? candidate : [];
  walker.routeGoal = { map, sig, point: goal };
  return { reused: false, arrived: false, reachable, route: walker.route };
}

/**
 * Replan a stuck walker's route (including road-node backtrack) up to maxAttempts; stop safely on walkable ground if exhausted.
 */
export function rescueStuckWalker(walker, map, targetPt, options = {}) {
  const {
    floorScale = 1,
    maxAttempts = MAX_STUCK_RESCUE_ATTEMPTS,
    preferRoads
  } = options;
  if (!walker?.pos || !map) {
    return { rescued: false, stopped: true, attempts: walker?.rescueAttempts ?? 0 };
  }
  if (walker.vel) {
    walker.vel.x = 0;
    walker.vel.y = 0;
  }
  walker.stall = 0;
  if (!walkable(map, walker.pos.x, walker.pos.y)) {
    const safePos = nearestLocalWalkable(map, walker.pos.x, walker.pos.y);
    if (safePos) {
      walker.pos.x = safePos[0];
      walker.pos.y = safePos[1];
    }
  }
  walker.stallAnchor = { x: walker.pos.x, y: walker.pos.y };

  const nextAttempt = (walker.rescueAttempts ?? 0) + 1;
  if (nextAttempt > maxAttempts) {
    walker.route = [];
    walker.routeGoal = null;
    walker.patrolTargetIndex = null;
    walker.walkDistance = 0;
    walker.rescueAttempts = maxAttempts;
    walker.stuckWaitingSlot = true;
    return { rescued: false, stopped: true, attempts: walker.rescueAttempts };
  }

  walker.rescueAttempts = nextAttempt;
  const goal = toPoint(targetPt) ?? toPoint(walker.routeGoal?.point);
  if (!goal) {
    walker.route = [];
    walker.routeGoal = null;
    walker.patrolTargetIndex = null;
    walker.walkDistance = 0;
    walker.stuckWaitingSlot = true;
    return { rescued: false, stopped: true, attempts: walker.rescueAttempts };
  }

  const start = [walker.pos.x, walker.pos.y];
  const sig = collisionSignature(map);
  const useRoads = shouldPreferRoads(map, preferRoads);
  const failedFirst = walker.route?.[0] ? [...walker.route[0]] : null;

  const acceptRoute = (route, strategy, allowSameFirst = true) => {
    const cleaned = dedupeWaypoints(start, route);
    if (!cleaned.length || !isRouteClear(map, start, cleaned)) return null;
    if (!allowSameFirst && failedFirst && samePoint(cleaned[0], failedFirst, 3)) return null;
    walker.route = cleaned;
    walker.routeGoal = { map, sig, point: [...goal] };
    walker.stuckWaitingSlot = false;
    return { rescued: true, stopped: false, strategy, attempts: walker.rescueAttempts };
  };

  if (nextAttempt === 1) {
    const direct = useRoads
      ? findRoadPath(map, start, goal, { floorScale, step: 6 })
      : findPath(map, start, goal, 6);
    const ok = acceptRoute(direct, 'replan', false);
    if (ok) return ok;
  }

  if (nextAttempt <= 2 && useRoads && Array.isArray(map.roads) && map.roads.length) {
    for (const minDistance of [8, 0]) {
      const roadAnchor = findNearestRoadNode(map, start, { floorScale, minDistance, step: 6 });
      if (!roadAnchor) continue;
      const fromRoad = findRoadPath(map, roadAnchor.point, goal, { floorScale, step: 6 });
      const ok = acceptRoute([...roadAnchor.path, ...fromRoad], 'road-backtrack');
      if (ok) return ok;
    }
  }

  const probes = [];
  for (const radius of [12, 20, 28]) {
    for (let k = 0; k < 12; k++) {
      const ang = (k * Math.PI * 2) / 12;
      const px = Number((start[0] + Math.cos(ang) * radius).toFixed(1));
      const py = Number((start[1] + (Math.sin(ang) * radius) / floorScale).toFixed(1));
      if (!clearSegment(map, start, [px, py], 6)) continue;
      probes.push({
        pt: [px, py],
        score: Math.hypot(goal[0] - px, (goal[1] - py) * floorScale)
      });
    }
  }
  probes.sort((a, b) => a.score - b.score);
  for (const cand of probes.slice(0, 6)) {
    const tail = useRoads
      ? findRoadPath(map, cand.pt, goal, { floorScale, step: 5 })
      : findPath(map, cand.pt, goal, 5);
    const ok = acceptRoute([cand.pt, ...tail], 'detour-probe');
    if (ok) return ok;
  }

  walker.route = [];
  return { rescued: false, stopped: false, attempts: walker.rescueAttempts };
}

/**
 * Advance a walker along its planned route while monitoring net displacement and triggering stuck rescue.
 */
export function stepWalkerRoute(walker, map, targetPt, dt, speed, options = {}) {
  const {
    floorScale = 1,
    arrivalRadius = 6,
    stallTimeout = 0.55,
    progressThreshold = 4,
    maxRescueAttempts = MAX_STUCK_RESCUE_ATTEMPTS,
    preferRoads
  } = options;
  if (!walker?.pos || !map) {
    return { moving: false, arrived: false, rescued: false, stopped: true };
  }
  if (!walker.vel) walker.vel = { x: 0, y: 0 };
  if (walker.stuckWaitingSlot) {
    walker.vel.x = 0;
    walker.vel.y = 0;
    walker.walkDistance = 0;
    return { moving: false, arrived: false, rescued: false, stopped: true };
  }

  if (!walker.route?.length && targetPt) {
    const planned = planWalkerRoute(walker, map, targetPt, {
      floorScale,
      arrivalRadius,
      preferRoads,
      keepRescueState: true
    });
    if (planned.arrived) {
      walker.vel.x = 0;
      walker.vel.y = 0;
      walker.walkDistance = 0;
      walker.stall = 0;
      walker.stallAnchor = null;
      walker.rescueAttempts = 0;
      return { moving: false, arrived: true, rescued: false, stopped: false };
    }
  }

  while (walker.route?.length) {
    const nextPt = walker.route[0];
    const distToNext = Math.hypot(nextPt[0] - walker.pos.x, (nextPt[1] - walker.pos.y) * floorScale);
    const canPop = walker.route.length === 1
      ? distToNext < arrivalRadius
      : (distToNext < 3 || (distToNext < arrivalRadius && clearSegment(map, [walker.pos.x, walker.pos.y], walker.route[1])));
    if (!canPop) break;
    walker.route.shift();
    if (!walker.route.length) {
      walker.routeGoal = null;
      walker.vel.x = 0;
      walker.vel.y = 0;
      walker.walkDistance = 0;
      walker.stall = 0;
      walker.stallAnchor = null;
      walker.rescueAttempts = 0;
      return { moving: false, arrived: true, rescued: false, stopped: false };
    }
  }

  const steeringPt = walker.route?.[0] ?? null;
  if (!steeringPt) {
    walker.vel.x = 0;
    walker.vel.y = 0;
    walker.walkDistance = 0;
    if (!targetPt) {
      return { moving: false, arrived: false, rescued: false, stopped: false };
    }
    walker.stall = (walker.stall ?? 0) + dt;
    if (walker.stall >= stallTimeout) {
      const res = rescueStuckWalker(walker, map, targetPt, {
        floorScale,
        maxAttempts: maxRescueAttempts,
        preferRoads
      });
      return { moving: false, arrived: false, rescued: res.rescued, stopped: res.stopped };
    }
    return { moving: false, arrived: false, rescued: false, stopped: false };
  }

  const oldX = walker.pos.x;
  const oldY = walker.pos.y;
  const dx = steeringPt[0] - oldX;
  const dy = (steeringPt[1] - oldY) * floorScale;
  const distMoved = moveOnFoot(map, walker.pos, walker.vel, [dx, dy], dt, speed, floorScale);
  const moving = distMoved > 0.001;
  walker.walkDistance = moving ? (walker.walkDistance ?? 0) + distMoved : 0;
  if (moving) {
    walker.facing = faceAlong(walker.pos.x - oldX, (walker.pos.y - oldY) * floorScale, walker.facing ?? 'down');
  }

  if (!walker.stallAnchor) {
    walker.stallAnchor = { x: oldX, y: oldY };
  }
  const netProgress = Math.hypot(
    walker.pos.x - walker.stallAnchor.x,
    (walker.pos.y - walker.stallAnchor.y) * floorScale
  );
  if (netProgress >= progressThreshold) {
    walker.stallAnchor = { x: walker.pos.x, y: walker.pos.y };
    walker.stall = 0;
    walker.rescueAttempts = 0;
    return { moving, arrived: false, rescued: false, stopped: false };
  }

  walker.stall = (walker.stall ?? 0) + dt;
  if (walker.stall >= stallTimeout) {
    const res = rescueStuckWalker(walker, map, targetPt ?? walker.routeGoal?.point, {
      floorScale,
      maxAttempts: maxRescueAttempts,
      preferRoads
    });
    return { moving, arrived: false, rescued: res.rescued, stopped: res.stopped };
  }
  return { moving, arrived: false, rescued: false, stopped: false };
}

function toPoint(pt) {
  if (Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
    return [pt[0], pt[1]];
  }
  if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
    return [pt.x, pt.y];
  }
  return null;
}

function pathDistance(start, path, floorScale = 1) {
  let prev = start;
  let total = 0;
  for (const pt of path) {
    total += Math.hypot(pt[0] - prev[0], (pt[1] - prev[1]) * floorScale);
    prev = pt;
  }
  return total;
}

/**
 * Plan a walkable side-by-side stroll segment in the same direction for two outdoor residents,
 * keeping both routes inside walkable terrain and clear of doorways/exits.
 */
export function planCompanionStroll(world, posA, posB, options = {}) {
  const startA = toPoint(posA);
  const startB = toPoint(posB);
  if (!world || !startA || !startB) return null;
  if (!walkable(world, startA[0], startA[1]) || !walkable(world, startB[0], startB[1])) return null;

  const {
    floorScale = 1,
    directionSeed = 0,
    distance = 84,
    halfGap = 11,
    maxDuration = 3.8,
    avoidPoints = [],
    avoidRadius = 24,
    step = 10
  } = options;
  const safeScale = Number.isFinite(floorScale) && floorScale > 0 ? floorScale : 1;
  const mid = [(startA[0] + startB[0]) / 2, (startA[1] + startB[1]) / 2];
  const seed = Number.isInteger(directionSeed) ? ((directionSeed % 8) + 8) % 8 : 0;
  const angles = Array.from({ length: 8 }, (_, i) => ((seed + i) % 8) * Math.PI / 4);
  const distances = [
    Math.round(distance),
    Math.round(distance * 0.75),
    Math.round(distance * 0.55)
  ].filter((d, idx, arr) => d >= 32 && arr.indexOf(d) === idx);

  const isNearAvoid = pt => avoidPoints.some(raw => {
    const ap = toPoint(raw);
    return ap && Math.hypot(pt[0] - ap[0], (pt[1] - ap[1]) * safeScale) < avoidRadius;
  });

  const assignEndpoints = (endMid, ux, uy) => {
    const px = -uy * halfGap;
    const py = (ux * halfGap) / safeScale;
    const p1 = [Math.round(endMid[0] + px), Math.round(endMid[1] + py)];
    const p2 = [Math.round(endMid[0] - px), Math.round(endMid[1] - py)];
    const cost12 = Math.hypot(startA[0] - p1[0], (startA[1] - p1[1]) * safeScale)
      + Math.hypot(startB[0] - p2[0], (startB[1] - p2[1]) * safeScale);
    const cost21 = Math.hypot(startA[0] - p2[0], (startA[1] - p2[1]) * safeScale)
      + Math.hypot(startB[0] - p1[0], (startB[1] - p1[1]) * safeScale);
    return cost12 <= cost21 ? [p1, p2] : [p2, p1];
  };

  for (const requireClearLine of [true, false]) {
    for (const d of distances) {
      for (const angle of angles) {
        const ux = Math.cos(angle);
        const uy = Math.sin(angle);
        const endMid = [Math.round(mid[0] + ux * d), Math.round(mid[1] + (uy * d) / safeScale)];
        if (!walkable(world, endMid[0], endMid[1]) || isNearAvoid(endMid)) continue;
        const [goalA, goalB] = assignEndpoints(endMid, ux, uy);
        if (!walkable(world, goalA[0], goalA[1]) || !walkable(world, goalB[0], goalB[1])) continue;
        if (isNearAvoid(goalA) || isNearAvoid(goalB)) continue;
        if (requireClearLine) {
          if (
            !clearSegment(world, startA, goalA)
            || !clearSegment(world, startB, goalB)
            || !clearSegment(world, mid, endMid)
          ) {
            continue;
          }
        }
        const pathA = findPath(world, startA, goalA, step);
        const pathB = findPath(world, startB, goalB, step);
        if (!pathA.length || !pathB.length) continue;
        if (!pathA.every(pt => walkable(world, pt[0], pt[1])) || !pathB.every(pt => walkable(world, pt[0], pt[1]))) {
          continue;
        }
        if (!requireClearLine && (pathDistance(startA, pathA, safeScale) > d * 1.8 || pathDistance(startB, pathB, safeScale) > d * 1.8)) {
          continue;
        }
        return {
          goalA,
          goalB,
          pathA,
          pathB,
          direction: [ux, uy],
          facing: faceAlong(ux, uy, 'down'),
          distance: d,
          maxDuration
        };
      }
    }
  }

  return null;
}

function clampValue(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Compute initial zoom for the main island so desktop and mobile both frame a dynamic follow viewport.
 */
export function islandInitialZoom({ fitZoom, coverZoom, mobile, portrait }) {
  if (mobile) {
    return Math.max(coverZoom * 1.08, fitZoom * (portrait ? 1.65 : 1.55));
  }
  return Math.max(coverZoom * 1.35, fitZoom * 1.45);
}

/**
 * Compute the camera target center for following the local player while clamping within scene boundaries.
 */
export function computeFollowCenter({
  x,
  y,
  worldWidth,
  worldHeight,
  viewWidth,
  viewHeight,
  zoom,
  centerX = x,
  centerY = y,
  deadZone = 0,
  useDeadZone = false
}) {
  const safeZoom = Math.max(0.01, zoom || 1);
  const halfW = Math.min(worldWidth / 2, viewWidth / (2 * safeZoom));
  const halfH = Math.min(worldHeight / 2, viewHeight / (2 * safeZoom));
  const targetX = useDeadZone && deadZone > 0 ? clampValue(centerX, x - deadZone, x + deadZone) : x;
  const targetY = useDeadZone && deadZone > 0 ? clampValue(centerY, y - deadZone, y + deadZone) : y;
  return [
    clampValue(targetX, halfW, worldWidth - halfW),
    clampValue(targetY, halfH, worldHeight - halfH)
  ];
}

/**
 * Clamp Phaser camera scroll coordinates so the viewport stays inside the scene bounds without empty borders.
 */
export function clampCameraScroll({
  scrollX,
  scrollY,
  worldWidth,
  worldHeight,
  viewWidth,
  viewHeight,
  zoom
}) {
  const safeZoom = Math.max(0.01, zoom || 1);
  const halfW = viewWidth / (2 * safeZoom);
  const halfH = viewHeight / (2 * safeZoom);
  const minCX = halfW >= worldWidth / 2 ? worldWidth / 2 : halfW;
  const maxCX = halfW >= worldWidth / 2 ? worldWidth / 2 : worldWidth - halfW;
  const minCY = halfH >= worldHeight / 2 ? worldHeight / 2 : halfH;
  const maxCY = halfH >= worldHeight / 2 ? worldHeight / 2 : worldHeight - halfH;
  return {
    scrollX: clampValue(scrollX, minCX - viewWidth / 2, maxCX - viewWidth / 2),
    scrollY: clampValue(scrollY, minCY - viewHeight / 2, maxCY - viewHeight / 2)
  };
}

/**
 * Plan a walkable side-by-side or trailing follow step for a resident strolling with the player.
 */
export function planPlayerFollowStep(world, followerPos, playerPos, options = {}) {
  const start = toPoint(followerPos);
  const player = toPoint(playerPos);
  if (!world || !start || !player) return null;
  if (!walkable(world, start[0], start[1])) return null;

  const {
    floorScale = 1,
    facing = 'down',
    sideGap = 22,
    followGap = 24,
    step = 10
  } = options;
  const safeScale = Number.isFinite(floorScale) && floorScale > 0 ? floorScale : 1;

  const dirVec = {
    up: [0, -1],
    down: [0, 1],
    left: [-1, 0],
    right: [1, 0]
  }[facing] ?? [0, 1];
  const sideX = -dirVec[1];
  const sideY = dirVec[0];

  const candidates = [
    [Math.round(player[0] + sideX * sideGap - dirVec[0] * 6), Math.round(player[1] + (sideY * sideGap - dirVec[1] * 6) / safeScale)],
    [Math.round(player[0] - sideX * sideGap - dirVec[0] * 6), Math.round(player[1] - (sideY * sideGap + dirVec[1] * 6) / safeScale)],
    [Math.round(player[0] - dirVec[0] * followGap), Math.round(player[1] - (dirVec[1] * followGap) / safeScale)],
    [Math.round(player[0]), Math.round(player[1])]
  ];

  const target = candidates.find(pt => walkable(world, pt[0], pt[1]));
  if (!target) return null;

  const dist = Math.hypot(target[0] - start[0], (target[1] - start[1]) * safeScale);
  if (dist <= 10) {
    return { target, route: [], distance: dist };
  }
  const route = findPath(world, start, target, step);
  if (!route.length || !route.every(pt => walkable(world, pt[0], pt[1]))) {
    return null;
  }
  return { target, route, distance: dist };
}
