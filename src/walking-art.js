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
  'bear-01': { hat: { ratio: 0.81, sizeScale: 0.78 }, scarf: { ratio: 0.45, sizeScale: 0.88 } },
  'bear-02': { hat: { ratio: 0.92, sizeScale: 0.82 }, scarf: { ratio: 0.46, sizeScale: 0.92 } },
  'bear-03': { hat: { ratio: 0.89, sizeScale: 0.80 }, scarf: { ratio: 0.46, sizeScale: 0.88 } },
  'bear-04': { hat: { ratio: 0.91, sizeScale: 0.80 }, scarf: { ratio: 0.46, sizeScale: 0.88 } },
  'bear-05': { hat: { ratio: 0.93, sizeScale: 0.82 }, scarf: { ratio: 0.48, sizeScale: 0.90 } }
};

export function clothingAnchorProfile(bearId, category) {
  const entry = CLOTHING_ANCHORS[bearId] ?? CLOTHING_ANCHORS['bear-02'];
  if (category === 'hat') return entry.hat;
  if (category === 'scarf') return entry.scarf;
  return { ratio: 0.5, sizeScale: 0.85 };
}

export function paintClothingAccessory(ctx, item, facing = 'down', size = 128) {
  ctx.clearRect(0, 0, size, size);
  if (!item) return;
  const colors = item.colors ?? {};
  const primary = colors.primary || '#e5c37b';
  const secondary = colors.secondary || '#c98b44';
  const accent = colors.accent || '#fff4e4';
  const outline = colors.outline || '#5a422b';
  const s = size / 128;
  const dir = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
  const isBack = facing === 'up';

  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (item.category === 'hat') {
    const cx = 64 + dir * 2;
    const cy = 64;
    if (item.style === 'straw') {
      ctx.fillStyle = primary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 43, 13, dir * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 34, 9, dir * 0.05, 0.2, Math.PI - 0.2);
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 2);
      ctx.quadraticCurveTo(cx - 22, cy - 23, cx, cy - 23);
      ctx.quadraticCurveTo(cx + 22, cy - 23, cx + 24, cy + 2);
      ctx.quadraticCurveTo(cx, cy + 8, cx - 24, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 23, cy - 3);
      ctx.quadraticCurveTo(cx, cy + 3, cx + 23, cy - 3);
      ctx.lineTo(cx + 24, cy + 3);
      ctx.quadraticCurveTo(cx, cy + 9, cx - 24, cy + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const tailX = isBack ? cx : cx - (dir || -1) * 18;
      ctx.beginPath();
      ctx.moveTo(tailX, cy + 3);
      ctx.lineTo(tailX - 5, cy + 12);
      ctx.lineTo(tailX + 2, cy + 10);
      ctx.lineTo(tailX + 6, cy + 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.style === 'beanie') {
      ctx.fillStyle = primary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 4);
      ctx.quadraticCurveTo(cx - 25, cy - 25, cx, cy - 25);
      ctx.quadraticCurveTo(cx + 25, cy - 25, cx + 26, cy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2;
      for (const offset of [-11, 0, 11]) {
        ctx.beginPath();
        ctx.moveTo(cx + offset * 0.55, cy - 21);
        ctx.quadraticCurveTo(cx + offset, cy - 10, cx + offset * 1.15, cy - 2);
        ctx.stroke();
      }

      ctx.fillStyle = secondary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 28, cy - 4, 56, 13, 6);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = outline;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.6;
      for (let rx = -18; rx <= 18; rx += 9) {
        ctx.beginPath();
        ctx.moveTo(cx + rx, cy - 2);
        ctx.lineTo(cx + rx, cy + 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = accent;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx - dir * 3, cy - 27, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(cx, cy - 3);
      ctx.rotate(dir === 1 ? 0.16 : -0.16);
      ctx.fillStyle = secondary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 7, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -2, 32, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(dir * 2, -23);
      ctx.stroke();

      if (!isBack) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(12, -2, 3.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (item.category === 'scarf') {
    const cx = 64;
    const cy = 62;
    const drawTail = (x, y, w, h, angle) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = primary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-w / 2, 0, w, h, 5);
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (item.style === 'striped') {
        ctx.fillStyle = secondary;
        ctx.fillRect(-w / 2, h * 0.28, w, 4.5);
        ctx.fillStyle = accent;
        ctx.fillRect(-w / 2, h * 0.62, w, 4.5);
      } else if (item.style === 'plaid') {
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 2.4;
        for (let py = 6; py < h; py += 9) {
          ctx.beginPath();
          ctx.moveTo(-w / 2, py);
          ctx.lineTo(w / 2, py);
          ctx.stroke();
        }
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, h);
        ctx.stroke();
      } else if (item.style === 'fringed') {
        ctx.fillStyle = secondary;
        ctx.fillRect(-w / 2, h - 7, w, 7);
      }
      ctx.restore();
      ctx.stroke();
      if (item.style === 'fringed') {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.2;
        for (let fx = -w / 2 + 3; fx <= w / 2 - 3; fx += 4) {
          ctx.beginPath();
          ctx.moveTo(fx, h);
          ctx.lineTo(fx, h + 5.5);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    if (!isBack) {
      const tailShift = -dir * 7;
      drawTail(cx + 8 + tailShift, cy + 5, 13, 25, -dir * 0.22 - 0.12);
      drawTail(cx - 5 + tailShift, cy + 6, 14, 29, -dir * 0.26 + 0.08);
    } else {
      drawTail(cx + 3, cy + 5, 14, 20, -0.08);
    }

    ctx.fillStyle = primary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 5);
    ctx.quadraticCurveTo(cx, cy + 3, cx + 28, cy - 5);
    ctx.quadraticCurveTo(cx + 32, cy + 4, cx + 26, cy + 11);
    ctx.quadraticCurveTo(cx, cy + 17, cx - 26, cy + 11);
    ctx.quadraticCurveTo(cx - 32, cy + 4, cx - 28, cy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (item.style === 'striped') {
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy + 2);
      ctx.quadraticCurveTo(cx, cy + 10, cx + 30, cy + 2);
      ctx.stroke();
    } else if (item.style === 'plaid') {
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.2;
      for (let px = -22; px <= 22; px += 11) {
        ctx.beginPath();
        ctx.moveTo(cx + px, cy - 8);
        ctx.lineTo(cx + px + 3, cy + 18);
        ctx.stroke();
      }
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy + 4);
      ctx.quadraticCurveTo(cx, cy + 11, cx + 30, cy + 4);
      ctx.stroke();
    } else if (item.style === 'fringed') {
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy + 6);
      ctx.quadraticCurveTo(cx, cy + 13, cx + 28, cy + 6);
      ctx.stroke();
    }
    ctx.restore();
    ctx.stroke();
  }
  ctx.restore();
}
