import { createElectionState, playerPollSummary, repeatMultiplier, runCampaignActivity, getCampaignEventForDay, resolveCampaignEvent } from './election.js?v=85';

export function mountElectionUi(modal, campaign, { asset, playSound, onResult, onDayChange, onClose } = {}) {
  if (!modal || !campaign) return { open: () => {}, close: () => {} };

  let state = createElectionState(campaign, null);
  let subChoice = null; // null | 'policy' | 'villager'
  let revealTimer = null;
  let revealCount = 0;
  let savedThisRun = false;

  const syncDay = () => {
    onDayChange?.(state.phase === 'campaign' ? state.day : 0);
  };

  const emitResult = () => {
    if (savedThisRun || !state.results) return;
    savedThisRun = true;
    onDayChange?.(0);
    onResult?.(state.results, state);
  };

  const stopReveal = () => {
    if (revealTimer) {
      clearInterval(revealTimer);
      revealTimer = null;
    }
  };

  const imgSrc = path => (asset ? asset(path) : path);
  const policyById = id => campaign.policies.find(p => p.id === id);
  const shortPolicy = { park: '公園綠地', library: '圖書館', transit: '環島交通', festival: '節慶市集', cafe: '咖啡麵包', eco: '海灣清潔' };
  const shortPolicyName = p => shortPolicy[p.id] ?? p.name;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const close = () => {
    stopReveal();
    onDayChange?.(0);
    if (modal.open) modal.close();
    onClose?.();
  };

  const resetCampaign = (toPhase = 'select') => {
    stopReveal();
    subChoice = null;
    revealCount = 0;
    savedThisRun = false;
    state = createElectionState(campaign, null);
    state.phase = toPhase;
    syncDay();
    render();
  };

  const open = () => {
    syncDay();
    if (state.phase === 'voting' && !revealTimer && !savedThisRun) {
      if (!modal.open) modal.showModal();
      startVotingReveal();
      return;
    }
    render();
    if (!modal.open) modal.showModal();
  };

  const buildHeader = (titleText, showControls = true) => {
    const head = el('div', 'el-head');
    const title = el('h2', 'el-title', titleText);
    title.id = 'election-title';
    head.appendChild(title);
    const right = el('div', 'el-head-actions');
    if (showControls) {
      const resetBtn = el('button', 'el-btn el-btn-ghost', '🔄 重新開始');
      resetBtn.type = 'button';
      resetBtn.onclick = () => {
        playSound?.('page');
        resetCampaign('select');
      };
      right.appendChild(resetBtn);
    }
    const exitBtn = el('button', 'el-btn el-btn-ghost', '🏝️ 回小熊島');
    exitBtn.type = 'button';
    exitBtn.onclick = () => {
      playSound?.('page');
      close();
    };
    right.appendChild(exitBtn);
    head.appendChild(right);
    return head;
  };

  const renderTitle = root => {
    root.appendChild(buildHeader(campaign.title, false));
    const hero = el('div', 'el-hero');
    const hostImg = document.createElement('img');
    hostImg.src = imgSrc(campaign.host.portrait);
    hostImg.alt = campaign.host.name;
    hostImg.className = 'el-host-img';
    const box = el('div', 'el-hero-text');
    box.append(
      el('div', 'el-kicker', campaign.host.name),
      el('p', 'el-intro', campaign.host.intro)
    );
    const rules = el('ul', 'el-rules');
    for (const line of [
      '🐻 從 3 位各具性格與政見的小熊中挑選 1 位代表參選。',
      '📅 競選共 3 天，每天選擇 1 項活動爭取 6 位島民的支持。',
      '💡 每位島民都有喜歡與討厭的政見，一直重複同個活動會讓大家聽膩喔！',
      '🗳️ 第 3 天結束進入開票，得票最高的小熊將成為下一任小熊島島長！'
    ]) {
      rules.appendChild(el('li', '', line));
    }
    box.appendChild(rules);
    hero.append(hostImg, box);
    root.appendChild(hero);

    const actions = el('div', 'el-center-actions');
    const startBtn = el('button', 'el-btn el-btn-primary el-btn-lg', '🗳️ 開始選戰');
    startBtn.type = 'button';
    startBtn.id = 'election-start-btn';
    startBtn.onclick = () => {
      playSound?.('collect');
      savedThisRun = false;
      state = createElectionState(campaign, null);
      state.phase = 'select';
      render();
    };
    actions.appendChild(startBtn);
    root.appendChild(actions);
  };

  const renderSelect = root => {
    root.appendChild(buildHeader('選擇你的島長候選人', false));
    root.appendChild(el('p', 'el-sub', '三位小熊各有不同的 3 項政見與個性，會影響島民第一印象與各活動的共鳴度。'));
    const grid = el('div', 'el-cand-grid');
    for (const cand of campaign.candidates) {
      const card = el('div', 'el-cand-card');
      const img = document.createElement('img');
      img.src = imgSrc(cand.portrait);
      img.alt = cand.name;
      img.className = 'el-cand-img';

      const name = el('h3', 'el-cand-name', cand.name);
      const pers = el('p', 'el-cand-pers', cand.personality);
      const slogan = el('p', 'el-cand-slogan', '「' + cand.slogan + '」');

      const polList = el('div', 'el-pol-tags');
      for (const pid of cand.policies) {
        const pol = policyById(pid);
        if (pol) polList.appendChild(el('span', 'el-tag', pol.icon + ' ' + pol.name));
      }

      const initRow = el('div', 'el-init-row', '初始民意基準：' + cand.initialSupport + '%');
      const pickBtn = el('button', 'el-btn el-btn-primary', '選擇 ' + cand.name + ' 參選');
      pickBtn.type = 'button';
      pickBtn.dataset.candidate = cand.id;
      pickBtn.onclick = () => {
        playSound?.('collect');
        savedThisRun = false;
        state = createElectionState(campaign, cand.id);
        subChoice = null;
        syncDay();
        render();
      };
      card.append(img, name, pers, slogan, polList, initRow, pickBtn);
      grid.appendChild(card);
    }
    root.appendChild(grid);
  };

  const handleActivity = (activityId, optionId = null) => {
    runCampaignActivity(state, campaign, activityId, optionId);
    subChoice = null;
    syncDay();
    playSound?.(state.lastReport?.deltas?.some(d => d.delta >= 10) ? 'collect' : 'page');
    if (state.phase === 'voting') {
      revealCount = 0;
      startVotingReveal();
    } else {
      render();
    }
  };

  const startVotingReveal = () => {
    stopReveal();
    render();
    const total = state.results?.ballots?.length ?? 6;
    revealTimer = setInterval(() => {
      if (state.phase !== 'voting') return stopReveal();
      revealCount += 1;
      playSound?.('ding');
      if (revealCount >= total) {
        stopReveal();
        state.phase = 'result';
        emitResult();
        playSound?.(state.results?.playerWon ? 'finish' : 'collect');
      }
      render();
    }, 520);
  };

  const renderCampaign = root => {
    const player = campaign.candidates.find(c => c.id === state.playerId);
    const poll = playerPollSummary(state, campaign);
    root.appendChild(buildHeader('第 ' + state.day + ' / ' + state.totalDays + ' 天 · 競選衝刺'));

    // Top status banner
    const bar = el('div', 'el-status-bar');
    const me = el('div', 'el-me-badge');
    const pImg = document.createElement('img');
    pImg.src = imgSrc(player.portrait);
    pImg.alt = player.name;
    me.append(pImg, el('span', '', '參選人：' + player.name));
    bar.appendChild(me);

    const polls = el('div', 'el-poll-chips');
    for (const c of campaign.candidates) {
      const chip = el('span', 'el-poll-chip' + (c.id === state.playerId ? ' is-me' : ''),
        c.name + ' 預估 ' + poll.projectedVotes[c.id] + ' 票（均 ' + poll.avg[c.id] + '）');
      polls.appendChild(chip);
    }
    bar.appendChild(polls);
    root.appendChild(bar);

    // Daily island campaign event
    const campEv = getCampaignEventForDay(state, campaign);
    if (campEv) {
      const evBox = el('div', 'el-event-box' + (campEv.handled ? ' is-done' : ''));
      evBox.appendChild(el('strong', 'el-event-title', campEv.icon + ' 島上突發動態：' + campEv.title));
      if (!campEv.handled) {
        evBox.appendChild(el('p', 'el-event-summary', campEv.summary));
        const evBtns = el('div', 'el-event-actions');
        campEv.choices.forEach((ch, idx) => {
          const btn = el('button', 'el-event-btn', ch.label);
          btn.type = 'button';
          btn.dataset.choiceIndex = String(idx);
          btn.onclick = () => {
            resolveCampaignEvent(state, campaign, idx);
            playSound?.('collect');
            render();
          };
          evBtns.appendChild(btn);
        });
        evBox.appendChild(evBtns);
      } else if (state.lastEventNote) {
        evBox.appendChild(el('p', 'el-event-done', '✓ ' + state.lastEventNote));
      }
      root.appendChild(evBox);
    }

    // Report of previous day
    if (state.lastReport) {
      const rep = state.lastReport;
      const box = el('div', 'el-report');
      box.appendChild(el('strong', '', '📰 第 ' + rep.day + ' 天戰報：' + rep.chosenLabel + (rep.fatigueNote || '')));
      const pills = el('div', 'el-report-deltas');
      for (const d of rep.deltas) {
        const cls = d.delta > 0 ? 'up' : d.delta < 0 ? 'down' : 'flat';
        const sign = d.delta > 0 ? '+' + d.delta : String(d.delta);
        const item = el('span', 'el-delta ' + cls, d.name + ' ' + sign);
        item.title = d.quote;
        pills.appendChild(item);
      }
      box.appendChild(pills);
      const bestLine = rep.deltas.find(d => d.delta >= 10) ?? rep.deltas.find(d => d.delta < 0) ?? rep.deltas[0];
      if (bestLine) box.appendChild(el('p', 'el-report-quote', bestLine.name + '：「' + bestLine.quote + '」'));
      if (rep.rivalUpdates?.length) {
        box.appendChild(el('p', 'el-rivals-note', '對手動態：' + rep.rivalUpdates.join('；')));
      }
      root.appendChild(box);
    }

    const layout = el('div', 'el-campaign-grid');

    // Left: 6 villagers
    const left = el('div', 'el-villager-col');
    left.appendChild(el('h3', 'el-sec-title', '6 位島民動態與支持度'));
    const vGrid = el('div', 'el-v-grid');
    for (const v of state.villagers) {
      const card = el('div', 'el-v-card');
      const vTop = el('div', 'el-v-top');
      const vImg = document.createElement('img');
      vImg.src = imgSrc(v.portrait);
      vImg.alt = v.name;
      vImg.className = 'el-v-img';
      const vMeta = el('div', 'el-v-meta');
      vMeta.append(el('strong', '', v.name), el('span', 'el-v-role', v.role));
      vTop.append(vImg, vMeta);

      const prefs = el('div', 'el-v-prefs');
      for (const lid of v.likes) {
        const p = policyById(lid);
        if (p) prefs.appendChild(el('span', 'el-pref like', '♥ ' + p.icon + ' ' + shortPolicyName(p)));
      }
      for (const did of v.dislikes) {
        const p = policyById(did);
        if (p) prefs.appendChild(el('span', 'el-pref dislike', '✕ ' + p.icon + ' ' + shortPolicyName(p)));
      }

      const bars = el('div', 'el-v-bars');
      const topCand = campaign.candidates.reduce((b, c) => (v.supports[c.id] > v.supports[b.id] ? c : b), campaign.candidates[0]);
      for (const c of campaign.candidates) {
        const val = v.supports[c.id];
        const row = el('div', 'el-bar-row' + (c.id === state.playerId ? ' is-me' : ''));
        const lbl = el('span', 'el-bar-lbl', c.name);
        const track = el('div', 'el-bar-track');
        const fill = el('div', 'el-bar-fill' + (c.id === state.playerId ? ' is-me' : ' is-rival'));
        fill.style.width = val + '%';
        track.appendChild(fill);
        const num = el('span', 'el-bar-num', String(val));
        row.append(lbl, track, num);
        bars.appendChild(row);
      }
      const lead = el('div', 'el-v-lead' + (topCand.id === state.playerId ? ' mine' : ''),
        topCand.id === state.playerId ? '✓ 目前傾向投給你' : '目前傾向：' + topCand.name);

      card.append(vTop, el('p', 'el-v-pers', v.personality), prefs, bars, lead);
      vGrid.appendChild(card);
    }
    left.appendChild(vGrid);

    // Right: Daily activities (or target sub-selector)
    const right = el('div', 'el-act-col');
    if (subChoice === 'policy') {
      right.appendChild(el('h3', 'el-sec-title', '📢 選擇政見發表會主題'));
      right.appendChild(el('p', 'el-sub', '標記「★ 我方政見」者演說效果更有說服力！'));
      for (const pol of campaign.policies) {
        const isMine = player.policies.includes(pol.id);
        const btn = el('button', 'el-act-btn' + (isMine ? ' is-featured' : ''));
        btn.type = 'button';
        btn.dataset.policy = pol.id;
        btn.append(
          el('strong', '', pol.icon + ' ' + pol.name + (isMine ? '（★ 我方政見）' : '')),
          el('span', '', pol.desc)
        );
        btn.onclick = () => handleActivity('speech', pol.id);
        right.appendChild(btn);
      }
      const back = el('button', 'el-btn el-btn-ghost', '← 返回選擇其他活動');
      back.type = 'button';
      back.onclick = () => { subChoice = null; render(); };
      right.appendChild(back);
    } else if (subChoice === 'villager') {
      right.appendChild(el('h3', 'el-sec-title', '🏡 選擇要逐戶拜訪的島民'));
      right.appendChild(el('p', 'el-sub', '挑選目前票數接近、還沒傾心給你的島民，能一口氣拉近感情！'));
      for (const v of state.villagers) {
        const btn = el('button', 'el-act-btn');
        btn.type = 'button';
        btn.dataset.villager = v.id;
        const myVal = v.supports[state.playerId];
        btn.append(
          el('strong', '', '拜訪 ' + v.name + '（我方支持度 ' + myVal + '）'),
          el('span', '', '喜歡：' + v.likes.map(l => policyById(l)?.name).join('、'))
        );
        btn.onclick = () => handleActivity('visit', v.id);
        right.appendChild(btn);
      }
      const back = el('button', 'el-btn el-btn-ghost', '← 返回選擇其他活動');
      back.type = 'button';
      back.onclick = () => { subChoice = null; render(); };
      right.appendChild(back);
    } else {
      right.appendChild(el('h3', 'el-sec-title', '選擇第 ' + state.day + ' 天的競選活動'));
      for (const act of campaign.activities) {
        const used = state.activityCounts[act.id] ?? 0;
        const mult = repeatMultiplier(state, act.id);
        const btn = el('button', 'el-act-btn');
        btn.type = 'button';
        btn.dataset.activity = act.id;
        const note = used > 0 ? ' · 已舉辦 ' + used + ' 次（效果 ' + Math.round(mult * 100) + '%）' : '';
        btn.append(
          el('strong', '', act.icon + ' ' + act.name + note),
          el('span', '', act.summary)
        );
        btn.onclick = () => {
          if (act.needsTarget) {
            playSound?.('page');
            subChoice = act.needsTarget;
            render();
          } else {
            handleActivity(act.id);
          }
        };
        right.appendChild(btn);
      }
    }

    layout.append(left, right);
    root.appendChild(layout);
  };

  const renderVotingAndResult = root => {
    const res = state.results;
    const isResult = state.phase === 'result';
    const shownBallots = isResult ? res.ballots : res.ballots.slice(0, revealCount);

    root.appendChild(buildHeader(isResult ? '🎊 選舉結果揭曉！' : '🗳️ 小熊島投票開票現場'));

    // Tally so far
    const tallyMap = Object.fromEntries(campaign.candidates.map(c => [c.id, 0]));
    for (const b of shownBallots) tallyMap[b.candidateId] += 1;
    const castCount = Math.max(1, shownBallots.length);

    if (isResult) {
      const banner = el('div', 'el-winner-banner' + (res.playerWon ? ' won' : ''));
      const wImg = document.createElement('img');
      wImg.src = imgSrc(res.winner.portrait);
      wImg.alt = res.winner.name;
      wImg.className = 'el-winner-img';
      const wText = el('div', 'el-winner-text');
      wText.append(
        el('div', 'el-kicker', res.playerWon ? '🏆 恭喜你成功當選下一任島長！' : '🗳️ 開票完成 · 下一任島長誕生'),
        el('h3', '', '新任島長：' + res.winner.name),
        el('p', '', '「' + res.winner.victoryLine + '」')
      );
      banner.append(wImg, wText);
      if (res.playerWon) {
        const confetti = el('div', 'el-confetti', '🎉 ✿ 🎊 ✨ 🎈');
        banner.appendChild(confetti);
      }
      root.appendChild(banner);
    }

    // Scoreboard rows
    const board = el('div', 'el-tally-board');
    const order = isResult
      ? res.standings
      : campaign.candidates.map(c => ({
          candidate: c,
          votes: tallyMap[c.id],
          rate: shownBallots.length ? Math.round((tallyMap[c.id] / castCount) * 100) : 0
        }));

    for (const row of order) {
      const card = el('div', 'el-tally-row' + (row.candidate.id === state.playerId ? ' is-me' : ''));
      const cImg = document.createElement('img');
      cImg.src = imgSrc(row.candidate.portrait);
      cImg.alt = row.candidate.name;
      const meta = el('div', 'el-tally-meta');
      meta.append(
        el('strong', '', row.candidate.name + (isResult && row.candidate.id === res.winner.id ? ' 👑 當選' : '')),
        el('span', '', row.votes + ' 票（得票率 ' + row.rate + '%）' + (isResult && Number.isFinite(row.avgSupport) ? ' · 平均支持度 ' + row.avgSupport + '%' : ''))
      );
      const track = el('div', 'el-bar-track el-tally-track');
      const fill = el('div', 'el-bar-fill' + (row.candidate.id === state.playerId ? ' is-me' : ' is-rival'));
      fill.style.width = row.rate + '%';
      track.appendChild(fill);
      meta.appendChild(track);
      card.append(cImg, meta);
      board.appendChild(card);
    }
    root.appendChild(board);

    // Ballots log
    const log = el('div', 'el-ballot-log');
    log.appendChild(el('h3', 'el-sec-title', '唱票紀錄（' + shownBallots.length + ' / ' + res.ballots.length + ' 票）'));
    const list = el('div', 'el-ballot-grid');
    for (const b of shownBallots) {
      const item = el('div', 'el-ballot-item');
      const img = document.createElement('img');
      img.src = imgSrc(b.villagerPortrait);
      img.alt = b.villagerName;
      const txt = el('div', '');
      txt.append(
        el('strong', '', b.villagerName + ' → 投給 ' + b.candidateName),
        el('p', '', b.line)
      );
      item.append(img, txt);
      list.appendChild(item);
    }
    log.appendChild(list);
    root.appendChild(log);

    const foot = el('div', 'el-center-actions');
    if (!isResult) {
      const skip = el('button', 'el-btn el-btn-primary', '⚡ 立即看完整開票結果');
      skip.type = 'button';
      skip.id = 'election-skip-btn';
      skip.onclick = () => {
        stopReveal();
        revealCount = res.ballots.length;
        state.phase = 'result';
        emitResult();
        playSound?.(res.playerWon ? 'finish' : 'collect');
        render();
      };
      foot.appendChild(skip);
    } else {
      const replay = el('button', 'el-btn el-btn-primary', '🔄 再玩一場選戰');
      replay.type = 'button';
      replay.id = 'election-replay-btn';
      replay.onclick = () => {
        playSound?.('collect');
        resetCampaign('select');
      };
      const back = el('button', 'el-btn el-btn-ghost', '🏝️ 回到小熊島散步');
      back.type = 'button';
      back.onclick = () => close();
      foot.append(replay, back);
    }
    root.appendChild(foot);
  };

  function render() {
    const wrap = el('div', 'el-wrap');
    if (state.phase === 'title') renderTitle(wrap);
    else if (state.phase === 'select') renderSelect(wrap);
    else if (state.phase === 'campaign') renderCampaign(wrap);
    else renderVotingAndResult(wrap);
    modal.replaceChildren(wrap);
  }

  modal.addEventListener('click', e => {
    if (e.target === modal) close();
  });
  modal.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });

  return { open, close, getState: () => state, reset: resetCampaign };
}
