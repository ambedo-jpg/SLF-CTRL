// People / Important Contacts & Relationships module for Ambedo
(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;

  const AVATAR_COLORS = [
    '#ea580c', '#2563eb', '#059669', '#d97706', '#7c3aed',
    '#db2777', '#0891b2', '#4f46e5', '#0d9488', '#dc2626',
    '#65a30d', '#475569'
  ];

  const GROUPS = [
    { id: 'family', icon: '🏡', vi: 'Gia đình', en: 'Family', color: '#ea580c' },
    { id: 'partner', icon: '💗', vi: 'Người yêu', en: 'Partner', color: '#db2777' },
    { id: 'friend', icon: '🤝', vi: 'Bạn thân', en: 'Close friends', color: '#2563eb' },
    { id: 'work', icon: '💼', vi: 'Công việc', en: 'Work', color: '#0891b2' },
    { id: 'mentor', icon: '🎓', vi: 'Mentor', en: 'Mentor', color: '#7c3aed' },
    { id: 'other', icon: '🌿', vi: 'Khác', en: 'Other', color: '#64748b' }
  ];

  const DOODLE_AVATARS = [
    { id: '', label: 'Chữ cái', labelEn: 'Initials', svg: '' },
    { id: 'smile', label: 'Cười tươi', labelEn: 'Happy', svg: `<circle cx="14.5" cy="17" r="1.8" fill="currentColor"/><circle cx="25.5" cy="17" r="1.8" fill="currentColor"/><circle cx="11.5" cy="22" r="2.2" fill="rgba(255,255,255,.28)"/><circle cx="28.5" cy="22" r="2.2" fill="rgba(255,255,255,.28)"/><path d="M14 23.5c1.8 4 10.2 4 12 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>` },
    { id: 'wink', label: 'Nháy mắt', labelEn: 'Wink', svg: `<circle cx="14.5" cy="17.5" r="1.8" fill="currentColor"/><path d="M23 17.5q2.5-3 5 0" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M14 23.5c2 3.8 9.5 3.6 12-.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M28 11l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" fill="currentColor"/>` },
    { id: 'cat', label: 'Mèo', labelEn: 'Cat', svg: `<path d="M10 21V10l6.5 5h7L30 10v11c0 6-4.5 10-10 10s-10-4-10-10z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="20" r="1.5" fill="currentColor"/><circle cx="24" cy="20" r="1.5" fill="currentColor"/><path d="M18.2 23.5l1.8 1.6 1.8-1.6M7 21h4M29 21h4M7.5 24.5l3.5-1M32.5 24.5l-3.5-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` },
    { id: 'bear', label: 'Gấu', labelEn: 'Bear', svg: `<circle cx="11.5" cy="13" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="28.5" cy="13" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="22" r="9.5" fill="var(--p-c, #2563eb)" stroke="currentColor" stroke-width="2.2"/><circle cx="16.5" cy="19.5" r="1.5" fill="currentColor"/><circle cx="23.5" cy="19.5" r="1.5" fill="currentColor"/><ellipse cx="20" cy="24.5" rx="3.4" ry="2.6" fill="rgba(255,255,255,.22)"/><circle cx="20" cy="23.3" r="1.2" fill="currentColor"/>` },
    { id: 'bunny', label: 'Thỏ', labelEn: 'Bunny', svg: `<ellipse cx="15" cy="11.5" rx="2.8" ry="6.2" transform="rotate(-10 15 11.5)" fill="none" stroke="currentColor" stroke-width="2.1"/><ellipse cx="25" cy="11.5" rx="2.8" ry="6.2" transform="rotate(10 25 11.5)" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="20" cy="24" r="8.2" fill="var(--p-c, #2563eb)" stroke="currentColor" stroke-width="2.1"/><circle cx="17" cy="22.5" r="1.4" fill="currentColor"/><circle cx="23" cy="22.5" r="1.4" fill="currentColor"/><path d="M18.2 26q1.8 1.8 3.6 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>` },
    { id: 'frog', label: 'Ếch', labelEn: 'Frog', svg: `<circle cx="13.5" cy="14" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="26.5" cy="14" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="13.5" cy="14" r="1.4" fill="currentColor"/><circle cx="26.5" cy="14" r="1.4" fill="currentColor"/><ellipse cx="20" cy="23.5" rx="10.5" ry="7.2" fill="var(--p-c, #2563eb)" stroke="currentColor" stroke-width="2.2"/><path d="M14.5 24c2.2 2.8 8.8 2.8 11 0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>` },
    { id: 'glasses', label: 'Kính tròn', labelEn: 'Glasses', svg: `<circle cx="14.5" cy="19" r="4.5" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="25.5" cy="19" r="4.5" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M19 19h2M8 18h2M30 18h2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="14.5" cy="19" r="1.3" fill="currentColor"/><circle cx="25.5" cy="19" r="1.3" fill="currentColor"/><path d="M16 26.5c1.8 1.8 6.2 1.8 8 0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>` },
    { id: 'flower', label: 'Hoa cúc', labelEn: 'Daisy', svg: `<circle cx="20" cy="11.5" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="28.5" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="11.5" cy="20" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="28.5" cy="20" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="20" r="5.5" fill="var(--p-c, #2563eb)" stroke="currentColor" stroke-width="2"/><circle cx="18.2" cy="19.2" r="1" fill="currentColor"/><circle cx="21.8" cy="19.2" r="1" fill="currentColor"/><path d="M18.2 21.8q1.8 1.4 3.6 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>` },
    { id: 'cloud', label: 'Mây vui', labelEn: 'Cloud', svg: `<path d="M12.5 27h16a5 5 0 0 0 .4-9.98A7 7 0 0 0 15 15a5.5 5.5 0 0 0-2.5 12z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="17" cy="21" r="1.3" fill="currentColor"/><circle cx="23.5" cy="21" r="1.3" fill="currentColor"/><path d="M18.5 23.6q1.8 1.4 3.5 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>` },
    { id: 'coffee', label: 'Cà phê', labelEn: 'Coffee', svg: `<path d="M11 17h15v8a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6v-8z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M26 19h2.2a2.8 2.8 0 0 1 0 5.6H26" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M15.5 13c0-1.6 1.5-1.6 1.5-3.2M20.5 13c0-1.6 1.5-1.6 1.5-3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="16" cy="22" r="1.2" fill="currentColor"/><circle cx="21" cy="22" r="1.2" fill="currentColor"/><path d="M17 25q1.5 1.2 3 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>` },
    { id: 'ghost', label: 'Ma cute', labelEn: 'Ghost', svg: `<path d="M12 29V18a8 8 0 0 1 16 0v11l-2.7-2-2.6 2-2.7-2-2.7 2-2.6-2L12 29z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="17" cy="18.5" r="1.5" fill="currentColor"/><circle cx="23" cy="18.5" r="1.5" fill="currentColor"/><ellipse cx="20" cy="22.5" rx="1.6" ry="2" fill="currentColor"/>` },
    { id: 'heart', label: 'Trái tim', labelEn: 'Heart', svg: `<path d="M20 30s-10-6.2-10-13a5.8 5.8 0 0 1 10-4 5.8 5.8 0 0 1 10 4c0 6.8-10 13-10 13z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16.5" cy="18.5" r="1.2" fill="currentColor"/><circle cx="23.5" cy="18.5" r="1.2" fill="currentColor"/><path d="M18 21.5q2 1.6 4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>` }
  ];

  const L = (vi, en) => (A.lang && A.lang() === 'en') ? en : vi;
  const gMeta = id => GROUPS.find(g => g.id === id) || GROUPS[GROUPS.length - 1];
  const doodleOf = id => DOODLE_AVATARS.find(a => a.id === id && a.svg);
  function avatarInner(p, fallbackName) {
    const d = p && doodleOf(p.avatar);
    if (d) return `<svg class="ppl-doodle" viewBox="0 0 40 40" aria-hidden="true">${d.svg}</svg>`;
    return `<span>${E(initials((p && p.name) || fallbackName || '?'))}</span>`;
  }

  function ensurePeople() {
    const s = S();
    if (!Array.isArray(s.people)) s.people = [];
    return s.people;
  }

  function initials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function parseDate(ds) {
    return new Date(ds + 'T00:00:00');
  }

  function daysSince(ds) {
    if (!ds) return null;
    const today = parseDate(U.today());
    const d = parseDate(ds);
    if (isNaN(d.getTime())) return null;
    return Math.round((today - d) / 86400000);
  }

  function parseBirthdayParts(bday) {
    const raw = String(bday || '').trim();
    const full = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (full) return { y: full[1], m: full[2], d: full[3] };
    const short = /^(\d{2})-(\d{2})$/.exec(raw);
    if (short) return { y: '', m: short[1], d: short[2] };
    return { y: '', m: '', d: '' };
  }

  function composeBirthday(y, m, d) {
    const dd = String(d || '').trim(), mm = String(m || '').trim(), yy = String(y || '').trim();
    if (!dd && !mm && !yy) return '';
    if (!dd || !mm) return null; // incomplete
    const md = `${U.pad(Number(mm))}-${U.pad(Number(dd))}`;
    if (!yy) return md;
    if (!/^\d{4}$/.test(yy)) return null;
    return `${yy}-${md}`;
  }

  // Supports YYYY-MM-DD or MM-DD
  function birthdayInfo(bday) {
    const raw = String(bday || '').trim();
    if (!raw) return null;
    let y = 0, m = 0, d = 0;
    const full = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    const short = /^(\d{2})-(\d{2})$/.exec(raw);
    if (full) { y = Number(full[1]); m = Number(full[2]); d = Number(full[3]); }
    else if (short) { m = Number(short[1]); d = Number(short[2]); }
    else return null;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;

    const now = parseDate(U.today());
    let next = new Date(now.getFullYear(), m - 1, d);
    if (next < now) next = new Date(now.getFullYear() + 1, m - 1, d);
    const daysLeft = Math.round((next - now) / 86400000);
    const age = y ? (next.getFullYear() - y) : null;
    const label = `${U.pad(d)}/${U.pad(m)}${y ? '/' + y : ''}`;
    return { daysLeft, age, label, mmdd: `${U.pad(m)}-${U.pad(d)}`, isToday: daysLeft === 0, soon: daysLeft <= 30, verySoon: daysLeft <= 7 };
  }

  function contactStatus(p) {
    const ago = daysSince(p.lastContact);
    const target = Number(p.targetDays) || 0;
    if (ago === null) return { state: 'none', ago: null, overdue: target > 0, label: L('Chưa ghi nhận', 'No contact yet') };
    const lbl = ago <= 0 ? L('Hôm nay', 'Today') : ago === 1 ? L('Hôm qua', 'Yesterday') : L(`${ago} ngày trước`, `${ago}d ago`);
    if (!target) return { state: 'ok', ago, overdue: false, label: lbl };
    if (ago > target) return { state: 'bad', ago, overdue: true, label: lbl };
    if (ago >= Math.max(1, target - 3)) return { state: 'warn', ago, overdue: false, label: lbl };
    return { state: 'ok', ago, overdue: false, label: lbl };
  }

  function splitTags(str) {
    return String(str || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
  }

  function formatHref(p) {
    if (p.phone) return `tel:${String(p.phone).replace(/[^\d+]/g, '')}`;
    return '';
  }

  function safeSocialHref(raw) {
    const v = String(raw || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    if (/^[\w.-]+\.[a-z]{2,}/i.test(v)) return 'https://' + v;
    return '';
  }

  const mod = A.mods.people = {
    id: 'people', group: 'life', order: 36, icon: '👥',
    label: 'Mối quan hệ', short: 'Danh bạ', labelEn: 'People', shortEn: 'People',
    subKey: 'sub_people', keys: 'people contacts friends family birthday relationships mối quan hệ bạn bè gia đình sinh nhật danh bạ',
    filter: 'all',
    sort: 'birthday',
    search: '',
    modal: null, // { mode: 'new'|'edit', id, draft }

    subtitle() {
      const list = ensurePeople();
      const soon = list.filter(p => { const b = birthdayInfo(p.birthday); return b && b.daysLeft <= 30; }).length;
      return L(`${list.length} người · ${soon} sinh nhật sắp tới`, `${list.length} people · ${soon} upcoming birthdays`);
    },

    _filtered() {
      const list = ensurePeople();
      const q = (mod.search || '').trim().toLowerCase();
      let arr = list.filter(p => {
        if (mod.filter === 'pinned' && !p.pinned) return false;
        else if (mod.filter === 'bday') { const b = birthdayInfo(p.birthday); if (!b || b.daysLeft > 30) return false; }
        else if (!['all', 'pinned', 'bday'].includes(mod.filter) && p.group !== mod.filter) return false;
        if (q) {
          const hay = [p.name, p.relation, p.likes, p.gifts, p.notes, p.phone, p.location, p.social].filter(Boolean).join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      arr = arr.slice().sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        if (mod.sort === 'name') return (a.name || '').localeCompare(b.name || '', 'vi');
        if (mod.sort === 'stale') {
          const da = daysSince(a.lastContact); const db = daysSince(b.lastContact);
          return (db === null ? 99999 : db) - (da === null ? 99999 : da);
        }
        if (mod.sort === 'recent') return String(b.lastContact || '').localeCompare(String(a.lastContact || ''));
        // Default: upcoming birthday
        const ba = birthdayInfo(a.birthday), bb = birthdayInfo(b.birthday);
        const la = ba ? ba.daysLeft : 9999, lb = bb ? bb.daysLeft : 9999;
        if (la !== lb) return la - lb;
        return (a.name || '').localeCompare(b.name || '', 'vi');
      });
      return arr;
    },

    render() {
      const list = ensurePeople();
      const pinnedCount = list.filter(p => p.pinned).length;
      const upcoming = list
        .map(p => ({ p, b: birthdayInfo(p.birthday) }))
        .filter(x => x.b && x.b.daysLeft <= 30)
        .sort((a, b) => a.b.daysLeft - b.b.daysLeft);
      const closest = upcoming[0] || null;
      const filtered = mod._filtered();

      // KPI Strip
      const kpis = `<div class="ppl-kpis">
        <div class="card ppl-kpi ${mod.filter === 'all' ? 'is-active' : ''}" data-act="ppl_filter" data-v="all" role="button" tabindex="0">
          <div class="ppl-kpi-ico" style="--k-c:#2563eb">👥</div>
          <div class="ppl-kpi-body">
            <div class="sub">${E(L('Tổng liên hệ', 'Total people'))}</div>
            <div class="big num">${list.length}</div>
            <div class="sub">${pinnedCount ? E(L(`⭐ ${pinnedCount} đã ghim`, `⭐ ${pinnedCount} pinned`)) : E(L('Người quan trọng', 'Important circle'))}</div>
          </div>
        </div>
        <div class="card ppl-kpi ${mod.filter === 'bday' ? 'is-active' : ''}" data-act="ppl_filter" data-v="bday" role="button" tabindex="0">
          <div class="ppl-kpi-ico" style="--k-c:#d97706">🎂</div>
          <div class="ppl-kpi-body">
            <div class="sub">${E(L('Sinh nhật ≤ 30 ngày', 'Birthdays (30d)'))}</div>
            <div class="big num">${upcoming.length}</div>
            <div class="sub">${closest
              ? E(closest.b.isToday ? L(`Hôm nay: ${closest.p.name}!`, `Today: ${closest.p.name}!`) : L(`${closest.p.name} · còn ${closest.b.daysLeft} ngày`, `${closest.p.name} · in ${closest.b.daysLeft}d`))
              : E(L('Chưa có trong 30 ngày tới', 'None in next 30 days'))}</div>
          </div>
        </div>
        <div class="card ppl-kpi ${mod.filter === 'pinned' ? 'is-active' : ''}" data-act="ppl_filter" data-v="pinned" role="button" tabindex="0">
          <div class="ppl-kpi-ico" style="--k-c:#7c3aed">⭐</div>
          <div class="ppl-kpi-body">
            <div class="sub">${E(L('Đã ghim', 'Pinned'))}</div>
            <div class="big num">${pinnedCount}</div>
            <div class="sub">${E(pinnedCount ? L('Người thân thiết nhất', 'Your closest circle') : L('Bấm ☆ để ghim lên đầu', 'Tap ☆ to pin to top'))}</div>
          </div>
        </div>
      </div>`;

      // Upcoming birthdays spotlight bar
      const spotlight = upcoming.length ? `<div class="card ppl-spotlight">
        <span class="ppl-spot-lbl">🎉 ${E(L('Sinh nhật sắp tới', 'Coming up'))}</span>
        <div class="ppl-spot-list">
          ${upcoming.slice(0, 6).map(({ p, b }) => `
            <button type="button" class="ppl-spot-pill ${b.isToday ? 'is-today' : b.verySoon ? 'is-soon' : ''}" data-act="ppl_edit" data-id="${E(p.id)}">
              <span class="ppl-spot-av" style="--p-c:${E(p.color || gMeta(p.group).color)};background:${E(p.color || gMeta(p.group).color)}">${avatarInner(p)}</span>
              <b>${E(p.name)}</b>
              <span class="num">${E(b.isToday ? L('Hôm nay!', 'Today!') : `${b.daysLeft}d`)}</span>
            </button>
          `).join('')}
        </div>
      </div>` : '';

      // Toolbar: search + sort + add
      const toolbar = `<div class="card ppl-toolbar">
        <div class="ppl-tb-top">
          <div class="ppl-search-wrap grow">
            ${A.svg('search', 15)}
            <input id="ppl-search" type="search" value="${E(mod.search)}" placeholder="${E(L('Tìm tên, sở thích, quà tặng, ghi chú…', 'Search name, likes, gifts, notes…'))}">
          </div>
          <select data-chg="ppl_sort" class="ppl-sort" aria-label="${E(L('Sắp xếp', 'Sort'))}">
            <option value="birthday" ${mod.sort === 'birthday' ? 'selected' : ''}>🎂 ${E(L('Sắp sinh nhật', 'Next birthday'))}</option>
            <option value="stale" ${mod.sort === 'stale' ? 'selected' : ''}>⏳ ${E(L('Lâu chưa liên hệ', 'Longest since contact'))}</option>
            <option value="recent" ${mod.sort === 'recent' ? 'selected' : ''}>🕒 ${E(L('Mới liên hệ gần đây', 'Most recent'))}</option>
            <option value="name" ${mod.sort === 'name' ? 'selected' : ''}>🔤 ${E(L('Tên A–Z', 'Name A–Z'))}</option>
          </select>
          <button type="button" class="btn p ppl-add-btn" data-act="ppl_new">+ ${E(L('Thêm người', 'Add person'))}</button>
        </div>
        <div class="ppl-chips">
          ${[
            ['all', L('Tất cả', 'All'), list.length],
            ['pinned', '⭐ ' + L('Đã ghim', 'Pinned'), pinnedCount]
          ].map(([id, lbl, cnt]) => `<button type="button" class="ppl-chip ${mod.filter === id ? 'on' : ''}" data-act="ppl_filter" data-v="${id}">${E(lbl)}${cnt ? ` <span class="ppl-cnt num">${cnt}</span>` : ''}</button>`).join('')}
          ${GROUPS.map(g => {
            const cnt = list.filter(p => p.group === g.id).length;
            return `<button type="button" class="ppl-chip ${mod.filter === g.id ? 'on' : ''}" data-act="ppl_filter" data-v="${g.id}" style="--g-c:${g.color}">${g.icon} ${E(L(g.vi, g.en))}${cnt ? ` <span class="ppl-cnt num">${cnt}</span>` : ''}</button>`;
          }).join('')}
        </div>
      </div>`;

      // Cards Grid
      const grid = filtered.length ? `<div class="ppl-grid">
        ${filtered.map(p => mod._renderCard(p)).join('')}
      </div>` : `<div class="card ppl-empty">
        <div class="ppl-empty-ico">${list.length ? '🔍' : '💌'}</div>
        <h3>${E(list.length ? L('Không tìm thấy liên hệ phù hợp', 'No matching contacts') : L('Chưa có ai trong danh bạ quan trọng', 'Your circle is empty'))}</h3>
        <p class="sub">${E(list.length ? L('Thử đổi bộ lọc hoặc từ khóa tìm kiếm.', 'Try adjusting your filter or search query.') : L('Lưu lại sinh nhật, sở thích, ý tưởng quà tặng và lần cuối gặp gỡ những người bạn trân trọng.', 'Keep track of birthdays, likes, gift ideas, and when you last connected with people who matter.'))}</p>
        ${list.length
          ? `<button type="button" class="btn s" data-act="ppl_reset_filter">${E(L('Xem tất cả', 'Clear filters'))}</button>`
          : `<button type="button" class="btn p" data-act="ppl_new">+ ${E(L('Thêm người đầu tiên', 'Add first person'))}</button>`}
      </div>`;

      return `<div class="ppl-app">
        ${kpis}
        ${spotlight}
        ${toolbar}
        ${grid}
        ${mod.modal ? mod._renderModal() : ''}
      </div>`;
    },

    _renderCard(p) {
      const g = gMeta(p.group);
      const col = p.color || g.color;
      const b = birthdayInfo(p.birthday);
      const cs = contactStatus(p);
      const likes = splitTags(p.likes).slice(0, 3);
      const gifts = splitTags(p.gifts).slice(0, 2);
      const tel = formatHref(p);

      return `<article class="card ppl-card ${p.pinned ? 'is-pinned' : ''}" style="--p-c:${E(col)}">
        <div class="ppl-card-top">
          <button type="button" class="ppl-card-id" data-act="ppl_edit" data-id="${E(p.id)}">
            <div class="ppl-avatar">
              ${avatarInner(p)}
            </div>
            <div class="ppl-id-meta">
              <div class="ppl-name">${E(p.name)}</div>
              <div class="ppl-sub">
                <span class="ppl-gbadge" style="--g-c:${g.color}">${g.icon} ${E(L(g.vi, g.en))}</span>
                ${p.relation ? `<span class="ppl-rel">${E(p.relation)}</span>` : ''}
              </div>
            </div>
          </button>
          <button type="button" class="ppl-pin ${p.pinned ? 'on' : ''}" data-act="ppl_pin" data-id="${E(p.id)}" title="${E(p.pinned ? L('Bỏ ghim', 'Unpin') : L('Ghim lên đầu', 'Pin'))}" aria-label="${E(L('Ghim', 'Pin'))}">${p.pinned ? '★' : '☆'}</button>
        </div>

        <div class="ppl-meta-row">
          ${b ? `<span class="ppl-meta-pill ${b.isToday ? 'is-today' : b.verySoon ? 'is-soon' : b.soon ? 'is-warm' : ''}">
            🎂 <span class="num">${E(b.label)}</span>${b.age ? ` <span class="ppl-age">(${b.age})</span>` : ''}
            ${b.isToday ? `<b>· ${E(L('Hôm nay!', 'Today!'))}</b>` : b.soon ? `<b>· ${b.daysLeft}d</b>` : ''}
          </span>` : ''}
          <span class="ppl-meta-pill">
            <i class="ppl-dot"></i>${E(cs.label)}
          </span>
        </div>

        ${(likes.length || gifts.length || p.notes) ? `<div class="ppl-tags-box">
          ${likes.length ? `<div class="ppl-tag-line"><span class="ppl-tag-ico" title="${E(L('Sở thích', 'Likes'))}">♥</span>${likes.map(t => `<span class="ppl-tag">${E(t)}</span>`).join('')}</div>` : ''}
          ${gifts.length ? `<div class="ppl-tag-line"><span class="ppl-tag-ico" title="${E(L('Gợi ý quà', 'Gift ideas'))}">🎁</span>${gifts.map(t => `<span class="ppl-tag gift">${E(t)}</span>`).join('')}</div>` : ''}
          ${(!likes.length && !gifts.length && p.notes) ? `<div class="ppl-note-preview">${E(p.notes)}</div>` : ''}
        </div>` : `<div class="ppl-tags-empty sub">${E(L('Chưa thêm sở thích hay ghi chú.', 'No likes or notes yet.'))}</div>`}

        <div class="ppl-card-foot">
          <button type="button" class="btn s ppl-touch-btn" data-act="ppl_touch" data-id="${E(p.id)}" title="${E(L('Cập nhật vừa liên hệ hôm nay', 'Mark contacted today'))}">✓ ${E(L('Vừa liên hệ', 'Checked in'))}</button>
          <div class="row" style="gap:4px">
            ${tel ? `<a class="btn s icon-btn" href="${E(tel)}" title="${E(p.phone)}" aria-label="Call">📞</a>` : ''}
            <button type="button" class="btn s icon-btn" data-act="ppl_edit" data-id="${E(p.id)}" title="${E(L('Chi tiết & sửa', 'Details & edit'))}" aria-label="${E(L('Sửa', 'Edit'))}">✎</button>
          </div>
        </div>
      </article>`;
    },

    _renderModal() {
      const m = mod.modal;
      const d = m.draft;
      const isEdit = m.mode === 'edit';
      const col = d.color || gMeta(d.group).color;
      const b = birthdayInfo(d.birthday);
      const socHref = safeSocialHref(d.social);
      const curAv = d.avatar || '';

      const header = `<div class="ppl-modal-head" style="--p-c:${E(col)}">
        <div class="ppl-modal-hero">
          <div class="ppl-avatar lg">${avatarInner(d, '?')}</div>
          <div style="min-width:0;flex:1">
            <h2 style="margin:0;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(isEdit ? (d.name || L('Chi tiết liên hệ', 'Contact')) : L('Thêm người mới', 'New contact'))}</h2>
            <div class="sub">${E(d.relation || L(gMeta(d.group).vi, gMeta(d.group).en))}${b ? ` · 🎂 ${E(b.label)}${b.isToday ? ' 🎉' : ` (${b.daysLeft}d)`}` : ''}</div>
          </div>
          <button type="button" class="btn s icon-btn" data-act="ppl_modal_close" aria-label="Close">✕</button>
        </div>
      </div>`;

      const infoBody = `<form data-form="ppl_save" class="ppl-mform">
        <div class="ppl-mgrid">
          <label class="field grow">${E(L('Tên *', 'Name *'))}
            <input name="name" data-chg="ppl_draft" data-k="name" value="${E(d.name || '')}" placeholder="${E(L('Vd: Minh Anh, Mẹ…', 'e.g. Alex, Mom…'))}" required autofocus>
          </label>
          <label class="field">${E(L('Nhóm', 'Group'))}
            <select name="group" data-chg="ppl_draft" data-k="group">
              ${GROUPS.map(g => `<option value="${g.id}" ${d.group === g.id ? 'selected' : ''}>${g.icon} ${E(L(g.vi, g.en))}</option>`).join('')}
            </select>
          </label>
        </div>

        <div class="ppl-mgrid">
          <label class="field grow">${E(L('Mối quan hệ', 'Relation'))}
            <input name="relation" data-chg="ppl_draft" data-k="relation" value="${E(d.relation || '')}" placeholder="${E(L('Vd: Bạn thân đại học, Sếp…', 'e.g. College friend…'))}">
          </label>
          <div class="field">${E(L('Sinh nhật', 'Birthday'))}
            ${(() => {
              const bp = parseBirthdayParts(d.birthday);
              const curY = Number(U.today().slice(0, 4)) || 2026;
              return `<div class="ppl-bday-picker">
                <select name="bdayDay" data-chg="ppl_bday" aria-label="${E(L('Ngày', 'Day'))}">
                  <option value="">${E(L('Ngày', 'Day'))}</option>
                  ${Array.from({ length: 31 }, (_, i) => {
                    const v = U.pad(i + 1);
                    return `<option value="${v}" ${bp.d === v ? 'selected' : ''}>${i + 1}</option>`;
                  }).join('')}
                </select>
                <select name="bdayMonth" data-chg="ppl_bday" aria-label="${E(L('Tháng', 'Month'))}">
                  <option value="">${E(L('Tháng', 'Month'))}</option>
                  ${Array.from({ length: 12 }, (_, i) => {
                    const v = U.pad(i + 1);
                    return `<option value="${v}" ${bp.m === v ? 'selected' : ''}>${E(L(`Thg ${i + 1}`, `M${i + 1}`))}</option>`;
                  }).join('')}
                </select>
                <input name="bdayYear" type="number" min="1900" max="${curY}" step="1" data-chg="ppl_bday" value="${E(bp.y)}" placeholder="${E(L('Năm (tùy chọn)', 'Year (opt.)'))}" aria-label="${E(L('Năm sinh', 'Year'))}">
              </div>`;
            })()}
          </div>
        </div>

        <div class="ppl-mgrid">
          <label class="field">${E(L('Số điện thoại', 'Phone'))}
            <input name="phone" type="tel" data-chg="ppl_draft" data-k="phone" value="${E(d.phone || '')}" placeholder="09xx…">
          </label>
          <label class="field">${E(L('Mạng xã hội / Link', 'Social / Link'))}
            <div class="row" style="gap:4px">
              <input class="grow" name="social" data-chg="ppl_draft" data-k="social" value="${E(d.social || '')}" placeholder="IG / FB / Zalo…">
              ${socHref ? `<a class="btn s icon-btn" href="${E(socHref)}" target="_blank" rel="noopener noreferrer" title="${E(L('Mở link', 'Open link'))}">↗</a>` : ''}
            </div>
          </label>
        </div>

        <div class="ppl-mgrid">
          <label class="field">${E(L('Email', 'Email'))}
            <input name="email" type="email" data-chg="ppl_draft" data-k="email" value="${E(d.email || '')}" placeholder="name@email.com">
          </label>
          <label class="field">${E(L('Khu vực / Nơi ở', 'Location'))}
            <input name="location" data-chg="ppl_draft" data-k="location" value="${E(d.location || '')}" placeholder="${E(L('TP.HCM, Hà Nội…', 'City…'))}">
          </label>
        </div>

        <label class="field" style="margin-bottom:8px">${E(L('♥ Sở thích (phân cách bằng dấu phẩy)', '♥ Likes (comma-separated)'))}
          <input name="likes" data-chg="ppl_draft" data-k="likes" value="${E(d.likes || '')}" placeholder="${E(L('Matcha, chạy bộ, mèo, sách sci-fi…', 'Coffee, running, cats…'))}">
        </label>

        <label class="field" style="margin-bottom:8px">${E(L('🎁 Gợi ý quà tặng / Đã tặng', '🎁 Gift ideas / History'))}
          <input name="gifts" data-chg="ppl_draft" data-k="gifts" value="${E(d.gifts || '')}" placeholder="${E(L('Bình giữ nhiệt, nến thơm, sách…', 'Candle, mug, book…'))}">
        </label>

        <label class="field" style="margin-bottom:10px">${E(L('Ghi chú thêm', 'Notes'))}
          <textarea name="notes" rows="2" style="width:100%" data-chg="ppl_draft" data-k="notes" placeholder="${E(L('Kỷ niệm, điều cần nhớ khi gặp…', 'Memories, things to remember…'))}">${E(d.notes || '')}</textarea>
        </label>

        <div class="field" style="margin-bottom:10px">${E(L('Chọn avatar doodle', 'Choose doodle avatar'))}
          <div class="ppl-av-grid" style="--p-c:${E(col)}">
            ${DOODLE_AVATARS.map(av => `
              <button type="button" class="ppl-av-opt ${curAv === av.id ? 'on' : ''}" data-act="ppl_avatar" data-v="${E(av.id)}" title="${E(L(av.label, av.labelEn))}" aria-label="${E(L(av.label, av.labelEn))}">
                ${av.svg ? `<svg class="ppl-doodle" viewBox="0 0 40 40" aria-hidden="true">${av.svg}</svg>` : `<span>${E(initials(d.name || '?'))}</span>`}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="row sp" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <div class="gc-swatches">
            ${AVATAR_COLORS.map(hex => `<button type="button" class="gc-sw ${col === hex ? 'on' : ''}" data-act="ppl_color" data-c="${hex}" style="--sw:${hex}" aria-label="${hex}"></button>`).join('')}
          </div>
          <label class="row" style="gap:6px;cursor:pointer;font-size:12.5px">
            <input type="checkbox" name="pinned" data-chg="ppl_draft_chk" data-k="pinned" ${d.pinned ? 'checked' : ''}>
            <span>⭐ ${E(L('Ghim lên đầu', 'Pin to top'))}</span>
          </label>
        </div>

        <div class="row sp ppl-mfoot">
          <div>${isEdit ? `<button type="button" class="btn s danger" data-act="ppl_del" data-id="${E(m.id)}">${E(L('Xóa liên hệ', 'Delete'))}</button>` : ''}</div>
          <div class="row" style="gap:6px">
            <button type="button" class="btn s" data-act="ppl_modal_close">${E(L('Hủy', 'Cancel'))}</button>
            <button class="btn p s">${E(L('Lưu lại', 'Save'))}</button>
          </div>
        </div>
      </form>`;

      return `<div class="gc-backdrop" data-act="ppl_modal_bg">
        <div class="card gc-modal ppl-modal">
          ${header}
          ${infoBody}
        </div>
      </div>`;
    },

    after() {
      const sIn = document.getElementById('ppl-search');
      if (sIn) {
        sIn.oninput = () => {
          mod.search = sIn.value;
          const pos = sIn.selectionStart;
          A.render();
          const n = document.getElementById('ppl-search');
          if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) {} }
        };
      }
      if (mod.modal) {
        const form = document.querySelector('.ppl-mform');
        if (form) {
          ['name', 'relation', 'phone', 'email', 'social', 'location', 'likes', 'gifts', 'notes'].forEach(k => {
            const el = form.elements[k];
            if (el) el.oninput = () => { if (mod.modal) mod.modal.draft[k] = el.value; };
          });
          const syncBday = () => {
            if (!mod.modal) return;
            const c = composeBirthday(form.elements.bdayYear.value, form.elements.bdayMonth.value, form.elements.bdayDay.value);
            if (c !== null) mod.modal.draft.birthday = c;
          };
          ['bdayYear'].forEach(k => {
            const el = form.elements[k];
            if (el) el.oninput = syncBday;
          });
        }
      }
    },

    _openNew() {
      mod.modal = {
        mode: 'new', id: '',
        draft: {
          name: '', group: 'friend', relation: '', birthday: '', phone: '', email: '',
          social: '', location: '', likes: '', gifts: '', notes: '',
          targetDays: 30, pinned: false, color: '#2563eb', avatar: '', lastContact: U.today()
        }
      };
      A.render();
    },

    _openEdit(id) {
      const p = ensurePeople().find(x => x.id === id);
      if (!p) return;
      mod.modal = {
        mode: 'edit', id: p.id,
        draft: Object.assign({
          name: '', group: 'friend', relation: '', birthday: '', phone: '', email: '',
          social: '', location: '', likes: '', gifts: '', notes: '',
          targetDays: 30, pinned: false, color: gMeta(p.group).color, avatar: '', lastContact: ''
        }, p)
      };
      A.render();
    },

    on: {
      ppl_filter: el => { mod.filter = el.dataset.v; },
      ppl_reset_filter: () => { mod.filter = 'all'; mod.search = ''; },
      ppl_sort: el => { mod.sort = el.value; },
      ppl_new: () => { mod._openNew(); return false; },
      ppl_edit: el => { mod._openEdit(el.dataset.id); return false; },
      ppl_modal_close: () => { mod.modal = null; },
      ppl_modal_bg: (el, e) => { if (e && e.target === el) mod.modal = null; else return false; },
      ppl_draft: el => {
        if (!mod.modal) return false;
        mod.modal.draft[el.dataset.k] = el.value;
        if (el.dataset.k === 'group') return;
        return false;
      },
      ppl_draft_num: el => { if (mod.modal) mod.modal.draft[el.dataset.k] = Number(el.value) || 0; return false; },
      ppl_draft_chk: el => { if (mod.modal) mod.modal.draft[el.dataset.k] = el.checked; return false; },
      ppl_bday: el => {
        if (!mod.modal) return false;
        const form = el.closest('form');
        if (!form) return false;
        const c = composeBirthday(form.elements.bdayYear.value, form.elements.bdayMonth.value, form.elements.bdayDay.value);
        if (c !== null) mod.modal.draft.birthday = c;
        return false;
      },
      ppl_color: el => { if (mod.modal) mod.modal.draft.color = el.dataset.c; },
      ppl_avatar: el => { if (mod.modal) mod.modal.draft.avatar = el.dataset.v; },
      ppl_pin: el => {
        const p = ensurePeople().find(x => x.id === el.dataset.id);
        if (!p) return false;
        p.pinned = !p.pinned;
        A.toast(p.pinned ? L('Đã ghim lên đầu', 'Pinned to top') : L('Đã bỏ ghim', 'Unpinned'));
      },
      ppl_touch: el => {
        const p = ensurePeople().find(x => x.id === el.dataset.id);
        if (!p) return false;
        const prev = p.lastContact;
        p.lastContact = U.today();
        A.toast(L(`Đã ghi nhận liên hệ với ${p.name}`, `Checked in with ${p.name}`), {
          label: L('Hoàn tác', 'Undo'),
          run: () => { p.lastContact = prev; A.save(); A.render(); }
        });
      },
      ppl_save: d => {
        if (!mod.modal) return false;
        const dr = mod.modal.draft;
        const name = (d.name || dr.name || '').trim();
        if (!name) return false;
        const bday = composeBirthday(d.bdayYear, d.bdayMonth, d.bdayDay);
        if (bday === null) {
          A.toast(L('Vui lòng chọn đủ Ngày và Tháng sinh (hoặc để trống cả hai)', 'Please select both Day and Month (or leave both empty)'));
          return false;
        }
        if (bday && !birthdayInfo(bday)) {
          A.toast(L('Ngày sinh chưa hợp lệ', 'Invalid birthday'));
          return false;
        }
        const rec = {
          name,
          group: dr.group || d.group || 'friend',
          relation: (d.relation != null ? d.relation : dr.relation || '').trim(),
          birthday: bday,
          phone: (d.phone != null ? d.phone : dr.phone || '').trim(),
          email: (d.email != null ? d.email : dr.email || '').trim(),
          social: (d.social != null ? d.social : dr.social || '').trim(),
          location: (d.location != null ? d.location : dr.location || '').trim(),
          likes: (d.likes != null ? d.likes : dr.likes || '').trim(),
          gifts: (d.gifts != null ? d.gifts : dr.gifts || '').trim(),
          notes: (d.notes != null ? d.notes : dr.notes || '').trim(),
          targetDays: Number(d.targetDays != null ? d.targetDays : dr.targetDays) || 0,
          pinned: !!dr.pinned,
          color: dr.color || gMeta(dr.group || 'friend').color,
          avatar: dr.avatar || ''
        };
        const list = ensurePeople();
        if (mod.modal.mode === 'edit' && mod.modal.id) {
          const target = list.find(x => x.id === mod.modal.id);
          if (target) Object.assign(target, rec);
        } else {
          list.push(Object.assign({ id: 'p_' + U.uid(), lastContact: '' }, rec));
        }
        mod.modal = null;
        A.toast(L('Đã lưu liên hệ', 'Contact saved'));
      },
      ppl_del: el => {
        const list = ensurePeople();
        const idx = list.findIndex(x => x.id === el.dataset.id);
        if (idx < 0) return false;
        const removed = list.splice(idx, 1)[0];
        mod.modal = null;
        A.toast(L(`Đã xóa ${removed.name}`, `Deleted ${removed.name}`), {
          label: L('Hoàn tác', 'Undo'),
          run: () => { list.splice(idx, 0, removed); A.save(); A.render(); }
        });
      }
    }
  };
})(window.A);
