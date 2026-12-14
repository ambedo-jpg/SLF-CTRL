// UI shell: sidebar theo thư mục, router, event delegation, command palette (Ctrl/Cmd+K)
(function (A) {
  const U = A.util, $ = s => document.querySelector(s);
  const GROUPS = [
    { id: 'main', label: 'Tổng quan' },
    { id: 'money', label: 'Tài chính' },
    { id: 'work', label: 'Công việc' },
    { id: 'health', label: 'Sức khỏe' },
    { id: 'learn', label: 'Học tập' },
    { id: 'sys', label: 'Hệ thống' }
  ];
  A.groups = GROUPS;
  A.closedGroups = {};
  A.toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(A._tt); A._tt = setTimeout(() => t.classList.remove('show'), 1800); };
  A.go = id => { A.state.tab = id; A.save(); A.render(); window.scrollTo(0, 0); };
  const mod = () => A.mods[A.state.tab] || A.mods.home;
  const list = () => Object.values(A.mods).sort((a, b) => a.order - b.order);

  function applyTheme() {
    const t = A.state.theme;
    const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  }
  A.applyTheme = applyTheme;

  A.render = () => {
    applyTheme();
    const cur = mod();
    $('#side .items-wrap').innerHTML = GROUPS.map(g => {
      const items = list().filter(m => m.group === g.id);
      if (!items.length) return '';
      return `<div class="grp ${A.closedGroups[g.id] ? 'closed' : ''}" data-grp="${g.id}"><span>${g.label}</span><span>${A.closedGroups[g.id] ? '+' : '–'}</span></div>
      <div class="items">${items.map(m => `<button class="nav ${m.id === cur.id ? 'on' : ''}" data-go="${m.id}"><span>${m.icon}</span>${m.label}</button>`).join('')}</div>`;
    }).join('');
    $('#bottom').innerHTML = ['home', 'finance', 'gym', 'spanish', 'toeic'].filter(id => A.mods[id]).map(id => `<button class="${id === cur.id ? 'on' : ''}" data-go="${id}"><span>${A.mods[id].icon}</span>${A.mods[id].short || A.mods[id].label}</button>`).join('');
    $('#title').textContent = cur.title || cur.label;
    $('#subtitle').textContent = cur.subtitle || '';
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
    if (e.target.closest('#theme')) { const o = ['auto', 'light', 'dark']; A.state.theme = o[(o.indexOf(A.state.theme) + 1) % 3]; A.save(); A.toast('Giao diện: ' + A.state.theme); return A.render(); }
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
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:50;display:flex;justify-content:center;padding-top:14vh';
    d.innerHTML = `<div class="card" style="width:min(460px,92vw);height:fit-content"><input id="pal-in" style="width:100%" placeholder="Nhảy tới… (gym, tây ban nha, toeic, chi tiêu)"><div id="pal-list" style="margin-top:8px"></div></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('input'), box = d.querySelector('#pal-list');
    const draw = () => { const q = inp.value.toLowerCase(); box.innerHTML = list().filter(m => (m.label + ' ' + (m.keys || '')).toLowerCase().includes(q)).map(m => `<button class="nav" data-go="${m.id}"><span>${m.icon}</span>${m.label}</button>`).join(''); };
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
