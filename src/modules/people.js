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
    { id: 'fox', label: 'Cáo', labelEn: 'Fox', svg: `<rect width="40" height="40" fill="#fde68a"/><path d="M9 19L11 7l9 8 9-8 2 12c0 7.5-5 13-11 13S9 26.5 9 19z" fill="#ea580c"/><path d="M11 7l4 6-3 3zM29 7l-4 6 3 3z" fill="#7c2d12"/><path d="M9.5 21c4-2 8.5 1 10.5 3 2-2 6.5-5 10.5-3-1.2 6.2-5.4 11-10.5 11s-9.3-4.8-10.5-11z" fill="#fff7ed"/><circle cx="15.5" cy="19.5" r="1.7" fill="#1e293b"/><circle cx="24.5" cy="19.5" r="1.7" fill="#1e293b"/><path d="M17.5 24.5h5l-2.5 2.6z" fill="#1e293b"/>` },
    { id: 'panda', label: 'Gấu trúc', labelEn: 'Panda', svg: `<rect width="40" height="40" fill="#bbf7d0"/><circle cx="11" cy="12" r="5" fill="#1e293b"/><circle cx="29" cy="12" r="5" fill="#1e293b"/><circle cx="20" cy="22" r="12" fill="#f8fafc"/><ellipse cx="14.5" cy="20" rx="3.4" ry="4" transform="rotate(-15 14.5 20)" fill="#1e293b"/><ellipse cx="25.5" cy="20" rx="3.4" ry="4" transform="rotate(15 25.5 20)" fill="#1e293b"/><circle cx="15" cy="19.4" r="1.3" fill="#fff"/><circle cx="25" cy="19.4" r="1.3" fill="#fff"/><ellipse cx="20" cy="24.5" rx="2.3" ry="1.6" fill="#1e293b"/><path d="M17.5 27.6c1.5 1.4 3.5 1.4 5 0" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>` },
    { id: 'cat', label: 'Mèo', labelEn: 'Cat', svg: `<rect width="40" height="40" fill="#e9d5ff"/><path d="M9 21V9l7 5h8l7-5v12c0 6.5-5 11-11 11S9 27.5 9 21z" fill="#475569"/><path d="M11 12l4.2 3.2-4.2 2.2zM29 12l-4.2 3.2 4.2 2.2z" fill="#fda4af"/><circle cx="15.5" cy="21" r="1.8" fill="#fef08a"/><circle cx="24.5" cy="21" r="1.8" fill="#fef08a"/><circle cx="15.5" cy="21" r=".8" fill="#0f172a"/><circle cx="24.5" cy="21" r=".8" fill="#0f172a"/><path d="M18.2 24.5h3.6L20 26.5z" fill="#fda4af"/><path d="M7 22.5h4.5M28.5 22.5H33M7.5 25.5l4-1M32.5 25.5l-4-1" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round"/>` },
    { id: 'shiba', label: 'Cún Shiba', labelEn: 'Shiba', svg: `<rect width="40" height="40" fill="#fed7aa"/><path d="M9 21L10.5 8l7 5.5h5L29.5 8 31 21c0 7-4.8 11.5-11 11.5S9 28 9 21z" fill="#d97706"/><path d="M11.5 11l3.6 3.1-3.2 2.2zM28.5 11l-3.6 3.1 3.2 2.2z" fill="#fef3c7"/><ellipse cx="20" cy="25.2" rx="9" ry="6.8" fill="#fffbeb"/><circle cx="15.2" cy="19.5" r="1.5" fill="#1e293b"/><circle cx="24.8" cy="19.5" r="1.5" fill="#1e293b"/><ellipse cx="14.5" cy="16.5" rx="1.6" ry="1" fill="#fffbeb"/><ellipse cx="25.5" cy="16.5" rx="1.6" ry="1" fill="#fffbeb"/><ellipse cx="20" cy="23.5" rx="2.2" ry="1.6" fill="#1e293b"/><path d="M17.5 26.6c1.5 1.5 3.5 1.5 5 0" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/>` },
    { id: 'koala', label: 'Koala', labelEn: 'Koala', svg: `<rect width="40" height="40" fill="#bae6fd"/><circle cx="9.5" cy="17.5" r="6.5" fill="#94a3b8"/><circle cx="30.5" cy="17.5" r="6.5" fill="#94a3b8"/><circle cx="9.5" cy="17.5" r="3.8" fill="#e2e8f0"/><circle cx="30.5" cy="17.5" r="3.8" fill="#e2e8f0"/><ellipse cx="20" cy="22" rx="11.5" ry="10.8" fill="#94a3b8"/><circle cx="15" cy="20" r="1.7" fill="#0f172a"/><circle cx="25" cy="20" r="1.7" fill="#0f172a"/><ellipse cx="20" cy="24.2" rx="3.4" ry="4.5" fill="#334155"/><ellipse cx="19" cy="22.8" rx="1" ry="1.4" fill="#64748b"/>` },
    { id: 'penguin', label: 'Chim cánh cụt', labelEn: 'Penguin', svg: `<rect width="40" height="40" fill="#cffafe"/><ellipse cx="20" cy="23" rx="12" ry="13.5" fill="#1e293b"/><ellipse cx="15.8" cy="20" rx="5.2" ry="6.2" fill="#f8fafc"/><ellipse cx="24.2" cy="20" rx="5.2" ry="6.2" fill="#f8fafc"/><ellipse cx="20" cy="27.5" rx="8.5" ry="7.5" fill="#f8fafc"/><circle cx="15.2" cy="18.5" r="1.7" fill="#0f172a"/><circle cx="24.8" cy="18.5" r="1.7" fill="#0f172a"/><path d="M16.2 21.8h7.6L20 26.8z" fill="#f59e0b"/>` },
    { id: 'capybara', label: 'Capybara', labelEn: 'Capybara', svg: `<rect width="40" height="40" fill="#dcfce7"/><ellipse cx="12.5" cy="13.5" rx="2.8" ry="3.2" fill="#78350f"/><ellipse cx="27.5" cy="13.5" rx="2.8" ry="3.2" fill="#78350f"/><rect x="8.5" y="12.5" width="23" height="20" rx="10" fill="#b45309"/><rect x="12.5" y="21.5" width="15" height="9.5" rx="4.5" fill="#92400e"/><path d="M13.5 18.2h4M22.5 18.2h4" stroke="#1c1917" stroke-width="1.9" stroke-linecap="round"/><circle cx="16.8" cy="24.5" r="1.1" fill="#1c1917"/><circle cx="23.2" cy="24.5" r="1.1" fill="#1c1917"/><path d="M20 26v2.2" stroke="#1c1917" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="9.5" r="3.2" fill="#fb923c"/><path d="M20 6.3l1.5-2" stroke="#15803d" stroke-width="1.5" stroke-linecap="round"/>` },
    { id: 'bunny', label: 'Thỏ', labelEn: 'Bunny', svg: `<rect width="40" height="40" fill="#fce7f3"/><ellipse cx="14.5" cy="12.5" rx="3.8" ry="8.5" fill="#fff"/><ellipse cx="25.5" cy="12.5" rx="3.8" ry="8.5" fill="#fff"/><ellipse cx="14.5" cy="12.5" rx="1.9" ry="5.8" fill="#fbcfe8"/><ellipse cx="25.5" cy="12.5" rx="1.9" ry="5.8" fill="#fbcfe8"/><ellipse cx="20" cy="24.5" rx="11.5" ry="9.8" fill="#fff"/><circle cx="15.5" cy="23" r="1.6" fill="#1e293b"/><circle cx="24.5" cy="23" r="1.6" fill="#1e293b"/><circle cx="12.2" cy="26" r="2.2" fill="#fbcfe8"/><circle cx="27.8" cy="26" r="2.2" fill="#fbcfe8"/><path d="M18.4 25.8h3.2L20 27.6z" fill="#f472b6"/>` },
    { id: 'frog', label: 'Ếch', labelEn: 'Frog', svg: `<rect width="40" height="40" fill="#fef9c3"/><circle cx="12.5" cy="14" r="5.5" fill="#22c55e"/><circle cx="27.5" cy="14" r="5.5" fill="#22c55e"/><circle cx="12.5" cy="14" r="3.2" fill="#fff"/><circle cx="27.5" cy="14" r="3.2" fill="#fff"/><circle cx="12.5" cy="14" r="1.6" fill="#0f172a"/><circle cx="27.5" cy="14" r="1.6" fill="#0f172a"/><ellipse cx="20" cy="23.5" rx="13" ry="9.5" fill="#22c55e"/><ellipse cx="20" cy="26.5" rx="9" ry="4.5" fill="#86efac"/><circle cx="11.5" cy="23" r="2" fill="#fda4af" opacity=".75"/><circle cx="28.5" cy="23" r="2" fill="#fda4af" opacity=".75"/><path d="M14 23.2c2.8 3.2 9.2 3.2 12 0" fill="none" stroke="#14532d" stroke-width="1.8" stroke-linecap="round"/>` },
    { id: 'duck', label: 'Vịt', labelEn: 'Duck', svg: `<rect width="40" height="40" fill="#dbeafe"/><ellipse cx="20" cy="22.5" rx="12" ry="11.5" fill="#facc15"/><path d="M17.5 11.2c.5-2.6 2.5-3.4 4.5-2.2-1 1-1 2.2-.8 2.8z" fill="#eab308"/><circle cx="14.8" cy="20" r="1.7" fill="#0f172a"/><circle cx="25.2" cy="20" r="1.7" fill="#0f172a"/><ellipse cx="20" cy="25.2" rx="6.2" ry="3.2" fill="#f97316"/><path d="M15.2 25.2c2.5 1.3 7.1 1.3 9.6 0" fill="none" stroke="#c2410c" stroke-width="1.2" stroke-linecap="round"/>` },
    { id: 'axolotl', label: 'Axolotl', labelEn: 'Axolotl', svg: `<rect width="40" height="40" fill="#e0e7ff"/><path d="M4.5 15l7 4M3.5 21l8 .5M6 27l6-3M35.5 15l-7 4M36.5 21l-8 .5M34 27l-6-3" stroke="#ec4899" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="20" cy="21.5" rx="10.8" ry="9.5" fill="#fbcfe8"/><circle cx="15" cy="20.5" r="1.7" fill="#1e293b"/><circle cx="25" cy="20.5" r="1.7" fill="#1e293b"/><path d="M17 24.5c1.6 1.8 4.4 1.8 6 0" fill="none" stroke="#9d174d" stroke-width="1.6" stroke-linecap="round"/><circle cx="12.2" cy="23.5" r="1.8" fill="#f472b6" opacity=".6"/><circle cx="27.8" cy="23.5" r="1.8" fill="#f472b6" opacity=".6"/>` },
    { id: 'otter', label: 'Rái cá', labelEn: 'Otter', svg: `<rect width="40" height="40" fill="#ccfbf1"/><circle cx="10.5" cy="14.5" r="3.4" fill="#78350f"/><circle cx="29.5" cy="14.5" r="3.4" fill="#78350f"/><ellipse cx="20" cy="22" rx="12" ry="10.5" fill="#92400e"/><ellipse cx="20" cy="24.2" rx="9" ry="7.2" fill="#fef3c7"/><circle cx="15.2" cy="19.5" r="1.6" fill="#1c1917"/><circle cx="24.8" cy="19.5" r="1.6" fill="#1c1917"/><ellipse cx="20" cy="23" rx="2.6" ry="1.8" fill="#1c1917"/><path d="M17 26.2c1.4 1.2 4.6 1.2 6 0M9.5 23.5l4.2.5M30.5 23.5l-4.2.5" fill="none" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/>` }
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

        <div class="field" style="margin-bottom:10px">${E(L('Chọn avatar động vật', 'Choose animal avatar'))}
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
