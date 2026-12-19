// The provided side poses overlap the feet. A shaded rear limb and a near limb
// are composited from that artwork so each step alternates its supporting foot.
const frontSteps = [
  [-10,0, 10,8], [-5,0, 6,18],
  [-10,8, 10,0], [-6,18, 5,0]
];
const sideSteps = [
  [29,0, -21,8], [0,0, 12,18],
  [-21,8, 29,0], [12,18, 0,0]
];

function paintLeg(ctx,source,sourceX,legX,legWidth,knee,sole,size,shift,lift) {
  const bend = Math.round((sole-knee)*.68);
  const safeLift = Math.min(lift,bend*.58);
  for (let y=knee; y<sole+2; y+=2) {
    const height = Math.min(2,size-y);
    if (height <= 0) break;
    const at = offset => {
      const t = Math.min(1,(offset-knee)/bend);
      return t*t*(3-2*t);
    };
    const blend = at(y);
    const drawnY = y-safeLift*blend;
    const drawnEnd = y+height-safeLift*at(y+height);
    ctx.drawImage(source,sourceX+legX,y,legWidth,height,
      legX+shift*blend,drawnY,legWidth,drawnEnd-drawnY+.1);
  }
}

export function composeWalkingSheet(source,profile) {
  const size = profile.frameWidth;
  const walkCanvas = document.createElement('canvas');
  walkCanvas.width = size*5;
  walkCanvas.height = size*4;
  const ctx = walkCanvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const sole = Math.round(profile.origin[1]*size);
  const defaultKnee = sole-Math.round(profile.bodyHeight*.24);
  const half = size/2;
  for (let row=0; row<4; row++) {
    const sourceX = row*size;
    const [legLeft,legRight,knee] = profile.stepLegs?.[row] ?? [0,size,defaultKnee];
    const footWidth = legRight-legLeft;
    ctx.drawImage(source,sourceX,0,size,size,0,row*size,size,size);
    const side = row === 1 || row === 2;
    const step = side ? sideSteps : frontSteps;
    const sign = row === 1 ? -1 : 1;
    step.forEach(([firstX,firstLift,secondX,secondLift],i) => {
      ctx.save();
      ctx.translate((i+1)*size,row*size);
      ctx.beginPath();
      ctx.rect(0,0,size,size);
      ctx.clip();
      // Preserve tails or accessories outside the animated leg area.
      if (legLeft > 0) {
        ctx.drawImage(source,sourceX,knee,legLeft,size-knee,0,knee,legLeft,size-knee);
      }
      if (legRight < size) {
        ctx.drawImage(source,sourceX+legRight,knee,size-legRight,size-knee,legRight,knee,size-legRight,size-knee);
      }
      if (side) {
        ctx.filter = 'brightness(0.77)';
        paintLeg(ctx,source,sourceX,legLeft,footWidth,knee,sole,size,secondX*sign,secondLift);
        ctx.filter = 'none';
        paintLeg(ctx,source,sourceX,legLeft,footWidth,knee,sole,size,firstX*sign,firstLift);
      } else {
        paintLeg(ctx,source,sourceX,legLeft,half-legLeft,knee,sole,size,firstX,firstLift);
        paintLeg(ctx,source,sourceX,half,legRight-half,knee,sole,size,secondX,secondLift);
      }
      ctx.drawImage(source,sourceX,0,size,knee,0,0,size,knee);
      ctx.restore();
    });
  }
  return walkCanvas;
}

export function seatJoints(profile,facing) {
  const {frameWidth:width,frameHeight:height,bodyHeight = height,origin} = profile;
  const row = facing === 'left' ? 1 : facing === 'right' ? 2 : 0;
  const sole = Math.round(origin[1]*height);
  const legs = profile.stepLegs?.[row];
  return {
    left: legs?.[0] ?? 0,
    right: legs?.[1] ?? width,
    hip: legs ? legs[2]-Math.round(bodyHeight*.062) : sole-Math.round(bodyHeight*.19),
    sole,
    lift: Math.round(bodyHeight*.045),
    direction: row === 1 ? -1 : row === 2 ? 1 : 0
  };
}

// Reuse the idle frame. Draw the legs as rigid pieces underneath the untouched torso.
export function paintSeatPose(ctx,frame,joints,bend) {
  const {cutX,cutY,cutWidth:width,cutHeight:height} = frame;
  const source = frame.source.image;
  const {left,right,hip,lift,direction} = joints;
  ctx.clearRect(0,0,width,height);
  if (bend === 0) {
    ctx.drawImage(source,cutX,cutY,width,height,0,0,width,height);
    return joints.sole;
  }
  const split = width/2;
  const limbTop = hip-lift;
  const limbHeight = height-limbTop;
  const strip = (x,y,w,h) => {
    if (w > 0) ctx.drawImage(source,cutX+x,cutY+y,w,h,x,y,w,h);
  };
  const leg = (start,end,pivot,swing,raise,angle) => {
    const w = end-start;
    if (w <= 0) return;
    ctx.save();
    ctx.translate(pivot+swing*bend,hip-raise*bend);
    ctx.rotate(angle*bend);
    ctx.drawImage(source,cutX+start,cutY+limbTop,w,limbHeight,start-pivot,limbTop-hip,w,limbHeight);
    ctx.restore();
  };
  strip(0,hip,left,height-hip);
  strip(right,hip,width-right,height-hip);
  if (direction) {
    ctx.save();
    ctx.globalAlpha = bend;
    ctx.filter = 'brightness(0.80)';
    leg(left,right,split,lift*2.16*direction,lift*1.16,-direction*.28);
    ctx.restore();
    leg(left,right,split,lift*1.13*direction,lift,-direction*.37);
  } else {
    leg(left,split,split-width*.085,-lift*.15,lift*1.18,.11);
    leg(split,right,split+width*.085,lift*.22,lift,-.09);
  }
  ctx.clearRect(0,0,width,hip);
  strip(0,0,width,hip);
  const pixels = ctx.getImageData(0,hip,width,height-hip).data;
  for (let i=pixels.length-1; i>=0; i-=4) {
    if (pixels[i] > 96) return hip + Math.floor(i/(width*4));
  }
  return joints.sole;
}

// Both drawings share the same pelvis marker and pixel scale.
export function blendSeatIllustration(ctx,image,mix,mirror,keepOriginalAbove = 0,scale = 1,anchorY = image.height/2) {
  ctx.save();
  ctx.fillStyle = '#000';
  if (mirror) {
    ctx.translate(image.width,0);
    ctx.scale(-1,1);
  }
  const {width,height} = image;
  let source = image;
  if (scale !== 1) {
    const scaled = document.createElement('canvas');
    scaled.width = width;
    scaled.height = height;
    const sctx = scaled.getContext('2d');
    sctx.imageSmoothingQuality = 'high';
    const dw = width*scale;
    const dh = height*scale;
    sctx.drawImage(image,(width-dw)/2,anchorY-anchorY*scale,dw,dh);
    source = scaled;
  }
  const band = (y,h,opacity) => {
    ctx.globalAlpha = opacity*mix;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(0,y,width,h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(source,0,y,width,h,0,y,width,h);
  };
  let y = keepOriginalAbove;
  if (y) {
    // Keep the original face and let only the shoulder seam blend into the posed body.
    for (const opacity of [.2,.4,.6,.8]) {
      const h = Math.min(4,height-y);
      if (h <= 0) break;
      band(y,h,opacity);
      y += h;
    }
  }
  if (y < height) band(y,height-y,1);
  ctx.restore();
}

const CLOTHING_ANCHORS = {
  'bear-01': {
    hat: { ratio: 0.81, sizeScale: 0.78, sideDx: 0.052 },
    scarf: { ratio: 0.48, sizeScale: 0.84, sideDx: 0.032 }
  },
  'bear-02': {
    hat: { ratio: 0.955, sizeScale: 0.82, sideDx: 0.042 },
    scarf: { ratio: 0.545, sizeScale: 0.88, sideDx: 0.044 }
  },
  'bear-03': {
    hat: { ratio: 0.905, sizeScale: 0.76, sideDx: 0.032 },
    scarf: { ratio: 0.49, sizeScale: 0.86, sideDx: 0.012 }
  },
  'bear-04': {
    hat: { ratio: 0.945, sizeScale: 0.80, sideDx: 0.022 },
    scarf: { ratio: 0.485, sizeScale: 0.84, sideDx: 0.018 }
  },
  'bear-05': {
    hat: { ratio: 0.955, sizeScale: 0.76, sideDx: 0.0 },
    scarf: { ratio: 0.555, sizeScale: 0.80, sideDx: 0.028 }
  }
};

/**
 * Return calibrated anchor ratio, size scale, and facing offset for a bear accessory slot.
 * @param {string} bearId
 * @param {string} category
 * @param {string} [facing='down']
 * @returns {{ ratio: number, sizeScale: number, dx: number, dy: number }}
 */
export function clothingAnchorProfile(bearId, category, facing = 'down') {
  const entry = CLOTHING_ANCHORS[bearId] ?? CLOTHING_ANCHORS['bear-02'];
  const base = category === 'hat'
    ? entry.hat
    : category === 'scarf'
      ? entry.scarf
      : { ratio: 0.5, sizeScale: 0.82, sideDx: 0 };
  const sideSign = facing === 'left' ? 1 : facing === 'right' ? -1 : 0;
  return {
    ratio: base.ratio,
    sizeScale: base.sizeScale,
    dx: (base.sideDx ?? 0) * sideSign,
    dy: 0
  };
}

function parseColorRgb(hex, fallback = [220, 185, 130]) {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}

function rgbaStr(rgb, alpha = 1) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
}

/** Paint soft deterministic watercolor pigment granulation inside the current clip region. */
function paintWatercolorGrain(ctx, seedStr, cx, cy, rx, ry, darkRgb, lightRgb) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const nextRand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967295;
  };
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const px = cx + (nextRand() * 2 - 1) * rx;
    const py = cy + (nextRand() * 2 - 1) * ry;
    const rad = 1.6 + nextRand() * 4.4;
    const useLight = nextRand() > 0.48;
    ctx.fillStyle = rgbaStr(useLight ? lightRgb : darkRgb, useLight ? 0.08 : 0.07);
    ctx.beginPath();
    ctx.ellipse(px, py, rad, rad * (0.65 + nextRand() * 0.5), nextRand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Stroke an organic soft-edged watercolor pigment boundary instead of a hard vector outline. */
function strokeSoftEdge(ctx, edgeRgb, width = 1.5) {
  ctx.save();
  ctx.strokeStyle = rgbaStr(edgeRgb, 0.16);
  ctx.lineWidth = width + 1.6;
  ctx.stroke();
  ctx.strokeStyle = rgbaStr(edgeRgb, 0.44);
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

/**
 * Paint a soft picture-book watercolor hat or scarf fallback onto a 2D canvas.
 * Serves as the procedural fallback until sliced transparent PNGs are configured.
 */
export function paintClothingAccessory(ctx, item, facing = 'down', size = 128) {
  ctx.clearRect(0, 0, size, size);
  if (!item) return;
  const colors = item.colors ?? {};
  const baseRgb = parseColorRgb(colors.primary, [229, 195, 123]);
  const shadeRgb = parseColorRgb(colors.secondary, mixRgb(baseRgb, [90, 62, 42], 0.3));
  const accentRgb = parseColorRgb(colors.accent, [255, 244, 228]);
  const edgeRgb = parseColorRgb(colors.outline, mixRgb(shadeRgb, [56, 38, 28], 0.45));
  const sunRgb = mixRgb(baseRgb, [255, 250, 236], 0.48);
  const deepRgb = mixRgb(shadeRgb, edgeRgb, 0.4);

  const s = size / 128;
  const dir = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
  const isBack = facing === 'up';
  const seed = `${item.id || item.style || 'acc'}:${facing}`;

  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const makeWash = (x0, y0, x1, y1) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, rgbaStr(sunRgb, 0.96));
    g.addColorStop(0.45, rgbaStr(baseRgb, 0.96));
    g.addColorStop(1, rgbaStr(shadeRgb, 0.96));
    return g;
  };

  if (item.category === 'hat') {
    const cx = 64;
    const cy = 68;
    if (item.style === 'straw') {
      const tilt = dir * 0.07;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      // Soft brim shadow underneath
      ctx.fillStyle = rgbaStr(deepRgb, 0.18);
      ctx.beginPath();
      ctx.ellipse(0, 7, 41, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Organic gently waved straw brim
      const traceBrim = () => {
        ctx.beginPath();
        ctx.moveTo(-43, 2);
        ctx.bezierCurveTo(-39, -9, -16, -12, 0, -11);
        ctx.bezierCurveTo(16, -12, 39, -9, 43, 2);
        ctx.bezierCurveTo(44, 10, 22, 14, 0, 13.5);
        ctx.bezierCurveTo(-22, 14, -44, 10, -43, 2);
        ctx.closePath();
      };
      traceBrim();
      ctx.fillStyle = makeWash(-28, -10, 28, 14);
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Underside shade near crown & woven concentric straw braid lines
      ctx.fillStyle = rgbaStr(shadeRgb, 0.25);
      ctx.beginPath();
      ctx.ellipse(0, 2, 27, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      paintWatercolorGrain(ctx, seed + ':brim', 0, 2, 42, 13, shadeRgb, sunRgb);
      ctx.strokeStyle = rgbaStr(shadeRgb, 0.45);
      ctx.lineWidth = 1.25;
      for (const [rx, ry] of [[37, 9.8], [31, 8.2], [25.5, 6.8]]) {
        ctx.setLineDash([4.5, 2.5]);
        ctx.beginPath();
        ctx.ellipse(0, 2.5, rx, ry, 0, 0.12, Math.PI - 0.12);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      traceBrim();
      strokeSoftEdge(ctx, edgeRgb, 1.35);

      // Woven straw crown (soft flat-topped dome)
      const traceCrown = () => {
        ctx.beginPath();
        ctx.moveTo(-22, 1);
        ctx.bezierCurveTo(-22, -16, -16, -24, 0, -24);
        ctx.bezierCurveTo(16, -24, 22, -16, 22, 1);
        ctx.quadraticCurveTo(0, 6.5, -22, 1);
        ctx.closePath();
      };
      traceCrown();
      ctx.fillStyle = makeWash(-18, -24, 20, 6);
      ctx.fill();
      ctx.save();
      ctx.clip();
      paintWatercolorGrain(ctx, seed + ':crown', 0, -10, 22, 15, shadeRgb, sunRgb);
      ctx.strokeStyle = rgbaStr(shadeRgb, 0.32);
      ctx.lineWidth = 1.1;
      for (let wy = -18; wy <= -4; wy += 4.5) {
        ctx.setLineDash([3.5, 2.2]);
        ctx.beginPath();
        ctx.moveTo(-22, wy);
        ctx.quadraticCurveTo(0, wy + 3.2, 22, wy);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = rgbaStr(sunRgb, 0.34);
      ctx.beginPath();
      ctx.ellipse(-6, -16, 10, 4.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      traceCrown();
      strokeSoftEdge(ctx, edgeRgb, 1.35);

      // Fabric ribbon band
      ctx.beginPath();
      ctx.moveTo(-22, -4.5);
      ctx.quadraticCurveTo(0, 1.5, 22, -4.5);
      ctx.lineTo(22.4, 1.2);
      ctx.quadraticCurveTo(0, 7.2, -22.4, 1.2);
      ctx.closePath();
      const ribbonGrad = ctx.createLinearGradient(-20, -4, 20, 6);
      ribbonGrad.addColorStop(0, rgbaStr(mixRgb(accentRgb, [255, 250, 240], 0.28), 0.96));
      ribbonGrad.addColorStop(1, rgbaStr(accentRgb, 0.96));
      ctx.fillStyle = ribbonGrad;
      ctx.fill();
      strokeSoftEdge(ctx, edgeRgb, 1.1);

      // Ribbon bow & trailing ends
      const bowX = isBack ? 0 : (dir ? -dir * 16 : -17);
      const bowY = isBack ? 2.5 : 0.8;
      ctx.fillStyle = rgbaStr(accentRgb, 0.96);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(bowX, bowY);
        ctx.quadraticCurveTo(bowX + side * 8, bowY - 4.5, bowX + side * 7.5, bowY + 1.5);
        ctx.quadraticCurveTo(bowX + side * 4, bowY + 3.5, bowX, bowY);
        ctx.fill();
        strokeSoftEdge(ctx, edgeRgb, 0.95);
      }
      ctx.beginPath();
      ctx.moveTo(bowX - 1.5, bowY + 1.5);
      ctx.quadraticCurveTo(bowX - 5, bowY + 9, bowX - 7.5, bowY + 12.5);
      ctx.lineTo(bowX - 2.5, bowY + 11.2);
      ctx.lineTo(bowX + 1.5, bowY + 13.5);
      ctx.quadraticCurveTo(bowX + 2.5, bowY + 7, bowX + 1.5, bowY + 1.5);
      ctx.closePath();
      ctx.fill();
      strokeSoftEdge(ctx, edgeRgb, 0.95);
      ctx.restore();
    } else if (item.style === 'beanie') {
      ctx.save();
      ctx.translate(cx + dir * 1.5, cy);
      ctx.rotate(dir * 0.04);

      // Cozy knit crown
      const traceDome = () => {
        ctx.beginPath();
        ctx.moveTo(-25, 0);
        ctx.bezierCurveTo(-26, -19, -15, -28, 0, -28);
        ctx.bezierCurveTo(15, -28, 26, -19, 25, 0);
        ctx.quadraticCurveTo(0, 5, -25, 0);
        ctx.closePath();
      };
      traceDome();
      ctx.fillStyle = makeWash(-18, -28, 20, 4);
      ctx.fill();
      ctx.save();
      ctx.clip();
      paintWatercolorGrain(ctx, seed + ':beanie', 0, -13, 25, 16, shadeRgb, sunRgb);
      // Soft knitted rib curves & subtle chevron texture
      ctx.strokeStyle = rgbaStr(shadeRgb, 0.36);
      ctx.lineWidth = 1.6;
      for (const offset of [-14, -7, 0, 7, 14]) {
        ctx.beginPath();
        ctx.moveTo(offset * 0.42, -26);
        ctx.quadraticCurveTo(offset * 0.96, -14, offset * 1.28, -1);
        ctx.stroke();
      }
      ctx.fillStyle = rgbaStr(sunRgb, 0.28);
      ctx.beginPath();
      ctx.ellipse(-7, -18, 9, 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      traceDome();
      strokeSoftEdge(ctx, edgeRgb, 1.35);

      // Gently arched ribbed fold-up cuff
      const traceCuff = () => {
        ctx.beginPath();
        ctx.moveTo(-27, -2);
        ctx.quadraticCurveTo(0, -7, 27, -2);
        ctx.bezierCurveTo(29, 3, 27, 9, 24, 9.5);
        ctx.quadraticCurveTo(0, 4.5, -24, 9.5);
        ctx.bezierCurveTo(-27, 9, -29, 3, -27, -2);
        ctx.closePath();
      };
      traceCuff();
      const cuffGrad = ctx.createLinearGradient(-26, -6, 26, 9);
      cuffGrad.addColorStop(0, rgbaStr(mixRgb(baseRgb, sunRgb, 0.25), 0.98));
      cuffGrad.addColorStop(0.55, rgbaStr(shadeRgb, 0.96));
      cuffGrad.addColorStop(1, rgbaStr(deepRgb, 0.96));
      ctx.fillStyle = cuffGrad;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = rgbaStr(edgeRgb, 0.24);
      ctx.lineWidth = 1.35;
      for (let rx = -21; rx <= 21; rx += 5.2) {
        ctx.beginPath();
        ctx.moveTo(rx, -6);
        ctx.quadraticCurveTo(rx * 0.98, 2, rx, 9);
        ctx.stroke();
      }
      ctx.restore();
      traceCuff();
      strokeSoftEdge(ctx, edgeRgb, 1.25);

      // Fluffy scalloped yarn pom-pom
      const px = -dir * 2;
      const py = -31;
      ctx.fillStyle = rgbaStr(deepRgb, 0.2);
      ctx.beginPath();
      ctx.ellipse(px, py + 4.5, 8.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      const pomGrad = ctx.createRadialGradient(px - 2.5, py - 3, 1.5, px, py, 10);
      pomGrad.addColorStop(0, rgbaStr([255, 252, 245], 0.98));
      pomGrad.addColorStop(0.7, rgbaStr(accentRgb, 0.96));
      pomGrad.addColorStop(1, rgbaStr(mixRgb(accentRgb, shadeRgb, 0.25), 0.96));
      ctx.fillStyle = pomGrad;
      ctx.beginPath();
      const puffs = 9;
      for (let i = 0; i <= puffs; i++) {
        const a0 = (i / puffs) * Math.PI * 2;
        const a1 = ((i + 0.5) / puffs) * Math.PI * 2;
        const a2 = ((i + 1) / puffs) * Math.PI * 2;
        const r = 8.4;
        const rMid = 10.1;
        if (i === 0) ctx.moveTo(px + Math.cos(a0) * r, py + Math.sin(a0) * r);
        ctx.quadraticCurveTo(
          px + Math.cos(a1) * rMid,
          py + Math.sin(a1) * rMid,
          px + Math.cos(a2) * r,
          py + Math.sin(a2) * r
        );
      }
      ctx.closePath();
      ctx.fill();
      strokeSoftEdge(ctx, mixRgb(edgeRgb, accentRgb, 0.45), 1.05);
      ctx.restore();
    } else {
      // Softly draped watercolor painter beret (slouchy asymmetric crown + contoured headband)
      const drapeDir = dir !== 0 ? -dir : 1;
      ctx.save();
      ctx.translate(cx + dir * 2, cy);
      ctx.rotate(dir !== 0 ? -dir * 0.14 : 0.11);

      // Contoured wool headband hugging the crown
      const traceBand = () => {
        ctx.beginPath();
        ctx.moveTo(-22, 1.5);
        ctx.quadraticCurveTo(0, -3.5, 22, 1.5);
        ctx.quadraticCurveTo(23.5, 5.5, 20.5, 7.2);
        ctx.quadraticCurveTo(0, 2.8, -20.5, 7.2);
        ctx.quadraticCurveTo(-23.5, 5.5, -22, 1.5);
        ctx.closePath();
      };
      traceBand();
      ctx.fillStyle = rgbaStr(shadeRgb, 0.96);
      ctx.fill();
      strokeSoftEdge(ctx, edgeRgb, 1.15);

      // Slouchy asymmetric draped wool crown
      const traceBeret = () => {
        ctx.beginPath();
        if (drapeDir > 0) {
          ctx.moveTo(-22, 2.2);
          ctx.bezierCurveTo(-26, -4, -22, -17.5, -5, -20.5);
          ctx.bezierCurveTo(13, -23.5, 31, -14.5, 30, -2.5);
          ctx.bezierCurveTo(29.5, 3.8, 21, 5.2, 15, 3.4);
          ctx.quadraticCurveTo(0, 0.8, -22, 2.2);
        } else {
          ctx.moveTo(22, 2.2);
          ctx.bezierCurveTo(26, -4, 22, -17.5, 5, -20.5);
          ctx.bezierCurveTo(-13, -23.5, -31, -14.5, -30, -2.5);
          ctx.bezierCurveTo(-29.5, 3.8, -21, 5.2, -15, 3.4);
          ctx.quadraticCurveTo(0, 0.8, 22, 2.2);
        }
        ctx.closePath();
      };
      traceBeret();
      const beretGrad = ctx.createRadialGradient(-6 * drapeDir, -14, 3, 2 * drapeDir, -6, 32);
      beretGrad.addColorStop(0, rgbaStr(sunRgb, 0.98));
      beretGrad.addColorStop(0.55, rgbaStr(baseRgb, 0.96));
      beretGrad.addColorStop(1, rgbaStr(shadeRgb, 0.97));
      ctx.fillStyle = beretGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      paintWatercolorGrain(ctx, seed + ':beret', 0, -8, 28, 14, shadeRgb, sunRgb);
      // Soft draped fold creases
      ctx.strokeStyle = rgbaStr(deepRgb, 0.28);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2 * drapeDir, -19);
      ctx.quadraticCurveTo(10 * drapeDir, -10, 17 * drapeDir, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5 * drapeDir, -18);
      ctx.quadraticCurveTo(-14 * drapeDir, -9, -15 * drapeDir, 1.5);
      ctx.stroke();
      // Soft sunlit wool highlight along upper fold
      ctx.strokeStyle = rgbaStr(sunRgb, 0.45);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-15 * drapeDir, -12);
      ctx.quadraticCurveTo(2 * drapeDir, -20.5, 19 * drapeDir, -11);
      ctx.stroke();
      // Delicate accent piping along lower rim
      ctx.strokeStyle = rgbaStr(accentRgb, 0.72);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-21, 1.6);
      ctx.quadraticCurveTo(0, -1.5, 21, 1.6);
      ctx.stroke();
      ctx.restore();
      traceBeret();
      strokeSoftEdge(ctx, edgeRgb, 1.3);

      // Small curved felted wool stem on top
      ctx.strokeStyle = rgbaStr(edgeRgb, 0.65);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-1 * drapeDir, -20.5);
      ctx.quadraticCurveTo(1.5 * drapeDir, -25, 4.5 * drapeDir, -24.5);
      ctx.stroke();

      // Subtle petal/stitch brooch accent on front/side
      if (!isBack) {
        ctx.fillStyle = rgbaStr(accentRgb, 0.9);
        ctx.beginPath();
        ctx.arc(13 * drapeDir, -6.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgbaStr(sunRgb, 0.7);
        ctx.beginPath();
        ctx.arc(12.2 * drapeDir, -7.2, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (item.category === 'scarf') {
    const cx = 64;
    const cy = 54;
    const drawOrganicTail = (tx, ty, wTop, wBot, len, curveX, angle) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(angle);
      const traceTail = () => {
        ctx.beginPath();
        ctx.moveTo(-wTop / 2, 0);
        ctx.bezierCurveTo(-wTop / 2 + curveX * 0.4, len * 0.42, -wBot / 2 + curveX, len * 0.78, -wBot / 2 + curveX, len);
        ctx.quadraticCurveTo(curveX, len + 2.4, wBot / 2 + curveX, len);
        ctx.bezierCurveTo(wBot / 2 + curveX, len * 0.78, wTop / 2 + curveX * 0.4, len * 0.42, wTop / 2, 0);
        ctx.closePath();
      };
      traceTail();
      ctx.fillStyle = makeWash(-wTop / 2, 0, wBot / 2 + curveX, len);
      ctx.fill();
      ctx.save();
      ctx.clip();
      paintWatercolorGrain(ctx, seed + ':tail:' + tx, curveX * 0.5, len * 0.5, wBot, len * 0.55, shadeRgb, sunRgb);
      if (item.style === 'striped') {
        ctx.fillStyle = rgbaStr(shadeRgb, 0.78);
        ctx.fillRect(-20, len * 0.28, 44, 4.2);
        ctx.fillStyle = rgbaStr(accentRgb, 0.75);
        ctx.fillRect(-20, len * 0.62, 44, 4.2);
      } else if (item.style === 'plaid') {
        ctx.fillStyle = rgbaStr(shadeRgb, 0.34);
        for (let py = 6; py < len; py += 9.5) {
          ctx.fillRect(-20, py, 44, 2.8);
        }
        ctx.fillStyle = rgbaStr(accentRgb, 0.32);
        ctx.fillRect(curveX * 0.45 - 1.4, 0, 2.8, len + 4);
      } else if (item.style === 'fringed') {
        ctx.fillStyle = rgbaStr(shadeRgb, 0.65);
        ctx.fillRect(-20, len - 6.5, 44, 7.5);
      }
      ctx.restore();
      traceTail();
      strokeSoftEdge(ctx, edgeRgb, 1.25);

      // Soft yarn tassels at the bottom edge
      const tasselCount = item.style === 'fringed' ? 5 : 4;
      const tasselLen = item.style === 'fringed' ? 6.5 : 4;
      ctx.strokeStyle = rgbaStr(item.style === 'fringed' ? accentRgb : mixRgb(baseRgb, accentRgb, 0.45), 0.9);
      ctx.lineWidth = 1.65;
      for (let i = 0; i < tasselCount; i++) {
        const u = tasselCount === 1 ? 0 : (i / (tasselCount - 1)) * 2 - 1;
        const bx = curveX + u * (wBot * 0.36);
        const by = len + 1.2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + u * 1.4, by + tasselLen * 0.55, bx + u * 2.1, by + tasselLen);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Draped tails (behind wrap for clean overlap)
    if (!isBack) {
      const shiftX = dir * 8;
      const sway = -dir * 4.5;
      drawOrganicTail(cx + 8 + shiftX * 0.5, cy + 7, 11.5, 13.5, 25, sway - 2, -dir * 0.16 - 0.12);
      drawOrganicTail(cx - 4 + shiftX * 0.7, cy + 8, 12.5, 14.5, 30, sway + 1.5, -dir * 0.2 + 0.08);
    } else {
      drawOrganicTail(cx - 3, cy + 6, 12, 14, 23, -1.5, 0.08);
      drawOrganicTail(cx + 6, cy + 7, 11, 13, 19, 1.8, -0.1);
    }

    // Soft shadow below neck collar
    ctx.fillStyle = rgbaStr(deepRgb, 0.18);
    ctx.beginPath();
    ctx.ellipse(cx + dir * 2, cy + 8.5, 27, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cozy curved neck collar (softer U-wrap around chin/shoulders)
    const wrapW = dir !== 0 ? 27 : 30;
    const wrapX = cx + dir * 2;
    const traceCollar = () => {
      ctx.beginPath();
      ctx.moveTo(wrapX - wrapW, cy - 5.5);
      ctx.bezierCurveTo(wrapX - wrapW * 0.4, cy + 2.5, wrapX + wrapW * 0.4, cy + 2.5, wrapX + wrapW, cy - 5.5);
      ctx.bezierCurveTo(wrapX + wrapW + 4, cy + 1.5, wrapX + wrapW + 1, cy + 10.5, wrapX + wrapW - 4, cy + 12.5);
      ctx.bezierCurveTo(wrapX + wrapW * 0.35, cy + 17.5, wrapX - wrapW * 0.35, cy + 17.5, wrapX - wrapW + 4, cy + 12.5);
      ctx.bezierCurveTo(wrapX - wrapW - 1, cy + 10.5, wrapX - wrapW - 4, cy + 1.5, wrapX - wrapW, cy - 5.5);
      ctx.closePath();
    };
    traceCollar();
    ctx.fillStyle = makeWash(wrapX - wrapW, cy - 6, wrapX + wrapW, cy + 16);
    ctx.fill();
    ctx.save();
    ctx.clip();
    paintWatercolorGrain(ctx, seed + ':collar', wrapX, cy + 5, wrapW, 12, shadeRgb, sunRgb);
    if (item.style === 'striped') {
      ctx.strokeStyle = rgbaStr(shadeRgb, 0.78);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(wrapX - wrapW - 2, cy + 3);
      ctx.quadraticCurveTo(wrapX, cy + 11.5, wrapX + wrapW + 2, cy + 3);
      ctx.stroke();
      ctx.strokeStyle = rgbaStr(accentRgb, 0.6);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(wrapX - wrapW, cy + 7.5);
      ctx.quadraticCurveTo(wrapX, cy + 15.5, wrapX + wrapW, cy + 7.5);
      ctx.stroke();
    } else if (item.style === 'plaid') {
      ctx.strokeStyle = rgbaStr(shadeRgb, 0.4);
      ctx.lineWidth = 2.4;
      for (let px = -22; px <= 22; px += 9.5) {
        ctx.beginPath();
        ctx.moveTo(wrapX + px, cy - 8);
        ctx.quadraticCurveTo(wrapX + px + 1.5, cy + 6, wrapX + px + 3, cy + 18);
        ctx.stroke();
      }
      ctx.strokeStyle = rgbaStr(accentRgb, 0.44);
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(wrapX - wrapW - 2, cy + 4.5);
      ctx.quadraticCurveTo(wrapX, cy + 12.5, wrapX + wrapW + 2, cy + 4.5);
      ctx.stroke();
    } else if (item.style === 'fringed') {
      ctx.strokeStyle = rgbaStr(shadeRgb, 0.55);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wrapX - wrapW, cy + 6.5);
      ctx.quadraticCurveTo(wrapX, cy + 14.5, wrapX + wrapW, cy + 6.5);
      ctx.stroke();
    }
    // Soft upper sunlit fold crease
    ctx.strokeStyle = rgbaStr(sunRgb, 0.38);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(wrapX - wrapW + 4, cy - 1.5);
    ctx.quadraticCurveTo(wrapX, cy + 6, wrapX + wrapW - 4, cy - 1.5);
    ctx.stroke();
    ctx.restore();
    traceCollar();
    strokeSoftEdge(ctx, edgeRgb, 1.3);

    // Cozy front fold knot accent
    if (!isBack) {
      const kx = wrapX + dir * 3;
      const ky = cy + 9;
      ctx.fillStyle = makeWash(kx - 9, ky - 5, kx + 9, ky + 7);
      ctx.beginPath();
      ctx.ellipse(kx, ky, 9.2, 6.2, dir * 0.15, 0, Math.PI * 2);
      ctx.fill();
      strokeSoftEdge(ctx, edgeRgb, 1.1);
    }
  }
  ctx.restore();
}
