// Store: state + localStorage + migration + rolling 3-version JSON backups.
window.A = window.A || { mods: {}, util: {} };
(function (A) {
  const APP_VERSION = '3.9.1';
  const KEY = 'ambedo_v3';
  const BACKUP_KEY = 'ambedo_backups_v3';
  const OLD_KEYS = ['gh_vault_pro_plain_v2'];
  const MAX_BACKUPS = 3;

  const pad = n => String(n).padStart(2, '0');
  const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ds(new Date());
  A.APP_VERSION = APP_VERSION;

  function defaults() {
    return {
      v: 3, appVersion: APP_VERSION, owner: 'Gia Hưng', updatedAt: 0,
      lang: 'vi', theme: 'light', accent: '', glass: true,
      glassOpts: { bg: 'ghibli', bgUrl: '', opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 },
      uiPrefs: { density: 'cozy', font: 'sans', cardStyle: 'glass' },
      homePrefs: {
        order: ['finance', 'gym', 'books', 'schedule', 'timesheet', 'spanish', 'toeic', 'goals', 'quote', 'music'],
        hidden: [],
        showHero: true, showCharts: true, showQuick: true
      },
      tabMeta: {}, tabOrder: [], hiddenTabs: [],
      tab: 'home', month: today().slice(0, 7),
      wallets: [
        { id: 'bank', name: 'Ngân hàng', initialBalance: 0 },
        { id: 'momo', name: 'MoMo', initialBalance: 0 },
        { id: 'cash', name: 'Tiền mặt', initialBalance: 0 }
      ],
      transactions: [], monthlyBudgets: {}, catBudgets: {}, customCats: [], hiddenCats: [], subscriptions: [], debts: [], transfers: [],
      rates: { school: 50000, club: 200000, sub: 80000, ta: 25000 },
      monthlyExtras: {}, timesheet: {}, goals: [], diary: [], schedule: [], scheduleDone: {}, schedulePrefs: {},
      diaryPrefs: { paper: 'lined', font: 'patrick', fontSize: 16 },
      wardrobe: { items: [], outfits: [], wishlist: [] },
      books: { items: [], movies: [], music: [], activeTab: 'books', prefs: { theme: 'sepia', viewMode: 'spread', scale: 1, fit: 'page', sidebarOpen: true, sidebarTab: 'toc', bgMusicId: '', libLayout: 'grid' } },
      gym: {
        plan: { 1: 'Push', 2: 'Pull', 3: 'Nghỉ', 4: 'Legs', 5: 'Upper', 6: 'Cardio', 0: 'Nghỉ' },
        logs: {}, body: [], goal: 3,
        customTypes: [], hiddenTypes: [], templates: {},
        stepTarget: 8000, waterTarget: 2500, daily: {}
      },
      es: { cards: {}, done: {}, daily: 10, streak: 0, last: '', xp: 0, history: {} },
      toeic: { cards: {}, target: 600, examDate: '', scores: [], errors: [], daily: 10, last: '', streak: 0, history: {}, qdone: {} },
      pins: []
    };
  }

  function merge(base, raw) {
    const m = Object.assign({}, base, raw);
    ['gym', 'es', 'toeic', 'rates'].forEach(k => m[k] = Object.assign({}, base[k], (raw && raw[k]) || {}));
    if (!m.gym.plan) m.gym.plan = base.gym.plan;
    if (!m.gym.daily) m.gym.daily = {};
    if (!m.gym.customTypes) m.gym.customTypes = [];
    if (!m.gym.hiddenTypes) m.gym.hiddenTypes = [];
    if (!m.gym.templates) m.gym.templates = {};
    if (!m.tabMeta || typeof m.tabMeta !== 'object') m.tabMeta = {};
    if (!Array.isArray(m.tabOrder)) m.tabOrder = [];
    if (!Array.isArray(m.hiddenTabs)) m.hiddenTabs = [];
    if (!Array.isArray(m.customCats)) m.customCats = [];
    if (!Array.isArray(m.hiddenCats)) m.hiddenCats = [];
    if (!m.catBudgets || typeof m.catBudgets !== 'object') m.catBudgets = {};
    if (!Array.isArray(m.diary)) m.diary = [];
    if (!Array.isArray(m.schedule)) m.schedule = [];
    if (!m.scheduleDone || typeof m.scheduleDone !== 'object') m.scheduleDone = {};
    if (!m.schedulePrefs || typeof m.schedulePrefs !== 'object') m.schedulePrefs = {};
    if (m.glass === undefined) m.glass = true;
    m.glassOpts = Object.assign({ bg: 'ghibli', bgUrl: '', opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 }, (raw && raw.glassOpts) || {});
    m.uiPrefs = Object.assign({ density: 'cozy', font: 'sans', cardStyle: 'glass' }, (raw && raw.uiPrefs) || {});
    m.homePrefs = Object.assign({
      order: ['finance', 'gym', 'books', 'schedule', 'timesheet', 'spanish', 'toeic', 'goals', 'quote', 'music'],
      hidden: [], showHero: true, showCharts: true, showQuick: true
    }, (raw && raw.homePrefs) || {});
    if (!Array.isArray(m.homePrefs.order)) m.homePrefs.order = ['finance', 'gym', 'books', 'schedule', 'timesheet', 'spanish', 'toeic', 'goals', 'quote', 'music'];
    if (!Array.isArray(m.homePrefs.hidden)) m.homePrefs.hidden = [];
    m.diaryPrefs = Object.assign({ paper: 'lined', font: 'patrick', fontSize: 16 }, (raw && raw.diaryPrefs) || {});
    m.wardrobe = Object.assign({ items: [], outfits: [], wishlist: [] }, (raw && raw.wardrobe) || {});
    if (!Array.isArray(m.wardrobe.items)) m.wardrobe.items = [];
    if (!Array.isArray(m.wardrobe.outfits)) m.wardrobe.outfits = [];
    if (!Array.isArray(m.wardrobe.wishlist)) m.wardrobe.wishlist = [];
    m.books = Object.assign({ items: [], movies: [], music: [], activeTab: 'books', prefs: {} }, (raw && raw.books) || {});
    if (!Array.isArray(m.books.items)) m.books.items = [];
    if (!Array.isArray(m.books.movies)) m.books.movies = [];
    if (!Array.isArray(m.books.music)) m.books.music = [];
    if (!m.books.activeTab) m.books.activeTab = 'books';
    m.books.prefs = Object.assign({ theme: 'sepia', viewMode: 'spread', scale: 1, fit: 'page', sidebarOpen: true, sidebarTab: 'toc', bgMusicId: '', libLayout: 'grid' }, (raw && raw.books && raw.books.prefs) || {});
    m.appVersion = APP_VERSION;
    delete m.cloudSync; delete m.migrationHistory;
    return m;
  }

  // Rolling 3-version JSON backups. Kept in IndexedDB so they don't eat the ~5MB localStorage quota
  // that the main data needs. In-memory cache keeps reads synchronous; localStorage is only a fallback.
  const sortBk = list => list.sort((a, b) => b.ts - a.ts).slice(0, MAX_BACKUPS);
  function readLSBackups() {
    try { const arr = JSON.parse(localStorage.getItem(BACKUP_KEY)); return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
  }
  let bkCache = sortBk(readLSBackups()), bkDB = null;
  function idbPut(list) {
    try { bkDB.transaction('kv', 'readwrite').objectStore('kv').put(list, 'backups'); } catch (e) {}
  }
  try {
    const req = indexedDB.open('ambedo', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => {
      bkDB = req.result;
      const get = bkDB.transaction('kv').objectStore('kv').get('backups');
      get.onsuccess = () => {
        const fromDB = Array.isArray(get.result) ? get.result : [];
        const seen = new Set(fromDB.map(b => b.id));
        bkCache = sortBk(fromDB.concat(bkCache.filter(b => !seen.has(b.id))));
        idbPut(bkCache);
        localStorage.removeItem(BACKUP_KEY);
        if (A.state && A.state.tab === 'settings' && A.render) A.render();
      };
    };
  } catch (e) {}
  function readBackups() { return bkCache.slice(); }
  function writeBackups(list) {
    bkCache = sortBk(list.slice());
    if (bkDB) idbPut(bkCache);
    else { try { localStorage.setItem(BACKUP_KEY, JSON.stringify(bkCache)); } catch (e) {} }
  }
  function dataSignature(obj) {
    if (!obj) return '';
    const copy = Object.assign({}, obj);
    delete copy.tab; delete copy.month; delete copy.updatedAt;
    return JSON.stringify(copy);
  }
  // Replace whole state (restore/import/sync). touch=true marks it as the newest edit.
  function replaceState(obj, tab, touch) {
    const keep = A.state ? { tab: A.state.tab, month: A.state.month } : {};
    A.state = merge(defaults(), obj);
    A.state.tab = tab || keep.tab || 'home';
    A.state.month = keep.month || A.state.month;
    if (touch) A.state.updatedAt = Date.now();
    lastSig = dataSignature(A.state);
    try { localStorage.setItem(KEY, JSON.stringify(A.state)); } catch (e) {}
  }
  function pushBackup(obj, reason, verOverride) {
    if (!obj) return;
    const json = JSON.stringify(obj, null, 2);
    const list = readBackups();
    const now = Date.now();
    const ver = verOverride || obj.appVersion || APP_VERSION;
    // Coalesce rapid auto-saves within 60s so 3 slots cover distinct updates
    if (reason === 'auto' && list.length && list[0].reason === 'auto' && list[0].version === ver && (now - list[0].ts) < 60000) {
      list[0].ts = now;
      list[0].data = json;
      list[0].size = json.length;
    } else {
      list.unshift({
        id: 'bk_' + now.toString(36) + Math.random().toString(36).slice(2, 5),
        version: ver, ts: now, reason: reason || 'auto', size: json.length, data: json
      });
    }
    writeBackups(list.slice(0, MAX_BACKUPS));
  }

  A.backups = {
    list: readBackups,
    push: (reason) => pushBackup(A.state, reason || 'manual', APP_VERSION),
    download: (id) => {
      const item = readBackups().find(x => x.id === id);
      if (!item) return;
      const d = new Date(item.ts);
      const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
      const b = new Blob([item.data], { type: 'application/json' });
      const a = document.createElement('a');
      const url = URL.createObjectURL(b);
      a.href = url;
      a.download = `ambedo-v${item.version}-${stamp}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    restore: (id) => {
      const item = readBackups().find(x => x.id === id);
      if (!item) return false;
      pushBackup(A.state, 'pre_restore', APP_VERSION);
      replaceState(JSON.parse(item.data), 'settings', true);
      if (A.sync) A.sync.schedule();
      return true;
    }
  };

  let lastSig = '';
  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!raw) {
      for (const k of OLD_KEYS) {
        try { const o = JSON.parse(localStorage.getItem(k)); if (o) { raw = o; break; } } catch (e) {}
      }
      if (raw) { raw.tab = 'home'; raw.month = today().slice(0, 7); }
    }
    if (raw && raw.appVersion !== APP_VERSION) {
      pushBackup(raw, 'update', raw.appVersion || '3.0.0');
    }
    const merged = merge(defaults(), raw);
    lastSig = dataSignature(merged);
    // Ensure at least one initial snapshot exists if user already has data
    if (raw && !readBackups().length) {
      pushBackup(merged, 'auto', APP_VERSION);
    }
    return merged;
  }

  A.state = load();
  A.save = (reason) => {
    try {
      const sig = dataSignature(A.state), changed = sig !== lastSig;
      if (changed) A.state.updatedAt = Date.now();
      localStorage.setItem(KEY, JSON.stringify(A.state));
      if (changed) {
        lastSig = sig;
        pushBackup(A.state, reason || 'auto', APP_VERSION);
        if (A.sync) A.sync.schedule();
      }
    } catch (e) { A.toast(A.t ? A.t('save_err') : 'Không lưu được dữ liệu'); }
  };
  A.reset = () => {
    pushBackup(A.state, 'pre_reset', APP_VERSION);
    replaceState(null, 'settings', true);
    if (A.sync) A.sync.schedule();
  };
  A.importJSON = txt => {
    const o = JSON.parse(txt);
    pushBackup(A.state, 'pre_import', APP_VERSION);
    replaceState(o, 'settings', true);
    if (A.sync) A.sync.schedule();
  };
  // Used by cloud sync: adopt remote data without marking it as a new local edit.
  A.adoptRemote = obj => {
    pushBackup(A.state, 'pre_sync', APP_VERSION);
    replaceState(obj, null, false);
  };
  A.dataSignature = () => dataSignature(A.state);
  A.isPristine = () => dataSignature(A.state) === dataSignature(merge(defaults(), null));

  const U = A.util;
  U.pad = pad; U.ds = ds; U.today = today;
  U.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.vnd = n => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + 'đ';
  U.addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ds(d); };
  U.monthShift = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  U.monthLabel = ym => { const [y, m] = ym.split('-'); return A.t ? A.t('month_lbl', Number(m), y) : `Tháng ${Number(m)}/${y}`; };
  U.dow = s => new Date(s + 'T00:00:00').getDay();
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
      if (!window.speechSynthesis) return A.toast(A.t('no_speech'));
      const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'es-ES'; u.rate = 0.85;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  };

  // SM-2 rút gọn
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
  U.bump = (key, xp) => {
    const s = A.state[key]; const t = today();
    s.history[t] = (s.history[t] || 0) + (xp || 1);
    if (s.last !== t) { s.streak = s.last === U.addDays(t, -1) ? s.streak + 1 : 1; s.last = t; }
    if (key === 'es') s.xp += xp || 1;
  };
  U.streakNow = key => { const s = A.state[key]; return (s.last === today() || s.last === U.addDays(today(), -1)) ? s.streak : 0; };
})(window.A);
