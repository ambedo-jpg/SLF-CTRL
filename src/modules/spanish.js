(function (A) {
  const U = A.util, S = () => A.state, E = U.esc, D = A.ES, T = A.t;
  const DECK = []; D.units.forEach((u, ui) => u.vocab.forEach((v, i) => DECK.push({ id: u.id + ':' + i, ui, es: v[0], vi: v[1], ex: v[2], exvi: v[3] })));
  const byId = Object.fromEntries(DECK.map(c => [c.id, c]));
  const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const unitDone = u => S().es.done[u.id];
  const learned = () => DECK.filter(c => S().es.cards[c.id]).length;
  const dueNow = () => U.dueIds(S().es.cards, DECK.map(c => c.id), Math.max(0, S().es.daily - newToday()));
  const newToday = () => DECK.filter(c => { const x = S().es.cards[c.id]; return x && x.first === U.today(); }).length;
  const level = () => { const x = S().es.xp; return x < 100 ? 'Beginner' : x < 400 ? 'A1' : x < 1000 ? 'A1+' : 'A2'; };
  A.es = { dueCount: () => dueNow().length, learned, total: DECK.length };
  const spk = t => `<button class="btn s" data-act="say" data-t="${E(t)}" title="Listen">🔊</button>`;

  function mcq(card, dir) {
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
    id: 'spanish', group: 'learn', order: 40, icon: '🇪🇸', label: 'Tiếng Tây Ban Nha', short: 'Español',
    subKey: 'sub_spanish', keys: 'spanish tây ban nha español',
    view: 'today', unit: null, sess: null, quiz: null,
    render() {
      const tabs = [['today', T('es_today')], ['path', T('es_path')], ['cards', T('es_cards')], ['practice', T('es_practice')], ['ref', T('es_ref')]];
      const tb = `<div class="tabs">${tabs.map(t => `<button class="btn s ${mod.view === t[0] ? 'on' : ''}" data-act="view" data-v="${t[0]}">${E(t[1])}</button>`).join('')}</div>`;
      return tb + (mod['v_' + mod.view] || mod.v_today)();
    },
    v_today() {
      const es = S().es, due = dueNow().length, doneU = D.units.filter(unitDone).length, nextU = D.units.find(u => !unitDone(u));
      const dows = T('dow_sun0');
      const week = Array.from({ length: 7 }, (_, i) => {
        const d = U.addDays(U.today(), i - 6);
        return `<div style="text-align:center"><div style="height:${8 + Math.min(40, (es.history[d] || 0) * 2)}px;width:20px;background:${es.history[d] ? 'var(--acc)' : 'var(--line)'};border-radius:5px;margin:0 auto 4px"></div><div class="sub">${E(dows[U.dow(d)])}</div></div>`;
      }).join('');
      return `<div class="grid g3">
        <div class="card"><div class="sub">${E(T('es_streak'))}</div><div class="big num">${U.streakNow('es')} 🔥</div></div>
        <div class="card"><div class="sub">${E(T('es_learned'))}</div><div class="big num">${learned()}<span class="mute" style="font-size:14px"> / ${DECK.length}</span></div></div>
        <div class="card"><div class="sub">${E(T('es_level'))}</div><div class="big" style="font-size:20px">${level()}</div><div class="sub">${es.xp} XP</div></div>
      </div>
      <div class="card"><h2>${E(T('es_todo'))}</h2>
        <div class="row sp" style="margin-bottom:8px"><span>${E(T('es_todo1', due))}</span><button class="btn p" data-act="startcards">${E(T('es_start'))}</button></div>
        <div class="row sp" style="margin-bottom:8px"><span>${E(T('es_todo2', nextU ? nextU.title : T('es_all_done')))}</span>${nextU ? `<button class="btn" data-act="openunit" data-id="${nextU.id}">${E(T('es_open_unit'))}</button>` : ''}</div>
        <div class="row sp"><span>${E(T('es_todo3'))}</span><button class="btn" data-act="quickq" data-k="ev">${E(T('es_do_now'))}</button></div>
      </div>
      <div class="card"><h2>${E(T('es_last7'))}</h2><div class="row" style="justify-content:space-around;align-items:flex-end">${week}</div></div>
      <div class="card"><div class="row sp"><span>${E(T('es_curriculum', doneU, D.units.length))}</span><span class="row sub">${E(T('es_new_per_day'))} <input type="number" min="0" max="50" value="${es.daily}" data-chg="daily" style="width:68px"></span></div><div class="bar" style="margin-top:8px"><i style="width:${doneU / D.units.length * 100}%"></i></div></div>`;
    },
    v_path() {
      if (mod.unit) {
        const u = D.units.find(x => x.id === mod.unit);
        return `<button class="btn s" data-act="back">‹ ${E(T('es_path'))}</button>
        <div class="card" style="margin-top:10px"><h2>${u.icon} ${E(u.title)}</h2>${u.notes.map(n => `<p style="margin:6px 0">• ${E(n)}</p>`).join('')}</div>
        <div class="card"><div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">Vocab (${u.vocab.length})</h2><button class="btn s" data-act="addunit" data-id="${u.id}">+ Flashcard</button></div>
        <div class="tbl-wrap"><table>${u.vocab.map(v => `<tr><td><b>${E(v[0])}</b> ${spk(v[0])}</td><td>${E(v[1])}${v[2] ? `<div class="sub">${E(v[2])} — ${E(v[3])}</div>` : ''}</td></tr>`).join('')}</table></div></div>
        <div class="row"><button class="btn p" data-act="unitquiz" data-id="${u.id}">Quiz</button><button class="btn ${unitDone(u) ? 'on' : ''}" data-act="unitdone" data-id="${u.id}">${unitDone(u) ? '✓ ' + E(T('done')) : E(T('done'))}</button></div>`;
      }
      return D.units.map((u, i) => {
        const n = u.vocab.filter((_, j) => S().es.cards[u.id + ':' + j]).length;
        return `<div class="card row sp" style="cursor:pointer" data-act="openunit" data-id="${u.id}"><div><b>${u.icon} #${i} · ${E(u.title)}</b><div class="sub">${u.vocab.length} · ${n}</div></div><span>${unitDone(u) ? '✅' : '›'}</span></div>`;
      }).join('');
    },
    v_cards() {
      const ss = mod.sess;
      if (!ss) { const q = dueNow(); return `<div class="card"><h2>Flashcard SRS</h2><p>${E(T('home_due_cards', q.length))}</p><div class="row"><button class="btn p" data-act="startcards" ${q.length ? '' : 'disabled'}>${E(T('es_start'))}</button><button class="btn" data-act="addall">+10</button></div></div>`; }
      if (ss.i >= ss.q.length) return `<div class="card" style="text-align:center"><div class="big">${E(T('done'))}! 🎉</div><button class="btn p" data-act="endsess">${E(T('close'))}</button></div>`;
      const c = byId[ss.q[ss.i]], rev = ss.flip;
      return `<div class="sub" style="margin-bottom:6px">${ss.i + 1}/${ss.q.length}</div><div class="bar" style="margin-bottom:10px"><i style="width:${ss.i / ss.q.length * 100}%"></i></div>
      <div class="card fc" data-act="flip"><div><b>${E(rev ? c.vi : c.es)}</b></div>${rev && c.ex ? `<div class="sub">${E(c.ex)} — ${E(c.exvi)}</div>` : ''}${!rev ? `<div class="sub">${E(T('es_flip'))}</div>` : ''}</div>
      <div class="row" style="justify-content:center;margin-bottom:10px">${spk(c.es)}</div>
      ${rev ? `<div class="row" style="justify-content:center"><button class="btn" data-act="rate" data-q="0">${E(T('es_forgot'))}</button><button class="btn" data-act="rate" data-q="3">${E(T('es_hard'))}</button><button class="btn p" data-act="rate" data-q="4">${E(T('es_good'))}</button><button class="btn" data-act="rate" data-q="5">${E(T('es_easy'))}</button></div>` : ''}`;
    },
    v_practice() {
      const q = mod.quiz;
      if (!q) return `<div class="grid g2">${[['ev', 'ES → VI', 'Recognition'], ['ve', 'VI → ES', 'Active recall'], ['sent', 'Sentences', 'Grammar'], ['conj', 'Conjugation', 'Type answer']].map(x => `<div class="card" style="cursor:pointer" data-act="quickq" data-k="${x[0]}"><b>${x[1]}</b><div class="sub">${x[2]}</div></div>`).join('')}</div>`;
      if (q.done) return `<div class="card" style="text-align:center"><div class="big">${q.score}/${q.qs.length}</div><button class="btn p" data-act="qend">${E(T('close'))}</button></div>`;
      const cur = q.qs[q.i], pick = q.picked;
      let body;
      if (cur.type) body = `<form data-form="conjans" class="row"><input name="a" autocomplete="off" autofocus ${pick !== null ? 'disabled' : ''}><button class="btn p" ${pick !== null ? 'disabled' : ''}>Check</button></form>${pick !== null ? `<p class="${pick ? 'ok' : 'bad'}">${pick ? '✓' : E(cur.ans)}</p>` : ''}`;
      else body = cur.opts.map((o, i) => `<button class="btn opt ${pick !== null ? (i === cur.ans ? 'right' : i === pick ? 'wrong' : '') : ''}" data-act="ans" data-i="${i}">${E(o)}</button>`).join('');
      return `<div class="sub" style="margin-bottom:6px">${q.i + 1}/${q.qs.length} · ${q.score}</div><div class="card"><div style="font-size:18px;margin-bottom:10px"><b>${E(cur.prompt)}</b> ${cur.say ? spk(cur.say) : ''}</div>${body}${pick !== null ? `<button class="btn p" style="margin-top:8px" data-act="qnext">${E(T('next'))}</button>` : ''}</div>`;
    },
    v_ref() {
      return `<div class="card"><h2>Present Tense</h2><div class="tbl-wrap"><table><tr><th>Verb</th>${D.pronouns.map(p => `<th>${p}</th>`).join('')}</tr>${D.verbs.map(v => `<tr><td><b>${v[0]}</b><div class="sub">${v[1]}</div></td>${v[2].map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div></div>
      <div class="card"><h2>Phrases</h2><div class="tbl-wrap"><table>${D.phrases.map(p => `<tr><td>${E(p[0])} ${spk(p[0])}</td><td class="mute">${E(p[1])}</td></tr>`).join('')}</table></div></div>`;
    },
    on: {
      view: el => { mod.view = el.dataset.v; mod.unit = null; },
      say: el => { U.speak(el.dataset.t, 'es-ES'); return false; },
      daily: el => { S().es.daily = Math.max(0, Number(el.value) || 0); },
      openunit: el => { mod.view = 'path'; mod.unit = el.dataset.id; }, back: () => { mod.unit = null; },
      addunit: el => { const u = D.units.find(x => x.id === el.dataset.id); u.vocab.forEach((_, i) => { const id = u.id + ':' + i; if (!S().es.cards[id]) S().es.cards[id] = { ef: 2.5, n: 0, iv: 0, due: U.today(), seen: 0, first: U.today() }; }); A.toast('+' + u.vocab.length); },
      addall: () => { const ids = DECK.filter(c => !S().es.cards[c.id]).slice(0, 10); ids.forEach(c => S().es.cards[c.id] = { ef: 2.5, n: 0, iv: 0, due: U.today(), seen: 0, first: U.today() }); A.toast('+' + ids.length); },
      unitdone: el => { const d = S().es.done; d[el.dataset.id] = !d[el.dataset.id]; if (d[el.dataset.id]) U.bump('es', 20); },
      startcards: () => { const q = dueNow(); if (!q.length) return false; mod.view = 'cards'; mod.sess = { q: U.shuffle(q), i: 0, flip: false }; },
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
