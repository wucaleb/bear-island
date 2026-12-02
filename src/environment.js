const periods = [
  [0,'深夜','☾'],[330,'日出','◒'],[420,'清晨','☀'],[570,'白天','☀'],
  [1020,'黃昏','◒'],[1160,'夜晚','☾']
];

export function environment(scene, config, state, save) {
  const waves = scene.add.graphics().setDepth(1);
  const clouds = scene.add.graphics().setDepth(950);
  const veil = scene.add.rectangle(450,300,4800,4800,0x364668,0).setDepth(960);
  const lights = scene.add.graphics().setDepth(970);
  const rain = scene.add.graphics().setScrollFactor(0).setDepth(980);
  const drops = Array.from({length:105},(_,i) => [Math.sin(i*127.1)*.5+.5,Math.cos(i*337.3)*.5+.5,0.68+i%8*.078]);
  const period = document.querySelector('#period');
  const clock = document.querySelector('#time');
  const sun = document.querySelector('#sun');
  let lastMinute = -1;
  let lastEffects = -Infinity;
  document.querySelector('#advance').onclick = () => {
    const transitions = [374,740,1080,1250];
    state.minutes = transitions.find(t => t > state.minutes + 25) ?? transitions[0];
    save();
  };
  return (time,elapsed,area) => {
    state.minutes = (state.minutes + elapsed*config.dayMinutesPerSecond)%1440;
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
    const {indoors,floorScale,waves: ripples = [],clouds: drifting = [],windows = [],lamps = []} = area;
    const day = Math.max(0,Math.sin((state.minutes-330)/830*Math.PI)) * Number(state.minutes >= 330 && state.minutes <= 1160);
    const twilight = Math.max(0,1-Math.min(Math.abs(state.minutes-385),Math.abs(state.minutes-1080))/100);
    const dark = Math.pow(1-day,2.1);
    const cloud = state.weather !== 'sunny';
    const storm = state.weather === 'rain';
    const hue = twilight > .2 && !cloud ? 0xc78654 : cloud ? 0x384767 : 0x283761;
    veil.setFillStyle(hue,indoors ? dark*.14 : Math.max(0,Math.min(.57,dark*.48-(twilight*.24)+Number(cloud)*.13+Number(storm)*.05+twilight*.11)));
    waves.clear();
    clouds.clear();
    lights.clear();
    rain.clear();
    if (indoors) return;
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
    drifting.forEach(([x,floorY,scale],i) => {
      const y = floorY * floorScale;
      const drift = (time*(0.004+i*.001+Number(storm)*.006)+x+190)%1280-190;
      for (const [dx,dy,w,h] of [[0,0,125,28],[26,-7,62,25],[-27,3,71,18]]) {
        clouds.fillStyle(cloud ? 0xe1e2dd : 0xfff6df,cloud ? .14 : .083);
        clouds.fillEllipse(drift+dx*scale,y+dy*scale,w*scale,h*scale);
      }
    });
    for (const [x,y,w,h] of windows) {
      lights.fillStyle(0xffcd81,dark*.10).fillEllipse(x,y,w*3,h*3)
        .fillStyle(0xffd68c,dark*.43).fillRoundedRect(x-w/2,y-h/2,w,h,1.4);
    }
    for (const [x,y] of lamps) {
      lights.fillStyle(0xffd280,dark*.05).fillCircle(x,y,21)
        .fillStyle(0xffd280,dark*.11).fillCircle(x,y,12)
        .fillStyle(0xffe7a8,dark*.7).fillCircle(x,y,2.7);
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
