(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const CATS = ['Ăn uống', 'Đồ uống & Cafe', 'Di chuyển & Xăng', 'Dịch vụ số & Viễn thông', 'Sức khỏe & BHYT', 'Học tập', 'Gym & Thể thao', 'Quà tặng & Hoa', 'Trả bạn bè / Làm thế', 'Lương & Công việc', 'Gia đình hỗ trợ', 'Khác'];
  const KW = { 'Ăn uống': /ăn|cơm|xôi|bún|phở|bánh|mì/i, 'Đồ uống & Cafe': /cf|cafe|cà phê|nước|trà|matcha|sữa/i, 'Di chuyển & Xăng': /xăng|grab|xe|gửi xe/i, 'Học tập': /sách|học|khóa|toeic|ielts|spanish/i, 'Gym & Thể thao': /gym|whey|protein|creatine|tập/i, 'Lương & Công việc': /lương|dạy|sub/i, 'Gia đình hỗ trợ': /mẹ cho|ba cho|bố cho/i };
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
    id: 'finance', group: 'money', order: 10, icon: '💳', label: 'Chi tiêu & Ví', short: 'Chi tiêu', keys: 'tiền ví expense money',
    subtitle: 'Gõ nhanh một dòng: cf 35k momo  ·  +500k lương bank',
    tab: 'log',
    render() {
      const s = S(), ym = s.month, st = monthStats(ym), budget = s.monthlyBudgets[ym] || 0;
      const total = s.wallets.reduce((a, w) => a + walletBal(w), 0);
      const pct = budget ? Math.min(100, st.out / budget * 100) : 0;
      const opts = s.wallets.map(w => `<option value="${w.id}">${E(w.name)}</option>`).join('');
      const tabs = [['log', 'Nhật ký'], ['cat', 'Phân loại'], ['sub', 'Định kỳ'], ['debt', 'Công nợ'], ['wallet', 'Ví']];
      const tb = `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.tab === t[0] ? 'on' : ''}" data-act="ftab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>`;
      let body = '';
      if (mod.tab === 'log') {
        const rows = st.tx.slice().sort((a, b) => b.date.localeCompare(a.date)).map(t => `<tr><td class="num mute">${t.date.slice(8)}/${t.date.slice(5, 7)}</td><td>${E(t.note)}<div class="sub">${E(t.category)} · ${E((s.wallets.find(w => w.id === t.walletId) || {}).name)}</div></td><td class="num ${t.type === 'in' ? 'ok' : ''}" style="text-align:right">${t.type === 'in' ? '+' : '−'}${U.vnd(t.amount)}</td><td><button class="btn s" data-act="deltx" data-id="${t.id}">✕</button></td></tr>`).join('');
        body = `<div class="card"><table>${rows || '<tr><td class="mute">Chưa có giao dịch tháng này.</td></tr>'}</table></div>`;
      } else if (mod.tab === 'cat') {
        const max = Math.max(1, ...Object.values(st.byCat));
        body = `<div class="card">${Object.entries(st.byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div style="margin-bottom:10px"><div class="row sp"><span>${E(c)}</span><span class="num">${U.vnd(v)}</span></div><div class="bar"><i style="width:${v / max * 100}%"></i></div></div>`).join('') || '<span class="mute">Chưa có chi tiêu.</span>'}</div>`;
      } else if (mod.tab === 'sub') {
        body = `<div class="card"><table>${s.subscriptions.map(x => `<tr><td>${E(x.name)}<div class="sub">Ngày ${x.dayOfMonth} hằng tháng</div></td><td class="num" style="text-align:right">${U.vnd(x.amount)}</td><td><button class="btn s" data-act="delsub" data-id="${x.id}">✕</button></td></tr>`).join('') || '<tr><td class="mute">Chưa có khoản định kỳ.</td></tr>'}</table>
        <div class="sub" style="margin-top:6px">Tổng/tháng: <b class="num">${U.vnd(s.subscriptions.reduce((a, x) => a + x.amount, 0))}</b></div>
        <form data-form="addsub" class="row" style="margin-top:8px"><input name="name" placeholder="Tên" required><input name="amount" type="number" placeholder="Số tiền" required style="width:110px"><input name="day" type="number" min="1" max="31" placeholder="Ngày" required style="width:70px"><button class="btn p">Thêm</button></form></div>`;
      } else if (mod.tab === 'debt') {
        body = `<div class="card"><table>${s.debts.map(d => `<tr><td>${E(d.who)}<div class="sub">${d.dir === 'owe' ? 'Tôi nợ' : 'Họ nợ tôi'} · ${E(d.note || '')}</div></td><td class="num ${d.dir === 'owe' ? 'bad' : 'ok'}" style="text-align:right">${U.vnd(d.amount)}</td><td><button class="btn s" data-act="deldebt" data-id="${d.id}">Xong</button></td></tr>`).join('') || '<tr><td class="mute">Không có công nợ.</td></tr>'}</table>
        <form data-form="adddebt" class="row" style="margin-top:8px"><input name="who" placeholder="Tên" required><input name="amount" type="number" placeholder="Số tiền" required style="width:110px"><select name="dir"><option value="owe">Tôi nợ</option><option value="lend">Họ nợ tôi</option></select><input name="note" placeholder="Ghi chú"><button class="btn p">Thêm</button></form></div>`;
      } else {
        body = `<div class="card">${s.wallets.map(w => `<div class="row sp" style="padding:6px 0"><span>${E(w.name)}</span><span class="num">${U.vnd(walletBal(w))}</span></div>`).join('')}
        <h3 style="margin-top:12px">Chuyển tiền giữa ví</h3><form data-form="transfer" class="row"><select name="from">${opts}</select>→<select name="to">${opts}</select><input name="amount" type="number" placeholder="Số tiền" required style="width:120px"><button class="btn p">Chuyển</button></form>
        <h3 style="margin-top:12px">Số dư ban đầu</h3>${s.wallets.map(w => `<div class="row" style="margin-bottom:4px"><span style="width:110px">${E(w.name)}</span><input type="number" value="${w.initialBalance}" data-chg="initbal" data-id="${w.id}"></div>`).join('')}</div>`;
      }
      return `<div class="row sp" style="margin-bottom:12px"><div class="row"><button class="btn s" data-act="mprev">‹</button><b>${U.monthLabel(ym)}</b><button class="btn s" data-act="mnext">›</button></div><span class="sub">Tổng tài sản: <b class="num">${U.vnd(total)}</b></span></div>
      <div class="grid g3"><div class="card"><div class="sub">Thu</div><div class="big num ok">${U.vnd(st.inn)}</div></div><div class="card"><div class="sub">Chi</div><div class="big num">${U.vnd(st.out)}</div></div>
      <div class="card"><div class="sub">Ngân sách <button class="btn s" data-act="setbudget">sửa</button></div><div class="big num">${budget ? U.vnd(Math.max(0, budget - st.out)) : '—'}</div>${budget ? `<div class="bar"><i style="width:${pct}%;${pct > 90 ? 'background:var(--bad)' : ''}"></i></div><div class="sub">${budget ? 'còn lại / ' + U.vnd(budget) : ''}</div>` : '<div class="sub">Chưa đặt</div>'}</div></div>
      <form data-form="quick" class="card row"><input name="q" class="grow" placeholder="cf 35k momo · +500k lương bank · xăng 80k cash" autocomplete="off" required><button class="btn p">Ghi</button></form>
      <form data-form="add" class="card row"><select name="type"><option value="out">Chi</option><option value="in">Thu</option></select><input name="amount" type="number" placeholder="Số tiền" required style="width:110px"><input name="note" class="grow" placeholder="Ghi chú"><select name="category">${CATS.map(c => `<option>${E(c)}</option>`).join('')}</select><select name="walletId">${opts}</select><input name="date" type="date" value="${U.today()}"><button class="btn">Thêm</button></form>
      ${tb}${body}`;
    },
    on: {
      ftab: el => { mod.tab = el.dataset.v; },
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      setbudget: () => { const v = prompt('Ngân sách tháng này (VNĐ):', S().monthlyBudgets[S().month] || 3000000); if (v === null) return false; S().monthlyBudgets[S().month] = Math.max(0, Number(v) || 0); },
      deltx: el => { S().transactions = S().transactions.filter(t => t.id !== el.dataset.id); },
      delsub: el => { S().subscriptions = S().subscriptions.filter(t => t.id !== el.dataset.id); },
      deldebt: el => { S().debts = S().debts.filter(t => t.id !== el.dataset.id); },
      initbal: el => { const w = S().wallets.find(w => w.id === el.dataset.id); w.initialBalance = Number(el.value) || 0; },
      quick: d => {
        const toks = d.q.trim().split(/\s+/); let type = 'out';
        if (toks[0].startsWith('+')) { type = 'in'; toks[0] = toks[0].slice(1); if (!toks[0]) toks.shift(); }
        const ai = toks.findIndex(t => parseAmt(t) > 0); if (ai < 0) { A.toast('Không thấy số tiền (vd 35k)'); return false; }
        const amount = parseAmt(toks.splice(ai, 1)[0]);
        let wid = S().wallets[0].id;
        const wi = toks.findIndex(t => S().wallets.some(w => w.id === t.toLowerCase() || w.name.toLowerCase() === t.toLowerCase()) || t.toLowerCase() === 'tm');
        if (wi >= 0) { const t = toks.splice(wi, 1)[0].toLowerCase(); wid = t === 'tm' ? 'cash' : (S().wallets.find(w => w.id === t || w.name.toLowerCase() === t) || {}).id; }
        const note = toks.join(' ') || (type === 'in' ? 'Thu nhập' : 'Chi tiêu');
        S().transactions.push({ id: U.uid(), date: U.today(), type, amount, note, category: guessCat(note), walletId: wid });
        S().month = U.today().slice(0, 7); A.toast('Đã ghi ' + U.vnd(amount));
      },
      add: d => { S().transactions.push({ id: U.uid(), date: d.date, type: d.type, amount: Math.abs(Number(d.amount)), note: d.note || d.category, category: d.category, walletId: d.walletId }); },
      transfer: d => { if (d.from === d.to) { A.toast('Chọn 2 ví khác nhau'); return false; } S().transfers.push({ id: U.uid(), date: U.today(), from: d.from, to: d.to, amount: Number(d.amount) }); },
      addsub: d => { S().subscriptions.push({ id: U.uid(), name: d.name, amount: Number(d.amount), dayOfMonth: Number(d.day), category: 'Dịch vụ số & Viễn thông', walletId: 'bank' }); },
      adddebt: d => { S().debts.push({ id: U.uid(), who: d.who, amount: Number(d.amount), dir: d.dir, note: d.note }); }
    }
  };
})(window.A);
