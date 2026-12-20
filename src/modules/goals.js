(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const CATS = ['Tài chính', 'Sự nghiệp', 'Sức khỏe', 'Du lịch', 'Phát triển bản thân', 'Đồ muốn mua'];
  let dragIdx = -1;

  function moveGoal(from, to) {
    const arr = S().goals;
    if (from < 0 || to < 0 || from >= arr.length || to >= arr.length || from === to) return false;
    const [item] = arr.splice(from, 1);
    arr.splice(to, 0, item);
    A.toast(T('goal_reordered'));
    return true;
  }

  const mod = A.mods.goals = {
    id: 'goals', group: 'work', order: 21, icon: '🎯', label: 'Mục tiêu', short: 'Mục tiêu',
    subKey: 'sub_goals', keys: 'goal 2027 bucket list',
    editId: '',
    render() {
      const g = S().goals;
      const card = (x, i) => {
        if (mod.editId === x.id) {
          return `<div class="card goal-card">
            <form data-form="gsaveedit" class="row" style="gap:8px">
              <input type="hidden" name="id" value="${x.id}">
              <input name="title" class="grow" value="${E(x.title)}" required>
              <select name="category">${CATS.map(c => `<option ${c === x.category ? 'selected' : ''}>${E(c)}</option>`).join('')}</select>
              <select name="type"><option ${x.type === 'Mục tiêu' ? 'selected' : ''}>Mục tiêu</option><option ${x.type === 'Bucket List' ? 'selected' : ''}>Bucket List</option></select>
              <input name="budget" type="number" value="${x.budget || ''}" placeholder="${E(T('goal_budget_ph'))}" style="width:118px">
              <input name="deadline" value="${E(x.deadline || '')}" placeholder="${E(T('goal_deadline_ph'))}" style="width:140px">
              <button class="btn s p">${E(T('save'))}</button>
              <button type="button" class="btn s" data-act="gcanceledit">${E(T('close'))}</button>
            </form>
          </div>`;
        }
        const p = x.budget ? Math.min(100, (x.saved || 0) / x.budget * 100) : (x.completed ? 100 : 0);
        return `<div class="card goal-card" draggable="true" data-gidx="${i}">
          <div class="row sp">
            <div class="row" style="gap:6px;min-width:0;flex:1">
              <span class="drag-handle" title="${E(T('goal_drag_hint'))}" aria-hidden="true">⋮⋮</span>
              <span class="rank-badge num">#${i + 1}</span>
              <b style="${x.completed ? 'text-decoration:line-through;opacity:.55' : ''};overflow-wrap:anywhere">${E(x.title)}</b>
            </div>
            <span class="row" style="gap:4px">
              <button class="btn s icon-btn" data-act="gup" data-i="${i}" ${i === 0 ? 'disabled' : ''} title="${E(T('goal_move_up'))}" aria-label="${E(T('goal_move_up'))}">↑</button>
              <button class="btn s icon-btn" data-act="gdown" data-i="${i}" ${i === g.length - 1 ? 'disabled' : ''} title="${E(T('goal_move_down'))}" aria-label="${E(T('goal_move_down'))}">↓</button>
              <button class="btn s icon-btn" data-act="gedit" data-id="${x.id}" title="${E(T('edit'))}" aria-label="${E(T('edit'))}">✎</button>
              <button class="btn s" data-act="gdone" data-id="${x.id}">${x.completed ? '↺' : '✓'}</button>
              <button class="btn s" data-act="gdel" data-id="${x.id}">✕</button>
            </span>
          </div>
          <div class="sub" style="margin-top:6px">${E(T('goal_rank', i + 1))} · ${E(x.type)} · ${E(x.category)}${x.deadline ? ' · ' + E(x.deadline) : ''}</div>
          ${x.budget ? `<div class="bar" style="margin:10px 0 6px"><i style="width:${p}%"></i></div>
            <div class="row sp"><span class="sub num">${U.vnd(x.saved || 0)} / ${U.vnd(x.budget)}</span><button class="btn s" data-act="gsave" data-id="${x.id}">${E(T('goal_contrib'))}</button></div>` : ''}
        </div>`;
      };
      return `<form data-form="gadd" class="card row">
        <input name="title" class="grow" placeholder="${E(T('goal_new_ph'))}" required>
        <select name="category">${CATS.map(c => `<option>${E(c)}</option>`).join('')}</select>
        <select name="type"><option>Mục tiêu</option><option>Bucket List</option></select>
        <input name="budget" type="number" placeholder="${E(T('goal_budget_ph'))}" style="width:118px">
        <input name="deadline" placeholder="${E(T('goal_deadline_ph'))}" style="width:140px">
        <button class="btn p">${E(T('add'))}</button>
      </form>
      ${g.length > 1 ? `<div class="sub" style="margin:-4px 2px 10px">${E(T('goal_drag_hint'))}</div>` : ''}
      <div id="goal-list">${g.map(card).join('') || `<div class="card mute">${E(T('goal_empty'))}</div>`}</div>`;
    },
    after() {
      const box = document.getElementById('goal-list');
      if (!box) return;
      const cards = box.querySelectorAll('.goal-card');
      cards.forEach(card => {
        card.addEventListener('dragstart', e => {
          dragIdx = Number(card.dataset.gidx);
          card.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
          try { e.dataTransfer.setData('text/plain', String(dragIdx)); } catch (_) {}
        });
        card.addEventListener('dragend', () => {
          dragIdx = -1;
          box.querySelectorAll('.goal-card').forEach(c => c.classList.remove('dragging', 'drag-over'));
        });
        card.addEventListener('dragover', e => {
          e.preventDefault();
          const overIdx = Number(card.dataset.gidx);
          if (dragIdx === -1 || overIdx === dragIdx) return;
          e.dataTransfer.dropEffect = 'move';
          box.querySelectorAll('.goal-card').forEach(c => c.classList.remove('drag-over'));
          card.classList.add('drag-over');
        });
        card.addEventListener('dragleave', () => {
          card.classList.remove('drag-over');
        });
        card.addEventListener('drop', e => {
          e.preventDefault();
          const toIdx = Number(card.dataset.gidx);
          if (moveGoal(dragIdx, toIdx)) { A.save(); A.render(); }
        });
      });
    },
    on: {
      gadd: d => { S().goals.push({ id: U.uid(), type: d.type, category: d.category, title: d.title, priority: 'Trung bình', deadline: d.deadline, budget: Number(d.budget) || 0, saved: 0, completed: false }); },
      gup: el => { const i = Number(el.dataset.i); return moveGoal(i, i - 1); },
      gdown: el => { const i = Number(el.dataset.i); return moveGoal(i, i + 1); },
      gedit: el => { mod.editId = el.dataset.id; },
      gcanceledit: () => { mod.editId = ''; },
      gsaveedit: d => {
        const x = S().goals.find(g => g.id === d.id);
        if (!x) return false;
        x.title = d.title.trim(); x.category = d.category; x.type = d.type;
        x.budget = Number(d.budget) || 0; x.deadline = d.deadline;
        mod.editId = '';
        A.toast(T('goal_saved'));
      },
      gdone: el => { const x = S().goals.find(g => g.id === el.dataset.id); x.completed = !x.completed; if (x.completed) { A.toast(A.t('goal_done_toast')); A.celebrate(); } },
      gdel: el => { if (!confirm(T('goal_del_confirm'))) return false; S().goals = S().goals.filter(g => g.id !== el.dataset.id); },
      gsave: el => { const v = Number(prompt(T('goal_contrib_prompt'), 100000)); if (!v) return false; const x = S().goals.find(g => g.id === el.dataset.id); x.saved = (x.saved || 0) + v; }
    }
  };
})(window.A);
