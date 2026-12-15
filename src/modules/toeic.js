(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, T = A.TOEIC, TR = A.t;
  const DECK = []; T.topics.forEach(t => t.words.forEach((w, i) => DECK.push({ id: t.id + ':' + i, topic: t.id, w: w[0], vi: w[1], ex: w[2] })));
  const byId = Object.fromEntries(DECK.map(c => [c.id, c]));
  const st = () => S().toeic;
  const newToday = () => DECK.filter(c => (st().cards[c.id] || {}).first === U.today()).length;
  const dueNow = () => U.dueIds(st().cards, DECK.map(c => c.id), Math.max(0, st().daily - newToday()));
  const daysLeft = () => st().examDate ? Math.ceil((new Date(st().examDate + 'T00:00:00') - new Date(U.today() + 'T00:00:00')) / 864e5) : null;
  const lastScore = () => { const s = st().scores; return s.length ? s[s.length - 1] : null; };
  const spk = t => `<button class="btn s" data-act="say" data-t="${E(t)}">🔊</button>`;
  A.toeicInfo = { due: () => dueNow().length, daysLeft };

  function chart(scores, target) {
    if (!scores.length) return `<span class="mute sub">—</span>`;
    const W = 300, H = 90, max = 990, pts = scores.map((s, i) => `${scores.length === 1 ? W / 2 : i / (scores.length - 1) * W},${H - (s.l + s.r) / max * H}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:90px"><line x1="0" x2="${W}" y1="${H - target / max * H}" y2="${H - target / max * H}" stroke="var(--ok)" stroke-dasharray="4"/><polyline fill="none" stroke="var(--acc)" stroke-width="2.5" points="${pts}"/></svg>`;
  }

  const mod = A.mods.toeic = {
    id: 'toeic', group: 'learn', order: 41, icon: '📘', label: 'Ôn thi TOEIC', short: 'TOEIC',
    subKey: 'sub_toeic', keys: 'toeic english tiếng anh',
    view: 'today', sess: null, quiz: null, topic: 'all',
    render() {
      const tabs = [['today', TR('toeic_today')], ['vocab', TR('toeic_vocab')], ['p5', TR('toeic_p5')], ['errors', `${TR('toeic_errors')} (${st().errors.length})`], ['scores', TR('toeic_scores')], ['tips', TR('toeic_tips')]];
      return `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.view === t[0] ? 'on' : ''}" data-act="view" data-v="${t[0]}">${E(t[1])}</button>`).join('')}</div>` + mod['v_' + mod.view]();
    },
    v_today() {
      const t = st(), dl = daysLeft(), ls = lastScore(), cur = ls ? ls.l + ls.r : 0;
      return `<div class="grid g3">
        <div class="card"><div class="sub">${E(TR('toeic_days_card'))}</div><div class="big num">${dl === null ? '—' : dl > 0 ? dl : dl === 0 ? TR('today') : '—'}</div></div>
        <div class="card"><div class="sub">${E(TR('toeic_score_card'))}</div><div class="big num">${t.target}<span class="mute" style="font-size:14px"> / ${cur || '—'}</span></div></div>
        <div class="card"><div class="sub">${E(TR('es_streak'))}</div><div class="big num">${U.streakNow('toeic')} 🔥</div></div>
      </div>
      <div class="card"><h2>${E(TR('es_todo'))}</h2>
        <div class="row sp" style="margin-bottom:8px"><span>1. ${E(TR('toeic_vocab'))}: <b>${dueNow().length}</b></span><button class="btn p" data-act="startcards">${E(TR('es_start'))}</button></div>
        <div class="row sp" style="margin-bottom:8px"><span>2. Part 5 (10)</span><button class="btn" data-act="startp5">${E(TR('es_do_now'))}</button></div>
        <div class="row sp"><span>3. ${E(TR('toeic_errors'))} (${t.errors.length})</span><button class="btn" data-act="view" data-v="errors">›</button></div>
      </div>
      <div class="card"><h2>${E(TR('toeic_setup'))}</h2>
        <div class="form-row">
          <label class="field">${E(TR('toeic_target_lbl'))}<input type="number" step="5" min="10" max="990" value="${t.target}" data-chg="target" style="width:100px"></label>
          <label class="field">${E(TR('toeic_exam_lbl'))}<input type="date" value="${t.examDate}" data-chg="exam"></label>
          <label class="field">${E(TR('toeic_daily_lbl'))}<input type="number" min="0" max="50" value="${t.daily}" data-chg="daily" style="width:84px"></label>
        </div>
      </div>`;
    },
    v_vocab() {
      const ss = mod.sess;
      if (ss) {
        if (ss.i >= ss.q.length) return `<div class="card" style="text-align:center"><div class="big">${E(TR('done'))}! 🎉</div><button class="btn p" data-act="endsess">${E(TR('close'))}</button></div>`;
        const c = byId[ss.q[ss.i]];
        return `<div class="sub">${ss.i + 1}/${ss.q.length}</div><div class="bar" style="margin:6px 0 10px"><i style="width:${ss.i / ss.q.length * 100}%"></i></div>
        <div class="card fc" data-act="flip"><b>${E(ss.flip ? c.vi : c.w)}</b>${ss.flip ? `<div class="sub">${E(c.ex)}</div>` : `<div class="sub">${E(TR('es_flip'))}</div>`}</div>
        <div class="row" style="justify-content:center;margin-bottom:10px">${spk(c.w)}</div>
        ${ss.flip ? `<div class="row" style="justify-content:center"><button class="btn" data-act="rate" data-q="0">${E(TR('es_forgot'))}</button><button class="btn" data-act="rate" data-q="3">${E(TR('es_hard'))}</button><button class="btn p" data-act="rate" data-q="4">${E(TR('es_good'))}</button><button class="btn" data-act="rate" data-q="5">${E(TR('es_easy'))}</button></div>` : ''}`;
      }
      return `<div class="card row sp"><span>${E(TR('home_due_cards', dueNow().length))}</span><button class="btn p" data-act="startcards">Flashcard</button></div>` +
        T.topics.map(tp => `<div class="card"><div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">${E(tp.title)}</h2><button class="btn s" data-act="addtopic" data-id="${tp.id}">+ Flashcard</button></div><div class="tbl-wrap"><table>${tp.words.map((w, i) => `<tr><td><b>${E(w[0])}</b> ${spk(w[0])}</td><td>${E(w[1])}<div class="sub">${E(w[2])}</div></td><td>${(st().cards[tp.id + ':' + i]) ? '✓' : ''}</td></tr>`).join('')}</table></div></div>`).join('');
    },
    v_p5() {
      const q = mod.quiz;
      if (!q) return `<div class="card"><h2>Part 5</h2><p>${Object.keys(st().qdone).length}/${T.part5.length}</p><button class="btn p" data-act="startp5">${E(TR('es_start'))}</button></div>`;
      if (q.done) return `<div class="card" style="text-align:center"><div class="big">${q.score}/${q.qs.length}</div><button class="btn p" data-act="qend">${E(TR('close'))}</button></div>`;
      const idx = q.qs[q.i], it = T.part5[idx], p = q.picked;
      return `<div class="sub" style="margin-bottom:6px">${q.i + 1}/${q.qs.length} · ${q.score}</div><div class="card"><p style="font-size:16px"><b>${E(it[0])}</b></p>${it[1].map((o, i) => `<button class="btn opt ${p !== null ? (i === it[2] ? 'right' : i === p ? 'wrong' : '') : ''}" data-act="ans" data-i="${i}">${'ABCD'[i]}. ${E(o)}</button>`).join('')}${p !== null ? `<p class="sub">💡 ${E(it[3])}</p><button class="btn p" data-act="qnext">${E(TR('next'))}</button>` : ''}</div>`;
    },
    v_errors() {
      const e = st().errors;
      return `<div class="card"><div class="row sp" style="margin-bottom:10px"><h2 style="margin:0">${E(TR('toeic_errors'))}</h2>${e.length ? `<button class="btn s danger" data-act="clearerr">${E(TR('del'))}</button>` : ''}</div>${e.map((x, i) => { const it = T.part5[x]; return `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>${E(it[0])}</b></div><div class="ok" style="margin:4px 0">✓ ${E(it[1][it[2]])}</div><div class="sub" style="margin-bottom:6px">${E(it[3])}</div><button class="btn s" data-act="errok" data-i="${i}">${E(TR('done'))}</button></div>`; }).join('') || '<span class="mute">—</span>'}</div>`;
    },
    v_scores() {
      const t = st();
      return `<div class="card"><h2>${E(TR('toeic_scores'))}</h2>${chart(t.scores, t.target)}<div class="tbl-wrap"><table style="margin-top:8px">${t.scores.slice().reverse().map(s => `<tr><td class="num">${s.d}</td><td class="num">L ${s.l} + R ${s.r} = <b>${s.l + s.r}</b></td><td>${E(s.note || '')}</td></tr>`).join('') || ''}</table></div>
      <form data-form="addscore" class="row" style="margin-top:10px"><input name="l" type="number" min="5" max="495" placeholder="Listening" required style="width:110px"><input name="r" type="number" min="5" max="495" placeholder="Reading" required style="width:110px"><input name="note" placeholder="${E(TR('note'))}" class="grow"><button class="btn p">${E(TR('save'))}</button></form></div>`;
    },
    v_tips() { return `<div class="card">${T.tips.map(x => `<div style="margin-bottom:12px"><b>${E(x[0])}</b><div class="mute sub" style="margin-top:2px">${E(x[1])}</div></div>`).join('')}</div>`; },
    on: {
      view: el => { mod.view = el.dataset.v; },
      say: el => { U.speak(el.dataset.t, 'en-US'); return false; },
      target: el => { st().target = Number(el.value) || 600; }, exam: el => { st().examDate = el.value; }, daily: el => { st().daily = Math.max(0, Number(el.value) || 0); },
      addtopic: el => { T.topics.find(t => t.id === el.dataset.id).words.forEach((_, i) => { const id = el.dataset.id + ':' + i; if (!st().cards[id]) st().cards[id] = { ef: 2.5, n: 0, iv: 0, due: U.today(), seen: 0, first: U.today() }; }); A.toast(TR('saved')); },
      startcards: () => { const q = dueNow(); if (!q.length) return false; mod.view = 'vocab'; mod.sess = { q: U.shuffle(q), i: 0, flip: false }; },
      flip: () => { mod.sess.flip = true; },
      rate: el => { const ss = mod.sess, id = ss.q[ss.i], q = Number(el.dataset.q), was = st().cards[id]; const c = U.srsReview(st().cards, id, q); c.first = (was && was.first) || U.today(); U.bump('toeic', 1); if (q < 3) ss.q.push(id); ss.i++; ss.flip = false; },
      endsess: () => { mod.sess = null; },
      startp5: () => { const done = st().qdone; const ids = T.part5.map((_, i) => i); const fresh = ids.filter(i => !done[i]), rest = ids.filter(i => done[i]); mod.view = 'p5'; mod.quiz = { qs: U.shuffle(fresh).concat(U.shuffle(rest)).slice(0, 10), i: 0, score: 0, picked: null, done: false }; },
      ans: el => { const q = mod.quiz; if (q.picked !== null) return false; const idx = q.qs[q.i]; q.picked = Number(el.dataset.i); const ok = q.picked === T.part5[idx][2]; st().qdone[idx] = ok; if (ok) { q.score++; st().errors = st().errors.filter(x => x !== idx); } else if (!st().errors.includes(idx)) st().errors.push(idx); U.bump('toeic', ok ? 2 : 1); },
      qnext: () => { const q = mod.quiz; q.i++; q.picked = null; if (q.i >= q.qs.length) q.done = true; },
      qend: () => { mod.quiz = null; },
      errok: el => { st().errors.splice(Number(el.dataset.i), 1); }, clearerr: () => { st().errors = []; },
      addscore: d => { st().scores.push({ d: U.today(), l: Number(d.l), r: Number(d.r), note: d.note }); }
    }
  };
})(window.A);
