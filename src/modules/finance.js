(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const DEFAULT_CATS = ['Ăn uống', 'Đồ uống & Cafe', 'Di chuyển & Xăng', 'Dịch vụ số & Viễn thông', 'Sức khỏe & BHYT', 'Học tập', 'Gym & Thể thao', 'Quà tặng & Hoa', 'Trả bạn bè / Làm thế', 'Lương & Công việc', 'Gia đình hỗ trợ', 'Khác'];
  const PALETTE = ['#ea580c', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#db2777', '#0891b2', '#65a30d', '#dc2626', '#4f46e5', '#0d9488', '#64748b'];
  // Match whole phrase/word tokens (Unicode-aware) so "xem" != "xe", "mình" != "mì", "subject" != "sub"
  const KW = {
    'Ăn uống': ['ăn', 'cơm', 'xôi', 'bún', 'phở', 'bánh', 'mì', 'bữa', 'lẩu', 'nướng', 'food', 'lunch', 'dinner'],
    'Đồ uống & Cafe': ['cf', 'cafe', 'cà phê', 'nước', 'trà', 'matcha', 'sữa', 'coffee', 'tea', 'boba'],
    'Di chuyển & Xăng': ['xăng', 'grab', 'xe', 'gửi xe', 'gas', 'taxi', 'be', 'ship'],
    'Học tập': ['sách', 'học', 'khóa', 'toeic', 'ielts', 'spanish', 'book', 'course'],
    'Gym & Thể thao': ['gym', 'whey', 'protein', 'creatine', 'tập', 'sport'],
    'Lương & Công việc': ['lương', 'dạy', 'sub', 'salary', 'ta', 'thưởng'],
    'Gia đình hỗ trợ': ['mẹ cho', 'ba cho', 'bố cho', 'gia đình']
  };
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matchKW = (text, word) => {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escRe(word)}($|[^\\p{L}\\p{N}])`, 'iu');
    return re.test(text);
  };

  const allCats = () => {
    const s = S();
    const hidden = s.hiddenCats || [];
    const custom = s.customCats || [];
    const base = DEFAULT_CATS.filter(c => !hidden.includes(c));
    const list = [...base, ...custom.filter(c => !base.includes(c))];
    return list.length ? list : ['Khác'];
  };
  const guessCat = t => {
    const txt = String(t || '').trim();
    if (!txt) return allCats().includes('Khác') ? 'Khác' : allCats()[0];
    const cats = allCats();
    const found = Object.keys(KW).find(k => cats.includes(k) && KW[k].some(w => matchKW(txt, w)));
    return found || (cats.includes('Khác') ? 'Khác' : cats[0]);
  };

  // Supports: 35k, 1.5tr, 1,5m, 1.200.000, 1,200,000, 50000
  const parseAmt = raw => {
    let s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/đ|vnd|vnđ|\s+/g, '');
    if (!s) return 0;
    const unitMatch = /(k|tr|m)$/.exec(s);
    const u = unitMatch ? unitMatch[1] : '';
    if (u) s = s.slice(0, -u.length);
    if (!/^\d+(?:[.,]\d+)*$/.test(s)) return 0;
    if (u) {
      // With suffix (k/tr/m): treat single separator as decimal unless strictly 3-digit grouping with multiple seps
      const seps = (s.match(/[.,]/g) || []).length;
      if (seps > 1) s = s.replace(/[.,]/g, '');
      else s = s.replace(',', '.');
      const n = parseFloat(s);
      if (!isFinite(n) || n <= 0) return 0;
      return Math.round(u === 'k' ? n * 1e3 : n * 1e6);
    }
    // Without suffix: strip thousand separators like 1.200.000 or 1,200,000
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '');
    else s = s.replace(',', '.');
    const n = parseFloat(s);
    return isFinite(n) && n > 0 ? Math.round(n) : 0;
  };

  const fallbackWalletId = () => {
    const ws = S().wallets || [];
    return ws.length ? ws[0].id : 'bank';
  };
  const walletName = id => {
    const w = (S().wallets || []).find(x => x.id === id);
    return w ? w.name : T('fin_tx_deleted_wallet');
  };

  const momBadge = (cur, prev, invert) => {
    if (!prev) return '';
    const diff = Math.round((cur - prev) / prev * 100);
    if (!diff) return '';
    const good = invert ? diff < 0 : diff > 0;
    const sign = diff > 0 ? '+' : '';
    return `<span class="pct-pill num ${good ? 'ok' : 'bad'}" title="${E(T('fin_vs_prev'))}">${sign}${diff}%</span>`;
  };

  function exportCSV(ym, list) {
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [['Date', 'Type', 'Category', 'Wallet', 'Amount', 'Note'].join(',')];
    list.forEach(t => rows.push([t.date, t.type, t.category, walletName(t.walletId), t.type === 'in' ? t.amount : -t.amount, t.note].map(q).join(',')));
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ambedo-finance-${ym}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function sortTx(arr, mode) {
    const idxMap = new Map();
    arr.forEach((t, i) => idxMap.set(t, i));
    const tie = (a, b) => (b.createdAt || 0) - (a.createdAt || 0) || (idxMap.get(b) - idxMap.get(a));
    const list = arr.slice();
    switch (mode) {
      case 'date_asc': return list.sort((a, b) => a.date.localeCompare(b.date) || -tie(a, b));
      case 'amt_desc': return list.sort((a, b) => b.amount - a.amount || tie(a, b));
      case 'amt_asc': return list.sort((a, b) => a.amount - b.amount || tie(a, b));
      case 'name_asc': return list.sort((a, b) => (a.note || '').localeCompare(b.note || '', 'vi') || tie(a, b));
      case 'cat_asc': return list.sort((a, b) => (a.category || '').localeCompare(b.category || '', 'vi') || tie(a, b));
      default: return list.sort((a, b) => b.date.localeCompare(a.date) || tie(a, b));
    }
  }

  function balancesMap() {
    const s = S(), map = {};
    (s.wallets || []).forEach(w => { map[w.id] = Number(w.initialBalance) || 0; });
    (s.transactions || []).forEach(t => {
      if (t.walletId in map) map[t.walletId] += t.type === 'in' ? t.amount : -t.amount;
    });
    (s.transfers || []).forEach(t => {
      if (t.from in map) map[t.from] -= t.amount;
      if (t.to in map) map[t.to] += t.amount;
    });
    return map;
  }

  function walletBal(w) {
    const map = balancesMap();
    return map[w.id] || 0;
  }

  function monthStats(ym) {
    const tx = (S().transactions || []).filter(t => t.date.startsWith(ym));
    const out = tx.filter(t => t.type === 'out').reduce((a, t) => a + t.amount, 0);
    const inn = tx.filter(t => t.type === 'in').reduce((a, t) => a + t.amount, 0);
    const byCat = {}; tx.filter(t => t.type === 'out').forEach(t => byCat[t.category] = (byCat[t.category] || 0) + t.amount);
    return { tx, out, inn, byCat };
  }

  function donutSvg(entries, total) {
    if (!total || !entries.length) return '';
    const R = 56, C = 2 * Math.PI * R;
    let off = 0;
    const segs = entries.map(([cat, val], i) => {
      const frac = val / total;
      const len = Math.max(1.5, frac * C);
      const seg = `<circle cx="78" cy="78" r="${R}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="20" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 78 78)"/>`;
      off += frac * C;
      return seg;
    }).join('');
    return `<svg class="donut-svg" viewBox="0 0 156 156" role="img" aria-label="${E(T('fin_pct_title'))}">
      <circle cx="78" cy="78" r="${R}" fill="none" stroke="var(--line)" stroke-width="20"/>
      ${segs}
      <text x="78" y="74" text-anchor="middle" fill="var(--mute)" font-size="11" font-weight="700">${E(T('fin_out'))}</text>
      <text x="78" y="92" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="800">${E(U.vnd(total))}</text>
    </svg>`;
  }

  function trend6mHtml(ym) {
    const months = Array.from({ length: 6 }, (_, i) => U.monthShift(ym, i - 5));
    const stats = months.map(m => ({ m, ...monthStats(m) }));
    const maxV = Math.max(1, ...stats.flatMap(x => [x.inn, x.out]));
    if (!stats.some(x => x.inn || x.out)) return '';
    return `<div class="card">
      <h2>${E(T('fin_trend_6m'))}</h2>
      <div class="fin-trend">
        ${stats.map(x => {
          const ih = x.inn ? Math.max(3, Math.round(x.inn / maxV * 88)) : 0;
          const oh = x.out ? Math.max(3, Math.round(x.out / maxV * 88)) : 0;
          const lbl = `${Number(x.m.slice(5))}/${x.m.slice(2, 4)}`;
          return `<div class="fin-trend-col ${x.m === ym ? 'cur' : ''}" title="${E(U.monthLabel(x.m))}: +${U.vnd(x.inn)} / −${U.vnd(x.out)}">
            <div class="fin-trend-bars">
              <i class="in" style="height:${ih}px"></i>
              <i class="out" style="height:${oh}px"></i>
            </div>
            <span>${lbl}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="row" style="gap:14px;margin-top:8px;justify-content:flex-end;font-size:11.5px">
        <span class="row" style="gap:4px"><i class="fin-leg in"></i>${E(T('fin_in'))}</span>
        <span class="row" style="gap:4px"><i class="fin-leg out"></i>${E(T('fin_out'))}</span>
      </div>
    </div>`;
  }

  function daysElapsed(ym) {
    const t = U.today();
    if (t.startsWith(ym)) return Math.max(1, Number(t.slice(8)));
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }

  const editIco = () => A.svg('pen', 13);
  const delIco = () => A.svg('x', 13);

  A.fin = { walletBal, monthStats, balancesMap, parseAmt };

  let searchTimer = null;

  const mod = A.mods.finance = {
    id: 'finance', group: 'money', order: 10, icon: '💳', label: 'Chi tiêu & Ví', short: 'Chi tiêu',
    subKey: 'sub_finance', keys: 'tiền ví expense money finance',
    tab: 'log', sort: 'date_desc', filterType: '', filterCat: '', filterWallet: '', search: '', editId: '', showAdd: false,

    filteredTx(ym) {
      const st = monthStats(ym || S().month);
      const ql = (mod.search || '').trim().toLowerCase();
      const filtered = st.tx.filter(t =>
        (!mod.filterType || t.type === mod.filterType) &&
        (!mod.filterCat || t.category === mod.filterCat) &&
        (!mod.filterWallet || t.walletId === mod.filterWallet) &&
        (!ql || ((t.note || '') + ' ' + (t.category || '') + ' ' + walletName(t.walletId)).toLowerCase().includes(ql))
      );
      return sortTx(filtered, mod.sort);
    },

    renderRows(sorted, cats, wallets) {
      if (!sorted.length) {
        const hasAny = monthStats(S().month).tx.length > 0;
        return `<tr><td class="mute">${E(hasAny ? T('fin_no_match') : T('fin_no_tx'))}</td></tr>`;
      }
      const groupByDate = mod.sort === 'date_desc' || mod.sort === 'date_asc';
      let lastDate = '';
      const dayTotals = {};
      if (groupByDate) {
        sorted.forEach(t => {
          dayTotals[t.date] = dayTotals[t.date] || { in: 0, out: 0 };
          dayTotals[t.date][t.type === 'in' ? 'in' : 'out'] += t.amount;
        });
      }
      const out = [];
      sorted.forEach(t => {
        if (groupByDate && t.date !== lastDate) {
          lastDate = t.date;
          const dt = dayTotals[t.date];
          const dow = T('dow_full')[U.dow(t.date)] || '';
          const parts = [];
          if (dt.in) parts.push(`<span class="ok num">+${U.vnd(dt.in)}</span>`);
          if (dt.out) parts.push(`<span class="num">−${U.vnd(dt.out)}</span>`);
          out.push(`<tr class="fin-day-hdr"><td colspan="4"><div class="row sp"><span><b>${t.date.slice(8)}/${t.date.slice(5, 7)}</b> <span class="sub">${E(dow)}</span></span><span class="row" style="gap:8px;font-size:12px">${parts.join('')}</span></div></td></tr>`);
        }
        if (mod.editId === t.id) {
          out.push(`<tr><td colspan="4">
            <form data-form="savetx" class="row" style="gap:6px">
              <input type="hidden" name="id" value="${E(t.id)}">
              <select name="type" style="height:30px"><option value="out" ${t.type === 'out' ? 'selected' : ''}>${E(T('fin_out'))}</option><option value="in" ${t.type === 'in' ? 'selected' : ''}>${E(T('fin_in'))}</option></select>
              <input name="amount" type="text" inputmode="decimal" value="${t.amount}" required style="width:110px;height:30px" placeholder="${E(T('fin_amt_ph'))}">
              <input name="note" class="grow" value="${E(t.note)}" required style="height:30px">
              <select name="category" style="height:30px">${[...new Set([t.category, ...cats])].map(c => `<option ${c === t.category ? 'selected' : ''}>${E(c)}</option>`).join('')}</select>
              <select name="walletId" style="height:30px">${wallets.map(w => `<option value="${E(w.id)}" ${w.id === t.walletId ? 'selected' : ''}>${E(w.name)}</option>`).join('')}</select>
              <input name="date" type="date" value="${E(t.date)}" style="height:30px">
              <button class="btn s p">${E(T('save'))}</button>
              <button type="button" class="btn s" data-act="canceledit">${E(T('close'))}</button>
            </form>
          </td></tr>`);
        } else {
          out.push(`<tr>
            <td class="num mute" style="white-space:nowrap;width:54px">${t.date.slice(8)}/${t.date.slice(5, 7)}</td>
            <td><b>${E(t.note)}</b><div class="sub">${E(t.category)} · ${E(walletName(t.walletId))}</div></td>
            <td class="num ${t.type === 'in' ? 'ok' : ''}" style="text-align:right;white-space:nowrap;font-weight:700">${t.type === 'in' ? '+' : '−'}${U.vnd(t.amount)}</td>
            <td style="white-space:nowrap;text-align:right;width:72px">
              <button class="btn s icon-btn" data-act="edittx" data-id="${E(t.id)}" title="${E(T('edit'))}" aria-label="${E(T('edit'))}">${editIco()}</button>
              <button class="btn s icon-btn" data-act="deltx" data-id="${E(t.id)}" title="${E(T('del'))}" aria-label="${E(T('del'))}">${delIco()}</button>
            </td>
          </tr>`);
        }
      });
      return out.join('');
    },

    render() {
      const s = S(), ym = s.month, st = monthStats(ym), prevSt = monthStats(U.monthShift(ym, -1)), budget = s.monthlyBudgets[ym] || 0;
      const cats = allCats();
      const bMap = balancesMap();
      const total = s.wallets.reduce((a, w) => a + (bMap[w.id] || 0), 0);
      const pct = budget ? Math.min(100, st.out / budget * 100) : 0;
      const opts = s.wallets.map(w => `<option value="${E(w.id)}">${E(w.name)}</option>`).join('');
      const tabs = [['log', T('fin_log')], ['cat', T('fin_cat')], ['sub', T('fin_sub')], ['debt', T('fin_debt')], ['wallet', T('fin_wallet')]];
      const tb = `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.tab === t[0] ? 'on' : ''}" data-act="ftab" data-v="${t[0]}">${E(t[1])}</button>`).join('')}</div>`;
      const inCount = st.tx.filter(t => t.type === 'in').length;
      const outCount = st.tx.filter(t => t.type === 'out').length;
      let body = '';

      if (mod.tab === 'log') {
        const ql = (mod.search || '').trim();
        const sorted = mod.filteredTx(ym);
        const rows = mod.renderRows(sorted, cats, s.wallets);
        const activeFilter = mod.filterType || mod.filterCat || mod.filterWallet || ql;
        const filterParts = [];
        if (mod.filterCat) filterParts.push(T('fin_filter_cat', mod.filterCat));
        else if (mod.filterType === 'in') filterParts.push(T('fin_filter_in'));
        else if (mod.filterType === 'out') filterParts.push(T('fin_filter_out'));
        if (mod.filterWallet) filterParts.push(walletName(mod.filterWallet));
        if (ql) filterParts.push(`"${ql}"`);
        const sortOpts = [
          ['date_desc', T('fin_sort_date_desc')],
          ['date_asc', T('fin_sort_date_asc')],
          ['amt_desc', T('fin_sort_amt_desc')],
          ['amt_asc', T('fin_sort_amt_asc')],
          ['name_asc', T('fin_sort_name_asc')],
          ['cat_asc', T('fin_sort_cat_asc')]
        ];
        body = `<div class="card">
          <div class="row sp" style="margin-bottom:10px;gap:8px">
            <input type="search" id="fin-search-in" class="grow" data-chg="fsearch" value="${E(mod.search)}" placeholder="${E(T('fin_search_ph'))}" style="height:32px;min-width:150px">
            <select data-chg="fwallet" style="height:32px;font-size:12px" aria-label="${E(T('fin_wallet'))}">
              <option value="">${E(T('fin_all_wallets'))}</option>
              ${s.wallets.map(w => `<option value="${E(w.id)}" ${mod.filterWallet === w.id ? 'selected' : ''}>${E(w.name)}</option>`).join('')}
            </select>
            <div class="sort-bar">
              <span class="sub">${E(T('fin_sort'))}</span>
              <select data-chg="fsort" aria-label="${E(T('fin_sort'))}" style="height:32px">
                ${sortOpts.map(([v, l]) => `<option value="${v}" ${mod.sort === v ? 'selected' : ''}>${E(l)}</option>`).join('')}
              </select>
            </div>
            <button class="btn s" data-act="csv">${E(T('fin_csv'))}</button>
          </div>
          <div id="fin-filter-info">
            ${activeFilter ? `<div class="filter-banner">
              <span>${E(filterParts.join(' · '))} (${sorted.length}) · <span class="num">${U.vnd(sorted.reduce((a, t) => a + t.amount, 0))}</span></span>
              <button class="btn s" data-act="clearfilter">${E(T('fin_clear_filter'))}</button>
            </div>` : `<div class="sub num" style="margin-bottom:6px"><b>${E(T('fin_tx_count', sorted.length))}</b></div>`}
          </div>
          <div class="tbl-wrap"><table id="fin-log-tbl">${rows}</table></div>
        </div>`;
      } else if (mod.tab === 'cat') {
        const entries = Object.entries(st.byCat).sort((a, b) => b[1] - a[1]);
        const max = Math.max(1, ...entries.map(e => e[1]));
        const avgDay = Math.round(st.out / daysElapsed(ym));
        const saveRate = st.inn > 0 ? Math.round((st.inn - st.out) / st.inn * 100) : null;
        const top = entries[0];
        const topPct = top && st.out > 0 ? Math.round(top[1] / st.out * 100) : 0;
        const cb = s.catBudgets || {};
        const insights = `<div class="insight-strip">
          <div class="insight-box"><div class="sub">${E(T('fin_avg_day'))}</div><b class="num">${U.vnd(avgDay)}</b></div>
          <div class="insight-box"><div class="sub">${E(T('fin_top_cat'))}</div><b>${top ? `${E(top[0])} <span class="pct-pill num">${topPct}%</span>` : '—'}</b></div>
          <div class="insight-box"><div class="sub">${E(T('fin_save_rate'))}</div><b class="num ${saveRate === null ? '' : (saveRate >= 0 ? 'ok' : 'bad')}">${saveRate === null ? '—' : saveRate + '%'}</b></div>
        </div>`;
        const stacked = st.out > 0 ? `<div class="stacked-bar">${entries.map(([c, v], i) => {
          const p = (v / st.out * 100).toFixed(1);
          return `<i style="width:${p}%;background:${PALETTE[i % PALETTE.length]}" title="${E(c)}: ${p}%"></i>`;
        }).join('')}</div>` : '';
        const donut = entries.length ? `<div class="donut-wrap">
          ${donutSvg(entries, st.out)}
          <div class="donut-legend">${entries.map(([c, v], i) => {
            const p = st.out > 0 ? (v / st.out * 100).toFixed(1) : '0.0';
            return `<button type="button" class="donut-item" data-act="pickcat" data-cat="${E(c)}">
              <span class="donut-dot" style="background:${PALETTE[i % PALETTE.length]}"></span>
              <span class="name">${E(c)}</span>
              <span class="pct num">${p}%</span>
              <span class="sub num">${U.vnd(v)}</span>
            </button>`;
          }).join('')}</div>
        </div>` : '';
        const hasHiddenCats = (s.hiddenCats || []).length > 0;
        body = `${trend6mHtml(ym)}
        <div class="card">
          <h2>${E(T('fin_pct_title'))}</h2>
          ${entries.length ? insights + stacked + donut : ''}
          ${entries.map(([c, v], i) => {
            const share = st.out > 0 ? (v / st.out * 100).toFixed(1) : '0.0';
            const lim = Number(cb[c]) || 0;
            const barPct = lim ? Math.min(100, v / lim * 100) : (v / max * 100);
            const barColor = lim ? (v > lim ? 'var(--bad)' : (v / lim > 0.8 ? '#d97706' : PALETTE[i % PALETTE.length])) : PALETTE[i % PALETTE.length];
            return `<div style="margin-bottom:12px">
              <div class="row sp" style="margin-bottom:4px">
                <button type="button" class="fin-cat-btn" data-act="pickcat" data-cat="${E(c)}"><b>${E(c)}</b> <span class="pct-pill num">${share}%</span></button>
                <span class="row" style="gap:6px">
                  <button class="btn s" style="height:24px;padding:0 8px;font-size:11px" data-act="setcatbudget" data-cat="${E(c)}">${lim ? E(U.vnd(v) + ' / ' + U.vnd(lim)) : E('+ ' + T('fin_cat_budget'))}</button>
                  <span class="num" style="font-weight:700">${U.vnd(v)}</span>
                </span>
              </div>
              <div class="bar"><i style="width:${barPct}%;background:${barColor}"></i></div>
            </div>`;
          }).join('') || `<span class="mute">${E(T('fin_no_cat'))}</span>`}
        </div>
        <div class="card">
          <div class="row sp" style="margin-bottom:10px">
            <h2 style="margin:0">${E(T('fin_cat_manage'))}</h2>
            ${hasHiddenCats ? `<button class="btn s" data-act="restorecats">${E(T('fin_restore_cats'))}</button>` : ''}
          </div>
          <form data-form="addcat" class="row" style="margin-bottom:10px">
            <input name="name" class="grow" placeholder="${E(T('fin_new_cat_ph'))}" required>
            <button class="btn p">${E(T('add'))}</button>
          </form>
          <div class="tabs">
            ${cats.map(c => `<span class="type-chip">
              <button type="button" class="pick" data-act="pickcat" data-cat="${E(c)}">${E(c)}</button>
              <button type="button" class="del" data-act="delcat" data-cat="${E(c)}" title="${E(T('del'))}" aria-label="${E(T('del'))} ${E(c)}">✕</button>
            </span>`).join('')}
          </div>
        </div>`;
      } else if (mod.tab === 'sub') {
      const unloggedSubs = s.subscriptions.filter(x => x.lastLoggedMonth !== ym);
        body = `<div class="card"><div class="tbl-wrap"><table>${s.subscriptions.map(x => {
          const logged = x.lastLoggedMonth === ym;
          return `<tr>
            <td><b>${E(x.name)}</b><div class="sub">${E(T('fin_sub_day', x.dayOfMonth))} · ${E(x.category || 'Dịch vụ số & Viễn thông')} · ${E(walletName(x.walletId || fallbackWalletId()))}</div></td>
            <td class="num" style="text-align:right;font-weight:700;white-space:nowrap">${U.vnd(x.amount)}</td>
            <td style="text-align:right;white-space:nowrap">
              <button class="btn s ${logged ? 'on' : ''}" data-act="logsub" data-id="${E(x.id)}">${E(logged ? T('fin_sub_logged') : T('fin_sub_log_btn'))}</button>
              <button class="btn s icon-btn" data-act="delsub" data-id="${E(x.id)}" aria-label="${E(T('del'))}">${delIco()}</button>
            </td>
          </tr>`;
        }).join('') || `<tr><td class="mute">${E(T('fin_no_sub'))}</td></tr>`}</table></div>
        <div class="row sp" style="margin:10px 0;gap:8px;flex-wrap:wrap">
          <div class="sub">${E(T('fin_sub_total'))}: <b class="num">${U.vnd(s.subscriptions.reduce((a, x) => a + x.amount, 0))}</b></div>
          ${unloggedSubs.length ? `<button type="button" class="btn s p" data-act="logallsubs">${E(A.lang() === 'en' ? `Log all unlogged (${unloggedSubs.length})` : `Ghi tất cả chưa ghi (${unloggedSubs.length})`)}</button>` : ''}
        </div>
        <form data-form="addsub" class="row">
          <input name="name" class="grow" placeholder="${E(T('name'))}" required>
          <input name="amount" type="text" inputmode="decimal" placeholder="${E(T('fin_amt_ph'))}" required style="width:130px">
          <input name="day" type="number" min="1" max="31" placeholder="${E(T('fin_day_ph'))}" required style="width:70px">
          <select name="category">${cats.map(c => `<option ${c === 'Dịch vụ số & Viễn thông' ? 'selected' : ''}>${E(c)}</option>`).join('')}</select>
          <select name="walletId">${opts}</select>
          <button class="btn p">${E(T('add'))}</button>
        </form></div>`;
      } else if (mod.tab === 'debt') {
        const oweTotal = s.debts.filter(d => d.dir === 'owe').reduce((a, d) => a + d.amount, 0);
        const lendTotal = s.debts.filter(d => d.dir === 'lend').reduce((a, d) => a + d.amount, 0);
        const netDebt = lendTotal - oweTotal;
        const summary = `<div class="insight-strip">
          <div class="insight-box"><div class="sub">${E(T('fin_debt_owe_total'))}</div><b class="num bad">${U.vnd(oweTotal)}</b></div>
          <div class="insight-box"><div class="sub">${E(T('fin_debt_lend_total'))}</div><b class="num ok">${U.vnd(lendTotal)}</b></div>
          <div class="insight-box"><div class="sub">${E(T('fin_debt_net'))}</div><b class="num ${netDebt >= 0 ? 'ok' : 'bad'}">${netDebt >= 0 ? '+' : '−'}${U.vnd(Math.abs(netDebt))}</b></div>
        </div>`;
        body = `<div class="card">
          ${s.debts.length ? summary : ''}
          <div class="tbl-wrap"><table>${s.debts.map(d =>
            `<tr><td><b>${E(d.who)}</b><div class="sub">${E(d.dir === 'owe' ? T('fin_owe') : T('fin_lend'))}${d.due ? ' · ' + E(d.due) : ''}${d.note ? ' · ' + E(d.note) : ''}</div></td>
            <td class="num ${d.dir === 'owe' ? 'bad' : 'ok'}" style="text-align:right;font-weight:700;white-space:nowrap">${U.vnd(d.amount)}</td>
            <td style="width:72px;text-align:right"><button class="btn s" data-act="deldebt" data-id="${E(d.id)}">${E(T('done'))}</button></td></tr>`
          ).join('') || `<tr><td class="mute">${E(T('fin_no_debt'))}</td></tr>`}</table></div>
          <form data-form="adddebt" class="row" style="margin-top:10px">
            <input name="who" placeholder="${E(T('fin_who_ph'))}" required>
            <input name="amount" type="text" inputmode="decimal" placeholder="${E(T('fin_amt_ph'))}" required style="width:130px">
            <select name="dir"><option value="owe">${E(T('fin_owe'))}</option><option value="lend">${E(T('fin_lend'))}</option></select>
            <input name="due" type="date" title="${E(T('fin_debt_due_ph'))}">
            <input name="note" class="grow" placeholder="${E(T('note'))}">
            <button class="btn p">${E(T('add'))}</button>
          </form>
        </div>`;
      } else {
        const recentTransfers = (s.transfers || []).slice().reverse().slice(0, 20);
        body = `<div class="card">${s.wallets.map(w => `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)">
          <input value="${E(w.name)}" data-chg="walletname" data-id="${E(w.id)}" style="height:30px;font-weight:700;max-width:170px">
          <span class="row" style="gap:6px">
            <span class="num" style="font-weight:700">${U.vnd(bMap[w.id] || 0)}</span>
            ${s.wallets.length > 1 ? `<button class="btn s icon-btn danger" data-act="delwallet" data-id="${E(w.id)}" title="${E(T('del'))}" aria-label="${E(T('del'))}">${delIco()}</button>` : ''}
          </span>
        </div>`).join('')}
        <h3 style="margin-top:14px">${E(T('fin_wallet_add'))}</h3>
        <form data-form="addwallet" class="row"><input name="name" class="grow" placeholder="${E(T('fin_wallet_name_ph'))}" required><input name="bal" type="text" inputmode="decimal" placeholder="${E(T('fin_init_bal'))}" style="width:140px"><button class="btn p">${E(T('add'))}</button></form>
        <h3 style="margin-top:14px">${E(T('fin_transfer'))}</h3>
        <form data-form="transfer" class="row"><select name="from">${opts}</select><span>→</span><select name="to">${opts}</select><input name="amount" type="text" inputmode="decimal" placeholder="${E(T('fin_amt_ph'))}" required style="width:135px"><button class="btn p">${E(T('fin_transfer_btn'))}</button></form>
        <h3 style="margin-top:14px">${E(T('fin_transfer_hist'))}</h3>
        <div class="tbl-wrap"><table>${recentTransfers.map(tr =>
          `<tr>
            <td class="num mute" style="white-space:nowrap;width:64px">${E((tr.date || '').slice(8))}/${E((tr.date || '').slice(5, 7))}</td>
            <td>${E(walletName(tr.from))} → ${E(walletName(tr.to))}</td>
            <td class="num" style="text-align:right;font-weight:700;white-space:nowrap">${U.vnd(tr.amount)}</td>
            <td style="width:36px;text-align:right"><button class="btn s icon-btn" data-act="deltransfer" data-id="${E(tr.id)}" title="${E(T('del'))}" aria-label="${E(T('del'))}">${delIco()}</button></td>
          </tr>`
        ).join('') || `<tr><td class="mute">${E(T('fin_transfer_none'))}</td></tr>`}</table></div>
        <h3 style="margin-top:14px">${E(T('fin_init_bal'))}</h3>
        ${s.wallets.map(w => `<div class="row sp" style="margin-bottom:6px"><span>${E(w.name)}</span><input type="number" value="${w.initialBalance}" data-chg="initbal" data-id="${E(w.id)}" style="width:150px"></div>`).join('')}</div>`;
      }

      const addForm = mod.showAdd ? `<form data-form="add" class="card row" id="fin-add-form">
        <select name="type"><option value="out">${E(T('fin_out'))}</option><option value="in">${E(T('fin_in'))}</option></select>
        <input name="amount" type="text" inputmode="decimal" placeholder="${E(T('fin_amt_ph'))}" required style="width:140px">
        <input name="note" id="fin-add-note" class="grow" placeholder="${E(T('note'))}">
        <select name="category" id="fin-add-cat">${cats.map(c => `<option>${E(c)}</option>`).join('')}</select>
        <select name="walletId">${opts}</select>
        <input name="date" type="date" value="${U.today()}">
        <button class="btn p">${E(T('add'))}</button>
        <button type="button" class="btn s" data-act="toggleadd">${E(T('close'))}</button>
      </form>` : '';

      const isCurMonth = ym === U.today().slice(0, 7);
      const dim = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0).getDate();
      const dom = isCurMonth ? Math.max(1, Number(U.today().slice(8))) : dim;
      const daysLeft = Math.max(1, dim - dom + 1);
      const net = st.inn - st.out;
      const savRate = st.inn > 0 ? Math.round((net / st.inn) * 100) : null;
      const safeDay = (budget && isCurMonth) ? Math.max(0, Math.floor((budget - st.out) / daysLeft)) : null;
      const projOut = isCurMonth && st.out > 0 ? Math.round((st.out / dom) * dim) : null;
      const isEn = A.lang() === 'en';
      const insightBar = `<div class="card insight-strip ${A.ui && A.ui.finHide ? 'fin-hide-nums' : ''}" style="margin-bottom:12px">
        <div class="insight-box">
          <div class="sub">${E(isEn ? 'Net cashflow' : 'Dòng tiền ròng')}</div>
          <b class="num ${net >= 0 ? 'ok' : 'bad'}">${net >= 0 ? '+' : '−'}${U.vnd(Math.abs(net))}</b>
        </div>
        <div class="insight-box">
          <div class="sub">${E(isEn ? 'Savings rate' : 'Tỷ lệ tiết kiệm')}</div>
          <b class="num ${savRate === null ? '' : (savRate >= 20 ? 'ok' : (savRate < 0 ? 'bad' : ''))}">${savRate === null ? '—' : `${savRate}%`}</b>
        </div>
        <div class="insight-box">
          <div class="sub">${E(isEn ? 'Safe / day' : 'Chi an toàn / ngày')}</div>
          <b class="num">${safeDay === null ? '—' : U.vnd(safeDay)}</b>
        </div>
        <div class="insight-box">
          <div class="sub">${E(isEn ? 'Projected spend' : 'Dự báo cuối tháng')}</div>
          <b class="num ${projOut && budget && projOut > budget ? 'bad' : ''}">${projOut === null ? '—' : U.vnd(projOut)}</b>
        </div>
      </div>`;
      return `<div class="row sp" style="margin-bottom:12px">
        <div class="row"><button class="btn s" data-act="mprev" aria-label="Previous month">‹</button><b>${E(U.monthLabel(ym))}</b><button class="btn s" data-act="mnext" aria-label="Next month">›</button></div>
        <span class="sub">${E(T('fin_total_assets'))}: <b class="num">${U.vnd(total)}</b></span>
      </div>
      <div class="grid g3 ${A.ui && A.ui.finHide ? 'fin-hide-nums' : ''}">
        <div class="card stat-click ${mod.tab === 'log' && mod.filterType === 'in' && !mod.filterCat ? 'active-in' : ''}" data-act="filtertype" data-type="in" role="button" tabindex="0">
          <div class="row sp"><span class="sub">${E(T('fin_in'))}</span><span class="row" style="gap:4px">${momBadge(st.inn, prevSt.inn, false)}<span class="pct-pill num">${inCount}</span></span></div>
          <div class="big num ok">${U.vnd(st.inn)}</div>
          <div class="stat-hint">${E(T('fin_tap_hint'))} →</div>
        </div>
        <div class="card stat-click ${mod.tab === 'log' && mod.filterType === 'out' && !mod.filterCat ? 'active' : ''}" data-act="filtertype" data-type="out" role="button" tabindex="0">
          <div class="row sp"><span class="sub">${E(T('fin_out'))}</span><span class="row" style="gap:4px">${momBadge(st.out, prevSt.out, true)}<span class="pct-pill num">${outCount}</span></span></div>
          <div class="big num">${U.vnd(st.out)}</div>
          <div class="stat-hint">${E(T('fin_tap_hint'))} →</div>
        </div>
        <div class="card"><div class="row sp"><span class="sub">${E(T('fin_budget'))}</span><span class="row" style="gap:4px"><button type="button" class="btn s icon-btn ${A.ui && A.ui.finHide ? 'on' : ''}" data-act="toggleprivacy" title="${E(isEn ? 'Hide / show amounts' : 'Ẩn / hiện số tiền')}" aria-label="${E(isEn ? 'Hide / show amounts' : 'Ẩn / hiện số tiền')}">${A.ui && A.ui.finHide ? '🙈' : '👁'}</button><button class="btn s" data-act="setbudget">${E(T('edit'))}</button></span></div><div class="big num ${budget ? (pct >= 100 ? 'bad' : (pct >= 75 ? '' : 'ok')) : ''}">${budget ? U.vnd(Math.max(0, budget - st.out)) : '—'}</div>${budget ? `<div class="bar"><i style="width:${pct}%;${pct >= 100 ? 'background:var(--bad)' : (pct >= 75 ? 'background:#d97706' : 'background:var(--ok)')}"></i></div><div class="sub" style="margin-top:4px">${E(T('fin_left_of', U.vnd(budget)))}</div>` : `<div class="sub">${E(T('fin_not_set'))}</div>`}</div>
      </div>
      ${insightBar}
      <form data-form="quick" class="card row">
        <input name="q" class="grow" placeholder="${E(T('fin_quick_ph'))}" autocomplete="off" required>
        <button class="btn p">${E(T('home_quick_btn'))}</button>
        <button type="button" class="btn s" data-act="toggleadd">${E(mod.showAdd ? T('close') : T('fin_add_toggle'))}</button>
      </form>
      ${addForm}
      ${tb}${body}`;
    },

    after() {
      // Realtime search without losing input focus or resetting scroll
      const sIn = document.getElementById('fin-search-in');
      if (sIn) {
        sIn.addEventListener('input', () => {
          clearTimeout(searchTimer);
          searchTimer = setTimeout(() => {
            mod.search = sIn.value;
            const tbl = document.getElementById('fin-log-tbl');
            const info = document.getElementById('fin-filter-info');
            if (!tbl) return;
            const sorted = mod.filteredTx(S().month);
            tbl.innerHTML = mod.renderRows(sorted, allCats(), S().wallets);
            if (info) {
              const ql = (mod.search || '').trim();
              const active = mod.filterType || mod.filterCat || mod.filterWallet || ql;
              const parts = [];
              if (mod.filterCat) parts.push(T('fin_filter_cat', mod.filterCat));
              else if (mod.filterType === 'in') parts.push(T('fin_filter_in'));
              else if (mod.filterType === 'out') parts.push(T('fin_filter_out'));
              if (mod.filterWallet) parts.push(walletName(mod.filterWallet));
              if (ql) parts.push(`"${ql}"`);
              info.innerHTML = active
                ? `<div class="filter-banner"><span>${E(parts.join(' · '))} (${sorted.length}) · <span class="num">${U.vnd(sorted.reduce((a, t) => a + t.amount, 0))}</span></span><button class="btn s" data-act="clearfilter">${E(T('fin_clear_filter'))}</button></div>`
                : `<div class="sub num" style="margin-bottom:6px"><b>${E(T('fin_tx_count', sorted.length))}</b></div>`;
            }
          }, 120);
        });
      }
      // Auto-guess category in the detailed add form until user changes it manually
      const noteIn = document.getElementById('fin-add-note');
      const catSel = document.getElementById('fin-add-cat');
      if (noteIn && catSel) {
        let manual = false;
        catSel.addEventListener('change', () => { manual = true; });
        noteIn.addEventListener('input', () => {
          if (manual) return;
          const g = guessCat(noteIn.value);
          if (g && Array.from(catSel.options).some(o => o.value === g)) catSel.value = g;
        });
      }
    },

    on: {
      toggleprivacy: () => {
        A.ui.finHide = !A.ui.finHide;
        A.saveUI();
        A.toast(A.ui.finHide ? (A.lang() === 'en' ? 'Amounts hidden' : 'Đã ẩn số tiền') : (A.lang() === 'en' ? 'Amounts visible' : 'Đã hiện số tiền'));
        A.render();
        return false;
      },
      toggleadd: () => { mod.showAdd = !mod.showAdd; },
      ftab: el => { mod.tab = el.dataset.v; mod.editId = ''; },
      fsort: el => { mod.sort = el.value; },
      fsearch: el => { mod.search = el.value; },
      fwallet: el => { mod.filterWallet = el.value; },
      filtertype: el => {
        const tp = el.dataset.type;
        if (mod.tab === 'log' && mod.filterType === tp && !mod.filterCat) { mod.filterType = ''; }
        else { mod.filterType = tp; mod.filterCat = ''; mod.tab = 'log'; }
      },
      pickcat: el => {
        mod.filterCat = el.dataset.cat;
        mod.filterType = 'out';
        mod.tab = 'log';
      },
      clearfilter: () => { mod.filterType = ''; mod.filterCat = ''; mod.filterWallet = ''; mod.search = ''; },
      csv: () => {
        const ym = S().month;
        exportCSV(ym, mod.filteredTx(ym));
        return false;
      },
      edittx: el => { mod.editId = el.dataset.id; },
      canceledit: () => { mod.editId = ''; },
      savetx: d => {
        const tx = S().transactions.find(t => t.id === d.id);
        if (!tx) return false;
        const amt = parseAmt(d.amount);
        if (!amt) { A.toast(T('fin_no_amt')); return false; }
        tx.type = d.type; tx.amount = amt;
        tx.note = (d.note || '').trim() || d.category; tx.category = d.category;
        tx.walletId = d.walletId; tx.date = d.date;
        mod.editId = '';
        A.toast(T('saved'));
      },
      setcatbudget: el => {
        const cat = el.dataset.cat;
        const v = prompt(T('fin_cat_budget_prompt', cat), (S().catBudgets && S().catBudgets[cat]) || 0);
        if (v === null) return false;
        S().catBudgets = S().catBudgets || {};
        const n = v.trim() === '0' ? 0 : parseAmt(v);
        if (n > 0) S().catBudgets[cat] = n; else delete S().catBudgets[cat];
      },
      addcat: d => {
        const name = (d.name || '').trim();
        if (!name) return false;
        const s = S();
        s.hiddenCats = (s.hiddenCats || []).filter(c => c !== name);
        if (!DEFAULT_CATS.includes(name) && !(s.customCats || []).includes(name)) {
          s.customCats = s.customCats || [];
          s.customCats.push(name);
        }
      },
      delcat: el => {
        const c = el.dataset.cat;
        if (!confirm(T('fin_del_cat_confirm', c))) return false;
        const s = S();
        s.customCats = (s.customCats || []).filter(x => x !== c);
        if (s.catBudgets && s.catBudgets[c] !== undefined) delete s.catBudgets[c];
        if (DEFAULT_CATS.includes(c)) {
          s.hiddenCats = s.hiddenCats || [];
          if (!s.hiddenCats.includes(c)) s.hiddenCats.push(c);
        }
      },
      restorecats: () => { S().hiddenCats = []; },
      addwallet: d => {
        const name = (d.name || '').trim();
        if (!name) return false;
        const bal = d.bal ? parseAmt(d.bal) : 0;
        S().wallets.push({ id: 'w_' + U.uid(), name, initialBalance: bal });
      },
      walletname: el => {
        const w = S().wallets.find(x => x.id === el.dataset.id);
        if (w && el.value.trim()) w.name = el.value.trim();
        return 'save';
      },
      delwallet: el => {
        const s = S();
        if (s.wallets.length <= 1) { A.toast(T('fin_wallet_keep_one')); return false; }
        const w = s.wallets.find(x => x.id === el.dataset.id);
        if (!w) return false;
        const txCnt = s.transactions.filter(t => t.walletId === w.id).length;
        const trCnt = s.transfers.filter(t => t.from === w.id || t.to === w.id).length;
        const subCnt = s.subscriptions.filter(x => x.walletId === w.id).length;
        const refCnt = txCnt + trCnt + subCnt;
        const target = s.wallets.find(x => x.id !== w.id);
        if (refCnt > 0) {
          if (!confirm(T('fin_wallet_has_tx', w.name, refCnt, target.name))) return false;
          s.transactions.forEach(t => { if (t.walletId === w.id) t.walletId = target.id; });
          s.transfers.forEach(t => {
            if (t.from === w.id) t.from = target.id;
            if (t.to === w.id) t.to = target.id;
          });
          // Drop self-transfers created after migration
          s.transfers = s.transfers.filter(t => t.from !== t.to);
          s.subscriptions.forEach(x => { if (x.walletId === w.id) x.walletId = target.id; });
          s.wallets = s.wallets.filter(x => x.id !== w.id);
          if (mod.filterWallet === w.id) mod.filterWallet = '';
          A.toast(T('fin_wallet_moved', target.name));
        } else {
          if (!confirm(T('fin_wallet_del_confirm', w.name))) return false;
          s.wallets = s.wallets.filter(x => x.id !== w.id);
          if (mod.filterWallet === w.id) mod.filterWallet = '';
        }
      },
      deltransfer: el => {
        const s = S();
        const idx = s.transfers.findIndex(t => t.id === el.dataset.id);
        if (idx < 0) return false;
        const removed = s.transfers.splice(idx, 1)[0];
        A.toast(T('fin_transfer_deleted'), {
          label: T('fin_undo'),
          run: () => { s.transfers.splice(idx, 0, removed); A.save(); A.render(); }
        });
      },
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      setbudget: () => {
        const v = prompt(T('fin_budget_prompt'), S().monthlyBudgets[S().month] || 3000000);
        if (v === null) return false;
        S().monthlyBudgets[S().month] = v.trim() === '0' ? 0 : Math.max(0, parseAmt(v));
      },
      deltx: el => {
        const idx = S().transactions.findIndex(t => t.id === el.dataset.id);
        if (idx < 0) return false;
        const removed = S().transactions.splice(idx, 1)[0];
        A.toast(T('fin_deleted'), {
          label: T('fin_undo'),
          run: () => { S().transactions.splice(idx, 0, removed); A.save(); A.render(); }
        });
      },
      logsub: el => {
        const s = S(), ym = s.month;
        const x = s.subscriptions.find(item => item.id === el.dataset.id);
        if (!x) return false;
        const day = U.pad(Math.min(28, Math.max(1, Number(x.dayOfMonth) || 1)));
        const wid = s.wallets.some(w => w.id === x.walletId) ? x.walletId : fallbackWalletId();
        s.transactions.push({
          id: U.uid(), date: `${ym}-${day}`, type: 'out', amount: x.amount,
          note: x.name, category: x.category || 'Dịch vụ số & Viễn thông', walletId: wid, createdAt: Date.now()
        });
        x.lastLoggedMonth = ym;
        A.toast(T('fin_sub_logged_toast', x.name));
      },
      logallsubs: () => {
        const s = S(), ym = s.month;
        const list = s.subscriptions.filter(x => x.lastLoggedMonth !== ym);
        if (!list.length) return false;
        list.forEach(x => {
          const day = U.pad(Math.min(28, Math.max(1, Number(x.dayOfMonth) || 1)));
          const wid = s.wallets.some(w => w.id === x.walletId) ? x.walletId : fallbackWalletId();
          s.transactions.push({
            id: U.uid(), date: `${ym}-${day}`, type: 'out', amount: x.amount,
            note: x.name, category: x.category || 'Dịch vụ số & Viễn thông', walletId: wid, createdAt: Date.now()
          });
          x.lastLoggedMonth = ym;
        });
        A.toast(A.lang() === 'en' ? `Logged ${list.length} subscriptions` : `Đã ghi nhận ${list.length} khoản định kỳ`);
      },
      delsub: el => { S().subscriptions = S().subscriptions.filter(t => t.id !== el.dataset.id); },
      deldebt: el => {
        const s = S();
        const idx = s.debts.findIndex(t => t.id === el.dataset.id);
        if (idx < 0) return false;
        const d = s.debts[idx];
        const addTx = confirm(T('fin_debt_settle_tx'));
        const removed = s.debts.splice(idx, 1)[0];
        let createdTxId = null;
        if (addTx) {
          createdTxId = U.uid();
          s.transactions.push({
            id: createdTxId, date: U.today(),
            type: d.dir === 'owe' ? 'out' : 'in',
            amount: d.amount,
            note: (d.dir === 'owe' ? T('fin_owe') : T('fin_lend')) + ': ' + d.who,
            category: 'Trả bạn bè / Làm thế',
            walletId: fallbackWalletId(),
            createdAt: Date.now()
          });
        }
        A.toast(T('fin_debt_done_toast'), {
          label: T('fin_undo'),
          run: () => {
            s.debts.splice(idx, 0, removed);
            if (createdTxId) s.transactions = s.transactions.filter(t => t.id !== createdTxId);
            A.save(); A.render();
          }
        });
      },
      initbal: el => { const w = S().wallets.find(w => w.id === el.dataset.id); if (w) w.initialBalance = Number(el.value) || 0; },
      quick: d => {
        const toks = d.q.trim().split(/\s+/); let type = 'out';
        if (toks[0].startsWith('+')) { type = 'in'; toks[0] = toks[0].slice(1); if (!toks[0]) toks.shift(); }
        const ai = toks.findIndex(t => parseAmt(t) > 0);
        if (ai < 0) { A.toast(T('fin_no_amt')); return false; }
        const amount = parseAmt(toks.splice(ai, 1)[0]);
        const s = S();
        let wid = fallbackWalletId();
        const wi = toks.findIndex(t => s.wallets.some(w => w.id === t.toLowerCase() || w.name.toLowerCase() === t.toLowerCase()) || t.toLowerCase() === 'tm');
        if (wi >= 0) {
          const tok = toks.splice(wi, 1)[0].toLowerCase();
          if (tok === 'tm') {
            const cashW = s.wallets.find(w => w.id === 'cash');
            wid = cashW ? cashW.id : fallbackWalletId();
          } else {
            const foundW = s.wallets.find(w => w.id === tok || w.name.toLowerCase() === tok);
            wid = foundW ? foundW.id : fallbackWalletId();
          }
        }
        const note = toks.join(' ') || (type === 'in' ? T('fin_in') : T('fin_out'));
        s.transactions.push({ id: U.uid(), date: U.today(), type, amount, note, category: guessCat(note), walletId: wid, createdAt: Date.now() });
        s.month = U.today().slice(0, 7);
        A.toast(T('fin_recorded', U.vnd(amount)));
      },
      add: d => {
        const amt = parseAmt(d.amount);
        if (!amt) { A.toast(T('fin_no_amt')); return false; }
        S().transactions.push({ id: U.uid(), date: d.date, type: d.type, amount: amt, note: (d.note || '').trim() || d.category, category: d.category, walletId: d.walletId || fallbackWalletId(), createdAt: Date.now() });
        mod.showAdd = false;
        A.toast(T('fin_recorded', U.vnd(amt)));
      },
      transfer: d => {
        if (d.from === d.to) { A.toast(T('fin_diff_wallet')); return false; }
        const amt = parseAmt(d.amount);
        if (!amt) { A.toast(T('fin_transfer_bad_amt')); return false; }
        S().transfers.push({ id: U.uid(), date: U.today(), from: d.from, to: d.to, amount: amt });
      },
      addsub: d => {
        const amt = parseAmt(d.amount);
        if (!amt) { A.toast(T('fin_no_amt')); return false; }
        S().subscriptions.push({
          id: U.uid(), name: d.name.trim(), amount: amt,
          dayOfMonth: Math.min(31, Math.max(1, Number(d.day) || 1)),
          category: d.category || 'Dịch vụ số & Viễn thông',
          walletId: d.walletId || fallbackWalletId()
        });
      },
      adddebt: d => {
        const amt = parseAmt(d.amount);
        if (!amt) { A.toast(T('fin_no_amt')); return false; }
        S().debts.push({ id: U.uid(), who: d.who.trim(), amount: amt, dir: d.dir, note: (d.note || '').trim(), due: d.due || '' });
      }
    }
  };
})(window.A);
