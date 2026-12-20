(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const FB = {
    vi: {
      sch_today: 'Hôm nay', sch_week: 'Cả tuần', sch_add: 'Thêm lịch trình', sch_edit: 'Sửa lịch trình',
      sch_title_ph: 'Tên hoạt động (vd: Học TOEIC, Đi làm, Tập gym)…',
      sch_note_ph: 'Địa điểm / ghi chú (tùy chọn)',
      sch_start: 'Bắt đầu', sch_end: 'Kết thúc', sch_days: 'Lặp lại vào',
      sch_daily: 'Hằng ngày', sch_weekdays: 'T2–T6', sch_weekend: 'Cuối tuần',
      sch_cat: 'Nhóm', sch_save: 'Lưu lịch', sch_cancel: 'Hủy',
      sch_now: 'Đang diễn ra', sch_next: 'Sắp tới', sch_done_lbl: 'Đã xong',
      sch_empty_today: 'Hôm nay bạn chưa có lịch trình nào. Thêm mới để sắp xếp ngày gọn gàng nhé.',
      sch_empty_week: 'Chưa có lịch trình nào trong tuần.',
      sch_deleted: 'Đã xóa mục lịch trình', sch_undo: 'Hoàn tác', sch_saved: 'Đã lưu lịch trình',
      sch_pick_day: 'Chọn ít nhất 1 ngày', sch_blocks: 'Mục hôm nay', sch_done_count: 'Hoàn thành', sch_hours: 'Giờ dự kiến',
      sch_cats: ['Học tập', 'Công việc', 'Tập luyện', 'Cá nhân', 'Nghỉ ngơi'],
      sch_dow: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
    },
    en: {
      sch_today: 'Today', sch_week: 'Full week', sch_add: 'Add block', sch_edit: 'Edit block',
      sch_title_ph: 'Activity (e.g. TOEIC study, Class, Gym)…',
      sch_note_ph: 'Location / note (optional)',
      sch_start: 'Start', sch_end: 'End', sch_days: 'Repeat on',
      sch_daily: 'Daily', sch_weekdays: 'Mon–Fri', sch_weekend: 'Weekend',
      sch_cat: 'Category', sch_save: 'Save block', sch_cancel: 'Cancel',
      sch_now: 'Happening now', sch_next: 'Up next', sch_done_lbl: 'Done',
      sch_empty_today: 'Nothing scheduled for today yet. Add a block to plan your day.',
      sch_empty_week: 'No schedule blocks yet.',
      sch_deleted: 'Schedule block deleted', sch_undo: 'Undo', sch_saved: 'Schedule saved',
      sch_pick_day: 'Select at least 1 day', sch_blocks: 'Today', sch_done_count: 'Completed', sch_hours: 'Planned hrs',
      sch_cats: ['Study', 'Work', 'Workout', 'Personal', 'Rest'],
      sch_dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  };
  const T = (key, ...args) => {
    const val = A.t ? A.t(key, ...args) : key;
    if (val !== key) return val;
    const l = (A.lang && A.lang() === 'en') ? 'en' : 'vi';
    const f = (FB[l] && FB[l][key] !== undefined) ? FB[l][key] : (FB.vi[key] !== undefined ? FB.vi[key] : key);
    if (typeof f !== 'string') return f;
    return f.replace(/\{(\d+)\}/g, (_, i) => args[i] !== undefined ? args[i] : '');
  };

  const CAT_COLORS = ['#2563eb', '#ea580c', '#16a34a', '#7c3aed', '#0891b2'];
  const ORDER_DOW = [1, 2, 3, 4, 5, 6, 0]; // Mon -> Sun

  const toMin = hm => {
    const [h, m] = String(hm || '00:00').split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const durHours = (s, e) => Math.max(0, (toMin(e) - toMin(s)) / 60);
  const catLabel = i => {
    const arr = T('sch_cats');
    return Array.isArray(arr) && arr[i] ? arr[i] : '';
  };
  const dowLabel = d => {
    const arr = T('sch_dow');
    return Array.isArray(arr) && arr[d] ? arr[d] : '';
  };

  const mod = A.mods.schedule = {
    id: 'schedule', group: 'work', order: 20, icon: '🗓️',
    label: 'Lịch trình', short: 'Lịch trình', labelEn: 'Schedule', shortEn: 'Schedule',
    subKey: 'sub_schedule', keys: 'schedule timetable lịch trình thời khóa biểu agenda',
    view: 'today', composing: false, editId: '', draftDays: [1, 2, 3, 4, 5],

    render() {
      const s = S();
      if (!Array.isArray(s.schedule)) s.schedule = [];
      if (!s.scheduleDone || typeof s.scheduleDone !== 'object') s.scheduleDone = {};
      const todayStr = U.today();
      const todayDow = U.dow(todayStr);
      const doneMap = s.scheduleDone[todayStr] || {};
      const curM = nowMin();

      const blocks = s.schedule;
      const todayBlocks = blocks
        .filter(b => Array.isArray(b.days) && b.days.includes(todayDow))
        .sort((a, b) => toMin(a.start) - toMin(b.start));

      const doneCount = todayBlocks.filter(b => doneMap[b.id]).length;
      const totalHrs = todayBlocks.reduce((a, b) => a + durHours(b.start, b.end), 0);

      // Find current & next block
      const nowBlock = todayBlocks.find(b => curM >= toMin(b.start) && curM < toMin(b.end));
      const nextBlock = !nowBlock ? todayBlocks.find(b => toMin(b.start) > curM) : null;

      // Stats
      const stats = `<div class="grid g3" style="margin-bottom:12px">
        <div class="card"><div class="sub">${E(T('sch_blocks'))}</div><div class="big num">${todayBlocks.length}</div></div>
        <div class="card"><div class="sub">${E(T('sch_done_count'))}</div><div class="big num ok">${doneCount}<span class="mute" style="font-size:14px"> / ${todayBlocks.length}</span></div></div>
        <div class="card"><div class="sub">${E(T('sch_hours'))}</div><div class="big num">${totalHrs.toFixed(1)}h</div></div>
      </div>`;

      // Toolbar
      const toolbar = `<div class="row sp" style="margin-bottom:12px">
        <div class="tabs" style="margin:0">
          <button type="button" class="btn s ${mod.view === 'today' ? 'on' : ''}" data-act="sview" data-v="today">${E(T('sch_today'))}</button>
          <button type="button" class="btn s ${mod.view === 'week' ? 'on' : ''}" data-act="sview" data-v="week">${E(T('sch_week'))}</button>
        </div>
        <button type="button" class="btn p s" data-act="snew">+ ${E(T('sch_add'))}</button>
      </div>`;

      // Add/Edit form
      const editing = mod.editId ? blocks.find(b => b.id === mod.editId) : null;
      let formHtml = '';
      if (mod.composing || editing) {
        const selDays = editing ? (editing.days || []) : mod.draftDays;
        const curCat = editing ? (editing.cat || 0) : 0;
        formHtml = `<form data-form="ssave" class="card">
          <div class="row sp" style="margin-bottom:10px">
            <h2 style="margin:0">${E(editing ? T('sch_edit') : T('sch_add'))}</h2>
            <button type="button" class="btn s" data-act="scancel">${E(T('sch_cancel'))}</button>
          </div>
          <input type="hidden" name="id" value="${editing ? editing.id : ''}">
          <div class="row" style="margin-bottom:8px">
            <input name="title" class="grow" value="${E(editing ? editing.title : '')}" placeholder="${E(T('sch_title_ph'))}" required>
            <select name="cat" aria-label="${E(T('sch_cat'))}">
              ${CAT_COLORS.map((_, i) => `<option value="${i}" ${curCat === i ? 'selected' : ''}>${E(catLabel(i))}</option>`).join('')}
            </select>
          </div>
          <div class="row" style="margin-bottom:8px">
            <label class="field">${E(T('sch_start'))}<input name="start" type="time" value="${editing ? editing.start : '08:00'}" required></label>
            <label class="field">${E(T('sch_end'))}<input name="end" type="time" value="${editing ? editing.end : '09:30'}" required></label>
            <label class="field grow">${E(T('sch_note_ph'))}<input name="note" value="${E(editing ? (editing.note || '') : '')}" placeholder="${E(T('sch_note_ph'))}"></label>
          </div>
          <div style="margin-bottom:10px">
            <div class="row sp" style="margin-bottom:6px">
              <span class="sub"><b>${E(T('sch_days'))}</b></span>
              <span class="row" style="gap:4px">
                <button type="button" class="btn s" style="height:24px;font-size:11px;padding:0 8px" data-act="spreset" data-v="all">${E(T('sch_daily'))}</button>
                <button type="button" class="btn s" style="height:24px;font-size:11px;padding:0 8px" data-act="spreset" data-v="wd">${E(T('sch_weekdays'))}</button>
                <button type="button" class="btn s" style="height:24px;font-size:11px;padding:0 8px" data-act="spreset" data-v="we">${E(T('sch_weekend'))}</button>
              </span>
            </div>
            <div class="row" style="gap:5px">
              ${ORDER_DOW.map(d => `
                <button type="button" class="btn s sch-day-btn ${selDays.includes(d) ? 'on' : ''}" data-act="stoggleday" data-d="${d}">${E(dowLabel(d))}</button>
              `).join('')}
            </div>
          </div>
          <div class="row" style="justify-content:flex-end">
            <button class="btn p">${E(T('sch_save'))}</button>
          </div>
        </form>`;
      }

      // Main view
      let mainHtml = '';
      if (mod.view === 'today') {
        if (!todayBlocks.length) {
          mainHtml = `<div class="card mute">${E(T('sch_empty_today'))}</div>`;
        } else {
          mainHtml = todayBlocks.map(b => {
            const col = CAT_COLORS[b.cat % CAT_COLORS.length] || CAT_COLORS[0];
            const isDone = !!doneMap[b.id];
            const isNow = nowBlock && nowBlock.id === b.id;
            const isNext = nextBlock && nextBlock.id === b.id;
            const badge = isNow
              ? `<span class="sch-badge now">${E(T('sch_now'))}</span>`
              : (isNext ? `<span class="sch-badge next">${E(T('sch_next'))}</span>` : '');
            return `<div class="card sch-item ${isNow ? 'is-now' : ''} ${isDone ? 'is-done' : ''}" style="--sch-c:${col}">
              <div class="row sp" style="gap:10px;align-items:center">
                <div class="row" style="gap:10px;min-width:0;flex:1">
                  <button type="button" class="btn s icon-btn ${isDone ? 'on' : ''}" data-act="sdone" data-id="${b.id}" title="${E(T('sch_done_lbl'))}" aria-label="${E(T('sch_done_lbl'))}">${isDone ? '✓' : ''}</button>
                  <div class="sch-time num"><b>${E(b.start)}</b><span>${E(b.end)}</span></div>
                  <div style="min-width:0;flex:1">
                    <div class="row" style="gap:6px">
                      <b class="sch-title">${E(b.title)}</b>
                      ${badge}
                    </div>
                    <div class="sub">${E(catLabel(b.cat))}${b.note ? ' · ' + E(b.note) : ''}</div>
                  </div>
                </div>
                <div class="row" style="gap:4px;flex-shrink:0">
                  <button type="button" class="btn s icon-btn" data-act="sedit" data-id="${b.id}" title="${E(T('edit'))}" aria-label="${E(T('edit'))}">✎</button>
                  <button type="button" class="btn s icon-btn" data-act="sdel" data-id="${b.id}" title="${E(T('del'))}" aria-label="${E(T('del'))}">✕</button>
                </div>
              </div>
            </div>`;
          }).join('');
        }
      } else {
        if (!blocks.length) {
          mainHtml = `<div class="card mute">${E(T('sch_empty_week'))}</div>`;
        } else {
          mainHtml = `<div class="sch-week-grid">
            ${ORDER_DOW.map(d => {
              const dayItems = blocks.filter(b => Array.isArray(b.days) && b.days.includes(d)).sort((a, b) => toMin(a.start) - toMin(b.start));
              const isToday = d === todayDow;
              return `<div class="card sch-col ${isToday ? 'is-today' : ''}">
                <div class="sch-col-head"><b>${E(dowLabel(d))}</b>${isToday ? `<span class="pct-pill">${E(T('sch_today'))}</span>` : ''}</div>
                ${dayItems.map(b => {
                  const col = CAT_COLORS[b.cat % CAT_COLORS.length] || CAT_COLORS[0];
                  return `<button type="button" class="sch-mini" style="--sch-c:${col}" data-act="sedit" data-id="${b.id}">
                    <span class="num sub">${E(b.start)}–${E(b.end)}</span>
                    <b>${E(b.title)}</b>
                    ${b.note ? `<span class="sub">${E(b.note)}</span>` : ''}
                  </button>`;
                }).join('') || `<div class="sub mute" style="padding:6px 0">—</div>`}
              </div>`;
            }).join('')}
          </div>`;
        }
      }

      return `${stats}${toolbar}${formHtml}${mainHtml}`;
    },

    on: {
      sview: el => { mod.view = el.dataset.v; },
      snew: () => {
        mod.composing = true; mod.editId = '';
        mod.draftDays = [1, 2, 3, 4, 5];
      },
      scancel: () => { mod.composing = false; mod.editId = ''; },
      stoggleday: el => {
        const d = Number(el.dataset.d);
        const list = mod.editId ? (S().schedule.find(x => x.id === mod.editId).days || []) : mod.draftDays;
        const i = list.indexOf(d);
        if (i >= 0) list.splice(i, 1); else list.push(d);
        el.classList.toggle('on', list.includes(d));
        return false;
      },
      spreset: el => {
        const v = el.dataset.v;
        const preset = v === 'all' ? [0, 1, 2, 3, 4, 5, 6] : (v === 'wd' ? [1, 2, 3, 4, 5] : [0, 6]);
        if (mod.editId) {
          const item = S().schedule.find(x => x.id === mod.editId);
          if (item) item.days = preset.slice();
        } else {
          mod.draftDays = preset.slice();
        }
        document.querySelectorAll('.sch-day-btn').forEach(b => b.classList.toggle('on', preset.includes(Number(b.dataset.d))));
        return false;
      },
      ssave: d => {
        const s = S();
        if (!Array.isArray(s.schedule)) s.schedule = [];
        const target = d.id ? s.schedule.find(x => x.id === d.id) : null;
        const days = target ? (target.days || []) : mod.draftDays;
        if (!days.length) { A.toast(T('sch_pick_day')); return false; }
        const rec = {
          title: (d.title || '').trim(),
          start: d.start || '08:00',
          end: d.end || '09:00',
          cat: Number(d.cat) || 0,
          note: (d.note || '').trim(),
          days: days.slice().sort((a, b) => a - b)
        };
        if (target) Object.assign(target, rec);
        else s.schedule.push(Object.assign({ id: U.uid() }, rec));
        mod.composing = false; mod.editId = '';
        A.toast(T('sch_saved'));
      },
      sedit: el => {
        mod.editId = el.dataset.id;
        mod.composing = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      sdone: el => {
        const s = S(), t = U.today();
        s.scheduleDone = s.scheduleDone || {};
        s.scheduleDone[t] = s.scheduleDone[t] || {};
        s.scheduleDone[t][el.dataset.id] = !s.scheduleDone[t][el.dataset.id];
      },
      sdel: el => {
        const s = S();
        const idx = s.schedule.findIndex(x => x.id === el.dataset.id);
        if (idx < 0) return false;
        const removed = s.schedule.splice(idx, 1)[0];
        A.toast(T('sch_deleted'), {
          label: T('sch_undo'),
          run: () => { s.schedule.splice(idx, 0, removed); A.save(); A.render(); }
        });
      }
    }
  };
})(window.A);
