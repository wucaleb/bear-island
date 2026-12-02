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
