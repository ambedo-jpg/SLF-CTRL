// Books & PDF Reader module — personal bookshelf + desktop book-page reader.
// Metadata/progress/bookmarks/notes/highlights live in A.state.books (syncs via Gist).
// PDF binaries & cover thumbnails live in IndexedDB ('ambedo_books_db') to keep localStorage & sync tiny.
(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
  const IDB_NAME = 'ambedo_books_db';
  const IDB_FILES = 'files';
  const IDB_COVERS = 'covers';

  const HL_COLORS = [
    { id: 'yellow', hex: '#fde047', bg: 'rgba(250, 204, 21, 0.36)' },
    { id: 'green', hex: '#4ade80', bg: 'rgba(74, 222, 128, 0.32)' },
    { id: 'blue', hex: '#60a5fa', bg: 'rgba(96, 165, 250, 0.32)' },
    { id: 'pink', hex: '#f472b6', bg: 'rgba(244, 114, 182, 0.32)' }
  ];
  const HL_MAP = Object.fromEntries(HL_COLORS.map(c => [c.id, c]));

  const FB = {
    vi: {
      bk_add_pdf: 'Thêm PDF', bk_drop_hint: 'Kéo thả file PDF vào đây hoặc bấm "Thêm PDF" để bắt đầu kệ sách của bạn.',
      bk_total: 'Tổng sách', bk_reading: 'Đang đọc', bk_done: 'Đã xong', bk_notes_cnt: 'Ghi chú & HL',
      bk_st_all: 'Tất cả', bk_st_reading: 'Đang đọc', bk_st_want: 'Muốn đọc', bk_st_done: 'Đã xong',
      bk_search_ph: 'Tìm tên sách, tác giả…',
      bk_sort_recent: 'Đọc gần đây', bk_sort_added: 'Mới thêm', bk_sort_title: 'Tên A–Z', bk_sort_prog: 'Tiến độ',
      bk_empty: 'Kệ sách đang trống. Thêm bản PDF đầu tiên của bạn nhé.',
      bk_no_match: 'Không có sách nào khớp bộ lọc.',
      bk_open: 'Đọc', bk_relink: 'Nạp lại PDF', bk_missing_local: 'Chưa có file trên máy này',
      bk_edit: 'Sửa thông tin', bk_del: 'Xóa', bk_del_confirm: 'Xóa "{0}" cùng toàn bộ bookmark/note/highlight?',
      bk_export_md: 'Xuất Markdown', bk_page_prog: 'Trang {0}/{1}', bk_no_pages: 'Chưa rõ số trang',
      bk_author_ph: 'Tác giả (tùy chọn)', bk_title_ph: 'Tên sách',
      bk_saved: 'Đã lưu', bk_deleted: 'Đã xóa sách', bk_added: 'Đã thêm "{0}"',
      bk_loading_pdfjs: 'Đang tải trình đọc PDF…', bk_pdf_err: 'Không đọc được file PDF này (kiểm tra mạng hoặc file).',
      bk_relinked: 'Đã nạp lại file PDF!', bk_invalid_pdf: 'Vui lòng chọn file .pdf hợp lệ.',
      bk_back: 'Kệ sách', bk_mode_spread: '2 trang', bk_mode_single: '1 trang', bk_mode_scroll: 'Cuộn dọc',
      bk_theme_paper: 'Trắng', bk_theme_sepia: 'Giấy vàng', bk_theme_dusk: 'Dịu tối', bk_theme_night: 'Đêm',
      bk_fit_page: 'Vừa trang', bk_fit_width: 'Vừa ngang', bk_bm_add: 'Bookmark', bk_bm_on: 'Đã đánh dấu',
      bk_note_add: '+ Note', bk_find: 'Tìm trong sách', bk_find_ph: 'Tìm từ khóa…', bk_find_none: '0 kết quả',
      bk_panel_toc: 'Mục lục', bk_panel_bm: 'Bookmark', bk_panel_notes: 'Note & HL',
      bk_toc_empty: 'File PDF này không có mục lục nhúng.', bk_bm_empty: 'Chưa có bookmark nào. Bấm phím B để đánh dấu trang hiện tại.',
      bk_notes_empty: 'Chưa có ghi chú hay highlight nào. Bôi đen chữ trên trang để highlight, hoặc bấm "+ Note".',
      bk_bm_prompt: 'Nhãn bookmark cho trang {0} (tùy chọn):', bk_bm_added: 'Đã bookmark trang {0}',
      bk_bm_removed: 'Đã gỡ bookmark', bk_note_prompt: 'Ghi chú cho trang {0}:', bk_note_added: 'Đã lưu ghi chú',
      bk_hl_note_ph: 'Thêm ghi chú cho đoạn highlight…', bk_hl_saved: 'Đã lưu highlight', bk_hl_deleted: 'Đã xóa highlight',
      bk_copy: 'Copy', bk_copied: 'Đã copy', bk_to_diary: 'Chép sang Nhật ký', bk_sent_diary: 'Đã gửi trích dẫn sang Nhật ký!',
      bk_filter_all: 'Tất cả', bk_filter_hl: 'Highlight', bk_filter_note: 'Note',
      bk_fullscreen: 'Toàn màn hình', bk_focus: 'Ẩn thanh công cụ (H)', bk_shortcuts: 'Phím tắt: ←/→ lật trang · B bookmark · N note · Ctrl+F tìm · H ẩn thanh · F toàn màn hình · Esc đóng',
      bk_page_lbl: 'Trang', bk_unknown_author: 'Chưa rõ tác giả', bk_exported: 'Đã xuất file Markdown',
      bk_layout_wide: 'Lưới lớn', bk_layout_grid: 'Lưới chuẩn', bk_layout_compact: 'Lưới gọn', bk_layout_list: 'Danh sách',
      bk_cover_lbl: 'Ảnh bìa sách', bk_cover_pick: 'Đổi ảnh bìa', bk_cover_reset: 'Bìa PDF gốc',
      bk_cover_url_ph: 'Hoặc dán link ảnh (https://…)', bk_cover_drop_hint: 'Kéo thả ảnh vào đây',
      bk_cover_saved: 'Đã cập nhật ảnh bìa!', bk_cover_reset_ok: 'Đã đặt lại bìa PDF gốc',
      bk_invalid_img: 'Vui lòng chọn file ảnh hợp lệ.', bk_cover_err: 'Không xử lý được ảnh bìa này.'
    },
    en: {
      bk_add_pdf: 'Add PDF', bk_drop_hint: 'Drop a PDF file here or click "Add PDF" to start your bookshelf.',
      bk_total: 'Books', bk_reading: 'Reading', bk_done: 'Finished', bk_notes_cnt: 'Notes & HL',
      bk_st_all: 'All', bk_st_reading: 'Reading', bk_st_want: 'Want to read', bk_st_done: 'Finished',
      bk_search_ph: 'Search title, author…',
      bk_sort_recent: 'Recently read', bk_sort_added: 'Recently added', bk_sort_title: 'Title A–Z', bk_sort_prog: 'Progress',
      bk_empty: 'Your shelf is empty. Add your first PDF book.',
      bk_no_match: 'No books match your filters.',
      bk_open: 'Read', bk_relink: 'Re-link PDF', bk_missing_local: 'File not on this device',
      bk_edit: 'Edit info', bk_del: 'Delete', bk_del_confirm: 'Delete "{0}" along with all bookmarks/notes/highlights?',
      bk_export_md: 'Export Markdown', bk_page_prog: 'Page {0}/{1}', bk_no_pages: 'Unknown pages',
      bk_author_ph: 'Author (optional)', bk_title_ph: 'Book title',
      bk_saved: 'Saved', bk_deleted: 'Book deleted', bk_added: 'Added "{0}"',
      bk_loading_pdfjs: 'Loading PDF reader…', bk_pdf_err: 'Could not open this PDF (check connection or file).',
      bk_relinked: 'PDF re-linked!', bk_invalid_pdf: 'Please select a valid .pdf file.',
      bk_back: 'Library', bk_mode_spread: '2-page', bk_mode_single: '1-page', bk_mode_scroll: 'Scroll',
      bk_theme_paper: 'Paper', bk_theme_sepia: 'Sepia', bk_theme_dusk: 'Dusk', bk_theme_night: 'Night',
      bk_fit_page: 'Fit page', bk_fit_width: 'Fit width', bk_bm_add: 'Bookmark', bk_bm_on: 'Bookmarked',
      bk_note_add: '+ Note', bk_find: 'Find in book', bk_find_ph: 'Search text…', bk_find_none: '0 matches',
      bk_panel_toc: 'Contents', bk_panel_bm: 'Bookmarks', bk_panel_notes: 'Notes & HL',
      bk_toc_empty: 'No embedded outline in this PDF.', bk_bm_empty: 'No bookmarks yet. Press B to bookmark this page.',
      bk_notes_empty: 'No notes or highlights yet. Select text on a page to highlight, or click "+ Note".',
      bk_bm_prompt: 'Bookmark label for page {0} (optional):', bk_bm_added: 'Bookmarked page {0}',
      bk_bm_removed: 'Bookmark removed', bk_note_prompt: 'Note for page {0}:', bk_note_added: 'Note saved',
      bk_hl_note_ph: 'Add a note to this highlight…', bk_hl_saved: 'Highlight saved', bk_hl_deleted: 'Highlight deleted',
      bk_copy: 'Copy', bk_copied: 'Copied', bk_to_diary: 'Send to Diary', bk_sent_diary: 'Sent quote to Diary!',
      bk_filter_all: 'All', bk_filter_hl: 'Highlights', bk_filter_note: 'Notes',
      bk_fullscreen: 'Fullscreen', bk_focus: 'Focus mode (H)', bk_shortcuts: 'Shortcuts: ←/→ turn page · B bookmark · N note · Ctrl+F find · H focus · F fullscreen · Esc close',
      bk_page_lbl: 'Page', bk_unknown_author: 'Unknown author', bk_exported: 'Exported Markdown',
      bk_layout_wide: 'Large grid', bk_layout_grid: 'Standard grid', bk_layout_compact: 'Compact grid', bk_layout_list: 'List view',
      bk_cover_lbl: 'Book cover', bk_cover_pick: 'Change cover', bk_cover_reset: 'Reset to PDF',
      bk_cover_url_ph: 'Or paste image URL (https://…)', bk_cover_drop_hint: 'Drop an image here',
      bk_cover_saved: 'Cover updated!', bk_cover_reset_ok: 'Reset to PDF cover',
      bk_invalid_img: 'Please select a valid image file.', bk_cover_err: 'Could not process this image.'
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

  // ---- State accessor ----
  function bk() {
    if (!S().books) S().books = { items: [], movies: [], music: [], activeTab: 'books', prefs: {} };
    if (!Array.isArray(S().books.items)) S().books.items = [];
    if (!Array.isArray(S().books.movies)) S().books.movies = [];
    if (!Array.isArray(S().books.music)) S().books.music = [];
    if (!S().books.activeTab) S().books.activeTab = 'books';
    if (!S().books.prefs) S().books.prefs = {};
    S().books.prefs = Object.assign({
      theme: 'sepia', viewMode: 'spread', scale: 1, fit: 'page', sidebarOpen: true, sidebarTab: 'toc', bgMusicId: '', libLayout: 'grid'
    }, S().books.prefs);
    return S().books;
  }
  const L = (vi, en) => (A.lang && A.lang() === 'en') ? en : vi;

  // Parse YouTube video or playlist URL into an embeddable URL + thumbnail
  function parseYT(url) {
    const u = String(url || '').trim();
    if (!u) return null;
    try {
      const parsed = new URL(u.startsWith('http') ? u : 'https://' + u);
      const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '');
      if (host === 'youtu.be') {
        const vid = parsed.pathname.slice(1).split('/')[0];
        if (vid) return { type: 'video', id: vid, embed: `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`, thumb: `https://img.youtube.com/vi/${vid}/hqdefault.jpg` };
      }
      if (host.includes('youtube.com')) {
        const list = parsed.searchParams.get('list');
        const v = parsed.searchParams.get('v');
        if (parsed.pathname.startsWith('/shorts/')) {
          const vid = parsed.pathname.split('/')[2];
          if (vid) return { type: 'video', id: vid, embed: `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`, thumb: `https://img.youtube.com/vi/${vid}/hqdefault.jpg` };
        }
        if (v) {
          const extra = list ? `&list=${encodeURIComponent(list)}` : '';
          return { type: 'video', id: v, embed: `https://www.youtube.com/embed/${v}?autoplay=1&rel=0${extra}`, thumb: `https://img.youtube.com/vi/${v}/hqdefault.jpg` };
        }
        if (list) {
          return { type: 'playlist', id: list, embed: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(list)}&autoplay=1`, thumb: '' };
        }
      }
    } catch (e) {}
    return null;
  }
  const prefs = () => bk().prefs;
  let scrollSaveTimer = null;
  const scheduleScrollSave = () => {
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(() => { if (R.open && R.book) A.save(); }, 600);
  };
  const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fmtBytes = b => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';

  const LAYOUT_OPTS = [
    { id: 'wide', key: 'bk_layout_wide', svg: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>' },
    { id: 'grid', key: 'bk_layout_grid', svg: '<rect x="3" y="4" width="4.8" height="6.5" rx="1"/><rect x="9.6" y="4" width="4.8" height="6.5" rx="1"/><rect x="16.2" y="4" width="4.8" height="6.5" rx="1"/><rect x="3" y="13.5" width="4.8" height="6.5" rx="1"/><rect x="9.6" y="13.5" width="4.8" height="6.5" rx="1"/><rect x="16.2" y="13.5" width="4.8" height="6.5" rx="1"/>' },
    { id: 'compact', key: 'bk_layout_compact', svg: '<rect x="2.5" y="3" width="3.5" height="4.5" rx=".8"/><rect x="7.7" y="3" width="3.5" height="4.5" rx=".8"/><rect x="12.8" y="3" width="3.5" height="4.5" rx=".8"/><rect x="18" y="3" width="3.5" height="4.5" rx=".8"/><rect x="2.5" y="9.75" width="3.5" height="4.5" rx=".8"/><rect x="7.7" y="9.75" width="3.5" height="4.5" rx=".8"/><rect x="12.8" y="9.75" width="3.5" height="4.5" rx=".8"/><rect x="18" y="9.75" width="3.5" height="4.5" rx=".8"/><rect x="2.5" y="16.5" width="3.5" height="4.5" rx=".8"/><rect x="7.7" y="16.5" width="3.5" height="4.5" rx=".8"/><rect x="12.8" y="16.5" width="3.5" height="4.5" rx=".8"/><rect x="18" y="16.5" width="3.5" height="4.5" rx=".8"/>' },
    { id: 'list', key: 'bk_layout_list', svg: '<rect x="3" y="4" width="4" height="4" rx=".8"/><path d="M10 6h11"/><rect x="3" y="10" width="4" height="4" rx=".8"/><path d="M10 12h11"/><rect x="3" y="16" width="4" height="4" rx=".8"/><path d="M10 18h11"/>' }
  ];
  function currentLayout() {
    const l = prefs().libLayout;
    return LAYOUT_OPTS.some(o => o.id === l) ? l : 'grid';
  }
  function renderLayoutSwitch() {
    const cur = currentLayout();
    return `<div class="bk-layout-seg" role="group" aria-label="Layout">
      ${LAYOUT_OPTS.map(o => `<button type="button" class="bk-layout-btn ${cur === o.id ? 'on' : ''}" data-bklayout="${o.id}" title="${E(T(o.key))}" aria-label="${E(T(o.key))}" aria-pressed="${cur === o.id}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${o.svg}</svg>
      </button>`).join('')}
    </div>`;
  }

  // ---- IndexedDB (separate DB for PDFs & covers) ----
  let idbPromise = null;
  const coverUrlCache = new Map();
  const localFileExists = new Map();

  function openIDB() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise(resolve => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_FILES)) db.createObjectStore(IDB_FILES);
          if (!db.objectStoreNames.contains(IDB_COVERS)) db.createObjectStore(IDB_COVERS);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
    return idbPromise;
  }
  async function idbGet(store, key) {
    const db = await openIDB(); if (!db) return null;
    return new Promise(res => {
      try {
        const r = db.transaction(store).objectStore(store).get(key);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }
  async function idbPut(store, key, val) {
    const db = await openIDB(); if (!db) return false;
    return new Promise(res => {
      try {
        const tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(val, key);
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      } catch (e) { res(false); }
    });
  }
  async function idbDel(store, key) {
    const db = await openIDB(); if (!db) return;
    try { db.transaction(store, 'readwrite').objectStore(store).delete(key); } catch (e) {}
  }

  // ---- Lazy load PDF.js ----
  let pdfjsPromise = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PDFJS_CDN + '/pdf.min.js';
      s.async = true;
      s.onload = () => {
        if (!window.pdfjsLib) { pdfjsPromise = null; return reject(new Error('pdfjsLib missing')); }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN + '/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      };
      s.onerror = () => { pdfjsPromise = null; reject(new Error('Failed to load pdf.js')); };
      document.head.appendChild(s);
    });
    return pdfjsPromise;
  }

  // ---- Library UI state ----
  let libFilter = { q: '', status: 'all', sort: 'recent' };
  let editingBookId = '';
  let movFilter = { q: '', status: 'all', sort: 'added' };
  let movFormOpen = false;
  let editMovId = '';
  let musFilter = { q: '', mood: 'all' };
  let musFormOpen = false;
  let editMusId = '';
  let playingMusId = '';

  // ---- Active Reader runtime state ----
  const R = {
    open: false, book: null, pdf: null, overlay: null,
    outline: [], pageTextCache: new Map(),
    searchOpen: false, searchQuery: '', searchResults: [], searchIdx: -1,
    notesFilter: 'all', focus: false, scrollObserver: null,
    selPopover: null, activeHlPopover: null, metaPop: null, musicPop: null, resizeTimer: null,
    zoomTimer: null, prefetchTimer: null, renderedScale: 0, navDir: 0,
    activeTasks: new Set(), canvasCache: new Map(),
    sbEditId: '', sbAddingBm: false, sbAddingNote: false,
    renderToken: 0, pageWrapMap: new Map()
  };

  function cancelRenderTasks() {
    R.activeTasks.forEach(t => { try { t.cancel(); } catch (e) {} });
    R.activeTasks.clear();
  }
  function cacheKey(pageNum, scale) { return `${pageNum}@${Math.round(scale * 100)}`; }
  function cachePutCanvas(key, entry) {
    if (R.canvasCache.has(key)) R.canvasCache.delete(key);
    R.canvasCache.set(key, entry);
    // Keep up to 8 pre-rendered pages in memory so prev/next flips are instant
    while (R.canvasCache.size > 8) {
      const oldest = R.canvasCache.keys().next().value;
      R.canvasCache.delete(oldest);
    }
  }

  function getBook(id) { return bk().items.find(b => b.id === id) || null; }

  // ---- Cover generation & custom covers ----
  async function generateCover(pdf, bookId) {
    try {
      const page = await pdf.getPage(1);
      const vp0 = page.getViewport({ scale: 1 });
      const targetW = 360;
      const vp = page.getViewport({ scale: targetW / vp0.width });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width);
      c.height = Math.round(vp.height);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
      if (blob) {
        await idbPut(IDB_COVERS, bookId, blob);
        const old = coverUrlCache.get(bookId);
        if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
        coverUrlCache.set(bookId, URL.createObjectURL(blob));
      }
    } catch (e) {}
  }

  function fileToImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = e => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  async function compressCoverImage(file) {
    const img = await fileToImage(file);
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const maxW = 560, maxH = 840;
    const scale = Math.min(1, maxW / sw, maxH / sh);
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const c = document.createElement('canvas');
    c.width = dw;
    c.height = dh;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dw, dh);
    ctx.drawImage(img, 0, 0, dw, dh);
    return new Promise(res => c.toBlob(res, 'image/jpeg', 0.86));
  }

  async function setBookCoverFromFile(bookId, file) {
    const b = getBook(bookId);
    if (!b) return;
    if (!file || (!/^image\//i.test(file.type) && !/\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name))) {
      return A.toast(T('bk_invalid_img'));
    }
    try {
      const blob = await compressCoverImage(file);
      if (!blob) return A.toast(T('bk_cover_err'));
      const ok = await idbPut(IDB_COVERS, b.id, blob);
      if (!ok) return A.toast(T('bk_cover_err'));
      const old = coverUrlCache.get(b.id);
      if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
      coverUrlCache.set(b.id, URL.createObjectURL(blob));
      b.customCover = true;
      b.coverUrl = '';
      A.save();
      A.toast(T('bk_cover_saved'));
      A.render();
    } catch (e) {
      A.toast(T('bk_cover_err'));
    }
  }

  async function resetBookCover(bookId) {
    const b = getBook(bookId);
    if (!b) return;
    b.customCover = false;
    b.coverUrl = '';
    const old = coverUrlCache.get(b.id);
    if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
    coverUrlCache.delete(b.id);
    await idbDel(IDB_COVERS, b.id);
    const buf = await idbGet(IDB_FILES, b.id);
    if (buf) {
      try {
        const lib = await loadPdfJs();
        const pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
        await generateCover(pdf, b.id);
        try { pdf.destroy(); } catch (e) {}
      } catch (e) {}
    }
    A.save();
    A.toast(T('bk_cover_reset_ok'));
    A.render();
  }

  function normBookKey(s) {
    return String(s || '')
      .replace(/\.pdf$/i, '')
      .replace(/\s*\(cleaned\)|\s*\(bản sách giấy\)/gi, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function splitTitleAuthorFromFile(fileName) {
    const base = String(fileName || '').replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').trim();
    const parts = base.split(/\s+-\s+/);
    if (parts.length >= 2) {
      return { title: parts.slice(0, -1).join(' - ').trim(), author: parts[parts.length - 1].trim() };
    }
    return { title: base, author: '' };
  }

  function findMatchingBook(fileName) {
    const parsed = splitTitleAuthorFromFile(fileName);
    const fTitleKey = normBookKey(parsed.title);
    const fFullKey = normBookKey(fileName);
    if (!fTitleKey) return null;
    const items = bk().items;
    // Exact title/filename match first
    for (const b of items) {
      const bt = normBookKey(b.title);
      const bf = normBookKey(b.fileName);
      if (bt && bt === fTitleKey) return b;
      if (bf && (bf === fFullKey || bf === fTitleKey)) return b;
    }
    // Prefix match (e.g. "Bố Già" <-> "Bố Già Mario Puzo")
    if (fTitleKey.length >= 5) {
      for (const b of items) {
        const bt = normBookKey(b.title);
        if (!bt || bt.length < 5) continue;
        if (bt.startsWith(fTitleKey + ' ') || fTitleKey.startsWith(bt + ' ')) return b;
      }
    }
    return null;
  }

  async function addPdfFile(file, relinkBookId, quiet) {
    if (!file || (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf')) {
      if (!quiet) A.toast(T('bk_invalid_pdf'));
      return { status: 'error' };
    }
    if (!quiet) A.toast(T('bk_loading_pdfjs'));
    let buf;
    try { buf = await file.arrayBuffer(); } catch (e) { if (!quiet) A.toast(T('bk_pdf_err')); return { status: 'error' }; }

    let numPages = 0, pdf = null;
    try {
      const lib = await loadPdfJs();
      pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
      numPages = pdf.numPages;
    } catch (e) {
      if (!quiet) A.toast(T('bk_pdf_err'));
      return { status: 'error' };
    }

    const parsed = splitTitleAuthorFromFile(file.name);

    if (relinkBookId) {
      const b = getBook(relinkBookId);
      if (!b) { try { pdf.destroy(); } catch (e) {} return { status: 'error' }; }
      await idbPut(IDB_FILES, b.id, buf);
      localFileExists.set(b.id, true);
      b.numPages = numPages;
      if (!b.currentPage || b.currentPage < 1) b.currentPage = 1;
      if (b.currentPage > numPages) b.currentPage = numPages;
      b.fileName = file.name;
      b.fileSize = file.size;
      if (!b.author && parsed.author) b.author = parsed.author;
      if (!b.customCover) await generateCover(pdf, b.id);
      try { pdf.destroy(); } catch (e) {}
      if (!quiet) { A.save(); A.toast(T('bk_relinked')); A.render(); }
      return { status: 'relinked', title: b.title };
    }

    const cleanTitle = parsed.title || file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
    const id = uid('bk');
    const ok = await idbPut(IDB_FILES, id, buf);
    if (!ok) { try { pdf.destroy(); } catch (e) {} if (!quiet) A.toast(T('bk_pdf_err')); return { status: 'error' }; }
    localFileExists.set(id, true);
    await generateCover(pdf, id);
    try { pdf.destroy(); } catch (e) {}

    bk().items.unshift({
      id, title: cleanTitle, author: parsed.author || '', status: 'want',
      fileName: file.name, fileSize: file.size,
      numPages, currentPage: 1,
      addedAt: Date.now(), lastReadAt: Date.now(),
      bookmarks: [], notes: [], highlights: []
    });
    if (!quiet) { A.save(); A.toast(T('bk_added', cleanTitle)); A.render(); }
    return { status: 'added', title: cleanTitle };
  }

  async function addPdfFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => f && (/\.pdf$/i.test(f.name) || f.type === 'application/pdf'));
    if (!files.length) return A.toast(T('bk_invalid_pdf'));

    if (files.length === 1) {
      const f = files[0];
      const match = findMatchingBook(f.name);
      if (match) {
        const res = await addPdfFile(f, match.id, true);
        A.save(); A.render();
        if (res.status === 'relinked') A.toast(L(`Đã cập nhật "${match.title}" (giữ nguyên note/highlight)`, `Updated "${match.title}" (kept notes/highlights)`));
        else A.toast(T('bk_pdf_err'));
        return;
      }
      return addPdfFile(f);
    }

    let added = 0, updated = 0, failed = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      A.toast(L(`Đang xử lý ${i + 1}/${files.length}: ${f.name}`, `Processing ${i + 1}/${files.length}: ${f.name}`));
      const match = findMatchingBook(f.name);
      const res = await addPdfFile(f, match ? match.id : '', true);
      if (res.status === 'added') added++;
      else if (res.status === 'relinked') updated++;
      else failed++;
    }
    A.save();
    A.render();
    A.toast(L(
      `Xong! Đã thêm ${added}, cập nhật ${updated}${failed ? `, lỗi ${failed}` : ''} cuốn.`,
      `Done! Added ${added}, updated ${updated}${failed ? `, failed ${failed}` : ''}.`
    ));
  }

  // ---- Export Notes & Highlights to Markdown ----
  function exportBookMarkdown(book) {
    const lines = [
      `# ${book.title}`,
      book.author ? `> **Author:** ${book.author}` : '',
      `> **Progress:** ${book.currentPage || 1} / ${book.numPages || '?'}`,
      ''
    ].filter(x => x !== undefined);

    if (book.bookmarks && book.bookmarks.length) {
      lines.push('## Bookmarks');
      book.bookmarks.slice().sort((a, b) => a.page - b.page).forEach(bm => {
        lines.push(`- **p.${bm.page}**${bm.label ? ' — ' + bm.label : ''}`);
      });
      lines.push('');
    }
    const items = [];
    (book.highlights || []).forEach(h => items.push({ type: 'hl', page: h.page, text: h.text, note: h.note, color: h.color, ts: h.ts }));
    (book.notes || []).forEach(n => items.push({ type: 'note', page: n.page, text: n.text, ts: n.ts }));
    items.sort((a, b) => a.page - b.page || (a.ts || 0) - (b.ts || 0));

    if (items.length) {
      lines.push('## Highlights & Notes');
      items.forEach(it => {
        if (it.type === 'hl') {
          lines.push(`### p.${it.page} (${it.color || 'yellow'})`);
          lines.push(`> ${it.text.replace(/\n/g, '\n> ')}`);
          if (it.note) lines.push('', `**Note:** ${it.note}`);
          lines.push('');
        } else {
          lines.push(`### p.${it.page} (Note)`);
          lines.push(it.text, '');
        }
      });
    }
    const md = lines.join('\n').trim() + '\n';
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (book.title || 'book').replace(/[^\w\s\u00C0-\u024F\u1E00-\u1EFF-]/g, '').trim().replace(/\s+/g, '-') + '-notes.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    A.toast(T('bk_exported'));
  }

  // ---- Send quote/note to Diary ----
  function sendToDiary(book, page, quote, note) {
    if (!Array.isArray(S().diary)) S().diary = [];
    const today = A.util.today ? A.util.today() : new Date().toISOString().slice(0, 10);
    const body = [
      `> "${quote}"`,
      note ? `\n${note}` : '',
      `\n— *${book.title}* (${T('bk_page_lbl')} ${page})`
    ].filter(Boolean).join('\n');
    S().diary.unshift({
      id: uid('d'), date: today, ts: Date.now(), mood: 3,
      title: `📖 ${book.title} (p.${page})`, body,
      tags: ['sach', 'trichdan'], fav: false, music: ''
    });
    A.save();
    A.toast(T('bk_sent_diary'));
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => A.toast(T('bk_copied'))).catch(() => fallbackCopy(txt));
    } else fallbackCopy(txt);
  }
  function fallbackCopy(txt) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); A.toast(T('bk_copied')); } catch (e) {}
    ta.remove();
  }

  // =========================================================================
  // READER (Full-viewport desktop book-page experience)
  // =========================================================================
  async function openReader(bookId) {
    const book = getBook(bookId);
    if (!book) return;
    if (!Array.isArray(book.bookmarks)) book.bookmarks = [];
    if (!Array.isArray(book.notes)) book.notes = [];
    if (!Array.isArray(book.highlights)) book.highlights = [];

    const buf = await idbGet(IDB_FILES, book.id);
    if (!buf) {
      localFileExists.set(book.id, false);
      A.toast(T('bk_missing_local'));
      A.render();
      return;
    }

    A.toast(T('bk_loading_pdfjs'));
    let pdf;
    try {
      const lib = await loadPdfJs();
      pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
    } catch (e) {
      return A.toast(T('bk_pdf_err'));
    }

    R.open = true;
    R.book = book;
    R.pdf = pdf;
    R.outline = [];
    R.pageTextCache.clear();
    R.searchOpen = false;
    R.searchQuery = '';
    R.searchResults = [];
    R.searchIdx = -1;
    R.focus = false;
    R.pageWrapMap.clear();
    book.numPages = pdf.numPages;
    if (!book.currentPage || book.currentPage < 1 || book.currentPage > pdf.numPages) book.currentPage = 1;
    book.lastReadAt = Date.now();
    if (book.status === 'want') book.status = 'reading';
    A.save();

    if (!book.customCover && !coverUrlCache.has(book.id)) generateCover(pdf, book.id);

    // Load PDF outline (TOC)
    resolveOutline(pdf).then(list => {
      R.outline = list;
      if (R.open && R.book && R.book.id === book.id && prefs().sidebarTab === 'toc') renderSidebar();
    }).catch(() => {});

    mountReaderShell();
    document.addEventListener('keydown', onReaderKey);
    document.addEventListener('keyup', onReaderKeyUp);
    window.addEventListener('blur', detachWheelZoom);
    document.addEventListener('mouseup', onSelectionEnd);
    document.addEventListener('mousedown', onDocMouseDown);
    window.addEventListener('resize', onReaderResize);
    renderPages();
    renderSidebar();
  }

  async function resolveOutline(pdf) {
    const raw = await pdf.getOutline();
    if (!raw || !raw.length) return [];
    const out = [];
    async function walk(items, depth) {
      for (const it of items) {
        let pageNum = null;
        try {
          let dest = it.dest;
          if (typeof dest === 'string') dest = await pdf.getDestination(dest);
          if (Array.isArray(dest) && dest[0]) {
            const idx = await pdf.getPageIndex(dest[0]);
            pageNum = idx + 1;
          }
        } catch (e) {}
        out.push({ title: it.title || '(Untitled)', page: pageNum, depth });
        if (it.items && it.items.length) await walk(it.items, depth + 1);
      }
    }
    await walk(raw, 0);
    return out;
  }

  function closeReader() {
    if (!R.open) return;
    if (R.musicPop) { R.musicPop.remove(); R.musicPop = null; }
    R.open = false;
    R.renderToken++;
    clearTimeout(R.zoomTimer);
    clearTimeout(R.prefetchTimer);
    clearTimeout(R.resizeTimer);
    cancelRenderTasks();
    if (scrollSaveTimer) { clearTimeout(scrollSaveTimer); scrollSaveTimer = null; A.save(); }
    if (R.scrollObserver) { R.scrollObserver.disconnect(); R.scrollObserver = null; }
    document.removeEventListener('keydown', onReaderKey);
    document.removeEventListener('keyup', onReaderKeyUp);
    window.removeEventListener('blur', detachWheelZoom);
    detachWheelZoom();
    document.removeEventListener('mouseup', onSelectionEnd);
    document.removeEventListener('mousedown', onDocMouseDown);
    window.removeEventListener('resize', onReaderResize);
    closePopovers();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (R.overlay) { R.overlay.remove(); R.overlay = null; }
    document.body.classList.remove('bkr-lock');
    if (R.pdf) { try { R.pdf.destroy(); } catch (e) {} R.pdf = null; }
    R.book = null;
    R.renderedScale = 0;
    R.navDir = 0;
    R.pageWrapMap.clear();
    R.canvasCache.clear();
    A.render();
  }

  function mountReaderShell() {
    if (R.overlay) R.overlay.remove();
    const p = prefs(), b = R.book;
    const ov = document.createElement('div');
    ov.className = `bkr-overlay theme-${p.theme}` + (p.sidebarOpen ? ' sb-open' : '') + (R.focus ? ' focus' : '');
    ov.innerHTML = `
      <header class="bkr-top">
        <div class="bkr-top-l">
          <button type="button" class="bkr-btn" data-bkr="close" title="Esc">← ${E(T('bk_back'))}</button>
          <button type="button" class="bkr-title-wrap bkr-title-btn" data-bkr="edit-meta" title="${E(T('bk_edit'))}">
            <div class="bkr-book-title"><span id="bkr-title-txt">${E(b.title)}</span> <span class="bkr-edit-ico">✎</span></div>
            <div class="bkr-book-sub" id="bkr-author-txt">${E(b.author || T('bk_unknown_author'))}</div>
          </button>
        </div>
        <div class="bkr-top-c">
          <div class="bkr-seg" role="group">
            <button type="button" class="bkr-seg-btn ${p.viewMode === 'spread' ? 'on' : ''}" data-mode="spread">${E(T('bk_mode_spread'))}</button>
            <button type="button" class="bkr-seg-btn ${p.viewMode === 'single' ? 'on' : ''}" data-mode="single">${E(T('bk_mode_single'))}</button>
            <button type="button" class="bkr-seg-btn ${p.viewMode === 'scroll' ? 'on' : ''}" data-mode="scroll">${E(T('bk_mode_scroll'))}</button>
          </div>
          <div class="bkr-zoom">
            <button type="button" class="bkr-btn icon" data-bkr="z-out" title="-">−</button>
            <button type="button" class="bkr-btn bkr-fit-lbl" data-bkr="fit-toggle" id="bkr-zoom-lbl">100%</button>
            <button type="button" class="bkr-btn icon" data-bkr="z-in" title="+">+</button>
          </div>
          <div class="bkr-themes">
            <button type="button" class="bkr-th paper ${p.theme === 'paper' ? 'on' : ''}" data-theme="paper" title="${E(T('bk_theme_paper'))}"></button>
            <button type="button" class="bkr-th sepia ${p.theme === 'sepia' ? 'on' : ''}" data-theme="sepia" title="${E(T('bk_theme_sepia'))}"></button>
            <button type="button" class="bkr-th dusk ${p.theme === 'dusk' ? 'on' : ''}" data-theme="dusk" title="${E(T('bk_theme_dusk'))}"></button>
            <button type="button" class="bkr-th night ${p.theme === 'night' ? 'on' : ''}" data-theme="night" title="${E(T('bk_theme_night'))}"></button>
          </div>
        </div>
        <div class="bkr-top-r">
          <button type="button" class="bkr-btn icon" data-bkr="music" id="bkr-music-btn" title="${E(L('Nhạc nền YouTube', 'Background YouTube music'))}">🎧</button>
          <button type="button" class="bkr-btn icon" data-bkr="bm-toggle" id="bkr-bm-btn" title="${E(T('bk_bm_add'))} (B)">🔖</button>
          <button type="button" class="bkr-btn" data-bkr="note-add" title="${E(T('bk_note_add'))} (N)">${E(T('bk_note_add'))}</button>
          <button type="button" class="bkr-btn icon" data-bkr="find-toggle" title="${E(T('bk_find'))} (Ctrl+F)">${A.svg('search', 16)}</button>
          <button type="button" class="bkr-btn icon" data-bkr="export" title="${E(T('bk_export_md'))}">${A.svg('download', 16)}</button>
          <button type="button" class="bkr-btn icon" data-bkr="fs" title="${E(T('bk_fullscreen'))} (F)">⛶</button>
          <button type="button" class="bkr-btn icon ${p.sidebarOpen ? 'on' : ''}" data-bkr="sb-toggle" id="bkr-sb-btn" title="Sidebar">☰</button>
        </div>
      </header>
      <div class="bkr-search-bar" id="bkr-search-bar" hidden>
        <input id="bkr-search-inp" placeholder="${E(T('bk_find_ph'))}">
        <span id="bkr-search-cnt" class="bkr-search-cnt"></span>
        <button type="button" class="bkr-btn icon" data-bkr="find-prev">↑</button>
        <button type="button" class="bkr-btn icon" data-bkr="find-next">↓</button>
        <button type="button" class="bkr-btn icon" data-bkr="find-close">${A.svg('x', 15)}</button>
      </div>
      <div class="bkr-body">
        <div class="bkr-stage-wrap" id="bkr-stage-wrap">
          <div class="bkr-stage" id="bkr-stage"></div>
        </div>
        <aside class="bkr-sidebar" id="bkr-sidebar">
          <div class="bkr-sb-tabs">
            <button type="button" class="bkr-sb-tab ${p.sidebarTab === 'toc' ? 'on' : ''}" data-sbtab="toc">${E(T('bk_panel_toc'))}</button>
            <button type="button" class="bkr-sb-tab ${p.sidebarTab === 'bookmarks' ? 'on' : ''}" data-sbtab="bookmarks">${E(T('bk_panel_bm'))}</button>
            <button type="button" class="bkr-sb-tab ${p.sidebarTab === 'notes' ? 'on' : ''}" data-sbtab="notes">${E(T('bk_panel_notes'))}</button>
          </div>
          <div class="bkr-sb-body" id="bkr-sb-body"></div>
        </aside>
      </div>
      <button type="button" class="bkr-nav-edge prev" id="bkr-prev-btn" data-bkr="prev" aria-label="Previous page">‹</button>
      <button type="button" class="bkr-nav-edge next" id="bkr-next-btn" data-bkr="next" aria-label="Next page">›</button>
      <footer class="bkr-bot">
        <div class="bkr-page-jump">
          <span>${E(T('bk_page_lbl'))}</span>
          <input type="number" id="bkr-page-inp" min="1" max="${b.numPages}" value="${b.currentPage}">
          <span>/ ${b.numPages}</span>
        </div>
        <input type="range" id="bkr-scrub" class="bkr-scrub" min="1" max="${b.numPages}" value="${b.currentPage}">
        <div class="bkr-pct" id="bkr-pct">${Math.round(b.currentPage / b.numPages * 100)}%</div>
        <button type="button" class="bkr-btn icon" data-bkr="focus-toggle" title="${E(T('bk_focus'))}">◉</button>
      </footer>
    `;
    document.body.appendChild(ov);
    document.body.classList.add('bkr-lock');
    R.overlay = ov;

    // Direct bindings so every control responds reliably without colliding with ui.js
    ov.addEventListener('click', e => { e.stopPropagation(); });
    ov.querySelectorAll('[data-mode]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        prefs().viewMode = btn.dataset.mode;
        A.save();
        ov.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === btn));
        renderPages();
      };
    });
    ov.querySelectorAll('[data-theme]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const th = btn.dataset.theme;
        prefs().theme = th;
        A.save();
        ov.classList.remove('theme-paper', 'theme-sepia', 'theme-dusk', 'theme-night');
        ov.classList.add('theme-' + th);
        ov.querySelectorAll('[data-theme]').forEach(x => x.classList.toggle('on', x === btn));
      };
    });
    ov.querySelectorAll('[data-sbtab]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        prefs().sidebarTab = btn.dataset.sbtab;
        A.save();
        ov.querySelectorAll('[data-sbtab]').forEach(x => x.classList.toggle('on', x === btn));
        renderSidebar();
      };
    });
    ov.querySelectorAll('[data-bkr]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        handleReaderAction(btn.dataset.bkr);
      };
    });

    const pageInp = ov.querySelector('#bkr-page-inp');
    pageInp.onchange = () => goToPage(parseInt(pageInp.value, 10) || 1);
    const scrub = ov.querySelector('#bkr-scrub');
    scrub.oninput = () => {
      const pg = parseInt(scrub.value, 10) || 1;
      pageInp.value = pg;
      ov.querySelector('#bkr-pct').textContent = Math.round(pg / b.numPages * 100) + '%';
    };
    scrub.onchange = () => goToPage(parseInt(scrub.value, 10) || 1);

    const sinp = ov.querySelector('#bkr-search-inp');
    sinp.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (sinp.value.trim() === R.searchQuery && R.searchResults.length) jumpSearch(e.shiftKey ? -1 : 1);
        else runSearch(sinp.value.trim());
      } else if (e.key === 'Escape') {
        toggleSearch(false);
      }
    };

    // Only attach non-passive wheel listener while Ctrl/Meta is held so normal scrolling stays 60fps on compositor thread
    updateBookmarkBtn();
  }

  function handleReaderAction(act) {
    if (act === 'close') closeReader();
    else if (act === 'prev') stepPage(-1);
    else if (act === 'next') stepPage(1);
    else if (act === 'z-in') adjustZoom(0.15);
    else if (act === 'z-out') adjustZoom(-0.15);
    else if (act === 'fit-toggle') {
      const p = prefs();
      p.fit = p.fit === 'page' ? 'width' : 'page';
      p.scale = 1;
      A.save();
      renderPages();
    } else if (act === 'bm-toggle') toggleBookmark();
    else if (act === 'note-add') addPageNote();
    else if (act === 'edit-meta') openBookMetaModal();
    else if (act === 'music') toggleReaderMusic();
    else if (act === 'export') exportBookMarkdown(R.book);
    else if (act === 'find-toggle') toggleSearch(!R.searchOpen);
    else if (act === 'find-close') toggleSearch(false);
    else if (act === 'find-prev') jumpSearch(-1);
    else if (act === 'find-next') jumpSearch(1);
    else if (act === 'sb-toggle') {
      prefs().sidebarOpen = !prefs().sidebarOpen;
      A.save();
      R.overlay.classList.toggle('sb-open', prefs().sidebarOpen);
      R.overlay.querySelector('#bkr-sb-btn').classList.toggle('on', prefs().sidebarOpen);
      setTimeout(() => renderPages(), 180);
    } else if (act === 'focus-toggle') {
      R.focus = !R.focus;
      R.overlay.classList.toggle('focus', R.focus);
    } else if (act === 'fs') {
      if (!document.fullscreenElement) R.overlay.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    }
  }

  function onReaderResize() {
    clearTimeout(R.resizeTimer);
    R.resizeTimer = setTimeout(() => { if (R.open) renderPages(); }, 180);
  }

  function onWheelZoom(e) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.1 : -0.1);
  }
  function attachWheelZoom() {
    if (R._wheelAttached || !R.overlay) return;
    const sw = R.overlay.querySelector('#bkr-stage-wrap');
    if (!sw) return;
    sw.addEventListener('wheel', onWheelZoom, { passive: false });
    R._wheelAttached = true;
  }
  function detachWheelZoom() {
    if (!R._wheelAttached || !R.overlay) { R._wheelAttached = false; return; }
    const sw = R.overlay.querySelector('#bkr-stage-wrap');
    if (sw) sw.removeEventListener('wheel', onWheelZoom);
    R._wheelAttached = false;
  }
  function onReaderKeyUp(e) {
    if (e.key === 'Control' || e.key === 'Meta') detachWheelZoom();
  }

  function onReaderKey(e) {
    if (!R.open) return;
    if (e.key === 'Control' || e.key === 'Meta') { attachWheelZoom(); return; }
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      toggleSearch(true);
      return;
    }
    if (e.key === 'Escape') {
      if (R.selPopover || R.activeHlPopover) return closePopovers();
      if (R.searchOpen) return toggleSearch(false);
      if (R.focus) { R.focus = false; R.overlay.classList.remove('focus'); return; }
      return closeReader();
    }
    if (typing) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); stepPage(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); stepPage(-1); }
    else if (e.key.toLowerCase() === 'b') { e.preventDefault(); toggleBookmark(); }
    else if (e.key.toLowerCase() === 'n') { e.preventDefault(); addPageNote(); }
    else if (e.key.toLowerCase() === 'h') { e.preventDefault(); R.focus = !R.focus; R.overlay.classList.toggle('focus', R.focus); }
    else if (e.key.toLowerCase() === 'f') { e.preventDefault(); handleReaderAction('fs'); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); adjustZoom(0.15); }
    else if (e.key === '-') { e.preventDefault(); adjustZoom(-0.15); }
    else if (e.key === '0') { e.preventDefault(); prefs().scale = 1; prefs().fit = 'page'; A.save(); renderPages(); }
  }

  function stepPage(dir) {
    const b = R.book, p = prefs();
    if (!b || !R.pdf) return;
    if (p.viewMode === 'spread') {
      const pair = getSpreadPages(b.currentPage, b.numPages);
      const target = dir > 0 ? pair[pair.length - 1] + 1 : pair[0] - 1;
      goToPage(target, dir);
    } else {
      goToPage(b.currentPage + dir, dir);
    }
  }

  function getSpreadPages(pg, total) {
    if (pg <= 1) return [1];
    const left = pg % 2 === 0 ? pg : pg - 1;
    const right = left + 1;
    return right <= total ? [left, right] : [left];
  }

  function goToPage(pg, dirHint) {
    const b = R.book;
    if (!b || !R.pdf) return;
    pg = Math.max(1, Math.min(b.numPages, pg));
    const prev = b.currentPage || 1;
    R.navDir = dirHint || (pg > prev ? 1 : pg < prev ? -1 : 0);
    b.currentPage = pg;
    b.lastReadAt = Date.now();
    if (pg === b.numPages && b.status !== 'done') b.status = 'done';
    // Debounce save so flipping pages never blocks main thread with JSON.stringify + IndexedDB backup
    scheduleScrollSave();
    syncProgressUI();
    closePopovers();
    if (prefs().viewMode === 'scroll') {
      const el = R.pageWrapMap.get(pg);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      renderPages();
    }
  }

  function syncProgressUI() {
    if (!R.overlay || !R.book) return;
    const b = R.book;
    const pi = R.overlay.querySelector('#bkr-page-inp');
    const sc = R.overlay.querySelector('#bkr-scrub');
    const pc = R.overlay.querySelector('#bkr-pct');
    if (pi) pi.value = b.currentPage;
    if (sc) sc.value = b.currentPage;
    if (pc) pc.textContent = Math.round(b.currentPage / b.numPages * 100) + '%';
    const prevBtn = R.overlay.querySelector('#bkr-prev-btn');
    const nextBtn = R.overlay.querySelector('#bkr-next-btn');
    if (prevBtn || nextBtn) {
      const pair = prefs().viewMode === 'spread' ? getSpreadPages(b.currentPage, b.numPages) : [b.currentPage];
      if (prevBtn) prevBtn.disabled = pair[0] <= 1;
      if (nextBtn) nextBtn.disabled = pair[pair.length - 1] >= b.numPages;
    }
    updateBookmarkBtn();
  }

  function updateBookmarkBtn() {
    if (!R.overlay || !R.book) return;
    const btn = R.overlay.querySelector('#bkr-bm-btn');
    if (!btn) return;
    const has = (R.book.bookmarks || []).some(bm => bm.page === R.book.currentPage);
    btn.classList.toggle('bm-on', has);
    btn.title = (has ? T('bk_bm_on') : T('bk_bm_add')) + ' (B)';
  }

  function adjustZoom(delta) {
    const p = prefs();
    const oldScale = p.fit === 'custom' ? p.scale : 1;
    p.fit = 'custom';
    p.scale = Math.max(0.5, Math.min(2.6, Math.round((oldScale + delta) * 100) / 100));
    const lbl = R.overlay && R.overlay.querySelector('#bkr-zoom-lbl');
    if (lbl) lbl.textContent = Math.round(p.scale * 100) + '%';

    // Instant GPU-composited scale preview while user clicks +/- or pinches
    const bookEl = R.overlay && R.overlay.querySelector('.bkr-book');
    if (bookEl && R.renderedScale > 0) {
      const ratio = p.scale / (R._zoomBaseScale || p.scale);
      if (!R._zoomBaseScale) R._zoomBaseScale = oldScale;
      const liveRatio = p.scale / R._zoomBaseScale;
      bookEl.classList.add('is-zooming');
      bookEl.style.transform = `scale(${liveRatio.toFixed(4)})`;
    }

    scheduleScrollSave();
    clearTimeout(R.zoomTimer);
    R.zoomTimer = setTimeout(() => {
      R._zoomBaseScale = 0;
      if (R.open) renderPages();
    }, 180);
  }

  async function computeScale(page, countInRow) {
    const wrap = R.overlay.querySelector('#bkr-stage-wrap');
    const availW = Math.max(320, wrap.clientWidth - (countInRow === 2 ? 120 : 96));
    const availH = Math.max(320, wrap.clientHeight - 40);
    const vp0 = page.getViewport({ scale: 1 });
    const p = prefs();
    let baseScale;
    if (p.fit === 'width') {
      baseScale = (availW / countInRow) / vp0.width;
    } else if (p.fit === 'page' && p.viewMode !== 'scroll') {
      baseScale = Math.min((availW / countInRow) / vp0.width, availH / vp0.height);
    } else {
      baseScale = Math.min((availW / countInRow) / vp0.width, 1.6);
    }
    const finalScale = Math.max(0.4, Math.min(3.0, baseScale * (p.fit === 'custom' ? p.scale : 1)));
    const lbl = R.overlay.querySelector('#bkr-zoom-lbl');
    if (lbl) lbl.textContent = p.fit === 'page' ? T('bk_fit_page') : p.fit === 'width' ? T('bk_fit_width') : Math.round(p.scale * 100) + '%';
    return finalScale;
  }

  function schedulePrefetch(currentPages, scale, token) {
    clearTimeout(R.prefetchTimer);
    if (!R.open || !R.pdf || prefs().viewMode === 'scroll') return;
    R.prefetchTimer = setTimeout(async () => {
      if (!R.open || token !== R.renderToken || !R.pdf) return;
      const b = R.book, p = prefs();
      const targets = [];
      const last = currentPages[currentPages.length - 1];
      const first = currentPages[0];
      if (last < b.numPages) {
        targets.push(...(p.viewMode === 'spread' ? getSpreadPages(last + 1, b.numPages) : [last + 1]));
      }
      if (first > 1) {
        targets.push(...(p.viewMode === 'spread' ? getSpreadPages(first - 1, b.numPages) : [first - 1]));
      }
      for (const pgNum of targets) {
        if (!R.open || token !== R.renderToken || !R.pdf) return;
        const key = cacheKey(pgNum, scale);
        if (R.canvasCache.has(key)) continue;
        try {
          const page = await R.pdf.getPage(pgNum);
          if (!R.open || token !== R.renderToken) return;
          const vp = page.getViewport({ scale });
          const dpr = scale > 1.8 ? 1.5 : Math.min(window.devicePixelRatio || 1, 2);
          const off = document.createElement('canvas');
          off.width = Math.round(vp.width * dpr);
          off.height = Math.round(vp.height * dpr);
          const ctx = off.getContext('2d');
          ctx.scale(dpr, dpr);
          const task = page.render({ canvasContext: ctx, viewport: vp });
          R.activeTasks.add(task);
          try { await task.promise; } finally { R.activeTasks.delete(task); }
          if (!R.open || token !== R.renderToken) return;
          cachePutCanvas(key, { canvas: off, w: Math.round(vp.width), h: Math.round(vp.height), scale });
        } catch (e) {}
      }
    }, 260);
  }

  async function renderPages() {
    if (!R.open || !R.pdf || !R.overlay) return;
    const token = ++R.renderToken;
    cancelRenderTasks();
    clearTimeout(R.prefetchTimer);
    clearTimeout(R.zoomTimer);
    R._zoomBaseScale = 0;

    const stage = R.overlay.querySelector('#bkr-stage');
    const stageWrap = R.overlay.querySelector('#bkr-stage-wrap');
    const p = prefs(), b = R.book;
    if (R.scrollObserver) { R.scrollObserver.disconnect(); R.scrollObserver = null; }
    R.pageWrapMap.clear();
    stage.className = `bkr-stage mode-${p.viewMode}`;
    stageWrap.classList.toggle('is-scroll', p.viewMode === 'scroll');
    R.overlay.classList.toggle('mode-scroll', p.viewMode === 'scroll');

    if (p.viewMode === 'scroll') {
      stage.innerHTML = '';
      const p1 = await R.pdf.getPage(1);
      if (token !== R.renderToken) return;
      const scale = await computeScale(p1, 1);
      R.renderedScale = scale;
      const vp1 = p1.getViewport({ scale });
      for (let i = 1; i <= b.numPages; i++) {
        const holder = document.createElement('div');
        holder.className = 'bkr-page';
        holder.dataset.page = String(i);
        holder.style.width = Math.round(vp1.width) + 'px';
        holder.style.height = Math.round(vp1.height) + 'px';
        stage.appendChild(holder);
        R.pageWrapMap.set(i, holder);
      }
      R.scrollObserver = new IntersectionObserver(entries => {
        entries.forEach(en => {
          const pg = parseInt(en.target.dataset.page, 10);
          if (en.isIntersecting) {
            if (!en.target.dataset.rendered) {
              en.target.dataset.rendered = '1';
              renderSinglePage(pg, en.target, scale, token);
            }
            if (en.intersectionRatio > 0.45 && b.currentPage !== pg) {
              b.currentPage = pg;
              b.lastReadAt = Date.now();
              syncProgressUI();
              scheduleScrollSave();
            }
          }
        });
      }, { root: stageWrap, threshold: [0.05, 0.5] });
      R.pageWrapMap.forEach(el => R.scrollObserver.observe(el));
      const cur = R.pageWrapMap.get(b.currentPage);
      if (cur) cur.scrollIntoView({ block: 'start' });
      return;
    }

    const pages = p.viewMode === 'spread' ? getSpreadPages(b.currentPage, b.numPages) : [b.currentPage];
    const firstPage = await R.pdf.getPage(pages[0]);
    if (token !== R.renderToken) return;
    const scale = await computeScale(firstPage, pages.length);
    R.renderedScale = scale;

    const navDir = R.navDir;
    R.navDir = 0;

    const bookEl = document.createElement('div');
    bookEl.className = 'bkr-book'
      + (pages.length === 2 ? ' is-spread' : '')
      + (navDir > 0 ? ' enter-next' : navDir < 0 ? ' enter-prev' : '');

    stage.innerHTML = '';
    stage.appendChild(bookEl);

    const renders = [];
    for (let i = 0; i < pages.length; i++) {
      const pgNum = pages[i];
      const holder = document.createElement('div');
      holder.className = 'bkr-page' + (pages.length === 2 ? (i === 0 ? ' left-pg' : ' right-pg') : '');
      holder.dataset.page = String(pgNum);
      bookEl.appendChild(holder);
      R.pageWrapMap.set(pgNum, holder);
      renders.push(renderSinglePage(pgNum, holder, scale, token));
    }
    syncProgressUI();
    Promise.all(renders).then(() => {
      if (token === R.renderToken) schedulePrefetch(pages, scale, token);
    });
  }

  async function renderSinglePage(pageNum, holder, scale, token) {
    try {
      const key = cacheKey(pageNum, scale);
      const cached = R.canvasCache.get(key);
      const page = await R.pdf.getPage(pageNum);
      if (token !== R.renderToken) return;
      const vp = page.getViewport({ scale });
      const dpr = scale > 1.8 ? 1.5 : Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(vp.width);
      const h = Math.round(vp.height);
      holder.style.width = w + 'px';
      holder.style.height = h + 'px';
      holder.style.setProperty('--scale-factor', String(vp.scale));
      holder.innerHTML = '';

      const canvas = document.createElement('canvas');
      canvas.className = 'bkr-canvas';
      canvas.width = cached ? cached.canvas.width : Math.round(vp.width * dpr);
      canvas.height = cached ? cached.canvas.height : Math.round(vp.height * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      holder.appendChild(canvas);

      const hlLayer = document.createElement('div');
      hlLayer.className = 'bkr-hl-layer';
      holder.appendChild(hlLayer);

      const textLayer = document.createElement('div');
      textLayer.className = 'bkr-text-layer';
      holder.appendChild(textLayer);

      const badge = document.createElement('div');
      badge.className = 'bkr-pg-num';
      badge.textContent = String(pageNum);
      holder.appendChild(badge);

      const ctx = canvas.getContext('2d');
      if (cached) {
        // Instant 0ms blit from pre-rendered cache!
        ctx.drawImage(cached.canvas, 0, 0);
      } else {
        ctx.scale(dpr, dpr);
        const task = page.render({ canvasContext: ctx, viewport: vp });
        R.activeTasks.add(task);
        try {
          await task.promise;
        } finally {
          R.activeTasks.delete(task);
        }
        if (token !== R.renderToken) return;
        // Cache a lightweight copy for instant back/forward navigation
        const snap = document.createElement('canvas');
        snap.width = canvas.width;
        snap.height = canvas.height;
        snap.getContext('2d').drawImage(canvas, 0, 0);
        cachePutCanvas(key, { canvas: snap, w, h, scale });
      }
      if (token !== R.renderToken) return;

      renderPageHighlights(pageNum, hlLayer);

      // Text layer for selectable text & highlighting
      const textContent = await page.getTextContent();
      if (token !== R.renderToken) return;
      if (window.pdfjsLib && typeof window.pdfjsLib.renderTextLayer === 'function') {
        const task = window.pdfjsLib.renderTextLayer({
          textContentSource: textContent,
          container: textLayer,
          viewport: vp,
          textDivs: []
        });
        if (task && task.promise) await task.promise.catch(() => {});
      }
    } catch (e) {}
  }

  function renderPageHighlights(pageNum, layer) {
    if (!layer || !R.book) return;
    layer.innerHTML = '';
    const hls = (R.book.highlights || []).filter(h => h.page === pageNum);
    hls.forEach(h => {
      const col = (HL_MAP[h.color] || HL_COLORS[0]).bg;
      (h.rects || []).forEach(r => {
        const el = document.createElement('div');
        el.className = 'bkr-hl-box';
        el.dataset.hlid = h.id;
        el.style.left = (r.x * 100) + '%';
        el.style.top = (r.y * 100) + '%';
        el.style.width = (r.w * 100) + '%';
        el.style.height = (r.h * 100) + '%';
        el.style.background = col;
        el.title = h.note || h.text.slice(0, 80);
        el.onclick = e => { e.stopPropagation(); openHighlightPopover(h, el); };
        layer.appendChild(el);
      });
    });
  }

  // ---- Selection & Highlight Popovers ----
  function closePopovers() {
    if (R.selPopover) { R.selPopover.remove(); R.selPopover = null; }
    if (R.activeHlPopover) { R.activeHlPopover.remove(); R.activeHlPopover = null; }
    if (R.metaPop) { R.metaPop.remove(); R.metaPop = null; }
  }

  function toggleReaderMusic() {
    if (!R.overlay) return;
    if (R.musicPop) { R.musicPop.remove(); R.musicPop = null; return; }
    const tracks = bk().music;
    const pop = document.createElement('div');
    pop.className = 'bkr-hl-pop bkr-music-pop';
    const curId = prefs().bgMusicId || (tracks[0] && tracks[0].id) || '';
    const cur = tracks.find(x => x.id === curId) || null;
    const yt = cur ? parseYT(cur.url) : null;
    pop.innerHTML = `
      <div class="row between"><b>🎧 ${E(L('Nhạc nền đọc sách (YouTube)', 'Reading Music (YouTube)'))}</b><button type="button" class="bkr-mini-del" data-rmact="close">×</button></div>
      ${tracks.length ? `
        <select id="bkr-mus-sel" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid var(--r-line);background:var(--r-bg);color:var(--r-text);font-size:12.5px">
          ${tracks.map(t => `<option value="${E(t.id)}" ${t.id === curId ? 'selected' : ''}>${E(t.title)}${t.artist ? ' — ' + E(t.artist) : ''}</option>`).join('')}
        </select>
        ${yt ? `<div class="bkr-yt-wrap"><iframe src="${E(yt.embed)}" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>` : `<div class="sub">${E(L('Link YouTube chưa hợp lệ', 'Invalid YouTube URL'))}</div>`}
      ` : `<div class="bkr-sb-empty" style="padding:12px 4px">${E(L('Chưa có playlist nào. Vào thẻ Thư viện → Âm nhạc để thêm link YouTube nhé.', 'No playlists yet. Add YouTube links in Library → Music.'))}</div>`}
    `;
    R.overlay.appendChild(pop);
    pop.style.right = '12px';
    pop.style.top = '58px';
    R.musicPop = pop;
    const sel = pop.querySelector('#bkr-mus-sel');
    if (sel) sel.onchange = () => {
      prefs().bgMusicId = sel.value;
      A.save();
      R.musicPop.remove(); R.musicPop = null;
      toggleReaderMusic();
    };
    pop.onclick = e => {
      e.stopPropagation();
      if (e.target.closest('[data-rmact="close"]')) { R.musicPop.remove(); R.musicPop = null; }
    };
  }

  function openBookMetaModal() {
    if (!R.overlay || !R.book) return;
    closePopovers();
    const b = R.book;
    const pop = document.createElement('div');
    pop.className = 'bkr-hl-pop bkr-meta-pop';
    pop.innerHTML = `
      <div class="row between"><b>${E(T('bk_edit'))}</b><button type="button" class="bkr-mini-del" data-mact="close">×</button></div>
      <label class="bkr-fld"><span>${E(T('bk_title_ph'))}</span><input id="bkr-m-title" value="${E(b.title)}" placeholder="${E(T('bk_title_ph'))}"></label>
      <label class="bkr-fld"><span>${E(T('bk_author_ph'))}</span><input id="bkr-m-author" value="${E(b.author || '')}" placeholder="${E(T('bk_author_ph'))}"></label>
      <label class="bkr-fld"><span>Status</span>
        <select id="bkr-m-status">
          <option value="reading" ${b.status === 'reading' ? 'selected' : ''}>${E(T('bk_st_reading'))}</option>
          <option value="want" ${b.status === 'want' ? 'selected' : ''}>${E(T('bk_st_want'))}</option>
          <option value="done" ${b.status === 'done' ? 'selected' : ''}>${E(T('bk_st_done'))}</option>
        </select>
      </label>
      <div class="row" style="justify-content:flex-end;gap:6px;margin-top:4px">
        <button type="button" class="bkr-pop-btn" data-mact="close">${E(T('close'))}</button>
        <button type="button" class="bkr-pop-btn primary" data-mact="save">${E(T('save'))}</button>
      </div>
    `;
    R.overlay.appendChild(pop);
    pop.style.left = '12px';
    pop.style.top = '58px';
    R.metaPop = pop;
    const tInp = pop.querySelector('#bkr-m-title');
    tInp.focus(); tInp.select();

    const saveMeta = () => {
      const nt = tInp.value.trim();
      if (nt) b.title = nt;
      b.author = pop.querySelector('#bkr-m-author').value.trim();
      b.status = pop.querySelector('#bkr-m-status').value;
      A.save();
      const tt = R.overlay.querySelector('#bkr-title-txt');
      const at = R.overlay.querySelector('#bkr-author-txt');
      if (tt) tt.textContent = b.title;
      if (at) at.textContent = b.author || T('bk_unknown_author');
      A.toast(T('bk_saved'));
      closePopovers();
    };
    pop.onclick = e => {
      e.stopPropagation();
      const act = e.target.closest('[data-mact]');
      if (!act) return;
      if (act.dataset.mact === 'save') saveMeta();
      else closePopovers();
    };
    tInp.onkeydown = e => { if (e.key === 'Enter') saveMeta(); };
  }

  function onDocMouseDown(e) {
    if (R.selPopover && !R.selPopover.contains(e.target)) { R.selPopover.remove(); R.selPopover = null; }
    if (R.activeHlPopover && !R.activeHlPopover.contains(e.target) && !e.target.closest('.bkr-hl-box')) {
      R.activeHlPopover.remove(); R.activeHlPopover = null;
    }
    if (R.metaPop && !R.metaPop.contains(e.target) && !e.target.closest('[data-bkr="edit-meta"]')) {
      R.metaPop.remove(); R.metaPop = null;
    }
  }

  function onSelectionEnd() {
    if (!R.open) return;
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const text = sel.toString().trim();
      if (!text) return;
      const range = sel.getRangeAt(0);
      const startEl = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      const pageEl = startEl && startEl.closest && startEl.closest('.bkr-page');
      if (!pageEl || !R.overlay || !R.overlay.contains(pageEl)) return;

      const pageNum = parseInt(pageEl.dataset.page, 10);
      const pRect = pageEl.getBoundingClientRect();
      const rawRects = Array.from(range.getClientRects())
        .filter(r => r.width > 1.5 && r.height > 2)
        .map(r => ({
          x: Math.max(0, (r.left - pRect.left) / pRect.width),
          y: Math.max(0, (r.top - pRect.top) / pRect.height),
          w: Math.min(1, r.width / pRect.width),
          h: Math.min(1, r.height / pRect.height)
        }));
      if (!rawRects.length) return;

      const first = range.getBoundingClientRect();
      showSelectionPopover(pageNum, text, rawRects, first);
    }, 20);
  }

  function showSelectionPopover(pageNum, text, rects, anchorRect) {
    closePopovers();
    const pop = document.createElement('div');
    pop.className = 'bkr-pop';
    pop.innerHTML = `
      <div class="bkr-pop-colors">
        ${HL_COLORS.map(c => `<button class="bkr-cdot" data-col="${c.id}" style="background:${c.hex}" title="Highlight ${c.id}"></button>`).join('')}
      </div>
      <button class="bkr-pop-btn" data-pact="hl-note">+ Note</button>
      <button class="bkr-pop-btn" data-pact="diary" title="${E(T('bk_to_diary'))}">📓</button>
      <button class="bkr-pop-btn" data-pact="copy" title="${E(T('bk_copy'))}">📋</button>
    `;
    R.overlay.appendChild(pop);
    const pw = pop.offsetWidth || 240;
    const left = Math.max(12, Math.min(innerWidth - pw - 12, anchorRect.left + anchorRect.width / 2 - pw / 2));
    const top = Math.max(58, anchorRect.top - 48);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    R.selPopover = pop;

    pop.onclick = e => {
      e.stopPropagation();
      const cb = e.target.closest('[data-col]');
      if (cb) {
        saveHighlight(pageNum, text, rects, cb.dataset.col, '');
        window.getSelection().removeAllRanges();
        closePopovers();
        return;
      }
      const ab = e.target.closest('[data-pact]');
      if (!ab) return;
      const act = ab.dataset.pact;
      if (act === 'copy') { copyText(text); closePopovers(); }
      else if (act === 'diary') { sendToDiary(R.book, pageNum, text, ''); closePopovers(); }
      else if (act === 'hl-note') {
        const note = prompt(T('bk_hl_note_ph'), '');
        if (note !== null) {
          saveHighlight(pageNum, text, rects, 'yellow', note.trim());
          window.getSelection().removeAllRanges();
        }
        closePopovers();
      }
    };
  }

  function saveHighlight(pageNum, text, rects, color, note) {
    const b = R.book;
    if (!b) return;
    b.highlights.push({ id: uid('hl'), page: pageNum, text, note: note || '', color: color || 'yellow', rects, ts: Date.now() });
    A.save();
    const holder = R.pageWrapMap.get(pageNum);
    if (holder) renderPageHighlights(pageNum, holder.querySelector('.bkr-hl-layer'));
    if (prefs().sidebarTab === 'notes') renderSidebar();
    A.toast(T('bk_hl_saved'));
  }

  function openHighlightPopover(hl, anchorEl) {
    closePopovers();
    const rect = anchorEl.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = 'bkr-hl-pop';
    pop.innerHTML = `
      <div class="bkr-hl-quote">"${E(hl.text.slice(0, 180))}${hl.text.length > 180 ? '…' : ''}"</div>
      <textarea class="bkr-hl-ta" rows="2" placeholder="${E(T('bk_hl_note_ph'))}">${E(hl.note || '')}</textarea>
      <div class="bkr-hl-actions">
        <div class="bkr-pop-colors">
          ${HL_COLORS.map(c => `<button class="bkr-cdot ${hl.color === c.id ? 'on' : ''}" data-col="${c.id}" style="background:${c.hex}"></button>`).join('')}
        </div>
        <div class="row" style="gap:4px">
          <button class="bkr-pop-btn" data-hact="diary" title="${E(T('bk_to_diary'))}">📓</button>
          <button class="bkr-pop-btn" data-hact="copy" title="${E(T('bk_copy'))}">📋</button>
          <button class="bkr-pop-btn bad" data-hact="del">🗑</button>
          <button class="bkr-pop-btn primary" data-hact="save">${E(T('save'))}</button>
        </div>
      </div>
    `;
    R.overlay.appendChild(pop);
    const pw = 300;
    pop.style.left = Math.max(12, Math.min(innerWidth - pw - 12, rect.left)) + 'px';
    pop.style.top = Math.max(58, Math.min(innerHeight - 190, rect.bottom + 8)) + 'px';
    R.activeHlPopover = pop;

    const ta = pop.querySelector('.bkr-hl-ta');
    pop.onclick = e => {
      e.stopPropagation();
      const cb = e.target.closest('[data-col]');
      if (cb) {
        hl.color = cb.dataset.col;
        pop.querySelectorAll('[data-col]').forEach(x => x.classList.toggle('on', x === cb));
        A.save();
        const holder = R.pageWrapMap.get(hl.page);
        if (holder) renderPageHighlights(hl.page, holder.querySelector('.bkr-hl-layer'));
        renderSidebar();
        return;
      }
      const ab = e.target.closest('[data-hact]');
      if (!ab) return;
      const act = ab.dataset.hact;
      if (act === 'save') {
        hl.note = ta.value.trim();
        A.save();
        renderSidebar();
        A.toast(T('bk_hl_saved'));
        closePopovers();
      } else if (act === 'del') {
        R.book.highlights = R.book.highlights.filter(x => x.id !== hl.id);
        A.save();
        const holder = R.pageWrapMap.get(hl.page);
        if (holder) renderPageHighlights(hl.page, holder.querySelector('.bkr-hl-layer'));
        renderSidebar();
        A.toast(T('bk_hl_deleted'));
        closePopovers();
      } else if (act === 'copy') {
        copyText(hl.text + (hl.note ? '\n— ' + hl.note : ''));
      } else if (act === 'diary') {
        sendToDiary(R.book, hl.page, hl.text, hl.note);
        closePopovers();
      }
    };
  }

  // ---- Bookmarks & Page Notes (inline in sidebar, no prompt dialogs) ----
  function openSidebarTab(tab) {
    prefs().sidebarTab = tab;
    if (!prefs().sidebarOpen) {
      prefs().sidebarOpen = true;
      R.overlay.classList.add('sb-open');
      const sbBtn = R.overlay.querySelector('#bkr-sb-btn');
      if (sbBtn) sbBtn.classList.add('on');
      setTimeout(() => { if (R.open) renderPages(); }, 180);
    }
    R.overlay.querySelectorAll('[data-sbtab]').forEach(x => x.classList.toggle('on', x.dataset.sbtab === tab));
    A.save();
  }

  function toggleBookmark() {
    const b = R.book;
    if (!b) return;
    const idx = b.bookmarks.findIndex(bm => bm.page === b.currentPage);
    if (idx !== -1) {
      b.bookmarks.splice(idx, 1);
      A.save();
      A.toast(T('bk_bm_removed'));
      updateBookmarkBtn();
      if (prefs().sidebarTab === 'bookmarks') renderSidebar();
      return;
    }
    R.sbAddingBm = true;
    R.sbEditId = '';
    openSidebarTab('bookmarks');
    renderSidebar();
    const inp = R.overlay.querySelector('#bkr-new-bm-inp');
    if (inp) inp.focus();
  }

  function addPageNote() {
    const b = R.book;
    if (!b) return;
    R.sbAddingNote = true;
    R.sbEditId = '';
    openSidebarTab('notes');
    renderSidebar();
    const ta = R.overlay.querySelector('#bkr-new-note-ta');
    if (ta) ta.focus();
  }

  // ---- In-book Search ----
  function toggleSearch(show) {
    R.searchOpen = show;
    const bar = R.overlay && R.overlay.querySelector('#bkr-search-bar');
    if (!bar) return;
    bar.hidden = !show;
    if (show) {
      const inp = bar.querySelector('#bkr-search-inp');
      inp.focus(); inp.select();
    }
  }

  async function runSearch(q) {
    const cnt = R.overlay && R.overlay.querySelector('#bkr-search-cnt');
    R.searchQuery = q;
    R.searchResults = [];
    R.searchIdx = -1;
    if (!q || !R.pdf) { if (cnt) cnt.textContent = ''; return; }
    if (cnt) cnt.textContent = '…';
    const ql = q.toLowerCase();
    for (let i = 1; i <= R.pdf.numPages; i++) {
      if (!R.open) return;
      let str = R.pageTextCache.get(i);
      if (str === undefined) {
        const pg = await R.pdf.getPage(i);
        const tc = await pg.getTextContent();
        str = tc.items.map(x => x.str).join(' ');
        R.pageTextCache.set(i, str);
      }
      if (str.toLowerCase().includes(ql)) R.searchResults.push(i);
    }
    if (!R.searchResults.length) {
      if (cnt) cnt.textContent = T('bk_find_none');
      return;
    }
    R.searchIdx = 0;
    if (cnt) cnt.textContent = `1 / ${R.searchResults.length} (p.${R.searchResults[0]})`;
    goToPage(R.searchResults[0]);
  }

  function jumpSearch(dir) {
    if (!R.searchResults.length) return;
    R.searchIdx = (R.searchIdx + dir + R.searchResults.length) % R.searchResults.length;
    const pg = R.searchResults[R.searchIdx];
    const cnt = R.overlay && R.overlay.querySelector('#bkr-search-cnt');
    if (cnt) cnt.textContent = `${R.searchIdx + 1} / ${R.searchResults.length} (p.${pg})`;
    goToPage(pg);
  }

  // ---- Sidebar renderer ----
  function renderSidebar() {
    if (!R.overlay || !R.book) return;
    const body = R.overlay.querySelector('#bkr-sb-body');
    const tab = prefs().sidebarTab;
    const b = R.book;

    if (tab === 'toc') {
      if (!R.outline.length) {
        body.innerHTML = `<div class="bkr-sb-empty">${E(T('bk_toc_empty'))}</div>`;
        return;
      }
      body.innerHTML = R.outline.map(it => `
        <button class="bkr-toc-item" style="padding-left:${10 + Math.min(4, it.depth) * 14}px" data-jump="${it.page || ''}" ${it.page ? '' : 'disabled'}>
          <span class="t">${E(it.title)}</span>
          ${it.page ? `<span class="p">${it.page}</span>` : ''}
        </button>
      `).join('');
    } else if (tab === 'bookmarks') {
      const bms = (b.bookmarks || []).slice().sort((a, b) => a.page - b.page);
      body.innerHTML = `
        <button type="button" class="bkr-sb-add" data-addbm="1">+ ${E(T('bk_bm_add'))} (${E(T('bk_page_lbl'))} ${b.currentPage})</button>
        ${R.sbAddingBm ? `
          <div class="bkr-sb-form">
            <div class="row between"><span class="bkr-pg-pill">🔖 ${E(T('bk_page_lbl'))} ${b.currentPage}</span></div>
            <input id="bkr-new-bm-inp" placeholder="${E(T('bk_bm_prompt', b.currentPage))}">
            <div class="row" style="justify-content:flex-end;gap:5px">
              <button type="button" class="bkr-pop-btn" data-cancelbm="1">${E(T('close'))}</button>
              <button type="button" class="bkr-pop-btn primary" data-savebm="1">${E(T('save'))}</button>
            </div>
          </div>
        ` : ''}
        ${bms.length ? bms.map(bm => {
          if (R.sbEditId === bm.id) {
            return `<div class="bkr-sb-form">
              <div class="row between"><span class="bkr-pg-pill">🔖 ${E(T('bk_page_lbl'))} ${bm.page}</span></div>
              <input id="bkr-ed-bm-inp" value="${E(bm.label || '')}" placeholder="${E(T('bk_bm_prompt', bm.page))}">
              <div class="row" style="justify-content:flex-end;gap:5px">
                <button type="button" class="bkr-pop-btn" data-canceledit="1">${E(T('close'))}</button>
                <button type="button" class="bkr-pop-btn primary" data-saveedbm="${bm.id}">${E(T('save'))}</button>
              </div>
            </div>`;
          }
          return `<div class="bkr-sb-card" data-jump="${bm.page}">
            <div class="row between">
              <b>🔖 ${E(T('bk_page_lbl'))} ${bm.page}</b>
              <div class="row" style="gap:2px">
                <button type="button" class="bkr-mini-act" data-editbm="${bm.id}" title="${E(T('bk_edit'))}">✎</button>
                <button type="button" class="bkr-mini-del" data-delbm="${bm.id}" title="${E(T('bk_del'))}">×</button>
              </div>
            </div>
            ${bm.label ? `<div class="bkr-sb-txt">${E(bm.label)}</div>` : ''}
          </div>`;
        }).join('') : (!R.sbAddingBm ? `<div class="bkr-sb-empty">${E(T('bk_bm_empty'))}</div>` : '')}
      `;
    } else {
      const items = [];
      (b.highlights || []).forEach(h => items.push({ kind: 'hl', obj: h, page: h.page, ts: h.ts || 0 }));
      (b.notes || []).forEach(n => items.push({ kind: 'note', obj: n, page: n.page, ts: n.ts || 0 }));
      items.sort((a, b) => a.page - b.page || a.ts - b.ts);
      const filtered = items.filter(it => R.notesFilter === 'all' || it.kind === R.notesFilter);
      body.innerHTML = `
        <button type="button" class="bkr-sb-add" data-addnt="1">+ Note (${E(T('bk_page_lbl'))} ${b.currentPage})</button>
        ${R.sbAddingNote ? `
          <div class="bkr-sb-form">
            <div class="row between"><span class="bkr-pg-pill">📝 ${E(T('bk_page_lbl'))} ${b.currentPage}</span></div>
            <textarea id="bkr-new-note-ta" rows="3" placeholder="${E(T('bk_note_prompt', b.currentPage))}"></textarea>
            <div class="row" style="justify-content:flex-end;gap:5px">
              <button type="button" class="bkr-pop-btn" data-cancelnt="1">${E(T('close'))}</button>
              <button type="button" class="bkr-pop-btn primary" data-savent="1">${E(T('save'))}</button>
            </div>
          </div>
        ` : ''}
        <div class="bkr-nf-row">
          <button type="button" class="bkr-nf ${R.notesFilter === 'all' ? 'on' : ''}" data-nf="all">${E(T('bk_filter_all'))} (${items.length})</button>
          <button type="button" class="bkr-nf ${R.notesFilter === 'hl' ? 'on' : ''}" data-nf="hl">${E(T('bk_filter_hl'))}</button>
          <button type="button" class="bkr-nf ${R.notesFilter === 'note' ? 'on' : ''}" data-nf="note">${E(T('bk_filter_note'))}</button>
        </div>
        ${filtered.length ? filtered.map(it => {
          if (it.kind === 'hl') {
            const h = it.obj;
            const c = (HL_MAP[h.color] || HL_COLORS[0]).hex;
            if (R.sbEditId === h.id) {
              return `<div class="bkr-sb-form" style="border-left:3px solid ${c}">
                <span class="bkr-pg-pill">p.${h.page}</span>
                <div class="bkr-sb-quote">"${E(h.text)}"</div>
                <textarea id="bkr-ed-hl-ta" rows="2" placeholder="${E(T('bk_hl_note_ph'))}">${E(h.note || '')}</textarea>
                <div class="bkr-pop-colors" style="border-right:0">
                  ${HL_COLORS.map(col => `<button type="button" class="bkr-cdot ${h.color === col.id ? 'on' : ''}" data-hlcol="${col.id}" data-hlid="${h.id}" style="background:${col.hex}"></button>`).join('')}
                </div>
                <div class="row" style="justify-content:flex-end;gap:5px">
                  <button type="button" class="bkr-pop-btn" data-canceledit="1">${E(T('close'))}</button>
                  <button type="button" class="bkr-pop-btn primary" data-saveedhl="${h.id}">${E(T('save'))}</button>
                </div>
              </div>`;
            }
            return `<div class="bkr-sb-card" style="border-left:3px solid ${c}" data-jump="${h.page}">
              <div class="row between">
                <span class="bkr-pg-pill">p.${h.page}</span>
                <div class="row" style="gap:2px">
                  <button type="button" class="bkr-mini-act" data-edithl="${h.id}" title="${E(T('bk_edit'))}">✎</button>
                  <button type="button" class="bkr-mini-act" data-diaryhl="${h.id}" title="${E(T('bk_to_diary'))}">📓</button>
                  <button type="button" class="bkr-mini-del" data-delhl="${h.id}" title="${E(T('bk_del'))}">×</button>
                </div>
              </div>
              <div class="bkr-sb-quote">"${E(h.text)}"</div>
              ${h.note ? `<div class="bkr-sb-txt">${E(h.note)}</div>` : ''}
            </div>`;
          }
          const n = it.obj;
          if (R.sbEditId === n.id) {
            return `<div class="bkr-sb-form">
              <span class="bkr-pg-pill">📝 p.${n.page}</span>
              <textarea id="bkr-ed-nt-ta" rows="3">${E(n.text)}</textarea>
              <div class="row" style="justify-content:flex-end;gap:5px">
                <button type="button" class="bkr-pop-btn" data-canceledit="1">${E(T('close'))}</button>
                <button type="button" class="bkr-pop-btn primary" data-saveednt="${n.id}">${E(T('save'))}</button>
              </div>
            </div>`;
          }
          return `<div class="bkr-sb-card" data-jump="${n.page}">
            <div class="row between">
              <span class="bkr-pg-pill">📝 p.${n.page}</span>
              <div class="row" style="gap:2px">
                <button type="button" class="bkr-mini-act" data-editnt="${n.id}" title="${E(T('bk_edit'))}">✎</button>
                <button type="button" class="bkr-mini-act" data-diarynt="${n.id}" title="${E(T('bk_to_diary'))}">📓</button>
                <button type="button" class="bkr-mini-del" data-delnt="${n.id}" title="${E(T('bk_del'))}">×</button>
              </div>
            </div>
            <div class="bkr-sb-txt">${E(n.text)}</div>
          </div>`;
        }).join('') : (!R.sbAddingNote ? `<div class="bkr-sb-empty">${E(T('bk_notes_empty'))}</div>` : '')}
      `;
    }

    body.onclick = e => {
      e.stopPropagation();
      if (e.target.closest('[data-addbm]')) { R.sbAddingBm = true; R.sbEditId = ''; renderSidebar(); const i = body.querySelector('#bkr-new-bm-inp'); if (i) i.focus(); return; }
      if (e.target.closest('[data-cancelbm]')) { R.sbAddingBm = false; renderSidebar(); return; }
      if (e.target.closest('[data-savebm]')) {
        const lbl = (body.querySelector('#bkr-new-bm-inp')?.value || '').trim();
        b.bookmarks.push({ id: uid('bm'), page: b.currentPage, label: lbl, ts: Date.now() });
        R.sbAddingBm = false;
        A.save(); updateBookmarkBtn(); A.toast(T('bk_bm_added', b.currentPage)); renderSidebar(); return;
      }
      if (e.target.closest('[data-addnt]')) { R.sbAddingNote = true; R.sbEditId = ''; renderSidebar(); const t = body.querySelector('#bkr-new-note-ta'); if (t) t.focus(); return; }
      if (e.target.closest('[data-cancelnt]')) { R.sbAddingNote = false; renderSidebar(); return; }
      if (e.target.closest('[data-savent]')) {
        const txt = (body.querySelector('#bkr-new-note-ta')?.value || '').trim();
        if (!txt) return;
        b.notes.push({ id: uid('nt'), page: b.currentPage, text: txt, ts: Date.now() });
        R.sbAddingNote = false;
        A.save(); A.toast(T('bk_note_added')); renderSidebar(); return;
      }
      if (e.target.closest('[data-canceledit]')) { R.sbEditId = ''; renderSidebar(); return; }
      const ebm = e.target.closest('[data-editbm]');
      if (ebm) { R.sbEditId = ebm.dataset.editbm; R.sbAddingBm = false; renderSidebar(); const i = body.querySelector('#bkr-ed-bm-inp'); if (i) { i.focus(); i.select(); } return; }
      const sebm = e.target.closest('[data-saveedbm]');
      if (sebm) {
        const bm = b.bookmarks.find(x => x.id === sebm.dataset.saveedbm);
        if (bm) bm.label = (body.querySelector('#bkr-ed-bm-inp')?.value || '').trim();
        R.sbEditId = ''; A.save(); A.toast(T('bk_saved')); renderSidebar(); return;
      }
      const ent = e.target.closest('[data-editnt]');
      if (ent) { R.sbEditId = ent.dataset.editnt; R.sbAddingNote = false; renderSidebar(); const t = body.querySelector('#bkr-ed-nt-ta'); if (t) t.focus(); return; }
      const sent = e.target.closest('[data-saveednt]');
      if (sent) {
        const nt = b.notes.find(x => x.id === sent.dataset.saveednt);
        const txt = (body.querySelector('#bkr-ed-nt-ta')?.value || '').trim();
        if (nt && txt) nt.text = txt;
        R.sbEditId = ''; A.save(); A.toast(T('bk_saved')); renderSidebar(); return;
      }
      const ehl = e.target.closest('[data-edithl]');
      if (ehl) { R.sbEditId = ehl.dataset.edithl; R.sbAddingNote = false; renderSidebar(); const t = body.querySelector('#bkr-ed-hl-ta'); if (t) t.focus(); return; }
      const hlcol = e.target.closest('[data-hlcol]');
      if (hlcol) {
        const hl = b.highlights.find(x => x.id === hlcol.dataset.hlid);
        if (hl) {
          hl.color = hlcol.dataset.hlcol;
          A.save();
          const holder = R.pageWrapMap.get(hl.page);
          if (holder) renderPageHighlights(hl.page, holder.querySelector('.bkr-hl-layer'));
          renderSidebar();
        }
        return;
      }
      const sehl = e.target.closest('[data-saveedhl]');
      if (sehl) {
        const hl = b.highlights.find(x => x.id === sehl.dataset.saveedhl);
        if (hl) hl.note = (body.querySelector('#bkr-ed-hl-ta')?.value || '').trim();
        R.sbEditId = ''; A.save(); A.toast(T('bk_hl_saved')); renderSidebar(); return;
      }
      const nf = e.target.closest('[data-nf]');
      if (nf) { R.notesFilter = nf.dataset.nf; renderSidebar(); return; }
      const dbm = e.target.closest('[data-delbm]');
      if (dbm) {
        b.bookmarks = b.bookmarks.filter(x => x.id !== dbm.dataset.delbm);
        A.save(); updateBookmarkBtn(); A.toast(T('bk_bm_removed')); renderSidebar(); return;
      }
      const dhl = e.target.closest('[data-delhl]');
      if (dhl) {
        const hl = b.highlights.find(x => x.id === dhl.dataset.delhl);
        b.highlights = b.highlights.filter(x => x.id !== dhl.dataset.delhl);
        A.save();
        if (hl) { const holder = R.pageWrapMap.get(hl.page); if (holder) renderPageHighlights(hl.page, holder.querySelector('.bkr-hl-layer')); }
        A.toast(T('bk_hl_deleted')); renderSidebar(); return;
      }
      const dnt = e.target.closest('[data-delnt]');
      if (dnt) {
        b.notes = b.notes.filter(x => x.id !== dnt.dataset.delnt);
        A.save(); renderSidebar(); return;
      }
      const jhl = e.target.closest('[data-diaryhl]');
      if (jhl) {
        const hl = b.highlights.find(x => x.id === jhl.dataset.diaryhl);
        if (hl) sendToDiary(b, hl.page, hl.text, hl.note);
        return;
      }
      const jnt = e.target.closest('[data-diarynt]');
      if (jnt) {
        const nt = b.notes.find(x => x.id === jnt.dataset.diarynt);
        if (nt) sendToDiary(b, nt.page, nt.text, '');
        return;
      }
      if (e.target.closest('.bkr-sb-form')) return;
      const jump = e.target.closest('[data-jump]');
      if (jump && jump.dataset.jump) goToPage(parseInt(jump.dataset.jump, 10));
    };
  }

  // =========================================================================
  // BOOKSHELF VIEW (inside main #view)
  // =========================================================================
  function hydrateCovers(root) {
    root.querySelectorAll('[data-bkcard]').forEach(async card => {
      const id = card.dataset.bkcard;
      const b = getBook(id);
      const img = card.querySelector('img.bk-cover-img');
      const miss = card.querySelector('.bk-miss-badge');

      // Check local PDF existence
      if (!localFileExists.has(id)) {
        const has = await idbGet(IDB_FILES, id);
        localFileExists.set(id, !!has);
      }
      if (miss) miss.hidden = localFileExists.get(id) !== false;

      if (!img) return;
      if (b && b.customCover && b.coverUrl) {
        img.src = b.coverUrl;
        img.hidden = false;
        return;
      }
      const cached = coverUrlCache.get(id);
      if (cached) { img.src = cached; img.hidden = false; return; }
      const blob = await idbGet(IDB_COVERS, id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        coverUrlCache.set(id, url);
        img.src = url;
        img.hidden = false;
      }
    });
    root.querySelectorAll('img[data-bkcover-preview]').forEach(async img => {
      const id = img.dataset.bkcoverPreview;
      const b = getBook(id);
      if (b && b.customCover && b.coverUrl) {
        img.src = b.coverUrl;
        img.hidden = false;
        return;
      }
      const cached = coverUrlCache.get(id);
      if (cached) { img.src = cached; img.hidden = false; return; }
      const blob = await idbGet(IDB_COVERS, id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        coverUrlCache.set(id, url);
        img.src = url;
        img.hidden = false;
      }
    });
  }

  const MUS_MOODS = [
    { id: 'reading', vi: 'Đọc sách', en: 'Reading' },
    { id: 'gym', vi: 'Tập gym', en: 'Gym' },
    { id: 'focus', vi: 'Deadline', en: 'Focus' },
    { id: 'night', vi: 'Đêm khuya', en: 'Late night' },
    { id: 'chill', vi: 'Chill', en: 'Chill' }
  ];
  const MOOD_LBL = id => {
    const m = MUS_MOODS.find(x => x.id === id);
    return m ? L(m.vi, m.en) : (id || L('Chill', 'Chill'));
  };

  function renderHubTabs() {
    const cur = bk().activeTab || 'books';
    const bCnt = bk().items.length, mCnt = bk().movies.length, uCnt = bk().music.length;
    const isStandalone = document.documentElement.classList.contains('standalone-lib');
    return `
      <div class="row between wrap" style="gap:10px;align-items:center;margin-bottom:14px">
        <div class="lib-hub-tabs" style="margin-bottom:0">
          <button type="button" class="lib-hub-btn ${cur === 'books' ? 'on' : ''}" data-libtab="books">📚 <span>${E(L('Sách', 'Books'))}</span> <em class="num">${bCnt}</em></button>
          <button type="button" class="lib-hub-btn ${cur === 'movies' ? 'on' : ''}" data-libtab="movies">🎬 <span>${E(L('Phim', 'Movies'))}</span> <em class="num">${mCnt}</em></button>
          <button type="button" class="lib-hub-btn ${cur === 'music' ? 'on' : ''}" data-libtab="music">🎧 <span>${E(L('Âm nhạc', 'Music'))}</span> <em class="num">${uCnt}</em></button>
        </div>
        ${isStandalone ? '' : `<a href="library.html" class="btn s" title="${E(L('Mở giao diện Thư viện tối giản siêu mượt', 'Open lightweight standalone Library'))}">↗ ${E(L('Mở trang riêng', 'Standalone'))}</a>`}
      </div>
    `;
  }

  function renderBooksTab() {
    const items = bk().items;
    const total = items.length;
    const readingCnt = items.filter(b => b.status === 'reading').length;
    const wantCnt = items.filter(b => b.status === 'want').length;
    const doneCnt = items.filter(b => b.status === 'done').length;
    const notesCnt = items.reduce((s, b) => s + ((b.notes || []).length + (b.highlights || []).length), 0);
    const stCounts = { all: total, reading: readingCnt, want: wantCnt, done: doneCnt };

    const q = libFilter.q.trim().toLowerCase();
    let shown = items.filter(b => {
      if (libFilter.status !== 'all' && b.status !== libFilter.status) return false;
      if (q && !(b.title || '').toLowerCase().includes(q) && !(b.author || '').toLowerCase().includes(q)) return false;
      return true;
    });
    shown = shown.slice().sort((a, b) => {
      if (libFilter.sort === 'added') return (b.addedAt || 0) - (a.addedAt || 0);
      if (libFilter.sort === 'title') return (a.title || '').localeCompare(b.title || '');
      if (libFilter.sort === 'prog') {
        const pa = a.numPages ? a.currentPage / a.numPages : 0;
        const pb = b.numPages ? b.currentPage / b.numPages : 0;
        return pb - pa;
      }
      return (b.lastReadAt || 0) - (a.lastReadAt || 0);
    });
    const editBook = editingBookId ? getBook(editingBookId) : null;

    return `
      <input type="file" id="bk-file-inp" accept=".pdf,application/pdf" multiple hidden>
      <input type="file" id="bk-relink-inp" accept=".pdf,application/pdf" hidden>
      <input type="file" id="bk-cover-inp" accept="image/*" hidden>

      <div class="grid g4 mb">
        <div class="card stat"><div class="k">${E(T('bk_total'))}</div><div class="v num">${total}</div></div>
        <div class="card stat"><div class="k">${E(T('bk_reading'))}</div><div class="v num">${readingCnt}</div></div>
        <div class="card stat"><div class="k">${E(T('bk_done'))}</div><div class="v num">${doneCnt}</div></div>
        <div class="card stat"><div class="k">${E(T('bk_notes_cnt'))}</div><div class="v num">${notesCnt}</div></div>
      </div>

      <div class="card mb bk-dropzone" id="bk-drop">
        <div class="row between wrap" style="gap:10px">
          <div class="row wrap" style="gap:8px;flex:1;min-width:220px">
            <input id="bk-q" class="grow" value="${E(libFilter.q)}" placeholder="${E(T('bk_search_ph'))}">
            <select id="bk-sort">
              <option value="recent" ${libFilter.sort === 'recent' ? 'selected' : ''}>${E(T('bk_sort_recent'))}</option>
              <option value="added" ${libFilter.sort === 'added' ? 'selected' : ''}>${E(T('bk_sort_added'))}</option>
              <option value="title" ${libFilter.sort === 'title' ? 'selected' : ''}>${E(T('bk_sort_title'))}</option>
              <option value="prog" ${libFilter.sort === 'prog' ? 'selected' : ''}>${E(T('bk_sort_prog'))}</option>
            </select>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            ${renderLayoutSwitch()}
            <button type="button" class="btn p" id="bk-add-btn">+ ${E(T('bk_add_pdf'))}</button>
          </div>
        </div>
        <div class="bk-pills">
          ${['all', 'reading', 'want', 'done'].map(st => `<button type="button" class="bk-pill ${libFilter.status === st ? 'on' : ''}" data-bkst="${st}"><span>${E(T('bk_st_' + st))}</span><em class="num">${stCounts[st]}</em></button>`).join('')}
        </div>
      </div>

      ${editBook ? `
        <div class="card mb bk-edit-card">
          <div class="row between mb"><b>${E(T('bk_edit'))}</b><button type="button" class="btn s" id="bk-edit-cancel">${E(T('close'))}</button></div>
          <div class="bk-edit-layout">
            <div class="bk-edit-cover-col">
              <div class="bk-edit-cover-box" id="bk-ed-cover-drop" data-coverpick="${E(editBook.id)}" title="${E(T('bk_cover_drop_hint'))}">
                <img class="bk-cover-img" data-bkcover-preview="${E(editBook.id)}" alt="" hidden>
                <div class="bk-cover-ph">
                  <span class="bk-cover-ico">🖼️</span>
                  <span class="bk-cover-hint-txt">${E(T('bk_cover_drop_hint'))}</span>
                </div>
              </div>
              <div class="bk-edit-cover-btns">
                <button type="button" class="btn s" data-coverpick="${E(editBook.id)}">🖼️ ${E(T('bk_cover_pick'))}</button>
                ${editBook.customCover ? `<button type="button" class="btn s" id="bk-cover-reset" data-coverreset="${E(editBook.id)}">↺ ${E(T('bk_cover_reset'))}</button>` : ''}
              </div>
            </div>
            <div class="bk-edit-fields-col">
              <div class="grid g2" style="gap:8px">
                <input id="bk-ed-title" value="${E(editBook.title)}" placeholder="${E(T('bk_title_ph'))}">
                <input id="bk-ed-author" value="${E(editBook.author || '')}" placeholder="${E(T('bk_author_ph'))}">
              </div>
              <div class="grid g2" style="gap:8px">
                <select id="bk-ed-status">
                  <option value="reading" ${editBook.status === 'reading' ? 'selected' : ''}>${E(T('bk_st_reading'))}</option>
                  <option value="want" ${editBook.status === 'want' ? 'selected' : ''}>${E(T('bk_st_want'))}</option>
                  <option value="done" ${editBook.status === 'done' ? 'selected' : ''}>${E(T('bk_st_done'))}</option>
                </select>
                <input id="bk-ed-cover-url" value="${E(editBook.coverUrl || '')}" placeholder="${E(T('bk_cover_url_ph'))}">
              </div>
              <div class="row mt" style="justify-content:flex-end;gap:8px;margin-top:auto">
                <button type="button" class="btn s" id="bk-edit-cancel-2">${E(T('close'))}</button>
                <button type="button" class="btn p" id="bk-ed-save">${E(T('save'))}</button>
              </div>
            </div>
          </div>
        </div>
      ` : ''}

      ${shown.length ? `
        <div class="bk-grid layout-${currentLayout()}">
          ${shown.map(b => {
            const pct = b.numPages ? Math.min(100, Math.round((b.currentPage || 1) / b.numPages * 100)) : 0;
            const nc = (b.notes || []).length + (b.highlights || []).length;
            const bc = (b.bookmarks || []).length;
            return `
              <article class="card bk-card" data-bkcard="${E(b.id)}">
                <div class="bk-cover" data-open="${E(b.id)}" data-coverdrop="${E(b.id)}">
                  <img class="bk-cover-img" alt="" loading="lazy" decoding="async" hidden>
                  <div class="bk-cover-ph">
                    <span class="bk-cover-ico">📖</span>
                    <span class="bk-cover-title-ph">${E(b.title)}</span>
                  </div>
                  <span class="bk-status-pill st-${b.status}">${E(T('bk_st_' + b.status))}</span>
                  <button type="button" class="bk-cover-edit-btn" data-coverpick="${E(b.id)}" title="${E(T('bk_cover_pick'))}" aria-label="${E(T('bk_cover_pick'))}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                  </button>
                  <span class="bk-miss-badge" hidden>${E(T('bk_missing_local'))}</span>
                </div>
                <div class="bk-info">
                  <div class="bk-title" title="${E(b.title)}">${E(b.title)}</div>
                  <div class="bk-author">${E(b.author || T('bk_unknown_author'))}${b.fileSize ? ' · ' + fmtBytes(b.fileSize) : ''}</div>
                  <div class="bk-prog">
                    <div class="bar"><i style="width:${pct}%"></i></div>
                    <div class="row between mute" style="font-size:11.5px;margin-top:4px">
                      <span class="num">${b.numPages ? E(T('bk_page_prog', b.currentPage || 1, b.numPages)) : E(T('bk_no_pages'))}</span>
                      <span class="num"><b>${pct}%</b></span>
                    </div>
                  </div>
                  <div class="bk-meta mute" style="font-size:11.5px">🔖 ${bc} · 📝 ${nc}</div>
                  <div class="bk-actions">
                    <button type="button" class="btn p s grow" data-open="${E(b.id)}">${E(T('bk_open'))}</button>
                    <button type="button" class="btn s icon-btn" data-relink="${E(b.id)}" title="${E(T('bk_relink'))}">📎</button>
                    <button type="button" class="btn s icon-btn" data-exp="${E(b.id)}" title="${E(T('bk_export_md'))}">${A.svg('download', 14)}</button>
                    <button type="button" class="btn s icon-btn" data-edit="${E(b.id)}" title="${E(T('bk_edit'))}">✎</button>
                    <button type="button" class="btn s icon-btn" data-del="${E(b.id)}" title="${E(T('bk_del'))}">×</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="card empty-state" style="text-align:center;padding:36px 20px">
          <div style="font-size:32px;margin-bottom:8px">📚</div>
          <div><b>${E(items.length ? T('bk_no_match') : T('bk_empty'))}</b></div>
          <div class="mute" style="font-size:12.5px;margin-top:6px">${E(T('bk_drop_hint'))}</div>
        </div>
      `}
    `;
  }

  function renderMoviesTab() {
    const items = bk().movies;
    const total = items.length;
    const watching = items.filter(m => m.status === 'watching').length;
    const done = items.filter(m => m.status === 'done').length;
    const favs = items.filter(m => m.fav).length;
    const counts = { all: total, want: items.filter(m => m.status === 'want').length, watching, done, fav: favs };

    const q = movFilter.q.trim().toLowerCase();
    let shown = items.filter(m => {
      if (movFilter.status === 'fav' && !m.fav) return false;
      else if (movFilter.status !== 'all' && movFilter.status !== 'fav' && m.status !== movFilter.status) return false;
      if (q && !(m.title || '').toLowerCase().includes(q) && !(m.director || '').toLowerCase().includes(q) && !(m.genre || '').toLowerCase().includes(q)) return false;
      return true;
    });
    shown = shown.slice().sort((a, b) => {
      if (movFilter.sort === 'rating') return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (movFilter.sort === 'title') return (a.title || '').localeCompare(b.title || '');
      if (movFilter.sort === 'year') return (Number(b.year) || 0) - (Number(a.year) || 0);
      return (b.addedAt || 0) - (a.addedAt || 0);
    });
    const ed = editMovId ? items.find(x => x.id === editMovId) : null;
    const stLbl = {
      all: L('Tất cả', 'All'), want: L('Muốn xem', 'Watchlist'), watching: L('Đang xem', 'Watching'),
      done: L('Đã xem', 'Watched'), fav: L('Yêu thích', 'Favorites')
    };

    return `
      <div class="grid g4 mb">
        <div class="card stat"><div class="k">${E(L('Tổng phim', 'Total'))}</div><div class="v num">${total}</div></div>
        <div class="card stat"><div class="k">${E(L('Đang xem', 'Watching'))}</div><div class="v num">${watching}</div></div>
        <div class="card stat"><div class="k">${E(L('Đã xem', 'Watched'))}</div><div class="v num">${done}</div></div>
        <div class="card stat"><div class="k">${E(L('Yêu thích', 'Favorites'))}</div><div class="v num">${favs}</div></div>
      </div>

      <div class="card mb">
        <div class="row between wrap" style="gap:10px">
          <div class="row wrap" style="gap:8px;flex:1;min-width:220px">
            <input id="mv-q" class="grow" value="${E(movFilter.q)}" placeholder="${E(L('Tìm tên phim, đạo diễn, thể loại…', 'Search title, director, genre…'))}">
            <select id="mv-sort">
              <option value="added" ${movFilter.sort === 'added' ? 'selected' : ''}>${E(L('Mới thêm', 'Recently added'))}</option>
              <option value="rating" ${movFilter.sort === 'rating' ? 'selected' : ''}>${E(L('Điểm cao', 'Top rated'))}</option>
              <option value="year" ${movFilter.sort === 'year' ? 'selected' : ''}>${E(L('Năm mới nhất', 'Newest year'))}</option>
              <option value="title" ${movFilter.sort === 'title' ? 'selected' : ''}>${E(L('Tên A–Z', 'Title A–Z'))}</option>
            </select>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${renderLayoutSwitch()}
            <button type="button" class="btn s" id="mv-rand-btn" title="${E(L('Gợi ý phim ngẫu nhiên', 'Random pick'))}">🎲 ${E(L('Xem gì?', 'Pick one'))}</button>
            <button type="button" class="btn p" id="mv-add-btn">+ ${E(L('Thêm phim', 'Add movie'))}</button>
          </div>
        </div>
        <div class="bk-pills">
          ${['all', 'want', 'watching', 'done', 'fav'].map(st => `<button type="button" class="bk-pill ${movFilter.status === st ? 'on' : ''}" data-mvst="${st}"><span>${E(stLbl[st])}</span><em class="num">${counts[st]}</em></button>`).join('')}
        </div>
      </div>

      ${(movFormOpen || ed) ? `
        <div class="card mb">
          <div class="row between mb"><b>${E(ed ? L('Sửa phim', 'Edit movie') : L('Thêm phim mới', 'Add movie'))}</b><button type="button" class="btn s" id="mv-cancel">${E(T('close'))}</button></div>
          <div class="grid g3" style="gap:8px">
            <input id="mv-title" value="${E(ed ? ed.title : '')}" placeholder="${E(L('Tên phim / series *', 'Title *'))}">
            <input id="mv-dir" value="${E(ed ? (ed.director || '') : '')}" placeholder="${E(L('Đạo diễn', 'Director'))}">
            <input id="mv-year" type="number" value="${E(ed ? (ed.year || '') : '')}" placeholder="${E(L('Năm', 'Year'))}">
            <input id="mv-genre" value="${E(ed ? (ed.genre || '') : '')}" placeholder="${E(L('Thể loại (vd: Sci-Fi, Drama)', 'Genre'))}">
            <select id="mv-status">
              <option value="want" ${(ed ? ed.status : 'want') === 'want' ? 'selected' : ''}>${E(stLbl.want)}</option>
              <option value="watching" ${(ed && ed.status === 'watching') ? 'selected' : ''}>${E(stLbl.watching)}</option>
              <option value="done" ${(ed && ed.status === 'done') ? 'selected' : ''}>${E(stLbl.done)}</option>
            </select>
            <input id="mv-rating" type="number" min="0" max="10" step="0.5" value="${E(ed && ed.rating ? ed.rating : '')}" placeholder="${E(L('Điểm (0–10)', 'Rating (0–10)'))}">
            <input id="mv-ep" value="${E(ed ? (ed.ep || '') : '')}" placeholder="${E(L('Tiến độ tập (vd: 3/12)', 'Episode (e.g. 3/12)'))}">
            <input id="mv-poster" class="mv-poster-in" value="${E(ed ? (ed.poster || '') : '')}" placeholder="${E(L('Link ảnh poster (https://…)', 'Poster image URL'))}">
            <label class="row" style="gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" id="mv-fav" ${ed && ed.fav ? 'checked' : ''}> ★ ${E(L('Yêu thích', 'Favorite'))}</label>
          </div>
          <textarea id="mv-note" rows="2" style="width:100%;margin-top:8px" placeholder="${E(L('Cảm nhận / ghi chú ngắn…', 'Review / short notes…'))}">${E(ed ? (ed.note || '') : '')}</textarea>
          <div class="row mt" style="justify-content:flex-end"><button type="button" class="btn p" id="mv-save">${E(T('save'))}</button></div>
        </div>
      ` : ''}

      ${shown.length ? `
        <div class="bk-grid layout-${currentLayout()}">
          ${shown.map(m => `
            <article class="card bk-card">
              <div class="bk-cover mv-cover">
                ${m.poster ? `<img class="bk-cover-img" src="${E(m.poster)}" alt="" loading="lazy">` : `<div class="bk-cover-ph"><span class="bk-cover-ico">🎬</span><span class="bk-cover-title-ph">${E(m.title)}</span></div>`}
                <span class="bk-status-pill st-${m.status === 'done' ? 'done' : m.status === 'watching' ? 'reading' : 'want'}">${E(stLbl[m.status] || m.status)}</span>
                ${m.rating ? `<span class="mv-rate num">★ ${E(m.rating)}</span>` : ''}
              </div>
              <div class="bk-info">
                <div class="bk-title" title="${E(m.title)}">${E(m.title)}</div>
                <div class="bk-author">${E([m.year, m.genre, m.director].filter(Boolean).join(' · ') || L('Chưa thêm chi tiết', 'No details yet'))}</div>
                ${m.ep ? `<div class="mute" style="font-size:11.5px">📺 ${E(m.ep)}</div>` : ''}
                ${m.note ? `<div class="mv-note">${E(m.note)}</div>` : ''}
                <div class="bk-actions">
                  <button type="button" class="btn s icon-btn ${m.fav ? 'mv-fav-on' : ''}" data-mvfav="${E(m.id)}" title="${E(stLbl.fav)}">${m.fav ? '★' : '☆'}</button>
                  <button type="button" class="btn s icon-btn" data-mvdiary="${E(m.id)}" title="${E(T('bk_to_diary'))}">📓</button>
                  <button type="button" class="btn s icon-btn" data-mvedit="${E(m.id)}" title="${E(T('bk_edit'))}">✎</button>
                  <button type="button" class="btn s icon-btn" data-mvdel="${E(m.id)}" title="${E(T('bk_del'))}">×</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="card empty-state" style="text-align:center;padding:36px 20px">
          <div style="font-size:32px;margin-bottom:8px">🎬</div>
          <div><b>${E(items.length ? L('Không tìm thấy phim phù hợp.', 'No matching movies.') : L('Danh sách phim đang trống. Thêm bộ phim đầu tiên nhé!', 'No movies yet. Add your first one!'))}</b></div>
        </div>
      `}
    `;
  }

  function renderMusicTab() {
    const items = bk().music;
    const favs = items.filter(x => x.fav).length;
    const readCnt = items.filter(x => x.mood === 'reading').length;
    const bgId = prefs().bgMusicId || '';
    const q = musFilter.q.trim().toLowerCase();
    let shown = items.filter(m => {
      if (musFilter.mood === 'fav' && !m.fav) return false;
      else if (musFilter.mood !== 'all' && musFilter.mood !== 'fav' && m.mood !== musFilter.mood) return false;
      if (q && !(m.title || '').toLowerCase().includes(q) && !(m.artist || '').toLowerCase().includes(q)) return false;
      return true;
    });
    const ed = editMusId ? items.find(x => x.id === editMusId) : null;
    const playing = playingMusId ? items.find(x => x.id === playingMusId) : null;
    const playingYT = playing ? parseYT(playing.url) : null;

    return `
      <div class="grid g3 mb">
        <div class="card stat"><div class="k">${E(L('Tổng playlist / bài', 'Tracks & Playlists'))}</div><div class="v num">${items.length}</div></div>
        <div class="card stat"><div class="k">${E(L('Yêu thích', 'Favorites'))}</div><div class="v num">${favs}</div></div>
        <div class="card stat"><div class="k">${E(L('Nhạc đọc sách', 'Reading mood'))}</div><div class="v num">${readCnt}</div></div>
      </div>

      ${playing && playingYT ? `
        <div class="card mb mus-player-card">
          <div class="row between mb">
            <div><b>▶ ${E(playing.title)}</b> <span class="mute">${E(playing.artist ? '— ' + playing.artist : '')}</span></div>
            <div class="row" style="gap:6px">
              <button type="button" class="btn s ${bgId === playing.id ? 'p' : ''}" data-musbg="${E(playing.id)}">🎧 ${E(bgId === playing.id ? L('Đang dùng khi đọc', 'Reading soundtrack') : L('Đặt làm nhạc đọc', 'Use while reading'))}</button>
              <button type="button" class="btn s icon-btn" id="mus-stop-btn">×</button>
            </div>
          </div>
          <div class="mus-yt-frame"><iframe src="${E(playingYT.embed)}" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>
        </div>
      ` : ''}

      <div class="card mb">
        <div class="row between wrap" style="gap:10px">
          <input id="mus-q" class="grow" value="${E(musFilter.q)}" placeholder="${E(L('Tìm bài hát, nghệ sĩ, playlist YouTube…', 'Search track, artist, YouTube playlist…'))}">
          <button type="button" class="btn p" id="mus-add-btn">+ ${E(L('Thêm YouTube', 'Add YouTube'))}</button>
        </div>
        <div class="bk-pills">
          <button type="button" class="bk-pill ${musFilter.mood === 'all' ? 'on' : ''}" data-musmood="all"><span>${E(L('Tất cả', 'All'))}</span><em class="num">${items.length}</em></button>
          ${MUS_MOODS.map(md => `<button type="button" class="bk-pill ${musFilter.mood === md.id ? 'on' : ''}" data-musmood="${md.id}"><span>${E(L(md.vi, md.en))}</span><em class="num">${items.filter(x => x.mood === md.id).length}</em></button>`).join('')}
          <button type="button" class="bk-pill ${musFilter.mood === 'fav' ? 'on' : ''}" data-musmood="fav"><span>★ ${E(L('Yêu thích', 'Fav'))}</span><em class="num">${favs}</em></button>
        </div>
      </div>

      ${(musFormOpen || ed) ? `
        <div class="card mb">
          <div class="row between mb"><b>${E(ed ? L('Sửa nhạc YouTube', 'Edit YouTube item') : L('Thêm nhạc / playlist YouTube', 'Add YouTube track / playlist'))}</b><button type="button" class="btn s" id="mus-cancel">${E(T('close'))}</button></div>
          <div class="grid g2" style="gap:8px">
            <input id="mus-title" value="${E(ed ? ed.title : '')}" placeholder="${E(L('Tên bài hát / playlist *', 'Title *'))}">
            <input id="mus-artist" value="${E(ed ? (ed.artist || '') : '')}" placeholder="${E(L('Kênh / nghệ sĩ', 'Artist / channel'))}">
            <input id="mus-url" value="${E(ed ? ed.url : '')}" placeholder="https://www.youtube.com/watch?v=... / playlist?list=...">
            <select id="mus-mood">
              ${MUS_MOODS.map(md => `<option value="${md.id}" ${(ed ? ed.mood : 'reading') === md.id ? 'selected' : ''}>${E(L(md.vi, md.en))}</option>`).join('')}
            </select>
          </div>
          <div class="row between mt" style="gap:8px">
            <label class="row" style="gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" id="mus-fav" ${ed && ed.fav ? 'checked' : ''}> ★ ${E(L('Yêu thích', 'Favorite'))}</label>
            <button type="button" class="btn p" id="mus-save">${E(T('save'))}</button>
          </div>
          <input id="mus-note" style="width:100%;margin-top:8px" value="${E(ed ? (ed.note || '') : '')}" placeholder="${E(L('Kỷ niệm / ghi chú ngắn…', 'Note / memory…'))}">
        </div>
      ` : ''}

      ${shown.length ? `
        <div class="mus-grid">
          ${shown.map(m => {
            const yt = parseYT(m.url);
            const isBg = bgId === m.id;
            return `
              <article class="card mus-card ${playingMusId === m.id ? 'playing' : ''}">
                <div class="mus-thumb" data-musplay="${E(m.id)}">
                  ${yt && yt.thumb ? `<img src="${E(yt.thumb)}" alt="" loading="lazy">` : `<div class="mus-thumb-ph">🎵</div>`}
                  <span class="mus-play-ico">▶</span>
                  <span class="bk-status-pill st-reading">${E(MOOD_LBL(m.mood))}</span>
                </div>
                <div class="bk-info">
                  <div class="bk-title" title="${E(m.title)}">${E(m.title)}</div>
                  <div class="bk-author">${E(m.artist || (yt && yt.type === 'playlist' ? 'YouTube Playlist' : 'YouTube'))}</div>
                  ${m.note ? `<div class="mv-note">${E(m.note)}</div>` : ''}
                  <div class="bk-actions">
                    <button type="button" class="btn p s grow" data-musplay="${E(m.id)}">▶ ${E(L('Nghe', 'Play'))}</button>
                    <button type="button" class="btn s icon-btn ${isBg ? 'mv-fav-on' : ''}" data-musbg="${E(m.id)}" title="${E(L('Đặt làm nhạc đọc sách', 'Use while reading'))}">🎧</button>
                    <button type="button" class="btn s icon-btn ${m.fav ? 'mv-fav-on' : ''}" data-musfav="${E(m.id)}">${m.fav ? '★' : '☆'}</button>
                    <button type="button" class="btn s icon-btn" data-musedit="${E(m.id)}">✎</button>
                    <button type="button" class="btn s icon-btn" data-musdel="${E(m.id)}">×</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="card empty-state" style="text-align:center;padding:36px 20px">
          <div style="font-size:32px;margin-bottom:8px">🎧</div>
          <div><b>${E(items.length ? L('Không tìm thấy bài phù hợp.', 'No matching tracks.') : L('Chưa có nhạc YouTube nào. Dán link YouTube để nghe ngay trong app!', 'No YouTube tracks yet. Paste a link to play inside Ambedo!'))}</b></div>
        </div>
      `}
    `;
  }

  function renderLauncher() {
    const data = bk();
    const bCnt = data.items.length;
    const mCnt = data.movies.length;
    const uCnt = data.music.length;
    const readingCnt = data.items.filter(b => b.status === 'reading').length;
    return `
      <div class="card" style="max-width:620px;margin:18px auto;padding:32px 26px;text-align:center">
        <div style="font-size:40px;line-height:1;margin-bottom:12px">📚</div>
        <h2 style="margin:0 0 8px;font-size:20px">${E(L('Thư viện riêng', 'Standalone Library'))}</h2>
        <p class="sub" style="margin:0 auto 20px;max-width:440px;line-height:1.55">
          ${E(L('Toàn bộ sách PDF, ảnh bìa, phim và nhạc được tách sang trang riêng siêu nhẹ — không tải dữ liệu nặng ở web chính.', 'Books, covers, movies and music now run on a dedicated lightweight page so the main app stays fast.'))}
        </p>
        <div class="grid g3 mb" style="max-width:400px;margin:0 auto 22px;gap:10px">
          <div style="padding:10px 8px;border-radius:10px;border:1px solid var(--line);background:var(--bg)">
            <div class="num" style="font-size:20px;font-weight:800">${bCnt}</div>
            <div class="mute" style="font-size:11.5px">${E(L('Sách', 'Books'))}${readingCnt ? ` · ${readingCnt}` : ''}</div>
          </div>
          <div style="padding:10px 8px;border-radius:10px;border:1px solid var(--line);background:var(--bg)">
            <div class="num" style="font-size:20px;font-weight:800">${mCnt}</div>
            <div class="mute" style="font-size:11.5px">${E(L('Phim', 'Movies'))}</div>
          </div>
          <div style="padding:10px 8px;border-radius:10px;border:1px solid var(--line);background:var(--bg)">
            <div class="num" style="font-size:20px;font-weight:800">${uCnt}</div>
            <div class="mute" style="font-size:11.5px">${E(L('Âm nhạc', 'Music'))}</div>
          </div>
        </div>
        <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">
          <a href="library.html" class="btn p" style="text-decoration:none;padding:10px 20px">↗ ${E(L('Mở Thư viện', 'Open Library'))}</a>
          <a href="library.html" target="_blank" rel="noopener" class="btn s" style="text-decoration:none">${E(L('Mở tab mới', 'New tab'))}</a>
        </div>
      </div>
    `;
  }

  A.mods.books = {
    id: 'books', order: 58, group: 'learn', icon: '📚',
    titleKey: 'tab_books', shortKey: 'tab_books_s', subKey: 'sub_books',
    render() {
      if (!document.documentElement.classList.contains('standalone-lib')) return renderLauncher();
      const tab = bk().activeTab || 'books';
      return `${renderHubTabs()}${tab === 'movies' ? renderMoviesTab() : tab === 'music' ? renderMusicTab() : renderBooksTab()}`;
    },
    after() {
      if (!document.documentElement.classList.contains('standalone-lib')) return;
      const el = document.getElementById('view');
      if (!el) return;
      el.querySelectorAll('[data-libtab]').forEach(btn => {
        btn.onclick = () => { bk().activeTab = btn.dataset.libtab; A.save(); A.render(); };
      });
      el.querySelectorAll('[data-bklayout]').forEach(btn => {
        btn.onclick = e => {
          e.stopPropagation();
          prefs().libLayout = btn.dataset.bklayout;
          A.save();
          A.render();
        };
      });
      const tab = bk().activeTab || 'books';

      if (tab === 'books') {
        const editBook = editingBookId ? getBook(editingBookId) : null;
        hydrateCovers(el);
        const fileInp = el.querySelector('#bk-file-inp');
        const relinkInp = el.querySelector('#bk-relink-inp');
        const coverInp = el.querySelector('#bk-cover-inp');
        let relinkTarget = '';
        let coverTarget = '';
        const addBtn = el.querySelector('#bk-add-btn');
        if (addBtn) addBtn.onclick = () => fileInp.click();
        if (fileInp) fileInp.onchange = () => { if (fileInp.files && fileInp.files.length) addPdfFiles(fileInp.files); fileInp.value = ''; };
        if (relinkInp) relinkInp.onchange = () => { if (relinkInp.files[0] && relinkTarget) addPdfFile(relinkInp.files[0], relinkTarget); relinkInp.value = ''; relinkTarget = ''; };
        if (coverInp) coverInp.onchange = () => { if (coverInp.files[0] && coverTarget) setBookCoverFromFile(coverTarget, coverInp.files[0]); coverInp.value = ''; coverTarget = ''; };

        el.ondragover = e => {
          e.preventDefault();
          const coverDrop = e.target.closest && e.target.closest('[data-coverdrop], #bk-ed-cover-drop');
          el.querySelectorAll('.bk-cover.drag, .bk-edit-cover-box.drag').forEach(x => { if (x !== coverDrop) x.classList.remove('drag'); });
          if (coverDrop) {
            coverDrop.classList.add('drag');
          } else {
            const dz = el.querySelector('#bk-drop'); if (dz) dz.classList.add('drag');
          }
        };
        el.ondragleave = e => {
          if (!el.contains(e.relatedTarget)) {
            const dz = el.querySelector('#bk-drop'); if (dz) dz.classList.remove('drag');
            el.querySelectorAll('.bk-cover.drag, .bk-edit-cover-box.drag').forEach(x => x.classList.remove('drag'));
          }
        };
        el.ondrop = e => {
          e.preventDefault();
          const dz = el.querySelector('#bk-drop'); if (dz) dz.classList.remove('drag');
          el.querySelectorAll('.bk-cover.drag, .bk-edit-cover-box.drag').forEach(x => x.classList.remove('drag'));
          const files = e.dataTransfer && e.dataTransfer.files;
          if (!files || !files.length) return;
          const coverDrop = e.target.closest && e.target.closest('[data-coverdrop], #bk-ed-cover-drop');
          const targetId = coverDrop ? (coverDrop.dataset.coverdrop || coverDrop.dataset.coverpick) : '';
          if (targetId && files.length === 1 && (/^image\//i.test(files[0].type) || /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(files[0].name))) {
            setBookCoverFromFile(targetId, files[0]);
            return;
          }
          addPdfFiles(files);
        };
        const qInp = el.querySelector('#bk-q');
        let qt = null;
        if (qInp) qInp.oninput = () => { libFilter.q = qInp.value; clearTimeout(qt); qt = setTimeout(() => A.render(), 180); };
        const sortSel = el.querySelector('#bk-sort');
        if (sortSel) sortSel.onchange = e => { libFilter.sort = e.target.value; A.render(); };
        el.querySelectorAll('[data-bkst]').forEach(btn => btn.onclick = () => { libFilter.status = btn.dataset.bkst; A.render(); });

        if (editBook) {
          const cancelEdit = () => { editingBookId = ''; A.render(); };
          el.querySelector('#bk-edit-cancel').onclick = cancelEdit;
          const cancel2 = el.querySelector('#bk-edit-cancel-2');
          if (cancel2) cancel2.onclick = cancelEdit;
          el.querySelector('#bk-ed-save').onclick = () => {
            editBook.title = el.querySelector('#bk-ed-title').value.trim() || editBook.title;
            editBook.author = el.querySelector('#bk-ed-author').value.trim();
            editBook.status = el.querySelector('#bk-ed-status').value;
            const urlInp = el.querySelector('#bk-ed-cover-url');
            if (urlInp) {
              const newUrl = urlInp.value.trim();
              if (newUrl !== (editBook.coverUrl || '')) {
                if (newUrl && /^https?:\/\//i.test(newUrl)) {
                  editBook.coverUrl = newUrl;
                  editBook.customCover = true;
                } else if (!newUrl && editBook.coverUrl) {
                  editBook.coverUrl = '';
                }
              }
            }
            editingBookId = '';
            A.save(); A.toast(T('bk_saved')); A.render();
          };
        }
        el.onclick = e => {
          if (e.target.closest('[data-bklayout]')) return;
          const cp = e.target.closest('[data-coverpick]');
          if (cp) { e.stopPropagation(); coverTarget = cp.dataset.coverpick; coverInp.click(); return; }
          const cr = e.target.closest('[data-coverreset]');
          if (cr) { e.stopPropagation(); resetBookCover(cr.dataset.coverreset); return; }
          const op = e.target.closest('[data-open]');
          if (op) { openReader(op.dataset.open); return; }
          const rl = e.target.closest('[data-relink]');
          if (rl) { relinkTarget = rl.dataset.relink; relinkInp.click(); return; }
          const ex = e.target.closest('[data-exp]');
          if (ex) { const b = getBook(ex.dataset.exp); if (b) exportBookMarkdown(b); return; }
          const ed = e.target.closest('[data-edit]');
          if (ed) {
            editingBookId = ed.dataset.edit;
            A.render();
            requestAnimationFrame(() => {
              const card = document.querySelector('.bk-edit-card');
              if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
              const inp = document.getElementById('bk-ed-title');
              if (inp) inp.focus({ preventScroll: true });
            });
            return;
          }
          const dl = e.target.closest('[data-del]');
          if (dl) {
            const b = getBook(dl.dataset.del);
            if (!b || !confirm(T('bk_del_confirm', b.title))) return;
            bk().items = bk().items.filter(x => x.id !== b.id);
            idbDel(IDB_FILES, b.id); idbDel(IDB_COVERS, b.id);
            const u = coverUrlCache.get(b.id);
            if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
            coverUrlCache.delete(b.id); localFileExists.delete(b.id);
            A.save(); A.toast(T('bk_deleted')); A.render();
          }
        };
      } else if (tab === 'movies') {
        const qInp = el.querySelector('#mv-q');
        let qt = null;
        if (qInp) qInp.oninput = () => { movFilter.q = qInp.value; clearTimeout(qt); qt = setTimeout(() => A.render(), 180); };
        const sortSel = el.querySelector('#mv-sort');
        if (sortSel) sortSel.onchange = e => { movFilter.sort = e.target.value; A.render(); };
        el.querySelectorAll('[data-mvst]').forEach(btn => btn.onclick = () => { movFilter.status = btn.dataset.mvst; A.render(); });
        const addBtn = el.querySelector('#mv-add-btn');
        if (addBtn) addBtn.onclick = () => { movFormOpen = !movFormOpen; editMovId = ''; A.render(); };
        const randBtn = el.querySelector('#mv-rand-btn');
        if (randBtn) randBtn.onclick = () => {
          const pool = bk().movies.filter(m => m.status === 'want');
          const list = pool.length ? pool : bk().movies;
          if (!list.length) return A.toast(L('Chưa có phim nào', 'No movies yet'));
          const pick = list[Math.floor(Math.random() * list.length)];
          A.toast('🎲 ' + pick.title + (pick.year ? ` (${pick.year})` : ''));
        };
        const cancel = el.querySelector('#mv-cancel');
        if (cancel) cancel.onclick = () => { movFormOpen = false; editMovId = ''; A.render(); };
        const save = el.querySelector('#mv-save');
        if (save) save.onclick = () => {
          const title = (el.querySelector('#mv-title').value || '').trim();
          if (!title) return;
          const data = {
            title,
            director: (el.querySelector('#mv-dir').value || '').trim(),
            year: (el.querySelector('#mv-year').value || '').trim(),
            genre: (el.querySelector('#mv-genre').value || '').trim(),
            status: el.querySelector('#mv-status').value,
            rating: (el.querySelector('#mv-rating').value || '').trim(),
            ep: (el.querySelector('#mv-ep').value || '').trim(),
            poster: (el.querySelector('#mv-poster').value || '').trim(),
            note: (el.querySelector('#mv-note').value || '').trim(),
            fav: !!el.querySelector('#mv-fav').checked
          };
          if (editMovId) {
            const m = bk().movies.find(x => x.id === editMovId);
            if (m) Object.assign(m, data);
          } else {
            bk().movies.unshift(Object.assign({ id: uid('mv'), addedAt: Date.now() }, data));
          }
          movFormOpen = false; editMovId = '';
          A.save(); A.toast(T('bk_saved')); A.render();
        };
        el.onclick = e => {
          const fav = e.target.closest('[data-mvfav]');
          if (fav) { const m = bk().movies.find(x => x.id === fav.dataset.mvfav); if (m) { m.fav = !m.fav; A.save(); A.render(); } return; }
          const ed = e.target.closest('[data-mvedit]');
          if (ed) {
            editMovId = ed.dataset.mvedit;
            movFormOpen = true;
            A.render();
            requestAnimationFrame(() => {
              const inp = document.getElementById('mv-title');
              if (inp) {
                const card = inp.closest('.card');
                if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                inp.focus({ preventScroll: true });
              }
            });
            return;
          }
          const dl = e.target.closest('[data-mvdel]');
          if (dl) {
            const m = bk().movies.find(x => x.id === dl.dataset.mvdel);
            if (!m || !confirm(L(`Xóa phim "${m.title}"?`, `Delete "${m.title}"?`))) return;
            bk().movies = bk().movies.filter(x => x.id !== m.id);
            A.save(); A.render(); return;
          }
          const jd = e.target.closest('[data-mvdiary]');
          if (jd) {
            const m = bk().movies.find(x => x.id === jd.dataset.mvdiary);
            if (!m) return;
            if (!Array.isArray(S().diary)) S().diary = [];
            S().diary.unshift({
              id: uid('d'), date: U.today ? U.today() : new Date().toISOString().slice(0, 10), ts: Date.now(),
              mood: 3, title: `🎬 ${m.title}${m.year ? ' (' + m.year + ')' : ''}`,
              body: `${m.rating ? `★ ${m.rating}/10\n` : ''}${m.note || ''}`,
              tags: ['phim'], fav: !!m.fav, music: ''
            });
            A.save(); A.toast(T('bk_sent_diary'));
          }
        };
      } else {
        const qInp = el.querySelector('#mus-q');
        let qt = null;
        if (qInp) qInp.oninput = () => { musFilter.q = qInp.value; clearTimeout(qt); qt = setTimeout(() => A.render(), 180); };
        el.querySelectorAll('[data-musmood]').forEach(btn => btn.onclick = () => { musFilter.mood = btn.dataset.musmood; A.render(); });
        const addBtn = el.querySelector('#mus-add-btn');
        if (addBtn) addBtn.onclick = () => { musFormOpen = !musFormOpen; editMusId = ''; A.render(); };
        const stopBtn = el.querySelector('#mus-stop-btn');
        if (stopBtn) stopBtn.onclick = () => { playingMusId = ''; A.render(); };
        const cancel = el.querySelector('#mus-cancel');
        if (cancel) cancel.onclick = () => { musFormOpen = false; editMusId = ''; A.render(); };
        const save = el.querySelector('#mus-save');
        if (save) save.onclick = () => {
          const title = (el.querySelector('#mus-title').value || '').trim();
          const url = (el.querySelector('#mus-url').value || '').trim();
          if (!title || !url) return;
          if (!parseYT(url)) return A.toast(L('Link YouTube chưa hợp lệ', 'Invalid YouTube URL'));
          const data = {
            title, url,
            artist: (el.querySelector('#mus-artist').value || '').trim(),
            mood: el.querySelector('#mus-mood').value,
            note: (el.querySelector('#mus-note').value || '').trim(),
            fav: !!el.querySelector('#mus-fav').checked
          };
          if (editMusId) {
            const m = bk().music.find(x => x.id === editMusId);
            if (m) Object.assign(m, data);
          } else {
            bk().music.unshift(Object.assign({ id: uid('mus'), addedAt: Date.now() }, data));
          }
          musFormOpen = false; editMusId = '';
          A.save(); A.toast(T('bk_saved')); A.render();
        };
        el.onclick = e => {
          const pl = e.target.closest('[data-musplay]');
          if (pl) { playingMusId = pl.dataset.musplay; A.render(); return; }
          const bg = e.target.closest('[data-musbg]');
          if (bg) { prefs().bgMusicId = bg.dataset.musbg; A.save(); A.toast(L('🎧 Đã đặt làm nhạc nền đọc sách', '🎧 Set as reading soundtrack')); A.render(); return; }
          const fv = e.target.closest('[data-musfav]');
          if (fv) { const m = bk().music.find(x => x.id === fv.dataset.musfav); if (m) { m.fav = !m.fav; A.save(); A.render(); } return; }
          const ed = e.target.closest('[data-musedit]');
          if (ed) {
            editMusId = ed.dataset.musedit;
            musFormOpen = true;
            A.render();
            requestAnimationFrame(() => {
              const inp = document.getElementById('mus-title');
              if (inp) {
                const card = inp.closest('.card');
                if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                inp.focus({ preventScroll: true });
              }
            });
            return;
          }
          const dl = e.target.closest('[data-musdel]');
          if (dl) {
            const m = bk().music.find(x => x.id === dl.dataset.musdel);
            if (!m || !confirm(L(`Xóa "${m.title}"?`, `Delete "${m.title}"?`))) return;
            bk().music = bk().music.filter(x => x.id !== m.id);
            if (playingMusId === m.id) playingMusId = '';
            if (prefs().bgMusicId === m.id) prefs().bgMusicId = '';
            A.save(); A.render();
          }
        };
      }
    }
  };
})(window.A);
