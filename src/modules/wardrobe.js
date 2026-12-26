// Wardrobe module: online closet + in-browser AI background removal + Outfit Studio + gap suggestions.
// Metadata lives in A.state.wardrobe (syncs via Gist); compressed cutout WebP images live in IndexedDB.
(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.t;
  const wd = () => {
    if (!S().wardrobe) S().wardrobe = { items: [], outfits: [], wishlist: [] };
    if (!Array.isArray(S().wardrobe.items)) S().wardrobe.items = [];
    if (!Array.isArray(S().wardrobe.outfits)) S().wardrobe.outfits = [];
    if (!Array.isArray(S().wardrobe.wishlist)) S().wardrobe.wishlist = [];
    return S().wardrobe;
  };

  const CATS = [
    { id: 'top', icon: '👕', key: 'wd_cat_top' },
    { id: 'outer', icon: '🧥', key: 'wd_cat_outer' },
    { id: 'bottom', icon: '👖', key: 'wd_cat_bottom' },
    { id: 'shoes', icon: '👟', key: 'wd_cat_shoes' },
    { id: 'acc', icon: '🎒', key: 'wd_cat_acc' }
  ];
  const CAT_MAP = Object.fromEntries(CATS.map(c => [c.id, c]));

  const COLORS = [
    { id: 'black', hex: '#18181b', neutral: true },
    { id: 'white', hex: '#f8fafc', neutral: true },
    { id: 'gray', hex: '#94a3b8', neutral: true },
    { id: 'navy', hex: '#1e3a5f', neutral: true },
    { id: 'beige', hex: '#d6c7ae', neutral: true },
    { id: 'brown', hex: '#784c2e', neutral: true },
    { id: 'blue', hex: '#2563eb', neutral: false },
    { id: 'green', hex: '#15803d', neutral: false },
    { id: 'red', hex: '#b91c1c', neutral: false },
    { id: 'yellow', hex: '#eab308', neutral: false },
    { id: 'pink', hex: '#ec4899', neutral: false },
    { id: 'other', hex: 'linear-gradient(135deg,#f97316,#3b82f6,#10b981)', neutral: false }
  ];
  const COL_MAP = Object.fromEntries(COLORS.map(c => [c.id, c]));
  const SEASONS = ['all', 'hot', 'cool', 'rain'];
  const OCCS = ['casual', 'school', 'formal', 'gym', 'home'];

  // Local UI state (not synced)
  let subTab = 'closet';
  let filters = { q: '', cat: 'all', occ: 'all', sea: 'all', status: 'all' };
  let formOpen = false;
  let editId = '';
  let formCats = ['top'];
  let pendingBlob = null;     // newly processed WebP blob waiting to save
  let pendingRawFile = null;  // raw File so user can re-run AI cutout
  let pendingPreviewUrl = '';
  let autoBgEnabled = true;
  let bgBusy = false;
  let bgStatusText = '';
  let fitSlots = { outer: '', top: '', bottom: '', shoes: '', acc: '' };
  let fitLocks = { outer: false, top: false, bottom: false, shoes: false, acc: false };
  let fitPickerCat = '';
  let fitOccFilter = 'all';
  let selectMode = false;
  let selectedIds = new Set();
  let bulkQueue = [];   // [{ tmpId, file, name, blob, previewUrl, status, cat, color, occ, season }]
  let bulkBusy = false;
  let bulkRunId = 0;
  let bulkDef = { cat: 'top', color: 'black', occ: 'casual', season: 'all' };
  const FIT_ORDER = ['outer', 'top', 'bottom', 'shoes', 'acc'];

  // ---- IndexedDB image storage (separate DB so backup DB stays untouched) ----
  const IDB_NAME = 'ambedo_wardrobe_imgs';
  const IDB_STORE = 'imgs';
  let idbPromise = null;
  const imgUrlCache = new Map(); // id -> objectURL | 'none'

  function openIDB() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
    return idbPromise;
  }
  async function idbGetImg(id) {
    const db = await openIDB(); if (!db) return null;
    return new Promise(res => {
      try {
        const r = db.transaction(IDB_STORE).objectStore(IDB_STORE).get(id);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }
  async function idbPutImg(id, blob) {
    const db = await openIDB(); if (!db) return false;
    return new Promise(res => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(blob, id);
        tx.oncomplete = () => {
          const prev = imgUrlCache.get(id);
          if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
          imgUrlCache.set(id, URL.createObjectURL(blob));
          res(true);
        };
        tx.onerror = () => res(false);
      } catch (e) { res(false); }
    });
  }
  async function idbDelImg(id) {
    const prev = imgUrlCache.get(id);
    if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
    imgUrlCache.delete(id);
    const db = await openIDB(); if (!db) return;
    try { db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).delete(id); } catch (e) {}
  }

  function hydrateImages(root) {
    if (!root) return;
    root.querySelectorAll('img[data-wdimg]').forEach(async img => {
      const id = img.dataset.wdimg;
      if (!id) return;
      const cached = imgUrlCache.get(id);
      if (cached === 'none') { img.style.display = 'none'; const ph = img.nextElementSibling; if (ph) ph.style.display = 'flex'; return; }
      if (cached) { img.src = cached; img.style.display = 'block'; const ph = img.nextElementSibling; if (ph) ph.style.display = 'none'; return; }
      const blob = await idbGetImg(id);
      if (!blob) {
        imgUrlCache.set(id, 'none');
        img.style.display = 'none';
        const ph = img.nextElementSibling; if (ph) ph.style.display = 'flex';
        return;
      }
      const url = URL.createObjectURL(blob);
      imgUrlCache.set(id, url);
      img.src = url; img.style.display = 'block';
      const ph = img.nextElementSibling; if (ph) ph.style.display = 'none';
    });
  }

  // ---- Image processing: AI background removal + trim transparent border + WebP compress ----
  let bgLibPromise = null;
  async function loadBgLib() {
    if (!bgLibPromise) {
      bgLibPromise = import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.8/+esm');
    }
    return bgLibPromise;
  }

  function blobToImage(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = e => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  async function trimAndCompress(blob, maxDim = 640, trimAlpha = true, whiteBg = false) {
    const img = await blobToImage(blob);
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const tmp = document.createElement('canvas');
    tmp.width = sw; tmp.height = sh;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(img, 0, 0);

    let sx = 0, sy = 0, cw = sw, ch = sh;
    if (trimAlpha && sw * sh <= 16_000_000) {
      const data = tctx.getImageData(0, 0, sw, sh).data;
      let minX = sw, minY = sh, maxX = 0, maxY = 0, found = false;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (data[(y * sw + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            found = true;
          }
        }
      }
      if (found) {
        const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.04);
        sx = Math.max(0, minX - pad);
        sy = Math.max(0, minY - pad);
        cw = Math.min(sw - sx, (maxX - minX + 1) + pad * 2);
        ch = Math.min(sh - sy, (maxY - minY + 1) + pad * 2);
      }
    }

    const scale = Math.min(1, maxDim / Math.max(cw, ch));
    const dw = Math.max(1, Math.round(cw * scale));
    const dh = Math.max(1, Math.round(ch * scale));
    const out = document.createElement('canvas');
    out.width = dw; out.height = dh;
    const octx = out.getContext('2d');
    if (whiteBg) {
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, dw, dh);
    }
    octx.drawImage(tmp, sx, sy, cw, ch, 0, 0, dw, dh);

    return new Promise(res => {
      out.toBlob(b => res(b || blob), 'image/webp', 0.88);
    });
  }

  function setStatusUI(text, busy) {
    bgStatusText = text;
    bgBusy = !!busy;
    const st = document.getElementById('wd-bg-status');
    if (st) st.textContent = text;
    const btn = document.getElementById('wd-save-btn');
    if (btn) btn.disabled = !!busy;
    const rerun = document.getElementById('wd-rerun-bg');
    if (rerun) rerun.disabled = !!busy;
  }

  function setPreviewUrl(url) {
    if (pendingPreviewUrl && pendingPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(pendingPreviewUrl);
    pendingPreviewUrl = url || '';
    const img = document.getElementById('wd-form-preview');
    const ph = document.getElementById('wd-form-ph');
    if (img && url) { img.src = url; img.style.display = 'block'; if (ph) ph.style.display = 'none'; }
    else if (img) { img.style.display = 'none'; if (ph) ph.style.display = 'flex'; }
  }

  async function processPhotoFile(file, runAI) {
    if (!file) return;
    pendingRawFile = file;
    // Show immediate compressed preview first so user gets instant feedback
    try {
      const quick = await trimAndCompress(file, 640, false, true);
      pendingBlob = quick;
      setPreviewUrl(URL.createObjectURL(quick));
    } catch (e) {}

    if (!runAI) {
      setStatusUI('', false);
      return;
    }

    setStatusUI(T('wd_bg_loading'), true);
    try {
      const lib = await loadBgLib();
      const removeBackground = lib.removeBackground || (lib.default && lib.default.removeBackground) || lib.default;
      if (typeof removeBackground !== 'function') throw new Error('removeBackground unavailable');
      const cutout = await removeBackground(file, {
        progress: (key, current, total) => {
          if (key && key.includes('fetch') && total > 0) {
            const pct = Math.round((current / total) * 100);
            setStatusUI(`${T('wd_bg_model_dl')} ${pct}%`, true);
          } else {
            setStatusUI(T('wd_bg_loading'), true);
          }
        }
      });
      const finalBlob = await trimAndCompress(cutout, 640, true, true);
      pendingBlob = finalBlob;
      setPreviewUrl(URL.createObjectURL(finalBlob));
      setStatusUI(T('wd_bg_done'), false);
      A.toast(T('wd_bg_done'));
    } catch (err) {
      console.warn('AI bg removal failed:', err);
      setStatusUI(T('wd_bg_fail'), false);
      A.toast(T('wd_bg_fail'));
    }
  }

  // ---- Helpers ----
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const itemCats = x => {
    if (x && Array.isArray(x.cats) && x.cats.length) {
      const clean = [...new Set(x.cats.filter(c => CAT_MAP[c]))];
      if (clean.length) return clean;
    }
    return (x && x.cat && CAT_MAP[x.cat]) ? [x.cat] : ['top'];
  };
  const hasCat = (x, id) => itemCats(x).includes(id);
  const catLabel = id => T((CAT_MAP[id] || CATS[0]).key);
  const itemCatsLabel = x => itemCats(x).map(catLabel).join(', ');
  const colLabel = id => T('wd_col_' + (COL_MAP[id] ? id : 'other'));
  const seaLabel = id => T('wd_sea_' + id);
  const occLabel = id => T('wd_occ_' + id);
  const swatchStyle = id => {
    const c = COL_MAP[id] || COL_MAP.other;
    return c.hex.includes('gradient') ? `background:${c.hex}` : `background:${c.hex}`;
  };
  const isNeutral = id => !!(COL_MAP[id] && COL_MAP[id].neutral);

  function imgSlotHtml(item, cls = 'wd-img') {
    const cat = CAT_MAP[item.cat] || CATS[0];
    return `<div class="wd-media ${cls}">
      <img data-wdimg="${E(item.id)}" alt="${E(item.name)}" style="display:none">
      <div class="wd-ph" style="display:flex">
        <span class="wd-ph-ico">${cat.icon}</span>
        <span class="wd-ph-note">${E(T('wd_no_photo_local'))}</span>
      </div>
    </div>`;
  }

  function colorHarmony(items) {
    if (items.length < 2) return null;
    const cols = [...new Set(items.map(x => x.color))];
    const neutrals = cols.filter(isNeutral);
    const accents = cols.filter(c => !isNeutral(c));
    if (accents.length === 0) return { score: 92, note: A.lang() === 'en' ? 'Clean neutral combo' : 'Phối trung tính rất dễ mặc' };
    if (accents.length === 1 && neutrals.length >= 1) return { score: 95, note: A.lang() === 'en' ? 'Balanced neutral + 1 accent' : 'Cân bằng: trung tính + 1 điểm nhấn' };
    if (accents.length === 1) return { score: 86, note: A.lang() === 'en' ? 'Monochrome accent' : 'Tông xuyệt tông nổi bật' };
    if (accents.length === 2) return { score: 78, note: A.lang() === 'en' ? '2 accents — test contrast' : '2 màu nổi — kiểm tra độ tương phản' };
    return { score: 62, note: A.lang() === 'en' ? 'Busy palette (3+ accents)' : 'Hơi nhiều màu nổi (3+)' };
  }

  function analyzeGaps() {
    const items = wd().items;
    const byCat = { top: [], outer: [], bottom: [], shoes: [], acc: [] };
    items.forEach(x => { itemCats(x).forEach(cid => { (byCat[cid] || byCat.top).push(x); }); });
    const has = fn => items.some(fn);

    const checks = [
      { ok: has(x => hasCat(x, 'top') && x.color === 'white'), labelVi: 'Áo thun / sơ mi trắng trơn', labelEn: 'Plain white tee or shirt', cat: 'top', color: 'white', whyVi: 'Món cơ bản phối được gần như mọi quần', whyEn: 'Pairs with nearly every bottom' },
      { ok: has(x => hasCat(x, 'top') && x.color === 'black'), labelVi: 'Áo thun / polo đen basic', labelEn: 'Basic black tee or polo', cat: 'top', color: 'black', whyVi: 'Dễ mặc, sạch sẽ, hợp cả đi học & đi chơi', whyEn: 'Versatile for daily & casual looks' },
      { ok: byCat.top.length >= 4, labelVi: 'Tối thiểu 4 áo để xoay vòng trong tuần', labelEn: 'At least 4 tops for weekly rotation', cat: 'top', color: 'gray', whyVi: 'Giảm áp lực giặt giũ, đa dạng outfit', whyEn: 'Easier rotation between laundry days' },
      { ok: has(x => hasCat(x, 'bottom') && isNeutral(x.color)), labelVi: 'Quần dài màu trung tính (đen/navy/be)', labelEn: 'Neutral trousers/jeans (black/navy/beige)', cat: 'bottom', color: 'black', whyVi: 'Nền tảng cho mọi set đồ đi học/làm', whyEn: 'Foundation for most outfits' },
      { ok: byCat.bottom.length >= 2, labelVi: 'Ít nhất 2 quần khác màu để đổi gió', labelEn: 'At least 2 bottoms in different colors', cat: 'bottom', color: 'beige', whyVi: 'Tăng gấp đôi số cách phối với số áo sẵn có', whyEn: 'Doubles combos with existing tops' },
      { ok: byCat.outer.length >= 1, labelVi: '1 áo khoác ngoài trung tính (jacket/cardigan)', labelEn: '1 neutral outer layer (jacket/cardigan)', cat: 'outer', color: 'navy', whyVi: 'Tạo layer đẹp & dùng được khi trời mát/mưa', whyEn: 'Adds layering & cool-weather utility' },
      { ok: byCat.shoes.length >= 1, labelVi: '1 đôi giày basic hằng ngày (sneaker trắng/đen)', labelEn: '1 everyday sneaker (white/black)', cat: 'shoes', color: 'white', whyVi: 'Hoàn thiện 80% outfit thường ngày', whyEn: 'Completes most everyday outfits' },
      { ok: has(x => x.occ === 'formal'), labelVi: 'Đồ lịch sự (sơ mi / quần tây / giày tây)', labelEn: '1 formal/smart-casual outfit piece', cat: 'top', color: 'white', whyVi: 'Cần khi thuyết trình, phỏng vấn, sự kiện', whyEn: 'Useful for presentations, interviews, events' },
      { ok: has(x => x.occ === 'gym'), labelVi: 'Đồ tập thể thao / gym thoáng mát', labelEn: 'Breathable gym/sportwear', cat: 'top', color: 'gray', whyVi: 'Thoải mái khi tập, không làm cũ đồ đi chơi', whyEn: 'Keeps casual clothes fresh' },
      { ok: byCat.acc.length >= 1, labelVi: 'Phụ kiện cơ bản (túi, đồng hồ, thắt lưng, mũ)', labelEn: 'Basic accessory (bag, watch, belt, cap)', cat: 'acc', color: 'black', whyVi: 'Điểm nhấn nhỏ giúp outfit gọn gàng hơn', whyEn: 'Small detail that elevates simple outfits' }
    ];

    const done = checks.filter(c => c.ok).length;
    const score = Math.round((done / checks.length) * 100);
    const missing = checks.filter(c => !c.ok);

    const neutralCount = items.filter(x => isNeutral(x.color)).length;
    const neutralPct = items.length ? Math.round((neutralCount / items.length) * 100) : 0;

    const colorCounts = {};
    items.forEach(x => { colorCounts[x.color] = (colorCounts[x.color] || 0) + 1; });
    const topColors = Object.entries(colorCounts).sort((a, b) => b[1] - a[1]);

    const occCounts = {};
    OCCS.forEach(o => { occCounts[o] = 0; });
    items.forEach(x => { occCounts[x.occ] = (occCounts[x.occ] || 0) + 1; });

    const combos = Math.max(1, byCat.top.length) * Math.max(1, byCat.bottom.length) * (byCat.outer.length + 1) * Math.max(1, byCat.shoes.length);
    const realCombos = (byCat.top.length && byCat.bottom.length) ? combos : 0;

    return { score, missing, neutralPct, topColors, occCounts, byCat, realCombos };
  }

  function buildAiSummary() {
    const data = wd();
    const lines = [
      `Tủ đồ cá nhân (${data.items.length} món, ${data.outfits.length} outfit đã lưu):`,
      ''
    ];
    CATS.forEach(c => {
      const list = data.items.filter(x => hasCat(x, c.id));
      if (!list.length) return;
      lines.push(`### ${T(c.key)} (${list.length})`);
      list.forEach(x => {
        lines.push(`- ${x.name} | màu: ${colLabel(x.color)} | mùa: ${seaLabel(x.season)} | dịp: ${occLabel(x.occ)}${x.brand ? ' | hãng: ' + x.brand : ''}${x.note ? ' | ghi chú: ' + x.note : ''}`);
      });
      lines.push('');
    });
    if (data.wishlist.length) {
      lines.push(`### Wishlist (${data.wishlist.length})`);
      data.wishlist.forEach(w => lines.push(`- ${w.name}`));
      lines.push('');
    }
    lines.push('Hãy gợi ý giúp tôi:');
    lines.push('1. 5 cách phối đồ đẹp từ những món đang có.');
    lines.push('2. Những món đồ đang thiếu đáng mua nhất để tăng số outfit tối đa.');
    return lines.join('\n');
  }

  // ---- Views ----
  function renderForm() {
    const item = editId ? wd().items.find(x => x.id === editId) : null;
    const curCol = item ? item.color : 'black';
    const curSea = item ? item.season : 'all';
    const curOcc = item ? item.occ : 'casual';
    const curStatus = item ? item.status : 'ready';
    const isEn = A.lang() === 'en';

    return `<div class="card wd-form-card">
      <div class="row sp" style="margin-bottom:10px">
        <b style="font-size:15px">${E(item ? T('wd_edit_item') : T('wd_add_item'))}</b>
        <button type="button" class="btn s" data-act="wdcancel">${E(T('wd_cancel'))}</button>
      </div>
      <form data-form="wdsave" class="wd-form-grid">
        <input type="hidden" name="id" value="${E(item ? item.id : '')}">
        <div class="wd-photo-col">
          <div class="wd-preview-box">
            <img id="wd-form-preview" ${item && !pendingPreviewUrl ? `data-wdimg="${E(item.id)}"` : ''} src="${E(pendingPreviewUrl)}" alt="" style="${pendingPreviewUrl ? 'display:block' : 'display:none'}">
            <div id="wd-form-ph" class="wd-ph" style="${pendingPreviewUrl ? 'display:none' : 'display:flex'}">
              <span class="wd-ph-ico">📷</span>
              <span class="wd-ph-note">${E(T('wd_pick_photo'))}</span>
            </div>
          </div>
          <label class="btn s wd-file-btn">
            <input type="file" id="wd-photo-in" accept="image/*" hidden>
            ${E(T('wd_pick_photo'))}
          </label>
          <label class="wd-check">
            <input type="checkbox" id="wd-auto-bg" ${autoBgEnabled ? 'checked' : ''}>
            <span>${E(T('wd_auto_bg'))}</span>
          </label>
          ${pendingRawFile ? `<button type="button" class="btn s" id="wd-rerun-bg" data-act="wdrerunbg" ${bgBusy ? 'disabled' : ''}>${E(T('wd_bg_run_now'))}</button>` : ''}
          <div id="wd-bg-status" class="sub" style="font-size:11.5px;min-height:16px">${E(bgStatusText || T('wd_auto_bg_hint'))}</div>
        </div>
        <div class="wd-fields-col">
          <input name="name" placeholder="${E(T('wd_name_ph'))}" value="${E(item ? item.name : '')}" required>
          <div>
            <div class="sub" style="margin-bottom:5px">${E(isEn ? 'Tags / categories (pick 1 or more)' : 'Tag danh mục (chọn được nhiều tag, vd: Áo + Áo khoác)')}</div>
            <div class="wd-chips" id="wd-form-cats">
              ${CATS.map(c => `<button type="button" class="wd-chip ${formCats.includes(c.id) ? 'on' : ''}" data-act="wdformcat" data-v="${c.id}">${c.icon} ${E(T(c.key))}</button>`).join('')}
            </div>
          </div>
          <div class="wd-2col">
            <select name="color">${COLORS.map(c => `<option value="${c.id}" ${c.id === curCol ? 'selected' : ''}>${E(colLabel(c.id))}</option>`).join('')}</select>
            <select name="status">
              <option value="ready" ${curStatus === 'ready' ? 'selected' : ''}>${E(T('wd_st_ready'))}</option>
              <option value="wash" ${curStatus === 'wash' ? 'selected' : ''}>${E(T('wd_st_wash'))}</option>
            </select>
          </div>
          <div class="wd-2col">
            <select name="season">${SEASONS.map(s => `<option value="${s}" ${s === curSea ? 'selected' : ''}>${E(seaLabel(s))}</option>`).join('')}</select>
            <select name="occ">${OCCS.map(o => `<option value="${o}" ${o === curOcc ? 'selected' : ''}>${E(occLabel(o))}</option>`).join('')}</select>
          </div>
          <input name="brand" placeholder="${E(T('wd_brand_ph'))}" value="${E(item ? (item.brand || '') : '')}">
          <input name="note" placeholder="${E(T('wd_note_ph'))}" value="${E(item ? (item.note || '') : '')}">
          <div class="row" style="gap:8px;justify-content:flex-end;margin-top:4px">
            <button type="button" class="btn s" data-act="wdcancel">${E(T('wd_cancel'))}</button>
            <button type="submit" class="btn p" id="wd-save-btn" ${bgBusy ? 'disabled' : ''}>${E(T('save'))}</button>
          </div>
        </div>
      </form>
    </div>`;
  }

  function filteredClosetItems() {
    const items = wd().items;
    const ql = filters.q.trim().toLowerCase();
    return items.filter(x => {
      if (filters.cat !== 'all' && !hasCat(x, filters.cat)) return false;
      if (filters.occ !== 'all' && x.occ !== filters.occ) return false;
      if (filters.sea !== 'all' && x.season !== filters.sea) return false;
      if (filters.status !== 'all' && x.status !== filters.status) return false;
      if (ql && !`${x.name} ${x.brand || ''} ${x.note || ''} ${itemCatsLabel(x)}`.toLowerCase().includes(ql)) return false;
      return true;
    });
  }

  function fileBaseName(file) {
    const raw = (file && file.name ? file.name : '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    return raw || (A.lang() === 'en' ? 'New item' : 'Món mới');
  }

  function clearBulkQueue() {
    bulkRunId++;
    bulkBusy = false;
    bulkQueue.forEach(it => { if (it.previewUrl && it.previewUrl.startsWith('blob:')) URL.revokeObjectURL(it.previewUrl); });
    bulkQueue = [];
  }

  function updateBulkStatusUI(tmpId, text, previewUrl) {
    const stEl = document.querySelector(`[data-bu-st="${tmpId}"]`);
    if (stEl) stEl.textContent = text;
    if (previewUrl) {
      const imgEl = document.querySelector(`[data-bu-img="${tmpId}"]`);
      if (imgEl) imgEl.src = previewUrl;
    }
    const saveBtn = document.getElementById('wd-bu-save');
    if (saveBtn) saveBtn.disabled = bulkBusy || !bulkQueue.length;
  }

  async function processBulkFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => f && f.type && f.type.startsWith('image/'));
    if (!files.length) return;
    formOpen = false;
    const runId = ++bulkRunId;
    const added = [];
    for (const file of files) {
      const tmpId = U.uid();
      const entry = {
        tmpId, file, name: fileBaseName(file),
        blob: null, previewUrl: '', status: 'pending',
        cat: bulkDef.cat, color: bulkDef.color, occ: bulkDef.occ, season: bulkDef.season
      };
      try {
        const quick = await trimAndCompress(file, 640, false, true);
        entry.blob = quick;
        entry.previewUrl = URL.createObjectURL(quick);
      } catch (e) {
        entry.blob = file;
        entry.previewUrl = URL.createObjectURL(file);
      }
      bulkQueue.push(entry);
      added.push(entry);
    }
    A.render();

    if (!autoBgEnabled) {
      added.forEach(en => { en.status = 'done'; updateBulkStatusUI(en.tmpId, T('wd_bu_ready')); });
      return;
    }

    bulkBusy = true;
    const saveBtn = document.getElementById('wd-bu-save');
    if (saveBtn) saveBtn.disabled = true;
    try {
      const lib = await loadBgLib();
      const removeBackground = lib.removeBackground || (lib.default && lib.default.removeBackground) || lib.default;
      if (typeof removeBackground !== 'function') throw new Error('removeBackground unavailable');

      for (const en of added) {
        if (runId !== bulkRunId) break;
        if (!bulkQueue.includes(en)) continue;
        en.status = 'processing';
        updateBulkStatusUI(en.tmpId, T('wd_bu_cutting'));
        try {
          const cutout = await removeBackground(en.file, {
            progress: (key, current, total) => {
              if (runId !== bulkRunId) return;
              if (key && key.includes('fetch') && total > 0) {
                updateBulkStatusUI(en.tmpId, `${T('wd_bg_model_dl')} ${Math.round((current / total) * 100)}%`);
              }
            }
          });
          if (runId !== bulkRunId || !bulkQueue.includes(en)) break;
          const finalBlob = await trimAndCompress(cutout, 640, true, true);
          if (en.previewUrl && en.previewUrl.startsWith('blob:')) URL.revokeObjectURL(en.previewUrl);
          en.blob = finalBlob;
          en.previewUrl = URL.createObjectURL(finalBlob);
          en.status = 'done';
          updateBulkStatusUI(en.tmpId, T('wd_bu_done'), en.previewUrl);
        } catch (err) {
          console.warn('Bulk bg removal failed:', err);
          en.status = 'fail';
          updateBulkStatusUI(en.tmpId, T('wd_bu_fail'));
        }
      }
    } catch (err) {
      console.warn('Failed to load bg lib for bulk:', err);
      added.forEach(en => {
        if (en.status === 'pending' || en.status === 'processing') {
          en.status = 'fail';
          updateBulkStatusUI(en.tmpId, T('wd_bu_fail'));
        }
      });
    } finally {
      if (runId === bulkRunId) {
        bulkBusy = false;
        const btn = document.getElementById('wd-bu-save');
        if (btn) btn.disabled = !bulkQueue.length;
      }
    }
  }

  function renderBulkUpload() {
    if (!bulkQueue.length) return '';
    const rows = bulkQueue.map(it => {
      const stTxt = it.status === 'processing' ? T('wd_bu_cutting')
        : it.status === 'done' ? T('wd_bu_done')
        : it.status === 'fail' ? T('wd_bu_fail')
        : (autoBgEnabled ? T('wd_bu_wait') : T('wd_bu_ready'));
      return `<div class="wd-bu-row">
        <div class="wd-bu-thumb">
          <img data-bu-img="${E(it.tmpId)}" src="${E(it.previewUrl)}" alt="">
        </div>
        <div class="wd-bu-fields">
          <div class="row sp" style="gap:6px">
            <input class="grow" data-bu-field="name" data-id="${E(it.tmpId)}" value="${E(it.name)}" placeholder="${E(T('wd_name_ph'))}">
            <button type="button" class="btn s icon-btn" data-act="wdburm" data-id="${E(it.tmpId)}" title="${E(T('del'))}">×</button>
          </div>
          <div class="wd-bu-selects">
            <select data-bu-field="cat" data-id="${E(it.tmpId)}">
              ${CATS.map(c => `<option value="${c.id}" ${c.id === it.cat ? 'selected' : ''}>${c.icon} ${E(T(c.key))}</option>`).join('')}
            </select>
            <select data-bu-field="color" data-id="${E(it.tmpId)}">
              ${COLORS.map(c => `<option value="${c.id}" ${c.id === it.color ? 'selected' : ''}>${E(colLabel(c.id))}</option>`).join('')}
            </select>
            <span class="sub wd-bu-st" data-bu-st="${E(it.tmpId)}">${E(stTxt)}</span>
          </div>
        </div>
      </div>`;
    }).join('');

    return `<div class="card wd-bu-card">
      <div class="row sp" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
        <b style="font-size:15px">${E(T('wd_bu_title', bulkQueue.length))}</b>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <label class="wd-check" style="font-size:12px">
            <input type="checkbox" id="wd-bu-auto-bg" ${autoBgEnabled ? 'checked' : ''}>
            <span>${E(T('wd_auto_bg'))}</span>
          </label>
          <button type="button" class="btn s" data-act="wdbucancel">${E(T('wd_cancel'))}</button>
        </div>
      </div>
      <div class="wd-bu-defaults">
        <select id="wd-bu-def-cat">${CATS.map(c => `<option value="${c.id}" ${c.id === bulkDef.cat ? 'selected' : ''}>${c.icon} ${E(T(c.key))}</option>`).join('')}</select>
        <select id="wd-bu-def-col">${COLORS.map(c => `<option value="${c.id}" ${c.id === bulkDef.color ? 'selected' : ''}>${E(colLabel(c.id))}</option>`).join('')}</select>
        <select id="wd-bu-def-occ">${OCCS.map(o => `<option value="${o}" ${o === bulkDef.occ ? 'selected' : ''}>${E(occLabel(o))}</option>`).join('')}</select>
        <select id="wd-bu-def-sea">${SEASONS.map(s => `<option value="${s}" ${s === bulkDef.season ? 'selected' : ''}>${E(seaLabel(s))}</option>`).join('')}</select>
        <button type="button" class="btn s" data-act="wdbuapply">${E(T('wd_bu_apply_all'))}</button>
      </div>
      <div class="wd-bu-list">${rows}</div>
      <div class="row sp" style="margin-top:10px;gap:8px;flex-wrap:wrap">
        <label class="btn s" style="cursor:pointer">
          <input type="file" id="wd-bulk-more-in" accept="image/*" multiple hidden>
          + ${E(T('wd_bu_add_more'))}
        </label>
        <button type="button" class="btn p" id="wd-bu-save" data-act="wdbusave" ${bulkBusy ? 'disabled' : ''}>${E(T('wd_bu_save_all', bulkQueue.length))}</button>
      </div>
    </div>`;
  }

  function renderCloset() {
    const items = wd().items;
    const list = filteredClosetItems();
    const selCount = selectedIds.size;

    const catChips = `<button type="button" class="wd-chip ${filters.cat === 'all' ? 'on' : ''}" data-act="wdcat" data-v="all">${E(T('wd_cat_all'))} <span class="num">${items.length}</span></button>` +
      CATS.map(c => {
        const cnt = items.filter(x => hasCat(x, c.id)).length;
        return `<button type="button" class="wd-chip ${filters.cat === c.id ? 'on' : ''}" data-act="wdcat" data-v="${c.id}">${c.icon} ${E(T(c.key))} <span class="num">${cnt}</span></button>`;
      }).join('');

    const cards = list.map(x => {
      const sel = selectedIds.has(x.id);
      return `
      <div class="card wd-card ${x.status === 'wash' ? 'is-wash' : ''} ${selectMode ? 'is-selectable' : ''} ${sel ? 'is-selected' : ''}" ${selectMode ? `data-act="wdtoggle" data-id="${E(x.id)}"` : ''}>
        ${selectMode ? `<span class="wd-sel-badge ${sel ? 'on' : ''}" aria-hidden="true">${sel ? '✓' : ''}</span>` : ''}
        ${imgSlotHtml(x)}
        <div class="wd-card-body">
          <div class="row sp" style="gap:6px;align-items:flex-start">
            <b class="wd-name">${E(x.name)}</b>
            <span class="wd-swatch" title="${E(colLabel(x.color))}" style="${swatchStyle(x.color)}"></span>
          </div>
          <div class="sub wd-meta">${E(itemCatsLabel(x))} · ${E(occLabel(x.occ))} · ${E(seaLabel(x.season))}${x.brand ? ' · ' + E(x.brand) : ''}</div>
          <div class="sub wd-meta num">${E(T('wd_worn_count', x.wearCount || 0))}${x.lastWorn ? ' · ' + E(T('wd_last_worn', x.lastWorn.slice(5))) : ''}</div>
          ${selectMode ? '' : `<div class="wd-card-acts">
            <button type="button" class="btn s wd-pill ${x.status === 'wash' ? 'warn' : ''}" data-act="wdstatus" data-id="${E(x.id)}">${E(x.status === 'wash' ? T('wd_st_wash') : T('wd_st_ready'))}</button>
            <button type="button" class="btn s icon-btn" data-act="wdwear" data-id="${E(x.id)}" title="${E(T('wd_mark_worn'))}">✓</button>
            <button type="button" class="btn s icon-btn" data-act="wdedit" data-id="${E(x.id)}" title="${E(T('edit'))}">✎</button>
            <button type="button" class="btn s icon-btn" data-act="wddel" data-id="${E(x.id)}" title="${E(T('del'))}">✕</button>
          </div>`}
        </div>
      </div>`;
    }).join('');

    const bulkBar = selectMode ? `<div class="card wd-bulk-bar">
      <div class="row sp" style="gap:8px;flex-wrap:wrap">
        <b class="num">${E(T('wd_sel_count', selCount))}</b>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="btn s" data-act="wdselectall">${E(T('wd_sel_all'))}</button>
          <button type="button" class="btn s" data-act="wdselectnone" ${selCount ? '' : 'disabled'}>${E(T('wd_sel_none'))}</button>
          <button type="button" class="btn s" data-act="wdbulkstatus" data-v="ready" ${selCount ? '' : 'disabled'}>${E(T('wd_st_ready'))}</button>
          <button type="button" class="btn s" data-act="wdbulkstatus" data-v="wash" ${selCount ? '' : 'disabled'}>${E(T('wd_st_wash'))}</button>
          <button type="button" class="btn s" data-act="wdbulkwear" ${selCount ? '' : 'disabled'}>✓ +1</button>
          <button type="button" class="btn s wd-danger" data-act="wdbulkdel" ${selCount ? '' : 'disabled'}>${E(T('del'))}</button>
        </div>
      </div>
    </div>` : '';

    return `${formOpen ? renderForm() : ''}
      ${renderBulkUpload()}
      <div class="card wd-toolbar">
        <div class="row sp" style="gap:8px;flex-wrap:wrap">
          <input id="wd-search" class="grow" placeholder="${E(T('wd_search_ph'))}" value="${E(filters.q)}" style="min-width:160px">
          <select id="wd-f-occ" aria-label="${E(T('wd_all_occ'))}">
            <option value="all">${E(T('wd_all_occ'))}</option>
            ${OCCS.map(o => `<option value="${o}" ${filters.occ === o ? 'selected' : ''}>${E(occLabel(o))}</option>`).join('')}
          </select>
          <select id="wd-f-sea" aria-label="${E(T('wd_all_sea'))}">
            <option value="all">${E(T('wd_all_sea'))}</option>
            ${SEASONS.map(s => `<option value="${s}" ${filters.sea === s ? 'selected' : ''}>${E(seaLabel(s))}</option>`).join('')}
          </select>
          <select id="wd-f-status" aria-label="${E(T('wd_all_status'))}">
            <option value="all">${E(T('wd_all_status'))}</option>
            <option value="ready" ${filters.status === 'ready' ? 'selected' : ''}>${E(T('wd_st_ready'))}</option>
            <option value="wash" ${filters.status === 'wash' ? 'selected' : ''}>${E(T('wd_st_wash'))}</option>
          </select>
          ${items.length ? `<button type="button" class="btn s ${selectMode ? 'on' : ''}" data-act="wdselectmode">${E(selectMode ? T('wd_sel_done') : T('wd_sel_btn'))}</button>` : ''}
          <label class="btn s" style="cursor:pointer">
            <input type="file" id="wd-bulk-in" accept="image/*" multiple hidden>
            ⇪ ${E(T('wd_bu_btn'))}
          </label>
          <button type="button" class="btn p" data-act="wdopenadd">+ ${E(T('wd_add_item'))}</button>
        </div>
        <div class="wd-chips">${catChips}</div>
      </div>
      ${bulkBar}
      ${list.length ? `<div class="wd-grid">${cards}</div>` : `<div class="card mute" style="text-align:center;padding:28px">${E(items.length ? T('wd_no_match') : T('wd_empty'))}</div>`}`;
  }

  function fitPool(cat) {
    return wd().items.filter(x => hasCat(x, cat) && (fitOccFilter === 'all' || x.occ === fitOccFilter));
  }

  function stepFit(cat, dir) {
    const pool = fitPool(cat);
    if (!pool.length) return;
    const isOptional = cat === 'outer' || cat === 'acc';
    const options = isOptional ? ['', ...pool.map(x => x.id)] : pool.map(x => x.id);
    const curIdx = options.indexOf(fitSlots[cat] || '');
    const nextIdx = curIdx === -1
      ? (dir > 0 ? 0 : options.length - 1)
      : (curIdx + dir + options.length) % options.length;
    fitSlots[cat] = options[nextIdx];
    A.render();
  }

  function renderFit() {
    const items = wd().items;
    const itemById = id => items.find(x => x.id === id);
    const chosen = FIT_ORDER.map(id => itemById(fitSlots[id])).filter(Boolean);
    const harmony = colorHarmony(chosen);
    const gaps = analyzeGaps();

    const silhouetteSvg = `<svg class="wd-mannequin" viewBox="0 0 260 560" fill="none" aria-hidden="true">
      <ellipse cx="130" cy="538" rx="68" ry="10" fill="rgba(24,24,27,0.08)"/>
      <circle cx="130" cy="52" r="24" fill="rgba(24,24,27,0.085)"/>
      <rect x="120" y="74" width="20" height="22" rx="6" fill="rgba(24,24,27,0.085)"/>
      <path d="M84 106 C84 96 102 92 130 92 C158 92 176 96 176 106 L194 218 C196 226 188 232 180 230 L170 226 L160 148 L158 242 L168 290 L92 290 L102 242 L100 148 L90 226 L80 230 C72 232 64 226 66 218 Z" fill="rgba(24,24,27,0.075)"/>
      <path d="M93 290 L127 290 L124 494 C124 504 114 510 104 510 L96 510 C90 510 88 504 90 494 Z" fill="rgba(24,24,27,0.075)"/>
      <path d="M133 290 L167 290 L170 494 C172 504 170 510 164 510 L156 510 C146 510 136 504 136 494 Z" fill="rgba(24,24,27,0.075)"/>
    </svg>`;

    const layerHtml = (catId, extraCls = '') => {
      const it = itemById(fitSlots[catId]);
      const c = CAT_MAP[catId];
      const active = fitPickerCat === catId;
      const locked = !!fitLocks[catId];
      const pool = fitPool(catId);
      const isOptional = catId === 'outer' || catId === 'acc';
      const canStep = !locked && pool.length > (isOptional ? 0 : 1);
      return `<div class="wd-layer wd-layer-${catId} ${extraCls} ${it ? 'filled' : 'empty'} ${active ? 'on' : ''} ${locked ? 'is-locked' : ''}" data-act="wdfitslot" data-cat="${catId}" data-swipe-cat="${catId}" title="${E(it ? it.name : T(c.key))}">
        ${it ? `${imgSlotHtml(it, 'wd-layer-img')}` : `<span class="wd-layer-ghost">${c.icon}</span>`}
        ${canStep ? `<button type="button" class="wd-l-arr prev" data-act="wdfitstep" data-cat="${catId}" data-dir="-1" aria-label="Previous">‹</button>
        <button type="button" class="wd-l-arr next" data-act="wdfitstep" data-cat="${catId}" data-dir="1" aria-label="Next">›</button>` : ''}
      </div>`;
    };

    const hasBothTops = !!itemById(fitSlots.top) && !!itemById(fitSlots.outer);

    const stripHtml = FIT_ORDER.map(catId => {
      const c = CAT_MAP[catId];
      const it = itemById(fitSlots[catId]);
      const locked = !!fitLocks[catId];
      const active = fitPickerCat === catId;
      const pool = fitPool(catId);
      const isOptional = catId === 'outer' || catId === 'acc';
      const canStep = !locked && pool.length > (isOptional ? 0 : 1);
      return `<div class="wd-chip-row ${active ? 'on' : ''} ${locked ? 'is-locked' : ''}">
        <button type="button" class="wd-chip-main" data-act="wdfitslot" data-cat="${catId}">
          <span class="wd-chip-ico">${c.icon}</span>
          <span class="wd-chip-txt">
            <span class="wd-chip-lbl">${E(T(c.key))}</span>
            <span class="wd-chip-val">${it ? `<span class="wd-swatch wd-swatch-sm" style="${swatchStyle(it.color)}"></span>${E(it.name)}` : E(T('wd_fit_skip'))}</span>
          </span>
        </button>
        <div class="wd-chip-acts">
          <button type="button" class="btn s icon-btn wd-mini-arr" data-act="wdfitstep" data-cat="${catId}" data-dir="-1" aria-label="Previous" ${canStep ? '' : 'disabled'}>‹</button>
          <button type="button" class="btn s icon-btn wd-mini-arr" data-act="wdfitstep" data-cat="${catId}" data-dir="1" aria-label="Next" ${canStep ? '' : 'disabled'}>›</button>
          <button type="button" class="btn s icon-btn wd-lock-btn ${locked ? 'on' : ''}" data-act="wdfitlock" data-cat="${catId}" title="${E(T(locked ? 'wd_fit_unlock' : 'wd_fit_lock'))}" aria-pressed="${locked}">${locked ? '🔒' : '🔓'}</button>
        </div>
      </div>`;
    }).join('');

    let pickerHtml = '';
    if (fitPickerCat) {
      const pool = fitPool(fitPickerCat);
      pickerHtml = `<div class="card wd-picker">
        <div class="row sp" style="margin-bottom:8px">
          <b>${E(T('wd_fit_pick_for', catLabel(fitPickerCat)))}</b>
          <button type="button" class="btn s" data-act="wdfitclosepick">${E(T('close'))}</button>
        </div>
        ${pool.length ? `<div class="wd-picker-row">
          ${fitSlots[fitPickerCat] ? `<button type="button" class="wd-pick-btn wd-pick-none" data-act="wdfitunpick" data-cat="${fitPickerCat}">
            <span style="font-size:22px;opacity:.6">∅</span>
            <span>${E(T('wd_fit_skip'))}</span>
          </button>` : ''}
          ${pool.map(x => `<button type="button" class="wd-pick-btn ${fitSlots[fitPickerCat] === x.id ? 'on' : ''}" data-act="wdfitpick" data-cat="${fitPickerCat}" data-id="${E(x.id)}">
            ${imgSlotHtml(x, 'wd-pick-img')}
            <span>${E(x.name)}</span>
          </button>`).join('')}
        </div>` : `<div class="sub">${E(T('wd_fit_none_in_cat'))}</div>`}
      </div>`;
    }

    const outfits = wd().outfits;
    const savedHtml = outfits.length ? `<div class="wd-outfit-grid">
      ${outfits.map(o => {
        const oItems = (o.itemIds || []).map(itemById).filter(Boolean);
        return `<div class="card wd-outfit-card">
          <div class="row sp" style="margin-bottom:8px">
            <b>${E(o.name)}</b>
            <span class="sub">${E(occLabel(o.occ || 'casual'))}</span>
          </div>
          <div class="wd-outfit-thumbs">
            ${oItems.map(x => imgSlotHtml(x, 'wd-mini-img')).join('')}
          </div>
          <div class="row sp" style="margin-top:10px;gap:6px">
            <button type="button" class="btn s" data-act="wdfitload" data-id="${E(o.id)}">${E(T('wd_fit_load'))}</button>
            <button type="button" class="btn s" data-act="wdfitwear" data-id="${E(o.id)}">✓</button>
            <button type="button" class="btn s" data-act="wdfitdel" data-id="${E(o.id)}">✕</button>
          </div>
        </div>`;
      }).join('')}
    </div>` : `<div class="card mute">${E(T('wd_fit_empty'))}</div>`;

    return `<div class="wd-fit-layout">
      <div class="card wd-stage">
        <div class="row sp" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <div>
            <b>${E(T('wd_fit_title'))}</b>
            <div class="sub">${E(T('wd_fit_combos', gaps.realCombos))} · ${E(T('wd_fit_hint'))}</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <select id="wd-fit-occ">
              <option value="all">${E(T('wd_all_occ'))}</option>
              ${OCCS.map(o => `<option value="${o}" ${fitOccFilter === o ? 'selected' : ''}>${E(occLabel(o))}</option>`).join('')}
            </select>
            <button type="button" class="btn s" data-act="wdfitshuffle">🎲 ${E(T('wd_fit_shuffle'))}</button>
            <button type="button" class="btn s" data-act="wdfitclear">${E(T('wd_fit_clear'))}</button>
          </div>
        </div>
        <div class="wd-mirror-wrap">
          <div class="wd-mirror">
            ${silhouetteSvg}
            ${layerHtml('acc')}
            ${layerHtml('top', hasBothTops ? 'paired-left' : '')}
            ${layerHtml('outer', hasBothTops ? 'paired-right' : 'solo')}
            ${layerHtml('bottom')}
            ${layerHtml('shoes')}
          </div>
          <div class="wd-mirror-side">
            <div class="wd-strip">${stripHtml}</div>
            ${harmony ? `<div class="wd-harmony">
              <div class="row sp"><span class="sub">${E(T('wd_fit_score'))}</span><b class="num">${harmony.score}%</b></div>
              <div class="bar" style="margin:6px 0"><i style="width:${harmony.score}%"></i></div>
              <div class="sub" style="font-size:11.5px">${E(harmony.note)}</div>
            </div>` : ''}
            <form data-form="wdfitsave" class="row" style="gap:8px">
              <input name="name" class="grow" placeholder="${E(T('wd_fit_name_ph'))}">
              <button type="submit" class="btn p">${E(T('wd_fit_save'))}</button>
            </form>
          </div>
        </div>
      </div>
      ${pickerHtml}
      <div style="margin-top:14px">
        <div class="row sp" style="margin-bottom:8px"><b>${E(T('wd_fit_saved_list', outfits.length))}</b></div>
        ${savedHtml}
      </div>
    </div>`;
  }

  function renderGaps() {
    const data = wd();
    const g = analyzeGaps();
    const readyCount = data.items.filter(x => x.status !== 'wash').length;
    const isEn = A.lang() === 'en';

    const missingHtml = g.missing.length ? g.missing.map(m => {
      const label = isEn ? m.labelEn : m.labelVi;
      const why = isEn ? m.whyEn : m.whyVi;
      return `<div class="row sp wd-gap-row">
        <div class="grow">
          <div class="row" style="gap:6px"><span class="wd-swatch" style="${swatchStyle(m.color)}"></span><b>${E(label)}</b></div>
          <div class="sub">${E(why)}</div>
        </div>
        <button type="button" class="btn s" data-act="wdwishquick" data-name="${E(label)}" data-cat="${m.cat}" data-color="${m.color}">${E(T('wd_gaps_add_wish'))}</button>
      </div>`;
    }).join('') : `<div class="mute">${E(T('wd_gaps_all_good'))}</div>`;

    const colorBars = g.topColors.slice(0, 8).map(([col, cnt]) => {
      const pct = data.items.length ? Math.round((cnt / data.items.length) * 100) : 0;
      return `<div class="wd-stat-row">
        <span class="wd-stat-lbl"><span class="wd-swatch" style="${swatchStyle(col)}"></span>${E(colLabel(col))}</span>
        <div class="bar grow"><i style="width:${pct}%"></i></div>
        <span class="sub num" style="width:42px;text-align:right">${cnt}</span>
      </div>`;
    }).join('') || `<div class="sub">${E(T('wd_empty'))}</div>`;

    const occBars = OCCS.map(o => {
      const cnt = g.occCounts[o] || 0;
      const pct = data.items.length ? Math.round((cnt / data.items.length) * 100) : 0;
      return `<div class="wd-stat-row">
        <span class="wd-stat-lbl">${E(occLabel(o))}</span>
        <div class="bar grow"><i style="width:${pct}%"></i></div>
        <span class="sub num" style="width:42px;text-align:right">${cnt}</span>
      </div>`;
    }).join('');

    const wishList = data.wishlist.map(w => `<div class="row sp wd-gap-row">
      <span>${w.color ? `<span class="wd-swatch" style="${swatchStyle(w.color)};display:inline-block;margin-right:6px;vertical-align:middle"></span>` : ''}<b>${E(w.name)}</b></span>
      <span class="row" style="gap:4px">
        <button type="button" class="btn s" data-act="wdwishdel" data-id="${E(w.id)}">${E(T('wd_wish_del'))}</button>
      </span>
    </div>`).join('') || `<div class="sub">${E(T('wd_wish_empty'))}</div>`;

    const leastWorn = data.items.slice().sort((a, b) => (a.wearCount || 0) - (b.wearCount || 0)).slice(0, 5);
    const leastHtml = leastWorn.length ? leastWorn.map(it => `<div class="row sp wd-gap-row">
      <div class="row" style="gap:8px;min-width:0">
        <span class="wd-swatch" style="${swatchStyle(it.color)}"></span>
        <b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(it.name)}</b>
        <span class="sub">${E(itemCatsLabel(it))}</span>
      </div>
      <span class="pct-pill num">${E(isEn ? `${it.wearCount || 0} wears` : `${it.wearCount || 0} lần`)}</span>
    </div>`).join('') : `<div class="sub">${E(T('wd_empty'))}</div>`;

    return `<div class="card">
      <div class="row sp" style="flex-wrap:wrap;gap:10px">
        <div>
          <div class="sub">${E(T('wd_gaps_score'))}</div>
          <div class="big num">${g.score}%</div>
          <div class="sub">${E(T('wd_gaps_total', data.items.length, data.outfits.length, readyCount))}</div>
        </div>
        <button type="button" class="btn p" data-act="wdcopyai">📋 ${E(T('wd_gaps_copy_ai'))}</button>
      </div>
      <div class="bar" style="margin-top:12px"><i style="width:${g.score}%"></i></div>
    </div>
    <div class="card">
      <b style="display:block;margin-bottom:10px">${E(T('wd_gaps_missing_title'))}</b>
      ${missingHtml}
    </div>
    <div class="wd-2col-cards">
      <div class="card">
        <b style="display:block;margin-bottom:4px">${E(T('wd_gaps_color_title'))}</b>
        <div class="sub" style="margin-bottom:10px">${E(T('wd_gaps_neutral_pct', g.neutralPct))}</div>
        ${colorBars}
      </div>
      <div class="card">
        <b style="display:block;margin-bottom:10px">${E(T('wd_gaps_occ_title'))}</b>
        ${occBars}
      </div>
    </div>
    ${data.items.length ? `<div class="card">
      <b style="display:block;margin-bottom:8px">🧺 ${E(isEn ? 'Least worn items' : 'Đồ ít mặc nhất')}</b>
      <div class="sub" style="margin-bottom:8px">${E(isEn ? 'Good candidates to rotate in or declutter.' : 'Dễ thấy món bị bỏ quên để phối lại hoặc dọn tủ.')}</div>
      ${leastHtml}
    </div>` : ''}
    <div class="card">
      <b style="display:block;margin-bottom:10px">${E(T('wd_wish_title'))}</b>
      <form data-form="wdwishadd" class="row" style="gap:8px;margin-bottom:10px">
        <input name="name" class="grow" placeholder="${E(T('wd_wish_ph'))}" required>
        <button type="submit" class="btn p">${E(T('add'))}</button>
      </form>
      ${wishList}
    </div>`;
  }

  function resetForm() {
    formOpen = false;
    editId = '';
    formCats = ['top'];
    pendingBlob = null;
    pendingRawFile = null;
    bgStatusText = '';
    bgBusy = false;
    if (pendingPreviewUrl && pendingPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(pendingPreviewUrl);
    pendingPreviewUrl = '';
  }

  const mod = A.mods.wardrobe = {
    id: 'wardrobe', group: 'health', order: 26, icon: '👕', label: 'Tủ đồ', short: 'Tủ đồ',
    subKey: 'sub_wardrobe', keys: 'wardrobe closet clothes outfit fit quần áo tủ đồ phối đồ',
    render() {
      const tabs = [
        { id: 'closet', key: 'wd_tab_closet' },
        { id: 'fit', key: 'wd_tab_fit' },
        { id: 'gaps', key: 'wd_tab_gaps' }
      ];
      return `<div class="wd-tabs">
        ${tabs.map(t => `<button type="button" class="wd-tab ${subTab === t.id ? 'on' : ''}" data-act="wdsub" data-v="${t.id}">${E(T(t.key))}</button>`).join('')}
      </div>
      ${subTab === 'closet' ? renderCloset() : subTab === 'fit' ? renderFit() : renderGaps()}`;
    },
    after() {
      const view = document.getElementById('view');
      hydrateImages(view);

      const s = document.getElementById('wd-search');
      if (s) {
        let wdSearchTimer = null;
        s.oninput = e => {
          filters.q = e.target.value;
          clearTimeout(wdSearchTimer);
          wdSearchTimer = setTimeout(() => {
            A.render();
            const n = document.getElementById('wd-search');
            if (n) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
          }, 180);
        };
      }
      const fo = document.getElementById('wd-f-occ');
      if (fo) fo.onchange = e => { filters.occ = e.target.value; A.render(); };
      const fs = document.getElementById('wd-f-sea');
      if (fs) fs.onchange = e => { filters.sea = e.target.value; A.render(); };
      const fst = document.getElementById('wd-f-status');
      if (fst) fst.onchange = e => { filters.status = e.target.value; A.render(); };
      const focc = document.getElementById('wd-fit-occ');
      if (focc) focc.onchange = e => { fitOccFilter = e.target.value; A.render(); };
      if (view) {
        view.querySelectorAll('[data-swipe-cat]').forEach(el => {
          let sx = 0, sy = 0;
          el.addEventListener('touchstart', e => {
            const t = e.touches && e.touches[0];
            if (!t) return;
            sx = t.clientX; sy = t.clientY;
          }, { passive: true });
          el.addEventListener('touchend', e => {
            const cat = el.dataset.swipeCat;
            if (fitLocks[cat]) return;
            const t = e.changedTouches && e.changedTouches[0];
            if (!t) return;
            const dx = t.clientX - sx;
            const dy = t.clientY - sy;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
              stepFit(cat, dx < 0 ? 1 : -1);
            }
          }, { passive: true });
        });
      }
      const ab = document.getElementById('wd-auto-bg');
      if (ab) ab.onchange = e => { autoBgEnabled = e.target.checked; };
      const fi = document.getElementById('wd-photo-in');
      if (fi) fi.onchange = e => {
        const file = e.target.files && e.target.files[0];
        if (file) processPhotoFile(file, autoBgEnabled);
      };
      const bi = document.getElementById('wd-bulk-in');
      if (bi) bi.onchange = e => { if (e.target.files && e.target.files.length) processBulkFiles(e.target.files); e.target.value = ''; };
      const bmi = document.getElementById('wd-bulk-more-in');
      if (bmi) bmi.onchange = e => { if (e.target.files && e.target.files.length) processBulkFiles(e.target.files); e.target.value = ''; };
      const bab = document.getElementById('wd-bu-auto-bg');
      if (bab) bab.onchange = e => { autoBgEnabled = e.target.checked; };
      const dc = document.getElementById('wd-bu-def-cat');
      if (dc) dc.onchange = e => { bulkDef.cat = e.target.value; };
      const dco = document.getElementById('wd-bu-def-col');
      if (dco) dco.onchange = e => { bulkDef.color = e.target.value; };
      const docc = document.getElementById('wd-bu-def-occ');
      if (docc) docc.onchange = e => { bulkDef.occ = e.target.value; };
      const dsea = document.getElementById('wd-bu-def-sea');
      if (dsea) dsea.onchange = e => { bulkDef.season = e.target.value; };
      if (view) {
        view.querySelectorAll('[data-bu-field]').forEach(el => {
          const handler = e => {
            const it = bulkQueue.find(x => x.tmpId === el.dataset.id);
            if (it) it[el.dataset.buField] = e.target.value;
          };
          el.oninput = handler;
          el.onchange = handler;
        });
      }
    },
    on: {
      wdsub: el => { subTab = el.dataset.v; fitPickerCat = ''; selectMode = false; selectedIds.clear(); A.render(); return false; },
      wdselectmode: () => { selectMode = !selectMode; if (!selectMode) selectedIds.clear(); A.render(); return false; },
      wdtoggle: el => {
        const id = el.dataset.id;
        if (selectedIds.has(id)) selectedIds.delete(id);
        else selectedIds.add(id);
        A.render();
        return false;
      },
      wdselectall: () => {
        filteredClosetItems().forEach(x => selectedIds.add(x.id));
        A.render();
        return false;
      },
      wdselectnone: () => { selectedIds.clear(); A.render(); return false; },
      wdbulkstatus: el => {
        const st = el.dataset.v;
        if (!selectedIds.size) return false;
        wd().items.forEach(x => { if (selectedIds.has(x.id)) x.status = st; });
        const n = selectedIds.size;
        A.toast(T('wd_bulk_updated', n));
      },
      wdbulkwear: () => {
        if (!selectedIds.size) return false;
        const today = todayStr();
        wd().items.forEach(x => {
          if (selectedIds.has(x.id)) {
            x.wearCount = (x.wearCount || 0) + 1;
            x.lastWorn = today;
          }
        });
        A.toast(T('wd_bulk_updated', selectedIds.size));
      },
      wdbulkdel: () => {
        const n = selectedIds.size;
        if (!n) return false;
        if (!confirm(T('wd_bulk_del_confirm', n))) return false;
        const ids = new Set(selectedIds);
        wd().items = wd().items.filter(x => !ids.has(x.id));
        wd().outfits.forEach(o => { o.itemIds = (o.itemIds || []).filter(i => !ids.has(i)); });
        Object.keys(fitSlots).forEach(k => { if (ids.has(fitSlots[k])) fitSlots[k] = ''; });
        ids.forEach(id => idbDelImg(id));
        selectedIds.clear();
        if (!wd().items.length) selectMode = false;
        A.toast(T('wd_bulk_deleted', n));
      },
      wdbucancel: () => { clearBulkQueue(); A.render(); return false; },
      wdburm: el => {
        const idx = bulkQueue.findIndex(x => x.tmpId === el.dataset.id);
        if (idx >= 0) {
          const [rm] = bulkQueue.splice(idx, 1);
          if (rm.previewUrl && rm.previewUrl.startsWith('blob:')) URL.revokeObjectURL(rm.previewUrl);
        }
        A.render();
        return false;
      },
      wdbuapply: () => {
        bulkQueue.forEach(it => {
          it.cat = bulkDef.cat;
          it.color = bulkDef.color;
          it.occ = bulkDef.occ;
          it.season = bulkDef.season;
        });
        A.render();
        return false;
      },
      wdbusave: async () => {
        if (bulkBusy || !bulkQueue.length) return false;
        const data = wd();
        const saved = [];
        for (const it of bulkQueue) {
          const id = U.uid();
          const name = (it.name || '').trim() || fileBaseName(it.file);
          const cat = CAT_MAP[it.cat] ? it.cat : 'top';
          data.items.unshift({
            id, name, cat, cats: [cat], color: it.color || 'black', season: it.season || 'all',
            occ: it.occ || 'casual', brand: '', status: 'ready', note: '',
            wearCount: 0, lastWorn: '', createdAt: Date.now()
          });
          if (it.blob) await idbPutImg(id, it.blob);
          saved.push(id);
        }
        clearBulkQueue();
        A.save();
        A.render();
        A.toast(T('wd_bu_saved', saved.length));
        return false;
      },
      wdcat: el => { filters.cat = el.dataset.v; A.render(); return false; },
      wdopenadd: () => { resetForm(); formOpen = true; formCats = ['top']; A.render(); return false; },
      wdcancel: () => { resetForm(); A.render(); return false; },
      wdedit: el => {
        resetForm();
        editId = el.dataset.id;
        const it = wd().items.find(x => x.id === editId);
        formCats = it ? itemCats(it).slice() : ['top'];
        formOpen = true;
        A.render();
        return false;
      },
      wdformcat: el => {
        const c = el.dataset.v;
        const i = formCats.indexOf(c);
        if (i >= 0) {
          if (formCats.length <= 1) {
            A.toast(A.lang() === 'en' ? 'Keep at least 1 tag' : 'Chọn ít nhất 1 tag danh mục');
            return false;
          }
          formCats.splice(i, 1);
        } else {
          formCats.push(c);
        }
        el.classList.toggle('on', formCats.includes(c));
        return false;
      },
      wdrerunbg: () => { if (pendingRawFile && !bgBusy) processPhotoFile(pendingRawFile, true); return false; },
      wdsave: async d => {
        const name = (d.name || '').trim();
        if (!name) return false;
        const cats = formCats.length ? formCats.slice() : ['top'];
        const primaryCat = cats[0];
        const data = wd();
        let id = d.id;
        if (id) {
          const it = data.items.find(x => x.id === id);
          if (!it) return false;
          it.name = name; it.cat = primaryCat; it.cats = cats; it.color = d.color; it.season = d.season;
          it.occ = d.occ; it.brand = (d.brand || '').trim(); it.status = d.status; it.note = (d.note || '').trim();
        } else {
          id = U.uid();
          data.items.unshift({
            id, name, cat: primaryCat, cats, color: d.color, season: d.season, occ: d.occ,
            brand: (d.brand || '').trim(), status: d.status || 'ready', note: (d.note || '').trim(),
            wearCount: 0, lastWorn: '', createdAt: Date.now()
          });
        }
        if (pendingBlob) await idbPutImg(id, pendingBlob);
        resetForm();
        A.save();
        A.render();
        A.toast(T('wd_saved'));
        return false;
      },
      wdstatus: el => {
        const it = wd().items.find(x => x.id === el.dataset.id);
        if (!it) return false;
        it.status = it.status === 'wash' ? 'ready' : 'wash';
      },
      wdwear: el => {
        const it = wd().items.find(x => x.id === el.dataset.id);
        if (!it) return false;
        it.wearCount = (it.wearCount || 0) + 1;
        it.lastWorn = todayStr();
        A.toast(T('wd_worn_count', it.wearCount));
      },
      wddel: el => {
        if (!confirm(T('wd_del_confirm'))) return false;
        const id = el.dataset.id;
        wd().items = wd().items.filter(x => x.id !== id);
        wd().outfits.forEach(o => { o.itemIds = (o.itemIds || []).filter(i => i !== id); });
        Object.keys(fitSlots).forEach(k => { if (fitSlots[k] === id) fitSlots[k] = ''; });
        idbDelImg(id);
        A.toast(T('wd_deleted'));
      },
      // Outfit Studio
      wdfitslot: (el, e) => { if (e && (e.target.closest('.wd-slot-x') || e.target.closest('.wd-l-arr'))) return false; fitPickerCat = fitPickerCat === el.dataset.cat ? '' : el.dataset.cat; A.render(); return false; },
      wdfitstep: (el, e) => {
        if (e) e.stopPropagation();
        const cat = el.dataset.cat;
        if (fitLocks[cat]) return false;
        stepFit(cat, Number(el.dataset.dir) || 1);
        return false;
      },
      wdfitlock: el => {
        const cat = el.dataset.cat;
        fitLocks[cat] = !fitLocks[cat];
        A.render();
        return false;
      },
      wdfitclosepick: () => { fitPickerCat = ''; A.render(); return false; },
      wdfitpick: el => { fitSlots[el.dataset.cat] = el.dataset.id; fitPickerCat = ''; A.render(); return false; },
      wdfitunpick: (el, e) => { if (e) e.stopPropagation(); fitSlots[el.dataset.cat] = ''; A.render(); return false; },
      wdfitclear: () => {
        FIT_ORDER.forEach(k => { if (!fitLocks[k]) fitSlots[k] = ''; });
        fitPickerCat = '';
        A.render();
        return false;
      },
      wdfitshuffle: () => {
        const items = wd().items.filter(x => x.status !== 'wash' && (fitOccFilter === 'all' || x.occ === fitOccFilter));
        const pick = cat => {
          const pool = items.filter(x => hasCat(x, cat));
          return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : '';
        };
        if (!fitLocks.top) fitSlots.top = pick('top');
        if (!fitLocks.bottom) fitSlots.bottom = pick('bottom');
        if (!fitLocks.shoes) fitSlots.shoes = pick('shoes');
        if (!fitLocks.outer) fitSlots.outer = Math.random() > 0.4 ? pick('outer') : '';
        if (!fitLocks.acc) fitSlots.acc = Math.random() > 0.5 ? pick('acc') : '';
        fitPickerCat = '';
        A.render();
        return false;
      },
      wdfitsave: d => {
        const ids = CATS.map(c => fitSlots[c.id]).filter(Boolean);
        if (ids.length < 2) { A.toast(T('wd_fit_need_items')); return false; }
        const name = (d.name || '').trim() || `Outfit #${wd().outfits.length + 1}`;
        wd().outfits.unshift({ id: U.uid(), name, itemIds: ids, occ: fitOccFilter === 'all' ? 'casual' : fitOccFilter, createdAt: Date.now() });
        A.toast(T('wd_fit_saved_toast'));
      },
      wdfitload: el => {
        const o = wd().outfits.find(x => x.id === el.dataset.id);
        if (!o) return false;
        fitSlots = { outer: '', top: '', bottom: '', shoes: '', acc: '' };
        (o.itemIds || []).forEach(id => {
          const it = wd().items.find(x => x.id === id);
          if (!it) return;
          const slot = itemCats(it).find(c => !fitSlots[c]) || it.cat;
          if (slot) fitSlots[slot] = it.id;
        });
        A.render();
        return false;
      },
      wdfitwear: el => {
        const o = wd().outfits.find(x => x.id === el.dataset.id);
        if (!o) return false;
        const today = todayStr();
        (o.itemIds || []).forEach(id => {
          const it = wd().items.find(x => x.id === id);
          if (it) { it.wearCount = (it.wearCount || 0) + 1; it.lastWorn = today; }
        });
        A.toast(T('wd_fit_worn_toast'));
      },
      wdfitdel: el => {
        wd().outfits = wd().outfits.filter(x => x.id !== el.dataset.id);
      },
      // Gaps & Wishlist
      wdwishquick: el => {
        const name = el.dataset.name;
        if (!wd().wishlist.some(w => w.name.toLowerCase() === name.toLowerCase())) {
          wd().wishlist.unshift({ id: U.uid(), name, cat: el.dataset.cat || '', color: el.dataset.color || '' });
          A.toast(T('saved'));
        }
      },
      wdwishadd: d => {
        const name = (d.name || '').trim();
        if (!name) return false;
        wd().wishlist.unshift({ id: U.uid(), name, cat: '', color: '' });
      },
      wdwishdel: el => {
        wd().wishlist = wd().wishlist.filter(x => x.id !== el.dataset.id);
      },
      wdcopyai: () => {
        const txt = buildAiSummary();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => A.toast(T('wd_gaps_copied'))).catch(() => prompt('Copy:', txt));
        } else {
          prompt('Copy:', txt);
        }
        return false;
      }
    }
  };
})(window.A);
