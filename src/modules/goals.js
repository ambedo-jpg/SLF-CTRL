(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const CATS = ['Tài chính', 'Sự nghiệp', 'Sức khỏe', 'Du lịch', 'Phát triển bản thân', 'Đồ muốn mua'];
  const mod = A.mods.goals = {
    id: 'goals', group: 'work', order: 21, icon: '🎯', label: 'Mục tiêu', short: 'Mục tiêu',
    subKey: 'sub_goals', keys: 'goal 2027 bucket list',
    render() {
      const g = S().goals;
      const card = x => {
        const p = x.budget ? Math.min(100, (x.saved || 0) / x.budget * 100) : (x.completed ? 100 : 0);
        return `<div class="card">
          <div class="row sp">
            <b style="${x.completed ? 'text-decoration:line-through;opacity:.55' : ''}">${E(x.title)}</b>
            <span class="row">
              <button class="btn s" data-act="gdone" data-id="${x.id}">${x.completed ? '↺' : '✓'}</button>
              <button class="btn s" data-act="gdel" data-id="${x.id}">✕</button>
            </span>
          </div>
          <div class="sub" style="margin-top:4px">${E(x.type)} · ${E(x.category)}${x.deadline ? ' · ' + E(x.deadline) : ''} · ${E(T('goal_priority', x.priority))}</div>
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
      ${g.map(card).join('') || `<div class="card mute">${E(T('goal_empty'))}</div>`}`;
    },
    on: {
      gadd: d => { S().goals.push({ id: U.uid(), type: d.type, category: d.category, title: d.title, priority: 'Trung bình', deadline: d.deadline, budget: Number(d.budget) || 0, saved: 0, completed: false }); },
      gdone: el => { const x = S().goals.find(g => g.id === el.dataset.id); x.completed = !x.completed; if (x.completed) { A.toast(A.t('goal_done_toast')); A.celebrate(); } },
      gdel: el => { if (!confirm(T('goal_del_confirm'))) return false; S().goals = S().goals.filter(g => g.id !== el.dataset.id); },
      gsave: el => { const v = Number(prompt(T('goal_contrib_prompt'), 100000)); if (!v) return false; const x = S().goals.find(g => g.id === el.dataset.id); x.saved = (x.saved || 0) + v; }
    }
  };
})(window.A);
