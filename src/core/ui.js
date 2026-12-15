// UI shell: sidebar, router, theme engine, custom tabs, i18n toggle, command palette (Ctrl/Cmd+K)
(function (A) {
  const U = A.util, $ = s => document.querySelector(s), E = U.esc;
  const GROUPS = [
    { id: 'main', key: 'grp_main' },
    { id: 'money', key: 'grp_money' },
    { id: 'work', key: 'grp_work' },
    { id: 'health', key: 'grp_health' },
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
  A.groups = GROUPS;
  A.closedGroups = {};
  A.toast = msg => { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(A._tt); A._tt = setTimeout(() => t.classList.remove('show'), 2000); };
  A.go = id => { A.state.tab = id; A.save(); A.render(); window.scrollTo(0, 0); };
  const mod = () => A.mods[A.state.tab] || A.mods.home;
  const list = () => Object.values(A.mods).sort((a, b) => a.order - b.order);

  A.tabInfo = m => {
    const custom = (A.state.tabMeta && A.state.tabMeta[m.id]) || {};
    const defLabel = A.t('tab_' + m.id);
    const defShort = A.t('tab_' + m.id + '_s');
    const label = (custom.label && custom.label.trim()) || (defLabel !== 'tab_' + m.id ? defLabel : m.label);
    const short = (custom.label && custom.label.trim()) || (defShort !== 'tab_' + m.id + '_s' ? defShort : (m.short || label));
    const icon = (custom.icon && custom.icon.trim()) || m.icon;
    return { icon, label, short };
  };

  function applyTheme() {
    const t = A.state.theme || 'light';
    const resolved = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.classList.toggle('dark', ['dark', 'midnight', 'forest', 'sunset'].includes(resolved));
    root.lang = A.lang();
    if (A.state.accent) {
      root.style.setProperty('--acc', A.state.accent);
      root.style.setProperty('--accbg', `color-mix(in srgb, ${A.state.accent} 14%, transparent)`);
    } else {
      root.style.removeProperty('--acc');
      root.style.removeProperty('--accbg');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const acc = getComputedStyle(root).getPropertyValue('--acc').trim();
      if (acc) meta.setAttribute('content', acc);
    }
  }
  A.applyTheme = applyTheme;

  A.render = () => {
    applyTheme();
    const cur = mod();
    const curInfo = A.tabInfo(cur);
    $('#side .items-wrap').innerHTML = GROUPS.map(g => {
      const items = list().filter(m => m.group === g.id);
      if (!items.length) return '';
      return `<div class="grp ${A.closedGroups[g.id] ? 'closed' : ''}" data-grp="${g.id}"><span>${E(A.t(g.key))}</span><span>${A.closedGroups[g.id] ? '+' : '–'}</span></div>
      <div class="items">${items.map(m => {
        const ti = A.tabInfo(m);
        return `<button class="nav ${m.id === cur.id ? 'on' : ''}" data-go="${m.id}"><span class="ico">${E(ti.icon)}</span><span class="lbl">${E(ti.label)}</span></button>`;
      }).join('')}</div>`;
    }).join('');
    $('#bottom').innerHTML = ['home', 'finance', 'gym', 'timesheet', 'settings'].filter(id => A.mods[id]).map(id => {
      const ti = A.tabInfo(A.mods[id]);
      return `<button class="${id === cur.id ? 'on' : ''}" data-go="${id}"><span>${E(ti.icon)}</span><b>${E(ti.short)}</b></button>`;
    }).join('');
    $('#title').textContent = curInfo.label;
    const sub = typeof cur.subtitle === 'function' ? cur.subtitle() : (cur.subKey ? A.t(cur.subKey) : (cur.subtitle || ''));
    $('#subtitle').textContent = sub;
    const langBtn = $('#lang-btn');
    if (langBtn) langBtn.textContent = A.lang().toUpperCase();
    $('#view').innerHTML = cur.render();
    if (cur.after) cur.after();
    $('#side').classList.remove('open');
  };

  function run(fn, a, b) { if (!fn) return; const r = fn(a, b); if (r === 'save') A.save(); else if (r !== false) { A.save(); A.render(); } }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-grp]');
    if (g) { A.closedGroups[g.dataset.grp] = !A.closedGroups[g.dataset.grp]; return A.render(); }
    const go = e.target.closest('[data-go]');
    if (go) { closePalette(); return A.go(go.dataset.go); }
    if (e.target.closest('#menu')) return $('#side').classList.toggle('open');
    if (e.target.closest('#side-backdrop')) return $('#side').classList.remove('open');
    if (e.target.closest('#lang-btn')) {
      A.state.lang = A.lang() === 'vi' ? 'en' : 'vi';
      A.save(); A.toast(A.t('lang_changed')); return A.render();
    }
    if (e.target.closest('#theme')) {
      const ids = A.THEMES.map(x => x.id);
      const next = ids[(ids.indexOf(A.state.theme) + 1) % ids.length];
      A.state.theme = next; A.save();
      const th = A.THEMES.find(x => x.id === next);
      A.toast(A.t('theme_changed', th ? th.name : next));
      return A.render();
    }
    if (e.target.closest('#palette-btn')) return openPalette();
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

  // Command palette
  function openPalette() {
    let d = $('#pal'); if (d) return d.querySelector('input').focus();
    d = document.createElement('div'); d.id = 'pal';
    d.innerHTML = `<div class="card pal-box"><input id="pal-in" placeholder="${E(A.t('palette_ph'))}"><div id="pal-list"></div></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('input'), box = d.querySelector('#pal-list');
    const draw = () => {
      const q = inp.value.toLowerCase();
      box.innerHTML = list().filter(m => {
        const ti = A.tabInfo(m);
        return (ti.label + ' ' + m.id + ' ' + (m.keys || '')).toLowerCase().includes(q);
      }).map(m => {
        const ti = A.tabInfo(m);
        return `<button class="nav" data-go="${m.id}"><span class="ico">${E(ti.icon)}</span><span class="lbl">${E(ti.label)}</span></button>`;
      }).join('');
    };
    inp.oninput = draw; draw(); inp.focus();
    inp.onkeydown = ev => { if (ev.key === 'Enter') { const f = box.querySelector('[data-go]'); if (f) { closePalette(); A.go(f.dataset.go); } } };
    d.onclick = ev => { if (ev.target === d) closePalette(); };
  }
  function closePalette() { const d = $('#pal'); if (d) d.remove(); }
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
    if (e.key === 'Escape') closePalette();
  });
})(window.A);
