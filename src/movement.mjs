import { walkable, findPath, collisionSignature } from './collision.mjs';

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

/**
 * Reuse an active walker route when scene, collision state, and target point are unchanged.
 */
export function clearWalkerRoute(walker) {
  if (!walker) return;
  walker.route = [];
  walker.routeGoal = null;
  walker.patrolTargetIndex = null;
}

/**
 * Plan or reuse a pathfinding route for a walker, invalidating automatically on scene/collision changes.
 */
export function planWalkerRoute(walker, map, targetPt, options = {}) {
  const { floorScale = 1, arrivalRadius = 6, step = 10, force = false } = options;
  if (!walker?.pos || !map || !Array.isArray(targetPt) || targetPt.length < 2) {
    clearWalkerRoute(walker);
    return { reused: false, arrived: false, route: walker?.route ?? [] };
  }
  const gx = Number(targetPt[0]);
  const gy = Number(targetPt[1]);
  if (!Number.isFinite(gx) || !Number.isFinite(gy)) {
    clearWalkerRoute(walker);
    return { reused: false, arrived: false, route: walker.route };
  }
  const goal = [gx, gy];
  const sig = collisionSignature(map);
  if (Math.hypot(gx - walker.pos.x, (gy - walker.pos.y) * floorScale) < arrivalRadius) {
    walker.route = [];
    walker.routeGoal = { map, sig, point: goal };
    return { reused: true, arrived: true, route: walker.route };
  }
  if (
    !force
    && walker.route?.length > 0
    && walker.routeGoal
    && walker.routeGoal.map === map
    && walker.routeGoal.sig === sig
    && samePoint(walker.routeGoal.point, goal)
  ) {
    return { reused: true, arrived: false, route: walker.route };
  }
  walker.route = findPath(map, [walker.pos.x, walker.pos.y], goal, step);
  walker.routeGoal = { map, sig, point: goal };
  return { reused: false, arrived: false, route: walker.route };
}
