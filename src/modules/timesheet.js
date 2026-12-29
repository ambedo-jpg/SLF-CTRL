(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;

  function entryOf(date) {
    const raw = S().timesheet[date];
    const defType = U.dow(date) === 6 ? 'club' : 'school';
    if (raw == null) return { n: 0, type: defType, note: '' };
    if (typeof raw === 'number') return { n: raw, type: defType, note: '' };
    return { n: Number(raw.n) || 0, type: raw.type || defType, note: raw.note || '' };
  }

  function stats(ym) {
    const s = S(), r = s.rates;
    let school = 0, club = 0;
    Object.keys(s.timesheet).forEach(d => {
      if (!d.startsWith(ym)) return;
      const e = entryOf(d);
      if (!(e.n > 0)) return;
      if (e.type === 'club') club += e.n; else school += e.n;
    });
    const x = s.monthlyExtras[ym] || { otherPay: 0, subHours: 0, taHours: 0, note: '' };
    const base = school * r.school + club * r.club;
    const nd = (x.subHours || 0) * r.sub + (x.taHours || 0) * r.ta;
    return { school, club, x, base, nd, total: base + nd + (Number(x.otherPay) || 0) };
  }
  A.timesheetStats = stats;
  A.timesheetEntry = entryOf;

  const mod = A.mods.timesheet = {
    id: 'timesheet', group: 'money', order: 12, icon: '🗓️', label: 'Chấm công', short: 'Chấm công',
    subKey: 'sub_timesheet', keys: 'lương dạy tiết timesheet work salary',
    sel: U.today(),
    render() {
      const s = S(), ym = s.month, st = stats(ym), prevSt = stats(U.monthShift(ym, -1)), r = s.rates;
      const diffPay = st.total - prevSt.total;
      const diffBadge = prevSt.total > 0
        ? `<span class="sub num ${diffPay >= 0 ? 'ok' : 'bad'}" style="font-weight:700">${diffPay >= 0 ? '▲ +' : '▼ −'}${U.vnd(Math.abs(diffPay))} ${E(A.lang() === 'en' ? 'vs last mo' : 'vs tháng trước')}</span>`
        : '';
      const sel = mod.sel || U.today();
      const cur = entryOf(sel);
      const dows = T('dow_short');
      const cells = U.monthGrid(ym).map(c => {
        const e = entryOf(c.date);
        const tag = e.n > 0 ? `<span class="tag ${e.type === 'club' ? 'club' : ''}">${e.n} ${E(T('ts_unit'))}</span>` : '';
        return `<div class="day ${c.inMonth ? '' : 'out'} ${c.date === U.today() ? 'today' : ''} ${c.date === sel ? 'sel' : ''}" data-act="pick" data-d="${c.date}" role="button" tabindex="0" aria-pressed="${c.date === sel}" aria-label="${E(c.date)}${e.n > 0 ? ' · ' + e.n + ' ' + E(T('ts_unit')) : ''}">
          <span class="dnum">${c.day}</span>${tag}
        </div>`;
      }).join('');

      return `
      <div class="row sp" style="margin-bottom:12px">
        <div class="row">
          <button class="btn s" data-act="mprev" aria-label="${A.lang() === 'en' ? 'Previous month' : 'Tháng trước'}">‹</button>
          <b>${E(U.monthLabel(ym))}</b>
          <button class="btn s" data-act="mnext" aria-label="${A.lang() === 'en' ? 'Next month' : 'Tháng sau'}">›</button>
        </div>
        <button class="btn s" data-act="gotoday">${E(T('today'))}</button>
      </div>

      <div class="grid g3">
        <div class="card"><div class="sub">${E(T('ts_school_lbl'))}</div><div class="big num">${st.school}</div></div>
        <div class="card"><div class="sub">${E(T('ts_club_lbl'))}</div><div class="big num">${st.club}</div></div>
        <div class="card"><div class="sub">${E(T('ts_est_pay'))}</div><div class="big num acc">${U.vnd(st.total)}</div>${diffBadge}</div>
      </div>

      <div class="card">
        <div class="cal">${dows.map(h => `<div class="h">${E(h)}</div>`).join('')}${cells}</div>
        <div class="sub" style="margin-top:8px">${E(A.lang() === 'en' ? 'Tip: Press 0–6 to quick-set periods, ←/→/↑/↓ to move day.' : 'Mẹo: Bấm phím 0–6 để chấm nhanh số tiết, ←/→/↑/↓ để đổi ngày.')}</div>
      </div>

      <form data-form="manual" class="card">
        <div class="row sp" style="margin-bottom:10px">
          <h2 style="margin:0">${E(T('ts_manual_title'))}</h2>
          <span class="sub num">${E(sel)}${sel === U.today() ? ' · ' + E(T('today')) : ''}</span>
        </div>
        <div class="form-row">
          <label class="field">${E(T('date'))}<input name="date" type="date" value="${E(sel)}" required></label>
          <label class="field">${E(T('ts_periods'))}<input name="n" type="number" step="0.5" min="0" max="24" value="${cur.n}" style="width:96px" required></label>
          <label class="field">${E(T('ts_type'))}<select name="type">
            <option value="school" ${cur.type === 'school' ? 'selected' : ''}>${E(T('ts_type_school'))}</option>
            <option value="club" ${cur.type === 'club' ? 'selected' : ''}>${E(T('ts_type_club'))}</option>
          </select></label>
          <label class="field grow">${E(T('note'))}<input name="note" value="${E(cur.note)}" placeholder="${E(T('note'))}…"></label>
          <button class="btn p">${E(T('save'))}</button>
          ${cur.n > 0 ? `<button type="button" class="btn danger" data-act="clear">${E(T('ts_clear'))}</button>` : ''}
        </div>
        <div class="row" style="margin-top:10px">
          <span class="sub">${E(T('ts_quick_set'))}</span>
          ${[0, 1, 2, 3, 4, 5, 6].map(v => `<button type="button" class="btn s ${cur.n === v && v > 0 ? 'on' : ''}" data-act="qset" data-v="${v}">${v}</button>`).join('')}
        </div>
      </form>

      <form data-form="extras" class="card">
        <h2>${E(T('ts_extras_title'))}</h2>
        <div class="form-row">
          <label class="field">${E(T('ts_sub_hrs'))}<input name="subHours" type="number" step="0.5" value="${st.x.subHours || 0}" style="width:96px"></label>
          <label class="field">${E(T('ts_ta_hrs'))}<input name="taHours" type="number" step="0.5" value="${st.x.taHours || 0}" style="width:96px"></label>
          <label class="field">${E(T('ts_other_pay'))}<input name="otherPay" type="number" value="${st.x.otherPay || 0}" style="width:120px"></label>
          <label class="field grow">${E(T('note'))}<input name="note" placeholder="${E(T('note'))}" value="${E(st.x.note || '')}"></label>
          <button class="btn p">${E(T('save'))}</button>
        </div>
      </form>

      <form data-form="rates" class="card">
        <h2>${E(T('ts_rates_title'))}</h2>
        <div class="form-row">
          ${[['school', 'ts_rate_school'], ['club', 'ts_rate_club'], ['sub', 'ts_rate_sub'], ['ta', 'ts_rate_ta']].map(([k, lk]) =>
            `<label class="field">${E(T(lk))}<input name="${k}" type="number" value="${r[k]}" style="width:110px"></label>`
          ).join('')}
          <button class="btn">${E(T('save'))}</button>
        </div>
      </form>`;
    },
    on: {
      mprev: () => { S().month = U.monthShift(S().month, -1); },
      mnext: () => { S().month = U.monthShift(S().month, 1); },
      gotoday: () => { mod.sel = U.today(); S().month = U.today().slice(0, 7); },
      pick: el => { mod.sel = el.dataset.d; S().month = el.dataset.d.slice(0, 7); },
      manual: d => {
        const date = d.date || mod.sel;
        const n = Math.max(0, Number(d.n) || 0);
        mod.sel = date;
        S().month = date.slice(0, 7);
        if (n > 0) S().timesheet[date] = { n, type: d.type || 'school', note: (d.note || '').trim() };
        else delete S().timesheet[date];
        A.toast(T('saved'));
      },
      qset: el => {
        const v = Number(el.dataset.v) || 0;
        const cur = entryOf(mod.sel);
        if (v > 0) S().timesheet[mod.sel] = { n: v, type: cur.type, note: cur.note };
        else delete S().timesheet[mod.sel];
      },
      clear: () => {
        const d = mod.sel;
        const prev = S().timesheet[d];
        delete S().timesheet[d];
        A.toast(A.lang() === 'en' ? 'Entry cleared' : 'Đã xóa chấm công', {
          label: A.lang() === 'en' ? 'Undo' : 'Hoàn tác',
          run: () => { if (prev !== undefined) { S().timesheet[d] = prev; A.save(); A.render(); } }
        });
      },
      extras: d => {
        S().monthlyExtras[S().month] = { subHours: Number(d.subHours) || 0, taHours: Number(d.taHours) || 0, otherPay: Number(d.otherPay) || 0, note: d.note };
        A.toast(T('saved'));
      },
      rates: d => {
        Object.keys(d).forEach(k => S().rates[k] = Number(d[k]) || 0);
        A.toast(T('ts_saved_rates'));
      }
    }
  };
})(window.A);
