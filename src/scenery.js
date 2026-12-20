export function groundShadowSize(scale = 1, floorScale = 1, visualMultiplier = 1) {
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const fs = Number.isFinite(floorScale) && floorScale > 0 ? floorScale : 1;
  const vm = Number.isFinite(visualMultiplier) && visualMultiplier > 0 ? visualMultiplier : 1;
  return {
    width: +(24 * s * vm).toFixed(2),
    height: +(8.4 * s * fs * vm).toFixed(2)
  };
}

export function canopyAnchorDepth(x, y, r) {
  const cy = Number.isFinite(y) ? y : 0;
  const cr = Number.isFinite(r) && r > 0 ? r : 0;
  return +(cy + cr * 0.72).toFixed(2);
}

export function computeForegroundAlpha(occluder, actors = []) {
  if (!occluder || !Array.isArray(actors) || !actors.length) return 1;
  const minAlpha = Number.isFinite(occluder.minAlpha) ? Math.max(0.2, Math.min(1, occluder.minAlpha)) : 0.65;
  for (const actor of actors) {
    if (!actor || !Number.isFinite(actor.x) || !Number.isFinite(actor.y)) continue;
    if (actor.y < occluder.depth && actor.y >= occluder.topY && Math.abs(actor.x - occluder.x) <= occluder.rx) {
      return minAlpha;
    }
  }
  return 1;
}

export const OUTDOOR_FOREGROUND_SHRUBS = Object.freeze({
  park: Object.freeze([
    Object.freeze({ x: 135, y: 252, palette: [0xf6c5cc, 0xfaf0d7] }),
    Object.freeze({ x: 315, y: 252, palette: [0xf8e5a8, 0xd8d0f2] }),
    Object.freeze({ x: 575, y: 252, palette: [0xd8d0f2, 0xfaf0d7] }),
    Object.freeze({ x: 755, y: 252, palette: [0xf6c5cc, 0xf8e5a8] })
  ]),
  beach: Object.freeze([
    Object.freeze({ x: 74, y: 142, palette: [0xa9c497, 0xf4dfaa] }),
    Object.freeze({ x: 805, y: 138, palette: [0x9dc290, 0xf4c8b8] })
  ])
});

function paintWatercolorShrub(g, seed = 0, palette = [0xe3b377, 0xd19a83]) {
  g.fillStyle(0x4c4b35, 0.2).fillEllipse(0, 1.5, 22, 7.5);
  g.fillStyle(0x5b7f55, 0.84).fillEllipse(-4.5, -2.5, 13, 8.5).fillEllipse(4.5, -2, 12.5, 8);
  g.fillStyle(0x749b6a, 0.88).fillEllipse(0, -5, 14, 9).fillEllipse(-6, -4.5, 8.5, 6.5).fillEllipse(6, -4, 8.5, 6.5);
  for (let j = 0; j < 6; j++) {
    const px = Math.sin(seed * 13 + j * 1.9) * 6.8;
    const py = -4.5 - Math.abs(Math.cos(seed * 7 + j * 2.3)) * 5.2;
    g.lineStyle(1, 0x4f6d4a, 0.72).lineBetween(px, py + 3.2, px, py);
    g.fillStyle(palette[j % palette.length], 0.94).fillCircle(px, py, 2.05);
    g.fillStyle(0xfff5d8, 0.9).fillCircle(px, py, 0.75);
  }
}

export function renderForegroundShrubs(scene, sceneId, floorScale = 1) {
  const spots = OUTDOOR_FOREGROUND_SHRUBS[sceneId] ?? [];
  const objects = [];
  const foregrounds = [];
  if (!scene || !spots.length) return { objects, foregrounds };
  spots.forEach((spot, idx) => {
    const g = scene.add.graphics({ x: spot.x, y: spot.y * floorScale }).setDepth(spot.y);
    paintWatercolorShrub(g, idx + 3, spot.palette);
    objects.push(g);
    foregrounds.push({
      sprite: g,
      x: spot.x,
      y: spot.y,
      rx: 14,
      topY: spot.y - 16,
      depth: spot.y,
      minAlpha: 0.74
    });
  });
  return { objects, foregrounds };
}

export function scenery(scene, config) {
  const lamps = [];
  const foregrounds = [];
  const objects = config.props.map(([type,x,y],i) => {
    const g = scene.add.graphics({x,y}).setDepth(y);
    const shadow = (w,h) => g.fillStyle(0x4c4b35,0.28).fillEllipse(1,1,w,h);
    if (type === 'bench') {
      shadow(25,7);
      g.lineStyle(2,0x585040).lineBetween(-10,-4,-10,1).lineBetween(9,-4,9,1);
      g.fillStyle(0x8c5a43).fillRoundedRect(-12,-12,24,6,2)
        .fillRoundedRect(-12,-6,24,4,1);
      g.lineStyle(1,0xd4a676).lineBetween(-11,-10,11,-10).lineBetween(-11,-5,11,-5);
    } else if (type === 'lamp') {
      shadow(10,4);
      g.fillStyle(0x4d5144).fillRect(-1,-19,2,20).fillRect(-3,-1,6,2);
      g.fillStyle(0x595449).fillTriangle(-6,-19,0,-24,6,-19)
        .fillRoundedRect(-4,-19,8,7,1);
      g.fillStyle(0xf3d3a1).fillRoundedRect(-2.6,-18.5,5.2,5.5,1);
      lamps.push([x,y-16]);
    } else if (type === 'post') {
      shadow(11,5);
      g.fillStyle(0x584837).fillRect(-1,-9,2,10);
      g.fillStyle(0xa85e4f).fillRoundedRect(-5,-14,10,9,2);
      g.lineStyle(1,0xf6e2b3).lineBetween(-3,-11,3,-11);
    } else if (type === 'sign') {
      shadow(12,4);
      g.fillStyle(0x795c40).fillRect(-1,-12,2,13);
      g.fillStyle(0xc4a379).fillRoundedRect(-7,-12,13,5,1);
      g.lineStyle(1,0x765538).lineBetween(-4,-10,3,-10);
    } else {
      paintWatercolorShrub(g, i, [0xe3b377, 0xd19a83]);
      foregrounds.push({
        sprite: g,
        x,
        y,
        rx: 14,
        topY: y - 16,
        depth: y,
        minAlpha: 0.74
      });
    }
    return g;
  });
  return {objects,lamps,foregrounds};
}

export function floorDetails(scene, roads) {
  const g = scene.add.graphics().setDepth(0.15);
  for (const road of roads) {
    road.slice(1).forEach(([x,y],i) => {
      const [a,b] = road[i];
      for (let k=11; k<Math.hypot(x-a,y-b); k+=9) {
        const t = k / Math.hypot(x-a,y-b);
        const shift = Math.sin(k + i) * 4.5;
        g.fillStyle(k % 3 ? 0xc1a781 : 0xf2ddaf,0.33)
          .fillEllipse(a+(x-a)*t+shift,b+(y-b)*t+shift,2+(k%4),1.1);
      }
    });
  }
  return g;
}

const MILESTONE_PALETTES = {
  blossom: [0xf4b6c2, 0xfaf0d7, 0xe89ab0],
  butter: [0xf6df8b, 0xfff5dc, 0xe6b85c],
  coral: [0xf0a899, 0xfae6d2, 0xe0897c],
  rose: [0xe69aa6, 0xf9e5dc, 0xd87c8c],
  coastal: [0x9dc9d8, 0xf9f1dc, 0x77b0c2],
  amber: [0xf7d288, 0xffdfb2, 0xf5a97f],
  honey: [0xf4ca78, 0xffe9ba, 0xe89f6d],
  pastel: [0xffd28a, 0xf6b8c4, 0xa8dcc8],
  sea: [0xf7da94, 0xa8dfd6, 0xffeec4],
  sunset: [0xf7b28a, 0xf9d89c, 0xf2959d]
};

export function renderMilestoneDecor(scene, spots, floorScale = 1) {
  const objects = [];
  const lamps = [];
  const foregrounds = [];
  for (const spot of spots ?? []) {
    const [x, y] = spot.point ?? [0, 0];
    const wy = y * floorScale;
    const g = scene.add.graphics({ x, y: wy }).setDepth(y);
    const pal = MILESTONE_PALETTES[spot.palette] ?? MILESTONE_PALETTES.blossom;

    if (spot.kind === 'lantern-garland') {
      g.fillStyle(0x4c4b35, 0.24).fillEllipse(-14, 1, 7, 3).fillEllipse(14, 1, 7, 3);
      g.fillStyle(0x73563c, 0.95).fillRect(-15, -18, 2.2, 19).fillRect(13, -18, 2.2, 19);
      g.lineStyle(1.3, 0x6b533b, 0.72)
        .lineBetween(-14, -16, -7, -12.5)
        .lineBetween(-7, -12.5, 0, -11)
        .lineBetween(0, -11, 7, -12.5)
        .lineBetween(7, -12.5, 14, -16);
      const bulbs = [[-8, -12.5], [0, -11], [8, -12.5]];
      bulbs.forEach(([bx, by], idx) => {
        const col = pal[idx % pal.length];
        g.fillStyle(col, 0.92).fillCircle(bx, by + 1.5, 2.6);
        g.lineStyle(0.9, 0x6b4f35, 0.5).strokeCircle(bx, by + 1.5, 2.6);
        lamps.push([x + bx, wy + by + 1.5]);
      });
    } else if (spot.kind === 'lantern-post') {
      g.fillStyle(0x4c4b35, 0.26).fillEllipse(0, 1, 10, 4);
      g.fillStyle(0x5d4c3b, 0.96).fillRect(-1.2, -21, 2.4, 22).fillRect(-3.5, -1, 7, 2);
      g.lineStyle(1.6, 0x5d4c3b, 0.96).lineBetween(0, -20, 5.5, -19.5).lineBetween(5, -19.5, 5, -17);
      g.fillStyle(pal[0], 0.94).fillEllipse(5, -14.5, 6.2, 7.2);
      g.lineStyle(1, 0x6b4f35, 0.55).strokeEllipse(5, -14.5, 6.2, 7.2);
      g.fillStyle(0xfff5d6, 0.85).fillCircle(5, -14.5, 1.5);
      lamps.push([x + 5, wy - 14.5]);
    } else if (spot.kind === 'bench-trim') {
      g.fillStyle(0x4c4b35, 0.24).fillEllipse(0, 2, 16, 6);
      g.fillStyle(0xb66f52, 0.94).fillRoundedRect(-6.5, -5, 13, 6.5, 1.5);
      g.lineStyle(1, 0x7c4832, 0.6).strokeRoundedRect(-6.5, -5, 13, 6.5, 1.5);
      g.fillStyle(0x6f9468, 0.9).fillEllipse(0, -6.5, 14, 6);
      const blossoms = [[-4.5, -7.5], [-1, -9], [2.5, -8], [5, -6.5]];
      blossoms.forEach(([fx, fy], idx) => {
        g.fillStyle(pal[idx % pal.length], 0.95).fillCircle(fx, fy, 2.1);
        g.fillStyle(0xfff5d4, 0.9).fillCircle(fx, fy, 0.75);
      });
    } else {
      g.fillStyle(0x4c4b35, 0.22).fillEllipse(0, 2, 22, 8);
      g.fillStyle(0x6f9468, 0.78).fillEllipse(-4, 0, 14, 7).fillEllipse(4, 1, 13, 6);
      const blossoms = [[-6.5, -3], [-2.5, -5.5], [1.5, -4], [5.5, -2.5], [0, -1.5], [-4, -1]];
      blossoms.forEach(([fx, fy], idx) => {
        g.lineStyle(1, 0x567750, 0.85).lineBetween(fx, fy + 3, fx, fy);
        g.fillStyle(pal[idx % pal.length], 0.95).fillCircle(fx, fy, 2.2);
        g.fillStyle(0xfff5d4, 0.9).fillCircle(fx, fy, 0.8);
      });
    }
    objects.push(g);
    if (spot.kind === 'bench-trim' || spot.kind === 'flower-bed') {
      foregrounds.push({
        sprite: g,
        x,
        y,
        rx: 14,
        topY: y - 16,
        depth: y,
        minAlpha: 0.76,
        fromMilestone: true
      });
    }
  }
  return { objects, lamps, foregrounds };
}

function parseHexColor(hex, fallback) {
  if (typeof hex !== 'string') return fallback;
  const cleaned = hex.trim().replace(/^#/, '');
  const num = Number.parseInt(cleaned, 16);
  return Number.isFinite(num) ? num : fallback;
}

export function renderHarborVisitor(scene, visitor, boatPoint, visitorPoint, floorScale = 1) {
  const objects = [];
  if (!scene || !visitor) return { objects, boat: null, visitorGraphic: null };

  const [bx, by] = boatPoint ?? visitor.boatPoint ?? [474, 498];
  const [vx, vy] = visitorPoint ?? visitor.point ?? [466, 458];
  const colors = visitor.colors ?? {};
  const fur = parseHexColor(colors.fur, 0x8c6d56);
  const belly = parseHexColor(colors.belly, 0xdfd1be);
  const scarf = parseHexColor(colors.scarf, 0x68a39e);
  const boatCol = parseHexColor(colors.boat, 0xc99a6b);
  const sailCol = parseHexColor(colors.sail, 0xf6efe2);

  // 小船停靠於南側水面（水彩木船 + 白帆 + 溫柔水波倒影）
  const boat = scene.add.graphics({ x: bx, y: by * floorScale }).setDepth(by - 2);
  boat.fillStyle(0xffffff, 0.28).fillEllipse(0, 5.5, 36, 9);
  boat.lineStyle(1, 0xffffff, 0.45).strokeEllipse(0, 5.5, 42, 11);
  // 船身陰影與木船弧形
  boat.fillStyle(0x524634, 0.22).fillEllipse(0, 3.5, 30, 8);
  boat.fillStyle(boatCol, 0.96).fillRoundedRect(-14, -4, 28, 8.5, 4);
  boat.lineStyle(1.1, 0x6b4f35, 0.65).strokeRoundedRect(-14, -4, 28, 8.5, 4);
  // 船緣木紋與小桅杆、布帆
  boat.lineStyle(1, 0x7b5d40, 0.5).lineBetween(-11, -1.5, 11, -1.5);
  boat.fillStyle(0x6e5137, 0.95).fillRect(-0.8, -22, 1.8, 19);
  boat.fillStyle(sailCol, 0.95).fillTriangle(1, -21, 13, -7, 1, -6);
  boat.lineStyle(0.9, 0x8b7b66, 0.55).strokeTriangle(1, -21, 13, -7, 1, -6);
  boat.fillStyle(scarf, 0.92).fillTriangle(-1, -21, -6, -18.5, -1, -16);
  // 繫船小木樁與繩索（在岸邊到船頭之間）
  const rope = scene.add.graphics().setDepth(Math.min(by, vy));
  rope.lineStyle(1, 0x7d654b, 0.62).lineBetween(vx + 8, (vy + 1) * floorScale, bx - 10, by * floorScale - 2);
  objects.push(boat, rope);

  // 動物訪客本體（站立於港口東側安全點，腳底為定位點）
  const g = scene.add.graphics({ x: vx, y: vy * floorScale }).setDepth(vy);
  g.fillStyle(0x4c4b35, 0.25).fillEllipse(0, 1, 15, 5.5);

  if (visitor.species === 'hedgehog') {
    // 背後的刺蝟圓刺輪廓
    g.fillStyle(0x5b4638, 0.95).fillEllipse(0, -10.5, 15, 13.5);
    g.fillStyle(fur, 0.96).fillCircle(-4.5, -15, 2.2).fillCircle(4.5, -15, 2.2);
  } else if (visitor.species === 'puffin') {
    // 小海鸚 / 海鷗翅膀輪廓
    g.fillStyle(fur, 0.96).fillEllipse(-5.5, -8, 4.5, 9).fillEllipse(5.5, -8, 4.5, 9);
  } else {
    // 海獺圓尾巴與圓耳朵
    g.fillStyle(fur, 0.94).fillEllipse(-6.5, -4, 6, 4.5);
    g.fillStyle(fur, 0.96).fillCircle(-4.5, -15.5, 2.4).fillCircle(4.5, -15.5, 2.4);
  }

  // 短腳與圓滾身體
  g.fillStyle(fur, 0.98).fillEllipse(-3, -1.2, 4, 2.6).fillEllipse(3, -1.2, 4, 2.6);
  g.fillStyle(fur, 0.98).fillEllipse(0, -8.5, 12.5, 12);
  g.fillStyle(belly, 0.96).fillEllipse(0, -7.8, 7.5, 8);
  // 圍巾 / 領巾
  g.fillStyle(scarf, 0.96).fillRoundedRect(-5.5, -11.8, 11, 3.2, 1.5);
  g.fillStyle(scarf, 0.94).fillRoundedRect(2.2, -10.5, 2.8, 4.5, 1);

  // 圓頭與臉部表情
  g.fillStyle(fur, 0.98).fillCircle(0, -14.5, 5.8);
  if (visitor.species !== 'puffin') {
    g.fillStyle(belly, 0.95).fillEllipse(0, -13.6, 7.6, 5.2);
  } else {
    g.fillStyle(belly, 0.98).fillEllipse(0, -14, 8.2, 6);
  }
  // 眼睛與腮紅
  g.fillStyle(0x2f2822, 0.95).fillCircle(-2.1, -15, 0.95).fillCircle(2.1, -15, 0.95);
  g.fillStyle(0xdf8f7d, 0.55).fillCircle(-3.4, -13.6, 1.1).fillCircle(3.4, -13.6, 1.1);
  // 鼻子或小橘喙
  if (visitor.species === 'puffin') {
    g.fillStyle(0xe58a44, 0.98).fillTriangle(-1.6, -13.8, 1.6, -13.8, 0, -11.8);
  } else {
    g.fillStyle(0x4b382c, 0.95).fillEllipse(0, -13.8, 2.4, 1.6);
  }
  // 繪本感柔細描邊
  g.lineStyle(0.9, 0x4b3a2c, 0.55).strokeCircle(0, -14.5, 5.8);

  const label = scene.add.text(vx, vy * floorScale - 24, visitor.name, {
    fontFamily: '"Noto Serif TC", Georgia, serif',
    fontSize: '10px',
    color: '#46382b',
    backgroundColor: 'rgba(255, 250, 240, 0.78)',
    padding: { x: 4, y: 1.5 }
  }).setOrigin(0.5, 1).setDepth(vy + 1);

  objects.push(g, label);
  return { objects, boat, visitorGraphic: g, label };
}

export function renderDailySurprise(scene, surprise, floorScale = 1) {
  const objects = [];
  if (!scene || !surprise) return { objects, surprise: null, ship: null };

  const [x, y] = surprise.point ?? [0, 0];
  const wy = y * floorScale;
  let ship = null;

  if (surprise.effectKind === 'rainbow') {
    const g = scene.add.graphics({ x: x + 28, y: wy - 44 }).setDepth(2);
    const arcs = [
      [54, 0xf29a9a, 0.24],
      [50, 0xf5be88, 0.24],
      [46, 0xf7e396, 0.25],
      [42, 0xa8d5a2, 0.24],
      [38, 0x95cde2, 0.24],
      [34, 0xb8a8de, 0.23]
    ];
    for (const [radius, col, alpha] of arcs) {
      g.lineStyle(4, col, alpha);
      g.beginPath();
      g.arc(0, 12, radius, Math.PI, 0, false);
      g.strokePath();
    }
    const ground = scene.add.graphics({ x, y: wy }).setDepth(y - 1);
    ground.fillStyle(0xfcf6de, 0.26).fillEllipse(0, 0, 26, 9);
    objects.push(g, ground);
  } else if (surprise.effectKind === 'bottle') {
    const g = scene.add.graphics({ x, y: wy }).setDepth(y);
    g.fillStyle(0x4c4b35, 0.22).fillEllipse(0, 2, 16, 6);
    g.fillStyle(0xffffff, 0.35).fillEllipse(-4, 4, 24, 6);
    // 藍綠透明玻璃瓶與軟木塞
    g.fillStyle(0x7cc4bf, 0.85).fillRoundedRect(-6, -3, 12, 6, 2.2);
    g.lineStyle(1, 0x457d7a, 0.7).strokeRoundedRect(-6, -3, 12, 6, 2.2);
    g.fillStyle(0xf5eedb, 0.92).fillRect(-3.5, -1.5, 6, 2.8);
    g.fillStyle(0xa8764c, 0.95).fillRect(5.5, -1.8, 2.8, 3.6);
    objects.push(g);
  } else if (surprise.effectKind === 'ship') {
    const [sx, sy] = surprise.visualPoint ?? [845, 72];
    ship = scene.add.graphics({ x: sx, y: sy * floorScale }).setDepth(3);
    ship.fillStyle(0xffffff, 0.22).fillEllipse(0, 6, 34, 6);
    ship.fillStyle(0x526473, 0.78).fillRoundedRect(-12, -2, 24, 5, 2.5);
    ship.fillStyle(0xf7f2e6, 0.82)
      .fillTriangle(-5, -3, 2, -22, 2, -3)
      .fillTriangle(3, -3, 10, -16, 3, -3);
    const scope = scene.add.graphics({ x, y: wy }).setDepth(y);
    scope.fillStyle(0x4c4b35, 0.24).fillEllipse(0, 1, 10, 4);
    scope.fillStyle(0x7c5a3e, 0.95).fillRect(-1, -13, 2, 13);
    scope.fillStyle(0xb5884a, 0.96).fillRoundedRect(-4.5, -15, 10, 3.4, 1.2);
    objects.push(ship, scope);
  } else if (surprise.effectKind === 'meteor') {
    const g = scene.add.graphics({ x, y: wy }).setDepth(y - 1);
    g.fillStyle(0x5c7288, 0.65).fillRoundedRect(-11, -3, 22, 7, 2);
    g.lineStyle(1, 0xd8d3bc, 0.65).strokeRoundedRect(-11, -3, 22, 7, 2);
    g.fillStyle(0xfff1ae, 0.92).fillCircle(-5, -1, 1.6).fillCircle(5, 0.5, 1.4);
    objects.push(g);
  } else {
    // 稀有蝴蝶群棲息的野花草叢
    const g = scene.add.graphics({ x, y: wy }).setDepth(y - 1);
    g.fillStyle(0x6e9866, 0.75).fillEllipse(-5, 0, 15, 7).fillEllipse(6, 1, 13, 6);
    for (const [fx, fy, col] of [[-6, -3, 0xf6c2cc], [0, -4, 0xf8e59d], [6, -2.5, 0xb8dbf2]]) {
      g.fillStyle(col, 0.94).fillCircle(fx, fy, 2.2);
    }
    objects.push(g);
  }

  return { objects, surprise, ship, shipBaseX: ship?.x ?? null };
}

export function renderHallCollectionWall(scene, showcase, anchor = [365, 228], floorScale = 1) {
  const objects = [];
  if (!scene || !showcase) return { objects, frameGlowCenter: null };

  const [ax, ay] = anchor;
  // 置於左側樓梯與公告板之間的壁面，採低飽和繪本木框＋手繪小筆觸融入牆景（不使用高飽和色塊或常駐懸浮字）
  const wallX = ax;
  const wallY = Math.max(46, (ay - 70) * floorScale);
  const g = scene.add.graphics({ x: wallX, y: wallY }).setDepth(140);

  // 牆面柔陰影與暖橡木邊框
  g.fillStyle(0x4c3c2a, 0.14).fillRoundedRect(-21, -12, 44, 28, 3);
  g.fillStyle(0x8c6b4d, 0.9).fillRoundedRect(-22, -13, 44, 27, 3);
  g.fillStyle(0xf6eedb, 0.94).fillRoundedRect(-19.5, -10.5, 39, 22, 2);
  g.lineStyle(0.9, 0xb89c78, 0.55).strokeRoundedRect(-19.5, -10.5, 39, 22, 2);

  // 畫內柔和水彩極淡插畫（草葉＋小貝殼／星點微光）
  g.lineStyle(1, 0x8fa382, 0.6).lineBetween(-8, 6, -4, -3).lineBetween(-8, 6, -11, -1);
  g.fillStyle(0xd9be8a, 0.72).fillCircle(6, 2, 3.2);
  const hasAny = Array.isArray(showcase.entries) && showcase.entries.some(e => e.collected > 0);
  if (hasAny) {
    g.fillStyle(0xf2d492, 0.85).fillCircle(0, -4.5, 1.8);
    g.fillStyle(0xdf9f8f, 0.7).fillCircle(-6, -2.5, 1.5);
  }

  objects.push(g);
  return { objects, frameGlowCenter: [wallX, wallY] };
}

export const ISLAND_CRITTERS = Object.freeze([
  Object.freeze({
    id: 'cat-plaza-sun',
    kind: 'cat',
    variant: 'apricot',
    name: '暖陽小橘貓',
    point: [508, 326],
    facing: -1,
    reactRadius: 34,
    phase: 0.4
  }),
  Object.freeze({
    id: 'cat-plaza-calico',
    kind: 'cat',
    variant: 'calico',
    name: '廣場三花貓',
    point: [392, 286],
    facing: 1,
    reactRadius: 34,
    phase: 2.1
  }),
  Object.freeze({
    id: 'bird-nw-grove',
    kind: 'bird',
    variant: 'sky',
    name: '林間藍雀',
    point: [305, 130],
    facing: 1,
    reactRadius: 38,
    phase: 0.9
  }),
  Object.freeze({
    id: 'bird-ne-meadow',
    kind: 'bird',
    variant: 'sparrow',
    name: '松林麻雀',
    point: [510, 95],
    facing: -1,
    reactRadius: 38,
    phase: 2.7
  }),
  Object.freeze({
    id: 'bird-plaza-edge',
    kind: 'bird',
    variant: 'robin',
    name: '草地文鳥',
    point: [368, 372],
    facing: 1,
    reactRadius: 38,
    phase: 4.3
  }),
  Object.freeze({
    id: 'butterfly-plaza-w',
    kind: 'butterfly',
    variant: 'blossom',
    name: '粉櫻蝶',
    point: [340, 335],
    facing: 1,
    reactRadius: 40,
    phase: 0.2
  }),
  Object.freeze({
    id: 'butterfly-park-n',
    kind: 'butterfly',
    variant: 'sky',
    name: '晴空藍蝶',
    point: [177, 442],
    facing: -1,
    reactRadius: 40,
    phase: 1.7
  }),
  Object.freeze({
    id: 'butterfly-lighthouse-w',
    kind: 'butterfly',
    variant: 'butter',
    name: '奶油黃蝶',
    point: [650, 120],
    facing: 1,
    reactRadius: 40,
    phase: 3.1
  }),
  Object.freeze({
    id: 'butterfly-orchard',
    kind: 'butterfly',
    variant: 'lavender',
    name: '紫苑小蝶',
    point: [278, 174],
    facing: -1,
    reactRadius: 40,
    phase: 4.8
  })
]);

const CRITTER_PALETTES = Object.freeze({
  cat: {
    apricot: { coat: '#e4b07b', patch: '#cf8e57', belly: '#fbf2e0', ear: '#eab4ad' },
    calico: { coat: '#f6ebd7', patch: '#c9885b', spot2: '#6b5e54', belly: '#fff9ed', ear: '#e8b3ab' }
  },
  bird: {
    sky: { body: '#89a5b6', wing: '#6d8a9c', belly: '#f7f1e3', cheek: '#e8a89f' },
    sparrow: { body: '#b78b68', wing: '#8f6749', belly: '#f7eedb', cheek: '#e2a395' },
    robin: { body: '#9b8d83', wing: '#7c6f66', belly: '#eab0a2', cheek: '#df8c7f' }
  },
  butterfly: {
    blossom: { wing: '#f2b5c4', rim: '#c77c8f', glow: '#fde8ee' },
    sky: { wing: '#9ecbe0', rim: '#5f91ab', glow: '#eaf6fc' },
    butter: { wing: '#f6db8f', rim: '#c5a24f', glow: '#fff6d6' },
    lavender: { wing: '#c9b6e2', rim: '#8872a8', glow: '#f1ebfa' }
  }
});

export function isCritterActive(spec, weather = 'sunny', minutes = 495) {
  if (!spec || weather === 'rain') return false;
  const m = Number.isFinite(minutes) ? ((minutes % 1440) + 1440) % 1440 : 495;
  if (spec.kind === 'butterfly') return m >= 360 && m < 1110;
  if (spec.kind === 'bird') return m >= 340 && m < 1170;
  return m >= 360 && m < 1260;
}

export function critterPoseAt(spec, timeMs = 0, options = {}) {
  const [bx, by] = spec?.point ?? [0, 0];
  const t = Number.isFinite(timeMs) ? timeMs / 1000 : 0;
  const phase = Number.isFinite(spec?.phase) ? spec.phase : 0;
  const happy = Boolean(options.happy);
  const baseFacing = spec?.facing === -1 ? -1 : 1;

  if (spec?.kind === 'cat') {
    const purrJump = happy ? Math.abs(Math.sin(t * 5.2 + phase)) * 1.4 : 0;
    const facing = Number.isFinite(options.playerX) && happy && Math.abs(options.playerX - bx) > 4
      ? (options.playerX >= bx ? 1 : -1)
      : baseFacing;
    return {
      x: bx,
      y: by,
      drawY: +(by - purrJump).toFixed(2),
      depth: by,
      scaleX: 1,
      scaleY: +(1 + Math.sin(t * 2.1 + phase) * 0.025).toFixed(3),
      rotation: happy ? +(Math.sin(t * 6.5) * 0.045).toFixed(3) : 0,
      flipX: facing < 0,
      frameVariant: happy ? 'happy' : 'idle',
      shadowWidth: 16.5,
      shadowHeight: 5.6,
      shadowAlpha: 0.72
    };
  }

  if (spec?.kind === 'bird') {
    const stepRate = 0.75;
    const progress = t * stepRate + phase;
    const cycleIdx = Math.floor(progress / 3);
    const local = progress % 3;
    const prevX = bx + Math.sin(phase + (cycleIdx - 1) * 1.7) * 5.5;
    const prevY = by + Math.cos(phase + (cycleIdx - 1) * 1.3) * 2.4;
    const nextX = bx + Math.sin(phase + cycleIdx * 1.7) * 5.5;
    const nextY = by + Math.cos(phase + cycleIdx * 1.3) * 2.4;
    const hopT = local > 2 ? (local - 2) : 0;
    const x = +(prevX + (nextX - prevX) * hopT).toFixed(2);
    const y = +(prevY + (nextY - prevY) * hopT).toFixed(2);
    const hopLift = happy
      ? Math.abs(Math.sin(t * 8.2 + phase)) * 4.4
      : (hopT > 0 ? Math.sin(hopT * Math.PI) * 4.2 : 0);
    const facing = Number.isFinite(options.playerX) && happy && Math.abs(options.playerX - x) > 3
      ? (options.playerX >= x ? 1 : -1)
      : (nextX >= prevX ? 1 : -1);
    return {
      x,
      y,
      drawY: +(y - hopLift).toFixed(2),
      depth: y,
      scaleX: 1,
      scaleY: 1,
      rotation: happy ? +(Math.sin(t * 9) * 0.06).toFixed(3) : 0,
      flipX: facing < 0,
      frameVariant: hopLift > 1.1 ? 'hop' : 'idle',
      shadowWidth: +(9.6 - hopLift * 0.35).toFixed(2),
      shadowHeight: +(3.5 - hopLift * 0.12).toFixed(2),
      shadowAlpha: 0.65
    };
  }

  const speed = happy ? 1.45 : 0.92;
  const angle = t * speed + phase;
  const radiusX = happy ? 6.5 : 10.5;
  const x = +(bx + Math.cos(angle) * radiusX).toFixed(2);
  const y = +(by + Math.sin(angle * 2) * 3.8).toFixed(2);
  const hover = 10 + Math.sin(t * 3.2 + phase) * 2.4;
  return {
    x,
    y,
    drawY: +(y - hover).toFixed(2),
    depth: +(y + 1).toFixed(2),
    scaleX: 1,
    scaleY: 1,
    rotation: +(Math.cos(angle) * 0.16).toFixed(3),
    flipX: Math.sin(angle) < 0,
    frameVariant: Math.sin(t * (happy ? 18 : 11) + phase) > 0 ? 'open' : 'fold',
    shadowWidth: 7.2,
    shadowHeight: 2.6,
    shadowAlpha: 0.44
  };
}

function makeCritterCanvasTexture(scene, key, w, h, drawFn) {
  if (!scene?.textures || scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.context;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  drawFn(ctx, w, h);
  ctx.restore();
  tex.refresh();
}

export function createCritterTextures(scene) {
  if (!scene?.textures) return;
  for (const [variant, pal] of Object.entries(CRITTER_PALETTES.cat)) {
    for (const mood of ['idle', 'happy']) {
      const key = `critter-cat-${variant}-${mood}`;
      makeCritterCanvasTexture(scene, key, 30, 26, ctx => {
        const happy = mood === 'happy';
        // Tail
        ctx.strokeStyle = pal.patch;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        if (happy) {
          ctx.moveTo(8, 19);
          ctx.quadraticCurveTo(3, 12, 7, 7);
        } else {
          ctx.moveTo(9, 20);
          ctx.quadraticCurveTo(3, 21, 5, 16);
        }
        ctx.stroke();

        // Cozy loaf body
        ctx.fillStyle = pal.coat;
        ctx.beginPath();
        ctx.ellipse(14.5, 18.5, 7.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.patch;
        ctx.beginPath();
        ctx.ellipse(12, 16.8, 3.6, 2.5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        if (pal.spot2) {
          ctx.fillStyle = pal.spot2;
          ctx.beginPath();
          ctx.ellipse(16.5, 17.5, 2.6, 2.1, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(82, 62, 46, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(14.5, 18.5, 7.2, 5.2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Round head & ears
        const hy = happy ? 11.2 : 12.2;
        ctx.fillStyle = pal.coat;
        ctx.beginPath();
        ctx.arc(20, hy, 5.2, 0, Math.PI * 2);
        ctx.fill();
        // Ears
        for (const [ex, tipX, col] of [[16.5, 15.2, pal.patch], [22.8, 24.2, pal.spot2 ?? pal.patch]]) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(ex - 1.5, hy - 3.5);
          ctx.lineTo(tipX, hy - 8.2);
          ctx.lineTo(ex + 2.1, hy - 4.2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = pal.ear;
          ctx.beginPath();
          ctx.moveTo(ex - 0.5, hy - 4.2);
          ctx.lineTo(tipX, hy - 6.8);
          ctx.lineTo(ex + 1.2, hy - 4.6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(82, 62, 46, 0.55)';
        ctx.beginPath();
        ctx.arc(20, hy, 5.2, 0, Math.PI * 2);
        ctx.stroke();

        // Face
        ctx.fillStyle = pal.belly;
        ctx.beginPath();
        ctx.ellipse(20.6, hy + 1.5, 3.2, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4a382b';
        ctx.lineWidth = 1;
        if (happy) {
          for (const ex of [18.5, 22.3]) {
            ctx.beginPath();
            ctx.arc(ex, hy - 0.2, 1.1, Math.PI, 0, false);
            ctx.stroke();
          }
        } else {
          for (const ex of [18.5, 22.3]) {
            ctx.beginPath();
            ctx.arc(ex, hy + 0.2, 1.0, 0, Math.PI, false);
            ctx.stroke();
          }
        }
        ctx.fillStyle = '#df8d7e';
        ctx.beginPath();
        ctx.arc(17.2, hy + 1.5, 0.9, 0, Math.PI * 2);
        ctx.arc(23.6, hy + 1.5, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d47c71';
        ctx.beginPath();
        ctx.arc(20.7, hy + 1.1, 0.75, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  for (const [variant, pal] of Object.entries(CRITTER_PALETTES.bird)) {
    for (const pose of ['idle', 'hop']) {
      const key = `critter-bird-${variant}-${pose}`;
      makeCritterCanvasTexture(scene, key, 22, 22, ctx => {
        const hopping = pose === 'hop';
        // Tiny legs
        ctx.strokeStyle = '#6b5340';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(9.5, 16.5);
        ctx.lineTo(9, hopping ? 19 : 20);
        ctx.moveTo(12.5, 16.5);
        ctx.lineTo(13, hopping ? 19 : 20);
        ctx.stroke();

        // Tail
        ctx.fillStyle = pal.wing;
        ctx.beginPath();
        ctx.moveTo(7, 13.5);
        ctx.lineTo(2.2, hopping ? 10 : 12);
        ctx.lineTo(4.2, hopping ? 13.2 : 15);
        ctx.closePath();
        ctx.fill();

        // Plump body & head
        ctx.fillStyle = pal.body;
        ctx.beginPath();
        ctx.ellipse(11, 13.2, 5.2, 4.4, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.belly;
        ctx.beginPath();
        ctx.ellipse(12.2, 14.2, 3.6, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wing (flutters up when hopping)
        ctx.fillStyle = pal.wing;
        ctx.beginPath();
        if (hopping) {
          ctx.ellipse(9.5, 9.8, 4.2, 2.2, -0.55, 0, Math.PI * 2);
        } else {
          ctx.ellipse(9.8, 13, 3.8, 2.3, -0.15, 0, Math.PI * 2);
        }
        ctx.fill();

        // Soft pencil outline
        ctx.strokeStyle = 'rgba(72, 58, 46, 0.52)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(11, 13.2, 5.2, 4.4, -0.15, 0, Math.PI * 2);
        ctx.stroke();

        // Eye, blush & beak
        ctx.fillStyle = '#332922';
        ctx.beginPath();
        ctx.arc(13.8, 11.4, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.cheek;
        ctx.beginPath();
        ctx.arc(12.5, 12.6, 1.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e5a24a';
        ctx.beginPath();
        ctx.moveTo(15.8, 11.2);
        ctx.lineTo(18.8, 12.1);
        ctx.lineTo(15.6, 12.9);
        ctx.closePath();
        ctx.fill();
      });
    }
  }

  for (const [variant, pal] of Object.entries(CRITTER_PALETTES.butterfly)) {
    for (const flap of ['open', 'fold']) {
      const key = `critter-butterfly-${variant}-${flap}`;
      makeCritterCanvasTexture(scene, key, 20, 18, ctx => {
        const open = flap === 'open';
        const rx = open ? 4.3 : 2.1;
        const dx = open ? 4.2 : 2.1;
        ctx.globalAlpha = 0.9;
        for (const sign of [-1, 1]) {
          ctx.fillStyle = pal.wing;
          ctx.beginPath();
          ctx.ellipse(10 + sign * dx, 7.6, rx, 3.6, sign * 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = pal.glow;
          ctx.beginPath();
          ctx.ellipse(10 + sign * dx * 0.85, 7.4, rx * 0.45, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = pal.wing;
          ctx.beginPath();
          ctx.ellipse(10 + sign * dx * 0.72, 11.6, rx * 0.72, 2.5, -sign * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = pal.rim;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(10 + sign * dx, 7.6, rx, 3.6, sign * 0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#5a4636';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(10, 5.4);
        ctx.lineTo(10, 13.5);
        ctx.stroke();
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(10, 5.6);
        ctx.quadraticCurveTo(8.3, 3.2, 7.6, 3.0);
        ctx.moveTo(10, 5.6);
        ctx.quadraticCurveTo(11.7, 3.2, 12.4, 3.0);
        ctx.stroke();
      });
    }
  }
}

export function spawnIslandCritters(scene, defs = ISLAND_CRITTERS) {
  if (!scene?.add || !Array.isArray(defs)) return [];
  createCritterTextures(scene);
  return defs.map(spec => {
    const [x, y] = spec.point;
    const initTex = `critter-${spec.kind}-${spec.variant}-${spec.kind === 'butterfly' ? 'open' : 'idle'}`;
    const shadow = scene.add.image(x, y, 'ground-shadow')
      .setOrigin(0.5, 0.55)
      .setDepth(y - 0.12);
    const originY = spec.kind === 'butterfly' ? 0.5 : 0.88;
    const sprite = scene.add.image(x, y, initTex)
      .setOrigin(0.5, originY)
      .setDepth(y);
    scene.world?.push(shadow, sprite);
    return {
      spec,
      shadow,
      sprite,
      x,
      y,
      active: true,
      happyUntil: 0,
      lastReactAt: -30000
    };
  });
}

export function updateIslandCritters(critters, opts = {}) {
  if (!Array.isArray(critters) || !critters.length) return;
  const weather = opts.weather ?? 'sunny';
  const minutes = opts.minutes ?? 495;
  const time = opts.time ?? 0;
  const playerPos = opts.playerPos;
  const canReact = Boolean(opts.canReact && playerPos);
  const onReact = opts.onReact;
  const shadowFactor = Number.isFinite(opts.shadowFactor) ? Math.max(0.2, Math.min(1, opts.shadowFactor)) : 1;

  for (const c of critters) {
    const active = isCritterActive(c.spec, weather, minutes);
    c.active = active;
    if (!active) {
      if (c.sprite.visible) c.sprite.setVisible(false);
      if (c.shadow.visible) c.shadow.setVisible(false);
      continue;
    }
    const dist = playerPos ? Math.hypot(playerPos.x - c.x, playerPos.y - c.y) : Infinity;
    if (canReact && dist < (c.spec.reactRadius ?? 36)) {
      c.happyUntil = Math.max(c.happyUntil, time + 2600);
      if (time - c.lastReactAt > 12000) {
        c.lastReactAt = time;
        onReact?.(c);
      }
    }
    const happy = time < c.happyUntil;
    const pose = critterPoseAt(c.spec, time, { happy, playerX: happy ? playerPos?.x : undefined });
    c.x = pose.x;
    c.y = pose.y;
    const texKey = `critter-${c.spec.kind}-${c.spec.variant}-${pose.frameVariant}`;
    if (c.sprite.texture?.key !== texKey) c.sprite.setTexture(texKey);
    c.sprite
      .setPosition(pose.x, pose.drawY)
      .setDepth(pose.depth)
      .setFlipX(pose.flipX)
      .setScale(pose.scaleX, pose.scaleY)
      .setRotation(pose.rotation)
      .setVisible(true);
    c.shadow
      .setPosition(pose.x, pose.y)
      .setDisplaySize(pose.shadowWidth, pose.shadowHeight)
      .setDepth(pose.y - 0.12)
      .setAlpha(pose.shadowAlpha * shadowFactor)
      .setVisible(true);
  }
}

export function hitTestCritter(critters, x, y, radius = 14) {
  if (!Array.isArray(critters)) return null;
  let best = null;
  let bestDist = Infinity;
  for (const c of critters) {
    if (!c.active || !c.sprite?.visible) continue;
    const targetY = c.spec.kind === 'butterfly' ? c.sprite.y : c.sprite.y - 7;
    const d = Math.hypot(x - c.sprite.x, y - targetY);
    if (d <= radius && d < bestDist) {
      best = c;
      bestDist = d;
    }
  }
  return best;
}
