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
