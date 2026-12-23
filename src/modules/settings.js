(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const FB = {
    vi: {
      set_glass: 'Giao diện kính mờ & hình nền', set_glass_desc: 'Bật hiệu ứng kính mờ xuyên thấu trên nền hình vẽ thiên nhiên thư giãn.',
      gl_bg_lbl: 'Chọn hình nền', gl_bg_ghibli: 'Rừng màu nước', gl_bg_hills: 'Đồi thông sương',
      gl_bg_night: 'Rừng đêm đom đóm', gl_bg_photo: 'Ảnh tán rừng', gl_bg_none: 'Không hình',
      gl_bg_custom: 'Ảnh đã tải', gl_upload_btn: 'Tải ảnh từ máy', gl_url_ph: 'Hoặc dán link ảnh (https://…)',
      gl_url_apply: 'Dùng link', gl_remove_img: 'Gỡ ảnh',
      gl_opacity: 'Độ đặc của kính', gl_blur: 'Độ mờ kính',
      gl_sat: 'Độ rực màu kính', gl_dim: 'Độ phủ làm dịu nền',
      gl_bg_blur: 'Làm mờ hậu cảnh', gl_radius: 'Độ bo góc thẻ',
      gl_pre_ultra: 'Trong suốt', gl_pre_bal: 'Cân bằng', gl_pre_clear: 'Dễ đọc', gl_pre_reset: 'Mặc định',
      gl_img_saved: 'Đã lưu hình nền riêng', gl_img_err: 'Không đọc được ảnh', gl_img_removed: 'Đã gỡ hình nền riêng',
      set_tab_show: 'Hiện', set_tab_order: 'Thứ tự'
    },
    en: {
      set_glass: 'Frosted glass UI & wallpaper', set_glass_desc: 'Enable translucent glass cards over serene nature illustrations.',
      gl_bg_lbl: 'Choose background', gl_bg_ghibli: 'Watercolor Forest', gl_bg_hills: 'Misty Pine Hills',
      gl_bg_night: 'Night Fireflies', gl_bg_photo: 'Canopy Photo', gl_bg_none: 'Solid / None',
      gl_bg_custom: 'Uploaded', gl_upload_btn: 'Upload image', gl_url_ph: 'Or paste image URL (https://…)',
      gl_url_apply: 'Use URL', gl_remove_img: 'Remove',
      gl_opacity: 'Glass opacity', gl_blur: 'Glass blur',
      gl_sat: 'Glass saturation', gl_dim: 'Background dim overlay',
      gl_bg_blur: 'Background blur', gl_radius: 'Card roundness',
      gl_pre_ultra: 'Ultra glass', gl_pre_bal: 'Balanced', gl_pre_clear: 'High clarity', gl_pre_reset: 'Reset',
      gl_img_saved: 'Custom wallpaper saved', gl_img_err: 'Could not load image', gl_img_removed: 'Custom wallpaper removed',
      set_tab_show: 'Show', set_tab_order: 'Order'
    }
  };
  const T = (key, ...args) => {
    const val = A.t ? A.t(key, ...args) : key;
    if (val !== key) return val;
    const l = (A.lang && A.lang() === 'en') ? 'en' : 'vi';
    const f = (FB[l] && FB[l][key] !== undefined) ? FB[l][key] : (FB.vi[key] !== undefined ? FB.vi[key] : key);
    if (typeof f !== 'string') return f;
    return f.replace(/\{(\d+)\}/g, (_, i) => args[i] !== undefined ? args[i] : '');
  };

  function fmtTime(ts) {
    const d = new Date(ts);
    const loc = A.lang() === 'en' ? 'en-US' : 'vi-VN';
    return d.toLocaleString(loc, { hour12: false });
  }
  function reasonLabel(r) {
    const map = {
      auto: 'set_backup_auto', manual: 'set_backup_manual', update: 'set_backup_update',
      pre_import: 'set_backup_pre_import', pre_reset: 'set_backup_pre_reset', pre_restore: 'set_backup_pre_restore', pre_sync: 'set_backup_pre_sync'
    };
    return T(map[r] || 'set_backup_auto');
  }

  const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=gist&description=Ambedo%20Sync';
  function syncCard() {
    if (!A.sync) return '';
    const u = A.sync.user;
    if (!u) return `
      <div class="card" id="sync-card">
        <h2>${A.svg('cloud', 16).replace('class="i"', 'class="i" style="display:inline;vertical-align:-3px;margin-right:6px"')}${E(T('set_sync'))}</h2>
        <p class="sub" style="margin:0 0 10px">${E(T('set_sync_desc'))}</p>
        <ol class="steps-list">
          <li>${E(T('set_sync_step1'))} <a class="acc" href="${TOKEN_URL}" target="_blank" rel="noopener"><b>${E(T('sync_create_token'))}</b></a></li>
          <li>${E(T('set_sync_step2'))}</li>
        </ol>
        <form data-form="synclogin" class="row">
          <input name="token" type="password" class="grow" placeholder="${E(T('sync_token_ph'))}" autocomplete="off" spellcheck="false" required aria-label="GitHub token">
          <button class="btn p">${E(T('sync_login'))}</button>
        </form>
        <p class="sub" style="margin:10px 0 0">${E(T('sync_note_secret'))}</p>
      </div>`;
    return `
      <div class="card" id="sync-card">
        <h2>${E(T('set_sync'))}</h2>
        <div class="row sp">
          <div class="sync-user">
            ${u.avatar ? `<img src="${E(u.avatar)}" alt="">` : A.svg('user', 32)}
            <div><b>${E(T('sync_as', u.login))}</b><div class="sub" id="sync-status">${E(A.sync.statusText())}</div></div>
          </div>
          <div class="row">
            <button class="btn s p" data-act="syncnow">${A.svg('refresh', 14)} ${E(T('sync_now'))}</button>
            <button class="btn s" data-act="synclogout">${E(T('sync_logout'))}</button>
          </div>
        </div>
        <div class="row" style="margin-top:10px">
          <a class="sub" href="https://gist.github.com/${E(u.login)}/${E(u.gistId)}" target="_blank" rel="noopener">Gist ↗</a>
          <button class="btn s danger" data-act="synclogoutwipe" style="margin-left:auto">${E(T('sync_logout_wipe'))}</button>
        </div>
      </div>`;
  }

  A.mods.settings = {
    id: 'settings', group: 'sys', order: 90, icon: '⚙️', label: 'Cài đặt', short: 'Cài đặt',
    subKey: 'sub_settings', keys: 'backup export import theme language tab settings',
    render() {
      const s = S();
      const mods = A.orderedMods ? A.orderedMods() : Object.values(A.mods).sort((a, b) => a.order - b.order);
      const hiddenTabs = s.hiddenTabs || [];
      const backups = A.backups ? A.backups.list() : [];

      const themeGrid = A.THEMES.map(th => `
        <button class="swatch ${s.theme === th.id ? 'on' : ''}" data-act="settheme" data-v="${th.id}">
          <span class="dots">${th.preview.map(c => `<i style="background:${c}"></i>`).join('')}</span>
          <span>${E(th.name)}</span>
        </button>`).join('');

      const tabRows = mods.map((m, idx) => {
        const custom = (s.tabMeta && s.tabMeta[m.id]) || {};
        const ti = A.tabInfo(m);
        const hasCustom = !!(custom.icon || custom.label);
        const isVis = m.id === 'settings' || !hiddenTabs.includes(m.id);
        return `<tr>
          <td style="width:44px;text-align:center"><input type="checkbox" data-chg="tabvis" data-id="${m.id}" ${isVis ? 'checked' : ''} ${m.id === 'settings' ? 'disabled' : ''} aria-label="${E(T('set_tab_show'))} ${E(ti.label)}"></td>
          <td style="width:76px"><input value="${E(custom.icon || '')}" placeholder="${E(m.icon)}" data-chg="tabicon" data-id="${m.id}" style="width:64px;text-align:center"></td>
          <td><input value="${E(custom.label || '')}" placeholder="${E(ti.label)}" data-chg="tablabel" data-id="${m.id}" style="width:100%"></td>
          <td style="white-space:nowrap;text-align:right">
            <button class="btn s icon-btn" data-act="tabup" data-i="${idx}" ${idx === 0 ? 'disabled' : ''} title="↑">↑</button>
            <button class="btn s icon-btn" data-act="tabdown" data-i="${idx}" ${idx === mods.length - 1 ? 'disabled' : ''} title="↓">↓</button>
            ${hasCustom ? `<button class="btn s icon-btn" data-act="tabreset" data-id="${m.id}" title="${E(T('reset'))}">↺</button>` : ''}
          </td>
        </tr>`;
      }).join('');

      const bkRows = backups.map((b, idx) => `
        <tr>
          <td>
            <b>#${idx + 1} · v${E(b.version)}</b>
            <div class="sub">${E(reasonLabel(b.reason))} · ${E(fmtTime(b.ts))} · ${(b.size / 1024).toFixed(1)} KB</div>
          </td>
          <td style="text-align:right;white-space:nowrap">
            <button class="btn s" data-act="bkdl" data-id="${b.id}">${E(T('download'))}</button>
            <button class="btn s" data-act="bkres" data-id="${b.id}">${E(T('restore'))}</button>
          </td>
        </tr>`).join('');

      return `${syncCard()}
      <div class="card">
        <h2>${E(T('set_profile'))}</h2>
        <div class="form-row">
          <label class="field grow">${E(T('set_owner'))}<input value="${E(s.owner)}" data-chg="owner"></label>
          <label class="field">${E(T('set_lang'))}
            <select data-chg="lang">
              <option value="vi" ${s.lang !== 'en' ? 'selected' : ''}>Tiếng Việt</option>
              <option value="en" ${s.lang === 'en' ? 'selected' : ''}>English</option>
            </select>
          </label>
        </div>
      </div>

      <div class="card">
        <h2>${E(T('set_themes'))}</h2>
        <div class="swatches" style="margin-bottom:14px">${themeGrid}</div>
        <div class="row" style="margin-bottom:12px">
          <span class="sub">${E(T('set_accent'))}:</span>
          <input type="color" value="${E(s.accent || '#ea580c')}" data-chg="accent">
          ${s.accent ? `<button class="btn s" data-act="resetaccent">${E(T('set_accent_auto'))}</button>` : `<span class="sub">${E(T('set_accent_auto'))}</span>`}
        </div>
        ${(() => {
          const uip = Object.assign({ density: 'cozy', font: 'sans', cardStyle: 'glass' }, s.uiPrefs || {});
          const L = (vi, en) => A.lang() === 'en' ? en : vi;
          const grp = (k, lbl, opts) => `<div class="uip-row"><span class="sub">${E(lbl)}</span><div class="uip-seg">${opts.map(([v, lb]) => `<button type="button" class="btn s ${uip[k] === v ? 'on p' : ''}" data-act="setuip" data-k="${k}" data-v="${v}">${E(lb)}</button>`).join('')}</div></div>`;
          return `<div class="uip-box">
            ${grp('density', L('Mật độ hiển thị', 'Density'), [['cozy', L('Thoáng', 'Cozy')], ['compact', L('Gọn', 'Compact')]])}
            ${grp('font', L('Phông chữ toàn app', 'App font'), [['sans', L('Hiện đại', 'Modern')], ['serif', L('Sách (Lora)', 'Serif')], ['mono', 'Mono']])}
            ${grp('cardStyle', L('Kiểu thẻ (Card)', 'Card style'), [['glass', L('Kính mờ', 'Glass')], ['flat', L('Phẳng', 'Flat')], ['elevated', L('Đổ bóng mềm', 'Soft shadow')]])}
          </div>`;
        })()}
        <label class="row sp" style="padding-top:10px;border-top:1px solid var(--line);cursor:pointer">
          <div><b>${E(T('set_glass'))}</b><div class="sub">${E(T('set_glass_desc'))}</div></div>
          <input type="checkbox" data-chg="setglass" ${s.glass !== false ? 'checked' : ''}>
        </label>
        ${s.glass !== false ? (() => {
          const go = Object.assign({ bg: 'ghibli', bgUrl: '', opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 }, s.glassOpts || {});
          const presets = [
            ['ghibli', T('gl_bg_ghibli'), A.bg && A.bg.presets.ghibli],
            ['hills', T('gl_bg_hills'), A.bg && A.bg.presets.hills],
            ['night', T('gl_bg_night'), A.bg && A.bg.presets.night],
            ['photo', T('gl_bg_photo'), A.bg && A.bg.presets.photo],
            ['none', T('gl_bg_none'), '']
          ];
          const hasUp = A.bg && A.bg.hasCustom();
          const sliders = [
            ['opacity', T('gl_opacity'), 15, 95, 1, '%'],
            ['blur', T('gl_blur'), 0, 32, 1, 'px'],
            ['sat', T('gl_sat'), 100, 220, 5, '%'],
            ['dim', T('gl_dim'), 0, 75, 1, '%'],
            ['bgBlur', T('gl_bg_blur'), 0, 14, 1, 'px'],
            ['radius', T('gl_radius'), 6, 24, 1, 'px']
          ];
          return `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">
            <div class="row sp" style="margin-bottom:8px">
              <span class="sub"><b>${E(T('gl_bg_lbl'))}</b></span>
              <div class="row" style="gap:4px">
                <button type="button" class="btn s" data-act="glpreset" data-v="ultra">${E(T('gl_pre_ultra'))}</button>
                <button type="button" class="btn s" data-act="glpreset" data-v="bal">${E(T('gl_pre_bal'))}</button>
                <button type="button" class="btn s" data-act="glpreset" data-v="clear">${E(T('gl_pre_clear'))}</button>
                <button type="button" class="btn s" data-act="glpreset" data-v="reset">${E(T('gl_pre_reset'))}</button>
              </div>
            </div>
            <div class="bg-grid">
              ${presets.map(([id, lbl, src]) => `
                <button type="button" class="bg-opt ${go.bg === id ? 'on' : ''}" data-act="setbg" data-v="${id}">
                  <div class="bg-thumb ${id === 'none' ? 'none' : ''}" ${src ? `style="background-image:url('${src}')"` : ''}></div>
                  <span>${E(lbl)}</span>
                </button>`).join('')}
              ${hasUp ? `<button type="button" class="bg-opt ${go.bg === 'upload' ? 'on' : ''}" data-act="setbg" data-v="upload">
                <div class="bg-thumb" style="background-image:url('${E(A.bg.customUrl())}')"></div>
                <span>${E(T('gl_bg_custom'))}</span>
              </button>` : ''}
            </div>
            <div class="row" style="gap:6px;margin-bottom:10px">
              <label class="btn s" style="cursor:pointer">
                <span>${E(T('gl_upload_btn'))}</span>
                <input type="file" accept="image/*" data-chg="glupload" style="display:none">
              </label>
              ${hasUp ? `<button type="button" class="btn s danger" data-act="glremimg">${E(T('gl_remove_img'))}</button>` : ''}
              <form data-form="glurl" class="row grow" style="gap:6px">
                <input name="url" class="grow" value="${E(go.bg === 'url' ? (go.bgUrl || '') : '')}" placeholder="${E(T('gl_url_ph'))}" style="height:30px;font-size:12px">
                <button class="btn s">${E(T('gl_url_apply'))}</button>
              </form>
            </div>
            <div class="gl-sliders">
              ${sliders.map(([k, lbl, min, max, step, unit]) => `
                <label class="gl-slider">
                  <div class="row sp"><span>${E(lbl)}</span><b class="num" id="glv-${k}">${go[k]}${unit}</b></div>
                  <input type="range" min="${min}" max="${max}" step="${step}" value="${go[k]}" data-glk="${k}" data-unit="${unit}" data-chg="glopt">
                </label>`).join('')}
            </div>
          </div>`;
        })() : ''}
      </div>

      <div class="card">
        <h2>${E(T('set_tabs'))}</h2>
        <p class="sub" style="margin:0 0 10px">${E(T('set_tabs_desc'))}</p>
        <div class="tbl-wrap">
          <table>
            <tr><th>${E(T('set_tab_show'))}</th><th>${E(T('set_tab_icon'))}</th><th>${E(T('set_tab_name'))}</th><th style="text-align:right">${E(T('set_tab_order'))}</th></tr>
            ${tabRows}
          </table>
        </div>
      </div>

      <div class="card">
        <div class="row sp" style="margin-bottom:8px">
          <h2 style="margin:0">${E(T('set_backups'))}</h2>
          <button class="btn s p" data-act="bknow">${E(T('set_backup_now'))}</button>
        </div>
        <p class="sub" style="margin:0 0 10px">${E(T('set_backups_desc'))}</p>
        <div class="tbl-wrap">
          <table>${bkRows || `<tr><td class="mute">${E(T('set_no_backups'))}</td></tr>`}</table>
        </div>
      </div>

      <div class="card">
        <h2>${E(T('set_io'))}</h2>
        <p class="sub" style="margin:0 0 10px">${E(T('set_io_desc'))}</p>
        <div class="row">
          <button class="btn p" data-act="export">${E(T('set_export'))}</button>
          <label class="btn">${E(T('set_import'))}<input type="file" accept=".json" data-chg="import" style="display:none"></label>
        </div>
      </div>

      <div class="card">
        <h2>${E(T('set_danger'))}</h2>
        <button class="btn danger" data-act="reset">${E(T('set_reset_all'))}</button>
      </div>`;
    },
    after() {
      document.querySelectorAll('input[data-glk]').forEach(inp => {
        inp.addEventListener('input', () => {
          const k = inp.dataset.glk, u = inp.dataset.unit || '';
          const v = Number(inp.value);
          S().glassOpts = Object.assign({ bg: 'ghibli', bgUrl: '', opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 }, S().glassOpts || {});
          S().glassOpts[k] = v;
          const lbl = document.getElementById('glv-' + k);
          if (lbl) lbl.textContent = v + u;
          if (A.applyGlass) A.applyGlass();
        });
      });
    },
    on: {
      synclogin: (d, form) => {
        const btn = form.querySelector('button'); btn.disabled = true;
        A.sync.login(d.token).then(() => A.render()).catch(e => { A.toast(e.message); btn.disabled = false; });
        return false;
      },
      syncnow: () => { A.sync.sync(); return false; },
      synclogout: () => { if (confirm(T('sync_logout_confirm'))) { A.sync.logout(false); A.render(); } return false; },
      synclogoutwipe: () => { if (confirm(T('sync_wipe_confirm'))) { A.sync.logout(true); A.render(); } return false; },
      owner: el => { S().owner = el.value; return 'save'; },
      lang: el => { S().lang = el.value; A.toast(T('lang_changed')); },
      settheme: el => { S().theme = el.dataset.v; },
      accent: el => { S().accent = el.value; },
      resetaccent: () => { S().accent = ''; },
      setuip: el => {
        S().uiPrefs = Object.assign({ density: 'cozy', font: 'sans', cardStyle: 'glass' }, S().uiPrefs || {}, { [el.dataset.k]: el.dataset.v });
      },
      setglass: el => { S().glass = el.checked; },
      setbg: el => {
        S().glassOpts = Object.assign({}, S().glassOpts, { bg: el.dataset.v });
      },
      glopt: el => {
        const k = el.dataset.glk;
        S().glassOpts = Object.assign({}, S().glassOpts, { [k]: Number(el.value) });
        if (A.applyGlass) A.applyGlass();
        return 'save';
      },
      glpreset: el => {
        const p = el.dataset.v;
        const map = {
          ultra: { opacity: 38, blur: 14, sat: 180, dim: 12, bgBlur: 0, radius: 18 },
          bal: { opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 },
          clear: { opacity: 84, blur: 22, sat: 130, dim: 42, bgBlur: 4, radius: 12 },
          reset: { bg: 'ghibli', bgUrl: '', opacity: 66, blur: 18, sat: 155, dim: 24, bgBlur: 0, radius: 14 }
        };
        if (map[p]) S().glassOpts = Object.assign({}, S().glassOpts, map[p]);
      },
      glupload: el => {
        const f = el.files && el.files[0];
        if (!f || !A.bg) return false;
        A.bg.saveUpload(f).then(() => {
          S().glassOpts = Object.assign({}, S().glassOpts, { bg: 'upload' });
          A.save(); A.render();
          A.toast(T('gl_img_saved'));
        }).catch(() => A.toast(T('gl_img_err')));
        return false;
      },
      glremimg: () => {
        if (!A.bg) return false;
        A.bg.removeUpload().then(() => {
          if (S().glassOpts && S().glassOpts.bg === 'upload') S().glassOpts.bg = 'ghibli';
          A.save(); A.render();
          A.toast(T('gl_img_removed'));
        });
        return false;
      },
      glurl: d => {
        const url = (d.url || '').trim();
        if (!url) return false;
        S().glassOpts = Object.assign({}, S().glassOpts, { bg: 'url', bgUrl: url });
        A.toast(T('gl_img_saved'));
      },
      tabicon: el => {
        const id = el.dataset.id, v = el.value.trim();
        S().tabMeta[id] = Object.assign({}, S().tabMeta[id], { icon: v });
        if (!S().tabMeta[id].icon && !S().tabMeta[id].label) delete S().tabMeta[id];
      },
      tablabel: el => {
        const id = el.dataset.id, v = el.value.trim();
        S().tabMeta[id] = Object.assign({}, S().tabMeta[id], { label: v });
        if (!S().tabMeta[id].icon && !S().tabMeta[id].label) delete S().tabMeta[id];
      },
      tabreset: el => { delete S().tabMeta[el.dataset.id]; },
      tabvis: el => {
        const id = el.dataset.id;
        if (id === 'settings') return false;
        const h = (S().hiddenTabs || []).filter(x => x !== id);
        if (!el.checked) h.push(id);
        S().hiddenTabs = h;
      },
      tabup: el => {
        const ids = (A.orderedMods ? A.orderedMods() : Object.values(A.mods)).map(m => m.id);
        const i = Number(el.dataset.i);
        if (i <= 0) return false;
        [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
        S().tabOrder = ids;
      },
      tabdown: el => {
        const ids = (A.orderedMods ? A.orderedMods() : Object.values(A.mods)).map(m => m.id);
        const i = Number(el.dataset.i);
        if (i < 0 || i >= ids.length - 1) return false;
        [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
        S().tabOrder = ids;
      },
      bknow: () => { A.backups.push('manual'); A.toast(T('set_snapshot_ok')); A.render(); return false; },
      bkdl: el => { A.backups.download(el.dataset.id); return false; },
      bkres: el => {
        if (!confirm(T('set_restore_confirm'))) return false;
        if (A.backups.restore(el.dataset.id)) { A.toast(T('set_restored')); A.render(); }
        return false;
      },
      export: () => {
        const b = new Blob([JSON.stringify(S(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        const url = URL.createObjectURL(b);
        a.href = url;
        a.download = `ambedo-v${A.APP_VERSION}-${U.today()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return false;
      },
      import: el => {
        const f = el.files[0]; if (!f) return false;
        f.text().then(t => {
          try { A.importJSON(t); A.toast(T('set_imported')); A.render(); }
          catch (e) { A.toast(T('set_invalid')); }
        });
        return false;
      },
      reset: () => {
        if (!confirm(T('set_reset_confirm'))) return false;
        A.reset(); A.state.tab = 'settings'; A.render(); return false;
      }
    }
  };
})(window.A);
