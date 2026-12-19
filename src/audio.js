export const MUSIC_TRACKS = [
  { id: 'off', label: '輕音樂：關', title: '已關閉輕音樂' },
  { id: 'auto', label: '♪ 自動配樂', title: '自動依時段／室內選曲' },
  { id: 'canon', label: '♪ 海風卡農', title: '《海風卡農》（卡農風格）' },
  { id: 'ghibli', label: '♪ 風之圓舞曲', title: '《風之圓舞曲》（宮崎駿風格）' },
  { id: 'lullaby', label: '♪ 星夜音樂盒', title: '《星夜音樂盒》（療癒夜曲）' },
  { id: 'cafe', label: '♪ 晨光咖啡廳', title: '《晨光咖啡廳》（溫暖木吉他輕爵士）' },
  { id: 'waltz', label: '♪ 燈塔圓舞曲', title: '《燈塔星夜圓舞曲》（浪漫三拍子）' }
];

export function islandSound() {
  let context, masterGain, volume, filter, noiseBuffer;
  let musicBus, musicFilter, dryGain, wetGain, reverbNode;
  let active = false;
  let musicId = 'off';
  let masterVolume = 0.8;
  let isIndoorsNow = false;
  let lastType = 0;
  let lastCollect = 0;
  let lastGather = 0;

  // Lookahead music scheduler state
  let schedulerTimer = null;
  let nextStepTime = 0;
  let stepIndex = 0;

  const midiToHz = m => 440 * Math.pow(2, (m - 69) / 12);

  function createHallReverb(ctx) {
    const seconds = 2.3;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.75) * Math.min(1, i / (rate * 0.018));
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env * 0.55;
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  function ensureContext() {
    if (context) return context;
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return null;
    context = new Audio();
    masterGain = context.createGain();
    masterGain.gain.value = masterVolume;
    masterGain.connect(context.destination);

    // Ambient ocean/wind/rain loop
    const duration = 6;
    const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate);
    const data = buffer.getChannelData(0);
    let drift = 0;
    for (let i = 0; i < data.length; i++) {
      drift = drift * 0.86 + (Math.random() * 2 - 1) * 0.14;
      const phase = i / data.length * 2 * Math.PI;
      data[i] = drift * (0.65 - 0.23 * Math.cos(phase)) * Math.min(i / 800, (data.length - i - 1) / 800, 1);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    volume = context.createGain();
    volume.gain.value = 0;
    source.connect(filter).connect(volume).connect(masterGain);
    source.start();

    // Warm acoustic chamber music bus with stereo hall reverb
    musicBus = context.createGain();
    musicBus.gain.value = 0;
    musicFilter = context.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 4600;
    dryGain = context.createGain();
    dryGain.gain.value = 0.68;
    wetGain = context.createGain();
    wetGain.gain.value = 0.38;
    reverbNode = createHallReverb(context);

    musicBus.connect(musicFilter);
    musicFilter.connect(dryGain).connect(masterGain);
    musicFilter.connect(reverbNode).connect(wetGain).connect(masterGain);

    // Short reusable noise buffer for organic footsteps & paper rustle.
    const shortLen = Math.floor(context.sampleRate * 0.2);
    noiseBuffer = context.createBuffer(1, shortLen, context.sampleRate);
    const shortData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < shortLen; i++) shortData[i] = Math.random() * 2 - 1;
    return context;
  }

  // --- Warm Acoustic Instrument Voices ---
  function playPiano(midi, when, dur, vel = 0.11) {
    if (!context || !musicBus) return;
    const freq = midiToHz(midi);
    const flt = context.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(3400, freq * 5.2), when);
    flt.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 1.65), when + Math.min(0.75, dur * 0.8));

    const env = context.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(vel, when + 0.014);
    env.gain.exponentialRampToValueAtTime(vel * 0.42, when + Math.min(0.28, dur * 0.45));
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.28);

    const osc1 = context.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, when);

    const osc2 = context.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, when);
    osc2.detune.setValueAtTime(1.8, when);
    const g2 = context.createGain();
    g2.gain.setValueAtTime(0.22, when);
    g2.gain.exponentialRampToValueAtTime(0.02, when + Math.min(0.45, dur));

    const osc3 = context.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq, when);
    osc3.detune.setValueAtTime(-2.2, when);
    const g3 = context.createGain();
    g3.gain.value = 0.45;

    osc1.connect(flt);
    osc2.connect(g2).connect(flt);
    osc3.connect(g3).connect(flt);
    flt.connect(env).connect(musicBus);

    const stopAt = when + dur + 0.34;
    osc1.start(when); osc1.stop(stopAt);
    osc2.start(when); osc2.stop(stopAt);
    osc3.start(when); osc3.stop(stopAt);
  }

  function playHarp(midi, when, dur, vel = 0.08) {
    if (!context || !musicBus) return;
    const freq = midiToHz(midi);
    const flt = context.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(3000, freq * 4.2), when);
    flt.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), when + dur);

    const env = context.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(vel, when + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.18);

    const osc = context.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, when);
    osc.connect(flt).connect(env).connect(musicBus);
    osc.start(when);
    osc.stop(when + dur + 0.24);
  }

  function playCelesta(midi, when, dur, vel = 0.055) {
    if (!context || !musicBus) return;
    const freq = midiToHz(midi);
    const env = context.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(vel, when + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.35);

    const osc1 = context.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, when);

    const osc2 = context.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 4, when);
    const g2 = context.createGain();
    g2.gain.setValueAtTime(0.14, when);
    g2.gain.exponentialRampToValueAtTime(0.001, when + 0.22);

    osc1.connect(env);
    osc2.connect(g2).connect(env);
    env.connect(musicBus);

    const stopAt = when + dur + 0.4;
    osc1.start(when); osc1.stop(stopAt);
    osc2.start(when); osc2.stop(stopAt);
  }

  function playString(midi, when, dur, vel = 0.032) {
    if (!context || !musicBus) return;
    const freq = midiToHz(midi);
    const flt = context.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(880, when);
    flt.Q.value = 0.7;

    const env = context.createGain();
    const atk = Math.min(0.48, dur * 0.35);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(vel, when + atk);
    env.gain.setValueAtTime(vel * 0.92, when + Math.max(atk, dur - 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.45);

    const osc1 = context.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, when);
    osc1.detune.setValueAtTime(-5.5, when);

    const osc2 = context.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, when);
    osc2.detune.setValueAtTime(5.5, when);

    osc1.connect(flt);
    osc2.connect(flt);
    flt.connect(env).connect(musicBus);

    const stopAt = when + dur + 0.5;
    osc1.start(when); osc1.stop(stopAt);
    osc2.start(when); osc2.stop(stopAt);
  }

  // --- 3 Original Studio-Ghibli & Canon-Inspired Chamber Compositions ---

  // 1. Coastal Canon (D Major, 4/4, 74 BPM -> 8th-note step = 0.405s, 16 bars = 128 steps)
  const CANON_CHORDS = [
    [50, 57, 62, 66], // D
    [45, 52, 57, 61], // A
    [47, 54, 59, 62], // Bm
    [42, 49, 54, 57], // F#m
    [43, 50, 55, 59], // G
    [50, 57, 62, 66], // D
    [43, 50, 55, 59], // G
    [45, 52, 57, 61]  // A
  ];
  // 8th-note melody for 16 bars (128 steps; null = rest/sustain)
  const CANON_MELODY = [
    // Bars 1-4 (Pure serene Canon theme)
    78,null,null,null, 76,null,78,null,   76,null,null,null, 73,null,null,null,
    74,null,null,null, 71,null,74,null,   73,null,null,null, 69,null,null,null,
    // Bars 5-8
    71,null,null,null, 74,null,71,null,   69,null,null,null, 74,null,78,null,
    79,null,78,null, 76,null,74,null,     73,null,76,null, 79,null,76,null,
    // Bars 9-12 (Flowing 8th-note variation)
    78,null,74,78, 81,null,79,78,         76,null,73,76, 79,null,78,76,
    74,null,71,74, 78,null,76,74,         73,null,69,73, 76,null,74,73,
    // Bars 13-16 (Soaring Canon cadence)
    71,74,79,78, 76,74,71,74,             78,74,81,79, 78,76,74,78,
    79,null,78,76, 74,76,78,79,           76,null,73,null, 76,null,73,null
  ];
  const CANON_ARP = [0, 1, 2, 3, 2, 1, 3, 2];

  // 2. Breeze Waltz (F Major, 3/4, 108 BPM -> 8th-note step = 0.278s, 16 bars * 6 steps = 96 steps)
  const GHIBLI_CHORDS = [
    [53, 60, 64, 69], // 1: Fmaj7
    [45, 52, 57, 64], // 2: Am7
    [46, 53, 58, 62], // 3: Bbmaj7
    [48, 55, 60, 64], // 4: C
    [50, 57, 60, 65], // 5: Dm7
    [45, 52, 57, 60], // 6: Am7
    [43, 50, 53, 58], // 7: Gm7
    [48, 55, 58, 64], // 8: C7
    // Section B (Classic Joe Hisaishi IVmaj7 -> V/IV emotional lift!)
    [46, 53, 58, 62], // 9: Bbmaj7
    [46, 55, 60, 64], // 10: C/Bb
    [45, 52, 57, 64], // 11: Am7
    [50, 57, 60, 64], // 12: Dm9
    [43, 50, 53, 57], // 13: Gm9
    [48, 55, 58, 62], // 14: C9
    [53, 60, 64, 67], // 15: Fmaj9
    [53, 57, 60, 65]  // 16: F
  ];
  // 16 bars * 6 eighth-notes = 96 steps
  const GHIBLI_MELODY = [
    // Bars 1-4
    72,null,77,null,79,null,   81,null,null,79,77,null,   79,null,81,null,74,null,   72,null,null,null,74,76,
    // Bars 5-8
    77,null,76,null,74,null,   72,null,69,null,72,null,   74,null,77,null,76,74,     79,null,null,null,76,79,
    // Bars 9-12 (Soaring Ghibli waltz chorus)
    81,null,null,79,77,null,   79,null,81,null,84,null,   81,null,79,null,76,null,   74,null,null,null,72,74,
    // Bars 13-16 (Tender resolution)
    77,null,79,null,81,null,   79,null,76,null,74,72,     77,null,null,null,null,null, 72,null,null,null,null,null
  ];

  // 3. Starlight Lullaby (C Major, 4/4, 64 BPM -> 8th-note step = 0.468s, 8 bars = 64 steps)
  const LULLABY_CHORDS = [
    [48, 55, 59, 62], // Cmaj9
    [52, 59, 62, 67], // Em7
    [41, 48, 53, 57], // Fmaj7
    [43, 50, 55, 59], // G6
    [45, 52, 55, 59], // Am9
    [41, 48, 53, 57], // Fmaj7
    [50, 57, 60, 64], // Dm9
    [43, 50, 55, 60]  // Gsus4 -> G
  ];
  const LULLABY_MELODY = [
    76,null,null,79, 83,null,79,null,     76,null,null,74, 72,null,null,null,
    74,null,76,null, 79,null,76,null,     74,null,null,null, null,null,72,74,
    76,null,null,79, 81,null,79,76,       74,null,72,null, 69,null,72,null,
    74,null,76,null, 79,null,74,null,     72,null,null,null, null,null,null,null
  ];

  // 4. Morning Cafe Bossa (G Major, 4/4, 96 BPM -> 8th-note step = 0.3125s, 8 bars = 64 steps)
  const CAFE_CHORDS = [
    [43, 55, 59, 62, 66], // Gmaj7
    [40, 52, 55, 59, 62], // Em7
    [45, 55, 59, 60, 64], // Am9
    [38, 54, 57, 60, 64], // D9
    [43, 55, 59, 62, 66], // Gmaj7
    [47, 57, 61, 64, 66], // Bm7
    [45, 55, 59, 60, 64], // Am9
    [38, 52, 57, 60, 66]  // D13
  ];
  const CAFE_MELODY = [
    74,null,78,null, 79,null,null,78,    76,null,74,null, 71,null,null,null,
    72,null,74,null, 76,null,null,74,    72,null,69,null, 66,null,null,null,
    74,null,78,null, 81,null,79,null,    78,null,76,null, 74,null,null,71,
    72,null,76,null, 74,null,71,null,    67,null,null,null, null,null,null,null
  ];

  // 5. Lighthouse Starlight Waltz (F Major, 3/4, 86 BPM -> 8th-note step = 0.349s, 8 bars = 48 steps)
  const WALTZ_CHORDS = [
    [41, 53, 57, 60], // F
    [45, 52, 57, 60], // Am
    [46, 53, 58, 62], // Bb
    [36, 52, 55, 60], // C7
    [38, 53, 57, 62], // Dm
    [43, 55, 58, 62], // Gm7
    [36, 53, 57, 60], // F/C
    [36, 52, 55, 60]  // C
  ];
  const WALTZ_MELODY = [
    69,null,72,null,74,null,  77,null,76,null,72,null,
    74,null,70,null,69,null,  67,null,null,null,null,null,
    69,null,74,null,77,null,  79,null,77,null,74,null,
    72,null,69,null,67,null,  65,null,null,null,null,null
  ];

  function scheduleMusicStep(track, idx, when) {
    if (track === 'canon') {
      const stepDur = 60 / 74 / 2; // 8th note
      const stepInBar = idx % 8;
      const bar = Math.floor(idx / 8) % 16;
      const chord = CANON_CHORDS[bar % 8];
      const inB = bar >= 8;

      // Flowing harp arpeggio
      const arpNote = chord[CANON_ARP[stepInBar]];
      playHarp(arpNote + (stepInBar >= 4 ? 12 : 0), when, stepDur * 2.2, stepInBar === 0 ? 0.08 : 0.052);
      if (stepInBar === 0) {
        playPiano(chord[0] - 12, when, stepDur * 7.2, 0.09);
        if (inB) {
          playString(chord[0], when, stepDur * 7.6, 0.028);
          playString(chord[3], when, stepDur * 7.6, 0.022);
        }
      }
      const mel = CANON_MELODY[idx % 128];
      if (mel) {
        playPiano(mel, when, stepDur * (inB ? 2.1 : 3.2), inB ? 0.105 : 0.095);
        if (inB && stepInBar % 4 === 0) playCelesta(mel + 12, when + 0.015, stepDur * 2.4, 0.036);
      }
      return stepDur;
    }

    if (track === 'ghibli') {
      const stepDur = 60 / 108 / 2; // 8th note in 3/4 waltz (6 steps/bar)
      const stepInBar = idx % 6;
      const bar = Math.floor(idx / 6) % 16;
      const chord = GHIBLI_CHORDS[bar];
      const inB = bar >= 8;

      // Graceful 3/4 waltz oom-pah-pah accompaniment
      if (stepInBar === 0) {
        playPiano(chord[0] - 12, when, stepDur * 5.2, 0.095);
        playHarp(chord[0], when, stepDur * 3.0, 0.055);
        if (inB) {
          playString(chord[1], when, stepDur * 5.6, 0.028);
          playString(chord[3], when, stepDur * 5.6, 0.022);
        }
      } else if (stepInBar === 2 || stepInBar === 4) {
        playHarp(chord[1], when, stepDur * 1.9, 0.044);
        playHarp(chord[2], when + 0.012, stepDur * 1.9, 0.042);
        playHarp(chord[3], when + 0.024, stepDur * 1.9, 0.038);
      }
      const mel = GHIBLI_MELODY[idx % 96];
      if (mel) {
        playPiano(mel, when, stepDur * 2.8, stepInBar === 0 ? 0.112 : 0.092);
        if (inB && stepInBar === 0) playCelesta(mel + 12, when + 0.01, stepDur * 2.4, 0.032);
      }
      return stepDur;
    }

    if (track === 'lullaby') {
      const stepDur = 60 / 64 / 2; // slow gentle 8th note
      const stepInBar = idx % 8;
      const bar = Math.floor(idx / 8) % 8;
      const chord = LULLABY_CHORDS[bar];

      if (stepInBar === 0) {
        playPiano(chord[0], when, stepDur * 7.0, 0.078);
        playString(chord[1], when, stepDur * 7.6, 0.022);
      } else if (stepInBar === 2) {
        playHarp(chord[2], when, stepDur * 3.0, 0.046);
      } else if (stepInBar === 4) {
        playHarp(chord[3], when, stepDur * 3.0, 0.046);
      } else if (stepInBar === 6) {
        playCelesta(chord[2] + 12, when, stepDur * 2.4, 0.03);
      }
      const mel = LULLABY_MELODY[idx % 64];
      if (mel) {
        playPiano(mel, when, stepDur * 3.6, 0.088);
        playCelesta(mel, when + 0.01, stepDur * 3.2, 0.036);
      }
      return stepDur;
    }

    if (track === 'cafe') {
      const stepDur = 60 / 96 / 2; // 8th note bossa swing
      const stepInBar = idx % 8;
      const bar = Math.floor(idx / 8) % 8;
      const chord = CAFE_CHORDS[bar];
      // Warm bossa thumb bass on 1 & 4-and
      if (stepInBar === 0 || stepInBar === 3) {
        playPiano(chord[0], when, stepDur * 2.4, stepInBar === 0 ? 0.086 : 0.062);
      }
      // Syncopated nylon-guitar chord plucks on 1, 2-and, 4
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        for (let k = 1; k <= 3; k++) {
          playHarp(chord[k], when + (k - 1) * 0.01, stepDur * 1.8, 0.042);
        }
      }
      const mel = CAFE_MELODY[idx % 64];
      if (mel) {
        playPiano(mel, when, stepDur * 2.5, 0.095);
        if (stepInBar % 4 === 0) playCelesta(mel + 12, when + 0.01, stepDur * 2.0, 0.028);
      }
      return stepDur;
    }

    if (track === 'waltz') {
      const stepDur = 60 / 86 / 2; // 3/4 waltz 8th-note grid (6 steps per bar)
      const stepInBar = idx % 6;
      const bar = Math.floor(idx / 6) % 8;
      const chord = WALTZ_CHORDS[bar];
      if (stepInBar === 0) {
        playPiano(chord[0], when, stepDur * 4.2, 0.09);
      } else if (stepInBar === 2 || stepInBar === 4) {
        playHarp(chord[1], when, stepDur * 1.8, 0.045);
        playHarp(chord[2], when + 0.015, stepDur * 1.8, 0.042);
      }
      const mel = WALTZ_MELODY[idx % 48];
      if (mel) {
        playPiano(mel, when, stepDur * 3.0, 0.092);
        if (stepInBar === 0) playCelesta(mel + 12, when + 0.01, stepDur * 2.6, 0.032);
      }
      return stepDur;
    }

    return 0.4;
  }

  function startScheduler() {
    if (schedulerTimer || !context || musicId === 'off') return;
    nextStepTime = context.currentTime + 0.08;
    schedulerTimer = setInterval(() => {
      if (!context || context.state !== 'running' || musicId === 'off') return;
      const horizon = context.currentTime + 0.3;
      if (nextStepTime < context.currentTime - 0.5) nextStepTime = context.currentTime + 0.05;
      while (nextStepTime < horizon) {
        const dur = scheduleMusicStep(musicId, stepIndex, nextStepTime);
        nextStepTime += dur;
        stepIndex += 1;
      }
    }, 100);
  }

  function stopScheduler() {
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  }

  function tone(freq, duration, gainPeak, type = 'sine', delay = 0, slideTo = null) {
    if (!context) return;
    const t0 = context.currentTime + delay;
    const osc = context.createOscillator();
    const g = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.014, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(masterGain ?? context.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function burst(duration, gainPeak, freq, q = 1.2, filterType = 'bandpass', delay = 0) {
    if (!context || !noiseBuffer) return;
    const t0 = context.currentTime + delay;
    const src = context.createBufferSource();
    src.buffer = noiseBuffer;
    const flt = context.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t0);
    flt.Q.setValueAtTime(q, t0);
    const g = context.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(flt).connect(g).connect(masterGain ?? context.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  async function setSound(enabled, weather, indoors, track = musicId) {
    active = Boolean(enabled);
    isIndoorsNow = Boolean(indoors);
    const validTrack = MUSIC_TRACKS.some(t => t.id === track) ? track : 'off';
    const trackChanged = validTrack !== musicId;
    musicId = validTrack;
    const wantsAudio = active || musicId !== 'off';
    if (!context && !wantsAudio) return false;
    if (!ensureContext()) return false;

    filter.frequency.setTargetAtTime(indoors ? 380 : weather === 'rain' ? 3300 : 1100, context.currentTime, 0.25);
    // Slightly soften ambient wave noise while light music is playing so melodies shine cleanly
    const ambGain = active ? (indoors ? 0.08 : musicId !== 'off' ? 0.13 : 0.21) : 0;
    volume.gain.setTargetAtTime(ambGain, context.currentTime, 0.25);

    if (musicFilter && musicBus) {
      musicFilter.frequency.setTargetAtTime(isIndoorsNow ? 3400 : 4800, context.currentTime, 0.3);
      musicBus.gain.setTargetAtTime(musicId !== 'off' ? 0.78 : 0, context.currentTime, 0.35);
    }

    if (wantsAudio && context.state === 'suspended') {
      try { await context.resume(); } catch { return false; }
    }

    if (musicId === 'off') {
      stopScheduler();
    } else {
      if (trackChanged) {
        stepIndex = 0;
        nextStepTime = context.currentTime + 0.08;
      }
      startScheduler();
    }
    return wantsAudio;
  }

  setSound.play = (kind, detail = '') => {
    if (!active || !context || context.state !== 'running') return;
    const jitter = 0.94 + Math.random() * 0.12;
    if (kind === 'step') {
      if (detail === 'wood') {
        tone(145 * jitter, 0.055, 0.032, 'triangle', 0, 88);
        burst(0.035, 0.016, 420 * jitter, 1.4, 'lowpass');
      } else if (detail === 'sand') {
        burst(0.065, 0.026, 1700 * jitter, 0.9, 'bandpass');
      } else if (detail === 'road') {
        tone(220 * jitter, 0.04, 0.022, 'triangle', 0, 140);
        burst(0.03, 0.018, 1200 * jitter, 1.8, 'bandpass');
      } else {
        burst(0.05, 0.022, 900 * jitter, 1.1, 'bandpass');
      }
    } else if (kind === 'type') {
      const now = performance.now();
      if (now - lastType < 48) return;
      lastType = now;
      tone(520 * jitter, 0.032, 0.018, 'sine');
    } else if (kind === 'door') {
      tone(190, 0.11, 0.04, 'triangle', 0, 125);
      burst(0.07, 0.022, 620, 1.0, 'lowpass', 0.02);
    } else if (kind === 'ding') {
      tone(880, 0.34, 0.042, 'sine', 0);
      tone(1318.5, 0.42, 0.032, 'sine', 0.09);
    } else if (kind === 'page') {
      burst(0.08, 0.025, 2200, 1.3, 'highpass');
    } else if (kind === 'sit') {
      tone(180, 0.09, 0.03, 'sine', 0, 128);
      burst(0.06, 0.018, 520, 1.1, 'lowpass');
    } else if (kind === 'collect') {
      const now = performance.now();
      if (now - lastCollect < 150) return;
      lastCollect = now;
      tone(523.25, 0.16, 0.045, 'triangle', 0);
      tone(659.25, 0.18, 0.045, 'triangle', 0.075);
      tone(783.99, 0.24, 0.05, 'sine', 0.15);
      tone(1046.5, 0.34, 0.045, 'sine', 0.225);
    } else if (kind === 'gather') {
      const now = performance.now();
      if (now - lastGather < 140) return;
      lastGather = now;
      burst(0.05, 0.015, 1600 * jitter, 1.1, 'bandpass', 0);
      tone(659.25 * jitter, 0.11, 0.032, 'sine', 0.01);
      tone(880 * jitter, 0.16, 0.034, 'sine', 0.06);
    } else if (kind === 'checkpoint') {
      tone(587.33, 0.14, 0.042, 'sine', 0);
      tone(880, 0.24, 0.048, 'sine', 0.08);
    } else if (kind === 'finish') {
      tone(523.25, 0.14, 0.045, 'triangle', 0);
      tone(659.25, 0.14, 0.045, 'triangle', 0.09);
      tone(783.99, 0.16, 0.05, 'triangle', 0.18);
      tone(1046.5, 0.44, 0.06, 'sine', 0.28);
    } else if (kind === 'horn') {
      tone(130.81, 1.05, 0.048, 'triangle', 0);
      tone(196.0, 1.05, 0.032, 'sine', 0.03);
    } else if (kind === 'hearth') {
      burst(0.18, 0.028, 560, 0.85, 'lowpass', 0);
      tone(293.66, 0.22, 0.025, 'sine', 0.02);
    } else if (kind === 'toast') {
      tone(659.25, 0.14, 0.042, 'sine', 0);
      tone(880, 0.24, 0.044, 'triangle', 0.08);
    } else if (kind === 'mail') {
      burst(0.09, 0.026, 2000, 1.2, 'highpass', 0);
      tone(783.99, 0.16, 0.038, 'sine', 0.05);
      tone(1046.5, 0.28, 0.04, 'sine', 0.14);
    } else if (kind === 'countdown') {
      tone(523.25, 0.14, 0.045, 'triangle', 0);
    } else if (kind === 'go') {
      tone(783.99, 0.16, 0.052, 'triangle', 0);
      tone(1046.5, 0.34, 0.055, 'sine', 0.07);
    } else if (kind === 'dash') {
      burst(0.14, 0.03, 1500, 0.8, 'bandpass', 0);
      tone(520, 0.16, 0.034, 'sine', 0, 820);
    } else if (kind === 'cast') {
      tone(340, 0.14, 0.026, 'sine', 0, 210);
      burst(0.08, 0.02, 1100, 1.0, 'bandpass', 0.08);
    } else if (kind === 'nibble') {
      tone(520, 0.06, 0.022, 'sine', 0);
      tone(620, 0.07, 0.022, 'sine', 0.14);
    } else if (kind === 'bite') {
      tone(880, 0.12, 0.048, 'triangle', 0);
      tone(1174.66, 0.22, 0.052, 'sine', 0.07);
    } else if (kind === 'miss') {
      tone(360, 0.12, 0.024, 'triangle', 0, 280);
      tone(270, 0.16, 0.02, 'sine', 0.08, 220);
    } else if (kind === 'oven') {
      tone(659.25, 0.18, 0.044, 'triangle', 0);
      tone(987.77, 0.28, 0.046, 'sine', 0.09);
    } else if (kind === 'shutter') {
      burst(0.032, 0.026, 2600 * jitter, 1.8, 'highpass', 0);
      tone(1120 * jitter, 0.036, 0.02, 'triangle', 0.012, 740);
      burst(0.042, 0.022, 1800 * jitter, 1.4, 'bandpass', 0.055);
    }
  };

  setSound.setVolume = val => {
    masterVolume = Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : 0.8;
    if (masterGain && context) {
      masterGain.gain.setTargetAtTime(masterVolume, context.currentTime, 0.04);
    }
    return masterVolume;
  };
  setSound.getVolume = () => masterVolume;

  return setSound;
}
