export function scenery(scene, config) {
  const lamps = [];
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
      for (let j=0; j<6; j++) {
        const px = Math.sin(i * 16 + j * 7.3)*8;
        const py = Math.cos(i * 43 + j * 5.7)*4;
        g.lineStyle(1,0x526449,0.8).lineBetween(px,py,px+1,py-4);
        g.fillStyle(j % 2 ? 0xe3b377 : 0xd19a83,0.93).fillCircle(px+1,py-4,1.55);
      }
    }
    return g;
  });
  return {objects,lamps};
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
  }
  return { objects, lamps };
}
