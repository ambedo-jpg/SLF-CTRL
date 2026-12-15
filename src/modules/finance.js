(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const CATS = ['Ăn uống', 'Đồ uống & Cafe', 'Di chuyển & Xăng', 'Dịch vụ số & Viễn thông', 'Sức khỏe & BHYT', 'Học tập', 'Gym & Thể thao', 'Quà tặng & Hoa', 'Trả bạn bè / Làm thế', 'Lương & Công việc', 'Gia đình hỗ trợ', 'Khác'];
  const KW = { 'Ăn uống': /ăn|cơm|xôi|bún|phở|bánh|mì|food|lunch|dinner/i, 'Đồ uống & Cafe': /cf|cafe|cà phê|nước|trà|matcha|sữa|coffee|tea/i, 'Di chuyển & Xăng': /xăng|grab|xe|gửi xe|gas|taxi/i, 'Học tập': /sách|học|khóa|toeic|ielts|spanish|book/i, 'Gym & Thể thao': /gym|whey|protein|creatine|tập/i, 'Lương & Công việc': /lương|dạy|sub|salary/i, 'Gia đình hỗ trợ': /mẹ cho|ba cho|bố cho/i };
  const guessCat = t => (Object.keys(KW).find(k => KW[k].test(t))) || 'Khác';
  const parseAmt = s => { const m = /^(\d+(?:[.,]\d+)?)(k|tr|m)?$/i.exec(s); if (!m) return 0; let n = parseFloat(m[1].replace(',', '.')); const u = (m[2] || '').toLowerCase(); return Math.round(u === 'k' ? n * 1e3 : (u === 'tr' || u === 'm') ? n * 1e6 : n); };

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
    tab: 'log',
    render() {
      const s = S(), ym = s.month, st = monthStats(ym), budget = s.monthlyBudgets[ym] || 0;
      const total = s.wallets.reduce((a, w) => a + walletBal(w), 0);
      const pct = budget ? Math.min(100, st.out / budget * 100) : 0;
      const opts = s.wallets.map(w => `<option value="${w.id}">${E(w.name)}</option>`).join('');
      const tabs = [['log', T('fin_log')], ['cat', T('fin_cat')], ['sub', T('fin_sub')], ['debt', T('fin_debt')], ['wallet', T('fin_wallet')]];
      const tb = `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.tab === t[0] ? 'on' : ''}" data-act="ftab" data-v="${t[0]}">${E(t[1])}</button>`).join('')}</div>`;
      let body = '';
      if (mod.tab === 'log') {
        const rows = st.tx.slice().sort((a, b) => b.date.localeCompare(a.date)).map(t =>
          `<tr><td class="num mute" style="white-space:nowrap">${t.date.slice(8)}/${t.date.slice(5, 7)}</td>
          <td><b>${E(t.note)}</b><div class="sub">${E(t.category)} · ${E((s.wallets.find(w => w.id === t.walletId) || {}).name)}</div></td>
          <td class="num ${t.type === 'in' ? 'ok' : ''}" style="text-align:right;white-space:nowrap;font-weight:700">${t.type === 'in' ? '+' : '−'}${U.vnd(t.amount)}</td>
          <td style="width:36px"><button class="btn s" data-act="deltx" data-id="${t.id}">✕</button></td></tr>`
        ).join('');
        body = `<div class="card"><div class="tbl-wrap"><table>${rows || `<tr><td class="mute">${E(T('fin_no_tx'))}</td></tr>`}</table></div></div>`;
      } else if (mod.tab === 'cat') {
        const max = Math.max(1, ...Object.values(st.byCat));
        body = `<div class="card">${Object.entries(st.byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) =>
          `<div style="margin-bottom:12px"><div class="row sp" style="margin-bottom:4px"><b>${E(c)}</b><span class="num">${U.vnd(v)}</span></div><div class="bar"><i style="width:${v / max * 100}%"></i></div></div>`
        ).join('') || `<span class="mute">${E(T('fin_no_cat'))}</span>`}</div>`;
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
        body = `<div class="card">${s.wallets.map(w => `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${E(w.name)}</b><span class="num" style="font-weight:700">${U.vnd(walletBal(w))}</span></div>`).join('')}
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
        <div class="card"><div class="sub">${E(T('fin_in'))}</div><div class="big num ok">${U.vnd(st.inn)}</div></div>
        <div class="card"><div class="sub">${E(T('fin_out'))}</div><div class="big num">${U.vnd(st.out)}</div></div>
        <div class="card"><div class="row sp"><span class="sub">${E(T('fin_budget'))}</span><button class="btn s" data-act="setbudget">${E(T('edit'))}</button></div><div class="big num">${budget ? U.vnd(Math.max(0, budget - st.out)) : '—'}</div>${budget ? `<div class="bar"><i style="width:${pct}%;${pct > 90 ? 'background:var(--bad)' : ''}"></i></div><div class="sub" style="margin-top:4px">${E(T('fin_left_of', U.vnd(budget)))}</div>` : `<div class="sub">${E(T('fin_not_set'))}</div>`}</div>
      </div>
      <form data-form="quick" class="card row"><input name="q" class="grow" placeholder="${E(T('fin_quick_ph'))}" autocomplete="off" required><button class="btn p">${E(T('home_quick_btn'))}</button></form>
      <form data-form="add" class="card row">
        <select name="type"><option value="out">${E(T('fin_out'))}</option><option value="in">${E(T('fin_in'))}</option></select>
        <input name="amount" type="number" placeholder="${E(T('amount'))}" required style="width:118px">
        <input name="note" class="grow" placeholder="${E(T('note'))}">
        <select name="category">${CATS.map(c => `<option>${E(c)}</option>`).join('')}</select>
        <select name="walletId">${opts}</select>
        <input name="date" type="date" value="${U.today()}">
        <button class="btn">${E(T('add'))}</button>
      </form>
      ${tb}${body}`;
    },
    on: {
      ftab: el => { mod.tab = el.dataset.v; },
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      setbudget: () => { const v = prompt(T('fin_budget_prompt'), S().monthlyBudgets[S().month] || 3000000); if (v === null) return false; S().monthlyBudgets[S().month] = Math.max(0, Number(v) || 0); },
      deltx: el => { S().transactions = S().transactions.filter(t => t.id !== el.dataset.id); },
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
