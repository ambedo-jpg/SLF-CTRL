(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const L = (vi, en) => A.lang() === 'en' ? en : vi;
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
  const CARDIO_PRESETS = () => A.lang() === 'en'
    ? ['Running', 'Incline walk', 'Cycling', 'Jump rope', 'Rowing', 'Stairmaster']
    : ['Chạy bộ', 'Đi bộ dốc', 'Đạp xe', 'Nhảy dây', 'Rowing', 'Stairmaster'];
  const DOW_KEYS = ['1', '2', '3', '4', '5', '6', '0'];

  const TYPE_COLORS = {
    'Push': '#ea580c',
    'Pull': '#2563eb',
    'Legs': '#16a34a',
    'Upper': '#9333ea',
    'Lower': '#0d9488',
    'Full body': '#db2777',
    'Cardio': '#d97706'
  };
  const typeColor = t => {
    if (isRest(t)) return 'var(--mute)';
    if (TYPE_COLORS[t]) return TYPE_COLORS[t];
    const palette = ['#0891b2', '#4f46e5', '#be123c', '#65a30d', '#c2410c', '#7c3aed'];
    let h = 0; for (let i = 0; i < String(t).length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return palette[Math.abs(h) % palette.length];
  };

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
  const vol = l => (l.exercises || []).reduce((a, e) => a + (e.sets || []).reduce((b, s) => b + s.w * s.r, 0), 0);
  const totalSets = l => (l.exercises || []).reduce((a, e) => a + (e.sets || []).length, 0);
  const e1rm = s => s.w * (1 + s.r / 30);

  const normName = s => String(s || '').trim().toLowerCase();
  function moveItem(arr, from, to) {
    if (!Array.isArray(arr) || from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return false;
    const [item] = arr.splice(from, 1);
    arr.splice(to, 0, item);
    return true;
  }
  function bindSortable(containerId, itemSelector, onMove) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const items = box.querySelectorAll(itemSelector);
    if (items.length < 2) return;
    let dragIdx = -1;
    let overIdx = -1;
    let placeAfter = false;

    const clearMarks = () => {
      box.querySelectorAll(itemSelector).forEach(el => el.classList.remove('dragging', 'drag-over-top', 'drag-over-bottom'));
    };
    const markOver = (el, idx, clientY) => {
      if (dragIdx === -1 || idx === dragIdx) {
        box.querySelectorAll(itemSelector).forEach(x => x.classList.remove('drag-over-top', 'drag-over-bottom'));
        overIdx = -1;
        return;
      }
      const r = el.getBoundingClientRect();
      placeAfter = clientY > r.top + r.height / 2;
      overIdx = idx;
      box.querySelectorAll(itemSelector).forEach(x => x.classList.remove('drag-over-top', 'drag-over-bottom'));
      el.classList.add(placeAfter ? 'drag-over-bottom' : 'drag-over-top');
    };
    const commit = () => {
      if (dragIdx === -1 || overIdx === -1) { dragIdx = -1; overIdx = -1; clearMarks(); return; }
      const insertIdx = placeAfter ? overIdx + 1 : overIdx;
      const toIdx = insertIdx > dragIdx ? insertIdx - 1 : insertIdx;
      const from = dragIdx;
      dragIdx = -1;
      overIdx = -1;
      clearMarks();
      if (toIdx !== from && onMove(from, toIdx)) { A.save(); A.render(); }
    };

    items.forEach(item => {
      const handle = item.querySelector('.gym-drag-handle');
      if (handle) {
        handle.addEventListener('mousedown', () => { item.draggable = true; });
        handle.addEventListener('mouseup', () => { item.draggable = false; });
        handle.addEventListener('touchstart', () => {
          dragIdx = Number(item.dataset.sidx);
          overIdx = -1;
          item.classList.add('dragging');
        }, { passive: true });
        handle.addEventListener('touchmove', e => {
          if (dragIdx === -1 || !e.touches.length) return;
          e.preventDefault();
          const t = e.touches[0];
          const hit = document.elementFromPoint(t.clientX, t.clientY);
          const target = hit && hit.closest(itemSelector);
          if (target && box.contains(target)) {
            markOver(target, Number(target.dataset.sidx), t.clientY);
          }
        }, { passive: false });
        handle.addEventListener('touchend', commit);
        handle.addEventListener('touchcancel', () => { dragIdx = -1; overIdx = -1; clearMarks(); });
      }
      item.addEventListener('dragstart', e => {
        if (!item.draggable) { e.preventDefault(); return; }
        dragIdx = Number(item.dataset.sidx);
        overIdx = -1;
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(dragIdx)); } catch (_) {}
      });
      item.addEventListener('dragend', () => {
        item.draggable = false;
        dragIdx = -1;
        overIdx = -1;
        clearMarks();
      });
      item.addEventListener('dragover', e => {
        if (dragIdx === -1) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        markOver(item, Number(item.dataset.sidx), e.clientY);
      });
      item.addEventListener('drop', e => {
        if (dragIdx === -1) return;
        e.preventDefault();
        commit();
      });
    });
  }
  function parseBulkNames(raw) {
    const seen = new Set();
    const out = [];
    String(raw || '')
      .split(/[\r\n,;]+/)
      .map(s => s.replace(/^\s*(?:[-*•·]+|\d+[.)])\s*/, '').trim())
      .filter(Boolean)
      .forEach(name => {
        const k = normName(name);
        if (!seen.has(k)) { seen.add(k); out.push(name); }
      });
    return out;
  }
  function addExercisesToLog(log, names) {
    log.exercises = log.exercises || [];
    const existing = new Set(log.exercises.map(e => normName(e.name)));
    let added = 0, skipped = 0;
    names.forEach(raw => {
      const n = String(raw || '').trim();
      if (!n) return;
      const k = normName(n);
      if (existing.has(k)) { skipped++; return; }
      existing.add(k);
      log.exercises.push({ name: n, sets: [] });
      added++;
    });
    return { added, skipped };
  }
  function addExercisesToTpl(type, names) {
    const list = tplFor(type).slice();
    const existing = new Set(list.map(normName));
    let added = 0, skipped = 0;
    names.forEach(raw => {
      const n = String(raw || '').trim();
      if (!n) return;
      const k = normName(n);
      if (existing.has(k)) { skipped++; return; }
      existing.add(k);
      list.push(n);
      added++;
    });
    S().gym.templates[type] = list;
    return { added, skipped };
  }
  function bulkToast(res) {
    if (res.added === 0 && res.skipped > 0) {
      A.toast(L(`Tất cả ${res.skipped} bài đã có sẵn`, `All ${res.skipped} exercises already exist`));
    } else if (res.skipped > 0) {
      A.toast(L(`Đã thêm ${res.added} bài (bỏ qua ${res.skipped} trùng)`, `Added ${res.added} (skipped ${res.skipped} duplicates)`));
    } else if (res.added > 0) {
      A.toast(L(`Đã thêm ${res.added} bài tập`, `Added ${res.added} exercise${res.added > 1 ? 's' : ''}`));
    }
  }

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
    Object.entries(S().gym.logs).forEach(([d, l]) => (l.exercises || []).forEach(e => (e.sets || []).forEach(s => {
      if (!best[e.name] || e1rm(s) > best[e.name].e) best[e.name] = { e: e1rm(s), w: s.w, r: s.r, d };
    })));
    return best;
  }
  function lastExSets(beforeDate) {
    const out = {};
    const dates = Object.keys(S().gym.logs).filter(d => d < beforeDate).sort().reverse();
    for (const d of dates) {
      const l = S().gym.logs[d];
      if (!l || !Array.isArray(l.exercises)) continue;
      for (const e of l.exercises) {
        const k = normName(e.name);
        if (!out[k] && Array.isArray(e.sets) && e.sets.length) {
          out[k] = { d, sets: e.sets.map(x => ({ w: x.w, r: x.r })) };
        }
      }
    }
    return out;
  }
  function spark(pts) {
    if (pts.length < 2) return `<div class="gym-empty-inline">${E(T('gym_weight_need2'))}</div>`;
    const v = pts.map(p => p.kg), mn = Math.min(...v), mx = Math.max(...v);
    const W = 420, H = 110, padX = 14, padY = 18;
    const coords = pts.map((p, i) => ({
      x: padX + (i / (pts.length - 1)) * (W - padX * 2),
      y: padY + (1 - (mx === mn ? 0.5 : (p.kg - mn) / (mx - mn))) * (H - padY * 2),
      kg: p.kg, d: p.d
    }));
    const line = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const area = `${coords[0].x.toFixed(1)},${H - 6} ${line} ${coords[coords.length - 1].x.toFixed(1)},${H - 6}`;
    const dots = coords.map((c, idx) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${idx === coords.length - 1 ? 4.5 : 3}" fill="var(--acc)" stroke="var(--panel)" stroke-width="2"><title>${E(c.d)}: ${c.kg}kg</title></circle>`).join('');
    return `
      <div class="gym-chart-wrap">
        <div class="gym-chart-bounds sub num"><span>${mx} kg</span><span>${mn} kg</span></div>
        <svg viewBox="0 0 ${W} ${H}" class="gym-spark" preserveAspectRatio="none">
          <defs>
            <linearGradient id="gymWeightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--acc)" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="var(--acc)" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          <polygon fill="url(#gymWeightGrad)" points="${area}"/>
          <polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${line}"/>
          ${dots}
        </svg>
        <div class="gym-chart-axis sub num"><span>${E(pts[0].d)}</span><span>${E(pts[pts.length - 1].d)}</span></div>
      </div>`;
  }

  A.gym = { plan, weekDone, gymStreak, dayType, dailyOf };

  let rt = null;
  const mod = A.mods.gym = {
    id: 'gym', group: 'life', order: 30, icon: '🏋️', label: 'Lịch tập Gym', short: 'Gym',
    subKey: 'sub_gym', keys: 'gym tập workout steps water',
    sel: U.today(), view: 'cal', editType: 'Push',
    // UI-only transient state (not saved)
    bulkOpen: false, bulkMode: 'pick', bulkPick: [], bulkQ: '', bulkText: '',
    tplBulkOpen: false, tplBulkText: '',
    restLeft: 0, restTotal: 0, lastRestSec: 90, autoRest: false,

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
      const wkDone = weekDone(U.today());
      const wkPct = Math.min(100, Math.round(wkDone / Math.max(1, g.goal) * 100));
      const streak = gymStreak();
      const todayPlan = plan(U.today());
      const todayDone = !!(g.logs[U.today()] && g.logs[U.today()].done);

      const pr = prs();
      const prevMap = lastExSets(sel);
      const allExNames = [...new Set([
        ...Object.values(DEFAULT_TPL).flat(),
        ...Object.values(g.templates || {}).flat(),
        ...Object.values(g.logs || {}).flatMap(l => (l.exercises || []).map(e => e.name))
      ])];

      const cells = U.monthGrid(ym).map(c => {
        const l = g.logs[c.date], t = dayType(c.date);
        const h = g.daily && g.daily[c.date];
        const hasHabit = h && ((h.steps || 0) >= stepTarget || (h.water || 0) >= waterTarget);
        const tc = typeColor(t);
        const tag = l && l.done
          ? `<span class="gym-cal-tag done">✓ ${E(t)}</span>`
          : (!isRest(t) ? `<span class="gym-cal-tag" style="--tc:${tc}">${E(t)}</span>` : '');
        return `<div class="day gym-day ${c.inMonth ? '' : 'out'} ${c.date === U.today() ? 'today' : ''} ${c.date === sel ? 'sel' : ''} ${l && l.done ? 'is-done' : ''}" data-act="pick" data-d="${c.date}" role="button" tabindex="0" aria-pressed="${c.date === sel}" aria-label="${E(c.date)}${!isRest(t) ? ' · ' + E(t) : ''}${l && l.done ? ' ✓' : ''}">
          <div class="gym-day-top">
            <span class="dnum">${c.day}</span>
            ${hasHabit ? `<span class="gym-habit-dot" title="${E(L('Đạt mục tiêu bước hoặc nước', 'Hit step or water goal'))}"></span>` : ''}
          </div>
          ${tag}
        </div>`;
      }).join('');

      const exLen = (log.exercises || []).length;
      const exHtml = (log.exercises || []).map((e, i) => {
        const sets = e.sets || [];
        const exVol = sets.reduce((a, x) => a + x.w * x.r, 0);
        const best = pr[e.name];
        const prev = prevMap[normName(e.name)];
        const defW = sets.length ? sets[sets.length - 1].w : (prev && prev.sets.length ? prev.sets[0].w : '');
        const defR = sets.length ? sets[sets.length - 1].r : (prev && prev.sets.length ? prev.sets[0].r : '');
        const setRows = sets.map((x, si) => {
          const isBest = best && best.d === sel && x.w === best.w && x.r === best.r;
          const sVol = Math.round(x.w * x.r);
          return `
          <div class="gym-set-row ${isBest ? 'is-pr' : ''}">
            <span class="gym-snum num">${si + 1}</span>
            <div class="gym-sval num">
              <b>${x.w}</b><span class="unit">kg</span>
              <span class="sep">×</span>
              <b>${x.r}</b><span class="unit">rep</span>
            </div>
            <div class="gym-smeta num">
              ${isBest ? `<span class="gym-pr-mini">🏆 PR</span>` : ''}
              <span class="sub">${sVol.toLocaleString('vi-VN')}kg</span>
              <span class="sub mute gym-e1rm">~${Math.round(e1rm(x))} 1RM</span>
            </div>
            <div class="gym-sacts">
              <button type="button" class="btn s icon-btn" data-act="dupset" data-i="${i}" data-si="${si}" title="${E(L('Lặp lại set này', 'Duplicate set'))}" aria-label="${E(L('Lặp lại set này', 'Duplicate set'))}">⧉</button>
              <button type="button" class="btn s icon-btn gym-ex-del" data-act="delset" data-i="${i}" data-si="${si}" title="${E(T('del'))}" aria-label="${E(T('del'))} set ${si + 1}">✕</button>
            </div>
          </div>`;
        }).join('');
        return `
        <div class="gym-ex" data-sidx="${i}">
          <div class="gym-ex-head">
            <div class="gym-ex-title">
              ${exLen > 1 ? `<span class="drag-handle gym-drag-handle" title="${E(L('Kéo để đổi vị trí', 'Drag to reorder'))}" aria-hidden="true">⋮⋮</span>` : ''}
              <span class="gym-ex-num num">${i + 1}</span>
              <div class="gym-ex-meta">
                <div class="row" style="gap:6px">
                  <b class="gym-ex-name">${E(e.name)}</b>
                  ${best ? `<span class="gym-pr-mini num" title="${E(L('Kỷ lục ước tính', 'Best PR'))}">🏆 ${best.w}×${best.r}</span>` : ''}
                </div>
                <div class="sub num">${sets.length ? `${sets.length} set · ${exVol.toLocaleString('vi-VN')} kg` : E(T('gym_no_sets'))}</div>
                ${prev ? `<div class="gym-prev-hint num">
                  <span>${E(L('Lần trước', 'Last'))} (${E(prev.d.slice(5))}): ${prev.sets.map(x => `${x.w}×${x.r}`).join(' · ')}</span>
                  ${!sets.length ? `<button type="button" class="gym-mini-btn" data-act="copyexprev" data-i="${i}">↺ ${E(L('Chép set cũ', 'Copy'))}</button>` : ''}
                </div>` : ''}
              </div>
            </div>
            <div class="gym-ex-acts">
              ${exLen > 1 ? `
                <button type="button" class="btn s icon-btn gym-move-btn" data-act="exup" data-i="${i}" ${i === 0 ? 'disabled' : ''} title="${E(L('Lên', 'Move up'))}" aria-label="${E(L('Đưa lên', 'Move up'))} ${E(e.name)}">↑</button>
                <button type="button" class="btn s icon-btn gym-move-btn" data-act="exdown" data-i="${i}" ${i === exLen - 1 ? 'disabled' : ''} title="${E(L('Xuống', 'Move down'))}" aria-label="${E(L('Đưa xuống', 'Move down'))} ${E(e.name)}">↓</button>
              ` : ''}
              <button class="btn s icon-btn gym-ex-del" data-act="exdel" data-i="${i}" title="${E(T('del'))}" aria-label="${E(T('del'))} ${E(e.name)}">✕</button>
            </div>
          </div>
          ${setRows ? `<div class="gym-set-table">${setRows}</div>` : ''}
          <form data-form="addset" class="gym-set-composer">
            <input type="hidden" name="i" value="${i}">
            <div class="gym-stepper">
              <button type="button" class="gym-step-btn" data-act="stepval" data-k="w" data-d="-2.5" aria-label="-2.5 kg">−2.5</button>
              <label class="gym-step-mid">
                <input name="w" type="number" step="0.5" min="0" placeholder="0" value="${defW}" required>
                <span>kg</span>
              </label>
              <button type="button" class="gym-step-btn" data-act="stepval" data-k="w" data-d="2.5" aria-label="+2.5 kg">+2.5</button>
            </div>
            <span class="mute gym-times">×</span>
            <div class="gym-stepper">
              <button type="button" class="gym-step-btn" data-act="stepval" data-k="r" data-d="-1" aria-label="-1 rep">−1</button>
              <label class="gym-step-mid sm">
                <input name="r" type="number" min="1" placeholder="10" value="${defR}" required>
                <span>rep</span>
              </label>
              <button type="button" class="gym-step-btn" data-act="stepval" data-k="r" data-d="1" aria-label="+1 rep">+1</button>
            </div>
            <button class="btn p gym-save-set">＋ Set ${sets.length + 1}</button>
          </form>
        </div>`;
      }).join('');

      // Bulk-add drawer for workout log
      const curExSet = new Set((log.exercises || []).map(e => normName(e.name)));
      const qLow = mod.bulkQ.trim().toLowerCase();
      const tplSet = new Set(tplFor(log.type).map(normName));
      const pickPool = [...new Set([...tplFor(log.type), ...allExNames])].filter(n => !qLow || n.toLowerCase().includes(qLow));
      const pickCount = mod.bulkPick.length;
      const parsedCount = parseBulkNames(mod.bulkText).length;

      const bulkDrawer = mod.bulkOpen ? `
        <div class="gym-bulk-box">
          <div class="gym-bulk-head">
            <div class="gym-seg sm">
              <button type="button" class="${mod.bulkMode === 'pick' ? 'on' : ''}" data-act="bulkmode" data-m="pick">${E(L('Chọn nhanh', 'Quick pick'))}${pickCount ? ` (${pickCount})` : ''}</button>
              <button type="button" class="${mod.bulkMode === 'paste' ? 'on' : ''}" data-act="bulkmode" data-m="paste">${E(L('Dán danh sách', 'Paste list'))}${parsedCount ? ` (${parsedCount})` : ''}</button>
            </div>
            <button type="button" class="btn s icon-btn" data-act="togglebulk" aria-label="${E(T('close'))}">✕</button>
          </div>
          ${mod.bulkMode === 'pick' ? `
            <div class="row" style="margin-bottom:8px">
              <input type="search" class="grow" data-chg="bulkq" id="gym-bulk-q" value="${E(mod.bulkQ)}" placeholder="${E(L('Lọc nhanh tên bài tập…', 'Filter exercises…'))}">
              ${tplFor(log.type).length ? `<button type="button" class="btn s" data-act="bulkpicktpl">${E(L('Chọn mẫu', 'Select template'))}</button>` : ''}
              ${pickCount ? `<button type="button" class="btn s" data-act="bulkclear">${E(L('Bỏ chọn', 'Clear'))}</button>` : ''}
            </div>
            <div class="gym-chip-grid">
              ${pickPool.map(name => {
                const exists = curExSet.has(normName(name));
                const on = mod.bulkPick.includes(name);
                const isTpl = tplSet.has(normName(name));
                return `<button type="button" class="gym-pick-chip ${on ? 'on' : ''} ${exists ? 'exists' : ''} ${isTpl && !exists ? 'is-tpl' : ''}" ${exists ? 'disabled' : `data-act="bulkpick" data-n="${E(name)}"`}>
                  <span>${exists ? '✓' : (on ? '✓' : '+')}</span>
                  <span>${E(name)}</span>
                </button>`;
              }).join('') || `<div class="sub mute">${E(L('Không tìm thấy bài tập phù hợp.', 'No matching exercises.'))}</div>`}
            </div>
            <div class="row sp gym-bulk-foot">
              <span class="sub">${E(L(`Đang chọn ${pickCount} bài tập`, `${pickCount} exercise(s) selected`))}</span>
              <button type="button" class="btn p" ${pickCount ? '' : 'disabled'} data-act="bulkaddpicked">${E(L(`Thêm ${pickCount || ''} bài đã chọn`, `Add ${pickCount || ''} selected`))}</button>
            </div>
          ` : `
            <div class="sub" style="margin-bottom:6px">${E(L('Nhập mỗi bài 1 dòng, hoặc cách nhau bằng dấu phẩy (,). Tự bỏ dấu gạch đầu dòng và bài trùng.', 'One exercise per line or comma-separated. Bullets and duplicates are cleaned automatically.'))}</div>
            <textarea id="gym-bulk-text" rows="5" placeholder="${E(L('VD:\nBench press\nIncline dumbbell press\nCable fly\nLateral raise', 'e.g.\nBench press\nIncline dumbbell press\nCable fly\nLateral raise'))}">${E(mod.bulkText)}</textarea>
            <div class="row sp gym-bulk-foot">
              <span class="sub" id="gym-bulk-count">${E(L(`Phát hiện ${parsedCount} bài tập`, `${parsedCount} exercise(s) detected`))}</span>
              <button type="button" class="btn p" data-act="bulkaddtext">${E(L('Thêm tất cả bài', 'Add all exercises'))}</button>
            </div>
          `}
        </div>` : '';

      const prRows = Object.entries(pr).sort((a, b) => b[1].e - a[1].e).slice(0, 12).map(([n, p], idx) => `
        <div class="gym-pr-row">
          <span class="gym-pr-rank ${idx < 3 ? 'top' : ''} num">${idx + 1}</span>
          <div class="grow" style="min-width:0">
            <b class="gym-pr-name">${E(n)}</b>
            <div class="sub num">${E(p.d)}</div>
          </div>
          <div class="gym-pr-val num">
            <b>${p.w}kg × ${p.r}</b>
            <span class="sub">~${Math.round(p.e)}kg 1RM</span>
          </div>
        </div>`).join('');

      const body = g.body.slice(-30);
      const views = [['cal', T('gym_tab_cal')], ['plan', T('gym_tab_plan')], ['stats', T('gym_tab_stats')]];

      let main;
      if (mod.view === 'plan') {
        const workoutTypes = types.filter(t => !isRest(t));
        const curEdit = workoutTypes.includes(mod.editType) ? mod.editType : (workoutTypes[0] || '');
        const curTpl = curEdit ? tplFor(curEdit) : [];
        const hasHidden = (g.hiddenTypes || []).length > 0;
        main = `
        <div class="grid g2">
          <div class="card">
            <h2>📅 ${E(T('gym_plan_title'))}</h2>
            <div class="gym-plan-list">
              ${DOW_KEYS.map((k, idx) => {
                const curT = g.plan[k] || 'Nghỉ';
                return `
                <div class="gym-plan-row">
                  <b class="gym-plan-dow">${E(dows[idx])}</b>
                  <span class="gym-color-dot" style="background:${typeColor(curT)}"></span>
                  <select class="grow" data-chg="setplan" data-k="${k}">
                    ${types.map(t => `<option value="${E(t)}" ${curT === t ? 'selected' : ''}>${E(t)}</option>`).join('')}
                  </select>
                </div>`;
              }).join('')}
            </div>
            <div class="row sp" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
              <b>${E(T('gym_goal_week'))}</b>
              <input type="number" min="1" max="7" value="${g.goal}" data-chg="setgoal" style="width:74px;text-align:center">
            </div>
          </div>

          <div class="card">
            <h2>🎯 ${E(T('gym_daily_targets'))}</h2>
            <div class="form-row" style="flex-direction:column;align-items:stretch;gap:14px">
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
          <div class="row sp" style="margin-bottom:12px">
            <h2 style="margin:0">🧩 ${E(T('gym_custom_types'))}</h2>
            ${hasHidden ? `<button class="btn s" data-act="restoretypes">${E(T('gym_restore_types'))}</button>` : ''}
          </div>
          <form data-form="addtype" class="row" style="margin-bottom:14px">
            <input name="name" class="grow" placeholder="${E(T('gym_new_type_ph'))}" required>
            <button class="btn p">${E(T('add'))}</button>
          </form>
          <div class="tabs">
            ${workoutTypes.map(t => `
              <span class="type-chip ${curEdit === t ? 'on' : ''}">
                <span class="gym-color-dot" style="background:${typeColor(t)};margin-left:8px"></span>
                <button type="button" class="pick" data-act="picktype" data-t="${E(t)}">${E(t)}</button>
                <button type="button" class="del" data-act="deltype" data-t="${E(t)}" title="${E(T('del'))}" aria-label="${E(T('del'))} ${E(t)}">✕</button>
              </span>
            `).join('')}
          </div>
          ${curEdit ? `
            <div class="gym-tpl-panel">
              <div class="row sp" style="margin-bottom:10px">
                <div class="row" style="gap:8px">
                  <span class="gym-color-dot" style="background:${typeColor(curEdit)}"></span>
                  <b>${E(curEdit)}</b>
                  <span class="sub num">(${curTpl.length})</span>
                </div>
                <div class="row" style="gap:6px">
                  <button type="button" class="btn s ${mod.tplBulkOpen ? 'on' : ''}" data-act="toggletplbulk">＋ ${E(L('Thêm nhiều', 'Bulk add'))}</button>
                  <button class="btn s danger" data-act="deltype" data-t="${E(curEdit)}">${E(T('del'))}</button>
                </div>
              </div>
              ${curTpl.length > 1 ? `<div class="sub gym-drag-hint">${E(L('Kéo biểu tượng ⋮⋮ để đổi thứ tự bài tập mẫu.', 'Drag ⋮⋮ to reorder template exercises.'))}</div>` : ''}
              <div class="gym-tpl-list" id="gym-tpl-list" data-type="${E(curEdit)}">
                ${curTpl.map((ex, idx) => `
                  <div class="gym-tpl-item" data-sidx="${idx}">
                    ${curTpl.length > 1 ? `<span class="drag-handle gym-drag-handle" title="${E(L('Kéo để đổi vị trí', 'Drag to reorder'))}" aria-hidden="true">⋮⋮</span>` : ''}
                    <span class="gym-ex-num sm num">${idx + 1}</span>
                    <span class="grow">${E(ex)}</span>
                    ${curTpl.length > 1 ? `
                      <button type="button" class="btn s icon-btn gym-move-btn" data-act="tplup" data-t="${E(curEdit)}" data-i="${idx}" ${idx === 0 ? 'disabled' : ''} title="${E(L('Lên', 'Move up'))}" aria-label="${E(L('Đưa lên', 'Move up'))} ${E(ex)}">↑</button>
                      <button type="button" class="btn s icon-btn gym-move-btn" data-act="tpldown" data-t="${E(curEdit)}" data-i="${idx}" ${idx === curTpl.length - 1 ? 'disabled' : ''} title="${E(L('Xuống', 'Move down'))}" aria-label="${E(L('Đưa xuống', 'Move down'))} ${E(ex)}">↓</button>
                    ` : ''}
                    <button class="btn s icon-btn gym-ex-del" data-act="deltplex" data-t="${E(curEdit)}" data-i="${idx}">✕</button>
                  </div>`).join('') || `<div class="gym-empty-inline">${E(T('gym_no_ex'))}</div>`}
              </div>
              ${mod.tplBulkOpen ? `
                <div class="gym-bulk-box" style="margin-top:10px">
                  <div class="sub" style="margin-bottom:6px">${E(L('Mỗi bài 1 dòng hoặc cách bằng dấu phẩy (,).', 'One exercise per line or comma-separated.'))}</div>
                  <textarea id="gym-tpl-bulk-text" rows="4" placeholder="${E(L('VD:\nSquat\nLeg press\nLeg curl', 'e.g.\nSquat\nLeg press\nLeg curl'))}">${E(mod.tplBulkText)}</textarea>
                  <div class="row sp gym-bulk-foot">
                    <button type="button" class="btn s" data-act="toggletplbulk">${E(T('close'))}</button>
                    <button type="button" class="btn p" data-act="addtplbulk" data-t="${E(curEdit)}">${E(L('Thêm tất cả vào mẫu', 'Add all to template'))}</button>
                  </div>
                </div>
              ` : ''}
              <form data-form="addtplex" class="row" style="margin-top:10px">
                <input type="hidden" name="type" value="${E(curEdit)}">
                <input name="ex" list="exlist" class="grow" placeholder="${E(L('Thêm 1 hoặc nhiều bài (cách bằng dấu phẩy)…', 'Add one or more (comma-separated)…'))}" required>
                <button class="btn p">${E(T('add'))}</button>
              </form>
            </div>` : `<div class="gym-empty-inline">${E(T('gym_no_ex'))}</div>`}
        </div>`;
      } else if (mod.view === 'stats') {
        main = `
        <div class="grid g2">
          <div class="card">
            <div class="row sp" style="margin-bottom:12px">
              <h2 style="margin:0">🏆 ${E(T('gym_pr_title'))}</h2>
              <span class="sub num">${Object.keys(pr).length} ${E(L('bài', 'lifts'))}</span>
            </div>
            <div class="gym-pr-list">${prRows || `<div class="gym-empty-inline">${E(T('gym_no_pr'))}</div>`}</div>
          </div>
          <div class="card">
            <h2>⚖️ ${E(T('gym_weight_title'))}</h2>
            ${spark(body)}
            <div class="sub" style="margin:8px 0 12px">${body.length ? E(T('gym_weight_last', body[body.length - 1].kg, body[body.length - 1].d)) : E(L('Chưa có dữ liệu cân nặng.', 'No weight entries yet.'))}</div>
            <form data-form="addbody" class="row">
              <div class="gym-num-wrap" style="width:118px">
                <input name="kg" type="number" step="0.1" placeholder="65.0" required>
                <span>kg</span>
              </div>
              <button class="btn p">${E(T('gym_log_today'))}</button>
            </form>
          </div>
        </div>`;
      } else {
        const curVol = vol(log);
        const curSets = totalSets(log);
        const curExCount = (log.exercises || []).length;
        const cardioList = log.cardio || [];
        const cardioMin = cardioList.reduce((a, c) => a + (Number(c.min) || 0), 0);
        const cardioDist = Math.round(cardioList.reduce((a, c) => a + (Number(c.dist) || 0), 0) * 100) / 100;
        const cardioCal = cardioList.reduce((a, c) => a + (Number(c.cal) || 0), 0);
        const allCardioNames = [...new Set([
          ...CARDIO_PRESETS(),
          ...Object.values(g.logs || {}).flatMap(l => (l.cardio || []).map(c => c.name))
        ])];
        const cardioSummary = [
          cardioMin ? `${cardioMin} ${L('phút', 'min')}` : '',
          cardioDist ? `${cardioDist} km` : '',
          cardioCal ? `${Math.round(cardioCal)} kcal` : ''
        ].filter(Boolean).join(' · ');
        const curTypeColor = typeColor(log.type);
        const restActive = mod.restLeft > 0;

        main = `
        <div class="grid g2">
          <div class="card gym-habit-card steps ${stepPct >= 100 ? 'complete' : ''}">
            <div class="row sp">
              <div class="row" style="gap:9px">
                <span class="gym-ico-badge steps">👟</span>
                <div>
                  <b class="gym-habit-title">${E(T('gym_steps'))}</b>
                  <div class="sub">${E(sel === U.today() ? T('today') : sel)}</div>
                </div>
              </div>
              <span class="gym-pct-badge num ${stepPct >= 100 ? 'ok' : ''}">${stepPct >= 100 ? '✓ ' : ''}${stepPct}%</span>
            </div>
            <div class="gym-habit-val num">${(dy.steps || 0).toLocaleString('vi-VN')} <span class="sub">/ ${stepTarget.toLocaleString('vi-VN')} ${E(T('gym_step_unit'))}</span></div>
            <div class="bar gym-bar"><i style="width:${stepPct}%"></i></div>
            <div class="row gym-habit-actions">
              <input type="number" min="0" step="100" value="${dy.steps || 0}" data-chg="setsteps" style="width:98px">
              <button class="btn s" data-act="addsteps" data-v="1000">+1k</button>
              <button class="btn s" data-act="addsteps" data-v="2000">+2k</button>
            </div>
          </div>

          <div class="card gym-habit-card water ${waterPct >= 100 ? 'complete' : ''}">
            <div class="row sp">
              <div class="row" style="gap:9px">
                <span class="gym-ico-badge water">💧</span>
                <div>
                  <b class="gym-habit-title">${E(T('gym_water'))}</b>
                  <div class="sub">${E(sel === U.today() ? T('today') : sel)}</div>
                </div>
              </div>
              <span class="gym-pct-badge num ${waterPct >= 100 ? 'ok' : ''}">${waterPct >= 100 ? '✓ ' : ''}${waterPct}%</span>
            </div>
            <div class="gym-habit-val num">${(dy.water || 0).toLocaleString('vi-VN')} <span class="sub">/ ${waterTarget.toLocaleString('vi-VN')} ${E(T('gym_water_unit'))}</span></div>
            <div class="bar gym-bar"><i style="width:${waterPct}%"></i></div>
            <div class="row gym-habit-actions">
              <input type="number" min="0" step="50" value="${dy.water || 0}" data-chg="setwater" style="width:98px">
              <button class="btn s" data-act="addwater" data-v="250">+250ml</button>
              <button class="btn s" data-act="addwater" data-v="500">+500ml</button>
            </div>
          </div>
        </div>

        <div class="card gym-cal-card">
          <div class="row sp" style="margin-bottom:12px">
            <div class="row">
              <button class="btn s icon-btn" data-act="mprev" aria-label="${E(L('Tháng trước', 'Previous month'))}">‹</button>
              <b class="gym-month-title">${E(U.monthLabel(ym))}</b>
              <button class="btn s icon-btn" data-act="mnext" aria-label="${E(L('Tháng sau', 'Next month'))}">›</button>
            </div>
            <span class="gym-month-pill num">✓ ${E(T('gym_sessions_month', monthDone))}</span>
          </div>
          <div class="cal">${dows.map(h => `<div class="h">${E(h)}</div>`).join('')}${cells}</div>
        </div>

        <div class="card gym-session-card" style="--tc:${curTypeColor}">
          <div class="gym-session-head">
            <div>
              <div class="row" style="gap:8px">
                <h2 style="margin:0">${E(sel)}${sel === U.today() ? ` · ${E(T('today'))}` : ''}</h2>
                <span class="gym-type-pill" style="--tc:${curTypeColor}">${E(log.type)}</span>
              </div>
              <div class="sub num" style="margin-top:3px">
                ${curExCount} ${E(L('bài', 'exercises'))} · ${curSets} set${curVol ? ` · ${curVol.toLocaleString('vi-VN')} kg` : ''}${cardioMin ? ` · ${cardioMin}${L('p cardio', 'm cardio')}` : ''}${Number(log.duration) > 0 ? ` · ${Number(log.duration)} ${E(L('phút', 'min'))}` : ''}
              </div>
            </div>
            <button class="btn ${log.done ? 'gym-done-btn' : 'p'}" data-act="toggle">${E(log.done ? T('gym_done_btn') : T('gym_mark_done'))}</button>
          </div>

          <div class="gym-toolbar">
            <div class="row" style="gap:6px">
              <select data-chg="settype" class="gym-type-select">${types.map(t => `<option value="${E(t)}" ${log.type === t ? 'selected' : ''}>${E(t)}</option>`).join('')}</select>
              <button class="btn s" data-act="tpl">⚡ ${E(T('gym_load_tpl'))}</button>
              <button class="btn s" data-act="copylast" title="${E(L('Lặp lại bài tập & mức tạ buổi gần nhất cùng loại', 'Copy exercises & weights from last matching session'))}">↺ ${E(L('Lặp buổi cũ', 'Repeat last'))}</button>
              <label class="gym-num-wrap gym-dur-wrap" title="${E(L('Tổng thời gian toàn buổi tập (phút)', 'Total session duration (minutes)'))}">
                <span class="gym-dur-ico" aria-hidden="true">🕒</span>
                <input type="number" min="0" step="5" value="${Number(log.duration) > 0 ? Number(log.duration) : ''}" placeholder="0" data-chg="setdur" aria-label="${E(L('Tổng thời gian buổi tập (phút)', 'Total workout duration (minutes)'))}">
                <span>${E(L('phút', 'min'))}</span>
              </label>
            </div>
            <div class="gym-rest-bar">
              <span class="sub">⏱ ${E(T('gym_rest'))}</span>
              ${[60, 90, 120].map(x => `<button class="btn s ${mod.lastRestSec === x && mod.autoRest ? 'on' : ''}" data-act="rest" data-s="${x}">${x}s</button>`).join('')}
              <button type="button" class="btn s ${mod.autoRest ? 'on' : ''}" data-act="autorest" title="${E(L('Tự đếm giờ nghỉ mỗi khi lưu set mới', 'Auto-start rest timer after adding a set'))}">${mod.autoRest ? '✓ ' : ''}${E(L('Tự nghỉ', 'Auto'))}</button>
              <b id="rest" class="gym-rest-badge num ${restActive ? 'on' : ''}">${restActive ? `${mod.restLeft}s` : ''}</b>
              ${restActive ? `<button class="btn s icon-btn" data-act="reststop" title="${E(L('Dừng đếm', 'Stop timer'))}">✕</button>` : ''}
            </div>
          </div>

          ${exLen > 1 ? `<div class="sub gym-drag-hint">${E(L('Kéo biểu tượng ⋮⋮ (hoặc bấm ↑ ↓) để sắp xếp thứ tự bài tập.', 'Drag ⋮⋮ (or use ↑ ↓) to reorder exercises.'))}</div>` : ''}
          <div class="gym-ex-list" id="gym-ex-list">
            ${exHtml || `<div class="gym-empty-inline">${E(T('gym_no_ex'))}</div>`}
          </div>

          <div class="gym-add-box">
            <form data-form="addex" class="row">
              <input name="name" list="exlist" class="grow" placeholder="${E(L('Thêm 1 hoặc nhiều bài (cách bằng dấu phẩy)…', 'Add 1 or more exercises (comma-separated)…'))}" required>
              <button class="btn p">${E(T('add'))}</button>
              <button type="button" class="btn ${mod.bulkOpen ? 'on' : ''}" data-act="togglebulk">＋ ${E(L('Thêm nhiều bài', 'Bulk add'))}</button>
            </form>
            ${bulkDrawer}
          </div>

          <div class="gym-cardio-box">
            <datalist id="cardiolist">${allCardioNames.map(x => `<option value="${E(x)}">`).join('')}</datalist>
            <div class="row sp" style="margin-bottom:8px">
              <div class="row" style="gap:7px">
                <b class="gym-cardio-title">🏃 Cardio</b>
                ${cardioList.length ? `<span class="gym-cardio-sum num">${E(cardioSummary)}</span>` : ''}
              </div>
              <span class="sub num">${cardioList.length ? `${cardioList.length} ${E(L('bài', 'item(s)'))}` : E(L('Tùy chọn', 'Optional'))}</span>
            </div>
            ${cardioList.length ? `
              <div class="gym-cardio-list">
                ${cardioList.map((c, ci) => `
                  <div class="gym-cardio-row">
                    <b class="grow">${E(c.name)}</b>
                    <div class="gym-cardio-meta num">
                      <span class="gym-cardio-pill">${Number(c.min) || 0} ${E(L('phút', 'min'))}</span>
                      ${Number(c.dist) > 0 ? `<span class="sub">${Number(c.dist)} km</span>` : ''}
                      ${Number(c.cal) > 0 ? `<span class="sub">${Math.round(Number(c.cal))} kcal</span>` : ''}
                    </div>
                    <button type="button" class="btn s icon-btn gym-ex-del" data-act="cardiodel" data-i="${ci}" title="${E(T('del'))}" aria-label="${E(T('del'))} ${E(c.name)}">✕</button>
                  </div>`).join('')}
              </div>` : ''}
            <div class="gym-cardio-presets">
              ${CARDIO_PRESETS().map(n => `<button type="button" class="gym-mini-btn" data-act="cardiopick" data-n="${E(n)}">+ ${E(n)}</button>`).join('')}
            </div>
            <form data-form="addcardio" class="gym-cardio-form">
              <input name="name" id="gym-cardio-name" list="cardiolist" class="grow" placeholder="${E(L('Loại cardio (vd: Chạy bộ)…', 'Cardio type (e.g. Running)…'))}" required>
              <div class="gym-num-wrap" style="width:94px">
                <input name="min" id="gym-cardio-min" type="number" min="1" step="1" placeholder="20" required>
                <span>${E(L('phút', 'min'))}</span>
              </div>
              <div class="gym-num-wrap" style="width:86px">
                <input name="dist" type="number" min="0" step="0.1" placeholder="0">
                <span>km</span>
              </div>
              <div class="gym-num-wrap" style="width:92px">
                <input name="cal" type="number" min="0" step="10" placeholder="0">
                <span>kcal</span>
              </div>
              <button class="btn p">＋ ${E(T('add'))}</button>
            </form>
          </div>

          <textarea data-chg="note" class="gym-note" placeholder="${E(T('gym_note_ph'))}" rows="2">${E(log.note || '')}</textarea>
          ${curVol ? `
            <div class="gym-vol-foot">
              <span class="sub">${E(T('gym_total_vol'))}</span>
              <b class="num acc">${curVol.toLocaleString('vi-VN')} kg</b>
            </div>` : ''}
        </div>`;
      }

      return `
      <datalist id="exlist">${allExNames.map(x => `<option value="${E(x)}">`).join('')}</datalist>
      <div class="grid g3 gym-kpis">
        <div class="card gym-kpi">
          <div class="gym-kpi-ico acc">🎯</div>
          <div class="grow" style="min-width:0">
            <div class="sub">${E(T('gym_week'))}</div>
            <div class="big num">${wkDone}<span class="mute" style="font-size:14px"> / ${g.goal}</span></div>
            <div class="bar gym-bar"><i style="width:${wkPct}%"></i></div>
          </div>
        </div>
        <div class="card gym-kpi">
          <div class="gym-kpi-ico fire">🔥</div>
          <div class="grow" style="min-width:0">
            <div class="sub">${E(T('gym_streak'))}</div>
            <div class="big num">${streak} <span class="sub">${E(L('tuần', 'wks'))}</span></div>
          </div>
        </div>
        <div class="card gym-kpi">
          <div class="gym-kpi-ico ok">🏋️</div>
          <div class="grow" style="min-width:0">
            <div class="sub">${E(T('gym_today_plan'))}</div>
            <div class="row" style="gap:6px;margin-top:2px">
              <span class="gym-type-pill" style="--tc:${typeColor(todayPlan)}">${E(todayPlan)}</span>
              ${todayDone ? `<span class="gym-pct-badge ok">✓</span>` : ''}
            </div>
          </div>
        </div>
      </div>
      <div class="gym-seg" role="tablist">
        ${views.map(v => `<button type="button" role="tab" aria-selected="${mod.view === v[0]}" class="${mod.view === v[0] ? 'on' : ''}" data-act="view" data-v="${v[0]}">${E(v[1])}</button>`).join('')}
      </div>
      ${main}`;
    },

    after() {
      const bulkText = document.getElementById('gym-bulk-text');
      if (bulkText) {
        bulkText.oninput = () => {
          mod.bulkText = bulkText.value;
          const cnt = parseBulkNames(mod.bulkText).length;
          const el = document.getElementById('gym-bulk-count');
          if (el) el.textContent = L(`Phát hiện ${cnt} bài tập`, `${cnt} exercise(s) detected`);
        };
      }
      const bulkQ = document.getElementById('gym-bulk-q');
      if (bulkQ) {
        bulkQ.oninput = () => {
          mod.bulkQ = bulkQ.value;
          const q = bulkQ.value.trim().toLowerCase();
          document.querySelectorAll('.gym-chip-grid .gym-pick-chip').forEach(btn => {
            const label = btn.textContent.toLowerCase();
            btn.style.display = !q || label.includes(q) ? '' : 'none';
          });
        };
      }
      const tplText = document.getElementById('gym-tpl-bulk-text');
      if (tplText) {
        tplText.oninput = () => { mod.tplBulkText = tplText.value; };
      }
      bindSortable('gym-ex-list', '.gym-ex', (from, to) => moveItem(lg().exercises, from, to));
      const tplBox = document.getElementById('gym-tpl-list');
      if (tplBox && tplBox.dataset.type) {
        const type = tplBox.dataset.type;
        bindSortable('gym-tpl-list', '.gym-tpl-item', (from, to) => {
          const list = tplFor(type).slice();
          if (!moveItem(list, from, to)) return false;
          S().gym.templates[type] = list;
          return true;
        });
      }
    },

    on: {
      view: el => { mod.view = el.dataset.v; },
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      pick: el => { mod.sel = el.dataset.d; mod.bulkPick = []; },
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
      picktype: el => { mod.editType = el.dataset.t; mod.tplBulkOpen = false; mod.tplBulkText = ''; },
      addtplex: d => {
        const names = parseBulkNames(d.ex);
        if (!names.length) return false;
        const res = addExercisesToTpl(d.type, names);
        bulkToast(res);
      },
      toggletplbulk: () => { mod.tplBulkOpen = !mod.tplBulkOpen; },
      addtplbulk: el => {
        const names = parseBulkNames(mod.tplBulkText);
        if (!names.length) { A.toast(L('Hãy nhập ít nhất 1 bài tập', 'Enter at least 1 exercise')); return false; }
        const res = addExercisesToTpl(el.dataset.t, names);
        mod.tplBulkText = '';
        if (res.added > 0) mod.tplBulkOpen = false;
        bulkToast(res);
      },
      deltplex: el => {
        const type = el.dataset.t, i = Number(el.dataset.i);
        const list = tplFor(type).slice();
        list.splice(i, 1);
        S().gym.templates[type] = list;
      },
      tplup: el => {
        const type = el.dataset.t, i = Number(el.dataset.i);
        const list = tplFor(type).slice();
        if (!moveItem(list, i, i - 1)) return false;
        S().gym.templates[type] = list;
      },
      tpldown: el => {
        const type = el.dataset.t, i = Number(el.dataset.i);
        const list = tplFor(type).slice();
        if (!moveItem(list, i, i + 1)) return false;
        S().gym.templates[type] = list;
      },
      toggle: () => { const l = lg(); l.done = !l.done; if (l.done) { A.toast(T('gym_toast_done')); A.celebrate(); } },
      settype: el => { lg().type = el.value; },
      setdur: el => { lg().duration = el.value === '' ? 0 : Math.max(0, Math.round(Number(el.value) || 0)); },
      tpl: () => {
        const l = lg();
        const res = addExercisesToLog(l, tplFor(l.type));
        if (!tplFor(l.type).length) { A.toast(L('Loại buổi này chưa có bài mẫu', 'No template exercises for this type')); return false; }
        bulkToast(res);
      },
      copylast: () => {
        const l = lg(), d = mod.sel;
        const prevDate = Object.keys(S().gym.logs).filter(k => k < d && S().gym.logs[k] && S().gym.logs[k].type === l.type && (S().gym.logs[k].exercises || []).length).sort().pop();
        if (!prevDate) { A.toast(L('Chưa có buổi cũ cùng loại', 'No previous session found')); return false; }
        const prev = S().gym.logs[prevDate];
        l.exercises = (prev.exercises || []).map(e => ({ name: e.name, sets: (e.sets || []).map(x => ({ w: x.w, r: x.r })) }));
        A.toast(L(`Đã chép từ ${prevDate}`, `Copied from ${prevDate}`));
      },
      addex: d => {
        const names = parseBulkNames(d.name);
        if (!names.length) return false;
        const res = addExercisesToLog(lg(), names);
        bulkToast(res);
      },
      togglebulk: () => { mod.bulkOpen = !mod.bulkOpen; if (!mod.bulkOpen) { mod.bulkPick = []; mod.bulkQ = ''; } },
      bulkmode: el => { mod.bulkMode = el.dataset.m; },
      bulkq: el => { mod.bulkQ = el.value; },
      bulkpick: el => {
        const n = el.dataset.n;
        const idx = mod.bulkPick.indexOf(n);
        if (idx === -1) mod.bulkPick.push(n);
        else mod.bulkPick.splice(idx, 1);
      },
      bulkpicktpl: () => {
        const l = lg();
        const existing = new Set((l.exercises || []).map(e => normName(e.name)));
        tplFor(l.type).forEach(n => {
          if (!existing.has(normName(n)) && !mod.bulkPick.includes(n)) mod.bulkPick.push(n);
        });
      },
      bulkclear: () => { mod.bulkPick = []; },
      bulkaddpicked: () => {
        if (!mod.bulkPick.length) return false;
        const res = addExercisesToLog(lg(), mod.bulkPick);
        mod.bulkPick = [];
        mod.bulkQ = '';
        if (res.added > 0) mod.bulkOpen = false;
        bulkToast(res);
      },
      bulkaddtext: () => {
        const names = parseBulkNames(mod.bulkText);
        if (!names.length) { A.toast(L('Hãy nhập ít nhất 1 bài tập', 'Enter at least 1 exercise')); return false; }
        const res = addExercisesToLog(lg(), names);
        mod.bulkText = '';
        if (res.added > 0) mod.bulkOpen = false;
        bulkToast(res);
      },
      exdel: el => { lg().exercises.splice(Number(el.dataset.i), 1); },
      exup: el => { const i = Number(el.dataset.i); return moveItem(lg().exercises, i, i - 1); },
      exdown: el => { const i = Number(el.dataset.i); return moveItem(lg().exercises, i, i + 1); },
      stepval: el => {
        const form = el.closest('form');
        if (!form) return false;
        const k = el.dataset.k;
        const delta = Number(el.dataset.d);
        const inp = form.querySelector(`input[name="${k}"]`);
        if (!inp) return false;
        const cur = Number(inp.value) || (k === 'r' ? 10 : 0);
        const next = k === 'r' ? Math.max(1, Math.round(cur + delta)) : Math.max(0, Math.round((cur + delta) * 10) / 10);
        inp.value = String(next);
        return false;
      },
      copyexprev: el => {
        const e = lg().exercises[Number(el.dataset.i)];
        if (!e) return false;
        const prev = lastExSets(mod.sel)[normName(e.name)];
        if (!prev || !prev.sets.length) { A.toast(L('Chưa có dữ liệu cũ', 'No previous sets')); return false; }
        e.sets = prev.sets.map(x => ({ w: x.w, r: x.r }));
        A.toast(L(`Đã chép ${e.sets.length} set từ ${prev.d}`, `Copied ${e.sets.length} set(s) from ${prev.d}`));
      },
      dupset: el => {
        const e = lg().exercises[Number(el.dataset.i)];
        if (!e) return false;
        const s = e.sets[Number(el.dataset.si)];
        if (!s) return false;
        e.sets.push({ w: s.w, r: s.r });
        if (mod.autoRest) startRest(mod.lastRestSec || 90);
      },
      delset: el => {
        const e = lg().exercises[Number(el.dataset.i)];
        if (!e) return false;
        e.sets.splice(Number(el.dataset.si), 1);
      },
      autorest: () => { mod.autoRest = !mod.autoRest; },
      addset: d => {
        const e = lg().exercises[Number(d.i)];
        const w = Number(d.w), r = Number(d.r);
        if (!Number.isFinite(w) || !Number.isFinite(r) || w < 0 || r <= 0) return false;
        const prevBest = (prs()[e.name] && prs()[e.name].e) || 0;
        const curE1 = w * (1 + r / 30);
        e.sets.push({ w, r });
        if (prevBest > 0 && curE1 > prevBest) {
          A.toast(L(`🏆 Kỷ lục mới: ${e.name}!`, `🏆 New PR on ${e.name}!`));
          if (A.celebrate) A.celebrate();
        }
        if (mod.autoRest) startRest(mod.lastRestSec || 90);
      },
      undoset: el => { lg().exercises[Number(el.dataset.i)].sets.pop(); },
      cardiopick: el => {
        const nameInp = document.getElementById('gym-cardio-name');
        const minInp = document.getElementById('gym-cardio-min');
        if (nameInp) nameInp.value = el.dataset.n;
        if (minInp) minInp.focus();
        return false;
      },
      addcardio: d => {
        const name = String(d.name || '').trim();
        const min = Number(d.min);
        const dist = d.dist === '' || d.dist == null ? 0 : Math.max(0, Number(d.dist) || 0);
        const cal = d.cal === '' || d.cal == null ? 0 : Math.max(0, Number(d.cal) || 0);
        if (!name || !Number.isFinite(min) || min <= 0) return false;
        const l = lg();
        l.cardio = l.cardio || [];
        l.cardio.push({ name, min, dist, cal });
        A.toast(L(`Đã thêm cardio: ${name} (${min} phút)`, `Added cardio: ${name} (${min} min)`));
      },
      cardiodel: el => {
        const l = lg();
        if (!Array.isArray(l.cardio)) return false;
        l.cardio.splice(Number(el.dataset.i), 1);
      },
      note: el => { lg().note = el.value; return 'save'; },
      addbody: d => { const g = S().gym; g.body = g.body.filter(b => b.d !== U.today()); g.body.push({ d: U.today(), kg: Number(d.kg) }); },
      rest: el => { mod.lastRestSec = Number(el.dataset.s); startRest(mod.lastRestSec); return false; },
      reststop: () => { clearInterval(rt); mod.restLeft = 0; mod.restTotal = 0; }
    }
  };

  function lg() { const g = S().gym, d = mod.sel; return g.logs[d] || (g.logs[d] = { type: plan(d), done: false, exercises: [], note: '' }); }
  function dy() { const g = S().gym, d = mod.sel; g.daily = g.daily || {}; return g.daily[d] || (g.daily[d] = { steps: 0, water: 0 }); }
  function startRest(sec) {
    clearInterval(rt);
    mod.restTotal = sec;
    mod.restLeft = sec;
    const paint = () => {
      const el = document.getElementById('rest');
      if (!el) return;
      if (mod.restLeft > 0) {
        el.textContent = `${mod.restLeft}s`;
        el.className = 'gym-rest-badge num on';
      } else {
        el.textContent = T('gym_rest_over');
        el.className = 'gym-rest-badge num done';
      }
    };
    paint();
    rt = setInterval(() => {
      mod.restLeft--;
      paint();
      if (mod.restLeft <= 0) {
        clearInterval(rt);
        mod.restLeft = 0;
        try { navigator.vibrate && navigator.vibrate(300); } catch (e) {}
      }
    }, 1000);
  }
})(window.A);
