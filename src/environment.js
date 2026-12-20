import { hasMayorPolicy } from './activities.js?v=85';

const periods = [
  [0,'深夜','☾'],[330,'日出','◒'],[420,'清晨','☀'],[570,'白天','☀'],
  [1020,'黃昏','◒'],[1160,'夜晚','☾']
];

export const WEATHER_VISUAL_PARAMS = Object.freeze({
  sunny: Object.freeze({
    sunlightSpotsCap: 12,
    dustMotesCap: 12,
    sunspotColor: 0xfff3cf,
    sunspotInnerColor: 0xfff9e2,
    sunspotAlpha: 0.085,
    dustAlpha: 0.34,
    cloudColor: 0xfff6df,
    cloudAlpha: 0.083,
    shadowFactor: 1
  }),
  cloudy: Object.freeze({
    veilDayColor: 0x8ea4be,
    veilDuskColor: 0x384767,
    veilDayAlpha: 0.115,
    cloudColor: 0xe1e2dd,
    cloudAlpha: 0.145,
    shadowFactor: 0.68
  }),
  rain: Object.freeze({
    veilDayColor: 0x5c728f,
    veilDuskColor: 0x384767,
    veilDayAlpha: 0.16,
    rainBackCap: 68,
    rainFrontCap: 34,
    rainBackAlpha: 0.24,
    rainFrontAlpha: 0.30,
    puddleRippleCap: 12,
    seaRippleCap: 16,
    cloudColor: 0xd5dce0,
    cloudAlpha: 0.16,
    shadowFactor: 0.62
  })
});

const DEFAULT_ISLAND_PUDDLES = Object.freeze([
  [435, 310], [380, 355], [495, 358], [318, 295],
  [548, 295], [632, 330], [265, 245], [425, 418],
  [215, 432], [715, 342], [480, 145], [778, 245]
]);

const OUTDOOR_AREA_PUDDLES = Object.freeze({
  park: Object.freeze([[310, 210], [575, 210], [445, 278], [250, 128], [640, 128], [445, 118]]),
  beach: Object.freeze([[220, 175], [448, 165], [670, 178], [335, 128], [565, 132], [175, 145]])
});

const DEFAULT_ISLAND_SUNSPOTS = Object.freeze([
  [305, 130, 18], [510, 95, 22], [340, 335, 15], [471, 373, 16],
  [371, 383, 18], [491, 377, 17], [177, 442, 15], [650, 120, 15],
  [278, 184, 15], [276, 139, 15], [551, 83, 22], [828, 244, 18]
]);

const OUTDOOR_AREA_SUNSPOTS = Object.freeze({
  park: Object.freeze([[135, 244, 18], [315, 244, 18], [575, 244, 18], [755, 244, 18]]),
  beach: Object.freeze([[115, 148, 20], [795, 142, 20], [448, 145, 22]])
});

function clamp01(v) {
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
}

export function initializeWeatherMix(weather = 'sunny') {
  return {
    sunny: weather === 'sunny' ? 1 : 0,
    cloudy: weather === 'cloudy' ? 1 : 0,
    rain: weather === 'rain' ? 1 : 0
  };
}

export function advanceWeatherMix(currentMix, targetWeather = 'sunny', dtSec = 0.033, options = {}) {
  if (options?.immediate) return initializeWeatherMix(targetWeather);
  const src = currentMix && typeof currentMix === 'object' ? currentMix : initializeWeatherMix(targetWeather);
  const safeDt = Number.isFinite(dtSec) && dtSec > 0 ? Math.min(0.35, dtSec) : 0.033;
  const rate = Number.isFinite(options?.rate) && options.rate > 0 ? options.rate : 2.4;
  const blend = 1 - Math.exp(-safeDt * rate);
  const goal = initializeWeatherMix(targetWeather);
  let sunny = clamp01((src.sunny ?? 0) + (goal.sunny - (src.sunny ?? 0)) * blend);
  let cloudy = clamp01((src.cloudy ?? 0) + (goal.cloudy - (src.cloudy ?? 0)) * blend);
  let rain = clamp01((src.rain ?? 0) + (goal.rain - (src.rain ?? 0)) * blend);
  if (Math.abs(goal.sunny - sunny) < 0.004) sunny = goal.sunny;
  if (Math.abs(goal.cloudy - cloudy) < 0.004) cloudy = goal.cloudy;
  if (Math.abs(goal.rain - rain) < 0.004) rain = goal.rain;
  const sum = sunny + cloudy + rain;
  if (sum > 0) {
    sunny /= sum;
    cloudy /= sum;
    rain /= sum;
  } else {
    return goal;
  }
  return { sunny, cloudy, rain };
}

export function computeWeatherShadowFactor(mix = { sunny: 1, cloudy: 0, rain: 0 }, indoors = false) {
  if (indoors) return 1;
  const s = clamp01(mix?.sunny);
  const c = clamp01(mix?.cloudy);
  const r = clamp01(mix?.rain);
  const raw = s * WEATHER_VISUAL_PARAMS.sunny.shadowFactor
    + c * WEATHER_VISUAL_PARAMS.cloudy.shadowFactor
    + r * WEATHER_VISUAL_PARAMS.rain.shadowFactor;
  return +Math.max(0.58, Math.min(1, raw || 1)).toFixed(3);
}

export const DAY_NIGHT_LIGHT_PARAMS = Object.freeze({
  duskGlowColor: 0xf4a862,
  duskGoldColor: 0xffd28a,
  duskHorizonAlpha: 0.11,
  duskSeaAlpha: 0.095,
  duskPlazaAlpha: 0.055,
  windowGlowOuterAlpha: 0.14,
  windowGlowMidAlpha: 0.28,
  windowPaneAlpha: 0.68,
  windowGroundSpillAlpha: 0.09,
  lampOuterRadius: 24,
  lampMidRadius: 13,
  lampCoreRadius: 3.2,
  lampGroundSpillAlpha: 0.12
});

export function computeDayNightLighting({ day = 1, twilight = 0, dark = 0, mix = { sunny: 1, cloudy: 0, rain: 0 }, indoors = false } = {}) {
  if (indoors) {
    return { duskWarmth: 0, windowStrength: 0, lampStrength: 0, groundSpillStrength: 0, warmFactor: 1 };
  }
  const s = clamp01(mix?.sunny);
  const c = clamp01(mix?.cloudy);
  const r = clamp01(mix?.rain);
  const clearWeight = s + c * 0.38 + r * 0.12;
  const duskWarmth = +Math.max(0, Math.min(1, twilight * clearWeight)).toFixed(3);
  const warmFactor = +(1 + c * 0.16 + r * 0.24).toFixed(3);
  const eveningBase = Math.max(dark, twilight * 0.62);
  const windowStrength = +Math.max(0, Math.min(1, eveningBase * warmFactor * (day > 0.72 ? Math.max(0, (1 - day) / 0.28) : 1))).toFixed(3);
  const lampStrength = +Math.max(0, Math.min(1, Math.max(dark, twilight * 0.68) * warmFactor)).toFixed(3);
  const groundSpillStrength = +Math.max(0, Math.min(1, Math.max(dark * 0.92, twilight * 0.48) * warmFactor)).toFixed(3);
  return { duskWarmth, windowStrength, lampStrength, groundSpillStrength, warmFactor };
}

export function computeWeatherVeil({ day = 1, twilight = 0, dark = 0, mix = { sunny: 1, cloudy: 0, rain: 0 }, indoors = false, sleepDim = 0 } = {}) {
  if (indoors) {
    return {
      color: sleepDim ? 0x1e2b45 : 0x283761,
      alpha: Math.min(0.42, dark * 0.14 + sleepDim)
    };
  }
  if (sleepDim) {
    return {
      color: 0x1e2b45,
      alpha: Math.max(0, Math.min(0.57, dark * 0.48 + sleepDim))
    };
  }
  const s = clamp01(mix?.sunny);
  const c = clamp01(mix?.cloudy);
  const r = clamp01(mix?.rain);
  const weatherTintAlpha = c * WEATHER_VISUAL_PARAMS.cloudy.veilDayAlpha + r * WEATHER_VISUAL_PARAMS.rain.veilDayAlpha;
  const baseDarkAlpha = dark * 0.48 - twilight * (0.24 * s) + twilight * (0.11 * s);
  const alpha = Math.max(0, Math.min(0.56, baseDarkAlpha + weatherTintAlpha * (1 - dark * 0.45)));
  let color = 0x283761;
  if (twilight > 0.22 && s >= 0.45 && dark < 0.45) {
    color = 0xc78654;
  } else if (dark > 0.38) {
    color = (c + r) > 0.35 ? 0x384767 : 0x283761;
  } else if (r >= c && r > 0.2) {
    color = WEATHER_VISUAL_PARAMS.rain.veilDayColor;
  } else if (c > 0.2) {
    color = WEATHER_VISUAL_PARAMS.cloudy.veilDayColor;
  }
  return { color, alpha };
}

export function environment(scene, config, state, save, onAdvance) {
  const groundWeather = scene.add.graphics().setDepth(0.28);
  const waves = scene.add.graphics().setDepth(1);
  const rainMid = scene.add.graphics().setScrollFactor(0).setDepth(620);
  const clouds = scene.add.graphics().setDepth(950);
  const veil = scene.add.rectangle(450,300,4800,4800,0x364668,0).setDepth(960);
  const lights = scene.add.graphics().setDepth(970);
  const rain = scene.add.graphics().setScrollFactor(0).setDepth(980);
  const totalRainDrops = WEATHER_VISUAL_PARAMS.rain.rainBackCap + WEATHER_VISUAL_PARAMS.rain.rainFrontCap;
  const drops = Array.from({length:totalRainDrops},(_,i) => [Math.sin(i*127.1)*.5+.5,Math.cos(i*337.3)*.5+.5,0.68+i%8*.078]);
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
  // Rain water ripples on ocean & shoreline
  const seaRainRipples = Array.from({length:WEATHER_VISUAL_PARAMS.rain.seaRippleCap},(_,i) => ({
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
  let weatherMix = initializeWeatherMix(state.weather);
  const advanceBtn = document.querySelector('#advance');
  if (advanceBtn) {
    advanceBtn.onclick = () => {
      const transitions = [374,740,1080,1250];
      state.minutes = transitions.find(t => t > state.minutes + 25) ?? transitions[0];
      save();
      onAdvance?.();
    };
  }
  return (time,elapsed,area) => {
    const scale = Number.isFinite(state.timeScale) ? state.timeScale : 1;
    state.minutes = (state.minutes + elapsed*config.dayMinutesPerSecond*scale)%1440;
    if (state.minutes < 0) state.minutes += 1440;
    const whole = Math.floor(state.minutes);
    if (whole !== lastMinute) {
      lastMinute = whole;
      const [,name,icon] = periods.findLast(([start]) => whole >= start);
      if (period) period.textContent = name;
      if (sun) sun.textContent = icon;
      if (clock) clock.textContent = [Math.floor(whole/60),whole%60].map(n => String(n).padStart(2,'0')).join(':');
    }
    if (time-lastEffects < 31) return;
    const effectDt = Number.isFinite(lastEffects) ? Math.min(0.25, Math.max(0.016, (time - lastEffects) / 1000)) : 0.033;
    weatherMix = advanceWeatherMix(weatherMix, state.weather, effectDt, { immediate: !Number.isFinite(lastEffects) });
    lastEffects = time;
    const {indoors,floorScale,isIsland = false,waves: ripples = [],clouds: drifting = [],windows = [],lamps = [],sunSpots,puddleSpots} = area;
    const day = Math.max(0,Math.sin((state.minutes-330)/830*Math.PI)) * Number(state.minutes >= 330 && state.minutes <= 1160);
    const twilight = Math.max(0,1-Math.min(Math.abs(state.minutes-385),Math.abs(state.minutes-1080))/100);
    const dark = Math.pow(1-day,2.1);
    const rainMix = weatherMix.rain;
    const cloudMix = weatherMix.cloudy + weatherMix.rain;
    const sunnyMix = weatherMix.sunny;
    const sleepDim = scene.sleep && scene.sleep.phase !== 'approach' ? 0.16 : 0;
    const veilSpec = computeWeatherVeil({ day, twilight, dark, mix: weatherMix, indoors, sleepDim });
    const dnLights = computeDayNightLighting({ day, twilight, dark, mix: weatherMix, indoors });
    veil.setFillStyle(veilSpec.color, veilSpec.alpha);
    scene.weatherShadowFactor = computeWeatherShadowFactor(weatherMix, indoors);

    groundWeather.clear();
    waves.clear();
    rainMid.clear();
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

    // Sunny warm dappled leaf-light spots & soft golden dust motes (outdoors daytime only)
    if (sunnyMix > 0.02 && day > 0.18) {
      const sunAlpha = sunnyMix * Math.min(1, (day - 0.18) / 0.35);
      const areaSunSpots = Array.isArray(sunSpots)
        ? sunSpots
        : (OUTDOOR_AREA_SUNSPOTS[scene.current?.id] ?? (isIsland ? DEFAULT_ISLAND_SUNSPOTS : []));
      const spotCount = Math.min(WEATHER_VISUAL_PARAMS.sunny.sunlightSpotsCap, areaSunSpots.length);
      for (let i = 0; i < spotCount; i++) {
        const [sx, sy, sr = 16] = areaSunSpots[i];
        const breath = 0.72 + 0.28 * Math.sin(time * 0.0011 + i * 1.45);
        const swayX = Math.sin(time * 0.0007 + i * 1.9) * 1.8;
        const wy = sy * floorScale;
        groundWeather.fillStyle(WEATHER_VISUAL_PARAMS.sunny.sunspotColor, WEATHER_VISUAL_PARAMS.sunny.sunspotAlpha * sunAlpha * breath)
          .fillEllipse(sx + swayX, wy, sr * 1.65, sr * 0.78 * floorScale);
        groundWeather.fillStyle(WEATHER_VISUAL_PARAMS.sunny.sunspotInnerColor, 0.065 * sunAlpha * breath)
          .fillEllipse(sx + swayX * 1.2, wy - 0.8 * floorScale, sr * 0.95, sr * 0.46 * floorScale);
      }
      const moteCount = Math.min(WEATHER_VISUAL_PARAMS.sunny.dustMotesCap, spotCount);
      for (let i = 0; i < moteCount; i++) {
        const [sx, sy, sr = 16] = areaSunSpots[i];
        const mx = sx + Math.sin(time * 0.0012 + i * 2.3) * (sr * 0.65);
        const my = (sy - 8 - Math.cos(time * 0.0009 + i * 1.7) * 5) * floorScale;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.0028 + i * 2.1));
        clouds.fillStyle(0xfff7da, WEATHER_VISUAL_PARAMS.sunny.dustAlpha * twinkle * sunAlpha).fillCircle(mx, my, 1.15);
      }
    }

    // Dusk warm glow across horizon, plaza ground & sea glints (outdoors only)
    if (dnLights.duskWarmth > 0.03) {
      const dw = dnLights.duskWarmth;
      groundWeather.fillStyle(DAY_NIGHT_LIGHT_PARAMS.duskGoldColor, DAY_NIGHT_LIGHT_PARAMS.duskPlazaAlpha * dw)
        .fillEllipse(430, 310 * floorScale, 520, 260 * floorScale);
      if (isIsland || scene.current?.id === 'beach') {
        const seaY = (isIsland ? 555 : 295) * floorScale;
        waves.fillStyle(DAY_NIGHT_LIGHT_PARAMS.duskGlowColor, DAY_NIGHT_LIGHT_PARAMS.duskSeaAlpha * dw)
          .fillEllipse(450, seaY, 920, 120 * floorScale);
        waves.fillStyle(DAY_NIGHT_LIGHT_PARAMS.duskGoldColor, 0.075 * dw)
          .fillEllipse(450, seaY - 10 * floorScale, 560, 72 * floorScale);
      }
      clouds.fillStyle(DAY_NIGHT_LIGHT_PARAMS.duskGlowColor, 0.075 * dw)
        .fillEllipse(450, 42 * floorScale, 1080, 180 * floorScale);
    }

    ripples.forEach(([x,floorY],i) => {
      const y = floorY * floorScale;
      const glintColor = dnLights.duskWarmth > 0.25 ? 0xffdfa8 : 0xfff9e1;
      for (let strand=0;strand<2;strand++) {
        const phase = time/(650-strand*83)+i*1.87+strand;
        const length = 10+i%4*4+strand*5;
        const offset = Math.sin(phase*.56)*2.5+strand*3;
        const a = (0.50 + Math.sin(phase)*.5) * (strand ? .25 : .61);
        waves.lineStyle(strand ? .7 : 1,glintColor,a);
        waves.beginPath();
        waves.moveTo(x-length*.5,y+offset);
        waves.lineTo(x-length*.19,y+offset-1.5);
        waves.lineTo(x+length*.18,y+offset-1.2);
        waves.lineTo(x+length*.5,y+offset);
        waves.strokePath();
      }
    });

    // Rain puddles on walkable ground (depth 0.28) + rainwater ripples on ocean
    if (rainMix > 0.02) {
      const areaPuddles = Array.isArray(puddleSpots)
        ? puddleSpots
        : (OUTDOOR_AREA_PUDDLES[scene.current?.id] ?? (isIsland ? DEFAULT_ISLAND_PUDDLES : []));
      const puddleCount = Math.min(WEATHER_VISUAL_PARAMS.rain.puddleRippleCap, areaPuddles.length);
      for (let i = 0; i < puddleCount; i++) {
        const [px, py] = areaPuddles[i];
        const wy = py * floorScale;
        groundWeather.fillStyle(0xc4dce3, 0.12 * rainMix).fillEllipse(px, wy, 15, 6 * floorScale);
        const periodMs = 1150 + (i % 4) * 240;
        const prog = ((time + i * 290) % periodMs) / periodMs;
        const rad = 1.6 + prog * 7.8;
        groundWeather.lineStyle(0.75, 0xe8f6fa, (1 - prog) * 0.34 * rainMix)
          .strokeEllipse(px, wy, rad * 2, rad * 0.85 * floorScale);
      }
      for (const r of seaRainRipples) {
        const prog = ((time + r.offset) % r.period) / r.period;
        const rad = 1.5 + prog * 11;
        const alpha = (1 - prog) * 0.34 * rainMix;
        waves.lineStyle(0.85, 0xe8f6f8, alpha).strokeEllipse(r.x, r.y * floorScale, rad * 2, rad * 0.85);
      }
    }

    drifting.forEach(([x,floorY,scale],i) => {
      const y = floorY * floorScale;
      const drift = (time*(0.004+i*.001+rainMix*.006)+x+190)%1280-190;
      const cAlpha = WEATHER_VISUAL_PARAMS.sunny.cloudAlpha * sunnyMix
        + WEATHER_VISUAL_PARAMS.cloudy.cloudAlpha * weatherMix.cloudy
        + WEATHER_VISUAL_PARAMS.rain.cloudAlpha * rainMix;
      const cColor = dnLights.duskWarmth > 0.35
        ? 0xffdfc2
        : (cloudMix >= 0.45 ? WEATHER_VISUAL_PARAMS.cloudy.cloudColor : WEATHER_VISUAL_PARAMS.sunny.cloudColor);
      for (const [dx,dy,w,h] of [[0,0,125,28],[26,-7,62,25],[-27,3,71,18]]) {
        clouds.fillStyle(cColor, cAlpha);
        clouds.fillEllipse(drift+dx*scale,y+dy*scale,w*scale,h*scale);
      }
    });

    // Daytime gliding seagulls & gentle breeze petals (fade out smoothly when raining)
    const dryFactor = 1 - rainMix;
    if (isIsland && dryFactor > 0.05) {
      const chimneys = [[621, 200], [741, 239], [643, 323]];
      for (const [ci, [cx, cy]] of chimneys.entries()) {
        for (let k = 0; k < 4; k++) {
          const p = (time * 0.00024 + ci * 0.31 + k * 0.25) % 1;
          const px = cx + p * 11 + Math.sin(time * 0.0018 + k * 1.9 + ci) * 2.6;
          const py = cy - 3 - p * 26;
          const r = 2.1 + p * 4.2;
          const a = Math.sin(p * Math.PI) * 0.22 * dryFactor;
          clouds.fillStyle(0xfff7e6, a).fillCircle(px, py, r);
        }
      }
    }
    if (day > 0.32 && dryFactor > 0.05) {
      const dayAlpha = Math.min(1, (day - 0.32) / 0.35) * dryFactor;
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

    if (dnLights.windowStrength > 0.02) {
      const wStr = dnLights.windowStrength;
      const wSpill = dnLights.groundSpillStrength;
      windows.forEach(([x, y, w = 7, h = 8], wi) => {
        const flicker = 0.9 + 0.1 * Math.sin(time * 0.0022 + wi * 1.7);
        const lit = wStr * flicker;
        lights.fillStyle(0xffbc68, DAY_NIGHT_LIGHT_PARAMS.windowGlowOuterAlpha * lit)
          .fillEllipse(x, y, w * 4.2, h * 3.6)
          .fillStyle(0xffd47e, DAY_NIGHT_LIGHT_PARAMS.windowGlowMidAlpha * lit)
          .fillEllipse(x, y, w * 2.4, h * 2.2)
          .fillStyle(0xffe6a3, DAY_NIGHT_LIGHT_PARAMS.windowPaneAlpha * lit)
          .fillRoundedRect(x - w / 2, y - h / 2, w, h, 1.4);
        if (wSpill > 0.02) {
          groundWeather.fillStyle(0xffcf7e, DAY_NIGHT_LIGHT_PARAMS.windowGroundSpillAlpha * wSpill * flicker)
            .fillEllipse(x, (y + h + 9) * floorScale, w * 3.0, Math.max(5, h * 1.15) * floorScale);
        }
      });
    }
    if (dnLights.lampStrength > 0.02) {
      const lStr = dnLights.lampStrength;
      const lSpill = dnLights.groundSpillStrength;
      lamps.forEach(([x, y], li) => {
        const glowPulse = 0.92 + 0.08 * Math.sin(time * 0.0026 + li * 1.3);
        const ls = lStr * glowPulse;
        lights.fillStyle(0xffcb70, 0.065 * ls).fillCircle(x, y, DAY_NIGHT_LIGHT_PARAMS.lampOuterRadius)
          .fillStyle(0xffd98a, 0.15 * ls).fillCircle(x, y, DAY_NIGHT_LIGHT_PARAMS.lampMidRadius)
          .fillStyle(0xfff0be, 0.78 * ls).fillCircle(x, y, DAY_NIGHT_LIGHT_PARAMS.lampCoreRadius);
        if (lSpill > 0.02) {
          const groundY = Math.min(595 * floorScale, y + 17 * floorScale);
          groundWeather.fillStyle(0xffcf7a, DAY_NIGHT_LIGHT_PARAMS.lampGroundSpillAlpha * lSpill * glowPulse)
            .fillEllipse(x, groundY, 34, 14 * floorScale)
            .fillStyle(0xffe7ab, 0.13 * lSpill * glowPulse)
            .fillEllipse(x, groundY, 18, 8 * floorScale);
        }
      });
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

    // Glowing meadow fireflies at dusk & night (fade out smoothly when raining)
    if (dark > 0.22 && dryFactor > 0.05) {
      const ffAlpha = Math.min(1, (dark - 0.22) / 0.45) * dryFactor;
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

    // Two-tier gentle slanted rain streaks with smooth fade-in/out
    if (rainMix > 0.02) {
      const camera = scene.cameras.main;
      const width = camera.width/camera.zoom;
      const height = camera.height/camera.zoom;
      const baseX = (camera.width-width)/2;
      const baseY = (camera.height-height)/2;
      const backCap = WEATHER_VISUAL_PARAMS.rain.rainBackCap;
      rainMid.lineStyle(0.74/camera.zoom, 0xdbe9ee, WEATHER_VISUAL_PARAMS.rain.rainBackAlpha * rainMix);
      for (let i = 0; i < backCap; i++) {
        const [u, v, speed] = drops[i];
        const py = (v*height + time*0.24*speed/camera.zoom) % height;
        const px = ((u*width - py*0.18 + width) % width);
        rainMid.lineBetween(baseX+px, baseY+py, baseX+px-1.8/camera.zoom, baseY+py+9.5/camera.zoom);
      }
      rain.lineStyle(0.88/camera.zoom, 0xeef6f8, WEATHER_VISUAL_PARAMS.rain.rainFrontAlpha * rainMix);
      for (let i = backCap; i < drops.length; i++) {
        const [u, v, speed] = drops[i];
        const py = (v*height + time*0.28*speed/camera.zoom) % height;
        const px = ((u*width - py*0.18 + width) % width);
        rain.lineBetween(baseX+px, baseY+py, baseX+px-2.1/camera.zoom, baseY+py+11/camera.zoom);
      }
    }
  };
}
