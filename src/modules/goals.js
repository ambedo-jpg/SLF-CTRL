(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const CATS = ['Tài chính', 'Sự nghiệp', 'Sức khỏe', 'Du lịch', 'Phát triển bản thân', 'Đồ muốn mua'];
  const mod = A.mods.goals = {
    id: 'goals', group: 'work', order: 21, icon: '🎯', label: 'Mục tiêu & Bucket list', keys: 'goal 2027',
    subtitle: 'Mục tiêu, kèm quỹ tiết kiệm cho từng mục',
    render() {
      const g = S().goals;
      const card = x => { const p = x.budget ? Math.min(100, (x.saved || 0) / x.budget * 100) : (x.completed ? 100 : 0); return `<div class="card"><div class="row sp"><b style="${x.completed ? 'text-decoration:line-through;opacity:.6' : ''}">${E(x.title)}</b><span class="row"><button class="btn s" data-act="gdone" data-id="${x.id}">${x.completed ? '↺' : '✓'}</button><button class="btn s" data-act="gdel" data-id="${x.id}">✕</button></span></div>
        <div class="sub">${E(x.type)} · ${E(x.category)} · ${E(x.deadline || '')} · ưu tiên ${E(x.priority)}</div>
        ${x.budget ? `<div class="bar" style="margin:8px 0 4px"><i style="width:${p}%"></i></div><div class="row sp"><span class="sub num">${U.vnd(x.saved || 0)} / ${U.vnd(x.budget)}</span><button class="btn s" data-act="gsave" data-id="${x.id}">+ góp tiền</button></div>` : ''}</div>`; };
      return `<form data-form="gadd" class="card row"><input name="title" class="grow" placeholder="Mục tiêu mới…" required><select name="category">${CATS.map(c => `<option>${c}</option>`).join('')}</select><select name="type"><option>Mục tiêu</option><option>Bucket List</option></select><input name="budget" type="number" placeholder="Ngân sách" style="width:110px"><input name="deadline" placeholder="Hạn (vd Q3/2027)" style="width:140px"><button class="btn p">Thêm</button></form>
      ${g.map(card).join('') || '<div class="mute">Chưa có mục tiêu.</div>'}`;
    },
    on: {
      gadd: d => { S().goals.push({ id: U.uid(), type: d.type, category: d.category, title: d.title, priority: 'Trung bình', deadline: d.deadline, budget: Number(d.budget) || 0, saved: 0, completed: false }); },
      gdone: el => { const x = S().goals.find(g => g.id === el.dataset.id); x.completed = !x.completed; },
      gdel: el => { if (!confirm('Xóa mục tiêu này?')) return false; S().goals = S().goals.filter(g => g.id !== el.dataset.id); },
      gsave: el => { const v = Number(prompt('Số tiền góp thêm (VNĐ):', 100000)); if (!v) return false; const x = S().goals.find(g => g.id === el.dataset.id); x.saved = (x.saved || 0) + v; }
    }
  };
})(window.A);
