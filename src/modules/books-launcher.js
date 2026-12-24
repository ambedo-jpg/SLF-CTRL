// Lightweight Library launcher for the main app (index.html).
// Keeps the full 128KB books.js / PDF reader strictly inside standalone library.html.
(function (A) {
  const E = A.util.esc;
  const L = (vi, en) => (A.lang && A.lang() === 'en') ? en : vi;

  A.mods.books = {
    id: 'books', order: 58, group: 'learn', icon: '📚',
    titleKey: 'tab_books', shortKey: 'tab_books_s', subKey: 'sub_books',
    render() {
      const b = (A.state && A.state.books) || {};
      const items = Array.isArray(b.items) ? b.items : [];
      const bCnt = items.length;
      const mCnt = Array.isArray(b.movies) ? b.movies.length : 0;
      const uCnt = Array.isArray(b.music) ? b.music.length : 0;
      const readingCnt = items.filter(x => x.status === 'reading').length;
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
  };
})(window.A);
