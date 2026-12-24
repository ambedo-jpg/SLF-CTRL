(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const DEFAULT_TYPES = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Cardio', 'Nghỉ'];
  const DEFAULT_TPL = {
    'Push': ['Bench press', 'Overhead press', 'Incline dumbbell press', 'Lateral raise', 'Triceps pushdown'],
    'Pull': ['Deadlift', 'Pull-up', 'Barbell row', 'Face pull', 'Biceps curl'],
    'Legs': ['Squat', 'Romanian deadlift', 'Leg press', 'Leg curl', 'Calf raise'],
    'Upper': ['Bench press', 'Barbell row', 'Overhead press', 'Lat pulldown', 'Biceps curl'],
    'Lower': ['Squat', 'Romanian deadlift', 'Lunge', 'Calf raise', 'Plank'],
    'Full body': ['Squat', 'Bench press', 'Barbell row', 'Overhead press', 'Plank'],
    'Cardio': ['Running 30m', 'Cycling', 'Jump rope']
  };
  const DOW_KEYS = ['1', '2', '3', '4', '5', '6', '0'];

  const allTypes = () => {
    const hidden = S().gym.hiddenTypes || [];
    const custom = S().gym.customTypes || [];
    const base = DEFAULT_TYPES.filter(x => isRest(x) || !hidden.includes(x));
    const list = [...base, ...custom.filter(x => !base.includes(x))];
    return list.length ? list : ['Nghỉ'];
  };
  const tplFor = type => {
    const custom = S().gym.templates && S().gym.templates[type];
    return Array.isArray(custom) ? custom : (DEFAULT_TPL[type] || []);
  };
  const isRest = t => t === 'Nghỉ' || t === 'Rest';
  const plan = d => S().gym.plan[U.dow(d)] || 'Nghỉ';
  const dayType = d => (S().gym.logs[d] && S().gym.logs[d].type) || plan(d);
  const dailyOf = d => (S().gym.daily && S().gym.daily[d]) || { steps: 0, water: 0 };
  const vol = l => (l.exercises || []).reduce((a, e) => a + e.sets.reduce((b, s) => b + s.w * s.r, 0), 0);
  const e1rm = s => s.w * (1 + s.r / 30);

  function weekDone(d) {
    const off = (U.dow(d) + 6) % 7, mon = U.addDays(d, -off); let n = 0;
    for (let i = 0; i < 7; i++) { const l = S().gym.logs[U.addDays(mon, i)]; if (l && l.done) n++; }
    return n;
  }
  function gymStreak() {
    let d = U.today(), n = 0, first = true;
    for (let i = 0; i < 52; i++) { const ok = weekDone(d) >= S().gym.goal; if (ok) n++; else if (!first) break; first = false; d = U.addDays(d, -7); }
    return n;
  }
  function prs() {
    const best = {};
    Object.entries(S().gym.logs).forEach(([d, l]) => (l.exercises || []).forEach(e => e.sets.forEach(s => {
      if (!best[e.name] || e1rm(s) > best[e.name].e) best[e.name] = { e: e1rm(s), w: s.w, r: s.r, d };
    })));
    return best;
  }
  function spark(pts) {
    if (pts.length < 2) return `<span class="mute sub">${E(T('gym_weight_need2'))}</span>`;
    const v = pts.map(p => p.kg), mn = Math.min(...v), mx = Math.max(...v), W = 300, H = 64;
    const xy = pts.map((p, i) => `${i / (pts.length - 1) * W},${H - (mx === mn ? .5 : (p.kg - mn) / (mx - mn)) * (H - 10) - 5}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:64px"><polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${xy}"/></svg>`;
  }

  A.gym = { plan, weekDone, gymStreak, dayType, dailyOf };

  const mod = A.mods.gym = {
    id: 'gym', group: 'health', order: 30, icon: '🏋️', label: 'Lịch tập Gym', short: 'Gym',
    subKey: 'sub_gym', keys: 'gym tập workout steps water',
    sel: U.today(), view: 'cal', editType: 'Push',
    render() {
      const s = S(), g = s.gym, ym = s.month, sel = mod.sel;
      const types = allTypes();
      const log = g.logs[sel] || { type: plan(sel), done: false, exercises: [], note: '' };
      const dy = dailyOf(sel);
      const stepTarget = Number(g.stepTarget) || 8000;
      const waterTarget = Number(g.waterTarget) || 2500;
      const stepPct = Math.min(100, Math.round((dy.steps || 0) / stepTarget * 100));
      const waterPct = Math.min(100, Math.round((dy.water || 0) / waterTarget * 100));
      const monthDone = Object.entries(g.logs).filter(([d, l]) => d.startsWith(ym) && l.done).length;
      const dows = T('dow_short');

      const cells = U.monthGrid(ym).map(c => {
        const l = g.logs[c.date], t = dayType(c.date);
        const tag = l && l.done
          ? `<span class="tag done">✓ ${E(t)}</span>`
          : (!isRest(t) ? `<span class="tag">${E(t)}</span>` : '');
        return `<div class="day ${c.inMonth ? '' : 'out'} ${c.date === U.today() ? 'today' : ''} ${c.date === sel ? 'sel' : ''}" data-act="pick" data-d="${c.date}">
          <span class="dnum">${c.day}</span>${tag}
        </div>`;
      }).join('');

      const exHtml = (log.exercises || []).map((e, i) => `
        <div style="padding:10px 0;border-bottom:1px solid var(--line)">
          <div class="row sp">
            <b>${E(e.name)}</b>
            <button class="btn s" data-act="exdel" data-i="${i}">✕</button>
          </div>
          <div class="sub num" style="margin:4px 0 6px">${e.sets.map(x => `${x.w}kg×${x.r}`).join(' · ') || E(T('gym_no_sets'))}</div>
          <form data-form="addset" class="row">
            <input type="hidden" name="i" value="${i}">
            <input name="w" type="number" step="0.5" placeholder="kg" style="width:78px" required>
            <input name="r" type="number" placeholder="rep" style="width:68px" required>
            <button class="btn s">+ set</button>
            <button type="button" class="btn s" data-act="undoset" data-i="${i}">↶</button>
          </form>
        </div>`).join('');

      const pr = prs();
      const prRows = Object.entries(pr).sort((a, b) => b[1].e - a[1].e).slice(0, 10).map(([n, p]) =>
        `<tr><td><b>${E(n)}</b></td><td class="num">${p.w}kg × ${p.r}</td><td class="num mute">~${Math.round(p.e)}kg 1RM</td></tr>`
      ).join('');
      const body = g.body.slice(-30);
      const views = [['cal', T('gym_tab_cal')], ['plan', T('gym_tab_plan')], ['stats', T('gym_tab_stats')]];
      const allExNames = [...new Set([...Object.values(DEFAULT_TPL).flat(), ...Object.values(g.templates || {}).flat()])];

      let main;
      if (mod.view === 'plan') {
        const workoutTypes = types.filter(t => !isRest(t));
        const curEdit = workoutTypes.includes(mod.editType) ? mod.editType : (workoutTypes[0] || '');
        const curTpl = curEdit ? tplFor(curEdit) : [];
        const hasHidden = (g.hiddenTypes || []).length > 0;
        main = `
        <div class="grid g2">
          <div class="card">
            <h2>${E(T('gym_plan_title'))}</h2>
            ${DOW_KEYS.map((k, idx) => `
              <div class="row sp" style="margin-bottom:8px">
                <b style="width:42px">${E(dows[idx])}</b>
                <select class="grow" data-chg="setplan" data-k="${k}">
                  ${types.map(t => `<option value="${E(t)}" ${g.plan[k] === t ? 'selected' : ''}>${E(t)}</option>`).join('')}
                </select>
              </div>`).join('')}
            <div class="row sp" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
              <span>${E(T('gym_goal_week'))}</span>
              <input type="number" min="1" max="7" value="${g.goal}" data-chg="setgoal" style="width:72px">
            </div>
          </div>

          <div class="card">
            <h2>${E(T('gym_daily_targets'))}</h2>
            <div class="form-row" style="flex-direction:column;align-items:stretch;gap:12px">
              <label class="field">${E(T('gym_step_target'))}
                <input type="number" step="500" min="500" value="${stepTarget}" data-chg="setstepgoal">
              </label>
              <label class="field">${E(T('gym_water_target'))}
                <input type="number" step="100" min="500" value="${waterTarget}" data-chg="setwatergoal">
              </label>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="row sp" style="margin-bottom:10px">
            <h2 style="margin:0">${E(T('gym_custom_types'))}</h2>
            ${hasHidden ? `<button class="btn s" data-act="restoretypes">${E(T('gym_restore_types'))}</button>` : ''}
          </div>
          <form data-form="addtype" class="row" style="margin-bottom:12px">
            <input name="name" class="grow" placeholder="${E(T('gym_new_type_ph'))}" required>
            <button class="btn p">${E(T('add'))}</button>
          </form>
          <div class="tabs">
            ${workoutTypes.map(t => `
              <span class="type-chip ${curEdit === t ? 'on' : ''}">
                <button type="button" class="pick" data-act="picktype" data-t="${E(t)}">${E(t)}</button>
                <button type="button" class="del" data-act="deltype" data-t="${E(t)}" title="${E(T('del'))}" aria-label="${E(T('del'))} ${E(t)}">✕</button>
              </span>
            `).join('')}
          </div>
          ${curEdit ? `<div class="row sp" style="margin-bottom:8px">
            <b>${E(curEdit)}</b>
            <button class="btn s danger" data-act="deltype" data-t="${E(curEdit)}">${E(T('del'))}</button>
          </div>
          <div style="margin-bottom:10px">
            ${curTpl.map((ex, idx) => `
              <div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--line)">
                <span>${E(ex)}</span>
                <button class="btn s" data-act="deltplex" data-t="${E(curEdit)}" data-i="${idx}">✕</button>
              </div>`).join('') || `<div class="sub">${E(T('gym_no_ex'))}</div>`}
          </div>
          <form data-form="addtplex" class="row">
            <input type="hidden" name="type" value="${E(curEdit)}">
            <input name="ex" class="grow" placeholder="${E(T('gym_tpl_ex_ph'))}" required>
            <button class="btn">${E(T('add'))}</button>
          </form>` : `<div class="sub">${E(T('gym_no_ex'))}</div>`}
        </div>`;
      } else if (mod.view === 'stats') {
        main = `
        <div class="card">
          <h2>${E(T('gym_pr_title'))}</h2>
          <div class="tbl-wrap"><table>${prRows || `<tr><td class="mute">${E(T('gym_no_pr'))}</td></tr>`}</table></div>
        </div>
        <div class="card">
          <h2>${E(T('gym_weight_title'))}</h2>
          ${spark(body)}
          <div class="sub" style="margin:6px 0">${body.length ? E(T('gym_weight_last', body[body.length - 1].kg, body[body.length - 1].d)) : ''}</div>
          <form data-form="addbody" class="row" style="margin-top:8px">
            <input name="kg" type="number" step="0.1" placeholder="kg" required style="width:100px">
            <button class="btn p">${E(T('gym_log_today'))}</button>
          </form>
        </div>`;
      } else {
        main = `
        <div class="grid g2">
          <div class="card">
            <div class="row sp" style="margin-bottom:6px">
              <b>👟 ${E(T('gym_steps'))} · ${E(sel === U.today() ? T('today') : sel)}</b>
              <span class="sub num">${stepPct}%</span>
            </div>
            <div class="big num" style="font-size:20px">${(dy.steps || 0).toLocaleString('vi-VN')} <span class="sub">/ ${stepTarget.toLocaleString('vi-VN')} ${E(T('gym_step_unit'))}</span></div>
            <div class="bar" style="margin:8px 0 10px"><i style="width:${stepPct}%;${stepPct >= 100 ? 'background:var(--ok)' : ''}"></i></div>
            <div class="row">
              <input type="number" min="0" step="100" value="${dy.steps || 0}" data-chg="setsteps" style="width:104px">
              <button class="btn s" data-act="addsteps" data-v="1000">+1k</button>
              <button class="btn s" data-act="addsteps" data-v="2000">+2k</button>
            </div>
          </div>

          <div class="card">
            <div class="row sp" style="margin-bottom:6px">
              <b>💧 ${E(T('gym_water'))} · ${E(sel === U.today() ? T('today') : sel)}</b>
              <span class="sub num">${waterPct}%</span>
            </div>
            <div class="big num" style="font-size:20px">${(dy.water || 0).toLocaleString('vi-VN')} <span class="sub">/ ${waterTarget.toLocaleString('vi-VN')} ${E(T('gym_water_unit'))}</span></div>
            <div class="bar" style="margin:8px 0 10px"><i style="width:${waterPct}%;${waterPct >= 100 ? 'background:var(--ok)' : ''}"></i></div>
            <div class="row">
              <input type="number" min="0" step="50" value="${dy.water || 0}" data-chg="setwater" style="width:104px">
              <button class="btn s" data-act="addwater" data-v="250">+250ml</button>
              <button class="btn s" data-act="addwater" data-v="500">+500ml</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="row sp" style="margin-bottom:10px">
            <div class="row">
              <button class="btn s" data-act="mprev">‹</button>
              <b>${E(U.monthLabel(ym))}</b>
              <button class="btn s" data-act="mnext">›</button>
            </div>
            <span class="sub">${E(T('gym_sessions_month', monthDone))}</span>
          </div>
          <div class="cal">${dows.map(h => `<div class="h">${E(h)}</div>`).join('')}${cells}</div>
        </div>

        <div class="card">
          <div class="row sp" style="margin-bottom:10px">
            <h2 style="margin:0">${E(sel)}${sel === U.today() ? ' · ' + E(T('today')) : ''}</h2>
            <button class="btn ${log.done ? 'on' : 'p'}" data-act="toggle">${E(log.done ? T('gym_done_btn') : T('gym_mark_done'))}</button>
          </div>
          <div class="row" style="margin-bottom:10px">
            <select data-chg="settype">${types.map(t => `<option value="${E(t)}" ${log.type === t ? 'selected' : ''}>${E(t)}</option>`).join('')}</select>
            <button class="btn s" data-act="tpl">${E(T('gym_load_tpl'))}</button>
            <button class="btn s" data-act="copylast" title="${E(A.lang() === 'en' ? 'Copy exercises & weights from last matching session' : 'Lặp lại bài tập & mức tạ buổi gần nhất cùng loại')}">↺ ${E(A.lang() === 'en' ? 'Repeat last' : 'Lặp buổi gần nhất')}</button>
            <span class="sub">${E(T('gym_rest'))}</span>
            ${[60, 90, 120].map(x => `<button class="btn s" data-act="rest" data-s="${x}">${x}s</button>`).join('')}
            <b id="rest" class="num acc"></b>
          </div>
          ${exHtml || `<div class="mute sub" style="margin-bottom:10px">${E(T('gym_no_ex'))}</div>`}
          <form data-form="addex" class="row" style="margin-top:10px">
            <input name="name" list="exlist" class="grow" placeholder="${E(T('gym_add_ex_ph'))}" required>
            <datalist id="exlist">${allExNames.map(x => `<option value="${E(x)}">`).join('')}</datalist>
            <button class="btn">${E(T('add'))}</button>
          </form>
          <textarea data-chg="note" placeholder="${E(T('gym_note_ph'))}" style="width:100%;margin-top:10px" rows="2">${E(log.note || '')}</textarea>
          ${vol(log) ? `<div class="sub" style="margin-top:6px">${E(T('gym_total_vol'))}: <b class="num">${vol(log).toLocaleString('vi-VN')} kg</b></div>` : ''}
        </div>`;
      }

      return `
      <div class="grid g3">
        <div class="card">
          <div class="sub">${E(T('gym_week'))}</div>
          <div class="big num">${weekDone(U.today())}<span class="mute" style="font-size:14px"> / ${g.goal}</span></div>
          <div class="bar"><i style="width:${Math.min(100, weekDone(U.today()) / g.goal * 100)}%"></i></div>
        </div>
        <div class="card">
          <div class="sub">${E(T('gym_streak'))}</div>
          <div class="big num">${gymStreak()} 🔥</div>
        </div>
        <div class="card">
          <div class="sub">${E(T('gym_today_plan'))}</div>
          <div class="big">${E(plan(U.today()))}</div>
        </div>
      </div>
      <div class="tabs">${views.map(v => `<button class="btn s ${mod.view === v[0] ? 'on' : ''}" data-act="view" data-v="${v[0]}">${E(v[1])}</button>`).join('')}</div>
      ${main}`;
    },
    on: {
      view: el => { mod.view = el.dataset.v; },
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      pick: el => { mod.sel = el.dataset.d; },
      setplan: el => { S().gym.plan[el.dataset.k] = el.value; },
      setgoal: el => { S().gym.goal = Math.max(1, Math.min(7, Number(el.value) || 3)); },
      setstepgoal: el => { S().gym.stepTarget = Math.max(500, Number(el.value) || 8000); },
      setwatergoal: el => { S().gym.waterTarget = Math.max(500, Number(el.value) || 2500); },
      setsteps: el => { dy().steps = Math.max(0, Number(el.value) || 0); },
      addsteps: el => { dy().steps = (dy().steps || 0) + Number(el.dataset.v); },
      setwater: el => { dy().water = Math.max(0, Number(el.value) || 0); },
      addwater: el => { dy().water = (dy().water || 0) + Number(el.dataset.v); },
      addtype: d => {
        const name = (d.name || '').trim();
        if (!name || isRest(name)) return false;
        const g = S().gym;
        g.hiddenTypes = (g.hiddenTypes || []).filter(x => x !== name);
        if (!DEFAULT_TYPES.includes(name) && !(g.customTypes || []).includes(name)) {
          g.customTypes = g.customTypes || [];
          g.customTypes.push(name);
        }
        if (!g.templates[name]) g.templates[name] = [];
        mod.editType = name;
      },
      deltype: el => {
        const t = el.dataset.t;
        if (isRest(t)) return false;
        const g = S().gym;
        if (allTypes().filter(x => !isRest(x)).length <= 1) {
          A.toast(T('gym_keep_one_type'));
          return false;
        }
        if (!confirm(T('gym_del_type_confirm', t))) return false;
        g.customTypes = (g.customTypes || []).filter(x => x !== t);
        if (DEFAULT_TYPES.includes(t)) {
          g.hiddenTypes = g.hiddenTypes || [];
          if (!g.hiddenTypes.includes(t)) g.hiddenTypes.push(t);
        }
        delete g.templates[t];
        Object.keys(g.plan).forEach(k => { if (g.plan[k] === t) g.plan[k] = 'Nghỉ'; });
        const rem = allTypes().filter(x => !isRest(x));
        mod.editType = rem[0] || '';
        A.toast(T('gym_type_deleted', t));
      },
      restoretypes: () => {
        S().gym.hiddenTypes = [];
        if (!mod.editType) mod.editType = 'Push';
        A.toast(T('gym_types_restored'));
      },
      picktype: el => { mod.editType = el.dataset.t; },
      addtplex: d => {
        const type = d.type, ex = (d.ex || '').trim();
        if (!ex) return false;
        const list = tplFor(type).slice();
        if (!list.includes(ex)) list.push(ex);
        S().gym.templates[type] = list;
      },
      deltplex: el => {
        const type = el.dataset.t, i = Number(el.dataset.i);
        const list = tplFor(type).slice();
        list.splice(i, 1);
        S().gym.templates[type] = list;
      },
      toggle: () => { const l = lg(); l.done = !l.done; if (l.done) { A.toast(T('gym_toast_done')); A.celebrate(); } },
      settype: el => { lg().type = el.value; },
      tpl: () => { const l = lg(); tplFor(l.type).forEach(n => { if (!l.exercises.some(e => e.name === n)) l.exercises.push({ name: n, sets: [] }); }); },
      copylast: () => {
        const l = lg(), d = mod.sel;
        const prevDate = Object.keys(S().gym.logs).filter(k => k < d && S().gym.logs[k] && S().gym.logs[k].type === l.type && (S().gym.logs[k].exercises || []).length).sort().pop();
        if (!prevDate) { A.toast(A.lang() === 'en' ? 'No previous session found' : 'Chưa có buổi cũ cùng loại'); return false; }
        const prev = S().gym.logs[prevDate];
        l.exercises = (prev.exercises || []).map(e => ({ name: e.name, sets: (e.sets || []).map(x => ({ w: x.w, r: x.r })) }));
        A.toast(A.lang() === 'en' ? `Copied from ${prevDate}` : `Đã chép từ ${prevDate}`);
      },
      addex: d => { lg().exercises.push({ name: d.name.trim(), sets: [] }); },
      exdel: el => { lg().exercises.splice(Number(el.dataset.i), 1); },
      addset: d => {
        const e = lg().exercises[Number(d.i)];
        const w = Number(d.w), r = Number(d.r);
        const prevBest = (prs()[e.name] && prs()[e.name].e) || 0;
        const curE1 = w * (1 + r / 30);
        e.sets.push({ w, r });
        if (prevBest > 0 && curE1 > prevBest) {
          A.toast(A.lang() === 'en' ? `🏆 New PR on ${e.name}!` : `🏆 Kỷ lục mới: ${e.name}!`);
          if (A.celebrate) A.celebrate();
        }
      },
      undoset: el => { lg().exercises[Number(el.dataset.i)].sets.pop(); },
      note: el => { lg().note = el.value; return 'save'; },
      addbody: d => { const g = S().gym; g.body = g.body.filter(b => b.d !== U.today()); g.body.push({ d: U.today(), kg: Number(d.kg) }); },
      rest: el => { startRest(Number(el.dataset.s)); return false; }
    }
  };

  function lg() { const g = S().gym, d = mod.sel; return g.logs[d] || (g.logs[d] = { type: plan(d), done: false, exercises: [], note: '' }); }
  function dy() { const g = S().gym, d = mod.sel; g.daily = g.daily || {}; return g.daily[d] || (g.daily[d] = { steps: 0, water: 0 }); }
  let rt = null;
  function startRest(sec) {
    clearInterval(rt); let n = sec; const el = () => document.getElementById('rest');
    const tick = () => { if (el()) el().textContent = n > 0 ? n + 's' : T('gym_rest_over'); if (n-- <= 0) { clearInterval(rt); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } };
    tick(); rt = setInterval(tick, 1000);
  }
})(window.A);
