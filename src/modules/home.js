(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  A.mods.home = {
    id: 'home', group: 'main', order: 0, icon: '🏠', label: 'Hôm nay', short: 'Hôm nay', title: 'Hôm nay', keys: 'home tổng quan dashboard',
    get subtitle() { const d = new Date(); return ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][d.getDay()] + ', ' + d.toLocaleDateString('vi-VN'); },
    render() {
      const s = S(), t = U.today(), ym = t.slice(0, 7), st = A.fin.monthStats(ym), b = s.monthlyBudgets[ym] || 0;
      const dom = Number(t.slice(8)), dim = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0).getDate(), left = dim - dom + 1;
      const safe = b ? Math.max(0, Math.floor((b - st.out) / left)) : null;
      const total = s.wallets.reduce((a, w) => a + A.fin.walletBal(w), 0);
      const gp = A.gym.dayType(t), gl = s.gym.logs[t], tsN = s.timesheet[t] || 0;
      const card = (go, icon, title, big, sub) => `<div class="card" style="cursor:pointer" data-go="${go}"><div class="sub">${icon} ${title}</div><div class="big num" style="font-size:22px">${big}</div><div class="sub">${sub}</div></div>`;
      const due = A.es.dueCount(), td = A.toeicInfo.due(), dl = A.toeicInfo.daysLeft();
      return `<div class="grid g2">
      ${card('finance', '💳', 'Được tiêu hôm nay', safe === null ? 'Đặt ngân sách' : U.vnd(safe), `Tổng tài sản ${U.vnd(total)} · chi tháng ${U.vnd(st.out)}`)}
      ${card('gym', '🏋️', 'Gym hôm nay', gl && gl.done ? '✓ Đã tập ' + E(gl.type) : E(gp), `Tuần này ${A.gym.weekDone(t)}/${s.gym.goal} buổi · chuỗi ${A.gym.gymStreak()} tuần`)}
      ${card('spanish', '🇪🇸', 'Tiếng Tây Ban Nha', due + ' thẻ cần ôn', `Chuỗi ${U.streakNow('es')} ngày · đã học ${A.es.learned()}/${A.es.total} từ`)}
      ${card('toeic', '📘', 'TOEIC', td + ' thẻ cần ôn', dl === null ? 'Chưa đặt ngày thi' : dl > 0 ? 'Còn ' + dl + ' ngày đến kỳ thi' : 'Đã đến/qua ngày thi')}
      ${card('timesheet', '🗓️', 'Chấm công hôm nay', tsN ? tsN + ' tiết' : 'Không có', 'Lương tháng dự kiến ' + U.vnd(A.timesheetStats(ym).total))}
      ${card('goals', '🎯', 'Mục tiêu', s.goals.filter(g => !g.completed).length + ' đang mở', s.goals.filter(g => g.completed).length + ' đã hoàn thành')}</div>
      <form data-form="quick" class="card row" style="margin-top:12px"><input name="q" class="grow" placeholder="Ghi nhanh chi tiêu: cf 35k momo" autocomplete="off" required><button class="btn p">Ghi</button></form>`;
    },
    on: {
      quick: d => { A.mods.finance.on.quick(d); }
    }
  };
})(window.A);
