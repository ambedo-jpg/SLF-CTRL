(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const DEFAULT_ORDER = ['finance', 'gym', 'books', 'schedule', 'timesheet', 'goals', 'birthdays', 'bills', 'quote', 'music'];
  let customizing = false;
  let quoteModal = false;
  let dragId = '';

  const DEFAULT_QUOTES = [
    { text: 'Đọc một chút mỗi ngày, đi rất xa sau một năm.', src: 'Ambedo' },
    { text: 'Kỷ luật không phải là gò bó bản thân, mà là giữ lời hứa với chính mình.', src: 'Khuyết danh' },
    { text: 'Chúng ta là những gì chúng ta lặp lại mỗi ngày. Sự xuất sắc không phải hành động, mà là thói quen.', src: 'Will Durant' },
    { text: 'Đừng chờ có cảm hứng mới làm. Làm rồi cảm hứng sẽ tự đến.', src: 'Khuyết danh' },
    { text: 'Mỗi ngày tiến bộ 1%, sau một năm bạn sẽ tốt hơn gấp 37 lần.', src: 'James Clear' },
    { text: 'Hành trình vạn dặm bắt đầu từ một bước chân.', src: 'Lão Tử' },
    { text: 'Thời điểm tốt nhất để trồng một cái cây là 20 năm trước. Thời điểm tốt thứ hai là ngay bây giờ.', src: 'Ngạn ngữ' },
    { text: 'Bạn không kiểm soát được gió, nhưng bạn có thể chỉnh lại cánh buồm.', src: 'Khuyết danh' },
    { text: 'Tập trung vào việc bạn có thể kiểm soát, buông bỏ những gì nằm ngoài tầm tay.', src: 'Epictetus' },
    { text: 'Chậm mà chắc vẫn nhanh hơn đứng yên chờ hoàn hảo.', src: 'Khuyết danh' },
    { text: 'Làm ít đi nhưng làm cho tới. Sự đơn giản là đỉnh cao của sự tinh tế.', src: 'Leonardo da Vinci' },
    { text: 'Sự tự tin không đến từ việc luôn đúng, mà từ việc không sợ sai.', src: 'Peter T. McIntyre' },
    { text: 'Hôm nay hãy làm điều mà bản thân tương lai sẽ cảm ơn bạn.', src: 'Khuyết danh' },
    { text: 'Sống chậm lại một nhịp để nhìn rõ điều gì thật sự quan trọng.', src: 'Ambedo' },
    { text: 'Chất lượng cuộc sống phụ thuộc vào chất lượng những câu hỏi bạn đặt cho chính mình.', src: 'Tony Robbins' },
    { text: 'Khó khăn không làm bạn yếu đi; cách bạn đối diện với nó mới quyết định bạn mạnh đến đâu.', src: 'Khuyết danh' },
    { text: 'Bắt đầu ở nơi bạn đứng, dùng những gì bạn có, làm những gì bạn có thể.', src: 'Arthur Ashe' },
    { text: 'Một giờ tập trung sâu có giá trị hơn cả ngày làm việc phân tâm.', src: 'Cal Newport' }
  ];

  const qPrefs = () => {
    const s = S();
    if (!Array.isArray(s.customQuotes)) s.customQuotes = [];
    if (!s.quotePrefs || typeof s.quotePrefs !== 'object') s.quotePrefs = { source: 'all', offset: 0 };
    if (!['all', 'custom', 'builtin'].includes(s.quotePrefs.source)) s.quotePrefs.source = 'all';
    if (typeof s.quotePrefs.offset !== 'number') s.quotePrefs.offset = 0;
    return s.quotePrefs;
  };

  const hp = () => {
    const s = S();
    if (!s.homePrefs || typeof s.homePrefs !== 'object') {
      s.homePrefs = { order: DEFAULT_ORDER.slice(), hidden: [], showHero: true, showCharts: true, showQuick: true };
    }
    if (!Array.isArray(s.homePrefs.order)) s.homePrefs.order = DEFAULT_ORDER.slice();
    // Drop removed legacy widgets and ensure newly added widgets appear in order
    s.homePrefs.order = s.homePrefs.order.filter(id => id !== 'spanish' && id !== 'toeic');
    DEFAULT_ORDER.forEach(id => { if (!s.homePrefs.order.includes(id)) s.homePrefs.order.push(id); });
    if (!Array.isArray(s.homePrefs.hidden)) s.homePrefs.hidden = [];
    if (s.homePrefs.showHero === undefined) s.homePrefs.showHero = true;
    if (s.homePrefs.showCharts === undefined) s.homePrefs.showCharts = true;
    if (s.homePrefs.showQuick === undefined) s.homePrefs.showQuick = true;
    return s.homePrefs;
  };

  const L = (vi, en) => A.lang() === 'en' ? en : vi;
  const WIDGET_META = {
    finance:   { icon: '💰', vi: 'Chi tiêu hôm nay', en: 'Spending today' },
    gym:       { icon: '🏋️', vi: 'Gym hôm nay', en: 'Gym today' },
    books:     { icon: '📚', vi: 'Sách đang đọc', en: 'Currently reading' },
    schedule:  { icon: '🗓️', vi: 'Lịch trình hôm nay', en: "Today's schedule" },
    timesheet: { icon: '⏱️', vi: 'Chấm công hôm nay', en: 'Timesheet today' },
    goals:     { icon: '🎯', vi: 'Mục tiêu', en: 'Goals' },
    birthdays: { icon: '🎂', vi: 'Sinh nhật sắp tới', en: 'Upcoming birthdays' },
    bills:     { icon: '🧾', vi: 'Hóa đơn sắp hạn', en: 'Upcoming bills' },
    quote:     { icon: '✨', vi: 'Trích dẫn ngẫu nhiên', en: 'Daily quote' },
    music:     { icon: '🎧', vi: 'Nhạc YouTube', en: 'YouTube music' }
  };

  function ring(pct, label, value, extraBtn, idAttr) {
    const r = 22, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0));
    return `<div class="ring"${idAttr ? ` id="${idAttr}"` : ''}>
      <svg viewBox="0 0 52 52" aria-hidden="true"><circle class="trk" cx="26" cy="26" r="${r}" fill="none" stroke-width="6"/>
      <circle class="val" cx="26" cy="26" r="${r}" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}"/></svg>
      <div><div class="sub">${E(label)}</div><b>${value}</b>${extraBtn || ''}</div></div>`;
  }

  function bars7(t) {
    const days = Array.from({ length: 7 }, (_, i) => U.addDays(t, i - 6));
    const sums = days.map(d => S().transactions.filter(x => x.type === 'out' && x.date === d).reduce((a, x) => a + x.amount, 0));
    const mx = Math.max(1, ...sums), dows = T('dow_sun0');
    return `<div class="bars7" role="img" aria-label="${E(T('home_spend7'))}">${days.map((d, i) =>
      `<div class="b ${d === t ? 'today' : ''}" title="${d.slice(8)}/${d.slice(5, 7)}: ${U.vnd(sums[i])}"><i style="height:${Math.max(3, sums[i] / mx * 70)}px"></i><span>${E(dows[U.dow(d)])}</span></div>`).join('')}</div>`;
  }

  function heat(t) {
    const s = S(), stepT = Number(s.gym.stepTarget) || 8000;
    const mon = U.addDays(t, -((U.dow(t) + 6) % 7)), start = U.addDays(mon, -15 * 7);
    let cells = '';
    for (let i = 0; i < 16 * 7; i++) {
      const d = U.addDays(start, i);
      if (d > t) { cells += '<i class="fut"></i>'; continue; }
      const gl = s.gym.logs[d], dy = (s.gym.daily && s.gym.daily[d]) || {};
      const lv = (gl && gl.done ? 1 : 0) + ((dy.steps || 0) >= stepT ? 2 : 0) + (Array.isArray(s.diary) && s.diary.some(x => x && x.date === d) ? 1 : 0);
      cells += `<i data-l="${lv}" title="${d}"></i>`;
    }
    return `<div class="heat" role="img" aria-label="${E(T('home_activity'))}">${cells}</div>
      <div class="heat-legend">${E(T('home_less'))} <i></i><i style="background:color-mix(in srgb,var(--acc) 30%,var(--line))"></i><i style="background:color-mix(in srgb,var(--acc) 55%,var(--line))"></i><i style="background:color-mix(in srgb,var(--acc) 78%,var(--line))"></i><i style="background:var(--acc)"></i> ${E(T('home_more'))}</div>`;
  }

  function quotePool() {
    const s = S(), qp = qPrefs();
    const custom = (s.customQuotes || []).map(q => ({ text: q.text, src: q.src || L('Tự nhập', 'Custom'), id: q.id, custom: true }));
    const highlights = [];
    const books = (s.books && Array.isArray(s.books.items)) ? s.books.items : [];
    books.forEach(b => (b.highlights || []).forEach(h => {
      if (h && h.text) highlights.push({ text: h.text, src: b.title + (h.page ? ` · p.${h.page}` : '') });
    }));
    let pool = [];
    if (qp.source === 'custom') pool = custom;
    else if (qp.source === 'builtin') pool = DEFAULT_QUOTES.slice();
    else pool = custom.concat(DEFAULT_QUOTES, highlights);
    return pool.length ? pool : DEFAULT_QUOTES.slice();
  }

  function pickQuote() {
    const pool = quotePool();
    const qp = qPrefs();
    const daySeed = Number(U.today().replace(/-/g, '')) || 1;
    const idx = Math.abs(daySeed + (qp.offset || 0)) % pool.length;
    return pool[idx];
  }

  function renderQuoteModal() {
    const s = S(), qp = qPrefs();
    const q = pickQuote();
    const custom = s.customQuotes || [];
    const hlCount = ((s.books && Array.isArray(s.books.items)) ? s.books.items : []).reduce((a, b) => a + ((b.highlights || []).length), 0);
    return `<div class="gc-backdrop" data-act="qmodal_bg">
      <div class="card gc-modal gc-set-modal" role="dialog" aria-modal="true" aria-label="Quote of the Day">
        <div class="row sp" style="margin-bottom:10px">
          <h2 style="margin:0">✨ ${E(L('Quote of the Day', 'Quote of the Day'))}</h2>
          <button type="button" class="btn s icon-btn" data-act="qmodal_close" aria-label="Close">✕</button>
        </div>

        <div class="home-qbox">
          <div class="home-qbox-txt">"${E(q.text)}"</div>
          <div class="row sp" style="margin-top:8px;gap:8px;flex-wrap:wrap">
            <span class="sub">— ${E(q.src || 'Ambedo')}</span>
            <div class="row" style="gap:6px">
              <button type="button" class="btn s" data-act="qnext">🔀 ${E(L('Đổi câu khác', 'Next quote'))}</button>
              ${qp.offset ? `<button type="button" class="btn s" data-act="qauto">↺ ${E(L('Theo ngày', 'Auto daily'))}</button>` : ''}
            </div>
          </div>
        </div>

        <form data-form="qadd" style="margin-top:12px">
          <div class="sub" style="margin-bottom:5px"><b>${E(L('Thêm quote mới', 'Add a quote'))}</b></div>
          <textarea name="text" rows="2" style="width:100%;margin-bottom:6px" placeholder="${E(L('Nhập câu nói truyền cảm hứng…', 'Write an inspiring quote…'))}" required></textarea>
          <div class="row" style="gap:6px">
            <input class="grow" name="src" placeholder="${E(L('Tác giả / nguồn (tùy chọn)', 'Author / source (optional)'))}">
            <button class="btn p s">+ ${E(L('Thêm', 'Add'))}</button>
          </div>
        </form>

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
          <div class="row sp" style="gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <span class="sub"><b>${E(L('Nguồn hiển thị qua ngày', 'Daily rotation source'))}</b></span>
            <select data-chg="qsource" style="height:30px;font-size:12px">
              <option value="all" ${qp.source === 'all' ? 'selected' : ''}>${E(L(`Tất cả (${custom.length} tự nhập + ${DEFAULT_QUOTES.length} có sẵn${hlCount ? ' + ' + hlCount + ' sách' : ''})`, `All (${custom.length} custom + ${DEFAULT_QUOTES.length} built-in${hlCount ? ' + ' + hlCount + ' book' : ''})`))}</option>
              <option value="custom" ${qp.source === 'custom' ? 'selected' : ''}>${E(L(`Chỉ quote tự nhập (${custom.length})`, `Custom only (${custom.length})`))}</option>
              <option value="builtin" ${qp.source === 'builtin' ? 'selected' : ''}>${E(L(`Chỉ quote có sẵn (${DEFAULT_QUOTES.length})`, `Built-in only (${DEFAULT_QUOTES.length})`))}</option>
            </select>
          </div>

          <div class="sub" style="margin-bottom:5px"><b>${E(L(`Quote bạn đã thêm (${custom.length})`, `Your quotes (${custom.length})`))}</b></div>
          <div class="home-qlist">
            ${custom.length ? custom.slice().reverse().map(item => `
              <div class="home-qitem row sp">
                <div style="min-width:0;flex:1">
                  <div>"${E(item.text)}"</div>
                  ${item.src ? `<div class="sub">— ${E(item.src)}</div>` : ''}
                </div>
                <button type="button" class="btn s icon-btn danger" data-act="qdel" data-id="${E(item.id)}" aria-label="${E(L('Xóa', 'Delete'))}">✕</button>
              </div>
            `).join('') : `<div class="sub" style="padding:6px 0">${E(L('Chưa có quote tự nhập. Hiện app đang tự xoay vòng bộ quote có sẵn mỗi ngày.', 'No custom quotes yet. Rotating built-in quotes daily.'))}</div>`}
          </div>
        </div>
      </div>
    </div>`;
  }

  function todayScheduleCount(t) {
    const s = S();
    const arr = Array.isArray(s.schedule) ? s.schedule : [];
    const dow = U.dow(t);
    const matches = arr.filter(ev => {
      if (!ev) return false;
      if (ev.date === t) return true;
      if (ev.day !== undefined && Number(ev.day) === dow) return true;
      return false;
    }).sort((a, b) => String(a.start || '').localeCompare(String(b.start || '')));
    return matches;
  }

  function renderWidget(id, ctx) {
    const s = S();
    const card = (go, title, big, sub, extra) => `
      <div class="card home-wcard ${customizing ? 'is-edit' : ''}" data-go="${go}" data-wid="${id}" ${customizing ? 'draggable="true"' : 'tabindex="0" role="link"'}>
        <div class="row sp home-whead">
          <div class="sub">${A.mods[go] ? A.tabIcon(A.mods[go], 15) : ''} ${E(title)}</div>
          ${customizing ? '<span class="drag-handle" aria-hidden="true">⋮⋮</span>' : (extra || '')}
        </div>
        <div class="big num home-wbig">${big}</div>
        <div class="sub home-wsub">${sub}</div>
      </div>`;

    if (id === 'finance') {
      return card('finance', T('home_spend'), ctx.safe === null ? E(T('home_set_budget')) : U.vnd(ctx.safe), E(T('home_assets', U.vnd(ctx.total), U.vnd(ctx.st.out))));
    }
    if (id === 'gym') {
      return card('gym', T('home_gym'), ctx.gl && ctx.gl.done ? E(T('home_gym_done', ctx.gl.type)) : E(ctx.gp), E(T('home_gym_sub', ctx.wk, s.gym.goal, A.gym.gymStreak())));
    }
    if (id === 'timesheet') {
      return card('timesheet', T('home_ts'), ctx.tsN ? E(T('home_ts_periods', ctx.tsN)) : E(T('home_ts_none')), E(T('home_ts_sub', U.vnd(A.timesheetStats(ctx.ym).total))));
    }
    if (id === 'goals') {
      return card('goals', T('home_goals'), E(T('home_goals_open', s.goals.filter(g => !g.completed).length)), E(T('home_goals_done', s.goals.filter(g => g.completed).length)));
    }
    if (id === 'birthdays') {
      const now = new Date(ctx.t + 'T00:00:00');
      const list = (Array.isArray(s.people) ? s.people : []).map(p => {
        const raw = String((p && p.birthday) || '').trim();
        const full = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
        const short = /^(\d{2})-(\d{2})$/.exec(raw);
        const m = full ? Number(full[2]) : short ? Number(short[1]) : 0;
        const d = full ? Number(full[3]) : short ? Number(short[2]) : 0;
        if (!m || !d) return null;
        let next = new Date(now.getFullYear(), m - 1, d);
        if (next < now) next = new Date(now.getFullYear() + 1, m - 1, d);
        const daysLeft = Math.round((next - now) / 86400000);
        return daysLeft <= 30 ? { name: p.name, daysLeft, label: `${U.pad(d)}/${U.pad(m)}` } : null;
      }).filter(Boolean).sort((a, b) => a.daysLeft - b.daysLeft);
      const nx = list[0];
      return card('people', L('Sinh nhật sắp tới', 'Upcoming birthdays'),
        nx ? E(nx.name) : E(L('Không có', 'None')),
        nx ? E(`${nx.daysLeft === 0 ? L('Hôm nay!', 'Today!') : L(`Còn ${nx.daysLeft} ngày`, `In ${nx.daysLeft}d`)} · ${nx.label}${list.length > 1 ? ` (+${list.length - 1})` : ''}`) : E(L('Trong 30 ngày tới', 'Next 30 days')));
    }
    if (id === 'bills') {
      const now = new Date(ctx.t + 'T00:00:00');
      const soon = [];
      (Array.isArray(s.subscriptions) ? s.subscriptions : []).forEach(sub => {
        if (!sub || !sub.dayOfMonth) return;
        let next = new Date(now.getFullYear(), now.getMonth(), sub.dayOfMonth);
        if (next < now) next = new Date(now.getFullYear(), now.getMonth() + 1, sub.dayOfMonth);
        const daysLeft = Math.round((next - now) / 86400000);
        if (daysLeft <= 14) soon.push({ name: sub.name, amount: Number(sub.amount) || 0, daysLeft });
      });
      (Array.isArray(s.debts) ? s.debts : []).forEach(db => {
        if (!db || !db.due) return;
        const dt = new Date(db.due + 'T00:00:00');
        const daysLeft = Math.round((dt - now) / 86400000);
        if (daysLeft >= 0 && daysLeft <= 14) soon.push({ name: db.who, amount: Number(db.amount) || 0, daysLeft });
      });
      soon.sort((a, b) => a.daysLeft - b.daysLeft);
      const nx = soon[0];
      return card('finance', L('Hóa đơn sắp hạn', 'Upcoming bills'),
        nx ? E(U.vnd(nx.amount)) : E(L('Ổn rồi', 'All clear')),
        nx ? E(`${nx.name} · ${nx.daysLeft === 0 ? L('Hôm nay', 'Today') : L(`${nx.daysLeft} ngày nữa`, `in ${nx.daysLeft}d`)}${soon.length > 1 ? ` (+${soon.length - 1})` : ''}`) : E(L('Không có hạn trong 14 ngày', 'Nothing due in 14d')));
    }
    if (id === 'books') {
      const items = (s.books && Array.isArray(s.books.items)) ? s.books.items : [];
      const reading = items.filter(b => b.status === 'reading').sort((a, b) => (b.lastReadAt || 0) - (a.lastReadAt || 0))[0] || items[0];
      if (!reading) {
        return card('books', L('Sách đang đọc', 'Reading'), L('Chưa có sách', 'No books'), L('Bấm để thêm PDF đầu tiên', 'Tap to add your first PDF'));
      }
      const pct = reading.numPages ? Math.min(100, Math.round((reading.currentPage || 1) / reading.numPages * 100)) : 0;
      return `
        <div class="card home-wcard ${customizing ? 'is-edit' : ''}" data-go="books" data-wid="books" ${customizing ? 'draggable="true"' : 'tabindex="0" role="link"'}>
          <div class="sub">📚 ${E(L('Sách đang đọc', 'Currently reading'))}</div>
          <div class="home-wtitle" title="${E(reading.title)}">${E(reading.title)}</div>
          <div class="bar" style="margin:6px 0 4px"><i style="width:${pct}%"></i></div>
          <div class="row sp sub"><span class="num">${reading.numPages ? `${reading.currentPage || 1}/${reading.numPages}` : '—'}</span><b class="num">${pct}%</b></div>
        </div>`;
    }
    if (id === 'schedule') {
      const evs = todayScheduleCount(ctx.t);
      const next = evs[0];
      return card('schedule', L('Lịch trình hôm nay', "Today's schedule"),
        evs.length ? E(L(`${evs.length} mục`, `${evs.length} items`)) : E(L('Trống lịch', 'Clear day')),
        next ? E(`${next.start ? next.start + ' · ' : ''}${next.title || next.name || ''}`) : E(L('Chưa có sự kiện hôm nay', 'No events today')));
    }
    if (id === 'quote') {
      const q = pickQuote();
      return `
        <div class="card home-wcard home-quote ${customizing ? 'is-edit' : ''}" data-act="qmodal_open" data-wid="quote" ${customizing ? 'draggable="true"' : 'tabindex="0" role="button"'}>
          <div class="row sp home-whead">
            <div class="sub">✨ ${E(L('Quote of the Day', 'Quote of the Day'))}</div>
            <button type="button" class="home-mini-pill" data-act="qnext" title="${E(L('Đổi câu khác', 'Next quote'))}" aria-label="${E(L('Đổi câu khác', 'Next quote'))}">↻</button>
          </div>
          <div class="home-quote-txt">"${E(q.text.slice(0, 140))}${q.text.length > 140 ? '…' : ''}"</div>
          <div class="row sp sub" style="gap:6px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">— ${E(q.src)}</span><span style="opacity:0.75;flex-shrink:0">✎</span></div>
        </div>`;
    }
    if (id === 'music') {
      const tracks = (s.books && Array.isArray(s.books.music)) ? s.books.music : [];
      const cur = tracks.find(x => x.id === (s.books.prefs && s.books.prefs.bgMusicId)) || tracks[0];
      return card('books', L('Nhạc YouTube', 'YouTube music'),
        cur ? E(cur.title.slice(0, 26)) : E(L('Chưa lưu', 'Empty')),
        cur ? E(`${cur.artist || 'YouTube'} · ${cur.mood || L('Chill', 'Chill')}`) : E(L('Thêm playlist ở Thư viện', 'Add playlist in Library')));
    }
    return '';
  }

  A.mods.home = {
    id: 'home', group: 'main', order: 0, icon: '🏠', label: 'Hôm nay', short: 'Hôm nay', keys: 'home tổng quan dashboard today',
    subtitle() {
      const d = new Date();
      const loc = A.lang() === 'en' ? 'en-US' : 'vi-VN';
      return T('dow_full')[d.getDay()] + ', ' + d.toLocaleDateString(loc);
    },
    render() {
      const s = S(), t = U.today(), ym = t.slice(0, 7), st = A.fin.monthStats(ym), b = s.monthlyBudgets[ym] || 0;
      const dom = Number(t.slice(8)), dim = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0).getDate(), left = dim - dom + 1;
      const safe = b ? Math.max(0, Math.floor((b - st.out) / left)) : null;
      const total = s.wallets.reduce((a, w) => a + A.fin.walletBal(w), 0);
      const gp = A.gym.dayType(t), gl = s.gym.logs[t];
      const dy = A.gym.dailyOf(t);
      const stepT = Number(s.gym.stepTarget) || 8000, waterT = Number(s.gym.waterTarget) || 2500;
      const tsN = A.timesheetEntry ? A.timesheetEntry(t).n : (typeof s.timesheet[t] === 'object' ? (s.timesheet[t].n || 0) : (s.timesheet[t] || 0));
      const wk = A.gym.weekDone(t), goal = Number(s.gym.goal) || 3;
      const h = new Date().getHours();
      const hi = T(h < 11 ? 'home_hi_morning' : h < 18 ? 'home_hi_afternoon' : 'home_hi_evening', (s.owner || '').split(' ').pop() || 'bạn');
      const fmt = n => Number(n || 0).toLocaleString('vi-VN');
      const p = hp();
      const ctx = { t, ym, st, safe, total, gp, gl, tsN, wk };

      const chips = [
        A.gym.gymStreak() ? `<span class="chip">${A.svg('dumbbell', 14)} ${E(T('home_streak_gym'))}: ${A.gym.gymStreak()}</span>` : ''
      ].join('');

      const banner = A.sync && !A.sync.user && !A.ui.hideSyncBanner ? `
        <div class="card banner">${A.svg('cloud', 18)}<span class="grow">${E(T('home_banner'))}</span>
          <button class="btn s p" data-go="settings">${E(T('home_banner_btn'))}</button>
          <button class="btn s" data-act="hidebanner">${E(T('dismiss'))}</button></div>` : '';

      const customPanel = customizing ? `
        <div class="card home-cust">
          <div class="row sp" style="margin-bottom:10px">
            <b>${E(L('Tùy chỉnh trang Today', 'Customize Today'))}</b>
            <div class="row" style="gap:6px">
              <button type="button" class="btn s" data-act="resetcust">${E(L('Mặc định', 'Reset'))}</button>
              <button type="button" class="btn s p" data-act="togglecust">${E(L('Xong', 'Done'))}</button>
            </div>
          </div>
          <div class="row wrap" style="gap:14px;margin-bottom:12px;font-size:12.5px">
            <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-chg="hpref" data-k="showHero" ${p.showHero ? 'checked' : ''}> ${E(L('Lời chào & Vòng chỉ số', 'Hero & Rings'))}</label>
            <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-chg="hpref" data-k="showQuick" ${p.showQuick ? 'checked' : ''}> ${E(L('Thanh ghi nhanh', 'Quick add'))}</label>
            <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-chg="hpref" data-k="showCharts" ${p.showCharts ? 'checked' : ''}> ${E(L('Biểu đồ 7 ngày & Heatmap', 'Charts & Heatmap'))}</label>
          </div>
          <div class="sub" style="margin-bottom:6px">${E(L('Bật/tắt & sắp xếp các ô (kéo thả hoặc bấm ↑/↓):', 'Toggle & reorder widgets (drag or ↑/↓):'))}</div>
          <div class="home-cust-list">
            ${p.order.map((wid, i) => {
              const meta = WIDGET_META[wid] || { icon: '◻️', vi: wid, en: wid };
              const vis = !p.hidden.includes(wid);
              return `<div class="home-cust-row">
                <label class="row grow" style="gap:8px;cursor:pointer">
                  <input type="checkbox" data-chg="wtoggle" data-wid="${wid}" ${vis ? 'checked' : ''}>
                  <span>${meta.icon}</span>
                  <span><b>${E(L(meta.vi, meta.en))}</b></span>
                </label>
                <div class="row" style="gap:4px">
                  <button type="button" class="btn s icon-btn" data-act="wup" data-i="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="btn s icon-btn" data-act="wdown" data-i="${i}" ${i === p.order.length - 1 ? 'disabled' : ''}>↓</button>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>` : '';

      const heroHtml = p.showHero ? `
      <div class="card hero">
        <div class="row sp" style="align-items:flex-start;gap:10px">
          <div>
            <h2>${E(hi)} 👋</h2>
            <div class="sub">${safe === null ? E(T('home_set_budget')) : E(T('home_spend')) + ': <b class="acc num">' + U.vnd(safe) + '</b>'}</div>
          </div>
          <button type="button" class="btn s ${customizing ? 'p' : ''}" data-act="togglecust" title="${E(L('Tùy chỉnh Today', 'Customize Today'))}">✎ ${E(L('Tùy chỉnh', 'Customize'))}</button>
        </div>
        <div class="rings">
          ${ring((dy.steps || 0) / stepT, T('home_steps'), `${fmt(dy.steps)}<span class="sub"> / ${fmt(stepT)}</span>`)}
          ${ring((dy.water || 0) / waterT, T('home_water'), `${fmt(dy.water)}<span class="sub"> / ${fmt(waterT)}ml</span>`, `<button type="button" class="home-mini-pill" data-act="addwater">+250ml</button>`, 'ring-water')}
          ${ring(wk / goal, T('home_week'), `${wk}<span class="sub"> / ${goal}</span>`)}
        </div>
        ${chips ? `<div class="chips">${chips}</div>` : ''}
      </div>` : `<div class="row" style="justify-content:flex-end;margin-bottom:10px"><button type="button" class="btn s ${customizing ? 'p' : ''}" data-act="togglecust">✎ ${E(L('Tùy chỉnh', 'Customize'))}</button></div>`;

      const quickHtml = p.showQuick ? `
      <form data-form="quick" class="card row">
        <input name="q" class="grow" placeholder="${E(T('home_quick_ph'))}" autocomplete="off" required aria-label="${E(T('home_quick_ph'))}">
        <button class="btn p">${E(T('home_quick_btn'))}</button>
      </form>` : '';

      const chartsHtml = p.showCharts ? `
      <div class="grid g2">
        <div class="card" data-go="finance" tabindex="0" role="link">
          <div class="row sp"><h3 style="margin:0">${E(T('home_spend7'))}</h3><span class="sub num">${U.vnd(st.out)}</span></div>
          ${bars7(t)}
        </div>
        <div class="card"><h3 style="margin:0">${E(T('home_activity'))}</h3>${heat(t)}</div>
      </div>` : '';

      const widgets = p.order.filter(id => !p.hidden.includes(id)).map(id => renderWidget(id, ctx)).join('');

      const todayEvs = todayScheduleCount(t);
      const nextEv = todayEvs[0];
      const topGoal = (s.goals || []).find(g => !g.completed);
      const focusHtml = (nextEv || topGoal) ? `
      <div class="card" style="padding:12px 16px;margin-bottom:12px">
        <div class="row sp" style="gap:10px;flex-wrap:wrap">
          <div class="row" style="gap:10px;min-width:0;flex:1;flex-wrap:wrap">
            <span class="chip" style="margin:0">⚡ ${E(L('Tiêu điểm hôm nay', "Today's focus"))}</span>
            ${nextEv ? `<button type="button" class="btn s" data-go="schedule" style="max-width:100%;overflow:hidden;text-overflow:ellipsis">🗓️ ${E((nextEv.start ? nextEv.start + ' · ' : '') + (nextEv.title || nextEv.name || ''))}</button>` : ''}
            ${topGoal ? `<button type="button" class="btn s" data-go="goals" style="max-width:100%;overflow:hidden;text-overflow:ellipsis">🎯 ${E(topGoal.title)}</button>` : ''}
          </div>
          ${topGoal ? `<button type="button" class="btn s p" data-act="focusdone" data-id="${E(topGoal.id)}" title="${E(L('Đánh dấu hoàn thành mục tiêu', 'Mark goal done'))}">✓ ${E(L('Xong', 'Done'))}</button>` : ''}
        </div>
      </div>` : '';

      return `${banner}${customPanel}${heroHtml}${focusHtml}${quickHtml}${chartsHtml}
      <div class="grid g3 mini-cards home-wgrid" id="home-wgrid">
        ${widgets}
      </div>${quoteModal ? renderQuoteModal() : ''}`;
    },
    after() {
      const grid = document.getElementById('home-wgrid');
      if (!grid || !customizing) return;
      grid.querySelectorAll('.home-wcard').forEach(el => {
        el.ondragstart = e => {
          dragId = el.dataset.wid;
          el.classList.add('dragging');
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        };
        el.ondragend = () => {
          dragId = '';
          el.classList.remove('dragging');
          grid.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over'));
        };
        el.ondragover = e => { e.preventDefault(); if (dragId && dragId !== el.dataset.wid) el.classList.add('drag-over'); };
        el.ondragleave = () => el.classList.remove('drag-over');
        el.ondrop = e => {
          e.preventDefault();
          el.classList.remove('drag-over');
          const targetId = el.dataset.wid;
          if (!dragId || dragId === targetId) return;
          const ord = hp().order;
          const from = ord.indexOf(dragId), to = ord.indexOf(targetId);
          if (from === -1 || to === -1) return;
          const [moved] = ord.splice(from, 1);
          ord.splice(to, 0, moved);
          A.save(); A.render();
        };
      });
    },
    on: {
      quick: d => A.mods.finance.on.quick(d),
      hidebanner: () => { A.ui.hideSyncBanner = true; A.saveUI(); A.render(); return false; },
      togglecust: () => { customizing = !customizing; A.render(); return false; },
      resetcust: () => {
        S().homePrefs = { order: DEFAULT_ORDER.slice(), hidden: [], showHero: true, showCharts: true, showQuick: true };
        A.save(); A.render(); return false;
      },
      hpref: el => {
        hp()[el.dataset.k] = !!el.checked;
        A.save(); A.render(); return false;
      },
      wtoggle: el => {
        const wid = el.dataset.wid, p = hp();
        if (el.checked) p.hidden = p.hidden.filter(x => x !== wid);
        else if (!p.hidden.includes(wid)) p.hidden.push(wid);
        A.save(); A.render(); return false;
      },
      wup: el => {
        const i = Number(el.dataset.i), ord = hp().order;
        if (i > 0) { [ord[i - 1], ord[i]] = [ord[i], ord[i - 1]]; A.save(); A.render(); }
        return false;
      },
      wdown: el => {
        const i = Number(el.dataset.i), ord = hp().order;
        if (i < ord.length - 1) { [ord[i + 1], ord[i]] = [ord[i], ord[i + 1]]; A.save(); A.render(); }
        return false;
      },
      addwater: () => {
        if (A.addWaterWithUndo) A.addWaterWithUndo();
        return false;
      },
      focusdone: el => {
        const g = (S().goals || []).find(x => x.id === el.dataset.id);
        if (!g) return false;
        g.completed = true;
        A.celebrate();
        const en = A.lang() === 'en';
        A.toast(en ? 'Goal completed! 🎉' : 'Hoàn thành mục tiêu! 🎉', {
          label: en ? 'Undo' : 'Hoàn tác',
          run: () => { g.completed = false; A.save(); A.render(); }
        });
      },
      qmodal_open: (el, e) => {
        if (customizing) return false;
        if (e && e.target.closest('[data-act="qnext"]')) return false;
        quoteModal = true; A.render(); return false;
      },
      qmodal_close: () => { quoteModal = false; A.render(); return false; },
      qmodal_bg: (el, e) => { if (e && e.target === el) { quoteModal = false; A.render(); } return false; },
      qnext: (el, e) => {
        if (e) e.stopPropagation();
        const qp = qPrefs();
        qp.offset = (qp.offset || 0) + 1;
        A.save(); A.render(); return false;
      },
      qauto: () => {
        const qp = qPrefs();
        qp.offset = 0;
        A.save(); A.render(); return false;
      },
      qsource: el => {
        const qp = qPrefs();
        qp.source = el.value;
        qp.offset = 0;
        A.save(); A.render(); return false;
      },
      qadd: d => {
        const text = (d.text || '').trim();
        if (!text) return false;
        const src = (d.src || '').trim();
        S().customQuotes = Array.isArray(S().customQuotes) ? S().customQuotes : [];
        S().customQuotes.push({ id: 'q_' + U.uid(), text, src });
        A.toast(L('Đã thêm quote mới', 'Quote added'));
      },
      qdel: el => {
        const s = S();
        s.customQuotes = (s.customQuotes || []).filter(x => x.id !== el.dataset.id);
        A.toast(L('Đã xóa quote', 'Quote deleted'));
      }
    },
    updateWaterUI() {
      const el = document.getElementById('ring-water');
      if (!el) return A.render();
      const s = S(), t = U.today(), dy = A.gym.dailyOf(t);
      const waterT = Number(s.gym.waterTarget) || 2500;
      const r = 22, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, (dy.water || 0) / waterT));
      const circle = el.querySelector('circle.val');
      if (circle) circle.setAttribute('stroke-dashoffset', (c * (1 - p)).toFixed(1));
      const b = el.querySelector('b');
      if (b) b.innerHTML = `${Number(dy.water || 0).toLocaleString('vi-VN')}<span class="sub"> / ${Number(waterT).toLocaleString('vi-VN')}ml</span>`;
    }
  };
})(window.A);
