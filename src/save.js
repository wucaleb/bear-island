const key = 'bear-island.dev.v02';
const climates = ['sunny', 'cloudy', 'rain'];
export const freshSave = () => ({
  version: 1, room: 'island', x: null, y: null, player: null,
  discovered: [], minutes: 495, weather: 'sunny', sound: false, guide: false,
  outdoor: null
});

export function readSave() {
  const state = freshSave();
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    if (raw?.version !== 1) return state;
    for (const k of ['room','player']) if (typeof raw[k] === 'string') state[k] = raw[k];
    for (const k of ['x','y','minutes']) if (Number.isFinite(raw[k])) state[k] = raw[k];
    for (const k of ['sound','guide']) if (typeof raw[k] === 'boolean') state[k] = raw[k];
    if (climates.includes(raw.weather)) state.weather = raw.weather;
    if (Array.isArray(raw.discovered)) state.discovered = [...new Set(raw.discovered.filter(x => typeof x === 'string'))];
    if (Array.isArray(raw.outdoor) && raw.outdoor.length === 2 && raw.outdoor.every(Number.isFinite)) state.outdoor = raw.outdoor;
  } catch {
    // Private browsing and corrupt data both allow starting a fresh game.
  }
  return state;
}

export function writeSave(state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
