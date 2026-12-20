(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const DEFAULT_CATS = ['Ăn uống', 'Đồ uống & Cafe', 'Di chuyển & Xăng', 'Dịch vụ số & Viễn thông', 'Sức khỏe & BHYT', 'Học tập', 'Gym & Thể thao', 'Quà tặng & Hoa', 'Trả bạn bè / Làm thế', 'Lương & Công việc', 'Gia đình hỗ trợ', 'Khác'];
  const PALETTE = ['#ea580c', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#db2777', '#0891b2', '#65a30d', '#dc2626', '#4f46e5', '#0d9488', '#64748b'];
  const KW = { 'Ăn uống': /ăn|cơm|xôi|bún|phở|bánh|mì|food|lunch|dinner/i, 'Đồ uống & Cafe': /cf|cafe|cà phê|nước|trà|matcha|sữa|coffee|tea/i, 'Di chuyển & Xăng': /xăng|grab|xe|gửi xe|gas|taxi/i, 'Học tập': /sách|học|khóa|toeic|ielts|spanish|book/i, 'Gym & Thể thao': /gym|whey|protein|creatine|tập/i, 'Lương & Công việc': /lương|dạy|sub|salary/i, 'Gia đình hỗ trợ': /mẹ cho|ba cho|bố cho/i };
  const allCats = () => {
    const s = S();
    const hidden = s.hiddenCats || [];
    const custom = s.customCats || [];
    const base = DEFAULT_CATS.filter(c => !hidden.includes(c));
    const list = [...base, ...custom.filter(c => !base.includes(c))];
    return list.length ? list : ['Khác'];
  };
  const guessCat = t => {
    const cats = allCats();
    const found = Object.keys(KW).find(k => KW[k].test(t) && cats.includes(k));
    return found || (cats.includes('Khác') ? 'Khác' : cats[0]);
  };
  const parseAmt = s => { const m = /^(\d+(?:[.,]\d+)?)(k|tr|m)?$/i.exec(s); if (!m) return 0; let n = parseFloat(m[1].replace(',', '.')); const u = (m[2] || '').toLowerCase(); return Math.round(u === 'k' ? n * 1e3 : (u === 'tr' || u === 'm') ? n * 1e6 : n); };
  const momBadge = (cur, prev, invert) => {
    if (!prev) return '';
    const diff = Math.round((cur - prev) / prev * 100);
    if (!diff) return '';
    const good = invert ? diff < 0 : diff > 0;
    const sign = diff > 0 ? '+' : '';
    return `<span class="pct-pill num ${good ? 'ok' : 'bad'}" title="${E(T('fin_vs_prev'))}">${sign}${diff}%</span>`;
  };
  function exportCSV(ym, list) {
    const s = S();
    const wName = id => (s.wallets.find(w => w.id === id) || {}).name || id;
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [['Date', 'Type', 'Category', 'Wallet', 'Amount', 'Note'].join(',')];
    list.forEach(t => rows.push([t.date, t.type, t.category, wName(t.walletId), t.type === 'in' ? t.amount : -t.amount, t.note].map(q).join(',')));
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ambedo-finance-${ym}.csv`;
    a.click();
  }

  function sortTx(arr, mode) {
    const list = arr.slice();
    switch (mode) {
      case 'date_asc': return list.sort((a, b) => a.date.localeCompare(b.date));
      case 'amt_desc': return list.sort((a, b) => b.amount - a.amount);
      case 'amt_asc': return list.sort((a, b) => a.amount - b.amount);
      case 'name_asc': return list.sort((a, b) => (a.note || '').localeCompare(b.note || '', 'vi'));
      case 'cat_asc': return list.sort((a, b) => (a.category || '').localeCompare(b.category || '', 'vi'));
      default: return list.sort((a, b) => b.date.localeCompare(a.date));
    }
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
  function daysElapsed(ym) {
    const t = U.today();
    if (t.startsWith(ym)) return Math.max(1, Number(t.slice(8)));
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }

  function walletBal(w) {
    let b = Number(w.initialBalance) || 0;
    S().transactions.forEach(t => { if (t.walletId === w.id) b += t.type === 'in' ? t.amount : -t.amount; });
    S().transfers.forEach(t => { if (t.from === w.id) b -= t.amount; if (t.to === w.id) b += t.amount; });
    return b;
  }
  function monthStats(ym) {
    const tx = S().transactions.filter(t => t.date.startsWith(ym));
    const out = tx.filter(t => t.type === 'out').reduce((a, t) => a + t.amount, 0);
    const inn = tx.filter(t => t.type === 'in').reduce((a, t) => a + t.amount, 0);
    const byCat = {}; tx.filter(t => t.type === 'out').forEach(t => byCat[t.category] = (byCat[t.category] || 0) + t.amount);
    return { tx, out, inn, byCat };
  }
  A.fin = { walletBal, monthStats };

  const mod = A.mods.finance = {
    id: 'finance', group: 'money', order: 10, icon: '💳', label: 'Chi tiêu & Ví', short: 'Chi tiêu',
    subKey: 'sub_finance', keys: 'tiền ví expense money finance',
    tab: 'log', sort: 'date_desc', filterType: '', filterCat: '', filterWallet: '', search: '', editId: '',
    render() {
      const s = S(), ym = s.month, st = monthStats(ym), prevSt = monthStats(U.monthShift(ym, -1)), budget = s.monthlyBudgets[ym] || 0;
      const cats = allCats();
      const total = s.wallets.reduce((a, w) => a + walletBal(w), 0);
      const pct = budget ? Math.min(100, st.out / budget * 100) : 0;
      const opts = s.wallets.map(w => `<option value="${w.id}">${E(w.name)}</option>`).join('');
      const tabs = [['log', T('fin_log')], ['cat', T('fin_cat')], ['sub', T('fin_sub')], ['debt', T('fin_debt')], ['wallet', T('fin_wallet')]];
      const tb = `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.tab === t[0] ? 'on' : ''}" data-act="ftab" data-v="${t[0]}">${E(t[1])}</button>`).join('')}</div>`;
      const inCount = st.tx.filter(t => t.type === 'in').length;
      const outCount = st.tx.filter(t => t.type === 'out').length;
      let body = '';
      if (mod.tab === 'log') {
        const ql = (mod.search || '').trim().toLowerCase();
        const filtered = st.tx.filter(t =>
          (!mod.filterType || t.type === mod.filterType) &&
          (!mod.filterCat || t.category === mod.filterCat) &&
          (!mod.filterWallet || t.walletId === mod.filterWallet) &&
          (!ql || (t.note + ' ' + t.category).toLowerCase().includes(ql))
        );
        const sorted = sortTx(filtered, mod.sort);
        const rows = sorted.map(t => {
          if (mod.editId === t.id) {
            return `<tr><td colspan="4">
              <form data-form="savetx" class="row" style="gap:6px">
                <input type="hidden" name="id" value="${t.id}">
                <select name="type" style="height:30px"><option value="out" ${t.type === 'out' ? 'selected' : ''}>${E(T('fin_out'))}</option><option value="in" ${t.type === 'in' ? 'selected' : ''}>${E(T('fin_in'))}</option></select>
                <input name="amount" type="number" value="${t.amount}" required style="width:100px;height:30px">
                <input name="note" class="grow" value="${E(t.note)}" required style="height:30px">
                <select name="category" style="height:30px">${[...new Set([t.category, ...cats])].map(c => `<option ${c === t.category ? 'selected' : ''}>${E(c)}</option>`).join('')}</select>
                <select name="walletId" style="height:30px">${s.wallets.map(w => `<option value="${w.id}" ${w.id === t.walletId ? 'selected' : ''}>${E(w.name)}</option>`).join('')}</select>
                <input name="date" type="date" value="${t.date}" style="height:30px">
                <button class="btn s p">${E(T('save'))}</button>
                <button type="button" class="btn s" data-act="canceledit">${E(T('close'))}</button>
              </form>
            </td></tr>`;
          }
          return `<tr><td class="num mute" style="white-space:nowrap">${t.date.slice(8)}/${t.date.slice(5, 7)}</td>
          <td><b>${E(t.note)}</b><div class="sub">${E(t.category)} · ${E((s.wallets.find(w => w.id === t.walletId) || {}).name)}</div></td>
          <td class="num ${t.type === 'in' ? 'ok' : ''}" style="text-align:right;white-space:nowrap;font-weight:700">${t.type === 'in' ? '+' : '−'}${U.vnd(t.amount)}</td>
          <td style="white-space:nowrap;text-align:right">
            <button class="btn s icon-btn" data-act="edittx" data-id="${t.id}" title="${E(T('edit'))}" aria-label="${E(T('edit'))}">✎</button>
            <button class="btn s icon-btn" data-act="deltx" data-id="${t.id}" title="${E(T('del'))}" aria-label="${E(T('del'))}">✕</button>
          </td></tr>`;
        }).join('');
        const activeFilter = mod.filterType || mod.filterCat || mod.filterWallet || ql;
        const filterParts = [];
        if (mod.filterCat) filterParts.push(T('fin_filter_cat', mod.filterCat));
        else if (mod.filterType === 'in') filterParts.push(T('fin_filter_in'));
        else if (mod.filterType === 'out') filterParts.push(T('fin_filter_out'));
        if (mod.filterWallet) filterParts.push((s.wallets.find(w => w.id === mod.filterWallet) || {}).name || mod.filterWallet);
        if (ql) filterParts.push(`"${mod.search.trim()}"`);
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
            <input type="search" class="grow" data-chg="fsearch" value="${E(mod.search)}" placeholder="${E(T('fin_search_ph'))}" style="height:32px;min-width:150px">
            <select data-chg="fwallet" style="height:32px;font-size:12px" aria-label="${E(T('fin_wallet'))}">
              <option value="">${E(T('fin_all_wallets'))}</option>
              ${s.wallets.map(w => `<option value="${w.id}" ${mod.filterWallet === w.id ? 'selected' : ''}>${E(w.name)}</option>`).join('')}
            </select>
            <div class="sort-bar">
              <span class="sub">${E(T('fin_sort'))}</span>
              <select data-chg="fsort" aria-label="${E(T('fin_sort'))}" style="height:32px">
                ${sortOpts.map(([v, l]) => `<option value="${v}" ${mod.sort === v ? 'selected' : ''}>${E(l)}</option>`).join('')}
              </select>
            </div>
            <button class="btn s" data-act="csv">${E(T('fin_csv'))}</button>
          </div>
          ${activeFilter ? `<div class="filter-banner">
            <span>${E(filterParts.join(' · '))} (${sorted.length}) · <span class="num">${U.vnd(filtered.reduce((a, t) => a + t.amount, 0))}</span></span>
            <button class="btn s" data-act="clearfilter">${E(T('fin_clear_filter'))}</button>
          </div>` : `<div class="sub num" style="margin-bottom:6px"><b>${E(T('fin_tx_count', sorted.length))}</b></div>`}
          <div class="tbl-wrap"><table>${rows || `<tr><td class="mute">${E(st.tx.length ? T('fin_no_match') : T('fin_no_tx'))}</td></tr>`}</table></div>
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
            return `<div class="donut-item" data-act="pickcat" data-cat="${E(c)}">
              <span class="donut-dot" style="background:${PALETTE[i % PALETTE.length]}"></span>
              <span class="name">${E(c)}</span>
              <span class="pct num">${p}%</span>
              <span class="sub num">${U.vnd(v)}</span>
            </div>`;
          }).join('')}</div>
        </div>` : '';
        const hasHiddenCats = (s.hiddenCats || []).length > 0;
        body = `<div class="card">
          <h2>${E(T('fin_pct_title'))}</h2>
          ${entries.length ? insights + stacked + donut : ''}
          ${entries.map(([c, v], i) => {
            const share = st.out > 0 ? (v / st.out * 100).toFixed(1) : '0.0';
            const lim = Number(cb[c]) || 0;
            const barPct = lim ? Math.min(100, v / lim * 100) : (v / max * 100);
            const barColor = lim ? (v > lim ? 'var(--bad)' : (v / lim > 0.8 ? '#d97706' : PALETTE[i % PALETTE.length])) : PALETTE[i % PALETTE.length];
            return `<div style="margin-bottom:12px">
              <div class="row sp" style="margin-bottom:4px">
                <span style="cursor:pointer" data-act="pickcat" data-cat="${E(c)}"><b>${E(c)}</b> <span class="pct-pill num">${share}%</span></span>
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
        body = `<div class="card"><div class="tbl-wrap"><table>${s.subscriptions.map(x =>
          `<tr><td><b>${E(x.name)}</b><div class="sub">${E(T('fin_sub_day', x.dayOfMonth))}</div></td>
          <td class="num" style="text-align:right;font-weight:700">${U.vnd(x.amount)}</td>
          <td style="width:36px"><button class="btn s" data-act="delsub" data-id="${x.id}">✕</button></td></tr>`
        ).join('') || `<tr><td class="mute">${E(T('fin_no_sub'))}</td></tr>`}</table></div>
        <div class="sub" style="margin:10px 0">${E(T('fin_sub_total'))}: <b class="num">${U.vnd(s.subscriptions.reduce((a, x) => a + x.amount, 0))}</b></div>
        <form data-form="addsub" class="row"><input name="name" class="grow" placeholder="${E(T('name'))}" required><input name="amount" type="number" placeholder="${E(T('amount'))}" required style="width:120px"><input name="day" type="number" min="1" max="31" placeholder="${E(T('fin_day_ph'))}" required style="width:78px"><button class="btn p">${E(T('add'))}</button></form></div>`;
      } else if (mod.tab === 'debt') {
        body = `<div class="card"><div class="tbl-wrap"><table>${s.debts.map(d =>
          `<tr><td><b>${E(d.who)}</b><div class="sub">${E(d.dir === 'owe' ? T('fin_owe') : T('fin_lend'))}${d.note ? ' · ' + E(d.note) : ''}</div></td>
          <td class="num ${d.dir === 'owe' ? 'bad' : 'ok'}" style="text-align:right;font-weight:700">${U.vnd(d.amount)}</td>
          <td style="width:64px"><button class="btn s" data-act="deldebt" data-id="${d.id}">${E(T('done'))}</button></td></tr>`
        ).join('') || `<tr><td class="mute">${E(T('fin_no_debt'))}</td></tr>`}</table></div>
        <form data-form="adddebt" class="row" style="margin-top:10px"><input name="who" placeholder="${E(T('fin_who_ph'))}" required><input name="amount" type="number" placeholder="${E(T('amount'))}" required style="width:120px"><select name="dir"><option value="owe">${E(T('fin_owe'))}</option><option value="lend">${E(T('fin_lend'))}</option></select><input name="note" class="grow" placeholder="${E(T('note'))}"><button class="btn p">${E(T('add'))}</button></form></div>`;
      } else {
        body = `<div class="card">${s.wallets.map(w => `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)">
          <input value="${E(w.name)}" data-chg="walletname" data-id="${w.id}" style="height:30px;font-weight:700;max-width:170px">
          <span class="row" style="gap:6px">
            <span class="num" style="font-weight:700">${U.vnd(walletBal(w))}</span>
            ${s.wallets.length > 1 ? `<button class="btn s icon-btn danger" data-act="delwallet" data-id="${w.id}" title="${E(T('del'))}">✕</button>` : ''}
          </span>
        </div>`).join('')}
        <h3 style="margin-top:14px">${E(T('fin_wallet_add'))}</h3>
        <form data-form="addwallet" class="row"><input name="name" class="grow" placeholder="${E(T('fin_wallet_name_ph'))}" required><input name="bal" type="number" placeholder="${E(T('fin_init_bal'))}" style="width:140px"><button class="btn p">${E(T('add'))}</button></form>
        <h3 style="margin-top:14px">${E(T('fin_transfer'))}</h3>
        <form data-form="transfer" class="row"><select name="from">${opts}</select><span>→</span><select name="to">${opts}</select><input name="amount" type="number" placeholder="${E(T('amount'))}" required style="width:125px"><button class="btn p">${E(T('fin_transfer_btn'))}</button></form>
        <h3 style="margin-top:14px">${E(T('fin_init_bal'))}</h3>
        ${s.wallets.map(w => `<div class="row sp" style="margin-bottom:6px"><span>${E(w.name)}</span><input type="number" value="${w.initialBalance}" data-chg="initbal" data-id="${w.id}" style="width:150px"></div>`).join('')}</div>`;
      }
      return `<div class="row sp" style="margin-bottom:12px">
        <div class="row"><button class="btn s" data-act="mprev">‹</button><b>${E(U.monthLabel(ym))}</b><button class="btn s" data-act="mnext">›</button></div>
        <span class="sub">${E(T('fin_total_assets'))}: <b class="num">${U.vnd(total)}</b></span>
      </div>
      <div class="grid g3">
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
        <div class="card"><div class="row sp"><span class="sub">${E(T('fin_budget'))}</span><button class="btn s" data-act="setbudget">${E(T('edit'))}</button></div><div class="big num">${budget ? U.vnd(Math.max(0, budget - st.out)) : '—'}</div>${budget ? `<div class="bar"><i style="width:${pct}%;${pct > 90 ? 'background:var(--bad)' : ''}"></i></div><div class="sub" style="margin-top:4px">${E(T('fin_left_of', U.vnd(budget)))}</div>` : `<div class="sub">${E(T('fin_not_set'))}</div>`}</div>
      </div>
      <form data-form="quick" class="card row"><input name="q" class="grow" placeholder="${E(T('fin_quick_ph'))}" autocomplete="off" required><button class="btn p">${E(T('home_quick_btn'))}</button></form>
      <form data-form="add" class="card row">
        <select name="type"><option value="out">${E(T('fin_out'))}</option><option value="in">${E(T('fin_in'))}</option></select>
        <input name="amount" type="number" placeholder="${E(T('amount'))}" required style="width:118px">
        <input name="note" class="grow" placeholder="${E(T('note'))}">
        <select name="category">${cats.map(c => `<option>${E(c)}</option>`).join('')}</select>
        <select name="walletId">${opts}</select>
        <input name="date" type="date" value="${U.today()}">
        <button class="btn">${E(T('add'))}</button>
      </form>
      ${tb}${body}`;
    },
    on: {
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
        const ym = S().month, st = monthStats(ym);
        const ql = (mod.search || '').trim().toLowerCase();
        const list = sortTx(st.tx.filter(t =>
          (!mod.filterType || t.type === mod.filterType) &&
          (!mod.filterCat || t.category === mod.filterCat) &&
          (!mod.filterWallet || t.walletId === mod.filterWallet) &&
          (!ql || (t.note + ' ' + t.category).toLowerCase().includes(ql))
        ), mod.sort);
        exportCSV(ym, list);
        return false;
      },
      edittx: el => { mod.editId = el.dataset.id; },
      canceledit: () => { mod.editId = ''; },
      savetx: d => {
        const tx = S().transactions.find(t => t.id === d.id);
        if (!tx) return false;
        tx.type = d.type; tx.amount = Math.abs(Number(d.amount)) || 0;
        tx.note = d.note || d.category; tx.category = d.category;
        tx.walletId = d.walletId; tx.date = d.date;
        mod.editId = '';
        A.toast(T('saved'));
      },
      setcatbudget: el => {
        const cat = el.dataset.cat;
        const v = prompt(T('fin_cat_budget_prompt', cat), (S().catBudgets && S().catBudgets[cat]) || 0);
        if (v === null) return false;
        S().catBudgets = S().catBudgets || {};
        const n = Math.max(0, Number(v) || 0);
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
        if (DEFAULT_CATS.includes(c)) {
          s.hiddenCats = s.hiddenCats || [];
          if (!s.hiddenCats.includes(c)) s.hiddenCats.push(c);
        }
      },
      restorecats: () => { S().hiddenCats = []; },
      addwallet: d => {
        const name = (d.name || '').trim();
        if (!name) return false;
        S().wallets.push({ id: 'w_' + U.uid(), name, initialBalance: Number(d.bal) || 0 });
      },
      walletname: el => {
        const w = S().wallets.find(x => x.id === el.dataset.id);
        if (w && el.value.trim()) w.name = el.value.trim();
        return 'save';
      },
      delwallet: el => {
        if (S().wallets.length <= 1) { A.toast(T('fin_wallet_keep_one')); return false; }
        const w = S().wallets.find(x => x.id === el.dataset.id);
        if (!w || !confirm(T('fin_wallet_del_confirm', w.name))) return false;
        S().wallets = S().wallets.filter(x => x.id !== el.dataset.id);
      },
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      setbudget: () => { const v = prompt(T('fin_budget_prompt'), S().monthlyBudgets[S().month] || 3000000); if (v === null) return false; S().monthlyBudgets[S().month] = Math.max(0, Number(v) || 0); },
      deltx: el => {
        const idx = S().transactions.findIndex(t => t.id === el.dataset.id);
        if (idx < 0) return false;
        const removed = S().transactions.splice(idx, 1)[0];
        A.toast(T('fin_deleted'), {
          label: T('fin_undo'),
          run: () => { S().transactions.splice(idx, 0, removed); A.save(); A.render(); }
        });
      },
      delsub: el => { S().subscriptions = S().subscriptions.filter(t => t.id !== el.dataset.id); },
      deldebt: el => { S().debts = S().debts.filter(t => t.id !== el.dataset.id); },
      initbal: el => { const w = S().wallets.find(w => w.id === el.dataset.id); w.initialBalance = Number(el.value) || 0; },
      quick: d => {
        const toks = d.q.trim().split(/\s+/); let type = 'out';
        if (toks[0].startsWith('+')) { type = 'in'; toks[0] = toks[0].slice(1); if (!toks[0]) toks.shift(); }
        const ai = toks.findIndex(t => parseAmt(t) > 0); if (ai < 0) { A.toast(T('fin_no_amt')); return false; }
        const amount = parseAmt(toks.splice(ai, 1)[0]);
        let wid = S().wallets[0].id;
        const wi = toks.findIndex(t => S().wallets.some(w => w.id === t.toLowerCase() || w.name.toLowerCase() === t.toLowerCase()) || t.toLowerCase() === 'tm');
        if (wi >= 0) { const t = toks.splice(wi, 1)[0].toLowerCase(); wid = t === 'tm' ? 'cash' : (S().wallets.find(w => w.id === t || w.name.toLowerCase() === t) || {}).id; }
        const note = toks.join(' ') || (type === 'in' ? T('fin_in') : T('fin_out'));
        S().transactions.push({ id: U.uid(), date: U.today(), type, amount, note, category: guessCat(note), walletId: wid });
        S().month = U.today().slice(0, 7); A.toast(T('fin_recorded', U.vnd(amount)));
      },
      add: d => { S().transactions.push({ id: U.uid(), date: d.date, type: d.type, amount: Math.abs(Number(d.amount)), note: d.note || d.category, category: d.category, walletId: d.walletId }); },
      transfer: d => { if (d.from === d.to) { A.toast(T('fin_diff_wallet')); return false; } S().transfers.push({ id: U.uid(), date: U.today(), from: d.from, to: d.to, amount: Number(d.amount) }); },
      addsub: d => { S().subscriptions.push({ id: U.uid(), name: d.name, amount: Number(d.amount), dayOfMonth: Number(d.day), category: 'Dịch vụ số & Viễn thông', walletId: 'bank' }); },
      adddebt: d => { S().debts.push({ id: U.uid(), who: d.who, amount: Number(d.amount), dir: d.dir, note: d.note }); }
    }
  };
})(window.A);
