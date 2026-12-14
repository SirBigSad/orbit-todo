// Orbit To-Do: the second set of screens, built on app.js. The calendar (with your phone's calendar events), the day plan
// with time blocks, habits, the board view, routines, scanning a list, places, attachments and spreading out a packed day.
(function () {
  'use strict';
  const O = window.ORBIT, C = window.CORE, ui = O.ui, H = O.H, A = O.A, Native = O.Native;
  const $ = O.$, $$ = O.$$, esc = O.esc, now = O.now, uid = O.uid, cap = O.cap, svg = O.svg, save = O.save, render = O.render, go = O.go, toast = O.toast, buzz = O.buzz, snap = O.snap, restore = O.restore, taskOf = O.taskOf, listOf = O.listOf;
  Object.assign(O.IC, {
    camera: 'M4 8h3l2-3h6l2 3h3v11H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z', clip: 'M15 7l-6.5 6.5a2 2 0 0 0 2.8 2.8L18 9.6a4 4 0 0 0-5.7-5.6L5.5 10.8a6 6 0 0 0 8.5 8.5L19 14',
    pin: 'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z M12 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4z', file: 'M7 3h7l4 4v14H7z M14 3v4h4', lines: 'M4 6h16 M4 12h16 M4 18h16',
    routine: 'M8 6h12 M8 12h12 M8 18h12 M3.5 6l1 1 1.5-2 M3.5 12l1 1 1.5-2 M3.5 18l1 1 1.5-2', habit: 'M12 4a8 8 0 1 0 8 8 M12 8v4l2.5 2 M17 4l1.5 1.5L21 3'
  });
  const db = () => O.db;
  const today = () => C.ymd(now());
  const mon3 = (d) => cap(C.MON[C.fromYmd(d).getMonth()]).slice(0, 3) + ' ' + C.fromYmd(d).getDate();
  const head = (label, title) => '<header class="top"><button type="button" class="round" data-act="home" aria-label="Back">' + svg('back', 20, 2.4) + '</button><div class="titles"><span class="lbl acc">' + esc(label) + '</span><h1 class="sm">' + esc(title) + '</h1></div></header>';
  const gear = '<button type="button" class="round" data-act="settings" aria-label="Settings">' + svg('gear') + '</button>';

  // ---------- your phone's calendar events ----------
  const evCache = {};
  // Events between two dates, grouped by day: { 'YYYY-MM-DD': [{ t, s, e, all }] }.
  function events(from, to) {
    const key = from + to;
    if (evCache[key] && Date.now() - evCache[key].at < 60000) return evCache[key].by;
    let list = [];
    try { list = Native && Native.events ? JSON.parse(Native.events(C.fromYmd(from).getTime(), C.fromYmd(to).getTime()) || '[]') : (window.__events || []); } catch (e) { list = []; }
    const by = {};
    list.forEach((ev) => {
      let d;
      if (ev.all) { const u = new Date(ev.s); d = u.getUTCFullYear() + '-' + C.pad(u.getUTCMonth() + 1) + '-' + C.pad(u.getUTCDate()); } else d = C.ymd(new Date(ev.s));
      const last = ev.all ? C.addDays(d, Math.max(0, Math.round((ev.e - ev.s) / 86400000) - 1)) : d;
      for (let k = 0; d <= last && k < 31; k++, d = C.addDays(d, 1)) if (d >= from && d < to) (by[d] = by[d] || []).push(ev);
    });
    evCache[key] = { at: Date.now(), by: by };
    return by;
  }
  const evTime = (ev) => (ev.all ? 'All day' : C.timeLabel(C.hm(new Date(ev.s))) + ' – ' + C.timeLabel(C.hm(new Date(ev.e))));
  const evRow = (ev) => '<div class="row ev"><span class="chk" aria-hidden="true">' + svg('cal', 18) + '</span><div class="rb"><span class="rt">' + esc(ev.t || 'Busy') + '</span><span class="rm">' + evTime(ev) + ' · Calendar</span></div></div>';
  const calAsk = () => (Native && Native.canCalendar && !Native.canCalendar() ? '<button type="button" class="chip sm on" data-act="askcal" style="margin-top:14px">' + svg('cal', 14) + 'Show my calendar events here</button>' : '');

  // ---------- Upcoming: Week, Month, Day ----------
  H.upTop = () => '<div class="segrow">' + O.seg('up', [['week', 'Week'], ['month', 'Month'], ['day', 'Day']], ui.up) + '</div>';
  A.up = (d) => { if (ui.up === d.v) return; ui.up = d.v; ui.dayScrolled = false; buzz('click'); go('home'); };
  H.upNote = () => {
    const sp = C.spread(db().tasks, today()); if (!sp) return '';
    const name = (d) => cap(C.DOW[C.fromYmd(d).getDay()]);
    return '<div class="card lit note2"><div><b>' + name(sp.heavy) + ' is packed: ' + sp.n + ' tasks</b><span>' + name(sp.light) + (sp.lightN ? ' only has ' + sp.lightN : ' has none') + '</span></div><button type="button" class="chip solid" data-act="spread">Spread out</button></div>';
  };
  A.spread = () => {
    const sp = C.spread(db().tasks, today()); if (!sp) return;
    const s = snap(); sp.moves.forEach((m) => { taskOf(m.id).due = m.to; });
    save(); buzz('success'); render(); toast('Spread out ' + sp.moves.length + (sp.moves.length === 1 ? ' task' : ' tasks'), () => restore(s));
  };
  function upShell(label, body) {
    return '<div id="home" class="screen ' + ui.anim + '">' + O.patternHtml() + '<div class="page scroll" id="hs" style="padding-bottom:330px"><header class="top"><div class="titles"><span class="lbl acc">' + esc(label) + '</span><h1>Upcoming</h1></div>' + gear + '</header>' + H.upTop() + body + '</div>' + O.wheelHtml() + '</div>';
  }
  H.upcoming = () => (ui.up === 'month' ? monthHtml() : dayHtml());

  function monthHtml() {
    const t = today(), ym = ui.calM || t.slice(0, 7), first = ym + '-01', f = C.fromYmd(first);
    const start = C.addDays(first, -f.getDay()), dim = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), weeks = Math.ceil((f.getDay() + dim) / 7);
    const sel = ui.calDay && ui.calDay.slice(0, 7) === ym ? ui.calDay : (t.slice(0, 7) === ym ? t : first), ev = events(start, C.addDays(start, weeks * 7));
    const count = {}; db().tasks.forEach((x) => { if (!x.done && x.due) count[x.due] = (count[x.due] || 0) + 1; });
    let h = '<div class="calnav"><button type="button" class="round" data-act="calm" data-n="-1" aria-label="The month before">' + svg('back', 18, 2.4) + '</button><b>' + cap(C.MON[f.getMonth()]) + ' ' + f.getFullYear() + '</b><button type="button" class="round" data-act="calm" data-n="1" aria-label="The month after">' + svg('next', 18, 2.4) + '</button></div>' +
      '<div class="cal calw" aria-hidden="true">' + C.DOW.map((d) => '<span>' + d.slice(0, 3) + '</span>').join('') + '</div><div class="cal">';
    for (let i = 0; i < weeks * 7; i++) {
      const d = C.addDays(start, i), k = count[d] || 0, out = d.slice(0, 7) !== ym, dn = C.fromYmd(d).getDate();
      h += '<button type="button" class="calc' + (out ? ' out' : '') + (d === t ? ' today' : '') + (d === sel ? ' sel' : '') + (k >= 8 ? ' heavy' : '') + '" data-act="calday" data-d="' + d + '" aria-label="' + mon3(d) + (k ? ', ' + k + ' tasks' : '') + (ev[d] ? ', ' + ev[d].length + ' events' : '') + '"><span>' + dn + '</span><i style="width:' + (k ? 6 + Math.min(k, 9) * 3 : 0) + 'px"></i>' + (ev[d] ? '<u></u>' : '') + '</button>';
    }
    h += '</div>' + calAsk();
    const tasks = db().tasks.filter((x) => !x.done && x.due === sel).sort(C.sortTasks), es = ev[sel] || [];
    h += '<span class="lbl sec acc">' + cap(C.DOW[C.fromYmd(sel).getDay()]) + ', ' + mon3(sel) + (sel === t ? ' · today' : '') + '</span>';
    if (!tasks.length && !es.length) h += O.emptyHtml('Nothing on this day', 'Tap + and add something for it.');
    else h += '<div class="tasks">' + es.map(evRow).join('') + tasks.map((x, i) => O.rowHtml(x, 'upcoming', i)).join('') + '</div>';
    return upShell(cap(C.MON[f.getMonth()]) + ' ' + f.getFullYear(), h);
  }
  A.calm = (d) => { const ym = ui.calM || today().slice(0, 7); ui.calM = C.addMonths(ym + '-01', +d.n).slice(0, 7); ui.calDay = null; buzz('tick'); render(); };
  A.calday = (d) => { ui.calDay = d.d; if (d.d.slice(0, 7) !== (ui.calM || today().slice(0, 7))) ui.calM = d.d.slice(0, 7); buzz('tick'); render(); };
  A.askcal = () => { try { Native.askCalendar(); } catch (e) { /* ignore */ } };

  // ---------- the day plan: time blocks ----------
  const H0 = 6, H1 = 23, PX = 58;
  const yOf = (m) => Math.round((m - H0 * 60) / 60 * PX);
  function dayHtml() {
    const t = today(), n = now(), d = ui.planDay || t, ev = (events(d, C.addDays(d, 1))[d] || []).filter((e) => !e.all), allDay = (events(d, C.addDays(d, 1))[d] || []).filter((e) => e.all);
    const open = db().tasks.filter((x) => !x.done && (x.due === d || (d === t && x.due && x.due < t))).sort(C.sortTasks);
    const timed = open.filter((x) => x.time && x.due === d), loose = open.filter((x) => !(x.time && x.due === d));
    const planned = timed.reduce((a, x) => a + (x.dur || 30), 0);
    let h = '<div class="calnav"><button type="button" class="round" data-act="pday" data-n="-1" aria-label="The day before">' + svg('back', 18, 2.4) + '</button><b>' + C.dayLabel(d, n) + '</b><button type="button" class="round" data-act="pday" data-n="1" aria-label="The day after">' + svg('next', 18, 2.4) + '</button><span class="pill" style="margin-left:auto">' + (planned ? C.durLabel(planned) + ' planned' : 'Nothing planned') + '</span></div>' + calAsk();
    if (allDay.length) h += '<div class="tasks" style="margin-top:14px">' + allDay.map(evRow).join('') + '</div>';
    h += '<span class="lbl sec' + (loose.length ? ' acc' : '') + '">' + (loose.length ? 'Not planned yet · drag one onto the day' : 'Everything has a time') + '</span>';
    if (loose.length) h += '<div class="chips" id="tray">' + loose.map((x) => '<button type="button" class="chip lo" data-act="open" data-id="' + x.id + '">' + esc(x.title) + '</button>').join('') + '</div>';
    h += '<div class="tl" id="tl" data-d="' + d + '" style="height:' + ((H1 - H0) * PX + 16) + 'px">';
    for (let i = H0; i <= H1; i++) h += '<span class="hr" style="top:' + (yOf(i * 60) - 6) + 'px">' + (i % 12 || 12) + (i < 12 ? ' AM' : ' PM') + '</span><i class="hl" style="top:' + yOf(i * 60) + 'px"></i>';
    ev.forEach((e) => { const s = new Date(e.s), m0 = Math.max(H0 * 60, s.getHours() * 60 + s.getMinutes()), m1 = Math.min(H1 * 60, m0 + Math.max(20, Math.round((e.e - e.s) / 60000))); h += '<div class="blk evb" style="top:' + (yOf(m0) + 2) + 'px;height:' + Math.max(24, yOf(m1) - yOf(m0) - 4) + 'px"><span class="bt">' + svg('cal', 14) + esc(e.t || 'Busy') + '</span><span class="bm">' + evTime(e) + '</span></div>'; });
    timed.forEach((x) => {
      const m0 = Math.max(H0 * 60, Math.min(H1 * 60 - 15, C.mins(x.time))), dur = x.dur || 30, hgt = Math.max(24, Math.round(dur / 60 * PX) - 4);
      h += '<div class="blk' + (x.prio ? ' hi' : '') + (hgt < 44 ? ' one' : '') + '" data-id="' + x.id + '" data-act="open" style="top:' + (yOf(m0) + 2) + 'px;height:' + hgt + 'px"><span class="bt">' + esc(x.title) + '</span><span class="bm">' + C.timeLabel(x.time) + ' · ' + C.durLabel(dur) + '</span><i class="grip" aria-hidden="true"></i></div>';
    });
    if (d === t) { const m = n.getHours() * 60 + n.getMinutes(); if (m >= H0 * 60 && m <= H1 * 60) h += '<i class="nowl" style="top:' + yOf(m) + 'px"></i>'; }
    h += '<i class="mark" id="tlmark" hidden><b></b></i></div>';
    return upShell(cap(C.DOW[C.fromYmd(d).getDay()]) + ' · ' + mon3(d), h);
  }
  A.pday = (d) => { ui.planDay = C.addDays(ui.planDay || today(), +d.n); ui.dayScrolled = false; buzz('tick'); render(); };
  H.after = () => {
    const tl = $('#tl'), hs = $('#hs'); if (!tl || !hs || ui.dayScrolled) return;
    ui.dayScrolled = true;
    const firstB = $('.blk[data-id]', tl), n = now(), m = firstB ? parseInt(firstB.style.top, 10) : yOf(tl.dataset.d === today() ? Math.max(H0 * 60, n.getHours() * 60 - 60) : 8 * 60);
    if (m > 260) hs.scrollTop = tl.offsetTop + m - 230;
  };

  // Dragging on the day plan: a loose task onto the day, a block to another time, or a block's bottom edge to make it longer.
  let drag = null;
  const snap15 = (m) => Math.round(m / 15) * 15;
  function tlMins(y) { const r = $('#tl').getBoundingClientRect(); return Math.max(H0 * 60, Math.min(H1 * 60 - 15, snap15(H0 * 60 + (y - r.top) / PX * 60))); }
  function mark(m, text) { const k = $('#tlmark'); if (!k) return; k.hidden = m == null; if (m != null) { k.style.top = yOf(m) + 'px'; k.firstChild.textContent = text; } }
  function ghost(text, x, y) { const g = document.createElement('div'); g.className = 'dragg'; g.textContent = text; document.body.appendChild(g); moveGhost(g, x, y); return g; }
  function moveGhost(g, x, y) { g.style.left = Math.max(8, Math.min(innerWidth - g.offsetWidth - 8, x - g.offsetWidth / 2)) + 'px'; g.style.top = (y - g.offsetHeight - 14) + 'px'; }
  function edgeScroll(y) { const hs = $('#hs'); if (!hs) return; if (y > innerHeight - 110) hs.scrollTop += 9; else if (y < 150) hs.scrollTop -= 9; }
  document.addEventListener('pointerdown', (e) => {
    if (O.busy() || drag) return;
    const lo = e.target.closest('.chip.lo'), grip = e.target.closest('.grip'), blk = e.target.closest('.blk[data-id]'), kard = e.target.closest('.kard');
    if (lo) drag = { kind: 'tray', id: lo.dataset.id, x: e.clientX, y: e.clientY, el: lo };
    else if (grip) { const t = taskOf(blk.dataset.id); drag = { kind: 'size', id: t.id, x: e.clientX, y: e.clientY, el: blk, dur0: t.dur || 30, on: true }; O.lock = true; blk.classList.add('lift'); buzz('tick'); }
    else if (blk) { drag = { kind: 'move', id: blk.dataset.id, x: e.clientX, y: e.clientY, el: blk }; drag.timer = setTimeout(() => { if (drag && drag.kind === 'move' && !drag.dead) { drag.on = true; O.lock = true; blk.classList.add('lift'); drag.top0 = parseInt(blk.style.top, 10); buzz('heavy'); } }, 300); }
    else if (kard) { drag = { kind: 'card', id: kard.dataset.id, x: e.clientX, y: e.clientY, el: kard }; drag.timer = setTimeout(() => { if (drag && drag.kind === 'card' && !drag.dead) { drag.on = true; O.lock = true; kard.classList.add('from'); drag.g = ghost(taskOf(drag.id).title, drag.x, drag.y); drag.g.classList.add('kg'); buzz('heavy'); } }, 320); }
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    const d = drag; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (d.kind === 'tray') {
      if (!d.on) { if (Math.hypot(dx, dy) < 8) return; d.on = true; O.lock = true; d.g = ghost(taskOf(d.id).title, e.clientX, e.clientY); d.el.classList.add('from'); buzz('heavy'); }
      moveGhost(d.g, e.clientX, e.clientY); edgeScroll(e.clientY);
      const r = $('#tl').getBoundingClientRect(), over = e.clientY > r.top - 6 && e.clientY < r.bottom;
      d.m = over ? tlMins(e.clientY - 20) : null; if (d.m !== d.pm) { d.pm = d.m; if (d.m != null) buzz('tick'); }
      mark(d.m, d.m == null ? '' : C.timeLabel(C.fromMins(d.m)));
    } else if (d.kind === 'move') {
      if (!d.on) { if (Math.hypot(dx, dy) > 9) { clearTimeout(d.timer); d.dead = true; } return; }
      edgeScroll(e.clientY);
      const m = tlMins($('#tl').getBoundingClientRect().top + d.top0 + dy); d.m = m; d.el.style.top = (yOf(m) + 2) + 'px';
      if (m !== d.pm) { d.pm = m; buzz('tick'); } $('.bm', d.el).textContent = C.timeLabel(C.fromMins(m));
    } else if (d.kind === 'size') {
      const dur = Math.max(15, snap15(d.dur0 + dy / PX * 60)); d.dur = dur; d.el.style.height = Math.max(24, Math.round(dur / 60 * PX) - 4) + 'px'; d.el.classList.toggle('one', dur < 50);
      if (dur !== d.pd) { d.pd = dur; buzz('tick'); } $('.bm', d.el).textContent = C.timeLabel(taskOf(d.id).time) + ' · ' + C.durLabel(dur);
    } else if (d.kind === 'card') {
      if (!d.on) { if (Math.hypot(dx, dy) > 9) { clearTimeout(d.timer); d.dead = true; } return; }
      moveGhost(d.g, e.clientX, e.clientY + 30);
      const b = $('#board'); if (e.clientX > innerWidth - 46) b.scrollLeft += 12; else if (e.clientX < 46) b.scrollLeft -= 12;
      const col = $$('.col').find((c) => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
      const key = col ? col.dataset.c : null; if (key !== d.col) { d.col = key; buzz('tick'); $$('.col').forEach((c) => c.classList.toggle('over', c === col)); }
    }
  }, { passive: true });
  function endDrag(e, cancel) {
    const d = drag; drag = null; if (!d) return;
    clearTimeout(d.timer); O.lock = false; if (d.g) d.g.remove();
    if (!d.on) return;
    O.eat(); mark(null);
    const t = taskOf(d.id); if (!t || cancel) { ui.anim = ''; render(); return; }
    const s = snap();
    if (d.kind === 'tray' && d.m != null) { t.due = $('#tl').dataset.d; t.time = C.fromMins(d.m); t.dur = t.dur || 30; if (t.remind == null) t.remind = t.nag ? 0 : db().prefs.lead; save(); buzz('click'); toast('Planned for ' + C.timeLabel(t.time), () => restore(s)); }
    else if (d.kind === 'move' && d.m != null) { t.time = C.fromMins(d.m); save(); buzz('click'); }
    else if (d.kind === 'size' && d.dur) { t.dur = d.dur; save(); buzz('click'); }
    else if (d.kind === 'card' && d.col != null) {
      if (d.col === 'done') { if (!t.done) { buzz('click'); O.complete(t.id); } }
      else { if (t.done) { t.done = null; } t.col = +d.col; save(); buzz('click'); }
    }
    ui.anim = ''; render();
  }
  document.addEventListener('pointerup', (e) => endDrag(e, false));
  document.addEventListener('pointercancel', (e) => endDrag(e, true));

  // ---------- board view ----------
  const colsOf = (l) => (l.cols && l.cols.length ? l.cols : ['To do', 'Doing']);
  function kard(t) { const m = O.metaOf(t, t.list); return '<div class="kard' + (t.done ? ' done' : '') + '" data-id="' + t.id + '" data-act="open" role="button" tabindex="0"><span class="kt">' + esc(t.title) + '</span><span class="rm' + (m.late ? ' late' : '') + '">' + esc(m.text) + '</span>' + (t.prio && !t.done ? '<span class="tag">High</span>' : '') + '</div>'; }
  H.board = (l) => {
    const cols = colsOf(l), open = db().tasks.filter((t) => !t.done && t.list === l.id).sort(C.sortTasks), cut = Date.now() - 14 * 86400000;
    const done = db().tasks.filter((t) => t.done && t.list === l.id && t.done > cut).sort((a, b) => b.done - a.done).slice(0, 20);
    let h = '<div id="home" class="screen ' + ui.anim + '">' + O.patternHtml() + '<div class="page scroll" id="hs" style="padding-bottom:330px"><header class="top"><div class="titles"><span class="lbl acc">Board</span><h1>' + esc(l.name) + '</h1></div><button type="button" class="round" data-act="boardoff" data-id="' + l.id + '" aria-label="Show this board as a list">' + svg('lines') + '</button><button type="button" class="round" data-act="editlist" data-id="' + l.id + '" aria-label="Change this list">' + svg('dots', 20, 3) + '</button>' + gear + '</header><div class="board" id="board">';
    cols.forEach((name, i) => {
      const mine = open.filter((t) => Math.min(t.col || 0, cols.length - 1) === i);
      h += '<div class="col" data-c="' + i + '"><div class="colh"><button type="button" data-act="coledit" data-i="' + i + '" aria-label="Rename the column ' + esc(name) + '">' + esc(name) + '</button><span>' + mine.length + '</span></div>' + (mine.map(kard).join('') || '<div class="slot">Drop a task here</div>') + '</div>';
    });
    h += '<div class="col" data-c="done"><div class="colh"><b>Done</b><span>' + done.length + '</span></div>' + (done.map(kard).join('') || '<div class="slot">Drop a task here to finish it</div>') + '</div><button type="button" class="col addcol" data-act="coladd">' + svg('plus', 20) + 'Column</button></div>' +
      '<p class="tip">Hold a card, then carry it to another column.</p></div>' + O.wheelHtml() + '</div>';
    return h;
  };
  A.boardoff = (d) => { listOf(d.id).board = false; save(); buzz('click'); go('home'); };
  A.coladd = () => { O.openSheet({ kind: 'col', i: -1 }); setTimeout(() => $('#cname') && $('#cname').focus(), 300); };
  A.coledit = (d) => O.openSheet({ kind: 'col', i: +d.i });
  O.SHEETS.col = (s) => { const l = listOf(ui.view), cols = colsOf(l), isNew = s.i < 0; return '<h2>' + (isNew ? 'New column' : 'Rename column') + '</h2><div class="card"><div class="line"><input id="cname" class="tin" aria-label="Column name" placeholder="Column name" maxlength="20" value="' + esc(isNew ? '' : cols[s.i]) + '" enterkeyhint="done"></div></div><button type="button" class="big" style="margin-top:22px" data-act="colsave">Save</button>' + (!isNew && cols.length > 1 ? '<button type="button" class="big ghost" style="margin-top:10px;color:var(--red)" data-act="coldel">Remove this column. Its tasks move to the first one.</button>' : ''); };
  A.colsave = () => { const l = listOf(ui.view), name = $('#cname').value.trim(), s = ui.sheet; if (!name) { toast('Give the column a name'); return; } l.cols = colsOf(l).slice(); if (s.i < 0) l.cols.push(name); else l.cols[s.i] = name; save(); buzz('click'); O.closeSheet(); ui.anim = ''; render(); };
  A.coldel = () => { const l = listOf(ui.view), i = ui.sheet.i; l.cols = colsOf(l).slice(); l.cols.splice(i, 1); db().tasks.forEach((t) => { if (t.list === l.id) { const c = t.col || 0; t.col = c === i ? 0 : c > i ? c - 1 : c; } }); save(); buzz('heavy'); O.closeSheet(); ui.anim = ''; render(); };

  // ---------- habits ----------
  const habitOf = (id) => db().habits.find((h) => h.id === id);
  H.pills = () => { const hs = db().habits, t = today(), k = hs.filter((h) => C.habitKept(h, t)).length; return '<button type="button" class="pill' + (hs.length && k === hs.length ? ' hot' : '') + '" data-act="habits">' + svg('habit', 14, 2.2) + 'Habits' + (hs.length ? ' ' + k + '/' + hs.length : '') + '</button>'; };
  A.habits = () => { buzz('click'); go('habits'); };
  O.SCREENS.habits = () => {
    const hs = db().habits, t = today(), kept = hs.filter((h) => C.habitKept(h, t)).length;
    let h = '<div class="screen ' + ui.anim + '"><div class="page scroll" style="padding-bottom:150px">' + head(hs.length ? kept + ' of ' + hs.length + ' today' : 'Daily check-ins', 'Habits');
    if (!hs.length) h += O.emptyHtml('No habits yet', 'A habit is something you do every day, like a walk or six glasses of water. Each one keeps its own streak, apart from your tasks. Tap + to start one.');
    else {
      h += '<div class="tasks" style="margin-top:18px">' + hs.map((x, i) => {
        const c = (x.log && x.log[t]) || 0, goal = x.goal || 1, on = c >= goal, st = C.habitStreak(x, t);
        let dots = ''; for (let k = 6; k >= 0; k--) dots += '<i class="' + (C.habitKept(x, C.addDays(t, -k)) ? 'on' : '') + '"></i>';
        return '<div class="hab" style="animation-delay:' + i * 40 + 'ms"><button type="button" class="hbtn' + (on ? ' on' : '') + '" data-act="habtap" data-id="' + x.id + '" aria-label="' + (on ? 'Undo ' : goal > 1 ? 'Count one more for ' : 'Mark done: ') + esc(x.name) + '">' + (on ? svg('check', 20, 3.2) : goal > 1 ? c + '/' + goal : '') + '</button><button type="button" class="rb" data-act="habedit" data-id="' + x.id + '"><span class="rt rnd" style="font-weight:600">' + esc(x.name) + '</span><span class="rm' + (st > 1 ? ' late' : '') + '">' + (st > 1 ? st + '-day streak' : x.remind ? 'Reminds you at ' + C.timeLabel(x.remind) : goal > 1 ? 'Tap to count one more' : 'Tap the circle when done') + '</span></button><div class="hweek" aria-hidden="true">' + dots + '</div></div>';
      }).join('') + '</div>';
      const m = C.habitMonth(hs, t); let sq = '';
      for (let i = 0; i < m.total; i++) sq += '<i class="' + (i >= m.days.length ? 'off' : 'l' + m.days[i]) + '"></i>';
      h += '<div class="card" style="margin-top:16px;padding:16px 14px;gap:12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lbl">' + cap(C.MON[now().getMonth()]) + ' so far</span><b class="rnd" style="font-size:14px;color:var(--acctext)">' + (m.pct == null ? '' : m.pct + '% kept') + '</b></div><div class="hmonth" aria-hidden="true">' + sq + '</div><span style="font-size:12px;color:var(--soft)">Brighter squares are days you kept every habit.</span></div>';
    }
    return h + '</div><div class="corner"><button type="button" class="go" data-act="habnew" aria-label="Add a habit">' + svg('plus', 28, 2.6) + '</button></div></div>';
  };
  A.habtap = (d) => {
    const x = habitOf(d.id), t = today(), goal = x.goal || 1; x.log = x.log || {};
    const c = x.log[t] || 0; if (c >= goal) delete x.log[t]; else x.log[t] = c + 1;
    const all = db().habits.every((q) => C.habitKept(q, t));
    save(); buzz(C.habitKept(x, t) ? 'success' : 'click'); ui.anim = ''; render();
    if (all && C.habitKept(x, t) && db().habits.length > 1) toast('Every habit kept today');
  };
  A.habnew = () => { O.openSheet({ kind: 'habit', id: null, goal: 1, remind: '' }); setTimeout(() => $('#hname') && $('#hname').focus(), 300); };
  A.habedit = (d) => { const x = habitOf(d.id); O.openSheet({ kind: 'habit', id: x.id, goal: x.goal || 1, remind: x.remind || '' }); };
  O.SHEETS.habit = (s) => { const x = s.id ? habitOf(s.id) : null; return '<h2>' + (x ? 'Change habit' : 'New habit') + '</h2><div class="card"><div class="line"><input id="hname" class="tin" aria-label="Habit name" placeholder="Walk 20 minutes" maxlength="40" value="' + esc(s.name != null ? s.name : x ? x.name : '') + '" enterkeyhint="done"></div><div class="line"><span class="k">Times a day</span><span class="v">' + O.seg('hgoal', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6'], [8, '8']], s.goal) + '</span></div><div class="line"><span class="k">Remind me at</span><span class="v' + (s.remind ? '' : ' off') + '">' + (s.remind ? C.timeLabel(s.remind) : 'No reminder') + '</span><input type="time" id="hremind" aria-label="Remind me at" value="' + esc(s.remind) + '"></div>' + (s.remind ? '<div class="line"><button type="button" class="k" data-act="hnoremind" style="color:var(--acctext);font-weight:600">Clear the reminder</button></div>' : '') + '</div><button type="button" class="big" style="margin-top:22px" data-act="hsave">Save</button>' + (x ? '<button type="button" class="big ghost" style="margin-top:10px;color:var(--red)" data-act="hdel">Delete this habit and its streak</button>' : ''); };
  const keepName = (id) => { const el = $(id); if (el) ui.sheet.name = el.value; };
  A.hgoal = (d) => { keepName('#hname'); ui.sheet.goal = +d.v; buzz('tick'); O.renderSheet(); };
  A.hnoremind = () => { keepName('#hname'); ui.sheet.remind = ''; O.renderSheet(); };
  A.hsave = () => { const s = ui.sheet, name = $('#hname').value.trim(); if (!name) { toast('Give the habit a name'); return; } let x = s.id ? habitOf(s.id) : null; if (!x) { x = { id: uid(), log: {}, made: Date.now() }; db().habits.push(x); } x.name = name; x.goal = s.goal; x.remind = s.remind || null; save(); buzz('click'); O.closeSheet(); ui.anim = ''; render(); };
  A.hdel = () => { const s = snap(), hs = JSON.stringify(db().habits), id = ui.sheet.id; db().habits = db().habits.filter((x) => x.id !== id); save(); buzz('heavy'); O.closeSheet(); render(); toast('Habit deleted', () => { db().habits = JSON.parse(hs); restore(s); }); };

  // ---------- routines ----------
  const routineOf = (id) => db().routines.find((r) => r.id === id);
  function runRoutine(r, quiet) {
    const t = today(), s = snap();
    r.items.forEach((title, i) => O.newTask({ title: title, list: listOf(r.list) ? r.list : null, due: t, made: Date.now() + i }));
    r.last = t; save();
    if (!quiet) { buzz('success'); toast('Added ' + r.items.length + (r.items.length === 1 ? ' task' : ' tasks') + ' for today', () => { r.last = null; restore(s); }); }
  }
  // Routines with a schedule add themselves the first time the app is opened on their day.
  H.tick = () => { const t = today(); db().routines.forEach((r) => { if (r.items && r.items.length && C.routineDue(r, t)) runRoutine(r, true); }); };
  A.routines = () => { buzz('click'); go('routines'); };
  O.SCREENS.routines = () => {
    const rs = db().routines;
    let h = '<div class="screen ' + ui.anim + '"><div class="page scroll" style="padding-bottom:150px">' + head('One tap adds the whole set', 'Routines');
    if (!rs.length) h += O.emptyHtml('No routines yet', 'A routine is a set of tasks you add together, like opening up on Monday or a monthly stock check. Add it with one tap, or let it add itself on its day. Tap + to make one.');
    else h += '<div class="rgrid">' + rs.map((r, i) => { const l = listOf(r.list); return '<div class="rcard" style="animation-delay:' + i * 40 + 'ms"><button type="button" class="rb" data-act="redit" data-id="' + r.id + '"><span style="color:var(--acctext)">' + svg(l ? l.icon || 'routine' : 'routine') + '</span><span class="rt rnd" style="font-weight:600;font-size:16px">' + esc(r.name) + '</span><span class="rm" style="white-space:normal;line-height:1.35">' + r.items.length + (r.items.length === 1 ? ' task' : ' tasks') + ' · ' + C.routineLabel(r) + '</span></button><button type="button" class="chip ' + (i === 0 ? 'solid' : '') + '" data-act="rrun" data-id="' + r.id + '">Add now</button></div>'; }).join('') + '</div>';
    return h + '</div><div class="corner"><button type="button" class="go" data-act="rnew" aria-label="Make a routine">' + svg('plus', 28, 2.6) + '</button></div></div>';
  };
  A.rrun = (d) => { runRoutine(routineOf(d.id), false); ui.view = 'today'; go('home', 'back'); };
  A.rnew = () => { O.openSheet({ kind: 'routine', id: null, unit: 'none', dow: now().getDay(), list: listOf(ui.view) ? ui.view : '' }); setTimeout(() => $('#rname') && $('#rname').focus(), 300); };
  A.redit = (d) => { const r = routineOf(d.id); O.openSheet({ kind: 'routine', id: r.id, unit: r.when ? r.when.unit : 'none', dow: r.when && r.when.dow != null ? r.when.dow : 1, list: r.list || '' }); };
  O.SHEETS.routine = (s) => {
    const r = s.id ? routineOf(s.id) : null, units = [['none', 'Only when I tap'], ['day', 'Every day'], ['weekday', 'Every weekday'], ['week', 'Every week'], ['month', 'The 1st of each month']];
    return '<h2>' + (r ? 'Change routine' : 'New routine') + '</h2><div class="card"><div class="line"><input id="rname" class="tin" aria-label="Routine name" placeholder="Monday open" maxlength="30" value="' + esc(s.name != null ? s.name : r ? r.name : '') + '"></div></div>' +
      '<span class="lbl">Its tasks, one on each line</span><textarea class="note" id="ritems" aria-label="Its tasks, one on each line" placeholder="Unlock the shop&#10;Check the voicemail&#10;Print the day sheet" style="min-height:120px">' + esc(s.items != null ? s.items : r ? r.items.join('\n') : '') + '</textarea>' +
      '<div class="card" style="margin-top:12px"><div class="line"><span class="k">Goes in</span><span class="v">' + esc(listOf(s.list) ? listOf(s.list).name : 'Inbox') + '</span><select id="rlist" aria-label="Goes in"><option value="">Inbox</option>' + db().lists.map((l) => '<option value="' + l.id + '"' + (l.id === s.list ? ' selected' : '') + '>' + esc(l.name) + '</option>').join('') + '</select></div>' +
      '<div class="line"><span class="k">Adds itself</span><span class="v">' + units.find((u) => u[0] === s.unit)[1] + '</span><select id="runit" aria-label="Adds itself">' + units.map((u) => '<option value="' + u[0] + '"' + (u[0] === s.unit ? ' selected' : '') + '>' + u[1] + '</option>').join('') + '</select></div>' +
      (s.unit === 'week' ? '<div class="line"><span class="k">On</span><span class="v">' + cap(C.DOW[s.dow]) + '</span><select id="rdow" aria-label="On">' + C.DOW.map((d, i) => '<option value="' + i + '"' + (i === s.dow ? ' selected' : '') + '>' + cap(d) + '</option>').join('') + '</select></div>' : '') + '</div>' +
      (s.unit !== 'none' ? '<p class="tip" style="margin:10px 4px 0">It adds itself the first time you open the app that day.</p>' : '') +
      '<button type="button" class="big" style="margin-top:22px" data-act="rsave">Save</button>' + (r ? '<button type="button" class="big ghost" style="margin-top:10px;color:var(--red)" data-act="rdel">Delete this routine</button>' : '');
  };
  const keepRoutine = () => { keepName('#rname'); if ($('#ritems')) ui.sheet.items = $('#ritems').value; };
  A.rsave = () => {
    const s = ui.sheet, name = $('#rname').value.trim(), items = $('#ritems').value.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!name) { toast('Give the routine a name'); return; } if (!items.length) { toast('Add at least one task'); return; }
    let r = s.id ? routineOf(s.id) : null; if (!r) { r = { id: uid(), last: today() }; db().routines.push(r); }
    r.name = name; r.items = items; r.list = s.list || null; r.when = s.unit === 'none' ? null : { unit: s.unit, dow: s.unit === 'week' ? s.dow : null };
    save(); buzz('click'); O.closeSheet(); ui.anim = ''; render();
  };
  A.rdel = () => { const keep = JSON.stringify(db().routines), id = ui.sheet.id; db().routines = db().routines.filter((r) => r.id !== id); save(); buzz('heavy'); O.closeSheet(); render(); toast('Routine deleted', () => { db().routines = JSON.parse(keep); save(); render(); }); };

  // ---------- scan a list ----------
  H.addExtras = () => '<div class="chips" style="margin-top:18px"><button type="button" class="chip" data-act="scan">' + svg('camera', 16) + 'Scan a list</button><button type="button" class="chip" data-act="routines">' + svg('routine', 16) + 'Routines</button></div>';
  A.scan = () => { if (!Native || !Native.scan) { toast('Scanning works in the phone app'); return; } O.openSheet({ kind: 'scan' }); };
  O.SHEETS.scan = () => '<h2>Scan a list</h2><p class="tip" style="margin:0 4px 18px;font-size:14px">Take a photo of a list and each line becomes a task. Printed and neat writing read best. The photo is read on this phone and never leaves it.</p><button type="button" class="big" data-act="scango" data-m="camera">' + svg('camera', 22) + 'Take a photo</button><button type="button" class="big ghost" style="margin-top:10px" data-act="scango" data-m="gallery">Pick a photo I already have</button>';
  A.scango = (d) => { O.closeSheet(); try { Native.scan(d.m); } catch (e) { toast('Could not open the camera'); } };
  O.SCREENS.scan = () => {
    const sc = ui.scan || { lines: [], list: '' }, n = sc.lines.filter((x) => x.on).length;
    return '<div class="screen ' + ui.anim + '"><div class="page scroll" style="padding-bottom:150px">' + head('Photo to tasks', 'Found ' + sc.lines.length + (sc.lines.length === 1 ? ' line' : ' lines')) +
      '<span class="lbl sec">Tap any line you don\'t want</span><div class="card">' + sc.lines.map((x, i) => '<div class="step' + (x.on ? '' : ' on') + '"><button type="button" class="chk' + (x.on ? ' on' : '') + '" data-act="scantog" data-i="' + i + '" aria-pressed="' + x.on + '" aria-label="' + esc(x.t) + '"><i>' + svg('check', 11, 4) + '</i></button><span class="st">' + esc(x.t) + '</span></div>').join('') + '</div>' +
      '<span class="lbl sec">Add them to</span><div class="chips">' + [['', 'Inbox']].concat(db().lists.map((l) => [l.id, l.name])).map((l) => '<button type="button" class="chip sm' + (sc.list === l[0] ? ' on' : '') + '" data-act="scanlist" data-v="' + l[0] + '" aria-pressed="' + (sc.list === l[0]) + '">' + esc(l[1]) + '</button>').join('') + '</div></div>' +
      '<div class="corner"><span class="lbl acc">' + (n ? 'Add ' + n : 'None picked') + '</span><button type="button" class="go" data-act="scanadd" aria-label="Add ' + n + ' tasks"' + (n ? '' : ' disabled') + '>' + svg('check', 28, 3) + '</button></div></div>';
  };
  A.scantog = (d) => { const x = ui.scan.lines[+d.i]; x.on = !x.on; buzz('tick'); ui.anim = ''; render(); };
  A.scanlist = (d) => { ui.scan.list = d.v; buzz('tick'); ui.anim = ''; render(); };
  A.scanadd = () => { const sc = ui.scan, picked = sc.lines.filter((x) => x.on); picked.forEach((x, i) => O.newTask({ title: x.t, list: sc.list || null, made: Date.now() + i })); save(); buzz('success'); ui.view = sc.list || 'inbox'; ui.scan = null; go('home', 'back'); toast('Added ' + picked.length + (picked.length === 1 ? ' task' : ' tasks')); };

  // ---------- on a task: a place and attached files ----------
  const placeOf = (id) => db().places.find((p) => p.id === id);
  H.detail = (t) => {
    const p = placeOf(t.place), files = t.files || [], needs = t.place && Native && Native.canPlace && !Native.canPlace();
    return '<div class="card" style="margin-top:8px"><div class="line"><span class="k">' + svg('pin', 18) + '<span>Place<span class="sub">Reminds you when you get there</span></span></span><span class="v' + (p ? '' : ' off') + '">' + esc(p ? p.name : 'None') + '</span><select id="dplace" aria-label="Place"><option value="">None</option>' + db().places.map((x) => '<option value="' + x.id + '"' + (x.id === t.place ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '<option value="+">Save a new place…</option></select></div>' +
      (needs ? '<div class="line"><span class="k" style="color:var(--acctext)">Needs location allowed all the time</span><span class="v"><button type="button" class="chip sm on" data-act="askplace">Allow</button></span></div>' : '') + '</div>' +
      '<span class="lbl sec">Attached</span><div class="chips">' + files.map((f, i) => '<span class="chip fchip"><button type="button" data-act="fileopen" data-i="' + i + '">' + svg(/^image\//.test(f.mime || '') ? 'camera' : 'file', 16) + '<span>' + esc(f.name) + '</span></button><button type="button" class="fx" data-act="filedel" data-i="' + i + '" aria-label="Remove ' + esc(f.name) + '">' + svg('x', 14) + '</button></span>').join('') + '<button type="button" class="chip" data-act="attach" style="animation:none">' + svg('clip', 16) + 'Attach a file or photo</button></div>';
  };
  A.attach = () => { if (!Native || !Native.attach) { toast('Attaching works in the phone app'); return; } try { Native.attach(); } catch (e) { toast('Could not open the file picker'); } };
  A.fileopen = (d) => { const f = (taskOf(ui.task).files || [])[+d.i]; try { Native.openFile(f.uri); } catch (e) { toast('Could not open it'); } };
  A.filedel = (d) => { const t = taskOf(ui.task); t.files.splice(+d.i, 1); save(); buzz('tick'); ui.anim = ''; render(); };
  A.askplace = () => { try { Native.askPlace(); } catch (e) { /* ignore */ } };
  O.SHEETS.place = (s) => '<h2>Save a place</h2><div class="card"><div class="line"><input id="pname" class="tin" aria-label="Place name" placeholder="The shop" maxlength="24" value="' + esc(s.name || '') + '" enterkeyhint="done"></div></div><p class="tip" style="margin:12px 4px 0">Stand where you want to be reminded, then save. The spot is kept on this phone only.</p><button type="button" class="big" style="margin-top:18px" data-act="placehere"' + (s.busy ? ' disabled' : '') + '>' + svg('pin', 22) + (s.busy ? 'Finding where you are…' : 'Save where I am now') + '</button>' +
    (db().places.length ? '<span class="lbl">Saved places</span><div class="card">' + db().places.map((p) => '<div class="line"><span class="k" style="color:var(--text)">' + esc(p.name) + '</span><span class="v"><button type="button" class="round" style="border:0;background:none" data-act="placedel" data-id="' + p.id + '" aria-label="Forget ' + esc(p.name) + '">' + svg('trash', 18) + '</button></span></div>').join('') + '</div>' : '');
  A.placehere = () => { const name = $('#pname').value.trim(); if (!name) { toast('Give the place a name'); return; } if (!Native || !Native.locate) { toast('Places work in the phone app'); return; } ui.sheet.name = name; ui.sheet.busy = true; O.renderSheet(); try { Native.locate(); } catch (e) { ui.sheet.busy = false; O.renderSheet(); } };
  A.placedel = (d) => { keepName('#pname'); db().places = db().places.filter((p) => p.id !== d.id); db().tasks.forEach((t) => { if (t.place === d.id) t.place = null; }); save(); buzz('heavy'); O.renderSheet(); };

  document.addEventListener('change', (e) => {
    const id = e.target.id, v = e.target.value, s = ui.sheet;
    if (id === 'dplace') { const t = taskOf(ui.task); if (v === '+') { O.openSheet({ kind: 'place', task: t.id }); setTimeout(() => $('#pname') && $('#pname').focus(), 300); return; } t.place = v || null; save(); buzz('click'); ui.anim = ''; render(); if (v && Native && Native.canPlace && !Native.canPlace()) A.askplace(); }
    else if (id === 'hremind' && s) { keepName('#hname'); s.remind = v || ''; O.renderSheet(); }
    else if ((id === 'runit' || id === 'rdow' || id === 'rlist') && s) { keepRoutine(); if (id === 'runit') s.unit = v; else if (id === 'rdow') s.dow = +v; else s.list = v; O.renderSheet(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; const id = e.target.id; if (id === 'cname') A.colsave(); else if (id === 'hname') A.hsave(); else if (id === 'pname') A.placehere(); else return; e.preventDefault(); });

  // ---------- what goes to the phone side ----------
  H.sync = (payload, n) => {
    const t = C.ymd(n);
    db().habits.forEach((h) => {
      if (!h.remind) return;
      const p = h.remind.split(':').map(Number), at = new Date(n); at.setHours(p[0], p[1], 0, 0);
      if (at <= n || C.habitKept(h, t)) at.setDate(at.getDate() + 1);
      payload.rem.push({ id: 'h:' + h.id, title: h.name, sub: 'Habit', at: at.getTime(), due: at.getTime(), nag: false, daily: true });
    });
    payload.rem.sort((a, b) => a.at - b.at);
    payload.geo = db().tasks.filter((x) => !x.done && placeOf(x.place)).slice(0, 90).map((x) => { const p = placeOf(x.place); return { id: x.id, title: x.title, place: p.name, lat: p.lat, lng: p.lng }; });
  };
  H.action = (a) => {
    if (String(a.id).indexOf('h:') !== 0) return false;
    const h = habitOf(a.id.slice(2)); if (h && a.act === 'done') { h.log = h.log || {}; h.log[today()] = h.goal || 1; }
    return true;
  };

  // ---------- what the phone side calls back ----------
  const App = window.App;
  App.scanned = (json) => { let lines = []; try { lines = C.cleanLines(JSON.parse(json)); } catch (e) { lines = []; } if (!lines.length) { toast("Couldn't find any writing in that photo"); return; } ui.scan = { lines: lines.map((t) => ({ t: t, on: true })), list: listOf(ui.view) ? ui.view : '' }; go('scan'); };
  App.attached = (json) => { let f = null; try { f = JSON.parse(json); } catch (e) { f = null; } const t = taskOf(ui.task); if (!f || !t) return; t.files = t.files || []; t.files.push({ uri: f.uri, name: f.name || 'File', mime: f.mime || '' }); save(); buzz('click'); ui.anim = ''; render(); };
  App.located = (json) => {
    let p = null; try { p = JSON.parse(json); } catch (e) { p = null; }
    const s = ui.sheet; if (!s || s.kind !== 'place') return;
    if (!p || !p.ok) { s.busy = false; O.renderSheet(); toast(p && p.why === 'denied' ? 'Location is not allowed for this app' : 'Could not find where you are. Try again outside.'); return; }
    const pl = { id: uid(), name: s.name, lat: p.lat, lng: p.lng }; db().places.push(pl);
    const t = taskOf(s.task); if (t) t.place = pl.id;
    save(); buzz('success'); O.closeSheet(); ui.anim = ''; render(); toast('Saved ' + pl.name);
    if (Native && Native.canPlace && !Native.canPlace()) A.askplace();
  };
  App.calResult = () => { Object.keys(evCache).forEach((k) => delete evCache[k]); ui.anim = ''; render(); };
  App.placeResult = (ok) => { ui.anim = ''; render(); toast(ok ? 'Place reminders are on' : 'Place reminders need location allowed all the time'); O.save(); };

  O.boot();
})();
