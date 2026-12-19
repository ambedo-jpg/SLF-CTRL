// Cloud sync via a secret GitHub Gist. "Login" = a GitHub token with the `gist` scope.
// Strategy: last-write-wins on state.updatedAt, with a local backup before remote data replaces local.
(function (A) {
  const CFG_KEY = 'ambedo_sync';
  const FILE = 'ambedo-data.json';
  const API = 'https://api.github.com';
  const DEBOUNCE = 2000;

  let cfg = {};
  try { cfg = JSON.parse(localStorage.getItem(CFG_KEY)) || {}; } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} };

  let status = cfg.token ? 'idle' : 'off', lastError = '', busy = false, again = false, timer = null;

  function setStatus(s, err) {
    status = s; lastError = err || '';
    const b = document.getElementById('sync-btn');
    if (b) {
      b.dataset.state = s;
      b.title = A.t('sync_st_' + s) + (lastError ? ' · ' + lastError : '');
      b.setAttribute('aria-label', b.title);
    }
    const el = document.getElementById('sync-status');
    if (el) el.textContent = statusText();
  }
  function statusText() {
    const t = A.t('sync_st_' + status);
    if (status === 'error') return t + ': ' + lastError;
    if (cfg.lastSync) return t + ' · ' + A.t('sync_last', new Date(cfg.lastSync).toLocaleString(A.lang() === 'en' ? 'en-US' : 'vi-VN', { hour12: false }));
    return t;
  }

  async function gh(path, opts) {
    opts = opts || {};
    const res = await fetch(path.startsWith('http') ? path : API + path, {
      method: opts.method || 'GET',
      cache: 'no-store',
      headers: Object.assign({
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + (opts.token || cfg.token)
      }, opts.body ? { 'Content-Type': 'application/json' } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    if (!res.ok) {
      const msg = res.status === 401 ? A.t('sync_err_401') : res.status === 404 ? A.t('sync_err_404') : res.status === 403 ? A.t('sync_err_403') : 'HTTP ' + res.status;
      const err = new Error(msg); err.status = res.status; throw err;
    }
    return res.json();
  }

  function payload() {
    const data = Object.assign({}, A.state);
    delete data.tab; delete data.month;
    return JSON.stringify({ app: 'ambedo', schema: 1, updatedAt: A.state.updatedAt || 0, device: navigator.userAgent.slice(0, 80), data });
  }

  async function pull() {
    const g = await gh('/gists/' + cfg.gistId);
    const f = g.files && g.files[FILE];
    if (!f) return null;
    let text = f.content;
    if (f.truncated) text = await (await fetch(f.raw_url, { cache: 'no-store' })).text();
    try {
      const o = JSON.parse(text);
      return o && o.data ? o : null;
    } catch (e) { return null; }
  }
  async function push() {
    await gh('/gists/' + cfg.gistId, { method: 'PATCH', body: { files: { [FILE]: { content: payload() } } } });
  }

  function adopt(remote) {
    A.adoptRemote(remote.data);
    A.render();
    A.toast(A.t('sync_pulled'));
  }

  async function sync() {
    if (!cfg.token || !cfg.gistId) return;
    if (busy) { again = true; return; }
    if (!navigator.onLine) return setStatus('offline');
    busy = true; setStatus('syncing');
    try {
      const remote = await pull();
      const local = A.state.updatedAt || 0;
      if (!remote) await push();
      else if (remote.updatedAt > local) adopt(remote);
      else if (local > remote.updatedAt) await push();
      cfg.lastSync = Date.now(); saveCfg();
      setStatus('ok');
    } catch (e) {
      setStatus('error', e.message);
      if (e.status === 401) { A.toast(A.t('sync_err_401')); }
    }
    busy = false;
    if (again) { again = false; sync(); }
  }

  function schedule() {
    if (!cfg.token) return;
    clearTimeout(timer);
    setStatus('pending');
    timer = setTimeout(sync, DEBOUNCE);
  }

  async function login(token) {
    token = (token || '').trim();
    if (!token) throw new Error(A.t('sync_err_empty'));
    setStatus('syncing');
    try {
      const user = await gh('/user', { token });
      const gists = await gh('/gists?per_page=100', { token });
      const found = gists.find(g => g.files && g.files[FILE]);
      cfg = { token, login: user.login, avatar: user.avatar_url, gistId: found ? found.id : '' };
      if (found) {
        const remote = await pull();
        if (remote) {
          const when = new Date(remote.updatedAt).toLocaleString(A.lang() === 'en' ? 'en-US' : 'vi-VN', { hour12: false });
          if (A.isPristine() || confirm(A.t('sync_conflict', when))) adopt(remote);
          else await push();
        } else await push();
      } else {
        const g = await gh('/gists', {
          method: 'POST',
          body: { description: 'Ambedo sync (private data, do not delete)', public: false, files: { [FILE]: { content: payload() } } }
        });
        cfg.gistId = g.id;
      }
      cfg.lastSync = Date.now(); saveCfg();
      setStatus('ok');
      A.toast(A.t('sync_hello', user.login));
    } catch (e) {
      if (!cfg.gistId) cfg = {};
      saveCfg();
      setStatus(cfg.token ? 'error' : 'off', e.message);
      throw e;
    }
  }

  function logout(wipe) {
    clearTimeout(timer);
    cfg = {}; saveCfg();
    setStatus('off');
    if (wipe) { A.reset(); A.state.tab = 'home'; A.save(); }
  }

  A.sync = {
    schedule, sync, login, logout, statusText,
    get user() { return cfg.token ? { login: cfg.login, avatar: cfg.avatar, gistId: cfg.gistId } : null; },
    get status() { return status; },
    refreshBadge: () => setStatus(status, lastError)
  };

  // Pull on start, when coming back to the app (phone), and when the network returns.
  window.addEventListener('load', () => { if (cfg.token) sync(); });
  document.addEventListener('visibilitychange', () => {
    if (!cfg.token) return;
    if (document.visibilityState === 'visible') sync();
    else if (status === 'pending') { clearTimeout(timer); sync(); } // flush edits before the app is backgrounded
  });
  window.addEventListener('online', () => { if (cfg.token) sync(); });
  window.addEventListener('offline', () => { if (cfg.token) setStatus('offline'); });
})(window.A);
