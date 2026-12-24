// Google Calendar-style Schedule module for Ambedo
(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;

  const GC_PALETTE = [
    '#039be5', '#3f51b5', '#7986cb', '#8e24aa', '#d50000', '#e67c73',
    '#f4511e', '#f6bf26', '#33b679', '#0b8043', '#0891b2', '#616161'
  ];

  const DEFAULT_CATS_VI = [
    { id: '0', name: 'Học tập', color: '#1a73e8' },
    { id: '1', name: 'Công việc', color: '#f4511e' },
    { id: '2', name: 'Tập luyện', color: '#0b8043' },
    { id: '3', name: 'Cá nhân', color: '#8e24aa' },
    { id: '4', name: 'Nghỉ ngơi', color: '#0891b2' }
  ];
  const DEFAULT_CATS_EN = [
    { id: '0', name: 'Study', color: '#1a73e8' },
    { id: '1', name: 'Work', color: '#f4511e' },
    { id: '2', name: 'Workout', color: '#0b8043' },
    { id: '3', name: 'Personal', color: '#8e24aa' },
    { id: '4', name: 'Rest', color: '#0891b2' }
  ];

  const FB = {
    vi: {
      today: 'Hôm nay', create: 'Tạo', day: 'Ngày', week: 'Tuần', month: 'Tháng', agenda: 'Lịch biểu',
      search_ph: 'Tìm sự kiện…', settings: 'Tùy chỉnh lịch', sidebar_toggle: 'Ẩn/hiện thanh bên',
      my_cals: 'Lịch của tôi', overlays: 'Tích hợp từ Ambedo',
      ov_gym: 'Lịch tập Gym', ov_work: 'Ca chấm công', ov_toeic: 'Ngày thi TOEIC', ov_goals: 'Hạn mục tiêu',
      all_day: 'Cả ngày', event_new: 'Thêm sự kiện', event_edit: 'Chi tiết & sửa sự kiện',
      title_ph: 'Thêm tiêu đề…', loc_ph: 'Thêm địa điểm (tùy chọn)', note_ph: 'Thêm ghi chú / mô tả…',
      date: 'Ngày', start: 'Bắt đầu', end: 'Kết thúc', repeat: 'Lặp lại', until: 'Lặp đến ngày',
      rep_none: 'Không lặp lại', rep_daily: 'Hằng ngày', rep_weekdays: 'Thứ 2 – Thứ 6',
      rep_weekend: 'Cuối tuần (T7, CN)', rep_custom: 'Tùy chỉnh theo thứ', rep_monthly: 'Hằng tháng',
      cat: 'Nhóm lịch', color: 'Màu sự kiện', color_auto: 'Mặc định nhóm',
      save: 'Lưu', cancel: 'Hủy', del: 'Xóa', dup: 'Nhân bản', done: 'Đã xong', mark_done: 'Đánh dấu hoàn thành',
      saved: 'Đã lưu sự kiện', deleted: 'Đã xóa sự kiện', undo: 'Hoàn tác', duplicated: 'Đã nhân bản sự kiện',
      pick_day: 'Chọn ít nhất 1 ngày lặp lại', bad_time: 'Giờ kết thúc phải sau giờ bắt đầu',
      conflict_warn: 'Trùng giờ với: {0}',
      more_events: '+{0} khác', no_events_agenda: 'Không có sự kiện nào trong khoảng thời gian này.',
      no_search_results: 'Không tìm thấy sự kiện phù hợp.',
      export_ics: 'Xuất file .ics', exported_ics: 'Đã xuất file .ics (mở bằng Google Calendar được)',
      set_title: 'Tùy chỉnh lịch', set_default_view: 'Chế độ mở mặc định',
      set_week_start: 'Ngày bắt đầu tuần', mon: 'Thứ Hai', sun: 'Chủ Nhật',
      set_show_weekends: 'Hiển thị cuối tuần (T7, CN)', set_show_wnum: 'Hiển thị số tuần (W)',
      set_hours: 'Khung giờ hiển thị', set_from: 'Từ', set_to: 'Đến',
      set_density: 'Độ thoáng khung giờ', den_compact: 'Gọn', den_normal: 'Vừa', den_comfort: 'Thoáng',
      set_cals: 'Quản lý nhóm lịch & màu sắc', add_cal: 'Thêm nhóm lịch', new_cal_ph: 'Tên nhóm mới…',
      cal_added: 'Đã thêm nhóm lịch', cal_del_confirm: 'Xóa nhóm lịch này? Các sự kiện sẽ chuyển về nhóm đầu.',
      shortcuts_hint: 'Phím tắt: T Hôm nay · D Ngày · W Tuần · M Tháng · A Lịch biểu · C Tạo · ←/→ Chuyển',
      dow_short: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
      dow_full: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
      month_short: ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'],
      month_full: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
      stats_today: '{0}/{1} xong hôm nay · {2}h', toeic_exam: 'Thi TOEIC', goal_due: 'Hạn: {0}', work_shift: '{0} ca làm'
    },
    en: {
      today: 'Today', create: 'Create', day: 'Day', week: 'Week', month: 'Month', agenda: 'Schedule',
      search_ph: 'Search events…', settings: 'Calendar settings', sidebar_toggle: 'Toggle sidebar',
      my_cals: 'My calendars', overlays: 'Ambedo layers',
      ov_gym: 'Gym plan', ov_work: 'Work shifts', ov_toeic: 'TOEIC exam', ov_goals: 'Goal deadlines',
      all_day: 'All day', event_new: 'New event', event_edit: 'Event details',
      title_ph: 'Add title…', loc_ph: 'Add location (optional)', note_ph: 'Add description / notes…',
      date: 'Date', start: 'Start', end: 'End', repeat: 'Repeat', until: 'Repeat until',
      rep_none: 'Does not repeat', rep_daily: 'Daily', rep_weekdays: 'Mon – Fri',
      rep_weekend: 'Weekends (Sat, Sun)', rep_custom: 'Custom weekdays', rep_monthly: 'Monthly',
      cat: 'Calendar', color: 'Event color', color_auto: 'Calendar default',
      save: 'Save', cancel: 'Cancel', del: 'Delete', dup: 'Duplicate', done: 'Done', mark_done: 'Mark as done',
      saved: 'Event saved', deleted: 'Event deleted', undo: 'Undo', duplicated: 'Event duplicated',
      pick_day: 'Select at least 1 weekday', bad_time: 'End time must be after start time',
      conflict_warn: 'Overlaps with: {0}',
      more_events: '+{0} more', no_events_agenda: 'No events scheduled in this range.',
      no_search_results: 'No matching events found.',
      export_ics: 'Export .ics', exported_ics: 'Exported .ics (importable to Google Calendar)',
      set_title: 'Calendar settings', set_default_view: 'Default view',
      set_week_start: 'Start week on', mon: 'Monday', sun: 'Sunday',
      set_show_weekends: 'Show weekends', set_show_wnum: 'Show week numbers',
      set_hours: 'Visible hours', set_from: 'From', set_to: 'To',
      set_density: 'Time grid density', den_compact: 'Compact', den_normal: 'Normal', den_comfort: 'Comfortable',
      set_cals: 'Calendars & colors', add_cal: 'Add calendar', new_cal_ph: 'New calendar name…',
      cal_added: 'Calendar added', cal_del_confirm: 'Delete this calendar? Events will move to the first one.',
      shortcuts_hint: 'Shortcuts: T Today · D Day · W Week · M Month · A Agenda · C Create · ←/→ Navigate',
      dow_short: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      dow_full: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      month_short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      month_full: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      stats_today: '{0}/{1} done today · {2}h', toeic_exam: 'TOEIC Exam', goal_due: 'Due: {0}', work_shift: '{0} shift(s)'
    }
  };

  const T = (key, ...args) => {
    const l = (A.lang && A.lang() === 'en') ? 'en' : 'vi';
    const f = (FB[l] && FB[l][key] !== undefined) ? FB[l][key] : (FB.vi[key] !== undefined ? FB.vi[key] : key);
    if (typeof f !== 'string') return f;
    return f.replace(/\{(\d+)\}/g, (_, i) => args[i] !== undefined ? args[i] : '');
  };

  const pad = U.pad;
  const toMin = hm => {
    const [h, m] = String(hm || '00:00').split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const fromMin = m => {
    const clamped = Math.max(0, Math.min(24 * 60, Math.round(m)));
    const h = Math.floor(clamped / 60), mm = clamped % 60;
    return `${pad(h === 24 ? 23 : h)}:${pad(h === 24 ? 59 : mm)}`;
  };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const parseDate = s => new Date((s || U.today()) + 'T00:00:00');
  const formatHM = hm => String(hm || '00:00').slice(0, 5);
  const diffDays = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);

  function isoWeekNum(dateStr) {
    const d = parseDate(dateStr);
    const dayNum = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - dayNum + 3);
    const firstThu = new Date(d.getFullYear(), 0, 4);
    const firstDayNum = (firstThu.getDay() + 6) % 7;
    firstThu.setDate(firstThu.getDate() - firstDayNum + 3);
    return 1 + Math.round((d - firstThu) / 604800000);
  }

  function ensurePrefs() {
    const s = S();
    if (!Array.isArray(s.schedule)) s.schedule = [];
    if (!s.scheduleDone || typeof s.scheduleDone !== 'object') s.scheduleDone = {};
    if (!s.schedulePrefs || typeof s.schedulePrefs !== 'object') s.schedulePrefs = {};
    const p = s.schedulePrefs;
    if (!p.defaultView) p.defaultView = 'week';
    if (p.weekStart !== 0 && p.weekStart !== 1) p.weekStart = 1;
    if (typeof p.startHour !== 'number') p.startHour = 6;
    if (typeof p.endHour !== 'number') p.endHour = 23;
    if (typeof p.hourHeight !== 'number') p.hourHeight = 52;
    if (typeof p.showWeekends !== 'boolean') p.showWeekends = true;
    if (typeof p.showWeekNumbers !== 'boolean') p.showWeekNumbers = false;
    if (!Array.isArray(p.hiddenCats)) p.hiddenCats = [];
    if (!p.overlays || typeof p.overlays !== 'object') {
      p.overlays = { gym: true, timesheet: true, toeic: true, goals: true };
    }
    if (!Array.isArray(p.cats) || !p.cats.length) {
      const def = (A.lang && A.lang() === 'en') ? DEFAULT_CATS_EN : DEFAULT_CATS_VI;
      p.cats = def.map(c => Object.assign({}, c));
    }
    return p;
  }

  const getCat = (catId) => {
    const cats = ensurePrefs().cats;
    const key = String(catId == null ? '0' : catId);
    return cats.find(c => String(c.id) === key) || cats[0] || { id: '0', name: '', color: '#1a73e8' };
  };
  const eventColor = ev => (ev && ev.color) ? ev.color : getCat(ev.cat).color;

  function dowOrder(weekStart, showWeekends) {
    const base = weekStart === 0 ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 0];
    return showWeekends ? base : base.filter(d => d !== 0 && d !== 6);
  }

  function startOfWeek(dateStr, weekStart) {
    const d = parseDate(dateStr);
    const diff = weekStart === 0 ? d.getDay() : (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - diff);
    return U.ds(d);
  }

  function monthCells(ym, weekStart) {
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const off = weekStart === 0 ? first.getDay() : (first.getDay() + 6) % 7;
    const n = new Date(y, m, 0).getDate();
    const total = Math.ceil((off + n) / 7) * 7;
    const cells = [];
    for (let i = -off; i < total - off; i++) {
      const d = new Date(y, m - 1, 1 + i);
      cells.push({ date: U.ds(d), day: d.getDate(), inMonth: d.getMonth() === m - 1 });
    }
    return cells;
  }

  // Does event occur on a specific YYYY-MM-DD date?
  function occursOn(ev, dateStr) {
    if (!ev) return false;
    if (ev.until && dateStr > ev.until) return false;
    const repeat = ev.repeat || (Array.isArray(ev.days) && ev.days.length ? 'custom' : 'none');
    if (ev.date && repeat !== 'custom' && repeat !== 'none' && dateStr < ev.date) return false;
    const dow = U.dow(dateStr);
    switch (repeat) {
      case 'none':
        return ev.date ? ev.date === dateStr : (Array.isArray(ev.days) && ev.days.includes(dow));
      case 'daily':
        return true;
      case 'weekdays':
        return dow >= 1 && dow <= 5;
      case 'weekend':
        return dow === 0 || dow === 6;
      case 'monthly': {
        if (!ev.date) return false;
        const dom = parseDate(ev.date).getDate();
        return parseDate(dateStr).getDate() === dom;
      }
      case 'custom':
      default:
        return Array.isArray(ev.days) && ev.days.includes(dow);
    }
  }

  // Gather visible events for a date (respecting hidden categories + search query)
  function eventsOn(dateStr, ignoreFilters) {
    const s = S(), p = ensurePrefs();
    const q = (mod.search || '').trim().toLowerCase();
    const doneMap = (s.scheduleDone && s.scheduleDone[dateStr]) || {};
    return (s.schedule || [])
      .filter(ev => {
        if (!occursOn(ev, dateStr)) return false;
        if (!ignoreFilters && p.hiddenCats.includes(String(ev.cat == null ? '0' : ev.cat))) return false;
        if (!ignoreFilters && q) {
          const hay = `${ev.title || ''} ${ev.note || ''} ${ev.location || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map(ev => Object.assign({}, ev, { _date: dateStr, _done: !!doneMap[ev.id], _color: eventColor(ev) }))
      .sort((a, b) => {
        if (!!a.allDay !== !!b.allDay) return a.allDay ? -1 : 1;
        return toMin(a.start) - toMin(b.start);
      });
  }

  // Smart overlays from other Ambedo modules (Gym, Timesheet, TOEIC, Goals)
  function overlaysOn(dateStr) {
    const s = S(), p = ensurePrefs(), ov = p.overlays || {};
    const out = [];
    if (ov.toeic && s.toeic && s.toeic.examDate === dateStr) {
      out.push({ id: '_toeic', label: `📘 ${T('toeic_exam')}`, color: '#d50000', go: 'toeic' });
    }
    if (ov.goals && Array.isArray(s.goals)) {
      s.goals.forEach(g => {
        if (g.deadline === dateStr) {
          out.push({ id: '_g_' + g.id, label: `🎯 ${T('goal_due', g.title || g.name || '')}`, color: '#f4511e', go: 'goals' });
        }
      });
    }
    if (ov.work && s.timesheet && s.timesheet[dateStr]) {
      const ts = s.timesheet[dateStr];
      const n = typeof ts === 'number' ? ts : (ts.n || 0);
      if (n > 0) {
        out.push({ id: '_ts', label: `🕒 ${T('work_shift', n)}`, color: '#039be5', go: 'timesheet' });
      }
    }
    if (ov.gym && s.gym && s.gym.plan) {
      const dow = U.dow(dateStr);
      const plan = s.gym.plan[dow];
      if (plan && !/^(nghỉ|rest)$/i.test(String(plan).trim())) {
        const logged = s.gym.logs && s.gym.logs[dateStr];
        out.push({ id: '_gym', label: `${logged ? '✅' : '🏋️'} ${plan}`, color: '#0b8043', go: 'gym' });
      }
    }
    return out;
  }

  // Assign side-by-side columns for overlapping timed events (Google Calendar style)
  function layoutTimedEvents(events) {
    const sorted = events.slice().sort((a, b) => {
      const sa = toMin(a.start), sb = toMin(b.start);
      if (sa !== sb) return sa - sb;
      return (toMin(b.end) - sb) - (toMin(a.end) - sa);
    });
    const clusters = [];
    let cur = [], curEnd = -1;
    sorted.forEach(ev => {
      const st = toMin(ev.start), en = Math.max(st + 15, toMin(ev.end));
      if (!cur.length || st < curEnd) {
        cur.push({ ev, st, en });
        curEnd = Math.max(curEnd, en);
      } else {
        clusters.push(cur);
        cur = [{ ev, st, en }];
        curEnd = en;
      }
    });
    if (cur.length) clusters.push(cur);

    const laid = [];
    clusters.forEach(cluster => {
      const cols = [];
      cluster.forEach(item => {
        let placed = -1;
        for (let i = 0; i < cols.length; i++) {
          if (cols[i] <= item.st) { placed = i; break; }
        }
        if (placed < 0) { placed = cols.length; cols.push(item.en); }
        else cols[placed] = item.en;
        item.col = placed;
      });
      const total = Math.max(1, cols.length);
      cluster.forEach(item => {
        laid.push(Object.assign({}, item.ev, { _st: item.st, _en: item.en, _col: item.col, _cols: total }));
      });
    });
    return laid;
  }

  // Export schedule to RFC 5545 .ics
  function exportICS() {
    const s = S();
    const esc = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    const dayCodes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const fmtDate = ds => ds.replace(/-/g, '');
    const fmtDT = (ds, hm) => `${fmtDate(ds)}T${formatHM(hm).replace(':', '')}00`;
    const today = U.today();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ambedo//Schedule//VI',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];
    (s.schedule || []).forEach(ev => {
      const repeat = ev.repeat || (Array.isArray(ev.days) && ev.days.length ? 'custom' : 'none');
      let anchor = ev.date || today;
      if (repeat === 'custom' && !ev.date && Array.isArray(ev.days) && ev.days.length) {
        for (let i = 0; i < 7; i++) {
          const cand = U.addDays(today, i);
          if (ev.days.includes(U.dow(cand))) { anchor = cand; break; }
        }
      }
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${ev.id || U.uid()}@ambedo.app`);
      lines.push(`SUMMARY:${esc(ev.title)}`);
      if (ev.allDay) {
        lines.push(`DTSTART;VALUE=DATE:${fmtDate(anchor)}`);
        lines.push(`DTEND;VALUE=DATE:${fmtDate(U.addDays(anchor, 1))}`);
      } else {
        lines.push(`DTSTART:${fmtDT(anchor, ev.start || '08:00')}`);
        lines.push(`DTEND:${fmtDT(anchor, ev.end || '09:00')}`);
      }
      if (ev.location) lines.push(`LOCATION:${esc(ev.location)}`);
      if (ev.note) lines.push(`DESCRIPTION:${esc(ev.note)}`);
      const untilPart = ev.until ? `;UNTIL=${fmtDate(ev.until)}T235959Z` : '';
      if (repeat === 'daily') lines.push(`RRULE:FREQ=DAILY${untilPart}`);
      else if (repeat === 'weekdays') lines.push(`RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR${untilPart}`);
      else if (repeat === 'weekend') lines.push(`RRULE:FREQ=WEEKLY;BYDAY=SA,SU${untilPart}`);
      else if (repeat === 'monthly') lines.push(`RRULE:FREQ=MONTHLY${untilPart}`);
      else if (repeat === 'custom' && Array.isArray(ev.days) && ev.days.length) {
        lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${ev.days.map(d => dayCodes[d]).join(',')}${untilPart}`);
      }
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ambedo-calendar-${today}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    A.toast(T('exported_ics'));
  }

  // Format header period label like Google Calendar
  function periodLabel(view, cursor, weekStart, showWeekends) {
    const ms = T('month_short'), mf = T('month_full'), df = T('dow_full');
    const d = parseDate(cursor);
    if (view === 'day') {
      return `${df[d.getDay()]}, ${d.getDate()} ${ms[d.getMonth()]} ${d.getFullYear()}`;
    }
    if (view === 'week') {
      const ws = startOfWeek(cursor, weekStart);
      const endOffset = showWeekends ? 6 : 4;
      const we = U.addDays(ws, weekStart === 0 && !showWeekends ? 5 : endOffset);
      const sd = parseDate(ws), ed = parseDate(we);
      if (sd.getMonth() === ed.getMonth()) {
        return `${mf[sd.getMonth()]}, ${sd.getFullYear()}`;
      }
      if (sd.getFullYear() === ed.getFullYear()) {
        return `${ms[sd.getMonth()]} – ${ms[ed.getMonth()]} ${sd.getFullYear()}`;
      }
      return `${ms[sd.getMonth()]} ${sd.getFullYear()} – ${ms[ed.getMonth()]} ${ed.getFullYear()}`;
    }
    if (view === 'agenda') {
      const end = U.addDays(cursor, 29);
      const ed = parseDate(end);
      return `${d.getDate()} ${ms[d.getMonth()]} – ${ed.getDate()} ${ms[ed.getMonth()]}, ${ed.getFullYear()}`;
    }
    return `${mf[d.getMonth()]}, ${d.getFullYear()}`;
  }

  function findConflicts(draft, ignoreId) {
    if (draft.allDay) return [];
    const st = toMin(draft.start), en = toMin(draft.end);
    if (en <= st) return [];
    const list = eventsOn(draft.date || U.today(), true);
    return list.filter(ev => {
      if (ignoreId && ev.id === ignoreId) return false;
      if (ev.allDay) return false;
      const s2 = toMin(ev.start), e2 = toMin(ev.end);
      return st < e2 && en > s2;
    }).map(ev => ev.title);
  }

  const mod = A.mods.schedule = {
    id: 'schedule', group: 'work', order: 20, icon: '🗓️',
    label: 'Lịch trình', short: 'Lịch trình', labelEn: 'Schedule', shortEn: 'Schedule',
    subKey: 'sub_schedule', keys: 'schedule calendar timetable google lịch trình thời khóa biểu agenda',
    view: null,
    cursor: U.today(),
    miniMonth: U.today().slice(0, 7),
    sidebarOpen: typeof window !== 'undefined' ? window.innerWidth > 900 : true,
    search: '',
    searchOpen: false,
    modal: null,      // { mode: 'new'|'edit', id, draft, instanceDate }
    settingsOpen: false,
    _scrollTarget: null,

    subtitle() {
      const t = U.today();
      const evs = eventsOn(t, true);
      const done = evs.filter(e => e._done).length;
      const hrs = evs.filter(e => !e.allDay).reduce((a, e) => a + Math.max(0, (toMin(e.end) - toMin(e.start)) / 60), 0);
      return T('stats_today', done, evs.length, hrs.toFixed(1));
    },

    render() {
      const p = ensurePrefs();
      if (!mod.view) mod.view = p.defaultView || 'week';
      const todayStr = U.today();
      const title = periodLabel(mod.view, mod.cursor, p.weekStart, p.showWeekends);

      // Top Google Calendar toolbar
      const toolbar = `<div class="gc-bar card">
        <div class="gc-bar-left">
          <button type="button" class="btn s icon-btn" data-act="gc_side" title="${E(T('sidebar_toggle'))}" aria-label="${E(T('sidebar_toggle'))}">☰</button>
          <button type="button" class="btn p s gc-create-btn" data-act="gc_new">+ ${E(T('create'))}</button>
          <button type="button" class="btn s" data-act="gc_today">${E(T('today'))}</button>
          <div class="gc-nav-arrows">
            <button type="button" class="btn s icon-btn" data-act="gc_prev" aria-label="Previous">‹</button>
            <button type="button" class="btn s icon-btn" data-act="gc_next" aria-label="Next">›</button>
          </div>
          <h2 class="gc-title">${E(title)}</h2>
        </div>
        <div class="gc-bar-right">
          ${mod.searchOpen
            ? `<div class="gc-search-wrap">
                <input id="gc-search-in" type="search" value="${E(mod.search)}" placeholder="${E(T('search_ph'))}" aria-label="${E(T('search_ph'))}">
                <button type="button" class="btn s icon-btn" data-act="gc_search_close" aria-label="Close">✕</button>
              </div>`
            : `<button type="button" class="btn s icon-btn" data-act="gc_search_open" title="${E(T('search_ph'))}" aria-label="${E(T('search_ph'))}">🔍</button>`
          }
          <div class="gc-view-switch" role="tablist">
            ${['day', 'week', 'month', 'agenda'].map(v => `
              <button type="button" role="tab" aria-selected="${mod.view === v}" class="btn s ${mod.view === v ? 'on' : ''}" data-act="gc_view" data-v="${v}">${E(T(v))}</button>
            `).join('')}
          </div>
          <button type="button" class="btn s icon-btn ${mod.settingsOpen ? 'on' : ''}" data-act="gc_settings" title="${E(T('settings'))}" aria-label="${E(T('settings'))}">⚙</button>
        </div>
      </div>`;

      // Left sidebar (mini calendar + my calendars + overlays)
      const sidebar = mod.sidebarOpen ? `<aside class="gc-side card">
        ${mod._renderMiniCal(p, todayStr)}
        <div class="gc-side-sec">
          <div class="gc-side-head">${E(T('my_cals'))}</div>
          <div class="gc-cal-list">
            ${p.cats.map(c => {
              const hidden = p.hiddenCats.includes(String(c.id));
              return `<label class="gc-cal-item" style="--cal-c:${E(c.color)}">
                <input type="checkbox" data-chg="gc_toggle_cat" data-id="${E(c.id)}" ${hidden ? '' : 'checked'}>
                <span class="gc-cal-dot"></span>
                <span class="gc-cal-name">${E(c.name)}</span>
              </label>`;
            }).join('')}
          </div>
        </div>
        <div class="gc-side-sec">
          <div class="gc-side-head">${E(T('overlays'))}</div>
          <div class="gc-cal-list">
            ${[
              ['gym', T('ov_gym'), '#0b8043'],
              ['work', T('ov_work'), '#039be5'],
              ['toeic', T('ov_toeic'), '#d50000'],
              ['goals', T('ov_goals'), '#f4511e']
            ].map(([k, lbl, col]) => `
              <label class="gc-cal-item" style="--cal-c:${col}">
                <input type="checkbox" data-chg="gc_toggle_ov" data-k="${k}" ${p.overlays[k] ? 'checked' : ''}>
                <span class="gc-cal-dot"></span>
                <span class="gc-cal-name">${E(lbl)}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn s" style="width:100%;margin-top:8px" data-act="gc_export">↓ ${E(T('export_ics'))}</button>
        <div class="sub gc-shortcuts">${E(T('shortcuts_hint'))}</div>
      </aside>` : '';

      // Main calendar body
      let body = '';
      if (mod.view === 'month') body = mod._renderMonth(p, todayStr);
      else if (mod.view === 'day') body = mod._renderTimeGrid(p, todayStr, [mod.cursor]);
      else if (mod.view === 'agenda') body = mod._renderAgenda(p, todayStr);
      else {
        const ws = startOfWeek(mod.cursor, p.weekStart);
        const days = [];
        for (let i = 0; i < 7; i++) {
          const dt = U.addDays(ws, i);
          const dow = U.dow(dt);
          if (!p.showWeekends && (dow === 0 || dow === 6)) continue;
          days.push(dt);
        }
        body = mod._renderTimeGrid(p, todayStr, days);
      }

      const modalHtml = mod.modal ? mod._renderModal(p) : '';
      const setHtml = mod.settingsOpen ? mod._renderSettings(p) : '';

      return `<div class="gc-app">
        ${toolbar}
        <div class="gc-layout ${mod.sidebarOpen ? '' : 'no-side'}">
          ${sidebar}
          <div class="gc-main card">${body}</div>
        </div>
        ${modalHtml}${setHtml}
      </div>`;
    },

    _renderMiniCal(p, todayStr) {
      const [y, m] = mod.miniMonth.split('-').map(Number);
      const mf = T('month_full'), ds = T('dow_short');
      const cells = monthCells(mod.miniMonth, p.weekStart);
      const dows = dowOrder(p.weekStart, true);
      return `<div class="gc-mini">
        <div class="gc-mini-head">
          <b>${E(mf[m - 1])} ${y}</b>
          <span class="row" style="gap:2px">
            <button type="button" class="btn s icon-btn" data-act="gc_mini_prev" aria-label="Prev month">‹</button>
            <button type="button" class="btn s icon-btn" data-act="gc_mini_next" aria-label="Next month">›</button>
          </span>
        </div>
        <div class="gc-mini-grid">
          ${dows.map(d => `<span class="gc-mini-dow">${E(ds[d])}</span>`).join('')}
          ${cells.map(c => {
            const isToday = c.date === todayStr;
            const isSel = c.date === mod.cursor;
            const hasEv = eventsOn(c.date).length > 0;
            return `<button type="button" class="gc-mini-day ${c.inMonth ? '' : 'out'} ${isToday ? 'today' : ''} ${isSel ? 'sel' : ''} ${hasEv ? 'has' : ''}" data-act="gc_pick_date" data-d="${c.date}">${c.day}</button>`;
          }).join('')}
        </div>
      </div>`;
    },

    _renderTimeGrid(p, todayStr, dates) {
      const hStart = Math.max(0, Math.min(12, p.startHour));
      const hEnd = Math.max(hStart + 6, Math.min(24, p.endHour));
      const totalH = hEnd - hStart;
      const hh = p.hourHeight || 52;
      const gridPx = totalH * hh;
      const curM = nowMin();
      const nowOffset = ((curM / 60) - hStart) * hh;
      const showNow = curM >= hStart * 60 && curM <= hEnd * 60;
      const ds = T('dow_short');
      const colStyle = `grid-template-columns: 56px repeat(${dates.length}, minmax(0, 1fr))`;

      // Header row with day names & date circles + week number
      const wNum = p.showWeekNumbers ? `W${isoWeekNum(dates[0])}` : '';
      const head = `<div class="gc-tg-head" style="${colStyle}">
        <div class="gc-gutter-head sub">${E(wNum)}</div>
        ${dates.map(dt => {
          const d = parseDate(dt);
          const isToday = dt === todayStr;
          return `<button type="button" class="gc-day-head ${isToday ? 'today' : ''}" data-act="gc_jump_day" data-d="${dt}">
            <span class="gc-dh-dow">${E(ds[d.getDay()])}</span>
            <span class="gc-dh-num num">${d.getDate()}</span>
          </button>`;
        }).join('')}
      </div>`;

      // All-day & overlay strip
      const allDayCols = dates.map(dt => {
        const ads = eventsOn(dt).filter(e => e.allDay);
        const ovs = overlaysOn(dt);
        if (!ads.length && !ovs.length) return `<div class="gc-ad-cell" data-act="gc_slot" data-d="${dt}" data-allday="1"></div>`;
        return `<div class="gc-ad-cell" data-act="gc_slot" data-d="${dt}" data-allday="1">
          ${ads.map(ev => `<button type="button" class="gc-pill ${ev._done ? 'is-done' : ''}" style="--ev-c:${E(ev._color)}" data-act="gc_open" data-id="${E(ev.id)}" data-d="${dt}">${E(ev.title)}</button>`).join('')}
          ${ovs.map(o => `<button type="button" class="gc-pill gc-ov-pill" style="--ev-c:${E(o.color)}" data-go="${o.go}">${E(o.label)}</button>`).join('')}
        </div>`;
      }).join('');
      const allDayRow = `<div class="gc-allday-row" style="${colStyle}">
        <div class="gc-gutter-ad sub">${E(T('all_day'))}</div>
        ${allDayCols}
      </div>`;

      // Hour labels gutter
      const hours = [];
      for (let h = hStart; h < hEnd; h++) hours.push(h);
      const gutter = `<div class="gc-gutter" style="height:${gridPx}px">
        ${hours.map(h => `<div class="gc-hour-lbl num" style="height:${hh}px"><span>${h > hStart ? `${pad(h)}:00` : ''}</span></div>`).join('')}
      </div>`;

      // Day columns with events
      const cols = dates.map(dt => {
        const isToday = dt === todayStr;
        const timed = eventsOn(dt).filter(e => !e.allDay);
        const laid = layoutTimedEvents(timed);
        const evHtml = laid.map(ev => {
          const sClamp = Math.max(hStart * 60, ev._st);
          const eClamp = Math.min(hEnd * 60, Math.max(sClamp + 18, ev._en));
          if (eClamp <= hStart * 60 || sClamp >= hEnd * 60) return '';
          const top = ((sClamp / 60) - hStart) * hh;
          const height = Math.max(20, ((eClamp - sClamp) / 60) * hh - 2);
          const widthPct = 100 / ev._cols;
          const leftPct = ev._col * widthPct;
          const compact = height < 36;
          return `<div class="gc-ev ${ev._done ? 'is-done' : ''} ${compact ? 'compact' : ''}"
            data-ev-id="${E(ev.id)}" data-ev-date="${dt}" data-ev-start="${ev._st}" data-ev-end="${ev._en}"
            style="--ev-c:${E(ev._color)};top:${top}px;height:${height}px;left:calc(${leftPct}% + 2px);width:calc(${widthPct}% - 4px)"
            title="${E(ev.title)} (${E(formatHM(ev.start))}–${E(formatHM(ev.end))})">
            <div class="gc-ev-title">${ev._done ? '✓ ' : ''}${E(ev.title)}</div>
            ${compact ? '' : `<div class="gc-ev-time num">${E(formatHM(ev.start))} – ${E(formatHM(ev.end))}${ev.location ? ' · ' + E(ev.location) : ''}</div>`}
            <div class="gc-resize" data-resize="${E(ev.id)}" title="Drag to resize"></div>
          </div>`;
        }).join('');
        const nowLine = (isToday && showNow) ? `<div class="gc-now-line" style="top:${nowOffset}px"><i></i></div>` : '';
        return `<div class="gc-day-col ${isToday ? 'today' : ''}" data-date="${dt}" data-hstart="${hStart}" data-hh="${hh}" style="height:${gridPx}px">
          ${hours.map(h => `<div class="gc-hour-slot" data-hour="${h}" style="height:${hh}px"></div>`).join('')}
          ${nowLine}
          ${evHtml}
        </div>`;
      }).join('');

      return `<div class="gc-tg ${dates.length === 1 ? 'is-day' : ''}">
        <div class="gc-tg-scroll" id="gc-tg-scroll">
          <div class="gc-tg-sticky">
            ${head}
            ${allDayRow}
          </div>
          <div class="gc-tg-body" style="${colStyle}">
            ${gutter}
            ${cols}
          </div>
        </div>
      </div>`;
    },

    _renderMonth(p, todayStr) {
      const ym = mod.cursor.slice(0, 7);
      const cells = monthCells(ym, p.weekStart);
      const dows = dowOrder(p.weekStart, p.showWeekends);
      const ds = T('dow_short');
      const filteredCells = p.showWeekends
        ? cells
        : cells.filter(c => { const w = U.dow(c.date); return w !== 0 && w !== 6; });
      const cols = dows.length;
      const maxShow = 3;

      const head = `<div class="gc-m-head" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">
        ${dows.map(d => `<div>${E(ds[d])}</div>`).join('')}
      </div>`;

      const body = `<div class="gc-m-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">
        ${filteredCells.map((c, idx) => {
          const isToday = c.date === todayStr;
          const evs = eventsOn(c.date);
          const ovs = overlaysOn(c.date);
          const combined = evs.map(e => ({ kind: 'ev', e })).concat(ovs.map(o => ({ kind: 'ov', o })));
          const shown = combined.slice(0, maxShow);
          const more = combined.length - shown.length;
          const showW = p.showWeekNumbers && (idx % cols === 0);
          return `<div class="gc-m-cell ${c.inMonth ? '' : 'out'} ${isToday ? 'today' : ''}" data-act="gc_slot" data-d="${c.date}">
            <div class="gc-m-cell-top">
              ${showW ? `<span class="gc-m-wnum">W${isoWeekNum(c.date)}</span>` : '<span></span>'}
              <span class="gc-m-num num">${c.day === 1 ? `${c.day} ${T('month_short')[parseDate(c.date).getMonth()]}` : c.day}</span>
            </div>
            <div class="gc-m-events">
              ${shown.map(item => {
                if (item.kind === 'ov') {
                  return `<button type="button" class="gc-pill gc-ov-pill" style="--ev-c:${E(item.o.color)}" data-go="${item.o.go}">${E(item.o.label)}</button>`;
                }
                const ev = item.e;
                return `<button type="button" class="gc-pill ${ev.allDay ? 'is-allday' : ''} ${ev._done ? 'is-done' : ''}" style="--ev-c:${E(ev._color)}" data-act="gc_open" data-id="${E(ev.id)}" data-d="${c.date}">
                  ${ev.allDay ? '' : `<span class="gc-pill-dot"></span><span class="gc-pill-t num">${E(formatHM(ev.start))}</span> `}<b>${E(ev.title)}</b>
                </button>`;
              }).join('')}
              ${more > 0 ? `<button type="button" class="gc-more" data-act="gc_jump_day" data-d="${c.date}">${E(T('more_events', more))}</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>`;

      return `<div class="gc-month">${head}${body}</div>`;
    },

    _renderAgenda(p, todayStr) {
      const ds = T('dow_short'), ms = T('month_short');
      const rows = [];
      for (let i = 0; i < 30; i++) {
        const dt = U.addDays(mod.cursor, i);
        const evs = eventsOn(dt);
        const ovs = overlaysOn(dt);
        if (!evs.length && !ovs.length) continue;
        const d = parseDate(dt);
        const isToday = dt === todayStr;
        rows.push(`<div class="gc-ag-day ${isToday ? 'today' : ''}">
          <div class="gc-ag-date">
            <span class="gc-ag-num num">${d.getDate()}</span>
            <span class="sub">${E(ms[d.getMonth()])}, ${E(ds[d.getDay()])}</span>
          </div>
          <div class="gc-ag-items">
            ${evs.map(ev => `<div class="gc-ag-row ${ev._done ? 'is-done' : ''}">
              <button type="button" class="btn s icon-btn gc-ag-check ${ev._done ? 'on' : ''}" data-act="gc_done" data-id="${E(ev.id)}" data-d="${dt}" title="${E(T('mark_done'))}" aria-label="${E(T('mark_done'))}">${ev._done ? '✓' : ''}</button>
              <span class="gc-ag-dot" style="background:${E(ev._color)}"></span>
              <span class="gc-ag-time num">${ev.allDay ? E(T('all_day')) : `${E(formatHM(ev.start))} – ${E(formatHM(ev.end))}`}</span>
              <button type="button" class="gc-ag-title" data-act="gc_open" data-id="${E(ev.id)}" data-d="${dt}">
                <b>${E(ev.title)}</b>
                ${(ev.location || ev.note) ? `<span class="sub">${E([ev.location, ev.note].filter(Boolean).join(' · '))}</span>` : ''}
              </button>
            </div>`).join('')}
            ${ovs.map(o => `<div class="gc-ag-row gc-ag-ov">
              <span style="width:30px"></span>
              <span class="gc-ag-dot" style="background:${E(o.color)}"></span>
              <span class="gc-ag-time sub">${E(T('all_day'))}</span>
              <button type="button" class="gc-ag-title" data-go="${o.go}"><b>${E(o.label)}</b></button>
            </div>`).join('')}
          </div>
        </div>`);
      }
      if (!rows.length) {
        return `<div class="gc-empty mute">${E(mod.search.trim() ? T('no_search_results') : T('no_events_agenda'))}</div>`;
      }
      return `<div class="gc-agenda">${rows.join('')}</div>`;
    },

    _renderModal(p) {
      const m = mod.modal;
      const d = m.draft;
      const isEdit = m.mode === 'edit';
      const dows = dowOrder(p.weekStart, true);
      const ds = T('dow_short');
      const conflicts = findConflicts(d, isEdit ? m.id : null);
      const doneMap = (S().scheduleDone && S().scheduleDone[m.instanceDate || d.date]) || {};
      const isDone = isEdit && !!doneMap[m.id];

      return `<div class="gc-backdrop" data-act="gc_modal_bg">
        <form class="card gc-modal" data-form="gc_save">
          <div class="row sp" style="margin-bottom:10px">
            <span class="sub"><b>${E(isEdit ? T('event_edit') : T('event_new'))}</b></span>
            <div class="row" style="gap:4px">
              ${isEdit ? `<button type="button" class="btn s ${isDone ? 'on' : ''}" data-act="gc_done" data-id="${E(m.id)}" data-d="${E(m.instanceDate || d.date)}">${isDone ? '✓ ' + E(T('done')) : E(T('mark_done'))}</button>` : ''}
              <button type="button" class="btn s icon-btn" data-act="gc_modal_close" aria-label="Close">✕</button>
            </div>
          </div>

          <input class="gc-modal-title" name="title" value="${E(d.title || '')}" placeholder="${E(T('title_ph'))}" required autofocus>

          <div class="gc-modal-row">
            <label class="field grow">${E(T('date'))}<input type="date" name="date" data-chg="gc_draft" data-k="date" value="${E(d.date || U.today())}" required></label>
            <label class="row" style="gap:6px;align-self:flex-end;height:36px;cursor:pointer">
              <input type="checkbox" name="allDay" data-chg="gc_draft_chk" data-k="allDay" ${d.allDay ? 'checked' : ''}>
              <span class="sub"><b>${E(T('all_day'))}</b></span>
            </label>
          </div>

          ${d.allDay ? '' : `<div class="gc-modal-row">
            <label class="field grow">${E(T('start'))}<input type="time" name="start" data-chg="gc_draft" data-k="start" value="${E(d.start || '09:00')}" required></label>
            <label class="field grow">${E(T('end'))}<input type="time" name="end" data-chg="gc_draft" data-k="end" value="${E(d.end || '10:00')}" required></label>
          </div>`}

          ${conflicts.length ? `<div class="gc-conflict">⚠ ${E(T('conflict_warn', conflicts.slice(0, 2).join(', ')))}</div>` : ''}

          <div class="gc-modal-row">
            <label class="field grow">${E(T('repeat'))}
              <select name="repeat" data-chg="gc_draft" data-k="repeat">
                ${['none', 'daily', 'weekdays', 'weekend', 'custom', 'monthly'].map(r => `<option value="${r}" ${d.repeat === r ? 'selected' : ''}>${E(T('rep_' + r))}</option>`).join('')}
              </select>
            </label>
            ${d.repeat !== 'none' ? `<label class="field grow">${E(T('until'))}<input type="date" name="until" data-chg="gc_draft" data-k="until" value="${E(d.until || '')}"></label>` : ''}
          </div>

          ${d.repeat === 'custom' ? `<div class="row" style="gap:5px;margin-bottom:10px">
            ${dows.map(wd => `<button type="button" class="btn s sch-day-btn ${(d.days || []).includes(wd) ? 'on' : ''}" data-act="gc_draft_day" data-d="${wd}">${E(ds[wd])}</button>`).join('')}
          </div>` : ''}

          <div class="gc-modal-row">
            <label class="field grow">${E(T('cat'))}
              <select name="cat" data-chg="gc_draft" data-k="cat">
                ${p.cats.map(c => `<option value="${E(c.id)}" ${String(d.cat) === String(c.id) ? 'selected' : ''}>${E(c.name)}</option>`).join('')}
              </select>
            </label>
          </div>

          <div style="margin-bottom:10px">
            <div class="sub" style="margin-bottom:5px"><b>${E(T('color'))}</b></div>
            <div class="gc-swatches">
              <button type="button" class="gc-sw auto ${!d.color ? 'on' : ''}" data-act="gc_draft_color" data-c="" title="${E(T('color_auto'))}" style="--sw:${E(getCat(d.cat).color)}"></button>
              ${GC_PALETTE.map(hex => `<button type="button" class="gc-sw ${d.color === hex ? 'on' : ''}" data-act="gc_draft_color" data-c="${hex}" style="--sw:${hex}" aria-label="${hex}"></button>`).join('')}
            </div>
          </div>

          <div class="gc-modal-row">
            <input class="grow" name="location" data-chg="gc_draft" data-k="location" value="${E(d.location || '')}" placeholder="${E(T('loc_ph'))}">
          </div>
          <div style="margin-bottom:12px">
            <textarea name="note" rows="2" style="width:100%" data-chg="gc_draft" data-k="note" placeholder="${E(T('note_ph'))}">${E(d.note || '')}</textarea>
          </div>

          <div class="row sp">
            <div class="row" style="gap:6px">
              ${isEdit ? `<button type="button" class="btn s danger" data-act="gc_del" data-id="${E(m.id)}">${E(T('del'))}</button>
              <button type="button" class="btn s" data-act="gc_dup" data-id="${E(m.id)}">${E(T('dup'))}</button>` : ''}
            </div>
            <div class="row" style="gap:6px">
              <button type="button" class="btn s" data-act="gc_modal_close">${E(T('cancel'))}</button>
              <button class="btn p s">${E(T('save'))}</button>
            </div>
          </div>
        </form>
      </div>`;
    },

    _renderSettings(p) {
      return `<div class="gc-backdrop" data-act="gc_set_bg">
        <div class="card gc-modal gc-set-modal">
          <div class="row sp" style="margin-bottom:12px">
            <h2 style="margin:0">${E(T('set_title'))}</h2>
            <button type="button" class="btn s icon-btn" data-act="gc_settings" aria-label="Close">✕</button>
          </div>

          <div class="gc-set-grid">
            <label class="field">${E(T('set_default_view'))}
              <select data-chg="gc_pref" data-k="defaultView">
                ${['day', 'week', 'month', 'agenda'].map(v => `<option value="${v}" ${p.defaultView === v ? 'selected' : ''}>${E(T(v))}</option>`).join('')}
              </select>
            </label>
            <label class="field">${E(T('set_week_start'))}
              <select data-chg="gc_pref_num" data-k="weekStart">
                <option value="1" ${p.weekStart === 1 ? 'selected' : ''}>${E(T('mon'))}</option>
                <option value="0" ${p.weekStart === 0 ? 'selected' : ''}>${E(T('sun'))}</option>
              </select>
            </label>
            <label class="field">${E(T('set_density'))}
              <select data-chg="gc_pref_num" data-k="hourHeight">
                <option value="40" ${p.hourHeight <= 42 ? 'selected' : ''}>${E(T('den_compact'))}</option>
                <option value="52" ${p.hourHeight > 42 && p.hourHeight < 60 ? 'selected' : ''}>${E(T('den_normal'))}</option>
                <option value="68" ${p.hourHeight >= 60 ? 'selected' : ''}>${E(T('den_comfort'))}</option>
              </select>
            </label>
          </div>

          <div class="gc-set-grid" style="margin-top:10px">
            <label class="field">${E(T('set_hours'))} — ${E(T('set_from'))}
              <select data-chg="gc_pref_num" data-k="startHour">
                ${[0, 5, 6, 7, 8, 9].map(h => `<option value="${h}" ${p.startHour === h ? 'selected' : ''}>${pad(h)}:00</option>`).join('')}
              </select>
            </label>
            <label class="field">${E(T('set_hours'))} — ${E(T('set_to'))}
              <select data-chg="gc_pref_num" data-k="endHour">
                ${[18, 20, 21, 22, 23, 24].map(h => `<option value="${h}" ${p.endHour === h ? 'selected' : ''}>${pad(h)}:00</option>`).join('')}
              </select>
            </label>
          </div>

          <div class="row" style="gap:16px;margin:12px 0">
            <label class="row" style="gap:6px;cursor:pointer">
              <input type="checkbox" data-chg="gc_pref_chk" data-k="showWeekends" ${p.showWeekends ? 'checked' : ''}>
              <span>${E(T('set_show_weekends'))}</span>
            </label>
            <label class="row" style="gap:6px;cursor:pointer">
              <input type="checkbox" data-chg="gc_pref_chk" data-k="showWeekNumbers" ${p.showWeekNumbers ? 'checked' : ''}>
              <span>${E(T('set_show_wnum'))}</span>
            </label>
          </div>

          <div class="gc-side-head" style="margin-top:10px">${E(T('set_cals'))}</div>
          <div class="gc-cat-mgr">
            ${p.cats.map((c, idx) => `<div class="row" style="gap:6px;margin-bottom:6px">
              <input type="color" data-chg="gc_cat_color" data-id="${E(c.id)}" value="${E(c.color)}">
              <input class="grow" data-chg="gc_cat_name" data-id="${E(c.id)}" value="${E(c.name)}">
              ${p.cats.length > 1 && idx >= 5 ? `<button type="button" class="btn s icon-btn danger" data-act="gc_cat_del" data-id="${E(c.id)}" aria-label="Delete">✕</button>` : ''}
            </div>`).join('')}
            <form class="row" data-form="gc_cat_add" style="gap:6px;margin-top:8px">
              <input class="grow" name="name" placeholder="${E(T('new_cal_ph'))}" required>
              <input type="color" name="color" value="${GC_PALETTE[p.cats.length % GC_PALETTE.length]}">
              <button class="btn s p">+ ${E(T('add_cal'))}</button>
            </form>
          </div>

          <div class="row sp" style="margin-top:14px;padding-top:10px;border-top:1px solid var(--line)">
            <button type="button" class="btn s" data-act="gc_export">↓ ${E(T('export_ics'))}</button>
            <button type="button" class="btn p s" data-act="gc_settings">${E(T('save'))}</button>
          </div>
        </div>
      </div>`;
    },

    after() {
      // Allow wider workspace for Google Calendar view
      const mainEl = document.getElementById('main');
      if (mainEl) mainEl.classList.add('gc-wide');

      // Live search input
      const sIn = document.getElementById('gc-search-in');
      if (sIn) {
        sIn.oninput = () => {
          mod.search = sIn.value;
          const pos = sIn.selectionStart;
          A.render();
          const n = document.getElementById('gc-search-in');
          if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) {} }
        };
      }

      // Sync modal text fields into draft on input so toggling repeat/allDay never wipes them
      if (mod.modal) {
        const modalForm = document.querySelector('.gc-modal[data-form="gc_save"]');
        if (modalForm) {
          ['title', 'location', 'note'].forEach(k => {
            const el = modalForm.elements[k];
            if (el) el.oninput = () => { if (mod.modal) mod.modal.draft[k] = el.value; };
          });
        }
      }

      // Auto-scroll time grid to current hour on initial view switch
      const scroller = document.getElementById('gc-tg-scroll');
      if (scroller && mod._scrollTarget !== mod.view + ':' + mod.cursor) {
        const p = ensurePrefs();
        const hh = p.hourHeight || 52;
        const hStart = p.startHour || 6;
        const targetHour = Math.max(hStart, new Date().getHours() - 1);
        scroller.scrollTop = Math.max(0, (targetHour - hStart) * hh);
        mod._scrollTarget = mod.view + ':' + mod.cursor;
      }

      // Pointer drag-to-move / resize / click-slot on time grid
      const tg = document.querySelector('.gc-tg-body');
      if (tg && !tg._gcBound) {
        tg._gcBound = true;
        tg.addEventListener('click', ev => {
          if (ev.target.closest('.gc-ev') || ev.target.closest('.gc-resize')) return;
          const col = ev.target.closest('.gc-day-col');
          if (!col) return;
          const rect = col.getBoundingClientRect();
          const hStart = Number(col.dataset.hstart) || 0;
          const hh = Number(col.dataset.hh) || 52;
          const relY = Math.max(0, ev.clientY - rect.top);
          const mins = Math.floor((relY / hh) * 2) * 30 + hStart * 60;
          const st = fromMin(mins), en = fromMin(Math.min(23 * 60 + 59, mins + 60));
          mod._openNew(col.dataset.date, st, en, false);
        });

        tg.addEventListener('pointerdown', ev => {
          const evEl = ev.target.closest('.gc-ev');
          if (!evEl || ev.button !== 0) return;
          const isResize = !!ev.target.closest('.gc-resize');
          const id = evEl.dataset.evId;
          const date = evEl.dataset.evDate;
          const origStart = Number(evEl.dataset.evStart);
          const origEnd = Number(evEl.dataset.evEnd);
          const col = evEl.closest('.gc-day-col');
          const hh = Number(col.dataset.hh) || 52;
          const startY = ev.clientY;
          let moved = false, deltaMin = 0;

          const onMove = e2 => {
            const dy = e2.clientY - startY;
            if (!moved && Math.abs(dy) < 6) return;
            moved = true;
            deltaMin = Math.round((dy / hh) * 4) * 15; // snap 15m
            if (isResize) {
              const newEnd = Math.max(origStart + 15, Math.min(24 * 60, origEnd + deltaMin));
              evEl.style.height = Math.max(20, ((newEnd - origStart) / 60) * hh - 2) + 'px';
            } else {
              const hStart = Number(col.dataset.hstart) || 0;
              const newStart = Math.max(0, Math.min(24 * 60 - 15, origStart + deltaMin));
              evEl.style.top = ((newStart / 60 - hStart) * hh) + 'px';
            }
          };

          const onUp = () => {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onUp);
            if (!moved) {
              mod._openEdit(id, date);
              return;
            }
            const rec = (S().schedule || []).find(x => x.id === id);
            if (!rec) return;
            if (isResize) {
              rec.end = fromMin(Math.max(origStart + 15, Math.min(23 * 60 + 59, origEnd + deltaMin)));
            } else {
              const dur = Math.max(15, origEnd - origStart);
              const ns = Math.max(0, Math.min(23 * 60 + 45 - dur, origStart + deltaMin));
              rec.start = fromMin(ns);
              rec.end = fromMin(Math.min(23 * 60 + 59, ns + dur));
            }
            A.save();
            A.render();
          };

          document.addEventListener('pointermove', onMove);
          document.addEventListener('pointerup', onUp);
        });
      }
    },

    _openNew(date, start, end, allDay) {
      const d = date || mod.cursor || U.today();
      mod.modal = {
        mode: 'new',
        id: '',
        instanceDate: d,
        draft: {
          title: '',
          date: d,
          start: start || '09:00',
          end: end || '10:00',
          allDay: !!allDay,
          repeat: 'none',
          days: [U.dow(d)],
          until: '',
          cat: ensurePrefs().cats[0].id,
          color: '',
          location: '',
          note: ''
        }
      };
      A.render();
    },

    _openEdit(id, instanceDate) {
      const rec = (S().schedule || []).find(x => x.id === id);
      if (!rec) return;
      const d = instanceDate || rec.date || mod.cursor || U.today();
      const repeat = rec.repeat || (Array.isArray(rec.days) && rec.days.length ? 'custom' : 'none');
      mod.modal = {
        mode: 'edit',
        id: rec.id,
        instanceDate: d,
        draft: {
          title: rec.title || '',
          date: rec.date || d,
          start: formatHM(rec.start || '09:00'),
          end: formatHM(rec.end || '10:00'),
          allDay: !!rec.allDay,
          repeat,
          days: Array.isArray(rec.days) ? rec.days.slice() : [U.dow(d)],
          until: rec.until || '',
          cat: String(rec.cat == null ? '0' : rec.cat),
          color: rec.color || '',
          location: rec.location || '',
          note: rec.note || ''
        }
      };
      A.render();
    },

    on: {
      gc_side: () => { mod.sidebarOpen = !mod.sidebarOpen; },
      gc_view: el => { mod.view = el.dataset.v; mod._scrollTarget = null; },
      gc_today: () => {
        mod.cursor = U.today();
        mod.miniMonth = mod.cursor.slice(0, 7);
        mod._scrollTarget = null;
      },
      gc_prev: () => {
        if (mod.view === 'day') mod.cursor = U.addDays(mod.cursor, -1);
        else if (mod.view === 'week') mod.cursor = U.addDays(mod.cursor, -7);
        else if (mod.view === 'agenda') mod.cursor = U.addDays(mod.cursor, -30);
        else mod.cursor = U.monthShift(mod.cursor.slice(0, 7), -1) + '-01';
        mod.miniMonth = mod.cursor.slice(0, 7);
      },
      gc_next: () => {
        if (mod.view === 'day') mod.cursor = U.addDays(mod.cursor, 1);
        else if (mod.view === 'week') mod.cursor = U.addDays(mod.cursor, 7);
        else if (mod.view === 'agenda') mod.cursor = U.addDays(mod.cursor, 30);
        else mod.cursor = U.monthShift(mod.cursor.slice(0, 7), 1) + '-01';
        mod.miniMonth = mod.cursor.slice(0, 7);
      },
      gc_mini_prev: () => { mod.miniMonth = U.monthShift(mod.miniMonth, -1); },
      gc_mini_next: () => { mod.miniMonth = U.monthShift(mod.miniMonth, 1); },
      gc_pick_date: el => {
        mod.cursor = el.dataset.d;
        mod.miniMonth = mod.cursor.slice(0, 7);
        if (mod.view === 'month') mod.view = 'week';
      },
      gc_jump_day: (el, e) => {
        if (e) e.stopPropagation();
        mod.cursor = el.dataset.d;
        mod.miniMonth = mod.cursor.slice(0, 7);
        mod.view = 'day';
      },
      gc_search_open: () => {
        mod.searchOpen = true;
        setTimeout(() => { const n = document.getElementById('gc-search-in'); if (n) n.focus(); }, 20);
      },
      gc_search_close: () => { mod.searchOpen = false; mod.search = ''; },
      gc_new: () => { mod._openNew(mod.cursor, '09:00', '10:00', false); return false; },
      gc_slot: (el, e) => {
        if (e && (e.target.closest('.gc-pill') || e.target.closest('.gc-more') || e.target.closest('[data-go]'))) return false;
        mod._openNew(el.dataset.d, '09:00', '10:00', el.dataset.allday === '1');
        return false;
      },
      gc_open: (el, e) => {
        if (e) e.stopPropagation();
        mod._openEdit(el.dataset.id, el.dataset.d);
        return false;
      },
      gc_modal_close: () => { mod.modal = null; },
      gc_modal_bg: (el, e) => { if (e && e.target === el) mod.modal = null; else return false; },
      gc_draft: el => {
        if (!mod.modal) return false;
        mod.modal.draft[el.dataset.k] = el.value;
      },
      gc_draft_chk: el => {
        if (!mod.modal) return false;
        mod.modal.draft[el.dataset.k] = el.checked;
      },
      gc_draft_day: el => {
        if (!mod.modal) return false;
        const wd = Number(el.dataset.d);
        const list = mod.modal.draft.days || (mod.modal.draft.days = []);
        const idx = list.indexOf(wd);
        if (idx >= 0) list.splice(idx, 1); else list.push(wd);
        el.classList.toggle('on', list.includes(wd));
        return false;
      },
      gc_draft_color: el => {
        if (!mod.modal) return false;
        mod.modal.draft.color = el.dataset.c || '';
      },
      gc_save: d => {
        if (!mod.modal) return false;
        const dr = mod.modal.draft;
        const title = (d.title || dr.title || '').trim();
        if (!title) return false;
        const repeat = dr.repeat || d.repeat || 'none';
        const allDay = !!dr.allDay;
        if (!allDay && toMin(dr.end || d.end) <= toMin(dr.start || d.start)) {
          A.toast(T('bad_time'));
          return false;
        }
        let days = [];
        if (repeat === 'custom') {
          days = (dr.days || []).slice().sort((a, b) => a - b);
          if (!days.length) { A.toast(T('pick_day')); return false; }
        } else if (repeat === 'daily') days = [0, 1, 2, 3, 4, 5, 6];
        else if (repeat === 'weekdays') days = [1, 2, 3, 4, 5];
        else if (repeat === 'weekend') days = [0, 6];

        const rec = {
          title,
          date: dr.date || d.date || U.today(),
          start: allDay ? '00:00' : formatHM(dr.start || d.start || '09:00'),
          end: allDay ? '23:59' : formatHM(dr.end || d.end || '10:00'),
          allDay,
          repeat,
          days,
          until: repeat === 'none' ? '' : (dr.until || d.until || ''),
          cat: dr.cat != null ? dr.cat : '0',
          color: dr.color || '',
          location: (d.location != null ? d.location : dr.location || '').trim(),
          note: (d.note != null ? d.note : dr.note || '').trim()
        };
        const s = S();
        if (!Array.isArray(s.schedule)) s.schedule = [];
        if (mod.modal.mode === 'edit' && mod.modal.id) {
          const target = s.schedule.find(x => x.id === mod.modal.id);
          if (target) Object.assign(target, rec);
        } else {
          s.schedule.push(Object.assign({ id: U.uid() }, rec));
        }
        mod.modal = null;
        A.toast(T('saved'));
      },
      gc_done: el => {
        const s = S(), dt = el.dataset.d || U.today(), id = el.dataset.id;
        s.scheduleDone = s.scheduleDone || {};
        s.scheduleDone[dt] = s.scheduleDone[dt] || {};
        s.scheduleDone[dt][id] = !s.scheduleDone[dt][id];
      },
      gc_del: el => {
        const s = S(), id = el.dataset.id;
        const idx = s.schedule.findIndex(x => x.id === id);
        if (idx < 0) return false;
        const removed = s.schedule.splice(idx, 1)[0];
        mod.modal = null;
        A.toast(T('deleted'), {
          label: T('undo'),
          run: () => { s.schedule.splice(idx, 0, removed); A.save(); A.render(); }
        });
      },
      gc_dup: el => {
        const s = S(), src = s.schedule.find(x => x.id === el.dataset.id);
        if (!src) return false;
        const copy = Object.assign({}, src, { id: U.uid(), title: (src.title || '') + ' (copy)' });
        s.schedule.push(copy);
        mod.modal = null;
        A.toast(T('duplicated'));
      },
      gc_toggle_cat: el => {
        const p = ensurePrefs(), id = String(el.dataset.id);
        const i = p.hiddenCats.indexOf(id);
        if (el.checked && i >= 0) p.hiddenCats.splice(i, 1);
        else if (!el.checked && i < 0) p.hiddenCats.push(id);
      },
      gc_toggle_ov: el => {
        const p = ensurePrefs();
        p.overlays[el.dataset.k] = el.checked;
      },
      gc_settings: () => { mod.settingsOpen = !mod.settingsOpen; },
      gc_set_bg: (el, e) => { if (e && e.target === el) mod.settingsOpen = false; else return false; },
      gc_pref: el => { const p = ensurePrefs(); p[el.dataset.k] = el.value; },
      gc_pref_num: el => { const p = ensurePrefs(); p[el.dataset.k] = Number(el.value); mod._scrollTarget = null; },
      gc_pref_chk: el => { const p = ensurePrefs(); p[el.dataset.k] = el.checked; },
      gc_cat_color: el => {
        const c = ensurePrefs().cats.find(x => String(x.id) === String(el.dataset.id));
        if (c) c.color = el.value;
      },
      gc_cat_name: el => {
        const c = ensurePrefs().cats.find(x => String(x.id) === String(el.dataset.id));
        if (c && el.value.trim()) c.name = el.value.trim();
      },
      gc_cat_add: d => {
        const p = ensurePrefs();
        const name = (d.name || '').trim();
        if (!name) return false;
        p.cats.push({ id: 'c_' + U.uid(), name, color: d.color || '#039be5' });
        A.toast(T('cal_added'));
      },
      gc_cat_del: el => {
        const p = ensurePrefs(), id = String(el.dataset.id);
        if (p.cats.length <= 1) return false;
        if (!confirm(T('cal_del_confirm'))) return false;
        p.cats = p.cats.filter(c => String(c.id) !== id);
        const fallback = p.cats[0].id;
        (S().schedule || []).forEach(ev => { if (String(ev.cat) === id) ev.cat = fallback; });
      },
      gc_export: () => { exportICS(); return false; }
    }
  };

  // Remove wide class when navigating away from schedule tab
  const origGo = A.go;
  if (origGo && !origGo._gcWrapped) {
    const wrapped = function (id) {
      const mainEl = document.getElementById('main');
      if (mainEl) mainEl.classList.toggle('gc-wide', id === 'schedule');
      return origGo.apply(this, arguments);
    };
    wrapped._gcWrapped = true;
    A.go = wrapped;
  }

  // Google Calendar keyboard shortcuts when Schedule tab is active
  if (!window._gcKeyBound) {
    window._gcKeyBound = true;
    document.addEventListener('keydown', e => {
      if (!A.state || A.state.tab !== 'schedule') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.getElementById('pal')) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (mod.modal || mod.settingsOpen) {
          mod.modal = null; mod.settingsOpen = false; A.render();
        }
        return;
      }
      if (mod.modal || mod.settingsOpen) return;
      if (k === 't') { mod.on.gc_today(); A.render(); }
      else if (k === 'd') { mod.view = 'day'; mod._scrollTarget = null; A.render(); }
      else if (k === 'w') { mod.view = 'week'; mod._scrollTarget = null; A.render(); }
      else if (k === 'm') { mod.view = 'month'; A.render(); }
      else if (k === 'a') { mod.view = 'agenda'; A.render(); }
      else if (k === 'c' || k === 'n') { e.preventDefault(); mod._openNew(mod.cursor, '09:00', '10:00', false); }
      else if (k === 'arrowleft' || k === 'j') { mod.on.gc_prev(); A.render(); }
      else if (k === 'arrowright' || k === 'k') { mod.on.gc_next(); A.render(); }
    });
  }
})(window.A);
