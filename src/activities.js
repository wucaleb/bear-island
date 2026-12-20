export const TREASURES = [
  {
    id: 'pearl-shell', icon: '🐚', name: '珍珠小貝殼', hint: '貝殼沙灘', room: 'beach',
    image: 'assets/items/treasures/pearl-shell.webp',
    point: [250, 170],
    text: '在潮線邊撿到一枚泛著淡粉光澤的小貝殼，湊近聽好像有海浪聲。'
  },
  {
    id: 'sea-glass', icon: '💎', name: '海藍玻璃石', hint: '貝殼沙灘', room: 'beach',
    point: [520, 185],
    text: '被海水磨得圓潤透亮的淺藍海玻璃，在陽光下像一滴凝固的海水。'
  },
  {
    id: 'drift-bottle', icon: '🍾', name: '迷你漂流瓶', hint: '貝殼沙灘', room: 'beach',
    image: 'assets/items/treasures/drift-bottle.webp',
    point: [680, 175],
    text: '軟木塞封緊的小玻璃瓶裡捲著一張空白信紙，也許改天可以寫封信寄出去。'
  },
  {
    id: 'coral-pebble', icon: '🪸', name: '彩繪鵝卵石', hint: '貝殼沙灘', room: 'beach',
    point: [360, 195],
    text: '溫潤平滑的杏色鵝卵石，表面有著浪花沖刷出的細緻紋路。'
  },
  {
    id: 'pine-cone', icon: '🌲', name: '森林松果', hint: '西側森林步道', room: 'island',
    point: [260, 240],
    text: '帶著淡淡木頭香氣的飽滿松果，撿回木屋擺在書架上剛剛好。'
  },
  {
    id: 'island-postcard', icon: '✉️', name: '褪色島嶼明信片', hint: '西側住宅區', room: 'island',
    point: [218, 390],
    text: '畫著海角燈塔的水彩明信片，背面寫著「願海風替你帶走疲憊」。'
  },
  {
    id: 'brass-compass', icon: '🧭', name: '袖珍黃銅指南針', hint: '南岸碼頭', room: 'island',
    point: [430, 520],
    text: '碼頭木板縫旁閃閃發亮的小指南針，指針正穩穩指著北邊的燈塔方向。'
  },
  {
    id: 'ferry-ticket', icon: '🎫', name: '舊渡輪船票', hint: '東南海岸步道', room: 'island',
    point: [580, 425],
    text: '印著「小熊島港」字樣的厚紙車票，邊角留著可愛的剪票缺口。'
  },
  {
    id: 'bakery-crumb', icon: '🥐', name: '晨光奶油紙袋', hint: '海濱商店街', room: 'island',
    point: [680, 395],
    text: '晨光麵包店綁著麻繩的小紙袋，裡頭還留著一點點剛出爐的奶油香氣。'
  },
  {
    id: 'clover-bookmark', icon: '🍀', name: '四葉草書籤', hint: '環島操場', room: 'park',
    point: [440, 170],
    text: '壓得平平整整的四葉草標本，夾在島嶼手札裡覺得今天會很幸運。'
  },
  {
    id: 'whistle-ribbon', icon: '🎀', name: '運動會彩帶', hint: '環島操場', room: 'park',
    point: [250, 175],
    text: '上一屆小熊島環島慢跑留下的布質緞帶，摸起來軟軟的。'
  },
  {
    id: 'strawberry-candy', icon: '🍓', name: '草莓糖果紙', hint: '環島操場', room: 'park',
    point: [630, 175],
    text: '亮晶晶的紅色草莓糖紙，折起來對著陽光看會透出淡淡莓紅色。'
  }
];

export const MARATHON_CHECKPOINT_INDICES = [
  { index: 8,  name: '西側住宅轉角' },
  { index: 17, name: '北側森林高地' },
  { index: 26, name: '東北海角燈塔' },
  { index: 35, name: '海濱商店街道' },
  { index: 0,  name: '中央廣場終點' }
];

export function formatRunTime(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe - mins * 60;
  return String(mins).padStart(2, '0') + ':' + secs.toFixed(1).padStart(4, '0');
}

export function dailyFindsForRoom(roomId, day = 1, foundToday = []) {
  const pool = TREASURES.filter(item => item.room === roomId);
  if (!pool.length) return [];
  const count = roomId === 'park' ? 1 : 2;
  const picked = [];
  const step = pool.length % 3 === 0 ? 1 : 3;
  const start = ((day - 1) * step + (roomId === 'beach' ? 1 : roomId === 'park' ? 2 : 0)) % pool.length;
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const item = pool[(start + i) % pool.length];
    if (!foundToday.includes(item.id)) picked.push(item);
  }
  return picked;
}

const pairGreetings = {
  'bear-01': {
    'bear-02': '胖胖，今天海風吹起來滿舒服的……你剛才是不是又在看渡輪呀？',
    'bear-03': '美美，剛才經過花圃，花色開得比昨天還細緻……原來是你每天照顧的呀。',
    'bear-04': '哈瑞寶，看你正安靜整理筆記，我就不多打擾了……咖啡廳的熱可可應該剛煮好。',
    'bear-05': '小 zion，剛剛差點沒注意到你蹲在花盆旁邊……發現什麼新東西了嗎？'
  },
  'bear-02': {
    'bear-01': '小濤呀，遠遠看著你的草莓毛帽慢慢走過來，今天也別急著趕路喔。',
    'bear-03': '美美呀，今天草地曬得暖暖的，慢慢挑幾朵喜歡的野花也很好呢。',
    'bear-04': '哈瑞寶，慢慢走沒關係，島上的風景就是要悠閒逛才最棒。',
    'bear-05': '小 zion 呀，跑那麼快小心跌倒……待會兒分你一塊剛出爐的麵包，坐下來慢慢吃。'
  },
  'bear-03': {
    'bear-01': '小濤，你的紅綠圍巾在微光下像冬天的松果一樣柔和呢。',
    'bear-02': '胖胖，晨光麵包店飄出的金黃奶油香，把整條街都染暖了呢。',
    'bear-04': '哈瑞寶，玻璃植栽房今天的光線像粉彩一樣透明，待會兒要不要也來坐坐？',
    'bear-05': '迷你 zion，你站在淺粉小花旁邊的樣子，像繪本裡的小精靈一樣可愛呢。'
  },
  'bear-04': {
    'bear-01': '小濤……嗯，聽見你的腳步聲，就安心了。',
    'bear-02': '胖胖，和你這樣慢慢走……不趕時間，很好。',
    'bear-03': '美美，那枚花瓣書籤……我一直好好夾在書裡。',
    'bear-05': '小 zion……跑累了，就來長椅歇一下。'
  },
  'bear-05': {
    'bear-01': '哇！小濤哥哥你看！我跳起來超級高，都快碰到你的圍巾了！',
    'bear-02': '哇！胖胖老大！這份可頌對小小的我來說超級大，跟枕頭一樣！',
    'bear-03': '哇，美美姊姊！花瓣飄下來超級像粉紅色的小雨傘，剛剛好蓋住我耶！',
    'bear-04': '哈瑞寶哥哥！書架上的大書對我來說超級高，像一座安靜的小房子！'
  }
};

export const weatherLines = {
  rain: {
    'bear-01': {
      lines: [
        '下雨天的島上有點涼，還好戴了草莓毛帽……先到咖啡廳躲雨順便聽聽雨聲吧。',
        '雨點靜靜打在木屋屋簷上，今天步調放慢一點，沿著走廊觀察島上的雨景也不錯。'
      ],
      indoors: '外頭還在下雨呢……屋子裡暖呼呼的，正好歇口氣看看窗外。',
      night: '雨夜的路燈把水窪照得一閃一閃的，等雨小一點就回去休息吧。'
    },
    'bear-02': {
      lines: [
        '雨滴打在屋簷上的聲音很療癒呢，不過別淋太久，慢慢走進屋暖暖身子吧。',
        '下雨天的海面和遠山都飄著細霧，泡杯熱茶坐著發呆剛剛好。'
      ],
      indoors: '待在室內聽窗外雨聲最放鬆了，你要不要也坐下來歇歇腳？',
      night: '夜晚的雨聲配著屋裡微黃的燈光，連海浪聽起來都慢了下來。'
    },
    'bear-03': {
      lines: [
        '花草們喝飽雨水一定很開心，透明的水珠映在花瓣上像水晶一樣亮呢。',
        '雨天讓葉片變成柔和的翡翠綠，花圃裡的小花正安靜地喝著水。'
      ],
      indoors: '聽著屋簷滴落的雨聲看著溫室小花，雨天也很有畫冊裡的詩意對吧？',
      night: '夜裡的花房只剩暖橘燈光和細細雨聲，花瓣睡得特別安穩。'
    },
    'bear-04': {
      lines: [
        '下雨時海霧會飄進廣場……躲在書房喝咖啡，剛剛好。',
        '潮濕的雨天……紙頁沙沙響，很適合安靜翻書。'
      ],
      indoors: '窗外下著雨、屋裡很安靜……正好讀半本好書。',
      night: '雨夜的海霧很輕……點一盞小燈翻書吧。'
    },
    'bear-05': {
      lines: [
        '哇！下雨的水窪對小小的我來說簡直像迷你游泳池！我要超級帥氣地跳過去！',
        '雨滴答滴答打在地面上比我跳起來還要響，超級像在開小小音樂會！'
      ],
      indoors: '在屋裡看窗外雨點一直跳呀跳的，連小毯子都覺得變得超級蓬鬆了！',
      night: '哇，下雨的晚上縮在溫暖屋裡最安心了，雨聲就像搖籃曲一樣！'
    }
  },
  cloudy: {
    'bear-01': {
      lines: [
        '多雲的天氣不曬也不熱，悄悄從中央廣場繞去操場或沙灘看看也不錯。',
        '雲層厚厚的，海風吹過來滿涼爽的……這種天氣散步比較不會引人注意呢。'
      ],
      indoors: '陰天微涼的時候先喝點熱的，等等再慢慢出門逛逛吧。',
      night: '雲把月亮遮住了一半……不過路燈把步道照得很清楚，不用擔心。'
    },
    'bear-02': {
      lines: [
        '海上的雲慢慢飄過去，這種微涼的風吹起來，真想在長椅上看著遠山發個呆。',
        '多雲的早上空氣好柔和，從碼頭不急不趕地散步到麵包店剛剛好。'
      ],
      indoors: '微陰的天氣屋裡剛剛好不冷也不熱，坐著發呆一下也很愜意。',
      night: '晚上雲層厚厚的沒有星光，早點回木屋蓋被子慢慢睡吧。'
    },
    'bear-03': {
      lines: [
        '雲層把陽光揉得好柔和，今天整座島的色彩都像水彩畫一樣細膩呢。',
        '陰天雖然沒有金色陽光，花瓣的粉紅色反而映得更溫柔透明了。'
      ],
      indoors: '就算天色陰陰的，花房裡柔柔的漫射光也把花盆照得好漂亮。',
      night: '多雲的夜裡偶爾會有海風拂過窗邊，窗台上的小花都輕輕搖起來了。'
    },
    'bear-04': {
      lines: [
        '沒有刺眼的太陽……坐在港口候船室看海，剛剛好。',
        '厚雲底下的海面變成灰藍色……浪聲很輕，讓人安心。'
      ],
      indoors: '陰天光線很柔……不反光，正好靜靜閱讀。',
      night: '安靜的陰天夜晚……只聽得到海浪低低拍岸。'
    },
    'bear-05': {
      lines: [
        '哇！多雲的風輕輕吹過我的耳朵超級舒服，今天我要跑快一點追上大家！',
        '雲朵一朵一朵像超級大的棉花糖飄過去，好想跳起來摸摸看喔！'
      ],
      indoors: '涼涼的多雲天氣躲在屋裡滾來滾去，毛毛暖暖的超級棒！',
      night: '雲朵把夜空蓋上棉被了，我也要鑽進被窩去夢裡冒險囉！'
    }
  },
  sunny: {
    'bear-01': {
      lines: [
        '晴天海面這麼亮……聽說退潮後的貝殼沙灘常會多出沒見過的小東西，真想悄悄去看看。',
        '今天太陽滿暖的，操場那邊大家好像都在練習……我也去慢跑幾圈好了。'
      ],
      indoors: '外面太陽滿大的呢，先在屋裡乘涼喝口飲料，再繼續在島上走走。',
      night: '晴朗夜晚的星空挺清楚的……看著看著，明天早上的行程也慢慢想好了。'
    },
    'bear-02': {
      lines: [
        '今天陽光把木棧道曬得暖呼呼的，沿著環島步道不急不緩地走一圈一定很棒。',
        '好天氣時海水和遠山都清清楚楚的，坐在長椅上發呆一整天也不會膩。'
      ],
      indoors: '雖然外面豔陽高照，待在屋裡吹吹窗邊進來的晴朗海風也很舒服。',
      night: '晴天的夜晚海面會映著點點月光，散完步剛好慢慢回去休息。'
    },
    'bear-03': {
      lines: [
        '晴天的陽光像金箔一樣灑下來，東邊的藍海和西邊的粉花圃都在發亮呢。',
        '被陽光曬暖的花朵散發出甜甜的香氣，真希望未來開一間被陽光包圍的小診所呀。'
      ],
      indoors: '陽光透過窗戶照進來，連桌上的花瓣邊緣都在閃著細碎的光芒呢。',
      night: '晴夜的微風帶著白天留下的溫暖花香，連月色都染上了淡淡淺金色。'
    },
    'bear-04': {
      lines: [
        '陽光灑在噴泉上亮晶晶的……看著心情也輕了。',
        '晴空像擦過的玻璃窗……偶爾出來曬曬太陽，也好。'
      ],
      indoors: '外頭日頭暖……屋簷下的木桌反而涼爽安靜。',
      night: '晴夜沒有烏雲……遠處燈塔的光，很清晰。'
    },
    'bear-05': {
      lines: [
        '哇！大晴天在陽光下奔跑超級棒！連撿到的貝殼都比我的小手掌還閃亮喔！',
        '晴天的影子小小短短的好可愛，我踩著自己的影子超級用力地往前跳！'
      ],
      indoors: '外面太陽超級溫暖，待在屋裡小窗邊曬一曬毛毛也很幸福耶！',
      night: '哇！大晴天的晚上抬頭能看見超級多星星，每一顆都在對我眨眼睛！'
    }
  }
};

const VALID_WEATHER_MOOD_WEATHERS = new Set(['sunny', 'cloudy', 'rain']);

function normalizeLineChoices(raw) {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    return trimmed ? [trimmed] : [];
  }
  if (Array.isArray(raw)) {
    return raw.filter(item => typeof item === 'string' && item.trim()).map(item => item.trim());
  }
  if (raw && typeof raw === 'object' && Array.isArray(raw.lines)) {
    return raw.lines.filter(item => typeof item === 'string' && item.trim()).map(item => item.trim());
  }
  return [];
}

/**
 * Pick a data-driven weather-linked mood line for a bear based on current weather and day/period rotation.
 */
export function pickWeatherMoodLine(residentOrId, state = {}, weatherMoodsOverride) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const weather = typeof state?.weather === 'string' ? state.weather : '';
  if (!VALID_WEATHER_MOOD_WEATHERS.has(weather)) return null;

  const data = weatherMoodsOverride !== undefined ? weatherMoodsOverride : getWeatherMoodDialogues();
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;

  let raw = null;
  const bearsMap = Object.hasOwn(data, 'bears') && data.bears && typeof data.bears === 'object' ? data.bears : null;
  if (bearsMap && Object.hasOwn(bearsMap, bearId)) {
    const byWeather = bearsMap[bearId];
    if (byWeather && typeof byWeather === 'object' && Object.hasOwn(byWeather, weather)) {
      raw = byWeather[weather];
    }
  }
  if (!raw) {
    const weathersMap = Object.hasOwn(data, 'weathers') && data.weathers && typeof data.weathers === 'object' ? data.weathers : null;
    const weatherSection = weathersMap && Object.hasOwn(weathersMap, weather) && weathersMap[weather] && typeof weathersMap[weather] === 'object'
      ? weathersMap[weather]
      : null;
    const sectionBears = weatherSection && Object.hasOwn(weatherSection, 'bears') && weatherSection.bears && typeof weatherSection.bears === 'object'
      ? weatherSection.bears
      : null;
    if (sectionBears && Object.hasOwn(sectionBears, bearId)) {
      raw = sectionBears[bearId];
    }
  }

  const choices = normalizeLineChoices(raw);
  if (!choices.length) return null;

  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const idx = Math.abs(day + Math.floor(minutes / 180)) % choices.length;
  return choices[idx];
}

/**
 * Return true only during clear/sunny night hours in an outdoor area.
 */
export function isSunnyNightOutdoors(state, roomId) {
  if (state?.weather !== 'sunny') return false;
  if (!isOutdoorRoom(roomId)) return false;
  if (!Number.isFinite(state?.minutes)) return false;
  const norm = normalizeScheduleMinutes(state.minutes);
  return norm >= 1180 || norm < 330;
}

/**
 * Pick a data-driven stargazing dialogue line for a bear during clear nights outdoors.
 */
export function pickStargazeLine(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;

  const hasExplicitRoom = Boolean(options && Object.hasOwn(options, 'room') && options.room !== undefined);
  const roomId = hasExplicitRoom ? options.room : residentLocationFor(bearId, state, options?.schedules);
  if (!isSunnyNightOutdoors(state, roomId)) return null;

  const data = options && Object.hasOwn(options, 'stargazeDialogues')
    ? options.stargazeDialogues
    : getStargazeDialogues();
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;

  const bearsMap = Object.hasOwn(data, 'bears') && data.bears && typeof data.bears === 'object' ? data.bears : null;
  if (!bearsMap || !Object.hasOwn(bearsMap, bearId)) return null;

  const choices = normalizeLineChoices(bearsMap[bearId]);
  if (!choices.length) return null;

  const day = Number.isInteger(state?.day) ? state.day : 1;
  const norm = normalizeScheduleMinutes(state.minutes);
  const roomOffset = roomId === 'beach' ? 1 : roomId === 'park' ? 2 : 0;
  const idx = Math.abs(day + Math.floor(norm / 180) + roomOffset) % choices.length;
  return choices[idx];
}

/**
 * Return true only during morning waking hours (05:30-09:59).
 */
export function isMorningPeriod(state) {
  if (!Number.isFinite(state?.minutes)) return false;
  const norm = normalizeScheduleMinutes(state.minutes);
  return norm >= 330 && norm < 600;
}

/**
 * Pick a data-driven wake-up dream line for a bear on its first morning talk.
 */
export function pickMorningDreamLine(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  if (!isMorningPeriod(state)) return null;

  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const talkedRecord = state?.morningDreamTalked;
  const alreadyTalked = Boolean(
    options?.ignoreTalked !== true
    && talkedRecord
    && typeof talkedRecord === 'object'
    && !Array.isArray(talkedRecord)
    && talkedRecord.day === day
    && Array.isArray(talkedRecord.bears)
    && talkedRecord.bears.includes(bearId)
  );
  if (alreadyTalked) return null;

  const data = options && options.morningDreams !== undefined
    ? options.morningDreams
    : getMorningDreamDialogues();
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;

  const bearsMap = Object.hasOwn(data, 'bears') && data.bears && typeof data.bears === 'object' ? data.bears : null;
  if (!bearsMap || !Object.hasOwn(bearsMap, bearId)) return null;

  const choices = normalizeLineChoices(bearsMap[bearId]);
  if (!choices.length) return null;

  const norm = normalizeScheduleMinutes(state.minutes);
  const idx = Math.abs(day + Math.floor(norm / 90)) % choices.length;
  return choices[idx];
}

/**
 * Record that a bear has already shared its morning wake-up dream today.
 */
export function markMorningDreamTalked(bearId, state) {
  if (!state || typeof state !== 'object' || !VALID_BEAR_IDS.has(bearId)) return false;
  if (!isMorningPeriod(state)) return false;
  const day = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
  if (!state.morningDreamTalked || typeof state.morningDreamTalked !== 'object' || Array.isArray(state.morningDreamTalked) || state.morningDreamTalked.day !== day) {
    state.morningDreamTalked = { day, bears: [] };
  }
  if (!Array.isArray(state.morningDreamTalked.bears)) {
    state.morningDreamTalked.bears = [];
  }
  if (state.morningDreamTalked.bears.includes(bearId)) return false;
  state.morningDreamTalked.bears.push(bearId);
  return true;
}

export function pickWeatherLine(bearId, state, period = 'day') {
  const weather = state?.weather;
  const entry = weather && Object.hasOwn(weatherLines, weather) ? weatherLines[weather]?.[bearId] : null;
  if (!entry) return null;
  if (typeof entry === 'string') return entry;
  const baseLines = Array.isArray(entry) ? entry : (Array.isArray(entry.lines) ? entry.lines : []);
  const choices = [...baseLines];
  const isIndoors = residentLocationFor(bearId, state) !== 'island';
  if (isIndoors && typeof entry.indoors === 'string' && entry.indoors) choices.push(entry.indoors);
  if (period === 'night' && typeof entry.night === 'string' && entry.night) choices.push(entry.night);
  if (!choices.length) return null;
  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const idx = Math.abs(day + Math.floor(minutes / 180)) % choices.length;
  return choices[idx];
}

const timeLines = {
  morning: '清晨的空氣好新鮮，麵包店應該剛烤好第一批麵包，今天也有新的小發現等著我們呢。',
  day: '白天整座島都好有精神，市政廳現在也開放到三樓市長辦公室可以上去參觀喔。',
  sunset: '傍晚的橘紅色夕陽把海面染得好溫柔，這時候去沙灘長椅看海最享受了。',
  night: '夜深了，路燈和各間木屋的窗光都亮起來了……走累了就回木屋拉起棉被睡到清晨吧。'
};

export const SEASON_LENGTH_DAYS = 7;

export const SEASON_ORDER = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

export const SEASON_META = Object.freeze({
  spring: Object.freeze({
    id: 'spring',
    label: '春天',
    icon: '🌸',
    description: '海風暖暖的，西側步道旁的新芽與淡粉花苞正悄悄探出頭。'
  }),
  summer: Object.freeze({
    id: 'summer',
    label: '夏天',
    icon: '🌻',
    description: '湛藍海面閃閃發亮，爽朗海風與樹蔭下的微涼氣息讓島嶼充滿朝氣。'
  }),
  autumn: Object.freeze({
    id: 'autumn',
    label: '秋天',
    icon: '🍁',
    description: '木棧道旁染上淡淡楓紅與暖金色，涼爽秋風正適合不急不趕地散步。'
  }),
  winter: Object.freeze({
    id: 'winter',
    label: '冬天',
    icon: '🧣',
    description: '海風帶點清冽寒意，進屋喝杯溫熱茶飲或聞著剛出爐的麵包香最暖呼呼了。'
  })
});

export const SEASON_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze({
    spring: '春天的海風悄悄變暖了……西側步道旁好像多出好幾株剛冒出的新芽，雖然不明顯，仔細看還滿可愛的。',
    summer: '夏天太陽一照，海面就亮得有點晃眼……我先低調躲在樹蔭下走走，待會再去雜貨店看看有沒有新口味汽水。',
    autumn: '秋天的風吹起來涼涼的……落葉沿著石板路悄悄滾過去，感覺整座島的節奏也跟著沉靜下來了。',
    winter: '冬天早晨的空氣有點清冽呢……還好有戴草莓毛帽，悄悄端一杯熱可可暖暖手，再慢慢思考今天要去哪裡吧。'
  }),
  'bear-02': Object.freeze({
    spring: '春天的陽光暖呼呼的呀……不用急著趕路，慢慢來就好，坐在長椅上看遠山的新綠也滿愜意的。',
    summer: '夏天的海風吹起來正舒服呢，不急不趕地沿著海岸繞遠路散步，累了就喝口茶歇著吧。',
    autumn: '秋天的楓葉慢悠悠地飄下來，遠方山頭也安安穩穩的……這時候在長椅上發個呆最剛剛好。',
    winter: '冬天的風比較涼呀，步調再放慢一點也沒關係，進屋泡壺熱茶暖暖身子，慢慢來就好。'
  }),
  'bear-03': Object.freeze({
    spring: '春天的微光把淡粉色花苞照得像透明水彩一樣柔呢……好想把這抹嫩綠和花色畫進未來的筆記裡。',
    summer: '夏天的日光把大海染成閃亮亮的琉璃藍，連花瓣邊緣都鑲著一層金邊，真像畫冊裡的風景呀。',
    autumn: '秋天的夕陽把整片林道染成暖暖的琥珀與楓紅……看著今年的楓葉緩緩的飄落……心裡也覺得好溫柔呢。',
    winter: '冬天的晨光帶著淡淡的銀白與奶油暖色，窗前的小花在柔光裡安靜綻放，像雪地裡的一盞小燈呢。'
  }),
  'bear-04': Object.freeze({
    spring: '春風很輕……翻書時，窗外有花香飄進來。',
    summer: '夏天的海聲很亮……待在樹蔭下喝冰咖啡，剛剛好。',
    autumn: '秋風涼涼的……葉子落地很輕，適合安靜看書。',
    winter: '冬天的風冷……在屋裡喝一口熱咖啡，手心暖了。'
  }),
  'bear-05': Object.freeze({
    spring: '哇！春天開了超級多小花！我從矮矮的視角往上看，每朵花瓣都像在對我打招呼一樣！',
    summer: '哇！夏天的海浪超級閃亮！我要在沙灘上跳高高，接住每一陣吹過來的冰涼海風！',
    autumn: '哇！秋天的落葉飄下來超級像金色雨傘！我邊跑邊踩在上面沙沙響，超級好玩的！',
    winter: '哇！冬天呼氣的時候會冒出超級可愛的白煙！雖然風冷冷的，穿暖暖去廣場跑兩圈我也可以！'
  })
});

export const WINTER_SOLSTICE_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze([
    '原來一年又這樣過去了啊。明年島上會有什麼新東西呢……好我會在思考看看！',
    '好，那就說好了。冬至快樂，大家。'
  ]),
  'bear-02': Object.freeze([
    '冬至到了。慢慢來就好，先吃一顆湯圓，暖暖的。',
    '繞遠路是最快的捷徑。今年繞了好多路，最後還是回到這張長椅。'
  ]),
  'bear-03': Object.freeze([
    '今年的楓葉緩緩的飄落……湯圓是粉紅色的，像天邊那一小片晚霞。',
    '明年我要在路上種花，走到哪裡都有花看。'
  ]),
  'bear-04': Object.freeze([
    '……嗯，我聽見了。是海的聲音，還有大家的聲音。',
    '書中的故事還是要靠自己的努力去實踐。……明年，我也試試看。'
  ]),
  'bear-05': Object.freeze([
    '哇！湯圓！我也可以端一碗嗎？我也可以！',
    '明年我要繞更大的圈！超級大的那種！'
  ])
});

/**
 * Deterministically resolve the current season from game day (7 days per season, cycling spring -> summer -> autumn -> winter).
 * Invalid days (0, negative, non-integer, non-number) safely fall back to day 1 (spring).
 */
export function seasonForDay(day = 1) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const seasonIndex = Math.floor((safeDay - 1) / SEASON_LENGTH_DAYS) % SEASON_ORDER.length;
  const meta = SEASON_META[SEASON_ORDER[seasonIndex]];
  return {
    id: meta.id,
    label: meta.label,
    icon: meta.icon,
    description: meta.description,
    day: safeDay,
    dayOfSeason: ((safeDay - 1) % SEASON_LENGTH_DAYS) + 1
  };
}

/**
 * Pick a personality-matched seasonal dialogue line for a bear based on state.day (or options.day).
 */
export function pickSeasonLine(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const rawDay = options && Object.hasOwn(options, 'day') ? options.day : state?.day;
  const season = seasonForDay(rawDay);
  const line = SEASON_DIALOGUES[bearId]?.[season.id];
  return typeof line === 'string' && line.trim() ? line.trim() : null;
}

/**
 * Deterministically decide whether a bear occasionally adds a seasonal line during general chitchat.
 */
export function shouldIncludeSeasonLine(bearId, state = {}, options = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return false;
  if (options?.includeSeason === true) return true;
  if (options?.includeSeason === false) return false;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  return Math.abs(day + Math.floor(minutes / 180) + bearOffset) % 3 === 1;
}

/**
 * Pick a personality-matched winter solstice tangyuan line for a bear during winter (7-day season cycle).
 * Returns null outside winter or when bearId/data is invalid.
 */
export function pickWinterSolsticeLine(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const rawDay = options && Object.hasOwn(options, 'day') ? options.day : state?.day;
  const season = seasonForDay(rawDay);
  if (season.id !== 'winter') return null;

  const source = options && Object.hasOwn(options, 'winterSolsticeDialogues')
    ? options.winterSolsticeDialogues
    : WINTER_SOLSTICE_DIALOGUES;
  if (!source || typeof source !== 'object' || Array.isArray(source)) return null;
  const raw = Object.hasOwn(source, bearId) ? source[bearId] : null;
  const choices = normalizeLineChoices(raw);
  if (!choices.length) return null;

  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const idx = Math.abs(season.day + Math.floor(minutes / 180)) % choices.length;
  return choices[idx];
}

/**
 * Deterministically decide whether a bear adds a winter solstice line during general winter chitchat.
 * Always returns false outside winter.
 */
export function shouldIncludeWinterSolsticeLine(bearId, state = {}, options = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return false;
  const rawDay = options && Object.hasOwn(options, 'day') ? options.day : state?.day;
  const season = seasonForDay(rawDay);
  if (season.id !== 'winter') return false;
  if (options?.includeWinterSolstice === true) return true;
  if (options?.includeWinterSolstice === false) return false;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  return Math.abs(season.day + Math.floor(minutes / 180) + bearOffset) % 3 === 2;
}

export const YEAR_LENGTH_DAYS = SEASON_ORDER.length * SEASON_LENGTH_DAYS;

export const ISLAND_HOLIDAYS = Object.freeze([
  Object.freeze({
    id: 'cherry-blossom',
    title: '櫻花季',
    icon: '🌸',
    seasonLabel: '春 · 第 3–5 天',
    spanDays: 3,
    note: '為期三天的粉色花期，散步看花慢慢走就好。'
  }),
  Object.freeze({
    id: 'winter-solstice',
    title: '冬至',
    icon: '🥣',
    seasonLabel: '冬 · 第 4 天',
    spanDays: 1,
    note: '煮一碗暖呼呼湯圓，聽小熊分享年末心情。'
  }),
  Object.freeze({
    id: 'new-year',
    title: '跨年',
    icon: '🎆',
    seasonLabel: '冬末～春初',
    spanDays: 2,
    note: '歲末第 28 天至新年第 1 天，溫柔迎接下一年。'
  })
]);

const VALID_HOLIDAY_IDS = new Set(ISLAND_HOLIDAYS.map(h => h.id));

export const NEW_YEAR_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze([
    '新年要開始了呢……明年大家會有什麼新發現，好我會在思考看看！',
    '跨年這幾天島上特別熱鬧，平時低調走走也覺得很暖和。'
  ]),
  'bear-02': Object.freeze([
    '跨年啦，不用急著定什麼大目標，慢慢來就好，我們今年也一起散步吧。',
    '繞遠路是最快的捷徑！新的一年也要沿著海邊安安穩穩走下去。'
  ]),
  'bear-03': Object.freeze([
    '跨年的微光把海面照得亮亮的，像把春天的粉色先畫進夜色裡呢。',
    '新年第一朵花會在哪裡開呢？真想早點記進筆記本裡。'
  ]),
  'bear-04': Object.freeze([
    '……嗯，新年好。在新的一年裡，我也會照自己的節奏走下去。',
    '安靜聽著海聲過年，其實很舒服。'
  ]),
  'bear-05': Object.freeze([
    '哇！！新的一年超級大冒險要開始了！今年我也可以去每個角落！',
    '跨年快樂！！我要站在高處看第一道天亮！我也可以！'
  ])
});

export const CHERRY_BLOSSOM_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze([
    '櫻花悄悄開滿枝頭了……走在花影底下，心情也跟著亮起來了呢。',
    '花瓣飄到帽簷上的時候，總覺得春天真的來了。'
  ]),
  'bear-02': Object.freeze([
    '櫻花開的這幾天不用趕路，慢慢來就好，坐在長椅看花瓣飄落就很幸福。',
    '春天繞遠路走進花樹下，連空氣都是甜的。'
  ]),
  'bear-03': Object.freeze([
    '淡粉色的櫻花在春光裡像透明水彩一樣柔……這就是我想畫進筆記的季節呢！',
    '微風一吹，花影閃著淡淡的暖色光線，好治癒呀。'
  ]),
  'bear-04': Object.freeze([
    '……櫻花落在地上的樣子很安靜，散步走過時會捨不得踩太重。',
    '花季的時候，連窗外飄進來的風都有淡淡香氣。'
  ]),
  'bear-05': Object.freeze([
    '哇！花瓣飛得比我頭頂還高！櫻花季超級像在粉紅色的雲下面散步！',
    '我要接住一片剛飄下來的櫻花花瓣！我也可以！'
  ])
});

export function yearInfoForDay(day = 1) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const season = seasonForDay(safeDay);
  const year = Math.floor((safeDay - 1) / YEAR_LENGTH_DAYS) + 1;
  const dayOfYear = ((safeDay - 1) % YEAR_LENGTH_DAYS) + 1;
  return { day: safeDay, year, dayOfYear, season };
}

export function evaluateHolidayForDay(holidayOrId, day = 1) {
  const id = typeof holidayOrId === 'string' ? holidayOrId : holidayOrId?.id;
  const meta = ISLAND_HOLIDAYS.find(h => h.id === id);
  if (!meta) return null;
  const { dayOfYear } = yearInfoForDay(day);

  let isActive = false;
  let daysUntil = 0;

  if (meta.id === 'cherry-blossom') {
    // Spring days 3..5 -> dayOfYear 3..5
    if (dayOfYear >= 3 && dayOfYear <= 5) {
      isActive = true;
      daysUntil = 0;
    } else if (dayOfYear < 3) {
      daysUntil = 3 - dayOfYear;
    } else {
      daysUntil = YEAR_LENGTH_DAYS - dayOfYear + 3;
    }
  } else if (meta.id === 'winter-solstice') {
    // Winter day 4 -> dayOfYear 25 (7*3 + 4)
    if (dayOfYear === 25) {
      isActive = true;
      daysUntil = 0;
    } else if (dayOfYear < 25) {
      daysUntil = 25 - dayOfYear;
    } else {
      daysUntil = YEAR_LENGTH_DAYS - dayOfYear + 25;
    }
  } else if (meta.id === 'new-year') {
    // Year boundary: dayOfYear 28 (Year's Eve) and dayOfYear 1 (New Year's Day)
    if (dayOfYear === YEAR_LENGTH_DAYS || dayOfYear === 1) {
      isActive = true;
      daysUntil = 0;
    } else {
      daysUntil = YEAR_LENGTH_DAYS - dayOfYear;
    }
  }

  return {
    ...meta,
    isActive,
    daysUntil,
    statusLabel: isActive ? '🎉 進行中' : `剩 ${daysUntil} 天`
  };
}

export function getHolidayCalendarStatus(day = 1) {
  const info = yearInfoForDay(day);
  const evaluated = ISLAND_HOLIDAYS.map(h => evaluateHolidayForDay(h.id, info.day));
  const sorted = [...evaluated].sort((a, b) => (a.daysUntil - b.daysUntil) || (a.id > b.id ? 1 : -1));
  const activeHoliday = evaluated.find(e => e.isActive) ?? null;
  const nextHoliday = sorted.find(e => !e.isActive) ?? sorted[0] ?? null;

  let summaryLine = '';
  if (activeHoliday && nextHoliday) {
    summaryLine = `${activeHoliday.icon} ${activeHoliday.title}進行中 · 下個 ${nextHoliday.icon} 剩 ${nextHoliday.daysUntil} 天`;
  } else if (activeHoliday) {
    summaryLine = `${activeHoliday.icon} ${activeHoliday.title}進行中`;
  } else if (nextHoliday) {
    summaryLine = `${nextHoliday.icon} 下個節日：${nextHoliday.title}（剩 ${nextHoliday.daysUntil} 天）`;
  }

  return {
    year: info.year,
    day: info.day,
    dayOfYear: info.dayOfYear,
    activeHoliday,
    nextHoliday,
    entries: sorted,
    summaryLine
  };
}

export function pickHolidayLine(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const rawDay = options && Object.hasOwn(options, 'day') ? options.day : state?.day;
  const cal = getHolidayCalendarStatus(rawDay);
  const activeId = typeof options?.holidayId === 'string' ? options.holidayId : cal.activeHoliday?.id;
  if (!activeId || !VALID_HOLIDAY_IDS.has(activeId)) return null;

  if (activeId === 'winter-solstice') {
    // Reuse existing #131 winter solstice tangyuan dialogues directly
    return pickWinterSolsticeLine(bearId, state, options);
  }
  const pool = activeId === 'new-year' ? NEW_YEAR_DIALOGUES : CHERRY_BLOSSOM_DIALOGUES;
  const choices = normalizeLineChoices(Object.hasOwn(pool, bearId) ? pool[bearId] : null);
  if (!choices.length) return null;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const idx = Math.abs(cal.day + Math.floor(minutes / 180)) % choices.length;
  return choices[idx];
}

export function shouldIncludeHolidayLine(bearId, state = {}, options = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return false;
  const rawDay = options && Object.hasOwn(options, 'day') ? options.day : state?.day;
  const cal = getHolidayCalendarStatus(rawDay);
  if (!cal.activeHoliday) return false;
  // Winter solstice continues to be handled by shouldIncludeWinterSolsticeLine to avoid duplicate lines
  if (cal.activeHoliday.id === 'winter-solstice') return false;
  if (options?.includeHoliday === true) return true;
  if (options?.includeHoliday === false) return false;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  return Math.abs(cal.day + Math.floor(minutes / 180) + bearOffset) % 2 === 1;
}

export function sanitizeHolidayNotified(raw, day = 1) {
  const { year: currentYear } = yearInfoForDay(day);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { year: currentYear, ids: [] };
  }
  const storedYear = Number.isInteger(raw.year) && raw.year >= 1 ? raw.year : 0;
  if (storedYear !== currentYear) {
    return { year: currentYear, ids: [] };
  }
  const rawIds = Array.isArray(raw.ids) ? raw.ids : [];
  const ids = [...new Set(rawIds.filter(id => typeof id === 'string' && VALID_HOLIDAY_IDS.has(id)))].slice(0, ISLAND_HOLIDAYS.length);
  return { year: currentYear, ids };
}

export function consumeHolidayBannerNotice(state, day = state?.day) {
  const info = yearInfoForDay(day);
  const cal = getHolidayCalendarStatus(info.day);
  const safe = sanitizeHolidayNotified(state?.holidayNotified, info.day);
  if (state && typeof state === 'object' && !Array.isArray(state)) {
    state.holidayNotified = safe;
  }
  const holiday = cal.activeHoliday;
  if (!holiday || safe.ids.includes(holiday.id)) {
    return { shouldNotify: false, holiday, message: '' };
  }
  safe.ids.push(holiday.id);
  const label = holiday.id === 'new-year'
    ? (info.dayOfYear === 1 ? '新年元旦' : '跨年除夕')
    : holiday.title;
  return {
    shouldNotify: true,
    holiday,
    message: `${holiday.icon} 今日是「${label}」· ${holiday.note}`
  };
}

export const POLICY_DIALOGUES = {};

const VALID_POLICY_IDS = new Set(['park', 'library', 'transit', 'festival', 'cafe', 'eco']);
const DEFAULT_MAYOR_NAMES = {
  'bear-01': '小濤',
  'bear-02': '胖胖',
  'bear-03': '紅毛熊美美',
  'bear-04': '哈瑞寶小熊',
  'bear-05': 'zion'
};

function cleanPolicyLines(raw) {
  if (typeof raw === 'string') return raw.trim() ? [raw.trim()] : [];
  if (!Array.isArray(raw)) return [];
  return raw.filter(item => typeof item === 'string' && item.trim()).map(item => item.trim());
}

function syncPolicyDialogues(campaign) {
  for (const k of Object.keys(POLICY_DIALOGUES)) delete POLICY_DIALOGUES[k];
  const byPolicy = campaign?.policyFeedback?.byPolicy;
  if (!byPolicy || typeof byPolicy !== 'object') return;
  for (const [pid, byBear] of Object.entries(byPolicy)) {
    if (!VALID_POLICY_IDS.has(pid) || !byBear || typeof byBear !== 'object') continue;
    const cleaned = {};
    for (const [bearId, raw] of Object.entries(byBear)) {
      if (!VALID_BEAR_IDS.has(bearId)) continue;
      const lines = cleanPolicyLines(raw);
      if (lines.length) cleaned[bearId] = lines;
    }
    if (Object.keys(cleaned).length) POLICY_DIALOGUES[pid] = cleaned;
  }
}

export function pickPolicyFeedbackLine(bearId, state, campaignOverride) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const election = state?.election;
  const mayorId = election?.mayorId;
  if (!election || typeof mayorId !== 'string' || !VALID_BEAR_IDS.has(mayorId)) return null;

  const campaign = campaignOverride !== undefined ? campaignOverride : getCampaignData();
  if (!campaign || typeof campaign !== 'object') return null;
  const feedback = campaign.policyFeedback;
  if (!feedback || typeof feedback !== 'object') return null;

  const candidate = Array.isArray(campaign.candidates)
    ? campaign.candidates.find(c => c && c.id === mayorId)
    : null;

  let policies = [];
  if (Array.isArray(election.mayorPolicies)) {
    policies = [...new Set(election.mayorPolicies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))];
  } else if (Array.isArray(candidate?.policies)) {
    policies = [...new Set(candidate.policies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))];
  }
  if (!policies.length) return null;

  const pool = [];
  const byMayor = feedback.byMayor && typeof feedback.byMayor === 'object' && Object.hasOwn(feedback.byMayor, mayorId)
    ? feedback.byMayor[mayorId]
    : null;
  if (byMayor && typeof byMayor === 'object' && Object.hasOwn(byMayor, bearId)) {
    pool.push(...cleanPolicyLines(byMayor[bearId]));
  }

  const byPolicy = feedback.byPolicy && typeof feedback.byPolicy === 'object' ? feedback.byPolicy : null;
  if (byPolicy) {
    for (const pid of policies) {
      if (!Object.hasOwn(byPolicy, pid)) continue;
      const perBear = byPolicy[pid];
      if (perBear && typeof perBear === 'object' && Object.hasOwn(perBear, bearId)) {
        pool.push(...cleanPolicyLines(perBear[bearId]));
      }
    }
  }

  const uniquePool = [...new Set(pool)];
  if (!uniquePool.length) return null;

  const mayorName = (typeof election.mayorName === 'string' && election.mayorName.trim())
    ? election.mayorName.trim()
    : (typeof candidate?.name === 'string' && candidate.name.trim()
      ? candidate.name.trim()
      : (DEFAULT_MAYOR_NAMES[mayorId] ?? '島長'));

  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  const idx = Math.abs(day + Math.floor(minutes / 180) + bearOffset) % uniquePool.length;
  return uniquePool[idx].replace(/\{mayor\}/g, mayorName);
}

/**
 * Pick a candidate's policy canvass line for the given election day (1-3).
 * Returns null when candidateId, electionDay, or campaign data is invalid/missing.
 */
export function canvassLineFor(candidateId, electionDay, campaignOverride) {
  if (typeof candidateId !== 'string' || !VALID_BEAR_IDS.has(candidateId)) return null;
  if (!Number.isInteger(electionDay) || electionDay < 1) return null;

  const campaign = campaignOverride !== undefined ? campaignOverride : getCampaignData();
  if (!campaign || typeof campaign !== 'object') return null;
  const totalDays = Number.isInteger(campaign.totalDays) && campaign.totalDays >= 1 ? campaign.totalDays : 3;
  if (electionDay > totalDays) return null;

  const candidate = Array.isArray(campaign.candidates)
    ? campaign.candidates.find(c => c && c.id === candidateId)
    : null;
  if (!candidate || typeof candidate !== 'object') return null;

  const policies = Array.isArray(candidate.policies)
    ? candidate.policies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p))
    : [];
  if (!policies.length) return null;

  const canvassLines = candidate.canvassLines;
  if (!canvassLines || typeof canvassLines !== 'object' || Array.isArray(canvassLines)) return null;

  const policyId = policies[(electionDay - 1) % policies.length];
  if (!Object.hasOwn(canvassLines, policyId)) return null;
  const line = canvassLines[policyId];
  return typeof line === 'string' && line.trim() ? line.trim() : null;
}

export const LIBRARY_EXCERPTS = [
  '「最早的木造碼頭只停靠一艘小木船，島長胖胖總是在清晨替船夫留一塊剛出爐的可頌。」',
  '「東北角海岬燈塔曾靠一盞油燈照亮海霧，如今每晚仍有溫暖光束沿著海岸輕輕掃過。」',
  '「雨季過後的西南公園，紅土跑道邊常自己冒出一整排鵝黃與淺粉色的野花。」',
  '「只要聽見海鹽與洋甘菊的香氣從商店街飄來，就知道今天也是小熊島平安晴朗的一天。」'
];

export const DAILY_ISLAND_EVENTS = [
  {
    id: 'lost-item',
    title: '公園失物小插曲',
    hostId: 'bear-03',
    room: 'park',
    point: [443, 250],
    itemName: '🎀 遺失的淺粉髮帶',
    actionLabel: '幫美美拾起髮帶',
    itemText: '淺粉色的小花布髮帶正落在操場南側草皮上，看起來是紅毛熊美美剛才不小心掉的！',
    residentCue: '對了……我剛才在環島運動公園看花色和夕陽時，好像不小心把淺粉髮帶掉在草地上了……',
    hint: '紅毛熊美美似乎在「環島運動公園」遺落了淺粉髮帶，路過時可以順手幫忙拾起喔。'
  },
  {
    id: 'plaza-tea',
    title: '廣場暖心午茶小聚',
    hostId: 'bear-02',
    room: 'island',
    itemName: '🍵 廣場暖心午茶',
    residentCue: '中央廣場噴泉旁今天擺了茶桶與小餅乾……不趕時間的話，待會兒慢慢走過去拿一份點心吧。',
    hint: '中央廣場「許願噴泉」旁今天正舉辦限時暖心午茶，靠過去就能免費品嚐小聚點心！'
  },
  {
    id: 'tidal-conch',
    title: '沙灘閃耀珍珠貝',
    hostId: 'bear-01',
    room: 'beach',
    point: [430, 190],
    itemName: '🦪 閃耀潮汐珍珠貝',
    actionLabel: '拾起閃耀珍珠貝',
    itemText: '退潮後的細沙裡躺著一顆映著虹彩的海水珍珠貝，旁邊還有岸邊小店留下的謝禮氣泡飲！',
    residentCue: '對了，剛才退潮時看見貝殼沙灘好像多露出一顆特別亮的珍珠貝……沒什麼人注意，你有空可以去看看。',
    hint: '今天退潮後的「貝殼沙灘」出現了一顆閃耀珍珠貝，散步經過時別忘了去瞧瞧。'
  },
  {
    id: 'stroll-invite',
    title: '小熊的悠閒散步邀約',
    hostId: 'bear-04',
    room: 'chat',
    residentCue: '如果不趕時間……可以陪我在島上安靜走一會兒嗎？',
    hint: '今天「哈瑞寶小熊」（或小濤）正期待邀請你一起輕鬆散步聊天，遇到牠時不妨答應同行吧！'
  }
];

export function dailyEventForDay(day = 1, state = null) {
  const d = Math.max(1, Number.isInteger(day) ? day : 1);
  const template = DAILY_ISLAND_EVENTS[(d - 1) % DAILY_ISLAND_EVENTS.length];
  const hostId = template.id === 'stroll-invite' && state?.player === 'bear-04'
    ? 'bear-01'
    : template.hostId;
  return {
    ...template,
    hostId,
    day: d,
    resolved: (state?.dailyEventDay ?? 0) === d
  };
}

export function pickLocationLine(bearId, roomId, state, locationDialoguesOverride) {
  if (!VALID_BEAR_IDS.has(bearId) || typeof roomId !== 'string' || !roomId) return null;
  const data = locationDialoguesOverride !== undefined ? locationDialoguesOverride : getResidentLocationDialogues();
  if (!data || typeof data !== 'object') return null;

  let raw = null;
  const bearsMap = data.bears && typeof data.bears === 'object' ? data.bears : null;
  if (bearsMap && Object.hasOwn(bearsMap, bearId)) {
    const byRoom = bearsMap[bearId];
    if (byRoom && typeof byRoom === 'object' && Object.hasOwn(byRoom, roomId)) {
      raw = byRoom[roomId];
    }
  }
  if (!raw) {
    const roomsMap = data.rooms && typeof data.rooms === 'object' ? data.rooms : null;
    if (roomsMap && Object.hasOwn(roomsMap, roomId)) {
      const byBear = roomsMap[roomId];
      if (byBear && typeof byBear === 'object' && Object.hasOwn(byBear, bearId)) {
        raw = byBear[bearId];
      }
    }
  }
  if (!raw) return null;

  const choices = normalizeLineChoices(raw);
  if (!choices.length) return null;

  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const idx = Math.abs(day + Math.floor(minutes / 180)) % choices.length;
  return choices[idx];
}

export function residentDialogue(resident, state, options = {}) {
  const id = resident?.id;
  const playerId = state?.player;
  const minutes = state?.minutes ?? 495;
  const period = minutes >= 330 && minutes < 600 ? 'morning'
    : minutes >= 600 && minutes < 1020 ? 'day'
    : minutes >= 1020 && minutes < 1180 ? 'sunset'
    : 'night';

  const lines = [];
  const ongoingDay = state?.ongoingElectionDay ?? 0;
  const isInaugDay = isMayorInaugurationDay(state) && ongoingDay < 1;
  const mayorId = currentMayorId(state);
  if (id === mayorId) {
    const badges = state.badges ?? 0;
    const fishes = countCaughtFish(state.fishCaught);
    if (state.election) {
      lines.push(
        '歡迎來到市長辦公室！我是第 ' + state.election.term + ' 屆小熊島長 ' + resident.name
        + '（得票率 ' + state.election.winnerRate + '%），有什麼島上的新鮮事想和我聊聊嗎？'
      );
    } else {
      lines.push('歡迎來到市長辦公室。我是第一屆小熊島市長胖胖，島上的事穩穩走著就好，有什麼新鮮事想和我聊聊嗎？');
    }
    if (isInaugDay) {
      const inaugPolicyTitles = activePolicyEffectSummaries(state, options?.campaign).map(s => s.title).join('、') || '島嶼建設政見';
      const inaugLine = pickInaugurationMayorLine(id, {
        term: state.election.term,
        mayorName: state.election.mayorName || resident.name,
        policyTitles: inaugPolicyTitles
      }, { campaign: options?.campaign });
      if (inaugLine) lines.push(inaugLine);
    }
    if (state.wishDay === (state.day ?? 1) && state.wishText) {
      lines.push('聽說你今天在中央廣場許願噴泉求到了「' + state.wishText.split(' — ')[0] + '」，一定會有好運氣的！');
    } else if (state.bestTrackRun || fishes >= 2 || badges >= 2) {
      lines.push('身為島長，我都有看到你的活躍喔！累積 ' + badges + ' 枚島嶼徽章、釣獲 ' + fishes + ' 種海域魚種，真是小熊島的模範生～');
    } else {
      lines.push('偷偷告訴你，旁邊窗邊的「市長桌」可以調整島上的時間流速，想慢慢散步或看夕陽都可以喔。');
    }
  }
  if (ongoingDay === 1) {
    lines.push('選戰第 1 天開始了！好多居民都在公園討論接下來要投給哪位島長候選人呢。');
  } else if (ongoingDay === 2) {
    lines.push('今天大家都還在聊幾位候選人的政見差異，咖啡廳與廣場都好熱鬧呀。');
  } else if (ongoingDay >= 3) {
    lines.push('明天就要正式投票了，你決定好要把神聖的一票交給哪一位小熊候選人了嗎？');
  }
  const canvassLine = ongoingDay >= 1
    ? canvassLineFor(id, ongoingDay, options?.campaign)
    : null;
  if (canvassLine) lines.push(canvassLine);
  const morningDreamLine = pickMorningDreamLine(id, state, {
    ...(options && Object.hasOwn(options, 'morningDreams') ? { morningDreams: options.morningDreams } : {}),
    ...(options && Object.hasOwn(options, 'ignoreTalked') ? { ignoreTalked: options.ignoreTalked } : {})
  });
  if (morningDreamLine) lines.push(morningDreamLine);
  const policyFeedback = pickPolicyFeedbackLine(id, state, options?.campaign);
  if (policyFeedback) lines.push(policyFeedback);
  if (isInaugDay && id !== mayorId) {
    const inaugPolicyTitles = activePolicyEffectSummaries(state, options?.campaign).map(s => s.title).join('、') || '島嶼建設政見';
    const congratLine = pickInaugurationCongratLine(id, {
      term: state.election.term,
      mayorName: state.election.mayorName || DEFAULT_MAYOR_NAMES[mayorId] || '新市長',
      policyTitles: inaugPolicyTitles
    }, { campaign: options?.campaign });
    if (congratLine) lines.push(congratLine);
  }
  const todayEv = dailyEventForDay(state.day ?? 1, state);
  if (todayEv && !todayEv.resolved && todayEv.hostId === id && todayEv.residentCue) {
    lines.push(todayEv.residentCue);
  }
  const baseDialogue = Array.isArray(resident?.dialogue)
    ? resident.dialogue.find(line => typeof line === 'string' && line.trim())
    : null;
  const greeting = pairGreetings[id]?.[playerId] ?? baseDialogue ?? '……今天也在島上散步嗎？';
  lines.push(greeting);

  if (shouldUseNicknameInDialogue(id, state, options)) {
    const nicknameLine = pickNicknameLine(id, state, options);
    if (nicknameLine) lines.push(nicknameLine);
  }

  const act = residentActivityFor(id, state, options?.schedules);
  if (act?.dialogue && act.source !== 'mayor') lines.push(act.dialogue);

  const hasExplicitRoom = Boolean(options && Object.hasOwn(options, 'room') && options.room !== undefined);
  const roomId = hasExplicitRoom ? options.room : (act?.room ?? residentLocationFor(id, state, options?.schedules));
  const locationLine = pickLocationLine(id, roomId, state, options?.locationDialogues);
  if (locationLine) lines.push(locationLine);
  const hostLine = pickHomeHostLine(id, roomId, state);
  if (hostLine && !lines.includes(hostLine)) lines.push(hostLine);

  const weatherLine = pickWeatherLine(id, state, period);
  if (weatherLine) lines.push(weatherLine);

  const weatherMoodLine = pickWeatherMoodLine(id, state, options?.weatherMoods);
  if (weatherMoodLine) lines.push(weatherMoodLine);

  const stargazeLine = pickStargazeLine(id, state, {
    room: roomId,
    schedules: options?.schedules,
    ...(options && Object.hasOwn(options, 'stargazeDialogues') ? { stargazeDialogues: options.stargazeDialogues } : {})
  });
  if (stargazeLine) lines.push(stargazeLine);

  if (shouldIncludeCatchphrase(id, state, options)) {
    const catchphrase = pickCatchphraseLine(resident, state, options);
    if (catchphrase) lines.push(catchphrase);
  }

  const shopSpecialLine = pickShopSpecialLine(id, state, {
    room: roomId,
    ...(options && Object.hasOwn(options, 'shopId') ? { shopId: options.shopId } : {}),
    ...(options && Object.hasOwn(options, 'includeShopSpecial') ? { includeShopSpecial: options.includeShopSpecial } : {}),
    ...(options && Object.hasOwn(options, 'shopSpecials') ? { specials: options.shopSpecials } : {})
  });
  if (shopSpecialLine) lines.push(shopSpecialLine);

  const outfitCommentLine = pickOutfitCommentLine(id, state, options);
  if (outfitCommentLine) lines.push(outfitCommentLine);

  const isSpecialContext = ongoingDay >= 1
    || Boolean(morningDreamLine)
    || Boolean(stargazeLine)
    || Boolean(shopSpecialLine)
    || Boolean(outfitCommentLine)
    || Boolean(todayEv && !todayEv.resolved && todayEv.hostId === id && todayEv.residentCue);
  if (options?.includeSeason === true || (!isSpecialContext && shouldIncludeSeasonLine(id, state, options))) {
    const seasonLine = pickSeasonLine(id, state, options);
    if (seasonLine) lines.push(seasonLine);
  }
  if (options?.includeWinterSolstice === true || (!isSpecialContext && shouldIncludeWinterSolsticeLine(id, state, options))) {
    const winterSolsticeLine = pickWinterSolsticeLine(id, state, options);
    if (winterSolsticeLine) lines.push(winterSolsticeLine);
  }
  if (options?.includeHoliday === true || (!isSpecialContext && shouldIncludeHolidayLine(id, state, options))) {
    const holidayLine = pickHolidayLine(id, state, options);
    if (holidayLine && !lines.includes(holidayLine)) lines.push(holidayLine);
  }
  if (options?.includeIslandDecor === true || (!isSpecialContext && shouldIncludeIslandDecorLine(id, state, options))) {
    const decorLine = pickIslandDecorLine(id, state, options);
    if (decorLine) lines.push(decorLine);
  }
  if (options?.includeHarborVisitor === true || (!isSpecialContext && shouldIncludeHarborVisitorLine(id, state, options))) {
    const visitorLine = pickHarborVisitorResidentLine(id, state, options);
    if (visitorLine) lines.push(visitorLine);
  }
  if (options?.includeDailySurprise === true || (!isSpecialContext && shouldIncludeDailySurpriseLine(id, state, options))) {
    const surpriseLine = pickDailySurpriseResidentLine(id, state, options);
    if (surpriseLine) lines.push(surpriseLine);
  }
  if (options?.includeHallGallery === true || (!isSpecialContext && shouldIncludeHallGalleryLine(id, state, options))) {
    const galleryLine = pickHallGalleryLine(id, state, options);
    if (galleryLine) lines.push(galleryLine);
  }
  if (options?.includePlayerHabit === true || (!isSpecialContext && shouldIncludePlayerHabitLine(id, state, options))) {
    const habitLine = pickPlayerHabitLine(id, state, options);
    if (habitLine) lines.push(habitLine);
  }

  const wish = dailyWishForBear(id, state.day ?? 1);
  if (wish && !(state.giftedToday ?? []).includes(id)) {
    lines.push('對了，今天突然好想吃 ' + wish.shopName + ' 的 ' + wish.icon + ' ' + wish.name + ' 呢～');
  } else if (((state.marathonCount ?? 0) > 0 || state.bestRun) && (state.day + (id?.charCodeAt(id.length - 1) || 0)) % 3 === 0) {
    const countPart = (state.marathonCount ?? 0) > 0 ? '已經完成 ' + state.marathonCount + ' 圈環島散步挑戰' : '完成一圈環島散步';
    const bestPart = state.bestRun ? '（最快 ' + state.bestRun.toFixed(1) + ' 秒）' : '';
    lines.push('聽說你' + countPart + bestPart + '了！沿途吹海風看風景是不是很療癒呀？');
  } else if ((state.treasures?.length ?? 0) >= 3 && (minutes % 2 < 1)) {
    lines.push('你的手札已經收集了 ' + state.treasures.length + ' 種島上小物了呢，每一樣都好有紀念價值！');
  } else {
    lines.push(timeLines[period]);
  }
  return lines;
}

export const SHOP_TREATS = [
  { id: 'sea-latte', shop: 'cafe', shopName: '海濱咖啡廳', icon: '☕', name: '海鹽焦糖拿鐵', image: 'assets/items/treats/sea-latte.webp', text: '帶著微鹹海風與焦糖香氣的溫熱拿鐵，奶泡上拉了一隻小熊圖案。' },
  { id: 'chamomile-tea', shop: 'cafe', shopName: '海濱咖啡廳', icon: '🍵', name: '蜂蜜洋甘菊茶', text: '散發淡淡花香的琥珀色熱茶，喝一口整個肩膀都放鬆下來。' },
  { id: 'cinnamon-roll', shop: 'bakery', shopName: '晨光麵包店', icon: '🥐', name: '熱呼呼肉桂捲', image: 'assets/items/treats/cinnamon-roll.webp', text: '剛從磚窯出爐、淋上溫柔糖霜的軟綿肉桂捲，香氣飄滿整條街。' },
  { id: 'strawberry-toast', shop: 'bakery', shopName: '晨光麵包店', icon: '🍓', name: '草莓果醬厚片', text: '烤得金黃酥脆的厚片吐司，厚厚抹上島上自製草莓果醬。' },
  { id: 'shell-soda', shop: 'grocer', shopName: '潮風雜貨店', icon: '🫧', name: '貝殼彈珠汽水', text: '透著淺海藍光澤的清爽氣泡飲，搖一搖彈珠會叮咚作響。' },
  { id: 'lemon-drop', shop: 'grocer', shopName: '潮風雜貨店', icon: '🍋', name: '蜂蜜檸檬水果糖', text: '裝在迷你玻璃罐裡的酸甜手工糖，最適合散步時含一顆。' }
];

export const BEAR_KEEPSAKES = {
  'bear-01': { id: 'keep-01', icon: '🧶', name: '小濤的手織草莓杯墊', from: '小濤', text: '小濤親手鉤織的紅綠草莓造型杯墊，摸起來暖呼呼的！' },
  'bear-02': { id: 'keep-02', icon: '🍃', name: '胖胖的焙茶香包', from: '胖胖', text: '裝著淡淡焙茶與海風草木香的小布袋，讓人聞了就想安心打盹。' },
  'bear-03': { id: 'keep-03', icon: '🌸', name: '美美的壓花玻璃書籤', from: '紅毛熊美美', text: '封存著溫室小粉花與蕨葉的透明書籤，對著陽光會閃閃發亮。' },
  'bear-04': { id: 'keep-04', icon: '🕯️', name: '哈瑞寶的雪松香氛蠟燭', from: '哈瑞寶小熊', text: '帶著舊書頁與溫暖雪松木香氣的迷你蠟燭，點亮夜晚書房剛剛好。' },
  'bear-05': { id: 'keep-05', icon: '🍓', name: 'zion 的野莓小鈕扣', from: 'zion', text: '跟小小 zion 一樣迷你可愛的深莓紅毛絨鈕扣，別在背包上剛剛好！' }
};

export const EMOTES = [
  { id: 'wave', icon: '👋', label: '揮手' },
  { id: 'heart', icon: '❤️', label: '愛心' },
  { id: 'music', icon: '🎵', label: '哼歌' },
  { id: 'sleepy', icon: '💤', label: '想睡' },
  { id: 'sparkle', icon: '✨', label: '開心' }
];

export const POSTCARD_STAMPS = [
  { id: 'none', label: '原味留白', stamp: '' },
  { id: 'sunny', label: '☀ 今日晴朗', stamp: '☀ 今日的天氣也一樣溫柔晴朗' },
  { id: 'breeze', label: '🌊 聽見海浪', stamp: '🌊 吹著海風，把時間慢慢走一遍' },
  { id: 'tea', label: '☕ 午茶時光', stamp: '☕ 點一份熱呼呼點心，歇一下吧' },
  { id: 'friends', label: '♥ 好友同行', stamp: '♥ 能並肩坐著看海，就是最棒的事' },
  { id: 'cozy', label: '💤 暖被好夢', stamp: '💤 把忙碌留在門外，安穩睡一覺' }
];

export const ISLAND_LETTERS = [
  {
    id: 'mail-welcome',
    sender: '小濤 · 島民歡迎信',
    unlock: () => true,
    gift: 'lemon-drop',
    pages: [
      '歡迎來到小熊島！看到你沿著廣場散步的樣子，大家都很開心。',
      '如果想找我們玩，別忘了走去海岸邊的三間小店領取今日招待點心，或按空白鍵邀請我們並肩坐下！',
      '信封裡附上一顆蜂蜜檸檬糖——你可以自己品嚐，或拿去送給想交朋友的小熊喔。'
    ]
  },
  {
    id: 'mail-day2-pangpang',
    sender: '胖胖的麵包袋筆記',
    unlock: st => (st.day ?? 1) >= 2 || (st.friendship?.['bear-02'] ?? 0) >= 1,
    gift: 'cinnamon-roll',
    pages: [
      '早安呀！今天一早海風吹過來時，晨光麵包店的磚窯剛剛好開爐了。',
      '我和老闆多要了一顆剛出爐的肉桂捲放進你的信箱裡，趁熱喝口茶配上剛剛好喔！'
    ]
  },
  {
    id: 'mail-meimei-garden',
    sender: '紅毛熊美美的壓花信',
    unlock: st => (st.day ?? 1) >= 3 || (st.friendship?.['bear-03'] ?? 0) >= 1 || (st.treasures?.length ?? 0) >= 3,
    gift: 'chamomile-tea',
    pages: [
      '昨天的陽光讓花葉木屋的小雛菊全開了！我夾了一片小花瓣進這封信裡，不知道你有沒有聞到淡淡花香？',
      '泡了一壺洋甘菊熱茶分你一點，傍晚記得再去沙灘長椅看看日落喔 ✿'
    ]
  },
  {
    id: 'mail-haribo-night',
    sender: '哈瑞寶小熊的書籤紙條',
    unlock: st => (st.day ?? 1) >= 4 || (st.friendship?.['bear-04'] ?? 0) >= 1,
    gift: 'sea-latte',
    pages: [
      '你好……夜深時點亮書房的鑄鐵壁爐、邊聽雨水敲打窗櫺邊看書，是我一天裡最安心的時刻。',
      '如果你也喜歡平靜的夜晚，隨時歡迎推開書香木屋的門，我留了一杯海鹽焦糖拿鐵給你。'
    ]
  },
  {
    id: 'mail-lighthouse-run',
    sender: '海角燈塔巡守便箋',
    unlock: st => Boolean(st.bestRun) || (st.day ?? 1) >= 5,
    gift: 'shell-soda',
    pages: [
      '站在東北海角燈塔頂端的時候，整座小熊島的海灣和屋頂都收在眼底！',
      '悄悄告訴你，燈室裡的菲涅爾透鏡不只在夜裡發光，還能看見明天的天氣預報並鳴響霧笛呢。'
    ]
  }
];

export function nextMailboxLetter(state) {
  const read = new Set(state?.lettersRead ?? []);
  const story = ISLAND_LETTERS.find(mail => !read.has(mail.id) && mail.unlock(state));
  if (story) return story;
  const events = Array.isArray(state?.eventLetters) ? state.eventLetters : [];
  return events.find(mail => mail && typeof mail.id === 'string' && !mail.read && !read.has(mail.id)) ?? null;
}

export const TOMORROW_WEATHER_META = Object.freeze({
  sunny: Object.freeze({ id: 'sunny', label: '晴天', icon: '☀️' }),
  cloudy: Object.freeze({ id: 'cloudy', label: '陰天', icon: '☁️' }),
  rain: Object.freeze({ id: 'rain', label: '雨天', icon: '🌧️' })
});

const FORECAST_BEAR_ORDER = Object.freeze(['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']);

export const TOMORROW_WEATHER_REMINDERS = Object.freeze({
  'bear-01': Object.freeze({
    duty: Object.freeze({
      sunny: Object.freeze([
        '明天聽說會是大晴天……雖然我平常比較低調，但還是偷偷期待去沙灘看看退潮後有沒有新貝殼。好，我會再思考看看明天先去哪裡走走！'
      ]),
      cloudy: Object.freeze([
        '剛才看海面雲層厚厚的，明天大概會是陰天喔。涼涼的風散步起來其實滿舒服的，沒什麼好慌張，慢慢逛就好。'
      ]),
      rain: Object.freeze([
        '唔，觀測到明天可能會下雨呢……雖然我心裡有點小緊張怕衣服淋濕，但待在麵包店或咖啡廳聽雨聲也不錯，記得帶把傘吧。'
      ])
    }),
    mayor: Object.freeze({
      sunny: Object.freeze([
        '身為島長稍微看了海象，明天會是大晴天……雖然我平常不愛張揚，但大家明天可以放心出門曬太陽、逛逛商店街喔。'
      ]),
      cloudy: Object.freeze([
        '以島長身分替大家留意了雲層，明天預計會是陰天。不用慌張，溫和的微風很適合安排整天的島上散步。'
      ]),
      rain: Object.freeze([
        '提醒各位島民，明天可能會下雨喔……身為島長要先跟大家說一聲，明天記得帶傘、經過碼頭轉角時慢一點喔。'
      ])
    })
  }),
  'bear-02': Object.freeze({
    duty: Object.freeze({
      sunny: Object.freeze([
        '明天會放晴喔，陽光暖暖的……不用趕行程，慢慢來就好，去廣場長椅曬曬太陽也很棒呢。'
      ]),
      cloudy: Object.freeze([
        '看雲朵移動的步調，明天應該會是柔和的陰天呀。不曬也不冷，正好適合沿著山邊或海灣慢慢繞遠路散步。'
      ]),
      rain: Object.freeze([
        '明天可能會下雨喔……不急不趕，下雨天就把步調再放慢一點，去咖啡廳喝杯熱茶或在家裡歇著，慢慢來就好。'
      ])
    }),
    mayor: Object.freeze({
      sunny: Object.freeze([
        '島上的事穩穩走著就好——明天預計是晴朗的好天氣，各位島民明天可以不急不趕地出門散散心。'
      ]),
      cloudy: Object.freeze([
        '身為島長替大家看了一下天色，明天會是安穩的陰天。慢慢來就好，明天的海風會很溫柔的。'
      ]),
      rain: Object.freeze([
        '各位島民晚安，明天可能會下雨喔。身為島長提醒大家明早出門放慢腳步、記得撐傘，也別忘了在長椅歇腳喝杯熱茶。'
      ])
    })
  }),
  'bear-03': Object.freeze({
    duty: Object.freeze({
      sunny: Object.freeze([
        '看夕陽的蜜桃金色就知道，明天一定會是閃閃發亮的大晴天！記得去操場花圃看看被陽光曬暖的小花，像水彩畫一樣美呢。'
      ]),
      cloudy: Object.freeze([
        '天邊的雲彩染成了柔和的灰紫與乳白色，明天大概會是多雲的陰天喔。這種溫潤的光線最適合細細畫進醫學院植物筆記裡了。'
      ]),
      rain: Object.freeze([
        '明天可能會下雨喔……細雨落在小雛菊花瓣上一定很浪漫，不過出門別忘了帶傘，照護好身子才像未來的醫生呢。'
      ])
    }),
    mayor: Object.freeze({
      sunny: Object.freeze([
        '身為島長向大家預報：明天的島嶼會被金箔般的晴天陽光包圍喔！明早記得去廣場和花圃感受這份閃亮亮的好天氣。'
      ]),
      cloudy: Object.freeze([
        '身為島長觀察了晚霞色調，明天會是柔柔的陰天。淡雅的銀灰雲光就像水彩底色一樣，很適合大家優雅地散步呢。'
      ]),
      rain: Object.freeze([
        '島長溫暖叮嚀：明天可能會下雨喔。請大家明天出門記得帶傘、小心別著涼了，照顧好自己才是最重要的醫者之道呢。'
      ])
    })
  }),
  'bear-04': Object.freeze({
    duty: Object.freeze({
      sunny: Object.freeze([
        '……明天是晴天。海面會很亮……想出門吹風的話，記得早點出發。'
      ]),
      cloudy: Object.freeze([
        '……嗯，看海霧的樣子，明天會是陰天。不刺眼的微光……適合帶本書坐在咖啡廳窗邊。'
      ]),
      rain: Object.freeze([
        '……明天可能會下雨。雨聲很安靜……出門記得撐傘，或在屋裡配著熱拿鐵讀幾頁書吧。'
      ])
    }),
    mayor: Object.freeze({
      sunny: Object.freeze([
        '……以島長身分告訴大家，明天是晴天。天色會很明亮……想散步或釣魚的話，明天很適合。'
      ]),
      cloudy: Object.freeze([
        '……明天預報是陰天。身為島長……只希望大家明天都能照自己的步調，安靜自在地過一天。'
      ]),
      rain: Object.freeze([
        '……各位島民，明天可能會下雨。出門請記得帶傘……待在室內聽雨看書，也是很踏實的一天。'
      ])
    })
  }),
  'bear-05': Object.freeze({
    duty: Object.freeze({
      sunny: Object.freeze([
        '哇！明天是超級大晴天耶！我可以早起衝去操場跑兩圈，再仰望亮晶晶的大海和大太陽！'
      ]),
      cloudy: Object.freeze([
        '明天好像會是陰天喔！涼涼的超級好跑跳，既不會曬昏頭又有大風可以探險，我也可以走遍整座島！'
      ]),
      rain: Object.freeze([
        '哇，明天可能會下雨耶！雖然不能亂踩水坑會被唸，但穿上雨衣去聽滴答滴答的冒險聲音也超級酷！記得帶傘喔！'
      ])
    }),
    mayor: Object.freeze({
      sunny: Object.freeze([
        '各位島民注意！超級島長 zion 報告：明天是超級無敵大晴天！大家明天一起元氣滿滿去探險吧！'
      ]),
      cloudy: Object.freeze([
        '島長 zion 來播報天氣啦！明天是涼爽的陰天喔！不熱也不曬，在廣場跟操場活動都超級剛好的！'
      ]),
      rain: Object.freeze([
        '島長 zion 提醒大家，明天可能會下雨耶！雖然雨滴很大顆，但我也可以帶大家撐傘去探險——明天出門千萬別忘記帶傘喔！'
      ])
    })
  })
});

export function predictWeatherForDay(day = 1) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const cycle = ['cloudy', 'rain', 'sunny', 'cloudy', 'sunny', 'rain'];
  return cycle[(safeDay - 1) % cycle.length];
}

export function resolveTomorrowWeather(state = {}) {
  const raw = state?.tomorrowWeather;
  if (typeof raw === 'string' && Object.hasOwn(TOMORROW_WEATHER_META, raw)) {
    return raw;
  }
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  return predictWeatherForDay(day);
}

export function pickDutyBearForDay(state = {}, options = {}) {
  const mayorId = currentMayorId(state);
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  if (typeof options?.bearId === 'string' && VALID_BEAR_IDS.has(options.bearId)) {
    const role = options.role === 'mayor' || (options.role !== 'duty' && options.bearId === mayorId)
      ? 'mayor'
      : 'duty';
    return { speakerId: options.bearId, role, mayorId, day };
  }
  const roster = [mayorId, ...FORECAST_BEAR_ORDER.filter(id => id !== mayorId)];
  const slotIdx = (day - 1) % roster.length;
  return {
    speakerId: roster[slotIdx],
    role: slotIdx === 0 ? 'mayor' : 'duty',
    mayorId,
    day
  };
}

export function getTomorrowWeatherForecast(state = {}, options = {}) {
  const weather = typeof options?.weather === 'string' && Object.hasOwn(TOMORROW_WEATHER_META, options.weather)
    ? options.weather
    : resolveTomorrowWeather(state);
  const { speakerId, role, mayorId, day } = pickDutyBearForDay(state, options);
  const meta = TOMORROW_WEATHER_META[weather];
  const speakerName = (role === 'mayor' && speakerId === mayorId && typeof state?.election?.mayorName === 'string' && state.election.mayorName.trim())
    ? state.election.mayorName.trim()
    : (LETTER_BEAR_NAMES[speakerId] ?? '胖胖');
  const pool = TOMORROW_WEATHER_REMINDERS[speakerId]?.[role]?.[weather]
    ?? TOMORROW_WEATHER_REMINDERS[speakerId]?.duty?.[weather]
    ?? [];
  const line = pool.length ? pool[(day - 1) % pool.length] : `明天可能會是${meta.label}，記得提前規劃喔。`;
  const roleLabel = role === 'mayor'
    ? (state?.election ? `第 ${state.election.term ?? 2} 屆島長` : '第一屆島長')
    : '今日值日小熊';
  return {
    day,
    forecastDay: day + 1,
    weather,
    weatherLabel: meta.label,
    weatherIcon: meta.icon,
    speakerId,
    speakerName,
    role,
    roleLabel,
    line
  };
}

export const TRACK_LOOP_POINTS = [
  [441, 207], [219, 206], [142, 186], [119, 156], [128, 120],
  [175, 85],  [248, 73],  [653, 73],  [730, 87],  [762, 122],
  [774, 152], [754, 182], [703, 201], [649, 206], [441, 207]
];

export const TRACK_GATES = [
  { name: '西側大彎道', point: [122, 142] },
  { name: '北側花圃直道', point: [445, 74] },
  { name: '東側樹蔭彎道', point: [768, 142] },
  { name: '紅土起終線', point: [441, 207] }
];

export const TRACK_BOOST_SPOTS = [
  [280, 74], [610, 74], [760, 142], [128, 142], [600, 205], [270, 205]
];

export const TRACK_RIVALS = {
  'bear-01': { baseSpeed: 129, waveAmp: 9, style: '平常低調，一踏上跑道卻節奏穩定、後勁很深！' },
  'bear-02': { baseSpeed: 126, waveAmp: 6, style: '節奏不急不趕、穩穩走到終點！' },
  'bear-03': { baseSpeed: 130, waveAmp: 10, style: '彎道輕盈又敏捷！' },
  'bear-04': { baseSpeed: 127, waveAmp: 12, style: '前半段安靜慢跑、下定決心後第二圈會全力加速！' },
  'bear-05': { baseSpeed: 128, waveAmp: 11, style: '個子只有大家三分之二高，碎步衝刺卻像小流星一樣超級快！' }
};

export const RACE_BENCHMARKS = {
  track: [
    { bearId: 'bear-03', name: '紅毛熊美美', time: 21.9, note: '操場常駐標竿 · 彎道輕盈衝線' },
    { bearId: 'bear-01', name: '小濤', time: 22.1, note: '操場常駐標竿 · 直道全速前進' },
    { bearId: 'bear-05', name: 'zion', time: 22.2, note: '操場常駐標竿 · 迷你高步頻小閃電' },
    { bearId: 'bear-04', name: '哈瑞寶小熊', time: 22.4, note: '操場常駐標竿 · 第二圈後追衝刺' },
    { bearId: 'bear-02', name: '胖胖', time: 22.6, note: '操場常駐標竿 · 穩健配速跑完' }
  ],
  marathon: [
    { bearId: 'bear-01', name: '小濤', time: 21.2, note: '環島標竿 · 43 段元氣衝刺' },
    { bearId: 'bear-03', name: '紅毛熊美美', time: 21.8, note: '環島標竿 · 輕快賞花慢跑' },
    { bearId: 'bear-05', name: 'zion', time: 22.0, note: '環島標竿 · 迷你碎步探險完賽' },
    { bearId: 'bear-04', name: '哈瑞寶小熊', time: 22.5, note: '環島標竿 · 安靜沿海岸前行' },
    { bearId: 'bear-02', name: '胖胖', time: 23.4, note: '環島標竿 · 悠閒散步完賽' }
  ]
};

export function recordLeaderboardRun(list, entry, limit = 5) {
  if (!entry || !Number.isFinite(entry.time) || entry.time <= 0) return Array.isArray(list) ? list : [];
  const next = [...(Array.isArray(list) ? list : []), {
    bearId: entry.bearId ?? 'bear-01',
    name: entry.name || '小熊選手',
    time: Math.round(entry.time * 10) / 10,
    rivalName: entry.rivalName ?? '',
    won: Boolean(entry.won),
    day: entry.day ?? 1
  }];
  return next.sort((a, b) => a.time - b.time).slice(0, limit);
}

export function buildRaceLeaderboard(mode = 'track', state = null, bears = []) {
  const playerList = mode === 'marathon' ? (state?.marathonRuns ?? []) : (state?.trackRuns ?? []);
  const bearById = new Map(bears.map(b => [b.id, b]));
  const rows = [];
  for (const r of playerList) {
    const b = bearById.get(r.bearId);
    const meta = mode === 'marathon'
      ? '我的紀錄 · 第 ' + (r.day ?? 1) + ' 天'
      : '我的紀錄 · 第 ' + (r.day ?? 1) + ' 天' + (r.rivalName ? ' · ' + (r.won ? '勝 ' : '負 ') + r.rivalName : '');
    rows.push({
      isPlayer: true,
      bearId: r.bearId,
      name: r.name || b?.name || '我的小熊',
      portrait: b?.portrait ?? ('assets/characters/' + (r.bearId || 'bear-01') + '-portrait.webp'),
      time: r.time,
      meta
    });
  }
  for (const bm of (RACE_BENCHMARKS[mode] ?? [])) {
    const b = bearById.get(bm.bearId);
    rows.push({
      isPlayer: false,
      bearId: bm.bearId,
      name: bm.name,
      portrait: b?.portrait ?? ('assets/characters/' + bm.bearId + '-portrait.webp'),
      time: bm.time,
      meta: bm.note
    });
  }
  rows.sort((a, b) => a.time - b.time || (a.isPlayer ? -1 : 1));
  return rows.map((row, idx) => ({ ...row, rank: idx + 1 }));
}

export function buildTrackMetrics(points = TRACK_LOOP_POINTS) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      segs.push({ ax, ay, bx, by, dx, dy, len, nx: -dy / len, ny: dx / len, start: total });
      total += len;
    }
  }
  return { segs, total };
}

export function sampleTrackLoop(metrics, dist, laneOffset = 0) {
  const { segs, total } = metrics;
  const wrapped = ((dist % total) + total) % total;
  const seg = segs.find(s => wrapped <= s.start + s.len) ?? segs[segs.length - 1];
  const t = Math.max(0, Math.min(1, (wrapped - seg.start) / seg.len));
  return {
    x: seg.ax + seg.dx * t + seg.nx * laneOffset,
    y: seg.ay + seg.dy * t + seg.ny * laneOffset,
    dx: seg.dx,
    dy: seg.dy
  };
}

export function distanceToTrack(metrics, x, y) {
  let best = Infinity;
  for (const s of metrics.segs) {
    const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / (s.len * s.len)));
    const d = Math.hypot(x - (s.ax + s.dx * t), y - (s.ay + s.dy * t));
    if (d < best) best = d;
  }
  return best;
}

export const FISHING_WEATHERS = ['sunny', 'cloudy', 'rain'];
export const FISHING_PERIODS = ['morning', 'afternoon', 'evening', 'night'];

export const FISH_CATALOG = [
  {
    id: 'salt-sardine',
    icon: '🐟',
    name: '海鹽小沙丁',
    image: 'assets/items/fish/salt-sardine.webp',
    rarity: 'common',
    weight: 30,
    weatherWeights: { sunny: 1.35, cloudy: 1.1, rain: 0.65 },
    periodWeights: { morning: 1.45, afternoon: 1.15, evening: 0.85, night: 0.55 },
    text: '銀藍色的小沙丁魚在木樁間閃閃發亮，跟港口浪花一樣輕快。',
    catchLines: {
      weather: {
        sunny: '陽光把海鹽小沙丁的銀鱗照得亮晶晶的，水花都跟著閃耀起來！',
        cloudy: '微陰的海面上，小沙丁魚貼著木樁成群游過，非常好釣呢。',
        rain: '雨滴在港口激起小圈漣漪，小沙丁魚也好奇地游近浮標旁。'
      },
      period: {
        morning: '清晨的港水透亮又清爽，剛拋竿就遇見元氣滿滿的小沙丁！',
        afternoon: '午後暖風吹過木棧道，海鹽小沙丁沿著日光遊得特別輕快。',
        evening: '夕陽把海水染成橘金色，小沙丁魚在浪尖一閃一閃地跳上來。',
        night: '夜裡港燈照亮水邊，這條還沒睡的小沙丁魚靜靜咬上了魚餌。'
      }
    }
  },
  {
    id: 'coral-bream',
    icon: '🐠',
    name: '珊瑚小鯛魚',
    image: 'assets/items/fish/coral-bream.webp',
    rarity: 'common',
    weight: 28,
    weatherWeights: { sunny: 1.4, cloudy: 1.0, rain: 0.65 },
    periodWeights: { morning: 1.0, afternoon: 1.45, evening: 1.1, night: 0.6 },
    text: '帶著粉橘條紋的溫柔海魚，最喜歡繞著南岸碼頭的木柱轉圈。',
    catchLines: {
      weather: {
        sunny: '大太陽把海水照得暖洋洋的，粉橘色的小鯛魚顏色格外鮮明！',
        cloudy: '柔柔的雲影下，珊瑚小鯛魚慢悠悠地繞著碼頭木柱出來打招呼。',
        rain: '雨天躲在棧道下的珊瑚小鯛魚，輕輕拉了一下浮標就上鉤啦。'
      },
      period: {
        morning: '早安！珊瑚小鯛魚趁著早潮在木樁邊悠閒散步呢。',
        afternoon: '下午的海水最溫暖了，珊瑚小鯛魚喜歡在陽光底下晃來晃去。',
        evening: '粉橘條紋和小熊島的黃昏晚霞簡直一模一樣，好配喔！',
        night: '深夜水面安靜下來，珊瑚小鯛魚的鱗片在燈影下泛著柔和微光。'
      }
    }
  },
  {
    id: 'sea-squid',
    icon: '🦑',
    name: '透明小花枝',
    rarity: 'uncommon',
    weight: 18,
    weatherWeights: { sunny: 0.6, cloudy: 1.25, rain: 1.55 },
    periodWeights: { morning: 0.55, afternoon: 0.7, evening: 1.4, night: 1.75 },
    text: '微微發光的淺藍小花枝，在清澈港水裡像一顆小燈籠。',
    catchLines: {
      weather: {
        sunny: '晴朗白天很少見的透明小花枝，居然悄悄躲在碼頭影子裡呢！',
        cloudy: '陰涼的海水特別合花枝胃口，微微發藍的身影輕輕飄上來了。',
        rain: '細雨天光線柔和，透明小花枝像帶著小雨傘一樣浮到水面！'
      },
      period: {
        morning: '趁著清晨最後一抹涼意，遇見了還沒沉回深水的小花枝。',
        afternoon: '午後躲在木棧道陰影處乘涼的小花枝，被輕輕拉了起來。',
        evening: '天色剛暗下來，小花枝身上的淡藍微光就開始一閃一閃了！',
        night: '夜晚的港口是小花枝的散步時間，水裡亮起像小燈籠一樣的光點！'
      }
    }
  },
  {
    id: 'conch-shell',
    icon: '🐚',
    name: '潮聲大海螺',
    image: 'assets/items/fish/conch-shell.webp',
    rarity: 'uncommon',
    weight: 14,
    weatherWeights: { sunny: 0.7, cloudy: 1.35, rain: 1.45 },
    periodWeights: { morning: 1.1, afternoon: 0.85, evening: 1.4, night: 1.15 },
    text: '附著在深水木樁旁的美麗螺旋海螺，貼近耳邊聽見溫柔浪聲。',
    catchLines: {
      weather: {
        sunny: '晴天海浪輕拍木樁，居然順手把漂亮的螺旋大海螺釣上來了。',
        cloudy: '多雲的海潮慢慢推進港灣，帶來了飽滿又溫潤的潮聲大海螺。',
        rain: '雨天的海潮特別有節奏，大海螺裡頭好像正哼著下雨的海浪歌。'
      },
      period: {
        morning: '早潮退去前留下的潮聲大海螺，螺紋還沾著冰涼晨露呢。',
        afternoon: '午後釣起沉甸甸的海螺，貼近耳朵能聽見整個下午的海風聲。',
        evening: '傍晚漲潮時分，海螺順著溫熱的晚浪輕輕靠上碼頭邊。',
        night: '靜靜的夜裡釣起大海螺，連螺殼裡的回音都特別清晰溫柔。'
      }
    }
  },
  {
    id: 'bottle-note',
    icon: '🍾',
    name: '舊時光漂流瓶',
    image: 'assets/items/fish/bottle-note.webp',
    rarity: 'rare',
    weight: 6,
    weatherWeights: { sunny: 0.75, cloudy: 1.25, rain: 1.65 },
    periodWeights: { morning: 0.85, afternoon: 0.8, evening: 1.5, night: 1.35 },
    text: '軟木塞封緊的玻璃瓶，紙條寫著：「願你今天也平安順心 ✿」',
    catchLines: {
      weather: {
        sunny: '陽光穿過透亮的瓶身，像是遠方朋友寄來的一份晴天祝福。',
        cloudy: '灰藍的海面上漂來這只玻璃瓶，替陰天多添了一點暖心故事。',
        rain: '雨聲伴著遠方漂來的玻璃瓶靠岸，打開字條覺得心裡暖呼呼的！'
      },
      period: {
        morning: '一早就在碼頭收到海浪送來的漂流瓶，今天一定會有好事發生。',
        afternoon: '悠閒的午後居然釣到這只舊時光漂流瓶，像讀到一封午安信。',
        evening: '暮色裡閃著琥珀光的漂流瓶隨著晚潮靠岸，寫滿溫柔祝願。',
        night: '星光與港燈下拾起的漂流瓶，像是大海寫給夜晚散步者的晚安信。'
      }
    }
  },
  {
    id: 'puffer-bear',
    icon: '🐡',
    name: '圓滾滾刺豚君',
    image: 'assets/items/fish/puffer-bear.webp',
    rarity: 'rare',
    weight: 4,
    weatherWeights: { sunny: 1.25, cloudy: 1.4, rain: 0.8 },
    periodWeights: { morning: 0.8, afternoon: 1.5, evening: 1.3, night: 0.9 },
    text: '氣鼓鼓浮上水面的圓球小河豚，連小熊都忍不住笑出來！',
    catchLines: {
      weather: {
        sunny: '在好天氣曬太陽的刺豚君，一被釣起就鼓成圓滾滾的小太陽！',
        cloudy: '陰天微涼的海風吹過，刺豚君悠哉浮出水面鼓起圓臉蛋！',
        rain: '淋著小雨也要探頭看世界的小刺豚，鼓起圓肚皮的樣子超可愛！'
      },
      period: {
        morning: '早起散步遇見剛醒來的刺豚君，圓嘟嘟地打了個哈欠。',
        afternoon: '下午吃飽飽的刺豚君圓滾滾浮上來，跟小熊的圓肚子有得比呢！',
        evening: '夕陽底下的小刺豚圓呼呼像一顆橘子糖，逗得心情都亮起來了。',
        night: '夜裡水面噗嚕一聲冒出圓球小刺豚，真是驚喜的睡前彩蛋！'
      }
    }
  }
];

export const FISHING_AMBIENT_LINES = {
  sunny: {
    morning: '晴朗的早晨海風輕拂，木棧道晒得暖洋洋的，很適合慢慢甩竿。',
    afternoon: '陽光把南岸海水映成透亮藍綠色，連魚影都在木樁邊閃閃跳動。',
    evening: '晴天的黃昏把整片海灣染成暖橘色，邊吹海風邊釣魚好療癒。',
    night: '滿天星斗映在平靜的晴夜海面上，只有浮標隨著溫柔潮水輕輕點頭。'
  },
  cloudy: {
    morning: '多雲的清晨不刺眼也不悶熱，站在碼頭聽海浪拍岸特別舒服。',
    afternoon: '厚厚的雲朵替海面遮出柔和光線，水面涼爽，魚兒也游得更從容。',
    evening: '陰天的傍晚海風帶著淡淡鹽味，燈塔光影慢慢亮起來了。',
    night: '雲層下的靜謐夜晚，只有港口路燈與浮標在深藍海面輕輕晃動。'
  },
  rain: {
    morning: '細雨灑在早潮海面上沙沙作響，碼頭木板散發著淡淡木頭清香。',
    afternoon: '撐著心情聽雨落在港灣裡，下雨天的海岸反而有一種安靜的魔力。',
    evening: '雨絲與傍晚港燈交織成水彩畫，連海浪都比平常更溫柔幾分。',
    night: '雨夜的南岸碼頭只有雨聲跟海潮聲相伴，是屬於夜釣者的寧靜時光。'
  }
};

export const FISHING_BEAR_REACTIONS = {
  'bear-01': {
    weather: {
      sunny: '小濤看著發亮的海面：「晴天的水底下看得很清楚……原來還有這種魚靠近岸邊呀。」',
      cloudy: '小濤輕聲說：「多雲不曬……坐在碼頭靜靜看浮標，也滿有意思的。」',
      rain: '小濤拍拍毛帽上的雨珠：「下雨天魚反而靠岸了，這件事倒很少人注意到呢。」'
    },
    period: {
      morning: '小濤點點頭：「早起在碼頭吹吹風，順便看看海面有什麼新動靜。」',
      afternoon: '小濤望著浮標：「下午的海風挺溫柔的……釣完再悄悄去商店逛逛吧。」',
      evening: '小濤看著晚霞：「傍晚的海色變了好幾層……這時候釣魚真安靜。」',
      night: '小濤輕聲道：「夜裡的碼頭人少……看海面映著燈光，心情也跟著沉澱下來了。」'
    }
  },
  'bear-02': {
    weather: {
      sunny: '胖胖慢悠悠地說：「晴天在碼頭曬太陽等魚上鉤，慢慢來最幸福了。」',
      cloudy: '胖胖微笑著點點頭：「陰天涼涼的，坐在木棧道邊看著遠山發呆釣魚剛剛好。」',
      rain: '胖胖聽著雨滴說：「下雨天不用趕路，靜靜聽雨聲等浮標動也不急呢。」'
    },
    period: {
      morning: '胖胖打了個舒坦的哈欠：「清晨海邊空氣真好，不急不緩的一天從這條魚開始。」',
      afternoon: '胖胖拍拍肚皮：「下午茶時間前先來海邊坐坐，吹風發呆也算收穫滿滿。」',
      evening: '胖胖看著夕陽說：「傍晚的海風最舒服了，釣完剛好可以慢慢走回家。」',
      night: '胖胖輕聲道：「夜晚的海浪像搖籃曲一樣，再坐一會兒就慢慢回去休息囉。」'
    }
  },
  'bear-03': {
    weather: {
      sunny: '紅毛熊美美眼睛發亮：「晴天的海水藍得像水彩顏料一樣，連魚兒的銀光都在閃耀呢。」',
      cloudy: '紅毛熊美美柔聲說：「多雲的天色像柔和的畫紙，映著海面的灰藍好有詩意。」',
      rain: '紅毛熊美美微笑著：「雨滴落在海面上像一朵朵透明小花，淺灰光影也很浪漫呢。」'
    },
    period: {
      morning: '紅毛熊美美迎著晨光：「清晨金色的陽光灑在木棧道上，今天一定像畫一樣美。」',
      afternoon: '紅毛熊美美輕聲說：「午後的海光溫溫柔柔的，想把這抹藍調畫進素描本裡。」',
      evening: '紅毛熊美美仰望天空：「夕陽把雲朵和海浪染成蜜桃粉，連魚鱗都沾上晚霞顏色了呢。」',
      night: '紅毛熊美美輕聲感嘆：「星光映在水波上的樣子好細緻，夜裡的港口真是溫柔。」'
    }
  },
  'bear-04': {
    weather: {
      sunny: '哈瑞寶小熊輕聲說：「晴天的浪聲很清脆……在木棧道待一下，很安心。」',
      cloudy: '哈瑞寶小熊點點頭：「雲把光調柔了……這樣看海，剛好。」',
      rain: '哈瑞寶小熊靜靜聽著：「……嗯，雨落進海裡的聲音，像翻書。」'
    },
    period: {
      morning: '哈瑞寶小熊輕聲微笑：「早安……清晨沒什麼人，只有海風。」',
      afternoon: '哈瑞寶小熊望向遠方：「午後海面很靜……適合整理思緒。」',
      evening: '哈瑞寶小熊看著天色：「傍晚的光變暖了……謝謝海的禮物。」',
      night: '哈瑞寶小熊輕聲道：「夜深了……聽完這陣海潮聲，就回去看書。」'
    }
  },
  'bear-05': {
    weather: {
      sunny: 'zion 跳了一下：「哇！大晴天的魚超級有精神！我也可以再釣一條更大的！」',
      cloudy: 'zion 好奇地探頭：「哇！陰天的水裡藏了好多驚喜耶，超級好玩！」',
      rain: 'zion 興奮地晃晃耳朵：「下雨天來碼頭探險超級酷！雨滴都在水面跳舞喔！」'
    },
    period: {
      morning: 'zion 元氣滿滿地喊：「哇！早安海邊！今天第一場碼頭大冒險超級成功！」',
      afternoon: 'zion 舉起小魚：「下午的碼頭超級熱鬧，連浪花都在幫我加油呢！」',
      evening: 'zion 望著橘色天空：「哇！夕陽把海水變成橘子汽水了，還釣到超級閃亮的寶貝！」',
      night: 'zion 睜大眼睛：「哇！晚上的海裡居然有亮晶晶的小秘密，夜釣超級刺激的！」'
    }
  }
};

function normalizeFishingWeather(weather) {
  return typeof weather === 'string' && FISHING_WEATHERS.includes(weather) ? weather : null;
}

function normalizeFishingPeriod(period, minutes) {
  if (typeof period === 'string') {
    if (FISHING_PERIODS.includes(period)) return period;
    if (period === 'day') return 'afternoon';
    if (period === 'sunset') return 'evening';
  }
  if (Number.isFinite(minutes)) return periodFromMinutes(minutes);
  return null;
}

export function fishWeightFor(fish, context = {}) {
  const base = Number.isFinite(fish?.weight) && fish.weight > 0 ? fish.weight : 1;
  const weather = normalizeFishingWeather(context?.weather);
  const period = normalizeFishingPeriod(context?.period, context?.minutes);
  const wMult = weather && fish?.weatherWeights && Object.hasOwn(fish.weatherWeights, weather)
    ? fish.weatherWeights[weather]
    : 1;
  const pMult = period && fish?.periodWeights && Object.hasOwn(fish.periodWeights, period)
    ? fish.periodWeights[period]
    : 1;
  const wSafe = Number.isFinite(wMult) && wMult > 0 ? wMult : 1;
  const pSafe = Number.isFinite(pMult) && pMult > 0 ? pMult : 1;
  return base * wSafe * pSafe;
}

export function pickRandomCatch(seedRoll = Math.random(), context = {}) {
  const roll = Number.isFinite(seedRoll) ? Math.min(0.999999, Math.max(0, seedRoll)) : 0;
  const weights = FISH_CATALOG.map(f => fishWeightFor(f, context));
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (!(total > 0)) return FISH_CATALOG[0];
  let target = roll * total;
  for (let i = 0; i < FISH_CATALOG.length; i++) {
    target -= weights[i];
    if (target <= 0) return FISH_CATALOG[i];
  }
  return FISH_CATALOG[FISH_CATALOG.length - 1];
}

export function pickFishingLine(fishOrId, context = {}) {
  const fish = typeof fishOrId === 'string'
    ? (FISH_CATALOG.find(f => f.id === fishOrId) ?? null)
    : (fishOrId && typeof fishOrId === 'object' ? fishOrId : null);
  const weather = normalizeFishingWeather(context?.weather) ?? 'sunny';
  const period = normalizeFishingPeriod(context?.period, context?.minutes) ?? 'morning';
  const bearId = typeof context?.bearId === 'string' && VALID_BEAR_IDS.has(context.bearId) ? context.bearId : null;

  const candidates = [];
  const ambient = FISHING_AMBIENT_LINES[weather]?.[period];
  if (ambient) candidates.push(ambient);
  const fishWeatherLine = fish?.catchLines?.weather?.[weather];
  if (fishWeatherLine) candidates.push(fishWeatherLine);
  const fishPeriodLine = fish?.catchLines?.period?.[period];
  if (fishPeriodLine) candidates.push(fishPeriodLine);
  if (bearId) {
    const bearReaction = FISHING_BEAR_REACTIONS[bearId];
    if (bearReaction?.weather?.[weather]) candidates.push(bearReaction.weather[weather]);
    if (bearReaction?.period?.[period]) candidates.push(bearReaction.period[period]);
  }
  if (context?.state || Array.isArray(context?.mayorPolicies)) {
    const policyState = context?.state ?? { election: { mayorPolicies: context.mayorPolicies } };
    for (const summary of activePolicyEffectSummaries(policyState, context?.campaign)) {
      if (summary.fishingLine && !candidates.includes(summary.fishingLine)) {
        candidates.push(summary.fishingLine);
      }
    }
  }
  if (!candidates.length) {
    return fish?.text ?? '海風輕輕吹過南岸木棧道，收穫了一段悠閒的海邊時光。';
  }
  const day = Number.isInteger(context?.day) && context.day >= 1 ? context.day : 1;
  const minutes = Number.isFinite(context?.minutes) ? normalizeScheduleMinutes(context.minutes) : 0;
  const fishIdx = fish ? Math.max(0, FISH_CATALOG.findIndex(f => f.id === fish.id)) : 0;
  const variant = Number.isInteger(context?.variant) ? Math.abs(context.variant) : 0;
  const idx = Math.abs(day + Math.floor(minutes / 60) + fishIdx + variant) % candidates.length;
  return candidates[idx];
}

export function countCaughtFish(fishCaught) {
  if (!Array.isArray(fishCaught)) return 0;
  const caughtSet = new Set(fishCaught.filter(id => typeof id === 'string'));
  return FISH_CATALOG.filter(f => caughtSet.has(f.id)).length;
}

export const FISH_CATALOG_CONGRATS = Object.freeze({
  'bear-01': Object.freeze({
    name: '小濤',
    lines: Object.freeze([
      '原來碼頭這幾種魚和海灣秘寶真的能全部湊齊呀……看你每次安靜守著浮標，就覺得這片海也悄悄記住你的耐心了呢。',
      '唔，釣魚圖鑑竟然已經收錄到最後一頁了……連稀有漂流瓶跟小刺豚都被你遇見，真是低調又厲害的觀察力呀。'
    ])
  }),
  'bear-02': Object.freeze({
    name: '胖胖',
    lines: Object.freeze([
      '慢慢來果然是最棒的節奏呢，就這樣一竿一竿把整本釣魚圖鑑集滿了。走吧，待會兒去長椅坐著喝杯熱茶歇歇腳。',
      '不急不趕，從清晨到夜晚的海色都看遍了呀……能把全部魚兒收進手札，真是安穩又幸福的收穫呢。'
    ])
  }),
  'bear-03': Object.freeze({
    name: '紅毛熊美美',
    lines: Object.freeze([
      '銀藍的小沙丁、粉橘的小鯛魚、還有夜晚透亮的水母光影……整片海灣的色彩都收進你的釣魚圖鑑裡了，像一本會發光的水彩畫冊呢。',
      '連夕陽色的小刺豚和深海漂流瓶都畫上最後一筆了呀！這本圖鑑每一頁的光澤，都溫柔得讓人想好好珍藏呢。'
    ])
  }),
  'bear-04': Object.freeze({
    name: '哈瑞寶小熊',
    lines: Object.freeze([
      '……嗯，每一條魚都好好記下來了。在南岸吹過這麼多次海風……能靜靜走到這裡，真好。',
      '最後一頁也填滿了……海潮聲跟你的耐心，都好好留在手札裡。辛苦了。'
    ])
  }),
  'bear-05': Object.freeze({
    name: 'zion',
    lines: Object.freeze([
      '哇！！釣魚圖鑑全部集滿了耶！連躲在深水裡的小秘密都沒放過，你根本是超級大海冒險家！我也可以跟著你學拋竿嗎！',
      '哇啊啊！6 種海域寶藏全都登錄完成啦！站在木棧道往整片大海看過去，覺得今天超級閃閃發亮的！'
    ])
  })
});

/** Check whether every fish species in FISH_CATALOG has been caught at least once. */
export function isFishCatalogComplete(fishCaught) {
  return FISH_CATALOG.length > 0 && countCaughtFish(fishCaught) >= FISH_CATALOG.length;
}

/** Pick a deterministic, personality-matched resident congratulation for completing the fish almanac. */
export function pickFishCatalogCongrats(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const bearList = [...VALID_BEAR_IDS];
  const playerId = typeof safeState.player === 'string' && VALID_BEAR_IDS.has(safeState.player)
    ? safeState.player
    : null;
  const candidates = playerId ? bearList.filter(id => id !== playerId) : bearList;
  const pool = candidates.length ? candidates : bearList;

  const day = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const minutes = Number.isFinite(safeState.minutes) ? normalizeScheduleMinutes(safeState.minutes) : 495;
  const variant = Number.isInteger(options?.variant) ? Math.abs(options.variant) : 0;

  const bearId = typeof options?.bearId === 'string' && VALID_BEAR_IDS.has(options.bearId)
    ? options.bearId
    : pool[Math.abs(day + Math.floor(minutes / 60) + variant) % pool.length];

  const entry = Object.hasOwn(FISH_CATALOG_CONGRATS, bearId)
    ? FISH_CATALOG_CONGRATS[bearId]
    : FISH_CATALOG_CONGRATS['bear-01'];
  const lines = entry.lines;
  const line = lines[Math.abs(day + variant) % lines.length];
  return {
    bearId,
    speakerName: entry.name,
    line
  };
}

/** Build or normalize a persisted fish almanac completion reward record. */
export function buildFishCatalogReward(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const fallback = pickFishCatalogCongrats(safeState, options);
  const speakerId = typeof options?.speakerId === 'string' && VALID_BEAR_IDS.has(options.speakerId)
    ? options.speakerId
    : fallback.bearId;
  const entry = Object.hasOwn(FISH_CATALOG_CONGRATS, speakerId) ? FISH_CATALOG_CONGRATS[speakerId] : null;
  const speakerName = typeof options?.speakerName === 'string' && options.speakerName.trim()
    ? options.speakerName.trim().slice(0, 40)
    : (entry?.name ?? fallback.speakerName);
  const line = typeof options?.line === 'string' && options.line.trim()
    ? options.line.trim().slice(0, 220)
    : (entry?.lines?.[0] ?? fallback.line);
  const completedDay = Number.isInteger(options?.completedDay) && options.completedDay >= 1
    ? options.completedDay
    : (Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1);
  return {
    completed: true,
    celebrated: options?.celebrated !== false,
    completedDay,
    speakerId,
    speakerName,
    line,
    legacy: Boolean(options?.legacy)
  };
}

/** Return the unlocked journal memorial payload when all fish species are caught, or null if incomplete. */
export function getFishCatalogMemorial(state = {}) {
  if (!state || typeof state !== 'object') return null;
  if (!isFishCatalogComplete(state.fishCaught)) return null;
  const raw = state.fishCatalogReward && typeof state.fishCatalogReward === 'object' && !Array.isArray(state.fishCatalogReward)
    ? state.fishCatalogReward
    : null;
  const reward = raw
    ? buildFishCatalogReward(state, {
        speakerId: raw.speakerId,
        speakerName: raw.speakerName,
        line: raw.line,
        completedDay: raw.completedDay,
        celebrated: raw.celebrated,
        legacy: raw.legacy
      })
    : buildFishCatalogReward(state, { legacy: true });
  return {
    ...reward,
    totalFish: FISH_CATALOG.length,
    fishes: FISH_CATALOG.map(f => ({ id: f.id, icon: f.icon, name: f.name, rarity: f.rarity }))
  };
}

/** Record a caught fish into save state and trigger one-time completion reward when the catalog becomes full. */
export function recordFishCatch(state, fishOrId, context = {}) {
  if (!state || typeof state !== 'object') {
    return { fishId: null, isNewFish: false, complete: false, newlyCompleted: false, reward: null, congrats: null };
  }
  const fishId = typeof fishOrId === 'string'
    ? fishOrId
    : (fishOrId && typeof fishOrId === 'object' && typeof fishOrId.id === 'string' ? fishOrId.id : null);
  const isValidFish = Boolean(fishId && FISH_CATALOG.some(f => f.id === fishId));

  const cleanCaught = Array.isArray(state.fishCaught)
    ? [...new Set(state.fishCaught.filter(id => typeof id === 'string' && id))]
    : [];
  state.fishCaught = cleanCaught;

  const wasCompleteBefore = isFishCatalogComplete(cleanCaught);
  const isNewFish = isValidFish && !cleanCaught.includes(fishId);
  if (isNewFish) {
    cleanCaught.push(fishId);
    recordWeeklyMilestone(state, 'fishNew', context?.day ?? state.day);
  }

  const complete = isFishCatalogComplete(cleanCaught);
  if (!complete) {
    state.fishCatalogReward = null;
    return { fishId, isNewFish, complete: false, newlyCompleted: false, reward: null, congrats: null };
  }

  const existing = state.fishCatalogReward && typeof state.fishCatalogReward === 'object' && !Array.isArray(state.fishCatalogReward)
    ? state.fishCatalogReward
    : null;
  if (existing && existing.celebrated) {
    state.fishCatalogReward = buildFishCatalogReward(state, existing);
    return { fishId, isNewFish, complete: true, newlyCompleted: false, reward: state.fishCatalogReward, congrats: null };
  }

  if (wasCompleteBefore && !existing) {
    // Unmigrated in-memory legacy state that was already complete before this catch: backfill quietly without spam.
    state.fishCatalogReward = buildFishCatalogReward(state, { ...context, legacy: true, celebrated: true });
    return { fishId, isNewFish, complete: true, newlyCompleted: false, reward: state.fishCatalogReward, congrats: null };
  }

  const congrats = pickFishCatalogCongrats(state, context);
  state.fishCatalogReward = buildFishCatalogReward(state, {
    ...context,
    speakerId: congrats.bearId,
    speakerName: congrats.speakerName,
    line: congrats.line,
    celebrated: true,
    legacy: false
  });
  return {
    fishId,
    isNewFish,
    complete: true,
    newlyCompleted: true,
    reward: state.fishCatalogReward,
    congrats
  };
}

export function countCollectedTreasures(treasures) {
  if (!Array.isArray(treasures)) return 0;
  const foundSet = new Set(treasures.filter(id => typeof id === 'string'));
  return TREASURES.filter(t => foundSet.has(t.id)).length;
}

const FISHING_WEATHER_LABELS = { sunny: '晴天', cloudy: '多雲', rain: '雨天' };
const FISHING_PERIOD_LABELS = { morning: '清晨', afternoon: '午後', evening: '傍晚', night: '夜晚' };

function bestKeyByWeight(weights, orderedKeys, fallback) {
  let bestKey = fallback;
  let bestVal = -1;
  if (weights && typeof weights === 'object') {
    for (const k of orderedKeys) {
      const val = Object.hasOwn(weights, k) ? weights[k] : 0;
      if (Number.isFinite(val) && val > bestVal) {
        bestVal = val;
        bestKey = k;
      }
    }
  }
  return bestKey;
}

export function fishConditionHint(fish) {
  const weather = bestKeyByWeight(fish?.weatherWeights, FISHING_WEATHERS, 'sunny');
  const period = bestKeyByWeight(fish?.periodWeights, FISHING_PERIODS, 'morning');
  const weatherLabel = FISHING_WEATHER_LABELS[weather] ?? '微風';
  const periodLabel = FISHING_PERIOD_LABELS[period] ?? '白天';
  const rare = fish?.rarity === 'rare';
  return {
    weather,
    period,
    weatherLabel,
    periodLabel,
    rare,
    text: weatherLabel + periodLabel + (rare ? '（較稀有）' : '')
  };
}

export function fishMissingHint(fish) {
  return '碼頭・' + fishConditionHint(fish).text;
}

export function treasureMissingHint(treasure) {
  const area = typeof treasure?.hint === 'string' && treasure.hint.trim()
    ? treasure.hint.trim() + '一帶'
    : '島嶼戶外';
  return area + '（清晨輪替）';
}

export function pickMissingCollectionHint(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const rawDay = options?.day ?? safeState.day;
  const day = Number.isInteger(rawDay) && rawDay >= 1 ? rawDay : 1;
  const kind = options?.kind === 'treasure' || options?.kind === 'fish' ? options.kind : 'any';

  const foundSet = new Set(Array.isArray(safeState.treasures) ? safeState.treasures.filter(id => typeof id === 'string') : []);
  const caughtSet = new Set(Array.isArray(safeState.fishCaught) ? safeState.fishCaught.filter(id => typeof id === 'string') : []);
  const foundToday = Array.isArray(safeState.foundToday) ? safeState.foundToday.filter(id => typeof id === 'string') : [];

  const missingTreasures = TREASURES.filter(t => !foundSet.has(t.id));
  const missingFishes = FISH_CATALOG.filter(f => !caughtSet.has(f.id));

  let chosenKind = kind;
  if (kind === 'any') {
    if (!missingTreasures.length && !missingFishes.length) return null;
    if (!missingTreasures.length) chosenKind = 'fish';
    else if (!missingFishes.length) chosenKind = 'treasure';
    else chosenKind = day % 2 === 1 ? 'treasure' : 'fish';
  }

  if (chosenKind === 'treasure') {
    if (!missingTreasures.length) return null;
    const todaySpawnedMissing = [];
    for (const roomId of ['island', 'beach', 'park']) {
      for (const item of dailyFindsForRoom(roomId, day, foundToday)) {
        if (!foundSet.has(item.id)) todaySpawnedMissing.push(item);
      }
    }
    const pool = todaySpawnedMissing.length ? todaySpawnedMissing : missingTreasures;
    const picked = pool[(day - 1) % pool.length];
    return {
      kind: 'treasure',
      id: picked.id,
      area: picked.hint,
      room: picked.room,
      remaining: missingTreasures.length,
      hint: treasureMissingHint(picked),
      message: '還缺 ' + missingTreasures.length + ' 種小物 · 今日不妨到「' + picked.hint + '」一帶散步找找看'
    };
  }

  if (!missingFishes.length) return null;
  const pickedFish = missingFishes[(day - 1) % missingFishes.length];
  const cond = fishConditionHint(pickedFish);
  return {
    kind: 'fish',
    id: pickedFish.id,
    area: '南岸碼頭',
    weather: cond.weather,
    period: cond.period,
    remaining: missingFishes.length,
    hint: fishMissingHint(pickedFish),
    message: '還缺 ' + missingFishes.length + ' 種魚獲 · 試著在「' + cond.weatherLabel + cond.periodLabel + '」到南岸碼頭拋竿'
  };
}

export const BEACH_HUNT_SPOTS = [
  [180, 170], [260, 185], [340, 165], [430, 190],
  [520, 170], [610, 188], [700, 165], [760, 185],
  [220, 205], [390, 150], [560, 205], [680, 205]
];

export const DAILY_GOAL_POOL = [
  { id: 'fish', icon: '🎣', label: '在南岸碼頭釣起 1 次魚獲' },
  { id: 'bake', icon: '🥐', label: '去晨光麵包店顧磚窯出爐 1 次' },
  { id: 'gift', icon: '♥', label: '送 1 份點心給小熊朋友' },
  { id: 'track', icon: '🏅', label: '在環島操場跑完 1 場雙圈競速' },
  { id: 'beach', icon: '🐚', label: '在貝殼沙灘退潮尋寶撿到 3 顆以上' },
  { id: 'photo', icon: '📷', label: '拍下 1 張無互動點的島嶼明信片' },
  { id: 'sit', icon: '🪑', label: '在長椅或沙發歇腳（或邀小熊同坐）' }
];

function isValidCollectionGoal(goal) {
  return Boolean(
    goal &&
    typeof goal === 'object' &&
    (goal.id === 'collect-treasure' || goal.id === 'collect-fish') &&
    typeof goal.label === 'string' &&
    goal.label.trim().length > 0 &&
    (goal.targetKind === 'treasure' || goal.targetKind === 'fish')
  );
}

export function pickDailyCollectionGoal(day = 1, state = null) {
  if (!state || typeof state !== 'object') return null;
  const d = Math.max(1, Number.isInteger(day) ? day : 1);
  if (d % 3 === 0) return null;
  const hint = pickMissingCollectionHint(state, { day: d, kind: 'any' });
  if (!hint) return null;
  if (hint.kind === 'treasure') {
    return {
      id: 'collect-treasure',
      icon: '🧭',
      label: '去「' + hint.area + '」一帶找找看未收藏的島嶼小物',
      targetKind: 'treasure',
      targetId: hint.id,
      targetRoom: hint.room,
      hint: hint.hint
    };
  }
  const condText = (FISHING_WEATHER_LABELS[hint.weather] ?? '') + (FISHING_PERIOD_LABELS[hint.period] ?? '');
  return {
    id: 'collect-fish',
    icon: '🎣',
    label: '在' + (condText || '碼頭微風時') + '去南岸碼頭釣起未登錄的魚獲',
    targetKind: 'fish',
    targetId: hint.id,
    targetRoom: 'island',
    hint: hint.hint
  };
}

export function dailyGoalsForDay(day = 1, state = null) {
  const d = Math.max(1, Number.isInteger(day) ? day : 1);
  const picks = [];
  const start = ((d - 1) * 2) % DAILY_GOAL_POOL.length;
  for (let i = 0; i < 3; i++) {
    picks.push(DAILY_GOAL_POOL[(start + i * 2) % DAILY_GOAL_POOL.length]);
  }
  if (!state || typeof state !== 'object') return picks;

  let colGoal = null;
  if (state.dailyGoals?.day === d && Object.hasOwn(state.dailyGoals, 'collectionGoal')) {
    colGoal = isValidCollectionGoal(state.dailyGoals.collectionGoal) ? state.dailyGoals.collectionGoal : null;
  } else {
    colGoal = pickDailyCollectionGoal(d, state);
  }
  if (!colGoal) return picks;

  const replaceIdx = colGoal.id === 'collect-fish'
    ? picks.findIndex(g => g.id === 'fish')
    : (colGoal.targetRoom === 'beach' ? picks.findIndex(g => g.id === 'beach') : -1);
  const idx = replaceIdx >= 0 ? replaceIdx : 2;
  const merged = [...picks];
  merged[idx] = colGoal;
  return merged;
}

export const MAYOR_SEAT = {
  room: 'hall-3f',
  point: [450, 155],
  talkPoint: [450, 238],
  facing: 'down',
  seated: true,
  deskClipY: 158,
  seatBounds: { minX: 432, maxX: 468, minY: 146, maxY: 162 }
};

export function computeMayorSeatPlacement(profile, seatConfig = MAYOR_SEAT, floorScale = 1, roomCharacterHeight = 60) {
  if (!profile || typeof profile !== 'object') return null;
  const safeScale = Number.isFinite(floorScale) && floorScale > 0 ? floorScale : 1;
  const frameH = Number.isFinite(profile.frameHeight) && profile.frameHeight > 0 ? profile.frameHeight : 320;
  const frameW = Number.isFinite(profile.frameWidth) && profile.frameWidth > 0 ? profile.frameWidth : 320;
  const dispH = Number.isFinite(profile.displayHeight) && profile.displayHeight > 0 ? profile.displayHeight : 46;
  const dispW = Number.isFinite(profile.displayWidth) && profile.displayWidth > 0 ? profile.displayWidth : 46;
  const bodyH = Number.isFinite(profile.bodyHeight) && profile.bodyHeight > 0 ? profile.bodyHeight : frameH;
  const sizeScale = Number.isFinite(profile.sizeScale) && profile.sizeScale > 0 ? profile.sizeScale : 1;
  const originX = Array.isArray(profile.origin) && Number.isFinite(profile.origin[0]) ? profile.origin[0] : 0.5;
  const originYBase = Array.isArray(profile.origin) && Number.isFinite(profile.origin[1]) ? profile.origin[1] : 0.928125;

  const scale = sizeScale * (roomCharacterHeight ? roomCharacterHeight / (dispH * (bodyH / frameH)) : 1);
  const sole = Math.round(originYBase * frameH);
  const hip = sole - Math.round(bodyH * 0.19);
  const originY = hip / frameH;

  const baseX = Array.isArray(seatConfig?.point) && Number.isFinite(seatConfig.point[0]) ? seatConfig.point[0] : MAYOR_SEAT.point[0];
  const baseY = Array.isArray(seatConfig?.point) && Number.isFinite(seatConfig.point[1]) ? seatConfig.point[1] : MAYOR_SEAT.point[1];
  // 較嬌小體型 (sizeScale < 1) 坐高背椅時依身形略墊高椅墊中心，避免肩頸沉進桌面
  const cushionLift = sizeScale < 1 ? Math.min(7, (1 - sizeScale) * 16) : 0;
  const seatY = Number((baseY - cushionLift).toFixed(2));
  const worldX = baseX;
  const worldY = seatY * safeScale;
  const displayWidth = dispW * scale;
  const displayHeight = dispH * scale;

  const deskClipY = Number.isFinite(seatConfig?.deskClipY) ? seatConfig.deskClipY : MAYOR_SEAT.deskClipY;
  const worldTop = worldY - originY * displayHeight;
  const clipWorldY = deskClipY * safeScale;
  const clipRatio = (clipWorldY - worldTop) / displayHeight;
  const clipPx = Math.max(0, Math.min(frameH, Math.round(clipRatio * frameH)));

  return {
    x: baseX,
    seatY,
    worldX,
    worldY,
    originX,
    originY,
    scale,
    displayWidth,
    displayHeight,
    frameWidth: frameW,
    frameHeight: frameH,
    deskClipY,
    clipPx
  };
}

export const INDOOR_BEAR_VISITS = {
  'bear-01': { room: 'cafe', point: [540, 225], facing: 'left' },
  'bear-02': MAYOR_SEAT,
  'bear-03': { room: 'hall', point: [560, 238], facing: 'left' },
  'bear-04': { room: 'home-4', point: [280, 200], facing: 'right' },
  'bear-05': { room: 'grocer', point: [380, 235], facing: 'right' }
};

export const BEAR_HOMES = {
  'bear-01': 'home-2',
  'bear-02': 'home',
  'bear-03': 'home-3',
  'bear-04': 'home-4',
  'bear-05': 'home-2'
};

const OUTDOOR_ROOMS = new Set(['island', 'park', 'beach']);

const RAIN_SHELTER_FALLBACK = {
  'bear-01': { room: 'cafe', point: [540, 225], facing: 'left', activity: '在海濱咖啡廳躲雨喝熱飲' },
  'bear-02': { room: 'bakery', point: [280, 248], facing: 'right', activity: '在晨光麵包店磚窯旁躲雨' },
  'bear-03': { room: 'home-3', point: [550, 215], facing: 'left', activity: '在花葉木屋的玻璃植栽房躲雨' },
  'bear-04': { room: 'home-4', point: [280, 200], facing: 'right', activity: '在書香木屋壁爐旁躲雨看書' },
  'bear-05': { room: 'grocer', point: [380, 235], facing: 'right', activity: '在潮風雜貨店躲雨' }
};

const HOME_FALLBACK_POINTS = {
  'bear-01': { point: [715, 197], facing: 'up', bedName: '條紋日床' },
  'bear-02': { point: [196, 182], facing: 'up', bedName: '藍條紋布團' },
  'bear-03': { point: [183, 188], facing: 'up', bedName: '藤編日床' },
  'bear-04': { point: [736, 187], facing: 'up', bedName: '窗下暖橘日床' },
  'bear-05': { point: [715, 197], facing: 'up', bedName: '條紋日床' }
};

const VALID_IDLE_TYPES = new Set(['walk', 'sit', 'sleep']);
const VALID_BEAR_IDS = new Set(['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']);

export const DEFAULT_ENCOUNTER_COOLDOWN_MINUTES = 45;
export const DEFAULT_ENCOUNTER_DISTANCE = 48;
export const DEFAULT_ENCOUNTER_TURN_SECONDS = 2.8;
export const DEFAULT_COMPANION_STROLL_CHANCE = 0.5;
export const DEFAULT_COMPANION_STROLL_DISTANCE = 84;
export const DEFAULT_COMPANION_STROLL_MAX_SECONDS = 3.8;
export const DEFAULT_PETITION_SLOT_MINUTES = 60;
export const DEFAULT_PETITION_COOLDOWN_MINUTES = 60;
export const DEFAULT_PETITION_TURN_SECONDS = 2.8;
export const DEFAULT_PETITION_STAND_POINT = [492, 238];
export const DEFAULT_PETITION_ENTRY_POINT = [776, 252];
export const DEFAULT_PETITION_EXIT_POINT = [803, 249];
export const DEFAULT_APPROACH_CHANCE = 0.18;
export const DEFAULT_APPROACH_CHECK_SECONDS = 2.8;
export const DEFAULT_APPROACH_COOLDOWN_MINUTES = 60;
export const DEFAULT_APPROACH_DAILY_LIMIT = 3;
export const DEFAULT_APPROACH_MIN_DISTANCE = 34;
export const DEFAULT_APPROACH_MAX_DISTANCE = 135;
export const DEFAULT_APPROACH_TRIGGER_DISTANCE = 36;
export const DEFAULT_APPROACH_THINK_SECONDS = 0.9;
export const DEFAULT_APPROACH_MAX_SECONDS = 6.5;

const SAFE_APPROACH_FALLBACK = {
  'bear-01': [
    {
      kind: 'greeting',
      thought: '💭 咦…？',
      lines: [
        '啊，剛好遠遠看見你在散步……本來只是想安靜路過，還是想過來打聲招呼。',
        '今天島上的海風很溫和呢，沒什麼大事，就是留意到你剛好走來這附近。'
      ]
    },
    {
      kind: 'sharing',
      thought: '💭 想起一事…',
      lines: [
        '剛才經過海岸那邊，好像看到退潮後多露出一小塊沒見過的貝殼……',
        '好我會在思考看看，晚點再悄悄過去確認一下。'
      ]
    },
    {
      kind: 'invite',
      thought: '💭 要不要…',
      lines: [
        '如果你現在不趕時間的話……要不要順著步道去麵包店或海邊那一帶走走？',
        '不用刻意做什麼，就只是吹吹風、看看島上今天有什麼小變化。'
      ]
    }
  ],
  'bear-02': [
    {
      kind: 'greeting',
      thought: '💭 慢慢走…',
      lines: [
        '呵呵，遠遠看見你的身影……我就不急不緩地走過來和你說聲早安啦。',
        '慢慢來就好，在島上散步本來就不用趕時間，能這樣遇見真好。'
      ]
    },
    {
      kind: 'sharing',
      thought: '💭 想起長椅…',
      lines: [
        '剛剛在廣場旁的長椅發呆了一下，遠方的山影和海水看起來都安安穩穩的呢。',
        '繞遠路是最快的捷徑！今天沿著外圍步道多繞一小圈，心情也變得好踏實。'
      ]
    },
    {
      kind: 'invite',
      thought: '💭 歇歇腳…',
      lines: [
        '走累的話，待會兒要不要一起找一張靠海的長椅坐下來發發呆？',
        '聽聽浪花拍岸、吹吹海風，什麼都不做也是小熊島最棒的時光喔。'
      ]
    }
  ],
  'bear-03': [
    {
      kind: 'greeting',
      thought: '💭 淡粉色光…',
      lines: [
        '呀，剛好在微光裡看見你呢……連步伐都像走進水彩畫冊裡一樣柔和。',
        '今天的風裡帶著淡淡花香，想趁著這麼美的光線過來和你道聲安好呀。'
      ]
    },
    {
      kind: 'sharing',
      thought: '💭 花瓣與光…',
      lines: [
        '今年的楓葉緩緩的飄落……剛剛西側花圃旁的新花瓣在陽光下透出蜜桃金色呢。',
        '真希望以後進了名牌醫學院、成為溫柔的醫生，也能一直記得這道暖暖的光。'
      ]
    },
    {
      kind: 'invite',
      thought: '💭 一起看看…',
      lines: [
        '如果不趕路的話，待會兒要不要一起繞去操場旁的花圃看看？',
        '陽光斜斜照在葉片上的樣子特別細膩，順便幫心情也上一層粉彩呢。'
      ]
    }
  ],
  'bear-04': [
    {
      kind: 'greeting',
      thought: '💭 ……遇見了',
      lines: [
        '……你好。聽見你的腳步聲，就走過來了。',
        '……嗯，沒什麼特別的事。只是想確定你也安穩地在散步。'
      ]
    },
    {
      kind: 'sharing',
      thought: '💭 海聲與書…',
      lines: [
        '剛剛在海邊聽了一會兒浪聲……咖啡廳那邊的窗光很靜。',
        '書中的故事還是要靠自己的努力去實踐……今天我也慢慢往目標走了一小步。'
      ]
    },
    {
      kind: 'invite',
      thought: '💭 安靜同行…',
      lines: [
        '……如果不嫌安靜的話，待會兒要不要一起去咖啡廳或碼頭邊坐一下？',
        '不用一直說話……只是吹海風、聽浪聲，就很好。'
      ]
    }
  ],
  'bear-05': [
    {
      kind: 'greeting',
      thought: '💭 哇！發現你！',
      lines: [
        '哇！！我從遠遠的地方就看到你了！馬上邁開小碎步衝過來打招呼！',
        '別看我個子只有大家三分之二高，發現朋友的時候可是超級有精神的喔！'
      ]
    },
    {
      kind: 'sharing',
      thought: '💭 超級發現！',
      lines: [
        '跟你說喔！我剛才仰頭看雲朵跟樹梢，發現今天的雲高得超級像棉花糖城堡！',
        '連路邊的小石頭從我這個高度看過去都變得好大一顆，超級酷的對吧！'
      ]
    },
    {
      kind: 'invite',
      thought: '💭 一起探險！',
      lines: [
        '哇！接下來你要去沙灘還是操場？如果是環島探險的話，我也可以！',
        '我們一起去前面看看有沒有亮晶晶的小貝殼或跑道吧，超級期待！'
      ]
    }
  ]
};

const SAFE_MAYOR_PETITION_FALLBACK = {
  petitions: {
    'bear-01': '市長，剛才在島上散步時發現一處小細節……想悄悄來向您反映一下。',
    'bear-02': '市長呀，島上的風景穩穩走著真好，今天特地帶了件小事上來聊聊呢。',
    'bear-03': '市長日安，今天島上的光影真柔和，順道來請教一項關於小島布置的想法喔。',
    'bear-04': '市長……有件小事，想安靜地和您說一聲。',
    'bear-05': '哇！市長！我剛剛在島上發現一件超級有趣的小事，跑上來跟您報告啦！'
  },
  mayorReplies: {
    'bear-01': '嗯，我記下來了……等手邊島務告一段落就去查看看，謝謝你。',
    'bear-02': '慢慢來就好，這件小事我穩穩記在心上囉。',
    'bear-03': '謝謝你帶來這麼細膩的想法，我們一起把小熊島照顧得更溫柔吧。',
    'bear-04': '……嗯，我聽見了。這件事……我會處理。',
    'bear-05': '哇！收到！小小市長立刻記下來，保證處理得超級棒！'
  },
  closings: {
    'bear-01': '那就不打擾市長辦公囉……我先回島上繼續逛逛。',
    'bear-02': '慢慢忙沒關係，我先下樓散步去囉。',
    'bear-03': '謝謝市長撥冗聽我說呢，那我先回去忙今天的事囉。',
    'bear-04': '……謝謝市長。我先回去了。',
    'bear-05': '哇，謝謝市長！那我繼續下去探險囉！'
  }
};

const SAFE_INTERACTION_FALLBACK = {
  'bear-01': { greet: '嗯，今天在島上散步還滿舒服的……你也在逛逛呀。', reply: '是呀，有空再去海邊慢慢看看有什麼新發現。', follow: '好我會在思考看看，待會去哪條步道走走。' },
  'bear-02': { greet: '慢慢走、吹吹海風，今天也是舒服的一天呢。', reply: '對呀，走累了就一起坐下來歇歇腳吧。', follow: '慢慢來就好，島上的風景一直都在呢。' },
  'bear-03': { greet: '這座島今天的光線和顏色都好溫柔呢。', reply: '真的呀，待會兒也去看看步道旁被日光染亮的小花吧。', follow: '陽光灑在葉子上的樣子像水彩一樣呢～' },
  'bear-04': { greet: '你好……剛好遇見，真好。', reply: '……嗯，一起聽一會兒海聲吧。', follow: '……安靜散步，很舒服。' },
  'bear-05': { greet: '哇！我正在邁開小碎步在島上探險喔！', reply: '超級棒！等一下也一起去前面看看吧！', follow: '出發！有什麼新發現我也可以一起幫忙看！' }
};

export const MAX_WISH_HISTORY_DAYS = 60;

export const DAILY_WISH_CONGRATS = Object.freeze({
  'bear-01': Object.freeze({
    name: '小濤',
    lines: Object.freeze([
      '咦，你今天把島上的心願都靜靜完成了呀……其實我剛才就有偷偷注意到，辛苦了呢。',
      '原來今天的心願已經全部圓滿了呀。不張揚卻一步一步做好，這樣的小熊島日常讓人覺得好安心。',
      '不知不覺就把今天的三個心願都收進手札裡了呢……好我會在思考看看，明天還要去哪裡發現有趣的小事！'
    ])
  }),
  'bear-02': Object.freeze({
    name: '胖胖',
    lines: Object.freeze([
      '慢慢來就好……你把今天的心願一件一件都完成了呢，來長椅坐著歇歇腳吧。',
      '繞遠路是最快的捷徑！今天在島上走走停停，不知不覺就把心願都圓滿了呢。',
      '呼……遠方的山影和海風都在替你拍拍手喔，今天的島嶼時光過得真踏實。'
    ])
  }),
  'bear-03': Object.freeze({
    name: '紅毛熊美美',
    lines: Object.freeze([
      '今天完成心願的樣子，就像夕陽把花圃染成暖暖的蜜桃金色一樣溫柔呢。',
      '把今天的三個小小心願都收進手札裡了呀……這份光亮，真想寫進未來的筆記裡珍藏。',
      '微風吹過剛整理好的花葉，好像也在祝賀你把今天過得閃閃發亮呢。'
    ])
  }),
  'bear-04': Object.freeze({
    name: '哈瑞寶小熊',
    lines: Object.freeze([
      '……嗯，我聽見了。今天的心願，全都好好完成了。',
      '一件一件做完……海風也替你記住了。先喝口熱飲休息一下吧。',
      '……辛苦了。手札裡多了一天的腳印，很溫暖。'
    ])
  }),
  'bear-05': Object.freeze({
    name: 'zion',
    lines: Object.freeze([
      '哇！！今天的三個心願全都超級帥氣地完成了耶！站在這裡看覺得超了不起！',
      '超級厲害！我也可以像你一樣，每天都在小熊島找到滿滿的小冒險嗎！',
      '哇啊啊！全部達成啦！連雲朵看起來都比平常更高、更亮了喔！'
    ])
  })
});

/** Pick a deterministic, personality-matched resident congratulation for completing daily wishes. */
export function pickDailyWishCongrats(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const bearList = [...VALID_BEAR_IDS];
  const playerId = typeof safeState.player === 'string' && VALID_BEAR_IDS.has(safeState.player)
    ? safeState.player
    : null;
  const candidates = playerId ? bearList.filter(id => id !== playerId) : bearList;
  const pool = candidates.length ? candidates : bearList;

  const day = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const totalCompleted = Number.isInteger(safeState.dailyWishRecord?.totalCompleted) && safeState.dailyWishRecord.totalCompleted >= 0
    ? safeState.dailyWishRecord.totalCompleted
    : 0;
  const variant = Number.isInteger(options?.variant) ? Math.abs(options.variant) : 0;
  const seed = Math.abs((day - 1) + totalCompleted * 2 + variant);

  const bearId = typeof options?.bearId === 'string' && VALID_BEAR_IDS.has(options.bearId)
    ? options.bearId
    : pool[seed % pool.length];

  const entry = Object.hasOwn(DAILY_WISH_CONGRATS, bearId)
    ? DAILY_WISH_CONGRATS[bearId]
    : DAILY_WISH_CONGRATS['bear-01'];
  const line = entry.lines[(Math.floor(seed / pool.length) + Math.floor(totalCompleted / pool.length) + variant) % entry.lines.length];
  return {
    bearId,
    speakerName: entry.name,
    line
  };
}

/** Sanitize persisted daily wish completion record while preserving non-punishing cumulative counts. */
export function sanitizeDailyWishRecord(raw, fallbackDay = 1) {
  const safeFallbackDay = Number.isInteger(fallbackDay) && fallbackDay >= 1 ? fallbackDay : 1;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const cleanDays = Array.isArray(src.completedDays)
    ? [...new Set(src.completedDays.filter(d => Number.isInteger(d) && d >= 1))].sort((a, b) => a - b)
    : [];
  const completedDays = cleanDays.slice(-MAX_WISH_HISTORY_DAYS);
  const totalCompleted = Number.isInteger(src.totalCompleted) && src.totalCompleted >= 0
    ? Math.max(src.totalCompleted, completedDays.length)
    : completedDays.length;

  let lastCongrats = null;
  const lc = src.lastCongrats;
  if (totalCompleted > 0 && lc && typeof lc === 'object' && !Array.isArray(lc)) {
    const speakerId = typeof lc.speakerId === 'string' && VALID_BEAR_IDS.has(lc.speakerId) ? lc.speakerId : null;
    const line = typeof lc.line === 'string' ? lc.line.trim().slice(0, 220) : '';
    if (speakerId && line) {
      const entry = Object.hasOwn(DAILY_WISH_CONGRATS, speakerId) ? DAILY_WISH_CONGRATS[speakerId] : null;
      const speakerName = typeof lc.speakerName === 'string' && lc.speakerName.trim()
        ? lc.speakerName.trim().slice(0, 40)
        : (entry?.name ?? '小熊朋友');
      const day = Number.isInteger(lc.day) && lc.day >= 1
        ? lc.day
        : (completedDays[completedDays.length - 1] ?? safeFallbackDay);
      lastCongrats = { day, speakerId, speakerName, line };
    }
  }
  return { totalCompleted, completedDays, lastCongrats };
}

/** Ensure state.dailyGoals is initialized for the active in-game day. */
export function ensureDailyGoalsState(state, day = state?.day ?? 1) {
  const d = Number.isInteger(day) && day >= 1 ? day : 1;
  if (!state || typeof state !== 'object') return { day: d, done: [], bonusClaimed: false, collectionGoal: null };
  if (!state.dailyGoals || state.dailyGoals.day !== d) {
    state.dailyGoals = {
      day: d,
      done: [],
      bonusClaimed: false,
      collectionGoal: pickDailyCollectionGoal(d, state) ?? null
    };
  } else if (!Object.hasOwn(state.dailyGoals, 'collectionGoal') && !state.dailyGoals.bonusClaimed && !(state.dailyGoals.done?.length)) {
    state.dailyGoals.collectionGoal = pickDailyCollectionGoal(d, state) ?? null;
  }
  return state.dailyGoals;
}

/** Record completion of today's daily wish set without double-counting the same day or resetting after gaps. */
export function recordDailyWishCompletion(state, options = {}) {
  if (!state || typeof state !== 'object') {
    return { recorded: false, day: 1, totalCompleted: 0, completedDays: [], congrats: null, record: sanitizeDailyWishRecord(null) };
  }
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const record = sanitizeDailyWishRecord(state.dailyWishRecord, day);
  state.dailyWishRecord = record;

  if (record.completedDays.includes(day) || record.lastCongrats?.day === day) {
    return {
      recorded: false,
      day,
      totalCompleted: record.totalCompleted,
      completedDays: [...record.completedDays],
      congrats: null,
      record
    };
  }

  const nextDays = [...record.completedDays, day].sort((a, b) => a - b).slice(-MAX_WISH_HISTORY_DAYS);
  const nextTotal = Math.max(record.totalCompleted + 1, nextDays.length);
  const congrats = pickDailyWishCongrats(
    { ...state, day, dailyWishRecord: { ...record, totalCompleted: nextTotal } },
    options
  );
  const nextRecord = {
    totalCompleted: nextTotal,
    completedDays: nextDays,
    lastCongrats: {
      day,
      speakerId: congrats.bearId,
      speakerName: congrats.speakerName,
      line: congrats.line
    }
  };
  state.dailyWishRecord = nextRecord;
  recordWeeklyMilestone(state, 'wishNew', day);
  return {
    recorded: true,
    day,
    totalCompleted: nextTotal,
    completedDays: [...nextDays],
    congrats,
    record: nextRecord
  };
}

/** Mark one daily wish goal done; when all goals for the day finish, record history and emit warm resident feedback. */
export function completeDailyWishGoal(state, goalId, options = {}) {
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1);
  if (!state || typeof state !== 'object' || typeof goalId !== 'string' || !goalId) {
    return {
      completedGoal: null,
      allCompleted: false,
      newlyCompletedDay: false,
      badgeAwarded: false,
      congrats: null,
      record: sanitizeDailyWishRecord(state?.dailyWishRecord, day)
    };
  }
  ensureDailyGoalsState(state, day);
  if (!Array.isArray(state.dailyGoals.done)) state.dailyGoals.done = [];
  const todays = dailyGoalsForDay(day, state);
  const match = todays.find(g => g.id === goalId) ?? null;
  const currentRecord = sanitizeDailyWishRecord(state.dailyWishRecord, day);
  state.dailyWishRecord = currentRecord;

  if (!match || state.dailyGoals.done.includes(goalId)) {
    return {
      completedGoal: null,
      allCompleted: state.dailyGoals.done.length >= todays.length,
      newlyCompletedDay: false,
      badgeAwarded: false,
      congrats: null,
      record: currentRecord
    };
  }

  state.dailyGoals.done.push(goalId);
  const allCompleted = state.dailyGoals.done.length >= todays.length;
  if (!allCompleted) {
    return {
      completedGoal: match,
      allCompleted: false,
      newlyCompletedDay: false,
      badgeAwarded: false,
      congrats: null,
      record: currentRecord
    };
  }

  const completion = recordDailyWishCompletion(state, { ...options, day });
  let badgeAwarded = false;
  if (!state.dailyGoals.bonusClaimed && completion.recorded) {
    state.dailyGoals.bonusClaimed = true;
    state.badges = (Number.isInteger(state.badges) && state.badges >= 0 ? state.badges : 0) + 1;
    state.bag = Array.isArray(state.bag) ? state.bag : [];
    if (state.bag.length < 6) state.bag.push('honey-croissant');
    badgeAwarded = true;
  } else if (!state.dailyGoals.bonusClaimed) {
    state.dailyGoals.bonusClaimed = true;
  }

  return {
    completedGoal: match,
    allCompleted: true,
    newlyCompletedDay: completion.recorded,
    badgeAwarded,
    congrats: completion.congrats,
    record: completion.record
  };
}

/** Return formatted daily wish completion history for the journal notebook UI. */
export function getDailyWishJournalSummary(state = {}) {
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const record = sanitizeDailyWishRecord(state?.dailyWishRecord, day);
  const completedToday = record.completedDays.includes(day)
    || (state?.dailyGoals?.day === day && Boolean(state?.dailyGoals?.bonusClaimed) && (state?.dailyGoals?.done?.length ?? 0) >= 3);
  return {
    day,
    totalCompleted: record.totalCompleted,
    completedDays: [...record.completedDays],
    completedToday,
    lastCongrats: record.lastCongrats ? { ...record.lastCongrats } : null
  };
}

let residentsCache;
let residentSchedulesCache;
let residentInteractionsCache;
let residentLocationDialoguesCache;
let weatherMoodDialoguesCache;
let stargazeDialoguesCache;
let morningDreamDialoguesCache;
let walkChallengeDialoguesCache;
let mayorPetitionsCache;
let approachDialoguesCache;
let campaignDataCache;
let hiddenSpotsCache;
let shopSpecialsCache;
let clothingCatalogCache;
let islandMilestonesCache;
let harborVisitorsCache;
let dailySurprisesCache;

function normalizeHiddenSpot(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const room = typeof raw.room === 'string' ? raw.room.trim() : '';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const text = typeof raw.text === 'string' ? raw.text.trim() : '';
  const area = typeof raw.area === 'string' && raw.area.trim() ? raw.area.trim() : '小熊島角落';
  const hint = typeof raw.hint === 'string' && raw.hint.trim() ? raw.hint.trim() : area;
  const icon = typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim() : '✨';
  const bearId = typeof raw.bearId === 'string' && raw.bearId.trim() ? raw.bearId.trim() : null;
  const bearQuote = typeof raw.bearQuote === 'string' && raw.bearQuote.trim() ? raw.bearQuote.trim() : null;
  if (!id || !room || !title || !text) return null;
  if (!Array.isArray(raw.point) || raw.point.length !== 2 || !raw.point.every(Number.isFinite)) return null;
  const radius = Number.isFinite(raw.radius) && raw.radius > 0 ? raw.radius : 24;
  return {
    id,
    room,
    area,
    title,
    hint,
    icon,
    ...(bearId ? { bearId } : {}),
    ...(bearQuote ? { bearQuote } : {}),
    point: [raw.point[0], raw.point[1]],
    radius,
    text
  };
}

export function setHiddenSpots(spots) {
  hiddenSpotsCache = Array.isArray(spots) ? spots.map(normalizeHiddenSpot).filter(Boolean) : null;
}

export function getHiddenSpots() {
  if (hiddenSpotsCache !== undefined) return hiddenSpotsCache ?? [];
  const loaded = readAssetJson('assets/scenery/hidden-spots.json');
  hiddenSpotsCache = Array.isArray(loaded) ? loaded.map(normalizeHiddenSpot).filter(Boolean) : [];
  return hiddenSpotsCache;
}

export function findNearbyHiddenSpot(sceneId, x, y, state, spots = getHiddenSpots()) {
  if (typeof sceneId !== 'string' || !sceneId || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  const discovered = new Set(Array.isArray(state?.hiddenSpots) ? state.hiddenSpots : []);
  for (const spot of spots ?? []) {
    if (!spot || spot.room !== sceneId || discovered.has(spot.id)) continue;
    const radius = Number.isFinite(spot.radius) && spot.radius > 0 ? spot.radius : 24;
    if (Math.hypot(spot.point[0] - x, spot.point[1] - y) <= radius) {
      return spot;
    }
  }
  return null;
}

export function recordHiddenSpotDiscovery(state, spot) {
  if (!state || !spot || typeof spot.id !== 'string' || !spot.id) return false;
  if (!Array.isArray(state.hiddenSpots)) state.hiddenSpots = [];
  if (state.hiddenSpots.includes(spot.id)) return false;
  state.hiddenSpots.push(spot.id);
  recordWeeklyMilestone(state, 'spotNew', state.day);
  return true;
}

export function countDiscoveredHiddenSpots(hiddenSpots = [], spots = getHiddenSpots()) {
  const validIds = new Set((spots ?? []).map(spot => spot?.id).filter(Boolean));
  return new Set((Array.isArray(hiddenSpots) ? hiddenSpots : []).filter(id => validIds.has(id))).size;
}

export function setResidents(residents) {
  residentsCache = Array.isArray(residents) ? residents : null;
}

export function setResidentSchedules(schedules) {
  residentSchedulesCache = schedules ?? null;
}

export function setResidentInteractions(interactions) {
  residentInteractionsCache = interactions ?? null;
}

export function setResidentLocationDialogues(locationDialogues) {
  residentLocationDialoguesCache = locationDialogues ?? null;
}

export function setWeatherMoodDialogues(weatherMoods) {
  weatherMoodDialoguesCache = weatherMoods ?? null;
}

export function setStargazeDialogues(stargazeDialogues) {
  stargazeDialoguesCache = stargazeDialogues ?? null;
}

export function setMorningDreamDialogues(morningDreams) {
  morningDreamDialoguesCache = morningDreams ?? null;
}

export function setWalkChallengeDialogues(dialogues) {
  walkChallengeDialoguesCache = dialogues ?? null;
}

export function setMayorPetitions(petitions) {
  mayorPetitionsCache = petitions ?? null;
}

export function setApproachDialogues(dialogues) {
  approachDialoguesCache = dialogues ?? null;
}

export function setCampaignData(campaign) {
  campaignDataCache = campaign ?? null;
  syncPolicyDialogues(campaignDataCache);
}

export function setShopSpecials(specials) {
  shopSpecialsCache = specials ?? null;
}

export function getShopSpecials() {
  if (shopSpecialsCache !== undefined) return shopSpecialsCache;
  const loaded = readAssetJson('assets/buildings/shop-specials.json');
  shopSpecialsCache = loaded && typeof loaded === 'object' ? loaded : null;
  return shopSpecialsCache;
}

function readAssetJson(relativePath) {
  try {
    const getBuiltin = globalThis.process?.getBuiltinModule;
    if (typeof getBuiltin === 'function') {
      const fs = getBuiltin('node:fs');
      const url = getBuiltin('node:url');
      if (fs && url) {
        const raw = fs.readFileSync(new url.URL('../' + relativePath, import.meta.url), 'utf8');
        return JSON.parse(raw);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function readCharacterAssetJson(filename) {
  return readAssetJson('assets/characters/' + filename);
}

export function getResidents() {
  if (residentsCache !== undefined) return residentsCache;
  const loaded = readCharacterAssetJson('residents.json');
  residentsCache = Array.isArray(loaded) ? loaded : null;
  return residentsCache ?? null;
}

function normalizePersonalityEntry(raw) {
  if (typeof raw === 'string') {
    const text = raw.trim();
    if (!text) return null;
    return { summary: text, description: text, speechStyle: '', catchphrases: [] };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const summary = typeof raw.summary === 'string' && raw.summary.trim() ? raw.summary.trim() : '';
  const description = typeof raw.description === 'string' && raw.description.trim() ? raw.description.trim() : '';
  const speechStyle = typeof raw.speechStyle === 'string' && raw.speechStyle.trim() ? raw.speechStyle.trim() : '';
  const catchphrases = Array.isArray(raw.catchphrases)
    ? [...new Set(raw.catchphrases.filter(c => typeof c === 'string' && c.trim()).map(c => c.trim()))]
    : [];
  if (!summary && !description && !speechStyle && !catchphrases.length) return null;
  return {
    summary: summary || description,
    description: description || summary,
    speechStyle,
    catchphrases
  };
}

export function getResidentPersonality(residentOrId, options = {}) {
  if (options && Object.hasOwn(options, 'personality')) {
    return normalizePersonalityEntry(options.personality);
  }
  if (residentOrId && typeof residentOrId === 'object' && Object.hasOwn(residentOrId, 'personality')) {
    return normalizePersonalityEntry(residentOrId.personality);
  }
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const list = options && Object.hasOwn(options, 'residents') ? options.residents : getResidents();
  if (!Array.isArray(list)) return null;
  const match = list.find(r => r && r.id === bearId);
  return match ? normalizePersonalityEntry(match.personality) : null;
}

export function residentPersonalitySummary(residentOrId, options = {}) {
  const entry = getResidentPersonality(residentOrId, options);
  return entry?.summary || entry?.description || '島上散步的小熊';
}

export function pickCatchphraseLine(residentOrId, state = {}, options = {}) {
  const entry = getResidentPersonality(residentOrId, options);
  const pool = entry?.catchphrases;
  if (!Array.isArray(pool) || !pool.length) return null;
  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const idx = Math.abs(day + Math.floor(minutes / 180)) % pool.length;
  return pool[idx];
}

export function shouldIncludeCatchphrase(bearId, state = {}, options = {}) {
  if (options?.includeCatchphrase === true) return true;
  if (options?.includeCatchphrase === false) return false;
  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearOffset = typeof bearId === 'string' && bearId.length
    ? Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0)
    : 0;
  return Math.abs(day + Math.floor(minutes / 180) + bearOffset) % 3 === 0;
}

export function getResidentSchedules() {
  if (residentSchedulesCache !== undefined) return residentSchedulesCache;
  residentSchedulesCache = readCharacterAssetJson('schedules.json');
  return residentSchedulesCache ?? null;
}

export function getResidentInteractions() {
  if (residentInteractionsCache !== undefined) return residentInteractionsCache;
  residentInteractionsCache = readCharacterAssetJson('interactions.json');
  return residentInteractionsCache ?? null;
}

export function getResidentLocationDialogues() {
  if (residentLocationDialoguesCache !== undefined) return residentLocationDialoguesCache;
  residentLocationDialoguesCache = readCharacterAssetJson('location-dialogues.json');
  return residentLocationDialoguesCache ?? null;
}

export function getWeatherMoodDialogues() {
  if (weatherMoodDialoguesCache !== undefined) return weatherMoodDialoguesCache;
  weatherMoodDialoguesCache = readCharacterAssetJson('weather-moods.json');
  return weatherMoodDialoguesCache ?? null;
}

export function getStargazeDialogues() {
  if (stargazeDialoguesCache !== undefined) return stargazeDialoguesCache;
  stargazeDialoguesCache = readCharacterAssetJson('stargaze-dialogues.json');
  return stargazeDialoguesCache ?? null;
}

export function getMorningDreamDialogues() {
  if (morningDreamDialoguesCache !== undefined) return morningDreamDialoguesCache;
  morningDreamDialoguesCache = readCharacterAssetJson('morning-dreams.json');
  return morningDreamDialoguesCache ?? null;
}

export function getWalkChallengeDialogues() {
  if (walkChallengeDialoguesCache !== undefined) return walkChallengeDialoguesCache;
  walkChallengeDialoguesCache = readCharacterAssetJson('walk-challenge.json');
  return walkChallengeDialoguesCache ?? null;
}

export function getMayorPetitions() {
  if (mayorPetitionsCache !== undefined) return mayorPetitionsCache;
  mayorPetitionsCache = readCharacterAssetJson('mayor-petitions.json');
  return mayorPetitionsCache ?? null;
}

export function getApproachDialogues() {
  if (approachDialoguesCache !== undefined) return approachDialoguesCache;
  approachDialoguesCache = readCharacterAssetJson('approach-dialogues.json');
  return approachDialoguesCache ?? null;
}

export function getCampaignData() {
  if (campaignDataCache !== undefined) return campaignDataCache;
  campaignDataCache = readAssetJson('assets/election/campaign.json');
  return campaignDataCache ?? null;
}

syncPolicyDialogues(getCampaignData());

export function normalizeScheduleMinutes(minutes) {
  if (!Number.isFinite(minutes)) return 495;
  return ((minutes % 1440) + 1440) % 1440;
}

export function periodFromMinutes(m) {
  const norm = normalizeScheduleMinutes(m);
  if (norm >= 330 && norm < 720) return 'morning';
  if (norm >= 720 && norm < 1020) return 'afternoon';
  if (norm >= 1020 && norm < 1200) return 'evening';
  return 'night';
}

function isValidPoint(pt) {
  return Array.isArray(pt) && pt.length === 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]);
}

function isValidSlot(slot) {
  if (!slot || typeof slot !== 'object') return false;
  if (typeof slot.room !== 'string' || !slot.room) return false;
  if (!Number.isFinite(slot.start) || !Number.isFinite(slot.end)) return false;
  if (slot.start < 0 || slot.start > 1440 || slot.end < 0 || slot.end > 1440 || slot.start === slot.end) return false;
  if (slot.point !== undefined && !isValidPoint(slot.point)) return false;
  const hasPt = isValidPoint(slot.point);
  const hasPts = Array.isArray(slot.points) && slot.points.length > 0 && slot.points.every(isValidPoint);
  return hasPt || hasPts;
}

function resolveIndoorIdle(spec, minutes, defaultIdleType = 'walk') {
  const points = Array.isArray(spec?.points) && spec.points.length > 0 && spec.points.every(isValidPoint)
    ? spec.points
    : null;
  const basePoint = isValidPoint(spec?.point) ? spec.point : (points ? points[0] : null);
  const idleType = VALID_IDLE_TYPES.has(spec?.idleType) ? spec.idleType : defaultIdleType;
  const seatName = typeof spec?.seatName === 'string' && spec.seatName ? spec.seatName : null;
  const seatSlot = Number.isInteger(spec?.seatSlot) && spec.seatSlot >= 0 ? spec.seatSlot : 0;
  const bedName = typeof spec?.bedName === 'string' && spec.bedName ? spec.bedName : null;

  if (idleType === 'sleep') {
    return { idleType: 'sleep', point: basePoint, points: null, phaseIndex: 0, seatName: null, seatSlot: 0, bedName };
  }

  if (idleType === 'sit') {
    if (points && points.length > 0 && Number.isFinite(spec?.cycleMinutes) && spec.cycleMinutes > 0) {
      const start = Number.isFinite(spec.start) ? spec.start : 0;
      const elapsed = ((minutes - start) % 1440 + 1440) % 1440;
      const posInCycle = (elapsed % spec.cycleMinutes) / spec.cycleMinutes;
      const sitShare = Number.isFinite(spec.sitShare) ? Math.min(0.95, Math.max(0.1, spec.sitShare)) : 0.6;
      if (posInCycle < sitShare) {
        return { idleType: 'sit', point: basePoint, points: null, phaseIndex: 0, seatName, seatSlot, bedName: null };
      }
      const walkDuration = Math.max(1, spec.cycleMinutes * (1 - sitShare));
      const walkStep = Math.max(6, walkDuration / points.length);
      const phaseIndex = Math.floor(((posInCycle - sitShare) * spec.cycleMinutes) / walkStep) % points.length;
      return { idleType: 'walk', point: points[phaseIndex], points, phaseIndex, seatName: null, seatSlot: 0, bedName: null };
    }
    return { idleType: 'sit', point: basePoint, points: null, phaseIndex: 0, seatName, seatSlot, bedName: null };
  }

  if (points && points.length > 1) {
    const stepMinutes = Number.isFinite(spec?.stepMinutes) && spec.stepMinutes > 0 ? spec.stepMinutes : 12;
    const phaseIndex = Math.floor(minutes / stepMinutes) % points.length;
    return { idleType: 'walk', point: points[phaseIndex], points, phaseIndex, seatName: null, seatSlot: 0, bedName: null };
  }
  return { idleType: 'walk', point: basePoint, points, phaseIndex: 0, seatName: null, seatSlot: 0, bedName: null };
}

function slotCoversMinute(slot, m) {
  return slot.start < slot.end
    ? (m >= slot.start && m < slot.end)
    : (m >= slot.start || m < slot.end);
}

export function matchScheduleSlot(slots, minutes) {
  if (!Array.isArray(slots)) return null;
  const m = normalizeScheduleMinutes(minutes);
  for (const slot of slots) {
    if (isValidSlot(slot) && slotCoversMinute(slot, m)) return slot;
  }
  return null;
}

export function validateScheduleSlots(slots, validRooms = null) {
  const errors = [];
  if (!Array.isArray(slots) || slots.length < 4) {
    return { valid: false, errors: ['Expected at least 4 schedule slots'] };
  }
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    if (!isValidSlot(slot)) {
      errors.push(`Slot ${i} is malformed`);
      continue;
    }
    if (slot.idleType !== undefined && !VALID_IDLE_TYPES.has(slot.idleType)) {
      errors.push(`Slot ${i} (${slot.period ?? '?'}) has invalid idleType "${slot.idleType}"`);
    }
    if (typeof slot.activity !== 'string' || !slot.activity.trim()) {
      errors.push(`Slot ${i} (${slot.period ?? '?'}) missing activity description`);
    }
    if (validRooms && slot.room !== 'island' && !validRooms.has(slot.room)) {
      errors.push(`Slot ${i} references unknown room "${slot.room}"`);
    }
  }
  if (!errors.length) {
    for (let m = 0; m < 1440; m++) {
      let hits = 0;
      for (const slot of slots) {
        if (slotCoversMinute(slot, m)) hits++;
      }
      if (hits !== 1) {
        errors.push(`Minute ${m} matched ${hits} slots (expected 1)`);
        break;
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

function getBearScheduleEntry(schedules, bearId) {
  if (!schedules || typeof schedules !== 'object' || typeof bearId !== 'string') return null;
  const root = schedules.bears && typeof schedules.bears === 'object' ? schedules.bears : schedules;
  if (!Object.hasOwn(root, bearId)) return null;
  const entry = root[bearId];
  return entry && typeof entry === 'object' ? entry : null;
}

export function currentMayorId(state) {
  const valid = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];
  const id = state?.election?.mayorId;
  return valid.includes(id) ? id : 'bear-02';
}

export function residentActivityFor(bearId, state, schedulesOverride) {
  const schedules = schedulesOverride !== undefined ? schedulesOverride : getResidentSchedules();
  const m = normalizeScheduleMinutes(state?.minutes);
  const rain = state?.weather === 'rain';
  const lateNight = m >= 1200 || m < 330;
  const mayorOfficeHours = m >= 480 && m < 1020;
  const entry = getBearScheduleEntry(schedules, bearId);
  const slot = matchScheduleSlot(entry?.slots, m);

  if (lateNight) {
    const homeRoom = Object.hasOwn(BEAR_HOMES, bearId) ? BEAR_HOMES[bearId] : null;
    const nightSlot = (slot && slot.room === homeRoom ? slot : null)
      ?? (Array.isArray(entry?.slots) ? entry.slots.find(s => isValidSlot(s) && s.period === 'night' && s.room === homeRoom) : null);
    const fb = Object.hasOwn(HOME_FALLBACK_POINTS, bearId) ? HOME_FALLBACK_POINTS[bearId] : null;
    const room = homeRoom ?? (nightSlot?.room || 'island');
    const idle = resolveIndoorIdle(nightSlot, m, 'sleep');
    return {
      bearId,
      period: 'night',
      label: nightSlot?.label ?? '夜晚',
      room,
      idleType: idle.idleType,
      point: idle.point ?? fb?.point ?? [450, 239],
      points: idle.points,
      phaseIndex: idle.phaseIndex,
      bedName: idle.bedName ?? fb?.bedName ?? null,
      seatName: idle.seatName,
      seatSlot: idle.seatSlot,
      facing: nightSlot?.facing ?? fb?.facing ?? 'up',
      activity: typeof nightSlot?.activity === 'string' && nightSlot.activity ? nightSlot.activity : '回到住家歇息準備睡覺',
      dialogue: typeof nightSlot?.dialogue === 'string' && nightSlot.dialogue ? nightSlot.dialogue : null,
      source: 'night'
    };
  }

  if (bearId === currentMayorId(state) && mayorOfficeHours) {
    return {
      bearId,
      period: slot?.period ?? periodFromMinutes(m),
      label: slot?.label ?? '執勤中',
      room: MAYOR_SEAT.room,
      idleType: 'sit',
      point: MAYOR_SEAT.point,
      talkPoint: MAYOR_SEAT.talkPoint,
      points: null,
      phaseIndex: 0,
      facing: MAYOR_SEAT.facing,
      seated: true,
      deskClipY: MAYOR_SEAT.deskClipY,
      activity: '在市政廳 3F 市長辦公室處理島務',
      dialogue: null,
      source: 'mayor'
    };
  }

  if (rain) {
    if (slot && !OUTDOOR_ROOMS.has(slot.room)) {
      const idle = resolveIndoorIdle(slot, m, 'walk');
      return {
        bearId,
        period: slot.period ?? periodFromMinutes(m),
        label: slot.label ?? '室內',
        room: slot.room,
        idleType: idle.idleType,
        point: idle.point,
        points: idle.points,
        phaseIndex: idle.phaseIndex,
        seatName: idle.seatName,
        seatSlot: idle.seatSlot,
        bedName: idle.bedName,
        facing: slot.facing ?? 'down',
        activity: typeof slot.activity === 'string' ? slot.activity : '',
        dialogue: typeof slot.dialogue === 'string' && slot.dialogue ? slot.dialogue : null,
        source: 'schedule'
      };
    }
    const rs = entry?.rainShelter;
    const rsHasPt = isValidPoint(rs?.point) || (Array.isArray(rs?.points) && rs.points.length > 0 && rs.points.every(isValidPoint));
    const validShelter = rs && typeof rs === 'object'
      && typeof rs.room === 'string' && rs.room && !OUTDOOR_ROOMS.has(rs.room)
      && rsHasPt;
    const shelter = validShelter
      ? rs
      : (Object.hasOwn(RAIN_SHELTER_FALLBACK, bearId) ? RAIN_SHELTER_FALLBACK[bearId] : null);
    if (shelter) {
      const idle = resolveIndoorIdle(shelter, m, 'walk');
      return {
        bearId,
        period: slot?.period ?? periodFromMinutes(m),
        label: slot?.label ?? '雨天',
        room: shelter.room,
        idleType: idle.idleType,
        point: idle.point,
        points: idle.points,
        phaseIndex: idle.phaseIndex,
        seatName: idle.seatName,
        seatSlot: idle.seatSlot,
        bedName: idle.bedName,
        facing: shelter.facing ?? 'down',
        activity: typeof shelter.activity === 'string' ? shelter.activity : '在室內躲雨歇腳',
        dialogue: typeof shelter.dialogue === 'string' && shelter.dialogue ? shelter.dialogue : null,
        source: 'rain'
      };
    }
  }

  if (slot) {
    const idle = resolveIndoorIdle(slot, m, 'walk');
    return {
      bearId,
      period: slot.period ?? periodFromMinutes(m),
      label: slot.label ?? '',
      room: slot.room,
      idleType: idle.idleType,
      point: idle.point,
      points: idle.points,
      phaseIndex: idle.phaseIndex,
      seatName: idle.seatName,
      seatSlot: idle.seatSlot,
      bedName: idle.bedName,
      facing: slot.facing ?? 'down',
      activity: typeof slot.activity === 'string' ? slot.activity : '',
      dialogue: typeof slot.dialogue === 'string' && slot.dialogue ? slot.dialogue : null,
      source: 'schedule'
    };
  }

  return {
    bearId,
    period: periodFromMinutes(m),
    label: '散步',
    room: 'island',
    idleType: 'walk',
    point: null,
    points: null,
    phaseIndex: 0,
    facing: 'down',
    activity: '',
    dialogue: null,
    source: 'fallback'
  };
}

export function indoorVisitForBear(bearId, state, schedulesOverride) {
  const act = residentActivityFor(bearId, state, schedulesOverride);
  if (act.source === 'mayor') return MAYOR_SEAT;
  if (act.room !== 'island') {
    return {
      room: act.room,
      point: act.point ?? [450, 239],
      facing: act.facing ?? 'down',
      idleType: act.idleType ?? 'walk',
      ...(act.points ? { points: act.points } : {}),
      ...(Number.isInteger(act.phaseIndex) ? { phaseIndex: act.phaseIndex } : {}),
      ...(act.seatName ? { seatName: act.seatName, seatSlot: act.seatSlot ?? 0 } : {}),
      ...(act.bedName ? { bedName: act.bedName } : {})
    };
  }
  return null;
}

export function residentLocationFor(bearId, state, schedulesOverride) {
  return residentActivityFor(bearId, state, schedulesOverride).room;
}

export const MAYOR_POLICY_FALLBACK = ['park', 'festival'];

export const POLICY_SHORT_LABELS = {
  park: '公園改善',
  festival: '島嶼節慶',
  cafe: '咖啡館擴建',
  transit: '交通改善',
  library: '海岸圖書館',
  eco: '環境保護'
};

export const POLICY_EFFECT_LABELS = {
  park: '🌸 公園改善：公園綻放花叢、操場競速完成額外 +1 徽章',
  festival: '🏮 島嶼節慶：夜晚燈串提前點亮、許願池每次 +2 徽章',
  cafe: '🥐 咖啡館擴建：咖啡館與麵包店每日可免費領取 2 次點心',
  transit: '🚌 交通改善：島嶼道路步行速度提升（108 → 126）',
  library: '📚 海岸圖書館：市政廳 3F／書香木屋書架每日可借閱特藏 +1 徽章',
  eco: '🌿 環境保護：碼頭釣魚幸運提升、沙灘尋寶貝殼增至 7 顆'
};

export const DEFAULT_POLICY_SCENE_EFFECTS = Object.freeze({
  park: Object.freeze({
    icon: '🌸',
    title: '公園改善',
    journalHint: '公園綻放水彩花叢，操場雙圈競速完賽額外 +1 徽章',
    scenes: Object.freeze(['park', 'island']),
    sceneHint: '🌸 市長政見提示：公園與操場綻放水彩花叢，雙圈完賽額外 +1 徽章。',
    fishingLine: '碼頭海風裡帶著公園花圃的淡淡花香，今天連浮標都隨著微風輕輕搖曳。'
  }),
  festival: Object.freeze({
    icon: '🏮',
    title: '島嶼節慶',
    journalHint: '傍晚燈串提前點亮，中央廣場許願噴泉每次 +2 徽章',
    scenes: Object.freeze(['island']),
    sceneHint: '🏮 市長政見提示：傍晚燈串提前點亮，中央廣場許願噴泉徽章加倍（+2）。',
    fishingLine: '遠處廣場掛起的節慶燈串映在海面上，感覺今天海灣也沾了點喜氣呢。'
  }),
  cafe: Object.freeze({
    icon: '☕',
    title: '咖啡館擴建',
    journalHint: '海濱咖啡廳與晨光麵包店每日可免費領取 2 次點心',
    scenes: Object.freeze(['cafe', 'bakery']),
    sceneHint: '☕ 市長政見提示：店內今日可免費領取 2 次點心招待（含當日特選）。',
    fishingLine: '海風裡飄來商店街的烘焙甜香，邊等浮標邊想著待會兒去喝杯熱茶。'
  }),
  transit: Object.freeze({
    icon: '🚌',
    title: '交通改善',
    journalHint: '環島石板步道步行速度提升（108 → 126），步道路標附帶快步提示',
    scenes: Object.freeze(['island']),
    sceneHint: '🚌 市長政見提示：環島石板步道整理得更順暢，沿路散步輕快提速（108 → 126）。',
    fishingLine: '剛才順著平坦好走的石板步道一路來到南岸碼頭，吹著海風拋竿特別從容。'
  }),
  library: Object.freeze({
    icon: '📚',
    title: '海岸圖書館',
    journalHint: '市政廳 3F 與書香木屋書架每日可借閱島長推薦特藏 +1 徽章',
    scenes: Object.freeze(['hall-3f', 'home-4']),
    sceneHint: '📚 市長政見提示：書架開放借閱島長推薦特藏，每日可領 +1 島嶼徽章。',
    fishingLine: '岸邊輕輕翻動的水聲像圖書館的書頁一樣安靜，靜下心來等魚上鉤剛剛好。'
  }),
  eco: Object.freeze({
    icon: '🌿',
    title: '環境保護',
    journalHint: '碼頭罕見魚種更易上鉤、退潮沙灘尋寶貝殼增至 7 顆',
    scenes: Object.freeze(['beach', 'island']),
    sceneHint: '🌿 市長政見提示：海岸澄澈，碼頭釣魚更添驚喜、退潮沙灘尋寶貝殼增至 7 顆。',
    fishingLine: '澄澈的海灣水色讓碼頭木樁旁的小魚清晰可見，連罕見魚影都悄悄游近了。'
  })
});

export function getPolicySceneEffects(campaignOverride) {
  const campaign = campaignOverride !== undefined ? campaignOverride : getCampaignData();
  const rawMap = campaign?.policySceneEffects && typeof campaign.policySceneEffects === 'object' && !Array.isArray(campaign.policySceneEffects)
    ? campaign.policySceneEffects
    : null;
  const legacyMap = campaign?.policyEffects && typeof campaign.policyEffects === 'object' && !Array.isArray(campaign.policyEffects)
    ? campaign.policyEffects
    : null;
  const result = {};
  for (const pid of VALID_POLICY_IDS) {
    const fb = DEFAULT_POLICY_SCENE_EFFECTS[pid];
    const raw = rawMap && Object.hasOwn(rawMap, pid) && rawMap[pid] && typeof rawMap[pid] === 'object' && !Array.isArray(rawMap[pid])
      ? rawMap[pid]
      : null;
    const legacyHint = legacyMap && Object.hasOwn(legacyMap, pid) && typeof legacyMap[pid] === 'string' && legacyMap[pid].trim()
      ? legacyMap[pid].trim()
      : null;
    const icon = typeof raw?.icon === 'string' && raw.icon.trim() ? raw.icon.trim() : fb.icon;
    const title = typeof raw?.title === 'string' && raw.title.trim() ? raw.title.trim() : (POLICY_SHORT_LABELS[pid] ?? fb.title);
    const journalHint = typeof raw?.journalHint === 'string' && raw.journalHint.trim()
      ? raw.journalHint.trim()
      : (legacyHint ?? fb.journalHint);
    const scenes = Array.isArray(raw?.scenes)
      ? [...new Set(raw.scenes.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim()))]
      : [...fb.scenes];
    const sceneHint = typeof raw?.sceneHint === 'string' && raw.sceneHint.trim()
      ? raw.sceneHint.trim()
      : `${icon} 市長政見提示：${journalHint}`;
    const fishingLine = typeof raw?.fishingLine === 'string' && raw.fishingLine.trim()
      ? raw.fishingLine.trim()
      : fb.fishingLine;
    result[pid] = {
      id: pid,
      icon,
      title,
      journalHint,
      scenes: scenes.length ? scenes : [...fb.scenes],
      sceneHint,
      fishingLine,
      label: POLICY_EFFECT_LABELS[pid] ?? `${icon} ${title}：${journalHint}`
    };
  }
  return result;
}

export function activeMayorPolicies(state) {
  const raw = state?.election?.mayorPolicies;
  if (Array.isArray(raw) && raw.length) return raw;
  return MAYOR_POLICY_FALLBACK;
}

export function hasMayorPolicy(state, policyId) {
  return activeMayorPolicies(state).includes(policyId);
}

/** Return data-driven policy effect summaries for the current mayor (or fallback incumbent). */
export function activePolicyEffectSummaries(state = {}, campaignOverride) {
  const map = getPolicySceneEffects(campaignOverride);
  const policies = [...new Set(activeMayorPolicies(state).filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))];
  return policies.map(pid => map[pid]).filter(Boolean);
}

/** Return active policy effect hints applicable to a specific scene ID. */
export function scenePolicyEffectHints(sceneId, state = {}, campaignOverride) {
  if (typeof sceneId !== 'string' || !sceneId.trim()) return [];
  const target = sceneId.trim();
  return activePolicyEffectSummaries(state, campaignOverride).filter(item => item.scenes.includes(target));
}

/** Deterministically pick a fishing dialogue line reflecting the current mayor's active policies. */
export function pickPolicyFishingLine(state = {}, context = {}, campaignOverride) {
  const summaries = activePolicyEffectSummaries(state, campaignOverride).filter(s => typeof s.fishingLine === 'string' && s.fishingLine);
  if (!summaries.length) return null;
  const day = Number.isInteger(context?.day) && context.day >= 1
    ? context.day
    : (Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1);
  const minutes = Number.isFinite(context?.minutes)
    ? normalizeScheduleMinutes(context.minutes)
    : (Number.isFinite(state?.minutes) ? normalizeScheduleMinutes(state.minutes) : 495);
  const variant = Number.isInteger(context?.variant) ? Math.abs(context.variant) : 0;
  const bearId = typeof context?.bearId === 'string' && VALID_BEAR_IDS.has(context.bearId) ? context.bearId : '';
  const bearOffset = bearId ? (bearId.charCodeAt(bearId.length - 1) || 0) : 0;
  const idx = Math.abs(day + Math.floor(minutes / 180) + variant + bearOffset) % summaries.length;
  return summaries[idx].fishingLine;
}

export function ongoingCampaignNotice(state) {
  const day = state?.ongoingElectionDay ?? 0;
  if (day === 1) return '📣 島長選戰第 1 天進行中：居民們正在公園討論花壇與休憩座椅的改善方向。';
  if (day === 2) return '📣 島長選戰第 2 天進行中：候選人正在海岸邊熱烈交流島嶼建設與政見重點。';
  if (day >= 3) return '📣 島長選戰投票前夕：廣場與市政廳前聚集了許多期待投票的小熊居民！';
  return null;
}

const MAYOR_SLOGAN_FALLBACKS = Object.freeze({
  'bear-01': '讓小熊島每天都有值得細細體會的小驚喜。',
  'bear-02': '慢慢走過中央廣場與海岸，守護大家悠閒自在的島嶼步調。',
  'bear-03': '把柔和的花色、夕陽與書香留給未來的每一隻小熊。',
  'bear-04': '有一杯咖啡、一本好書、和一條安靜好走的路……就夠了。',
  'bear-05': '活力滿滿陪大家穿梭操場與大街，讓每天都多一點小驚喜。'
});

/** Build read-only chronological past-mayor showcase records from existing electionHistory without mutating state. */
export function buildMayorHistoryRecords(state = {}, campaignOverride) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const currentDay = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const rawHistory = Array.isArray(safeState.electionHistory) ? safeState.electionHistory : [];
  const sourceList = rawHistory.length
    ? rawHistory
    : (safeState.election && typeof safeState.election === 'object' && !Array.isArray(safeState.election)
      ? [safeState.election]
      : []);

  const campaign = campaignOverride !== undefined ? campaignOverride : getCampaignData();
  const policyMap = getPolicySceneEffects(campaign);
  const candidateById = new Map(
    (Array.isArray(campaign?.candidates) ? campaign.candidates : [])
      .filter(c => c && typeof c.id === 'string')
      .map(c => [c.id, c])
  );

  const clean = [];
  for (const entry of sourceList) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const mayorId = typeof entry.mayorId === 'string' && VALID_BEAR_IDS.has(entry.mayorId) ? entry.mayorId : null;
    const mayorName = typeof entry.mayorName === 'string' ? entry.mayorName.trim() : '';
    if (!mayorId || !mayorName) continue;
    const term = Number.isInteger(entry.term) && entry.term >= 2 ? entry.term : 2;
    const electedDay = Number.isInteger(entry.electedDay) && entry.electedDay >= 1 ? entry.electedDay : 1;
    const winnerVotes = Number.isInteger(entry.winnerVotes) && entry.winnerVotes >= 0 ? entry.winnerVotes : 0;
    const winnerRate = Number.isFinite(entry.winnerRate) ? Math.max(0, Math.min(100, Math.round(entry.winnerRate))) : 0;
    const mayorPolicies = Array.isArray(entry.mayorPolicies)
      ? [...new Set(entry.mayorPolicies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))]
      : [];
    const activeEffects = Array.isArray(entry.activeEffects)
      ? entry.activeEffects.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim()).slice(0, 6)
      : [];
    clean.push({ term, mayorId, mayorName, electedDay, winnerVotes, winnerRate, mayorPolicies, activeEffects });
  }

  if (!clean.length) {
    return {
      totalTerms: 0,
      isEmpty: true,
      currentDay,
      emptyTitle: '尚無歷任民選市長紀錄',
      emptyMessage: '目前由第一屆島長「胖胖」溫柔服務中，還沒有已完成選戰的歷任市長紀錄。隨時歡迎到市政廳 1F 公告板或選單「🗳️ 島長選戰」參加這場沒有壓力的島嶼慶典！',
      foundingNote: '🏛️ 第一屆創始島長：胖胖（開島以來守護大家悠閒步調）',
      records: []
    };
  }

  clean.sort((a, b) => (a.term - b.term) || (a.electedDay - b.electedDay));

  const enriched = clean.map((item, idx) => {
    const isCurrent = idx === clean.length - 1;
    const nextEntry = !isCurrent ? clean[idx + 1] : null;
    const tenureDays = isCurrent
      ? Math.max(1, currentDay - item.electedDay + 1)
      : Math.max(1, nextEntry.electedDay - item.electedDay);
    const endDay = isCurrent ? null : Math.max(item.electedDay, nextEntry.electedDay);
    const tenureLabel = isCurrent
      ? '已任職 ' + tenureDays + ' 天（第 ' + item.electedDay + ' 天起）'
      : (endDay > item.electedDay
        ? '任期 ' + tenureDays + ' 天（第 ' + item.electedDay + '～' + endDay + ' 天）'
        : '任期 ' + tenureDays + ' 天（第 ' + item.electedDay + ' 天）');
    const firstPid = item.mayorPolicies[0] ?? null;
    const firstEffect = firstPid ? policyMap[firstPid] : null;
    const candidateSlogan = typeof candidateById.get(item.mayorId)?.slogan === 'string'
      ? candidateById.get(item.mayorId).slogan.trim()
      : '';
    const oneLinePolicy = firstEffect
      ? firstEffect.icon + ' ' + firstEffect.title + '：' + firstEffect.journalHint
      : (item.activeEffects[0] || candidateSlogan || MAYOR_SLOGAN_FALLBACKS[item.mayorId] || '用心守護小熊島的日常步調。');
    const policyLabels = item.mayorPolicies.map(pid => policyMap[pid]?.title ?? POLICY_SHORT_LABELS[pid] ?? pid);
    return {
      term: item.term,
      mayorId: item.mayorId,
      mayorName: item.mayorName,
      portrait: 'assets/characters/' + item.mayorId + '-portrait.webp',
      electedDay: item.electedDay,
      endDay,
      tenureDays,
      tenureLabel,
      isCurrent,
      statusLabel: isCurrent ? '現任中' : '已卸任',
      winnerVotes: item.winnerVotes,
      winnerRate: item.winnerRate,
      mayorPolicies: item.mayorPolicies,
      policyLabels,
      oneLinePolicy,
      activeEffects: item.activeEffects
    };
  });

  return {
    totalTerms: enriched.length,
    isEmpty: false,
    currentDay,
    emptyTitle: '',
    emptyMessage: '',
    foundingNote: '🏛️ 第一屆創始島長：胖胖（開島以來守護大家悠閒步調）',
    records: enriched.slice().reverse()
  };
}

/** Derive read-only approximate next-election timing from existing island season & term history without countdown pressure. */
function deriveNextElectionEstimate(state, currentDay) {
  const safeDay = Number.isInteger(currentDay) && currentDay >= 1 ? currentDay : 1;
  const curSeason = seasonForDay(safeDay);
  const daysToNextSeason = SEASON_LENGTH_DAYS - curSeason.dayOfSeason + 1;
  const nextSeasonStartDay = safeDay + daysToNextSeason;
  const nextSeason = seasonForDay(nextSeasonStartDay);

  const rawHistory = Array.isArray(state?.electionHistory) ? state.electionHistory : [];
  const validHistory = rawHistory
    .filter(e => e && typeof e === 'object' && !Array.isArray(e) && Number.isInteger(e.electedDay) && e.electedDay >= 1)
    .map(e => ({
      term: Number.isInteger(e.term) && e.term >= 2 ? e.term : 2,
      electedDay: e.electedDay
    }))
    .sort((a, b) => (a.term - b.term) || (a.electedDay - b.electedDay));

  if (validHistory.length >= 2) {
    const first = validHistory[0];
    const last = validHistory[validHistory.length - 1];
    const span = last.electedDay - first.electedDay;
    if (span > 0) {
      const avgInterval = Math.max(1, Math.round(span / (validHistory.length - 1)));
      const approxDay = last.electedDay + avgInterval;
      if (approxDay > safeDay) {
        return {
          shortApprox: '大約第 ' + approxDay + ' 天前後',
          detail: '依過往每約 ' + avgInterval + ' 天舉辦一屆推估，大約第 ' + approxDay + ' 天前後（亦可依心意隨時於市政廳開選，無時間壓力）'
        };
      }
      return {
        shortApprox: '約換季「' + nextSeason.icon + ' ' + nextSeason.label + '」前後或隨時自由開選',
        detail: '已屆過往約每 ' + avgInterval + ' 天舉辦一屆的節奏，約可在換季（' + nextSeason.icon + ' ' + nextSeason.label + '）前後或依心意隨時自由舉辦，沒有時間壓力'
      };
    }
  }

  return {
    shortApprox: '約下個季節（' + nextSeason.icon + ' ' + nextSeason.label + '・第 ' + nextSeasonStartDay + ' 天前後）',
    detail: '約下個季節交替時（' + nextSeason.icon + ' ' + nextSeason.label + '・約第 ' + nextSeasonStartDay + ' 天前後）或隨時至市政廳展開 3 天選戰慶典，完全沒有期限壓力'
  };
}

/**
 * Build a read-only election schedule & phase summary from existing save and election state.
 * Maps existing 3-day campaign + voting/result/inauguration flow into:
 * 政見發表 / 拉票 / 投票日 / 開票 / 就職 / 非選戰期間.
 */
export function buildElectionScheduleStatus(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const currentDay = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const elState = options?.electionState && typeof options.electionState === 'object' && !Array.isArray(options.electionState)
    ? options.electionState
    : null;

  const totalDays = Number.isInteger(elState?.totalDays) && elState.totalDays >= 1
    ? elState.totalDays
    : (Number.isInteger(campaign?.totalDays) && campaign.totalDays >= 1 ? campaign.totalDays : 3);

  const mayorId = currentMayorId(safeState);
  const rawMayorName = typeof safeState.election?.mayorName === 'string' ? safeState.election.mayorName.trim() : '';
  const mayorName = (safeState.election && rawMayorName && VALID_BEAR_IDS.has(safeState.election.mayorId))
    ? rawMayorName
    : (DEFAULT_MAYOR_NAMES[mayorId] ?? '胖胖');
  const term = (safeState.election && Number.isInteger(safeState.election.term) && safeState.election.term >= 2)
    ? safeState.election.term
    : 1;

  const ongoingRaw = Number.isInteger(safeState.ongoingElectionDay) && safeState.ongoingElectionDay >= 1
    ? safeState.ongoingElectionDay
    : 0;
  const elPhase = typeof elState?.phase === 'string' ? elState.phase : null;
  const festivalNote = '選戰是島上的溫暖節慶，沒有輸贏懲罰與數字焦慮，照自己喜歡的步調參與就好。';

  if (elPhase === 'voting') {
    return {
      stageId: 'counting',
      stageLabel: '開票',
      isOngoing: true,
      campaignDay: totalDays,
      totalDays,
      countdownDays: 0,
      countdownLabel: '投票日倒數 0 天（開票唱票中）',
      mayorId,
      mayorName,
      term,
      currentDay,
      shortApprox: '',
      nextElectionText: '',
      journalTitle: '🗳️ 選戰階段：開票',
      journalSummary: '目前進入「開票」階段（投票日倒數 0 天），六位島民的選票正在一張張唱票揭曉新任島長。',
      noticeLine: '🗳️ 選戰日程提示：目前為「開票」階段（投票日倒數 0 天），大家正聚在廣場聽唱票揭曉新任島長！',
      festivalNote
    };
  }

  const isCampaignActive = elPhase === 'campaign' || ongoingRaw >= 1;
  if (isCampaignActive) {
    const rawDay = elPhase === 'campaign' && Number.isInteger(elState?.day) && elState.day >= 1
      ? elState.day
      : Math.max(1, ongoingRaw);
    const campaignDay = Math.min(totalDays, Math.max(1, rawDay));
    const countdownDays = Math.max(0, totalDays - campaignDay);

    if (campaignDay >= totalDays) {
      return {
        stageId: 'voting',
        stageLabel: '投票日',
        isOngoing: true,
        campaignDay,
        totalDays,
        countdownDays: 0,
        countdownLabel: '投票日倒數 0 天',
        mayorId,
        mayorName,
        term,
        currentDay,
        shortApprox: '',
        nextElectionText: '',
        journalTitle: '🗳️ 選戰階段：投票日',
        journalSummary: '目前是選戰第 ' + campaignDay + '／' + totalDays + ' 天「投票日」階段（投票日倒數 0 天），完成本日競選活動即進入開票揭曉。',
        noticeLine: '📣 選戰日程提示：目前為「投票日」階段（第 ' + campaignDay + '／' + totalDays + ' 天，倒數 0 天），完成本日活動即進入開票！',
        festivalNote
      };
    }

    if (campaignDay >= 2) {
      return {
        stageId: 'canvass',
        stageLabel: '拉票',
        isOngoing: true,
        campaignDay,
        totalDays,
        countdownDays,
        countdownLabel: '投票日倒數 ' + countdownDays + ' 天',
        mayorId,
        mayorName,
        term,
        currentDay,
        shortApprox: '',
        nextElectionText: '',
        journalTitle: '📣 選戰階段：拉票',
        journalSummary: '目前是選戰第 ' + campaignDay + '／' + totalDays + ' 天「拉票」階段，距離投票日倒數 ' + countdownDays + ' 天；可以輕鬆拜訪島民聊聊政見。',
        noticeLine: '📣 選戰日程提示：目前為「拉票」階段（第 ' + campaignDay + '／' + totalDays + ' 天），投票日倒數 ' + countdownDays + ' 天。',
        festivalNote
      };
    }

    return {
      stageId: 'platform',
      stageLabel: '政見發表',
      isOngoing: true,
      campaignDay,
      totalDays,
      countdownDays,
      countdownLabel: '投票日倒數 ' + countdownDays + ' 天',
      mayorId,
      mayorName,
      term,
      currentDay,
      shortApprox: '',
      nextElectionText: '',
      journalTitle: '📢 選戰階段：政見發表',
      journalSummary: '目前是選戰第 ' + campaignDay + '／' + totalDays + ' 天「政見發表」階段，距離投票日倒數 ' + countdownDays + ' 天；聽聽大家對小島的期待吧。',
      noticeLine: '📣 選戰日程提示：目前為「政見發表」階段（第 ' + campaignDay + '／' + totalDays + ' 天），投票日倒數 ' + countdownDays + ' 天。',
      festivalNote
    };
  }

  const estimate = deriveNextElectionEstimate(safeState, currentDay);
  const electedToday = Boolean(
    safeState.election
    && Number.isInteger(safeState.election.electedDay)
    && safeState.election.electedDay === currentDay
  );
  if (elPhase === 'result' || electedToday) {
    return {
      stageId: 'inauguration',
      stageLabel: '就職',
      isOngoing: false,
      campaignDay: 0,
      totalDays,
      countdownDays: 0,
      countdownLabel: '開票已圓滿落幕',
      mayorId,
      mayorName,
      term,
      currentDay,
      shortApprox: estimate.shortApprox,
      nextElectionText: estimate.detail,
      journalTitle: '👑 選戰階段：就職',
      journalSummary: '第 ' + term + ' 屆島長「' + mayorName + '」今日就職！新政見效果已同步生效，下次選舉' + estimate.shortApprox + '（無時間壓力）。',
      noticeLine: '👑 選戰日程提示：目前為「就職」階段，第 ' + term + ' 屆島長「' + mayorName + '」今日上任並展開島嶼服務！',
      festivalNote
    };
  }

  return {
    stageId: 'offseason',
    stageLabel: '非選戰期間',
    isOngoing: false,
    campaignDay: 0,
    totalDays,
    countdownDays: null,
    countdownLabel: '無固定倒數',
    mayorId,
    mayorName,
    term,
    currentDay,
    shortApprox: estimate.shortApprox,
    nextElectionText: estimate.detail,
    journalTitle: '🗓️ 選戰階段：非選戰期間',
    journalSummary: '現任島長：第 ' + term + ' 屆「' + mayorName + '」。下次選舉大約時間：' + estimate.detail + '。',
    noticeLine: '🗓️ 選戰日程提示：目前為非選戰期間，現任第 ' + term + ' 屆島長「' + mayorName + '」服務中；下次選舉' + estimate.shortApprox + '（隨時可自由開選，無時間壓力）。',
    festivalNote
  };
}

export function hallNoticeLines(baseText, state, options = {}) {
  const el = state?.election;
  const lines = [baseText];
  const ongoing = ongoingCampaignNotice(state);
  if (ongoing) lines.push(ongoing);
  if (!el) {
    lines.push('🏛️ 市政選舉公告：現任第一屆島長「胖胖」服務中，隨時可參加「🗳️ 島長選戰」角逐下一任島長！');
  } else {
    const summary = el.standings?.length
      ? '（得票一覽：' + el.standings.map(s => s.name + ' ' + s.votes + '票 ' + s.rate + '%').join('・') + '）'
      : '';
    lines.push(
      '🗳️ 第 ' + el.term + ' 屆小熊島長選舉結果公告：恭喜「' + el.mayorName + '」以 ' + el.winnerVotes + ' 票（得票率 ' + el.winnerRate + '%、平均支持度 ' + el.avgSupport + '%）當選現任島長！' + summary
    );
  }
  const schedule = buildElectionScheduleStatus(state, options);
  if (schedule?.noticeLine) {
    lines.push(schedule.noticeLine);
  }
  if (isMayorInaugurationDay(state) && (state?.ongoingElectionDay ?? 0) < 1) {
    lines.push(
      '🎉 市長就職第一天：第 ' + el.term + ' 屆島長「' + el.mayorName
      + '」今日於市政廳 3F 市長辦公室上任，新政見效果已正式開始（錯過可於手札查看摘要）。'
    );
  }
  if (Number.isInteger(state?.ongoingElectionDay) && state.ongoingElectionDay >= 1) {
    const rallyInfo = buildPolicyRallyJournalSummary(state, options);
    lines.push(
      '📢 政見發表會時刻表：選戰期間每日 ' + rallyInfo.windowsText
      + ' 在市政廳前廣場舉辦短暫政見發表（已舉行 ' + rallyInfo.triggeredCount + '／' + rallyInfo.maxPerCampaign + ' 場，自由旁觀、錯過亦可於手札回顧摘要）。'
    );
  }
  const effects = activePolicyEffectSummaries(state).map(s => `${s.icon} ${s.title}：${s.journalHint}`);
  if (effects.length) {
    lines.push('📜 現任島長施政亮點：' + effects.join(' ／ '));
  }
  const chronicle = buildMayorHistoryRecords(state);
  if (!chronicle.isEmpty) {
    const recent = chronicle.records.slice(0, 3).map(
      h => '第' + h.term + '屆「' + h.mayorName + '」（' + h.tenureDays + '天・' + h.oneLinePolicy + '）'
    ).join('；');
    lines.push('🗂️ 歷屆島長紀錄（共 ' + chronicle.totalTerms + ' 屆）：' + recent);
  } else {
    lines.push('🗂️ 歷任市長展示：目前由第一屆島長「胖胖」服務中，完成選戰後可於市政廳 2F／3F 與手札查看歷任市長紀錄。');
  }
  const todayEv = dailyEventForDay(state?.day ?? 1, state);
  if (todayEv && !todayEv.resolved) {
    lines.push('✨ 今日島嶼日常小插曲（自由參與）：' + todayEv.title + ' — ' + todayEv.hint);
  }
  return lines;
}

export const ARTISAN_TREATS = [
  { id: 'honey-croissant', shop: 'bakery', shopName: '晨光麵包店', icon: '🥐', name: '特濃蜂蜜可頌', image: 'assets/items/treats/honey-croissant.webp', bonusHearts: 2, text: '金黃酥脆、刷上島上花蜜的現烤可頌，咬下去還會掉酥皮！送給小熊能直接升溫雙倍好感。' }
];

export const DAILY_SPECIAL_SHOPS = Object.freeze(['bakery', 'grocer']);

function normalizeShopSpecialEntry(raw, shopId) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const treatId = typeof raw.treatId === 'string' ? raw.treatId.trim() : '';
  const treat = treatById(treatId);
  if (!id || !treat || treat.shop !== shopId) return null;
  const headline = typeof raw.headline === 'string' && raw.headline.trim() ? raw.headline.trim() : treat.name;
  const surpriseNote = typeof raw.surpriseNote === 'string' && raw.surpriseNote.trim()
    ? raw.surpriseNote.trim()
    : '今日特選驚喜：老闆免費招待，歡迎帶去分享給島上小熊！';
  const flavorText = typeof raw.flavorText === 'string' && raw.flavorText.trim()
    ? raw.flavorText.trim()
    : treat.text;
  const bearComments = {};
  if (raw.bearComments && typeof raw.bearComments === 'object' && !Array.isArray(raw.bearComments)) {
    for (const bearId of VALID_BEAR_IDS) {
      if (!Object.hasOwn(raw.bearComments, bearId)) continue;
      const line = raw.bearComments[bearId];
      if (typeof line === 'string' && line.trim()) bearComments[bearId] = line.trim();
    }
  }
  return { id, treatId: treat.id, treat, headline, surpriseNote, flavorText, bearComments };
}

/** Deterministically pick today's featured special for bakery or grocer from data-driven menu items. */
export function dailyShopSpecial(shopId, day = 1, specialsOverride) {
  if (!DAILY_SPECIAL_SHOPS.includes(shopId)) return null;
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const data = specialsOverride !== undefined ? specialsOverride : getShopSpecials();
  const shopsObj = data?.shops && typeof data.shops === 'object' && !Array.isArray(data.shops) ? data.shops : null;
  const rawList = shopsObj && Object.hasOwn(shopsObj, shopId) && Array.isArray(shopsObj[shopId])
    ? shopsObj[shopId]
    : [];
  let list = rawList.map(entry => normalizeShopSpecialEntry(entry, shopId)).filter(Boolean);
  if (!list.length) {
    list = SHOP_TREATS.filter(t => t.shop === shopId).map(t => ({
      id: `${shopId}-fallback-${t.id}`,
      treatId: t.id,
      treat: t,
      headline: t.name,
      surpriseNote: '今日特選驚喜：老闆免費招待這份當日招牌點心！',
      flavorText: t.text,
      bearComments: {}
    }));
  }
  if (!list.length) return null;
  const offset = shopId === 'grocer' ? 1 : 0;
  const picked = list[(safeDay - 1 + offset) % list.length];
  const badge = typeof data?.badge === 'string' && data.badge.trim() ? data.badge.trim() : '今日特選';
  return {
    id: picked.id,
    shop: shopId,
    shopName: picked.treat.shopName,
    badge,
    day: safeDay,
    treatId: picked.treatId,
    treat: picked.treat,
    headline: picked.headline,
    surpriseNote: picked.surpriseNote,
    flavorText: picked.flavorText,
    bearComments: picked.bearComments
  };
}

/** Return today's featured specials for both bakery and grocer in deterministic display order. */
export function dailyShopSpecialsForDay(day = 1, specialsOverride) {
  return DAILY_SPECIAL_SHOPS.map(shopId => dailyShopSpecial(shopId, day, specialsOverride)).filter(Boolean);
}

/** Format today's bakery & grocer specials with claim status for the journal notebook UI. */
export function getDailyShopSpecialsSummary(state = {}, specialsOverride) {
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const claimedIds = Array.isArray(state?.shopClaimedToday) ? state.shopClaimedToday : [];
  const cafePolicy = hasMayorPolicy(state, 'cafe');
  const specials = dailyShopSpecialsForDay(day, specialsOverride).map(special => {
    const claimedCount = claimedIds.filter(id => id === special.shop).length;
    const maxClaims = special.shop === 'bakery' && cafePolicy ? 2 : 1;
    return {
      ...special,
      claimedCount,
      maxClaims,
      claimed: claimedCount >= maxClaims
    };
  });
  return {
    day,
    badge: specials[0]?.badge ?? '今日特選',
    specials
  };
}

/** Pick a personality-matched resident comment about today's bakery or grocer daily special. */
export function pickShopSpecialLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const explicitShop = DAILY_SPECIAL_SHOPS.includes(options?.shopId) ? options.shopId : null;
  const roomShop = DAILY_SPECIAL_SHOPS.includes(options?.room) ? options.room : null;
  const bearOffset = bearId.charCodeAt(bearId.length - 1) || 0;

  let targetShop = explicitShop ?? roomShop;
  if (!targetShop) {
    const shouldMention = Boolean(options?.includeShopSpecial)
      || (minutes >= 480 && minutes < 1080 && Math.abs(day + Math.floor(minutes / 240) + bearOffset) % 4 === 0);
    if (!shouldMention) return null;
    targetShop = DAILY_SPECIAL_SHOPS[Math.abs(day + bearOffset) % DAILY_SPECIAL_SHOPS.length];
  }

  const special = dailyShopSpecial(targetShop, day, options?.specials);
  if (!special) return null;
  const comment = Object.hasOwn(special.bearComments, bearId) ? special.bearComments[bearId] : null;
  if (comment) return comment;
  return `今天 ${special.shopName} 的今日特選是 ${special.treat.icon} ${special.treat.name}（${special.headline}）呢！`;
}

export function dailyTreatForShop(shopId, day = 1) {
  if (DAILY_SPECIAL_SHOPS.includes(shopId)) {
    return dailyShopSpecial(shopId, day)?.treat ?? null;
  }
  const list = SHOP_TREATS.filter(t => t.shop === shopId);
  if (!list.length) return null;
  return list[(Math.max(1, day) - 1) % list.length];
}

export function treatById(id) {
  return SHOP_TREATS.find(t => t.id === id) ?? ARTISAN_TREATS.find(t => t.id === id) ?? null;
}

export const SHOP_PERIOD_ORDER = Object.freeze(['morning', 'afternoon', 'evening', 'night']);

export const SHOP_PERIOD_LABELS = Object.freeze({
  morning: '早上',
  afternoon: '下午',
  evening: '傍晚',
  night: '夜裡'
});

export const SHOP_PERIOD_MENUS = Object.freeze({
  cafe: Object.freeze({
    morning: Object.freeze({
      period: 'morning',
      periodLabel: '早上',
      description: '晨光灑進海窗時，吧檯剛煮好第一壺暖呼呼的奶泡拿鐵，配著海風剛好醒醒神。',
      treatId: 'sea-latte'
    }),
    afternoon: Object.freeze({
      period: 'afternoon',
      periodLabel: '下午',
      description: '午後陽光把木桌曬得暖洋洋的，很適合點一杯甘甜花茶靠窗慢慢歇腳。',
      treatId: 'chamomile-tea'
    }),
    evening: Object.freeze({
      period: 'evening',
      periodLabel: '傍晚',
      description: '夕陽把海灣染成琥珀色時，帶著微鹹海風香氣的溫熱拿鐵最撫慰人心。',
      treatId: 'sea-latte'
    }),
    night: Object.freeze({
      period: 'night',
      periodLabel: '夜裡',
      description: '夜燈亮起後店裡安靜下來，喝一口溫潤的洋甘菊熱茶，肩膀也能跟著放鬆。',
      treatId: 'chamomile-tea'
    })
  }),
  bakery: Object.freeze({
    morning: Object.freeze({
      period: 'morning',
      periodLabel: '早上',
      description: '清晨磚窯剛升起暖氣，第一盤鬆軟肉桂捲的甜香正沿著木架慢慢散開。',
      treatId: 'cinnamon-roll'
    }),
    afternoon: Object.freeze({
      period: 'afternoon',
      periodLabel: '下午',
      description: '下午茶時分烤盤滋滋作響，刷上花蜜的酥脆可頌正是最受小熊歡迎的點心。',
      treatId: 'honey-croissant'
    }),
    evening: Object.freeze({
      period: 'evening',
      periodLabel: '傍晚',
      description: '傍晚微風涼涼的時候，剛抹好草莓果醬的金黃厚片吐司最適合配茶慢嚐。',
      treatId: 'strawberry-toast'
    }),
    night: Object.freeze({
      period: 'night',
      periodLabel: '夜裡',
      description: '夜色悄悄降臨後，磚窯還留著淡淡餘溫，帶一份溫柔糖霜肉桂捲回木屋剛剛好。',
      treatId: 'cinnamon-roll'
    })
  }),
  grocer: Object.freeze({
    morning: Object.freeze({
      period: 'morning',
      periodLabel: '早上',
      description: '早晨剛擦亮一排小玻璃罐，酸酸甜甜的手工檸檬糖在陽光下透出亮晶晶的顏色。',
      treatId: 'lemon-drop'
    }),
    afternoon: Object.freeze({
      period: 'afternoon',
      periodLabel: '下午',
      description: '午後海岸散步正暖和，搖一搖叮咚作響的淺藍彈珠汽水喝起來最清爽。',
      treatId: 'shell-soda'
    }),
    evening: Object.freeze({
      period: 'evening',
      periodLabel: '傍晚',
      description: '黃昏吹起微涼海風，往口袋裡放幾顆蜂蜜檸檬水果糖，慢慢走回廣場很愜意。',
      treatId: 'lemon-drop'
    }),
    night: Object.freeze({
      period: 'night',
      periodLabel: '夜裡',
      description: '夜晚路燈映在店前木架上，淺海藍的彈珠汽水瓶裡還閃著像星光一樣的小氣泡。',
      treatId: 'shell-soda'
    })
  })
});

/**
 * Resolve a shop's cozy time-of-day menu recommendation from existing periodFromMinutes() boundaries.
 */
export function shopMenuForPeriod(shopId, minutes = 495) {
  if (typeof shopId !== 'string' || !Object.hasOwn(SHOP_PERIOD_MENUS, shopId)) return null;
  const period = periodFromMinutes(minutes);
  const shopMenus = SHOP_PERIOD_MENUS[shopId];
  const entry = shopMenus && Object.hasOwn(shopMenus, period) ? shopMenus[period] : null;
  if (!entry) return null;
  const treat = treatById(entry.treatId);
  if (!treat || treat.shop !== shopId) return null;
  const periodLabel = SHOP_PERIOD_LABELS[period] ?? entry.periodLabel;
  return {
    shop: shopId,
    period,
    periodLabel,
    description: entry.description,
    treatId: treat.id,
    treat,
    line: `🕰️ ${periodLabel}菜單：${entry.description}（推薦：${treat.icon} ${treat.name}）`
  };
}

export function dailyWishForBear(bearId, day = 1) {
  const offset = bearId === 'bear-01' ? 0 : bearId === 'bear-02' ? 1 : bearId === 'bear-03' ? 2 : bearId === 'bear-04' ? 3 : 4;
  return SHOP_TREATS[(Math.max(1, day) - 1 + offset) % SHOP_TREATS.length];
}

export function giftReaction(bear, treat, isWish, level, unlockedKeepsake) {
  const lines = [];
  if (isWish) {
    lines.push('哇！！這正好是我今天最想吃的 ' + treat.icon + ' ' + treat.name + '！你怎麼知道我的心願～');
  } else {
    lines.push('謝謝你的 ' + treat.icon + ' ' + treat.name + '！聞起來好香喔，我會好好享用的 ✿');
  }
  if (unlockedKeepsake) {
    lines.push('和你在一起的每一天都好開心！這份 ' + unlockedKeepsake.icon + '「' + unlockedKeepsake.name + '」送給你作紀念，已經放進你的手札囉！');
  } else {
    const hearts = '♥'.repeat(level) + '♡'.repeat(Math.max(0, 5 - level));
    lines.push('和 ' + bear.name + ' 的好感度提升了！目前友誼：' + hearts);
  }
  return lines;
}

export function residentSchedule(state, indoors = false) {
  const minutes = state.minutes ?? 495;
  const night = minutes >= 1200 || minutes < 360;
  const rain = state.weather === 'rain';
  const base = rain
    ? { speed: 24, segmentSeconds: 8.5, pauseSeconds: 4.8 }
    : night
      ? { speed: 26, segmentSeconds: 8.0, pauseSeconds: 4.5 }
      : { speed: 42, segmentSeconds: 6.0, pauseSeconds: 2.4 };
  if (!indoors) return base;
  return {
    speed: Math.round(base.speed * 0.65),
    segmentSeconds: base.segmentSeconds * 1.35,
    pauseSeconds: Number((base.pauseSeconds * 1.65).toFixed(2))
  };
}

export const FOUNTAIN_FORTUNES = [
  { id: 'fishing', label: '大吉・海風豐收籤', tip: '海神眷顧著木棧道！今日在南岸碼頭釣到大魚與稀有漂流瓶的機率提升了。' },
  { id: 'baking', label: '大吉・金黃麥香籤', tip: '爐火特別溫柔的一天！去晨光麵包店烤一份特級可頌送給小熊吧。' },
  { id: 'friendship', label: '吉・暖心茶話籤', tip: '小熊們今天心情特別好，帶著手作點心拜訪朋友會收到滿滿笑容喔！' },
  { id: 'explore', label: '吉・環島漫步籤', tip: '陽光灑在環島步道上，今天很適合帶明信片相機拍下喜歡的角落。' }
];

export function residentPairKey(bearA, bearB) {
  if (!VALID_BEAR_IDS.has(bearA) || !VALID_BEAR_IDS.has(bearB) || bearA === bearB) return null;
  return bearA < bearB ? `${bearA}:${bearB}` : `${bearB}:${bearA}`;
}

export function encounterTimingFor(interactionsOverride) {
  const data = interactionsOverride !== undefined ? interactionsOverride : getResidentInteractions();
  const cooldownMinutes = Number.isFinite(data?.cooldownMinutes) && data.cooldownMinutes > 0
    ? data.cooldownMinutes
    : DEFAULT_ENCOUNTER_COOLDOWN_MINUTES;
  const encounterDistance = Number.isFinite(data?.encounterDistance) && data.encounterDistance > 0
    ? data.encounterDistance
    : DEFAULT_ENCOUNTER_DISTANCE;
  const turnDurationSeconds = Number.isFinite(data?.turnDurationSeconds) && data.turnDurationSeconds > 0
    ? data.turnDurationSeconds
    : DEFAULT_ENCOUNTER_TURN_SECONDS;
  return { cooldownMinutes, encounterDistance, turnDurationSeconds };
}

export function encounterBucket(state, cooldownMinutes = DEFAULT_ENCOUNTER_COOLDOWN_MINUTES) {
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = normalizeScheduleMinutes(state?.minutes);
  const mins = Number.isFinite(cooldownMinutes) && cooldownMinutes > 0 ? cooldownMinutes : DEFAULT_ENCOUNTER_COOLDOWN_MINUTES;
  return {
    day,
    minutes,
    bucket: Math.floor(minutes / mins),
    totalMinutes: (day - 1) * 1440 + minutes
  };
}

function isWithinCooldownWindow(prev, state, cooldownMinutes) {
  if (!prev || !Number.isFinite(prev.minutes)) return false;
  const mins = Number.isFinite(cooldownMinutes) && cooldownMinutes > 0 ? cooldownMinutes : 0;
  if (mins <= 0) return false;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const prevDay = Number.isInteger(prev.day) && prev.day >= 1 ? prev.day : 1;
  const curM = normalizeScheduleMinutes(state?.minutes);
  const prevM = normalizeScheduleMinutes(prev.minutes);
  if (day === prevDay) {
    return ((curM - prevM + 1440) % 1440) < mins;
  }
  if (day > prevDay) {
    const elapsed = (day - prevDay) * 1440 + (curM - prevM);
    return elapsed >= 0 && elapsed < mins;
  }
  return false;
}

export function isEncounterOnCooldown(pairKey, state, cooldownMap, cooldownMinutes = DEFAULT_ENCOUNTER_COOLDOWN_MINUTES) {
  if (!pairKey || !cooldownMap) return false;
  const prev = cooldownMap instanceof Map
    ? cooldownMap.get(pairKey)
    : (Object.hasOwn(cooldownMap, pairKey) ? cooldownMap[pairKey] : null);
  const mins = Number.isFinite(cooldownMinutes) && cooldownMinutes > 0 ? cooldownMinutes : DEFAULT_ENCOUNTER_COOLDOWN_MINUTES;
  return isWithinCooldownWindow(prev, state, mins);
}

export function canResidentInteract(bearId, state, context = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return false;
  if (context.talkingBearId === bearId || context.playerBearId === bearId) return false;
  if (context.isSeated || context.isSleeping || context.isTransitioning) return false;
  const act = residentActivityFor(bearId, state, context.schedules);
  if (act.source === 'night' || act.idleType === 'sleep') return false;
  if (act.source === 'mayor' || act.seated) return false;
  return true;
}

const RELATIONSHIP_EVENT_CADENCE_DAYS = 4;
const RELATIONSHIP_EVENT_MIN_DAY = 3;

function normalizeExchangeLines(exchange, bearA, bearB, maxLines = 5) {
  if (!exchange || !Array.isArray(exchange.lines)) return null;
  const validLines = exchange.lines
    .filter(item => item
      && (item.speaker === bearA || item.speaker === bearB)
      && typeof item.text === 'string'
      && item.text.trim().length > 0)
    .slice(0, maxLines)
    .map(item => ({ speaker: item.speaker, text: item.text.trim() }));
  return validLines.length >= 2 ? validLines : null;
}

function hashPairKey(pairKey) {
  return [...pairKey].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0);
}

function normalizeRelationshipEvents(rawList, bearA, bearB) {
  if (!Array.isArray(rawList)) return [];
  const valid = [];
  for (let i = 0; i < rawList.length; i++) {
    const raw = rawList[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const lines = normalizeExchangeLines(raw, bearA, bearB, 6);
    if (!lines || lines.length < 4 || lines.length > 6) continue;
    let alternates = true;
    for (let k = 1; k < lines.length; k++) {
      if (lines[k].speaker === lines[k - 1].speaker) {
        alternates = false;
        break;
      }
    }
    if (!alternates) continue;
    const speakers = new Set(lines.map(l => l.speaker));
    if (!speakers.has(bearA) || !speakers.has(bearB)) continue;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `rel-event-${i + 1}`;
    const theme = typeof raw.theme === 'string' && raw.theme.trim() ? raw.theme.trim() : 'misunderstanding-reconcile';
    const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : null;
    valid.push({ id, theme, title, lines });
  }
  return valid;
}

/**
 * Deterministically resolve a pair's relationship misunderstanding-and-reconciliation event for a given day.
 * Returns null on non-event days, for invalid/unknown pairs, or when event data is missing/malformed.
 */
export function relationshipEventForDay(bearA, bearB, day = 1, interactionsOverride) {
  const pairKey = residentPairKey(bearA, bearB);
  if (!pairKey) return null;
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  if (safeDay < RELATIONSHIP_EVENT_MIN_DAY) return null;

  const data = interactionsOverride !== undefined ? interactionsOverride : getResidentInteractions();
  const relMap = data && typeof data.relationshipEvents === 'object' && !Array.isArray(data.relationshipEvents)
    ? data.relationshipEvents
    : null;
  if (!relMap || !Object.hasOwn(relMap, pairKey)) return null;

  const [idA, idB] = pairKey.split(':');
  const pool = normalizeRelationshipEvents(relMap[pairKey], idA, idB);
  if (!pool.length) return null;

  const hash = hashPairKey(pairKey);
  if ((safeDay + hash) % RELATIONSHIP_EVENT_CADENCE_DAYS !== 0) return null;

  const cycle = Math.floor((safeDay - RELATIONSHIP_EVENT_MIN_DAY) / RELATIONSHIP_EVENT_CADENCE_DAYS);
  const chosen = pool[(cycle + hash) % pool.length];
  return {
    pairKey,
    day: safeDay,
    id: chosen.id,
    theme: chosen.theme,
    title: chosen.title,
    lines: chosen.lines
  };
}

export function isRelationshipEventDay(bearA, bearB, day = 1, interactionsOverride) {
  return Boolean(relationshipEventForDay(bearA, bearB, day, interactionsOverride));
}

/**
 * Pick a pair's relationship event for an encounter when today is that pair's event day
 * and the encounter cadence allows it (not every day, not every encounter bucket).
 */
export function pickRelationshipEvent(bearA, bearB, state = {}, interactionsOverride, options = {}) {
  const data = interactionsOverride !== undefined ? interactionsOverride : getResidentInteractions();
  const { cooldownMinutes } = encounterTimingFor(data);
  const { day, bucket } = encounterBucket(state, cooldownMinutes);
  const event = relationshipEventForDay(bearA, bearB, day, data);
  if (!event) return null;

  const room = typeof options?.room === 'string' && options.room.trim() ? options.room.trim() : null;
  if (isSunnyNightOutdoors(state, room)) return null;

  if (options?.forceRelationshipEvent === false) return null;
  const hash = hashPairKey(event.pairKey);
  if (options?.forceRelationshipEvent !== true && (bucket + hash) % 2 !== 0) {
    return null;
  }
  return event;
}

function selectEncounterPool(rawList, bearA, bearB, { weather, period, room } = {}) {
  if (!Array.isArray(rawList)) return [];
  const validExchanges = rawList
    .map(ex => ({
      weather: typeof ex?.weather === 'string' ? ex.weather : null,
      period: typeof ex?.period === 'string' ? ex.period : null,
      room: typeof ex?.room === 'string' ? ex.room : null,
      theme: typeof ex?.theme === 'string' && ex.theme.trim() ? ex.theme.trim() : null,
      lines: normalizeExchangeLines(ex, bearA, bearB)
    }))
    .filter(ex => ex.lines);

  const contextMatched = validExchanges.filter(ex =>
    (ex.weather || ex.period || ex.room)
    && (!ex.weather || ex.weather === weather)
    && (!ex.period || ex.period === period)
    && (!ex.room || (room && ex.room === room))
  );
  const general = validExchanges.filter(ex => !ex.weather && !ex.period && !ex.room);
  return contextMatched.length ? contextMatched : (general.length ? general : validExchanges);
}

function pickPoolExchange(pool, pairKey, day, bucket) {
  const hash = hashPairKey(pairKey);
  return pool[(day + bucket + hash) % pool.length];
}

export function hasSpecialEncounterPair(bearA, bearB, interactionsOverride) {
  const pairKey = residentPairKey(bearA, bearB);
  if (!pairKey) return false;
  const data = interactionsOverride !== undefined ? interactionsOverride : getResidentInteractions();
  const specialPairs = data && typeof data.specialPairs === 'object' && data.specialPairs !== null
    ? data.specialPairs
    : null;
  if (!specialPairs || !Object.hasOwn(specialPairs, pairKey) || !Array.isArray(specialPairs[pairKey])) {
    return false;
  }
  return specialPairs[pairKey].some(ex => Boolean(normalizeExchangeLines(ex, bearA, bearB)));
}

function buildStargazeEncounterExchange(pairKey, state, room, poolLength, day, bucket, options = {}) {
  if (!isSunnyNightOutdoors(state, room)) return null;
  const data = options && Object.hasOwn(options, 'stargazeDialogues')
    ? options.stargazeDialogues
    : getStargazeDialogues();
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const bearsMap = Object.hasOwn(data, 'bears') && data.bears && typeof data.bears === 'object' ? data.bears : null;
  if (!bearsMap) return null;

  const [idA, idB] = pairKey.split(':');
  const choicesA = Object.hasOwn(bearsMap, idA) ? normalizeLineChoices(bearsMap[idA]) : [];
  const choicesB = Object.hasOwn(bearsMap, idB) ? normalizeLineChoices(bearsMap[idB]) : [];
  if (!choicesA.length || !choicesB.length) return null;

  const [firstId, secondId] = (day + bucket) % 2 === 0 ? [idA, idB] : [idB, idA];
  const firstChoices = firstId === idA ? choicesA : choicesB;
  const secondChoices = secondId === idA ? choicesA : choicesB;
  const cycle = Math.floor((day + bucket) / Math.max(1, poolLength + 1));
  return {
    weather: 'sunny',
    period: 'night',
    room: null,
    theme: 'stargaze',
    lines: [
      { speaker: firstId, text: firstChoices[Math.abs(cycle) % firstChoices.length] },
      { speaker: secondId, text: secondChoices[Math.abs(cycle + 1) % secondChoices.length] },
      { speaker: firstId, text: firstChoices[Math.abs(cycle + 2) % firstChoices.length] }
    ]
  };
}

export function pickEncounterDialogue(bearA, bearB, state, interactionsOverride, options = {}) {
  const pairKey = residentPairKey(bearA, bearB);
  if (!pairKey) return null;
  const data = interactionsOverride !== undefined ? interactionsOverride : getResidentInteractions();
  const { cooldownMinutes, turnDurationSeconds } = encounterTimingFor(data);
  const { day, minutes, bucket } = encounterBucket(state, cooldownMinutes);
  const period = periodFromMinutes(minutes);
  const weather = ['sunny', 'cloudy', 'rain'].includes(state?.weather) ? state.weather : 'sunny';
  const room = typeof options?.room === 'string' && options.room.trim() ? options.room.trim() : null;
  const context = { weather, period, room };

  const relEvent = pickRelationshipEvent(bearA, bearB, state, data, options);
  if (relEvent) {
    return {
      pairKey,
      day,
      minutes,
      bucket,
      weather,
      period,
      turnDurationSeconds,
      isSpecialPair: hasSpecialEncounterPair(bearA, bearB, data),
      exchangeSource: 'relationship',
      relationshipEventId: relEvent.id,
      theme: relEvent.theme,
      title: relEvent.title,
      lines: relEvent.lines
    };
  }

  const specialPairs = data && typeof data.specialPairs === 'object' && data.specialPairs !== null ? data.specialPairs : null;
  const rawSpecialList = specialPairs && Object.hasOwn(specialPairs, pairKey) && Array.isArray(specialPairs[pairKey])
    ? specialPairs[pairKey]
    : [];
  const specialPool = selectEncounterPool(rawSpecialList, bearA, bearB, context);
  if (specialPool.length) {
    const stargazeEx = buildStargazeEncounterExchange(pairKey, state, room, specialPool.length, day, bucket, options);
    const pool = stargazeEx ? [...specialPool, stargazeEx] : specialPool;
    const chosen = pickPoolExchange(pool, pairKey, day, bucket);
    return {
      pairKey,
      day,
      minutes,
      bucket,
      weather,
      period,
      turnDurationSeconds,
      isSpecialPair: true,
      exchangeSource: 'special',
      theme: chosen.theme,
      lines: chosen.lines
    };
  }

  const pairs = data && typeof data.pairs === 'object' && data.pairs !== null ? data.pairs : null;
  const rawList = pairs && Object.hasOwn(pairs, pairKey) && Array.isArray(pairs[pairKey]) ? pairs[pairKey] : [];
  const generalPool = selectEncounterPool(rawList, bearA, bearB, context);
  if (generalPool.length) {
    const stargazeEx = buildStargazeEncounterExchange(pairKey, state, room, generalPool.length, day, bucket, options);
    const pool = stargazeEx ? [...generalPool, stargazeEx] : generalPool;
    const chosen = pickPoolExchange(pool, pairKey, day, bucket);
    return {
      pairKey,
      day,
      minutes,
      bucket,
      weather,
      period,
      turnDurationSeconds,
      isSpecialPair: false,
      exchangeSource: 'general',
      theme: chosen.theme,
      lines: chosen.lines
    };
  }

  // Safe fallback when interaction asset data is missing or incomplete
  const [firstId, secondId] = (day + bucket) % 2 === 0 ? [bearA, bearB] : [bearB, bearA];
  const fbMap = data && typeof data.fallback === 'object' && data.fallback !== null ? data.fallback : null;
  const firstGreet = (fbMap && Object.hasOwn(fbMap, firstId) && typeof fbMap[firstId]?.greet === 'string' && fbMap[firstId].greet.trim())
    || SAFE_INTERACTION_FALLBACK[firstId]?.greet
    || '嗨！今天在島上遇見真開心。';
  const secondReply = (fbMap && Object.hasOwn(fbMap, secondId) && typeof fbMap[secondId]?.reply === 'string' && fbMap[secondId].reply.trim())
    || SAFE_INTERACTION_FALLBACK[secondId]?.reply
    || '是呀，一起慢慢散步吧！';
  const firstFollow = (fbMap && Object.hasOwn(fbMap, firstId) && typeof fbMap[firstId]?.follow === 'string' && fbMap[firstId].follow.trim())
    || SAFE_INTERACTION_FALLBACK[firstId]?.follow
    || '那就照自己的步調逛逛這座島吧。';
  return {
    pairKey,
    day,
    minutes,
    bucket,
    weather,
    period,
    turnDurationSeconds,
    isSpecialPair: false,
    exchangeSource: 'fallback',
    theme: null,
    lines: [
      { speaker: firstId, text: firstGreet },
      { speaker: secondId, text: secondReply },
      { speaker: firstId, text: firstFollow }
    ]
  };
}

export function isOutdoorRoom(room) {
  return typeof room === 'string' && OUTDOOR_ROOMS.has(room);
}

export function companionStrollTimingFor(interactionsOverride) {
  const data = interactionsOverride !== undefined ? interactionsOverride : getResidentInteractions();
  const chance = Number.isFinite(data?.companionStrollChance) && data.companionStrollChance >= 0 && data.companionStrollChance <= 1
    ? data.companionStrollChance
    : DEFAULT_COMPANION_STROLL_CHANCE;
  const distance = Number.isFinite(data?.companionStrollDistance) && data.companionStrollDistance > 0
    ? data.companionStrollDistance
    : DEFAULT_COMPANION_STROLL_DISTANCE;
  const maxSeconds = Number.isFinite(data?.companionStrollMaxSeconds) && data.companionStrollMaxSeconds > 0
    ? data.companionStrollMaxSeconds
    : DEFAULT_COMPANION_STROLL_MAX_SECONDS;
  return { chance, distance, maxSeconds };
}

function hashCompanionSeed(pairKey, day, bucket) {
  const raw = `${pairKey}:${day}:${bucket}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h = Math.imul(h ^ raw.charCodeAt(i), 16777619) >>> 0;
  }
  return h;
}

/**
 * Deterministically decide whether two residents who just finished an outdoor encounter
 * should stroll side-by-side for a short segment before returning to their schedules.
 */
export function evaluateCompanionStroll(bearA, bearB, state, options = {}) {
  const pairKey = residentPairKey(bearA, bearB);
  if (!pairKey) return null;
  const room = options.room ?? null;
  if (!isOutdoorRoom(room)) return null;

  const [idA, idB] = pairKey.split(':');
  const seatedMap = { [bearA]: Boolean(options.isSeatedA), [bearB]: Boolean(options.isSeatedB) };
  const sleepingMap = { [bearA]: Boolean(options.isSleepingA), [bearB]: Boolean(options.isSleepingB) };
  const transMap = { [bearA]: Boolean(options.isTransitioningA), [bearB]: Boolean(options.isTransitioningB) };
  const talkingBearId = options.talkingBearId ?? null;
  const playerBearId = options.playerBearId ?? state?.player ?? null;

  if (!canResidentInteract(idA, state, {
    talkingBearId,
    playerBearId,
    isSeated: seatedMap[idA],
    isSleeping: sleepingMap[idA],
    isTransitioning: transMap[idA],
    schedules: options.schedules
  })) {
    return null;
  }
  if (!canResidentInteract(idB, state, {
    talkingBearId,
    playerBearId,
    isSeated: seatedMap[idB],
    isSleeping: sleepingMap[idB],
    isTransitioning: transMap[idB],
    schedules: options.schedules
  })) {
    return null;
  }

  const actA = residentActivityFor(idA, state, options.schedules);
  const actB = residentActivityFor(idB, state, options.schedules);
  if (actA.room !== room || actB.room !== room) return null;

  const { cooldownMinutes } = encounterTimingFor(options.interactions);
  const timing = companionStrollTimingFor(options.interactions);
  const seedState = options.decisionState ?? state;
  const { day, minutes, bucket } = encounterBucket(seedState, cooldownMinutes);
  const seed = hashCompanionSeed(pairKey, day, bucket);
  const roll = (seed % 1000) / 1000;
  if (roll >= timing.chance) return null;

  return {
    pairKey,
    bearA: idA,
    bearB: idB,
    room,
    day,
    minutes,
    bucket,
    directionSeed: (seed >>> 10) % 8,
    distance: timing.distance,
    maxDuration: timing.maxSeconds
  };
}

export function evaluateResidentEncounter(candidates, state, options = {}) {
  if (!Array.isArray(candidates) || candidates.length < 2) return null;
  const {
    currentRoom = null,
    talkingBearId = null,
    playerBearId = state?.player ?? null,
    cooldownMap = null,
    floorScale = 1,
    schedules = undefined,
    interactions = undefined
  } = options;
  const timing = encounterTimingFor(interactions);
  const distanceThreshold = Number.isFinite(options.distanceThreshold) && options.distanceThreshold > 0
    ? options.distanceThreshold
    : timing.encounterDistance;
  const cooldownMinutes = Number.isFinite(options.cooldownMinutes) && options.cooldownMinutes > 0
    ? options.cooldownMinutes
    : timing.cooldownMinutes;

  const eligible = candidates
    .filter(c => c
      && VALID_BEAR_IDS.has(c.bearId)
      && typeof c.room === 'string'
      && (!currentRoom || c.room === currentRoom)
      && Number.isFinite(c.x)
      && Number.isFinite(c.y)
      && canResidentInteract(c.bearId, state, {
        talkingBearId,
        playerBearId,
        isSeated: Boolean(c.isSeated),
        isSleeping: Boolean(c.isSleeping),
        isTransitioning: Boolean(c.isTransitioning),
        schedules
      }))
    .sort((a, b) => (a.bearId < b.bearId ? -1 : a.bearId > b.bearId ? 1 : 0));

  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const a = eligible[i];
      const b = eligible[j];
      if (a.room !== b.room) continue;
      const dist = Math.hypot(a.x - b.x, (a.y - b.y) * floorScale);
      if (dist > distanceThreshold) continue;
      const pairKey = residentPairKey(a.bearId, b.bearId);
      if (!pairKey || isEncounterOnCooldown(pairKey, state, cooldownMap, cooldownMinutes)) continue;
      const dialogue = pickEncounterDialogue(a.bearId, b.bearId, state, interactions, {
        room: a.room,
        ...(options && Object.hasOwn(options, 'stargazeDialogues') ? { stargazeDialogues: options.stargazeDialogues } : {})
      });
      if (!dialogue) continue;
      return {
        ...dialogue,
        bearA: a.bearId,
        bearB: b.bearId,
        room: a.room,
        distance: dist
      };
    }
  }
  return null;
}

const WALK_CHALLENGE_BEAR_IDS = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];

const SAFE_WALK_CHALLENGE_FALLBACK = {
  weatherNotes: {
    sunny: '陽光把整條環島步道照得暖洋洋的，每一步都像走在繪本裡。',
    cloudy: '微涼的雲影替海岸步道遮出柔和光線，沿路吹風散步格外輕鬆。',
    rain: '細雨替草地與石板路添了一層水彩光澤，慢慢走完這圈更有成就感。'
  },
  periodNotes: {
    morning: '清晨微風裡帶著草木香氣，真是美好的一天開端！',
    afternoon: '午後陽光與海浪節奏剛剛好，邊散步邊聽見島上的日常聲音。',
    evening: '暮色把燈塔與屋頂染成暖橘色，走完這圈剛好趕上溫柔黃昏。',
    night: '夜燈與星光沿著步道一路亮起，安靜完成夜間散步別有一番滋味。'
  },
  bears: {
    'bear-01': { name: '小濤', line: '原來不知不覺走完了 5 個環島檢查點呀……下次再一起慢慢看風景吧。' },
    'bear-02': { name: '胖胖', line: '慢慢走完一圈真是太幸福了，先坐下來喝口茶歇歇腳吧。' },
    'bear-03': { name: '紅毛熊美美', line: '沿路的光影跟小花都像水彩畫一樣美對吧？恭喜你走完一圈呢。' },
    'bear-04': { name: '哈瑞寶小熊', line: '……嗯，照著自己的節奏走完一整圈，真安心。' },
    'bear-05': { name: 'zion', line: '哇！5 個檢查點全都集滿啦！環島散步大冒險超級成功！' }
  }
};

/** Create sequential 5-checkpoint walk challenge session state from route points. */
export function createWalkChallengeSession(marathonPoints, checkpointDefs = MARATHON_CHECKPOINT_INDICES) {
  if (!Array.isArray(marathonPoints) || !Array.isArray(checkpointDefs) || !checkpointDefs.length) return null;
  const checkpoints = [];
  for (const cp of checkpointDefs) {
    const pt = marathonPoints[cp?.index];
    if (!Array.isArray(pt) || pt.length < 2 || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;
    checkpoints.push({ ...cp, point: [pt[0], pt[1]] });
  }
  return { step: 0, elapsed: 0, checkpoints };
}

/** Advance walk challenge sequentially; skips out-of-order checkpoints until the current target is reached. */
export function advanceWalkChallenge(session, x, y, dt = 0, threshold = 28) {
  if (!session || !Array.isArray(session.checkpoints) || !session.checkpoints.length) {
    return { status: 'invalid' };
  }
  const total = session.checkpoints.length;
  if (!Number.isInteger(session.step) || session.step < 0 || session.step >= total) {
    return { status: 'invalid' };
  }
  const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0;
  session.elapsed = (Number.isFinite(session.elapsed) && session.elapsed >= 0 ? session.elapsed : 0) + safeDt;
  const cp = session.checkpoints[session.step];
  if (!cp || !Array.isArray(cp.point) || !Number.isFinite(x) || !Number.isFinite(y)) {
    return { status: 'progress', step: session.step, total, checkpoint: cp, nextCheckpoint: cp, elapsed: session.elapsed };
  }
  const dist = Math.hypot(x - cp.point[0], y - cp.point[1]);
  if (dist >= threshold) {
    return { status: 'progress', step: session.step, total, checkpoint: cp, nextCheckpoint: cp, elapsed: session.elapsed };
  }
  session.step += 1;
  if (session.step >= total) {
    const rounded = Math.round(session.elapsed * 10) / 10;
    const finalTime = rounded > 0 ? rounded : 0.1;
    return { status: 'completed', step: session.step, total, checkpoint: cp, nextCheckpoint: null, elapsed: session.elapsed, finalTime };
  }
  const nextCheckpoint = session.checkpoints[session.step];
  return { status: 'checkpoint', step: session.step, total, checkpoint: cp, nextCheckpoint, elapsed: session.elapsed };
}

/** Derive consistent walk challenge completion count and best time from save state (backward-compatible). */
export function walkChallengeStats(state) {
  const bestTime = Number.isFinite(state?.bestRun) && state.bestRun > 0 ? Math.round(state.bestRun * 10) / 10 : null;
  const runCount = Array.isArray(state?.marathonRuns) ? state.marathonRuns.length : 0;
  const rawCount = Number.isInteger(state?.marathonCount) && state.marathonCount >= 0 ? state.marathonCount : 0;
  const count = Math.max(rawCount, runCount, bestTime ? 1 : 0);
  return { count, bestTime };
}

/** Format cozy walk challenge summary string for notebook / HUD views. */
export function formatWalkChallengeStatus(state) {
  const { count, bestTime } = walkChallengeStats(state);
  if (count <= 0) return '🐾 環島散步挑戰：尚未完圈（5 個檢查點）';
  return bestTime
    ? '🐾 環島散步挑戰：已完成 ' + count + ' 圈（最佳 ' + bestTime.toFixed(1) + ' 秒）'
    : '🐾 環島散步挑戰：已完成 ' + count + ' 圈';
}

/** Record a completed 5-checkpoint walk challenge into existing save state without clobbering prior history. */
export function recordWalkChallengeCompletion(state, entry = {}) {
  if (!state || typeof state !== 'object') return null;
  const rawTime = Number(entry.time);
  if (!Number.isFinite(rawTime) || rawTime <= 0) return null;
  const finalTime = Math.max(0.1, Math.round(rawTime * 10) / 10);
  const bearId = VALID_BEAR_IDS.has(entry.bearId) ? entry.bearId : (VALID_BEAR_IDS.has(state.player) ? state.player : 'bear-01');
  const name = typeof entry.name === 'string' && entry.name.trim() ? entry.name.trim() : '小熊選手';
  const day = Number.isInteger(entry.day) && entry.day >= 1 ? entry.day : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);

  const priorStats = walkChallengeStats(state);
  state.marathonRuns = recordLeaderboardRun(state.marathonRuns, { bearId, name, time: finalTime, day });
  const isRecord = !priorStats.bestTime || finalTime < priorStats.bestTime;
  if (isRecord) state.bestRun = finalTime;
  else if (!state.bestRun && priorStats.bestTime) state.bestRun = priorStats.bestTime;
  state.marathonCount = priorStats.count + 1;
  return {
    count: state.marathonCount,
    bestTime: state.bestRun,
    finalTime,
    isRecord
  };
}

/** Pick data-driven walk challenge congratulation dialogue based on weather and time-of-day. */
export function pickWalkChallengeCongrats(state = {}, options = {}) {
  const data = options?.dialogues !== undefined ? options.dialogues : getWalkChallengeDialogues();
  const weather = ['sunny', 'cloudy', 'rain'].includes(state?.weather) ? state.weather : 'sunny';
  const period = Number.isFinite(state?.minutes)
    ? periodFromMinutes(state.minutes)
    : (['morning', 'afternoon', 'evening', 'night'].includes(options?.period) ? options.period : 'morning');
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const count = walkChallengeStats(state).count;
  const variant = Number.isInteger(options?.variant) ? Math.abs(options.variant) : 0;

  const candidates = WALK_CHALLENGE_BEAR_IDS.filter(id => id !== state?.player);
  const poolBears = candidates.length ? candidates : WALK_CHALLENGE_BEAR_IDS;
  const bearId = VALID_BEAR_IDS.has(options?.bearId)
    ? options.bearId
    : poolBears[(day + count + variant) % poolBears.length];

  const bearsMap = data && typeof data.bears === 'object' && data.bears !== null && Object.hasOwn(data.bears, bearId)
    ? data.bears[bearId]
    : null;
  const fbBear = SAFE_WALK_CHALLENGE_FALLBACK.bears[bearId];
  const speakerName = (typeof bearsMap?.name === 'string' && bearsMap.name.trim()) ? bearsMap.name.trim() : fbBear.name;

  const weatherPool = Array.isArray(bearsMap?.weather?.[weather])
    ? bearsMap.weather[weather].filter(s => typeof s === 'string' && s.trim())
    : [];
  const periodLine = typeof bearsMap?.period?.[period] === 'string' && bearsMap.period[period].trim()
    ? bearsMap.period[period].trim()
    : null;
  const weatherPick = weatherPool.length ? weatherPool[(day + count + variant) % weatherPool.length].trim() : null;

  const line = (weatherPick && periodLine)
    ? ((day + count + variant) % 2 === 0 ? weatherPick + ' ' + periodLine : periodLine + ' ' + weatherPick)
    : (weatherPick ?? periodLine ?? fbBear.line);

  const weatherNote = (data?.weatherNotes && Object.hasOwn(data.weatherNotes, weather) && typeof data.weatherNotes[weather] === 'string' && data.weatherNotes[weather].trim())
    || SAFE_WALK_CHALLENGE_FALLBACK.weatherNotes[weather];
  const periodNote = (data?.periodNotes && Object.hasOwn(data.periodNotes, period) && typeof data.periodNotes[period] === 'string' && data.periodNotes[period].trim())
    || SAFE_WALK_CHALLENGE_FALLBACK.periodNotes[period];

  return {
    bearId,
    speakerName,
    weather,
    period,
    line,
    atmosphereLine: weatherNote + ' ' + periodNote
  };
}

const DEFAULT_SCHEDULE_BOUNDARIES = [330, 480, 720, 1020, 1200];

function collectScheduleBoundaries(schedules) {
  const set = new Set(DEFAULT_SCHEDULE_BOUNDARIES);
  const root = schedules?.bears && typeof schedules.bears === 'object' ? schedules.bears : schedules;
  if (root && typeof root === 'object') {
    for (const entry of Object.values(root)) {
      if (!Array.isArray(entry?.slots)) continue;
      for (const slot of entry.slots) {
        if (Number.isInteger(slot?.start)) set.add(normalizeScheduleMinutes(slot.start));
        if (Number.isInteger(slot?.end)) set.add(normalizeScheduleMinutes(slot.end));
      }
    }
  }
  return [...set];
}

function resolveSeatSlotPoint(world, visit) {
  const interactions = world?.interactions ?? [];
  const item = (visit?.seatName
    ? interactions.find(it => it.kind === 'rest' && it.name === visit.seatName && (it.seat || it.seats?.length))
    : null)
    ?? interactions.find(it => it.kind === 'rest' && (it.seat || it.seats?.length));
  if (!item) return null;
  const slots = item.seats?.length ? item.seats : (item.seat ? [{ point: item.point, seat: item.seat }] : []);
  const chosen = slots[visit?.seatSlot ?? 0] ?? slots[0];
  return chosen?.point ?? item.point ?? null;
}

function resolveBedPoint(world, visit) {
  const interactions = world?.interactions ?? [];
  const item = (visit?.bedName
    ? interactions.find(it => it.kind === 'sleep' && it.bed && it.name === visit.bedName)
    : null)
    ?? interactions.find(it => it.kind === 'sleep' && it.bed);
  return item?.point ?? null;
}

/**
 * Derive the deterministic room, idle mode, and walkable spawn/target point for a resident at state.minutes.
 */
export function deriveResidentPose(resident, state, context = {}) {
  const bearId = typeof resident === 'string' ? resident : resident?.id;
  const act = residentActivityFor(bearId, state, context.schedules);
  const room = act.room;
  const visit = room !== 'island' ? indoorVisitForBear(bearId, state, context.schedules) : null;
  const world = context.getWorld
    ? context.getWorld(room)
    : (room === 'island'
      ? context.map
      : (context.rooms instanceof Map ? context.rooms.get(room) : context.rooms?.[room]));
  const isWalkable = typeof context.isWalkable === 'function' ? context.isWalkable : null;
  const doorPoint = room !== 'island' && typeof context.topLevelRoomFor === 'function'
    ? (context.topLevelRoomFor(room)?.outdoor ?? null)
    : null;

  let patrol = null;
  let patrolIndex = 0;
  let rawPoint = null;

  if (room === 'island') {
    const fallbackActivity = Array.isArray(resident?.activity) && resident.activity.length ? resident.activity : null;
    patrol = act.points?.length ? act.points : fallbackActivity;
    patrolIndex = Number.isInteger(act.phaseIndex) && patrol?.length
      ? ((act.phaseIndex % patrol.length) + patrol.length) % patrol.length
      : 0;
    rawPoint = patrol?.[patrolIndex] ?? act.point ?? world?.spawn ?? [450, 300];
  } else if (visit?.seated) {
    rawPoint = visit.point ?? MAYOR_SEAT.point;
  } else if (visit?.idleType === 'sleep') {
    const bedPt = resolveBedPoint(world, visit);
    rawPoint = (bedPt && (!world || !isWalkable || isWalkable(world, bedPt[0], bedPt[1])))
      ? bedPt
      : (visit.point ?? world?.spawn ?? [450, 239]);
  } else if (visit?.idleType === 'sit') {
    rawPoint = resolveSeatSlotPoint(world, visit) ?? visit.point ?? world?.spawn ?? [450, 239];
  } else {
    patrol = visit?.points?.length ? visit.points : (visit?.point ? [visit.point] : null);
    patrolIndex = Number.isInteger(visit?.phaseIndex) && patrol?.length
      ? ((visit.phaseIndex % patrol.length) + patrol.length) % patrol.length
      : 0;
    rawPoint = patrol?.[patrolIndex] ?? visit?.point ?? world?.spawn ?? [450, 239];
  }

  let safePoint = rawPoint;
  if (!visit?.seated && world && isWalkable && Array.isArray(rawPoint) && !isWalkable(world, rawPoint[0], rawPoint[1])) {
    const walkablePatrolPt = patrol?.find(pt => isWalkable(world, pt[0], pt[1]));
    if (walkablePatrolPt) safePoint = walkablePatrolPt;
    else if (Array.isArray(world.spawn) && isWalkable(world, world.spawn[0], world.spawn[1])) safePoint = world.spawn;
  }

  const idleType = visit?.idleType ?? act.idleType ?? 'walk';
  const slotKey = `${act.room}:${act.period}:${act.source}:${idleType}:${visit?.seatName ?? ''}:${visit?.seatSlot ?? 0}:${visit?.bedName ?? ''}`;

  return {
    bearId,
    room,
    period: act.period,
    source: act.source,
    idleType,
    facing: visit?.facing ?? act.facing ?? 'down',
    seated: Boolean(visit?.seated),
    point: [safePoint[0], safePoint[1]],
    patrol,
    patrolIndex,
    doorPoint: doorPoint ? [doorPoint[0], doorPoint[1]] : null,
    visit,
    act,
    slotKey
  };
}

/**
 * Manage resident sync updates: throttle non-current-scene residents and sync immediately on scene switch.
 */
export function createResidentSyncManager(options = {}) {
  const offSceneIntervalMinutes = Number.isFinite(options.offSceneIntervalMinutes) && options.offSceneIntervalMinutes > 0
    ? options.offSceneIntervalMinutes
    : 10;
  const customBoundaries = Array.isArray(options.boundaries) && options.boundaries.length ? options.boundaries : null;
  let lastSceneId = null;
  const entries = new Map();
  const stats = { totalChecks: 0, evaluated: 0, throttled: 0, sceneSwitches: 0 };

  function crossedBoundary(prevMin, curMin, elapsed, boundaries) {
    if (elapsed >= 1440) return true;
    for (let i = 0; i < boundaries.length; i++) {
      const b = boundaries[i];
      if (curMin >= prevMin) {
        if (b > prevMin && b <= curMin) return true;
      } else if (b > prevMin || b <= curMin) {
        return true;
      }
    }
    return false;
  }

  function sync(state, currentSceneId, residents, context = {}, syncOptions = {}) {
    const minute = Math.floor(normalizeScheduleMinutes(state?.minutes));
    const sceneChanged = lastSceneId !== null && lastSceneId !== currentSceneId;
    if (sceneChanged) stats.sceneSwitches++;
    const force = Boolean(syncOptions.force || lastSceneId === null || sceneChanged);
    lastSceneId = currentSceneId;

    const schedules = context.schedules !== undefined ? context.schedules : getResidentSchedules();
    const boundaries = customBoundaries ?? collectScheduleBoundaries(schedules);
    const contextKey = `${state?.weather ?? 'sunny'}|${currentMayorId(state)}|${state?.player ?? ''}|${state?.day ?? 1}`;
    const updated = [];
    const skipped = [];
    const poses = new Map();

    for (const resident of residents ?? []) {
      const bearId = typeof resident === 'string' ? resident : resident?.id;
      if (!bearId) continue;
      stats.totalChecks++;
      const prev = entries.get(bearId);
      const isActiveInScene = typeof syncOptions.isActiveInScene === 'function'
        ? Boolean(syncOptions.isActiveInScene(bearId, prev))
        : (prev?.room === currentSceneId);

      let shouldUpdate = force || !prev || prev.contextKey !== contextKey || isActiveInScene;
      if (!shouldUpdate) {
        const elapsed = minute >= prev.lastMinute
          ? (minute - prev.lastMinute)
          : (1440 - prev.lastMinute + minute);
        if (elapsed > 720 || elapsed >= offSceneIntervalMinutes || crossedBoundary(prev.lastMinute, minute, elapsed, boundaries)) {
          shouldUpdate = true;
        }
      }

      if (shouldUpdate) {
        const pose = deriveResidentPose(resident, state, context);
        entries.set(bearId, { pose, lastMinute: minute, contextKey, room: pose.room });
        stats.evaluated++;
        updated.push(bearId);
        poses.set(bearId, pose);
      } else {
        stats.throttled++;
        skipped.push(bearId);
        poses.set(bearId, prev.pose);
      }
    }

    return { force, sceneChanged, minute, updated, skipped, poses };
  }

  return {
    sync,
    getPose(bearId) {
      return entries.get(bearId)?.pose ?? null;
    },
    getStats() {
      return { ...stats };
    },
    resetStats() {
      stats.totalChecks = 0;
      stats.evaluated = 0;
      stats.throttled = 0;
      stats.sceneSwitches = 0;
    },
    clear() {
      entries.clear();
      lastSceneId = null;
    }
  };
}

/** Return true only during mayor office hours (08:00-17:00). */
export function isMayorOfficeHours(state) {
  if (!state || typeof state !== 'object' || !Number.isFinite(state.minutes)) return false;
  const m = normalizeScheduleMinutes(state.minutes);
  return m >= 480 && m < 1020;
}

/** Resolve mayor petition timing and hall-3f navigation anchor points safely. */
export function mayorPetitionTimingFor(petitionsOverride) {
  const data = petitionsOverride !== undefined ? petitionsOverride : getMayorPetitions();
  const slotMinutes = Number.isFinite(data?.slotMinutes) && data.slotMinutes > 0
    ? data.slotMinutes
    : DEFAULT_PETITION_SLOT_MINUTES;
  const cooldownMinutes = Number.isFinite(data?.cooldownMinutes) && data.cooldownMinutes > 0
    ? data.cooldownMinutes
    : DEFAULT_PETITION_COOLDOWN_MINUTES;
  const turnDurationSeconds = Number.isFinite(data?.turnDurationSeconds) && data.turnDurationSeconds > 0
    ? data.turnDurationSeconds
    : DEFAULT_PETITION_TURN_SECONDS;
  const standPoint = isValidPoint(data?.standPoint) ? [...data.standPoint] : [...DEFAULT_PETITION_STAND_POINT];
  const entryPoint = isValidPoint(data?.entryPoint) ? [...data.entryPoint] : [...DEFAULT_PETITION_ENTRY_POINT];
  const exitPoint = isValidPoint(data?.exitPoint) ? [...data.exitPoint] : [...DEFAULT_PETITION_EXIT_POINT];
  return { slotMinutes, cooldownMinutes, turnDurationSeconds, standPoint, entryPoint, exitPoint };
}

/** Compute deterministic office-hour petition slot metadata from synced day and minutes. */
export function mayorPetitionSlotFor(state, slotMinutes = DEFAULT_PETITION_SLOT_MINUTES) {
  if (!isMayorOfficeHours(state)) return null;
  const safeSlot = Number.isFinite(slotMinutes) && slotMinutes > 0 ? slotMinutes : DEFAULT_PETITION_SLOT_MINUTES;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = normalizeScheduleMinutes(state.minutes);
  const slotIndex = Math.floor((minutes - 480) / safeSlot);
  return {
    day,
    minutes,
    slotIndex,
    slotKey: `${day}:${slotIndex}`,
    isActiveSlot: (day + slotIndex) % 2 === 1
  };
}

function pickPetitionLineFromMap(mapObj, bearId, policyId, day, slotIndex, fallbackText) {
  if (mapObj && typeof mapObj === 'object' && Object.hasOwn(mapObj, bearId)) {
    const entry = mapObj[bearId];
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const policyChoices = policyId && Object.hasOwn(entry, policyId) ? normalizeLineChoices(entry[policyId]) : [];
      if (policyChoices.length) {
        return policyChoices[Math.abs(day + slotIndex) % policyChoices.length];
      }
      const generalChoices = Object.hasOwn(entry, 'general') ? normalizeLineChoices(entry.general) : [];
      if (generalChoices.length) {
        return generalChoices[Math.abs(day + slotIndex) % generalChoices.length];
      }
    } else {
      const directChoices = normalizeLineChoices(entry);
      if (directChoices.length) {
        return directChoices[Math.abs(day + slotIndex) % directChoices.length];
      }
    }
  }
  return fallbackText;
}

/**
 * Deterministically select a hall-3f resident petition visitor and personality/policy-matched lines
 * solely from synced world state (day, minutes, election). Returns null outside office hours or on quiet slots.
 */
export function pickMayorPetition(state, options = {}) {
  if (!isMayorOfficeHours(state)) return null;
  const data = options?.petitions !== undefined ? options.petitions : getMayorPetitions();
  const timing = mayorPetitionTimingFor(data);
  const slot = mayorPetitionSlotFor(state, timing.slotMinutes);
  if (!slot) return null;
  if (options?.ignoreSlotSchedule !== true && !slot.isActiveSlot) return null;

  const mayorId = currentMayorId(state);
  const visitors = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'].filter(id => id !== mayorId);
  if (!visitors.length) return null;

  const ordinal = options?.ignoreSlotSchedule === true ? slot.slotIndex : Math.floor(slot.slotIndex / 2);
  const visitorIdx = Math.abs(slot.day - 1 + ordinal) % visitors.length;
  const visitorId = visitors[visitorIdx];

  const validPolicies = activeMayorPolicies(state).filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p));
  const policies = validPolicies.length ? validPolicies : MAYOR_POLICY_FALLBACK;
  const visitorOffset = Math.max(0, visitorId.charCodeAt(visitorId.length - 1) || 0);
  const policyId = policies[Math.abs(slot.day + slot.slotIndex + visitorOffset) % policies.length];

  const visitorLine = pickPetitionLineFromMap(
    data?.petitions,
    visitorId,
    policyId,
    slot.day,
    slot.slotIndex,
    SAFE_MAYOR_PETITION_FALLBACK.petitions[visitorId]
  );
  const mayorReply = pickPetitionLineFromMap(
    data?.mayorReplies,
    mayorId,
    policyId,
    slot.day,
    slot.slotIndex,
    SAFE_MAYOR_PETITION_FALLBACK.mayorReplies[mayorId]
  );
  const closingLine = pickPetitionLineFromMap(
    data?.closings,
    visitorId,
    null,
    slot.day,
    slot.slotIndex,
    SAFE_MAYOR_PETITION_FALLBACK.closings[visitorId]
  );

  return {
    day: slot.day,
    minutes: slot.minutes,
    slotIndex: slot.slotIndex,
    slotKey: slot.slotKey,
    room: 'hall-3f',
    mayorId,
    visitorId,
    policyId,
    standPoint: timing.standPoint,
    entryPoint: timing.entryPoint,
    exitPoint: timing.exitPoint,
    turnDurationSeconds: timing.turnDurationSeconds,
    cooldownMinutes: timing.cooldownMinutes,
    lines: [
      { speaker: visitorId, role: 'visitor', text: visitorLine },
      { speaker: mayorId, role: 'mayor', text: mayorReply },
      { speaker: visitorId, role: 'visitor', text: closingLine }
    ]
  };
}

/** Check whether a mayor petition can safely start without disturbing active dialogue or off-duty hours. */
export function canStartMayorPetition(state, context = {}) {
  if (!isMayorOfficeHours(state)) return false;
  if (context.currentRoom && context.currentRoom !== 'hall-3f') return false;
  if (context.isPaused || context.detailsOpen || context.isSleeping) return false;
  if (context.talkingBearId) return false;
  return true;
}

/** Check whether a petition slot was already served or is still inside cooldown. */
export function isMayorPetitionOnCooldown(state, lastPetition, cooldownMinutes = DEFAULT_PETITION_COOLDOWN_MINUTES) {
  if (!lastPetition || typeof lastPetition !== 'object') return false;
  const slot = mayorPetitionSlotFor(state, DEFAULT_PETITION_SLOT_MINUTES);
  if (slot && lastPetition.slotKey === slot.slotKey) return true;
  return isWithinCooldownWindow(lastPetition, state, cooldownMinutes);
}

/** Evaluate whether a mayor petition event should start in hall-3f for the current synced state. */
export function evaluateMayorPetition(state, context = {}) {
  if (!canStartMayorPetition(state, context)) return null;
  const petition = pickMayorPetition(state, context);
  if (!petition) return null;
  if (context.talkingBearId === petition.mayorId || context.talkingBearId === petition.visitorId) {
    return null;
  }
  if (isMayorPetitionOnCooldown(state, context.lastPetition, petition.cooldownMinutes)) {
    return null;
  }
  return petition;
}

/** Resolve the visitor's scheduled return pose once their hall-3f petition concludes. */
export function resolveMayorPetitionReturnPose(visitor, state, context = {}) {
  return deriveResidentPose(visitor, state, context);
}

const VALID_APPROACH_KINDS = new Set(['greeting', 'sharing', 'invite']);

/** Resolve timing, probability, distance, and daily limit settings for resident player approaches. */
export function approachTimingFor(approachOverride) {
  const data = approachOverride !== undefined ? approachOverride : getApproachDialogues();
  const chance = Number.isFinite(data?.chance) && data.chance >= 0 && data.chance <= 1
    ? data.chance
    : DEFAULT_APPROACH_CHANCE;
  const checkIntervalSeconds = Number.isFinite(data?.checkIntervalSeconds) && data.checkIntervalSeconds > 0
    ? data.checkIntervalSeconds
    : DEFAULT_APPROACH_CHECK_SECONDS;
  const cooldownMinutes = Number.isFinite(data?.cooldownMinutes) && data.cooldownMinutes > 0
    ? data.cooldownMinutes
    : DEFAULT_APPROACH_COOLDOWN_MINUTES;
  const dailyLimit = Number.isInteger(data?.dailyLimit) && data.dailyLimit >= 0
    ? data.dailyLimit
    : DEFAULT_APPROACH_DAILY_LIMIT;
  const minDistance = Number.isFinite(data?.minDistance) && data.minDistance >= 0
    ? data.minDistance
    : DEFAULT_APPROACH_MIN_DISTANCE;
  const maxDistance = Number.isFinite(data?.maxDistance) && data.maxDistance > minDistance
    ? data.maxDistance
    : Math.max(minDistance + 40, DEFAULT_APPROACH_MAX_DISTANCE);
  const triggerDistance = Number.isFinite(data?.triggerDistance) && data.triggerDistance > 0
    ? data.triggerDistance
    : DEFAULT_APPROACH_TRIGGER_DISTANCE;
  const thinkSeconds = Number.isFinite(data?.thinkSeconds) && data.thinkSeconds > 0
    ? data.thinkSeconds
    : DEFAULT_APPROACH_THINK_SECONDS;
  const maxApproachSeconds = Number.isFinite(data?.maxApproachSeconds) && data.maxApproachSeconds > 0
    ? data.maxApproachSeconds
    : DEFAULT_APPROACH_MAX_SECONDS;
  return {
    chance,
    checkIntervalSeconds,
    cooldownMinutes,
    dailyLimit,
    minDistance,
    maxDistance,
    triggerDistance,
    thinkSeconds,
    maxApproachSeconds
  };
}

/** Return true if today's resident-to-player approach count has reached the daily cap. */
export function isResidentApproachLimitReached(state, dailyLimit = DEFAULT_APPROACH_DAILY_LIMIT) {
  const limit = Number.isInteger(dailyLimit) && dailyLimit >= 0 ? dailyLimit : DEFAULT_APPROACH_DAILY_LIMIT;
  if (limit === 0) return true;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const rec = state?.residentApproach;
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return false;
  if (rec.day !== day) return false;
  const count = Number.isInteger(rec.count) && rec.count >= 0 ? rec.count : 0;
  return count >= limit;
}

/** Return true if a resident-to-player approach is still inside the cooldown window. */
export function isResidentApproachOnCooldown(state, cooldownMinutes = DEFAULT_APPROACH_COOLDOWN_MINUTES, lastApproachOverride = null) {
  const rec = lastApproachOverride ?? state?.residentApproach;
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return false;
  const lastDay = Number.isInteger(rec.lastDay) && rec.lastDay >= 1
    ? rec.lastDay
    : (Number.isInteger(rec.day) && rec.day >= 1 ? rec.day : null);
  const lastMinutes = Number.isFinite(rec.lastMinutes)
    ? rec.lastMinutes
    : (Number.isFinite(rec.minutes) ? rec.minutes : null);
  if (!lastDay || !Number.isFinite(lastMinutes)) return false;
  return isWithinCooldownWindow({ day: lastDay, minutes: lastMinutes }, state, cooldownMinutes);
}

/**
 * Guard check for whether a resident bear may spontaneously think and walk up to the player.
 * Blocks night sleep, mayor office hours, indoor/rainy scenes, and busy player states.
 */
export function canResidentApproachPlayer(bearId, state, context = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return false;
  const playerBearId = context.playerBearId ?? state?.player ?? null;
  if (playerBearId === bearId) return false;
  if (context.talkingBearId) return false;
  if (context.isPaused || context.detailsOpen || context.isFishing || context.isSleeping || context.isSeated || context.isRacing || context.isMiniGame) {
    return false;
  }
  if (state?.weather === 'rain') return false;
  const hasRoom = typeof context.currentRoom === 'string' && context.currentRoom.length > 0;
  if (hasRoom && !isOutdoorRoom(context.currentRoom)) return false;
  if (context.isSeated || context.isSleeping || context.isTransitioning || context.hasActiveEncounter || context.hasActiveStroll || context.hasMayorPetition) {
    return false;
  }
  const act = residentActivityFor(bearId, state, context.schedules);
  if (act.source === 'night' || act.idleType === 'sleep') return false;
  if (act.source === 'mayor' || act.seated) return false;
  if (act.source === 'rain' || !isOutdoorRoom(act.room)) return false;
  if (hasRoom && act.room !== context.currentRoom) return false;
  return true;
}

function normalizeApproachEntries(rawList) {
  if (!Array.isArray(rawList)) return [];
  const clean = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const lines = normalizeLineChoices(item.lines);
    if (!lines.length) continue;
    const kind = typeof item.kind === 'string' && VALID_APPROACH_KINDS.has(item.kind) ? item.kind : 'greeting';
    const thought = typeof item.thought === 'string' && item.thought.trim() ? item.thought.trim() : '💭 …！';
    clean.push({ kind, thought, lines });
  }
  return clean;
}

/** Pick a personality-matched approach opener (greeting / sharing / invite) for a resident bear. */
export function pickApproachDialogue(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;

  const data = options && Object.hasOwn(options, 'approachDialogues')
    ? options.approachDialogues
    : getApproachDialogues();
  const bearsMap = data && typeof data === 'object' && !Array.isArray(data) && Object.hasOwn(data, 'bears') && data.bears && typeof data.bears === 'object'
    ? data.bears
    : null;
  const assetEntries = bearsMap && Object.hasOwn(bearsMap, bearId)
    ? normalizeApproachEntries(bearsMap[bearId])
    : [];
  const pool = assetEntries.length ? assetEntries : normalizeApproachEntries(SAFE_APPROACH_FALLBACK[bearId]);
  if (!pool.length) return null;

  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const rec = state?.residentApproach;
  const count = rec && typeof rec === 'object' && rec.day === day && Number.isInteger(rec.count) && rec.count >= 0
    ? rec.count
    : 0;
  const variant = Number.isInteger(options?.variant) ? Math.abs(options.variant) : 0;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  const idx = Math.abs((day - 1) + count + variant + bearOffset) % pool.length;
  const chosen = pool[idx];
  return {
    bearId,
    kind: chosen.kind,
    thought: chosen.thought,
    lines: [...chosen.lines]
  };
}

/**
 * Evaluate nearby outdoor residents to see if one spots the player with a thought bubble
 * and walks over for a short personality-driven chat.
 */
export function evaluateResidentApproach(candidates, state, options = {}) {
  if (!Array.isArray(candidates) || !candidates.length) return null;
  const {
    currentRoom = null,
    playerPos = null,
    playerBearId = state?.player ?? null,
    talkingBearId = null,
    floorScale = 1,
    schedules = undefined,
    approachDialogues = undefined,
    lastApproach = null,
    roll = null
  } = options;

  if (!playerBearId || !isOutdoorRoom(currentRoom) || state?.weather === 'rain') return null;
  if (talkingBearId || options.isPaused || options.detailsOpen || options.isFishing || options.isSleeping || options.isPlayerSeated || options.isRacing || options.isMiniGame) {
    return null;
  }

  const data = approachDialogues !== undefined ? approachDialogues : getApproachDialogues();
  const timing = approachTimingFor(data);
  if (isResidentApproachLimitReached(state, timing.dailyLimit)) return null;
  if (isResidentApproachOnCooldown(state, timing.cooldownMinutes, lastApproach)) return null;

  const px = Array.isArray(playerPos) ? playerPos[0] : playerPos?.x;
  const py = Array.isArray(playerPos) ? playerPos[1] : playerPos?.y;
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
  const safeScale = Number.isFinite(floorScale) && floorScale > 0 ? floorScale : 1;

  const minDist = Number.isFinite(options.minDistance) && options.minDistance >= 0 ? options.minDistance : timing.minDistance;
  const maxDist = Number.isFinite(options.maxDistance) && options.maxDistance > minDist ? options.maxDistance : timing.maxDistance;
  const lastBearId = (lastApproach ?? state?.residentApproach)?.lastBearId ?? null;

  const eligible = [];
  for (const c of candidates) {
    if (!c || !VALID_BEAR_IDS.has(c.bearId) || c.room !== currentRoom) continue;
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
    if (!canResidentApproachPlayer(c.bearId, state, {
      currentRoom,
      playerBearId,
      talkingBearId,
      isSeated: Boolean(c.isSeated),
      isSleeping: Boolean(c.isSleeping),
      isTransitioning: Boolean(c.isTransitioning),
      hasActiveEncounter: Boolean(c.hasActiveEncounter),
      hasActiveStroll: Boolean(c.hasActiveStroll),
      hasMayorPetition: Boolean(c.hasMayorPetition),
      schedules
    })) {
      continue;
    }
    const dist = Math.hypot(c.x - px, (c.y - py) * safeScale);
    if (dist < minDist || dist > maxDist) continue;
    eligible.push({ ...c, dist });
  }
  if (!eligible.length) return null;

  eligible.sort((a, b) => {
    const aSame = a.bearId === lastBearId ? 1 : 0;
    const bSame = b.bearId === lastBearId ? 1 : 0;
    if (aSame !== bSame) return aSame - bSame;
    if (Math.abs(a.dist - b.dist) > 0.001) return a.dist - b.dist;
    return a.bearId < b.bearId ? -1 : a.bearId > b.bearId ? 1 : 0;
  });

  const chanceRoll = Number.isFinite(roll) ? roll : Math.random();
  if (chanceRoll >= timing.chance) return null;

  const chosen = eligible[0];
  const dialogue = pickApproachDialogue(chosen.bearId, state, { approachDialogues: data });
  if (!dialogue) return null;

  return {
    bearId: chosen.bearId,
    room: currentRoom,
    distance: chosen.dist,
    kind: dialogue.kind,
    thought: dialogue.thought,
    lines: dialogue.lines,
    thinkSeconds: timing.thinkSeconds,
    triggerDistance: timing.triggerDistance,
    maxApproachSeconds: timing.maxApproachSeconds,
    cooldownMinutes: timing.cooldownMinutes,
    dailyLimit: timing.dailyLimit
  };
}

/** Record a completed resident-to-player approach in save state for daily limit & cooldown tracking. */
export function recordResidentApproach(state, bearId, options = {}) {
  if (!state || typeof state !== 'object') return null;
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const minutes = normalizeScheduleMinutes(Number.isFinite(options?.minutes) ? options.minutes : state.minutes);
  const prev = state.residentApproach;
  const prevCount = prev && typeof prev === 'object' && !Array.isArray(prev) && prev.day === day && Number.isInteger(prev.count) && prev.count >= 0
    ? prev.count
    : 0;
  state.residentApproach = {
    day,
    count: Math.min(20, prevCount + 1),
    lastDay: day,
    lastMinutes: minutes,
    lastBearId: VALID_BEAR_IDS.has(bearId) ? bearId : null
  };
  return state.residentApproach;
}

export const NICKNAME_INTERACTION_THRESHOLD = 6;
export const NICKNAME_REOFFER_EXTRA_INTERACTIONS = 4;

export const BEAR_NICKNAMES = Object.freeze({
  'bear-01': Object.freeze({
    style: '低調細心觀察派',
    candidates: Object.freeze(['小觀察家', '散步同好']),
    proposalLines: Object.freeze([
      '咦，我們也一起在島上聊了不少新發現呢……如果不介意的話，以後悄悄叫你「{nickname}」好嗎？',
      '其實我偷偷記住了每次和你逛島的小細節……好我會在思考看看，以後就叫你「{nickname}」可以嗎？'
    ]),
    acceptLines: Object.freeze([
      '太好了，其實我心裡早就有點想這麼叫你了……「{nickname}」，以後也一起發現有趣的小事吧。'
    ]),
    declineLines: Object.freeze([
      '了解，沒關係的……原本的稱呼就很親切了，我們照常在島上散步就好。'
    ]),
    addressedLines: Object.freeze([
      '對了，{nickname}，剛才經過麵包店時我又發現一個不起眼的小角落……你待會兒想去看看嗎？',
      '{nickname}，今天這陣海風吹起來滿舒服的……不用急著去哪裡，照自己的步調走就好。',
      '咦，{nickname}你剛好也來這裡散步呀？我還在思考看看待會兒要去哪邊吹風呢。'
    ])
  }),
  'bear-02': Object.freeze({
    style: '溫吞療癒慢步派',
    candidates: Object.freeze(['慢步夥伴', '發呆搭檔']),
    proposalLines: Object.freeze([
      '呼……不知不覺和你在長椅旁待了這麼久呢。慢慢來就好……以後叫你「{nickname}」，你覺得好嗎？',
      '繞遠路的時候總會遇見你呀……乾脆以後就叫你「{nickname}」吧，聽起來暖呼呼的，可以嗎？'
    ]),
    acceptLines: Object.freeze([
      '呵呵……「{nickname}」，唸起來剛剛好呢。不急不趕，以後也一起慢慢散步吧。'
    ]),
    declineLines: Object.freeze([
      '沒事沒事，慢慢來就好……照原本這樣叫你，一樣很自在呢。'
    ]),
    addressedLines: Object.freeze([
      '{nickname}呀，走累了就坐在旁邊長椅發發呆吧，遠方的山影今天也安安穩穩的。',
      '慢慢來就好，{nickname}……今天的海風很適合不趕時間地繞個遠路呢。',
      '{nickname}，剛出爐的麵包香氣飄過來了，待會兒要不要一起去坐著歇歇腳？'
    ])
  }),
  'bear-03': Object.freeze({
    style: '浪漫植物美學派',
    candidates: Object.freeze(['小蜜桃光', '花間詩友']),
    proposalLines: Object.freeze([
      '和你在花圃旁聊了這麼多回，每次看到你都像看見夕陽的暖光呢……以後可以叫你「{nickname}」嗎？',
      '我在未來的筆記本裡悄悄替你取了一個像水彩一樣的名字……叫你「{nickname}」，你會喜歡嗎？'
    ]),
    acceptLines: Object.freeze([
      '真好呀～「{nickname}」，聽起來就像被淡粉色花瓣和金色光線包住一樣溫柔呢。'
    ]),
    declineLines: Object.freeze([
      '沒關係的，原來那樣叫你也很像熟悉的詩行一樣柔和呢。'
    ]),
    addressedLines: Object.freeze([
      '{nickname}，你看西邊花圃的顏色，今天是不是也像蜜桃金水彩一樣柔和呀？',
      '剛才微風輕輕吹過葉片呢，{nickname}……真想把這樣安靜美好的時光也寫進筆記裡。',
      '{nickname}來了呀，陽光剛好灑在步道邊的小花上，要不要一起看看今天的色澤？'
    ])
  }),
  'bear-04': Object.freeze({
    style: '安靜書頁海聲派',
    candidates: Object.freeze(['小書籤', '海風友']),
    proposalLines: Object.freeze([
      '……和你相處久了，覺得像翻到熟悉的那一頁。以後……可以叫你「{nickname}」嗎？',
      '……嗯，我聽見海聲了。如果以後輕聲叫你「{nickname}」，可以嗎？'
    ]),
    acceptLines: Object.freeze([
      '……好。{nickname}。我會好好記在心裡的。'
    ]),
    declineLines: Object.freeze([
      '……嗯，沒關係。就照原本那樣叫你，也很好。'
    ]),
    addressedLines: Object.freeze([
      '{nickname}……今天的海聲很輕。想歇一下的時候，隨時可以過來。',
      '……嗯，我聽見了，{nickname}。咖啡還溫著，慢慢走就好。',
      '{nickname}……剛才書頁被海風翻過一角，剛好讓我想起你。'
    ])
  }),
  'bear-05': Object.freeze({
    style: '活潑小小冒險派',
    candidates: Object.freeze(['超級隊長', '小冒險王']),
    proposalLines: Object.freeze([
      '哇！！我們一起在島上冒險這麼多次，你對我來說超級可靠的！以後可以叫你「{nickname}」嗎？',
      '我也可以幫好朋友取綽號吧！我想到一個超級帥氣的名字——以後叫你「{nickname}」好不好！'
    ]),
    acceptLines: Object.freeze([
      '哇啊啊！太棒了！！以後你就是我的「{nickname}」啦！今天也要超級有精神喔！'
    ]),
    declineLines: Object.freeze([
      '嘿嘿沒關係！不管叫什麼，我們還是超級厲害的冒險夥伴！'
    ]),
    addressedLines: Object.freeze([
      '哇！{nickname}！你看那邊的雲朵超級高的，今天也要一起去探險嗎！',
      '{nickname}你看！我今天邁開小碎步走得超級快，我也可以跟上你的腳步喔！',
      '嘿嘿，{nickname}！從這裡往廣場上看過去超級壯觀的，我們等一下去哪裡玩？'
    ])
  })
});

function ensureNicknamesState(state) {
  if (!state.nicknames || typeof state.nicknames !== 'object' || Array.isArray(state.nicknames)) {
    state.nicknames = { byBear: {}, declined: {}, interactions: {} };
  }
  if (!state.nicknames.byBear || typeof state.nicknames.byBear !== 'object' || Array.isArray(state.nicknames.byBear)) {
    state.nicknames.byBear = {};
  }
  if (!state.nicknames.declined || typeof state.nicknames.declined !== 'object' || Array.isArray(state.nicknames.declined)) {
    state.nicknames.declined = {};
  }
  if (!state.nicknames.interactions || typeof state.nicknames.interactions !== 'object' || Array.isArray(state.nicknames.interactions)) {
    state.nicknames.interactions = {};
  }
  return state.nicknames;
}

function resolveBearNicknameEntry(residentOrId) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  if (!Object.hasOwn(BEAR_NICKNAMES, bearId)) return null;
  return { bearId, entry: BEAR_NICKNAMES[bearId] };
}

function formatNicknameTemplate(template, nickname) {
  return String(template ?? '').replace(/\{nickname\}/g, nickname);
}

/**
 * Derive cumulative interaction count for a bear from conversations, friendship,
 * keepsakes, daily wish completions, and spontaneous approaches.
 */
export function deriveBearInteractionCount(bearId, state = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return 0;
  if (state?.player === bearId) return 0;

  const interMap = state?.nicknames?.interactions;
  const talkCount = interMap && typeof interMap === 'object' && Object.hasOwn(interMap, bearId)
    && Number.isFinite(interMap[bearId]) && interMap[bearId] > 0
    ? Math.min(999, Math.floor(interMap[bearId]))
    : 0;

  const friendMap = state?.friendship;
  const friendship = friendMap && typeof friendMap === 'object' && Object.hasOwn(friendMap, bearId)
    && Number.isFinite(friendMap[bearId]) && friendMap[bearId] > 0
    ? Math.min(5, Math.floor(friendMap[bearId]))
    : 0;

  const keepsakeId = BEAR_KEEPSAKES[bearId]?.id ?? null;
  const hasKeepsake = Boolean(keepsakeId && Array.isArray(state?.keepsakes) && state.keepsakes.includes(keepsakeId));

  const wishCompleted = Number.isInteger(state?.dailyWishRecord?.totalCompleted) && state.dailyWishRecord.totalCompleted > 0
    ? state.dailyWishRecord.totalCompleted
    : 0;

  const approachBonus = state?.residentApproach?.lastBearId === bearId ? 1 : 0;

  return talkCount + friendship * 2 + (hasKeepsake ? 2 : 0) + Math.min(8, wishCompleted * 2) + approachBonus;
}

/** Record one conversation/encounter interaction with a resident bear. */
export function recordResidentInteraction(state, bearId) {
  if (!state || typeof state !== 'object') return 0;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return 0;
  if (state.player === bearId) return 0;
  const store = ensureNicknamesState(state);
  const prev = Number.isFinite(store.interactions[bearId]) && store.interactions[bearId] > 0
    ? Math.floor(store.interactions[bearId])
    : 0;
  const next = Math.min(999, prev + 1);
  store.interactions[bearId] = next;
  return next;
}

/** Return the player's accepted nickname given by a specific bear, or null if none. */
export function getAcceptedNickname(bearId, state = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  if (state?.player === bearId) return null;
  const byBear = state?.nicknames?.byBear;
  if (!byBear || typeof byBear !== 'object' || Array.isArray(byBear) || !Object.hasOwn(byBear, bearId)) return null;
  const rec = byBear[bearId];
  const raw = typeof rec?.nickname === 'string' ? rec.nickname.trim().slice(0, 16) : '';
  return raw || null;
}

/** Evaluate whether a bear should propose a personality-matched nickname in dialogue. */
export function evaluateNicknameProposal(bearId, state = {}, options = {}) {
  const resolved = resolveBearNicknameEntry(bearId);
  if (!resolved) return null;
  if (state?.player === bearId) return null;
  if (getAcceptedNickname(bearId, state)) return null;

  const threshold = Number.isInteger(options?.threshold) && options.threshold >= 1
    ? options.threshold
    : NICKNAME_INTERACTION_THRESHOLD;
  const score = deriveBearInteractionCount(bearId, state);
  if (score < threshold) return null;

  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const declinedMap = state?.nicknames?.declined;
  const decl = declinedMap && typeof declinedMap === 'object' && !Array.isArray(declinedMap) && Object.hasOwn(declinedMap, bearId)
    ? declinedMap[bearId]
    : null;
  let candidateIdx = 0;
  if (decl && typeof decl === 'object') {
    const declCount = Number.isInteger(decl.count) && decl.count >= 1 ? decl.count : 1;
    const declDay = Number.isInteger(decl.day) && decl.day >= 1 ? decl.day : 1;
    const declScore = Number.isInteger(decl.score) && decl.score >= 0 ? decl.score : 0;
    if (declCount >= 2) return null;
    if (day <= declDay || score < declScore + NICKNAME_REOFFER_EXTRA_INTERACTIONS) return null;
    candidateIdx = 1 % resolved.entry.candidates.length;
  }

  const nickname = resolved.entry.candidates[candidateIdx];
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  const lineIdx = Math.abs(day + score + bearOffset) % resolved.entry.proposalLines.length;
  const line = formatNicknameTemplate(resolved.entry.proposalLines[lineIdx], nickname);

  return {
    bearId,
    nickname,
    line,
    score,
    acceptLabel: '叫我「' + nickname + '」',
    declineLabel: '還是叫原名'
  };
}

/** Persist an accepted nickname for a bear and return its personality reaction line. */
export function acceptNicknameProposal(state, bearId, nickname, options = {}) {
  const resolved = resolveBearNicknameEntry(bearId);
  if (!state || typeof state !== 'object' || !resolved || state.player === bearId) {
    return { accepted: false, bearId: null, nickname: null, reaction: null };
  }
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const cleanNick = typeof nickname === 'string' && nickname.trim()
    ? nickname.trim().slice(0, 16)
    : resolved.entry.candidates[0];
  const store = ensureNicknamesState(state);
  store.byBear[bearId] = { nickname: cleanNick, acceptedDay: day };
  if (Object.hasOwn(store.declined, bearId)) delete store.declined[bearId];
  const reaction = formatNicknameTemplate(resolved.entry.acceptLines[0], cleanNick);
  return { accepted: true, bearId, nickname: cleanNick, reaction };
}

/** Record a polite decline so the bear respects the player's choice without nagging. */
export function declineNicknameProposal(state, bearId, options = {}) {
  const resolved = resolveBearNicknameEntry(bearId);
  if (!state || typeof state !== 'object' || !resolved || state.player === bearId) {
    return { declined: false, bearId: null, reaction: null };
  }
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const score = deriveBearInteractionCount(bearId, state);
  const store = ensureNicknamesState(state);
  const prev = Object.hasOwn(store.declined, bearId) && store.declined[bearId] && typeof store.declined[bearId] === 'object'
    ? store.declined[bearId]
    : null;
  const prevCount = Number.isInteger(prev?.count) && prev.count >= 1 ? prev.count : 0;
  store.declined[bearId] = { day, score, count: Math.min(10, prevCount + 1) };
  return { declined: true, bearId, reaction: resolved.entry.declineLines[0] };
}

/** Deterministically decide whether a bear addresses the player by nickname in this dialogue. */
export function shouldUseNicknameInDialogue(bearId, state = {}, options = {}) {
  if (!getAcceptedNickname(bearId, state)) return false;
  if (options?.includeNickname === true) return true;
  if (options?.includeNickname === false) return false;
  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const interMap = state?.nicknames?.interactions;
  const talkCount = interMap && typeof interMap === 'object' && Object.hasOwn(interMap, bearId) && Number.isFinite(interMap[bearId])
    ? Math.max(0, Math.floor(interMap[bearId]))
    : 0;
  const bearOffset = typeof bearId === 'string' && bearId.length
    ? Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0)
    : 0;
  return Math.abs(day + Math.floor(minutes / 120) + talkCount + bearOffset) % 2 === 0;
}

/** Pick a personality-matched dialogue line addressing the player by their accepted nickname. */
export function pickNicknameLine(residentOrId, state = {}, options = {}) {
  const resolved = resolveBearNicknameEntry(residentOrId);
  if (!resolved) return null;
  const nickname = getAcceptedNickname(resolved.bearId, state);
  if (!nickname) return null;
  const pool = resolved.entry.addressedLines;
  if (!pool.length) return null;
  const day = Number.isInteger(state?.day) ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const interMap = state?.nicknames?.interactions;
  const talkCount = interMap && typeof interMap === 'object' && Object.hasOwn(interMap, resolved.bearId) && Number.isFinite(interMap[resolved.bearId])
    ? Math.max(0, Math.floor(interMap[resolved.bearId]))
    : 0;
  const idx = Math.abs(day + Math.floor(minutes / 180) + talkCount) % pool.length;
  return formatNicknameTemplate(pool[idx], nickname);
}

export const EVENT_LETTER_SCENARIOS = Object.freeze([
  'daily-wish',
  'rare-fish',
  'rain-streak',
  'election-result',
  'mayor-inauguration'
]);

export const MAX_EVENT_LETTERS = 30;
export const MAX_UNREAD_EVENT_LETTERS = 10;

const LETTER_BEAR_NAMES = Object.freeze({
  'bear-01': '小濤',
  'bear-02': '胖胖',
  'bear-03': '紅毛熊美美',
  'bear-04': '哈瑞寶小熊',
  'bear-05': 'zion'
});

const EVENT_LETTER_META = Object.freeze({
  'daily-wish': { icon: '✿', title: '心願達成來信' },
  'rare-fish': { icon: '🎣', title: '碼頭稀有魚驚喜信' },
  'rain-streak': { icon: '🌧️', title: '連日雨天問候信' },
  'election-result': { icon: '🗳️', title: '島長選舉開票感想信' },
  'mayor-inauguration': { icon: '👑', title: '新任島長就職來信' }
});

function formatLetterTemplate(template, vars = {}) {
  return String(template ?? '').replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => (
    Object.hasOwn(vars, key) && vars[key] != null ? String(vars[key]) : ''
  ));
}

export const EVENT_LETTER_TEMPLATES = Object.freeze({
  'daily-wish': Object.freeze({
    'bear-01': Object.freeze({
      pages: Object.freeze([
        '啊，今天散步經過廣場的時候，悄悄留意到你把第 {day} 天的三件島嶼心願都安穩完成了……心裡其實很佩服呢。',
        '像這樣一步一步累積下來，手札裡已經記下第 {totalCompleted} 次圓滿紀錄了。下次要是一起發現什麼新鮮事，好我會在思考看看要怎麼跟你分享！'
      ])
    }),
    'bear-02': Object.freeze({
      pages: Object.freeze([
        '聽說你今天把第 {day} 天的島嶼心願都慢慢走完囉。不急不趕地把想做的事一件件完成，感覺真安穩呢。',
        '累計 {totalCompleted} 次心願紀錄，就像沿著山邊繞遠路散步一樣，慢慢來就好，走過的路都會留下暖暖的風景。'
      ])
    }),
    'bear-03': Object.freeze({
      pages: Object.freeze([
        '今天傍晚的陽光染上一層淡蜜桃色時，聽說你完成了第 {day} 天的全部心願呢！就像替植物一天天細心澆水那樣溫柔。',
        '手札裡第 {totalCompleted} 頁的心願花瓣已經悄悄盛開了。如果未來我也考上夢想的醫學院，一定也會記得這份平靜又明亮的節奏。'
      ])
    }),
    'bear-04': Object.freeze({
      pages: Object.freeze([
        '……嗯，我聽見你完成今天的心願了。沒有張揚地忙碌，只是安靜把第 {day} 天的約定一件件做好。',
        '累積第 {totalCompleted} 次了……辛苦你。晚上想歇一下的時候，書房的燈和海聲都在。'
      ])
    }),
    'bear-05': Object.freeze({
      pages: Object.freeze([
        '哇！超級厲害！我今天仰頭看公告板的時候，發現你把第 {day} 天的三個島嶼心願全部破關了！',
        '已經累計 {totalCompleted} 次大冒險成功耶！下次換我踩著小碎步帶頭衝，我也可以跟上你的節奏喔！'
      ])
    })
  }),
  'rare-fish': Object.freeze({
    'bear-01': Object.freeze({
      pages: Object.freeze([
        '剛剛經過南岸碼頭邊，聽見海浪拍打木樁的聲音和平常不太一樣……原來是你釣到了稀有的「{fishName}」呀！',
        '雖然我平常不大聲張揚，但心裡其實超級好奇這片海還藏著什麼秘密。下一次退潮前，好我會在思考看看要不要也去碼頭看看。'
      ])
    }),
    'bear-02': Object.freeze({
      pages: Object.freeze([
        '慢慢等浮標晃動，居然真的在南岸碼頭遇見了珍貴的「{fishName}」，真是令人安心又開心的好消息呀。',
        '釣起大驚喜之後別忘了到長椅坐著吹吹海風發呆，看著遠方山影歇一會兒，慢慢來就好。'
      ])
    }),
    'bear-03': Object.freeze({
      pages: Object.freeze([
        '聽說你在南岸木棧道釣到了好少見的「{fishName}」！海面折射出來的微光一定像水彩顏料一樣晶瑩透亮吧。',
        '連深海都願意把這麼特別的色彩交給你呢，真想把這道波光畫進我的自然觀察筆記裡 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      pages: Object.freeze([
        '……嗯，海風替我捎來了消息。你在碼頭釣到了罕見的「{fishName}」。',
        '靜靜守著水面等待的人，大海總會溫柔回應。……恭喜你。'
      ])
    }),
    'bear-05': Object.freeze({
      pages: Object.freeze([
        '哇啊啊！！聽說你在碼頭拉起了超級稀有的「{fishName}」耶！！我站得遠遠的都想拍手跳起來了！',
        '雖然我個子只有大家三分之二高，拿著小釣竿晃呀晃的，但看到你這麼厲害——我也可以釣到大驚喜！'
      ])
    })
  }),
  'rain-streak': Object.freeze({
    'bear-01': Object.freeze({
      pages: Object.freeze([
        '窗外的雨已經連續下了第 {rainDays} 天了……原本還稍微擔心街角會不會積水，不過看見大家都好好撐傘散步，心裡也跟著平靜下來。',
        '雨天走在麵包店門口時，奶油香氣好像比晴天更濃一點呢。出門記得留意腳邊的水窪，別著涼囉。'
      ])
    }),
    'bear-02': Object.freeze({
      pages: Object.freeze([
        '連續第 {rainDays} 天都是細雨綿綿的日子呢。下雨天的山色變得灰藍藍、軟綿綿的，看久了反而讓人很想打個盹。',
        '天氣濕涼的時候不必急著跑遠路，在屋簷下喝杯熱茶發發呆，慢慢來就好。'
      ])
    }),
    'bear-03': Object.freeze({
      pages: Object.freeze([
        '這已經是第 {rainDays} 天連續下雨了。雨滴順著玻璃溫室的屋頂滑落，把院子裡的小葉片洗得像剛調開的青綠色水彩呢。',
        '陰雨天的光線雖然柔和偏灰，但只要點一盞小燈看書、整理乾燥花束，還是覺得好浪漫呀。'
      ])
    }),
    'bear-04': Object.freeze({
      pages: Object.freeze([
        '……雨，已經連續下了 {rainDays} 天。雨聲敲在窗櫺上，讓整個島都安靜下來。',
        '書房壁爐裡的炭火還暖著。不想淋雨的時候……歡迎來坐著聽雨看書。'
      ])
    }),
    'bear-05': Object.freeze({
      pages: Object.freeze([
        '哇！小熊島已經連續下了 {rainDays} 天雨了耶！廣場石板路變得亮晶晶的，踩過小水窪超級好玩！',
        '從我這雙小雨靴的視角看過去，每片落葉都像漂浮在水上的超級小船喔！你今天也要穿暖暖的出門探險嗎？'
      ])
    })
  }),
  'election-result': Object.freeze({
    'bear-01': Object.freeze({
      pages: Object.freeze([
        '第 {term} 屆小熊島長選舉正式開票了！看著廣場上大家一張一張唸出選票，其實我心裡跟著緊張了好一陣子，好在最後順利推選出 {mayorName} 呢。',
        '這次得票率 {winnerRate}% 的結果大家都看在眼裡，接下來的島嶼生活一定會有更多有趣的新變化。'
      ])
    }),
    'bear-02': Object.freeze({
      pages: Object.freeze([
        '第 {term} 屆島長選戰圓滿落幕囉，恭喜 {mayorName} 以 {winnerRate}% 得票率接下重任。',
        '不管誰當選，看著大家這麼用心地為小熊島思考未來，就覺得這座島一定會繼續穩穩地走下去。'
      ])
    }),
    'bear-03': Object.freeze({
      pages: Object.freeze([
        '開票會場的陽光和掌聲像金色的楓葉一樣暖烘烘的！第 {term} 屆選戰結束，由 {mayorName}（得票率 {winnerRate}%）拿下大家的信任。',
        '我也好期待新政見帶來的柔和風景，等花圃開出新花時再一起去散步看看吧 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      pages: Object.freeze([
        '……嗯，第 {term} 屆選舉的票數都塵埃落定了。{mayorName} 以 {winnerRate}% 得票率獲得了大家的托付。',
        '熱鬧的選戰結束後，島上又回到安穩的呼吸聲。相信接下來的日子會很踏實。'
      ])
    }),
    'bear-05': Object.freeze({
      pages: Object.freeze([
        '哇！！第 {term} 屆島長開票結果超級精彩！恭喜 {mayorName} 拿下 {winnerRate}% 的票數！',
        '我站在投票箱旁邊踮起腳尖看唱票，每一張選票都讓人超級熱血！總有一天我也要試試看把島上變得更好玩！'
      ])
    })
  }),
  'mayor-inauguration': Object.freeze({
    'bear-01': Object.freeze({
      self: Object.freeze([
        '那個……我是剛上任的第 {term} 屆小熊島長小濤！走進市政廳三樓辦公室的時候，心裡其實有點小慌張，不過還是想先寫封信跟你打聲招呼。',
        '接下來我會低調而細心地推進「{policyText}」，一邊留意大家的需求、一邊穩穩照顧好這座島。好我會在思考看看怎麼做得更貼心！'
      ]),
      congrats: Object.freeze([
        '恭喜 {mayorName} 正式上任第 {term} 屆小熊島長！其實從開票前我就悄悄注意到大家很期待你的想法了。',
        '有「{policyText}」的陪伴，小熊島一定會變得更舒適。市政廳三樓有空的話，我再悄悄上去打個招呼！'
      ])
    }),
    'bear-02': Object.freeze({
      self: Object.freeze([
        '大家好呀，我是新上任的第 {term} 屆小熊島長胖胖。坐在市長辦公桌前看著窗外山海，心裡還是提醒自己要沉穩從容、不急不趕。',
        '任內我會慢慢落實「{policyText}」，讓每位小熊在島上都有地方坐著發呆、慢慢走完每一天。慢慢來就好。'
      ]),
      congrats: Object.freeze([
        '寫這封信是想誠心恭賀 {mayorName} 正式就任第 {term} 屆小熊島長！',
        '接下來「{policyText}」就要慢慢在島上發芽了呢，別太操勞，偶爾也記得去廣場長椅歇歇腳喔。'
      ])
    }),
    'bear-03': Object.freeze({
      self: Object.freeze([
        '帶著像清晨露水般閃亮的心情寫下這封信——我是第 {term} 屆新任島長紅毛熊美美！',
        '接下來的日子，我會像照料溫室花朵一樣細心實踐「{policyText}」，把整座小熊島點綴得像水彩畫一樣柔和溫暖。'
      ]),
      congrats: Object.freeze([
        '祝賀 {mayorName} 榮任第 {term} 屆小熊島長！夕陽下的市政廳白牆襯著新旗幟，看起來好有朝氣呢。',
        '期待你帶來的「{policyText}」讓海風和街道染上新的光彩，就像寫下溫柔的島嶼新篇章一樣 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      self: Object.freeze([
        '……我是第 {term} 屆小熊島長哈瑞寶。雖然平常不太習慣站在太多目光裡，但既然下定了決心，我就會全力以赴。',
        '「{policyText}」……每一項我都會安靜而堅定地做到位。有需要時，市政廳三樓的門會開著。'
      ]),
      congrats: Object.freeze([
        '……寫封小紙條，恭喜 {mayorName} 就任第 {term} 屆小熊島長。',
        '「{policyText}」很適合這座安靜又溫暖的小島。書中的故事還是要靠自己的努力去實踐……願你一切順利。'
      ])
    }),
    'bear-05': Object.freeze({
      self: Object.freeze([
        '哇啊啊！！大家好！我是第 {term} 屆最迷你的新任島長 zion！！站在市長椅子上雖然要墊個軟墊才能看清楚窗外，但我超級有幹勁！',
        '我已經準備好全力推動「{policyText}」大冒險了！跟著我一起把小熊島變得超級有趣吧！'
      ]),
      congrats: Object.freeze([
        '哇！恭喜 {mayorName} 正式上任第 {term} 屆小熊島長！站在市政廳前仰望三樓陽台的時候覺得超級帥氣的！',
        '以後「{policyText}」開跑時記得也算我一份，小小隻的我也可以幫忙到處跑腿宣傳喔！'
      ])
    })
  })
});

export function eventLetterIdFor(scenario, day = 1) {
  const safeScenario = EVENT_LETTER_SCENARIOS.includes(scenario) ? scenario : 'daily-wish';
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  return 'evt:' + safeScenario + ':day-' + safeDay;
}

export const POSTCARD_DAILY_LIMIT = 2;
export const POSTCARD_REPLY_DELAY_MINUTES = 120;
export const MAX_PENDING_POSTCARDS = 6;

export const POSTCARD_SCENES = Object.freeze([
  Object.freeze({ id: 'beach', name: '貝殼沙灘', area: '東南海岸', stamp: '🐚 海風貝殼郵戳', shortTitle: '沙灘明信片' }),
  Object.freeze({ id: 'lighthouse', name: '海角燈室', area: '東北海角', stamp: '🏮 燈塔光束郵戳', shortTitle: '燈塔明信片' }),
  Object.freeze({ id: 'harbor', name: '港口候船室', area: '南岸', stamp: '⚓ 南岸碼頭郵戳', shortTitle: '港口明信片' }),
  Object.freeze({ id: 'cafe', name: '海濱咖啡廳', area: '海濱商店街', stamp: '☕ 焦糖拿鐵郵戳', shortTitle: '咖啡廳明信片' }),
  Object.freeze({ id: 'park', name: '環島操場', area: '西南岸', stamp: '🐾 紅土跑道郵戳', shortTitle: '公園明信片' }),
  Object.freeze({ id: 'bakery', name: '晨光麵包店', area: '海濱商店街', stamp: '🥐 磚窯暖香郵戳', shortTitle: '麵包店明信片' }),
  Object.freeze({ id: 'grocer', name: '潮風雜貨店', area: '海濱商店街', stamp: '🍋 玻璃罐糖郵戳', shortTitle: '雜貨店明信片' }),
  Object.freeze({ id: 'hall-2f', name: '市政廳 2F 辦公區', area: '中央廣場', stamp: '🏛️ 島務印記郵戳', shortTitle: '市政廳明信片' }),
  Object.freeze({ id: 'island', name: '中央廣場', area: '島心', stamp: '⛲ 噴泉廣場郵戳', shortTitle: '島嶼明信片' })
]);

const POSTCARD_SCENES_BY_ID = Object.freeze(Object.fromEntries(POSTCARD_SCENES.map(s => [s.id, s])));
export const POSTCARD_SCENE_IDS = Object.freeze(POSTCARD_SCENES.map(s => s.id));

const POSTCARD_EVENT_META = Object.freeze({ icon: '📮', title: '地點明信片回信' });

/** Sanitize persisted event-triggered letters and keep read status synced with lettersRead. */
export function sanitizeEventLetters(rawList, lettersRead = []) {
  if (!Array.isArray(rawList)) return [];
  const readSet = new Set(Array.isArray(lettersRead) ? lettersRead.filter(x => typeof x === 'string') : []);
  const seenKey = new Set();
  const clean = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const isPostcardReply = item.scenario === 'postcard-reply';
    if (!EVENT_LETTER_SCENARIOS.includes(item.scenario) && !isPostcardReply) continue;
    const day = Number.isInteger(item.day) && item.day >= 1 ? item.day : null;
    if (!day) continue;
    const senderId = typeof item.senderId === 'string' && VALID_BEAR_IDS.has(item.senderId) ? item.senderId : null;
    if (!senderId) continue;
    const id = typeof item.id === 'string' && item.id.trim()
      ? item.id.trim().slice(0, 64)
      : (isPostcardReply ? '' : eventLetterIdFor(item.scenario, day));
    if (!id) continue;
    const dedupeKey = isPostcardReply ? ('postcard-reply:' + id) : (item.scenario + ':' + day);
    if (seenKey.has(dedupeKey)) continue;
    const pages = Array.isArray(item.pages)
      ? item.pages.filter(p => typeof p === 'string' && p.trim()).map(p => p.trim().slice(0, 320)).slice(0, 4)
      : [];
    if (!pages.length) continue;
    seenKey.add(dedupeKey);
    const meta = isPostcardReply ? POSTCARD_EVENT_META : EVENT_LETTER_META[item.scenario];
    const senderName = typeof item.senderName === 'string' && item.senderName.trim()
      ? item.senderName.trim().slice(0, 32)
      : (LETTER_BEAR_NAMES[senderId] ?? '小熊朋友');
    const title = typeof item.title === 'string' && item.title.trim()
      ? item.title.trim().slice(0, 48)
      : meta.title;
    const sender = typeof item.sender === 'string' && item.sender.trim()
      ? item.sender.trim().slice(0, 64)
      : (senderName + ' · ' + title);
    const read = Boolean(item.read) || readSet.has(id);
    const entry = {
      id,
      scenario: item.scenario,
      day,
      senderId,
      senderName,
      sender,
      title,
      icon: typeof item.icon === 'string' && item.icon ? item.icon.slice(0, 8) : meta.icon,
      pages,
      read
    };
    if (isPostcardReply && typeof item.sceneId === 'string' && Object.hasOwn(POSTCARD_SCENES_BY_ID, item.sceneId)) {
      entry.sceneId = item.sceneId;
    }
    clean.push(entry);
  }
  return clean.slice(-MAX_EVENT_LETTERS);
}

/** Sanitize consecutive rainy-day tracker for save persistence and legacy save defaults. */
export function sanitizeRainStreak(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const count = Number.isInteger(src.count) && src.count >= 0 ? Math.min(999, src.count) : 0;
  const lastRainDay = Number.isInteger(src.lastRainDay) && src.lastRainDay >= 0 ? src.lastRainDay : 0;
  return { count, lastRainDay };
}

/** Pick deterministic resident sender based on scenario, player character, and context. */
export function pickEventLetterSender(state = {}, scenario = 'daily-wish', context = {}) {
  const allBears = [...VALID_BEAR_IDS];
  const playerId = typeof state?.player === 'string' && VALID_BEAR_IDS.has(state.player) ? state.player : null;
  const day = Number.isInteger(context?.day) && context.day >= 1
    ? context.day
    : (Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1);

  if (scenario === 'mayor-inauguration') {
    const mayorId = typeof context?.mayorId === 'string' && VALID_BEAR_IDS.has(context.mayorId)
      ? context.mayorId
      : currentMayorId(state);
    if (mayorId && mayorId !== playerId) return mayorId;
  }

  let pool = playerId ? allBears.filter(id => id !== playerId) : allBears;
  if (scenario === 'election-result' && typeof context?.mayorId === 'string' && VALID_BEAR_IDS.has(context.mayorId)) {
    const nonMayor = pool.filter(id => id !== context.mayorId);
    if (nonMayor.length) pool = nonMayor;
  }
  if (!pool.length) pool = allBears;

  if (typeof context?.bearId === 'string' && pool.includes(context.bearId)) {
    return context.bearId;
  }

  const scenIdx = Math.max(0, EVENT_LETTER_SCENARIOS.indexOf(scenario));
  const extraSeed = (Number.isInteger(context?.seedOffset) ? context.seedOffset : 0)
    + (Number.isInteger(context?.rainDays) ? context.rainDays : 0)
    + (Number.isInteger(context?.term) ? context.term : 0)
    + (typeof context?.fishId === 'string' ? context.fishId.length : 0);
  const idx = Math.abs(day - 1 + scenIdx * 2 + extraSeed) % pool.length;
  return pool[idx];
}

/** Generate and enqueue an event-triggered letter with same-day scenario dedupe and no-burst guard. */
export function triggerEventLetter(state, scenario, context = {}) {
  if (!state || typeof state !== 'object' || !EVENT_LETTER_SCENARIOS.includes(scenario)) {
    return { triggered: false, reason: 'invalid', letter: null };
  }
  const day = Number.isInteger(context?.day) && context.day >= 1
    ? context.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  state.lettersRead = Array.isArray(state.lettersRead)
    ? [...new Set(state.lettersRead.filter(x => typeof x === 'string'))]
    : [];
  state.eventLetters = sanitizeEventLetters(state.eventLetters, state.lettersRead);

  const id = eventLetterIdFor(scenario, day);
  if (state.eventLetters.some(l => l.scenario === scenario && l.day === day) || state.lettersRead.includes(id)) {
    return { triggered: false, reason: 'duplicate-day', letter: null };
  }

  const unreadCount = state.eventLetters.filter(l => !l.read).length;
  if (unreadCount >= MAX_UNREAD_EVENT_LETTERS) {
    return { triggered: false, reason: 'unread-cap', letter: null };
  }

  const senderId = pickEventLetterSender(state, scenario, { ...context, day });
  const senderName = LETTER_BEAR_NAMES[senderId] ?? '小濤';
  const meta = EVENT_LETTER_META[scenario];

  let fishName = typeof context?.fishName === 'string' && context.fishName.trim() ? context.fishName.trim() : '';
  if (!fishName && typeof context?.fishId === 'string') {
    fishName = FISH_CATALOG.find(f => f.id === context.fishId)?.name ?? '';
  }
  if (!fishName) fishName = '珍貴海魚';

  const mayorId = typeof context?.mayorId === 'string' && VALID_BEAR_IDS.has(context.mayorId)
    ? context.mayorId
    : currentMayorId(state);
  const mayorName = typeof context?.mayorName === 'string' && context.mayorName.trim()
    ? context.mayorName.trim()
    : (LETTER_BEAR_NAMES[mayorId] ?? '胖胖');
  const term = Number.isInteger(context?.term) && context.term >= 1
    ? context.term
    : (state.election?.term ?? 1);
  const winnerRate = Number.isFinite(context?.winnerRate)
    ? Math.max(0, Math.min(100, Math.round(context.winnerRate)))
    : (state.election?.winnerRate ?? 60);

  const rawPolicies = Array.isArray(context?.mayorPolicies)
    ? context.mayorPolicies
    : (state.election?.mayorPolicies ?? []);
  const policyNames = rawPolicies.map(pid => POLICY_SHORT_LABELS[pid]).filter(Boolean);
  const policyText = policyNames.length ? policyNames.join('、') : '島嶼日常守護計畫';

  const totalCompleted = Number.isInteger(context?.totalCompleted) && context.totalCompleted >= 1
    ? context.totalCompleted
    : Math.max(1, state.dailyWishRecord?.totalCompleted ?? 1);
  const rainDays = Number.isInteger(context?.rainDays) && context.rainDays >= 2
    ? context.rainDays
    : Math.max(2, state.rainStreak?.count ?? 2);

  const vars = {
    day,
    totalCompleted,
    fishName,
    rainDays,
    term,
    mayorName,
    winnerRate,
    policyText
  };

  const scenTemplates = EVENT_LETTER_TEMPLATES[scenario];
  const bearTpl = scenTemplates?.[senderId] ?? scenTemplates?.['bear-01'];
  let rawPages;
  if (scenario === 'mayor-inauguration') {
    const mode = senderId === mayorId ? 'self' : 'congrats';
    rawPages = bearTpl?.[mode] ?? bearTpl?.congrats ?? [];
  } else {
    rawPages = bearTpl?.pages ?? [];
  }

  const pages = rawPages.map(p => formatLetterTemplate(p, vars)).filter(Boolean);
  if (scenario === 'election-result') {
    const campaign = context?.campaign !== undefined ? context.campaign : getCampaignData();
    const standingsSrc = Array.isArray(context?.standings)
      ? context.standings
      : (state.election?.term === term ? state.election?.standings : []);
    const { winner, runnersUp } = resolveCeremonyStandings(
      { mayorId, mayorName, standings: standingsSrc },
      campaign
    );
    const winLine = pickCeremonyWinnerLine(winner.bearId, { term, winnerName: winner.name }, { campaign });
    if (winLine) {
      pages.push(('🎊 開票之夜感言：' + winner.name + '「' + winLine + '」').slice(0, 320));
    }
    if (runnersUp.length) {
      const reactions = runnersUp.map(r => {
        const line = pickCeremonyRunnerUpLine(r.bearId, { term, winnerName: winner.name }, { campaign });
        return line ? r.name + '「' + line + '」' : null;
      }).filter(Boolean);
      if (reactions.length) {
        pages.push(('💐 候選人溫暖回應：' + reactions.join('；')).slice(0, 320));
      }
    }
  }
  const boundedPages = pages.slice(0, 4);
  if (!boundedPages.length) return { triggered: false, reason: 'empty-template', letter: null };

  const letter = {
    id,
    scenario,
    day,
    senderId,
    senderName,
    sender: senderName + ' · ' + meta.title,
    title: meta.title,
    icon: meta.icon,
    pages: boundedPages,
    read: false
  };
  state.eventLetters.push(letter);
  if (state.eventLetters.length > MAX_EVENT_LETTERS) {
    state.eventLetters = state.eventLetters.slice(-MAX_EVENT_LETTERS);
  }
  return { triggered: true, reason: null, letter };
}

/** Track consecutive rainy days without backfilling across skipped/offline days. */
export function updateRainStreak(state, options = {}) {
  if (!state || typeof state !== 'object') {
    return { count: 0, lastRainDay: 0, isStreak: false };
  }
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const weather = typeof options?.weather === 'string' ? options.weather : state.weather;
  const prev = sanitizeRainStreak(state.rainStreak);

  let next;
  if (weather === 'rain') {
    if (prev.lastRainDay === day) {
      next = { count: Math.max(1, prev.count), lastRainDay: day };
    } else if (prev.lastRainDay === day - 1) {
      next = { count: Math.min(999, prev.count + 1), lastRainDay: day };
    } else {
      next = { count: 1, lastRainDay: day };
    }
  } else {
    next = { count: 0, lastRainDay: 0 };
  }
  state.rainStreak = next;
  return { ...next, isStreak: weather === 'rain' && next.count >= 2 };
}

/** Update rain streak for today and send a rain-streak letter when 2+ consecutive rainy days occur. */
export function recordWeatherAndCheckRainLetter(state, options = {}) {
  const streak = updateRainStreak(state, options);
  if (!streak.isStreak) {
    return { streak, letterResult: { triggered: false, reason: 'no-streak', letter: null } };
  }
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1);
  const letterResult = triggerEventLetter(state, 'rain-streak', { day, rainDays: streak.count });
  return { streak, letterResult };
}

/** Mark an event letter (or story letter) as read across both eventLetters and lettersRead. */
export function markEventLetterRead(state, letterId) {
  if (!state || typeof state !== 'object' || typeof letterId !== 'string' || !letterId) return false;
  state.lettersRead = Array.isArray(state.lettersRead)
    ? [...new Set(state.lettersRead.filter(x => typeof x === 'string'))]
    : [];
  let changed = false;
  if (!state.lettersRead.includes(letterId)) {
    state.lettersRead.push(letterId);
    changed = true;
    if (ISLAND_LETTERS.some(m => m.id === letterId)) {
      recordWeeklyMilestone(state, 'letterNew', state.day);
    }
  }
  if (Array.isArray(state.eventLetters)) {
    for (const mail of state.eventLetters) {
      if (mail && mail.id === letterId && !mail.read) {
        mail.read = true;
        changed = true;
      }
    }
  }
  return changed;
}

/** Return letters formatted for the journal notebook UI (event letters + read story letters). */
export function getNotebookLetters(state = {}) {
  const readSet = new Set(Array.isArray(state?.lettersRead) ? state.lettersRead.filter(x => typeof x === 'string') : []);
  const events = sanitizeEventLetters(state?.eventLetters, [...readSet]).map(mail => ({
    ...mail,
    read: Boolean(mail.read || readSet.has(mail.id)),
    isEvent: true
  })).reverse();

  const storyRead = ISLAND_LETTERS
    .filter(mail => readSet.has(mail.id))
    .map(mail => ({
      id: mail.id,
      scenario: 'story',
      day: null,
      senderId: null,
      senderName: mail.sender.split(' · ')[0] || mail.sender,
      sender: mail.sender,
      title: mail.sender,
      icon: '✉️',
      pages: [...mail.pages],
      read: true,
      isEvent: false
    }))
    .reverse();

  const unreadStoryCount = ISLAND_LETTERS.filter(mail => !readSet.has(mail.id) && mail.unlock(state)).length;
  const unreadEventCount = events.filter(mail => !mail.read).length;
  const letters = [...events, ...storyRead];
  return {
    letters,
    total: letters.length,
    unreadEventCount,
    unreadStoryCount,
    unreadTotal: unreadEventCount + unreadStoryCount
  };
}

export const BEACH_SHELLS = Object.freeze([
  Object.freeze({ id: 'scallop', icon: '🐚', name: '扇貝', image: 'assets/items/shells/scallop.webp' }),
  Object.freeze({ id: 'conch', icon: '🐚', name: '螺旋海螺', image: 'assets/items/shells/conch.webp' }),
  Object.freeze({ id: 'clam', icon: '🦪', name: '珍珠蛤蜊', image: 'assets/items/shells/clam.webp' }),
  Object.freeze({ id: 'starfish', icon: '⭐', name: '橘粉海星', image: 'assets/items/shells/starfish.webp' }),
  Object.freeze({ id: 'sand-dollar', icon: '🐚', name: '海錢幣貝', image: 'assets/items/shells/sand-dollar.webp' }),
  Object.freeze({ id: 'cowrie', icon: '🐚', name: '粉彩寶螺', image: 'assets/items/shells/cowrie.webp' })
]);

export const EFFECT_ASSETS = Object.freeze({
  sparkle: 'assets/animations/effects/sparkle.webp',
  heart: 'assets/animations/effects/heart.webp',
  splash: 'assets/animations/effects/splash.webp',
  music: 'assets/animations/effects/music-note.webp',
  star: 'assets/animations/effects/star.webp',
  question: 'assets/animations/effects/thought-question.webp',
  exclaim: 'assets/animations/effects/thought-exclaim.webp',
  rainbow: 'assets/animations/effects/rainbow.webp'
});

/** Unified UI portrait display scale (all five bears render at the same box size). */
export const BEAR_PORTRAIT_SCALES = Object.freeze({
  'bear-01': 1,
  'bear-02': 1,
  'bear-03': 1,
  'bear-04': 1,
  'bear-05': 1
});

/** Return the unified UI portrait display scale (1) regardless of in-world body size. */
export function bearPortraitScaleFor(bearId) {
  return typeof bearId === 'string' && Object.hasOwn(BEAR_PORTRAIT_SCALES, bearId)
    ? BEAR_PORTRAIT_SCALES[bearId]
    : 1;
}

function isSafeAssetPath(path) {
  if (typeof path !== 'string') return false;
  const trimmed = path.trim();
  if (!trimmed || trimmed.includes('incoming/')) return false;
  return trimmed.startsWith('assets/') || trimmed.startsWith('data:');
}

function passesAssetAvailability(candidate, options = {}) {
  if (!isSafeAssetPath(candidate)) return null;
  const trimmed = candidate.trim();
  if (typeof options?.exists === 'function' && !options.exists(trimmed)) return null;
  if (options?.availableAssets instanceof Set && !options.availableAssets.has(trimmed)) return null;
  return trimmed;
}

/** Resolve a safe item image path from an item object or ID, returning null when absent or missing. */
export function resolveItemImage(itemOrId, options = {}) {
  let candidate = null;
  if (itemOrId && typeof itemOrId === 'object') {
    if (isSafeAssetPath(itemOrId.image)) candidate = itemOrId.image.trim();
    else if (typeof itemOrId.id === 'string') return resolveItemImage(itemOrId.id, options);
  } else if (typeof itemOrId === 'string' && itemOrId.trim()) {
    const id = itemOrId.trim();
    const match = TREASURES.find(t => t.id === id)
      ?? FISH_CATALOG.find(f => f.id === id)
      ?? SHOP_TREATS.find(t => t.id === id)
      ?? ARTISAN_TREATS.find(t => t.id === id)
      ?? BEACH_SHELLS.find(s => s.id === id);
    if (match && isSafeAssetPath(match.image)) candidate = match.image.trim();
  }
  return candidate ? passesAssetAvailability(candidate, options) : null;
}

/** Build a deterministic Phaser texture cache key for a clothing asset path. */
export function clothingAssetTextureKey(path) {
  return typeof path === 'string' && path.trim() ? 'clothing-art-' + path.trim() : null;
}

/**
 * Resolve a safe clothing thumbnail or worn image path from a clothing item or ID.
 * Returns null when no external watercolor/PNG asset is configured yet.
 */
export function resolveClothingImage(itemOrId, options = {}) {
  const item = itemOrId && typeof itemOrId === 'object'
    ? itemOrId
    : (typeof itemOrId === 'string' ? clothingItemById(itemOrId.trim()) : null);
  if (!item) return null;
  const facing = ['up', 'down', 'left', 'right'].includes(options?.facing) ? options.facing : null;
  const candidates = options?.mode === 'wear'
    ? [facing ? item.wearImages?.[facing] : null, item.wearImage, item.image]
    : [item.image, facing ? item.wearImages?.[facing] : null, item.wearImages?.down, item.wearImage];
  for (const cand of candidates) {
    const safe = passesAssetAvailability(cand, options);
    if (safe) return safe;
  }
  return null;
}

/**
 * Resolve the worn accessory image path and horizontal flip flag for a facing direction.
 * Supports per-facing wearImages (mirroring left/right when only one side is provided),
 * a single wearImage, or the catalog thumbnail image, returning null to trigger procedural fallback.
 */
export function resolveClothingWearArt(itemOrId, facing = 'down', options = {}) {
  const item = itemOrId && typeof itemOrId === 'object'
    ? itemOrId
    : (typeof itemOrId === 'string' ? clothingItemById(itemOrId.trim()) : null);
  if (!item) return null;
  const safeFacing = ['up', 'down', 'left', 'right'].includes(facing) ? facing : 'down';
  const direct = passesAssetAvailability(item.wearImages?.[safeFacing], options);
  if (direct) return { path: direct, flipX: false };
  if (safeFacing === 'right') {
    const mirrorLeft = passesAssetAvailability(item.wearImages?.left, options);
    if (mirrorLeft) return { path: mirrorLeft, flipX: true };
  } else if (safeFacing === 'left') {
    const mirrorRight = passesAssetAvailability(item.wearImages?.right, options);
    if (mirrorRight) return { path: mirrorRight, flipX: true };
  }
  const shared = passesAssetAvailability(item.wearImage, options)
    ?? passesAssetAvailability(item.image, options);
  if (!shared) return null;
  const flipX = Boolean((item.wearFlipLeft && safeFacing === 'left') || (item.wearFlipRight && safeFacing === 'right'));
  return { path: shared, flipX };
}

/** Resolve a safe effect image path by effect key, returning null if unavailable. */
export function resolveEffectImage(effectKey, options = {}) {
  if (typeof effectKey !== 'string' || !Object.hasOwn(EFFECT_ASSETS, effectKey)) return null;
  const candidate = EFFECT_ASSETS[effectKey];
  if (!isSafeAssetPath(candidate)) return null;
  if (typeof options?.exists === 'function' && !options.exists(candidate)) return null;
  if (options?.availableAssets instanceof Set && !options.availableAssets.has(candidate)) return null;
  return candidate;
}

/** Resolve a representative watercolor thumbnail path for a daily wish goal, or null when text-only. */
export function resolveGoalImage(goal, options = {}) {
  if (!goal || typeof goal !== 'object') return null;
  if (goal.image) return resolveItemImage({ image: goal.image }, options);
  if (goal.targetId) return resolveItemImage(goal.targetId, options);
  if (goal.id === 'fish') return resolveItemImage('salt-sardine', options);
  if (goal.id === 'beach') return resolveItemImage('scallop', options);
  if (goal.id === 'bake') return resolveItemImage('honey-croissant', options);
  if (goal.id === 'gift') return resolveItemImage('sea-latte', options);
  return null;
}

export const MAX_WEEKLY_JOURNAL_WEEKS = 12;

export const WEEKLY_MILESTONE_FIELDS = Object.freeze([
  'wishNew',
  'fishNew',
  'treasureNew',
  'spotNew',
  'placeNew',
  'keepsakeNew',
  'letterNew'
]);

export const WEEKLY_CLOSING_LINES = Object.freeze({
  'bear-01': Object.freeze({
    name: '小濤',
    rich: Object.freeze([
      '這七天悄悄累積了不少新發現與小故事呢……雖然平常不愛張揚，但我其實一直有在替你記著。好我會在思考看看，下週要不要一起去看看沒注意過的角落！',
      '原來這週已經慢慢收集了這麼多回憶呀……沒什麼好慌張的，能照著自己的節奏把島嶼逛熟最踏實了。好我會在思考看看，下週先去哪裡晃晃呢！'
    ]),
    cozy: Object.freeze([
      '這一週平平穩穩地過去了……有時候低調散步、聽聽海風，就算沒有特別的安排也滿舒服的。下週再一起慢慢觀察島上的變化吧！',
      '吹著這週的風晃了一圈，發現島上還是照常悠哉地轉動著呢……不急著趕什麼進度，好我會在思考看看下週想去看哪片海景。'
    ])
  }),
  'bear-02': Object.freeze({
    name: '胖胖',
    rich: Object.freeze([
      '這七天在島上走走停停，收穫了好多溫暖的小片段呀……你看，繞遠路果然是認識小熊島最快的捷徑，下週也慢慢來就好。',
      '不知不覺又陪著你走過滿滿一週呢……那些釣上來的魚、收到的信和小物，都是不急不趕累積起來的寶藏，下週也繼續悠哉散步吧。'
    ]),
    cozy: Object.freeze([
      '這一週安安穩穩地過去了呀……偶爾坐在長椅上看著遠山發呆，也是一段很棒的島嶼時光，慢慢來就好。',
      '天色和海風都有自己的節奏呢……這週沒有趕行程也很好，下週想出發的時候再慢慢邁步就好。'
    ])
  }),
  'bear-03': Object.freeze({
    name: '紅毛熊美美',
    rich: Object.freeze([
      '這七天被水彩般的日光和這麼多閃亮亮的回憶填滿了呢……真想把這份溫柔節奏收進未來的醫學院筆記裡，下週也要一起綻放喔 ✿',
      '看著這週的花瓣和微光，還有你收進手札裡的每個小收穫，整座島都像畫冊一樣充滿生命力呢……這就是我想守護的風景呀！'
    ]),
    cozy: Object.freeze([
      '看著這週的風與花瓣緩緩飄落……不用刻意填滿每一頁，淡雅留白的風景本身就已經像溫柔的水彩畫了呢。',
      '安靜散步的這一週，陽光依然溫柔地照著花圃呀……照顧好心情和腳步，也是成為好醫生的第一步呢。'
    ])
  }),
  'bear-04': Object.freeze({
    name: '哈瑞寶小熊',
    rich: Object.freeze([
      '……這七天你走過的路和收下的故事，我都安靜記在週記裡了。把每個小瞬間實踐出來……比書頁還要溫暖。',
      '……海聲聽見了這週的每個腳步。不用張揚……只要回頭翻翻手札，就知道自己悄悄走過這麼多風景了。'
    ]),
    cozy: Object.freeze([
      '……海聲和咖啡香陪著度過了這一週。話不用多……只要照著自己的心意自在生活，就已經很足夠了。',
      '……翻了一週安靜的日子。沒有特別的事也沒關係……有風有海，就是很好的一週。'
    ])
  }),
  'bear-05': Object.freeze({
    name: 'zion',
    rich: Object.freeze([
      '哇！這七天在島上累積了超級多厲害的回憶耶！我從矮矮的視角一路仰望著你的冒險，下週不管去哪裡我也可以一起衝！',
      '超級棒的一週！又是收信、又是發現新東西，整座島都亮晶晶的！下週的新章節，我也可以陪你繼續大冒險喔！'
    ]),
    cozy: Object.freeze([
      '哇！這七天吹過好多舒服的海風！就算只是到處走走看看，對我來說也是超級好玩的散步，下週我也可以再陪你繞島一圈！',
      '這週安安靜靜地走過每個路口，從我的小個子視角看過去還是超級有趣！下週想再去哪裡探險，我也可以馬上出發！'
    ])
  })
});

function clampWeeklyCount(value, max = 99) {
  return Number.isInteger(value) && value > 0 ? Math.min(max, value) : 0;
}

/** Sanitize persisted per-week journal milestone counters with bounded history length. */
export function sanitizeWeeklyJournal(raw) {
  if (!Array.isArray(raw)) return [];
  const byWeek = new Map();
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const week = Number.isInteger(item.week) && item.week >= 1 ? item.week : 0;
    if (!week) continue;
    const prev = byWeek.get(week) ?? {
      week,
      wishNew: 0,
      fishNew: 0,
      treasureNew: 0,
      spotNew: 0,
      placeNew: 0,
      keepsakeNew: 0,
      letterNew: 0
    };
    const next = {
      week,
      wishNew: Math.min(7, prev.wishNew + clampWeeklyCount(item.wishNew, 7)),
      fishNew: Math.min(99, prev.fishNew + clampWeeklyCount(item.fishNew)),
      treasureNew: Math.min(99, prev.treasureNew + clampWeeklyCount(item.treasureNew)),
      spotNew: Math.min(99, prev.spotNew + clampWeeklyCount(item.spotNew)),
      placeNew: Math.min(99, prev.placeNew + clampWeeklyCount(item.placeNew)),
      keepsakeNew: Math.min(99, prev.keepsakeNew + clampWeeklyCount(item.keepsakeNew)),
      letterNew: Math.min(99, prev.letterNew + clampWeeklyCount(item.letterNew))
    };
    const total = WEEKLY_MILESTONE_FIELDS.reduce((sum, f) => sum + next[f], 0);
    if (total > 0) byWeek.set(week, next);
  }
  return [...byWeek.values()]
    .sort((a, b) => a.week - b.week)
    .slice(-MAX_WEEKLY_JOURNAL_WEEKS);
}

/** Increment a milestone counter on the active week bucket while keeping save size bounded. */
export function recordWeeklyMilestone(state, field, day = state?.day) {
  if (!state || typeof state !== 'object' || !WEEKLY_MILESTONE_FIELDS.includes(field)) return null;
  const safeDay = Number.isInteger(day) && day >= 1
    ? day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const week = Math.floor((safeDay - 1) / SEASON_LENGTH_DAYS) + 1;
  const maxVal = field === 'wishNew' ? 7 : 99;
  const list = sanitizeWeeklyJournal(state.weeklyJournal);
  let bucket = list.find(entry => entry.week === week);
  if (!bucket) {
    bucket = {
      week,
      wishNew: 0,
      fishNew: 0,
      treasureNew: 0,
      spotNew: 0,
      placeNew: 0,
      keepsakeNew: 0,
      letterNew: 0
    };
    list.push(bucket);
  }
  bucket[field] = Math.min(maxVal, bucket[field] + 1);
  state.weeklyJournal = sanitizeWeeklyJournal(list);
  return state.weeklyJournal.find(entry => entry.week === week) ?? bucket;
}

/** Deterministically pick the duty bear for a 7-day journal week across all five bears. */
export function pickWeeklyDutyBear(state = {}, weekNumber = 1, options = {}) {
  const safeWeek = Number.isInteger(weekNumber) && weekNumber >= 1 ? weekNumber : 1;
  const bearId = typeof options?.bearId === 'string' && VALID_BEAR_IDS.has(options.bearId)
    ? options.bearId
    : FORECAST_BEAR_ORDER[(safeWeek - 1) % FORECAST_BEAR_ORDER.length];
  return {
    bearId,
    speakerName: LETTER_BEAR_NAMES[bearId] ?? '小濤',
    roleLabel: '當週值日小熊',
    week: safeWeek
  };
}

function buildLegacyCollectionNote(counts) {
  const parts = [];
  if (counts.fishCaughtCount > 0) parts.push('釣獲 ' + counts.fishCaughtCount + ' 種海魚');
  if (counts.treasureCount > 0) parts.push('收藏 ' + counts.treasureCount + ' 件島嶼小物');
  if (counts.spotCount > 0) parts.push('發現 ' + counts.spotCount + ' 處秘密角落');
  if (counts.discoveredCount > 0) parts.push('探訪 ' + counts.discoveredCount + ' 個島上地點');
  if (counts.keepsakeCount > 0) parts.push('獲得 ' + counts.keepsakeCount + ' 份友誼紀念物');
  if (counts.storyLettersReadCount > 0) parts.push('讀過 ' + counts.storyLettersReadCount + ' 封禮物信');
  if (counts.totalWishCompleted > 0 && counts.wishDaysAll.length === 0) {
    parts.push('完成過 ' + counts.totalWishCompleted + ' 次島嶼心願');
  }
  return parts.length ? '旅途累積已收錄：' + parts.join('、') : '';
}

/** Derive cozy 7-day weekly review entries from existing records with friendly empty fallback. */
export function buildWeeklyJournalSummary(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const currentDay = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const currentWeek = Math.floor((currentDay - 1) / SEASON_LENGTH_DAYS) + 1;
  const currentSeason = seasonForDay(currentDay);

  const buckets = sanitizeWeeklyJournal(safeState.weeklyJournal);
  const bucketByWeek = new Map(buckets.map(b => [b.week, b]));

  const wishRecord = sanitizeDailyWishRecord(safeState.dailyWishRecord, currentDay);
  const wishDaysSet = new Set(wishRecord.completedDays);
  if (
    Number.isInteger(safeState.dailyGoals?.day)
    && safeState.dailyGoals.day >= 1
    && safeState.dailyGoals.bonusClaimed
    && Array.isArray(safeState.dailyGoals.done)
    && safeState.dailyGoals.done.length >= 3
  ) {
    wishDaysSet.add(safeState.dailyGoals.day);
  }
  const wishDaysAll = [...wishDaysSet].sort((a, b) => a - b);

  const eventLettersAll = sanitizeEventLetters(safeState.eventLetters, safeState.lettersRead);
  const electionHistoryAll = Array.isArray(safeState.electionHistory)
    ? safeState.electionHistory.filter(e => e && typeof e === 'object' && Number.isInteger(e.electedDay) && e.electedDay >= 1)
    : [];
  const fishReward = safeState.fishCatalogReward && typeof safeState.fishCatalogReward === 'object' && !safeState.fishCatalogReward.legacy
    && Number.isInteger(safeState.fishCatalogReward.completedDay) && safeState.fishCatalogReward.completedDay >= 1
    ? safeState.fishCatalogReward
    : null;

  const fishCaughtCount = countCaughtFish(safeState.fishCaught);
  const treasureCount = countCollectedTreasures(safeState.treasures);
  const discoveredCount = Array.isArray(safeState.discovered)
    ? new Set(safeState.discovered.filter(x => typeof x === 'string' && x)).size
    : 0;
  const spotCount = Array.isArray(safeState.hiddenSpots)
    ? new Set(safeState.hiddenSpots.filter(x => typeof x === 'string' && x)).size
    : 0;
  const keepsakeCount = Array.isArray(safeState.keepsakes)
    ? new Set(safeState.keepsakes.filter(x => typeof x === 'string' && x)).size
    : 0;
  const storyLettersReadCount = Array.isArray(safeState.lettersRead)
    ? ISLAND_LETTERS.filter(m => safeState.lettersRead.includes(m.id)).length
    : 0;

  const hasBucketRecords = buckets.length > 0;
  const hasDatedRecords = wishDaysAll.length > 0
    || eventLettersAll.length > 0
    || electionHistoryAll.length > 0
    || Boolean(fishReward);
  const hasLegacyCollections = fishCaughtCount > 0
    || treasureCount > 0
    || discoveredCount > 0
    || spotCount > 0
    || keepsakeCount > 0
    || storyLettersReadCount > 0
    || wishRecord.totalCompleted > 0
    || (Number.isInteger(safeState.badges) && safeState.badges > 0)
    || (Number.isInteger(safeState.bestBeachScore) && safeState.bestBeachScore > 0)
    || (Number.isFinite(safeState.bestRun) && safeState.bestRun > 0)
    || (Number.isFinite(safeState.bestTrackRun) && safeState.bestTrackRun > 0);

  if (!hasBucketRecords && !hasDatedRecords && !hasLegacyCollections) {
    return {
      currentDay,
      currentWeek,
      currentSeason,
      hasRecords: false,
      emptyMessage: '還沒有寫下週記的回憶……在島上散步、釣魚、許願完成心願或等第 7 天滿一週，這裡就會慢慢收錄溫柔的每週小結喔！',
      entries: []
    };
  }

  const minWindowWeek = Math.max(1, currentWeek - MAX_WEEKLY_JOURNAL_WEEKS + 1);
  const candidateWeeks = new Set();

  if (hasBucketRecords || hasDatedRecords) {
    for (let w = minWindowWeek; w < currentWeek; w++) {
      candidateWeeks.add(w);
    }
    for (const b of buckets) {
      if (b.week >= minWindowWeek && b.week <= currentWeek) candidateWeeks.add(b.week);
    }
    for (const d of wishDaysAll) {
      const w = Math.floor((d - 1) / SEASON_LENGTH_DAYS) + 1;
      if (w >= minWindowWeek && w <= currentWeek) candidateWeeks.add(w);
    }
    for (const mail of eventLettersAll) {
      const w = Math.floor((mail.day - 1) / SEASON_LENGTH_DAYS) + 1;
      if (w >= minWindowWeek && w <= currentWeek) candidateWeeks.add(w);
    }
    for (const el of electionHistoryAll) {
      const w = Math.floor((el.electedDay - 1) / SEASON_LENGTH_DAYS) + 1;
      if (w >= minWindowWeek && w <= currentWeek) candidateWeeks.add(w);
    }
    if (fishReward) {
      const w = Math.floor((fishReward.completedDay - 1) / SEASON_LENGTH_DAYS) + 1;
      if (w >= minWindowWeek && w <= currentWeek) candidateWeeks.add(w);
    }
  } else {
    // Legacy save with cumulative collections but no dated/weekly records yet
    candidateWeeks.add(currentWeek > 1 ? Math.max(minWindowWeek, currentWeek - 1) : 1);
  }

  const legacyNoteText = !hasBucketRecords && hasLegacyCollections
    ? buildLegacyCollectionNote({
        fishCaughtCount,
        treasureCount,
        spotCount,
        discoveredCount,
        keepsakeCount,
        storyLettersReadCount,
        totalWishCompleted: wishRecord.totalCompleted,
        wishDaysAll
      })
    : '';

  const sortedWeeks = [...candidateWeeks].sort((a, b) => b - a).slice(0, MAX_WEEKLY_JOURNAL_WEEKS);
  const entries = [];
  let legacyAttached = false;

  for (const week of sortedWeeks) {
    const startDay = (week - 1) * SEASON_LENGTH_DAYS + 1;
    const endDay = week * SEASON_LENGTH_DAYS;
    const isCurrentWeek = week === currentWeek;
    const isCompleted = currentDay > endDay;
    const daysElapsed = isCurrentWeek ? ((currentDay - 1) % SEASON_LENGTH_DAYS) + 1 : SEASON_LENGTH_DAYS;

    const bucket = bucketByWeek.get(week) ?? null;
    const wishDays = wishDaysAll.filter(d => d >= startDay && d <= endDay);
    const wishCount = Math.max(bucket?.wishNew ?? 0, wishDays.length);
    const fishNew = bucket?.fishNew ?? 0;
    const treasureNew = bucket?.treasureNew ?? 0;
    const spotNew = bucket?.spotNew ?? 0;
    const placeNew = bucket?.placeNew ?? 0;
    const keepsakeNew = bucket?.keepsakeNew ?? 0;

    const weekEventLetters = eventLettersAll.filter(m => m.day >= startDay && m.day <= endDay);
    const letterCount = weekEventLetters.length + (bucket?.letterNew ?? 0);

    const weekElections = electionHistoryAll.filter(e => e.electedDay >= startDay && e.electedDay <= endDay);
    const latestElection = weekElections.length ? weekElections[weekElections.length - 1] : null;
    const electionNote = latestElection
      ? '選出第 ' + latestElection.term + ' 屆島長「' + latestElection.mayorName + '」'
      : '';

    const fishMemorialDoneThisWeek = Boolean(
      fishReward && fishReward.completedDay >= startDay && fishReward.completedDay <= endDay
    );
    const fishMemorialNote = fishMemorialDoneThisWeek
      ? '集滿港口全部 ' + FISH_CATALOG.length + ' 種海魚圖鑑'
      : '';

    const activityScore = wishCount + fishNew + treasureNew + spotNew + placeNew + keepsakeNew
      + letterCount + weekElections.length + (fishMemorialDoneThisWeek ? 1 : 0);

    // For current in-progress week (after week 1), only show it if something already happened this week
    if (isCurrentWeek && currentWeek > 1 && activityScore === 0) {
      continue;
    }

    const season = seasonForDay(startDay);
    const prevSeason = week > 1 ? seasonForDay((week - 2) * SEASON_LENGTH_DAYS + 1) : null;
    const nextSeason = isCompleted ? seasonForDay(endDay + 1) : null;
    const seasonChangeNote = prevSeason
      ? ('從 ' + prevSeason.icon + ' ' + prevSeason.label + '步入 ' + season.icon + ' ' + season.label
        + (nextSeason ? '，並準備迎來 ' + nextSeason.icon + ' ' + nextSeason.label : ''))
      : (season.icon + ' ' + season.label + '初見' + (nextSeason ? '，悄悄迎向 ' + nextSeason.icon + ' ' + nextSeason.label : ''));

    const attachLegacy = Boolean(legacyNoteText && !legacyAttached);
    if (attachLegacy) legacyAttached = true;
    const legacyCollectionNote = attachLegacy ? legacyNoteText : '';

    const highlights = [];
    if (wishCount > 0) highlights.push('✿ 完成心願 ' + wishCount + ' 次');
    if (fishNew > 0) highlights.push('🎣 新海魚 +' + fishNew);
    if (treasureNew > 0) highlights.push('🧭 新小物 +' + treasureNew);
    if (spotNew > 0) highlights.push('✨ 秘密角落 +' + spotNew);
    if (placeNew > 0) highlights.push('🗺️ 新地點 +' + placeNew);
    if (keepsakeNew > 0) highlights.push('🎁 紀念物 +' + keepsakeNew);
    if (letterCount > 0) highlights.push('✉️ 來信 ' + letterCount + ' 封');
    if (electionNote) highlights.push('🗳️ ' + electionNote);
    if (fishMemorialDoneThisWeek) highlights.push('🏆 釣魚圖鑑全收集');

    const summaryParts = [];
    if (wishCount > 0) summaryParts.push('完成了 ' + wishCount + ' 次島嶼心願');
    if (fishNew > 0) summaryParts.push('在南岸碼頭新釣獲 ' + fishNew + ' 種海魚');
    if (treasureNew > 0) summaryParts.push('收集了 ' + treasureNew + ' 件島嶼小物');
    if (spotNew > 0) summaryParts.push('發現了 ' + spotNew + ' 處秘密小角落');
    if (placeNew > 0) summaryParts.push('走訪記下 ' + placeNew + ' 個新地點');
    if (keepsakeNew > 0) summaryParts.push('收到 ' + keepsakeNew + ' 份小熊友誼紀念物');
    if (letterCount > 0) summaryParts.push('收讀了 ' + letterCount + ' 封溫暖來信');
    if (electionNote) summaryParts.push('大家一起' + electionNote);
    if (fishMemorialNote) summaryParts.push(fishMemorialNote);

    let summaryText;
    if (summaryParts.length > 0) {
      summaryText = '這週在' + season.label + '的海風裡，' + summaryParts.join('、') + '。';
      if (legacyCollectionNote) summaryText += '（' + legacyCollectionNote + '）';
    } else if (legacyCollectionNote) {
      summaryText = '這週迎來' + season.label + '的微風，' + legacyCollectionNote + '。';
    } else {
      summaryText = '這週在' + season.label + '裡不急不趕地度過，沒有刻意追進度，只是安靜享受島上的日常步調。';
    }

    const duty = pickWeeklyDutyBear(safeState, week, options);
    const tier = activityScore >= 2 ? 'rich' : 'cozy';
    const quotePool = WEEKLY_CLOSING_LINES[duty.bearId]?.[tier] ?? WEEKLY_CLOSING_LINES['bear-01'][tier];
    const line = quotePool[(week - 1) % quotePool.length];

    const statusLabel = isCompleted
      ? '已滿一週'
      : (daysElapsed === SEASON_LENGTH_DAYS ? '第 7／7 天 · 滿週小結' : '本週進行中 · 第 ' + daysElapsed + '／' + SEASON_LENGTH_DAYS + ' 天');

    entries.push({
      week,
      startDay,
      endDay,
      isCurrentWeek,
      isCompleted,
      daysElapsed,
      statusLabel,
      season,
      prevSeason,
      nextSeason,
      seasonChangeNote,
      wishCount,
      wishDays,
      fishNew,
      treasureNew,
      spotNew,
      placeNew,
      keepsakeNew,
      letterCount,
      electionCount: weekElections.length,
      electionNote,
      fishMemorialNote,
      legacyCollectionNote,
      highlights,
      summaryText,
      dutyBear: {
        ...duty,
        line
      }
    });
  }

  return {
    currentDay,
    currentWeek,
    currentSeason,
    hasRecords: entries.length > 0,
    emptyMessage: entries.length > 0
      ? ''
      : '還沒有寫下週記的回憶……在島上散步、釣魚、許願完成心願或等第 7 天滿一週，這裡就會慢慢收錄溫柔的每週小結喔！',
    entries
  };
}

/** Location- & personality-specific postcard drafts and reply letters across 9 scenes × 5 bears. */
export const POSTCARD_CONTENT = Object.freeze({
  beach: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自貝殼沙灘的悄悄觀察',
      cardBody: '在貝殼沙灘退潮後的濕沙邊，發現了泛著淡粉光澤的小海螺。海風吹得涼涼的，想把這份低調的小發現留一張明信片寄給小濤！',
      replyPages: Object.freeze([
        '啊，收到你從貝殼沙灘寄來的明信片了……其實我路過南岸的時候也有留意到退潮後多出好多漂亮螺殼，只是沒好意思大聲說出來。',
        '謝謝你還記著和我分享！下一次退潮前，好我會在思考看看要不要帶著小網袋一起去沙灘巡一圈。'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自貝殼沙灘的慢步風景',
      cardBody: '坐在沙灘望海長椅上吹海風，看浪花一波波捲上來又退回去。步調放慢下來真舒服，寄一張沙灘明信片給胖胖一起發呆。',
      replyPages: Object.freeze([
        '看到你的沙灘明信片，彷彿連海浪慢慢拍岸的聲音都一起寄進信箱裡了呢。',
        '在長椅上看著海與遠山發呆最療癒了，不用趕行程，下次我們就這樣並肩坐在陽傘下慢慢來就好。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自貝殼沙灘的粉彩微光',
      cardBody: '沙灘上被海水洗得透亮的粉白貝殼，像水彩盤裡剛點開的蜜桃色！把這片溫柔的海色畫在明信片上，寄給愛花又愛夕陽的美美。',
      replyPages: Object.freeze([
        '呀……你從貝殼沙灘寄來的明信片色調像傍晚蜜桃色的霞光一樣溫柔呢！夾著海風氣息讀信，心情瞬間亮起來了。',
        '今年的楓葉緩緩的飄落……等下次夕陽灑滿海面時，我也要帶筆記本去沙灘把那道光收進未來的醫學院手冊裡 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自貝殼沙灘的一段潮聲',
      cardBody: '在海邊陽傘下靜靜聽了一會兒海潮。沒有特別喧鬧的聲音，只有風與細沙，想把這份安靜寄給哈瑞寶。',
      replyPages: Object.freeze([
        '……嗯，我聽見了。明信片上的潮聲很輕，讀起來很安心。',
        '謝謝你記著這片安靜的海。有空去咖啡廳或沙灘的時候……我也在。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自貝殼沙灘的尋寶邀請',
      cardBody: '沙灘邊出現了好多閃閃發亮的小海星和扇貝！海浪高高捲起來的樣子超級有氣勢，寄張沙灘明信片約 zion 下次一起來探險！',
      replyPages: Object.freeze([
        '哇啊啊！！收到貝殼沙灘的明信片了！！海浪和沙灘上的閃亮貝殼聽起來超級好玩！',
        '雖然我個子只有大家三分之二高，但蹲低低找貝殼可是超級厲害的喔！下次換我帶頭衝沙灘——我也可以！'
      ])
    })
  }),
  lighthouse: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自海角燈室的高處視野',
      cardBody: '爬上海角燈室望向整座海灣，海圖桌上畫滿了航道與暗礁記號。站在菲涅爾透鏡旁不禁好奇海那頭有什麼故事，寄張明信片給小濤！',
      replyPages: Object.freeze([
        '收到海角燈室寄來的明信片時我嚇了一跳呢……站在燈塔上俯瞰整個海灣和商店街的感覺一定很特別吧。',
        '其實我每次經過海圖桌都會偷偷盯著那些航線看很久，好我會在思考看看下一次晴天要不要也上去看看海象！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自海角燈室的安穩遠眺',
      cardBody: '從東北海角燈室看著遠方山影與海線連在一起，風聲輕輕的、心裡也靜靜的。把這張海角明信片寄給喜歡遠山的胖胖。',
      replyPages: Object.freeze([
        '從海角燈室寄來的明信片，感覺連風都特別清澈安穩呢。',
        '燈塔不急不趕地守著夜裡的船隻，我們在島上也是照著自己的步調走就好。慢慢來就好，下次一起去東北海角吹風吧。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自海角燈室的玻璃光束',
      cardBody: '燈塔透鏡一圈圈折射出像水晶一樣的暖光，海面在遠處閃著金銀細光。把這幅水彩般的燈塔風景寄給紅毛熊美美！',
      replyPages: Object.freeze([
        '收到海角燈室的明信片好驚喜！燈塔透鏡折射出的光暈，光想像就覺得像高雅的古典插畫一樣迷人呢。',
        '站在那麼高的地方守護著船隻，就像認真朝著夢想前進、想成為能照亮別人的好醫生一樣令人嚮往呀 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自海角燈室的靜謐燈火',
      cardBody: '在安靜的海角燈室裡看著遠方海平線，海圖與老木桌都散發沉穩氣息。把這份靜謐的光寄給哈瑞寶。',
      replyPages: Object.freeze([
        '……燈塔的光很遠，卻讓人覺得安穩。',
        '謝謝你的明信片。夜晚聽不到喧鬧，只看得到一盞燈……這樣的日子很好。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自海角燈室的大冒險座標',
      cardBody: '登上東北海角燈塔啦！從高高的燈室往下看，整座小熊島的屋頂都變迷你了！寄這張超酷的燈塔明信片給 zion！',
      replyPages: Object.freeze([
        '哇！！海角燈室寄來的明信片也太帥氣了吧！！平時我總是仰頭看大家，登上燈塔反而能俯瞰整座島耶！',
        '下次我也要大步爬上去看那個超級大的菲涅爾透鏡，還要聽霧笛嗚——地響起來！我也可以登上最高處！'
      ])
    })
  }),
  harbor: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自港口候船室的潮汐手記',
      cardBody: '港口服務檯旁寫著滿潮與退潮的時間，窗外繫船繩輕輕敲著木頭碼頭。把這份微鹹的旅行氣息寄給愛觀察細節的小濤！',
      replyPages: Object.freeze([
        '居然收到港口候船室的明信片……其實我經過南岸時也很常多看兩眼那本潮汐記事，總覺得每次水位都不太一樣。',
        '聽說天氣不同時碼頭木樁邊還會游來罕見海魚，好我會在思考看看明天要不要順路去港口那邊轉一圈！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自港口候船室的木椅時光',
      cardBody: '坐在候船室曬暖的木長椅上聽船繩輕晃，沒有非趕哪班船不可的壓力，寄張港口明信片給最懂得慢慢走的胖胖。',
      replyPages: Object.freeze([
        '謝謝你的港口明信片！坐在候船長椅上等風、看海，本來就是繞遠路散步最舒服的一站呀。',
        '不急著搭哪一班船，也不急著去哪裡，繞遠路是最快的捷徑！今天也要穩穩地歇歇腳喔。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自港口候船室的水紋倒影',
      cardBody: '陽光從候船室窗口斜斜照進來，外頭碼頭的水波閃著柔和的藍綠色光斑。把這幅南岸港景寄給紅毛熊美美！',
      replyPages: Object.freeze([
        '從港口候船室寄來的明信片帶著淡淡的海風浪漫呢，像水彩畫裡船隻準備靠岸的那一格畫面。',
        '看著大家在港口進進出出，讓我也想起將來去遠方讀書學醫的憧憬……不過在這之前，還是最喜歡小熊島溫暖的海色 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自港口候船室的船笛餘韻',
      cardBody: '靠在港口木窗旁聽潮水拍打棧道，遠方的渡輪聲緩慢而安定。寄一張安靜的南岸明信片給哈瑞寶。',
      replyPages: Object.freeze([
        '……南岸的海聲跟沙灘不太一樣，多了一點木頭和船繩的聲音。',
        '收到你的明信片很開心。偶爾坐在港口看著海面發呆……這樣就夠了。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自港口候船室的啟航心情',
      cardBody: '在南岸港口看大船靠岸的樣子超級壯觀！木棧道底下還有好多小魚游過去，寄一張熱血的港口明信片給 zion！',
      replyPages: Object.freeze([
        '哇！！南岸港口的明信片！！我上次站在碼頭看船的時候，船身比我高出好多倍，超級震撼的！',
        '等到下次風平浪靜的時候，我們也可以一起去碼頭邊看水花、數木樁下的小魚！冒險出發我也可以！'
      ])
    })
  }),
  cafe: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自海濱咖啡廳的窗邊香氣',
      cardBody: '海濱咖啡廳裡飄著現煮熱可可與肉桂氣息，靠海窗座剛好能偷看外頭帆船慢慢滑過海灣。寄一張悠閒的咖啡廳明信片給小濤！',
      replyPages: Object.freeze([
        '哇，是海濱咖啡廳的明信片！雖然我平常喜歡低調坐在角落，但一想到吧檯的熱拿鐵香氣還是忍不住有點心動呢。',
        '下次如果剛好遇到下雨天，好我會在思考看看去那扇看海窗旁點一杯熱飲暖暖手！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自海濱咖啡廳的午茶慢時光',
      cardBody: '坐在咖啡廳窗邊配著溫熱洋甘菊茶看海面波光，整個下午都柔和起來。寄張咖啡廳明信片提醒胖胖別忘了喝口熱茶！',
      replyPages: Object.freeze([
        '收到海濱咖啡廳的明信片時，我好像也聞到洋甘菊與蜂蜜吐司的香味了呢。',
        '忙碌或走路走累了，就應該像這樣躲進咖啡廳歇腳。慢慢來就好，等會兒說不定我也會去喝杯茶喔。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自海濱咖啡廳的午后茶色',
      cardBody: '陽光穿過咖啡廳玻璃窗，在木桌面上投出蜜金色的光影，配上一杯暖呼呼的海鹽焦糖拿鐵再浪漫不過了！寄給美美分享這份美好。',
      replyPages: Object.freeze([
        '海濱咖啡廳的明信片實在太像雜誌裡的午茶插畫了！柔和的海藍窗景配上焦糖奶泡的顏色，心情都變得甜甜的。',
        '連讀書筆記寫累的時候，有這樣安穩又浪漫的小店可以歇口氣，真是小熊島最幸福的風景呢 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自海濱咖啡廳的安靜窗座',
      cardBody: '在你常提到的海窗座位坐了一會兒，咖啡微苦又回甘，窗外海聲剛剛好。寄一張有咖啡香的明信片給哈瑞寶。',
      replyPages: Object.freeze([
        '……咖啡廳的靠海窗邊，是我很喜歡的位置。',
        '書中的故事還是要靠自己的努力去實踐……累的時候喝一口咖啡再繼續，這樣就好。謝謝你的明信片。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自海濱咖啡廳的點心情報',
      cardBody: '海濱咖啡廳的蜂蜜吐司烤得香香脆脆的，奶泡堆得像雲朵一樣高！寄這張美味明信片給超級愛點心的 zion！',
      replyPages: Object.freeze([
        '哇啊啊！！海濱咖啡廳的蜂蜜吐司跟雲朵奶泡聽起來超級誘人耶！！',
        '雖然我坐在高腳椅上腳還搆不到地板，可是拿著大湯匙吃甜點的氣勢我可不會輸！下次一起去喝下午茶！'
      ])
    })
  }),
  park: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自環島操場的紅土腳印',
      cardBody: '沿著環島操場的紅土雙線跑道慢慢走了兩圈，風從西南岸樹梢吹下來特別清爽。寄一張公園明信片給默默練跑的小濤！',
      replyPages: Object.freeze([
        '收到環島操場的明信片了……其實我有時候會偷偷看操場告示牌上的秒數，雖然表面很平靜，心裡還是有點想挑戰更快一點。',
        '下次我們不比賽也沒關係，好我會在思考看看要不要約在紅土起跑線一起慢慢跑兩圈！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自環島操場的樹蔭長椅',
      cardBody: '跑道旁的樹蔭下剛好有一道柔和涼風，看草地與花圃隨著日光輕輕搖曳。寄張公園明信片給最愛長椅發呆的胖胖！',
      replyPages: Object.freeze([
        '謝謝你的操場明信片呀！比起在紅土上衝刺，我更喜歡坐在樹蔭長椅上看大家開開心心奔跑的模樣呢。',
        '繞著草地慢慢散步也是一樣的風景，慢慢來就好，下次去操場記得多喝水喔。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自環島操場的花圃微風',
      cardBody: '操場邊的小花圃被日光曬得暖洋洋的，像調色盤一樣點綴著紅土跑道。把這張明朗的公園明信片寄給紅毛熊美美！',
      replyPages: Object.freeze([
        '操場旁的花圃真的好漂亮對吧！每到傍晚陽光把紅土跟花瓣染上蜜桃金色時，我都會忍不住停下腳步多看幾眼。',
        '適當在陽光下散步流汗，對身體和心情都像溫柔的處方箋呢，謝謝你的公園明信片 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自環島操場的草地微光',
      cardBody: '安靜穿過操場中央的小草地，樹葉沙沙作響，讓人忍不住把腳步也放輕了。寄一張公園明信片給哈瑞寶。',
      replyPages: Object.freeze([
        '……嗯，操場傍晚的風很涼。',
        '不一定要參加競速，安靜沿著草地走一圈也很舒服。收到你的明信片很溫暖。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自環島操場的競速約定',
      cardBody: '在環島操場的紅土起跑線做完暖身啦！踩在能量球上飛奔的感覺一定超級暢快，寄這張運動明信片給精力滿滿的 zion！',
      replyPages: Object.freeze([
        '哇！！是環島操場的明信片！！紅土雙圈賽超級好玩的對吧！！',
        '別看我步幅小小隻的，在跑道上邁開小碎步衝刺起來可是風一樣快喔！下次隨時找我切磋——我也可以！'
      ])
    })
  }),
  bakery: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自晨光麵包店的奶油香氣',
      cardBody: '晨光麵包店剛開爐的紅磚窯暖烘烘的，藤籃裡的鹽麵包和肉桂捲都在發亮！把這份剛出爐的暖香寄給小濤。',
      replyPages: Object.freeze([
        '才打開信箱就感覺像聞到晨光麵包店的奶油香氣了……那座紅磚窯烤出來的點心真的很讓人安心呢。',
        '雖然我平常不大聲誇獎，但心裡早就把栗子吐司列為島上最棒的秘密點心了，好我會在思考看看明天早上去買一顆！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自晨光麵包店的磚窯餘溫',
      cardBody: '看著麵包師守著紅磚窯等蜂蜜可頌慢慢金黃上色，那份不慌不忙的耐心好療癒。寄張麵包店明信片給胖胖！',
      replyPages: Object.freeze([
        '烤麵包和散步一樣，都急不得呢，要等磚窯的餘溫剛剛好才會烤出鬆軟的好味道。',
        '謝謝你寄來的麵包店明信片！慢慢來就好，等會兒也許我就散步過去拿一顆肉桂捲配茶囉。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自晨光麵包店的金黃糖霜',
      cardBody: '晨光灑進麵包店木窗時，剛刷上蜂蜜糖霜的可頌像金箔水彩一樣閃亮！把這張香甜的明信片寄給紅毛熊美美。',
      replyPages: Object.freeze([
        '晨光麵包店的金色陽光配上剛出爐的果醬吐司，真的像童話書裡的一頁一樣溫暖浪漫呢。',
        '讀書前吃一口溫熱的手作麵包，感覺整天的元氣都一起甦醒了，謝謝你的可愛明信片 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自晨光麵包店的暖爐微光',
      cardBody: '磚窯旁散發著柔和麥香，剛出爐的麵包在藤籃裡靜靜冒著熱氣。把這份樸實溫暖寄給哈瑞寶。',
      replyPages: Object.freeze([
        '……剛烤好的麵包，拿在手裡暖暖的。',
        '書房壁爐和麵包店的磚窯有一樣的溫度。謝謝你記著這份暖意。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自晨光麵包店的烘焙大挑戰',
      cardBody: '剛挑戰完晨光麵包店的磚窯火候，出爐那一刻超級香！寄一張香噴噴的麵包店明信片給愛吃的 zion！',
      replyPages: Object.freeze([
        '哇啊啊！！我也超級想試試看顧磚窯烤出特濃蜂蜜可頌耶！！',
        '那個可頌咬下去一定卡滋卡滋超級脆！下次換我去把指針停在最剛好的地方——烤麵包大冒險我也可以！'
      ])
    })
  }),
  grocer: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自潮風雜貨店的玻璃罐驚喜',
      cardBody: '潮風雜貨店的編織籃和玻璃罐裡藏著好多有趣小補給，每一排貨架都能看出老闆的巧思。寄張雜貨店明信片給愛尋寶的小濤！',
      replyPages: Object.freeze([
        '潮風雜貨店確實每次走進去都會發現新擺設呢……那些亮晶晶的玻璃罐水果糖，光看就覺得很治癒。',
        '下次散步經過商店街時，好我會在思考看看要不要順便帶一瓶貝殼汽水回去研究！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自潮風雜貨店的日常溫情',
      cardBody: '雜貨店裡擺滿了生活裡會用到的小繩子、香草包與海鹽罐，處處都是安心的生活感。寄張雜貨店明信片給胖胖。',
      replyPages: Object.freeze([
        '謝謝你的雜貨店明信片呀！那裡雖然不大，但走進去總讓人覺得「啊，這就是安穩過日子的地方呢」。',
        '兜裡放幾顆蜂蜜檸檬糖慢慢含著散步，也是島上最樸實的快樂喔，慢慢來就好。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自潮風雜貨店的玻璃糖果光',
      cardBody: '陽光穿過潮風雜貨店的玻璃罐，折射出像彩色寶石一樣的光斑！把這份繽紛的小幸福寄給紅毛熊美美。',
      replyPages: Object.freeze([
        '玻璃罐裡的花草種子和粉彩糖果，在陽光下真的像透明水彩顏料一樣晶瑩剔透呢！',
        '每次在雜貨店看到小巧的花草包裝，就會想帶回花葉木屋裡一起整理成可愛的標本筆記 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自潮風雜貨店的一縷微光',
      cardBody: '安靜站在編織貨架前，聞到淡淡曬乾花草與海鹽的氣息。把這張溫柔的雜貨店明信片寄給哈瑞寶。',
      replyPages: Object.freeze([
        '……曬乾的花草和玻璃罐，讓這座島變得很踏實。',
        '謝謝你的明信片。生活裡安靜的小細節，往往最長久。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自潮風雜貨店的補給站報告',
      cardBody: '潮風雜貨店裡有好多探險用得上的補給小物，抬頭看高高的編織架像秘密基地一樣！寄張明信片給 zion！',
      replyPages: Object.freeze([
        '哇！潮風雜貨店簡直就是冒險家的秘密補給倉庫吧！！',
        '站在玻璃罐櫃檯前踮起腳尖挑糖果的時候超級期待的，下次我們也一起去挖寶看看今天有什麼特選！'
      ])
    })
  }),
  'hall-2f': Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自市政廳的檔案室筆跡',
      cardBody: '在市政廳二樓島務辦公桌看見整齊收錄的歷屆紀錄與島嶼筆記，原來大家平時這麼用心照顧這座島。寄張市政廳明信片給小濤！',
      replyPages: Object.freeze([
        '收到市政廳 2F 寄來的明信片時還以為是公文呢，結果是這麼溫暖的問候……心裡鬆了一口氣。',
        '二樓檔案櫃裡記著小熊島一路走來的足跡，好我會在思考看看下次也去翻翻看大家寫下的生活小事！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自市政廳的沉穩日常',
      cardBody: '市政廳二樓陽光透進木窗，文件與藍圖井井有條地排在桌面上。寄張明信片問候總是沉穩照顧大家的胖胖。',
      replyPages: Object.freeze([
        '在市政廳 2F 處理島務時，最喜歡偶爾停下來喝口茶、看看窗外的廣場風光了。',
        '謝謝你的明信片！照顧好島上每一件小事不必著急，一步一步慢慢來就好。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自市政廳的歷史剪影',
      cardBody: '看著市政廳裡記載的島嶼故事與建築藍圖，覺得每一任島長與居民都在替小熊島寫溫柔的長詩。寄給紅毛熊美美！',
      replyPages: Object.freeze([
        '謝謝你寄來的市政廳明信片！從高一點的樓層看這座島，會發現每條街道和花圃都連結得像精緻畫冊呢。',
        '不管是當植物家、未來的醫生，還是替島上盡一份心力，認真生活的心意一定都會被好好記住吧 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自市政廳的靜靜紀錄',
      cardBody: '安靜翻過二樓辦公桌上的島嶼檔案，每一筆紀錄都樸實又真誠。寄一張市政廳明信片給哈瑞寶。',
      replyPages: Object.freeze([
        '……嗯，我看見了。那些不張揚卻一步步寫下的紀錄，讓人覺得這座島很可靠。',
        '書中的故事還是要靠自己的努力去實踐。謝謝你寄來這份安穩的問候。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自市政廳的大計劃靈感',
      cardBody: '爬上市政廳二樓看整面檔案櫃和黃銅電梯，這裡簡直像島嶼總部一樣氣派！寄張市政廳明信片給充滿幹勁的 zion！',
      replyPages: Object.freeze([
        '哇！！市政廳 2F 跟黃銅電梯超級酷的對吧！！我每次按電梯按鈕的時候都要輕輕跳一下才按得到！',
        '看著那些藍圖跟歷任市長紀錄，讓我覺得「以後大家的大冒險我也可以幫忙！」超級期待！'
      ])
    })
  }),
  island: Object.freeze({
    'bear-01': Object.freeze({
      cardTitle: '寄自中央廣場的微風問候',
      cardBody: '站在中央廣場噴泉與石板步道交會的地方，大家散步的身影和海風一起緩緩流過。投進郵筒一張廣場明信片給小濤！',
      replyPages: Object.freeze([
        '原來剛剛在廣場郵筒旁看見有人在寫卡片，就是你寄給我的嗎？稍微有點害羞，不過收到還是好開心。',
        '中央廣場不管清晨還是傍晚都讓人很安心，好我會在思考看看明天也在噴泉附近多晃一會兒！'
      ])
    }),
    'bear-02': Object.freeze({
      cardTitle: '寄自中央廣場的噴泉午後',
      cardBody: '噴泉水花在日光下閃閃發亮，長椅、商店街和海灣就在步行幾步之間。寄一張中央廣場明信片給胖胖一起悠哉度日。',
      replyPages: Object.freeze([
        '中央廣場就像小熊島的客廳一樣呢，不管從哪條步道繞一圈，最後都會安心地走回這裡。',
        '收到你的明信片真開心！走累了就回廣場長椅坐著曬太陽，慢慢來就好。'
      ])
    }),
    'bear-03': Object.freeze({
      cardTitle: '寄自中央廣場的四季花影',
      cardBody: '中央廣場的花叢隨著日夜變換光影，遠處市政廳的白牆與海面交映出柔和色調。把這幅小熊島全景寄給紅毛熊美美！',
      replyPages: Object.freeze([
        '中央廣場的陽光和花叢真的是我每天最期待看到的風景呢，收到這張明信片像把整座小島的暖意都捧在手心了。',
        '今年的楓葉緩緩的飄落……不管季節怎麼更迭，能在這座島上一起散步真是太浪漫了 ✿'
      ])
    }),
    'bear-04': Object.freeze({
      cardTitle: '寄自中央廣場的並肩日常',
      cardBody: '穿過微風拂過的中央廣場，聽見噴泉水聲和遠方海浪交替響起。投一張島嶼明信片給哈瑞寶。',
      replyPages: Object.freeze([
        '……嗯，這座島的步調很溫柔，讓人不用說話也覺得自在。',
        '謝謝你的明信片。今天也在這裡，各自安靜而溫暖地生活著吧。'
      ])
    }),
    'bear-05': Object.freeze({
      cardTitle: '寄自中央廣場的環島出發點',
      cardBody: '站在中央廣場郵筒旁仰望整座島嶼，四面八方的步道都在召喚新的探索！寄這張活力滿滿的島嶼明信片給 zion！',
      replyPages: Object.freeze([
        '哇！！從中央廣場寄來的明信片！這裡的噴泉水柱從我的視角仰望起來簡直像銀色噴泉城堡一樣超級壯觀！',
        '不管今天想往東邊海灘、北邊燈塔還是西邊公園探險，只要喊一聲「出發」，我也可以立刻跟上！'
      ])
    })
  })
});

function sanitizePostcardSentEntry(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const recipientId = typeof item.recipientId === 'string' && VALID_BEAR_IDS.has(item.recipientId) ? item.recipientId : null;
  const sceneId = typeof item.sceneId === 'string' && Object.hasOwn(POSTCARD_SCENES_BY_ID, item.sceneId) ? item.sceneId : null;
  if (!recipientId || !sceneId) return null;
  return { recipientId, sceneId };
}

function sanitizePendingPostcard(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const recipientId = typeof item.recipientId === 'string' && VALID_BEAR_IDS.has(item.recipientId) ? item.recipientId : null;
  const sceneId = typeof item.sceneId === 'string' && Object.hasOwn(POSTCARD_SCENES_BY_ID, item.sceneId) ? item.sceneId : null;
  const sentDay = Number.isInteger(item.sentDay) && item.sentDay >= 1 ? item.sentDay : null;
  if (!recipientId || !sceneId || !sentDay) return null;
  const id = typeof item.id === 'string' && item.id.trim()
    ? item.id.trim().slice(0, 64)
    : ('evt:postcard-reply:day-' + sentDay + ':' + sceneId + ':' + recipientId);
  const waitMinutes = Number.isFinite(item.waitMinutes) && item.waitMinutes >= 0
    ? Math.min(1440, Math.round(item.waitMinutes))
    : 0;
  return { id, sentDay, sceneId, recipientId, waitMinutes };
}

/** Sanitize persisted location postcard state with safe defaults for legacy saves. */
export function sanitizePostcards(raw, fallbackDay = 1) {
  const safeDay = Number.isInteger(fallbackDay) && fallbackDay >= 1 ? fallbackDay : 1;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const recordDay = Number.isInteger(src.day) && src.day >= 1 ? src.day : safeDay;

  const sentToday = [];
  if (recordDay === safeDay && Array.isArray(src.sentToday)) {
    const seenBear = new Set();
    for (const entry of src.sentToday) {
      const clean = sanitizePostcardSentEntry(entry);
      if (!clean || seenBear.has(clean.recipientId)) continue;
      seenBear.add(clean.recipientId);
      sentToday.push(clean);
      if (sentToday.length >= POSTCARD_DAILY_LIMIT) break;
    }
  }

  const pending = [];
  if (Array.isArray(src.pending)) {
    const seenIds = new Set();
    for (const item of src.pending) {
      const clean = sanitizePendingPostcard(item);
      if (!clean || seenIds.has(clean.id)) continue;
      seenIds.add(clean.id);
      pending.push(clean);
      if (pending.length >= MAX_PENDING_POSTCARDS) break;
    }
  }

  const totalSent = Number.isInteger(src.totalSent) && src.totalSent >= 0
    ? Math.min(99999, src.totalSent)
    : 0;

  return { day: safeDay, sentToday, pending, totalSent };
}

/** Reset daily sent quota when advancing to a new island day while preserving pending replies. */
export function resetPostcardDay(raw, nextDay = 1) {
  const safeDay = Number.isInteger(nextDay) && nextDay >= 1 ? nextDay : 1;
  const cur = sanitizePostcards(raw, safeDay);
  return {
    day: safeDay,
    sentToday: [],
    pending: cur.pending,
    totalSent: cur.totalSent
  };
}

/** Return metadata for a supported postcard location, falling back safely to central plaza. */
export function getPostcardSceneMeta(sceneId = 'island') {
  const key = typeof sceneId === 'string' && Object.hasOwn(POSTCARD_SCENES_BY_ID, sceneId) ? sceneId : 'island';
  return POSTCARD_SCENES_BY_ID[key];
}

/** Build the location- & recipient-specific postcard preview text without custom input. */
export function buildPostcardDraft(sceneId, recipientId, state = {}) {
  const scene = getPostcardSceneMeta(sceneId);
  const bearId = VALID_BEAR_IDS.has(recipientId) ? recipientId : 'bear-02';
  const entry = POSTCARD_CONTENT[scene.id]?.[bearId] ?? POSTCARD_CONTENT.island['bear-02'];
  const recipientName = LETTER_BEAR_NAMES[bearId] ?? '小熊朋友';
  const senderId = typeof state?.player === 'string' && VALID_BEAR_IDS.has(state.player) ? state.player : null;
  const senderName = senderId ? (LETTER_BEAR_NAMES[senderId] ?? '旅人小熊') : '小熊島旅人';
  return {
    sceneId: scene.id,
    sceneName: scene.name,
    area: scene.area,
    stamp: scene.stamp,
    recipientId: bearId,
    recipientName,
    senderName,
    cardTitle: entry.cardTitle,
    cardBody: entry.cardBody,
    replyPages: entry.replyPages
  };
}

/** List eligible recipient bears and daily quota status for the postcard sender modal. */
export function getPostcardRecipientOptions(state = {}, sceneId = 'island', bearCatalog = null) {
  const scene = getPostcardSceneMeta(sceneId);
  const currentDay = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const postcards = sanitizePostcards(state?.postcards, currentDay);
  const playerId = typeof state?.player === 'string' && VALID_BEAR_IDS.has(state.player) ? state.player : null;
  const sentBearIds = new Set(postcards.sentToday.map(item => item.recipientId));
  const remainingToday = Math.max(0, POSTCARD_DAILY_LIMIT - postcards.sentToday.length);

  const catalogById = new Map(
    (Array.isArray(bearCatalog) ? bearCatalog : [])
      .filter(b => b && typeof b.id === 'string')
      .map(b => [b.id, b])
  );

  const pool = [...VALID_BEAR_IDS].filter(id => id !== playerId);
  const recipients = pool.map(bearId => {
    const draft = buildPostcardDraft(scene.id, bearId, state);
    const catalogEntry = catalogById.get(bearId) ?? null;
    const alreadySentToday = sentBearIds.has(bearId);
    const canSend = remainingToday > 0 && !alreadySentToday;
    return {
      bearId,
      name: catalogEntry?.name ?? draft.recipientName,
      portrait: catalogEntry?.portrait ?? ('assets/characters/' + bearId + '-portrait.webp'),
      summary: catalogEntry?.personality?.summary ?? '',
      alreadySentToday,
      canSend,
      cardTitle: draft.cardTitle,
      cardBody: draft.cardBody
    };
  });

  return {
    scene,
    day: currentDay,
    dailyLimit: POSTCARD_DAILY_LIMIT,
    sentCountToday: postcards.sentToday.length,
    remainingToday,
    sentToday: postcards.sentToday,
    pendingCount: postcards.pending.length,
    totalSent: postcards.totalSent,
    recipients
  };
}

/** Send a location postcard to a bear and schedule their reply through the existing mailbox system. */
export function sendLocationPostcard(state, sceneId, recipientId, options = {}) {
  if (!state || typeof state !== 'object') return { sent: false, reason: 'invalid-state' };
  if (typeof sceneId !== 'string' || !Object.hasOwn(POSTCARD_SCENES_BY_ID, sceneId)) {
    return { sent: false, reason: 'invalid-scene' };
  }
  if (typeof recipientId !== 'string' || !VALID_BEAR_IDS.has(recipientId)) {
    return { sent: false, reason: 'invalid-recipient' };
  }
  if (state.player === recipientId) {
    return { sent: false, reason: 'self-recipient' };
  }

  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);
  const postcards = sanitizePostcards(state.postcards, day);

  if (postcards.sentToday.length >= POSTCARD_DAILY_LIMIT) {
    state.postcards = postcards;
    return { sent: false, reason: 'daily-limit', postcards };
  }
  if (postcards.sentToday.some(entry => entry.recipientId === recipientId)) {
    state.postcards = postcards;
    return { sent: false, reason: 'duplicate-recipient-today', postcards };
  }

  const draft = buildPostcardDraft(sceneId, recipientId, state);
  const replyId = 'evt:postcard-reply:day-' + day + ':' + sceneId + ':' + recipientId;
  postcards.sentToday.push({ recipientId, sceneId });
  postcards.totalSent = Math.min(99999, postcards.totalSent + 1);
  if (!postcards.pending.some(p => p.id === replyId) && postcards.pending.length < MAX_PENDING_POSTCARDS) {
    postcards.pending.push({
      id: replyId,
      sentDay: day,
      sceneId,
      recipientId,
      waitMinutes: 0
    });
  }
  state.postcards = postcards;

  return {
    sent: true,
    reason: null,
    draft,
    replyId,
    remainingToday: Math.max(0, POSTCARD_DAILY_LIMIT - postcards.sentToday.length),
    postcards
  };
}

/** Advance elapsed in-game wait minutes for pending postcard replies. */
export function advancePostcardReplies(state, deltaMinutes = 0) {
  if (!state || typeof state !== 'object') return [];
  const step = Number.isFinite(deltaMinutes) && deltaMinutes > 0 ? Math.min(1440, deltaMinutes) : 0;
  if (!step) return [];
  const day = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
  const postcards = sanitizePostcards(state.postcards, day);
  for (const item of postcards.pending) {
    item.waitMinutes = Math.min(1440, (item.waitMinutes ?? 0) + step);
  }
  state.postcards = postcards;
  return postcards.pending;
}

/** Deliver due postcard replies into state.eventLetters using the existing mailbox system. */
export function deliverDuePostcardReplies(state, options = {}) {
  if (!state || typeof state !== 'object') return { delivered: [], remainingPending: 0 };
  const currentDay = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1);

  state.lettersRead = Array.isArray(state.lettersRead)
    ? [...new Set(state.lettersRead.filter(x => typeof x === 'string'))]
    : [];
  state.eventLetters = sanitizeEventLetters(state.eventLetters, state.lettersRead);
  const postcards = sanitizePostcards(state.postcards, currentDay);
  if (!postcards.pending.length) {
    state.postcards = postcards;
    return { delivered: [], remainingPending: 0 };
  }

  const readSet = new Set(state.lettersRead);
  let unreadCount = state.eventLetters.filter(l => !l.read).length;
  const delivered = [];
  const stillPending = [];

  for (const item of postcards.pending) {
    const isDue = Boolean(options?.force)
      || currentDay > item.sentDay
      || (item.waitMinutes ?? 0) >= POSTCARD_REPLY_DELAY_MINUTES;

    if (!isDue) {
      stillPending.push(item);
      continue;
    }
    if (state.eventLetters.some(l => l.id === item.id) || readSet.has(item.id)) {
      continue;
    }
    if (unreadCount >= MAX_UNREAD_EVENT_LETTERS) {
      stillPending.push(item);
      continue;
    }

    const scene = getPostcardSceneMeta(item.sceneId);
    const draft = buildPostcardDraft(scene.id, item.recipientId, state);
    const title = scene.shortTitle + '回信';
    const letter = {
      id: item.id,
      scenario: 'postcard-reply',
      day: currentDay,
      sceneId: scene.id,
      senderId: item.recipientId,
      senderName: draft.recipientName,
      sender: draft.recipientName + ' · ' + title,
      title,
      icon: '📮',
      pages: [...draft.replyPages],
      read: false
    };
    state.eventLetters.push(letter);
    unreadCount += 1;
    delivered.push(letter);
  }

  if (state.eventLetters.length > MAX_EVENT_LETTERS) {
    state.eventLetters = state.eventLetters.slice(-MAX_EVENT_LETTERS);
  }
  postcards.pending = stillPending;
  state.postcards = postcards;

  return { delivered, remainingPending: stillPending.length };
}

export const POLICY_RALLY_MAX_PER_CAMPAIGN = 2;
export const POLICY_RALLY_COOLDOWN_MINUTES = 90;
export const MAX_POLICY_RALLY_SUMMARIES = 3;

export const POLICY_RALLY_WINDOWS = Object.freeze([
  Object.freeze({ id: 'morning', label: '上午場', start: 540, end: 720, rangeText: '09:00–12:00' }),
  Object.freeze({ id: 'afternoon', label: '下午場', start: 840, end: 1110, rangeText: '14:00–18:30' })
]);

export const POLICY_RALLY_PLAZA_BOUNDS = Object.freeze({
  minX: 310,
  maxX: 555,
  minY: 245,
  maxY: 415
});

export const POLICY_RALLY_HALL_DOOR = Object.freeze([431, 277]);
export const POLICY_RALLY_STAGE_POINTS = Object.freeze([
  Object.freeze([392, 288]),
  Object.freeze([431, 288]),
  Object.freeze([470, 288])
]);
export const POLICY_RALLY_AUDIENCE_POINTS = Object.freeze([
  Object.freeze([385, 326]),
  Object.freeze([478, 326]),
  Object.freeze([395, 355]),
  Object.freeze([472, 355])
]);

const SAFE_RALLY_REACTION_FALLBACK = Object.freeze({
  'bear-01': '大家的政見都滿有想法的……好我會在思考看看！',
  'bear-02': '慢慢來就好，每位候選人對小島的心意都聽見囉～',
  'bear-03': '今年的楓葉緩緩的飄落……每位候選人的願景都帶著溫柔的光呢。',
  'bear-04': '……嗯，我聽見了。大家都在為這座島想著更好的樣子。',
  'bear-05': '哇！聽起來超級棒的，不管誰當選我都可以一起去探險！'
});

/** Compute the upcoming/active election term number from saved mayor & history records. */
export function expectedCampaignTerm(state = {}) {
  const safe = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  let maxTerm = 1;
  if (Number.isInteger(safe.election?.term) && safe.election.term >= 1) {
    maxTerm = Math.max(maxTerm, safe.election.term);
  }
  if (Array.isArray(safe.electionHistory)) {
    for (const h of safe.electionHistory) {
      if (Number.isInteger(h?.term) && h.term >= 1) {
        maxTerm = Math.max(maxTerm, h.term);
      }
    }
  }
  return maxTerm + 1;
}

/** Sanitize and bound persisted Town Hall policy-rally state for backward-compatible saves. */
export function sanitizePolicyRally(raw, fallbackTerm = 2) {
  const safeFallbackTerm = Number.isInteger(fallbackTerm) && fallbackTerm >= 2 ? fallbackTerm : 2;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const term = Number.isInteger(src.term) && src.term >= safeFallbackTerm ? src.term : safeFallbackTerm;
  const sameTerm = term === safeFallbackTerm;
  const count = sameTerm && Number.isInteger(src.count) && src.count >= 0
    ? Math.min(POLICY_RALLY_MAX_PER_CAMPAIGN, src.count)
    : 0;
  const lastDay = Number.isInteger(src.lastDay) && src.lastDay >= 0 ? src.lastDay : 0;
  const lastMinutes = Number.isFinite(src.lastMinutes) && src.lastMinutes >= 0 && src.lastMinutes < 1440
    ? src.lastMinutes
    : null;
  const lastCampaignDay = sameTerm && Number.isInteger(src.lastCampaignDay) && src.lastCampaignDay >= 0 && src.lastCampaignDay <= 3
    ? src.lastCampaignDay
    : 0;
  const summaries = [];
  if (Array.isArray(src.summaries)) {
    for (const item of src.summaries) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const sTerm = Number.isInteger(item.term) && item.term >= 2 ? item.term : safeFallbackTerm;
      const campaignDay = Number.isInteger(item.campaignDay) && item.campaignDay >= 1 && item.campaignDay <= 3 ? item.campaignDay : 1;
      const islandDay = Number.isInteger(item.islandDay) && item.islandDay >= 1 ? item.islandDay : 1;
      const windowId = item.windowId === 'afternoon' ? 'afternoon' : 'morning';
      const speeches = Array.isArray(item.speeches)
        ? item.speeches
            .filter(sp => sp && typeof sp === 'object' && VALID_BEAR_IDS.has(sp.bearId) && VALID_POLICY_IDS.has(sp.policyId))
            .slice(0, 3)
            .map(sp => ({ bearId: sp.bearId, policyId: sp.policyId }))
        : [];
      if (!speeches.length) continue;
      summaries.push({ term: sTerm, campaignDay, islandDay, windowId, speeches });
    }
  }
  return {
    term,
    count,
    lastDay,
    lastMinutes,
    lastCampaignDay,
    summaries: summaries.slice(-MAX_POLICY_RALLY_SUMMARIES)
  };
}

/** Return the active designated Town Hall rally time window, or null outside hours / during rain. */
export function policyRallyWindowFor(state = {}) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  if (state.weather === 'rain') return null;
  if (!Number.isFinite(state.minutes)) return null;
  const m = normalizeScheduleMinutes(state.minutes);
  for (const w of POLICY_RALLY_WINDOWS) {
    if (m >= w.start && m < w.end) return w;
  }
  return null;
}

/** Return true when a world coordinate lies inside the Town Hall front / central plaza area. */
export function isNearTownHallPlaza(pos, bounds = POLICY_RALLY_PLAZA_BOUNDS) {
  const x = Array.isArray(pos) ? pos[0] : pos?.x;
  const y = Array.isArray(pos) ? pos[1] : pos?.y;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
}

/** Return true when the Town Hall policy rally is still inside its cooldown window. */
export function isPolicyRallyOnCooldown(state, cooldownMinutes = POLICY_RALLY_COOLDOWN_MINUTES) {
  const rec = state?.policyRally;
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return false;
  if (!Number.isInteger(rec.lastDay) || rec.lastDay < 1 || !Number.isFinite(rec.lastMinutes)) return false;
  return isWithinCooldownWindow({ day: rec.lastDay, minutes: rec.lastMinutes }, state, cooldownMinutes);
}

/** Check whether a Town Hall policy rally can start right now without disrupting modals or exceeding limits. */
export function canStartPolicyRally(state, context = {}) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;
  const campaignDay = Number.isInteger(state.ongoingElectionDay) ? state.ongoingElectionDay : 0;
  if (campaignDay < 1 || campaignDay > 3) return false;
  if (state.weather === 'rain') return false;
  if (!policyRallyWindowFor(state)) return false;
  if (context.currentRoom && context.currentRoom !== 'island') return false;
  if (context.playerPos && !isNearTownHallPlaza(context.playerPos)) return false;
  if (context.isPaused || context.detailsOpen || context.isSleeping || context.isFishing || context.isSeated || context.isRacing || context.isMiniGame) {
    return false;
  }
  if (context.talkingBearId) return false;

  const term = expectedCampaignTerm(state);
  const rallyState = sanitizePolicyRally(state.policyRally, term);
  const maxPerCampaign = Number.isInteger(context.maxPerCampaign) && context.maxPerCampaign >= 1
    ? context.maxPerCampaign
    : POLICY_RALLY_MAX_PER_CAMPAIGN;
  if (rallyState.count >= maxPerCampaign) return false;

  const cooldownMinutes = Number.isFinite(context.cooldownMinutes) && context.cooldownMinutes >= 0
    ? context.cooldownMinutes
    : POLICY_RALLY_COOLDOWN_MINUTES;
  if (isPolicyRallyOnCooldown(state, cooldownMinutes)) return false;

  return true;
}

/** Pick a personality-matched audience reaction line for a bear listening to a policy speech. */
export function pickPolicyRallyReaction(bearId, policyId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const reactions = campaign?.rallyReactions;
  if (reactions && typeof reactions === 'object' && Object.hasOwn(reactions, bearId)) {
    const byBear = reactions[bearId];
    if (byBear && typeof byBear === 'object' && !Array.isArray(byBear)) {
      const policyLine = VALID_POLICY_IDS.has(policyId) && Object.hasOwn(byBear, policyId)
        ? byBear[policyId]
        : null;
      if (typeof policyLine === 'string' && policyLine.trim()) return policyLine.trim();
      if (typeof byBear.general === 'string' && byBear.general.trim()) return byBear.general.trim();
    } else if (typeof byBear === 'string' && byBear.trim()) {
      return byBear.trim();
    }
  }
  return SAFE_RALLY_REACTION_FALLBACK[bearId] ?? null;
}

/**
 * Build a deterministic 3-candidate policy rally script & plaza choreography reusing existing
 * campaign.json candidates, policies, and canvass lines without duplicating campaign data.
 */
export function buildPolicyRallyScript(state = {}, options = {}) {
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const rawCandidates = Array.isArray(campaign?.candidates)
    ? campaign.candidates.filter(c => c && VALID_BEAR_IDS.has(c.id))
    : [];
  if (!rawCandidates.length) return null;

  const campaignDay = Number.isInteger(options?.campaignDay) && options.campaignDay >= 1
    ? options.campaignDay
    : (Number.isInteger(state?.ongoingElectionDay) && state.ongoingElectionDay >= 1 ? state.ongoingElectionDay : 1);
  const totalDays = Number.isInteger(campaign?.totalDays) && campaign.totalDays >= 1 ? campaign.totalDays : 3;
  const safeCampaignDay = Math.min(totalDays, Math.max(1, campaignDay));
  const term = expectedCampaignTerm(state);
  const rallyState = sanitizePolicyRally(state?.policyRally, term);
  const windowInfo = options?.window ?? policyRallyWindowFor(state) ?? POLICY_RALLY_WINDOWS[0];
  const policyById = new Map(
    (Array.isArray(campaign?.policies) ? campaign.policies : [])
      .filter(p => p && typeof p.id === 'string')
      .map(p => [p.id, p])
  );

  const rotation = (safeCampaignDay - 1 + rallyState.count) % rawCandidates.length;
  const orderedCandidates = rawCandidates.map((_, idx) => rawCandidates[(idx + rotation) % rawCandidates.length]);

  const excludeSet = new Set(
    [
      options?.playerBearId ?? state?.player,
      options?.companionBearId,
      ...(Array.isArray(options?.excludeBearIds) ? options.excludeBearIds : [])
    ].filter(id => VALID_BEAR_IDS.has(id))
  );

  const candidateIds = new Set(orderedCandidates.map(c => c.id));
  const audiencePool = ['bear-02', 'bear-05', 'bear-01', 'bear-03', 'bear-04'].filter(
    id => !candidateIds.has(id) && !excludeSet.has(id)
  );
  const audienceNpcIds = audiencePool.slice(0, POLICY_RALLY_AUDIENCE_POINTS.length);

  const stageSlots = orderedCandidates.map((cand, idx) => ({
    bearId: cand.id,
    name: cand.name || DEFAULT_MAYOR_NAMES[cand.id] || cand.id,
    point: [...POLICY_RALLY_STAGE_POINTS[idx % POLICY_RALLY_STAGE_POINTS.length]],
    facing: 'down',
    isPlayer: cand.id === (options?.playerBearId ?? state?.player)
  }));

  const audienceSlots = audienceNpcIds.map((bearId, idx) => ({
    bearId,
    name: DEFAULT_MAYOR_NAMES[bearId] || bearId,
    point: [...POLICY_RALLY_AUDIENCE_POINTS[idx % POLICY_RALLY_AUDIENCE_POINTS.length]],
    facing: 'up'
  }));

  const speeches = [];
  const turns = [];
  for (let i = 0; i < orderedCandidates.length; i++) {
    const cand = orderedCandidates[i];
    const policies = Array.isArray(cand.policies)
      ? cand.policies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p))
      : [];
    const policyId = policies.length ? policies[(safeCampaignDay - 1) % policies.length] : 'park';
    const pol = policyById.get(policyId);
    const speechText = canvassLineFor(cand.id, safeCampaignDay, campaign)
      || (typeof cand.slogan === 'string' && cand.slogan.trim())
      || ('大家一起守護小熊島！');

    speeches.push({
      bearId: cand.id,
      name: cand.name || DEFAULT_MAYOR_NAMES[cand.id] || cand.id,
      policyId,
      policyIcon: pol?.icon || '📢',
      policyName: pol?.name || policyId,
      line: speechText
    });

    turns.push({
      speaker: cand.id,
      speakerName: cand.name || DEFAULT_MAYOR_NAMES[cand.id] || cand.id,
      role: 'candidate',
      policyId,
      policyIcon: pol?.icon || '📢',
      policyName: pol?.name || policyId,
      text: speechText,
      duration: 3.6
    });

    const reactorId = audienceNpcIds.length
      ? audienceNpcIds[i % audienceNpcIds.length]
      : orderedCandidates.find(c => c.id !== cand.id && !excludeSet.has(c.id))?.id ?? null;

    if (reactorId) {
      const reactionLine = pickPolicyRallyReaction(reactorId, policyId, state, { campaign });
      if (reactionLine) {
        turns.push({
          speaker: reactorId,
          speakerName: DEFAULT_MAYOR_NAMES[reactorId] || reactorId,
          role: 'audience',
          policyId,
          policyIcon: pol?.icon || '💬',
          policyName: pol?.name || policyId,
          text: reactionLine,
          duration: 2.6
        });
      }
    }
  }

  return {
    term,
    campaignDay: safeCampaignDay,
    islandDay: Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1,
    minutes: Number.isFinite(state?.minutes) ? normalizeScheduleMinutes(state.minutes) : 540,
    windowId: windowInfo.id,
    windowLabel: windowInfo.label,
    entryPoint: [...POLICY_RALLY_HALL_DOOR],
    stageSlots,
    audienceSlots,
    speeches,
    turns
  };
}

/** Evaluate whether a Town Hall policy rally should start in the island plaza right now. */
export function evaluatePolicyRally(state, context = {}) {
  if (!canStartPolicyRally(state, context)) return null;
  return buildPolicyRallyScript(state, context);
}

/** Record a triggered Town Hall policy rally into bounded save state with cooldown metadata. */
export function recordPolicyRally(state, rally, options = {}) {
  if (!state || typeof state !== 'object') return null;
  const term = expectedCampaignTerm(state);
  const prev = sanitizePolicyRally(state.policyRally, term);
  const day = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(rally?.islandDay) && rally.islandDay >= 1
      ? rally.islandDay
      : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1));
  const minutes = normalizeScheduleMinutes(
    Number.isFinite(options?.minutes)
      ? options.minutes
      : (Number.isFinite(rally?.minutes) ? rally.minutes : state.minutes)
  );
  const campaignDay = Number.isInteger(rally?.campaignDay) && rally.campaignDay >= 1 && rally.campaignDay <= 3
    ? rally.campaignDay
    : (Number.isInteger(state.ongoingElectionDay) && state.ongoingElectionDay >= 1 && state.ongoingElectionDay <= 3
      ? state.ongoingElectionDay
      : 1);
  const windowId = rally?.windowId === 'afternoon' ? 'afternoon' : 'morning';
  const speeches = Array.isArray(rally?.speeches)
    ? rally.speeches
        .filter(sp => sp && VALID_BEAR_IDS.has(sp.bearId) && VALID_POLICY_IDS.has(sp.policyId))
        .slice(0, 3)
        .map(sp => ({ bearId: sp.bearId, policyId: sp.policyId }))
    : [];

  const nextSummaries = speeches.length
    ? [...prev.summaries, { term, campaignDay, islandDay: day, windowId, speeches }].slice(-MAX_POLICY_RALLY_SUMMARIES)
    : prev.summaries;

  state.policyRally = sanitizePolicyRally({
    term,
    count: Math.min(POLICY_RALLY_MAX_PER_CAMPAIGN, prev.count + 1),
    lastDay: day,
    lastMinutes: minutes,
    lastCampaignDay: campaignDay,
    summaries: nextSummaries
  }, term);
  return state.policyRally;
}

/** Build a read-only Town Hall rally recap & candidate policy digest for the island notebook. */
export function buildPolicyRallyJournalSummary(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const term = expectedCampaignTerm(safeState);
  const rallyState = sanitizePolicyRally(safeState.policyRally, term);
  const ongoingDay = Number.isInteger(safeState.ongoingElectionDay) && safeState.ongoingElectionDay >= 1
    ? Math.min(3, safeState.ongoingElectionDay)
    : 0;
  const isOngoing = ongoingDay >= 1;
  const currentWindow = policyRallyWindowFor(safeState);
  const windowsText = POLICY_RALLY_WINDOWS.map(w => w.label + ' ' + w.rangeText).join('、');

  const policyById = new Map(
    (Array.isArray(campaign?.policies) ? campaign.policies : [])
      .filter(p => p && typeof p.id === 'string')
      .map(p => [p.id, p])
  );
  const candidateById = new Map(
    (Array.isArray(campaign?.candidates) ? campaign.candidates : [])
      .filter(c => c && typeof c.id === 'string')
      .map(c => [c.id, c])
  );

  const recordedSummaries = rallyState.summaries.slice().reverse().map(item => {
    const winMeta = POLICY_RALLY_WINDOWS.find(w => w.id === item.windowId) ?? POLICY_RALLY_WINDOWS[0];
    return {
      term: item.term,
      campaignDay: item.campaignDay,
      islandDay: item.islandDay,
      windowId: item.windowId,
      windowLabel: winMeta.label,
      speeches: item.speeches.map(sp => {
        const cand = candidateById.get(sp.bearId);
        const pol = policyById.get(sp.policyId);
        const line = canvassLineFor(sp.bearId, item.campaignDay, campaign)
          || (typeof cand?.slogan === 'string' ? cand.slogan.trim() : '')
          || '';
        return {
          bearId: sp.bearId,
          name: cand?.name || DEFAULT_MAYOR_NAMES[sp.bearId] || sp.bearId,
          portrait: cand?.portrait || ('assets/characters/' + sp.bearId + '-portrait.webp'),
          policyId: sp.policyId,
          policyIcon: pol?.icon || '📢',
          policyName: pol?.name || sp.policyId,
          line
        };
      })
    };
  });

  const digestDay = ongoingDay >= 1 ? ongoingDay : 1;
  const candidateDigest = (Array.isArray(campaign?.candidates) ? campaign.candidates : [])
    .filter(c => c && VALID_BEAR_IDS.has(c.id))
    .map(cand => {
      const policies = Array.isArray(cand.policies)
        ? cand.policies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p))
        : [];
      const focusPolicyId = policies.length ? policies[(digestDay - 1) % policies.length] : null;
      const focusPol = focusPolicyId ? policyById.get(focusPolicyId) : null;
      const line = canvassLineFor(cand.id, digestDay, campaign)
        || (typeof cand.slogan === 'string' ? cand.slogan.trim() : '')
        || '';
      return {
        bearId: cand.id,
        name: cand.name || DEFAULT_MAYOR_NAMES[cand.id] || cand.id,
        portrait: cand.portrait || ('assets/characters/' + cand.id + '-portrait.webp'),
        focusPolicyId,
        focusPolicyIcon: focusPol?.icon || '📢',
        focusPolicyName: focusPol?.name || focusPolicyId || '',
        line,
        allPolicies: policies.map(pid => {
          const p = policyById.get(pid);
          return { id: pid, icon: p?.icon || '✿', name: p?.name || pid };
        })
      };
    });

  return {
    shouldShow: isOngoing || recordedSummaries.length > 0,
    isOngoing,
    campaignDay: ongoingDay,
    term,
    triggeredCount: rallyState.count,
    maxPerCampaign: POLICY_RALLY_MAX_PER_CAMPAIGN,
    remainingCount: Math.max(0, POLICY_RALLY_MAX_PER_CAMPAIGN - rallyState.count),
    currentWindow,
    windowsText,
    recordedSummaries,
    candidateDigest
  };
}

export const CANDIDATE_SUPPORT_LABEL = '🤝 我支持你';

const SAFE_CANDIDATE_SUPPORT_LINES = Object.freeze({
  'bear-01': Object.freeze([
    '咦、真的嗎……？突然被你這樣正面支持，其實我心裡有點受寵若驚呢。我不會太張揚，會先把大家在意的小細節一件件看仔細的。',
    '聽你這麼說我放心不少……剛才看大家聊政見差點又緊張起來，有你這句鼓勵，怎麼把商店街顧得更順心，好我會在思考看看！',
    '快要投票了你還特地來替我打氣呀……雖然站上台還是會有一點點慌，不過收到這份心意就很踏實了，謝謝你。'
  ]),
  'bear-03': Object.freeze([
    '呀……聽到你說支持我，心裡就像剛被晨光染上淡粉色的花瓣一樣暖呼呼的呢！我會把公園與海岸的光影照顧得更柔和的。',
    '謝謝你的應援呀～這份鼓勵比午後琥珀色的陽光還要閃亮，讓我也更有信心用醫者般的細心去守護大家的生活呢。',
    '選前的微風吹起來像水彩畫一樣呢……今年的楓葉緩緩的飄落……能收到你這麼溫柔的支持，真的讓我好感動。'
  ]),
  'bear-04': Object.freeze([
    '……嗯，我聽見了。被這麼直接地支持，還是有一點害羞……但謝謝你，我會記得這份溫暖。',
    '……謝謝你的鼓勵。書中的故事還是要靠自己的努力去實踐，既然決定參選了，我會安靜地把每件事做好。',
    '明天就要投票了……站在大家面前還是會緊張。不過聽見你說支持我……心裡靜了很多。謝謝。'
  ])
});

/** Check whether a bear ID is an active election candidate in campaign data. */
export function isElectionCandidate(bearId, campaignOverride) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return false;
  const campaign = campaignOverride !== undefined ? campaignOverride : getCampaignData();
  if (!campaign || typeof campaign !== 'object' || !Array.isArray(campaign.candidates)) return false;
  return campaign.candidates.some(c => c && c.id === bearId);
}

/** Sanitize and bound persisted per-candidate campaign support records for backward-compatible saves. */
export function sanitizeCandidateSupport(raw, fallbackTerm = 2) {
  const safeFallbackTerm = Number.isInteger(fallbackTerm) && fallbackTerm >= 2 ? fallbackTerm : 2;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const rawTerm = Number.isInteger(src.term) && src.term >= 2 ? src.term : null;
  const term = rawTerm !== null && rawTerm >= safeFallbackTerm ? rawTerm : safeFallbackTerm;
  const sameTerm = rawTerm === term;
  const byBear = {};
  if (sameTerm && src.byBear && typeof src.byBear === 'object' && !Array.isArray(src.byBear)) {
    for (const id of VALID_BEAR_IDS) {
      if (!Object.hasOwn(src.byBear, id)) continue;
      const entry = src.byBear[id];
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const campaignDay = Number.isInteger(entry.campaignDay) && entry.campaignDay >= 1 && entry.campaignDay <= 3
        ? entry.campaignDay
        : 0;
      const islandDay = Number.isInteger(entry.islandDay) && entry.islandDay >= 1
        ? entry.islandDay
        : 0;
      if (campaignDay >= 1 && islandDay >= 1) {
        byBear[id] = { campaignDay, islandDay };
      }
    }
  }
  return { term, byBear };
}

function resolveCandidateSupportContext(bearId, state = {}, options = {}) {
  const validBear = typeof bearId === 'string' && VALID_BEAR_IDS.has(bearId) ? bearId : null;
  if (!state || typeof state !== 'object' || Array.isArray(state) || !validBear) {
    return { valid: false, alreadySupportedToday: false, bearId: validBear, campaignDay: 0, islandDay: 1, term: 2 };
  }
  const campaignDay = Number.isInteger(state.ongoingElectionDay) && state.ongoingElectionDay >= 1 && state.ongoingElectionDay <= 3
    ? state.ongoingElectionDay
    : 0;
  const islandDay = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
  const term = expectedCampaignTerm(state);
  if (campaignDay < 1 || state.player === validBear || !isElectionCandidate(validBear, options?.campaign)) {
    return { valid: false, alreadySupportedToday: false, bearId: validBear, campaignDay, islandDay, term };
  }
  const supportState = sanitizeCandidateSupport(state.candidateSupport, term);
  const prev = Object.hasOwn(supportState.byBear, validBear) ? supportState.byBear[validBear] : null;
  const alreadySupportedToday = Boolean(prev && prev.campaignDay === campaignDay && prev.islandDay === islandDay);
  return { valid: true, alreadySupportedToday, bearId: validBear, campaignDay, islandDay, term };
}

/** Return true when the player can currently express support to this candidate without spamming today. */
export function canSupportCandidate(bearId, state = {}, options = {}) {
  const ctx = resolveCandidateSupportContext(bearId, state, options);
  return ctx.valid && !ctx.alreadySupportedToday;
}

/** Pick a personality-matched, daily-varying support response line for a candidate. */
export function pickCandidateSupportLine(bearId, state = {}, options = {}) {
  if (!isElectionCandidate(bearId, options?.campaign)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const cand = Array.isArray(campaign?.candidates)
    ? campaign.candidates.find(c => c && c.id === bearId)
    : null;
  const rawLines = Array.isArray(cand?.supportLines) ? cand.supportLines : [];
  const cleanLines = rawLines.filter(line => typeof line === 'string' && line.trim()).map(line => line.trim());
  const pool = cleanLines.length ? cleanLines : (SAFE_CANDIDATE_SUPPORT_LINES[bearId] ?? []);
  if (!pool.length) return null;

  const campaignDay = Number.isInteger(options?.campaignDay) && options.campaignDay >= 1
    ? Math.min(3, options.campaignDay)
    : (Number.isInteger(state?.ongoingElectionDay) && state.ongoingElectionDay >= 1
      ? Math.min(3, state.ongoingElectionDay)
      : 1);
  const islandDay = Number.isInteger(options?.islandDay) && options.islandDay >= 1
    ? options.islandDay
    : (Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1);
  const idx = Math.abs((campaignDay - 1) + (islandDay - 1)) % pool.length;
  return pool[idx];
}

/** Record pure-companionship support toward a candidate for today and return their response. */
export function expressCandidateSupport(state, bearId, options = {}) {
  const ctx = resolveCandidateSupportContext(bearId, state, options);
  if (!ctx.valid || ctx.alreadySupportedToday) {
    return {
      supported: false,
      alreadySupportedToday: ctx.alreadySupportedToday,
      bearId: ctx.bearId,
      campaignDay: ctx.campaignDay,
      islandDay: ctx.islandDay,
      term: ctx.term,
      line: null
    };
  }
  const prev = sanitizeCandidateSupport(state.candidateSupport, ctx.term);
  prev.byBear[ctx.bearId] = { campaignDay: ctx.campaignDay, islandDay: ctx.islandDay };
  state.candidateSupport = sanitizeCandidateSupport(prev, ctx.term);
  const line = pickCandidateSupportLine(ctx.bearId, state, {
    ...options,
    campaignDay: ctx.campaignDay,
    islandDay: ctx.islandDay
  });
  return {
    supported: true,
    alreadySupportedToday: false,
    bearId: ctx.bearId,
    campaignDay: ctx.campaignDay,
    islandDay: ctx.islandDay,
    term: ctx.term,
    line
  };
}

export const MAX_ELECTION_CEREMONY_SUMMARIES = 3;

const SAFE_CEREMONY_WIN_LINES = Object.freeze({
  'bear-01': '咦、真的是我當選嗎……？站上廣場這瞬間手心還熱熱的呢！大家的心意我收到了，好我會在思考看看怎麼把島上顧得更妥當！',
  'bear-02': '謝謝大家呀～慢慢來就好，接下來我會繼續守著廣場與山海的悠閒步調，陪大家走過每一天。',
  'bear-03': '謝謝大家把這份星光般的心意交給我呢！明天清晨我想帶著花苗與筆記去海邊巡禮，把小熊島點綴得像水彩畫一樣柔和喔 ✿',
  'bear-04': '……嗯，我聽見大家的掌聲了。站在這麼多目光前還是會有一點緊張……但我會安靜而堅定地把圖書館、咖啡廳和小路顧好。',
  'bear-05': '哇！！超級感謝大家！！我個子雖然只有大家三分之二高，但冒險和照顧小島我也可以衝在最前面喔！'
});

const SAFE_CEREMONY_CONCEDE_LINES = Object.freeze({
  'bear-01': '咦、票數都揭曉了呀……剛才聽唱票的時候心裡還有點慌呢，不過看到{winner}當選就放心了！我也可以繼續到處逛逛、觀察島上的新鮮事，好我會在思考看看怎麼幫忙！',
  'bear-02': '呵呵，慢慢來就好～看到{winner}這麼有心意，我就完全放心啦，待會兒去長椅吹吹風喝杯熱茶吧。',
  'bear-03': '今年的楓葉緩緩的飄落……開票夜的燈光也像水彩一樣柔和呢。恭喜{winner}！我剛好可以回花圃溫室多讀幾本醫學與植物筆記，把浪漫留給下一場花開呀 ✿',
  'bear-04': '……嗯，我聽見結果了。其實不用站在太多目光中間，心裡反而靜了下來……恭喜{winner}，我會繼續安靜地和大家一起守護這座島。',
  'bear-05': '哇！雖然沒當選，但站在台上看大家投票超級熱鬧的！恭喜{winner}，下次有什麼好玩的活動我也可以第一個舉手參加！'
});

const SAFE_CEREMONY_AUDIENCE_LINES = Object.freeze({
  'bear-01': '看著大家一起聚在市政廳前開票，真的滿有儀式感的……恭喜{winner}，接下來小熊島一定會更熱鬧！',
  'bear-02': '第 {term} 屆開票圓滿落幕囉～恭喜{winner}！每位候選人對小熊島的心意都很珍貴，大家慢慢來就好，今晚一起散散步慶祝吧。',
  'bear-03': '開票夜的廣場暖光襯著大家的笑臉，簡直像會發光的水彩畫呢！恭喜{winner}，真期待新政見帶來的風景 ✿',
  'bear-04': '……嗯，結果出爐了。看到大家都開心地聚在一起，很溫暖。恭喜{winner}。',
  'bear-05': '哇！！第 {term} 屆新島長誕生了！恭喜{winner}，落選的哥哥姊姊也超級帥氣！大家聚在廣場看開票真的超級溫暖！'
});

/** Sanitize and bound persisted opening-night election ceremony state for backward-compatible saves. */
export function sanitizeElectionCeremony(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const celebratedTerm = Number.isInteger(src.celebratedTerm) && src.celebratedTerm >= 0 && src.celebratedTerm <= 999999
    ? src.celebratedTerm
    : 0;
  const seenTerms = new Set();
  const summaries = [];
  if (Array.isArray(src.summaries)) {
    for (const item of src.summaries) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const term = Number.isInteger(item.term) && item.term >= 2 && item.term <= 999999 ? item.term : null;
      const mayorId = typeof item.mayorId === 'string' && VALID_BEAR_IDS.has(item.mayorId) ? item.mayorId : null;
      if (!term || !mayorId || seenTerms.has(term)) continue;
      seenTerms.add(term);
      const islandDay = Number.isInteger(item.islandDay) && item.islandDay >= 1 ? item.islandDay : 1;
      const mayorName = typeof item.mayorName === 'string' && item.mayorName.trim()
        ? item.mayorName.trim().slice(0, 24)
        : (DEFAULT_MAYOR_NAMES[mayorId] ?? mayorId);
      const runnerUpIds = Array.isArray(item.runnerUpIds)
        ? [...new Set(item.runnerUpIds.filter(id => typeof id === 'string' && VALID_BEAR_IDS.has(id) && id !== mayorId))].slice(0, 4)
        : [];
      summaries.push({ term, islandDay, mayorId, mayorName, runnerUpIds });
    }
  }
  return {
    celebratedTerm,
    summaries: summaries.slice(-MAX_ELECTION_CEREMONY_SUMMARIES)
  };
}

/** Resolve actual winner & runner-up candidates from election standings and/or campaign candidates. */
export function resolveCeremonyStandings(election = {}, campaignOverride) {
  const campaign = campaignOverride !== undefined ? campaignOverride : getCampaignData();
  const candidates = Array.isArray(campaign?.candidates)
    ? campaign.candidates.filter(c => c && VALID_BEAR_IDS.has(c.id))
    : [];
  const candById = new Map(candidates.map(c => [c.id, c]));

  const mayorId = typeof election?.mayorId === 'string' && VALID_BEAR_IDS.has(election.mayorId)
    ? election.mayorId
    : (candidates[0]?.id ?? 'bear-01');
  const mayorName = typeof election?.mayorName === 'string' && election.mayorName.trim()
    ? election.mayorName.trim()
    : (candById.get(mayorId)?.name ?? DEFAULT_MAYOR_NAMES[mayorId] ?? mayorId);
  const winner = {
    bearId: mayorId,
    name: mayorName,
    portrait: candById.get(mayorId)?.portrait || ('assets/characters/' + mayorId + '-portrait.webp')
  };

  const runnersUp = [];
  const seen = new Set([mayorId]);
  if (Array.isArray(election?.standings)) {
    for (const s of election.standings) {
      const id = s?.id;
      if (typeof id !== 'string' || !VALID_BEAR_IDS.has(id) || seen.has(id)) continue;
      seen.add(id);
      const cand = candById.get(id);
      const name = typeof s?.name === 'string' && s.name.trim()
        ? s.name.trim()
        : (cand?.name ?? DEFAULT_MAYOR_NAMES[id] ?? id);
      runnersUp.push({
        bearId: id,
        name,
        portrait: cand?.portrait || ('assets/characters/' + id + '-portrait.webp')
      });
    }
  }
  if (!runnersUp.length && candidates.length) {
    for (const cand of candidates) {
      if (seen.has(cand.id)) continue;
      seen.add(cand.id);
      runnersUp.push({
        bearId: cand.id,
        name: cand.name || DEFAULT_MAYOR_NAMES[cand.id] || cand.id,
        portrait: cand.portrait || ('assets/characters/' + cand.id + '-portrait.webp')
      });
    }
  }
  return { winner, runnersUp };
}

function formatCeremonyText(tpl, context = {}) {
  const winnerName = typeof context?.winnerName === 'string' && context.winnerName.trim()
    ? context.winnerName.trim()
    : '新任島長';
  const term = Number.isInteger(context?.term) && context.term >= 1 ? context.term : 2;
  return String(tpl ?? '')
    .replace(/\{winner\}/g, winnerName)
    .replace(/\{term\}/g, String(term));
}

/** Pick a personality-matched acceptance speech for the winning mayor candidate. */
export function pickCeremonyWinnerLine(bearId, context = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const cand = Array.isArray(campaign?.candidates)
    ? campaign.candidates.find(c => c && c.id === bearId)
    : null;
  const raw = (typeof cand?.ceremonyWin === 'string' && cand.ceremonyWin.trim())
    ? cand.ceremonyWin.trim()
    : ((typeof cand?.victoryLine === 'string' && cand.victoryLine.trim())
      ? cand.victoryLine.trim()
      : SAFE_CEREMONY_WIN_LINES[bearId]);
  return raw ? formatCeremonyText(raw, context) : null;
}

/** Pick a personality-matched warm concession / release reaction for a non-winning candidate. */
export function pickCeremonyRunnerUpLine(bearId, context = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const cand = Array.isArray(campaign?.candidates)
    ? campaign.candidates.find(c => c && c.id === bearId)
    : null;
  const raw = (typeof cand?.ceremonyConcede === 'string' && cand.ceremonyConcede.trim())
    ? cand.ceremonyConcede.trim()
    : SAFE_CEREMONY_CONCEDE_LINES[bearId];
  return raw ? formatCeremonyText(raw, context) : null;
}

/** Pick a personality-matched celebratory cheer line for a watching resident at the opening-night plaza. */
export function pickCeremonyAudienceLine(bearId, context = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const map = campaign?.ceremonyAudience;
  const raw = (map && typeof map === 'object' && Object.hasOwn(map, bearId) && typeof map[bearId] === 'string' && map[bearId].trim())
    ? map[bearId].trim()
    : SAFE_CEREMONY_AUDIENCE_LINES[bearId];
  return raw ? formatCeremonyText(raw, context) : null;
}

/** Check whether the opening-night Town Hall plaza ceremony can trigger once for the current election term. */
export function canStartElectionCeremony(state, context = {}) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;
  if (Number.isInteger(state.ongoingElectionDay) && state.ongoingElectionDay >= 1) return false;
  const el = state.election;
  if (!el || typeof el !== 'object' || Array.isArray(el)) return false;
  if (!VALID_BEAR_IDS.has(el.mayorId)) return false;
  const term = Number.isInteger(el.term) && el.term >= 2 ? el.term : 0;
  const electedDay = Number.isInteger(el.electedDay) && el.electedDay >= 1 ? el.electedDay : 0;
  if (term < 2 || electedDay < 1) return false;

  const islandDay = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
  if (islandDay !== electedDay) return false;

  const ceremonyState = sanitizeElectionCeremony(state.electionCeremony);
  if (ceremonyState.celebratedTerm >= term) return false;

  if (context.isElectionModalOpen) return false;
  if (context.currentRoom && context.currentRoom !== 'island') return false;
  if (context.playerPos && !isNearTownHallPlaza(context.playerPos)) return false;
  if (
    context.isPaused
    || context.detailsOpen
    || context.isSleeping
    || context.isFishing
    || context.isSeated
    || context.isRacing
    || context.isMiniGame
    || context.isRallyActive
  ) {
    return false;
  }
  if (context.talkingBearId) return false;

  return true;
}

/** Build the Town Hall plaza gathering & turn script for the election result ceremony. */
export function buildElectionCeremonyScript(state = {}, options = {}) {
  const el = state?.election;
  if (!el || typeof el !== 'object' || !VALID_BEAR_IDS.has(el.mayorId)) return null;
  const term = Number.isInteger(el.term) && el.term >= 2 ? el.term : 2;
  const islandDay = Number.isInteger(state?.day) && state.day >= 1
    ? state.day
    : (Number.isInteger(el.electedDay) && el.electedDay >= 1 ? el.electedDay : 1);
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const { winner, runnersUp } = resolveCeremonyStandings(el, campaign);

  const excludeSet = new Set(
    [
      options?.playerBearId ?? state?.player,
      options?.companionBearId,
      ...(Array.isArray(options?.excludeBearIds) ? options.excludeBearIds : [])
    ].filter(id => VALID_BEAR_IDS.has(id))
  );

  // Winner stands at center podium ([431, 288]); runners-up stand at left & right stage points
  const stageMembers = [winner, ...runnersUp];
  const stagePointOrder = stageMembers.length >= 2
    ? [POLICY_RALLY_STAGE_POINTS[1], POLICY_RALLY_STAGE_POINTS[0], POLICY_RALLY_STAGE_POINTS[2]]
    : [POLICY_RALLY_STAGE_POINTS[1]];
  const stageSlots = stageMembers.slice(0, 3).map((m, idx) => ({
    bearId: m.bearId,
    name: m.name,
    role: idx === 0 ? 'winner' : 'runnerUp',
    point: [...stagePointOrder[idx % stagePointOrder.length]],
    facing: 'down',
    isPlayer: m.bearId === (options?.playerBearId ?? state?.player)
  }));

  const stageIds = new Set(stageMembers.map(m => m.bearId));
  const audiencePool = ['bear-02', 'bear-05', 'bear-01', 'bear-03', 'bear-04'].filter(
    id => !stageIds.has(id) && !excludeSet.has(id)
  );
  const audienceSlots = audiencePool.slice(0, POLICY_RALLY_AUDIENCE_POINTS.length).map((bearId, idx) => ({
    bearId,
    name: DEFAULT_MAYOR_NAMES[bearId] || bearId,
    point: [...POLICY_RALLY_AUDIENCE_POINTS[idx % POLICY_RALLY_AUDIENCE_POINTS.length]],
    facing: 'up'
  }));

  const ctx = { term, winnerName: winner.name };
  const turns = [];
  const winLine = pickCeremonyWinnerLine(winner.bearId, ctx, { campaign });
  if (winLine) {
    turns.push({
      speaker: winner.bearId,
      speakerName: winner.name,
      role: 'winner',
      text: winLine,
      duration: 3.8
    });
  }
  for (const r of runnersUp) {
    const concedeLine = pickCeremonyRunnerUpLine(r.bearId, ctx, { campaign });
    if (concedeLine) {
      turns.push({
        speaker: r.bearId,
        speakerName: r.name,
        role: 'runnerUp',
        text: concedeLine,
        duration: 3.4
      });
    }
  }
  for (const aud of audienceSlots) {
    const cheerLine = pickCeremonyAudienceLine(aud.bearId, ctx, { campaign });
    if (cheerLine) {
      turns.push({
        speaker: aud.bearId,
        speakerName: aud.name,
        role: 'audience',
        text: cheerLine,
        duration: 2.8
      });
    }
  }

  return {
    term,
    islandDay,
    mayorId: winner.bearId,
    mayorName: winner.name,
    runnerUpIds: runnersUp.map(r => r.bearId),
    entryPoint: [...POLICY_RALLY_HALL_DOOR],
    stageSlots,
    audienceSlots,
    turns
  };
}

/** Evaluate whether the opening-night ceremony should start right now at Town Hall plaza. */
export function evaluateElectionCeremony(state, context = {}) {
  if (!canStartElectionCeremony(state, context)) return null;
  return buildElectionCeremonyScript(state, context);
}

/** Record that the opening-night ceremony for a given election term has been triggered so it does not repeat. */
export function recordElectionCeremony(state, ceremony, options = {}) {
  if (!state || typeof state !== 'object') return null;
  const prev = sanitizeElectionCeremony(state.electionCeremony);
  const term = Number.isInteger(options?.term) && options.term >= 2
    ? options.term
    : (Number.isInteger(ceremony?.term) && ceremony.term >= 2
      ? ceremony.term
      : (Number.isInteger(state.election?.term) && state.election.term >= 2 ? state.election.term : 0));
  if (term < 2) {
    state.electionCeremony = prev;
    return state.electionCeremony;
  }

  const mayorId = VALID_BEAR_IDS.has(ceremony?.mayorId)
    ? ceremony.mayorId
    : (VALID_BEAR_IDS.has(state.election?.mayorId) ? state.election.mayorId : 'bear-01');
  const mayorName = typeof ceremony?.mayorName === 'string' && ceremony.mayorName.trim()
    ? ceremony.mayorName.trim()
    : (typeof state.election?.mayorName === 'string' && state.election.mayorName.trim()
      ? state.election.mayorName.trim()
      : (DEFAULT_MAYOR_NAMES[mayorId] ?? mayorId));
  const islandDay = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(ceremony?.islandDay) && ceremony.islandDay >= 1
      ? ceremony.islandDay
      : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1));
  const runnerUpIds = Array.isArray(ceremony?.runnerUpIds)
    ? [...new Set(ceremony.runnerUpIds.filter(id => VALID_BEAR_IDS.has(id) && id !== mayorId))]
    : [];

  const filtered = prev.summaries.filter(s => s.term !== term);
  filtered.push({ term, islandDay, mayorId, mayorName, runnerUpIds });

  state.electionCeremony = sanitizeElectionCeremony({
    celebratedTerm: Math.max(prev.celebratedTerm, term),
    summaries: filtered
  });
  return state.electionCeremony;
}

/** Build a read-only opening-night result ceremony digest for the island notebook (including missed ceremonies). */
export function buildElectionCeremonyJournalSummary(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const ceremonyState = sanitizeElectionCeremony(safeState.electionCeremony);
  const el = safeState.election && typeof safeState.election === 'object' && VALID_BEAR_IDS.has(safeState.election.mayorId)
    ? safeState.election
    : null;

  if (!el && !ceremonyState.summaries.length) {
    return { shouldShow: false, term: 1, watchedLive: false, winnerSpeech: null, runnerUpReactions: [], cheerNote: null };
  }

  const latestSummary = ceremonyState.summaries[ceremonyState.summaries.length - 1] ?? null;
  const activeElection = el ?? {
    term: latestSummary.term,
    electedDay: latestSummary.islandDay,
    mayorId: latestSummary.mayorId,
    mayorName: latestSummary.mayorName,
    standings: [
      { id: latestSummary.mayorId, name: latestSummary.mayorName },
      ...latestSummary.runnerUpIds.map(id => ({ id, name: DEFAULT_MAYOR_NAMES[id] ?? id }))
    ]
  };
  const term = Number.isInteger(activeElection.term) && activeElection.term >= 2 ? activeElection.term : 2;
  const { winner, runnersUp } = resolveCeremonyStandings(activeElection, campaign);
  const ctx = { term, winnerName: winner.name };

  const winnerSpeech = {
    bearId: winner.bearId,
    name: winner.name,
    portrait: winner.portrait,
    roleLabel: '👑 新任島長感言',
    line: pickCeremonyWinnerLine(winner.bearId, ctx, { campaign }) || ''
  };

  const runnerUpReactions = runnersUp.map(r => ({
    bearId: r.bearId,
    name: r.name,
    portrait: r.portrait,
    roleLabel: '💐 候選人回應',
    line: pickCeremonyRunnerUpLine(r.bearId, ctx, { campaign }) || ''
  })).filter(r => r.line);

  const stageIds = new Set([winner.bearId, ...runnersUp.map(r => r.bearId)]);
  const cheerBearId = ['bear-02', 'bear-05', 'bear-01', 'bear-03', 'bear-04'].find(id => !stageIds.has(id)) ?? 'bear-02';
  const cheerLine = pickCeremonyAudienceLine(cheerBearId, ctx, { campaign });
  const cheerNote = cheerLine ? {
    bearId: cheerBearId,
    name: DEFAULT_MAYOR_NAMES[cheerBearId] || cheerBearId,
    portrait: 'assets/characters/' + cheerBearId + '-portrait.webp',
    roleLabel: '🎈 島民祝賀',
    line: cheerLine
  } : null;

  const watchedLive = Boolean(
    ceremonyState.celebratedTerm >= term
    || ceremonyState.summaries.some(s => s.term === term)
  );

  return {
    shouldShow: true,
    term,
    electedDay: Number.isInteger(activeElection.electedDay) && activeElection.electedDay >= 1 ? activeElection.electedDay : 1,
    watchedLive,
    winnerSpeech,
    runnerUpReactions,
    cheerNote
  };
}

export const MAX_MAYOR_INAUGURATION_SUMMARIES = 3;

const SAFE_INAUGURATION_MAYOR_LINES = Object.freeze({
  'bear-01': '那個……今天是我在市政廳 3F 正式上任第 {term} 屆市長的第一天，站在辦公桌前還是有點小緊張呢。「{policyTitles}」今天已經開始在島上動起來了，好我會在思考看看怎麼做得更妥當！',
  'bear-02': '今天是在市長辦公室上任第 {term} 屆島長的第一天，窗外的山影和海面都安安穩穩的。慢慢來就好，「{policyTitles}」今天起會在島上慢慢發芽喔。',
  'bear-03': '就職第一天的晨光照進三樓拱窗，像水彩畫一樣柔和呢！今天起「{policyTitles}」正式啟程，我會像細心照料花圃與醫者筆記一樣守護小熊島 ✿',
  'bear-04': '……嗯，今天是在市政廳上任第 {term} 屆市長的第一天。書中的故事還是要靠自己的努力去實踐……「{policyTitles}」，今天已經安靜地開始生效了。',
  'bear-05': '哇！！今天是第 {term} 屆小小市長正式上班的第一天！雖然椅子上要墊個軟墊，但「{policyTitles}」已經超級帥氣地全面開跑囉！'
});

const SAFE_INAUGURATION_CONGRATS_LINES = Object.freeze({
  'bear-01': '恭喜 {mayor} 市長上任第一天！其實我剛才一路走來，已經注意到「{policyTitles}」悄悄開始動起來了呢……好我會在思考看看怎麼幫忙！',
  'bear-02': '呵呵，祝 {mayor} 市長第 {term} 屆就職第一天順心呀～慢慢來就好，大家都很期待「{policyTitles}」帶給島上的新風景呢。',
  'bear-03': '早安 {mayor} 市長！就職第一天的市政廳被陽光染得像淡金色畫框一樣美呢，好期待「{policyTitles}」讓整座小熊島開出更柔和的色彩 ✿',
  'bear-04': '……嗯，恭喜 {mayor} 市長就職第一天。我聽見大家都很開心……「{policyTitles}」，接下來也會一起慢慢感受。',
  'bear-05': '哇！！恭喜 {mayor} 市長第一天上班！！「{policyTitles}」已經開始了對吧？如果島上有需要跑腿的小任務，我也可以幫忙喔！'
});

/** Sanitize and bound persisted Town Hall first-day mayor inauguration state for backward-compatible saves. */
export function sanitizeMayorInauguration(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const celebratedTerm = Number.isInteger(src.celebratedTerm) && src.celebratedTerm >= 0 && src.celebratedTerm <= 999999
    ? src.celebratedTerm
    : 0;
  const seenTerms = new Set();
  const summaries = [];
  if (Array.isArray(src.summaries)) {
    for (const item of src.summaries) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const term = Number.isInteger(item.term) && item.term >= 2 && item.term <= 999999 ? item.term : null;
      const mayorId = typeof item.mayorId === 'string' && VALID_BEAR_IDS.has(item.mayorId) ? item.mayorId : null;
      if (!term || !mayorId || seenTerms.has(term)) continue;
      seenTerms.add(term);
      const islandDay = Number.isInteger(item.islandDay) && item.islandDay >= 1 ? item.islandDay : 1;
      const mayorName = typeof item.mayorName === 'string' && item.mayorName.trim()
        ? item.mayorName.trim().slice(0, 24)
        : (DEFAULT_MAYOR_NAMES[mayorId] ?? mayorId);
      const congratulatorId = typeof item.congratulatorId === 'string'
        && VALID_BEAR_IDS.has(item.congratulatorId)
        && item.congratulatorId !== mayorId
        ? item.congratulatorId
        : null;
      const mayorPolicies = Array.isArray(item.mayorPolicies)
        ? [...new Set(item.mayorPolicies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))].slice(0, 6)
        : [];
      summaries.push({ term, islandDay, mayorId, mayorName, congratulatorId, mayorPolicies });
    }
  }
  return {
    celebratedTerm,
    summaries: summaries.slice(-MAX_MAYOR_INAUGURATION_SUMMARIES)
  };
}

/** Check whether the current island day is the active mayor's inauguration day (elected today, off campaign). */
export function isMayorInaugurationDay(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;
  if (Number.isInteger(state.ongoingElectionDay) && state.ongoingElectionDay >= 1) return false;
  const el = state.election;
  if (!el || typeof el !== 'object' || Array.isArray(el)) return false;
  if (!VALID_BEAR_IDS.has(el.mayorId)) return false;
  const term = Number.isInteger(el.term) && el.term >= 2 ? el.term : 0;
  const electedDay = Number.isInteger(el.electedDay) && el.electedDay >= 1 ? el.electedDay : 0;
  if (term < 2 || electedDay < 1) return false;
  const islandDay = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
  return islandDay === electedDay;
}

function formatInaugurationText(tpl, context = {}) {
  const mayorName = typeof context?.mayorName === 'string' && context.mayorName.trim()
    ? context.mayorName.trim()
    : '新任島長';
  const term = Number.isInteger(context?.term) && context.term >= 1 ? context.term : 2;
  const policyTitles = typeof context?.policyTitles === 'string' && context.policyTitles.trim()
    ? context.policyTitles.trim()
    : '島嶼建設政見';
  return String(tpl ?? '')
    .replace(/\{mayor\}/g, mayorName)
    .replace(/\{term\}/g, String(term))
    .replace(/\{policyTitles\}/g, policyTitles);
}

/** Pick a personality-matched Town Hall first-day inauguration speech for the new mayor. */
export function pickInaugurationMayorLine(bearId, context = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const map = campaign?.inaugurationDay?.mayorSpeeches;
  const raw = (map && typeof map === 'object' && Object.hasOwn(map, bearId) && typeof map[bearId] === 'string' && map[bearId].trim())
    ? map[bearId].trim()
    : SAFE_INAUGURATION_MAYOR_LINES[bearId];
  return raw ? formatInaugurationText(raw, context) : null;
}

/** Pick a personality-matched congratulation reaction from a resident on the mayor's first day in office. */
export function pickInaugurationCongratLine(bearId, context = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const map = campaign?.inaugurationDay?.residentCongrats;
  const raw = (map && typeof map === 'object' && Object.hasOwn(map, bearId) && typeof map[bearId] === 'string' && map[bearId].trim())
    ? map[bearId].trim()
    : SAFE_INAUGURATION_CONGRATS_LINES[bearId];
  return raw ? formatInaugurationText(raw, context) : null;
}

/** Check whether the Town Hall first-day inauguration mini-event can trigger once for the current term. */
export function canStartMayorInauguration(state, context = {}) {
  if (!isMayorInaugurationDay(state)) return false;
  if (!isMayorOfficeHours(state)) return false;
  const inaugState = sanitizeMayorInauguration(state.mayorInauguration);
  if (inaugState.celebratedTerm >= state.election.term) return false;
  if (context.isElectionModalOpen) return false;
  if (context.currentRoom && context.currentRoom !== 'hall-3f') return false;
  if (
    context.isPaused
    || context.detailsOpen
    || context.isSleeping
    || context.isFishing
    || context.isSeated
    || context.isRacing
    || context.isMiniGame
    || context.isMayorPetitionActive
  ) {
    return false;
  }
  if (context.talkingBearId) return false;
  return true;
}

function resolveInaugurationMayorAndPolicies(state, campaign) {
  const el = state?.election;
  if (!el || typeof el !== 'object' || !VALID_BEAR_IDS.has(el.mayorId)) return null;
  const term = Number.isInteger(el.term) && el.term >= 2 ? el.term : 2;
  const islandDay = Number.isInteger(state?.day) && state.day >= 1
    ? state.day
    : (Number.isInteger(el.electedDay) && el.electedDay >= 1 ? el.electedDay : 1);
  const cand = Array.isArray(campaign?.candidates)
    ? campaign.candidates.find(c => c && c.id === el.mayorId)
    : null;
  const mayorName = typeof el.mayorName === 'string' && el.mayorName.trim()
    ? el.mayorName.trim()
    : (cand?.name ?? DEFAULT_MAYOR_NAMES[el.mayorId] ?? el.mayorId);
  const mayorPolicies = Array.isArray(el.mayorPolicies) && el.mayorPolicies.length
    ? [...new Set(el.mayorPolicies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))]
    : (Array.isArray(cand?.policies)
      ? [...new Set(cand.policies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))]
      : []);
  const policyState = mayorPolicies.length
    ? { election: { ...el, mayorPolicies } }
    : state;
  const policyEffects = activePolicyEffectSummaries(policyState, campaign);
  const policyTitles = policyEffects.map(p => p.title).join('、') || '島嶼建設政見';
  return { el, term, islandDay, mayorId: el.mayorId, mayorName, mayorPolicies, policyEffects, policyTitles };
}

/** Build the Town Hall 3F first-day-in-office mini-event script and connected policy-launch notice. */
export function buildMayorInaugurationScript(state = {}, options = {}) {
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const resolved = resolveInaugurationMayorAndPolicies(state, campaign);
  if (!resolved) return null;
  const { term, islandDay, mayorId, mayorName, mayorPolicies, policyEffects, policyTitles } = resolved;

  const excludeSet = new Set(
    [
      mayorId,
      options?.playerBearId ?? state?.player,
      options?.companionBearId,
      ...(Array.isArray(options?.excludeBearIds) ? options.excludeBearIds : [])
    ].filter(id => VALID_BEAR_IDS.has(id))
  );
  const congratPool = ['bear-02', 'bear-05', 'bear-01', 'bear-03', 'bear-04'].filter(id => !excludeSet.has(id));
  const congratulatorId = congratPool.length
    ? congratPool[Math.abs(term + islandDay) % congratPool.length]
    : null;
  const congratulatorName = congratulatorId ? (DEFAULT_MAYOR_NAMES[congratulatorId] ?? congratulatorId) : null;

  const timing = mayorPetitionTimingFor(options?.petitions);
  const ctx = { term, mayorName, policyTitles };
  const turns = [];
  const mayorSpeech = pickInaugurationMayorLine(mayorId, ctx, { campaign });
  if (mayorSpeech) {
    turns.push({
      speaker: mayorId,
      speakerName: mayorName,
      role: 'mayor',
      text: mayorSpeech,
      duration: 3.8
    });
  }
  if (congratulatorId) {
    const congratLine = pickInaugurationCongratLine(congratulatorId, ctx, { campaign });
    if (congratLine) {
      turns.push({
        speaker: congratulatorId,
        speakerName: congratulatorName,
        role: 'congratulator',
        text: congratLine,
        duration: 3.4
      });
    }
  }
  if (policyEffects.length) {
    const effectShort = policyEffects.map(p => p.icon + ' ' + p.title).join('、');
    turns.push({
      speaker: mayorId,
      speakerName: mayorName,
      role: 'policyStart',
      text: '📜 新政見效果已正式開始生效：' + effectShort + '！詳細效果可在手札查看喔。',
      duration: 3.2
    });
  }

  return {
    term,
    islandDay,
    room: 'hall-3f',
    mayorId,
    mayorName,
    congratulatorId,
    congratulatorName,
    mayorPolicies,
    policyEffects,
    entryPoint: [...timing.entryPoint],
    standPoint: [...timing.standPoint],
    exitPoint: [...timing.exitPoint],
    turnDurationSeconds: timing.turnDurationSeconds,
    turns
  };
}

/** Evaluate whether the Town Hall first-day inauguration mini-event should start right now. */
export function evaluateMayorInauguration(state, context = {}) {
  if (!canStartMayorInauguration(state, context)) return null;
  return buildMayorInaugurationScript(state, context);
}

/** Record that the Town Hall first-day inauguration event for a term was triggered so it runs only once per term. */
export function recordMayorInauguration(state, inauguration, options = {}) {
  if (!state || typeof state !== 'object') return null;
  const prev = sanitizeMayorInauguration(state.mayorInauguration);
  const term = Number.isInteger(options?.term) && options.term >= 2
    ? options.term
    : (Number.isInteger(inauguration?.term) && inauguration.term >= 2
      ? inauguration.term
      : (Number.isInteger(state.election?.term) && state.election.term >= 2 ? state.election.term : 0));
  if (term < 2) {
    state.mayorInauguration = prev;
    return state.mayorInauguration;
  }

  const mayorId = VALID_BEAR_IDS.has(inauguration?.mayorId)
    ? inauguration.mayorId
    : (VALID_BEAR_IDS.has(state.election?.mayorId) ? state.election.mayorId : 'bear-01');
  const mayorName = typeof inauguration?.mayorName === 'string' && inauguration.mayorName.trim()
    ? inauguration.mayorName.trim()
    : (typeof state.election?.mayorName === 'string' && state.election.mayorName.trim()
      ? state.election.mayorName.trim()
      : (DEFAULT_MAYOR_NAMES[mayorId] ?? mayorId));
  const islandDay = Number.isInteger(options?.day) && options.day >= 1
    ? options.day
    : (Number.isInteger(inauguration?.islandDay) && inauguration.islandDay >= 1
      ? inauguration.islandDay
      : (Number.isInteger(state.day) && state.day >= 1 ? state.day : 1));
  const congratulatorId = typeof inauguration?.congratulatorId === 'string'
    && VALID_BEAR_IDS.has(inauguration.congratulatorId)
    && inauguration.congratulatorId !== mayorId
    ? inauguration.congratulatorId
    : null;
  const mayorPolicies = Array.isArray(inauguration?.mayorPolicies)
    ? [...new Set(inauguration.mayorPolicies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))]
    : (Array.isArray(state.election?.mayorPolicies)
      ? [...new Set(state.election.mayorPolicies.filter(p => typeof p === 'string' && VALID_POLICY_IDS.has(p)))]
      : []);

  const filtered = prev.summaries.filter(s => s.term !== term);
  filtered.push({ term, islandDay, mayorId, mayorName, congratulatorId, mayorPolicies });

  state.mayorInauguration = sanitizeMayorInauguration({
    celebratedTerm: Math.max(prev.celebratedTerm, term),
    summaries: filtered
  });
  return state.mayorInauguration;
}

/** Build a read-only Town Hall inauguration summary & policy kickoff digest for the island notebook (including missed events). */
export function buildMayorInaugurationJournalSummary(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const campaign = options?.campaign !== undefined ? options.campaign : getCampaignData();
  const inaugState = sanitizeMayorInauguration(safeState.mayorInauguration);
  const el = safeState.election && typeof safeState.election === 'object' && VALID_BEAR_IDS.has(safeState.election.mayorId)
    ? safeState.election
    : null;

  if (!el && !inaugState.summaries.length) {
    return {
      shouldShow: false,
      term: 1,
      electedDay: 1,
      isInaugurationDay: false,
      watchedLive: false,
      mayorSpeech: null,
      congratsReaction: null,
      policyEffects: [],
      policyKickoffLine: ''
    };
  }

  const latestSummary = inaugState.summaries[inaugState.summaries.length - 1] ?? null;
  const activeElection = el ?? {
    term: latestSummary.term,
    electedDay: latestSummary.islandDay,
    mayorId: latestSummary.mayorId,
    mayorName: latestSummary.mayorName,
    mayorPolicies: latestSummary.mayorPolicies
  };
  const resolved = resolveInaugurationMayorAndPolicies({ ...safeState, election: activeElection }, campaign);
  const { term, islandDay: electedDay, mayorId, mayorName, policyEffects, policyTitles } = resolved;

  const summaryForTerm = inaugState.summaries.find(s => s.term === term) ?? null;
  const congratPool = ['bear-02', 'bear-05', 'bear-01', 'bear-03', 'bear-04'].filter(id => id !== mayorId);
  const congratId = (summaryForTerm?.congratulatorId && VALID_BEAR_IDS.has(summaryForTerm.congratulatorId) && summaryForTerm.congratulatorId !== mayorId)
    ? summaryForTerm.congratulatorId
    : (congratPool[Math.abs(term + electedDay) % congratPool.length] ?? 'bear-02');
  const congratName = DEFAULT_MAYOR_NAMES[congratId] ?? congratId;

  const ctx = { term, mayorName, policyTitles };
  const mayorSpeech = {
    bearId: mayorId,
    name: mayorName,
    portrait: 'assets/characters/' + mayorId + '-portrait.webp',
    roleLabel: '🏛️ 市長就職第一天',
    line: pickInaugurationMayorLine(mayorId, ctx, { campaign }) || ''
  };
  const congratsReaction = {
    bearId: congratId,
    name: congratName,
    portrait: 'assets/characters/' + congratId + '-portrait.webp',
    roleLabel: '💐 居民祝賀反應',
    line: pickInaugurationCongratLine(congratId, ctx, { campaign }) || ''
  };

  const watchedLive = Boolean(
    inaugState.celebratedTerm >= term
    || inaugState.summaries.some(s => s.term === term)
  );
  const currentDay = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const isInaugToday = Boolean(el && Number.isInteger(el.electedDay) && el.electedDay === currentDay);
  const policyKickoffLine = policyEffects.length
    ? '✨ 新政見效果已開始生效：' + policyEffects.map(p => p.icon + ' ' + p.title).join('、')
    : '';

  return {
    shouldShow: true,
    term,
    electedDay: Number.isInteger(activeElection.electedDay) && activeElection.electedDay >= 1 ? activeElection.electedDay : 1,
    isInaugurationDay: isInaugToday,
    watchedLive,
    mayorSpeech,
    congratsReaction,
    policyEffects,
    policyKickoffLine
  };
}

export function setClothingCatalog(catalog) {
  clothingCatalogCache = catalog && typeof catalog === 'object' ? catalog : null;
}

export function getClothingCatalog() {
  if (clothingCatalogCache !== undefined) return clothingCatalogCache;
  const loaded = readCharacterAssetJson('clothing.json');
  clothingCatalogCache = loaded && typeof loaded === 'object' ? loaded : null;
  return clothingCatalogCache;
}

export function clothingCategories() {
  const catalog = getClothingCatalog();
  const list = Array.isArray(catalog?.categories) ? catalog.categories : [];
  return list.filter(c => c && typeof c.id === 'string' && c.id && c.id !== '__proto__' && typeof c.name === 'string');
}

export function clothingItems(category = null) {
  const catalog = getClothingCatalog();
  const validCats = new Set(clothingCategories().map(c => c.id));
  const list = Array.isArray(catalog?.items) ? catalog.items : [];
  return list.filter(item => {
    if (!item || typeof item.id !== 'string' || !item.id || item.id === '__proto__') return false;
    if (typeof item.category !== 'string' || !validCats.has(item.category)) return false;
    return !category || item.category === category;
  });
}

export function clothingItemById(id) {
  if (typeof id !== 'string' || !id || id === '__proto__') return null;
  return clothingItems().find(item => item.id === id) ?? null;
}

export function sanitizeWardrobe(raw) {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set(clothingItems().map(item => item.id));
  const out = [];
  const seen = new Set();
  for (const id of raw) {
    if (typeof id !== 'string' || !validIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

export function sanitizeOutfit(raw) {
  const clean = {};
  const cats = clothingCategories();
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null;
  for (const cat of cats) {
    const val = src && Object.hasOwn(src, cat.id) ? src[cat.id] : null;
    const item = clothingItemById(val);
    clean[cat.id] = item && item.category === cat.id ? item.id : null;
  }
  return clean;
}

export function effectiveOutfit(state, tryOnOutfit = null) {
  return sanitizeOutfit(tryOnOutfit ?? state?.outfit);
}

export function createTryOnSession(state) {
  const originalOutfit = sanitizeOutfit(state?.outfit);
  return {
    originalOutfit,
    previewOutfit: { ...originalOutfit }
  };
}

export function previewClothingItem(session, itemId) {
  if (!session || typeof session !== 'object') return null;
  const item = clothingItemById(itemId);
  if (!item) return session.previewOutfit ?? sanitizeOutfit(null);
  session.previewOutfit = sanitizeOutfit({
    ...(session.previewOutfit ?? session.originalOutfit),
    [item.category]: item.id
  });
  return session.previewOutfit;
}

export function cancelTryOnSession(session, state = null) {
  const restored = sanitizeOutfit(session?.originalOutfit);
  if (state && typeof state === 'object') {
    state.outfit = { ...restored };
  }
  return restored;
}

export function confirmTryOnOutfit(state, previewOutfit) {
  if (!state || typeof state !== 'object') return { addedIds: [], outfit: sanitizeOutfit(null) };
  const cleanPreview = sanitizeOutfit(previewOutfit);
  const wardrobe = sanitizeWardrobe(state.wardrobe);
  const addedIds = [];
  for (const cat of clothingCategories()) {
    const id = cleanPreview[cat.id];
    if (id && !wardrobe.includes(id)) {
      wardrobe.push(id);
      addedIds.push(id);
    }
  }
  state.wardrobe = wardrobe;
  state.outfit = cleanPreview;
  return { addedIds, outfit: state.outfit };
}

export function confirmTryOnItem(state, itemId) {
  const item = clothingItemById(itemId);
  if (!item || !state || typeof state !== 'object') return { ok: false, item: null, addedToWardrobe: false };
  const nextOutfit = { ...sanitizeOutfit(state.outfit), [item.category]: item.id };
  const { addedIds, outfit } = confirmTryOnOutfit(state, nextOutfit);
  return { ok: true, item, addedToWardrobe: addedIds.includes(item.id), outfit };
}

export function equipWardrobeItem(state, itemId) {
  if (!state || typeof state !== 'object') return { ok: false, item: null };
  const item = clothingItemById(itemId);
  if (!item) return { ok: false, item: null };
  const wardrobe = sanitizeWardrobe(state.wardrobe);
  if (!wardrobe.includes(item.id)) return { ok: false, item };
  state.wardrobe = wardrobe;
  state.outfit = { ...sanitizeOutfit(state.outfit), [item.category]: item.id };
  return { ok: true, item, outfit: state.outfit };
}

export function unequipClothingCategory(state, category) {
  if (!state || typeof state !== 'object') return sanitizeOutfit(null);
  const valid = clothingCategories().some(c => c.id === category);
  state.outfit = sanitizeOutfit(state.outfit);
  if (valid) state.outfit[category] = null;
  return state.outfit;
}

export function sanitizeOutfitCommentedToday(raw, fallbackDay = 1) {
  const safeDay = Number.isInteger(fallbackDay) && fallbackDay >= 1 ? fallbackDay : 1;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { day: safeDay, bears: [] };
  }
  const recDay = Number.isInteger(raw.day) && raw.day >= 1 ? raw.day : safeDay;
  const bears = recDay === safeDay && Array.isArray(raw.bears)
    ? [...new Set(raw.bears.filter(id => VALID_BEAR_IDS.has(id)))]
    : [];
  return { day: safeDay, bears };
}

function clothingItemsFrom(catalogOverride) {
  const catalog = catalogOverride !== undefined ? catalogOverride : getClothingCatalog();
  const validCats = new Set(
    (Array.isArray(catalog?.categories) ? catalog.categories : [])
      .filter(c => c && typeof c.id === 'string' && c.id && c.id !== '__proto__')
      .map(c => c.id)
  );
  const list = Array.isArray(catalog?.items) ? catalog.items : [];
  return {
    catalog,
    items: list.filter(item => item
      && typeof item.id === 'string' && item.id && item.id !== '__proto__'
      && typeof item.category === 'string' && validCats.has(item.category))
  };
}

export function isClothingItemInSeason(item, day = 1) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.season !== 'string' || !item.season) return true;
  return item.season === seasonForDay(day).id;
}

export function seasonalClothingItems(day = 1, catalogOverride) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const season = seasonForDay(safeDay);
  const { catalog, items } = clothingItemsFrom(catalogOverride);
  const badge = typeof catalog?.seasonalBadge === 'string' && catalog.seasonalBadge.trim()
    ? catalog.seasonalBadge.trim()
    : '當季限定';
  return {
    season,
    badge,
    items: items.filter(item => item.season === season.id)
  };
}

export function dailyClothingSpecials(day = 1, catalogOverride) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const season = seasonForDay(safeDay);
  const { catalog, items } = clothingItemsFrom(catalogOverride);
  const badge = typeof catalog?.badge === 'string' && catalog.badge.trim()
    ? catalog.badge.trim()
    : '今日主打';
  const hats = items.filter(i => i.category === 'hat' && (!i.season || i.season === season.id));
  const scarves = items.filter(i => i.category === 'scarf' && (!i.season || i.season === season.id));
  const featured = [];
  if (hats.length) featured.push(hats[(safeDay - 1) % hats.length]);
  if (scarves.length) featured.push(scarves[(safeDay - 1 + 1) % scarves.length]);
  if (!featured.length && items.length) {
    const fallback = items.filter(i => !i.season || i.season === season.id);
    const pool = fallback.length ? fallback : items;
    featured.push(pool[(safeDay - 1) % pool.length]);
  }
  return {
    day: safeDay,
    badge,
    season,
    items: featured
  };
}

export function getClothingShopHighlights(state = {}, catalogOverride) {
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const daily = dailyClothingSpecials(day, catalogOverride);
  const seasonal = seasonalClothingItems(day, catalogOverride);
  return {
    day,
    season: daily.season,
    dailyBadge: daily.badge,
    dailyItems: daily.items,
    seasonalBadge: seasonal.badge,
    seasonalItems: seasonal.items
  };
}

export function clothingItemsForCatalog(category = null, day = 1, catalogOverride) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const season = seasonForDay(safeDay);
  const daily = dailyClothingSpecials(safeDay, catalogOverride);
  const dailyIds = new Set(daily.items.map(i => i.id));
  const { items } = clothingItemsFrom(catalogOverride);
  const filtered = category ? items.filter(i => i.category === category) : items;
  const rank = item => {
    if (dailyIds.has(item.id)) return 0;
    if (item.season === season.id) return 1;
    if (!item.season) return 2;
    return 3;
  };
  return filtered
    .map((item, idx) => ({
      item,
      idx,
      isDailySpecial: dailyIds.has(item.id),
      isCurrentSeason: item.season === season.id,
      isOffSeason: Boolean(item.season && item.season !== season.id),
      seasonMeta: item.season && SEASON_META[item.season] ? SEASON_META[item.season] : null
    }))
    .sort((a, b) => rank(a.item) - rank(b.item) || a.idx - b.idx);
}

export function pickOutfitCommentLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  if (!options?.ignoreCommented) {
    const commented = sanitizeOutfitCommentedToday(state?.outfitCommentedToday, day);
    if (commented.bears.includes(bearId)) return null;
  }
  const cleanOutfit = sanitizeOutfit(state?.outfit);
  const wornItems = clothingCategories()
    .map(cat => clothingItemById(cleanOutfit[cat.id]))
    .filter(Boolean);
  if (!wornItems.length) return null;

  let chosen = null;
  if (typeof options?.outfitItemId === 'string') {
    chosen = wornItems.find(it => it.id === options.outfitItemId) ?? null;
  }
  if (!chosen) {
    const season = seasonForDay(day);
    const seasonalWorn = wornItems.find(it => it.season === season.id);
    if (seasonalWorn) {
      chosen = seasonalWorn;
    } else {
      const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
      chosen = wornItems[(day + bearOffset) % wornItems.length];
    }
  }
  const comments = chosen.bearComments && typeof chosen.bearComments === 'object' ? chosen.bearComments : null;
  if (comments && Object.hasOwn(comments, bearId) && typeof comments[bearId] === 'string' && comments[bearId].trim()) {
    return comments[bearId].trim();
  }
  return `今天戴著 ${chosen.name} 出門呢，滿適合你的！`;
}

export function markOutfitCommented(bearId, state) {
  if (!VALID_BEAR_IDS.has(bearId) || !state || typeof state !== 'object') return null;
  const day = Number.isInteger(state.day) && state.day >= 1 ? state.day : 1;
  const rec = sanitizeOutfitCommentedToday(state.outfitCommentedToday, day);
  if (!rec.bears.includes(bearId)) rec.bears.push(bearId);
  state.outfitCommentedToday = rec;
  return rec;
}

export function setIslandMilestones(data) {
  islandMilestonesCache = data && typeof data === 'object' ? data : null;
}

export function getIslandMilestones() {
  if (islandMilestonesCache !== undefined) return islandMilestonesCache;
  const loaded = readAssetJson('assets/scenery/milestones.json');
  islandMilestonesCache = loaded && typeof loaded === 'object' ? loaded : null;
  return islandMilestonesCache;
}

export function islandMilestoneSpots(dataOverride) {
  const data = dataOverride !== undefined ? dataOverride : getIslandMilestones();
  const list = Array.isArray(data?.spots) ? data.spots : [];
  return list.filter(s => s
    && typeof s.id === 'string' && s.id && s.id !== '__proto__'
    && typeof s.scene === 'string' && s.scene
    && Array.isArray(s.point) && s.point.length === 2 && s.point.every(Number.isFinite)
    && typeof s.kind === 'string' && s.kind
    && s.condition && typeof s.condition === 'object');
}

export function evaluateIslandMilestone(spot, state = {}) {
  const cond = spot?.condition;
  if (!cond || typeof cond !== 'object' || Array.isArray(cond)) return false;
  const min = Number.isFinite(cond.min) && cond.min >= 1 ? cond.min : 1;
  const s = state && typeof state === 'object' ? state : {};
  let current = 0;
  if (cond.type === 'dailyWishes') {
    const recTotal = Number.isInteger(s.dailyWishRecord?.totalCompleted) && s.dailyWishRecord.totalCompleted >= 0
      ? s.dailyWishRecord.totalCompleted
      : 0;
    const bonusDone = Boolean(s.dailyGoals?.bonusClaimed && Array.isArray(s.dailyGoals?.done) && s.dailyGoals.done.length >= 3);
    current = Math.max(recTotal, bonusDone ? 1 : 0);
  } else if (cond.type === 'treasures') {
    current = countCollectedTreasures(s.treasures);
  } else if (cond.type === 'fish') {
    current = countCaughtFish(s.fishCaught);
  } else if (cond.type === 'hiddenSpots') {
    current = countDiscoveredHiddenSpots(s.hiddenSpots);
  } else if (cond.type === 'postcards') {
    current = Number.isInteger(s.postcards?.totalSent) && s.postcards.totalSent >= 0 ? s.postcards.totalSent : 0;
  } else if (cond.type === 'wardrobe') {
    current = sanitizeWardrobe(s.wardrobe).length;
  } else if (cond.type === 'marathon') {
    const mCount = Number.isInteger(s.marathonCount) && s.marathonCount >= 0 ? s.marathonCount : 0;
    const hasRun = (Number.isFinite(s.bestRun) && s.bestRun > 0) || (Number.isFinite(s.bestTrackRun) && s.bestTrackRun > 0);
    const hasBeach = Number.isInteger(s.bestBeachScore) && s.bestBeachScore >= 3;
    current = Math.max(mCount, hasRun || hasBeach ? 1 : 0);
  } else if (cond.type === 'badges') {
    current = Number.isInteger(s.badges) && s.badges >= 0 ? s.badges : 0;
  } else {
    return false;
  }
  return current >= min;
}

export function unlockedIslandDecorations(state = {}, sceneId = null, dataOverride) {
  return islandMilestoneSpots(dataOverride)
    .filter(spot => (!sceneId || spot.scene === sceneId) && evaluateIslandMilestone(spot, state));
}

export const ISLAND_DECOR_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze({
    flower: '仔細看才發現，廣場和路邊最近多出幾叢新開的小花呢……雖然不明顯，整座島好像悄悄變得更有朝氣了。',
    lantern: '傍晚經過海濱商店街和碼頭的時候，發現多了幾盞暖暖的小燈呢……你悄悄替島上做了好多事吧。',
    bench: '長椅旁邊多了可愛的小花籃裝飾……好我會在思考看看，待會也過去坐一會兒！'
  }),
  'bear-02': Object.freeze({
    flower: '最近島上多出好多新開的花叢呀，吹著海風慢慢欣賞就好，不急不趕剛剛好。',
    lantern: '夜裡島上多出那幾串暖燈光好療癒呢……坐在長椅上慢慢發呆看燈光，心裡都暖呼呼的。',
    bench: '長椅旁多出花束裝飾後看起來更舒服了呢，走累了就慢慢來歇一會兒吧。'
  }),
  'bear-03': Object.freeze({
    flower: '你看島上新綻放的花叢！淡粉與奶油色的花瓣在微光裡像水彩一樣柔，整座島都變浪漫了呢！',
    lantern: '入夜後新點亮的暖黃燈串與水波光影交織在一起，就像把繪本裡的柔光掛滿小熊島一樣美呢！',
    bench: '長椅旁點綴的花籃色澤好溫柔，每次經過都讓我想停下來畫進筆記裡呢。'
  }),
  'bear-04': Object.freeze({
    flower: '……路邊多了新開的小花。走過的時候……聞得到淡淡花香。',
    lantern: '……夜裡多了暖黃燈光。靜靜照著海風與石板路……很安心。',
    bench: '……長椅旁多了花籃。安靜坐著的時候……更好看了。'
  }),
  'bear-05': Object.freeze({
    flower: '哇！！島上長出超級多新花叢！從我矮矮的視角往上看，每朵花都在對我笑耶！',
    lantern: '哇！！你看那邊新掛起來的燈串超級閃亮！晚上去海邊散步一定超級有冒險氣氛的！',
    bench: '哇！長椅旁邊多出超級可愛的小花籃！我也要一起讓小熊島變得越來越棒！'
  })
});

export function shouldIncludeIslandDecorLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return false;
  if (options?.includeIslandDecor === true) return true;
  if (options?.includeIslandDecor === false) return false;
  if (!unlockedIslandDecorations(state, null, options?.milestones).length) return false;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  return Math.abs(day + Math.floor(minutes / 240) + bearOffset) % 4 === 2;
}

export function pickIslandDecorLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return null;
  if (options?.includeIslandDecor === false) return null;
  const unlocked = unlockedIslandDecorations(state, null, options?.milestones);
  if (!unlocked.length) return null;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const bearOffset = Math.max(0, bearId.charCodeAt(bearId.length - 1) || 0);
  const picked = unlocked[(day + bearOffset) % unlocked.length];
  const category = picked.kind === 'lantern-garland' || picked.kind === 'lantern-post'
    ? 'lantern'
    : (picked.kind === 'bench-trim' ? 'bench' : 'flower');
  const pool = ISLAND_DECOR_DIALOGUES[bearId];
  if (!pool) return null;
  return pool[category] ?? pool.flower ?? null;
}

export const PLAYER_DIALOGUE_CHOICES = Object.freeze({
  'bear-01': Object.freeze({
    general: Object.freeze([
      { id: 'curious', label: '有什麼新發現嗎？', reply: '嗯……剛才在商店街轉角看到幾片特別好看的貝殼風鈴，好我會在思考看看待會再去細看。' },
      { id: 'stroll', label: '一起慢慢逛逛吧', reply: '好呀，沿著海邊不趕路這樣走著還滿舒服的……你也別走太急喔。' },
      { id: 'snack', label: '麵包店很香呢！', reply: '原來你也聞到了……其實我早就注意到今天剛出爐的奶油香特別濃呢。' }
    ]),
    rain: Object.freeze([
      { id: 'rain-listen', label: '下雨聲很放鬆呢', reply: '是呀……坐在屋簷下聽雨滴落下來，連平常急的事都慢了半拍。' },
      { id: 'rain-warm', label: '小心別著涼了', reply: '謝謝關心……我有戴好毛帽，也泡了杯熱飲暖暖手喔。' },
      { id: 'rain-later', label: '雨停再去看海', reply: '嗯，等雲散開後濕沙上一定又會露出平常沒見過的小貝殼，到時候再一起去。' }
    ]),
    night: Object.freeze([
      { id: 'night-stars', label: '今晚星星好亮', reply: '真的……海面上沒有雲霧的時候，連燈塔旁邊的星光都看得很清楚呢。' },
      { id: 'night-lamp', label: '路燈好溫暖喔', reply: '嗯，傍晚燈亮起來後整條街都變得柔和多了……早點回去休息也滿好的。' },
      { id: 'night-story', label: '晚安，明天見', reply: '晚安呀……明天清晨睡醒後再來看看島上有什麼新鮮事吧。' }
    ]),
    election: Object.freeze([
      { id: 'el-chat', label: '大家討論好熱鬧', reply: '大家都很在乎小熊島的未來呢……我也一直在悄悄聽每個人的想法，好我會在思考看看！' },
      { id: 'el-cheer', label: '祝島長選戰順利！', reply: '謝謝你呀，不管結果如何，能跟大家一起把這座島照顧好才是最重要的。' },
      { id: 'el-walk', label: '先去廣場走走嗎？', reply: '好呀，邊散步邊聽大家聊天，心情也會輕鬆不少。' }
    ])
  }),
  'bear-02': Object.freeze({
    general: Object.freeze([
      { id: 'slow', label: '今天慢慢走就好', reply: '呵呵，慢慢來就好呀！吹著海風看看遠方的山影，心裡最踏實了。' },
      { id: 'bench', label: '長椅風景真舒服', reply: '對吧？坐在長椅上發發呆、看帆船輕輕搖晃，就是最棒的島嶼時光呢。' },
      { id: 'detour', label: '繞點遠路也很棒', reply: '繞遠路是最快的捷徑！沿路說不定會遇見沒發現過的小花喔。' }
    ]),
    rain: Object.freeze([
      { id: 'rain-tea', label: '一起喝杯熱茶吧', reply: '好主意呀，慢慢捧著暖呼呼的茶杯聽雨聲，整個人都療癒起來了呢。' },
      { id: 'rain-slow', label: '雨天剛好歇歇腳', reply: '不急不趕，雨天就是小熊島提醒大家放慢腳步休息的好日子嘛。' },
      { id: 'rain-clear', label: '期待放晴的海風', reply: '呵呵，雨停之後空氣會變得特別清新，到時候再慢慢出門散步就好。' }
    ]),
    night: Object.freeze([
      { id: 'night-rest', label: '今天辛苦啦，早點睡', reply: '謝謝你呀，等一下回木屋泡個熱水慢慢睡到天亮，明天見囉。' },
      { id: 'night-breeze', label: '夜晚海風好溫柔', reply: '晚上的浪聲穩穩的像搖籃曲一樣呢，坐在廣場吹吹風剛剛好。' },
      { id: 'night-lantern', label: '夜燈看起來真療癒', reply: '對呀，暖黃黃的燈光照著石板路，走起來特別安心呢。' }
    ]),
    election: Object.freeze([
      { id: 'el-steady', label: '穩穩照顧大家最重要', reply: '是呀，不管是誰當選，大家平平安安、每天開開心心地生活才是最棒的政見呢。' },
      { id: 'el-tea', label: '選戰忙完要休息喔', reply: '呵呵，慢慢來就好，等投票結束後我們再一起喝茶吃肉桂捲吧。' },
      { id: 'el-plaza', label: '去廣場聽聽大家說吧', reply: '好呀，不急不趕散步過去看看大家聊什麼。' }
    ])
  }),
  'bear-03': Object.freeze({
    general: Object.freeze([
      { id: 'light', label: '今天光線像水彩一樣', reply: '對呀對呀！柔和的日光把屋頂跟小花都照得粉粉暖暖的，真想畫進筆記裡呢！' },
      { id: 'flowers', label: '步道旁的小花好美', reply: '那些淡粉色的小花是我每天早起都會去看的心頭寶喔，它們也在對你微笑呢～' },
      { id: 'dream', label: '未來的美美醫生加油！', reply: '嘻嘻，謝謝你！我一定會像溫柔的植物和日光一樣，好好守護大家健康的！' }
    ]),
    rain: Object.freeze([
      { id: 'rain-petals', label: '雨滴在花瓣上閃閃的', reply: '沒錯！沾著水珠的葉片透亮得像水彩畫一樣，連雨季都有淡淡的浪漫呢。' },
      { id: 'rain-cozy', label: '待在花葉木屋很暖吧', reply: '嗯嗯，玻璃窗外的霧氣配上一壺洋甘菊花茶，整個心都暖呼呼的呢。' },
      { id: 'rain-rainbow', label: '雨後說不定有夕陽', reply: '哇，如果放晴時染上蜜桃金色的夕陽，我一定要寫進今天的醫學院預備日記裡！' }
    ]),
    night: Object.freeze([
      { id: 'night-glow', label: '夜裡的燈光好浪漫', reply: '暖黃色的燈光映在花叢旁邊，像替夜晚的小熊島別上一朵會發光的小花呢。' },
      { id: 'night-maple', label: '今晚的風好輕柔', reply: '今年的楓葉緩緩的飄落……連星光都變得好柔和，祝你今晚有個甜甜的好夢喔！' },
      { id: 'night-tea', label: '睡前喝杯花茶最舒服', reply: '說得太對了！洋甘菊的香氣會讓人安穩地睡到陽光灑進窗邊呢。' }
    ]),
    election: Object.freeze([
      { id: 'el-garden', label: '想把島上裝點得更美', reply: '我也是！要是到處都開滿溫柔的花朵跟小燈串，每天散步一定都像走進繪本裡呢！' },
      { id: 'el-cheer', label: '大家都會為你加油的', reply: '謝謝你的鼓勵～不論大家投給誰，能一起討論小熊島的未來就覺得好幸福呀！' },
      { id: 'el-sunset', label: '待會一起看夕陽吧', reply: '好呀，黃昏的蜜桃金色海灣最能讓人放鬆心情了呢！' }
    ])
  }),
  'bear-04': Object.freeze({
    general: Object.freeze([
      { id: 'sea', label: '一起吹吹海風吧', reply: '……嗯。聽得見海聲，很安靜。' },
      { id: 'book', label: '最近在看什麼故事？', reply: '……一本關於海角燈塔的舊書。書中的故事還是要靠自己的努力去實踐……很好看。' },
      { id: 'coffee', label: '咖啡廳窗邊好舒服', reply: '……嗯，我聽見了。靠窗的位子，看得到海。' }
    ]),
    rain: Object.freeze([
      { id: 'rain-quiet', label: '雨聲讓人很平靜', reply: '……嗯。雨滴敲在窗上，很安心。' },
      { id: 'rain-coffee', label: '這天氣適合喝熱咖啡', reply: '……說得對。手心暖暖的，可以靜靜翻書。' },
      { id: 'rain-hearth', label: '壁爐的光好溫暖', reply: '……嗯。想歇一下的話，隨時可以進來坐。' }
    ]),
    night: Object.freeze([
      { id: 'night-quiet', label: '晚上的島嶼好安靜', reply: '……嗯。只有浪聲和遠處燈塔的光……很舒服。' },
      { id: 'night-goodnight', label: '今晚早點休息喔', reply: '……謝謝。你也是，晚安。' },
      { id: 'night-stars', label: '一起看看海上的星星', reply: '……嗯。安靜看著星空，心裡很亮。' }
    ]),
    election: Object.freeze([
      { id: 'el-calm', label: '平靜生活最難能可貴', reply: '……嗯，我聽見了。希望大家都能照自己喜歡的步調生活。' },
      { id: 'el-support', label: '你的想法很溫柔呢', reply: '……謝謝。只要能靜靜幫上忙，我就會全力以赴。' },
      { id: 'el-read', label: '圖書館政見聽起來很棒', reply: '……嗯。有更多安靜讀書的角落，很好。' }
    ])
  }),
  'bear-05': Object.freeze({
    general: Object.freeze([
      { id: 'adventure', label: '今天要去哪裡探險？', reply: '哇！！我想去貝殼沙灘和燈塔那邊看看，你走前面還是我當先鋒？我也可以！' },
      { id: 'run', label: '操場跑兩圈超有精神！', reply: '對吧對吧！雖然我個子只有大家三分之二，衝刺起來可是超級有勁的喔！' },
      { id: 'fountain', label: '噴泉水花好壯觀！', reply: '哇！從我仰望的視角看過去，水柱簡直像超級銀色大樹一樣閃閃發亮！' }
    ]),
    rain: Object.freeze([
      { id: 'rain-puddle', label: '小心別踩濕毛毛喔', reply: '知道啦！我有繞開大水窪，只在屋簷下看雨滴跳水比賽，超級有趣！' },
      { id: 'rain-indoor', label: '進店裡躲雨吃點心吧', reply: '哇！這個提議超級棒！肉桂捲跟彈珠汽水我都可以！' },
      { id: 'rain-tomorrow', label: '明天放晴再衝刺！', reply: '沒問題！我先把力氣存滿，明天太陽一出來就超級出發！' }
    ]),
    night: Object.freeze([
      { id: 'night-lantern', label: '夜晚的燈塔超級亮！', reply: '哇！！燈塔的光束掃過海面的樣子超級像大冒險電影！' },
      { id: 'night-sleep', label: '玩累了記得早點睡喔', reply: '嘿嘿，回海風木屋拉上棉被聽浪聲，一定超級快就夢到新冒險！' },
      { id: 'night-stars', label: '星星像撒在天上的糖果', reply: '哇！這樣說起來超級像的！明天我也要早早起來探險！' }
    ]),
    election: Object.freeze([
      { id: 'el-park', label: '操場變得更熱鬧就好啦', reply: '哇！！如果操場跟廣場都有超級多好玩的活動，我每天都可以衝第一名！' },
      { id: 'el-cheer', label: '小隊長今天也要加油！', reply: '收到！不管誰當島長，我都一樣超級努力幫忙跑腿探險！' },
      { id: 'el-vote', label: '大家一起把島變更好', reply: '沒錯！小熊島超級棒，我也可以盡一份力！' }
    ])
  })
});

export function pickPlayerDialogueChoices(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const bearPool = PLAYER_DIALOGUE_CHOICES[bearId];
  if (!bearPool) return null;

  const ongoingDay = Number.isInteger(state?.ongoingElectionDay) ? state.ongoingElectionDay : 0;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const weather = ['sunny', 'cloudy', 'rain'].includes(state?.weather) ? state.weather : 'sunny';

  let topic = 'general';
  if (ongoingDay >= 1) topic = 'election';
  else if (weather === 'rain') topic = 'rain';
  else if (minutes >= 1080 || minutes < 330) topic = 'night';

  const list = bearPool[topic] ?? bearPool.general;
  if (!Array.isArray(list) || list.length < 2) return null;
  return {
    bearId,
    topic,
    choices: list.slice(0, 3).map(c => ({ id: c.id, label: c.label, reply: c.reply }))
  };
}

function normalizeHarborVisitor(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const species = typeof raw.species === 'string' ? raw.species.trim() : 'otter';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const personality = typeof raw.personality === 'string' ? raw.personality.trim() : '';
  const giftTreatId = typeof raw.giftTreatId === 'string' ? raw.giftTreatId.trim() : '';
  if (!id || !name || !giftTreatId) return null;
  const dialogues = Array.isArray(raw.dialogues)
    ? raw.dialogues.filter(line => typeof line === 'string' && line.trim()).map(line => line.trim()).slice(0, 3)
    : [];
  if (dialogues.length === 0) return null;
  const afterGiftLine = typeof raw.afterGiftLine === 'string' && raw.afterGiftLine.trim()
    ? raw.afterGiftLine.trim()
    : '今天的風很舒服，傍晚我就會啟程離開了喔。';
  const rawColors = raw.colors && typeof raw.colors === 'object' ? raw.colors : {};
  const colors = {
    fur: typeof rawColors.fur === 'string' ? rawColors.fur : '#8c6d56',
    belly: typeof rawColors.belly === 'string' ? rawColors.belly : '#dfd1be',
    scarf: typeof rawColors.scarf === 'string' ? rawColors.scarf : '#68a39e',
    boat: typeof rawColors.boat === 'string' ? rawColors.boat : '#c99a6b',
    sail: typeof rawColors.sail === 'string' ? rawColors.sail : '#f6efe2'
  };
  const bearComments = {};
  if (raw.bearComments && typeof raw.bearComments === 'object') {
    for (const [bearId, text] of Object.entries(raw.bearComments)) {
      if (VALID_BEAR_IDS.has(bearId) && typeof text === 'string' && text.trim()) {
        bearComments[bearId] = text.trim();
      }
    }
  }
  return { id, name, species, title, personality, giftTreatId, colors, dialogues, afterGiftLine, bearComments };
}

export function setHarborVisitors(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    harborVisitorsCache = { version: 1, visitIntervalDays: 3, visitOffset: 1, point: [466, 458], boatPoint: [474, 498], visitors: [] };
    return harborVisitorsCache;
  }
  const visitIntervalDays = Number.isInteger(data.visitIntervalDays) && data.visitIntervalDays >= 2 ? data.visitIntervalDays : 3;
  const visitOffset = Number.isInteger(data.visitOffset) && data.visitOffset >= 0 && data.visitOffset < visitIntervalDays ? data.visitOffset : 1;
  const point = Array.isArray(data.point) && data.point.length === 2 && data.point.every(Number.isFinite)
    ? [data.point[0], data.point[1]]
    : [466, 458];
  const boatPoint = Array.isArray(data.boatPoint) && data.boatPoint.length === 2 && data.boatPoint.every(Number.isFinite)
    ? [data.boatPoint[0], data.boatPoint[1]]
    : [474, 498];
  const visitors = Array.isArray(data.visitors)
    ? data.visitors.map(normalizeHarborVisitor).filter(Boolean)
    : [];
  harborVisitorsCache = { version: 1, visitIntervalDays, visitOffset, point, boatPoint, visitors };
  return harborVisitorsCache;
}

export function getHarborVisitors() {
  return harborVisitorsCache ?? { version: 1, visitIntervalDays: 3, visitOffset: 1, point: [466, 458], boatPoint: [474, 498], visitors: [] };
}

export function harborVisitorForDay(day = 1, config = null) {
  const cfg = config ? setHarborVisitorsConfigReadOnly(config) : getHarborVisitors();
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  if (!cfg || !Array.isArray(cfg.visitors) || cfg.visitors.length === 0) return null;
  const interval = cfg.visitIntervalDays || 3;
  const offset = cfg.visitOffset ?? 1;
  if ((safeDay - 1) % interval !== offset) return null;
  const visitIndex = Math.floor((safeDay - 1 - offset) / interval);
  const visitor = cfg.visitors[visitIndex % cfg.visitors.length];
  if (!visitor) return null;
  return {
    ...visitor,
    day: safeDay,
    visitNumber: visitIndex + 1,
    point: [...cfg.point],
    boatPoint: [...cfg.boatPoint]
  };
}

function setHarborVisitorsConfigReadOnly(data) {
  if (!data || typeof data !== 'object') return getHarborVisitors();
  const visitIntervalDays = Number.isInteger(data.visitIntervalDays) && data.visitIntervalDays >= 2 ? data.visitIntervalDays : 3;
  const visitOffset = Number.isInteger(data.visitOffset) && data.visitOffset >= 0 && data.visitOffset < visitIntervalDays ? data.visitOffset : 1;
  const point = Array.isArray(data.point) && data.point.length === 2 && data.point.every(Number.isFinite) ? data.point : [466, 458];
  const boatPoint = Array.isArray(data.boatPoint) && data.boatPoint.length === 2 && data.boatPoint.every(Number.isFinite) ? data.boatPoint : [474, 498];
  const visitors = Array.isArray(data.visitors) ? data.visitors.map(normalizeHarborVisitor).filter(Boolean) : [];
  return { version: 1, visitIntervalDays, visitOffset, point, boatPoint, visitors };
}

export function harborVisitorDialogue(visitor, giftedToday = false) {
  if (!visitor) return [];
  if (giftedToday) return [visitor.afterGiftLine];
  return Array.isArray(visitor.dialogues) ? visitor.dialogues.slice(0, 3) : [];
}

export function shouldIncludeHarborVisitorLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return false;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const visitor = harborVisitorForDay(day);
  if (!visitor || !visitor.bearComments?.[bearId]) return false;
  if (options?.includeHarborVisitor === true) return true;
  if (options?.includeHarborVisitor === false) return false;
  const minutes = Number.isFinite(state?.minutes) ? Math.floor(state.minutes / 45) : 0;
  const bearNum = Number(bearId.split('-')[1]) || 1;
  return (day * 7 + bearNum * 3 + minutes) % 3 === 0;
}

export function pickHarborVisitorResidentLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return '';
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const visitor = harborVisitorForDay(day);
  if (!visitor) return '';
  return visitor.bearComments?.[bearId] ?? '';
}

const VALID_SURPRISE_WEATHERS = new Set(['sunny', 'cloudy', 'rain']);
const VALID_SURPRISE_WINDOWS = new Set(['any', 'daytime', 'night']);
export const MAX_SURPRISES_SEEN = 12;

function normalizeDailySurprise(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const scene = typeof raw.scene === 'string' ? raw.scene.trim() : '';
  if (!id || !title || !scene) return null;
  if (!Array.isArray(raw.point) || raw.point.length !== 2 || !raw.point.every(Number.isFinite)) return null;
  const allowedWeathers = Array.isArray(raw.allowedWeathers)
    ? raw.allowedWeathers.filter(w => VALID_SURPRISE_WEATHERS.has(w))
    : ['sunny', 'cloudy', 'rain'];
  if (allowedWeathers.length === 0) return null;
  const timeWindow = VALID_SURPRISE_WINDOWS.has(raw.timeWindow) ? raw.timeWindow : 'any';
  const storyLines = Array.isArray(raw.storyLines)
    ? raw.storyLines.filter(l => typeof l === 'string' && l.trim()).map(l => l.trim())
    : [];
  const afterLines = Array.isArray(raw.afterLines)
    ? raw.afterLines.filter(l => typeof l === 'string' && l.trim()).map(l => l.trim())
    : [];
  const wishChoices = Array.isArray(raw.wishChoices)
    ? raw.wishChoices
      .filter(c => c && typeof c.id === 'string' && typeof c.label === 'string' && typeof c.reply === 'string')
      .map(c => ({ id: c.id.trim(), label: c.label.trim(), reply: c.reply.trim() }))
    : [];
  const bearComments = {};
  if (raw.bearComments && typeof raw.bearComments === 'object' && !Array.isArray(raw.bearComments)) {
    for (const [bearId, text] of Object.entries(raw.bearComments)) {
      if (VALID_BEAR_IDS.has(bearId) && typeof text === 'string' && text.trim()) {
        bearComments[bearId] = text.trim();
      }
    }
  }
  const visualPoint = Array.isArray(raw.visualPoint) && raw.visualPoint.length === 2 && raw.visualPoint.every(Number.isFinite)
    ? [raw.visualPoint[0], raw.visualPoint[1]]
    : null;
  return {
    id,
    title,
    icon: typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim() : '✨',
    area: typeof raw.area === 'string' && raw.area.trim() ? raw.area.trim() : '小熊島',
    scene,
    point: [raw.point[0], raw.point[1]],
    visualPoint,
    allowedWeathers,
    timeWindow,
    effectKind: typeof raw.effectKind === 'string' && raw.effectKind.trim() ? raw.effectKind.trim() : id,
    actionLabel: typeof raw.actionLabel === 'string' && raw.actionLabel.trim() ? raw.actionLabel.trim() : '查看' + title,
    hint: typeof raw.hint === 'string' && raw.hint.trim() ? raw.hint.trim() : '',
    storyLines: storyLines.length ? storyLines : ['今天的小熊島悄悄藏了一件溫柔的小驚喜。'],
    afterLines: afterLines.length ? afterLines : ['今天的美好小回憶已經收進手札裡了。'],
    notebookNote: typeof raw.notebookNote === 'string' && raw.notebookNote.trim() ? raw.notebookNote.trim() : title,
    wishChoices,
    bearComments
  };
}

export function setDailySurprises(data) {
  const list = Array.isArray(data?.surprises) ? data.surprises : (Array.isArray(data) ? data : []);
  dailySurprisesCache = list.map(normalizeDailySurprise).filter(Boolean);
  return dailySurprisesCache;
}

export function getDailySurprises() {
  return dailySurprisesCache ?? [];
}

export function isSurpriseTimeActive(surprise, minutes = 495) {
  if (!surprise) return false;
  const norm = normalizeScheduleMinutes(minutes);
  if (surprise.timeWindow === 'night') return norm >= 1160 || norm < 330;
  if (surprise.timeWindow === 'daytime') return norm >= 330 && norm < 1080;
  return true;
}

export function sanitizeDailySurprise(raw, fallbackDay = 1) {
  const safeDay = Number.isInteger(fallbackDay) && fallbackDay >= 1 ? fallbackDay : 1;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { day: 0, id: null, seen: false, wishLabel: '' };
  }
  const day = Number.isInteger(raw.day) && raw.day >= 0 && raw.day <= safeDay + 3650 ? raw.day : 0;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 48) : null;
  const seen = Boolean(raw.seen) && day > 0 && Boolean(id);
  const wishLabel = typeof raw.wishLabel === 'string' ? raw.wishLabel.trim().slice(0, 40) : '';
  return {
    day: id && day > 0 ? day : 0,
    id: day > 0 ? id : null,
    seen,
    wishLabel
  };
}

export function sanitizeSurprisesSeen(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = [];
  for (const id of raw) {
    if (typeof id !== 'string') continue;
    const clean = id.trim().slice(0, 48);
    if (!clean || seen.includes(clean)) continue;
    seen.push(clean);
    if (seen.length >= MAX_SURPRISES_SEEN) break;
  }
  return seen;
}

export function dailySurpriseForDay(day = 1, state = null, config = null) {
  const poolAll = Array.isArray(config?.surprises)
    ? config.surprises.map(normalizeDailySurprise).filter(Boolean)
    : getDailySurprises();
  if (!poolAll.length) return null;
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const weather = VALID_SURPRISE_WEATHERS.has(state?.weather) ? state.weather : 'sunny';
  const previousWeather = VALID_SURPRISE_WEATHERS.has(state?.previousWeather) ? state.previousWeather : null;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;

  // 若今天已經觸發並鎖定當日主驚喜，當天不再換第二個，確保「每天最多一個主驚喜」
  let chosen = null;
  const saved = state?.dailySurprise;
  if (saved && saved.day === safeDay && typeof saved.id === 'string') {
    chosen = poolAll.find(item => item.id === saved.id) ?? null;
  }
  if (!chosen) {
    const eligible = poolAll.filter(item => item.allowedWeathers.includes(weather));
    const usablePool = eligible.length ? eligible : poolAll;
    if (weather === 'sunny' && previousWeather === 'rain') {
      chosen = usablePool.find(item => item.id === 'plaza-rainbow') ?? usablePool[(safeDay - 1) % usablePool.length];
    } else {
      chosen = usablePool[(safeDay - 1) % usablePool.length];
    }
  }
  if (!chosen) return null;
  const resolved = Boolean(saved && saved.day === safeDay && saved.id === chosen.id && saved.seen);
  return {
    ...chosen,
    day: safeDay,
    weather,
    activeNow: isSurpriseTimeActive(chosen, minutes),
    resolved,
    wishLabel: resolved && typeof saved?.wishLabel === 'string' ? saved.wishLabel : ''
  };
}

export function recordDailySurprise(state, surprise, wishChoice = null) {
  if (!state || !surprise) return { isNewToday: false, isFirstCollection: false };
  const safeDay = Number.isInteger(surprise.day) && surprise.day >= 1 ? surprise.day : (state.day ?? 1);
  const prevSaved = sanitizeDailySurprise(state.dailySurprise, safeDay);
  const isNewToday = !(prevSaved.day === safeDay && prevSaved.seen);
  const wishLabel = typeof wishChoice?.label === 'string' ? wishChoice.label.trim().slice(0, 40) : prevSaved.wishLabel;
  state.dailySurprise = {
    day: safeDay,
    id: surprise.id,
    seen: true,
    wishLabel
  };
  const prevSeen = sanitizeSurprisesSeen(state.surprisesSeen);
  const isFirstCollection = !prevSeen.includes(surprise.id);
  if (isFirstCollection) {
    state.surprisesSeen = [...prevSeen, surprise.id].slice(0, MAX_SURPRISES_SEEN);
  } else {
    state.surprisesSeen = prevSeen;
  }
  return { isNewToday, isFirstCollection };
}

export function shouldIncludeDailySurpriseLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return false;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const surprise = dailySurpriseForDay(day, state);
  if (!surprise || !surprise.bearComments?.[bearId]) return false;
  if (options?.includeDailySurprise === true) return true;
  if (options?.includeDailySurprise === false) return false;
  const minutes = Number.isFinite(state?.minutes) ? Math.floor(state.minutes / 60) : 0;
  const bearNum = Number(bearId.split('-')[1]) || 1;
  return (day * 11 + bearNum * 5 + minutes) % 4 === 0;
}

export function pickDailySurpriseResidentLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return '';
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const surprise = dailySurpriseForDay(day, state);
  if (!surprise) return '';
  return surprise.bearComments?.[bearId] ?? '';
}

export const DAILY_SURPRISE_DEFAULT_TOTAL = 5;

export const HALL_GALLERY_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze({
    empty: '市政廳一樓多了一面收藏展示牆喔，等以後遇見喜歡的小物或海魚，都可以去那裡看看。',
    progress: '市政廳收藏展示牆上已經亮起好幾個回憶小框了，路過一樓大廳時看了會覺得好安心！'
  }),
  'bear-02': Object.freeze({
    empty: '一樓大廳左邊牆面掛了空白展示架，不用急著填滿，以後慢慢散步遇到什麼就多一格記憶。',
    progress: '看著市政廳展示牆慢慢收集了你的島上足跡，就像在讀一本不催時間的圖畫筆記呢。'
  }),
  'bear-03': Object.freeze({
    empty: '市政廳牆面留了一塊柔和的淡紙色展示牆角，以後多放上彩色的小貝殼或海魚一定像水彩畫廊！',
    progress: '一樓展示牆上那些閃著暖暖微光的小格子顏色搭配得好治癒，每次經過都想多看幾眼。'
  }),
  'bear-04': Object.freeze({
    empty: '……一樓大廳牆上有新的木頭展示牆。不用為了填滿特地奔波，散步經過再看就好。',
    progress: '……展示牆上那些安靜亮起來的小收藏格，看得出你在這座島上走過不少地方。'
  }),
  'bear-05': Object.freeze({
    empty: '哇！！市政廳一樓多了一個超級酷的收藏展示角！以後我也要去看看上面多了什麼發現！',
    progress: '展示牆上面的小格子亮起來超級神氣的！！每多一件小收藏，整個大廳就好像變得更溫暖了！'
  })
});

export function buildHallCollectionShowcase(state = {}, options = {}) {
  const safeState = (state && typeof state === 'object' && !Array.isArray(state)) ? state : {};
  const loadedSurprises = getDailySurprises();
  const surpriseTotal = Number.isInteger(options?.surpriseTotal) && options.surpriseTotal >= 1
    ? options.surpriseTotal
    : (loadedSurprises.length >= 1 ? loadedSurprises.length : DAILY_SURPRISE_DEFAULT_TOTAL);

  const treasuresCount = countCollectedTreasures(safeState.treasures);
  const treasuresTotal = TREASURES.length;
  const treasureIcons = TREASURES
    .filter(t => Array.isArray(safeState.treasures) && safeState.treasures.includes(t.id))
    .map(t => ({ id: t.id, icon: t.icon, name: t.name, image: t.image }));

  const fishCount = countCaughtFish(safeState.fishCaught);
  const fishTotal = FISH_CATALOG.length;
  const fishIcons = FISH_CATALOG
    .filter(f => Array.isArray(safeState.fishCaught) && safeState.fishCaught.includes(f.id))
    .map(f => ({ id: f.id, icon: f.icon, name: f.name, image: f.image }));

  const validSurpriseIds = loadedSurprises.length ? new Set(loadedSurprises.map(s => s.id)) : null;
  const cleanSurprises = sanitizeSurprisesSeen(safeState.surprisesSeen)
    .filter(id => !validSurpriseIds || validSurpriseIds.has(id));
  const surpriseCount = cleanSurprises.length;
  const surpriseIcons = loadedSurprises.length
    ? loadedSurprises.filter(s => cleanSurprises.includes(s.id)).map(s => ({ id: s.id, icon: s.icon, name: s.title }))
    : cleanSurprises.map(id => ({ icon: '✨', name: id }));

  const postcards = sanitizePostcards(safeState.postcards, safeState.day ?? 1);
  const postcardSent = postcards.totalSent;
  const albumCount = Number.isInteger(options?.albumCount) && options.albumCount >= 0 ? options.albumCount : 0;

  const wishSummary = getDailyWishJournalSummary(safeState);
  const wishCount = wishSummary.totalCompleted;

  const entries = [
    {
      id: 'treasures',
      title: '寶物圖鑑',
      icon: '🐚',
      collected: treasuresCount,
      total: treasuresTotal,
      complete: treasuresCount >= treasuresTotal,
      progressLabel: `${treasuresCount} / ${treasuresTotal}`,
      note: treasuresCount === 0
        ? '草地屋角等你慢慢遇見'
        : (treasuresCount >= treasuresTotal
          ? '小物全數收齊！'
          : `已收 ${treasuresCount} 件 · 慢慢遇見其餘`),
      detailNote: treasuresCount === 0
        ? '島上的小貝殼與小物件還在草地和屋角裡等你慢慢遇見，每天睡醒會更新。'
        : (treasuresCount >= treasuresTotal
          ? '所有島上小物都收齊進回憶了，隨時可以回來欣賞！'
          : `已經收藏 ${treasuresCount} 件小物，剩下的還在島上等你慢慢遇見。`),
      items: treasureIcons
    },
    {
      id: 'fishes',
      title: '魚類圖鑑',
      icon: '🐟',
      collected: fishCount,
      total: fishTotal,
      complete: fishCount >= fishTotal,
      progressLabel: `${fishCount} / ${fishTotal}`,
      note: fishCount === 0
        ? '南岸碼頭與海灣等你拋竿'
        : (fishCount >= fishTotal
          ? '海域小魚全數集滿！'
          : `已遇見 ${fishCount} 種海魚`),
      detailNote: fishCount === 0
        ? '南邊港口與沙灘的海水裡還有好幾種海魚在悠閒游水，走上南岸碼頭即可拋竿。'
        : (fishCount >= fishTotal
          ? '每一種小熊島近海的小魚都在圖鑑裡留下身影囉！'
          : `已經遇見 ${fishCount} 種海魚，海裡還有夥伴等你慢慢遇見。`),
      items: fishIcons
    },
    {
      id: 'surprises',
      title: '每日小驚喜',
      icon: '🌠',
      collected: surpriseCount,
      total: surpriseTotal,
      complete: surpriseCount >= surpriseTotal,
      progressLabel: `${surpriseCount} / ${surpriseTotal}`,
      note: surpriseCount === 0
        ? '晴雨日夜的島嶼驚喜'
        : (surpriseCount >= surpriseTotal
          ? '5 種晴雨驚喜全遇見！'
          : `已遇見 ${surpriseCount} 種驚喜`),
      detailNote: surpriseCount === 0
        ? '晴夜流星、海灘瓶中信、彩虹與蝴蝶，正在不同天氣等你慢慢遇見。'
        : (surpriseCount >= surpriseTotal
          ? '五種晴雨日夜小驚喜都見過了，依然歡迎再回味這份溫柔！'
          : `已經見過 ${surpriseCount} 種稀有小驚喜，其餘的還在小島時光裡等你遇見。`),
      items: surpriseIcons
    },
    {
      id: 'postcards',
      title: '明信片與相簿',
      icon: '📮',
      collected: postcardSent,
      total: null,
      complete: postcardSent > 0 || albumCount > 0,
      progressLabel: albumCount > 0 ? `寄出 ${postcardSent} 封 · 相簿 ${albumCount} 張` : `寄出 ${postcardSent} 封`,
      note: (postcardSent === 0 && albumCount === 0)
        ? '寄信或按 P 拍照留念'
        : '花香與海風的問候風景',
      detailNote: (postcardSent === 0 && albumCount === 0)
        ? '去各個場景寄張明信片給小熊，或按下 P 拍一張明信片留念吧，不趕時間的。'
        : '每一封漂著花香與海風的問候，都替小熊島留下一頁溫馨風景。',
      items: postcardSent > 0 ? [{ icon: '✉️', name: `寄出 ${postcardSent} 封` }] : []
    },
    {
      id: 'wishes',
      title: '今日心願完成',
      icon: '✿',
      collected: wishCount,
      total: null,
      complete: wishCount > 0,
      progressLabel: `${wishCount} 次`,
      note: wishCount === 0
        ? '每日 3 項散步小參考'
        : `累計 ${wishCount} 次日常記憶`,
      detailNote: wishCount === 0
        ? '每天的三件小小心願只是散步參考，沒做完也完全沒有關係。'
        : `已經完成 ${wishCount} 次小熊島日常心願，每一步都是暖呼呼的記憶。`,
      items: wishCount > 0 ? [{ icon: '✿', name: `完成 ${wishCount} 次` }] : []
    }
  ];

  const totalCollectedScore = treasuresCount + fishCount + surpriseCount + postcardSent + wishCount;
  const completedCatalogs = entries.filter(e => e.total !== null && e.complete).length;
  let headline = '慢慢累積的島嶼相遇紀錄';
  if (totalCollectedScore === 0) {
    headline = '暖木框留白，散步慢慢填進記憶';
  } else if (completedCatalogs === 3) {
    headline = '三大圖鑑已全數暖心收錄！';
  }

  return {
    entries,
    totalCollectedScore,
    completedCatalogs,
    headline
  };
}

export function shouldIncludeHallGalleryLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return false;
  if (options?.includeHallGallery === true) return true;
  if (options?.includeHallGallery === false) return false;
  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = Number.isFinite(state?.minutes) ? Math.floor(state.minutes / 60) : 0;
  const bearNum = Number(bearId.split('-')[1]) || 1;
  const roomBonus = options?.room === 'hall' ? 2 : 0;
  return (day * 13 + bearNum * 7 + minutes + roomBonus) % 5 === 0;
}

export function pickHallGalleryLine(bearId, state = {}, options = {}) {
  if (!VALID_BEAR_IDS.has(bearId)) return '';
  const pool = HALL_GALLERY_DIALOGUES[bearId];
  if (!pool) return '';
  const showcase = buildHallCollectionShowcase(state, options);
  return showcase.totalCollectedScore > 0 ? pool.progress : pool.empty;
}

export const HABIT_THRESHOLDS = Object.freeze({
  places: 5,
  outfitWardrobe: 2,
  outfitDay: 3,
  fish: 3,
  treasures: 4,
  wishes: 3,
  marathon: 2,
  postcards: 3
});

const HABIT_PLACE_NAMES = Object.freeze({
  hall: '市政廳',
  plaza: '中央廣場',
  lighthouse: '海角燈塔',
  bakery: '晨光麵包店',
  grocer: '潮風雜貨店',
  cafe: '海濱咖啡廳',
  'clothing-shop': '暖陽服裝店',
  harbor: '港口與碼頭',
  beach: '貝殼沙灘',
  park: '環島運動公園',
  forest: '林間散步道',
  home: '小熊住宅',
  'home-2': '海風木屋',
  'home-3': '花葉木屋',
  'home-4': '書香木屋',
  'home-5': '拼布木屋'
});

export const PLAYER_HABIT_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze({
    places: '我最近常注意到你往{place}那邊走呢……每次都像發現什麼小秘密一樣，好我會在思考看看那邊是不是特別合你胃口！',
    outfit: '仔細一看，這陣子滿常看到你戴著「{item}」在島上走動呢……低調又滿適合你的。',
    activity: '我有悄悄發現你最近特別喜歡{activity}喔……看你那麼專注，整座島的步調都跟著安穩下來了呢。'
  }),
  'bear-02': Object.freeze({
    places: '呵呵，看你常去{place}晃晃我就放心了……喜歡的地方多待幾回，慢慢來就好。',
    outfit: '這陣子常看見你搭配「{item}」呢，看起來暖呼呼又舒服，果然還是順心的打扮最耐看呀。',
    activity: '繞遠路是最快的捷徑！你一直穩穩地在島上{activity}，這種不急不趕的樣子真好呀。'
  }),
  'bear-03': Object.freeze({
    places: '每次路過{place}那帶的光影時，總覺得常在那裡看見你的身影呢……那裡的色調跟你的步調好搭呀！',
    outfit: '你這幾天常穿的「{item}」在陽光下顏色好柔和呢，像水彩畫裡固定的溫暖筆觸一樣！',
    activity: '看著你常在島上{activity}，就像把每一天的微光和顏色慢慢收進繪本裡一樣浪漫呢！'
  }),
  'bear-04': Object.freeze({
    places: '……嗯，我聽見了。你常去{place}那邊走動……熟門熟路的感覺，很好。',
    outfit: '……這陣子常看你戴著「{item}」。很襯你……不用刻意換。',
    activity: '……你一直在默默{activity}呢。照自己的步調慢慢累積……就很好。'
  }),
  'bear-05': Object.freeze({
    places: '哇！我發現你超級常去{place}那邊逛耶！那裡是不是藏了什麼好玩的，下次我也可以一起去嗎！',
    outfit: '哇！你這幾天一直戴著「{item}」出門，根本已經變成你的超級招牌裝備了耶！',
    activity: '哇！看你最近超級喜歡在島上{activity}！每次看你那麼有精神，我也超級想跟著一起出發！'
  })
});

/**
 * Purely derive player habit signals from existing save fields using conservative thresholds.
 * Never invents habits on empty/new-game saves or malformed data.
 */
export function derivePlayerHabits(state = {}, options = {}) {
  const safeState = (state && typeof state === 'object' && !Array.isArray(state)) ? state : {};
  const rawDay = options && Object.hasOwn(options, 'day') ? options.day : safeState.day;
  const safeDay = Number.isInteger(rawDay) && rawDay >= 1 ? rawDay : 1;

  const discovered = Array.isArray(safeState.discovered)
    ? [...new Set(safeState.discovered.filter(id => typeof id === 'string' && Object.hasOwn(HABIT_PLACE_NAMES, id)))]
    : [];
  const wardrobe = sanitizeWardrobe(safeState.wardrobe);
  const cleanOutfit = sanitizeOutfit(safeState.outfit);
  const wornItems = ['hat', 'scarf']
    .map(cat => clothingItemById(cleanOutfit[cat]))
    .filter(Boolean);

  const fishCount = countCaughtFish(safeState.fishCaught);
  const treasureCount = countCollectedTreasures(safeState.treasures);
  const wishCount = getDailyWishJournalSummary(safeState).totalCompleted;
  const rawMarathon = Number.isInteger(safeState.marathonCount) && safeState.marathonCount >= 0 ? safeState.marathonCount : 0;
  const marathonRunsCount = Array.isArray(safeState.marathonRuns) ? safeState.marathonRuns.length : 0;
  const marathonCount = Math.max(rawMarathon, marathonRunsCount);
  const postcardCount = sanitizePostcards(safeState.postcards, safeDay).totalSent;

  const signals = [];

  if (discovered.length >= HABIT_THRESHOLDS.places) {
    const roomOpt = typeof options?.room === 'string' && Object.hasOwn(HABIT_PLACE_NAMES, options.room)
      ? options.room
      : null;
    const placeId = roomOpt && discovered.includes(roomOpt)
      ? roomOpt
      : discovered[safeDay % discovered.length];
    signals.push({
      category: 'places',
      placeId,
      placeName: HABIT_PLACE_NAMES[placeId],
      discoveredCount: discovered.length
    });
  }

  if (wornItems.length >= 1 && (wardrobe.length >= HABIT_THRESHOLDS.outfitWardrobe || safeDay >= HABIT_THRESHOLDS.outfitDay)) {
    const chosenItem = wornItems[safeDay % wornItems.length];
    signals.push({
      category: 'outfit',
      itemId: chosenItem.id,
      itemName: chosenItem.name,
      wardrobeCount: wardrobe.length
    });
  }

  const activeActivities = [];
  if (fishCount >= HABIT_THRESHOLDS.fish) activeActivities.push({ kind: 'fishing', label: '海邊釣魚', count: fishCount });
  if (treasureCount >= HABIT_THRESHOLDS.treasures) activeActivities.push({ kind: 'treasures', label: '收集島上小物', count: treasureCount });
  if (wishCount >= HABIT_THRESHOLDS.wishes) activeActivities.push({ kind: 'wishes', label: '完成每日小小心願', count: wishCount });
  if (marathonCount >= HABIT_THRESHOLDS.marathon) activeActivities.push({ kind: 'marathon', label: '沿著環島步道散步', count: marathonCount });
  if (postcardCount >= HABIT_THRESHOLDS.postcards) activeActivities.push({ kind: 'postcards', label: '寄出風景明信片', count: postcardCount });

  if (activeActivities.length >= 1) {
    const chosenAct = activeActivities[safeDay % activeActivities.length];
    signals.push({
      category: 'activity',
      kind: chosenAct.kind,
      activityLabel: chosenAct.label,
      count: chosenAct.count
    });
  }

  return {
    day: safeDay,
    signals,
    counts: {
      discoveredCount: discovered.length,
      wardrobeCount: wardrobe.length,
      fishCount,
      treasureCount,
      wishCount,
      marathonCount,
      postcardCount
    }
  };
}

export function shouldIncludePlayerHabitLine(bearId, state = {}, options = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return false;
  const habits = derivePlayerHabits(state, options);
  if (!habits.signals.length) return false;
  if (options?.includePlayerHabit === false) return false;
  if (options?.includePlayerHabit === true) return true;
  const minutes = Number.isFinite(state?.minutes) ? state.minutes : 495;
  const bearNum = Number(bearId.split('-')[1]) || 1;
  return Math.abs(habits.day * 5 + bearNum * 3 + Math.floor(minutes / 180)) % 4 === 1;
}

export function pickPlayerHabitLine(residentOrId, state = {}, options = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const pool = PLAYER_HABIT_DIALOGUES[bearId];
  if (!pool) return null;

  const habits = derivePlayerHabits(state, options);
  if (!habits.signals.length) return null;

  const bearNum = Number(bearId.split('-')[1]) || 1;
  const chosenSignal = habits.signals[(habits.day + bearNum) % habits.signals.length];
  const template = pool[chosenSignal.category];
  if (typeof template !== 'string' || !template.trim()) return null;

  return template
    .replace(/\{place\}/g, chosenSignal.placeName ?? '島上角落')
    .replace(/\{item\}/g, chosenSignal.itemName ?? '小熊配件')
    .replace(/\{activity\}/g, chosenSignal.activityLabel ?? '在島上散步');
}

export const DEFAULT_PLAYER_STROLL_MAX_SECONDS = 45;

export const PLAYER_STROLL_LANDMARKS = Object.freeze({
  island: Object.freeze([
    Object.freeze({ id: 'plaza-fountain', name: '中央廣場噴泉', point: Object.freeze([431, 368]) }),
    Object.freeze({ id: 'harbor-pier', name: '南岸碼頭棧道', point: Object.freeze([435, 530]) }),
    Object.freeze({ id: 'shop-street', name: '海濱商店街路口', point: Object.freeze([680, 408]) }),
    Object.freeze({ id: 'southeast-coast', name: '東南海岸步道', point: Object.freeze([576, 415]) }),
    Object.freeze({ id: 'west-park-gate', name: '運動公園入口', point: Object.freeze([265, 455]) }),
    Object.freeze({ id: 'west-houses', name: '西側住宅花徑', point: Object.freeze([216, 328]) }),
    Object.freeze({ id: 'forest-trail', name: '森林林間步道', point: Object.freeze([243, 134]) }),
    Object.freeze({ id: 'lighthouse-overlook', name: '東北燈塔草坡', point: Object.freeze([790, 118]) })
  ]),
  park: Object.freeze([
    Object.freeze({ id: 'park-start', name: '紅土起跑線', point: Object.freeze([443, 210]) }),
    Object.freeze({ id: 'park-lawn', name: '操場中央草地', point: Object.freeze([443, 140]) }),
    Object.freeze({ id: 'park-east-bend', name: '東側跑道彎道', point: Object.freeze([774, 152]) })
  ]),
  beach: Object.freeze([
    Object.freeze({ id: 'beach-shore', name: '中央浪花海岸', point: Object.freeze([450, 175]) }),
    Object.freeze({ id: 'beach-shells', name: '貝殼散步區', point: Object.freeze([143, 189]) }),
    Object.freeze({ id: 'beach-east', name: '東側看海沙坡', point: Object.freeze([720, 175]) })
  ])
});

export const PLAYER_STROLL_DIALOGUES = Object.freeze({
  'bear-01': Object.freeze({
    accept: place => `好呀，我也正在想出去走走看看！去「${place}」剛好可以吹吹風，出發吧，我在路上也可以多看看風景！`,
    arrive: place => `到「${place}」囉！這樣悠閒並肩走過來好舒服，我有在思考待會兒再慢慢逛回去喔！`,
    end: place => `和你在附近繞這一圈很開心呢，我先回原本的節奏走走囉，待會兒見！`,
    decline: '好我會在思考看看！等你想散步的時候再叫我就可以了喔。'
  }),
  'bear-02': Object.freeze({
    accept: place => `去「${place}」慢慢走過去剛剛好，今天不用趕時間，我們就順著風慢慢逛過去吧。`,
    arrive: place => `慢慢走到「${place}」了呢，呼吸一下這裡的空氣，感覺腳步都跟著輕鬆起來了。`,
    end: place => `這段慢慢的散步剛剛好呢，我先去旁邊晃晃休息，不用客氣喔。`,
    decline: '沒關係呀，待著吹吹風也一樣舒服，想走的時候再慢慢約我就好。'
  }),
  'bear-03': Object.freeze({
    accept: place => `好呀！「${place}」現在的光線與風景色彩一定像水彩畫一樣溫柔，我們一起散步過去吧。`,
    arrive: place => `你看「${place}」這裡的光線與顏色！並肩這樣看出去，比平時一個人畫風景時更柔和了。`,
    end: place => `謝謝你陪我看了這一段暖色風景，我接著回原處散散步囉。`,
    decline: '好的呀，那我們先在這裡欣賞一下眼前柔柔的日光，下次再同行吧。'
  }),
  'bear-04': Object.freeze({
    accept: place => `……嗯，可以。「${place}」那邊很安靜，一起走過去看看吧。`,
    arrive: place => `……「${place}」到了。這樣安靜走一趟，很好。`,
    end: place => `……我先回原本的地方了。剛才的散步，謝謝。`,
    decline: '……嗯，好。不走也沒關係，你忙你的。'
  }),
  'bear-05': Object.freeze({
    accept: place => `哇！！去「${place}」嗎！？超級棒的提議！！我馬上當先鋒跟你並肩超級出發！`,
    arrive: place => `哇！！「${place}」抵達！！跟好朋友一起走過來果然感覺超級開心超級厲害的！`,
    end: place => `今天的結伴小探險超級好玩！！我先回去繞一繞囉，下次再超級揪我！`,
    decline: '好喔沒問題！！等你想來一趟超級散步的時候隨時喊我！'
  })
});

export function canInviteResidentStroll(bearId, state = {}, options = {}) {
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) {
    return { ok: false, reason: 'invalid-bear' };
  }
  const safeState = (state && typeof state === 'object' && !Array.isArray(state)) ? state : {};
  if (safeState.player === bearId) {
    return { ok: false, reason: 'is-player' };
  }
  const room = options?.room ?? safeState.room;
  if (!isOutdoorRoom(room)) {
    return { ok: false, reason: 'indoors' };
  }
  if (safeState.weather === 'rain') {
    return { ok: false, reason: 'rain' };
  }
  const minutes = normalizeScheduleMinutes(safeState.minutes ?? 495);
  if (minutes >= 1200 || minutes < 330) {
    return { ok: false, reason: 'night' };
  }
  if (bearId === currentMayorId(safeState) && isMayorOfficeHours(safeState)) {
    return { ok: false, reason: 'mayor-duty' };
  }
  if (options?.isSeated || options?.isSleeping || options?.isTransitioning) {
    return { ok: false, reason: 'busy' };
  }
  const active = options?.activePlayerStroll;
  if (active && active.bearId && active.bearId !== bearId) {
    return { ok: false, reason: 'already-strolling' };
  }
  return { ok: true, reason: null };
}

export function pickPlayerStrollLandmarks(roomId, playerPos = null, options = {}) {
  const list = PLAYER_STROLL_LANDMARKS[roomId];
  if (!Array.isArray(list) || list.length === 0) return [];
  const floorScale = Number.isFinite(options?.floorScale) && options.floorScale > 0 ? options.floorScale : 1;
  const maxChoices = Number.isInteger(options?.maxChoices) && options.maxChoices >= 1 ? options.maxChoices : 3;
  const px = Array.isArray(playerPos) ? playerPos[0] : playerPos?.x;
  const py = Array.isArray(playerPos) ? playerPos[1] : playerPos?.y;
  const hasPos = Number.isFinite(px) && Number.isFinite(py);

  const ranked = list.map(lm => {
    const dist = hasPos ? Math.hypot(lm.point[0] - px, (lm.point[1] - py) * floorScale) : 0;
    return { ...lm, distance: dist };
  });
  if (hasPos) ranked.sort((a, b) => a.distance - b.distance);
  const away = hasPos ? ranked.filter(lm => lm.distance >= 34) : ranked;
  const source = away.length >= 2 ? away : ranked.slice(hasPos && ranked.length > 2 ? 1 : 0);
  return source.slice(0, maxChoices).map(({ id, name, point }) => ({ id, name, point: [...point] }));
}

export function evaluatePlayerStrollStatus(stroll, state = {}, options = {}) {
  if (!stroll || typeof stroll !== 'object' || !stroll.bearId || !stroll.landmark?.point) {
    return { active: false, reason: 'invalid' };
  }
  const room = options?.room ?? state?.room;
  if (!isOutdoorRoom(room) || room !== stroll.room || options?.pausedActivity) {
    return { active: false, reason: 'leave' };
  }
  if (state?.weather === 'rain') {
    return { active: false, reason: 'schedule' };
  }
  const minutes = normalizeScheduleMinutes(state?.minutes ?? 495);
  if (minutes >= 1200 || minutes < 330 || (stroll.bearId === currentMayorId(state ?? {}) && isMayorOfficeHours(state ?? {}))) {
    return { active: false, reason: 'schedule' };
  }
  const maxDuration = Number.isFinite(stroll.maxDuration) && stroll.maxDuration > 0
    ? stroll.maxDuration
    : DEFAULT_PLAYER_STROLL_MAX_SECONDS;
  if (Number.isFinite(stroll.elapsed) && stroll.elapsed >= maxDuration) {
    return { active: false, reason: 'timeout' };
  }
  const floorScale = Number.isFinite(options?.floorScale) && options.floorScale > 0 ? options.floorScale : 1;
  const pPos = options?.playerPos;
  const fPos = options?.followerPos;
  const target = stroll.landmark.point;
  if (pPos && fPos) {
    const px = Array.isArray(pPos) ? pPos[0] : pPos.x;
    const py = Array.isArray(pPos) ? pPos[1] : pPos.y;
    const fx = Array.isArray(fPos) ? fPos[0] : fPos.x;
    const fy = Array.isArray(fPos) ? fPos[1] : fPos.y;
    if ([px, py, fx, fy].every(Number.isFinite)) {
      const pDist = Math.hypot(target[0] - px, (target[1] - py) * floorScale);
      const fDist = Math.hypot(target[0] - fx, (target[1] - fy) * floorScale);
      if (pDist <= 44 && fDist <= 60) {
        return { active: false, reason: 'arrive' };
      }
    }
  }
  return { active: true, reason: null };
}

export function pickPlayerStrollLine(bearId, kind = 'accept', landmarkName = '') {
  const pool = PLAYER_STROLL_DIALOGUES[bearId];
  if (!pool) return '';
  const entry = pool[kind];
  if (typeof entry === 'function') return entry(landmarkName || '附近');
  return typeof entry === 'string' ? entry : '';
}

export const FISHING_TIMING_DEFAULTS = Object.freeze({
  waitingMin: 0.5,
  waitingSpan: 0.45,
  approachMin: 1.4,
  approachSpan: 0.9,
  nibbleDuration: 0.85,
  biteWindow: 2.4
});

function pickRng(options, step = 0) {
  if (typeof options?.rng === 'function') {
    const v = options.rng(step);
    if (Number.isFinite(v)) return Math.max(0, Math.min(0.9999, v));
  }
  if (Number.isFinite(options?.seed)) {
    const x = Math.sin((options.seed + step * 37.17) * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  }
  return Math.random();
}

export function createFishingSession(options = {}) {
  const r1 = pickRng(options, 0);
  const r2 = pickRng(options, 1);
  const r3 = pickRng(options, 2);
  const waitingDuration = Number.isFinite(options?.waitingDuration) && options.waitingDuration >= 0
    ? options.waitingDuration
    : Number((FISHING_TIMING_DEFAULTS.waitingMin + r1 * FISHING_TIMING_DEFAULTS.waitingSpan).toFixed(3));
  const approachDuration = Number.isFinite(options?.approachDuration) && options.approachDuration > 0
    ? options.approachDuration
    : Number((FISHING_TIMING_DEFAULTS.approachMin + r2 * FISHING_TIMING_DEFAULTS.approachSpan).toFixed(3));
  const nibbleDuration = Number.isFinite(options?.nibbleDuration) && options.nibbleDuration > 0
    ? options.nibbleDuration
    : FISHING_TIMING_DEFAULTS.nibbleDuration;
  const biteWindow = Number.isFinite(options?.biteWindow) && options.biteWindow > 0
    ? options.biteWindow
    : FISHING_TIMING_DEFAULTS.biteWindow;
  const side = r3 >= 0.5 ? 1 : -1;
  const dist = 26 + r2 * 10;
  const waterPt = Array.isArray(options?.waterPt) && options.waterPt.length === 2 && options.waterPt.every(Number.isFinite)
    ? [options.waterPt[0], options.waterPt[1]]
    : [435, 566];

  return {
    phase: 'waiting',
    elapsed: 0,
    totalElapsed: 0,
    waitingDuration,
    approachDuration,
    nibbleDuration,
    biteWindow,
    approachProgress: 0,
    waterPt,
    shadowStartOffset: [Math.round(side * dist), Math.round(14 + r1 * 8)],
    missReason: null
  };
}

export function advanceFishingSession(session, dt = 0) {
  if (!session || typeof session !== 'object') {
    return { phase: 'miss', previousPhase: 'miss', event: null, approachProgress: 0, nibblePulse: 0, biteRemainingRatio: 0 };
  }
  const previousPhase = session.phase;
  if (session.phase === 'caught' || session.phase === 'miss') {
    return {
      phase: session.phase,
      previousPhase,
      event: null,
      approachProgress: session.approachProgress ?? 0,
      nibblePulse: 0,
      biteRemainingRatio: 0
    };
  }
  const stepDt = Number.isFinite(dt) && dt > 0 ? dt : 0;
  session.totalElapsed = (session.totalElapsed ?? 0) + stepDt;
  let remaining = stepDt;
  let event = null;

  for (let guard = 0; guard < 5; guard++) {
    if (session.phase === 'waiting') {
      session.elapsed += remaining;
      if (session.elapsed >= session.waitingDuration) {
        remaining = session.elapsed - session.waitingDuration;
        session.phase = 'approaching';
        session.elapsed = 0;
        session.approachProgress = 0;
        event = 'approaching';
        continue;
      }
      break;
    }
    if (session.phase === 'approaching') {
      session.elapsed += remaining;
      const denom = session.approachDuration > 0 ? session.approachDuration : 1;
      session.approachProgress = Math.max(0, Math.min(1, session.elapsed / denom));
      if (session.elapsed >= session.approachDuration) {
        remaining = session.elapsed - session.approachDuration;
        session.phase = 'nibble';
        session.elapsed = 0;
        session.approachProgress = 1;
        event = 'nibble';
        continue;
      }
      break;
    }
    if (session.phase === 'nibble') {
      session.elapsed += remaining;
      session.approachProgress = 1;
      if (session.elapsed >= session.nibbleDuration) {
        remaining = session.elapsed - session.nibbleDuration;
        session.phase = 'bite';
        session.elapsed = 0;
        event = 'bite';
        continue;
      }
      break;
    }
    if (session.phase === 'bite') {
      session.elapsed += remaining;
      session.approachProgress = 1;
      if (session.elapsed > session.biteWindow) {
        session.phase = 'miss';
        session.missReason = 'timeout';
        event = 'miss';
      }
      break;
    }
    break;
  }

  const nibblePulse = session.phase === 'nibble'
    ? Math.max(0, Math.sin((session.elapsed / (session.nibbleDuration || 0.85)) * Math.PI * 2))
    : 0;
  const biteRemainingRatio = session.phase === 'bite' && session.biteWindow > 0
    ? Math.max(0, 1 - session.elapsed / session.biteWindow)
    : 0;

  return {
    phase: session.phase,
    previousPhase,
    event,
    approachProgress: session.approachProgress ?? 0,
    nibblePulse,
    biteRemainingRatio
  };
}

export function evaluateFishingReel(session) {
  if (!session || typeof session !== 'object') {
    return { outcome: 'miss', reason: 'invalid', message: '收起釣竿了，想釣魚時隨時再拋竿喔。' };
  }
  if (session.phase === 'bite' && session.elapsed <= session.biteWindow) {
    session.phase = 'caught';
    return { outcome: 'caught', reason: null, message: null };
  }
  if (session.phase === 'waiting' || session.phase === 'approaching' || session.phase === 'nibble') {
    session.phase = 'miss';
    session.missReason = 'early';
    return {
      outcome: 'miss',
      reason: 'early',
      message: '魚兒還在悄悄靠近試探呢，等出現「！」時再按下 Space 收竿吧！'
    };
  }
  session.phase = 'miss';
  session.missReason = 'timeout';
  return {
    outcome: 'miss',
    reason: 'timeout',
    message: '差一點點，魚兒悠悠游走啦…沒有關係，再拋一竿試試吧！'
  };
}

export const GATHER_FEEDBACK_DEFAULTS = Object.freeze({
  riseDuration: 0.55,
  fadeDuration: 0.45,
  totalDuration: 1.0,
  notifyCooldownMs: 900
});

export function buildGatherPrompt(item, options = {}) {
  const name = typeof item?.name === 'string' && item.name.trim() ? item.name.trim() : '島上小物';
  const icon = typeof item?.icon === 'string' && item.icon.trim() ? item.icon.trim() : '✨';
  const isFirstTime = Boolean(options?.isFirstTime);
  const batchCount = Number.isInteger(options?.batchCount) && options.batchCount > 1 ? options.batchCount : 1;

  if (isFirstTime) {
    return `✨ 第一次撿到 ${icon} ${name}！已收進圖鑑回憶裡囉～`;
  }
  if (batchCount > 1) {
    return `✿ 撿到 ${icon} ${name}！（連續收集第 ${batchCount} 件）`;
  }
  return `✿ 撿到 ${icon} ${name}了！`;
}

export function createGatherFeedback(item, options = {}) {
  const safeItem = (item && typeof item === 'object' && !Array.isArray(item)) ? item : {};
  const riseDuration = Number.isFinite(options?.riseDuration) && options.riseDuration > 0
    ? options.riseDuration
    : GATHER_FEEDBACK_DEFAULTS.riseDuration;
  const fadeDuration = Number.isFinite(options?.fadeDuration) && options.fadeDuration > 0
    ? options.fadeDuration
    : GATHER_FEEDBACK_DEFAULTS.fadeDuration;
  const totalDuration = Number((riseDuration + fadeDuration).toFixed(3));
  const rawPt = Array.isArray(options?.point) ? options.point : safeItem.point;
  const point = Array.isArray(rawPt) && rawPt.length === 2 && rawPt.every(Number.isFinite)
    ? [rawPt[0], rawPt[1]]
    : [0, 0];
  const category = options?.category === 'shell' || safeItem.room === 'beach' ? 'shell' : 'flower';
  const palette = category === 'shell'
    ? [0xfff5db, 0xa8e0e8, 0xf8cf9c, 0xffe8b5, 0xf5b8c2]
    : [0xf7c5d3, 0xfbe59d, 0xb8e2b2, 0xfff5d9, 0xd8c8f2];
  const particles = Array.from({ length: 5 }, (_, i) => {
    const angle = (-Math.PI * 0.85) + (i / 4) * (Math.PI * 0.7);
    const speed = 15 + (i % 2) * 5;
    return {
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      color: palette[i % palette.length]
    };
  });

  return {
    phase: 'start',
    elapsed: 0,
    riseDuration,
    fadeDuration,
    totalDuration,
    point,
    icon: typeof safeItem.icon === 'string' && safeItem.icon.trim() ? safeItem.icon.trim() : '✨',
    name: typeof safeItem.name === 'string' && safeItem.name.trim() ? safeItem.name.trim() : '島上小物',
    image: resolveItemImage(safeItem) ?? null,
    category,
    isFirstTime: Boolean(options?.isFirstTime),
    promptText: buildGatherPrompt(safeItem, options),
    offsetY: 0,
    scale: 1,
    alpha: 1,
    particleProgress: 0,
    particles
  };
}

export function advanceGatherFeedback(feedback, dt = 0) {
  if (!feedback || typeof feedback !== 'object') {
    return { phase: 'done', offsetY: 0, scale: 1, alpha: 0, particleProgress: 1 };
  }
  if (feedback.phase === 'done') {
    return { phase: 'done', offsetY: feedback.offsetY ?? -24, scale: feedback.scale ?? 1, alpha: 0, particleProgress: 1 };
  }
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
  if (step === 0 && feedback.elapsed === 0) {
    return { phase: feedback.phase, offsetY: 0, scale: 1, alpha: 1, particleProgress: 0 };
  }

  const riseDur = Number.isFinite(feedback.riseDuration) && feedback.riseDuration > 0
    ? feedback.riseDuration
    : GATHER_FEEDBACK_DEFAULTS.riseDuration;
  const fadeDur = Number.isFinite(feedback.fadeDuration) && feedback.fadeDuration > 0
    ? feedback.fadeDuration
    : GATHER_FEEDBACK_DEFAULTS.fadeDuration;
  const totalDur = riseDur + fadeDur;

  feedback.elapsed = (feedback.elapsed ?? 0) + step;
  const t = feedback.elapsed;
  if (t >= totalDur) {
    feedback.phase = 'done';
    feedback.offsetY = -26;
    feedback.scale = 1;
    feedback.alpha = 0;
    feedback.particleProgress = 1;
  } else if (t < riseDur) {
    const p = t / riseDur;
    feedback.phase = 'float';
    feedback.offsetY = -Math.sin(p * Math.PI) * 5 - p * 18;
    feedback.scale = 1 + 0.22 * Math.sin(Math.min(1, p * 2) * Math.PI);
    feedback.alpha = 1;
    feedback.particleProgress = (t / totalDur);
  } else {
    const fp = (t - riseDur) / fadeDur;
    feedback.phase = 'fade';
    feedback.offsetY = -18 - fp * 8;
    feedback.scale = 1;
    feedback.alpha = Math.max(0, 1 - fp);
    feedback.particleProgress = t / totalDur;
  }

  return {
    phase: feedback.phase,
    offsetY: feedback.offsetY,
    scale: feedback.scale,
    alpha: feedback.alpha,
    particleProgress: feedback.particleProgress
  };
}

export function createGatherNotifyThrottler(cooldownMs = GATHER_FEEDBACK_DEFAULTS.notifyCooldownMs) {
  const safeCooldown = Number.isFinite(cooldownMs) && cooldownMs >= 0
    ? cooldownMs
    : GATHER_FEEDBACK_DEFAULTS.notifyCooldownMs;
  let lastNotifyAt = -Infinity;
  let streakCount = 0;

  return {
    record(nowMs, item, isFirstTime = false) {
      const now = Number.isFinite(nowMs) ? nowMs : 0;
      const withinCooldown = now - lastNotifyAt < safeCooldown;
      if (withinCooldown) {
        streakCount += 1;
      } else {
        streakCount = 1;
      }
      const shouldNotify = isFirstTime || !withinCooldown;
      const message = buildGatherPrompt(item, { isFirstTime, batchCount: streakCount });
      if (shouldNotify) {
        lastNotifyAt = now;
      }
      return { shouldNotify, batchCount: streakCount, message };
    },
    reset() {
      lastNotifyAt = -Infinity;
      streakCount = 0;
    }
  };
}

export const PHOTO_BEAR_REACTIONS = Object.freeze({
  'bear-01': '小濤：「剛剛好把這陣微風一起拍下來了呢！」',
  'bear-02': '胖胖：「慢慢站著合照，這一刻安安穩穩的。」',
  'bear-03': '紅毛熊美美：「光線像水彩一樣柔，剛好映在臉頰上。」',
  'bear-04': '哈瑞寶小熊：「……嗯，站在旁邊一起拍一張吧。」',
  'bear-05': 'zion：「哇！把我和小熊島超級風景一起收進來了！」'
});

export const PHOTO_SCENE_CAPTIONS = Object.freeze({
  island: '風吹過草坡的島嶼散步一刻',
  beach: '海浪輕拍細沙的溫柔時光',
  park: '圍欄外飄著草香的紅土午後',
  harbor: '木棧道與海色靜靜相映',
  bakery: '剛出爐的甜香留在空氣裡',
  cafe: '窗邊飄著咖啡暖意的一瞬',
  grocer: '籃子裝滿日常微光的午間',
  'clothing-shop': '鏡前暖光與布料輕柔的顏色',
  lighthouse: '海角高處安靜眺望浪聲',
  hall: '木窗透進市政廳大廳的微光'
});

export function buildPhotoMetadata(input = {}) {
  const safe = (input && typeof input === 'object' && !Array.isArray(input)) ? input : {};
  const { sceneId = 'island', sceneName = '小熊島環島散步', day = 1, periodText = '', weatherLabel = '晴天', nearbyBear = null, customNote = '' } = safe;
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const cleanScene = typeof sceneName === 'string' && sceneName.trim() ? sceneName.trim().slice(0, 32) : '小熊島';
  const cleanPeriod = typeof periodText === 'string' ? periodText.trim().slice(0, 12) : '';
  const cleanWeather = typeof weatherLabel === 'string' && weatherLabel.trim() ? weatherLabel.trim().slice(0, 12) : '晴天';
  const dateLabel = `第 ${safeDay} 天 · ${cleanPeriod ? cleanPeriod + ' · ' : ''}${cleanWeather}`;
  const bearId = nearbyBear && typeof nearbyBear.id === 'string' && PHOTO_BEAR_REACTIONS[nearbyBear.id] ? nearbyBear.id : '';
  const bearName = bearId && typeof nearbyBear.name === 'string' ? nearbyBear.name.trim().slice(0, 20) : '';
  const cleanCustom = typeof customNote === 'string' ? customNote.trim().slice(0, 32) : '';
  const caption = cleanCustom
    || (bearId ? PHOTO_BEAR_REACTIONS[bearId] : (PHOTO_SCENE_CAPTIONS[sceneId] ?? '留在小熊島的溫馨一刻'));
  const title = bearName ? `${cleanScene} · 🐻 ${bearName}` : cleanScene;
  return {
    sceneId: typeof sceneId === 'string' && sceneId.trim() ? sceneId.trim().slice(0, 32) : 'island',
    sceneName: cleanScene,
    day: safeDay,
    dateLabel,
    bearId,
    bearName,
    caption,
    title
  };
}

export const MAX_DREAM_JOURNAL_DAYS = 7;

const DREAM_WEATHER_TO_CODE = Object.freeze({ sunny: 's', cloudy: 'c', rain: 'r' });
const DREAM_CODE_TO_WEATHER = Object.freeze({
  s: { id: 'sunny', icon: '☀️', label: '晴天' },
  c: { id: 'cloudy', icon: '☁️', label: '陰天' },
  r: { id: 'rain', icon: '🌧️', label: '雨天' }
});

function clampDreamInt(val, min, max, fallback = min) {
  return Number.isInteger(val) ? Math.max(min, Math.min(max, val)) : fallback;
}

export function pickWakeUpDreamPrompt(bearId = 'bear-01', day = 1, options = {}) {
  const cleanBearId = typeof bearId === 'string' && VALID_BEAR_IDS.has(bearId) ? bearId : 'bear-01';
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  const data = options && options.morningDreams !== undefined
    ? options.morningDreams
    : getMorningDreamDialogues();
  const bearsMap = data && typeof data === 'object' && !Array.isArray(data) && data.bears && typeof data.bears === 'object'
    ? data.bears
    : null;
  const choices = bearsMap && Object.hasOwn(bearsMap, cleanBearId) ? normalizeLineChoices(bearsMap[cleanBearId]) : [];
  const bearNum = Number(cleanBearId.split('-')[1]) || 1;
  const idx = choices.length
    ? (Number.isInteger(options?.index) && options.index >= 0 ? options.index : Math.abs(safeDay + bearNum)) % choices.length
    : 0;
  const line = choices[idx] ?? '早安……昨晚睡得安安穩穩的，今天也照自己的步調走吧。';
  const bearName = LETTER_BEAR_NAMES[cleanBearId] ?? '小濤';
  return {
    bearId: cleanBearId,
    bearName,
    index: idx,
    line,
    shortLine: line.length > 36 ? line.slice(0, 35) + '…' : line
  };
}

export function sanitizeDreamJournal(rawList) {
  if (!Array.isArray(rawList)) return [];
  const byDay = new Map();
  for (const item of rawList) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const d = item.d;
    if (!Number.isInteger(d) || d < 1) continue;
    const b = typeof item.b === 'string' && VALID_BEAR_IDS.has(item.b) ? item.b : 'bear-01';
    const rawW = typeof item.w === 'string' ? item.w.trim() : 's';
    const w = Object.hasOwn(DREAM_CODE_TO_WEATHER, rawW)
      ? rawW
      : (DREAM_WEATHER_TO_CODE[rawW] ?? 's');
    const clean = {
      d,
      b,
      i: clampDreamInt(item.i, 0, 9, 0),
      w,
      g: clampDreamInt(item.g, 0, 3, 0),
      f: clampDreamInt(item.f, 0, 20, 0),
      p: clampDreamInt(item.p, 0, 9, 0),
      a: clampDreamInt(item.a, 0, 24, 0),
      m: clampDreamInt(item.m, 0, 63, 0)
    };
    if (!byDay.has(d)) byDay.set(d, clean);
  }
  return [...byDay.values()]
    .sort((x, y) => y.d - x.d)
    .slice(0, MAX_DREAM_JOURNAL_DAYS);
}

export function buildYesterdayRecapSnapshot(state = {}, prevDay = 1, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const d = Number.isInteger(prevDay) && prevDay >= 1 ? prevDay : (Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1);
  const rawBear = typeof options?.dreamBearId === 'string' && VALID_BEAR_IDS.has(options.dreamBearId)
    ? options.dreamBearId
    : (typeof safeState.player === 'string' && VALID_BEAR_IDS.has(safeState.player) ? safeState.player : 'bear-01');
  const prompt = pickWakeUpDreamPrompt(rawBear, d + 1, {
    morningDreams: options?.morningDreams,
    index: options?.dreamIndex
  });
  const w = DREAM_WEATHER_TO_CODE[safeState.weather] ?? 's';
  const goalsDayMatch = safeState.dailyGoals?.day === d || safeState.dailyGoals?.day === undefined;
  const g = goalsDayMatch && Array.isArray(safeState.dailyGoals?.done)
    ? clampDreamInt(safeState.dailyGoals.done.length, 0, 3, 0)
    : 0;
  const f = clampDreamInt(Array.isArray(safeState.foundToday) ? safeState.foundToday.length : 0, 0, 20, 0);
  const postcardMatch = safeState.postcards?.day === d || safeState.postcards?.day === undefined;
  const p = postcardMatch && Array.isArray(safeState.postcards?.sentToday)
    ? clampDreamInt(safeState.postcards.sentToday.length, 0, 9, 0)
    : 0;
  const a = clampDreamInt(options?.albumCount, 0, 24, 0);
  let m = 0;
  if (safeState.dailySurprise?.day === d && safeState.dailySurprise?.seen) m |= 1;
  if (safeState.dailyEventDay === d) m |= 2;
  if ((Array.isArray(safeState.giftedToday) && safeState.giftedToday.length > 0) || (Array.isArray(safeState.shopClaimedToday) && safeState.shopClaimedToday.length > 0)) m |= 4;
  if (safeState.visitorGiftDay === d) m |= 8;
  if (safeState.trackWinToday) m |= 16;
  if (safeState.libraryReadDay === d || safeState.wishDay === d) m |= 32;

  return {
    d,
    b: prompt.bearId,
    i: prompt.index,
    w,
    g,
    f,
    p,
    a,
    m
  };
}

export function recordDreamJournalEntry(state, snapshot) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return [];
  const merged = sanitizeDreamJournal([snapshot, ...(Array.isArray(state.dreamJournal) ? state.dreamJournal : [])]);
  state.dreamJournal = merged;
  return merged;
}

export function formatDreamJournalEntry(rawEntry, options = {}) {
  const list = sanitizeDreamJournal([rawEntry]);
  if (!list.length) return null;
  const entry = list[0];
  const season = seasonForDay(entry.d);
  const weather = DREAM_CODE_TO_WEATHER[entry.w] ?? DREAM_CODE_TO_WEATHER.s;
  const holiday = getHolidayCalendarStatus(entry.d).activeHoliday;
  const visitor = harborVisitorForDay(entry.d);
  const prompt = pickWakeUpDreamPrompt(entry.b, entry.d + 1, {
    index: entry.i,
    ...(options && Object.hasOwn(options, 'morningDreams') ? { morningDreams: options.morningDreams } : {})
  });

  const tags = [];
  if (holiday) tags.push(`${holiday.icon} ${holiday.title}`);
  if (entry.a > 0) tags.push(`📷 拍照×${entry.a}`);
  if (entry.p > 0) tags.push(`📮 明信片×${entry.p}`);
  if (entry.g > 0) tags.push(`✿ 心願 ${entry.g}/3`);
  if (entry.f > 0) tags.push(`🐚 拾遺×${entry.f}`);
  if (entry.m & 1) tags.push('🌠 小驚喜');
  if (entry.m & 2) tags.push('✨ 小插曲');
  if (entry.m & 4) tags.push('🎁 暖心互動');
  if ((entry.m & 8) && visitor) tags.push(`⛵ ${visitor.name}`);
  if (entry.m & 16) tags.push('🏁 操場');
  if (entry.m & 32) tags.push('📖 靜靜閱讀');

  const isCalmDay = tags.length === 0;
  const recapLine = isCalmDay
    ? `${weather.icon} 平靜散步的一天 · 什麼都不做也很棒`
    : tags.join(' · ');

  return {
    day: entry.d,
    season,
    weather,
    holidayId: holiday?.id ?? '',
    bearId: prompt.bearId,
    bearName: prompt.bearName,
    dreamLine: prompt.line,
    tags,
    isCalmDay,
    recapLine,
    headerLabel: `🌙 第 ${entry.d} 天 ${season.icon}${weather.icon}`
  };
}

export function getDreamJournalSummary(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const entries = sanitizeDreamJournal(safeState.dreamJournal)
    .map(e => formatDreamJournalEntry(e, options))
    .filter(Boolean);
  const currentBearId = typeof safeState.player === 'string' && VALID_BEAR_IDS.has(safeState.player) ? safeState.player : 'bear-01';
  const currentDay = Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1;
  const todayPrompt = pickWakeUpDreamPrompt(currentBearId, currentDay, options);

  if (!entries.length) {
    return {
      hasRecords: false,
      entries: [],
      latest: null,
      summaryLine: `🌙 晨夢：「${todayPrompt.shortLine}」`,
      emptyMessage: '🌙 尚未有昨日回顧——在床邊睡到清晨，昨日好事與睡醒夢話都會收進這裡。'
    };
  }
  const latest = entries[0];
  return {
    hasRecords: true,
    entries,
    latest,
    summaryLine: `${latest.headerLabel} · ${latest.recapLine}`,
    emptyMessage: ''
  };
}

export const BEAR_ROOM_TRACES = Object.freeze([
  Object.freeze({
    id: 'trace-01-tide',
    bearId: 'bear-01',
    bearName: '小濤',
    room: 'home-2',
    roomName: '海風木屋',
    icon: '📓',
    label: '潮汐觀察本',
    point: [492, 186],
    text: '桌上攤開摺了角的筆記本，整齊記著退潮時間與貝殼小記號。'
  }),
  Object.freeze({
    id: 'trace-01-glass',
    bearId: 'bear-01',
    bearName: '小濤',
    room: 'home-2',
    roomName: '海風木屋',
    icon: '🩵',
    label: '窗邊海玻璃',
    point: [204, 186],
    text: '窗台邊排著幾枚霧面淡藍海玻璃，靜靜收著海風和午後微光。'
  }),
  Object.freeze({
    id: 'trace-02-mount',
    bearId: 'bear-02',
    bearName: '胖胖',
    room: 'home',
    roomName: '小熊住宅',
    icon: '⛰️',
    label: '望山小地圖',
    point: [368, 174],
    text: '矮櫃邊貼著手繪山稜線筆記，圈了幾個適合發呆吹風的山坡。'
  }),
  Object.freeze({
    id: 'trace-02-tea',
    bearId: 'bear-02',
    bearName: '胖胖',
    room: 'home',
    roomName: '小熊住宅',
    icon: '🍵',
    label: '備用暖茶壺',
    point: [686, 174],
    text: '陶盤上溫著兩隻圓胖茶杯，誰隨時來坐下慢慢喝都剛剛好。'
  }),
  Object.freeze({
    id: 'trace-03-paint',
    bearId: 'bear-03',
    bearName: '紅毛熊美美',
    room: 'home-3',
    roomName: '花葉木屋',
    icon: '🎨',
    label: '水彩寫生盒',
    point: [522, 184],
    text: '畫盒裡留著昨晚未乾的蜜桃粉與嫩綠，紙邊寫著「像夕陽的光線」。'
  }),
  Object.freeze({
    id: 'trace-03-press',
    bearId: 'bear-03',
    bearName: '紅毛熊美美',
    room: 'home-3',
    roomName: '花葉木屋',
    icon: '🌺',
    label: '植物壓花夾',
    point: [794, 186],
    text: '厚書頁夾著風乾山茶花瓣，旁邊還擺著寫滿筆記的醫學院筆記本。'
  }),
  Object.freeze({
    id: 'trace-04-coffee',
    bearId: 'bear-04',
    bearName: '哈瑞寶小熊',
    room: 'home-4',
    roomName: '書香木屋',
    icon: '☕',
    label: '半杯溫咖啡',
    point: [578, 184],
    text: '小木几上留著一隻淺焙咖啡馬克杯，杯墊下壓著幾張讀書便條。'
  }),
  Object.freeze({
    id: 'trace-04-conch',
    bearId: 'bear-04',
    bearName: '哈瑞寶小熊',
    room: 'home-4',
    roomName: '書香木屋',
    icon: '📖',
    label: '安靜書籤角',
    point: [118, 202],
    text: '翻開的舊書停在海岸篇章，書脊旁靜靜擺著一枚聽海小螺。'
  }),
  Object.freeze({
    id: 'trace-05-step',
    bearId: 'bear-05',
    bearName: 'zion',
    room: 'home-2',
    roomName: '海風木屋',
    icon: '🪜',
    label: '小矮木踏腳凳',
    point: [608, 190],
    text: '日床旁擺著一張迷你木凳，讓人踩上去時視線剛好齊平窗框！'
  }),
  Object.freeze({
    id: 'trace-05-jar',
    bearId: 'bear-05',
    bearName: 'zion',
    room: 'home-2',
    roomName: '海風木屋',
    icon: '🚀',
    label: '貝殼探險罐',
    point: [828, 190],
    text: '玻璃罐裡裝滿小貝殼與羽毛，罐口還貼著一張「超級收藏」貼紙。'
  })
]);

export const MAX_ROOM_TRACES = BEAR_ROOM_TRACES.length;
const VALID_ROOM_TRACE_IDS = new Set(BEAR_ROOM_TRACES.map(t => t.id));

export const HOME_HOST_GREETINGS = Object.freeze({
  'bear-01': '咦，你來海風木屋串門子啦？桌上的筆記和窗邊小物都可以隨便看看。',
  'bear-02': '歡迎來坐呀……不用拘束，這裡平常也是慢慢來就好。',
  'bear-03': '你來花葉木屋啦！陽光剛剛好照進來，看看桌上的小花和顏料吧。',
  'bear-04': '……歡迎。咖啡還有餘溫，想翻書或發呆都可以。',
  'bear-05': '哇！你來我們房間串門子了！！快看床邊那個超級酷的踏腳凳！'
});

export function normalizeRoomTrace(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const bearId = typeof raw.bearId === 'string' && VALID_BEAR_IDS.has(raw.bearId) ? raw.bearId : '';
  const room = typeof raw.room === 'string' ? raw.room.trim() : '';
  const label = typeof raw.label === 'string' ? raw.label.trim() : '';
  const text = typeof raw.text === 'string' ? raw.text.trim() : '';
  if (!id || !bearId || !room || !label || !text) return null;
  if (!Array.isArray(raw.point) || raw.point.length !== 2 || !raw.point.every(Number.isFinite)) return null;
  return {
    id,
    bearId,
    bearName: typeof raw.bearName === 'string' && raw.bearName.trim() ? raw.bearName.trim() : (LETTER_BEAR_NAMES[bearId] ?? '小熊'),
    room,
    roomName: typeof raw.roomName === 'string' && raw.roomName.trim() ? raw.roomName.trim() : room,
    icon: typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim() : '✨',
    label,
    point: [raw.point[0], raw.point[1]],
    text
  };
}

export function isOwnBearHome(roomId, playerBearId) {
  if (typeof roomId !== 'string' || !roomId || typeof playerBearId !== 'string' || !VALID_BEAR_IDS.has(playerBearId)) {
    return false;
  }
  return BEAR_HOMES[playerBearId] === roomId;
}

export function roomTracesForVisit(roomId, playerBearId = null, traces = BEAR_ROOM_TRACES) {
  if (typeof roomId !== 'string' || !roomId) return [];
  if (isOwnBearHome(roomId, playerBearId)) return [];
  if (!Array.isArray(traces)) return [];
  return traces
    .map(normalizeRoomTrace)
    .filter(t => t && t.room === roomId && t.bearId !== playerBearId);
}

export function sanitizeRoomTracesSeen(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  const seen = new Set();
  for (const id of rawList) {
    if (typeof id !== 'string' || !VALID_ROOM_TRACE_IDS.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= MAX_ROOM_TRACES) break;
  }
  return out;
}

export function recordRoomTraceVisit(state, traceId) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;
  if (typeof traceId !== 'string' || !VALID_ROOM_TRACE_IDS.has(traceId)) return false;
  const clean = sanitizeRoomTracesSeen(state.roomTraces);
  if (clean.includes(traceId)) {
    state.roomTraces = clean;
    return false;
  }
  clean.push(traceId);
  state.roomTraces = clean.slice(0, MAX_ROOM_TRACES);
  return true;
}

export function countRoomTracesSeen(rawList) {
  return sanitizeRoomTracesSeen(rawList).length;
}

export function pickHomeHostLine(residentOrId, roomId, state = {}) {
  const bearId = typeof residentOrId === 'string' ? residentOrId : residentOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  if (typeof roomId !== 'string' || !roomId || BEAR_HOMES[bearId] !== roomId) return null;
  if (bearId === state?.player) return null;
  return HOME_HOST_GREETINGS[bearId] ?? null;
}

export const MAX_ISLAND_DIARY_DAYS = 10;
export const ISLAND_DIARY_AUTHORS = Object.freeze(['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05']);

export const ISLAND_DIARY_CATEGORIES = Object.freeze({
  festival: Object.freeze({ icon: '🎉', shortLabel: '節慶微光' }),
  visit: Object.freeze({ icon: '🏠', shortLabel: '串門子' }),
  harbor: Object.freeze({ icon: '⛵', shortLabel: '港口小聚' }),
  photo: Object.freeze({ icon: '📷', shortLabel: '拍照留影' }),
  postcard: Object.freeze({ icon: '📮', shortLabel: '寄明信片' }),
  wish: Object.freeze({ icon: '✿', shortLabel: '實現心願' }),
  gather: Object.freeze({ icon: '🐚', shortLabel: '島嶼拾遺' }),
  cozy: Object.freeze({ icon: '✨', shortLabel: '日常暖光' }),
  calm: Object.freeze({ icon: '🌿', shortLabel: '空白留白' })
});

const VALID_ISLAND_DIARY_CATEGORIES = new Set(Object.keys(ISLAND_DIARY_CATEGORIES));

export const ISLAND_DIARY_LINES = Object.freeze({
  calm: Object.freeze({
    'bear-01': '昨天好像只是靜靜走了一段路，什麼也沒記下來，反而剛剛好。',
    'bear-02': '昨天沒忙著做什麼呢……坐在長椅上吹吹風，日子本來就該這樣慢慢過。',
    'bear-03': '昨天的光線是淡淡的奶油色，留白一整頁，把夕陽原封不動收進心裡。',
    'bear-04': '昨天安安靜靜的。沒有待辦，也很美好。',
    'bear-05': '哇，昨天完全放空大成功！連海風都在替你拍手哩！'
  }),
  visit: Object.freeze({
    'bear-01': '謝謝你繞進木屋坐坐，那些平常擺著的小東西，有人看見好像更溫暖了。',
    'bear-02': '昨天去鄰居屋裡串門子了吧……慢慢看看彼此的小角落，感覺真不錯。',
    'bear-03': '木屋裡的暖黃燈光配上你的腳步聲，把串門子的午後染得好柔和。',
    'bear-04': '敲門來訪的溫度。房間一下子變得柔和了。',
    'bear-05': '嘿嘿，昨天串門子探險有新發現嗎？下次再來屋裡看神奇收藏！'
  }),
  photo: Object.freeze({
    'bear-01': '昨天按下快門的時候，空氣裡好像多留住了一點不想忘記的樣子。',
    'bear-02': '把昨天喜歡的畫面好好拍下來了呢……以後翻相簿一定會微笑。',
    'bear-03': '鏡頭把海綠與暖金的片刻裱起來了，那是昨天最亮的一抹色彩。',
    'bear-04': '咔嚓一聲。替昨天留下了一小片光。',
    'bear-05': '耶！昨天那張照片超棒的，小熊島的快樂又多存了一格！'
  }),
  postcard: Object.freeze({
    'bear-01': '挑一張明信片寄出去，有些沒當面說的話，紙背替你輕輕帶到了。',
    'bear-02': '慢慢寫好一張明信片再投進郵筒……這種不急不徐的心意最暖了。',
    'bear-03': '明信片上的藍海與淡彩印章，正悄悄往收信人的窗台飛去呢。',
    'bear-04': '紙墨很輕，心意很暖。信已經在路上了。',
    'bear-05': '咻地把明信片寄出去啦！收到的小熊一定會開心跳起來！'
  }),
  harbor: Object.freeze({
    'bear-01': '港口昨天有遠方來的影子停靠，打過招呼後，連潮聲都像多了一位老朋友。',
    'bear-02': '在碼頭邊迎接來訪的朋友，聊一會兒天……島上的時間都跟著鬆軟起來。',
    'bear-03': '港灣亮起迎接的小燈，海面映著船影的銀白微光，好似一幅插畫。',
    'bear-04': '港口有客。海風替大家多留了一張椅子。',
    'bear-05': '港口昨天超熱鬧的！認識新朋友的感覺像撿到閃亮貝殼一樣！'
  }),
  wish: Object.freeze({
    'bear-01': '昨天照著自己的節奏把心願收進口袋，不急著證明什麼，心裡很踏實。',
    'bear-02': '一件一件慢慢完成小願望……原來平靜地生活本身就很令人安心呀。',
    'bear-03': '完成心願的那刻，像替平凡的下午添上一點柔和的暖橘色。',
    'bear-04': '小小願望，輕輕實現。這樣就很好。',
    'bear-05': '叮咚！昨天的小心願完成囉，心情是不是輕飄飄地飛起來了？'
  }),
  gather: Object.freeze({
    'bear-01': '低頭撿起路邊的小物時，總覺得連島嶼也在默默回送你一點小禮物。',
    'bear-02': '散步途中順手收起的小東西，每一樣都帶著昨天走路的慢慢節奏。',
    'bear-03': '草地上的琥珀葉影、沙灘邊的粉彩貝殼，昨天收集的顏色都很美。',
    'bear-04': '掌心的小貝殼還帶著海味。小島的溫柔。',
    'bear-05': '哇塞，昨天撿到好多小寶貝！邊走邊尋寶果然最好玩了！'
  }),
  festival: Object.freeze({
    'bear-01': '昨天島上帶著一點過節的氣息，大家不約而同放慢腳步，真好。',
    'bear-02': '節慶的日子裡能這樣安穩散步、看看街角……暖暖地待著就很幸福了。',
    'bear-03': '過節的彩光灑在廣場上，整座島都像覆上一層柔粉與暖金的水彩。',
    'bear-04': '微風有節慶的味道。心裡暖暖的。',
    'bear-05': '好耶！昨天過節氣氛歡樂極了，整座小熊島都在閃閃發亮呢！'
  }),
  cozy: Object.freeze({
    'bear-01': '昨天遇到的小巧合與小溫暖，不必寫得很長，記得那份心情就夠了。',
    'bear-02': '喝點熱的、看看書，或是在草地邊轉轉……昨天過得真舒服呀。',
    'bear-03': '偶遇的小光點把昨天點亮了，是像蜜桃與茶色一樣溫暖的一天。',
    'bear-04': '微小卻發光的日常。昨天很溫柔。',
    'bear-05': '昨晚回想起來還是覺得超棒！平凡的一天也有好多亮晶晶的事！'
  })
});

export function pickIslandDiaryAuthor(day = 1) {
  const safeDay = Number.isInteger(day) && day >= 1 ? day : 1;
  return ISLAND_DIARY_AUTHORS[(safeDay - 1) % ISLAND_DIARY_AUTHORS.length];
}

export function sanitizeRoomTraceDay(rawDay) {
  return Number.isInteger(rawDay) && rawDay >= 0 ? rawDay : 0;
}

export function sanitizeIslandDiary(rawList) {
  if (!Array.isArray(rawList)) return [];
  const byDay = new Map();
  for (const item of rawList) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const d = item.d;
    if (!Number.isInteger(d) || d < 1) continue;
    const b = typeof item.b === 'string' && VALID_BEAR_IDS.has(item.b) ? item.b : pickIslandDiaryAuthor(d);
    const c = typeof item.c === 'string' && VALID_ISLAND_DIARY_CATEGORIES.has(item.c) ? item.c : 'calm';
    const rawW = typeof item.w === 'string' ? item.w.trim() : 's';
    const w = Object.hasOwn(DREAM_CODE_TO_WEATHER, rawW)
      ? rawW
      : (DREAM_WEATHER_TO_CODE[rawW] ?? 's');
    if (!byDay.has(d)) byDay.set(d, { d, b, c, w });
  }
  return [...byDay.values()]
    .sort((x, y) => y.d - x.d)
    .slice(0, MAX_ISLAND_DIARY_DAYS);
}

export function buildIslandDiarySnapshot(state = {}, prevDay = 1, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const d = Number.isInteger(prevDay) && prevDay >= 1 ? prevDay : (Number.isInteger(safeState.day) && safeState.day >= 1 ? safeState.day : 1);
  const b = typeof options?.authorId === 'string' && VALID_BEAR_IDS.has(options.authorId)
    ? options.authorId
    : pickIslandDiaryAuthor(d);
  const existingRecap = Array.isArray(safeState.dreamJournal)
    ? safeState.dreamJournal.find(entry => entry && entry.d === d)
    : null;
  const recap = (options?.recap && typeof options.recap === 'object' && Number.isInteger(options.recap.d))
    ? sanitizeDreamJournal([options.recap])[0] ?? buildYesterdayRecapSnapshot(safeState, d, options)
    : (existingRecap ? sanitizeDreamJournal([existingRecap])[0] ?? buildYesterdayRecapSnapshot(safeState, d, options) : buildYesterdayRecapSnapshot(safeState, d, options));
  const visitedRoomTrace = Boolean(options?.visitedRoomTrace || safeState.roomTraceDay === d);
  const holiday = getHolidayCalendarStatus(d).activeHoliday;

  let c = 'calm';
  if (holiday) c = 'festival';
  else if (visitedRoomTrace) c = 'visit';
  else if (recap.m & 8) c = 'harbor';
  else if (recap.a > 0) c = 'photo';
  else if (recap.p > 0) c = 'postcard';
  else if (recap.g > 0) c = 'wish';
  else if (recap.f > 0) c = 'gather';
  else if ((recap.m & 55) !== 0) c = 'cozy';

  return {
    d,
    b,
    c,
    w: recap.w ?? 's'
  };
}

export function recordIslandDiaryEntry(state, snapshot) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return [];
  const merged = sanitizeIslandDiary([snapshot, ...(Array.isArray(state.islandDiary) ? state.islandDiary : [])]);
  state.islandDiary = merged;
  return merged;
}

export function formatIslandDiaryEntry(rawEntry) {
  const list = sanitizeIslandDiary([rawEntry]);
  if (!list.length) return null;
  const entry = list[0];
  const season = seasonForDay(entry.d);
  const weather = DREAM_CODE_TO_WEATHER[entry.w] ?? DREAM_CODE_TO_WEATHER.s;
  const meta = ISLAND_DIARY_CATEGORIES[entry.c] ?? ISLAND_DIARY_CATEGORIES.calm;
  const authorName = LETTER_BEAR_NAMES[entry.b] ?? '小濤';
  const line = ISLAND_DIARY_LINES[entry.c]?.[entry.b] ?? ISLAND_DIARY_LINES.calm['bear-01'];
  return {
    day: entry.d,
    season,
    weather,
    category: entry.c,
    icon: meta.icon,
    shortLabel: meta.shortLabel,
    isCalmDay: entry.c === 'calm',
    authorId: entry.b,
    authorName,
    line,
    headerLabel: `📔 第 ${entry.d} 天 ${season.icon}${weather.icon}`
  };
}

export function getIslandDiarySummary(state = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const entries = sanitizeIslandDiary(safeState.islandDiary)
    .map(formatIslandDiaryEntry)
    .filter(Boolean);
  if (!entries.length) {
    return {
      hasRecords: false,
      entries: [],
      latest: null,
      summaryLine: '📔 靜待第一篇島嶼日記',
      emptyMessage: '睡到清晨醒來時，小熊們會替你留下一句溫柔的話，哪怕什麼都沒做也很棒。'
    };
  }
  const latest = entries[0];
  return {
    hasRecords: true,
    entries,
    latest,
    summaryLine: `${latest.headerLabel} ${latest.icon} ${latest.shortLabel}（${latest.authorName}）`,
    emptyMessage: ''
  };
}

export const RESIDENT_IDLE_ACTIONS = Object.freeze({
  gazeSea: Object.freeze({ id: 'gazeSea', label: '看海', icon: '🌊', effectKey: null, color: '#4e8396', facing: 'down' }),
  smellFlower: Object.freeze({ id: 'smellFlower', label: '聞花', icon: '✿', effectKey: 'sparkle', color: '#df8c96', facing: 'down' }),
  stretch: Object.freeze({ id: 'stretch', label: '伸懶腰', icon: '✨', effectKey: 'sparkle', color: '#e5a446', facing: null }),
  yawn: Object.freeze({ id: 'yawn', label: '打哈欠', icon: '☁', effectKey: null, color: '#73859c', facing: null })
});

export const BEAR_IDLE_PROFILES = Object.freeze({
  'bear-01': Object.freeze(['gazeSea', 'stretch', 'smellFlower']),
  'bear-02': Object.freeze(['yawn', 'gazeSea', 'stretch']),
  'bear-03': Object.freeze(['smellFlower', 'gazeSea', 'stretch']),
  'bear-04': Object.freeze(['gazeSea', 'yawn', 'smellFlower']),
  'bear-05': Object.freeze(['stretch', 'smellFlower', 'gazeSea'])
});

const IDLE_ACTION_CYCLE_MINUTES = 8;

export function deriveResidentIdleAction(bearOrId, state = {}, options = {}) {
  const bearId = typeof bearOrId === 'string' ? bearOrId : bearOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  if (options?.isMoving || options?.seated || options?.sleeping) return null;

  const day = Number.isInteger(state?.day) && state.day >= 1 ? state.day : 1;
  const minutes = normalizeScheduleMinutes(state?.minutes);
  const totalMinutes = (day - 1) * 1440 + minutes;
  const slot = Math.floor(totalMinutes / IDLE_ACTION_CYCLE_MINUTES);
  const phase = (totalMinutes % IDLE_ACTION_CYCLE_MINUTES) / IDLE_ACTION_CYCLE_MINUTES;
  const bearNum = Number(bearId.split('-')[1]) || 1;

  if ((slot + bearNum * 2) % 3 === 0) return null;

  const pool = [...(BEAR_IDLE_PROFILES[bearId] ?? BEAR_IDLE_PROFILES['bear-01'])];
  const room = typeof options?.room === 'string' ? options.room : 'island';
  const weather = typeof state?.weather === 'string' ? state.weather : 'sunny';
  if (room === 'beach' || room === 'harbor') pool.unshift('gazeSea');
  else if (room === 'park' || room === 'home-3') pool.unshift('smellFlower');
  if (weather === 'rain') {
    for (let i = 0; i < pool.length; i++) {
      if (pool[i] === 'smellFlower') pool[i] = 'yawn';
    }
  }

  const pickIdx = (slot + bearNum * 3) % pool.length;
  const actionId = pool[pickIdx];
  const meta = RESIDENT_IDLE_ACTIONS[actionId] ?? RESIDENT_IDLE_ACTIONS.stretch;
  return {
    bearId,
    actionId: meta.id,
    icon: meta.icon,
    effectKey: meta.effectKey,
    color: meta.color,
    preferredFacing: meta.facing,
    slot,
    phase
  };
}

export function evaluateResidentIdlePose(idleAction, timeMs = 0, seed = 0) {
  if (!idleAction) {
    const breath = 1 + Math.sin((Number.isFinite(timeMs) ? timeMs : 0) * 0.002 + seed) * 0.012;
    return {
      scaleX: 1,
      scaleY: +breath.toFixed(4),
      angle: 0,
      facing: null,
      active: false
    };
  }
  const p = Number.isFinite(idleAction.phase) ? Math.max(0, Math.min(1, idleAction.phase)) : 0;
  const bell = Math.sin(p * Math.PI);
  const sway = Math.sin(p * Math.PI * 2);

  if (idleAction.actionId === 'gazeSea') {
    return {
      scaleX: 1,
      scaleY: +(1 + 0.022 * bell).toFixed(4),
      angle: +(1.6 * sway).toFixed(3),
      facing: idleAction.preferredFacing,
      active: true
    };
  }
  if (idleAction.actionId === 'smellFlower') {
    return {
      scaleX: +(1 + 0.03 * bell).toFixed(4),
      scaleY: +(1 - 0.045 * bell).toFixed(4),
      angle: +(-1.8 * bell).toFixed(3),
      facing: idleAction.preferredFacing,
      active: true
    };
  }
  if (idleAction.actionId === 'stretch') {
    return {
      scaleX: +(1 - 0.038 * bell).toFixed(4),
      scaleY: +(1 + 0.055 * bell).toFixed(4),
      angle: +(2.6 * sway).toFixed(3),
      facing: null,
      active: true
    };
  }
  return {
    scaleX: +(1 + 0.042 * bell).toFixed(4),
    scaleY: +(1 - 0.048 * bell).toFixed(4),
    angle: +(-1.8 * bell).toFixed(3),
    facing: null,
    active: true
  };
}

export const WHEREABOUTS_AREA_INFO = Object.freeze({
  island: Object.freeze({ icon: '🌿', label: '島上散步' }),
  park: Object.freeze({ icon: '🏃', label: '環島操場' }),
  beach: Object.freeze({ icon: '🏖️', label: '海邊沙灘' }),
  cafe: Object.freeze({ icon: '☕', label: '咖啡廳' }),
  bakery: Object.freeze({ icon: '🥐', label: '麵包店' }),
  grocer: Object.freeze({ icon: '🧺', label: '雜貨店' }),
  'clothing-shop': Object.freeze({ icon: '🧣', label: '服裝店' }),
  hall: Object.freeze({ icon: '🏛️', label: '市政廳' }),
  'hall-2f': Object.freeze({ icon: '📋', label: '市政廳 2F' }),
  'hall-3f': Object.freeze({ icon: '👑', label: '市長辦公室' }),
  lighthouse: Object.freeze({ icon: '🗼', label: '燈塔' }),
  harbor: Object.freeze({ icon: '⛵', label: '港口' }),
  home: Object.freeze({ icon: '🏠', label: '小熊住宅' }),
  'home-2': Object.freeze({ icon: '🏠', label: '海風木屋' }),
  'home-3': Object.freeze({ icon: '🪴', label: '花葉木屋' }),
  'home-4': Object.freeze({ icon: '📚', label: '書香木屋' }),
  'home-5': Object.freeze({ icon: '🧵', label: '拼布木屋' })
});

const WHEREABOUTS_PERIOD_ICONS = Object.freeze({
  morning: '☀️',
  afternoon: '☀️',
  evening: '🌅',
  night: '🌙'
});

export function residentWhereaboutsFor(bearOrId, state = {}, schedulesOverride) {
  const bearId = typeof bearOrId === 'string' ? bearOrId : bearOrId?.id;
  if (typeof bearId !== 'string' || !VALID_BEAR_IDS.has(bearId)) return null;
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const bearName = LETTER_BEAR_NAMES[bearId] ?? '小熊';
  const period = periodFromMinutes(normalizeScheduleMinutes(safeState.minutes));
  const periodIcon = WHEREABOUTS_PERIOD_ICONS[period] ?? '☀️';

  if (safeState.player === bearId) {
    return {
      bearId,
      bearName,
      isPlayer: true,
      room: typeof safeState.room === 'string' && Object.hasOwn(WHEREABOUTS_AREA_INFO, safeState.room) ? safeState.room : 'island',
      areaIcon: '🐾',
      areaLabel: '目前主角',
      period,
      periodIcon,
      source: 'player',
      isRaining: safeState.weather === 'rain',
      summaryLine: `🐾 ${bearName}（你）｜陪在身邊`
    };
  }

  let act = null;
  try {
    act = residentActivityFor(bearId, safeState, schedulesOverride);
  } catch {
    act = null;
  }
  const rawRoom = typeof act?.room === 'string' ? act.room : 'island';
  const room = Object.hasOwn(WHEREABOUTS_AREA_INFO, rawRoom) ? rawRoom : 'island';
  const info = WHEREABOUTS_AREA_INFO[room] ?? WHEREABOUTS_AREA_INFO.island;
  const isRaining = act?.source === 'rain';
  const rainSuffix = isRaining ? ' ☔' : '';
  return {
    bearId,
    bearName,
    isPlayer: false,
    room,
    areaIcon: info.icon,
    areaLabel: info.label,
    period,
    periodIcon,
    source: act?.source ?? 'fallback',
    isRaining,
    summaryLine: `${periodIcon} ${bearName}｜${info.icon} ${info.label}${rainSuffix}`
  };
}

export function buildResidentWhereaboutsList(state = {}, options = {}) {
  const safeState = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  const period = periodFromMinutes(normalizeScheduleMinutes(safeState.minutes));
  const periodIcon = WHEREABOUTS_PERIOD_ICONS[period] ?? '☀️';
  const bearOrder = ['bear-01', 'bear-02', 'bear-03', 'bear-04', 'bear-05'];
  const entries = bearOrder
    .map(id => residentWhereaboutsFor(id, safeState, options?.schedules))
    .filter(Boolean);
  return {
    period,
    periodIcon,
    entries,
    drawerLines: entries.map(e => e.summaryLine)
  };
}
