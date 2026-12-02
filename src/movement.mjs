import { walkable } from './collision.mjs';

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
