import { activeMayorPolicies, activePolicyEffectSummaries, POLICY_EFFECT_LABELS, POLICY_SHORT_LABELS, ongoingCampaignNotice, buildElectionScheduleStatus, buildPolicyRallyJournalSummary, buildElectionCeremonyJournalSummary, buildMayorInaugurationJournalSummary, dailyEventForDay, dailySurpriseForDay, getDailySurprises, buildHallCollectionShowcase, buildRaceLeaderboard, formatWalkChallengeStatus, walkChallengeStats, fishMissingHint, treasureMissingHint, pickMissingCollectionHint, getFishCatalogMemorial, getDailyWishJournalSummary, getDailyShopSpecialsSummary, getNotebookLetters, markEventLetterRead, getTomorrowWeatherForecast, buildWeeklyJournalSummary, buildMayorHistoryRecords, SEASON_LENGTH_DAYS, seasonForDay, getHolidayCalendarStatus, getDreamJournalSummary, getIslandDiarySummary, buildResidentWhereaboutsList, BEAR_ROOM_TRACES, MAX_ROOM_TRACES, countRoomTracesSeen, resolveItemImage, resolveGoalImage, resolveClothingImage, getPostcardRecipientOptions, buildPostcardDraft, clothingCategories, clothingItems, clothingItemById, sanitizeWardrobe, sanitizeOutfit, createTryOnSession, previewClothingItem, cancelTryOnSession, confirmTryOnOutfit, equipWardrobeItem, unequipClothingCategory, getClothingShopHighlights, clothingItemsForCatalog } from './activities.js?v=85';
import { paintClothingAccessory } from './walking-art.js?v=036';
import { DEFAULT_SETTINGS, TEXT_SPEED_MS, sanitizeSettings } from './save.js?v=85';

export function bindInterface(state, bears, places, actions) {
  const by = id => document.getElementById(id);
  const details = by('details');
  const panel = by('notebook');
  const toast = by('toast');
  const interact = by('interact');
  const picker = by('character-picker');
  const closePicker = by('picker-close');
  const bearChoices = by('bear-choices');
  const menuToggle = by('menu-toggle');
  const fieldTools = by('field-tools');
  const guide = by('guide');
  const elevator = by('elevator-panel');
  const elevatorTitle = by('elevator-title');
  const elevatorFloors = by('elevator-floors');
  const elevatorClose = by('elevator-close');
  const purpose = by('purpose');
  const detailChoices = by('dialogue-choices');
  const detailArtBox = by('detail-art-box');
  const detailArt = by('detail-art');
  const pageBadge = by('dialogue-page');
  const nextLabel = by('rpg-next-label');
  const runHud = by('run-hud');
  const runStep = by('run-step');
  const runTime = by('run-time');
  const runCancel = by('run-cancel');
  const runStartBtn = by('run-start');
  const mpToggle = by('mp-toggle');
  const mpCount = by('mp-count');
  const mpPanel = by('mp-panel');
  const mpClose = by('mp-close');
  const mpStatus = by('mp-status');
  const mpName = by('mp-name');
  const mpIsland = by('mp-island');
  const mpJoin = by('mp-join');
  const mpCopy = by('mp-copy');
  const mpPeers = by('mp-peers');
  const pickerNote = by('picker-lock-note');
  const chatToggle = by('chat-toggle');
  const chatUnread = by('chat-unread');
  const chatPanel = by('chat-panel');
  const chatClose = by('chat-close');
  const chatRoomMeta = by('chat-room-meta');
  const chatLog = by('chat-log');
  const chatEmpty = by('chat-empty');
  const chatQuick = by('chat-quick');
  const chatForm = by('chat-form');
  const chatInput = by('chat-input');
  const chatPeek = by('chat-peek');
  const cameraQuickBtn = by('camera-quick-btn');
  const photoBtn = by('photo-btn');
  const photoModal = by('photo-modal');
  const photoPreview = by('photo-preview');
  const photoDownload = by('photo-download');
  const photoClose = by('photo-close');
  const photoStamps = by('photo-stamps');
  const photoNote = by('photo-note');
  const photoAlbum = by('photo-album');
  const electionBtn = by('election-btn');
  const electionModal = by('election-modal');
  const leaderboardModal = by('leaderboard-modal');
  const mayorHallModal = by('mayor-hall-modal');
  const mayorHallOpenBtn = by('mayor-hall-open');
  const collectionGalleryModal = by('collection-gallery-modal');
  const postcardModal = by('postcard-modal');
  const wardrobeModal = by('wardrobe-modal');
  const settingsModal = by('settings-modal');
  const settingsBtn = by('settings-btn');
  const settingsClose = by('settings-close');
  const settingsDone = by('settings-done');
  const settingsReset = by('settings-reset');
  const volumeInput = by('setting-volume');
  const volumeVal = by('setting-volume-val');
  const speedGroup = by('setting-speed-group');
  const fontGroup = by('setting-font-group');
  const leaderboardOpenBtn = by('leaderboard-open');
  const bagPills = by('bag-pills');
  const albumCountEl = by('album-count');
  const albumGrid = by('album-grid');
  const albumEmpty = by('album-empty');
  const ovenHud = by('oven-hud');
  const ovenNeedle = by('oven-needle');
  const ovenBake = by('oven-bake');
  const ovenClose = by('oven-close');
  let photoUrl = '';
  let photoFilename = 'bear-island-postcard.png';
  let photoComposer = null;
  let currentPhotoEntry = null;

  const isTyping = () => Boolean(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName));
  const resolveUiAsset = path => {
    if (typeof path !== 'string') return null;
    const trimmed = path.trim();
    if (!trimmed || trimmed.includes('incoming/')) return null;
    return actions.resolveAsset ? actions.resolveAsset(trimmed) : trimmed;
  };
  const makeVisualOrFallback = (rawPath, fallbackText, className, alt = '', onImg = null) => {
    const src = resolveUiAsset(rawPath);
    const makeFallback = () => {
      if (!fallbackText) return document.createComment('no-visual');
      const span = document.createElement('span');
      span.textContent = fallbackText;
      return span;
    };
    if (!src) return makeFallback();
    const img = document.createElement('img');
    img.className = className;
    img.decoding = 'async';
    img.alt = alt;
    if (onImg) onImg(img);
    img.addEventListener('error', () => {
      const fb = makeFallback();
      if (fb && img.parentNode) img.replaceWith(fb);
      else img.remove();
    }, { once: true });
    img.src = src;
    return img;
  };
  const createStatProgressRow = (labelText, done, total) => {
    const row = document.createElement('div');
    row.className = 'ui-stat-row';
    const label = document.createElement('span');
    label.className = 'ui-stat-label';
    label.textContent = labelText;
    const track = document.createElement('div');
    track.className = 'ui-progress-track';
    const pct = total > 0 ? Math.max(0, Math.min(100, Math.round((done / total) * 100))) : 0;
    const fill = document.createElement('div');
    fill.className = 'ui-progress-fill';
    fill.style.width = pct + '%';
    fill.dataset.complete = String(total > 0 && done >= total);
    track.appendChild(fill);
    row.append(label, track);
    return row;
  };
  const createMoreDrawer = (summaryText, lines) => {
    const list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
    if (!list.length) return null;
    const details = document.createElement('details');
    details.className = 'ui-more-toggle';
    const summary = document.createElement('summary');
    summary.textContent = summaryText || '🔍 細節';
    const body = document.createElement('div');
    body.className = 'ui-more-body';
    for (const line of list) {
      const span = document.createElement('span');
      span.textContent = line;
      body.appendChild(span);
    }
    details.append(summary, body);
    return details;
  };
  const syncViewport = () => {
    const h = window.visualViewport?.height || window.innerHeight;
    document.documentElement.style.setProperty('--vvh', Math.round(h) + 'px');
  };
  syncViewport();
  window.visualViewport?.addEventListener('resize', syncViewport);
  window.addEventListener('resize', syncViewport);

  let latestTaken = {};
  let pickerNotice = '';
  let unreadCount = 0;
  let imeComposing = false;

  let timer;
  let typingTimer;
  let pages = [];
  let pageIndex = 0;
  let fullMessage = '';
  let action;
  let extraAction;
  let secondaryAction;
  let choiceItems = [];
  let closeCallback;
  let notebookReturn;

  const finishTyping = () => {
    if (!typingTimer) return false;
    clearInterval(typingTimer);
    typingTimer = null;
    purpose.textContent = fullMessage;
    return true;
  };
  const setMenu = open => {
    if (!fieldTools || !menuToggle) return;
    fieldTools.hidden = !open;
    menuToggle.setAttribute('aria-expanded',String(open));
  };
  const notify = (message, durationMs = 2600) => {
    clearTimeout(timer);
    toast.textContent = message;
    toast.hidden = false;
    const ms = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 2600;
    timer = setTimeout(() => { toast.hidden = true; }, ms);
  };
  const renderPage = () => {
    finishTyping();
    fullMessage = String(pages[pageIndex] ?? '');
    const isLast = pageIndex >= pages.length - 1;
    if (pageBadge) {
      pageBadge.hidden = pages.length <= 1;
      pageBadge.textContent = (pageIndex + 1) + ' / ' + pages.length;
    }
    if (nextLabel) {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      nextLabel.textContent = isLast
        ? (coarse ? '點擊關閉' : (action ? '確認' : '關閉'))
        : (coarse ? '點擊繼續' : '下一句');
    }
    by('detail-action').hidden = !action || !isLast;
    const extraBtn = by('detail-extra');
    if (extraBtn) extraBtn.hidden = !extraAction || !isLast;
    const secBtn = by('detail-secondary');
    if (secBtn) secBtn.hidden = !secondaryAction || !isLast;
    if (detailChoices) {
      if (isLast && choiceItems.length) {
        detailChoices.replaceChildren(...choiceItems.map((ch, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'rpg-choice-btn';
          btn.textContent = (idx + 1) + '. ' + ch.label;
          btn.onclick = () => ch.handler();
          return btn;
        }));
        detailChoices.hidden = false;
      } else {
        detailChoices.hidden = true;
        detailChoices.replaceChildren();
      }
    }
    const chars = [...fullMessage];
    if (chars.length <= 1) {
      purpose.textContent = fullMessage;
      return;
    }
    let idx = 0;
    purpose.textContent = '';
    const speedMs = TEXT_SPEED_MS[state.settings?.textSpeed] ?? 22;
    typingTimer = setInterval(() => {
      idx += 1;
      purpose.textContent = chars.slice(0,idx).join('');
      if (idx % 2 === 1) actions.onType?.();
      if (idx >= chars.length) finishTyping();
    },speedMs);
  };
  const close = () => {
    finishTyping();
    const wasOpen = !details.hidden;
    details.hidden = true;
    action = null;
    extraAction = null;
    secondaryAction = null;
    choiceItems = [];
    if (detailChoices) {
      detailChoices.hidden = true;
      detailChoices.replaceChildren();
    }
    pages = [];
    pageIndex = 0;
    const badgeEl = by('detail-badge');
    if (badgeEl) {
      badgeEl.textContent = '';
      badgeEl.hidden = true;
    }
    if (detailArtBox) detailArtBox.hidden = true;
    if (detailArt) detailArt.removeAttribute('src');
    const cb = closeCallback;
    closeCallback = null;
    actions.clearSelection();
    if (wasOpen) {
      cb?.();
      actions.onCloseDetails?.();
    }
  };
  const show = (area, title, message, button, handler, onClose, extra = null) => {
    setMenu(false);
    finishTyping();
    by('district').textContent = area;
    by('place').textContent = title;
    const badgeEl = by('detail-badge');
    const badgeText = typeof extra?.badge === 'string' ? extra.badge.trim() : '';
    if (badgeEl) {
      badgeEl.textContent = badgeText;
      badgeEl.hidden = !badgeText;
    }
    const art = extra?.art;
    const artSrc = resolveUiAsset(art?.image);
    if (detailArtBox && detailArt && artSrc) {
      const kind = art.kind === 'portrait' ? 'portrait' : 'item';
      detailArtBox.dataset.kind = kind;
      detailArtBox.dataset.bear = art.bearId || '';
      detailArt.alt = art.alt || title || '';
      detailArt.onerror = () => {
        detailArtBox.hidden = true;
        detailArt.removeAttribute('src');
      };
      detailArt.src = artSrc;
      detailArtBox.hidden = false;
    } else if (detailArtBox) {
      detailArtBox.hidden = true;
      detailArt?.removeAttribute('src');
    }
    pages = Array.isArray(message) ? message.filter(Boolean) : [String(message ?? '')];
    if (!pages.length) pages = [''];
    pageIndex = 0;
    by('detail-action').textContent = button ?? '';
    action = handler ?? null;
    const extraBtn = by('detail-extra');
    if (extraBtn) extraBtn.textContent = extra?.label ?? '';
    extraAction = extra?.handler ?? null;
    const secBtn = by('detail-secondary');
    if (secBtn) secBtn.textContent = extra?.secondaryLabel ?? '';
    secondaryAction = extra?.secondaryHandler ?? null;
    choiceItems = Array.isArray(extra?.choices)
      ? extra.choices.filter(c => c && typeof c.label === 'string' && c.label.trim() && typeof c.handler === 'function').slice(0, 3)
      : [];
    closeCallback = onClose ?? null;
    details.hidden = false;
    interact.hidden = true;
    renderPage();
  };
  const advanceDialogue = (triggerAction = false) => {
    if (details.hidden) return;
    if (finishTyping()) return;
    if (pageIndex < pages.length - 1) {
      pageIndex += 1;
      actions.onPage?.();
      renderPage();
      return;
    }
    if (triggerAction && action) {
      action();
      return;
    }
    close();
  };
  details.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    advanceDialogue(false);
  });
  const hideNotebook = () => {
    panel.hidden = true;
    notebookReturn?.focus();
  };
  const showRoles = () => {
    const player = bears.find(bear => bear.id === state.player);
    const residents = bears.filter(bear => bear.id !== state.player).map(bear => bear.name);
    const dayText = '第 ' + (state.day ?? 1) + ' 天';
    by('journal-roles').textContent = player
      ? dayText + '　·　主角 ' + player.name + '　·　島上小熊 ' + residents.join('、')
      : dayText;
  };
  const tabMainBtn = by('notebook-tab-main');
  const tabAlbumBtn = by('notebook-tab-album');
  const tabWeeklyBtn = by('notebook-tab-weekly');
  const mainPage = by('notebook-main-page');
  const albumPage = by('notebook-album-page');
  const weeklyPage = by('notebook-weekly-page');
  const renderAlbum = () => {
    if (!albumGrid || !actions.getAlbumEntries) return;
    const entries = actions.getAlbumEntries();
    const maxPhotos = actions.getMaxAlbumCount?.() ?? 24;
    if (albumCountEl) {
      albumCountEl.replaceChildren(createStatProgressRow('📷 ' + entries.length + '／' + maxPhotos, entries.length, maxPhotos));
    }
    if (albumEmpty) albumEmpty.hidden = entries.length > 0;
    albumGrid.replaceChildren(...entries.map(entry => {
      const card = document.createElement('div');
      card.className = 'album-card';
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'album-open';
      const img = document.createElement('img');
      img.src = entry.dataUrl;
      img.alt = entry.title || '小熊島合照';
      const meta = document.createElement('div');
      meta.className = 'album-meta';
      const titleSpan = document.createElement('span');
      titleSpan.className = 'album-title';
      titleSpan.textContent = entry.sceneName || entry.title || '小熊島回憶';
      meta.appendChild(titleSpan);
      if (entry.bearName) {
        const bearBadge = document.createElement('span');
        bearBadge.className = 'album-bear-pill';
        bearBadge.textContent = '🐻 ' + entry.bearName;
        meta.appendChild(bearBadge);
      }
      openBtn.append(img, meta);
      openBtn.onclick = () => {
        hideNotebook();
        openPhotoModal({ dataUrl: entry.dataUrl, filename: entry.filename, archived: true });
      };
      const drawer = createMoreDrawer('🔍 細節', [entry.dateLabel, entry.caption].filter(Boolean));
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'album-del';
      delBtn.setAttribute('aria-label', '刪除這張照片');
      delBtn.textContent = '×';
      let confirmResetTimer = null;
      delBtn.onclick = e => {
        e.stopPropagation();
        if (delBtn.dataset.confirm !== 'true') {
          delBtn.dataset.confirm = 'true';
          delBtn.textContent = '✓ 刪';
          delBtn.setAttribute('aria-label', '再次點擊確認刪除');
          clearTimeout(confirmResetTimer);
          confirmResetTimer = setTimeout(() => {
            if (delBtn.isConnected) {
              delete delBtn.dataset.confirm;
              delBtn.textContent = '×';
              delBtn.setAttribute('aria-label', '刪除這張照片');
            }
          }, 3200);
          return;
        }
        clearTimeout(confirmResetTimer);
        actions.deleteAlbumEntry?.(entry.id);
        renderAlbum();
        notify('🗑️ 已從相簿刪除照片');
      };
      card.append(openBtn, ...(drawer ? [drawer] : []), delBtn);
      return card;
    }));
  };
  const setNotebookTab = (tab = 'main') => {
    const active = tab === 'weekly' ? 'weekly' : (tab === 'album' ? 'album' : 'main');
    if (mainPage) mainPage.hidden = active !== 'main';
    if (albumPage) albumPage.hidden = active !== 'album';
    if (weeklyPage) weeklyPage.hidden = active !== 'weekly';
    if (tabMainBtn) {
      tabMainBtn.classList.toggle('active', active === 'main');
      tabMainBtn.setAttribute('aria-selected', String(active === 'main'));
    }
    if (tabAlbumBtn) {
      tabAlbumBtn.classList.toggle('active', active === 'album');
      tabAlbumBtn.setAttribute('aria-selected', String(active === 'album'));
    }
    if (tabWeeklyBtn) {
      tabWeeklyBtn.classList.toggle('active', active === 'weekly');
      tabWeeklyBtn.setAttribute('aria-selected', String(active === 'weekly'));
    }
  };
  if (tabMainBtn) {
    tabMainBtn.onclick = () => {
      actions.onPage?.();
      setNotebookTab('main');
    };
  }
  if (tabAlbumBtn) {
    tabAlbumBtn.onclick = () => {
      actions.onPage?.();
      renderAlbum();
      setNotebookTab('album');
    };
  }
  if (tabWeeklyBtn) {
    tabWeeklyBtn.onclick = () => {
      actions.onPage?.();
      setNotebookTab('weekly');
    };
  }
  const renderWeeklyJournal = () => {
    const introEl = by('weekly-journal-intro');
    const emptyEl = by('weekly-journal-empty');
    const listEl = by('weekly-journal-list');
    if (!introEl && !emptyEl && !listEl) return;
    const summary = buildWeeklyJournalSummary(state);
    if (introEl) {
      const line = document.createElement('span');
      line.textContent = '🗓️ 第 ' + summary.currentWeek + ' 週 · ' + summary.currentSeason.icon + ' '
        + summary.currentSeason.label + ' ' + summary.currentSeason.dayOfSeason + '／' + SEASON_LENGTH_DAYS + ' 天';
      const drawer = createMoreDrawer('📖 說明', '每 7 個遊戲天記下一頁島嶼時光，照自己的步調散步，中斷也不會歸零。');
      introEl.replaceChildren(...[line, drawer].filter(Boolean));
    }
    if (!summary.hasRecords || !summary.entries.length) {
      if (emptyEl) {
        emptyEl.hidden = false;
        emptyEl.textContent = summary.emptyMessage;
      }
      if (listEl) {
        listEl.hidden = true;
        listEl.replaceChildren();
      }
      return;
    }
    if (emptyEl) emptyEl.hidden = true;
    if (!listEl) return;
    listEl.hidden = false;
    listEl.replaceChildren(...summary.entries.map(entry => {
      const li = document.createElement('li');
      li.className = 'weekly-card';
      li.dataset.completed = String(entry.isCompleted);
      li.dataset.current = String(entry.isCurrentWeek);

      const head = document.createElement('div');
      head.className = 'weekly-card-head';
      const title = document.createElement('strong');
      title.textContent = entry.season.icon + ' 第 ' + entry.week + ' 週回顧（第 ' + entry.startDay + '–' + entry.endDay + ' 天）';
      const badge = document.createElement('span');
      badge.className = 'weekly-card-badge';
      badge.textContent = entry.statusLabel;
      head.append(title, badge);

      const seasonLine = document.createElement('div');
      seasonLine.className = 'weekly-card-season';
      seasonLine.textContent = '🍃 季節風景：' + entry.seasonChangeNote;

      const body = document.createElement('p');
      body.className = 'weekly-card-summary';
      body.textContent = entry.summaryText;

      li.append(head, seasonLine);

      if (entry.highlights.length) {
        const stats = document.createElement('div');
        stats.className = 'weekly-card-stats';
        for (const h of entry.highlights) {
          const pill = document.createElement('span');
          pill.className = 'weekly-stat-pill';
          pill.textContent = h;
          stats.appendChild(pill);
        }
        li.appendChild(stats);
      }

      li.appendChild(body);

      const quote = document.createElement('div');
      quote.className = 'weekly-card-quote';
      const bear = bears.find(b => b.id === entry.dutyBear.bearId);
      const avatar = makeVisualOrFallback(bear?.portrait, '🐻', 'friendship-avatar', entry.dutyBear.speakerName);
      const quoteText = document.createElement('span');
      quoteText.textContent = entry.dutyBear.roleLabel + '「' + entry.dutyBear.speakerName + '」：「' + entry.dutyBear.line + '」';
      quote.append(avatar, quoteText);
      li.appendChild(quote);

      return li;
    }));
  };
  const openNotebook = (options = {}) => {
    notebookReturn = document.activeElement;
    actions.onPage?.();
    renderWeeklyJournal();
    setNotebookTab(options?.tab === 'weekly' ? 'weekly' : (options?.tab === 'album' ? 'album' : 'main'));
    const seasonBox = by('season-note-box');
    if (seasonBox) {
      const season = seasonForDay(state.day);
      const holidayCal = getHolidayCalendarStatus(state.day);
      const head = document.createElement('div');
      head.className = 'season-note-head';
      const title = document.createElement('strong');
      title.textContent = season.icon + ' 目前季節：' + season.label;
      const pill = document.createElement('span');
      pill.className = 'season-note-pill';
      pill.dataset.season = season.id;
      pill.textContent = '第 ' + season.dayOfSeason + '／' + SEASON_LENGTH_DAYS + ' 天';
      head.append(title, pill);

      const desc = document.createElement('p');
      desc.className = 'season-note-desc';
      desc.textContent = season.description;

      const holidayLine = document.createElement('p');
      holidayLine.id = 'holiday-summary-line';
      holidayLine.className = 'holiday-summary-line';
      holidayLine.dataset.active = String(Boolean(holidayCal.activeHoliday));
      holidayLine.textContent = holidayCal.summaryLine;

      const holidayDrawer = createMoreDrawer(
        '📅 節日行事曆',
        holidayCal.entries.map(e => `${e.icon} ${e.title}（${e.seasonLabel}）· ${e.statusLabel}｜${e.note}`)
      );

      seasonBox.replaceChildren(...[head, desc, holidayLine, holidayDrawer].filter(Boolean));
    }
    const goalsList = by('daily-goals');
    const badgeEl = by('badge-summary');
    if (badgeEl) badgeEl.textContent = '✿ ' + (state.badges ?? 0) + ' 徽章';
    if (goalsList && actions.getDailyGoals) {
      goalsList.replaceChildren(...actions.getDailyGoals().map(g => {
        const li = document.createElement('li');
        li.dataset.done = String(g.done);
        if (g.targetKind) li.dataset.kind = g.targetKind;
        const statusMark = document.createElement('span');
        statusMark.textContent = g.done ? '✓' : '○';
        const goalImg = resolveGoalImage(g);
        const visual = makeVisualOrFallback(goalImg, g.icon, 'goal-thumb', g.label);
        const label = document.createElement('span');
        label.textContent = g.label;
        li.append(statusMark, visual, label);
        return li;
      }));
    }
    const wishRecordEl = by('daily-wish-record');
    if (wishRecordEl) {
      const summary = getDailyWishJournalSummary(state);
      const countLine = document.createElement('p');
      countLine.textContent = summary.totalCompleted > 0
        ? '✿ 心願累計：' + summary.totalCompleted + ' 次（不歸零）'
        : '🌿 心願累計：0 次（依步調完成）';
      const nodes = [countLine];
      const detailLines = [];
      if (summary.completedDays.length > 0) {
        const shownDays = summary.completedDays.length <= 8
          ? summary.completedDays
          : summary.completedDays.slice(-6);
        const dayText = shownDays.map(d => '第 ' + d + ' 天').join('、');
        detailLines.push(summary.completedDays.length <= 8
          ? '完成日期：' + dayText
          : '最近完成日期：' + dayText + '（共 ' + summary.totalCompleted + ' 次）');
      }
      if (summary.lastCongrats) {
        detailLines.push('💬 第 ' + summary.lastCongrats.day + ' 天 · ' + summary.lastCongrats.speakerName + '：「' + summary.lastCongrats.line + '」');
      }
      const wishDrawer = createMoreDrawer('📋 歷史與祝賀', detailLines);
      if (wishDrawer) nodes.push(wishDrawer);
      wishRecordEl.replaceChildren(...nodes);
    }
    const evNoteEl = by('daily-event-note');
    if (evNoteEl) {
      const ev = dailyEventForDay(state.day ?? 1, state);
      evNoteEl.textContent = ev.resolved
        ? '✓ 今日小插曲「' + ev.title + '」已完成'
        : '✨ 今日小插曲 · ' + ev.title + '：' + ev.hint;
    }
    const surpriseNoteEl = by('daily-surprise-note');
    const dailySurprise = dailySurpriseForDay(state.day ?? 1, state);
    if (surpriseNoteEl) {
      if (!dailySurprise) {
        surpriseNoteEl.textContent = '';
      } else if (dailySurprise.resolved) {
        const wishPart = dailySurprise.wishLabel ? '（' + dailySurprise.wishLabel + '）' : '';
        surpriseNoteEl.textContent = '✓ 小驚喜「' + dailySurprise.icon + ' ' + dailySurprise.title + '」已收錄' + wishPart;
      } else {
        surpriseNoteEl.textContent = dailySurprise.icon + ' 今日驚喜 · ' + dailySurprise.title + '：' + dailySurprise.hint;
      }
    }
    const surprisePool = getDailySurprises();
    const seenSurprises = new Set(state.surprisesSeen ?? []);
    const surpriseCountEl = by('daily-surprise-count');
    const surpriseListEl = by('daily-surprises');
    if (surpriseCountEl && surpriseListEl) {
      const totalSeen = surprisePool.filter(s => seenSurprises.has(s.id)).length;
      const surpriseRow = createStatProgressRow('🌠 ' + totalSeen + '／' + surprisePool.length, totalSeen, surprisePool.length);
      const surpriseDrawer = createMoreDrawer('📖 說明', '依晴雨日夜慢慢遇見小驚喜，錯過不會有任何懲罰。');
      surpriseCountEl.replaceChildren(...[surpriseRow, surpriseDrawer].filter(Boolean));
      surpriseListEl.replaceChildren(...surprisePool.map(item => {
        const seen = seenSurprises.has(item.id);
        const isToday = dailySurprise?.id === item.id;
        const li = document.createElement('li');
        li.dataset.found = String(seen);
        if (seen) {
          const extraWish = (isToday && dailySurprise?.wishLabel) ? '｜心願：「' + dailySurprise.wishLabel + '」' : '';
          const head = document.createElement('span');
          head.textContent = item.icon + ' ' + item.title + ' · ' + item.area;
          const noteDrawer = createMoreDrawer('📝 記憶', item.notebookNote + extraWish);
          li.append(...[head, noteDrawer].filter(Boolean));
        } else {
          li.textContent = isToday
            ? item.icon + ' 今日線索 · ' + item.title + '：' + item.hint
            : '✧ 未遇見 · ' + item.area;
        }
        return li;
      }));
    }
    const weatherBox = by('tomorrow-weather-box');
    if (weatherBox) {
      const forecast = getTomorrowWeatherForecast(state);
      const head = document.createElement('div');
      head.className = 'weather-forecast-head';
      const title = document.createElement('strong');
      title.textContent = '🌤️ 明日天氣預報（第 ' + forecast.forecastDay + ' 天）';
      const pill = document.createElement('span');
      pill.className = 'weather-forecast-pill';
      pill.dataset.weather = forecast.weather;
      pill.textContent = forecast.weatherIcon + ' ' + forecast.weatherLabel;
      head.append(title, pill);

      const quote = document.createElement('p');
      quote.className = 'weather-forecast-quote';
      const roleIcon = forecast.role === 'mayor' ? '👑 ' : '📋 ';
      quote.textContent = roleIcon + forecast.roleLabel + '「' + forecast.speakerName + '」：「' + forecast.line + '」';

      weatherBox.replaceChildren(head, quote);
    }
    const dreamBox = by('dream-journal-box');
    if (dreamBox) {
      const dreamSummary = getDreamJournalSummary(state);
      const head = document.createElement('div');
      head.className = 'dream-journal-head';
      const title = document.createElement('strong');
      title.textContent = '🌙 夢境日記';
      const pill = document.createElement('span');
      pill.className = 'weekly-card-badge';
      pill.textContent = dreamSummary.hasRecords ? '近 ' + dreamSummary.entries.length + ' 天' : '待紀錄';
      head.append(title, pill);

      const summaryP = document.createElement('p');
      summaryP.className = 'dream-journal-summary';
      summaryP.textContent = dreamSummary.summaryLine;

      const drawerLines = dreamSummary.hasRecords
        ? dreamSummary.entries.map(e => `${e.headerLabel}｜${e.recapLine} — 💭 ${e.bearName}：「${e.dreamLine}」`)
        : [dreamSummary.emptyMessage];
      const drawer = createMoreDrawer('📖 昨日回顧與夢話', drawerLines);
      dreamBox.replaceChildren(...[head, summaryP, drawer].filter(Boolean));
    }
    const diaryBox = by('island-diary-box');
    if (diaryBox) {
      const diarySummary = getIslandDiarySummary(state);
      const head = document.createElement('div');
      head.className = 'dream-journal-head';
      const title = document.createElement('strong');
      title.textContent = '📔 島嶼日記';
      const pill = document.createElement('span');
      pill.className = 'weekly-card-badge';
      pill.textContent = diarySummary.hasRecords ? '近 ' + diarySummary.entries.length + ' 則' : '溫柔留白';
      head.append(title, pill);

      const summaryP = document.createElement('p');
      summaryP.className = 'dream-journal-summary';
      summaryP.textContent = diarySummary.summaryLine;

      const drawerLines = diarySummary.hasRecords
        ? diarySummary.entries.map(e => `${e.headerLabel} ${e.icon} ${e.shortLabel}｜「${e.line}」— ${e.authorName}`)
        : [diarySummary.emptyMessage];
      const drawer = createMoreDrawer('📖 翻閱島嶼日記', drawerLines);
      diaryBox.replaceChildren(...[head, summaryP, drawer].filter(Boolean));
    }
    const visitedTotal = places.filter(p => state.discovered.includes(p.id)).length;
    by('discovery-count')?.replaceChildren(createStatProgressRow('🗺️ ' + visitedTotal + '／' + places.length, visitedTotal, places.length));
    const list = by('discoveries');
    list.replaceChildren(...places.map(p => {
      const visited = state.discovered.includes(p.id);
      const li = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = visited ? p.name : '未探訪 · ' + p.area;
      li.appendChild(label);
      li.dataset.visited = String(visited);
      if (visited && actions.walkToPlace) {
        const go = document.createElement('button');
        go.type = 'button';
        go.className = 'go-btn';
        go.textContent = '前往';
        go.onclick = () => {
          panel.hidden = true;
          actions.walkToPlace(p);
        };
        li.appendChild(go);
      }
      return li;
    }));
    const hiddenSpots = actions.getHiddenSpots?.() ?? [];
    const foundHiddenSet = new Set(state.hiddenSpots ?? []);
    const hiddenCount = by('hidden-spot-count');
    const hiddenList = by('hidden-spots');
    if (hiddenCount && hiddenList) {
      const discoveredTotal = hiddenSpots.filter(s => foundHiddenSet.has(s.id)).length;
      const hiddenRow = createStatProgressRow('🧭 ' + discoveredTotal + '／' + hiddenSpots.length, discoveredTotal, hiddenSpots.length);
      const hiddenDrawer = createMoreDrawer('📖 提示', '到島上與景點邊緣的可走角落散步即可發現。');
      hiddenCount.replaceChildren(...[hiddenRow, hiddenDrawer].filter(Boolean));
      hiddenList.replaceChildren(...hiddenSpots.map(spot => {
        const found = foundHiddenSet.has(spot.id);
        const li = document.createElement('li');
        li.dataset.found = String(found);
        if (found) {
          const head = document.createElement('span');
          head.textContent = (spot.icon ? spot.icon + ' ' : '✨ ') + spot.title + ' · ' + spot.area;
          const noteDrawer = createMoreDrawer('📝 筆記', spot.text);
          li.append(...[head, noteDrawer].filter(Boolean));
        } else {
          li.textContent = '🧭 未發現 · ' + (spot.hint || spot.area);
        }
        return li;
      }));
    }
    const roomTraceCount = by('room-trace-count');
    if (roomTraceCount) {
      const seenTraces = countRoomTracesSeen(state.roomTraces);
      const seenSet = new Set(Array.isArray(state.roomTraces) ? state.roomTraces : []);
      const traceRow = createStatProgressRow('🏠 ' + seenTraces + '／' + MAX_ROOM_TRACES, seenTraces, MAX_ROOM_TRACES);
      const traceLines = BEAR_ROOM_TRACES.map(t => seenSet.has(t.id)
        ? `${t.icon} ${t.label}（${t.bearName} · ${t.roomName}）｜${t.text}`
        : `✧ 尚未發現 · ${t.roomName}（${t.bearName}）`);
      const traceDrawer = createMoreDrawer('📖 小熊房間生活痕跡', traceLines);
      roomTraceCount.replaceChildren(...[traceRow, traceDrawer].filter(Boolean));
    }
    const catalog = actions.getTreasures?.() ?? [];
    const foundSet = new Set(state.treasures ?? []);
    const bagSummary = by('bag-summary');
    const specialsBox = by('shop-specials-box');
    const friendshipList = by('friendships');
    const keepsakeList = by('keepsakes');
    const renderShopSpecials = () => {
      if (!specialsBox) return;
      const summary = getDailyShopSpecialsSummary(state);
      if (!summary.specials.length) {
        specialsBox.hidden = true;
        specialsBox.replaceChildren();
        return;
      }
      specialsBox.hidden = false;
      const head = document.createElement('p');
      head.className = 'shop-specials-title';
      head.textContent = '🏷️ 商店街今日特選（第 ' + summary.day + ' 天）';
      const ul = document.createElement('ul');
      ul.className = 'shop-specials-list';
      for (const sp of summary.specials) {
        const li = document.createElement('li');
        li.className = 'shop-special-row';
        const info = document.createElement('span');
        const tag = document.createElement('span');
        tag.className = 'shop-special-tag';
        tag.textContent = sp.badge;
        const treatVisual = makeVisualOrFallback(resolveItemImage(sp.treat), sp.treat.icon, 'shop-special-thumb', sp.treat.name);
        const nameText = document.createTextNode(sp.shopName + '：' + sp.treat.name + '（' + sp.headline + '）');
        info.append(tag, treatVisual, nameText);
        const status = document.createElement('span');
        status.className = 'shop-special-status';
        status.dataset.claimed = String(sp.claimed);
        status.textContent = sp.claimed
          ? '今日已領 ✓'
          : (sp.maxClaims > 1 ? '可領 ' + (sp.maxClaims - sp.claimedCount) + '/' + sp.maxClaims : '今日可領');
        li.append(info, status);
        ul.appendChild(li);
      }
      const clothHl = getClothingShopHighlights(state);
      if (clothHl.dailyItems.length || clothHl.seasonalItems.length) {
        const li = document.createElement('li');
        li.className = 'shop-special-row';
        const info = document.createElement('span');
        const tag = document.createElement('span');
        tag.className = 'shop-special-tag';
        tag.textContent = clothHl.dailyBadge;
        const dailyText = clothHl.dailyItems.map(i => i.name).join('、');
        const seasonText = clothHl.seasonalItems.length
          ? ' · ' + clothHl.season.icon + ' ' + clothHl.season.label + '款：' + clothHl.seasonalItems.map(i => i.name).join('、')
          : '';
        info.append(tag, document.createTextNode('暖陽服裝店：' + dailyText + seasonText));
        const status = document.createElement('span');
        status.className = 'shop-special-status';
        status.dataset.claimed = 'false';
        status.textContent = '免費試穿';
        li.append(info, status);
        ul.appendChild(li);
      }
      specialsBox.replaceChildren(head, ul);
    };
    const renderBag = () => {
      renderShopSpecials();
      if (bagSummary && actions.getBagSummary) {
        bagSummary.textContent = actions.getBagSummary();
      }
      if (bagPills && actions.getBagItems) {
        const bagItems = actions.getBagItems();
        bagPills.hidden = bagItems.length === 0;
        bagPills.replaceChildren(...bagItems.map((t, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bag-pill';
          const visual = makeVisualOrFallback(resolveItemImage(t), t.icon, 'bag-pill-thumb', t.name);
          btn.append(visual, document.createTextNode(t.name + ' · 品嚐'));
          btn.onclick = () => {
            if (actions.consumeTreat?.(idx)) renderBag();
          };
          return btn;
        }));
      }
    };
    renderBag();
    renderAlbum();
    const whereaboutsBox = by('resident-whereabouts-box');
    if (whereaboutsBox) {
      const wb = buildResidentWhereaboutsList(state);
      const wbDrawer = createMoreDrawer('🐾 今日行蹤', wb.drawerLines);
      whereaboutsBox.replaceChildren(...[wbDrawer].filter(Boolean));
    }
    if (friendshipList && actions.getFriendshipEntries) {
      friendshipList.replaceChildren(...actions.getFriendshipEntries().map(entry => {
        const li = document.createElement('li');
        const avatar = makeVisualOrFallback(entry.portrait, '🐻', 'friendship-avatar', entry.name);
        const label = document.createElement('span');
        label.textContent = entry.text;
        li.append(avatar, label);
        if (entry.wish) {
          const wishVis = makeVisualOrFallback(resolveItemImage(entry.wish), entry.wish.icon, 'bag-pill-thumb', entry.wish.name);
          const wishText = document.createElement('span');
          wishText.textContent = '· 想吃 ' + entry.wish.name;
          li.append(wishVis, wishText);
        }
        return li;
      }));
    } else if (friendshipList && actions.getFriendshipRows) {
      friendshipList.replaceChildren(...actions.getFriendshipRows().map(text => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      }));
    }
    if (keepsakeList && actions.getKeepsakes) {
      const items = actions.getKeepsakes();
      keepsakeList.hidden = items.length === 0;
      keepsakeList.replaceChildren(...items.map(text => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      }));
    }
    const mailboxSummary = by('mailbox-summary');
    const mailboxList = by('mailbox-letters');
    const renderMailbox = () => {
      if (!mailboxSummary || !mailboxList) return;
      const updateMailboxSummary = () => {
        const box = getNotebookLetters(state);
        if (box.unreadTotal > 0) {
          const parts = [];
          if (box.unreadEventCount > 0) parts.push('未讀事件 ' + box.unreadEventCount);
          if (box.unreadStoryCount > 0) parts.push('郵筒待領 ' + box.unreadStoryCount);
          mailboxSummary.textContent = '📬 ' + parts.join(' · ') + (box.total > 0 ? ' · 共 ' + box.total + ' 封' : '');
        } else if (box.total > 0) {
          mailboxSummary.textContent = '✉️ 已收錄 ' + box.total + ' 封';
        } else {
          mailboxSummary.textContent = '📭 尚無來信 · 至廣場郵筒／寄明信片獲得';
        }
        return box;
      };
      const box = updateMailboxSummary();
      mailboxList.hidden = box.letters.length === 0;
      mailboxList.replaceChildren(...box.letters.map(mail => {
        const li = document.createElement('li');
        li.className = 'mailbox-card';
        li.dataset.unread = String(!mail.read);
        const headBtn = document.createElement('button');
        headBtn.type = 'button';
        headBtn.className = 'mailbox-card-head';
        headBtn.setAttribute('aria-expanded', 'false');
        const titleSpan = document.createElement('span');
        titleSpan.className = 'mailbox-card-title';
        titleSpan.textContent = (mail.icon || '✉️') + ' ' + mail.sender + (mail.day ? '（第 ' + mail.day + ' 天）' : '');
        const badge = document.createElement('span');
        badge.className = 'mailbox-badge';
        badge.textContent = mail.read ? '已讀' : '未讀 ✉️';
        headBtn.append(titleSpan, badge);
        const body = document.createElement('div');
        body.className = 'mailbox-body';
        body.hidden = true;
        for (const page of mail.pages) {
          const p = document.createElement('p');
          p.textContent = page;
          body.appendChild(p);
        }
        headBtn.onclick = () => {
          const opening = body.hidden;
          body.hidden = !opening;
          headBtn.setAttribute('aria-expanded', String(opening));
          if (opening && mail.isEvent && !mail.read) {
            markEventLetterRead(state, mail.id);
            mail.read = true;
            li.dataset.unread = 'false';
            badge.textContent = '已讀';
            actions.save?.();
            updateMailboxSummary();
          }
        };
        li.append(headBtn, body);
        return li;
      }));
    };
    renderMailbox();
    const treasureCount = by('treasure-count');
    const treasureHint = by('treasure-hint');
    const treasureList = by('treasures');
    if (treasureCount && treasureList) {
      const foundTreasures = catalog.filter(t => foundSet.has(t.id)).length;
      const tRow = createStatProgressRow('🐚 ' + foundTreasures + '／' + catalog.length, foundTreasures, catalog.length);
      const tDrawer = createMoreDrawer('📖 說明', '每天睡到清晨會更新島上小發現。');
      treasureCount.replaceChildren(...[tRow, tDrawer].filter(Boolean));
      if (treasureHint) {
        const missingTreasureHint = pickMissingCollectionHint(state, { kind: 'treasure' });
        treasureHint.textContent = missingTreasureHint
          ? '🔎 ' + missingTreasureHint.message
          : '✨ 小物全數收集完成！';
      }
      treasureList.replaceChildren(...catalog.map(t => {
        const li = document.createElement('li');
        const found = foundSet.has(t.id);
        if (found) {
          const visual = makeVisualOrFallback(resolveItemImage(t), t.icon, 'journal-item-thumb', t.name);
          li.append(visual, document.createTextNode(t.name));
        } else {
          li.textContent = '✦ ？？？ · ' + treasureMissingHint(t);
        }
        li.dataset.found = String(found);
        return li;
      }));
    }
    const fishCatalog = actions.getFishCatalog?.() ?? [];
    const caughtSet = new Set(state.fishCaught ?? []);
    const fishCount = by('fish-count');
    const fishHint = by('fish-hint');
    const fishList = by('fishes');
    if (fishCount && fishList) {
      const caughtFish = fishCatalog.filter(f => caughtSet.has(f.id)).length;
      const fRow = createStatProgressRow('🎣 ' + caughtFish + '／' + fishCatalog.length, caughtFish, fishCatalog.length);
      const fDrawer = createMoreDrawer('📖 說明', '走上南岸碼頭木棧道即可拋竿。');
      fishCount.replaceChildren(...[fRow, fDrawer].filter(Boolean));
      if (fishHint) {
        const missingFishHint = pickMissingCollectionHint(state, { kind: 'fish' });
        fishHint.textContent = missingFishHint
          ? '🔎 ' + missingFishHint.message
          : '✨ 港口魚種全數登錄！';
      }
      fishList.replaceChildren(...fishCatalog.map(f => {
        const li = document.createElement('li');
        const found = caughtSet.has(f.id);
        if (found) {
          const visual = makeVisualOrFallback(resolveItemImage(f), f.icon, 'journal-item-thumb', f.name);
          li.append(visual, document.createTextNode(f.name));
        } else {
          li.textContent = '🎣 ？？？ · ' + fishMissingHint(f);
        }
        li.dataset.found = String(found);
        return li;
      }));
    }
    const fishMemorial = by('fish-memorial');
    if (fishMemorial) {
      const memorial = getFishCatalogMemorial(state);
      fishMemorial.hidden = !memorial;
      if (memorial) {
        const head = document.createElement('div');
        head.className = 'fish-memorial-head';
        const title = document.createElement('strong');
        title.textContent = '🏆 港口釣魚圖鑑紀念頁';
        const badge = document.createElement('span');
        badge.className = 'fish-memorial-badge';
        badge.textContent = memorial.legacy
          ? '全 ' + memorial.totalFish + ' 種集滿'
          : '第 ' + memorial.completedDay + ' 天集滿';
        head.append(title, badge);

        const desc = document.createElement('p');
        desc.className = 'fish-memorial-desc';
        desc.textContent = '🎣 南岸碼頭全 ' + memorial.totalFish + ' 種海灣釣獲';

        const stamps = document.createElement('div');
        stamps.className = 'fish-memorial-stamps';
        for (const f of memorial.fishes) {
          const chip = document.createElement('span');
          chip.className = 'fish-memorial-chip';
          const visual = makeVisualOrFallback(resolveItemImage(f), f.icon, 'memorial-thumb', f.name);
          chip.append(visual, document.createTextNode(f.name));
          stamps.appendChild(chip);
        }

        const quote = document.createElement('p');
        quote.className = 'fish-memorial-quote';
        quote.textContent = '💬 來自「' + memorial.speakerName + '」的祝賀：「' + memorial.line + '」';

        fishMemorial.replaceChildren(head, desc, stamps, quote);
      } else {
        fishMemorial.replaceChildren();
      }
    }
    const polScheduleBox = by('election-schedule-box');
    const polRallyBox = by('policy-rally-box');
    const polCeremonyBox = by('election-ceremony-box');
    const polInaugBox = by('mayor-inauguration-box');
    const polCurrent = by('political-current');
    const polEffects = by('political-effects');
    const polHistEl = by('election-history');
    if (polScheduleBox) {
      const schedule = buildElectionScheduleStatus(state, {
        electionState: actions.getElectionState?.() ?? null
      });
      const head = document.createElement('div');
      head.className = 'election-schedule-head';
      const titleEl = document.createElement('strong');
      titleEl.textContent = schedule.journalTitle;
      const badgeEl = document.createElement('span');
      badgeEl.className = 'election-stage-pill';
      badgeEl.dataset.stage = schedule.stageId;
      badgeEl.textContent = schedule.isOngoing && Number.isInteger(schedule.countdownDays)
        ? schedule.stageLabel + ' · 倒數 ' + schedule.countdownDays + ' 天'
        : schedule.stageLabel;
      head.append(titleEl, badgeEl);

      const summaryEl = document.createElement('p');
      summaryEl.className = 'election-schedule-summary';
      summaryEl.textContent = schedule.journalSummary;

      const noteEl = document.createElement('p');
      noteEl.className = 'election-schedule-note';
      noteEl.textContent = schedule.festivalNote;

      polScheduleBox.replaceChildren(head, summaryEl, noteEl);
    }
    if (polRallyBox) {
      const rallySummary = buildPolicyRallyJournalSummary(state);
      if (!rallySummary.shouldShow) {
        polRallyBox.hidden = true;
        polRallyBox.replaceChildren();
      } else {
        polRallyBox.hidden = false;
        const nodes = [];
        const head = document.createElement('div');
        head.className = 'policy-rally-head';
        const titleEl = document.createElement('strong');
        titleEl.textContent = '📢 市政廳政見發表會摘要';
        const pill = document.createElement('span');
        pill.className = 'policy-rally-pill';
        pill.textContent = rallySummary.isOngoing
          ? '已舉辦 ' + rallySummary.triggeredCount + '／' + rallySummary.maxPerCampaign + ' 場'
          : '近期發表會回顧';
        head.append(titleEl, pill);
        nodes.push(head);

        const note = document.createElement('p');
        note.className = 'policy-rally-note';
        note.textContent = rallySummary.isOngoing
          ? '📢 每日 ' + rallySummary.windowsText + ' · 市政廳前廣場'
          : '📢 市政廳前發表會回顧';
        nodes.push(note);
        const rallyDrawer = createMoreDrawer('📖 說明', rallySummary.isOngoing
          ? '可自由旁觀或離開，錯過也能在此輕鬆瀏覽每位候選人的政見摘要。'
          : '整理近期在市政廳前廣場舉辦的政見發表會回顧，隨時都能輕鬆翻閱。');
        if (rallyDrawer) nodes.push(rallyDrawer);

        const renderSpeechList = items => {
          const ul = document.createElement('ul');
          ul.className = 'policy-rally-list';
          for (const sp of items) {
            const li = document.createElement('li');
            li.className = 'policy-rally-item';
            const avatar = makeVisualOrFallback(sp.portrait, '🐻', 'friendship-avatar', sp.name);
            const textWrap = document.createElement('div');
            textWrap.className = 'policy-rally-text';
            const heading = document.createElement('strong');
            const polIcon = sp.policyIcon || sp.focusPolicyIcon || '📢';
            const polName = sp.policyName || sp.focusPolicyName || '';
            heading.textContent = sp.name + (polName ? ' · ' + polIcon + ' ' + polName : '');
            const quote = document.createElement('span');
            quote.textContent = '「' + sp.line + '」';
            textWrap.append(heading, quote);
            li.append(avatar, textWrap);
            ul.appendChild(li);
          }
          return ul;
        };

        const latest = rallySummary.recordedSummaries[0];
        const hasTodayRecord = Boolean(
          rallySummary.isOngoing
          && latest
          && latest.term === rallySummary.term
          && latest.campaignDay === rallySummary.campaignDay
        );
        if (rallySummary.isOngoing && !hasTodayRecord && rallySummary.candidateDigest.length) {
          const round = document.createElement('div');
          round.className = 'policy-rally-round';
          const rTitle = document.createElement('div');
          rTitle.className = 'policy-rally-round-title';
          rTitle.textContent = '📋 選戰第 ' + rallySummary.campaignDay + ' 天候選人政見重點（隨時可閱覽）';
          round.append(rTitle, renderSpeechList(rallySummary.candidateDigest));
          nodes.push(round);
        }

        for (const rec of rallySummary.recordedSummaries) {
          const round = document.createElement('div');
          round.className = 'policy-rally-round';
          const rTitle = document.createElement('div');
          rTitle.className = 'policy-rally-round-title';
          rTitle.textContent = '🎤 第 ' + rec.term + ' 屆選戰第 ' + rec.campaignDay + ' 天 · ' + rec.windowLabel + '（島嶼第 ' + rec.islandDay + ' 天）';
          round.append(rTitle, renderSpeechList(rec.speeches));
          nodes.push(round);
        }

        polRallyBox.replaceChildren(...nodes);
      }
    }
    if (polCeremonyBox) {
      const ceremonySummary = buildElectionCeremonyJournalSummary(state);
      if (!ceremonySummary.shouldShow) {
        polCeremonyBox.hidden = true;
        polCeremonyBox.replaceChildren();
      } else {
        polCeremonyBox.hidden = false;
        const nodes = [];
        const head = document.createElement('div');
        head.className = 'election-ceremony-head';
        const titleEl = document.createElement('strong');
        titleEl.textContent = '🎊 第 ' + ceremonySummary.term + ' 屆開票之夜結果摘要';
        const pill = document.createElement('span');
        pill.className = 'election-ceremony-pill';
        pill.dataset.watched = ceremonySummary.watchedLive ? 'true' : 'false';
        pill.textContent = ceremonySummary.watchedLive ? '✨ 廣場已觀禮' : '📜 錯過現場 · 摘要回顧';
        head.append(titleEl, pill);
        nodes.push(head);

        const note = document.createElement('p');
        note.className = 'election-ceremony-note';
        note.textContent = ceremonySummary.watchedLive
          ? '🎊 第 ' + ceremonySummary.term + ' 屆開票之夜已慶祝完成'
          : '📜 第 ' + ceremonySummary.term + ' 屆開票之夜感言摘要';
        nodes.push(note);
        const ceremonyDrawer = createMoreDrawer('📖 說明', ceremonySummary.watchedLive
          ? '已在市政廳前圓滿慶祝，以下記錄當選感言與大家溫暖的回應。'
          : '就算錯過市政廳前的開票小儀式，也能在此和「✉️ 小熊來信匣」回顧感言與回應。');
        if (ceremonyDrawer) nodes.push(ceremonyDrawer);

        const ul = document.createElement('ul');
        ul.className = 'policy-rally-list';
        const entries = [
          ceremonySummary.winnerSpeech,
          ...ceremonySummary.runnerUpReactions,
          ceremonySummary.cheerNote
        ].filter(Boolean);
        for (const entry of entries) {
          const li = document.createElement('li');
          li.className = 'policy-rally-item';
          const avatar = makeVisualOrFallback(entry.portrait, '🐻', 'friendship-avatar', entry.name);
          const textWrap = document.createElement('div');
          textWrap.className = 'policy-rally-text';
          const heading = document.createElement('strong');
          heading.textContent = entry.name + ' · ' + entry.roleLabel;
          const quote = document.createElement('span');
          quote.textContent = '「' + entry.line + '」';
          textWrap.append(heading, quote);
          li.append(avatar, textWrap);
          ul.appendChild(li);
        }
        nodes.push(ul);
        polCeremonyBox.replaceChildren(...nodes);
      }
    }
    const inaugSummary = polInaugBox ? buildMayorInaugurationJournalSummary(state) : null;
    if (polInaugBox && inaugSummary) {
      if (!inaugSummary.shouldShow) {
        polInaugBox.hidden = true;
        polInaugBox.replaceChildren();
      } else {
        polInaugBox.hidden = false;
        const nodes = [];
        const head = document.createElement('div');
        head.className = 'election-ceremony-head';
        const titleEl = document.createElement('strong');
        titleEl.textContent = '🏛️ 第 ' + inaugSummary.term + ' 屆市長就職第一天';
        const pill = document.createElement('span');
        pill.className = 'election-ceremony-pill';
        pill.dataset.watched = inaugSummary.watchedLive ? 'true' : 'false';
        pill.textContent = inaugSummary.watchedLive ? '✨ 市政廳已觀禮' : '📜 錯過現場 · 就職摘要';
        head.append(titleEl, pill);
        nodes.push(head);

        const note = document.createElement('p');
        note.className = 'election-ceremony-note';
        note.textContent = inaugSummary.watchedLive
          ? '🏛️ 第 ' + inaugSummary.term + ' 屆就職日 · 新政見生效中'
          : '🏛️ 第 ' + inaugSummary.term + ' 屆市長就職摘要';
        nodes.push(note);
        const inaugDrawer = createMoreDrawer('📖 說明', inaugSummary.watchedLive
          ? '已在市政廳 3F 見證上任！新政見效果已展開，傍晚與夜晚作息維持既有步調。'
          : '就算錯過市政廳 3F 的上任小事件，也能在此回顧台詞、祝賀與新政見效果。');
        if (inaugDrawer) nodes.push(inaugDrawer);

        const ul = document.createElement('ul');
        ul.className = 'policy-rally-list';
        for (const entry of [inaugSummary.mayorSpeech, inaugSummary.congratsReaction].filter(Boolean)) {
          const li = document.createElement('li');
          li.className = 'policy-rally-item';
          const avatar = makeVisualOrFallback(entry.portrait, '🐻', 'friendship-avatar', entry.name);
          const textWrap = document.createElement('div');
          textWrap.className = 'policy-rally-text';
          const heading = document.createElement('strong');
          heading.textContent = entry.name + ' · ' + entry.roleLabel;
          const quote = document.createElement('span');
          quote.textContent = '「' + entry.line + '」';
          textWrap.append(heading, quote);
          li.append(avatar, textWrap);
          ul.appendChild(li);
        }
        nodes.push(ul);

        if (inaugSummary.policyKickoffLine) {
          const kickoff = document.createElement('p');
          kickoff.className = 'mayor-inauguration-kickoff';
          kickoff.textContent = inaugSummary.policyKickoffLine;
          nodes.push(kickoff);
        }
        polInaugBox.replaceChildren(...nodes);
      }
    }
    if (polCurrent && polHistEl) {
      const el = state.election;
      const effectSummaries = activePolicyEffectSummaries(state);
      const effLabels = effectSummaries.length
        ? effectSummaries.map(s => s.icon + ' ' + s.title + '：' + s.journalHint)
        : activeMayorPolicies(state).map(pid => POLICY_EFFECT_LABELS[pid]).filter(Boolean);
      const ongoing = ongoingCampaignNotice(state);
      polCurrent.textContent = (el
        ? '👑 現任島長：第 ' + el.term + ' 屆「' + el.mayorName + '」（得票率 ' + el.winnerRate + '%、平均支持度 ' + el.avgSupport + '%）'
        : '👑 現任島長：第一屆「胖胖」（尚未完成選戰，歡迎到市政廳前公告板參加選舉）')
        + (ongoing ? ' · ' + ongoing : '')
        + (!polEffects && effLabels.length ? ' ｜ 生效政見：' + effLabels.join('、') : '');
      if (polEffects) {
        if (!effectSummaries.length) {
          polEffects.hidden = true;
          polEffects.replaceChildren();
        } else {
          polEffects.hidden = false;
          const head = document.createElement('p');
          head.className = 'policy-effects-title';
          head.textContent = inaugSummary?.isInaugurationDay
            ? '📜 新任政見生效中'
            : '📜 現任政見效果';
          const ul = document.createElement('ul');
          ul.className = 'policy-effects-list';
          for (const eff of effectSummaries) {
            const li = document.createElement('li');
            li.className = 'policy-effect-item';
            const tag = document.createElement('span');
            tag.className = 'policy-effect-tag';
            tag.textContent = eff.icon + ' ' + eff.title;
            const hint = document.createElement('span');
            hint.textContent = eff.journalHint;
            li.append(tag, hint);
            ul.appendChild(li);
          }
          polEffects.replaceChildren(head, ul);
        }
      }
      const chronicle = buildMayorHistoryRecords(state);
      if (chronicle.isEmpty) {
        const li = document.createElement('li');
        li.className = 'mayor-history-empty';
        li.textContent = chronicle.emptyMessage;
        polHistEl.replaceChildren(li);
      } else {
        polHistEl.replaceChildren(...chronicle.records.map(rec => {
          const li = document.createElement('li');
          li.className = 'mayor-history-card';

          const head = document.createElement('div');
          head.className = 'mayor-history-head';
          const nameEl = document.createElement('strong');
          nameEl.textContent = '🗳️ 第 ' + rec.term + ' 屆 · ' + rec.mayorName;
          const badge = document.createElement('span');
          badge.className = 'mayor-status-pill' + (rec.isCurrent ? ' is-current' : '');
          badge.textContent = rec.statusLabel;
          head.append(nameEl, badge);

          const meta = document.createElement('span');
          meta.className = 'mayor-history-meta';
          meta.textContent = '⏳ ' + rec.tenureLabel + ' · ' + rec.winnerVotes + ' 票（' + rec.winnerRate + '%）';

          const policy = document.createElement('span');
          policy.className = 'mayor-history-policy';
          policy.textContent = '📜 政見：' + rec.oneLinePolicy;

          li.append(head, meta, policy);
          return li;
        }));
      }
    }
    const runRecord = by('run-record');
    if (runRecord) {
      const trackText = state.bestTrackRun
        ? '🏅 操場雙圈最佳：' + state.bestTrackRun.toFixed(1) + ' 秒'
        : '🏅 操場雙圈：尚未挑戰';
      const beachText = state.bestBeachScore
        ? '🐚 沙灘尋寶最高：' + state.bestBeachScore + ' 顆'
        : '🐚 沙灘尋寶：尚未挑戰';
      const marathonText = formatWalkChallengeStatus(state);
      runRecord.textContent = trackText + ' · ' + beachText + ' · ' + marathonText;
    }
    if (runStartBtn) {
      const running = Boolean(actions.isRunning?.());
      runStartBtn.textContent = running ? '結束散步挑戰' : '環島散步挑戰';
      runStartBtn.setAttribute('aria-pressed',String(running));
    }
    showRoles();
    panel.hidden = false;
    by('journal-close').focus();
  };
  const renderBearChoices = (notice = pickerNotice) => {
    pickerNotice = notice ?? '';
    closePicker.hidden = !state.player;
    let freeCount = 0;
    bearChoices.replaceChildren(...bears.map(bear => {
      const locker = latestTaken[bear.id];
      const isCurrent = bear.id === state.player;
      const isLocked = Boolean(locker && !isCurrent);
      if (!isLocked) freeCount += 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.character = bear.id;
      button.dataset.locked = String(isLocked);
      button.disabled = isLocked;
      button.setAttribute('aria-label', isLocked ? bear.name + '（使用中）' : '選擇' + bear.name);
      button.setAttribute('aria-pressed', String(isCurrent));
      const portrait = makeVisualOrFallback(bear.portrait, '🐻', '', '');
      const name = document.createElement('strong');
      name.textContent = bear.name;
      const label = document.createElement('span');
      label.textContent = isCurrent ? '目前主角' : isLocked ? '🔒 ' + locker.name + ' 使用中' : '選為主角';
      button.append(portrait, name, label);
      button.onclick = () => {
        if (isLocked) return;
        actions.choose(bear.id);
      };
      return button;
    }));
    if (pickerNote) {
      if (pickerNotice) {
        pickerNote.textContent = pickerNotice;
        pickerNote.hidden = false;
      } else if (freeCount === 0) {
        pickerNote.textContent = '目前這個房號的 ' + bears.length + ' 隻小熊都有人選了，可以稍候或點右上人數徽章切換到新房號！';
        pickerNote.hidden = false;
      } else {
        pickerNote.hidden = true;
      }
    }
  };
  const openPicker = (notice = '') => {
    renderBearChoices(notice);
    if (!picker.open) picker.showModal();
    (bearChoices.querySelector('[aria-pressed=true]:not(:disabled)')
      ?? bearChoices.querySelector('button:not(:disabled)')
      ?? closePicker)?.focus();
  };
  const closePickerModal = () => {
    pickerNotice = '';
    showRoles();
    if (picker.open) picker.close();
  };
  if (menuToggle && fieldTools) {
    menuToggle.onclick = e => {
      e.stopPropagation();
      setMenu(fieldTools.hidden);
    };
    window.addEventListener('pointerdown', e => {
      if (!fieldTools.hidden && !e.target.closest('.top-controls')) setMenu(false);
    });
  }
  const openElevator = (title, floors, currentId, onPick) => {
    if (!elevator || elevator.open) return;
    setMenu(false);
    close();
    elevatorTitle.textContent = title ?? '電梯';
    elevatorFloors.replaceChildren(...floors.map(floor => {
      const button = document.createElement('button');
      button.type = 'button';
      const isCurrent = floor.target === currentId;
      if (isCurrent) {
        button.setAttribute('aria-current','true');
        button.disabled = true;
      }
      const label = document.createElement('strong');
      label.textContent = floor.label;
      const badge = document.createElement('span');
      badge.textContent = isCurrent ? '目前樓層' : '前往 →';
      button.append(label,badge);
      button.onclick = () => {
        elevator.close();
        if (!isCurrent) onPick(floor);
      };
      return button;
    }));
    elevator.showModal();
    (elevatorFloors.querySelector('button:not(:disabled)') ?? elevatorClose).focus();
  };
  if (elevatorClose && elevator) {
    elevatorClose.onclick = () => elevator.close();
    elevator.addEventListener('click', e => { if (e.target === elevator) elevator.close(); });
  }
  const wireDialogKeys = (dialog, container) => {
    if (!dialog || !container) return;
    dialog.addEventListener('keydown', e => {
      if (!dialog.open || isTyping()) return;
      const buttons = [...container.querySelectorAll('button:not(:disabled)')];
      if (!buttons.length) return;
      const key = e.key.toLowerCase();
      if (key === 'arrowdown' || key === 'arrowright' || key === 's' || key === 'd') {
        e.preventDefault();
        const idx = buttons.indexOf(document.activeElement);
        buttons[(idx + 1 + buttons.length) % buttons.length].focus();
      } else if (key === 'arrowup' || key === 'arrowleft' || key === 'w' || key === 'a') {
        e.preventDefault();
        const idx = buttons.indexOf(document.activeElement);
        buttons[(idx <= 0 ? buttons.length : idx) - 1].focus();
      } else if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) {
          const target = buttons.includes(document.activeElement) ? document.activeElement : buttons[0];
          target?.click();
        }
      }
    });
  };
  wireDialogKeys(elevator, elevatorFloors);
  wireDialogKeys(picker, bearChoices);
  const updateUnreadBadge = () => {
    if (!chatUnread) return;
    chatUnread.hidden = unreadCount <= 0;
    chatUnread.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
  };
  const openChat = (autoFocus = true) => {
    if (!chatPanel) return;
    setMenu(false);
    panel.hidden = true;
    guide.hidden = true;
    chatPanel.hidden = false;
    chatToggle?.setAttribute('aria-expanded', 'true');
    unreadCount = 0;
    updateUnreadBadge();
    chatPeek?.replaceChildren();
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
    if (autoFocus && chatInput && !window.matchMedia('(pointer: coarse)').matches) {
      chatInput.focus();
    }
  };
  const closeChat = () => {
    if (!chatPanel) return;
    chatPanel.hidden = true;
    chatToggle?.setAttribute('aria-expanded', 'false');
    chatInput?.blur();
  };
  if (chatToggle && chatPanel) {
    chatToggle.onclick = () => {
      if (chatPanel.hidden) openChat(true);
      else closeChat();
    };
  }
  if (chatClose) chatClose.onclick = closeChat;
  if (chatInput) {
    chatInput.addEventListener('compositionstart', () => { imeComposing = true; });
    chatInput.addEventListener('compositionend', () => { imeComposing = false; });
  }
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', e => {
      e.preventDefault();
      if (imeComposing) return;
      const text = chatInput.value.trim();
      if (!text) return;
      chatInput.value = '';
      actions.sendChat?.(text);
    });
  }
  if (chatQuick) {
    for (const btn of chatQuick.querySelectorAll('button[data-quick]')) {
      btn.onclick = () => {
        const text = btn.dataset.quick;
        if (text) actions.sendChat?.(text);
      };
    }
    for (const btn of chatQuick.querySelectorAll('button[data-emote]')) {
      btn.onclick = () => {
        const em = btn.dataset.emote;
        if (em) actions.sendEmote?.(em);
      };
    }
  }
  const refreshComposedPhoto = noteText => {
    if (!photoComposer || !photoPreview) return;
    const composed = photoComposer(noteText);
    photoUrl = composed.dataUrl;
    photoFilename = composed.filename || 'bear-island-postcard.png';
    currentPhotoEntry = composed.entry;
    photoPreview.src = photoUrl;
    if (photoAlbum) {
      photoAlbum.disabled = false;
      photoAlbum.textContent = '收藏到相簿';
    }
  };
  const openPhotoModal = (dataOrPayload, maybeFilename) => {
    if (!photoModal || !photoPreview) return;
    const payload = typeof dataOrPayload === 'string'
      ? { dataUrl: dataOrPayload, filename: maybeFilename, archived: true }
      : (dataOrPayload || {});
    photoComposer = typeof payload.render === 'function' ? payload.render : null;
    const captionBar = photoStamps?.parentElement;
    if (captionBar) captionBar.hidden = !photoComposer;
    if (photoAlbum) photoAlbum.hidden = !photoComposer;
    if (photoComposer) {
      const stamps = actions.getPhotoStamps?.() ?? [];
      if (photoNote) photoNote.value = '';
      if (photoStamps) {
        photoStamps.replaceChildren(...stamps.map((s, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = s.label;
          btn.setAttribute('aria-pressed', String(idx === 0));
          btn.onclick = () => {
            for (const b of photoStamps.querySelectorAll('button')) b.setAttribute('aria-pressed', 'false');
            btn.setAttribute('aria-pressed', 'true');
            if (photoNote) photoNote.value = s.stamp;
            refreshComposedPhoto(s.stamp);
          };
          return btn;
        }));
      }
      refreshComposedPhoto('');
    } else {
      photoUrl = payload.dataUrl || '';
      photoFilename = payload.filename || 'bear-island-postcard.png';
      currentPhotoEntry = null;
      photoPreview.src = photoUrl;
    }
    if (!photoModal.open) photoModal.showModal();
  };
  if (photoNote) {
    photoNote.addEventListener('input', () => {
      if (photoStamps) {
        for (const b of photoStamps.querySelectorAll('button')) b.setAttribute('aria-pressed', 'false');
      }
      refreshComposedPhoto(photoNote.value);
    });
  }
  if (photoAlbum) {
    photoAlbum.onclick = () => {
      if (!currentPhotoEntry || !actions.saveAlbumEntry) return;
      const res = actions.saveAlbumEntry(currentPhotoEntry);
      if (res && res.saved === false && res.full) {
        notify('📷 相簿已滿 24 張，請先到手札「相簿」刪除舊照再存！');
        return;
      }
      if (res && res.saved !== false) {
        photoAlbum.textContent = '✓ 已收藏';
        photoAlbum.disabled = true;
        renderAlbum();
        notify('📷 已存進手札「相簿」分頁！');
      } else {
        notify('瀏覽器儲存空間不足，請先刪除舊照片再試。');
      }
    };
  }
  if (cameraQuickBtn) {
    cameraQuickBtn.onclick = () => {
      setMenu(false);
      actions.takePhoto?.({ quickSave: true });
    };
  }
  if (photoBtn) {
    photoBtn.onclick = () => {
      setMenu(false);
      actions.takePhoto?.({ quickSave: false });
    };
  }
  if (photoClose && photoModal) {
    photoClose.onclick = () => photoModal.close();
    photoModal.addEventListener('click', e => { if (e.target === photoModal) photoModal.close(); });
  }
  if (photoDownload) {
    photoDownload.onclick = () => {
      if (!photoUrl) return;
      const a = document.createElement('a');
      a.href = photoUrl;
      a.download = photoFilename;
      document.body.append(a);
      a.click();
      a.remove();
      notify('明信片已下載！');
    };
  }
  if (mpToggle && mpPanel) {
    mpToggle.onclick = () => {
      setMenu(false);
      closeChat();
      actions.onOpenMp?.();
      if (!mpPanel.open) mpPanel.showModal();
    };
  }
  if (mpClose && mpPanel) {
    mpClose.onclick = () => mpPanel.close();
    mpPanel.addEventListener('click', e => { if (e.target === mpPanel) mpPanel.close(); });
  }
  if (mpName) {
    mpName.addEventListener('change', () => actions.setMpName?.(mpName.value));
    mpName.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        actions.setMpName?.(mpName.value);
        notify('已更新顯示暱稱');
      }
    });
  }
  const switchIsland = () => {
    if (mpName) actions.setMpName?.(mpName.value);
    if (mpIsland) actions.setMpIsland?.(mpIsland.value);
    const label = (mpIsland?.value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'main';
    notify('已切換到島嶼房號：' + label);
  };
  if (mpJoin) mpJoin.onclick = switchIsland;
  if (mpIsland) {
    mpIsland.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        switchIsland();
      }
    });
  }
  if (mpCopy) {
    mpCopy.onclick = async () => {
      const url = actions.getInviteUrl?.() || location.href;
      try {
        await navigator.clipboard.writeText(url);
        notify('已複製邀請連結！傳給朋友就能一起登島。');
      } catch {
        window.prompt('請複製這段連結傳給朋友：', url);
      }
    };
  }
  const updateMultiplayer = (status, roomNameById, selfInfo) => {
    const online = Boolean(status?.connected);
    latestTaken = status?.taken || {};
    if (mpToggle) mpToggle.dataset.online = String(online);
    if (mpCount) mpCount.textContent = String(online ? status.count : 1);
    if (chatRoomMeta) {
      chatRoomMeta.textContent = online
        ? '#' + status.island + ' · ' + status.count + ' 人在線'
        : '單人模式';
    }
    if (mpStatus) {
      if (online) {
        mpStatus.textContent = '已連線 · 房號「' + status.island + '」· 目前 ' + status.count + ' 位島民在線';
      } else if (location.protocol === 'file:') {
        mpStatus.textContent = '單機檔案模式（透過伺服器網址開啟即可多人連線）';
      } else {
        mpStatus.textContent = '連線中 / 單人模式（等待多人伺服器連線）';
      }
    }
    if (mpName && document.activeElement !== mpName) mpName.value = status?.name ?? '';
    if (mpIsland && document.activeElement !== mpIsland) mpIsland.value = status?.island ?? 'main';
    if (mpPeers) {
      const items = [];
      const selfLi = document.createElement('li');
      const selfRoom = roomNameById?.get(selfInfo?.room) ?? '小熊島';
      selfLi.textContent = (selfInfo?.name || '我') + '（我 · ' + (selfInfo?.bearName || '選角中') + '）· ' + selfRoom;
      items.push(selfLi);
      for (const peer of status?.peers ?? []) {
        const li = document.createElement('li');
        const bearName = peer.bear ? (bears.find(b => b.id === peer.bear)?.name ?? '小熊') : '選角中';
        const roomName = roomNameById?.get(peer.room) ?? '小熊島';
        const infoSpan = document.createElement('span');
        infoSpan.style.opacity = '1';
        infoSpan.style.fontSize = '.82rem';
        infoSpan.textContent = (peer.name || '島上旅人') + '（' + bearName + '）· ' + roomName;
        li.append(infoSpan);
        if (peer.bear && actions.warpToPeer) {
          const warp = document.createElement('button');
          warp.type = 'button';
          warp.className = 'mp-warp';
          warp.textContent = '去找他';
          warp.onclick = () => {
            mpPanel?.close();
            actions.warpToPeer(peer);
          };
          li.append(warp);
        }
        items.push(li);
      }
      mpPeers.replaceChildren(...items);
    }
    if (picker.open) renderBearChoices();
  };
  const formatChatTime = ts => {
    const d = ts ? new Date(ts) : new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  };
  const pushChatLine = (name, text, isSystem = false, opts = {}) => {
    if (!text) return;
    const isSelf = Boolean(opts.isSelf);
    if (chatLog) {
      if (chatEmpty) chatEmpty.hidden = true;
      const msgEl = document.createElement('div');
      msgEl.className = 'chat-msg';
      if (isSystem) {
        msgEl.dataset.system = 'true';
        const pill = document.createElement('span');
        pill.className = 'chat-sys';
        pill.textContent = '✿ ' + text;
        msgEl.append(pill);
      } else {
        msgEl.dataset.self = String(isSelf);
        const bear = bears.find(b => b.id === opts.bear) ?? bears[0];
        const avatar = makeVisualOrFallback(bear.portrait, '🐻', 'chat-avatar', '');
        const body = document.createElement('div');
        body.className = 'chat-body';
        const meta = document.createElement('div');
        meta.className = 'chat-meta';
        const who = document.createElement('strong');
        who.textContent = isSelf ? name + '（我）' : name;
        const time = document.createElement('span');
        time.textContent = formatChatTime(opts.ts);
        meta.append(who, time);
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        bubble.textContent = text;
        body.append(meta, bubble);
        msgEl.append(avatar, body);
      }
      chatLog.append(msgEl);
      while (chatLog.children.length > 82) {
        const first = chatLog.firstElementChild;
        if (first === chatEmpty) chatLog.children[1]?.remove();
        else first?.remove();
      }
      chatLog.scrollTop = chatLog.scrollHeight;
    }
    if (chatPanel?.hidden) {
      if (!isSelf && !isSystem) {
        unreadCount += 1;
        updateUnreadBadge();
      }
      if (chatPeek && details.hidden) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-peek-item';
        if (isSystem) {
          btn.textContent = '✿ ' + text;
        } else {
          const strong = document.createElement('strong');
          strong.textContent = name + '：';
          btn.append(strong, document.createTextNode(text));
        }
        btn.onclick = () => openChat(false);
        chatPeek.append(btn);
        while (chatPeek.children.length > 2) chatPeek.firstElementChild?.remove();
        setTimeout(() => { btn.remove(); }, 5500);
      }
    }
  };
  if (ovenBake) ovenBake.onclick = () => actions.triggerOvenBake?.();
  if (ovenClose) ovenClose.onclick = () => actions.closeOvenGame?.();
  if (runCancel) runCancel.onclick = () => actions.toggleMarathon?.(false);
  if (runStartBtn) runStartBtn.onclick = () => {
    hideNotebook();
    actions.toggleMarathon?.();
  };
  by('choose-character').onclick = () => { setMenu(false); openPicker(); };
  closePicker.onclick = () => picker.close();
  picker.addEventListener('cancel', e => { if (!state.player) e.preventDefault(); });
  by('detail-action').onclick = () => action?.();
  const detailExtraBtn = by('detail-extra');
  if (detailExtraBtn) detailExtraBtn.onclick = () => extraAction?.();
  const detailSecondaryBtn = by('detail-secondary');
  if (detailSecondaryBtn) detailSecondaryBtn.onclick = () => secondaryAction?.();
  by('close').onclick = close;
  let lbMode = 'track';
  const renderLeaderboard = () => {
    if (!leaderboardModal) return;
    const wrap = document.createElement('div');
    const title = document.createElement('h2');
    title.id = 'leaderboard-title';
    title.textContent = '🏁 小熊賽跑排行榜';
    const sub = document.createElement('p');
    sub.className = 'lb-sub';
    sub.textContent = lbMode === 'marathon'
      ? '依序走過 5 個環島檢查點即可留下一圈紀念紀錄，照自己的步調慢慢散步就好！'
      : '收錄我的前 5 佳競速紀錄與島上四隻小熊的標竿成績，快來挑戰第一名！';

    const tabs = document.createElement('div');
    tabs.className = 'lb-tabs';
    for (const [id, label] of [['track', '🏁 操場雙圈賽'], ['marathon', '🐾 環島散步挑戰']]) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'lb-tab' + (lbMode === id ? ' active' : '');
      tab.dataset.mode = id;
      tab.textContent = label;
      tab.onclick = () => { lbMode = id; renderLeaderboard(); };
      tabs.appendChild(tab);
    }

    const pbBox = document.createElement('div');
    pbBox.className = 'lb-pb';
    const pbVal = lbMode === 'marathon' ? state.bestRun : state.bestTrackRun;
    const pbCount = lbMode === 'marathon' ? (state.marathonRuns?.length ?? 0) : (state.trackRuns?.length ?? 0);
    if (lbMode === 'marathon') {
      const walkStats = walkChallengeStats(state);
      pbBox.textContent = walkStats.count > 0
        ? '🐾 已完成 ' + walkStats.count + ' 圈環島散步挑戰' + (walkStats.bestTime ? ' · 最佳時間 ' + walkStats.bestTime.toFixed(1) + ' 秒（已留存前 ' + pbCount + ' 筆）' : '')
        : '🐾 尚未完成環島散步挑戰，點下方按鈕就能出發逛一圈！';
    } else {
      pbBox.textContent = pbVal
        ? '🏅 我的最快個人紀錄：' + pbVal.toFixed(1) + ' 秒（已留存前 ' + pbCount + ' 筆成績）'
        : '🏅 目前尚未留下個人完賽紀錄，點下方按鈕就能開跑上榜！';
    }

    const rows = buildRaceLeaderboard(lbMode, state, bears);
    const listEl = document.createElement('ol');
    listEl.className = 'lb-list';
    for (const r of rows) {
      const li = document.createElement('li');
      li.className = 'lb-row' + (r.isPlayer ? ' is-player' : '');
      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      rank.textContent = r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : String(r.rank);

      const img = makeVisualOrFallback(r.portrait, '🐻', 'lb-avatar', r.name);

      const info = document.createElement('div');
      info.className = 'lb-info';
      const strong = document.createElement('strong');
      strong.textContent = r.name;
      if (r.isPlayer) {
        const badge = document.createElement('span');
        badge.className = 'lb-badge';
        badge.textContent = '★ 我的成績';
        strong.appendChild(badge);
      }
      const meta = document.createElement('span');
      meta.textContent = r.meta;
      info.append(strong, meta);

      const tm = document.createElement('strong');
      tm.className = 'lb-time';
      tm.textContent = r.time.toFixed(1) + ' 秒';

      li.append(rank, img, info, tm);
      listEl.appendChild(li);
    }

    const actionsRow = document.createElement('div');
    actionsRow.className = 'lb-actions';
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'lb-go';
    if (lbMode === 'track') {
      startBtn.textContent = actions.inPark?.() ? '🏁 立即挑戰雙圈競速' : '前往公園後可挑戰雙圈';
      startBtn.disabled = !actions.inPark?.();
      startBtn.onclick = () => {
        leaderboardModal.close();
        actions.startTrackFromBoard?.();
      };
    } else {
      startBtn.textContent = '🐾 開始環島散步挑戰';
      startBtn.onclick = () => {
        leaderboardModal.close();
        actions.toggleMarathon?.(true);
      };
    }
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lb-close-btn';
    closeBtn.textContent = '關閉';
    closeBtn.onclick = () => leaderboardModal.close();
    actionsRow.append(startBtn, closeBtn);

    wrap.append(title, sub, tabs, pbBox, listEl, actionsRow);
    leaderboardModal.replaceChildren(wrap);
  };
  const openLeaderboard = (mode = 'track') => {
    if (!leaderboardModal) return;
    lbMode = mode === 'marathon' ? 'marathon' : 'track';
    renderLeaderboard();
    if (!leaderboardModal.open) leaderboardModal.showModal();
  };
  leaderboardModal?.addEventListener('click', e => {
    if (e.target === leaderboardModal) leaderboardModal.close();
  });
  if (leaderboardOpenBtn) leaderboardOpenBtn.onclick = () => {
    hideNotebook();
    openLeaderboard('track');
  };

  const renderMayorHall = () => {
    if (!mayorHallModal) return;
    const chronicle = buildMayorHistoryRecords(state);
    const wrap = document.createElement('div');

    const closeTop = document.createElement('button');
    closeTop.type = 'button';
    closeTop.className = 'dismiss';
    closeTop.setAttribute('aria-label', '關閉歷任市長展示');
    closeTop.textContent = '×';
    closeTop.onclick = () => mayorHallModal.close();

    const title = document.createElement('h2');
    title.id = 'mayor-hall-title';
    title.textContent = '🏛️ 市政廳 · 歷任市長紀錄展示';

    const sub = document.createElement('p');
    sub.className = 'mayor-hall-sub';
    sub.textContent = chronicle.isEmpty
      ? '記錄每位曾守護小熊島的島長與政見足跡（自由參觀・無競爭壓力）'
      : '共收錄 ' + chronicle.totalTerms + ' 屆民選市長任期與主打政見，見證小熊島的溫暖歷史';

    const founding = document.createElement('div');
    founding.className = 'mayor-hall-founding';
    founding.textContent = chronicle.foundingNote;

    wrap.append(closeTop, title, sub, founding);

    if (chronicle.isEmpty) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'mayor-hall-empty';
      const avatar = makeVisualOrFallback('assets/characters/bear-02-portrait.webp', '🐻', 'mayor-hall-avatar', '胖胖');
      const body = document.createElement('div');
      body.className = 'mayor-hall-empty-body';
      const heading = document.createElement('strong');
      heading.textContent = chronicle.emptyTitle;
      const msg = document.createElement('p');
      msg.textContent = chronicle.emptyMessage;
      body.append(heading, msg);
      emptyBox.append(avatar, body);
      wrap.appendChild(emptyBox);
    } else {
      const listEl = document.createElement('ol');
      listEl.className = 'mayor-hall-list';
      for (const rec of chronicle.records) {
        const li = document.createElement('li');
        li.className = 'mayor-hall-card' + (rec.isCurrent ? ' is-current' : '');

        const avatar = makeVisualOrFallback(rec.portrait, '🐻', 'mayor-hall-avatar', rec.mayorName);
        const info = document.createElement('div');
        info.className = 'mayor-hall-info';

        const topRow = document.createElement('div');
        topRow.className = 'mayor-hall-card-head';
        const strong = document.createElement('strong');
        strong.textContent = '第 ' + rec.term + ' 屆 · ' + rec.mayorName;
        const pills = document.createElement('div');
        pills.className = 'mayor-hall-pills';
        const statusBadge = document.createElement('span');
        statusBadge.className = 'mayor-status-pill' + (rec.isCurrent ? ' is-current' : '');
        statusBadge.textContent = rec.statusLabel;
        const votePill = document.createElement('span');
        votePill.className = 'mayor-vote-pill';
        votePill.textContent = rec.winnerVotes + ' 票 · ' + rec.winnerRate + '%';
        pills.append(statusBadge, votePill);
        topRow.append(strong, pills);

        const tenure = document.createElement('span');
        tenure.className = 'mayor-hall-tenure';
        tenure.textContent = '⏳ ' + rec.tenureLabel;

        const policy = document.createElement('p');
        policy.className = 'mayor-hall-policy';
        policy.textContent = '📜 ' + rec.oneLinePolicy;

        info.append(topRow, tenure, policy);
        li.append(avatar, info);
        listEl.appendChild(li);
      }
      wrap.appendChild(listEl);
    }

    const actionsRow = document.createElement('div');
    actionsRow.className = 'lb-actions';
    const electionGoBtn = document.createElement('button');
    electionGoBtn.type = 'button';
    electionGoBtn.className = 'lb-go';
    electionGoBtn.textContent = '🗳️ 島長選戰';
    electionGoBtn.onclick = () => {
      mayorHallModal.close();
      actions.openElection?.();
    };
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lb-close-btn';
    closeBtn.textContent = '關閉';
    closeBtn.onclick = () => mayorHallModal.close();
    actionsRow.append(electionGoBtn, closeBtn);

    wrap.appendChild(actionsRow);
    mayorHallModal.replaceChildren(wrap);
  };
  const openMayorHall = () => {
    if (!mayorHallModal) return;
    setMenu(false);
    renderMayorHall();
    if (!mayorHallModal.open) mayorHallModal.showModal();
  };
  mayorHallModal?.addEventListener('click', e => {
    if (e.target === mayorHallModal) mayorHallModal.close();
  });
  if (mayorHallOpenBtn) mayorHallOpenBtn.onclick = () => {
    hideNotebook();
    openMayorHall();
  };

  const renderCollectionGallery = () => {
    if (!collectionGalleryModal) return;
    const albumCount = actions.getAlbumCount?.() ?? 0;
    const showcase = buildHallCollectionShowcase(state, { albumCount });
    const wrap = document.createElement('div');

    const closeX = document.createElement('button');
    closeX.type = 'button';
    closeX.className = 'dismiss';
    closeX.setAttribute('aria-label', '關閉收藏展示牆');
    closeX.textContent = '×';
    closeX.onclick = () => collectionGalleryModal.close();

    const title = document.createElement('h2');
    title.id = 'collection-gallery-title';
    title.textContent = '🖼️ 市政廳收藏展示牆';

    const sub = document.createElement('p');
    sub.className = 'mayor-hall-sub';
    sub.textContent = '🕰️ 自由步調 · 不限時間不排名';

    const banner = document.createElement('p');
    banner.className = 'mayor-hall-founding';
    banner.textContent = '✿ ' + showcase.headline;

    wrap.append(closeX, title, sub, banner);

    const list = document.createElement('ul');
    list.className = 'mayor-hall-list';
    for (const entry of showcase.entries) {
      const li = document.createElement('li');
      li.className = 'mayor-hall-card' + (entry.complete ? ' is-current' : '');

      const badge = document.createElement('span');
      badge.className = 'mayor-hall-avatar';
      badge.style.display = 'grid';
      badge.style.placeItems = 'center';
      badge.style.fontSize = '1.35rem';
      badge.textContent = entry.icon;

      const info = document.createElement('div');
      info.className = 'mayor-hall-info';

      const cardHead = document.createElement('div');
      cardHead.className = 'mayor-hall-card-head';
      const strong = document.createElement('strong');
      strong.textContent = entry.title;
      const pills = document.createElement('div');
      pills.className = 'mayor-hall-pills';
      const pill = document.createElement('span');
      pill.className = 'mayor-vote-pill';
      pill.textContent = entry.progressLabel;
      pills.appendChild(pill);
      cardHead.append(strong, pills);

      info.appendChild(cardHead);
      if (entry.total !== null && entry.total > 0) {
        const barTrack = document.createElement('div');
        barTrack.className = 'ui-progress-track';
        const barFill = document.createElement('div');
        barFill.className = 'ui-progress-fill';
        const pct = Math.max(0, Math.min(100, Math.round((entry.collected / entry.total) * 100)));
        barFill.style.width = pct + '%';
        barFill.dataset.complete = String(entry.complete);
        barTrack.appendChild(barFill);
        info.appendChild(barTrack);
      }

      const note = document.createElement('p');
      note.className = 'mayor-hall-policy';
      note.textContent = entry.note;
      info.appendChild(note);

      if (entry.detailNote && entry.detailNote !== entry.note) {
        const drawer = createMoreDrawer('🔍 細節', entry.detailNote);
        if (drawer) info.appendChild(drawer);
      }

      if (entry.items?.length) {
        const chips = document.createElement('div');
        chips.className = 'gallery-chips';
        for (const it of entry.items.slice(0, 8)) {
          const chip = document.createElement('span');
          chip.className = 'gallery-chip';
          const vis = makeVisualOrFallback(resolveItemImage(it), it.icon, 'gallery-chip-thumb', it.name);
          chip.append(vis, document.createTextNode(it.name));
          chips.appendChild(chip);
        }
        if (entry.items.length > 8) {
          const more = document.createElement('span');
          more.className = 'gallery-chip';
          more.textContent = '+' + (entry.items.length - 8) + ' 項';
          chips.appendChild(more);
        }
        info.appendChild(chips);
      }

      li.append(badge, info);
      list.appendChild(li);
    }
    wrap.appendChild(list);

    const actionsRow = document.createElement('div');
    actionsRow.className = 'lb-actions';
    const notebookBtn = document.createElement('button');
    notebookBtn.type = 'button';
    notebookBtn.className = 'lb-action-btn';
    notebookBtn.textContent = '📖 打開手札圖鑑';
    notebookBtn.onclick = () => {
      collectionGalleryModal.close();
      openNotebook();
    };
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lb-close-btn';
    closeBtn.textContent = '關閉';
    closeBtn.onclick = () => collectionGalleryModal.close();
    actionsRow.append(notebookBtn, closeBtn);
    wrap.appendChild(actionsRow);

    collectionGalleryModal.replaceChildren(wrap);
  };
  const openCollectionGallery = () => {
    if (!collectionGalleryModal) return;
    setMenu(false);
    renderCollectionGallery();
    if (!collectionGalleryModal.open) collectionGalleryModal.showModal();
  };
  collectionGalleryModal?.addEventListener('click', e => {
    if (e.target === collectionGalleryModal) collectionGalleryModal.close();
  });

  const openPostcardModal = (sceneId = 'island') => {
    if (!postcardModal) return;
    setMenu(false);
    close();
    let selectedBearId = null;

    const renderPostcardModal = () => {
      const info = getPostcardRecipientOptions(state, sceneId, bears);
      if (!selectedBearId || !info.recipients.some(r => r.bearId === selectedBearId)) {
        selectedBearId = (info.recipients.find(r => r.canSend) ?? info.recipients[0])?.bearId ?? null;
      } else if (info.remainingToday > 0) {
        const cur = info.recipients.find(r => r.bearId === selectedBearId);
        if (cur && !cur.canSend) {
          const fallback = info.recipients.find(r => r.canSend);
          if (fallback) selectedBearId = fallback.bearId;
        }
      }

      const wrap = document.createElement('div');
      const closeTop = document.createElement('button');
      closeTop.type = 'button';
      closeTop.className = 'dismiss';
      closeTop.setAttribute('aria-label', '關閉寄明信片');
      closeTop.textContent = '×';
      closeTop.onclick = () => postcardModal.close();

      const title = document.createElement('h2');
      title.id = 'postcard-title';
      title.textContent = '📮 寄出地點明信片 · ' + info.scene.name;

      const sub = document.createElement('p');
      sub.className = 'postcard-sub';
      sub.textContent = info.scene.area + ' · ' + info.scene.stamp
        + '（今日剩餘 ' + info.remainingToday + '／' + info.dailyLimit + ' 張，小熊之後會回信到廣場郵筒喔！）';

      wrap.append(closeTop, title, sub);

      if (info.remainingToday <= 0) {
        const capNote = document.createElement('p');
        capNote.className = 'postcard-empty-note';
        const names = info.sentToday
          .map(s => bears.find(b => b.id === s.recipientId)?.name ?? s.recipientId)
          .join('、');
        capNote.textContent = '今天已經寄出 ' + info.dailyLimit + '／' + info.dailyLimit + ' 張明信片（寄給：'
          + (names || '小熊朋友') + '）！明天睡醒後就可以再從各地寄出新明信片囉 ✿';
        wrap.appendChild(capNote);
      }

      const listEl = document.createElement('div');
      listEl.className = 'postcard-recipients';
      listEl.setAttribute('role', 'group');
      listEl.setAttribute('aria-label', '選擇收件小熊');

      for (const rec of info.recipients) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'postcard-bear-btn';
        btn.disabled = !rec.canSend;
        btn.setAttribute('aria-pressed', String(rec.bearId === selectedBearId && rec.canSend));

        const avatar = makeVisualOrFallback(rec.portrait, '🐻', 'postcard-avatar', rec.name);

        const meta = document.createElement('div');
        meta.className = 'postcard-bear-meta';
        const row = document.createElement('strong');
        const nameEl = document.createElement('span');
        nameEl.textContent = rec.name;
        const statusEl = document.createElement('span');
        statusEl.className = 'postcard-bear-status';
        statusEl.textContent = rec.alreadySentToday ? '今日已寄 ✓' : (info.remainingToday > 0 ? '寄給牠' : '明日再寄');
        row.append(nameEl, statusEl);
        const summaryEl = document.createElement('span');
        summaryEl.textContent = rec.summary || '島上小熊朋友';
        meta.append(row, summaryEl);

        btn.append(avatar, meta);
        btn.onclick = () => {
          if (!rec.canSend) return;
          selectedBearId = rec.bearId;
          renderPostcardModal();
        };
        listEl.appendChild(btn);
      }
      wrap.appendChild(listEl);

      const selectedOpt = info.recipients.find(r => r.bearId === selectedBearId) ?? info.recipients[0];
      if (selectedOpt) {
        const draft = buildPostcardDraft(info.scene.id, selectedOpt.bearId, state);
        const preview = document.createElement('div');
        preview.className = 'postcard-preview';
        const pHead = document.createElement('div');
        pHead.className = 'postcard-preview-head';
        const pTitle = document.createElement('strong');
        pTitle.textContent = '✉️ 給 ' + draft.recipientName + ' · ' + draft.cardTitle;
        const pStamp = document.createElement('span');
        pStamp.className = 'postcard-stamp';
        pStamp.textContent = draft.stamp;
        pHead.append(pTitle, pStamp);

        const pBody = document.createElement('p');
        pBody.className = 'postcard-preview-body';
        pBody.textContent = draft.cardBody;

        const pSign = document.createElement('p');
        pSign.className = 'postcard-preview-sign';
        pSign.textContent = '—— 來自正在「' + draft.sceneName + '」散步的 ' + draft.senderName;

        preview.append(pHead, pBody, pSign);
        wrap.appendChild(preview);
      }

      const actionsRow = document.createElement('div');
      actionsRow.className = 'lb-actions';
      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = 'lb-go';
      const canSendSelected = Boolean(selectedOpt && selectedOpt.canSend);
      sendBtn.disabled = !canSendSelected;
      sendBtn.textContent = canSendSelected ? ('📮 寄出給 ' + selectedOpt.name) : '今日已達上限';
      sendBtn.onclick = () => {
        if (!canSendSelected) return;
        const ok = actions.sendPostcard?.(info.scene.id, selectedOpt.bearId);
        if (ok) postcardModal.close();
        else renderPostcardModal();
      };
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'lb-close-btn';
      closeBtn.textContent = '關閉';
      closeBtn.onclick = () => postcardModal.close();
      actionsRow.append(sendBtn, closeBtn);
      wrap.appendChild(actionsRow);

      postcardModal.replaceChildren(wrap);
    };

    renderPostcardModal();
    if (!postcardModal.open) postcardModal.showModal();
  };
  postcardModal?.addEventListener('click', e => {
    if (e.target === postcardModal) postcardModal.close();
  });

  let wardrobeCloseCleanup = null;
  wardrobeModal?.addEventListener('close', () => {
    const fn = wardrobeCloseCleanup;
    wardrobeCloseCleanup = null;
    fn?.();
  });
  wardrobeModal?.addEventListener('click', e => {
    if (e.target === wardrobeModal) wardrobeModal.close();
  });

  const makeClothingThumb = item => {
    const buildCanvasThumb = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 96;
      canvas.height = 96;
      canvas.className = 'wardrobe-item-thumb';
      canvas.setAttribute('aria-hidden', 'true');
      const ctx = canvas.getContext('2d');
      if (ctx) paintClothingAccessory(ctx, item, 'down', 96);
      return canvas;
    };
    const imgSrc = resolveUiAsset(resolveClothingImage(item));
    if (imgSrc) {
      const img = document.createElement('img');
      img.className = 'wardrobe-item-thumb';
      img.decoding = 'async';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.addEventListener('error', () => {
        const fb = buildCanvasThumb();
        if (img.parentNode) img.replaceWith(fb);
      }, { once: true });
      img.src = imgSrc;
      return img;
    }
    return buildCanvasThumb();
  };

  const openWardrobe = ({
    mode = 'catalog',
    category = 'hat',
    onPreview = null,
    onConfirm = null,
    onCancel = null,
    onChange = null
  } = {}) => {
    if (!wardrobeModal) return;
    setMenu(false);
    close();
    const cats = clothingCategories();
    const validCatIds = cats.map(c => c.id);
    let currentMode = mode === 'wardrobe' ? 'wardrobe' : 'catalog';
    let activeCat = validCatIds.includes(category) ? category : (currentMode === 'wardrobe' ? 'all' : (validCatIds[0] ?? 'hat'));
    let session = createTryOnSession(state);
    let previewTouched = false;
    let confirmed = false;

    const cleanup = () => {
      if (currentMode === 'catalog' && !confirmed) {
        cancelTryOnSession(session, state);
        onCancel?.(session.originalOutfit);
      }
    };
    wardrobeCloseCleanup = cleanup;

    const outfitHasDiff = () => validCatIds.some(cid => session.previewOutfit[cid] !== session.originalOutfit[cid]);

    const renderWardrobe = () => {
      const owned = sanitizeWardrobe(state.wardrobe);
      const ownedSet = new Set(owned);
      const currentOutfit = currentMode === 'catalog' ? session.previewOutfit : sanitizeOutfit(state.outfit);

      const wrap = document.createElement('div');
      const closeTop = document.createElement('button');
      closeTop.type = 'button';
      closeTop.className = 'dismiss';
      closeTop.setAttribute('aria-label', '關閉服飾面板');
      closeTop.textContent = '×';
      closeTop.onclick = () => wardrobeModal.close();

      const title = document.createElement('h2');
      title.id = 'wardrobe-title';
      title.textContent = currentMode === 'catalog' ? '👒 暖陽服裝店 · 試穿目錄' : '🪞 我的衣櫃 · 換裝與穿搭';

      const sub = document.createElement('p');
      sub.className = 'wardrobe-sub';
      sub.textContent = currentMode === 'catalog'
        ? '點選帽子或圍巾即可在店內即時試穿，確認後將免費收入衣櫃並穿上；取消則會恢復原本穿著。'
        : '點選已收藏的帽子或圍巾即可換穿（每類最多穿一件），也能隨時脫下。';

      wrap.append(closeTop, title, sub);

      const tabs = document.createElement('div');
      tabs.className = 'wardrobe-tabs';
      tabs.setAttribute('role', 'tablist');
      const tabDefs = currentMode === 'wardrobe'
        ? [{ id: 'all', label: '全部收藏' }, ...cats.map(c => ({ id: c.id, label: (c.id === 'hat' ? '🎩 ' : '🧣 ') + c.name }))]
        : cats.map(c => ({ id: c.id, label: (c.id === 'hat' ? '🎩 ' : '🧣 ') + c.name }));
      for (const td of tabDefs) {
        const tbtn = document.createElement('button');
        tbtn.type = 'button';
        tbtn.className = 'wardrobe-tab';
        tbtn.setAttribute('role', 'tab');
        tbtn.setAttribute('aria-selected', String(activeCat === td.id));
        tbtn.textContent = td.label;
        tbtn.onclick = () => {
          activeCat = td.id;
          renderWardrobe();
        };
        tabs.appendChild(tbtn);
      }
      wrap.appendChild(tabs);

      const statusBox = document.createElement('div');
      statusBox.className = 'wardrobe-status-box';
      for (const cat of cats) {
        const row = document.createElement('div');
        row.className = 'wardrobe-slot-row';
        const lbl = document.createElement('span');
        lbl.className = 'wardrobe-slot-label';
        lbl.textContent = (cat.id === 'hat' ? '🎩 ' : '🧣 ') + cat.name + '：';
        const wornId = currentOutfit[cat.id];
        const wornItem = wornId ? clothingItemById(wornId) : null;
        const val = document.createElement('span');
        val.className = 'wardrobe-slot-value';
        const previewingThis = currentMode === 'catalog' && session.previewOutfit[cat.id] !== session.originalOutfit[cat.id];
        val.textContent = wornItem ? (wornItem.name + (previewingThis ? '（試穿中）' : '')) : '未穿戴';

        const unequipBtn = document.createElement('button');
        unequipBtn.type = 'button';
        unequipBtn.className = 'wardrobe-unequip-btn';
        if (currentMode === 'catalog') {
          unequipBtn.textContent = '還原此類';
          unequipBtn.disabled = !previewingThis;
          unequipBtn.onclick = () => {
            session.previewOutfit = sanitizeOutfit({
              ...session.previewOutfit,
              [cat.id]: session.originalOutfit[cat.id] ?? null
            });
            onPreview?.(session.previewOutfit);
            renderWardrobe();
          };
        } else {
          unequipBtn.textContent = '脫下';
          unequipBtn.disabled = !wornItem;
          unequipBtn.onclick = () => {
            unequipClothingCategory(state, cat.id);
            onChange?.(state.outfit, null, 'unequip');
            renderWardrobe();
          };
        }
        row.append(lbl, val, unequipBtn);
        statusBox.appendChild(row);
      }
      wrap.appendChild(statusBox);

      const listEl = document.createElement('div');
      listEl.className = 'wardrobe-list';
      if (currentMode === 'catalog') {
        const highlights = getClothingShopHighlights(state);
        if (highlights.dailyItems.length || highlights.seasonalItems.length) {
          const hlBox = document.createElement('div');
          hlBox.className = 'wardrobe-highlights-box';
          if (highlights.dailyItems.length) {
            const dLine = document.createElement('span');
            dLine.textContent = '🏷️ ' + highlights.dailyBadge + '：' + highlights.dailyItems.map(i => i.name).join('、');
            hlBox.appendChild(dLine);
          }
          if (highlights.seasonalItems.length) {
            const sLine = document.createElement('span');
            sLine.textContent = highlights.season.icon + ' ' + highlights.season.label + '限定：'
              + highlights.seasonalItems.map(i => i.name).join('、') + '（過季常駐不消失）';
            hlBox.appendChild(sLine);
          }
          wrap.appendChild(hlBox);
        }
        const entries = clothingItemsForCatalog(activeCat, state.day ?? 1);
        for (const entry of entries) {
          const { item, isDailySpecial, isCurrentSeason, isOffSeason, seasonMeta } = entry;
          const isPreviewed = session.previewOutfit[item.category] === item.id;
          const isOwned = ownedSet.has(item.id);
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'wardrobe-item-card' + (isOffSeason ? ' is-offseason' : '');
          card.setAttribute('aria-pressed', String(isPreviewed));

          const thumb = makeClothingThumb(item);
          const meta = document.createElement('div');
          meta.className = 'wardrobe-item-meta';
          const head = document.createElement('div');
          head.className = 'wardrobe-item-head';
          const nameEl = document.createElement('strong');
          nameEl.textContent = item.name;
          const badges = document.createElement('span');
          badges.className = 'wardrobe-item-badges';
          if (isDailySpecial) {
            const b = document.createElement('span');
            b.className = 'wardrobe-badge is-featured';
            b.textContent = highlights.dailyBadge;
            badges.appendChild(b);
          }
          if (isCurrentSeason && seasonMeta) {
            const b = document.createElement('span');
            b.className = 'wardrobe-badge is-seasonal';
            b.textContent = seasonMeta.icon + ' ' + seasonMeta.label + '限定';
            badges.appendChild(b);
          } else if (isOffSeason && seasonMeta) {
            const b = document.createElement('span');
            b.className = 'wardrobe-badge is-offseason';
            b.textContent = seasonMeta.label + '常駐';
            badges.appendChild(b);
          }
          if (isPreviewed) {
            const b = document.createElement('span');
            b.className = 'wardrobe-badge is-preview';
            b.textContent = session.originalOutfit[item.category] === item.id ? '目前穿戴' : '試穿中';
            badges.appendChild(b);
          }
          if (isOwned) {
            const b = document.createElement('span');
            b.className = 'wardrobe-badge is-owned';
            b.textContent = '已擁有';
            badges.appendChild(b);
          }
          head.append(nameEl, badges);
          const desc = document.createElement('span');
          desc.className = 'wardrobe-item-desc';
          desc.textContent = item.description;
          meta.append(head, desc);
          card.append(thumb, meta);
          card.onclick = () => {
            previewClothingItem(session, item.id);
            previewTouched = true;
            onPreview?.(session.previewOutfit, item);
            renderWardrobe();
          };
          listEl.appendChild(card);
        }
        wrap.appendChild(listEl);

        const note = document.createElement('p');
        note.className = 'wardrobe-note';
        note.textContent = '👕 亞麻罩衫、格紋背心等上衣款式仍在裁縫中，之後會再加入目錄喔！';
        wrap.appendChild(note);

        const actionsRow = document.createElement('div');
        actionsRow.className = 'wardrobe-actions';
        const hasDiff = outfitHasDiff();
        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'wardrobe-confirm';
        confirmBtn.disabled = !hasDiff && !previewTouched;
        confirmBtn.textContent = hasDiff ? '確認加入衣櫃並穿上' : (previewTouched ? '確認維持此造型' : '請先點選試穿配件');
        confirmBtn.onclick = () => {
          confirmed = true;
          const result = confirmTryOnOutfit(state, session.previewOutfit);
          onConfirm?.(result);
          wardrobeModal.close();
        };
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'wardrobe-cancel';
        cancelBtn.textContent = '取消試穿';
        cancelBtn.onclick = () => wardrobeModal.close();
        actionsRow.append(cancelBtn, confirmBtn);
        wrap.appendChild(actionsRow);
      } else {
        const ownedItems = owned
          .map(id => clothingItemById(id))
          .filter(item => item && (activeCat === 'all' || item.category === activeCat));

        if (!ownedItems.length) {
          const emptyNote = document.createElement('p');
          emptyNote.className = 'wardrobe-note';
          emptyNote.textContent = owned.length
            ? '這個分類還沒有收藏任何配件，去左邊的帽架或衣架試穿看看吧！'
            : '衣櫃目前還是空的喔！去左邊的帽架展示櫃或木質衣架試穿帽子與圍巾，確認就會收進衣櫃啦 ✿';
          wrap.appendChild(emptyNote);
        } else {
          for (const item of ownedItems) {
            const isEquipped = currentOutfit[item.category] === item.id;
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'wardrobe-item-card';
            card.setAttribute('aria-pressed', String(isEquipped));

            const thumb = makeClothingThumb(item);
            const meta = document.createElement('div');
            meta.className = 'wardrobe-item-meta';
            const head = document.createElement('div');
            head.className = 'wardrobe-item-head';
            const nameEl = document.createElement('strong');
            nameEl.textContent = item.name;
            const badges = document.createElement('span');
            badges.className = 'wardrobe-item-badges';
            const b = document.createElement('span');
            b.className = 'wardrobe-badge';
            b.textContent = isEquipped ? '穿戴中 · 點擊脫下' : '點擊穿上';
            badges.appendChild(b);
            head.append(nameEl, badges);
            const desc = document.createElement('span');
            desc.className = 'wardrobe-item-desc';
            desc.textContent = item.description;
            meta.append(head, desc);
            card.append(thumb, meta);
            card.onclick = () => {
              if (isEquipped) {
                unequipClothingCategory(state, item.category);
                onChange?.(state.outfit, item, 'unequip');
              } else {
                equipWardrobeItem(state, item.id);
                onChange?.(state.outfit, item, 'equip');
              }
              renderWardrobe();
            };
            listEl.appendChild(card);
          }
          wrap.appendChild(listEl);
        }

        const actionsRow = document.createElement('div');
        actionsRow.className = 'wardrobe-actions';
        const browseBtn = document.createElement('button');
        browseBtn.type = 'button';
        browseBtn.className = 'wardrobe-cancel';
        browseBtn.textContent = '逛逛試穿目錄';
        browseBtn.onclick = () => {
          currentMode = 'catalog';
          activeCat = validCatIds[0] ?? 'hat';
          session = createTryOnSession(state);
          previewTouched = false;
          confirmed = false;
          renderWardrobe();
        };
        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'wardrobe-confirm';
        doneBtn.textContent = '完成換裝';
        doneBtn.onclick = () => wardrobeModal.close();
        actionsRow.append(browseBtn, doneBtn);
        wrap.appendChild(actionsRow);
      }

      wardrobeModal.replaceChildren(wrap);
    };

    renderWardrobe();
    if (!wardrobeModal.open) wardrobeModal.showModal();
  };

  state.settings = sanitizeSettings(state.settings);
  const syncSettingsUi = () => {
    state.settings = sanitizeSettings(state.settings);
    document.body.dataset.fontSize = state.settings.fontSize;
    const pct = Math.round(state.settings.volume * 100);
    if (volumeInput) volumeInput.value = String(pct);
    if (volumeVal) volumeVal.textContent = pct === 0 ? '靜音' : pct + '%';
    speedGroup?.querySelectorAll('button[data-speed]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.speed === state.settings.textSpeed));
    });
    fontGroup?.querySelectorAll('button[data-font-size]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.fontSize === state.settings.fontSize));
    });
  };
  syncSettingsUi();
  const applySettings = patch => {
    state.settings = sanitizeSettings({ ...state.settings, ...patch });
    syncSettingsUi();
    actions.onSettingsChange?.(state.settings);
  };
  if (settingsBtn && settingsModal) {
    settingsBtn.onclick = () => {
      setMenu(false);
      syncSettingsUi();
      if (!settingsModal.open) settingsModal.showModal();
    };
  }
  if (settingsClose && settingsModal) settingsClose.onclick = () => settingsModal.close();
  if (settingsDone && settingsModal) settingsDone.onclick = () => settingsModal.close();
  settingsModal?.addEventListener('click', e => {
    if (e.target === settingsModal) settingsModal.close();
  });
  volumeInput?.addEventListener('input', () => {
    applySettings({ volume: Number(volumeInput.value) / 100 });
  });
  speedGroup?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-speed]');
    if (!btn) return;
    applySettings({ textSpeed: btn.dataset.speed });
  });
  fontGroup?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-font-size]');
    if (!btn) return;
    applySettings({ fontSize: btn.dataset.fontSize });
  });
  if (settingsReset) {
    settingsReset.onclick = () => {
      applySettings({ ...DEFAULT_SETTINGS });
      notify('已恢復預設設定');
    };
  }

  if (electionBtn) electionBtn.onclick = () => { setMenu(false); actions.openElection?.(); };
  by('journal').onclick = () => { setMenu(false); guide.hidden = true; openNotebook(); };
  by('journal-close').onclick = hideNotebook;
  by('help').onclick = () => {
    setMenu(false);
    panel.hidden = true;
    guide.hidden = !guide.hidden;
  };
  by('guide-close').onclick = () => { guide.hidden = true; };
  guide.hidden = true;
  by('route-toggle').onclick = e => {
    const visible = actions.toggleRoute();
    e.currentTarget.setAttribute('aria-pressed',String(visible));
    notify(visible ? '已開啟島圖的環島路線' : '已收起環島路線');
  };
  interact.onclick = () => actions.interact();
  window.addEventListener('keydown', e => {
    if (picker.open || elevator?.open || mpPanel?.open || photoModal?.open || leaderboardModal?.open || mayorHallModal?.open || postcardModal?.open || wardrobeModal?.open || settingsModal?.open) return;
    if (e.key === 'Escape') {
      if (ovenHud && !ovenHud.hidden) { e.preventDefault(); actions.closeOvenGame?.(); return; }
      if (chatPanel && !chatPanel.hidden) { e.preventDefault(); closeChat(); return; }
      if (fieldTools && !fieldTools.hidden) setMenu(false);
      else if (!guide.hidden) guide.hidden = true;
      else if (!panel.hidden) hideNotebook();
      else close();
      return;
    }
    if (isTyping() || e.isComposing) return;
    if (e.key === 'Enter' && !e.repeat && panel.hidden && guide.hidden && details.hidden && chatPanel) {
      e.preventDefault();
      if (chatPanel.hidden) openChat(true);
      else chatInput?.focus();
      return;
    }
    if (!e.repeat && panel.hidden && guide.hidden && chatPanel?.hidden && !e.altKey && !e.ctrlKey && !e.metaKey) {
      if (!details.hidden && detailChoices && !detailChoices.hidden && ['1', '2', '3'].includes(e.key)) {
        const picked = choiceItems[Number(e.key) - 1];
        if (picked) {
          e.preventDefault();
          picked.handler();
          return;
        }
      }
      const emoteKeys = { '1': 'wave', '2': 'heart', '3': 'music', '4': 'sleepy', '5': 'sparkle' };
      if (emoteKeys[e.key]) {
        actions.sendEmote?.(emoteKeys[e.key]);
        return;
      }
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        actions.takePhoto?.({ quickSave: true });
        return;
      }
    }
    if (e.code === 'Space' || e.key === ' ') {
      if (!panel.hidden || (chatPanel && !chatPanel.hidden)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (!guide.hidden) { guide.hidden = true; return; }
      if (ovenHud && !ovenHud.hidden) { actions.triggerOvenBake?.(); return; }
      if (!details.hidden) { advanceDialogue(true); return; }
      actions.interact();
      return;
    }
    if (e.key.toLowerCase() === 'e' && !e.repeat && panel.hidden && chatPanel?.hidden && !e.altKey && !e.ctrlKey && !e.metaKey) {
      actions.interact();
    }
  });
  by('save').onclick = () => notify(actions.save() ? '進度已儲存到這個瀏覽器' : '瀏覽器目前無法儲存進度');
  return {
    notify, close, show, openNotebook, refreshAlbum: renderAlbum, openPicker, closePickerModal, openElevator, openPhotoModal, openLeaderboard, openMayorHall, openCollectionGallery, openPostcardModal, openWardrobe, updateMultiplayer, pushChatLine,
    prompt(label) {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const display = coarse ? label : label + '  [Space]';
      if (interact.textContent !== display) interact.textContent = display;
      interact.hidden = !details.hidden || (label === '互動' && !action);
      const overlay = !details.hidden || !panel.hidden || !guide.hidden || Boolean(chatPanel && !chatPanel.hidden) || picker.open || Boolean(elevator?.open) || Boolean(mpPanel?.open) || Boolean(photoModal?.open) || Boolean(electionModal?.open) || Boolean(leaderboardModal?.open) || Boolean(mayorHallModal?.open) || Boolean(collectionGalleryModal?.open) || Boolean(postcardModal?.open) || Boolean(wardrobeModal?.open) || Boolean(settingsModal?.open);
      if (document.body.dataset.overlay !== String(overlay)) {
        document.body.dataset.overlay = String(overlay);
      }
    },
    setOvenHud(active, pct = 0) {
      if (!ovenHud) return;
      ovenHud.hidden = !active;
      if (ovenNeedle) ovenNeedle.style.left = Math.max(0, Math.min(100, pct)) + '%';
    },
    get detailsOpen() { return !details.hidden; },
    setRunHud(active, stepText = '', timeText = '') {
      if (!runHud) return;
      runHud.hidden = !active;
      document.body.dataset.racing = String(Boolean(active));
      if (active) {
        if (runStep) runStep.textContent = stepText;
        if (runTime) runTime.textContent = timeText;
      }
    },
    get paused() {
      return !panel.hidden || picker.open || Boolean(elevator?.open) || Boolean(mpPanel?.open) || Boolean(photoModal?.open) || Boolean(electionModal?.open) || Boolean(leaderboardModal?.open) || Boolean(mayorHallModal?.open) || Boolean(collectionGalleryModal?.open) || Boolean(postcardModal?.open) || Boolean(wardrobeModal?.open) || Boolean(settingsModal?.open) || Boolean(chatPanel && !chatPanel.hidden);
    },
    perform() { if (action) { action(); return true; } return false; },
    location(label, scene) {
      by('scene-label').textContent = label;
      document.body.dataset.scene = scene;
    }
  };
}
