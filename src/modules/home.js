(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;

  function ring(pct, label, value) {
    const r = 22, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0));
    return `<div class="ring">
      <svg viewBox="0 0 52 52" aria-hidden="true"><circle class="trk" cx="26" cy="26" r="${r}" fill="none" stroke-width="6"/>
      <circle class="val" cx="26" cy="26" r="${r}" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}"/></svg>
      <div><div class="sub">${E(label)}</div><b>${value}</b></div></div>`;
  }

  // Daily spending for the last 7 days
  function bars7(t) {
    const days = Array.from({ length: 7 }, (_, i) => U.addDays(t, i - 6));
    const sums = days.map(d => S().transactions.filter(x => x.type === 'out' && x.date === d).reduce((a, x) => a + x.amount, 0));
    const mx = Math.max(1, ...sums), dows = T('dow_sun0');
    return `<div class="bars7" role="img" aria-label="${E(T('home_spend7'))}">${days.map((d, i) =>
      `<div class="b ${d === t ? 'today' : ''}" title="${d.slice(8)}/${d.slice(5, 7)}: ${U.vnd(sums[i])}"><i style="height:${Math.max(3, sums[i] / mx * 70)}px"></i><span>${E(dows[U.dow(d)])}</span></div>`).join('')}</div>`;
  }

  // 16-week activity heatmap: gym done, Spanish, TOEIC, step target hit
  function heat(t) {
    const s = S(), stepT = Number(s.gym.stepTarget) || 8000;
    const mon = U.addDays(t, -((U.dow(t) + 6) % 7)), start = U.addDays(mon, -15 * 7);
    let cells = '';
    for (let i = 0; i < 16 * 7; i++) {
      const d = U.addDays(start, i);
      if (d > t) { cells += '<i class="fut"></i>'; continue; }
      const gl = s.gym.logs[d], dy = (s.gym.daily && s.gym.daily[d]) || {};
      const lv = (gl && gl.done ? 1 : 0) + ((s.es.history || {})[d] ? 1 : 0) + ((s.toeic.history || {})[d] ? 1 : 0) + ((dy.steps || 0) >= stepT ? 1 : 0);
      cells += `<i data-l="${lv}" title="${d}"></i>`;
    }
    return `<div class="heat" role="img" aria-label="${E(T('home_activity'))}">${cells}</div>
      <div class="heat-legend">${E(T('home_less'))} <i></i><i style="background:color-mix(in srgb,var(--acc) 30%,var(--line))"></i><i style="background:color-mix(in srgb,var(--acc) 55%,var(--line))"></i><i style="background:color-mix(in srgb,var(--acc) 78%,var(--line))"></i><i style="background:var(--acc)"></i> ${E(T('home_more'))}</div>`;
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
      const due = A.es.dueCount(), td = A.toeicInfo.due(), dl = A.toeicInfo.daysLeft();
      const wk = A.gym.weekDone(t), goal = Number(s.gym.goal) || 3;
      const h = new Date().getHours();
      const hi = T(h < 11 ? 'home_hi_morning' : h < 18 ? 'home_hi_afternoon' : 'home_hi_evening', (s.owner || '').split(' ').pop() || 'bạn');
      const fmt = n => Number(n || 0).toLocaleString('vi-VN');

      const card = (go, title, big, sub) => `
        <div class="card" data-go="${go}" tabindex="0" role="link">
          <div class="sub">${A.tabIcon(A.mods[go], 15)} ${E(title)}</div>
          <div class="big num" style="font-size:20px">${big}</div>
          <div class="sub">${sub}</div>
        </div>`;

      const chips = [
        U.streakNow('es') ? `<span class="chip">${A.svg('flame', 14)} ${E(T('home_streak_es'))}: ${U.streakNow('es')}</span>` : '',
        A.gym.gymStreak() ? `<span class="chip">${A.svg('dumbbell', 14)} ${E(T('home_streak_gym'))}: ${A.gym.gymStreak()}</span>` : '',
        dl !== null && dl > 0 ? `<span class="chip">${A.svg('book', 14)} TOEIC: ${E(T('home_days_left', dl))}</span>` : ''
      ].join('');

      const banner = A.sync && !A.sync.user && !A.ui.hideSyncBanner ? `
        <div class="card banner">${A.svg('cloud', 18)}<span class="grow">${E(T('home_banner'))}</span>
          <button class="btn s p" data-go="settings">${E(T('home_banner_btn'))}</button>
          <button class="btn s" data-act="hidebanner">${E(T('dismiss'))}</button></div>` : '';

      return `${banner}
      <div class="card hero">
        <h2>${E(hi)} 👋</h2>
        <div class="sub">${safe === null ? E(T('home_set_budget')) : E(T('home_spend')) + ': <b class="acc num">' + U.vnd(safe) + '</b>'}</div>
        <div class="rings">
          ${ring((dy.steps || 0) / stepT, T('home_steps'), `${fmt(dy.steps)}<span class="sub"> / ${fmt(stepT)}</span>`)}
          ${ring((dy.water || 0) / waterT, T('home_water'), `${fmt(dy.water)}<span class="sub"> / ${fmt(waterT)}ml</span>`)}
          ${ring(wk / goal, T('home_week'), `${wk}<span class="sub"> / ${goal}</span>`)}
        </div>
        ${chips ? `<div class="chips">${chips}</div>` : ''}
      </div>
      <form data-form="quick" class="card row">
        <input name="q" class="grow" placeholder="${E(T('home_quick_ph'))}" autocomplete="off" required aria-label="${E(T('home_quick_ph'))}">
        <button class="btn p">${E(T('home_quick_btn'))}</button>
      </form>
      <div class="grid g2">
        <div class="card" data-go="finance" tabindex="0" role="link">
          <div class="row sp"><h3 style="margin:0">${E(T('home_spend7'))}</h3><span class="sub num">${U.vnd(st.out)}</span></div>
          ${bars7(t)}
        </div>
        <div class="card"><h3 style="margin:0">${E(T('home_activity'))}</h3>${heat(t)}</div>
      </div>
      <div class="grid g3 mini-cards">
        ${card('finance', T('home_spend'), safe === null ? E(T('home_set_budget')) : U.vnd(safe), E(T('home_assets', U.vnd(total), U.vnd(st.out))))}
        ${card('gym', T('home_gym'), gl && gl.done ? E(T('home_gym_done', gl.type)) : E(gp), E(T('home_gym_sub', wk, s.gym.goal, A.gym.gymStreak())))}
        ${card('timesheet', T('home_ts'), tsN ? E(T('home_ts_periods', tsN)) : E(T('home_ts_none')), E(T('home_ts_sub', U.vnd(A.timesheetStats(ym).total))))}
        ${card('spanish', T('home_es'), E(T('home_due_cards', due)), E(T('home_es_sub', U.streakNow('es'), A.es.learned(), A.es.total)))}
        ${card('toeic', T('home_toeic'), E(T('home_due_cards', td)), dl === null ? E(T('home_no_exam')) : dl > 0 ? E(T('home_days_left', dl)) : E(T('home_exam_passed')))}
        ${card('goals', T('home_goals'), E(T('home_goals_open', s.goals.filter(g => !g.completed).length)), E(T('home_goals_done', s.goals.filter(g => g.completed).length)))}
      </div>`;
    },
    on: {
      quick: d => A.mods.finance.on.quick(d),
      hidebanner: () => { A.ui.hideSyncBanner = true; A.saveUI(); A.render(); return false; }
    }
  };
})(window.A);
