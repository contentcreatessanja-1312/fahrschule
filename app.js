/* Theorie-Trainer Klasse B – Lernlogik, Prüfungssimulation, Prüfungsreife */
{
  const app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  const dayLabel = (n) => new Date(n * 864e5).toLocaleDateString('de-DE', { timeZone: 'UTC', day: '2-digit', month: '2-digit' });
  const fmt = (x) => Number(x).toLocaleString('de-DE');
  const pct = (x) => Math.round(x * 100);

  /* ── Fragen aufbereiten ── */
  const Q = FRAGEN.map((f) => ({
    ...f,
    id: f.t + '-' + hash(f.t + '|' + (f.s || '') + '|' + f.q),
    k: THEMEN[f.t].k,
    ok: f.a ? f.a.map((x, i) => (x[0] === '+' ? i : -1)).filter((i) => i >= 0) : null,
    opts: f.a ? f.a.map((x) => x.replace(/^\+/, '')) : null
  }));
  const BYID = Object.fromEntries(Q.map((x) => [x.id, x]));
  const TOPICS = Object.keys(THEMEN);
  const P5 = Q.filter((x) => x.p === 5).length;

  /* ── Speicher: Claude-Konto (db) mit Browser-Kopie ── */
  const KEY = 'theorie-b-v1';
  const fresh = () => ({ v: 1, ts: 0, q: {}, sims: [], att: false, date: '', days: {} });
  let S = fresh();
  try { const r = localStorage.getItem(KEY); if (r) { const o = JSON.parse(r); if (o && o.v === 1) S = Object.assign(fresh(), o); } } catch (e) { /* kein Speicher */ }
  let store = 'lokal', dbRef = null, writing = false, dirty = false, tmr = 0;

  function save() {
    S.ts = Date.now();
    const keys = Object.keys(S.days).map(Number).sort((a, b) => a - b);
    while (keys.length > 60) delete S.days[keys.shift()];
    if (S.sims.length > 40) S.sims = S.sims.slice(-40);
    S.sims.forEach((s, i) => { if (i < S.sims.length - 3) delete s.ids; });
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll oder gesperrt */ }
    if (dbRef) { dirty = true; clearTimeout(tmr); tmr = setTimeout(push, 1200); }
  }
  async function push() {
    if (!dbRef) return;
    if (writing) { dirty = true; return; }
    writing = true; dirty = false;
    try { await dbRef.set(JSON.parse(JSON.stringify(S))); }
    catch (e) {
      if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) { dbRef = null; store = 'lokal'; }
      else if (e && e.code === 'unavailable') { dirty = true; }
    }
    writing = false;
    if (dirty && dbRef) { clearTimeout(tmr); tmr = setTimeout(push, 3000); }
  }
  async function initStore() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      const ref = db.doc('data/users/' + uid + '/fortschritt');
      const snap = await Promise.race([ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
      dbRef = ref; store = 'konto';
      const o = snap.exists ? snap.data() : null;
      if (o && o.v === 1 && (o.ts || 0) > (S.ts || 0)) {
        S = Object.assign(fresh(), JSON.parse(JSON.stringify(o)));
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* egal */ }
        if (!SES) render();
      } else if (S.ts && (!o || (o.ts || 0) < S.ts)) { push(); }
      if (location.hash === '#einstellungen') render();
    } catch (e) { store = 'lokal'; }
  }

  /* ── Lernstand: Leitner-System mit Tagesintervallen ──
     Fach 1 = zuletzt falsch (sofort wiederholen), 2 = einmal richtig (morgen),
     3 = gefestigt (in 3 Tagen), 4 = 7 Tage, 5 = 16 Tage.
     Aufsteigen nur, wenn die Frage fällig war: Wissen muss über Tage halten. */
  const IV = [0, 0, 1, 3, 7, 16];
  function rec(id, ok) {
    const t = today();
    const o = S.q[id] || (S.q[id] = { n: 0, r: 0, w: 0, b: 0, d: 0 });
    o.n++; o.l = ok ? 1 : 0;
    if (ok) {
      o.r++;
      if (o.b <= 1) o.b = 2; else if (o.d <= t) o.b = Math.min(5, o.b + 1);
      o.d = t + IV[o.b];
    } else { o.w++; o.b = 1; o.d = t; }
    S.days[t] = (S.days[t] || 0) + 1;
  }

  function stats() {
    const per = {};
    TOPICS.forEach((k) => (per[k] = { tot: 0, seen: 0, mast: 0, lastOk: 0, open: 0 }));
    let mast = 0, right1 = 0, p5m = 0, open1 = 0, seen = 0;
    for (const x of Q) {
      const o = S.q[x.id], p = per[x.t];
      p.tot++;
      if (!o) continue;
      p.seen++; seen++;
      if (o.r > 0) right1++;
      if (o.b >= 3) { p.mast++; mast++; if (x.p === 5) p5m++; }
      if (o.l === 1) p.lastOk++;
      if (o.b === 1) { p.open++; open1++; }
    }
    TOPICS.forEach((k) => {
      const p = per[k];
      p.m = p.mast / p.tot;
      p.acc = p.seen ? p.lastOk / p.seen : 0;
      p.weak = p.seen ? 1 - (0.6 * p.m + 0.4 * p.acc) : 0.85;
    });
    return { per, mast, right1, p5m, open1, seen, tot: Q.length };
  }

  function criteria(st) {
    const t = today();
    const sims = S.sims;
    let streak = 0;
    for (let i = sims.length - 1; i >= 0 && sims[i].ok; i--) streak++;
    const last5 = sims.slice(-5);
    const avg = last5.length ? last5.reduce((a, s) => a + s.fp, 0) / last5.length : 0;
    const weakest = TOPICS.slice().sort((a, b) => st.per[a].m - st.per[b].m)[0];
    const minM = st.per[weakest].m;
    const last = sims[sims.length - 1];
    const mastOk = st.mast >= Math.ceil(0.9 * st.tot) && st.p5m === P5;
    return [
      { id: 'cov', title: 'Jede Frage mindestens einmal richtig', v: st.right1 / st.tot, ok: st.right1 === st.tot,
        d: `${st.right1} von ${st.tot} Fragen` },
      { id: 'mast', title: '90 % gefestigt, alle 5-Punkte-Fragen sicher', v: Math.min(st.mast / (0.9 * st.tot), 1) * 0.7 + (st.p5m / P5) * 0.3, ok: mastOk,
        d: `${pct(st.mast / st.tot)} % gefestigt · 5-Punkte-Fragen ${st.p5m}/${P5}` },
      { id: 'top', title: 'Kein Thema unter 85 %', v: Math.min(minM / 0.85, 1), ok: minM >= 0.85,
        d: `Schwächstes Thema: ${THEMEN[weakest].name} (${pct(minM)} %)` },
      { id: 'sim', title: '5 Simulationen in Folge bestanden, Ø höchstens 6 Fehlerpunkte', v: Math.min(streak, 5) / 5 * (last5.length && avg > 6 ? 0.8 : 1),
        ok: streak >= 5 && avg <= 6,
        d: sims.length ? `${Math.min(streak, 5)} von 5 in Folge · Ø ${fmt(Math.round(avg * 10) / 10)} Fehlerpunkte (letzte ${last5.length})` : 'Noch keine Simulation' },
      { id: 'fresh', title: 'Wissen ist aktuell', v: (last && last.ok && t - last.d <= 3 ? 0.5 : 0) + (st.open1 === 0 ? 0.5 : 0),
        ok: !!(last && last.ok && t - last.d <= 3 && st.open1 === 0),
        d: `${last ? (last.ok && t - last.d <= 3 ? 'Bestandene Simulation in den letzten 3 Tagen' : 'Keine bestandene Simulation in den letzten 3 Tagen') : 'Noch keine Simulation'} · ${st.open1} offene Fehlerfragen` },
      { id: 'att', title: 'Amtliche Fragen inkl. Bild- und Videofragen geübt', v: S.att ? 1 : 0, ok: S.att, d: '' }
    ];
  }

  /* ── Sitzungen ── */
  let SES = null;
  const RES = { exam: null };

  function weakMap(st) { const w = {}; TOPICS.forEach((k) => (w[k] = st.per[k].weak)); return w; }
  function trainingSet(n = 20) {
    const t = today(), w = weakMap(stats());
    const sc = Q.map((x) => {
      const o = S.q[x.id];
      let s;
      if (!o) s = 300 + w[x.t] * 200 + x.p * 10 + Math.random() * 80;
      else if (o.b === 1) s = 1000 + x.p * 10 + Math.random() * 50;
      else if (o.d <= t) s = 500 + w[x.t] * 200 + x.p * 10 + Math.random() * 60;
      else s = (o.b < 3 ? 120 : 0) + w[x.t] * 60 + Math.random() * 40;
      return [s, x];
    }).sort((a, b) => b[0] - a[0]);
    return shuffle(sc.slice(0, n).map((a) => a[1]));
  }
  function topicSet(k) {
    const t = today();
    const rank = (x) => { const o = S.q[x.id]; if (!o) return 2; if (o.b === 1) return 0; if (o.b < 3) return 1; if (o.d <= t) return 3; return 4; };
    return shuffle(Q.filter((x) => x.t === k)).sort((a, b) => rank(a) - rank(b)).slice(0, 20);
  }
  function errorSet() {
    return Q.filter((x) => { const o = S.q[x.id]; return o && (o.b === 1 || (o.w > 0 && o.b < 3)); })
      .sort((a, b) => (S.q[a.id].b - S.q[b.id].b) || (b.p - a.p)).slice(0, 30);
  }
  function examSet() {
    const recent = new Set(S.sims.slice(-2).flatMap((s) => s.ids || []));
    const pick = (k, n) => {
      const tops = TOPICS.filter((t) => THEMEN[t].k === k);
      const pool = Q.filter((x) => x.k === k);
      const alloc = {}, rem = []; let sum = 0;
      tops.forEach((t) => { const e = n * pool.filter((x) => x.t === t).length / pool.length; alloc[t] = Math.floor(e); sum += alloc[t]; rem.push([e - alloc[t], t]); });
      rem.sort((a, b) => b[0] - a[0]);
      for (let i = 0; sum < n; i++, sum++) alloc[rem[i % rem.length][1]]++;
      const out = [];
      tops.forEach((t) => {
        const ps = shuffle(pool.filter((x) => x.t === t)).sort((a, b) => (recent.has(a.id) ? 1 : 0) - (recent.has(b.id) ? 1 : 0));
        out.push(...ps.slice(0, alloc[t]));
      });
      return shuffle(out);
    };
    return [...pick('G', 20), ...pick('Z', 10)];
  }

  function startSession(mode, list, title) {
    if (!list.length) { toast('Für diesen Modus gibt es gerade keine Fragen.'); return; }
    SES = { mode, title, list, i: 0, order: {}, sel: {}, num: {}, checked: false, res: [], requeued: new Set(), t0: Date.now() };
    list.forEach((x) => { if (x.opts) SES.order[x.id] = shuffle(x.opts.map((_, i) => i)); });
    if (mode === 'pruefung') RES.exam = null;
    const target = mode === 'pruefung' ? '#pruefung' : '#training';
    if (location.hash !== target) location.hash = target; else render();
    window.scrollTo(0, 0);
  }

  function isRight(x, sel, num) {
    if (x.n !== undefined) {
      let t = String(num || '').replace(/\s/g, '');
      if (/^\d{1,3}(\.\d{3})+(,\d+)?/.test(t)) t = t.replace(/\./g, '');
      const v = parseFloat(t.replace(',', '.'));
      return Number.isFinite(v) && Math.abs(v - x.n) < 1e-9;
    }
    const s = (sel || []).slice().sort((a, b) => a - b);
    return s.length === x.ok.length && s.every((v, i) => v === x.ok[i]);
  }
  const answered = (x) => (x.n !== undefined ? String(SES.num[x.id] || '').trim() !== '' : (SES.sel[x.id] || []).length > 0);

  /* ── Darstellung ── */
  function lightSvg(state, horizontal) {
    const lamps = [['rot', '#ff3b3b'], ['gelb', '#f6c500'], ['gruen', '#3ccf85']];
    const lamp = (cx, cy, [k, c]) => {
      const on = state === k;
      return `<circle cx="${cx}" cy="${cy}" r="30" fill="#15171b"/><circle cx="${cx}" cy="${cy}" r="25" fill="${on ? c : '#3a3d44'}"${on ? ` filter="url(#glow-${horizontal ? 'h' : 'v'})"` : ''}/>` +
        (on ? `<circle cx="${cx - 8}" cy="${cy - 9}" r="7" fill="#fff" opacity=".35"/>` : '');
    };
    const defs = `<defs><filter id="glow-${horizontal ? 'h' : 'v'}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
    if (horizontal) return `<svg viewBox="0 0 230 84" role="img" aria-label="Ampel: ${state}">${defs}<rect x="2" y="2" width="226" height="80" rx="20" fill="#0f1114" stroke="#3a3e47" stroke-width="2"/>${lamps.map((l, i) => lamp(44 + i * 71, 42, l)).join('')}</svg>`;
    return `<svg viewBox="0 0 120 330" role="img" aria-label="Ampel: ${state}">${defs}<rect x="54" y="250" width="12" height="80" fill="#14161a"/><rect x="10" y="4" width="100" height="250" rx="26" fill="#0f1114" stroke="#3a3e47" stroke-width="2"/>` +
      lamps.map((l, i) => `<path d="M24 ${40 + i * 76}q36-22 72 0" fill="none" stroke="#2a2d33" stroke-width="7"/>` + lamp(60, 52 + i * 76, l)).join('') + `</svg>`;
  }

  function bar(v) { const c = v >= 0.85 ? 'hi' : v >= 0.5 ? 'mid' : 'lo'; return `<div class="bar"><i class="${c}" style="width:${Math.max(2, pct(v))}%"></i></div>`; }

  function viewStart() {
    const st = stats(), cr = criteria(st);
    const met = cr.filter((c) => c.ok).length;
    const state = met === cr.length ? 'gruen' : met >= 3 ? 'gelb' : 'rot';
    const first = cr.find((c) => !c.ok);
    const weakest = TOPICS.slice().sort((a, b) => st.per[a].m - st.per[b].m)[0];
    const head = state === 'gruen' ? 'Grünes Licht: Du bist bereit für die Prüfung'
      : st.seen === 0 ? 'Bereit, wenn diese Ampel grün ist'
      : state === 'gelb' ? 'Auf gutem Weg, aber noch nicht prüfungsreif' : 'Noch nicht prüfungsreif';
    const next = {
      cov: ['Beantworte jede Frage mindestens einmal richtig. Das Training mischt neue Fragen und deine Fehler.', 'training', 'Schwächen-Training starten'],
      mast: ['Gefestigt ist eine Frage erst, wenn du sie an einem späteren Tag erneut richtig beantwortest. Trainiere täglich.', 'training', 'Schwächen-Training starten'],
      top: [`Dein schwächstes Thema ist „${THEMEN[weakest].name}“. Arbeite es gezielt durch.`, 'topic', 'Thema jetzt üben'],
      sim: ['Jetzt zählt Prüfungsroutine: Bestehe fünf Simulationen in Folge mit durchschnittlich höchstens 6 Fehlerpunkten.', 'exam', 'Prüfung simulieren'],
      fresh: [st.open1 ? `Du hast ${st.open1} offene Fehlerfragen. Wiederhole sie und bestehe danach eine aktuelle Simulation.` : 'Bestehe eine Simulation, damit dein Stand aktuell ist.', st.open1 ? 'errors' : 'exam', st.open1 ? 'Fehler wiederholen' : 'Prüfung simulieren'],
      att: ['Die echte Prüfung nutzt den amtlichen Katalog mit Bild- und Videofragen. Übe ihn zusätzlich, etwa in der App deiner Fahrschule, und hake es dann ab.', 'settings', 'Zu den Einstellungen']
    }[first ? first.id : ''] || ['Alle Kriterien sind erfüllt. Halte den Stand bis zum Termin mit einer Simulation alle zwei bis drei Tage.', 'exam', 'Prüfung simulieren'];

    const ordered = TOPICS.slice().sort((a, b) => st.per[b].weak - st.per[a].weak);
    const sims = S.sims.slice(-10).reverse();
    const scale = Math.max(20, ...sims.map((s) => s.fp));
    const plan = planInfo(st);
    app.innerHTML = `
<section class="band hero"><div class="wrap">
  <div class="lightbox">${lightSvg(state, false)}</div>
  <div>
    <h1>${head}</h1>
    <div class="lightrow">${lightSvg(state, true)}</div>
    <p class="lead">${met} von ${cr.length} Kriterien erfüllt. ${esc(next[0])}</p>
    <div class="row" style="margin-top:18px">
      <button class="btn primary" data-act="${next[1]}" data-topic="${weakest}">${next[2]}</button>
      ${next[1] !== 'exam' ? '<button class="btn" data-act="exam">Prüfung simulieren</button>' : '<button class="btn" data-act="training">Schwächen-Training</button>'}
    </div>
    <ul class="crit">${cr.map((c) => `<li class="${c.ok ? 'ok' : c.v > 0 ? 'part' : ''}"><span class="dot"></span><b>${c.title}</b>
      ${c.id === 'att' ? `<label><input type="checkbox" id="att-hero" ${S.att ? 'checked' : ''}> Erledigt, auch dort bestehe ich Simulationen sicher</label>` : `<span class="d">${esc(c.d)}</span><span class="meter"><i style="width:${pct(Math.min(1, c.v))}%"></i></span>`}</li>`).join('')}</ul>
  </div>
</div></section>
<section class="band"><div class="wrap grid2">
  <div class="panel">
    <h2>Schwachstellen</h2>
    <p class="mute">Gefestigte Fragen je Thema, das schwächste zuerst. Das Training setzt automatisch hier an.</p>
    <div class="topics">${ordered.map((k) => { const p = st.per[k]; return `
      <div class="topic"><div><div class="n">${THEMEN[k].name}</div><div class="s">${p.seen ? `${p.mast} von ${p.tot} gefestigt · zuletzt ${pct(p.acc)} % richtig` : `${p.tot} Fragen, noch nicht begonnen`}${THEMEN[k].k === 'Z' ? ' · Zusatzstoff' : ''}</div></div>
      ${bar(p.m)}<button class="btn small" data-act="topic" data-topic="${k}">Üben</button></div>`; }).join('')}</div>
  </div>
  <div style="display:grid;gap:clamp(20px,3vw,40px);align-content:start">
    <div class="panel">
      <h2>Letzte Simulationen</h2>
      <p class="mute">Fehlerpunkte je Simulation. Bestanden bei höchstens 10 (Strich), ohne zwei falsche 5-Punkte-Fragen.</p>
      ${sims.length ? `<div class="sims">${sims.map((s) => `<div class="sim"><span class="mute">${dayLabel(s.d)}</span><div class="simbar"><i class="${s.ok ? '' : 'fail'}" style="width:${Math.max(1.5, s.fp / scale * 100)}%"></i><span class="lim" style="left:${10 / scale * 100}%"></span></div><span class="pct">${s.fp} FP</span></div>`).join('')}</div>`
        : '<div class="empty">Noch keine Simulation. Starte die erste, sobald du einige Themen geübt hast. Sie zeigt dir, wo du im Prüfungsformat stehst.</div>'}
    </div>
    <div class="panel">
      <h2>Lernplan</h2>
      ${plan}
    </div>
  </div>
</div></section>`;
  }

  function planInfo(st) {
    const done = S.days[today()] || 0;
    const left = st.tot - st.mast;
    if (!S.date) return `<p class="mute">Trage deinen Prüfungstermin in den Einstellungen ein, dann rechne ich dir ein Tagesziel aus.</p>
      <p style="margin-top:10px">Heute beantwortet: <b>${done}</b> Fragen · noch nicht gefestigt: <b>${left}</b></p>
      <div class="row" style="margin-top:14px"><a class="btn small" href="#einstellungen">Termin eintragen</a></div>`;
    const [y, m, d] = S.date.split('-').map(Number);
    const days = Math.floor(Date.UTC(y, m - 1, d) / 864e5) - today();
    if (days < 0) return `<p>Dein eingetragener Termin ist vorbei. Trage einen neuen ein, falls du noch übst.</p>`;
    const goal = Math.max(20, Math.ceil((left * 2.5) / Math.max(1, days - 2)));
    return `<p style="font:700 40px/1 'Barlow Semi Condensed',sans-serif">${days === 0 ? 'Heute ist Prüfung' : `Noch ${days} ${days === 1 ? 'Tag' : 'Tage'}`}</p>
      <p style="margin-top:10px">Tagesziel: <b>${goal} Fragen</b> im Training, heute geschafft: <b>${done}</b>.${days <= 7 ? ' In der letzten Woche zusätzlich täglich eine Simulation.' : ''}</p>
      <p class="mute small" style="margin-top:6px">${left} Fragen sind noch nicht gefestigt. Jede braucht im Schnitt mehrere richtige Antworten an verschiedenen Tagen.</p>`;
  }

  function viewTrainingHome() {
    const st = stats();
    const errs = errorSet().length;
    const unseen = st.tot - st.seen;
    app.innerHTML = `
<section class="band"><div class="wrap">
  <h1 style="margin-bottom:8px">Training</h1>
  <p class="mute" style="max-width:70ch;margin-bottom:22px">Nach jeder Antwort siehst du sofort, ob sie stimmt, und warum. Falsch beantwortete Fragen kommen in derselben Runde noch einmal und am nächsten Tag wieder. Eine Frage gilt erst als gefestigt, wenn du sie an einem späteren Tag erneut richtig beantwortest.</p>
  <div class="start">
    <div class="panel"><h2>Schwächen-Training</h2><p>20 Fragen, ausgewählt nach deinen Fehlern, fälligen Wiederholungen, schwachen Themen und 5-Punkte-Fragen.</p><button class="btn primary" data-act="training">Starten</button></div>
    <div class="panel"><h2>Fehler wiederholen</h2><p>${errs ? `${errs} Fragen, die du zuletzt falsch hattest oder noch nicht gefestigt sind.` : 'Gerade keine offenen Fehlerfragen.'}</p><button class="btn" data-act="errors" ${errs ? '' : 'disabled'}>Starten</button></div>
    <div class="panel"><h2>Neue Fragen</h2><p>${unseen ? `${unseen} Fragen hast du noch nie gesehen.` : 'Du hast alle Fragen mindestens einmal gesehen.'}</p><button class="btn" data-act="new" ${unseen ? '' : 'disabled'}>Starten</button></div>
  </div>
</div></section>`;
  }

  function viewThemen() {
    const st = stats();
    const grp = (k) => TOPICS.filter((t) => THEMEN[t].k === k).map((t) => {
      const p = st.per[t];
      return `<div class="topic"><div><div class="n">${THEMEN[t].name}</div><div class="s">${p.tot} Fragen · ${p.seen} gesehen · ${p.mast} gefestigt${p.open ? ` · ${p.open} offen` : ''}</div></div>${bar(p.m)}<button class="btn small" data-act="topic" data-topic="${t}">Lernen</button></div>`;
    }).join('');
    app.innerHTML = `
<section class="band"><div class="wrap">
  <h1 style="margin-bottom:8px">Themen</h1>
  <p class="mute" style="margin-bottom:22px;max-width:70ch">In der Prüfung kommen 20 Fragen aus dem Grundstoff und 10 aus dem Zusatzstoff der Klasse B. Eine Themenrunde zeigt bis zu 20 Fragen: zuerst deine Fehler, dann neue, dann fällige.</p>
  <div class="grid2">
    <div class="panel"><h2>Grundstoff</h2><p class="mute">Gilt für alle Führerscheinklassen</p><div class="topics">${grp('G')}</div></div>
    <div class="panel"><h2>Zusatzstoff Klasse B</h2><p class="mute">Speziell für Pkw</p><div class="topics">${grp('Z')}</div></div>
  </div>
</div></section>`;
  }

  function viewPruefungHome() {
    const sims = S.sims.slice(-5).reverse();
    app.innerHTML = `
<section class="band"><div class="wrap">
  <h1 style="margin-bottom:8px">Prüfungssimulation</h1>
  <p class="mute" style="max-width:70ch">Wie in der echten Prüfung: Die Auswertung gibt es erst nach der Abgabe. Du kannst zwischen den Fragen springen und Antworten ändern.</p>
  <div class="rules">
    <div><b>30</b>Fragen: 20 Grundstoff, 10 Zusatzstoff B</div>
    <div><b>2–5</b>Fehlerpunkte je falscher Frage</div>
    <div><b>≤ 10</b>Fehlerpunkte zum Bestehen</div>
    <div><b>2 × 5</b>falsche 5-Punkte-Fragen: nicht bestanden, auch bei 10 Punkten</div>
  </div>
  <p class="note" style="max-width:75ch;margin-bottom:20px">Eine Frage zählt nur als richtig, wenn alle richtigen und keine falschen Antworten angekreuzt sind. Bei Zahlenfragen wird die genaue Zahl verlangt. Die geplante Reform (jede Frage 1 Punkt, mehr als 3 Fehler = nicht bestanden) soll laut Verordnungsentwurf frühestens ab 1. Juli 2027 gelten.</p>
  <div class="row"><button class="btn primary" data-act="exam">Simulation starten</button>${RES.exam ? '<button class="btn" data-act="lastresult">Letztes Ergebnis ansehen</button>' : ''}</div>
  ${sims.length ? `<h2 style="margin:30px 0 10px">Zuletzt</h2><div class="sims" style="max-width:560px">${sims.map((s) => `<div class="sim"><span class="mute">${dayLabel(s.d)}</span><span>${s.ok ? 'bestanden' : 'nicht bestanden'}${s.w5 ? ` · ${s.w5}× 5 Punkte falsch` : ''}</span><span class="pct">${s.fp} FP</span></div>`).join('')}</div>` : ''}
</div></section>`;
  }

  function viewEinstellungen() {
    app.innerHTML = `
<section class="band"><div class="wrap">
  <h1 style="margin-bottom:20px">Einstellungen</h1>
  <div class="form">
    <label class="f">Prüfungstermin<input type="date" id="exdate" value="${esc(S.date)}"></label>
    <label class="check"><input type="checkbox" id="att" ${S.att ? 'checked' : ''}><span>Ich habe den amtlichen Fragenkatalog inklusive Bild- und Videofragen geübt, zum Beispiel in der Lern-App meiner Fahrschule, und bestehe dort Simulationen sicher.</span></label>
    <p class="note">Warum das ein Kriterium ist: Dieser Trainer vermittelt die Regeln mit eigenen Fragen. Die Prüfung am TÜV oder bei der DEKRA stellt die amtlichen Fragen mit eigenen Formulierungen, Bildern und Videos. Wer beides beherrscht, ist wirklich vorbereitet.</p>
    <div>
      <h2 style="margin-bottom:6px">Speicherung</h2>
      <p>${store === 'konto' ? 'Dein Fortschritt wird in deinem Claude-Konto gespeichert und ist auf jedem Gerät da, auf dem du diese Seite öffnest. Nur du kannst ihn sehen.' : 'Dein Fortschritt wird nur in diesem Browser gespeichert. Sichere ihn ab und zu mit dem Code unten.'}</p>
    </div>
    <div>
      <h2 style="margin-bottom:6px">Sicherung</h2>
      <p class="mute" style="margin-bottom:8px">Kopiere diesen Code, um deinen Stand auf einem anderen Gerät oder Browser einzufügen.</p>
      <textarea id="exp" readonly>${esc(exportCode())}</textarea>
      <div class="row" style="margin-top:8px"><button class="btn small" data-act="copy">Code kopieren</button><span id="copymsg" class="mute small"></span></div>
      <p class="mute" style="margin:16px 0 8px">Code einfügen, um einen gesicherten Stand zu laden. Der aktuelle Stand wird ersetzt.</p>
      <textarea id="imp" placeholder="Sicherungscode hier einfügen"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn small" data-act="import">Stand laden</button><span id="impmsg" class="small"></span></div>
    </div>
    <div>
      <h2 style="margin-bottom:6px">Neu anfangen</h2>
      <p class="mute" style="margin-bottom:8px">Löscht alle Antworten, Simulationen und Einstellungen.</p>
      <button class="btn small danger" data-act="reset">Fortschritt löschen</button>
    </div>
    <div>
      <h2 style="margin-bottom:6px">So entscheidet die Ampel</h2>
      <p>Grün gibt es nur, wenn alle sechs Kriterien gleichzeitig erfüllt sind: jede Frage mindestens einmal richtig, 90 % gefestigt und alle 5-Punkte-Fragen sicher, kein Thema unter 85 %, fünf bestandene Simulationen in Folge mit durchschnittlich höchstens 6 Fehlerpunkten, eine bestandene Simulation in den letzten drei Tagen ohne offene Fehlerfragen, und der amtliche Katalog ist geübt. Gelb bedeutet mindestens drei Kriterien erfüllt.</p>
    </div>
  </div>
</div></section>`;
  }

  function exportCode() { try { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); } catch (e) { return ''; } }

  /* ── Frage-Ansicht ── */
  function questionHtml(x, exam) {
    const sel = SES.sel[x.id] || [];
    const done = !exam && SES.checked;
    let body;
    if (x.n !== undefined) {
      const right = done && isRight(x, null, SES.num[x.id]);
      body = `<p class="hint">Gib die Zahl ein.</p><label class="num"><input id="numin" type="text" inputmode="decimal" autocomplete="off" value="${esc(SES.num[x.id] || '')}" ${done ? 'disabled' : ''} aria-label="Antwort in ${esc(x.u)}"><span class="unit">${esc(x.u)}</span></label>
        ${done && !right ? `<p style="margin-top:10px">Richtig ist: <b>${fmt(x.n)} ${esc(x.u)}</b></p>` : ''}`;
    } else {
      body = `<p class="hint">Mehrere Antworten können richtig sein.<span class="kbd"> Tasten 1–4 zum Ankreuzen.</span></p><div class="opts">${SES.order[x.id].map((oi, pos) => {
        const on = sel.includes(oi), corr = x.ok.includes(oi);
        let cls = '', tag = '';
        if (done) {
          if (corr && on) { cls = 'right'; tag = 'Richtig angekreuzt'; }
          else if (corr) { cls = 'missed'; tag = 'Hätte angekreuzt werden müssen'; }
          else if (on) { cls = 'wrong'; tag = 'Falsch angekreuzt'; }
        }
        return `<button class="opt ${cls}" role="checkbox" aria-checked="${on}" data-o="${oi}" ${done ? 'disabled' : ''}><span class="box"></span><span>${esc(x.opts[oi])}</span>${tag ? `<span class="tag">${tag}</span>` : ''}</button>`;
      }).join('')}</div>`;
    }
    const sign = x.s ? ZEICHEN(x.s) : '';
    return `<article class="qcard">
      <div class="qmeta"><span class="chip ${x.p === 5 ? 'p5' : ''}">${x.p} Fehlerpunkte</span><span class="chip">${THEMEN[x.t].name}</span><span class="chip">${x.k === 'G' ? 'Grundstoff' : 'Zusatzstoff B'}</span></div>
      <div class="qbody ${sign ? 'sign' : ''}">${sign ? `<div class="signbox">${sign}</div>` : ''}<h2 class="qtext">${esc(x.q)}</h2></div>
      ${body}
      ${done ? feedbackHtml(x) : ''}
    </article>`;
  }
  function feedbackHtml(x) {
    const ok = isRight(x, SES.sel[x.id], SES.num[x.id]);
    return `<div class="fb ${ok ? 'ok' : 'no'}" role="status"><h3>${ok ? 'Richtig' : `Falsch: in der Prüfung ${x.p} Fehlerpunkte`}</h3><p>${esc(x.e)}</p></div>`;
  }

  function viewLearn() {
    const x = SES.list[SES.i];
    const n = SES.list.length;
    const can = answered(x);
    app.innerHTML = `<section class="band"><div class="qwrap">
      <div class="qhead"><span class="t">${esc(SES.title)}</span><span class="mute">Frage ${SES.i + 1} von ${n}</span><button class="btn small" data-act="end">Runde beenden</button></div>
      <div class="prog"><i style="width:${(SES.i + (SES.checked ? 1 : 0)) / n * 100}%"></i></div>
      ${questionHtml(x, false)}
      <div class="actions"><span class="kbd">Enter: ${SES.checked ? 'weiter' : 'prüfen'}</span>
        <button class="btn primary" id="go" data-act="${SES.checked ? 'next' : 'check'}" ${!SES.checked && !can ? 'disabled' : ''}>${SES.checked ? (SES.i + 1 < n ? 'Nächste Frage' : 'Runde auswerten') : 'Antwort prüfen'}</button></div>
    </div></section>`;
    const inp = document.getElementById('numin');
    if (inp && !SES.checked) inp.focus({ preventScroll: true });
  }

  function viewLearnSummary() {
    const r = SES.res;
    const right = r.filter((a) => a.ok).length;
    const wrongIds = [...new Set(r.filter((a) => !a.ok).map((a) => a.id))];
    const mode = SES.mode, title = SES.title, topic = SES.topic;
    app.innerHTML = `<section class="band"><div class="qwrap">
      <h1 style="margin-bottom:10px">${right} von ${r.length} richtig</h1>
      <p class="lead mute" style="margin-bottom:20px">${wrongIds.length ? 'Diese Fragen kommen ab morgen in deinem Training wieder. Lies die Erklärungen noch einmal in Ruhe.' : 'Sauber. Gefestigt sind die Fragen, wenn du sie an einem späteren Tag wieder richtig hast.'}</p>
      <div class="row"><button class="btn primary" data-act="again">Nächste Runde</button><a class="btn" href="#start">Zur Übersicht</a></div>
      ${wrongIds.length ? `<div class="review">${wrongIds.map((id) => reviewItem(BYID[id], null)).join('')}</div>` : ''}
    </div></section>`;
    SES = { done: true, mode, title, topic };
  }

  function reviewItem(x, given) {
    const corr = x.n !== undefined ? `${fmt(x.n)} ${esc(x.u)}` : `<ul>${x.ok.map((i) => `<li>${esc(x.opts[i])}</li>`).join('')}</ul>`;
    let mine = '';
    if (given) {
      mine = x.n !== undefined ? (given.num ? `${esc(given.num)} ${esc(x.u)}` : 'keine Antwort')
        : given.sel && given.sel.length ? `<ul>${given.sel.map((i) => `<li>${esc(x.opts[i])}</li>`).join('')}</ul>` : 'keine Antwort';
      mine = `<div class="small" style="color:var(--red)"><b>Deine Antwort:</b> ${mine}</div>`;
    }
    return `<div class="rv"><span class="chip ${x.p === 5 ? 'p5' : ''}">${x.p} Fehlerpunkte</span> <span class="chip">${THEMEN[x.t].name}</span>
      <p class="q">${esc(x.q)}</p>${mine}<div class="small" style="color:var(--green)"><b>Richtig:</b> ${corr}</div><p class="ex">${esc(x.e)}</p></div>`;
  }

  /* ── Prüfung ── */
  let clock = 0;
  function viewExam() {
    const x = SES.list[SES.i];
    const n = SES.list.length;
    app.innerHTML = `<section class="band"><div class="qwrap">
      <div class="qhead"><span class="t">Prüfungssimulation Klasse B</span><span class="timer" id="timer"></span><button class="btn small" data-act="submit">Abgeben</button></div>
      <div class="qnav" aria-label="Fragenübersicht">${SES.list.map((q, i) => `<button class="${answered(q) ? 'done' : ''} ${i === SES.i ? 'cur' : ''} ${q.k === 'Z' ? 'z' : ''}" data-act="jump" data-i="${i}" aria-label="Frage ${i + 1}${answered(q) ? ', beantwortet' : ''}">${i + 1}</button>`).join('')}</div>
      ${questionHtml(x, true)}
      <div class="actions"><button class="btn" data-act="prev" ${SES.i === 0 ? 'disabled' : ''}>Zurück</button>
        <span class="kbd">Frage ${SES.i + 1} von ${n} · ${SES.list.filter(answered).length} beantwortet</span>
        ${SES.i + 1 < n ? '<button class="btn primary" id="go" data-act="fwd">Weiter</button>' : '<button class="btn primary" id="go" data-act="submit">Abgeben</button>'}</div>
    </div></section>`;
    tick();
    clearInterval(clock); clock = setInterval(tick, 1000);
    const inp = document.getElementById('numin');
    if (inp) inp.focus({ preventScroll: true });
  }
  function tick() {
    const el = document.getElementById('timer');
    if (!el || !SES || SES.mode !== 'pruefung') { clearInterval(clock); return; }
    const s = Math.floor((Date.now() - SES.t0) / 1000);
    el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min`;
  }
  function submitExam() {
    clearInterval(clock);
    let fp = 0, w5 = 0;
    const items = SES.list.map((x) => {
      const ok = isRight(x, SES.sel[x.id], SES.num[x.id]);
      rec(x.id, ok);
      if (!ok) { fp += x.p; if (x.p === 5) w5++; }
      return { id: x.id, ok, sel: (SES.sel[x.id] || []).slice(), num: SES.num[x.id] || '' };
    });
    const pass = fp <= 10 && w5 < 2;
    const dur = Math.round((Date.now() - SES.t0) / 1000);
    S.sims.push({ d: today(), fp, ok: pass, w5, dur, ids: SES.list.map((x) => x.id) });
    save();
    RES.exam = { fp, pass, w5, items, dur };
    SES = null;
    viewExamResult();
    window.scrollTo(0, 0);
  }
  function viewExamResult() {
    const r = RES.exam;
    const wrong = r.items.filter((a) => !a.ok);
    const why = r.pass ? 'Bestanden' : r.fp > 10 ? 'Nicht bestanden: mehr als 10 Fehlerpunkte' : 'Nicht bestanden: zwei 5-Punkte-Fragen falsch';
    app.innerHTML = `<section class="band"><div class="qwrap">
      <div class="verdict ${r.pass ? 'ok' : 'no'}"><div class="big">${r.fp}<span style="font-size:.4em"> FP</span></div>
        <div><h1>${why}</h1><p style="margin-top:8px">${30 - wrong.length} von 30 richtig · ${r.w5} falsche 5-Punkte-Fragen · Dauer ${Math.floor(r.dur / 60)} min</p></div></div>
      <div class="row" style="margin-top:20px">${wrong.length ? '<button class="btn primary" data-act="examerrors">Diese Fehler jetzt üben</button>' : ''}<button class="btn ${wrong.length ? '' : 'primary'}" data-act="exam">Neue Simulation</button><a class="btn" href="#start">Zur Übersicht</a></div>
      ${wrong.length ? `<h2 style="margin-top:30px">Deine Fehler</h2><div class="review">${wrong.map((a) => reviewItem(BYID[a.id], a)).join('')}</div>` : ''}
    </div></section>`;
  }

  /* ── Steuerung ── */
  function render() {
    const v = (location.hash || '#start').slice(1);
    document.querySelectorAll('nav a').forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + v ? 'page' : 'false'));
    if (v === 'pruefung') {
      if (SES && SES.mode === 'pruefung') return viewExam();
      if (RES.exam && RES.show) { RES.show = false; return viewExamResult(); }
      return viewPruefungHome();
    }
    clearInterval(clock);
    if (v === 'training') {
      if (SES && !SES.done && SES.mode !== 'pruefung') return viewLearn();
      return viewTrainingHome();
    }
    if (v === 'themen') return viewThemen();
    if (v === 'einstellungen') return viewEinstellungen();
    return viewStart();
  }

  function startMode(act, topic) {
    if (act === 'training') return startSession('training', trainingSet(20), 'Schwächen-Training');
    if (act === 'errors') return startSession('fehler', errorSet(), 'Fehler wiederholen');
    if (act === 'new') return startSession('neu', shuffle(Q.filter((x) => !S.q[x.id])).slice(0, 20), 'Neue Fragen');
    if (act === 'topic') { startSession('thema', topicSet(topic), THEMEN[topic].name); if (SES) SES.topic = topic; return; }
    if (act === 'exam') return startSession('pruefung', examSet(), 'Prüfung');
  }

  function toast(msg) {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="panel"><p>${esc(msg)}</p><button class="btn primary" data-act="close">OK</button></div>`;
    document.body.appendChild(m);
  }
  function confirmBox(msg, okLabel, onOk) {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><h3>${esc(msg[0])}</h3><p>${esc(msg[1])}</p><div class="row"><button class="btn primary" data-act="ok">${esc(okLabel)}</button><button class="btn" data-act="close">Abbrechen</button></div></div>`;
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-act=ok]'); if (b) { m.remove(); onOk(); } });
    document.body.appendChild(m);
    m.querySelector('[data-act=ok]').focus();
  }

  function toggle(oi) {
    const x = SES.list[SES.i];
    const sel = SES.sel[x.id] || (SES.sel[x.id] = []);
    const k = sel.indexOf(oi);
    if (k >= 0) sel.splice(k, 1); else sel.push(oi);
    render();
  }

  function check() {
    const x = SES.list[SES.i];
    if (!answered(x) || SES.checked) return;
    const ok = isRight(x, SES.sel[x.id], SES.num[x.id]);
    SES.checked = true;
    SES.res.push({ id: x.id, ok });
    rec(x.id, ok);
    save();
    if (!ok && !SES.requeued.has(x.id)) {
      SES.requeued.add(x.id);
      SES.list.splice(Math.min(SES.i + 4, SES.list.length), 0, x);
    }
    render();
  }
  function next() {
    if (SES.i + 1 >= SES.list.length) { viewLearnSummary(); window.scrollTo(0, 0); return; }
    const x = SES.list[SES.i + 1];
    delete SES.sel[x.id]; delete SES.num[x.id];
    if (x.opts) SES.order[x.id] = shuffle(x.opts.map((_, i) => i));
    SES.i++; SES.checked = false;
    render();
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', (e) => {
    const opt = e.target.closest('.opt');
    if (opt && SES && !opt.disabled) { toggle(Number(opt.dataset.o)); return; }
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === 'close') { b.closest('.modal').remove(); return; }
    if (act === 'ok') return;
    if (['training', 'errors', 'new', 'topic', 'exam'].includes(act)) {
      if (SES && SES.mode === 'pruefung' && act !== 'exam') { confirmBox(['Simulation abbrechen?', 'Die laufende Prüfung wird nicht gewertet.'], 'Abbrechen und wechseln', () => { SES = null; startMode(act, b.dataset.topic); }); return; }
      if (act === 'exam' && SES && SES.mode === 'pruefung') { location.hash = '#pruefung'; return; }
      return startMode(act, b.dataset.topic);
    }
    if (act === 'settings') { location.hash = '#einstellungen'; return; }
    if (act === 'check') return check();
    if (act === 'next') return next();
    if (act === 'end') { if (SES.res.length) viewLearnSummary(); else { SES = null; render(); } return; }
    if (act === 'again') {
      const { mode, topic } = SES;
      if (mode === 'thema') return startMode('topic', topic);
      if (mode === 'fehler') return errorSet().length ? startMode('errors') : startMode('training');
      if (mode === 'neu') return startMode('new');
      return startMode('training');
    }
    if (act === 'jump') { SES.i = Number(b.dataset.i); render(); return; }
    if (act === 'prev') { SES.i = Math.max(0, SES.i - 1); render(); return; }
    if (act === 'fwd') { SES.i = Math.min(SES.list.length - 1, SES.i + 1); render(); window.scrollTo(0, 0); return; }
    if (act === 'submit') {
      const open = SES.list.filter((x) => !answered(x)).length;
      if (open) confirmBox([`Noch ${open} ${open === 1 ? 'Frage' : 'Fragen'} unbeantwortet`, 'Unbeantwortete Fragen zählen als falsch.'], 'Trotzdem abgeben', submitExam);
      else confirmBox(['Prüfung abgeben?', 'Danach kannst du keine Antworten mehr ändern.'], 'Abgeben', submitExam);
      return;
    }
    if (act === 'lastresult') { viewExamResult(); return; }
    if (act === 'examerrors') {
      const list = RES.exam.items.filter((a) => !a.ok).map((a) => BYID[a.id]);
      RES.show = false;
      return startSession('fehler', list, 'Fehler aus der Simulation');
    }
    if (act === 'copy') {
      const ta = document.getElementById('exp');
      const msg = document.getElementById('copymsg');
      navigator.clipboard.writeText(ta.value).then(() => (msg.textContent = 'Kopiert.'), () => { ta.select(); msg.textContent = 'Markiert. Bitte mit Strg+C bzw. Teilen kopieren.'; });
      return;
    }
    if (act === 'import') {
      const msg = document.getElementById('impmsg');
      try {
        const o = JSON.parse(decodeURIComponent(escape(atob(document.getElementById('imp').value.trim()))));
        if (!o || o.v !== 1 || typeof o.q !== 'object') throw new Error();
        S = Object.assign(fresh(), o); save();
        msg.style.color = 'var(--green)'; msg.textContent = 'Stand geladen.';
      } catch (err) { msg.style.color = 'var(--red)'; msg.textContent = 'Der Code ist ungültig oder unvollständig.'; }
      return;
    }
    if (act === 'reset') {
      confirmBox(['Gesamten Fortschritt löschen?', 'Alle Antworten und Simulationen gehen verloren. Das lässt sich nicht rückgängig machen.'], 'Löschen', () => {
        S = fresh(); save(); SES = null; RES.exam = null; location.hash = '#start'; render();
      });
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'numin' && SES) {
      const x = SES.list[SES.i];
      SES.num[x.id] = e.target.value;
      const go = document.getElementById('go');
      if (go && SES.mode !== 'pruefung') go.disabled = !answered(x);
      if (SES.mode === 'pruefung') {
        const nb = document.querySelectorAll('.qnav button')[SES.i];
        if (nb) nb.classList.toggle('done', answered(x));
      }
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'att' || e.target.id === 'att-hero') { S.att = e.target.checked; save(); if (e.target.id === 'att-hero') render(); }
    if (e.target.id === 'exdate') { S.date = e.target.value || ''; save(); }
  });
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('.modal')) { if (e.key === 'Escape') document.querySelector('.modal').remove(); return; }
    if (!SES || SES.done) return;
    const v = location.hash.slice(1);
    if (!((SES.mode === 'pruefung' && v === 'pruefung') || (SES.mode !== 'pruefung' && v === 'training'))) return;
    const x = SES.list[SES.i];
    const inInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
    if (/^[1-4]$/.test(e.key) && !inInput && x.opts && !(SES.mode !== 'pruefung' && SES.checked)) {
      const oi = SES.order[x.id][Number(e.key) - 1];
      if (oi !== undefined) { e.preventDefault(); toggle(oi); }
      return;
    }
    if (e.key === 'Enter' && (inInput || e.target === document.body || e.target.closest('.opt'))) {
      const go = document.getElementById('go');
      if (go && !go.disabled) { e.preventDefault(); go.click(); }
    }
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#pruefung' && RES.exam && !SES) RES.show = false; render(); });

  render();
  initStore();
}
