(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const MOODS = ['😌', '😊', '🔥', '🤔', '✨', '🥱', '😔', '🥺'];
  const PAPERS = ['clean', 'lined', 'grid', 'dot', 'vintage'];
  const FONTS = ['default', 'patrick', 'dancing', 'lora', 'mono', 'custom'];
  const CUSTOM_FONT_NAME = 'AmbedoCustomHandwriting';
  let customFontName = '';
  let customFontLoaded = false;

  // Store custom handwriting font binary in its own IndexedDB (zero localStorage bloat)
  function openFontDB() {
    return new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open('ambedo_fonts', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('fonts');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } catch (e) { reject(e); }
    });
  }
  async function registerFontBuffer(buf) {
    const face = new FontFace(CUSTOM_FONT_NAME, buf);
    await face.load();
    // Remove previous custom face if any
    document.fonts.forEach(f => { if (f.family === CUSTOM_FONT_NAME) document.fonts.delete(f); });
    document.fonts.add(face);
    customFontLoaded = true;
  }
  async function saveCustomFont(name, buf) {
    await registerFontBuffer(buf);
    customFontName = name;
    const db = await openFontDB();
    await new Promise((res, rej) => {
      const tx = db.transaction('fonts', 'readwrite');
      tx.objectStore('fonts').put({ name, buf }, 'handwriting');
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  }
  async function removeCustomFont() {
    document.fonts.forEach(f => { if (f.family === CUSTOM_FONT_NAME) document.fonts.delete(f); });
    customFontLoaded = false;
    customFontName = '';
    try {
      const db = await openFontDB();
      await new Promise(res => {
        const tx = db.transaction('fonts', 'readwrite');
        tx.objectStore('fonts').delete('handwriting');
        tx.oncomplete = res; tx.onerror = res;
      });
    } catch (e) {}
  }
  // Load saved custom font on boot
  openFontDB().then(db => {
    const req = db.transaction('fonts').objectStore('fonts').get('handwriting');
    req.onsuccess = () => {
      if (req.result && req.result.buf) {
        registerFontBuffer(req.result.buf).then(() => {
          customFontName = req.result.name || 'Custom';
          if (A.state && A.state.tab === 'diary' && A.render) A.render();
        }).catch(() => {});
      }
    };
  }).catch(() => {});

  const prefsOf = () => {
    const s = S();
    if (!s.diaryPrefs || typeof s.diaryPrefs !== 'object') s.diaryPrefs = { paper: 'lined', font: 'patrick', fontSize: 16 };
    return s.diaryPrefs;
  };
  const moodLabel = i => {
    const arr = T('dry_moods');
    return Array.isArray(arr) && arr[i] ? arr[i] : '';
  };
  const countWords = str => (str || '').trim() ? (str || '').trim().split(/\s+/).length : 0;

  // Convert Spotify or YouTube links into lightweight embed URLs
  function musicEmbed(url) {
    if (!url) return null;
    const u = url.trim();
    const sp = u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/);
    if (sp) return { kind: 'spotify', src: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}?utm_source=generator`, height: sp[1] === 'track' ? 152 : 232 };
    const yt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
    if (yt) return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${yt[1]}`, height: 220 };
    return { kind: 'link', src: u };
  }

  function writingStreak(entries) {
    const dates = new Set(entries.map(e => e.date));
    let d = U.today(), n = 0;
    if (!dates.has(d)) d = U.addDays(d, -1);
    while (dates.has(d)) { n++; d = U.addDays(d, -1); }
    return n;
  }

  function parseTags(str) {
    return [...new Set(String(str || '')
      .split(/[,#]+/)
      .map(s => s.trim().toLowerCase().replace(/\s+/g, '-'))
      .filter(Boolean))];
  }

  function exportMarkdown(entries) {
    const sorted = entries.slice().sort((a, b) => b.date.localeCompare(a.date));
    const chunks = sorted.map(e => {
      const m = MOODS[e.mood] ? `${MOODS[e.mood]} ${moodLabel(e.mood)}` : '';
      const tags = (e.tags || []).map(t => `#${t}`).join(' ');
      const meta = [e.date, m, tags].filter(Boolean).join(' · ');
      const music = e.music ? `\n\n🎵 ${e.music}` : '';
      return `## ${e.title || e.date}\n_${meta}_\n\n${e.body || ''}${music}`;
    });
    const content = `# Ambedo Diary\n\n${chunks.join('\n\n---\n\n')}\n`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ambedo-diary-${U.today()}.md`;
    a.click();
  }

  function formatDatePretty(ds) {
    const [y, m, d] = ds.split('-');
    return `${d}/${m}/${y}`;
  }

  const mod = A.mods.diary = {
    id: 'diary', group: 'main', order: 5, icon: '📝', label: 'Nhật ký', short: 'Nhật ký',
    subKey: 'sub_diary', keys: 'diary journal nhật ký viết note tâm trạng nhạc',
    moodFilter: -1, tagFilter: '', favOnly: false, search: '', sort: 'new',
    composing: false, editId: '', draftMood: 0, promptIdx: 0,
    openMusic: {}, expanded: {},

    render() {
      const s = S();
      if (!Array.isArray(s.diary)) s.diary = [];
      const prefs = prefsOf();
      const paperCls = 'paper-' + (PAPERS.includes(prefs.paper) ? prefs.paper : 'lined');
      const activeFont = (prefs.font === 'custom' && !customFontLoaded) ? 'patrick' : (FONTS.includes(prefs.font) ? prefs.font : 'patrick');
      const fontCls = 'dfont-' + activeFont;
      const fs = Math.max(13, Math.min(22, Number(prefs.fontSize) || 16));
      const styleVar = `--diary-fs:${fs}px;`;
      const entries = s.diary;
      const totalWords = entries.reduce((a, e) => a + countWords(e.body), 0);
      const favCount = entries.filter(e => e.fav).length;
      const streak = writingStreak(entries);
      const allTags = [...new Set(entries.flatMap(e => e.tags || []))].sort();
      const today = U.today();
      const md = today.slice(5);
      const onThisDay = entries.find(e => e.date.slice(5) === md && e.date.slice(0, 4) !== today.slice(0, 4));

      // Stats strip
      const stats = `<div class="grid g3" style="margin-bottom:12px">
        <div class="card"><div class="sub">${E(T('dry_entries'))}</div><div class="big num">${entries.length}</div></div>
        <div class="card"><div class="sub">${E(T('dry_streak'))}</div><div class="big num">${streak} 🔥</div></div>
        <div class="card"><div class="sub">${E(T('dry_words'))}</div><div class="big num">${totalWords.toLocaleString('vi-VN')}</div></div>
      </div>`;

      // Paper & Font customization bar
      const styleBar = `<div class="card diary-stylebar">
        <div class="row sp" style="gap:8px;margin-bottom:8px">
          <span class="sub"><b>${E(T('dry_style_lbl'))}</b></span>
          <div class="row" style="gap:4px">
            <button type="button" class="btn s icon-btn" data-act="dfsdown" title="A−" aria-label="Decrease font size">A−</button>
            <span class="sub num" style="min-width:34px;text-align:center">${fs}px</span>
            <button type="button" class="btn s icon-btn" data-act="dfsup" title="A+" aria-label="Increase font size">A+</button>
          </div>
        </div>
        <div class="row sp" style="gap:8px">
          <div class="row" style="gap:4px;flex-wrap:wrap">
            ${PAPERS.map(p => `<button type="button" class="btn s ${prefs.paper === p ? 'on' : ''}" data-act="dpaper" data-p="${p}">${E(T('dry_paper_' + p))}</button>`).join('')}
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <select data-chg="dfont" style="height:30px;font-size:12px" aria-label="${E(T('dry_style_lbl'))}">
              ${FONTS.filter(f => f !== 'custom' || customFontLoaded).map(f => `<option value="${f}" ${activeFont === f ? 'selected' : ''}>${E(f === 'custom' && customFontName ? `${T('dry_font_custom')} (${customFontName})` : T('dry_font_' + f))}</option>`).join('')}
            </select>
            <label class="btn s" style="cursor:pointer" title="${E(T('dry_upload_font'))}">
              <span>${E(T('dry_upload_font'))}</span>
              <input type="file" accept=".ttf,.otf,.woff,.woff2" data-chg="duploadfont" style="display:none">
            </label>
            ${customFontLoaded ? `<button type="button" class="btn s icon-btn danger" data-act="dremfont" title="${E(T('del'))}" aria-label="${E(T('del'))}">✕</button>` : ''}
          </div>
        </div>
      </div>`;

      // Composer / Editor
      const editing = mod.editId ? entries.find(e => e.id === mod.editId) : null;
      let composer = '';
      if (mod.composing || editing) {
        const curMood = editing ? (editing.mood || 0) : mod.draftMood;
        const prompts = T('dry_prompts');
        const curPrompt = Array.isArray(prompts) ? prompts[mod.promptIdx % prompts.length] : '';
        composer = `<form data-form="dsave" class="card diary-composer ${paperCls}" style="${styleVar}">
          <div class="row sp" style="margin-bottom:10px">
            <h2 style="margin:0">${E(editing ? T('dry_edit') : T('dry_write'))}</h2>
            <div class="row" style="gap:6px">
              <button type="button" class="btn s" data-act="dprompt">💡 ${E(T('dry_prompt_btn'))}</button>
              <button type="button" class="btn s" data-act="dcancel">${E(T('dry_cancel'))}</button>
            </div>
          </div>
          ${curPrompt && !editing ? `<div class="diary-prompt" id="dry-prompt-box">${E(curPrompt)}</div>` : ''}
          <input type="hidden" name="id" value="${editing ? editing.id : ''}">
          <div class="row" style="margin-bottom:8px">
            <input name="title" class="grow" value="${E(editing ? editing.title : '')}" placeholder="${E(T('dry_title_ph'))}">
            <input name="date" type="date" value="${editing ? editing.date : U.today()}" required>
          </div>
          <div class="mood-row" role="radiogroup" aria-label="Mood">
            ${MOODS.map((em, i) => `
              <button type="button" class="mood-btn ${curMood === i ? 'on' : ''}" data-act="dmood" data-m="${i}" title="${E(moodLabel(i))}">
                <span>${em}</span><small>${E(moodLabel(i))}</small>
              </button>`).join('')}
          </div>
          <textarea name="body" class="diary-area ${fontCls}" rows="7" placeholder="${E(T('dry_body_ph'))}" required>${E(editing ? editing.body : '')}</textarea>
          <div class="row" style="margin-top:8px">
            <input name="tags" class="grow" value="${E(editing ? (editing.tags || []).join(', ') : '')}" placeholder="${E(T('dry_tags_ph'))}">
            <input name="music" class="grow" value="${E(editing ? (editing.music || '') : '')}" placeholder="${E(T('dry_music_ph'))}">
          </div>
          <div class="row sp" style="margin-top:12px">
            <label class="row" style="gap:6px;cursor:pointer;font-size:13px">
              <input type="checkbox" name="fav" ${editing && editing.fav ? 'checked' : ''}>
              <span>⭐ ${E(T('dry_fav_only'))}</span>
            </label>
            <button class="btn p">${E(T('dry_save_btn'))}</button>
          </div>
        </form>`;
      } else {
        composer = `<div class="row sp" style="margin-bottom:12px">
          <button class="btn p" data-act="dnew">✍️ ${E(T('dry_write'))}</button>
          <div class="row" style="gap:6px">
            ${entries.length ? `<button class="btn s" data-act="drandom">🎲 ${E(T('dry_random'))}</button>` : ''}
            ${entries.length ? `<button class="btn s" data-act="dexport">${E(T('dry_export_md'))}</button>` : ''}
          </div>
        </div>`;
      }

      // On this day banner
      const otd = onThisDay && !mod.composing && !editing ? `<div class="card diary-otd">
        <div class="row sp" style="margin-bottom:4px">
          <span class="pct-pill">🕰️ ${E(T('dry_on_this_day'))} · ${E(formatDatePretty(onThisDay.date))}</span>
          <button class="btn s" data-act="djump" data-id="${onThisDay.id}">${A.lang() === 'en' ? 'Open' : 'Mở'}</button>
        </div>
        <b>${MOODS[onThisDay.mood] || ''} ${E(onThisDay.title || formatDatePretty(onThisDay.date))}</b>
        <div class="sub" style="margin-top:2px">${E((onThisDay.body || '').slice(0, 140))}${(onThisDay.body || '').length > 140 ? '…' : ''}</div>
      </div>` : '';

      // Filter bar
      const filterBar = `<div class="card row" style="gap:8px;padding:10px 12px">
        <input type="search" class="grow" data-chg="dsearch" value="${E(mod.search)}" placeholder="${E(T('dry_search_ph'))}" style="height:32px;min-width:140px">
        <select data-chg="dmoodf" style="height:32px;font-size:12px">
          <option value="-1">${E(T('dry_all_moods'))}</option>
          ${MOODS.map((em, i) => `<option value="${i}" ${mod.moodFilter === i ? 'selected' : ''}>${em} ${E(moodLabel(i))}</option>`).join('')}
        </select>
        ${allTags.length ? `<select data-chg="dtagf" style="height:32px;font-size:12px">
          <option value="">${E(T('dry_all_tags'))}</option>
          ${allTags.map(t => `<option value="${E(t)}" ${mod.tagFilter === t ? 'selected' : ''}>#${E(t)}</option>`).join('')}
        </select>` : ''}
        <button type="button" class="btn s ${mod.favOnly ? 'on' : ''}" data-act="dfavonly">⭐ ${favCount}</button>
        <select data-chg="dsort" style="height:32px;font-size:12px">
          <option value="new" ${mod.sort === 'new' ? 'selected' : ''}>${E(T('dry_sort_new'))}</option>
          <option value="old" ${mod.sort === 'old' ? 'selected' : ''}>${E(T('dry_sort_old'))}</option>
        </select>
      </div>`;

      // Filtered & grouped timeline
      const ql = (mod.search || '').trim().toLowerCase();
      const filtered = entries.filter(e =>
        (mod.moodFilter === -1 || e.mood === mod.moodFilter) &&
        (!mod.tagFilter || (e.tags || []).includes(mod.tagFilter)) &&
        (!mod.favOnly || e.fav) &&
        (!ql || (`${e.title} ${e.body} ${(e.tags || []).join(' ')}`).toLowerCase().includes(ql))
      ).sort((a, b) => mod.sort === 'old'
        ? a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0)
        : b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)
      );

      let lastYm = '';
      const listHtml = filtered.map(e => {
        const ym = e.date.slice(0, 7);
        const header = ym !== lastYm ? `<div class="diary-month">${E(U.monthLabel(ym))}</div>` : '';
        lastYm = ym;
        const em = MOODS[e.mood] || '😌';
        const wc = countWords(e.body);
        const isLong = (e.body || '').length > 360;
        const isExp = !!mod.expanded[e.id] || !isLong;
        const shownBody = isExp ? (e.body || '') : (e.body || '').slice(0, 360) + '…';
        const mInfo = musicEmbed(e.music);
        const musicOpen = !!mod.openMusic[e.id];
        let musicHtml = '';
        if (mInfo) {
          if (mInfo.kind === 'link') {
            musicHtml = `<a class="btn s" href="${E(mInfo.src)}" target="_blank" rel="noopener">🎵 ${E(T('dry_open_link'))}</a>`;
          } else {
            musicHtml = `<button type="button" class="btn s ${musicOpen ? 'on' : ''}" data-act="dmusic" data-id="${e.id}">🎵 ${E(musicOpen ? T('dry_hide_music') : T('dry_play_music'))}</button>`;
          }
        }
        const playerHtml = mInfo && mInfo.kind !== 'link' && musicOpen
          ? `<div class="diary-player"><iframe src="${E(mInfo.src)}" height="${mInfo.height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Soundtrack"></iframe></div>`
          : '';
        return `${header}
        <article class="card diary-entry ${paperCls}" style="${styleVar}" id="dry-${e.id}">
          <div class="row sp" style="gap:8px;align-items:flex-start">
            <div style="min-width:0;flex:1">
              <div class="row" style="gap:6px;margin-bottom:4px">
                <span class="diary-mood-pill">${em} ${E(moodLabel(e.mood))}</span>
                <span class="sub num">${E(formatDatePretty(e.date))}</span>
                <span class="sub num">· ${E(T('dry_words_unit', wc))}</span>
              </div>
              <h3 class="diary-title ${fontCls}">${E(e.title || formatDatePretty(e.date))}</h3>
            </div>
            <div class="row" style="gap:4px;flex-shrink:0">
              <button type="button" class="btn s icon-btn ${e.fav ? 'on' : ''}" data-act="dfav" data-id="${e.id}" title="${E(T('dry_fav_only'))}" aria-label="${E(T('dry_fav_only'))}">${e.fav ? '★' : '☆'}</button>
              <button type="button" class="btn s icon-btn" data-act="dedit" data-id="${e.id}" title="${E(T('edit'))}" aria-label="${E(T('edit'))}">✎</button>
              <button type="button" class="btn s icon-btn" data-act="ddel" data-id="${e.id}" title="${E(T('del'))}" aria-label="${E(T('del'))}">✕</button>
            </div>
          </div>
          <div class="diary-body ${fontCls}">${E(shownBody)}</div>
          ${isLong ? `<button type="button" class="btn s" style="margin-top:8px" data-act="dexpand" data-id="${e.id}">${isExp ? 'Thu gọn' : 'Đọc tiếp'}</button>` : ''}
          ${playerHtml}
          ${((e.tags || []).length || musicHtml) ? `<div class="row sp" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
            <div class="row" style="gap:5px">${(e.tags || []).map(t => `<button type="button" class="diary-tag" data-act="dtagpick" data-tag="${E(t)}">#${E(t)}</button>`).join('')}</div>
            ${musicHtml}
          </div>` : ''}
        </article>`;
      }).join('');

      return `${stats}${styleBar}${composer}${otd}${entries.length ? filterBar : ''}${listHtml || `<div class="card mute ${paperCls}">${E(entries.length ? T('dry_no_match') : T('dry_empty'))}</div>`}`;
    },

    on: {
      dpaper: el => { prefsOf().paper = el.dataset.p; },
      dfont: el => { prefsOf().font = el.value; },
      dfsup: () => { const p = prefsOf(); p.fontSize = Math.min(22, (Number(p.fontSize) || 16) + 1); },
      dfsdown: () => { const p = prefsOf(); p.fontSize = Math.max(13, (Number(p.fontSize) || 16) - 1); },
      duploadfont: el => {
        const f = el.files && el.files[0];
        if (!f) return false;
        f.arrayBuffer().then(buf => saveCustomFont(f.name.replace(/\.[^.]+$/, ''), buf))
          .then(() => {
            prefsOf().font = 'custom';
            A.save(); A.render();
            A.toast(T('dry_font_loaded'));
          })
          .catch(() => A.toast(T('dry_font_err')));
        return false;
      },
      dremfont: () => {
        removeCustomFont().then(() => {
          if (prefsOf().font === 'custom') prefsOf().font = 'patrick';
          A.save(); A.render();
          A.toast(T('dry_font_removed'));
        });
        return false;
      },
      dnew: () => { mod.composing = true; mod.editId = ''; mod.draftMood = 0; },
      dcancel: () => { mod.composing = false; mod.editId = ''; },
      dprompt: () => {
        const prompts = T('dry_prompts');
        if (!Array.isArray(prompts) || !prompts.length) return false;
        mod.promptIdx = (mod.promptIdx + 1) % prompts.length;
        const box = document.getElementById('dry-prompt-box');
        if (box) box.textContent = prompts[mod.promptIdx];
        return false;
      },
      dmood: el => {
        const m = Number(el.dataset.m) || 0;
        if (mod.editId) {
          const e = S().diary.find(x => x.id === mod.editId);
          if (e) e.mood = m;
        } else {
          mod.draftMood = m;
        }
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.toggle('on', Number(b.dataset.m) === m));
        return false;
      },
      dsave: d => {
        const s = S();
        if (!Array.isArray(s.diary)) s.diary = [];
        const tags = parseTags(d.tags);
        const music = (d.music || '').trim();
        const body = (d.body || '').trim();
        if (!body) return false;
        if (d.id) {
          const e = s.diary.find(x => x.id === d.id);
          if (e) {
            e.title = (d.title || '').trim();
            e.date = d.date || U.today();
            e.body = body;
            e.tags = tags;
            e.music = music;
            e.fav = !!d.fav;
          }
        } else {
          s.diary.push({
            id: U.uid(),
            date: d.date || U.today(),
            title: (d.title || '').trim(),
            mood: mod.draftMood,
            body,
            tags,
            music,
            fav: !!d.fav,
            createdAt: Date.now()
          });
        }
        mod.composing = false;
        mod.editId = '';
        A.toast(T('dry_saved'));
      },
      dedit: el => {
        mod.editId = el.dataset.id;
        mod.composing = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      ddel: el => {
        const s = S();
        const idx = s.diary.findIndex(x => x.id === el.dataset.id);
        if (idx < 0) return false;
        const removed = s.diary.splice(idx, 1)[0];
        A.toast(T('dry_deleted'), {
          label: T('dry_undo'),
          run: () => { s.diary.splice(idx, 0, removed); A.save(); A.render(); }
        });
      },
      dfav: el => {
        const e = S().diary.find(x => x.id === el.dataset.id);
        if (e) e.fav = !e.fav;
      },
      dexpand: el => {
        mod.expanded[el.dataset.id] = !mod.expanded[el.dataset.id];
      },
      dmusic: el => {
        mod.openMusic[el.dataset.id] = !mod.openMusic[el.dataset.id];
      },
      dtagpick: el => {
        const t = el.dataset.tag;
        mod.tagFilter = mod.tagFilter === t ? '' : t;
      },
      dfavonly: () => { mod.favOnly = !mod.favOnly; },
      dsearch: el => { mod.search = el.value; },
      dmoodf: el => { mod.moodFilter = Number(el.value); },
      dtagf: el => { mod.tagFilter = el.value; },
      dsort: el => { mod.sort = el.value; },
      djump: el => {
        const node = document.getElementById('dry-' + el.dataset.id);
        if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      },
      drandom: () => {
        const list = S().diary || [];
        if (!list.length) return false;
        const pick = list[Math.floor(Math.random() * list.length)];
        mod.expanded[pick.id] = true;
        A.render();
        setTimeout(() => {
          const node = document.getElementById('dry-' + pick.id);
          if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
        return false;
      },
      dexport: () => { exportMarkdown(S().diary || []); return false; }
    }
  };
})(window.A);
