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
  let timer;
  let action;
  let notebookReturn;
  const setMenu = open => {
    if (!fieldTools || !menuToggle) return;
    fieldTools.hidden = !open;
    menuToggle.setAttribute('aria-expanded',String(open));
  };
  const notify = message => {
    clearTimeout(timer);
    toast.textContent = message;
    toast.hidden = false;
    timer = setTimeout(() => { toast.hidden = true; },2600);
  };
  const close = () => {
    details.hidden = true;
    action = null;
    actions.clearSelection();
  };
  const show = (area, title, message, button, handler) => {
    setMenu(false);
    by('district').textContent = area;
    by('place').textContent = title;
    by('purpose').textContent = message;
    by('detail-action').textContent = button ?? '';
    by('detail-action').hidden = !handler;
    action = handler;
    details.hidden = false;
  };
  const hideNotebook = () => {
    panel.hidden = true;
    notebookReturn?.focus();
  };
  const showRoles = () => {
    const player = bears.find(bear => bear.id === state.player);
    const residents = bears.filter(bear => bear.id !== state.player).map(bear => bear.name);
    by('journal-roles').textContent = player ? '主角 ' + player.name + '　·　島上小熊 ' + residents.join('、') : '';
  };
  const openNotebook = () => {
    notebookReturn = document.activeElement;
    by('discovery-count').textContent = '已發現 ' + places.filter(p => state.discovered.includes(p.id)).length + '／' + places.length;
    const list = by('discoveries');
    list.replaceChildren(...places.map(p => {
      const li = document.createElement('li');
      li.textContent = state.discovered.includes(p.id) ? p.name : '未探訪 · ' + p.area;
      li.dataset.visited = String(state.discovered.includes(p.id));
      return li;
    }));
    showRoles();
    panel.hidden = false;
    by('journal-close').focus();
  };
  const openPicker = () => {
    if (picker.open) return;
    closePicker.hidden = !state.player;
    bearChoices.replaceChildren(...bears.map(bear => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.character = bear.id;
      button.setAttribute('aria-label','選擇' + bear.name);
      button.setAttribute('aria-pressed',String(bear.id === state.player));
      const portrait = document.createElement('img');
      portrait.src = bear.portrait;
      portrait.alt = '';
      const name = document.createElement('strong');
      name.textContent = bear.name;
      const label = document.createElement('span');
      label.textContent = bear.id === state.player ? '目前主角' : '選為主角';
      button.append(portrait,name,label);
      button.onclick = () => {
        actions.choose(bear.id);
        showRoles();
        picker.close();
        notify('現在由你操控' + bear.name + '。');
      };
      return button;
    }));
    picker.showModal();
    (bearChoices.querySelector('[aria-pressed=true]') ?? bearChoices.firstElementChild).focus();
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
  by('choose-character').onclick = () => { setMenu(false); openPicker(); };
  closePicker.onclick = () => picker.close();
  picker.addEventListener('cancel', e => { if (!state.player) e.preventDefault(); });
  by('detail-action').onclick = () => action?.();
  by('close').onclick = close;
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
    if (picker.open || elevator?.open) return;
    if (e.key === 'Escape') {
      if (fieldTools && !fieldTools.hidden) setMenu(false);
      else if (!guide.hidden) guide.hidden = true;
      else if (!panel.hidden) hideNotebook();
      else close();
    }
    if (e.key.toLowerCase() === 'e' && !e.repeat && panel.hidden && !e.altKey && !e.ctrlKey && !e.metaKey) {
      actions.interact();
    }
  });
  by('save').onclick = () => notify(actions.save() ? '進度已儲存到這個瀏覽器' : '瀏覽器目前無法儲存進度');
  return {
    notify, close, show, openNotebook, openPicker, openElevator,
    prompt(label) {
      if (interact.textContent !== label) interact.textContent = label;
      interact.hidden = label === '互動' && !action;
    },
    get paused() { return !panel.hidden || picker.open || Boolean(elevator?.open); },
    perform() { if (action) { action(); return true; } return false; },
    location(label, scene) {
      by('scene-label').textContent = label;
      document.body.dataset.scene = scene;
    }
  };
}
