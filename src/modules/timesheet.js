(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  function stats(ym) {
    const s = S(), r = s.rates; let school = 0, club = 0;
    Object.entries(s.timesheet).forEach(([d, n]) => { if (!d.startsWith(ym) || !(n > 0)) return; if (U.dow(d) === 6) club += n; else school += n; });
    const x = s.monthlyExtras[ym] || { otherPay: 0, subHours: 0, taHours: 0, note: '' };
    const base = school * r.school + club * r.club, nd = (x.subHours || 0) * r.sub + (x.taHours || 0) * r.ta;
    return { school, club, x, base, nd, total: base + nd + (Number(x.otherPay) || 0) };
  }
  A.timesheetStats = stats;
  const mod = A.mods.timesheet = {
    id: 'timesheet', group: 'work', order: 20, icon: '🗓️', label: 'Chấm công & Lương', keys: 'lương dạy tiết',
    subtitle: 'Chạm vào ngày để tăng số tiết (vòng lại 0). Thứ 7 tính theo mức CLB.',
    render() {
      const s = S(), ym = s.month, st = stats(ym), r = s.rates;
      const cells = U.monthGrid(ym).map(c => { const n = s.timesheet[c.date] || 0; return `<div class="day ${c.inMonth ? '' : 'out'} ${c.date === U.today() ? 'today' : ''}" data-act="tick" data-d="${c.date}"><span class="mute">${c.day}</span>${n > 0 ? `<div><span class="tag">${n} tiết</span></div>` : ''}</div>`; }).join('');
      return `<div class="row" style="margin-bottom:12px"><button class="btn s" data-act="mprev">‹</button><b>${U.monthLabel(ym)}</b><button class="btn s" data-act="mnext">›</button></div>
      <div class="grid g3"><div class="card"><div class="sub">Tiết trường (T2–CN trừ T7)</div><div class="big num">${st.school}</div></div><div class="card"><div class="sub">Tiết CLB (T7)</div><div class="big num">${st.club}</div></div><div class="card"><div class="sub">Lương dự kiến</div><div class="big num acc">${U.vnd(st.total)}</div></div></div>
      <div class="card"><div class="cal">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(h => `<div class="h">${h}</div>`).join('')}${cells}</div></div>
      <form data-form="extras" class="card"><h2>Thu nhập thêm tháng này</h2><div class="row"><label>Sub (giờ) <input name="subHours" type="number" step="0.5" value="${st.x.subHours || 0}" style="width:80px"></label><label>TA (giờ) <input name="taHours" type="number" step="0.5" value="${st.x.taHours || 0}" style="width:80px"></label><label>Khác (đ) <input name="otherPay" type="number" value="${st.x.otherPay || 0}" style="width:110px"></label></div><input name="note" class="grow" style="width:100%;margin-top:8px" placeholder="Ghi chú" value="${E(st.x.note || '')}"><div style="margin-top:8px"><button class="btn p">Lưu</button></div></form>
      <form data-form="rates" class="card"><h2>Đơn giá</h2><div class="row">${[['school', 'Trường'], ['club', 'CLB'], ['sub', 'Sub/giờ'], ['ta', 'TA/giờ']].map(([k, l]) => `<label>${l} <input name="${k}" type="number" value="${r[k]}" style="width:100px"></label>`).join('')}<button class="btn">Lưu</button></div></form>`;
    },
    on: {
      mprev: () => { S().month = U.monthShift(S().month, -1); }, mnext: () => { S().month = U.monthShift(S().month, 1); },
      tick: el => { const d = el.dataset.d, n = ((S().timesheet[d] || 0) + 1) % 8; if (n) S().timesheet[d] = n; else delete S().timesheet[d]; },
      extras: d => { S().monthlyExtras[S().month] = { subHours: Number(d.subHours) || 0, taHours: Number(d.taHours) || 0, otherPay: Number(d.otherPay) || 0, note: d.note }; A.toast('Đã lưu'); },
      rates: d => { Object.keys(d).forEach(k => S().rates[k] = Number(d[k]) || 0); A.toast('Đã lưu đơn giá'); }
    }
  };
})(window.A);
