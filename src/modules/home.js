(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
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
      const card = (go, icon, title, big, sub) => `
        <div class="card" style="cursor:pointer" data-go="${go}">
          <div class="sub">${E(icon)} ${E(title)}</div>
          <div class="big num" style="font-size:21px">${big}</div>
          <div class="sub">${sub}</div>
        </div>`;
      const due = A.es.dueCount(), td = A.toeicInfo.due(), dl = A.toeicInfo.daysLeft();
      return `<div class="grid g2">
        ${card('finance', A.tabInfo(A.mods.finance).icon, T('home_spend'), safe === null ? E(T('home_set_budget')) : U.vnd(safe), E(T('home_assets', U.vnd(total), U.vnd(st.out))))}
        ${card('gym', A.tabInfo(A.mods.gym).icon, T('home_gym'), gl && gl.done ? E(T('home_gym_done', gl.type)) : E(gp), E(T('home_gym_sub', A.gym.weekDone(t), s.gym.goal, A.gym.gymStreak())))}
        ${card('gym', '💧', T('home_habits'), `${(dy.steps || 0).toLocaleString('vi-VN')} · ${dy.water || 0}ml`, E(T('home_habits_sub', (dy.steps || 0).toLocaleString('vi-VN'), stepT.toLocaleString('vi-VN'), dy.water || 0, waterT)))}
        ${card('timesheet', A.tabInfo(A.mods.timesheet).icon, T('home_ts'), tsN ? E(T('home_ts_periods', tsN)) : E(T('home_ts_none')), E(T('home_ts_sub', U.vnd(A.timesheetStats(ym).total))))}
        ${card('spanish', A.tabInfo(A.mods.spanish).icon, T('home_es'), E(T('home_due_cards', due)), E(T('home_es_sub', U.streakNow('es'), A.es.learned(), A.es.total)))}
        ${card('toeic', A.tabInfo(A.mods.toeic).icon, T('home_toeic'), E(T('home_due_cards', td)), dl === null ? E(T('home_no_exam')) : dl > 0 ? E(T('home_days_left', dl)) : E(T('home_exam_passed')))}
        ${card('goals', A.tabInfo(A.mods.goals).icon, T('home_goals'), E(T('home_goals_open', s.goals.filter(g => !g.completed).length)), E(T('home_goals_done', s.goals.filter(g => g.completed).length)))}
      </div>
      <form data-form="quick" class="card row">
        <input name="q" class="grow" placeholder="${E(T('home_quick_ph'))}" autocomplete="off" required>
        <button class="btn p">${E(T('home_quick_btn'))}</button>
      </form>`;
    },
    on: {
      quick: d => { A.mods.finance.on.quick(d); }
    }
  };
})(window.A);
