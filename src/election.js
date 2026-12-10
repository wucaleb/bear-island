export function clampSupport(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function createElectionState(campaign, candidateId = null) {
  const villagers = campaign.villagers.map(v => ({
    ...v,
    supports: Object.fromEntries(
      campaign.candidates.map(c => [c.id, clampSupport(v.initialSupports?.[c.id] ?? c.initialSupport ?? 35)])
    )
  }));
  return {
    phase: candidateId ? 'campaign' : 'title', // title | select | campaign | voting | result
    day: 1,
    totalDays: campaign.totalDays ?? 3,
    playerId: candidateId,
    activityCounts: {},
    lastActivityId: null,
    eventHandledDays: [],
    lastEventNote: null,
    history: [],
    lastReport: null,
    villagers,
    results: null
  };
}

export function getCampaignEventForDay(state, campaign) {
  const ev = campaign.events?.find(e => e.day === state.day);
  if (!ev) return null;
  const player = campaign.candidates.find(c => c.id === state.playerId);
  let dynamicSummary = ev.summary;
  if (state.day === 1 && player?.policies.includes('park')) {
    dynamicSummary += '（這剛好符合你的「公園與綠地」政見！）';
  } else if (state.day === 2) {
    const rivals = campaign.candidates.filter(c => c.id !== state.playerId);
    if (rivals.length >= 2) {
      dynamicSummary = rivals[0].name + '與' + rivals[1].name + '正在廣場交換彼此政見想法，島民們正仔細比較誰的主張最貼心。';
    }
  } else if (state.day === 3) {
    const undecided = state.villagers.reduce((best, v) => {
      const vals = Object.values(v.supports).sort((a, b) => b - a);
      const gap = (vals[0] ?? 0) - (vals[1] ?? 0);
      return gap < best.gap ? { v, gap } : best;
    }, { v: state.villagers[0], gap: 999 }).v;
    if (undecided) {
      dynamicSummary = undecided.name + '笑著說：「' + undecided.dialogues.neutral + '」大家都在期待明天開票。';
    }
  }
  return {
    ...ev,
    summary: dynamicSummary,
    handled: state.eventHandledDays?.includes(state.day) ?? false
  };
}

export function resolveCampaignEvent(state, campaign, choiceIndex = 0) {
  if (state.phase !== 'campaign' || !state.playerId) return null;
  const ev = getCampaignEventForDay(state, campaign);
  if (!ev || ev.handled) return null;
  const choice = ev.choices?.[choiceIndex] ?? ev.choices?.[0];
  if (!choice) return null;
  const player = campaign.candidates.find(c => c.id === state.playerId);

  let targetSet;
  if (choice.targetPolicies === 'player') {
    targetSet = new Set(player?.policies ?? []);
  } else if (choice.targetPolicies === 'swing') {
    const swing = [...state.villagers].sort((a, b) => {
      const sa = Math.abs((a.supports[state.playerId] ?? 0) - 50);
      const sb = Math.abs((b.supports[state.playerId] ?? 0) - 50);
      return sa - sb;
    }).slice(0, 2).map(v => v.id);
    const affected = [];
    for (const v of state.villagers) {
      if (swing.includes(v.id)) {
        const before = v.supports[state.playerId];
        v.supports[state.playerId] = clampSupport(before + choice.boost);
        affected.push(v.name + ' +' + (v.supports[state.playerId] - before));
      }
    }
    state.eventHandledDays = [...(state.eventHandledDays ?? []), state.day];
    state.lastEventNote = ev.icon + ' 「' + choice.label + '」：與搖擺中的島民深聊（' + affected.join('、') + '）';
    return state.lastEventNote;
  } else {
    targetSet = new Set(choice.targetPolicies ?? []);
  }

  const affected = [];
  for (const v of state.villagers) {
    if (v.likes.some(p => targetSet.has(p))) {
      const before = v.supports[state.playerId];
      v.supports[state.playerId] = clampSupport(before + choice.boost);
      affected.push(v.name + ' +' + (v.supports[state.playerId] - before));
    }
  }
  state.eventHandledDays = [...(state.eventHandledDays ?? []), state.day];
  state.lastEventNote = ev.icon + ' 「' + choice.label + '」' + (affected.length ? '：' + affected.join('、') : '：島民點頭記下了你的想法');
  return state.lastEventNote;
}

export function villagerFavoriteCandidate(villager, candidates, playerId) {
  let best = candidates[0];
  let bestScore = -1;
  const playerPolicies = new Set(candidates.find(c => c.id === playerId)?.policies ?? []);
  for (const cand of candidates) {
    const sc = villager.supports[cand.id] ?? 0;
    const matchCount = cand.policies.filter(p => villager.likes.includes(p)).length;
    const candBonus = sc + matchCount * 0.01 + (cand.id === playerId && playerPolicies.size ? 0.001 : 0);
    if (candBonus > bestScore) {
      bestScore = candBonus;
      best = cand;
    }
  }
  return best;
}

export function playerPollSummary(state, campaign) {
  const candidates = campaign.candidates;
  const totals = Object.fromEntries(candidates.map(c => [c.id, 0]));
  const projectedVotes = Object.fromEntries(candidates.map(c => [c.id, 0]));
  for (const v of state.villagers) {
    for (const c of candidates) totals[c.id] += v.supports[c.id] ?? 0;
    const fav = villagerFavoriteCandidate(v, candidates, state.playerId);
    projectedVotes[fav.id] += 1;
  }
  const n = Math.max(1, state.villagers.length);
  const avg = Object.fromEntries(candidates.map(c => [c.id, Math.round(totals[c.id] / n)]));
  return { avg, projectedVotes };
}

export function repeatMultiplier(state, activityId) {
  const used = state.activityCounts[activityId] ?? 0;
  const consecutive = state.lastActivityId === activityId;
  if (used === 0) return 1.0;
  if (used === 1) return consecutive ? 0.5 : 0.65;
  return consecutive ? 0.25 : 0.35;
}

export function runCampaignActivity(state, campaign, activityId, optionId = null) {
  if (state.phase !== 'campaign' || !state.playerId) {
    throw new Error('Cannot run activity outside campaign phase');
  }
  const act = campaign.activities.find(a => a.id === activityId);
  const player = campaign.candidates.find(c => c.id === state.playerId);
  if (!act || !player) throw new Error('Invalid activity or candidate');

  const usedCount = state.activityCounts[activityId] ?? 0;
  const mult = repeatMultiplier(state, activityId);
  const fatigueNote = usedCount > 0
    ? '（重複舉辦「' + act.name + '」，島民新鮮感降至 ' + Math.round(mult * 100) + '%）'
    : '';

  const deltas = [];
  let chosenLabel = act.name;

  for (const v of state.villagers) {
    let delta = 0;
    let quote = v.dialogues.neutral;
    let mood = 'neutral';

    if (activityId === 'speech') {
      const policyId = optionId && campaign.policies.some(p => p.id === optionId)
        ? optionId
        : player.policies[0];
      const pol = campaign.policies.find(p => p.id === policyId);
      chosenLabel = act.name + '（主題：' + (pol?.name ?? policyId) + '）';
      const aligned = player.policies.includes(policyId) ? 1.15 : 0.9;
      if (v.likes.includes(policyId)) {
        delta = Math.round(16 * aligned * mult);
        quote = v.dialogues.happy;
        mood = 'happy';
      } else if (v.dislikes.includes(policyId)) {
        delta = -6;
        quote = v.dialogues.unhappy;
        mood = 'unhappy';
      } else {
        delta = Math.round(4 * mult);
      }
    } else if (activityId === 'cleanup') {
      if (v.likes.includes('eco') || v.likes.includes('park')) {
        delta = Math.round(14 * mult);
        quote = v.dialogues.happy;
        mood = 'happy';
      } else {
        delta = Math.round(5 * mult);
      }
    } else if (activityId === 'tea') {
      if (v.likes.includes('cafe') || v.likes.includes('library') || v.likes.includes('park')) {
        delta = Math.round(11 * mult);
        quote = v.dialogues.happy;
        mood = 'happy';
      } else {
        delta = Math.round(6 * mult);
      }
    } else if (activityId === 'visit') {
      const targetId = optionId && state.villagers.some(x => x.id === optionId)
        ? optionId
        : state.villagers[0].id;
      const targetV = state.villagers.find(x => x.id === targetId);
      chosenLabel = act.name + '（拜訪：' + (targetV?.name ?? '') + '）';
      if (v.id === targetId) {
        const sharesPolicy = player.policies.some(p => v.likes.includes(p));
        delta = Math.round((sharesPolicy ? 20 : 15) * mult);
        quote = v.dialogues.happy;
        mood = 'happy';
      } else {
        delta = Math.round(1 * mult);
      }
    } else if (activityId === 'market') {
      if (v.likes.includes('festival') || v.likes.includes('cafe') || v.likes.includes('transit')) {
        delta = Math.round(14 * mult);
        quote = v.dialogues.happy;
        mood = 'happy';
      } else if (v.dislikes.includes('festival')) {
        delta = -5;
        quote = v.dialogues.unhappy;
        mood = 'unhappy';
      } else {
        delta = Math.round(4 * mult);
      }
    }

    // Small penalty if player spams the exact same activity a 3rd time
    if (usedCount >= 2 && delta > 0) delta = Math.max(1, delta - 1);

    const before = v.supports[state.playerId];
    const after = clampSupport(before + delta);
    v.supports[state.playerId] = after;
    deltas.push({ villagerId: v.id, name: v.name, delta: after - before, before, after, quote, mood });
  }

  // Rivals campaign actively so repeating low-impact actions cannot guarantee victory
  const rivalUpdates = [];
  const rivals = campaign.candidates.filter(c => c.id !== state.playerId);
  for (let rIdx = 0; rIdx < rivals.length; rIdx++) {
    const rival = rivals[rIdx];
    const policyFocus = rival.policies[(state.day - 1 + rIdx) % rival.policies.length];
    const pol = campaign.policies.find(p => p.id === policyFocus);
    for (const v of state.villagers) {
      let gain = 3;
      if (v.likes.includes(policyFocus)) gain = 8;
      else if (v.dislikes.includes(policyFocus)) gain = -2;
      v.supports[rival.id] = clampSupport(v.supports[rival.id] + gain);
    }
    rivalUpdates.push(rival.name + ' 走訪廣場宣傳「' + (pol?.name ?? '') + '」');
  }

  state.activityCounts[activityId] = usedCount + 1;
  state.lastActivityId = activityId;

  const report = {
    day: state.day,
    activityId,
    chosenLabel,
    fatigueNote,
    deltas,
    rivalUpdates
  };
  state.history.push(report);
  state.lastReport = report;

  if (state.day >= state.totalDays) {
    state.phase = 'voting';
    state.results = computeElectionResults(state, campaign);
  } else {
    state.day += 1;
  }
  return report;
}

export function computeElectionResults(state, campaign) {
  const candidates = campaign.candidates;
  const tallies = Object.fromEntries(candidates.map(c => [c.id, 0]));
  const avgSupport = Object.fromEntries(candidates.map(c => [c.id, 0]));
  const ballots = [];

  for (const v of state.villagers) {
    const chosen = villagerFavoriteCandidate(v, candidates, state.playerId);
    tallies[chosen.id] += 1;
    ballots.push({
      villagerId: v.id,
      villagerName: v.name,
      villagerPortrait: v.portrait,
      candidateId: chosen.id,
      candidateName: chosen.name,
      supportValue: v.supports[chosen.id],
      line: chosen.id === state.playerId
        ? '「我相信 ' + chosen.name + '！這張票投給你！」'
        : '「這次我決定把票投給更有共鳴的 ' + chosen.name + '。」'
    });
    for (const c of candidates) avgSupport[c.id] += v.supports[c.id];
  }

  const totalVotes = Math.max(1, ballots.length);
  const standings = candidates.map(c => ({
    candidate: c,
    votes: tallies[c.id],
    rate: Math.round((tallies[c.id] / totalVotes) * 100),
    avgSupport: Math.round(avgSupport[c.id] / totalVotes)
  })).sort((a, b) => b.votes - a.votes || b.avgSupport - a.avgSupport);

  const winner = standings[0].candidate;
  return {
    ballots,
    standings,
    winner,
    playerWon: winner.id === state.playerId
  };
}
