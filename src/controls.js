export function controls(scene) {
  const camera = scene.cameras.main;
  const canvas = scene.game.canvas;
  const held = new Map();
  const pointers = new Map();
  const stickEl = document.querySelector('#touch-stick');
  const knobEl = document.querySelector('#stick-knob');
  let stickPointerId = null;
  let stickVec = [0, 0];
  const stickMax = 36;
  const dragThreshold = window.matchMedia('(pointer: coarse)').matches ? 9 : 5;
  let moved = false;
  let pinching = false;
  let follow = false;
  const keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false);
  const resetStick = () => {
    stickPointerId = null;
    stickVec = [0, 0];
    if (stickEl) stickEl.dataset.active = 'false';
    if (knobEl) knobEl.style.transform = 'translate3d(0,0,0)';
  };
  const resetKeys = () => {
    held.clear();
    resetStick();
    for (const key of Object.values(keys)) key.reset();
  };
  document.addEventListener('focusin', e => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) resetKeys();
  });
  const setFollow = (value) => {
    follow = value;
    document.querySelector('#follow').setAttribute('aria-pressed', String(follow));
  };
  if (stickEl && knobEl) {
    const updateStick = e => {
      const rect = stickEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rawX = e.clientX - cx;
      const rawY = e.clientY - cy;
      const dist = Math.hypot(rawX, rawY);
      const maxTravel = Math.max(24, rect.width * 0.34);
      const clamped = Math.min(dist, maxTravel);
      const nx = dist ? rawX / dist : 0;
      const ny = dist ? rawY / dist : 0;
      knobEl.style.transform = `translate3d(${(nx * clamped).toFixed(1)}px,${(ny * clamped).toFixed(1)}px,0)`;
      stickVec = dist < 7 ? [0, 0] : [nx, ny];
    };
    stickEl.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      stickPointerId = e.pointerId;
      stickEl.setPointerCapture(e.pointerId);
      stickEl.dataset.active = 'true';
      if (!follow) setFollow(true);
      updateStick(e);
    });
    stickEl.addEventListener('pointermove', e => {
      if (e.pointerId !== stickPointerId) return;
      e.preventDefault();
      updateStick(e);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      stickEl.addEventListener(event, e => {
        if (e.pointerId === stickPointerId) resetStick();
      });
    }
  }
  const zoom = (value, x = camera.width / 2, y = camera.height / 2) => {
    const before = camera.getWorldPoint(x, y);
    const minZoom = scene.minZoom ? scene.minZoom() : scene.fit * 0.92;
    const maxZoom = Math.max(2.35, minZoom * 2.6, scene.fit * 2.8);
    camera.setZoom(Phaser.Math.Clamp(value, minZoom, maxZoom));
    camera.preRender();
    const after = camera.getWorldPoint(x, y);
    camera.scrollX += before.x - after.x;
    camera.scrollY += before.y - after.y;
    scene.clampCamera?.();
  };
  document.querySelector('#follow').onclick = () => {
    setFollow(!follow);
    if (follow && camera.zoom < 1) zoom(1);
  };
  document.querySelector('#plus').onclick = () => zoom(camera.zoom * 1.22);
  document.querySelector('#minus').onclick = () => zoom(camera.zoom / 1.22);
  for (const button of document.querySelectorAll('[data-dir]')) {
    const direction = button.dataset.dir;
    button.onpointerdown = e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      held.set(e.pointerId, direction);
    };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) {
      button.addEventListener(event, e => held.delete(e.pointerId));
    }
  }
  window.addEventListener('blur', () => {
    held.clear();
    pointers.clear();
    resetStick();
    for (const key of Object.values(keys)) key.reset();
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const nextZoom = camera.zoom * Math.exp(-e.deltaY * 0.0015);
    if (follow) zoom(nextZoom);
    else zoom(nextZoom, e.offsetX, e.offsetY);
  }, {passive: false});
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    canvas.setPointerCapture(e.pointerId);
    if (!pointers.size) moved = pinching = false;
    pointers.set(e.pointerId, {x:e.offsetX, y:e.offsetY, startX:e.offsetX, startY:e.offsetY});
    if (pointers.size === 2) pinching = true;
  });
  canvas.addEventListener('pointermove', e => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const next = {...last, x:e.offsetX, y:e.offsetY};
    if (pointers.size === 2) {
      const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)[1];
      const before = Math.hypot(last.x - other.x, last.y - other.y);
      const after = Math.hypot(next.x - other.x, next.y - other.y);
      if (before > 5 && after > 5) zoom(camera.zoom * after / before, (last.x + other.x) / 2, (last.y + other.y) / 2);
      pinching = true;
    } else if (!pinching && (moved || Math.hypot(next.x - last.startX, next.y - last.startY) > dragThreshold)) {
      camera.scrollX -= (next.x - last.x) / camera.zoom;
      camera.scrollY -= (next.y - last.y) / camera.zoom;
      scene.clampCamera?.();
      moved = true;
      setFollow(false);
    }
    pointers.set(e.pointerId, next);
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(event, e => {
      if (!pointers.delete(e.pointerId)) return;
      if (event === 'pointerup' && !moved && !pinching) {
        const point = camera.getWorldPoint(e.offsetX, e.offsetY);
        scene.inspect(point.x, point.y);
      }
    });
  }
  return {
    get follow() { return follow; },
    setFollow,
    resetStick,
    direction() {
      const el = document.activeElement;
      if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName)) return [0, 0];
      const active = [...held.values()];
      const down = keys.S.isDown || keys.DOWN.isDown || active.includes('down');
      const up = keys.W.isDown || keys.UP.isDown || active.includes('up');
      const left = keys.A.isDown || keys.LEFT.isDown || active.includes('left');
      const right = keys.D.isDown || keys.RIGHT.isDown || active.includes('right');
      const kx = Number(right) - Number(left);
      const ky = Number(down) - Number(up);
      if (kx || ky) return [kx, ky];
      return [stickVec[0], stickVec[1]];
    }
  };
}
