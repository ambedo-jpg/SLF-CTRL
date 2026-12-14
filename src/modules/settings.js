(function (A) {
  const U = A.util, S = () => A.state, E = U.esc;
  A.mods.settings = {
    id: 'settings', group: 'sys', order: 90, icon: '⚙️', label: 'Cài đặt & Dữ liệu', short: 'Cài đặt', keys: 'backup export import',
    subtitle: 'Dữ liệu lưu cục bộ trên thiết bị này · không cần PIN',
    render() {
      const s = S();
      return `<div class="card"><h2>Hồ sơ</h2><div class="row"><label>Tên <input value="${E(s.owner)}" data-chg="owner"></label><label>Giao diện <select data-chg="theme">${['auto', 'light', 'dark'].map(t => `<option ${s.theme === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div></div>
      <div class="card"><h2>Sao lưu</h2><p class="sub">Dữ liệu chỉ nằm trong trình duyệt. Hãy xuất file sao lưu định kỳ (nhất là trước khi xóa lịch sử trình trình duyệt).</p>
      <div class="row"><button class="btn p" data-act="export">Xuất JSON</button><label class="btn">Nhập JSON <input type="file" accept=".json" data-chg="import" style="display:none"></label></div></div>
      <div class="card"><h2>Dữ liệu cũ (Ambedo v2)</h2><p class="sub">Nếu bản cũ chưa đặt PIN, dữ liệu tự động được nạp lần đầu. Nếu đã đặt PIN, hãy mở bản cũ trên trang đang chạy, mở khóa, xuất JSON rồi nhập vào đây.</p></div>
      <div class="card"><h2>Vùng nguy hiểm</h2><button class="btn" style="color:var(--bad)" data-act="reset">Xóa toàn bộ dữ liệu</button></div>`;
    },
    on: {
      owner: el => { S().owner = el.value; return 'save'; },
      theme: el => { S().theme = el.value; },
      export: () => { const b = new Blob([JSON.stringify(S(), null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ambedo-backup-' + U.today() + '.json'; a.click(); return false; },
      import: el => { const f = el.files[0]; if (!f) return false; f.text().then(t => { try { A.importJSON(t); A.toast('Đã nhập dữ liệu'); A.render(); } catch (e) { A.toast('File không hợp lệ'); } }); return false; },
      reset: () => { if (!confirm('Xóa TOÀN BỘ dữ liệu? Không thể hoàn tác.')) return false; A.reset(); A.state.tab = 'settings'; }
    }
  };
})(window.A);
