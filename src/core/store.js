// Store: state + localStorage + migration từ bản cũ (v2.x). Không còn PIN.
window.A = window.A || { mods: {}, util: {} };
(function (A) {
  const KEY = 'ambedo_v3';
  const OLD_KEYS = ['gh_vault_pro_plain_v2'];
  const pad = n => String(n).padStart(2, '0');
  const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ds(new Date());

  function defaults() {
    return {
      v: 3, owner: 'Gia Hưng', theme: 'auto', tab: 'home', month: today().slice(0, 7),
      wallets: [
        { id: 'bank', name: 'Ngân hàng', initialBalance: 0 },
        { id: 'momo', name: 'MoMo', initialBalance: 0 },
        { id: 'cash', name: 'Tiền mặt', initialBalance: 0 }
      ],
      transactions: [], monthlyBudgets: {}, subscriptions: [], debts: [], transfers: [],
      rates: { school: 50000, club: 200000, sub: 80000, ta: 25000 },
      monthlyExtras: {}, timesheet: {}, goals: [],
      gym: { plan: { 1: 'Push', 2: 'Pull', 3: 'Nghỉ', 4: 'Legs', 5: 'Upper', 6: 'Cardio', 0: 'Nghỉ' }, logs: {}, body: [], goal: 3 },
      es: { cards: {}, done: {}, daily: 10, streak: 0, last: '', xp: 0, history: {} },
      toeic: { cards: {}, target: 600, examDate: '', scores: [], errors: [], daily: 10, last: '', streak: 0, history: {}, qdone: {} },
      pins: []
    };
  }

  function merge(base, raw) {
    const m = Object.assign({}, base, raw);
    ['gym', 'es', 'toeic', 'rates'].forEach(k => m[k] = Object.assign({}, base[k], (raw && raw[k]) || {}));
    delete m.cloudSync; delete m.migrationHistory;
    return m;
  }

  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!raw) {
      for (const k of OLD_KEYS) {
        try { const o = JSON.parse(localStorage.getItem(k)); if (o) { raw = o; break; } } catch (e) {}
      }
      if (raw) { raw.tab = 'home'; raw.month = today().slice(0, 7); }
    }
    return merge(defaults(), raw);
  }

  A.state = load();
  A.save = () => { try { localStorage.setItem(KEY, JSON.stringify(A.state)); } catch (e) { A.toast('Không lưu được dữ liệu'); } };
  A.reset = () => { A.state = merge(defaults(), null); A.save(); };
  A.importJSON = txt => { const o = JSON.parse(txt); A.state = merge(defaults(), o); A.state.tab = 'settings'; A.save(); };

  const U = A.util;
  U.pad = pad; U.ds = ds; U.today = today;
  U.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.vnd = n => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + 'đ';
  U.addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ds(d); };
  U.monthShift = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  U.monthLabel = ym => { const [y, m] = ym.split('-'); return `Tháng ${Number(m)}/${y}`; };
  U.dow = s => new Date(s + 'T00:00:00').getDay();
  // lưới lịch 7 cột, bắt đầu từ Thứ 2
  U.monthGrid = ym => {
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const off = (first.getDay() + 6) % 7;
    const n = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = -off; i < Math.ceil((off + n) / 7) * 7 - off; i++) {
      const d = new Date(y, m - 1, 1 + i);
      cells.push({ date: ds(d), day: d.getDate(), inMonth: d.getMonth() === m - 1 });
    }
    return cells;
  };
  U.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.speak = (text, lang) => {
    try {
      if (!window.speechSynthesis) return A.toast('Trình duyệt không hỗ trợ đọc');
      const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'es-ES'; u.rate = 0.85;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  };

  // SM-2 rút gọn. q: 0 quên / 3 khó / 4 tốt / 5 dễ
  U.srsReview = (store, id, q) => {
    const c = store[id] || { ef: 2.5, n: 0, iv: 0, due: today(), seen: 0 };
    c.seen++;
    if (q < 3) { c.n = 0; c.iv = 1; }
    else {
      c.n++; c.iv = c.n === 1 ? 1 : c.n === 2 ? 3 : Math.round(c.iv * c.ef);
      c.ef = Math.max(1.3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    }
    c.due = q < 3 ? today() : U.addDays(today(), c.iv);
    store[id] = c; return c;
  };
  U.dueIds = (store, ids, limitNew) => {
    const t = today(); const due = [], fresh = [];
    ids.forEach(id => { const c = store[id]; if (!c) fresh.push(id); else if (c.due <= t) due.push(id); });
    return due.concat(fresh.slice(0, limitNew));
  };
  U.bump = (key, xp) => { // streak học mỗi ngày
    const s = A.state[key]; const t = today();
    s.history[t] = (s.history[t] || 0) + (xp || 1);
    if (s.last !== t) { s.streak = s.last === U.addDays(t, -1) ? s.streak + 1 : 1; s.last = t; }
    if (key === 'es') s.xp += xp || 1;
  };
  U.streakNow = key => { const s = A.state[key]; return (s.last === today() || s.last === U.addDays(today(), -1)) ? s.streak : 0; };
})(window.A);
