export function controls(scene) {
  const camera = scene.cameras.main;
  const canvas = scene.game.canvas;
  const held = new Map();
  const pointers = new Map();
  let moved = false;
  let pinching = false;
  let follow = false;
  const keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
  scene.input.keyboard.addCapture(['UP','DOWN','LEFT','RIGHT','W','A','S','D']);
  const setFollow = (value) => {
    follow = value;
    document.querySelector('#follow').setAttribute('aria-pressed', String(follow));
  };
  const zoom = (value, x = camera.width / 2, y = camera.height / 2) => {
    const before = camera.getWorldPoint(x, y);
    camera.setZoom(Phaser.Math.Clamp(value, scene.fit * 0.92, Math.max(2.25, scene.fit * 2.8)));
    camera.preRender();
    const after = camera.getWorldPoint(x, y);
    camera.scrollX += before.x - after.x;
    camera.scrollY += before.y - after.y;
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
    for (const key of Object.values(keys)) key.reset();
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    setFollow(false);
    zoom(camera.zoom * Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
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
      moved = true;
    } else if (moved || Math.hypot(next.x - last.startX, next.y - last.startY) > 5) {
      camera.scrollX -= (next.x - last.x) / camera.zoom;
      camera.scrollY -= (next.y - last.y) / camera.zoom;
      moved = true;
    }
    if (moved) setFollow(false);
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
    direction() {
      const active = [...held.values()];
      const down = keys.S.isDown || keys.DOWN.isDown || active.includes('down');
      const up = keys.W.isDown || keys.UP.isDown || active.includes('up');
      const left = keys.A.isDown || keys.LEFT.isDown || active.includes('left');
      const right = keys.D.isDown || keys.RIGHT.isDown || active.includes('right');
      return [Number(right) - Number(left), Number(down) - Number(up)];
    }
  };
}
