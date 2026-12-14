import { hasMayorPolicy } from './activities.js?v=85';

const periods = [
  [0,'深夜','☾'],[330,'日出','◒'],[420,'清晨','☀'],[570,'白天','☀'],
  [1020,'黃昏','◒'],[1160,'夜晚','☾']
];

export function environment(scene, config, state, save, onAdvance) {
  const waves = scene.add.graphics().setDepth(1);
  const clouds = scene.add.graphics().setDepth(950);
  const veil = scene.add.rectangle(450,300,4800,4800,0x364668,0).setDepth(960);
  const lights = scene.add.graphics().setDepth(970);
  const rain = scene.add.graphics().setScrollFactor(0).setDepth(980);
  const drops = Array.from({length:105},(_,i) => [Math.sin(i*127.1)*.5+.5,Math.cos(i*337.3)*.5+.5,0.68+i%8*.078]);
  // Deterministic fireflies over island meadows, forest & shoreline
  const fireflies = Array.from({length:26},(_,i) => ({
    x: 130 + ((i * 197 + 43) % 660),
    y: 120 + ((i * 131 + 79) % 390),
    rx: 10 + (i % 5) * 5,
    ry: 7 + (i % 4) * 4,
    speed: 0.0007 + (i % 7) * 0.00018,
    phase: i * 1.73
  }));
  // Gentle daytime flower petals & breeze motes
  const petals = Array.from({length:14},(_,i) => ({
    x: (i * 89) % 900,
    y: (i * 67) % 560,
    speedX: 0.011 + (i % 4) * 0.004,
    speedY: 0.006 + (i % 3) * 0.003,
    phase: i * 2.1,
    color: i % 2 === 0 ? 0xffdfdc : 0xfff5cf
  }));
  // Distant graceful seagulls gliding across the sunny sky
  const gulls = [
    { baseX: 90, baseY: 72, speed: 0.015, phase: 0.4, scale: 1.0 },
    { baseX: 420, baseY: 54, speed: 0.012, phase: 2.1, scale: 0.85 },
    { baseX: 690, baseY: 96, speed: 0.017, phase: 4.0, scale: 0.92 }
  ];
  // Rain water ripples on ocean & puddles
  const rainRipples = Array.from({length:18},(_,i) => ({
    x: 60 + ((i * 223 + 37) % 780),
    y: 45 + ((i * 163 + 51) % 510),
    period: 1300 + (i % 5) * 260,
    offset: i * 310
  }));

  const period = document.querySelector('#period');
  const clock = document.querySelector('#time');
  const sun = document.querySelector('#sun');
  let lastMinute = -1;
  let lastEffects = -Infinity;
  document.querySelector('#advance').onclick = () => {
    const transitions = [374,740,1080,1250];
    state.minutes = transitions.find(t => t > state.minutes + 25) ?? transitions[0];
    save();
    onAdvance?.();
  };
  return (time,elapsed,area) => {
    const scale = Number.isFinite(state.timeScale) ? state.timeScale : 1;
    state.minutes = (state.minutes + elapsed*config.dayMinutesPerSecond*scale)%1440;
    if (state.minutes < 0) state.minutes += 1440;
    const whole = Math.floor(state.minutes);
    if (whole !== lastMinute) {
      lastMinute = whole;
      const [,name,icon] = periods.findLast(([start]) => whole >= start);
      period.textContent = name;
      sun.textContent = icon;
      clock.textContent = [Math.floor(whole/60),whole%60].map(n => String(n).padStart(2,'0')).join(':');
    }
    if (time-lastEffects < 31) return;
    lastEffects = time;
    const {indoors,floorScale,isIsland = false,waves: ripples = [],clouds: drifting = [],windows = [],lamps = []} = area;
    const day = Math.max(0,Math.sin((state.minutes-330)/830*Math.PI)) * Number(state.minutes >= 330 && state.minutes <= 1160);
    const twilight = Math.max(0,1-Math.min(Math.abs(state.minutes-385),Math.abs(state.minutes-1080))/100);
    const dark = Math.pow(1-day,2.1);
    const cloud = state.weather !== 'sunny';
    const storm = state.weather === 'rain';
    const sleepDim = scene.sleep && scene.sleep.phase !== 'approach' ? 0.16 : 0;
    const hue = twilight > .2 && !cloud ? 0xc78654 : cloud ? 0x384767 : 0x283761;
    veil.setFillStyle(
      sleepDim ? 0x1e2b45 : hue,
      indoors
        ? Math.min(0.42, dark * .14 + sleepDim)
        : Math.max(0,Math.min(.57,dark*.48-(twilight*.24)+Number(cloud)*.13+Number(storm)*.05+twilight*.11))
    );
    waves.clear();
    clouds.clear();
    lights.clear();
    rain.clear();
    if (indoors) {
      if (scene.current?.id === 'home-4' && state.fireplaceWarm !== false) {
        const flick = 0.72 + 0.28 * Math.sin(time * 0.011) * Math.cos(time * 0.0047);
        lights.fillStyle(0xffa44c, 0.08 * flick).fillEllipse(460, 178, 92, 46);
        lights.fillStyle(0xffcb6e, 0.14 * flick).fillEllipse(460, 171, 34, 24);
        for (let i = 0; i < 6; i++) {
          const prog = (time * 0.00055 + i * 0.17) % 1;
          const sx = 452 + ((i * 7) % 16) + Math.sin(time * 0.005 + i * 2.1) * 3.5;
          const sy = 180 - prog * 28;
          lights.fillStyle(0xffe19c, (1 - prog) * 0.75 * flick).fillCircle(sx, sy, 1.35);
        }
      } else if (scene.current?.id === 'lighthouse') {
        const pulseAge = Math.max(0, (scene.lighthousePulseUntil ?? 0) - time);
        const pulse = pulseAge > 0 ? Math.min(1, pulseAge / 900) : 0.18 + 0.12 * Math.sin(time * 0.0022);
        lights.fillStyle(0xfff1ba, 0.22 * pulse).fillCircle(232, 62, 54);
        lights.fillStyle(0xfff9df, 0.48 * pulse).fillCircle(232, 62, 22);
      }
      return;
    }

    ripples.forEach(([x,floorY],i) => {
      const y = floorY * floorScale;
      for (let strand=0;strand<2;strand++) {
        const phase = time/(650-strand*83)+i*1.87+strand;
        const length = 10+i%4*4+strand*5;
        const offset = Math.sin(phase*.56)*2.5+strand*3;
        const a = (0.50 + Math.sin(phase)*.5) * (strand ? .25 : .61);
        waves.lineStyle(strand ? .7 : 1,0xfff9e1,a);
        waves.beginPath();
        waves.moveTo(x-length*.5,y+offset);
        waves.lineTo(x-length*.19,y+offset-1.5);
        waves.lineTo(x+length*.18,y+offset-1.2);
        waves.lineTo(x+length*.5,y+offset);
        waves.strokePath();
      }
    });

    // Rainwater ripples across sea & shoreline
    if (storm) {
      for (const r of rainRipples) {
        const prog = ((time + r.offset) % r.period) / r.period;
        const rad = 1.5 + prog * 11;
        const alpha = (1 - prog) * 0.34;
        waves.lineStyle(0.85, 0xe8f6f8, alpha).strokeEllipse(r.x, r.y * floorScale, rad * 2, rad * 0.85);
      }
    }

    drifting.forEach(([x,floorY,scale],i) => {
      const y = floorY * floorScale;
      const drift = (time*(0.004+i*.001+Number(storm)*.006)+x+190)%1280-190;
      for (const [dx,dy,w,h] of [[0,0,125,28],[26,-7,62,25],[-27,3,71,18]]) {
        clouds.fillStyle(cloud ? 0xe1e2dd : 0xfff6df,cloud ? .14 : .083);
        clouds.fillEllipse(drift+dx*scale,y+dy*scale,w*scale,h*scale);
      }
    });

    // Daytime gliding seagulls & gentle breeze petals
    if (isIsland && !storm) {
      const chimneys = [[621, 200], [741, 239], [643, 323]];
      for (const [ci, [cx, cy]] of chimneys.entries()) {
        for (let k = 0; k < 4; k++) {
          const p = (time * 0.00024 + ci * 0.31 + k * 0.25) % 1;
          const px = cx + p * 11 + Math.sin(time * 0.0018 + k * 1.9 + ci) * 2.6;
          const py = cy - 3 - p * 26;
          const r = 2.1 + p * 4.2;
          const a = Math.sin(p * Math.PI) * 0.22;
          clouds.fillStyle(0xfff7e6, a).fillCircle(px, py, r);
        }
      }
    }
    if (day > 0.32 && !storm) {
      const dayAlpha = Math.min(1, (day - 0.32) / 0.35);
      if (isIsland) {
        clouds.lineStyle(1.3, 0xfff9ee, 0.72 * dayAlpha);
        for (const g of gulls) {
          const gx = ((g.baseX + time * g.speed) % 1060) - 80;
          const gy = g.baseY + Math.sin(time * 0.002 + g.phase) * 5;
          const flap = Math.sin(time * 0.0085 + g.phase) * 3.4 * g.scale;
          const span = 6.5 * g.scale;
          clouds.beginPath();
          clouds.moveTo(gx - span, gy - flap);
          clouds.lineTo(gx, gy);
          clouds.lineTo(gx + span, gy - flap);
          clouds.strokePath();
        }
      }
      const festPetals = hasMayorPolicy(state, 'festival');
      for (const p of petals) {
        const px = (p.x + time * p.speedX) % 900;
        const py = ((p.y + time * p.speedY + Math.sin(time * 0.002 + p.phase) * 14) % 560 + 560) % 560;
        clouds.fillStyle(p.color, (festPetals ? 0.68 : 0.52) * dayAlpha).fillEllipse(px, py * floorScale, 3.2, 2.0);
        if (festPetals) {
          clouds.fillStyle(0xffd78c, 0.52 * dayAlpha).fillEllipse((px + 42) % 900, ((py + 26) % 560) * floorScale, 2.8, 1.8);
        }
      }
    }

    for (const [x,y,w,h] of windows) {
      lights.fillStyle(0xffcd81,dark*.10).fillEllipse(x,y,w*3,h*3)
        .fillStyle(0xffd68c,dark*.43).fillRoundedRect(x-w/2,y-h/2,w,h,1.4);
    }
    for (const [x,y] of lamps) {
      lights.fillStyle(0xffd280,dark*.05).fillCircle(x,y,21)
        .fillStyle(0xffd280,dark*.11).fillCircle(x,y,12)
        .fillStyle(0xffe7a8,dark*.7).fillCircle(x,y,2.7);
    }

    // Northeast Lighthouse sweeping warm beam at dusk & night
    if (isIsland && dark > 0.18) {
      const lx = 747, ly = 48;
      const beamAlpha = Math.min(1, (dark - 0.18) / 0.55);
      const angle = 1.55 + Math.sin(time / 3100) * 1.12;
      const spread = 0.2;
      const len = 185;
      const x1 = lx + Math.cos(angle - spread) * len;
      const y1 = ly + Math.sin(angle - spread) * len;
      const x2 = lx + Math.cos(angle + spread) * len;
      const y2 = ly + Math.sin(angle + spread) * len;
      lights.fillStyle(0xffeeb8, 0.13 * beamAlpha).fillTriangle(lx, ly, x1, y1, x2, y2);
      const x1s = lx + Math.cos(angle - spread * 0.5) * (len * 0.65);
      const y1s = ly + Math.sin(angle - spread * 0.5) * (len * 0.65);
      const x2s = lx + Math.cos(angle + spread * 0.5) * (len * 0.65);
      const y2s = ly + Math.sin(angle + spread * 0.5) * (len * 0.65);
      lights.fillStyle(0xfff6d2, 0.12 * beamAlpha).fillTriangle(lx, ly, x1s, y1s, x2s, y2s);
      lights.fillStyle(0xfff7cf, 0.85 * beamAlpha).fillCircle(lx, ly, 4.2);
      lights.fillStyle(0xffdf8c, 0.25 * beamAlpha).fillCircle(lx, ly, 12);
    }

    // Glowing meadow fireflies at dusk & night (when not raining)
    if (dark > 0.22 && !storm) {
      const ffAlpha = Math.min(1, (dark - 0.22) / 0.45);
      for (const f of fireflies) {
        const fx = f.x + Math.sin(time * f.speed + f.phase) * f.rx;
        const fy = (f.y + Math.cos(time * f.speed * 1.3 + f.phase) * f.ry) * floorScale;
        const glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * 0.0032 + f.phase * 1.9), 2);
        lights.fillStyle(0xd8f58a, 0.18 * glow * ffAlpha).fillCircle(fx, fy, 6.2);
        lights.fillStyle(0xfff7b8, 0.88 * glow * ffAlpha).fillCircle(fx, fy, 1.7);
      }
    }

    // Plaza fountain shimmer & festival bunting / lanterns
    const festPolicy = hasMayorPolicy(state, 'festival');
    const ceremonyActive = Boolean(scene.electionCeremony);
    if (isIsland && (festPolicy || ceremonyActive)) {
      const breeze = Math.sin(time * 0.0022) * 1.4;
      const flags = [
        [348, 266, 0xe88a7d], [372, 274, 0xf2c14e], [396, 278, 0x7cb89d],
        [466, 278, 0xf2c14e], [492, 274, 0xe88a7d], [516, 266, 0x8ab9cc]
      ];
      lights.lineStyle(1, 0x8e6b4c, 0.45)
        .lineBetween(342, 263, 404, 279)
        .lineBetween(460, 279, 522, 263);
      for (let i = 0; i < flags.length; i++) {
        const [fx, fy, col] = flags[i];
        lights.fillStyle(col, 0.72).fillTriangle(fx - 3.5, fy, fx + 3.5, fy, fx + breeze * 0.3, fy + 6);
      }
    }
    if (isIsland && (ceremonyActive || dark > (festPolicy ? 0.06 : 0.18))) {
      const festAlpha = ceremonyActive
        ? Math.max(0.75, Math.min(1, (dark - 0.06) / 0.45))
        : Math.min(1, (dark - (festPolicy ? 0.06 : 0.18)) / 0.45);
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.0028);
      lights.lineStyle(1.1, 0x9ce8f5, 0.35 * festAlpha * (0.6 + 0.4 * pulse)).strokeEllipse(430, 336, 36 + pulse * 6, 18 + pulse * 3);
      const bulbs = [
        [348, 266, 0xffd27a], [372, 274, 0xff9a8b], [396, 278, 0xa8e6cf],
        [466, 278, 0xffd27a], [492, 274, 0xff9a8b], [516, 266, 0xffeaa7],
        [566, 300, 0xffd27a], [590, 304, 0xffb7b2], [614, 308, 0xa8e6cf], [638, 302, 0xffd27a]
      ];
      for (let i = 0; i < bulbs.length; i++) {
        const [bx, by, col] = bulbs[i];
        const tw = 0.55 + 0.45 * Math.sin(time * 0.0036 + i * 0.9);
        lights.fillStyle(col, 0.16 * tw * festAlpha).fillCircle(bx, by, 7.5);
        lights.fillStyle(col, 0.85 * tw * festAlpha).fillCircle(bx, by, 1.8);
      }
    }

    if (storm) {
      const camera = scene.cameras.main;
      const width = camera.width/camera.zoom;
      const height = camera.height/camera.zoom;
      const baseX = (camera.width-width)/2;
      const baseY = (camera.height-height)/2;
      rain.lineStyle(.82/camera.zoom,0xe2edf0,.36);
      for (const [u,v,speed] of drops) {
        const py = (v*height+time*.26*speed/camera.zoom)%height;
        const px = ((u*width-py*.18+width)%width);
        rain.lineBetween(baseX+px,baseY+py,baseX+px-2/camera.zoom,baseY+py+11/camera.zoom);
      }
    }
  };
}
