(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, D = A.ES;
  const DECK = []; D.units.forEach((u, ui) => u.vocab.forEach((v, i) => DECK.push({ id: u.id + ':' + i, ui, es: v[0], vi: v[1], ex: v[2], exvi: v[3] })));
  const byId = Object.fromEntries(DECK.map(c => [c.id, c]));
  const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const unitDone = u => S().es.done[u.id];
  const learned = () => DECK.filter(c => S().es.cards[c.id]).length;
  const mastered = () => DECK.filter(c => (S().es.cards[c.id] || {}).iv >= 21).length;
  const dueNow = () => U.dueIds(S().es.cards, DECK.map(c => c.id), Math.max(0, S().es.daily - newToday()));
  const newToday = () => DECK.filter(c => { const x = S().es.cards[c.id]; return x && x.first === U.today(); }).length;
  const level = () => { const x = S().es.xp; return x < 100 ? 'Mới bắt đầu' : x < 400 ? 'A1 (sơ cấp)' : x < 1000 ? 'A1+ vững' : 'Tiến tới A2'; };
  A.es = { dueCount: () => dueNow().length, learned, total: DECK.length };
  const spk = t => `<button class="btn s" data-act="say" data-t="${E(t)}" title="Nghe phát âm">🔊</button>`;

  function mcq(card, dir) { // dir 'ev' es→vi, 've' vi→es
    const others = U.shuffle(DECK.filter(c => c.id !== card.id)).slice(0, 3);
    const opts = U.shuffle([card, ...others]);
    return { prompt: dir === 'ev' ? card.es : card.vi, say: dir === 'ev' ? card.es : null, opts: opts.map(o => dir === 'ev' ? o.vi : o.es), ans: opts.indexOf(card) };
  }
  function buildQuiz(kind, pool) {
    let qs = [];
    if (kind === 'ev' || kind === 've') qs = U.shuffle(pool).slice(0, 10).map(c => mcq(c, kind));
    else if (kind === 'sent') qs = U.shuffle(D.sentences).slice(0, 8).map(s => { const o = U.shuffle(s.slice(1)); return { prompt: s[0], opts: o, ans: o.indexOf(s[1]), say: null, es: true }; });
    else if (kind === 'conj') qs = Array.from({ length: 8 }, () => { const v = D.verbs[Math.floor(Math.random() * D.verbs.length)], p = Math.floor(Math.random() * 5); return { prompt: `${v[0]} (${v[1]}) — ${D.pronouns[p]}`, type: v[2][p], ans: v[2][p] }; });
    return { kind, qs, i: 0, score: 0, picked: null, done: false };
  }
  const mod = A.mods.spanish = {
    id: 'spanish', group: 'learn', order: 40, icon: '🇪🇸', label: 'Tiếng Tây Ban Nha', short: 'Español', keys: 'spanish tây ban nha español',
    subtitle: 'Học từ con số 0 · Giáo trình A1 · Flashcard SRS · Luyện tập', view: 'today', unit: null, sess: null, quiz: null,
    render() {
      const es = S().es, tabs = [['today', 'Hôm nay'], ['path', 'Lộ trình'], ['cards', 'Flashcard'], ['practice', 'Luyện tập'], ['ref', 'Tra cứu']];
      const tb = `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.view === t[0] ? 'on' : ''}" data-act="view" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>`;
      return tb + (mod['v_' + mod.view] || mod.v_today)();
    },
    v_today() {
      const es = S().es, due = dueNow().length, doneU = D.units.filter(unitDone).length, nextU = D.units.find(u => !unitDone(u));
      const week = Array.from({ length: 7 }, (_, i) => { const d = U.addDays(U.today(), i - 6); return `<div style="text-align:center"><div style="height:${8 + Math.min(40, (es.history[d] || 0) * 2)}px;width:18px;background:${es.history[d] ? 'var(--acc)' : 'var(--line)'};border-radius:4px;margin:0 auto"></div><div class="sub">${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][U.dow(d)]}</div></div>`; }).join('');
      return `<div class="grid g3"><div class="card"><div class="sub">Chuỗi ngày học</div><div class="big num">${U.streakNow('es')} 🔥</div></div><div class="card"><div class="sub">Từ đã học / tổng</div><div class="big num">${learned()}<span class="mute" style="font-size:14px"> / ${DECK.length}</span></div></div><div class="card"><div class="sub">Trình độ ước tính</div><div class="big" style="font-size:18px">${level()}</div><div class="sub">${es.xp} XP</div></div></div>
      <div class="card"><h2>Việc hôm nay</h2><div class="row sp" style="margin-bottom:8px"><span>1. Ôn flashcard đến hạn: <b>${due}</b> thẻ</span><button class="btn p" data-act="startcards">Bắt đầu</button></div>
      <div class="row sp" style="margin-bottom:8px"><span>2. Bài mới: <b>${nextU ? E(nextU.title) : 'Đã hoàn thành giáo trình!'}</b></span>${nextU ? `<button class="btn" data-act="openunit" data-id="${nextU.id}">Mở bài</button>` : ''}</div>
      <div class="row sp"><span>3. Luyện nhanh 10 câu</span><button class="btn" data-act="quickq" data-k="ev">Làm ngay</button></div></div>
      <div class="card"><h2>7 ngày qua</h2><div class="row" style="justify-content:space-around;align-items:flex-end">${week}</div></div>
      <div class="card"><div class="row sp"><span>Giáo trình: ${doneU}/${D.units.length} bài</span><span class="sub">Mục tiêu mới/ngày: <input type="number" min="0" max="50" value="${es.daily}" data-chg="daily" style="width:60px"></span></div><div class="bar" style="margin-top:6px"><i style="width:${doneU / D.units.length * 100}%"></i></div></div>`;
    },
    v_path() {
      if (mod.unit) {
        const u = D.units.find(x => x.id === mod.unit);
        return `<button class="btn s" data-act="back">‹ Lộ trình</button><div class="card" style="margin-top:10px"><h2>${u.icon} ${E(u.title)}</h2>${u.notes.map(n => `<p style="margin:6px 0">• ${E(n)}</p>`).join('')}</div>
        <div class="card"><div class="row sp"><h2>Từ vựng (${u.vocab.length})</h2><button class="btn s" data-act="addunit" data-id="${u.id}">+ Đưa cả bài vào flashcard</button></div><table>${u.vocab.map(v => `<tr><td><b>${E(v[0])}</b> ${spk(v[0])}</td><td>${E(v[1])}${v[2] ? `<div class="sub">${E(v[2])} — ${E(v[3])}</div>` : ''}</td></tr>`).join('')}</table></div>
        <div class="row"><button class="btn p" data-act="unitquiz" data-id="${u.id}">Kiểm tra bài này</button><button class="btn ${unitDone(u) ? 'on' : ''}" data-act="unitdone" data-id="${u.id}">${unitDone(u) ? '✓ Đã hoàn thành' : 'Đánh dấu hoàn thành'}</button></div>`;
      }
      return D.units.map((u, i) => { const n = u.vocab.filter((_, j) => S().es.cards[u.id + ':' + j]).length; return `<div class="card row sp" style="cursor:pointer" data-act="openunit" data-id="${u.id}"><div><b>${u.icon} Bài ${i}: ${E(u.title)}</b><div class="sub">${u.vocab.length} từ · đã học ${n}</div></div><span>${unitDone(u) ? '✅' : '›'}</span></div>`; }).join('');
    },
    v_cards() {
      const ss = mod.sess;
      if (!ss) { const q = dueNow(); return `<div class="card"><h2>Flashcard (lặp lại ngắt quãng)</h2><p>Đến hạn / mới hôm nay: <b>${q.length}</b> thẻ.</p><div class="row"><button class="btn p" data-act="startcards" ${q.length ? '' : 'disabled'}>Bắt đầu ôn</button><button class="btn" data-act="addall">+ Thêm 10 từ mới nữa</button></div></div>`; }
      if (ss.i >= ss.q.length) return `<div class="card" style="text-align:center"><div class="big">Xong! 🎉</div><p>Đã ôn ${ss.q.length} thẻ.</p><button class="btn p" data-act="endsess">Đóng</button></div>`;
      const c = byId[ss.q[ss.i]], rev = ss.flip;
      return `<div class="sub" style="margin-bottom:6px">${ss.i + 1}/${ss.q.length}</div><div class="bar" style="margin-bottom:10px"><i style="width:${ss.i / ss.q.length * 100}%"></i></div>
      <div class="card fc" data-act="flip"><div><b>${E(rev ? c.vi : c.es)}</b></div>${rev && c.ex ? `<div class="sub">${E(c.ex)} — ${E(c.exvi)}</div>` : ''}${!rev ? `<div class="sub">Chạm để lật</div>` : ''}</div>
      <div class="row" style="justify-content:center;margin-bottom:10px">${spk(c.es)}</div>
      ${rev ? `<div class="row" style="justify-content:center"><button class="btn" data-act="rate" data-q="0">Quên</button><button class="btn" data-act="rate" data-q="3">Khó</button><button class="btn p" data-act="rate" data-q="4">Tốt</button><button class="btn" data-act="rate" data-q="5">Dễ</button></div>` : ''}`;
    },
    v_practice() {
      const q = mod.quiz;
      if (!q) return `<div class="grid g2">${[['ev', 'Từ TBN → nghĩa Việt', 'Nhận biết từ'], ['ve', 'Nghĩa Việt → từ TBN', 'Nhớ chủ động'], ['sent', 'Dịch câu', 'Ngữ pháp trong câu'], ['conj', 'Chia động từ', 'Gõ đáp án']].map(x => `<div class="card" style="cursor:pointer" data-act="quickq" data-k="${x[0]}"><b>${x[1]}</b><div class="sub">${x[2]}</div></div>`).join('')}</div>`;
      if (q.done) return `<div class="card" style="text-align:center"><div class="big">${q.score}/${q.qs.length}</div><p>${q.score / q.qs.length >= .8 ? 'Rất tốt!' : 'Cần ôn thêm nhé.'}</p><button class="btn p" data-act="qend">Đóng</button></div>`;
      const cur = q.qs[q.i], pick = q.picked;
      let body;
      if (cur.type) body = `<form data-form="conjans" class="row"><input name="a" autocomplete="off" autofocus placeholder="Gõ dạng chia…" ${pick !== null ? 'disabled' : ''}><button class="btn p" ${pick !== null ? 'disabled' : ''}>Kiểm tra</button></form>${pick !== null ? `<p class="${pick ? 'ok' : 'bad'}">${pick ? 'Đúng!' : 'Đáp án: <b>' + E(cur.ans) + '</b>'}</p>` : ''}`;
      else body = cur.opts.map((o, i) => `<button class="btn opt ${pick !== null ? (i === cur.ans ? 'right' : i === pick ? 'wrong' : '') : ''}" data-act="ans" data-i="${i}">${E(o)}</button>`).join('');
      return `<div class="sub">${q.i + 1}/${q.qs.length} · điểm ${q.score}</div><div class="card"><div style="font-size:18px;margin-bottom:10px"><b>${E(cur.prompt)}</b> ${cur.say ? spk(cur.say) : ''}</div>${body}${pick !== null ? `<button class="btn p" style="margin-top:8px" data-act="qnext">Tiếp</button>` : ''}</div>`;
    },
    v_ref() {
      return `<div class="card"><h2>Chia động từ hiện tại (chính)</h2><table><tr><th>Động từ</th>${D.pronouns.map(p => `<th>${p}</th>`).join('')}</tr>${D.verbs.map(v => `<tr><td><b>${v[0]}</b><div class="sub">${v[1]}</div></td>${v[2].map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>
      <div class="card"><h2>Câu giao tiếp du lịch</h2><table>${D.phrases.map(p => `<tr><td>${E(p[0])} ${spk(p[0])}</td><td class="mute">${E(p[1])}</td></tr>`).join('')}</table></div>
      <div class="card"><h2>Mẹo học</h2><p>• 15–20 phút mỗi ngày hiệu quả hơn 2 giờ cuối tuần.<br>• Luôn bấm 🔊 và nhại lại to tiếng.<br>• Học cả cụm ("tengo hambre") thay vì từ rời.<br>• Xem video/podcast dễ hiểu (Dreaming Spanish, Easy Spanish) mỗi ngày 10 phút.</p></div>`;
    },
    on: {
      view: el => { mod.view = el.dataset.v; mod.unit = null; },
      say: el => { U.speak(el.dataset.t, 'es-ES'); return false; },
      daily: el => { S().es.daily = Math.max(0, Number(el.value) || 0); },
      openunit: el => { mod.view = 'path'; mod.unit = el.dataset.id; }, back: () => { mod.unit = null; },
      addunit: el => { const u = D.units.find(x => x.id === el.dataset.id); u.vocab.forEach((_, i) => { const id = u.id + ':' + i; if (!S().es.cards[id]) S().es.cards[id] = { ef: 2.5, n: 0, iv: 0, due: U.today(), seen: 0, first: U.today() }; }); A.toast('Đã thêm ' + u.vocab.length + ' thẻ'); },
      addall: () => { const ids = DECK.filter(c => !S().es.cards[c.id]).slice(0, 10); ids.forEach(c => S().es.cards[c.id] = { ef: 2.5, n: 0, iv: 0, due: U.today(), seen: 0, first: U.today() }); A.toast('Thêm ' + ids.length + ' thẻ mới'); },
      unitdone: el => { const d = S().es.done; d[el.dataset.id] = !d[el.dataset.id]; if (d[el.dataset.id]) U.bump('es', 20); },
      startcards: () => { const q = dueNow(); if (!q.length) { A.toast('Hết thẻ đến hạn hôm nay'); return false; } mod.view = 'cards'; mod.sess = { q: U.shuffle(q), i: 0, flip: false }; },
      flip: () => { mod.sess.flip = true; },
      rate: el => { const ss = mod.sess, id = ss.q[ss.i], q = Number(el.dataset.q); const was = S().es.cards[id]; const c = U.srsReview(S().es.cards, id, q); if (!was || !was.first) c.first = (was && was.first) || U.today(); U.bump('es', q >= 3 ? 2 : 1); if (q < 3) ss.q.push(id); ss.i++; ss.flip = false; },
      endsess: () => { mod.sess = null; },
      quickq: el => { mod.view = 'practice'; const learnedPool = DECK.filter(c => S().es.cards[c.id]); mod.quiz = buildQuiz(el.dataset.k, learnedPool.length >= 6 ? learnedPool : DECK); },
      unitquiz: el => { const u = D.units.find(x => x.id === el.dataset.id); mod.view = 'practice'; mod.quiz = buildQuiz('ev', DECK.filter(c => c.id.startsWith(u.id + ':'))); },
      ans: el => { const q = mod.quiz; if (q.picked !== null) return false; q.picked = Number(el.dataset.i); if (q.picked === q.qs[q.i].ans) { q.score++; U.bump('es', 2); } },
      conjans: d => { const q = mod.quiz; if (q.picked !== null) return false; const ok = strip(d.a) === strip(q.qs[q.i].ans); q.picked = ok ? 1 : 0; if (ok) { q.score++; U.bump('es', 2); } },
      qnext: () => { const q = mod.quiz; q.i++; q.picked = null; if (q.i >= q.qs.length) q.done = true; },
      qend: () => { mod.quiz = null; }
    }
  };
})(window.A);
