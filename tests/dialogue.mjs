import assert from 'node:assert/strict';
import fs from 'node:fs';
import { weatherLines, pickWeatherLine, residentDialogue } from '../src/activities.js';
import { freshSave } from '../src/save.js';

const residents = JSON.parse(fs.readFileSync(new URL('../assets/characters/residents.json', import.meta.url), 'utf8'));
const weathers = ['sunny', 'cloudy', 'rain'];

assert.equal(residents.length, 5, 'Expected 5 bears in residents.json');

// 1. Every bear has distinct, non-empty dialogue sets across sunny / cloudy / rain
for (const bear of residents) {
  const seenByWeather = new Map();
  for (const weather of weathers) {
    const entry = weatherLines[weather]?.[bear.id];
    assert.ok(entry && Array.isArray(entry.lines) && entry.lines.length >= 2, `${bear.id} missing multi-line entry for ${weather}`);
    assert.equal(typeof entry.indoors, 'string', `${bear.id} missing indoors line for ${weather}`);
    assert.equal(typeof entry.night, 'string', `${bear.id} missing night line for ${weather}`);

    const pickedDay = pickWeatherLine(bear.id, { ...freshSave(), weather, day: 1, minutes: 720 }, 'day');
    assert.ok(typeof pickedDay === 'string' && pickedDay.length > 0, `${bear.id} ${weather} daytime line should be non-empty`);
    seenByWeather.set(weather, pickedDay);

    const dialogue = residentDialogue(bear, { ...freshSave(), player: bear.id === 'bear-01' ? 'bear-02' : 'bear-01', weather, day: 1, minutes: 720 });
    assert.ok(dialogue.every(l => typeof l === 'string' && l.length > 0), `${bear.id} ${weather} dialogue must not contain empty/undefined lines`);
    assert.ok(dialogue.includes(pickedDay), `${bear.id} ${weather} residentDialogue output must include selected weather line`);
  }

  // Ensure sunny / cloudy / rain produce different lines for each bear
  const uniquePerBear = new Set(seenByWeather.values());
  assert.equal(uniquePerBear.size, 3, `${bear.id} should have distinct lines across sunny, cloudy, and rain`);
}

// 2. Across days/time periods & indoor shelter during rain, multiple weather line variants become reachable
for (const bear of residents) {
  const rainVariants = new Set();
  for (let day = 1; day <= 6; day++) {
    for (const [minutes, period] of [[495, 'morning'], [720, 'day'], [1260, 'night']]) {
      const line = pickWeatherLine(bear.id, { ...freshSave(), weather: 'rain', day, minutes }, period);
      assert.ok(line && line.length > 0);
      rainVariants.add(line);
    }
  }
  assert.ok(rainVariants.size >= 3, `${bear.id} should cycle through base, indoors, and night rain variants (got ${rainVariants.size})`);

  const nightSunny = new Set();
  for (let day = 1; day <= 4; day++) {
    nightSunny.add(pickWeatherLine(bear.id, { ...freshSave(), weather: 'sunny', day, minutes: 1260 }, 'night'));
  }
  assert.ok(nightSunny.has(weatherLines.sunny[bear.id].night), `${bear.id} should reach sunny night variant`);
}

// 3. Invalid or missing weather values must not throw or emit undefined
for (const badWeather of [undefined, null, '', 'typhoon', '__proto__', 'constructor']) {
  for (const bear of residents) {
    assert.equal(pickWeatherLine(bear.id, { ...freshSave(), weather: badWeather }, 'day'), null);
    const lines = residentDialogue(bear, { ...freshSave(), player: 'bear-05', weather: badWeather, minutes: 720 });
    assert.ok(Array.isArray(lines) && lines.length >= 2, `Fallback dialogue must still work for invalid weather ${String(badWeather)}`);
    assert.ok(lines.every(l => typeof l === 'string' && l.length > 0));
  }
}

// 4. Preserve residentDialogue(...)[0] priority order (mayor & ongoing election lines stay at index 0)
const xiaotao = residents.find(r => r.id === 'bear-01');
const pangpang = residents.find(r => r.id === 'bear-02');

const defaultMayorLines = residentDialogue(pangpang, { ...freshSave(), player: 'bear-01', weather: 'rain', minutes: 720 });
assert.match(defaultMayorLines[0], /第一屆小熊島市長胖胖/);
assert.ok(defaultMayorLines.some(l => Object.values(weatherLines.rain['bear-02']).flat().includes(l)), 'Mayor still includes rain weather line');

const electedState = {
  ...freshSave(),
  player: 'bear-04',
  weather: 'rain',
  minutes: 720,
  election: { term: 2, mayorId: 'bear-01', mayorName: '小濤', winnerVotes: 4, winnerRate: 67, avgSupport: 65, mayorPolicies: ['cafe'], standings: [] }
};
const electedMayorLines = residentDialogue(xiaotao, electedState);
assert.match(electedMayorLines[0], /第 2 屆小熊島長 小濤/);

const campaignState = { ...freshSave(), player: 'bear-04', weather: 'cloudy', ongoingElectionDay: 2, minutes: 720 };
const campaignLines = residentDialogue(xiaotao, campaignState);
assert.match(campaignLines[0], /政見差異/);
assert.ok(campaignLines.some(l => Object.values(weatherLines.cloudy['bear-01']).flat().includes(l)), 'Ongoing election dialogue still includes cloudy line');

console.log('Weather dialogue variants, invalid-weather safety, and priority ordering tests passed!');
