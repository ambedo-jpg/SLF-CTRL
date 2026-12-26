(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const FB = {
    vi: {
      dry_write: 'Viết nhật ký', dry_edit: 'Sửa bài viết', dry_title_ph: 'Tiêu đề (tùy chọn)…',
      dry_body_ph: 'Hôm nay của bạn thế nào? Viết tự do những gì bạn đang nghĩ…',
      dry_tags_ph: 'Tag (vd: suyngam, nhac, banbe)', dry_music_ph: 'Link nhạc Spotify / YouTube (tùy chọn)',
      dry_prompt_btn: 'Gợi ý viết', dry_save_btn: 'Lưu trang này', dry_cancel: 'Hủy',
      dry_search_ph: 'Tìm trong nhật ký…', dry_all_moods: 'Mọi tâm trạng', dry_fav_only: 'Yêu thích',
      dry_all_tags: 'Mọi tag', dry_sort_new: 'Mới nhất', dry_sort_old: 'Cũ nhất',
      dry_random: 'Đọc ngẫu nhiên', dry_export_md: 'Xuất Markdown',
      dry_entries: 'Trang viết', dry_streak: 'Chuỗi viết', dry_words: 'Tổng số từ', dry_favs: 'Yêu thích',
      dry_empty: 'Chưa có trang nhật ký nào. Bắt đầu viết những dòng đầu tiên của bạn nhé.',
      dry_no_match: 'Không tìm thấy trang viết phù hợp.',
      dry_play_music: 'Nghe nhạc đính kèm', dry_hide_music: 'Ẩn trình phát', dry_open_link: 'Mở link ↗',
      dry_saved: 'Đã lưu trang nhật ký', dry_deleted: 'Đã xóa trang nhật ký', dry_undo: 'Hoàn tác',
      dry_on_this_day: 'Ngày này năm xưa', dry_words_unit: '{0} từ', dry_read_min: '~{0} phút đọc',
      dry_open: 'Mở', dry_read_more: 'Đọc tiếp', dry_collapse: 'Thu gọn',
      dry_clear_filters: 'Xóa bộ lọc', dry_mood_aria: 'Tâm trạng', dry_soundtrack: 'Nhạc đính kèm',
      dry_font_dec: 'Giảm cỡ chữ', dry_font_inc: 'Tăng cỡ chữ', dry_shortcut_hint: 'Ctrl+Enter để lưu nhanh',
      dry_style_toggle: 'Giấy & Phông', dry_style_lbl: 'Giấy & Phông chữ', dry_paper_clean: 'Sạch', dry_paper_lined: 'Kẻ ngang',
      dry_paper_grid: 'Ô ly', dry_paper_dot: 'Chấm bi', dry_paper_vintage: 'Giấy cổ',
      dry_font_default: 'Mặc định', dry_font_patrick: 'Viết tay gọn', dry_font_dancing: 'Viết tay mềm',
      dry_font_lora: 'Sách cổ điển', dry_font_mono: 'Máy đánh chữ', dry_font_custom: 'Chữ của tôi',
      dry_upload_font: 'Nạp font riêng (.ttf/.woff2)', dry_upload_font_short: '↑ Tải font', dry_font_loaded: 'Đã nạp font viết tay riêng',
      dry_font_err: 'File font không hợp lệ', dry_font_removed: 'Đã gỡ font riêng',
      dry_moods: ['Bình yên', 'Vui', 'Hào hứng', 'Suy tư', 'Biết ơn', 'Mệt', 'Buồn', 'Xúc động'],
      dry_prompts: ['Hôm nay có khoảnh khắc nhỏ nào làm bạn thấy dễ chịu?']
    },
    en: {
      dry_write: 'Write entry', dry_edit: 'Edit entry', dry_title_ph: 'Title (optional)…',
      dry_body_ph: 'How was your day? Write freely whatever is on your mind…',
      dry_tags_ph: 'Tags (e.g. reflection, music, friends)', dry_music_ph: 'Spotify / YouTube link (optional)',
      dry_prompt_btn: 'Writing prompt', dry_save_btn: 'Save entry', dry_cancel: 'Cancel',
      dry_search_ph: 'Search diary…', dry_all_moods: 'All moods', dry_fav_only: 'Favorites',
      dry_all_tags: 'All tags', dry_sort_new: 'Newest', dry_sort_old: 'Oldest',
      dry_random: 'Random entry', dry_export_md: 'Export Markdown',
      dry_entries: 'Entries', dry_streak: 'Streak', dry_words: 'Total words', dry_favs: 'Favorites',
      dry_empty: 'No diary entries yet. Start writing your first page.',
      dry_no_match: 'No matching entries.',
      dry_play_music: 'Play soundtrack', dry_hide_music: 'Hide player', dry_open_link: 'Open link ↗',
      dry_saved: 'Diary entry saved', dry_deleted: 'Entry deleted', dry_undo: 'Undo',
      dry_on_this_day: 'On this day', dry_words_unit: '{0} words', dry_read_min: '~{0} min read',
      dry_open: 'Open', dry_read_more: 'Read more', dry_collapse: 'Show less',
      dry_clear_filters: 'Clear filters', dry_mood_aria: 'Mood', dry_soundtrack: 'Soundtrack',
      dry_font_dec: 'Decrease font size', dry_font_inc: 'Increase font size', dry_shortcut_hint: 'Ctrl+Enter to save',
      dry_style_toggle: 'Paper & Font', dry_style_lbl: 'Paper & Font', dry_paper_clean: 'Clean', dry_paper_lined: 'Lined',
      dry_paper_grid: 'Grid', dry_paper_dot: 'Dot grid', dry_paper_vintage: 'Vintage',
      dry_font_default: 'Default', dry_font_patrick: 'Handwriting (neat)', dry_font_dancing: 'Handwriting (script)',
      dry_font_lora: 'Classic serif', dry_font_mono: 'Typewriter', dry_font_custom: 'My handwriting',
      dry_upload_font: 'Load custom font (.ttf/.woff2)', dry_upload_font_short: '↑ Upload font', dry_font_loaded: 'Custom handwriting font loaded',
      dry_font_err: 'Invalid font file', dry_font_removed: 'Custom font removed',
      dry_moods: ['Calm', 'Happy', 'Excited', 'Thoughtful', 'Grateful', 'Tired', 'Sad', 'Moved'],
      dry_prompts: ['What small moment today brought you comfort or peace?']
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

  let diaryFontsLoaded = false;
  function ensureDiaryFonts() {
    if (diaryFontsLoaded || document.getElementById('dry-fonts-css')) return;
    diaryFontsLoaded = true;
    const link = document.createElement('link');
    link.id = 'dry-fonts-css';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Dancing+Script:wght@500;700&family=Patrick+Hand&display=swap';
    document.head.appendChild(link);
  }

  const mod = A.mods.diary = {
    id: 'diary', group: 'life', order: 34, icon: '📝',
    label: 'Nhật ký', short: 'Nhật ký', labelEn: 'Diary', shortEn: 'Diary',
    subKey: 'sub_diary', keys: 'diary journal nhật ký viết note tâm trạng nhạc',
    moodFilter: -1, tagFilter: '', favOnly: false, search: '', sort: 'new',
    composing: false, editId: '', draftMood: 0, promptIdx: 0, showStyle: false,
    openMusic: {}, expanded: {},

    render() {
      ensureDiaryFonts();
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

      // Paper & Font customization bar (collapsible to keep diary clean)
      const styleBar = mod.showStyle ? `<div class="card diary-stylebar">
        <div class="row sp" style="gap:8px;margin-bottom:8px">
          <span class="sub"><b>${E(T('dry_style_lbl'))}</b></span>
          <div class="row" style="gap:4px">
            <button type="button" class="btn s icon-btn" data-act="dfsdown" title="${E(T('dry_font_dec'))}" aria-label="${E(T('dry_font_dec'))}">A−</button>
            <span class="sub num" style="min-width:34px;text-align:center">${fs}px</span>
            <button type="button" class="btn s icon-btn" data-act="dfsup" title="${E(T('dry_font_inc'))}" aria-label="${E(T('dry_font_inc'))}">A+</button>
            <button type="button" class="btn s icon-btn" data-act="dtogglestyle" title="${E(T('close'))}" aria-label="${E(T('close'))}">✕</button>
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
            <label class="btn s" style="cursor:pointer" title="${E(T('dry_upload_font'))}" aria-label="${E(T('dry_upload_font'))}">
              <span>${E(T('dry_upload_font_short'))}</span>
              <input type="file" accept=".ttf,.otf,.woff,.woff2" data-chg="duploadfont" style="display:none">
            </label>
            ${customFontLoaded ? `<button type="button" class="btn s icon-btn danger" data-act="dremfont" title="${E(T('del'))}" aria-label="${E(T('del'))}">✕</button>` : ''}
          </div>
        </div>
      </div>` : '';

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
              <button type="button" class="btn s" id="dry-zen-btn" data-act="dzen" title="${E(A.lang() === 'en' ? 'Zen focus mode' : 'Chế độ tập trung')}">🧘 ${E(A.lang() === 'en' ? 'Zen' : 'Tập trung')}</button>
              <button type="button" class="btn s ${mod.showStyle ? 'on' : ''}" data-act="dtogglestyle">🎨 ${E(T('dry_style_toggle'))}</button>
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
          <div class="mood-row" role="radiogroup" aria-label="${E(T('dry_mood_aria'))}">
            ${MOODS.map((em, i) => `
              <button type="button" class="mood-btn ${curMood === i ? 'on' : ''}" data-act="dmood" data-m="${i}" title="${E(moodLabel(i))}">
                <span>${em}</span><small>${E(moodLabel(i))}</small>
              </button>`).join('')}
          </div>
          <textarea name="body" id="dry-body-in" class="diary-area ${fontCls}" rows="7" placeholder="${E(T('dry_body_ph'))}" required>${E(editing ? editing.body : '')}</textarea>
          <div class="row" style="margin-top:8px">
            <input name="tags" class="grow" value="${E(editing ? (editing.tags || []).join(', ') : '')}" placeholder="${E(T('dry_tags_ph'))}">
            <input name="music" class="grow" value="${E(editing ? (editing.music || '') : '')}" placeholder="${E(T('dry_music_ph'))}">
          </div>
          <div class="row sp" style="margin-top:12px">
            <label class="row" style="gap:6px;cursor:pointer;font-size:13px">
              <input type="checkbox" name="fav" ${editing && editing.fav ? 'checked' : ''}>
              <span>⭐ ${E(T('dry_fav_only'))}</span>
            </label>
            <div class="row" style="gap:8px">
              <span class="sub" id="dry-draft-stat">${E(T('dry_shortcut_hint'))}</span>
              <button class="btn p">${E(T('dry_save_btn'))}</button>
            </div>
          </div>
        </form>`;
      } else {
        composer = `<div class="row sp" style="margin-bottom:12px">
          <button class="btn p" data-act="dnew">✍️ ${E(T('dry_write'))}</button>
          <div class="row" style="gap:6px">
            <button class="btn s ${mod.showStyle ? 'on' : ''}" data-act="dtogglestyle">🎨 ${E(T('dry_style_toggle'))}</button>
            ${entries.length ? `<button class="btn s" data-act="drandom">🎲 ${E(T('dry_random'))}</button>` : ''}
            ${entries.length ? `<button class="btn s" data-act="dexport">${E(T('dry_export_md'))}</button>` : ''}
          </div>
        </div>`;
      }

      // On this day banner
      const otd = onThisDay && !mod.composing && !editing ? `<div class="card diary-otd">
        <div class="row sp" style="margin-bottom:4px">
          <span class="pct-pill">🕰️ ${E(T('dry_on_this_day'))} · ${E(formatDatePretty(onThisDay.date))}</span>
          <button class="btn s" data-act="djump" data-id="${onThisDay.id}">${E(T('dry_open'))}</button>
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
        ${(mod.search || mod.moodFilter !== -1 || mod.tagFilter || mod.favOnly) ? `<button type="button" class="btn s" data-act="dclearf">${E(T('dry_clear_filters'))}</button>` : ''}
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
        const readMin = wc >= 180 ? ` · ${T('dry_read_min', Math.max(1, Math.round(wc / 200)))}` : '';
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
          ? `<div class="diary-player"><iframe src="${E(mInfo.src)}" height="${mInfo.height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="${E(T('dry_soundtrack'))}"></iframe></div>`
          : '';
        return `${header}
        <article class="card diary-entry ${paperCls}" style="${styleVar}" id="dry-${e.id}">
          <div class="row sp" style="gap:8px;align-items:flex-start">
            <div style="min-width:0;flex:1">
              <div class="row" style="gap:6px;margin-bottom:4px">
                <span class="diary-mood-pill">${em} ${E(moodLabel(e.mood))}</span>
                <span class="sub num">${E(formatDatePretty(e.date))}</span>
                <span class="sub num">· ${E(T('dry_words_unit', wc))}${E(readMin)}</span>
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
          ${isLong ? `<button type="button" class="btn s" style="margin-top:8px" data-act="dexpand" data-id="${e.id}">${E(isExp ? T('dry_collapse') : T('dry_read_more'))}</button>` : ''}
          ${playerHtml}
          ${((e.tags || []).length || musicHtml) ? `<div class="row sp" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
            <div class="row" style="gap:5px">${(e.tags || []).map(t => `<button type="button" class="diary-tag" data-act="dtagpick" data-tag="${E(t)}">#${E(t)}</button>`).join('')}</div>
            ${musicHtml}
          </div>` : ''}
        </article>`;
      }).join('');

      return `${stats}${composer}${styleBar}${otd}${entries.length ? filterBar : ''}${listHtml || `<div class="card mute ${paperCls}">${E(entries.length ? T('dry_no_match') : T('dry_empty'))}</div>`}`;
    },

    after() {
      const ta = document.getElementById('dry-body-in');
      if (!ta) { document.documentElement.classList.remove('dry-zen'); return; }
      const draftKey = 'ambedo_diary_draft';
      const stat = document.getElementById('dry-draft-stat');
      if (!mod.editId && !ta.value.trim()) {
        try {
          const saved = localStorage.getItem(draftKey);
          if (saved) { ta.value = saved; if (stat) stat.textContent = A.lang() === 'en' ? 'Draft restored' : 'Đã khôi phục bản nháp'; }
        } catch (e) {}
      }
      const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.max(160, ta.scrollHeight) + 'px'; };
      fit();
      let draftTimer = null;
      ta.addEventListener('input', () => {
        fit();
        if (mod.editId) return;
        clearTimeout(draftTimer);
        draftTimer = setTimeout(() => {
          try {
            if (ta.value.trim()) localStorage.setItem(draftKey, ta.value);
            else localStorage.removeItem(draftKey);
            if (stat) {
              const now = new Date();
              const hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0');
              stat.textContent = A.lang() === 'en' ? `Draft saved ${hh}:${mm}` : `Đã lưu nháp ${hh}:${mm}`;
            }
          } catch (e) {}
        }, 450);
      });
      const form = ta.closest('form');
      if (form) form.addEventListener('submit', () => { try { localStorage.removeItem(draftKey); } catch (e) {} document.documentElement.classList.remove('dry-zen'); });
      ta.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          if (form && form.requestSubmit) form.requestSubmit();
        }
      });
    },

    on: {
      dzen: () => {
        const on = document.documentElement.classList.toggle('dry-zen');
        const b = document.getElementById('dry-zen-btn');
        if (b) b.classList.toggle('on', on);
        return false;
      },
      dtogglestyle: () => { mod.showStyle = !mod.showStyle; },
      dclearf: () => { mod.search = ''; mod.moodFilter = -1; mod.tagFilter = ''; mod.favOnly = false; },
      dpaper: el => { prefsOf().paper = el.dataset.p; },
      dfont: el => { prefsOf().font = el.value; },
      dfsup: () => { const p = prefsOf(); p.fontSize = Math.min(22, (Number(p.fontSize) || 16) + 1); },
      dfsdown: () => { const p = prefsOf(); p.fontSize = Math.max(13, (Number(p.fontSize) || 16) - 1); },
      duploadfont: el => {
        const f = el.files && el.files[0];
        el.value = '';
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
