export function islandSound() {
  let context, volume, filter;
  return async function setSound(enabled, weather, indoors) {
    if (!context && !enabled) return false;
    if (!context) {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
      const duration = 6;
      const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate);
      const data = buffer.getChannelData(0);
      let drift = 0;
      for (let i=0; i<data.length; i++) {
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
      source.connect(filter).connect(volume).connect(context.destination);
      source.start();
    }
    filter.frequency.setTargetAtTime(indoors ? 380 : weather === 'rain' ? 3300 : 1100, context.currentTime, 0.25);
    volume.gain.setTargetAtTime(enabled ? (indoors ? 0.10 : 0.24) : 0, context.currentTime, 0.2);
    if (enabled && context.state === 'suspended') {
      try { await context.resume(); } catch { return false; }
    }
    return enabled;
  };
}
