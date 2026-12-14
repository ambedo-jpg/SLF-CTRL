(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const TYPES = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Cardio', 'Nghỉ'];
  const TPL = {
    'Push': ['Bench press', 'Overhead press', 'Incline dumbbell press', 'Lateral raise', 'Triceps pushdown'],
    'Pull': ['Deadlift', 'Pull-up', 'Barbell row', 'Face pull', 'Biceps curl'],
    'Legs': ['Squat', 'Romanian deadlift', 'Leg press', 'Leg curl', 'Calf raise'],
    'Upper': ['Bench press', 'Barbell row', 'Overhead press', 'Lat pulldown', 'Biceps curl'],
    'Lower': ['Squat', 'Romanian deadlift', 'Lunge', 'Calf raise', 'Plank'],
    'Full body': ['Squat', 'Bench press', 'Barbell row', 'Overhead press', 'Plank'],
    'Cardio': ['Chạy bộ 30 phút', 'Đạp xe', 'Nhảy dây']
  };
  const DOW = [['1', 'T2'], ['2', 'T3'], ['3', 'T4'], ['4', 'T5'], ['5', 'T6'], ['6', 'T7'], ['0', 'CN']];
  const plan = d => S().gym.plan[U.dow(d)] || 'Nghỉ';
  const dayType = d => (S().gym.logs[d] && S().gym.logs[d].type) || plan(d);
  const vol = l => (l.exercises || []).reduce((a, e) => a + e.sets.reduce((b, s) => b + s.w * s.r, 0), 0);
  const e1rm = s => s.w * (1 + s.r / 30);

  function weekDone(d) { // số buổi đã tập trong tuần chứa d (T2–CN)
    const off = (U.dow(d) + 6) % 7, mon = U.addDays(d, -off); let n = 0;
    for (let i = 0; i < 7; i++) { const l = S().gym.logs[U.addDays(mon, i)]; if (l && l.done) n++; }
    return n;
  }
  function gymStreak() { // số tuần liên tiếp đạt mục tiêu
    let d = U.today(), n = 0, first = true;
    for (let i = 0; i < 52; i++) { const ok = weekDone(d) >= S().gym.goal; if (ok) n++; else if (!first) break; first = false; d = U.addDays(d, -7); }
    return n;
  }
  function prs() {
    const best = {};
    Object.entries(S().gym.logs).forEach(([d, l]) => (l.exercises || []).forEach(e => e.sets.forEach(s => { if (!best[e.name] || e1rm(s) > best[e.name].e) best[e.name] = { e: e1rm(s), w: s.w, r: s.r, d }; })));
    return best;
  }
  function spark(pts) {
    if (pts.length < 2) return '<span class="mute sub">Cần ≥ 2 lần cân để vẽ biểu đồ.</span>';
    const v = pts.map(p => p.kg), mn = Math.min(...v), mx = Math.max(...v), W = 300, H = 60;
    const xy = pts.map((p, i) => `${i / (pts.length - 1) * W},${H - (mx === mn ? .5 : (p.kg - mn) / (mx - mn)) * (H - 8) - 4}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:60px"><polyline fill="none" stroke="var(--acc)" stroke-width="2" points="${xy}"/></svg>`;
  }
  A.gym = { plan, weekDone, gymStreak, dayType };

  const mod = A.mods.gym = {
    id: 'gym', group: 'health', order: 30, icon: '🏋️', label: 'Lịch tập Gym', short: 'Gym', keys: 'gym tập workout',
    subtitle: 'Lịch tuần, nhật ký set/rep, PR & cân nặng', sel: U.today(), view: 'cal',
    render() {
      const s = S(), g = s.gym, ym = s.month, sel = mod.sel, log = g.logs[sel] || { type: plan(sel), done: false, exercises: [], note: '' };
      const monthDone = Object.entries(g.logs).filter(([d, l]) => d.startsWith(ym) && l.done).length;
      const cells = U.monthGrid(ym).map(c => { const l = g.logs[c.date], t = dayType(c.date); return `<div class="day ${c.inMonth ? '' : 'out'} ${c.date === U.today() ? 'today' : ''} ${c.date === sel ? 'sel' : ''}" data-act="pick" data-d="${c.date}"><span class="mute">${c.day}</span><div>${l && l.done ? '<span class="tag" style="background:var(--ok);color:#fff">✓ ' + E(t) + '</span>' : t !== 'Nghỉ' ? '<span class="tag">' + E(t) + '</span>' : ''}</div></div>`; }).join('');
      const exHtml = (log.exercises || []).map((e, i) => `<div style="margin-bottom:8px"><div class="row sp"><b>${E(e.name)}</b><button class="btn s" data-act="exdel" data-i="${i}">✕</button></div><div class="sub num">${e.sets.map(x => `${x.w}kg×${x.r}`).join(' · ') || 'chưa có set'}</div>
        <form data-form="addset" class="row" style="margin-top:4px"><input type="hidden" name="i" value="${i}"><input name="w" type="number" step="0.5" placeholder="kg" style="width:70px" required><input name="r" type="number" placeholder="rep" style="width:60px" required><button class="btn s">+ set</button><button type="button" class="btn s" data-act="undoset" data-i="${i}">↶</button></form></div>`).join('');
      const pr = prs(), prRows = Object.entries(pr).sort((a, b) => b[1].e - a[1].e).slice(0, 8).map(([n, p]) => `<tr><td>${E(n)}</td><td class="num">${p.w}kg×${p.r}</td><td class="num mute">~${Math.round(p.e)}kg 1RM</td></tr>`).join('');
      const body = g.body.slice(-30);
      const views = [['cal', 'Lịch'], ['plan', 'Kế hoạch tuần'], ['stats', 'Tiến bộ']];
      let main;
      if (mod.view === 'plan') {
        main = `<div class="card"><h2>Kế hoạch tuần</h2>${DOW.map(([k, l]) => `<div class="row" style="margin-bottom:6px"><span style="width:36px">${l}</span><select data-chg="setplan" data-k="${k}">${TYPES.map(t => `<option ${g.plan[k] === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}
        <div class="row" style="margin-top:8px"><span>Mục tiêu buổi/tuần:</span><input type="number" min="1" max="7" value="${g.goal}" data-chg="setgoal" style="width:60px"></div></div>`;
      } else if (mod.view === 'stats') {
        main = `<div class="card"><h2>Kỷ lục (PR) ước tính</h2><table>${prRows || '<tr><td class="mute">Chưa có dữ liệu set.</td></tr>'}</table></div>
        <div class="card"><h2>Cân nặng</h2>${spark(body)}<div class="sub">${body.length ? 'Gần nhất: ' + body[body.length - 1].kg + 'kg (' + body[body.length - 1].d + ')' : ''}</div>
        <form data-form="addbody" class="row" style="margin-top:6px"><input name="kg" type="number" step="0.1" placeholder="kg" required style="width:90px"><button class="btn p">Ghi hôm nay</button></form></div>`;
      } else {
        main = `<div class="card"><div class="row sp" style="margin-bottom:8px"><div class="row"><button class="btn s" data-act="mprev">‹</button><b>${U.monthLabel(ym)}</b><button class="btn s" data-act="mnext">›</button></div><span class="sub">${monthDone} buổi đã tập</span></div>
        <div class="cal">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(h => `<div class="h">${h}</div>`).join('')}${cells}</div></div>
        <div class="card"><div class="row sp"><h2>${sel}${sel === U.today() ? ' (hôm nay)' : ''}</h2><button class="btn ${log.done ? 'on' : 'p'}" data-act="toggle">${log.done ? '✓ Đã tập' : 'Đánh dấu đã tập'}</button></div>
        <div class="row" style="margin-bottom:8px"><select data-chg="settype">${TYPES.map(t => `<option ${log.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="btn s" data-act="tpl">Nạp bài mẫu</button>
        <span class="sub">Nghỉ giữa set:</span>${[60, 90, 120].map(x => `<button class="btn s" data-act="rest" data-s="${x}">${x}s</button>`).join('')}<b id="rest" class="num acc"></b></div>
        ${exHtml || '<div class="mute" style="margin-bottom:8px">Chưa có bài tập. Thêm bên dưới hoặc nạp bài mẫu.</div>'}
        <form data-form="addex" class="row"><input name="name" list="exlist" class="grow" placeholder="Thêm bài tập…" required><datalist id="exlist">${[...new Set(Object.values(TPL).flat())].map(x => `<option value="${E(x)}">`).join('')}</datalist><button class="btn">Thêm</button></form>
        <textarea data-chg="note" placeholder="Ghi chú buổi tập (cảm giác, đau, mục tiêu…)" style="width:100%;margin-top:8px" rows="2">${E(log.note || '')}</textarea>
        ${vol(log) ? `<div class="sub" style="margin-top:4px">Tổng khối lượng: <b class="num">${vol(log).toLocaleString('vi-VN')} kg</b></div>` : ''}</div>`;
      }
      return `<div class="grid g3"><div class="card"><div class="sub">Tuần này</div><div class="big num">${weekDone(U.today())}<span class="mute" style="font-size:14px"> / ${g.goal}</span></div><div class="bar"><i style="width:${Math.min(100, weekDone(U.today()) / g.goal * 100)}%"></i></div></div>
      <div class="card"><div class="sub">Chuỗi tuần đạt mục tiêu</div><div class="big num">${gymStreak()} 🔥</div></div><div class="card"><div class="sub">Hôm nay theo kế hoạch</div><div class="big">${E(plan(U.today()))}</div></div></div>
      <div class="tabs">${views.map(v => `<button class="btn s ${mod.view === v[0] ? 'on' : ''}" data-act="view" data-v="${v[0]}">${v[1]}</button>`).join('')}</div>${main}`;
    },
    on: {
      view: el => { mod.view = el.dataset.v; },
      mprev: () => { S().month = U.monthShift(S().month, -1); }, mnext: () => { S().month = U.monthShift(S().month, 1); },
      pick: el => { mod.sel = el.dataset.d; },
      setplan: el => { S().gym.plan[el.dataset.k] = el.value; }, setgoal: el => { S().gym.goal = Math.max(1, Math.min(7, Number(el.value) || 3)); },
      toggle: () => { const l = lg(); l.done = !l.done; if (l.done) A.toast('Tuyệt! Thêm 1 buổi 💪'); },
      settype: el => { lg().type = el.value; },
      tpl: () => { const l = lg(); (TPL[l.type] || []).forEach(n => { if (!l.exercises.some(e => e.name === n)) l.exercises.push({ name: n, sets: [] }); }); },
      addex: d => { lg().exercises.push({ name: d.name, sets: [] }); },
      exdel: el => { lg().exercises.splice(Number(el.dataset.i), 1); },
      addset: d => { const e = lg().exercises[Number(d.i)]; e.sets.push({ w: Number(d.w), r: Number(d.r) }); },
      undoset: el => { lg().exercises[Number(el.dataset.i)].sets.pop(); },
      note: el => { lg().note = el.value; return 'save'; },
      addbody: d => { const g = S().gym; g.body = g.body.filter(b => b.d !== U.today()); g.body.push({ d: U.today(), kg: Number(d.kg) }); },
      rest: el => { startRest(Number(el.dataset.s)); return false; }
    }
  };
  function lg() { const g = S().gym, d = mod.sel; return g.logs[d] || (g.logs[d] = { type: plan(d), done: false, exercises: [], note: '' }); }
  let rt = null;
  function startRest(sec) {
    clearInterval(rt); let n = sec; const el = () => document.getElementById('rest');
    const tick = () => { if (el()) el().textContent = n > 0 ? n + 's' : 'Hết giờ nghỉ!'; if (n-- <= 0) { clearInterval(rt); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } };
    tick(); rt = setInterval(tick, 1000);
  }
})(window.A);
