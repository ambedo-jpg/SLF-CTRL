// UI shell: sidebar, router, theme engine, icons, toast, command palette (Ctrl/Cmd+K), celebrations
(function (A) {
  const U = A.util, $ = s => document.querySelector(s), E = U.esc;
  const GROUPS = [
    { id: 'main', key: 'grp_main' },
    { id: 'money', key: 'grp_money' },
    { id: 'work', key: 'grp_work' },
    { id: 'life', key: 'grp_life' },
    { id: 'learn', key: 'grp_learn' },
    { id: 'sys', key: 'grp_sys' }
  ];
  A.THEMES = [
    { id: 'auto', name: 'Auto', preview: ['#fafafa', '#111113', '#ea580c'] },
    { id: 'light', name: 'Paper', preview: ['#fafafa', '#ffffff', '#ea580c'] },
    { id: 'sand', name: 'Sand', preview: ['#f6f3ec', '#fffdf8', '#c2410c'] },
    { id: 'mint', name: 'Mint', preview: ['#f2f7f4', '#ffffff', '#059669'] },
    { id: 'rose', name: 'Rose', preview: ['#fdf4f5', '#ffffff', '#e11d48'] },
    { id: 'mono', name: 'Mono', preview: ['#f5f5f5', '#ffffff', '#18181b'] },
    { id: 'dark', name: 'Obsidian', preview: ['#0a0a0c', '#141417', '#fb923c'] },
    { id: 'midnight', name: 'Midnight', preview: ['#0b1120', '#111a2e', '#38bdf8'] },
    { id: 'forest', name: 'Forest', preview: ['#0b1510', '#122119', '#34d399'] },
    { id: 'sunset', name: 'Espresso', preview: ['#14100e', '#1e1815', '#f97316'] }
  ];
  const DARK = ['dark', 'midnight', 'forest', 'sunset'];
  A.groups = GROUPS;

  // ---- Icons (Lucide-style, stroke = currentColor) ----
  const ICONS = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    dumbbell: '<path d="M6 5v14M18 5v14M3 8v8M21 8v8M6 12h12"/>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
    library: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>'
  };
  A.svg = (name, size) => `<svg class="i" width="${size || 18}" height="${size || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const MOD_ICON = { home: 'home', finance: 'wallet', timesheet: 'calendar', goals: 'target', schedule: 'clock', diary: 'pen', gym: 'dumbbell', wardrobe: 'shirt', people: 'users', books: 'library', spanish: 'languages', toeic: 'book', settings: 'sliders' };

  // ---- Device-local UI prefs (not synced) ----
  const UI_KEY = 'ambedo_ui';
  let ui = {};
  try { ui = JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch (e) {}
  ui.closedGroups = ui.closedGroups || {};
  A.ui = ui;
  A.saveUI = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) {} };
  A.closedGroups = ui.closedGroups;

  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Toast (optionally with an action button) ----
  A.toast = (msg, action) => {
    const t = $('#toast'); if (!t) return;
    t.innerHTML = `<span>${E(msg)}</span>${action ? `<button type="button" class="toast-act">${E(action.label)}</button>` : ''}`;
    t.classList.toggle('has-act', !!action);
    if (action) t.querySelector('button').onclick = () => { t.classList.remove('show'); action.run(); };
    t.classList.add('show');
    clearTimeout(A._tt);
    A._tt = setTimeout(() => t.classList.remove('show'), action ? 10000 : 2200);
  };

  // ---- Celebration: confetti burst + haptic ----
  A.celebrate = () => {
    try { navigator.vibrate && navigator.vibrate([18, 40, 18]); } catch (e) {}
    if (reduceMotion()) return;
    const c = document.createElement('canvas');
    c.className = 'confetti';
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    const acc = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#ea580c';
    const colors = [acc, '#facc15', '#22c55e', '#38bdf8', '#f472b6'];
    const P = Array.from({ length: 110 }, () => ({
      x: innerWidth / 2, y: innerHeight * 0.38,
      vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 13 - 4,
      s: Math.random() * 6 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35,
      c: colors[(Math.random() * colors.length) | 0]
    }));
    const t0 = performance.now();
    (function frame(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(p => {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (now - t0 < 1800) requestAnimationFrame(frame); else c.remove();
    })(t0);
  };

  const mod = () => A.mods[A.state.tab] || A.mods.home;
  const list = () => {
    const order = (A.state && A.state.tabOrder) || [];
    const arr = Object.values(A.mods);
    return arr.sort((a, b) => {
      const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      if (ia !== -1 || ib !== -1) {
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }
      return a.order - b.order;
    });
  };
  const isTabVisible = id => id === 'settings' || !((A.state && A.state.hiddenTabs) || []).includes(id);
  A.orderedMods = list;
  A.isTabVisible = isTabVisible;

  A.tabInfo = m => {
    const custom = (A.state.tabMeta && A.state.tabMeta[m.id]) || {};
    const defLabel = A.t('tab_' + m.id);
    const defShort = A.t('tab_' + m.id + '_s');
    const en = A.lang() === 'en';
    const fallbackLabel = (en && m.labelEn) ? m.labelEn : m.label;
    const fallbackShort = (en && m.shortEn) ? m.shortEn : (m.short || fallbackLabel);
    const label = (custom.label && custom.label.trim()) || (defLabel !== 'tab_' + m.id ? defLabel : fallbackLabel);
    const short = (custom.label && custom.label.trim()) || (defShort !== 'tab_' + m.id + '_s' ? defShort : fallbackShort);
    const icon = (custom.icon && custom.icon.trim()) || m.icon;
    return { icon, label, short };
  };
  // HTML icon for a module: user's custom emoji wins, otherwise the built-in SVG.
  A.tabIcon = (m, size) => {
    const custom = A.state.tabMeta && A.state.tabMeta[m.id] && A.state.tabMeta[m.id].icon && A.state.tabMeta[m.id].icon.trim();
    if (custom) return `<span class="emo">${E(custom)}</span>`;
    return MOD_ICON[m.id] ? A.svg(MOD_ICON[m.id], size) : `<span class="emo">${E(m.icon)}</span>`;
  };

  const resolvedTheme = () => {
    const t = A.state.theme || 'light';
    return t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
  };
  A.isDark = () => DARK.includes(resolvedTheme());

  const BG_PRESETS = {
    ghibli: 'assets/images/bg-ghibli-forest.jpg',
    hills: 'assets/images/bg-misty-hills.jpg',
    night: 'assets/images/bg-night-canopy.jpg',
    photo: 'assets/images/forest-bg.jpg'
  };
  let customBgUrl = '';

  function openBgDB() {
    return new Promise((res, rej) => {
      try {
        const req = indexedDB.open('ambedo_bg', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('bg');
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      } catch (e) { rej(e); }
    });
  }
  A.bg = {
    presets: BG_PRESETS,
    hasCustom: () => !!customBgUrl,
    customUrl: () => customBgUrl,
    async saveUpload(file) {
      const dataUrl = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(r.error);
        r.readAsDataURL(file);
      });
      const db = await openBgDB();
      await new Promise((res, rej) => {
        const tx = db.transaction('bg', 'readwrite');
        tx.objectStore('bg').put(dataUrl, 'wallpaper');
        tx.oncomplete = res; tx.onerror = () => rej(tx.error);
      });
      customBgUrl = dataUrl;
    },
    async removeUpload() {
      customBgUrl = '';
      try {
        const db = await openBgDB();
        await new Promise(res => {
          const tx = db.transaction('bg', 'readwrite');
          tx.objectStore('bg').delete('wallpaper');
          tx.oncomplete = res; tx.onerror = res;
        });
      } catch (e) {}
    }
  };
  openBgDB().then(db => {
    const req = db.transaction('bg').objectStore('bg').get('wallpaper');
    req.onsuccess = () => {
      if (typeof req.result === 'string' && req.result) {
        customBgUrl = req.result;
        if (A.applyGlass) A.applyGlass();
        if (A.state && A.state.tab === 'settings' && A.render) A.render();
      }
    };
  }).catch(() => {});

  function applyGlass() {
    const root = document.documentElement;
    const on = A.state.glass !== false;
    root.classList.toggle('glass', on);
    const o = Object.assign({ bg: 'ghibli', bgUrl: '', opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 }, A.state.glassOpts || {});
    const alpha = Math.max(0.15, Math.min(0.95, (Number(o.opacity) || 66) / 100));
    root.style.setProperty('--glass-alpha', String(alpha));
    root.style.setProperty('--glass-alpha-soft', String(Math.max(0.1, alpha - 0.14).toFixed(2)));
    root.style.setProperty('--glass-alpha-hi', String(Math.min(0.96, alpha + 0.08).toFixed(2)));
    root.style.setProperty('--glass-blur', `${Math.max(0, Math.min(32, Number(o.blur) || 0))}px`);
    root.style.setProperty('--glass-sat', `${Math.max(100, Math.min(220, Number(o.sat) || 100))}%`);
    root.style.setProperty('--bg-dim', String(Math.max(0, Math.min(0.75, (Number(o.dim) || 0) / 100))));
    root.style.setProperty('--bg-blur', `${Math.max(0, Math.min(14, Number(o.bgBlur) || 0))}px`);
    root.style.setProperty('--r', `${Math.max(6, Math.min(24, Number(o.radius) || 14))}px`);

    let img = 'none';
    const absUrl = p => { try { return new URL(p, document.baseURI).href; } catch (_) { return p; } };
    if (on) {
      if (o.bg === 'upload' && customBgUrl) img = `url("${customBgUrl}")`;
      else if (o.bg === 'url' && /^https?:\/\//i.test(String(o.bgUrl || '').trim())) img = `url("${String(o.bgUrl).trim().replace(/"/g, '\\"')}")`;
      else if (o.bg === 'none') img = 'none';
      else if (BG_PRESETS[o.bg]) img = `url("${absUrl(BG_PRESETS[o.bg])}")`;
      else img = `url("${absUrl(BG_PRESETS.ghibli)}")`;
    }
    root.style.setProperty('--bg-image', img);
    root.classList.toggle('no-bg-img', !on || img === 'none');
  }
  A.applyGlass = applyGlass;

  function applyTheme() {
    const resolved = resolvedTheme();
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.classList.toggle('dark', DARK.includes(resolved));
    const uip = Object.assign({ density: 'cozy', font: 'sans', cardStyle: 'glass' }, A.state.uiPrefs || {});
    root.dataset.density = uip.density || 'cozy';
    root.dataset.font = uip.font || 'sans';
    root.dataset.card = uip.cardStyle || 'glass';
    applyGlass();
    root.lang = A.lang();
    if (A.state.accent) {
      root.style.setProperty('--acc', A.state.accent);
      root.style.setProperty('--accbg', `color-mix(in srgb, ${A.state.accent} 14%, transparent)`);
    } else {
      root.style.removeProperty('--acc');
      root.style.removeProperty('--accbg');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || '#f8f8f9');
  }
  A.applyTheme = applyTheme;

  // Toggle between the last-used light theme and the last-used dark theme.
  A.toggleTheme = () => {
    const cur = resolvedTheme();
    if (DARK.includes(cur)) { ui.lastDark = cur; A.state.theme = ui.lastLight || 'light'; }
    else { ui.lastLight = cur; A.state.theme = ui.lastDark || 'dark'; }
    A.saveUI(); A.save();
    const th = A.THEMES.find(x => x.id === A.state.theme);
    A.toast(A.t('theme_changed', th ? th.name : A.state.theme));
    A.render();
  };

  // Rebuild the focused control after a full re-render so keyboard/typing flow isn't lost.
  function focusKey(el) {
    const view = $('#view');
    if (!el || el === document.body || !view || !view.contains(el)) return null;
    const attrs = ['name', 'data-chg', 'data-act', 'data-id', 'data-v', 'data-go'].filter(a => el.hasAttribute(a));
    if (!attrs.length) return null;
    return { sel: el.tagName.toLowerCase() + attrs.map(a => `[${a}="${CSS.escape(el.getAttribute(a))}"]`).join(''), start: el.selectionStart, end: el.selectionEnd };
  }

  A.render = () => {
    applyTheme();
    const cur = mod();
    const curInfo = A.tabInfo(cur);
    const fk = focusKey(document.activeElement);
    const appEl = $('#app');
    if (appEl) appEl.classList.toggle('side-collapsed', !!ui.sideCollapsed);
    const menuBtn = $('#menu');
    if (menuBtn) {
      const mLabel = `${A.t('side_toggle')} (Ctrl+\\)`;
      menuBtn.setAttribute('aria-label', mLabel);
      menuBtn.title = mLabel;
      menuBtn.setAttribute('aria-expanded', String(!ui.sideCollapsed));
    }
    const palBtn = $('#palette-btn');
    if (palBtn) {
      const isEn = A.lang() === 'en';
      palBtn.title = isEn ? 'Command palette (Ctrl+K) · Shortcuts (?)' : 'Bảng lệnh (Ctrl+K) · Phím tắt (?)';
    }
    $('#side .items-wrap').innerHTML = GROUPS.map(g => {
      const items = list().filter(m => m.group === g.id && isTabVisible(m.id));
      if (!items.length) return '';
      const closed = !!ui.closedGroups[g.id];
      return `<button type="button" class="grp ${closed ? 'closed' : ''}" data-grp="${g.id}" aria-expanded="${!closed}"><span>${E(A.t(g.key))}</span><span aria-hidden="true">${closed ? '+' : '–'}</span></button>
      <div class="items">${items.map(m => {
        const ti = A.tabInfo(m), on = m.id === cur.id;
        return `<button class="nav ${on ? 'on' : ''}" data-go="${m.id}" ${on ? 'aria-current="page"' : ''}><span class="ico">${A.tabIcon(m)}</span><span class="lbl">${E(ti.label)}</span></button>`;
      }).join('')}</div>`;
    }).join('');
    $('#bottom').innerHTML = list().filter(m => ['home', 'finance', 'gym', 'timesheet', 'settings'].includes(m.id) && isTabVisible(m.id)).slice(0, 5).map(m => {
      const ti = A.tabInfo(m), on = m.id === cur.id;
      return `<button class="${on ? 'on' : ''}" data-go="${m.id}" ${on ? 'aria-current="page"' : ''}><span>${A.tabIcon(m, 20)}</span><b>${E(ti.short)}</b></button>`;
    }).join('');
    $('#title').textContent = curInfo.label;
    const sub = typeof cur.subtitle === 'function' ? cur.subtitle() : (cur.subKey ? A.t(cur.subKey) : (cur.subtitle || ''));
    $('#subtitle').textContent = sub;
    document.title = curInfo.label + ' · Ambedo';
    const langBtn = $('#lang-btn');
    if (langBtn) langBtn.textContent = A.lang().toUpperCase();
    const themeBtn = $('#theme');
    if (themeBtn) { themeBtn.innerHTML = A.svg(A.isDark() ? 'sun' : 'moon', 16); themeBtn.title = A.t('theme_toggle'); themeBtn.setAttribute('aria-label', A.t('theme_toggle')); }
    const fab = $('#fab');
    if (fab) { fab.hidden = cur.id === 'settings'; fab.setAttribute('aria-label', A.t('fab_add')); }
    try {
      $('#view').innerHTML = cur.render();
      if (cur.after) cur.after();
    } catch (err) {
      console.error('Render error in', cur.id, err);
      $('#view').innerHTML = `<div class="card">
        <h2>${E(A.t('err_render_title'))}</h2>
        <p class="sub" style="margin:0 0 12px">${E(A.t('err_render_desc'))}</p>
        <div class="row">
          <button class="btn p" data-go="home">${E(A.t('err_go_home'))}</button>
          <button class="btn" data-go="settings">${E(A.t('err_go_settings'))}</button>
        </div>
      </div>`;
    }
    if (fk) {
      const el = $('#view').querySelector(fk.sel);
      if (el) { el.focus({ preventScroll: true }); try { if (fk.start != null) el.setSelectionRange(fk.start, fk.end); } catch (e) {} }
    }
    $('#side').classList.remove('open');
    document.body.classList.remove('side-open');
    if (A.sync) A.sync.refreshBadge();
  };

  A.go = id => {
    A.state.tab = id; A.save();
    const swap = () => { A.render(); window.scrollTo(0, 0); };
    if (document.startViewTransition && !reduceMotion()) document.startViewTransition(swap);
    else swap();
  };

  function run(fn, a, b) { if (!fn) return; const r = fn(a, b); if (r === 'save') A.save(); else if (r !== false) { A.save(); A.render(); } }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-grp]');
    if (g) { ui.closedGroups[g.dataset.grp] = !ui.closedGroups[g.dataset.grp]; A.saveUI(); return A.render(); }
    const go = e.target.closest('[data-go]');
    if (go) { closePalette(); return A.go(go.dataset.go); }
    if (e.target.closest('#menu')) {
      if (window.innerWidth <= 780) {
        const open = $('#side').classList.toggle('open');
        document.body.classList.toggle('side-open', open);
        return;
      }
      ui.sideCollapsed = !ui.sideCollapsed;
      A.saveUI();
      $('#app').classList.toggle('side-collapsed', ui.sideCollapsed);
      const mb = $('#menu'); if (mb) mb.setAttribute('aria-expanded', String(!ui.sideCollapsed));
      return;
    }
    if (e.target.closest('#side-backdrop')) {
      $('#side').classList.remove('open');
      document.body.classList.remove('side-open');
      return;
    }
    if (e.target.closest('#lang-btn')) {
      A.state.lang = A.lang() === 'vi' ? 'en' : 'vi';
      A.save(); A.toast(A.t('lang_changed')); return A.render();
    }
    if (e.target.closest('#theme')) return A.toggleTheme();
    if (e.target.closest('#palette-btn')) return openPalette();
    if (e.target.closest('#sync-btn')) {
      if (A.sync && A.sync.user) { A.sync.sync(); return; }
      return A.go('settings');
    }
    if (e.target.closest('#fab')) return quickAdd();
    const a = e.target.closest('[data-act]');
    if (a) {
      const fn = mod().on && mod().on[a.dataset.act];
      run(fn, a, e);
    }
  });
  document.addEventListener('change', e => {
    const a = e.target.closest('[data-chg]'); if (!a) return;
    const fn = mod().on && mod().on[a.dataset.chg];
    run(fn, a, e);
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]'); if (!f) return;
    e.preventDefault();
    const fn = mod().on && mod().on[f.dataset.form];
    const data = Object.fromEntries(new FormData(f).entries());
    run(fn, data, f);
  });

  function quickAdd() {
    const focusQuick = () => { const q = $('#view [name="q"]'); if (q) { q.focus(); q.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); } };
    if (A.state.tab !== 'home' && A.state.tab !== 'finance') { A.go('home'); setTimeout(focusQuick, 60); }
    else focusQuick();
  }

  function toggleSide() {
    if (window.innerWidth <= 780) {
      const open = $('#side').classList.toggle('open');
      document.body.classList.toggle('side-open', open);
      return;
    }
    ui.sideCollapsed = !ui.sideCollapsed;
    A.saveUI();
    $('#app').classList.toggle('side-collapsed', ui.sideCollapsed);
    const mb = $('#menu'); if (mb) mb.setAttribute('aria-expanded', String(!ui.sideCollapsed));
  }
  function focusQuickOrSearch() {
    const inp = $('#view input[type="search"], #view input[name="q"], #view input[placeholder*="Tìm"], #view input[placeholder*="Search"], #view form input:not([type="hidden"]):not([type="checkbox"]):not([type="date"]):not([type="number"])');
    if (inp) { inp.focus(); inp.select && inp.select(); inp.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); }
    else openPalette();
  }
  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }
  function closeShortcutsModal(skipRestore) {
    const m = $('#kbd-modal'); if (!m) return;
    const prev = m._prev; m.remove();
    if (!skipRestore && prev && prev.focus) prev.focus();
  }
  function openShortcutsModal() {
    let m = $('#kbd-modal');
    if (m) { closeShortcutsModal(); return; }
    const prevFocus = document.activeElement;
    const en = A.lang() === 'en';
    const L = (vi, e) => en ? e : vi;
    const rows = [
      [['Ctrl', 'K'], L('Mở bảng lệnh & tìm nhanh', 'Open command palette & search')],
      [['/'], L('Nhảy tới ô tìm kiếm / ghi nhanh', 'Focus search or quick input')],
      [['Ctrl', '\\'], L('Đóng / mở thanh bên', 'Toggle sidebar')],
      [['['], L('Đóng / mở thanh bên (khi không nhập)', 'Toggle sidebar (outside inputs)')],
      [['Alt', '1–9'], L('Chuyển nhanh các thẻ trên thanh bên', 'Jump to sidebar tabs')],
      [['?'], L('Xem bảng phím tắt này', 'Show this shortcut sheet')],
      [['Esc'], L('Đóng hộp thoại / bảng lệnh', 'Close dialogs / palette')]
    ];
    m = document.createElement('div');
    m.id = 'kbd-modal';
    m.innerHTML = `<div class="card kbd-box" role="dialog" aria-modal="true" aria-label="${E(L('Phím tắt bàn phím', 'Keyboard shortcuts'))}">
      <div class="row sp">
        <h2 style="margin:0">${E(L('Phím tắt bàn phím', 'Keyboard shortcuts'))}</h2>
        <button type="button" class="btn s icon-btn" id="kbd-close" aria-label="${E(L('Đóng', 'Close'))}">${A.svg('x', 15)}</button>
      </div>
      <div class="kbd-list">${rows.map(([keys, desc]) =>
        `<div class="kbd-item"><span>${E(desc)}</span><span class="kbd-keys">${keys.map(k => `<kbd class="kbd">${E(k)}</kbd>`).join('')}</span></div>`
      ).join('')}</div>
      <div class="sub" style="margin-top:12px">${E(L('Mẹo: Trong Ctrl+K bạn có thể gõ chi tiêu nhanh (vd: "cafe 35k"), "+250ml", hoặc tìm sách/mục tiêu/sự kiện.', 'Tip: In Ctrl+K you can type a quick expense (e.g. "coffee 35k"), "+250ml", or search books, goals & events.'))}</div>
    </div>`;
    document.body.appendChild(m);
    m._prev = prevFocus;
    const closeBtn = m.querySelector('#kbd-close');
    if (closeBtn) closeBtn.focus();
    m.onclick = ev => { if (ev.target === m || ev.target.closest('#kbd-close')) closeShortcutsModal(); };
  }
  A.openShortcuts = openShortcutsModal;

  // ---- Command palette: navigation + actions + live search, arrow-key selection ----
  function addWaterWithUndo() {
    const t = U.today();
    if (!A.state.gym.daily) A.state.gym.daily = {};
    if (!A.state.gym.daily[t]) A.state.gym.daily[t] = { steps: 0, water: 0 };
    const prev = Number(A.state.gym.daily[t].water) || 0;
    A.state.gym.daily[t].water = prev + 250;
    A.save();
    if (A.state.tab === 'home' && A.mods.home && A.mods.home.updateWaterUI) A.mods.home.updateWaterUI();
    else A.render();
    const en = A.lang() === 'en';
    A.toast('+250ml 💧', {
      label: en ? 'Undo' : 'Hoàn tác',
      run: () => {
        if (A.state.gym.daily && A.state.gym.daily[t]) A.state.gym.daily[t].water = prev;
        A.save();
        if (A.state.tab === 'home' && A.mods.home && A.mods.home.updateWaterUI) A.mods.home.updateWaterUI();
        else A.render();
      }
    });
  }
  A.addWaterWithUndo = addWaterWithUndo;

  function actions(q) {
    const out = [];
    const en = A.lang() === 'en';
    const L = (vi, e) => en ? e : vi;
    const looksLikeExpense = /\d+(?:[.,]\d+)?\s*(k|tr|m)?\b/i.test(q) && q.trim().split(/\s+/).length >= 2;
    if (looksLikeExpense && A.mods.finance) out.push({ icon: 'plus', label: A.t('pal_add_expense', q.trim()), run: () => { if (A.mods.finance.on.quick({ q: q.trim() }) !== false) { A.save(); A.render(); } } });
    out.push({ icon: 'droplet', label: L('Uống nước +250ml', 'Add water +250ml'), keys: 'water nuoc uong 250ml', run: addWaterWithUndo });
    out.push({ icon: 'menu', label: L('Thu gọn / mở rộng thanh bên', 'Toggle sidebar'), keys: 'sidebar menu panel', kbd: 'Ctrl+\\', run: toggleSide });
    out.push({ icon: 'library', label: L('Mở Thư viện (trang riêng)', 'Open Library (standalone)'), keys: 'library thu vien sach phim nhac books movies', run: () => { location.href = 'library.html'; } });
    out.push({ icon: A.isDark() ? 'sun' : 'moon', label: A.t('pal_toggle_theme'), keys: 'theme dark light sáng tối giao diện', run: A.toggleTheme });
    out.push({ icon: 'globe', label: A.t('pal_toggle_lang'), keys: 'language ngôn ngữ english tiếng việt', run: () => { A.state.lang = A.lang() === 'vi' ? 'en' : 'vi'; A.save(); A.render(); } });
    if (A.sync && A.sync.user) out.push({ icon: 'refresh', label: A.t('pal_sync'), keys: 'sync đồng bộ cloud', run: () => A.sync.sync() });
    out.push({ icon: 'download', label: A.t('pal_export'), keys: 'export xuất backup json', run: () => A.mods.settings.on.export() });
    out.push({ icon: 'sliders', label: L('Xem phím tắt bàn phím', 'Keyboard shortcuts'), keys: 'shortcut hotkeys phim tat ?', kbd: '?', run: openShortcutsModal });
    const ql = q.toLowerCase();
    return out.filter((x, i) => (i === 0 && looksLikeExpense) || !ql || (x.label + ' ' + (x.keys || '')).toLowerCase().includes(ql));
  }
  function dataMatches(q) {
    const ql = q.trim().toLowerCase();
    if (ql.length < 2) return [];
    const en = A.lang() === 'en';
    const L = (vi, e) => en ? e : vi;
    const out = [];
    (A.state.goals || []).forEach(g => {
      if ((g.title || '').toLowerCase().includes(ql)) out.push({ icon: 'target', label: g.title, hint: L('Mục tiêu', 'Goal'), run: () => A.go('goals') });
    });
    const books = (A.state.books && Array.isArray(A.state.books.items)) ? A.state.books.items : [];
    books.forEach(b => {
      if ((b.title || '').toLowerCase().includes(ql) || (b.author || '').toLowerCase().includes(ql)) out.push({ icon: 'book', label: b.title, hint: L('Sách', 'Book'), run: () => { location.href = 'library.html'; } });
    });
    const evs = Array.isArray(A.state.schedule) ? A.state.schedule : [];
    evs.forEach(ev => {
      const title = ev && (ev.title || ev.name || '');
      if (title && title.toLowerCase().includes(ql)) out.push({ icon: 'calendar', label: title, hint: ev.date || L('Lịch', 'Event'), run: () => A.go('schedule') });
    });
    return out.slice(0, 6);
  }
  function openPalette() {
    let d = $('#pal'); if (d) return d.querySelector('input').focus();
    const prevFocus = document.activeElement;
    const en = A.lang() === 'en';
    const L = (vi, e) => en ? e : vi;
    d = document.createElement('div'); d.id = 'pal';
    d.innerHTML = `<div class="card pal-box" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="pal-in-wrap">${A.svg('search', 16)}<input id="pal-in" placeholder="${E(A.t('palette_ph'))}" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="pal-list"></div>
      <div id="pal-list" role="listbox"></div>
      <div class="pal-foot">
        <span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd> ${E(L('chọn', 'navigate'))}</span>
        <span><kbd class="kbd">Enter</kbd> ${E(L('mở', 'open'))}</span>
        <span><kbd class="kbd">Esc</kbd> ${E(L('đóng', 'close'))}</span>
      </div></div>`;
    document.body.appendChild(d);
    d._prev = prevFocus;
    const inp = d.querySelector('input'), box = d.querySelector('#pal-list');
    let items = [], idx = 0;
    const draw = () => {
      const q = inp.value;
      const ql = q.toLowerCase();
      const navs = list().filter(m => (A.tabInfo(m).label + ' ' + m.id + ' ' + (m.keys || '')).toLowerCase().includes(ql))
        .map(m => ({ html: A.tabIcon(m), label: A.tabInfo(m).label, run: () => A.go(m.id) }));
      const acts = actions(q).map(a => ({ html: A.svg(a.icon), label: a.label, kbd: a.kbd, run: a.run }));
      const hits = dataMatches(q).map(h => ({ html: A.svg(h.icon), label: h.label, hint: h.hint, run: h.run }));
      const navFirst = !(acts.length && /\d/.test(q));
      const groups = navFirst
        ? [[A.t('pal_nav'), navs], [L('Kết quả dữ liệu', 'Your data'), hits], [A.t('pal_actions'), acts]]
        : [[A.t('pal_actions'), acts], [L('Kết quả dữ liệu', 'Your data'), hits], [A.t('pal_nav'), navs]];
      items = [];
      let html = '';
      groups.forEach(([title, arr]) => {
        if (!arr.length) return;
        const offset = items.length;
        items = items.concat(arr);
        html += `<div class="pal-sec">${E(title)}</div>` + arr.map((it, i) => {
          const on = offset + i === idx;
          const tail = it.kbd ? `<kbd class="kbd">${E(it.kbd)}</kbd>` : (it.hint ? `<span class="pal-hint">${E(it.hint)}</span>` : '');
          return `<button type="button" id="pal-opt-${offset + i}" class="nav pal-row ${on ? 'on' : ''}" role="option" aria-selected="${on}" data-pi="${offset + i}"><span class="pal-row-l"><span class="ico">${it.html}</span><span class="lbl">${E(it.label)}</span></span>${tail}</button>`;
        }).join('');
      });
      idx = Math.min(idx, Math.max(0, items.length - 1));
      box.innerHTML = items.length ? html : `<div class="sub" style="padding:10px">${E(A.t('pal_empty'))}</div>`;
      if (items.length) inp.setAttribute('aria-activedescendant', `pal-opt-${idx}`);
      else inp.removeAttribute('aria-activedescendant');
      const on = box.querySelector('.nav.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    };
    const pick = i => { const it = items[i]; if (!it) return; closePalette(true); it.run(); };
    inp.oninput = () => { idx = 0; draw(); };
    draw(); inp.focus();
    inp.onkeydown = ev => {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); idx = (idx + 1) % Math.max(1, items.length); draw(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); idx = (idx - 1 + items.length) % Math.max(1, items.length); draw(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); pick(idx); }
      else if (ev.key === 'Tab') ev.preventDefault();
    };
    box.onclick = ev => { const b = ev.target.closest('[data-pi]'); if (b) { ev.stopPropagation(); pick(Number(b.dataset.pi)); } };
    d.onclick = ev => { if (ev.target === d) closePalette(); };
  }
  function closePalette(skipRestore) {
    const d = $('#pal'); if (!d) return;
    const prev = d._prev; d.remove();
    if (!skipRestore && prev && prev.focus) prev.focus();
  }
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return openPalette(); }
    if ((e.ctrlKey || e.metaKey) && e.key === '\\') { e.preventDefault(); return toggleSide(); }
    if (e.key === 'Escape') {
      closeShortcutsModal();
      closePalette();
      const qm = $('.gc-backdrop [data-act="qmodal_close"]');
      if (qm) qm.click();
      $('#side').classList.remove('open');
      document.body.classList.remove('side-open');
      return;
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey && /^[1-9]$/.test(e.key)) {
      const vis = list().filter(m => isTabVisible(m.id));
      const target = vis[Number(e.key) - 1];
      if (target) { e.preventDefault(); return A.go(target.id); }
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && !isTypingTarget(e.target) && !$('#pal')) {
      if (e.key === '?') { e.preventDefault(); return openShortcutsModal(); }
      if (e.key === '[') { e.preventDefault(); return toggleSide(); }
      if (e.key === '/') { e.preventDefault(); return focusQuickOrSearch(); }
      // Module-specific laptop shortcuts
      if (A.state.tab === 'timesheet' && A.mods.timesheet) {
        const ts = A.mods.timesheet;
        if (/^[0-6]$/.test(e.key)) {
          e.preventDefault();
          const v = Number(e.key);
          const cur = A.timesheetEntry ? A.timesheetEntry(ts.sel) : { type: 'school', note: '' };
          if (v > 0) A.state.timesheet[ts.sel] = { n: v, type: cur.type, note: cur.note };
          else delete A.state.timesheet[ts.sel];
          A.save(); A.render(); A.toast(`${ts.sel}: ${v}`);
          return;
        }
        const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (delta) {
          e.preventDefault();
          ts.sel = U.addDays(ts.sel || U.today(), delta);
          A.state.month = ts.sel.slice(0, 7);
          A.render();
          return;
        }
      }
      if (A.state.tab === 'schedule' && e.key.toLowerCase() === 't') {
        const todayBtn = $('#view [data-act="sc_today"], #view [data-act="today"], #view [data-act="gotoday"]');
        if (todayBtn) { e.preventDefault(); todayBtn.click(); return; }
      }
    }
    // Make non-button clickable cards and calendar cells keyboard-operable
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-go][tabindex], [role="button"][data-act][tabindex], .card[data-act][tabindex], .day[data-act][tabindex]')) { e.preventDefault(); e.target.click(); }
  });

  // Manifest shortcuts: ?go=finance
  try {
    const p = new URLSearchParams(location.search).get('go');
    if (p) { A.state.tab = p; history.replaceState(null, '', location.pathname); }
  } catch (e) {}

  // Hairline under the sticky header once content scrolls beneath it
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { const h = $('header.top'); if (h) h.classList.toggle('scrolled', scrollY > 4); ticking = false; });
  }, { passive: true });
})(window.A);
