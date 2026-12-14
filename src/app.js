// Orbit To-Do: the screens. Today and the thumb wheel, adding a task by typing it the way you'd say it, holding a task
// for its petals, swipes, task details, the focus timer, the week ahead, search, the week's numbers and settings.
// Everything is kept on the phone. The phone side (android/java) handles reminders, the widget and vibration.
(function () {
  'use strict';
  const C = window.CORE, P = window.PALETTES, Native = window.Native || null;
  const BUILD = '__BUILD__';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => (window.__now ? new Date(window.__now) : new Date());
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  const IC = {
    plus: 'M12 5v14 M5 12h14', check: 'M5 12.5l4.5 4.5L19 7', back: 'M15 5l-7 7 7 7', x: 'M6 6l12 12 M18 6L6 18', next: 'M9 5l7 7-7 7',
    inbox: 'M4 13l2.5-8h11L20 13v6H4z M4 13h5a3 3 0 0 0 6 0h5',
    sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5',
    cal: 'M5 6h14v14H5z M5 10h14 M9 3v4 M15 3v4', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M16.5 16.5L20 20',
    work: 'M4 8h16v11H4z M9 8V5h6v3 M4 13h16', home: 'M4 11l8-7 8 7 M6 10v10h12V10', cart: 'M3 4h3l2.5 11h9L20 7H7 M9.5 19.5v.5 M17 19.5v.5',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', tag: 'M4 4h7l9 9-7 7-9-9z M8.5 8.5h.5', star: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z',
    heart: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3.5A5 5 0 0 1 21 11c-2 4.5-9 9-9 9z', truck: 'M3 7h11v9H3z M14 10h4l3 3v3h-7z M7 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4z M17 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    wrench: 'M14.5 6.5a4 4 0 0 0 5 5L11 20l-3-3z M5 19l3-3', book: 'M5 4h13v16H5z M9 4v16', money: 'M3 7h18v10H3z M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M12 2v3 M12 19v3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M2 12h3 M19 12h3 M4.9 19.1L7 17 M17 7l2.1-2.1',
    clock: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z M12 8v4l3 2', flag: 'M6 21V4 M6 5h11l-2 4 2 4H6', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4z M10 21h4',
    repeat: 'M4 12a8 8 0 0 1 14-5l2 2 M20 4v5h-5 M20 12a8 8 0 0 1-14 5l-2-2 M4 20v-5h5', trash: 'M5 7h14 M9 7V4h6v3 M7 7l1 13h8l1-13',
    folder: 'M4 7h6l2 2h8v10H4z', focus: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z', tomorrow: 'M4 12h14 M13 6l6 6-6 6',
    list: 'M9 6h11 M9 12h11 M9 18h11 M4 6h.5 M4 12h.5 M4 18h.5', note: 'M4 20l1-4L16 5l3 3L8 19z M14 7l3 3', flame: 'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9z',
    warn: 'M12 7v6 M12 17v.5', dots: 'M5 12h.5 M12 12h.5 M19 12h.5', pause: 'M9 6v12 M15 6v12', play: 'M8 5l11 7-11 7z', skip: 'M6 6l8 6-8 6z M18 6v12',
    up: 'M12 19V5 M6 11l6-6 6 6', share: 'M12 15V4 M8 8l4-4 4 4 M5 13v6h14v-6', chart: 'M5 20V10 M12 20V4 M19 20v-7', board: 'M4 5h4.5v14H4z M10 5h4.5v9H10z M16 5h4v11h-4z'
  };
  const LIST_ICONS = ['tag', 'work', 'home', 'cart', 'truck', 'wrench', 'money', 'book', 'heart', 'star', 'moon', 'folder'];
  const svg = (name, size, sw) => '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[name] + '"></path></svg>';

  // ---------- what is kept ----------
  const KEY = 'orbit-todo';
  const blank = () => ({ v: 1, tasks: [], lists: [], log: [], recent: [], focus: null, habits: [], routines: [], places: [],
    prefs: { haptics: 'light', side: 'right', theme: { auto: true, month: 0, pattern: true }, lead: 15, nagEvery: 5, quietAt: '22:00', nagLoud: false } });
  let db = blank();
  const H = {}; // extra screens (more.js) hook in here
  const ui = { screen: 'home', view: 'today', day: null, task: null, sheet: null, q: '', sf: 'all', add: '', rot: 0, anim: 'enter', up: 'week' };

  function seed() {
    const t = C.ymd(now());
    db.lists = [{ id: 'work', name: 'Work', icon: 'work' }, { id: 'home', name: 'Home', icon: 'home' }, { id: 'errands', name: 'Errands', icon: 'cart' }];
    const mk = (title, extra) => Object.assign({ id: uid(), title: title, list: null, due: t, time: null, prio: 0, remind: null, repeat: null, nag: false, steps: [], note: '', done: null, made: Date.now() + db.tasks.length }, extra || {});
    db.tasks = [
      mk('Tap the circle to check me off'),
      mk('Swipe me right to finish, left for tomorrow'),
      mk('Hold me to see more choices'),
      mk('Tap + and type: call Sam tomorrow 9am #work', { prio: 1 }),
      mk('Tap me to add steps, a note or a reminder', { steps: [{ t: 'Open this task', done: false }, { t: 'Add a step of your own', done: false }] })
    ];
  }
  function load() {
    let raw = null;
    try { raw = Native && Native.load ? Native.load() : localStorage.getItem(KEY); } catch (e) { /* start fresh */ }
    let got = null;
    try { got = raw ? JSON.parse(raw) : null; } catch (e) { got = null; }
    if (got && Array.isArray(got.tasks)) {
      db = Object.assign(blank(), got);
      db.prefs = Object.assign(blank().prefs, got.prefs || {});
      db.prefs.theme = Object.assign(blank().prefs.theme, (got.prefs && got.prefs.theme) || {});
    } else { seed(); save(); }
  }
  let syncT = 0;
  function save() {
    const cut = C.addDays(C.ymd(now()), -400);
    if (db.log.length && db.log[0].d < cut) db.log = db.log.filter((l) => l.d >= cut);
    const s = JSON.stringify(db);
    try { if (Native && Native.save) Native.save(s); else localStorage.setItem(KEY, s); } catch (e) { /* keep going */ }
    clearTimeout(syncT); syncT = setTimeout(sync, 150);
  }
  // Hands the phone side what it needs for reminders and the widget.
  function sync() {
    if (!Native || !Native.sync) return;
    const n = now(), today = C.ymd(n), lim = C.addDays(today, 7);
    const pal = P.THEMES.map((t) => [t.bg, t.chip, t.chipb, t.dock, t.acc, t.on, t.soft, t.muted]);
    const w = db.tasks.filter((t) => !t.done && t.due && t.due <= lim).sort(C.sortTasks).slice(0, 40).map((t) => ({ id: t.id, t: t.title, d: t.due, tm: t.time || '', p: t.prio ? 1 : 0 }));
    const payload = { rem: C.reminders(db.tasks, n, db.prefs), w: w, done: { d: today, n: db.log.filter((l) => l.d === today).length }, pal: pal, theme: db.prefs.theme };
    if (H.sync) H.sync(payload, n);
    try { Native.sync(JSON.stringify(payload)); } catch (e) { /* keep going */ }
  }
  function buzz(kind) { if (db.prefs.haptics !== 'off' && Native && Native.haptic) { try { Native.haptic(kind || 'tick', db.prefs.haptics); } catch (e) { /* ignore */ } } }

  // ---------- colors that follow the month ----------
  let themeKey = '';
  function theme() { return P.themeFor(db.prefs.theme, now()); }
  function applyTheme() {
    const t = theme(), st = document.documentElement.style;
    ['bg', 'disc', 'ring', 'dash', 'chip', 'chipb', 'dock', 'muted', 'soft', 'acc', 'acctext', 'on', 'glow'].forEach((k) => st.setProperty('--' + k, t[k]));
    if (themeKey !== t.key) { themeKey = t.key; try { if (Native && Native.bars) Native.bars(t.bg); } catch (e) { /* ignore */ } }
  }
  function patternHtml() {
    if (!db.prefs.theme.pattern) return '';
    return '<div class="pattern">' + P.pattern(theme(), innerWidth).map((s) => '<svg width="' + s.size + '" height="' + s.size + '" viewBox="0 0 24 24" style="left:' + s.x + 'px;top:' + s.y + 'px;opacity:' + s.op + ';rotate:' + s.rot + 'deg" aria-hidden="true">' + s.inner + '</svg>').join('') + '</div>';
  }
  function midnight() {
    const n = new Date(), next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 2);
    setTimeout(() => { applyTheme(); if (H.tick) H.tick(); render(); sync(); midnight(); }, Math.min(next - n, 2147000000));
  }

  // ---------- tasks ----------
  const taskOf = (id) => db.tasks.find((t) => t.id === id);
  const listOf = (id) => db.lists.find((l) => l.id === id);
  const snap = () => JSON.stringify({ tasks: db.tasks, log: db.log, lists: db.lists });
  function restore(s) { const o = JSON.parse(s); db.tasks = o.tasks; db.log = o.log; db.lists = o.lists; save(); render(); }
  function newTask(f) {
    const t = Object.assign({ id: uid(), title: '', list: null, due: null, time: null, prio: 0, remind: null, repeat: null, nag: false, steps: [], note: '', done: null, made: Date.now() }, f);
    db.tasks.push(t); return t;
  }
  // Finishing a task. A repeating task moves to its next date instead of leaving the list.
  function finish(t) {
    const n = now(), today = C.ymd(n);
    db.log.push({ d: today, list: t.list || '', late: C.isLate(t, n) ? 1 : 0 });
    if (t.repeat) { t.due = C.nextDue(t, today); (t.steps || []).forEach((s) => { s.done = false; }); return 'Done. Next: ' + C.dayLabel(t.due, n); }
    t.done = Date.now();
    return 'Done';
  }
  function leftToday() { const n = now(); return db.tasks.filter((t) => !t.done && C.inView(t, 'today', n)).length; }
  function complete(id, quiet) {
    const t = taskOf(id); if (!t) return;
    const s = snap(), before = leftToday(), msg = finish(t);
    if (db.focus && db.focus.id === id) db.focus = null;
    save();
    if (!quiet) toast(msg, () => restore(s));
    if (before > 0 && leftToday() === 0) party();
  }
  function tomorrow(id) {
    const t = taskOf(id); if (!t) return;
    const s = snap(), today = C.ymd(now());
    t.due = C.addDays(t.due && t.due > today ? t.due : today, 1);
    save(); toast('Moved to ' + C.dayLabel(t.due, now()).toLowerCase(), () => restore(s));
  }
  function snooze(id, mins) {
    const t = taskOf(id); if (!t) return;
    const s = snap(), d = new Date(now().getTime() + mins * 60000);
    t.due = C.ymd(d); t.time = C.hm(d); if (t.remind == null || t.remind > 0) t.remind = 0;
    save(); toast('Snoozed to ' + C.timeLabel(t.time), () => restore(s));
  }
  function remove(id) {
    const s = snap(); db.tasks = db.tasks.filter((t) => t.id !== id);
    if (db.focus && db.focus.id === id) db.focus = null;
    save(); toast('Deleted', () => restore(s));
  }
  // What the phone did while the app was closed (buttons on a reminder, the widget's circles).
  function applyActions() {
    let list = [];
    try { list = Native && Native.takeActions ? JSON.parse(Native.takeActions() || '[]') : []; } catch (e) { list = []; }
    list.forEach((a) => {
      if (H.action && H.action(a)) return;
      const t = taskOf(a.id); if (!t || t.done) return;
      if (a.act === 'done') finish(t);
      else if (a.act === 'tomorrow') { const today = C.ymd(now()); t.due = C.addDays(t.due && t.due > today ? t.due : today, 1); }
      else if (a.act === 'snooze' && a.at) { const d = new Date(a.at); t.due = C.ymd(d); t.time = C.hm(d); t.remind = 0; }
    });
    if (list.length) save();
  }

  // ---------- small pieces ----------
  let toastT = 0;
  function toast(msg, undo) {
    const el = $('#toast'); clearTimeout(toastT);
    el.className = 'toast' + (ui.screen === 'home' ? '' : ' up'); el.hidden = false;
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" data-act="undo">Undo</button>' : '');
    toast.undo = undo || null;
    toastT = setTimeout(() => { el.classList.add('bye'); setTimeout(() => { el.hidden = true; }, 240); }, undo ? 4200 : 2200);
  }
  // All of today's tasks done: the month's shapes burst out of the progress ring.
  function party() {
    buzz('success');
    const t = theme(), box = document.createElement('div'); box.className = 'party';
    const o = $('.prog'), r = o ? o.getBoundingClientRect() : { left: innerWidth / 2, top: 120, width: 0, height: 0 };
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    let h = '';
    for (let i = 0; i < 28; i++) {
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 230, size = 12 + Math.random() * 18, two = i % 3 === 0;
      const inner = (P.MOTIFS[two ? t.motif2 : t.motif] || '').split('{c}').join(two ? t.mcol2 : t.mcol);
      h += '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" style="left:' + (x - size / 2) + 'px;top:' + (y - size / 2) + 'px;--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d + 80) + 'px;--rot:' + Math.round(Math.random() * 400 - 200) + 'deg;animation-delay:' + (i * 12) + 'ms">' + inner + '</svg>';
    }
    box.innerHTML = h; document.body.appendChild(box);
    setTimeout(() => box.remove(), 2200);
  }
  function lateLabel(t, n) {
    const today = C.ymd(n);
    if (t.due < today) { const d = C.dayLabel(t.due, n); return 'Overdue since ' + (d === 'Yesterday' ? 'yesterday' : d); }
    return 'Was due ' + C.timeLabel(t.time);
  }
  function metaOf(t, view) {
    const n = now(), today = C.ymd(n), late = C.isLate(t, n) && !t.done, m = [];
    if (t.done) m.push('Done');
    else if (late) m.push(lateLabel(t, n));
    else if (t.due) m.push(view === 'today' && t.due === today ? (t.time ? C.timeLabel(t.time) : 'Any time') : view === 'upcoming' ? (t.time ? C.timeLabel(t.time) : 'Any time') : C.whenLabel(t, n));
    else m.push('No date');
    if (t.repeat) m.push(C.repeatLabel(t.repeat));
    const l = listOf(t.list); if (l && view !== t.list) m.push(l.name);
    if (t.steps && t.steps.length) m.push(t.steps.filter((s) => s.done).length + '/' + t.steps.length + ' steps');
    return { text: m.join(' · '), late: late };
  }
  function rowHtml(t, view, i, titleHtml) {
    const m = metaOf(t, view);
    return '<div class="rw" data-id="' + t.id + '"><div class="sw r">' + svg('check', 20, 3) + 'Done</div><div class="sw l">Tomorrow' + svg('tomorrow', 20, 2.4) + '</div>' +
      '<div class="row' + (t.done ? ' done' : '') + '" data-id="' + t.id + '" style="animation-delay:' + Math.min(i || 0, 10) * 35 + 'ms">' +
      '<button type="button" class="chk" data-act="toggle" data-id="' + t.id + '" aria-label="' + (t.done ? 'Mark not done: ' : 'Mark done: ') + esc(t.title) + '"><i>' + svg('check', 12, 4) + '</i></button>' +
      '<button type="button" class="rb" data-act="open" data-id="' + t.id + '"><span class="rt">' + (titleHtml || esc(t.title)) + '</span><span class="rm' + (m.late ? ' late' : '') + '">' + (t.nag && !t.done ? svg('bell', 12, 2.4) : '') + esc(m.text) + '</span></button>' +
      (t.prio && !t.done ? '<span class="tag">High</span>' : '') + '</div></div>';
  }

  // ---------- the wheel ----------
  function geo() { const W = innerWidth, H = innerHeight, right = db.prefs.side !== 'left'; return { W: W, H: H, right: right, cx: right ? W - 60 : 60, cy: H - 74 }; }
  function at(g, deg, r) { const a = deg * Math.PI / 180, dx = r * Math.cos(a); return { x: Math.round(g.cx + (g.right ? dx : -dx)), y: Math.round(g.cy + r * Math.sin(a)) }; }
  const SLOT = 26;
  function ring2() { return db.lists.map((l) => ({ id: l.id, name: l.name, icon: l.icon || 'tag' })).concat([{ id: '+', name: 'New list', icon: 'plus' }]); }
  function maxRot() { return Math.max(0, ring2().length - 4) * SLOT; }
  function slotPos(g, i, rot) { const a = 266 - i * SLOT + rot; return { a: a, p: at(g, a, 184), show: a >= 176 && a <= 274 }; }
  function wheelHtml() {
    const g = geo(), n = now();
    const count = (v) => db.tasks.filter((t) => !t.done && C.inView(t, v, n)).length;
    let h = '<div class="wheel"><svg class="rings" width="' + g.W + '" height="' + g.H + '" aria-hidden="true"><circle cx="' + g.cx + '" cy="' + g.cy + '" r="108"></circle><circle cx="' + g.cx + '" cy="' + g.cy + '" r="184"></circle></svg>';
    [['search', 180, 'Search'], ['inbox', 210, 'Inbox'], ['today', 240, 'Today'], ['upcoming', 270, 'Upcoming']].forEach((v, i) => {
      const p = at(g, v[1], 108), c = v[0] === 'search' ? 0 : count(v[0]);
      h += '<button type="button" class="bub' + (ui.view === v[0] ? ' on' : '') + '" data-act="' + (v[0] === 'search' ? 'search' : 'view') + '" data-v="' + v[0] + '" aria-label="' + v[2] + (c ? ', ' + c + ' tasks' : '') + '" style="left:' + p.x + 'px;top:' + p.y + 'px;animation-delay:' + (60 + i * 40) + 'ms">' + svg({ search: 'search', inbox: 'inbox', today: 'sun', upcoming: 'cal' }[v[0]]) + (c ? '<b>' + c + '</b>' : '') + '</button>';
    });
    ui.rot = Math.max(0, Math.min(maxRot(), ui.rot));
    ring2().forEach((l, i) => {
      const s = slotPos(g, i, ui.rot), c = l.id === '+' ? 0 : count(l.id);
      h += '<button type="button" class="bub l2' + (ui.view === l.id ? ' on' : '') + '" data-i="' + i + '" data-act="' + (l.id === '+' ? 'newlist' : 'view') + '" data-v="' + l.id + '" aria-label="' + esc(l.name) + (c ? ', ' + c + ' tasks' : '') + '" style="left:' + s.p.x + 'px;top:' + s.p.y + 'px;animation-delay:' + (200 + i * 40) + 'ms' + (s.show ? '' : ';visibility:hidden') + '">' + svg(l.icon) + (c ? '<b>' + c + '</b>' : '') + '<em>' + esc(l.name) + '</em></button>';
    });
    h += '<button type="button" class="hub" data-act="add" aria-label="Add a task" style="left:' + g.cx + 'px;top:' + g.cy + 'px">' + svg('plus', 28, 2.6) + '</button></div>';
    return h;
  }
  function placeRing2(smooth) {
    const g = geo();
    $$('.bub.l2').forEach((b) => {
      const s = slotPos(g, +b.dataset.i, ui.rot);
      b.style.transition = smooth ? 'left .3s var(--spring), top .3s var(--spring)' : 'none';
      b.style.left = s.p.x + 'px'; b.style.top = s.p.y + 'px'; b.style.visibility = s.show ? '' : 'hidden';
    });
  }

  // ---------- home: Today, Inbox, Upcoming and each list ----------
  function homeHtml() {
    const n = now(), today = C.ymd(n), v = ui.view, l = listOf(v);
    if (!l && ['today', 'inbox', 'upcoming'].indexOf(v) < 0) { ui.view = 'today'; return homeHtml(); }
    if (l && l.board && H.board) return H.board(l);
    if (v === 'upcoming' && ui.up !== 'week' && H.upcoming) return H.upcoming();
    let open = db.tasks.filter((t) => !t.done && C.inView(t, v, n)).sort(C.sortTasks);
    const name = l ? l.name : cap(v);
    let h = '<div id="home" class="screen ' + ui.anim + '">' + patternHtml() + '<div class="page scroll" id="hs" style="padding-bottom:330px"><header class="top"><div class="titles"><span class="lbl acc">';
    const dlabel = cap(C.DOW[n.getDay()]) + ' · ' + cap(C.MON[n.getMonth()]).slice(0, 3) + ' ' + n.getDate();
    h += (v === 'today' ? dlabel : v === 'upcoming' ? 'From tomorrow on' : v === 'inbox' ? 'No list yet' : 'List') + '</span><h1>' + esc(name) + '</h1></div>';
    if (v === 'today') {
      const done = db.log.filter((x) => x.d === today).length, total = done + open.length, circ = 2 * Math.PI * 24;
      h += '<button type="button" class="prog' + (total && !open.length ? ' full' : '') + '" data-act="stats" aria-label="' + done + ' of ' + total + ' done today. Open your week"><svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="none" stroke="var(--chipb)" stroke-width="5"></circle><circle cx="30" cy="30" r="24" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (total ? circ * done / total : 0).toFixed(1) + ' ' + circ.toFixed(1) + '"></circle></svg><span>' + done + '/' + total + '</span></button>';
    } else if (l) h += '<button type="button" class="round" data-act="boardon" data-id="' + l.id + '" aria-label="Show this list as a board">' + svg('board') + '</button><button type="button" class="round" data-act="editlist" data-id="' + l.id + '" aria-label="Change this list">' + svg('dots', 20, 3) + '</button>';
    h += '<button type="button" class="round" data-act="settings" aria-label="Settings">' + svg('gear') + '</button></header>';

    if (v === 'today') {
      const late = open.filter((t) => C.isLate(t, n)).length, st = C.streak(db.log, n);
      const nxt = open.find((t) => t.time && t.due === today && C.dueMs(t) > n.getTime());
      h += '<div class="pills">' + (late ? '<span class="pill hot">' + svg('warn', 14, 2.4) + late + ' overdue</span>' : '') + (H.pills ? H.pills() : '') +
        '<button type="button" class="pill" data-act="stats">' + svg(st ? 'flame' : 'chart', 14, 2.2) + (st ? st + '-day streak' : 'Your week') + '</button>' +
        (nxt ? '<span class="pill">' + svg('clock', 14, 2.2) + 'Next ' + C.timeLabel(nxt.time).replace(' AM', '').replace(' PM', '') + '</span>' : '') + '</div>';
    }
    if (v === 'upcoming') {
      const days = []; for (let i = 1; i <= 7; i++) days.push(C.addDays(today, i));
      h += (H.upTop ? H.upTop() : '') + '<div class="daystrip">' + days.map((d) => {
        const c = open.filter((t) => t.due === d).length, dt = C.fromYmd(d);
        return '<button type="button" class="dayc' + (ui.day === d ? ' on' : '') + (c >= 8 ? ' heavy' : '') + '" data-act="day" data-d="' + d + '" aria-label="' + cap(C.DOW[dt.getDay()]) + ', ' + c + ' tasks"><span class="n">' + c + '</span><span class="bar" style="height:' + (6 + Math.min(c, 10) * 4) + 'px"></span><span class="w">' + C.DOW[dt.getDay()].slice(0, 3) + '</span><span class="d">' + dt.getDate() + '</span></button>';
      }).join('') + '</div>' + (H.upNote ? H.upNote() : '');
      if (ui.day) open = open.filter((t) => t.due === ui.day);
    }

    let i = 0;
    if (v === 'upcoming') {
      if (!open.length) h += emptyHtml(ui.day ? 'Nothing on this day' : 'Nothing coming up', 'Tasks with a date after today show here.');
      let cur = null, buf = '';
      const flush = () => { if (cur) h += '<span class="lbl sec' + (i <= 20 ? ' acc' : '') + '">' + esc(cur) + '</span><div class="tasks">' + buf + '</div>'; buf = ''; };
      open.forEach((t) => {
        const far = C.dayDiff(t.due, today) > 7, head = far ? 'Later' : C.dayLabel(t.due, n) + ' · ' + cap(C.MON[C.fromYmd(t.due).getMonth()]).slice(0, 3) + ' ' + C.fromYmd(t.due).getDate();
        if (head !== cur) { flush(); cur = head; }
        buf += rowHtml(t, far ? 'all' : v, i++);
      });
      flush();
    } else {
      h += '<span class="lbl sec">' + (open.length ? open.length + (v === 'today' ? ' left today' : ' open') : v === 'today' ? 'All clear' : 'Nothing open') + '</span>';
      if (open.length) h += '<div class="tasks">' + open.map((t) => rowHtml(t, v, i++)).join('') + '</div>';
      else h += emptyHtml(v === 'today' ? 'Nothing left for today' : v === 'inbox' ? 'Your inbox is empty' : 'No tasks here yet', v === 'today' ? 'Tap + to add something, or enjoy the quiet.' : 'Tap + to add one.');
      const dn = db.tasks.filter((t) => t.done && C.ymd(new Date(t.done)) === today && (v === 'today' || C.inView(t, v, n))).sort((a, b) => b.done - a.done);
      if (dn.length) h += '<span class="lbl sec">Done today</span><div class="tasks">' + dn.map((t) => rowHtml(t, v, i++)).join('') + '</div>';
    }
    h += '</div>' + wheelHtml() + '</div>';
    return h;
  }
  const emptyHtml = (a, b) => '<div class="empty"><b>' + esc(a) + '</b><span>' + esc(b) + '</span></div>';

  // ---------- add: type it like you'd say it ----------
  function parsedAdd() { return C.parse(ui.add, now(), db.lists); }
  function addChips(p) {
    const n = now(), c = [];
    if (p.many) c.push(['list', p.many.length + ' tasks at once']);
    if (p.due) c.push(['cal', C.dayLabel(p.due, n) + (p.time ? ' · ' + C.timeLabel(p.time) : '')]);
    if (p.repeat) c.push(['repeat', C.repeatLabel(p.repeat)]);
    const l = p.list ? listOf(p.list) : null, def = listOf(ui.view);
    if (l) c.push([l.icon || 'folder', l.name]); else if (p.newList) c.push(['folder', 'New list: ' + p.newList]); else if (def) c.push([def.icon || 'folder', def.name]);
    if (p.nag) c.push(['bell', "Can't-miss"]); else if (p.prio) c.push(['flag', 'High priority']);
    if (p.time && !p.nag) c.push(['bell', 'Remind ' + C.remindLabel(db.prefs.lead).toLowerCase()]);
    return c.map((x, i) => '<span class="chip" style="animation-delay:' + i * 40 + 'ms">' + svg(x[0], 16) + esc(x[1]) + '</span>').join('');
  }
  function mirrorHtml(p) {
    const s = ui.add; if (!s) return '<span class="ph">Call Sam tomorrow 9am #work</span>';
    let h = '', at0 = 0;
    p.found.forEach((f) => { h += esc(s.slice(at0, f.s)) + '<mark>' + esc(s.slice(f.s, f.e)) + '</mark>'; at0 = f.e; });
    return h + esc(s.slice(at0)) + '​';
  }
  const EXAMPLES = [['every Friday 5pm', 'Repeats weekly'], ['in 2 hours', 'Today, with a reminder'], ['by the 20th', 'A date, no set time'], ['milk, eggs, bread', 'Three tasks at once'], ['!!!', "Can't-miss: keeps buzzing"]];
  function addHtml() {
    const p = parsedAdd(), chips = addChips(p);
    return '<div class="screen ' + ui.anim + '"><div class="page scroll" style="padding-bottom:110px"><header class="top"><button type="button" class="round" data-act="home" aria-label="Back">' + svg('back', 20, 2.4) + '</button><div class="titles"><h1 class="sm">New task</h1></div></header>' +
      '<div class="addbox"><div class="mirror" id="mirror">' + mirrorHtml(p) + '</div><textarea id="addta" aria-label="What needs doing?" autocapitalize="sentences" enterkeyhint="done">' + esc(ui.add) + '</textarea></div>' +
      '<div id="addmore">' + addMore(p, chips) + '</div></div>' +
      '<div class="addbar"><button type="button" class="chip" id="adddet" data-act="addopen" style="animation:none"' + (p.title && !p.many ? '' : ' hidden') + '>' + svg('list', 16) + 'Add with steps or a note</button><span></span>' +
      '<button type="button" class="go" id="addgo" data-act="addgo" aria-label="Add the task"' + (p.title ? '' : ' disabled') + '>' + svg('up', 28, 2.6) + '</button></div></div>';
  }
  function addMore(p, chips) {
    if (ui.add.trim()) return chips ? '<span class="lbl acc sec">Orbit understood</span><div class="chips">' + chips + '</div>' : '';
    return (H.addExtras ? H.addExtras() : '') + '<span class="lbl sec">It also understands</span><div class="card">' + EXAMPLES.map((e) => '<div class="line"><button type="button" class="ex" data-act="example" data-t="' + esc(e[0]) + '"><span>' + esc(e[0]) + '</span><span>' + esc(e[1]) + '</span></button></div>').join('') + '</div>';
  }
  function updateAdd() {
    const p = parsedAdd();
    $('#mirror').innerHTML = mirrorHtml(p); $('#addmore').innerHTML = addMore(p, addChips(p));
    $('#addgo').disabled = !p.title; $('#adddet').hidden = !(p.title && !p.many);
  }
  function commitAdd(openIt) {
    const p = parsedAdd(); if (!p.title) return;
    let list = p.list || (listOf(ui.view) ? ui.view : null);
    if (p.newList) { const l = { id: uid(), name: p.newList, icon: 'tag' }; db.lists.push(l); list = l.id; }
    const base = { list: list, due: p.due, time: p.time, prio: p.prio, nag: p.nag, repeat: p.repeat, remind: p.time ? (p.nag ? 0 : db.prefs.lead) : null };
    const made = (p.many || [p.title]).map((title, i) => newTask(Object.assign({}, base, { title: title, made: Date.now() + i })));
    ui.add = ''; save(); buzz('click');
    if (openIt && made.length === 1) { ui.task = made[0].id; go('detail'); return; }
    go('home', 'back');
    const l = listOf(list);
    toast(made.length > 1 ? 'Added ' + made.length + ' tasks' : 'Added' + (p.due ? ' for ' + C.whenLabel(made[0], now()).toLowerCase().replace(/ (am|pm)/, (m) => m.toUpperCase()) : l ? ' to ' + l.name : ''));
    askNotif(made.some((t) => t.remind != null));
  }
  let asked = false;
  function askNotif(need) {
    if (!need || asked || !Native || !Native.canNotify) return;
    try { if (!Native.canNotify()) { asked = true; Native.askNotif(); } } catch (e) { /* ignore */ }
  }

  // ---------- task details ----------
  const REMINDS = [null, 0, 5, 15, 30, 60, 1440];
  const REPEATS = [['never', 'Never'], ['day', 'Every day'], ['weekday', 'Every weekday'], ['week', 'Every week'], ['week2', 'Every 2 weeks'], ['month', 'Every month']];
  const repeatKey = (r) => (!r ? 'never' : r.unit === 'week' && r.n === 2 ? 'week2' : r.unit);
  function sw(on, act, label, id) { return '<button type="button" class="sw2' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label) + '" data-act="' + act + '"' + (id ? ' data-id="' + id + '"' : '') + '><i></i></button>'; }
  function detailHtml() {
    const t = taskOf(ui.task); if (!t) { ui.screen = 'home'; return homeHtml(); }
    const n = now(), l = listOf(t.list), steps = t.steps || [];
    let h = '<div class="screen ' + ui.anim + '"><div class="page scroll" id="ds" style="padding-bottom:150px"><header class="top"><button type="button" class="round" data-act="home" aria-label="Back">' + svg('back', 20, 2.4) + '</button>' +
      '<button type="button" class="chip sm" data-act="picklist">' + esc(l ? l.name : 'Inbox') + '</button>' +
      '<button type="button" class="chip sm' + (t.prio ? ' on' : '') + '" data-act="prio" aria-pressed="' + !!t.prio + '">High</button><span style="flex:1"></span>' +
      '<button type="button" class="round" data-act="delete" data-id="' + t.id + '" aria-label="Delete this task">' + svg('trash') + '</button></header>' +
      '<textarea class="dtitle" id="dtitle" rows="1" aria-label="Task name" placeholder="Task name">' + esc(t.title) + '</textarea><div class="card">' +
      '<div class="line"><span class="k">' + svg('cal', 18) + 'Date</span><span class="v' + (t.due ? '' : ' off') + '">' + (t.due ? esc(C.dayLabel(t.due, n)) : 'None') + '</span><input type="date" id="ddate" aria-label="Date" value="' + (t.due || '') + '"></div>' +
      '<div class="line"><span class="k">' + svg('clock', 18) + 'Time</span><span class="v' + (t.time ? '' : ' off') + '">' + (t.time ? C.timeLabel(t.time) : 'None') + '</span><input type="time" id="dtime" aria-label="Time" value="' + (t.time || '') + '"></div>';
    if (t.due) h += '<div class="line"><button type="button" class="k" data-act="cleardate" style="color:var(--acctext);font-weight:600">' + (t.time ? 'Clear the time' : 'Clear the date') + '</button></div>';
    h += '<div class="line"><span class="k">' + svg('bell', 18) + 'Remind</span><span class="v' + (t.time && t.remind != null ? '' : ' off') + '">' + (t.time ? C.remindLabel(t.remind) : 'Needs a time') + '</span>' + (t.time ? '<select id="dremind" aria-label="Remind">' + REMINDS.map((r) => '<option value="' + (r == null ? 'off' : r) + '"' + (r === t.remind ? ' selected' : '') + '>' + C.remindLabel(r) + '</option>').join('') + '</select>' : '') + '</div>' +
      '<div class="line"><span class="k">' + svg('repeat', 18) + 'Repeat</span><span class="v' + (t.repeat ? '' : ' off') + '">' + C.repeatLabel(t.repeat) + '</span><select id="drepeat" aria-label="Repeat">' + REPEATS.map((r) => '<option value="' + r[0] + '"' + (r[0] === repeatKey(t.repeat) ? ' selected' : '') + '>' + r[1] + '</option>').join('') + '</select></div>' +
      '<div class="line"><span class="k">' + svg('warn', 18, 2.4) + '<span>Can\'t-miss<span class="sub">Buzzes every ' + db.prefs.nagEvery + ' minutes until you act</span></span></span><span class="v">' + sw(t.nag, 'nag', "Can't-miss") + '</span></div></div>';
    if (H.detail) h += H.detail(t);
    h += '<span class="lbl sec' + (steps.length ? ' acc' : '') + '">Steps' + (steps.length ? ' · ' + steps.filter((s) => s.done).length + ' of ' + steps.length : '') + '</span><div class="card">' +
      steps.map((s, i) => '<div class="step' + (s.done ? ' on' : '') + '"><button type="button" class="chk' + (s.done ? ' on' : '') + '" data-act="step" data-i="' + i + '" aria-label="' + (s.done ? 'Mark not done: ' : 'Mark done: ') + esc(s.t) + '"><i>' + svg('check', 11, 4) + '</i></button><span class="st">' + esc(s.t) + '</span><button type="button" class="x" data-act="stepdel" data-i="' + i + '" aria-label="Remove this step">' + svg('x', 16) + '</button></div>').join('') +
      '<div class="step"><span class="chk" aria-hidden="true" style="color:var(--muted)">' + svg('plus', 18) + '</span><input id="stepin" placeholder="Add a step" aria-label="Add a step" enterkeyhint="done"></div></div>' +
      '<span class="lbl sec">Note</span><textarea class="note" id="dnote" aria-label="Note" placeholder="Anything worth remembering">' + esc(t.note || '') + '</textarea></div>' +
      '<div class="corner">' + (t.done ? '' : '<button type="button" class="bub" data-act="focus" data-id="' + t.id + '" aria-label="Start a focus timer">' + svg('focus') + '</button>') +
      '<button type="button" class="go" data-act="' + (t.done ? 'undone' : 'donedetail') + '" data-id="' + t.id + '" aria-label="' + (t.done ? 'Mark not done' : 'Mark done') + '">' + svg(t.done ? 'repeat' : 'check', 28, 3) + '</button></div></div>';
    return h;
  }
  function grow(el) { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }

  // ---------- focus ----------
  const FOCUS_MS = 25 * 60000;
  function focusLeft() { const f = db.focus; return !f ? 0 : f.end ? Math.max(0, f.end - Date.now()) : f.left; }
  const mmss = (ms) => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + C.pad(s % 60); };
  function focusHtml() {
    const f = db.focus, t = f && taskOf(f.id); if (!t) { db.focus = null; ui.screen = 'home'; return homeHtml(); }
    const left = focusLeft(), circ = 2 * Math.PI * 104, frac = 1 - left / f.total, steps = t.steps || [], cur = steps.findIndex((s) => !s.done);
    const todayOpen = db.tasks.filter((x) => !x.done && C.inView(x, 'today', now())).sort(C.sortTasks), pos = todayOpen.findIndex((x) => x.id === t.id);
    return '<div class="screen ' + ui.anim + '"><div class="page scroll" style="padding-bottom:190px"><header class="top"><button type="button" class="round" data-act="home" aria-label="Back">' + svg('back', 20, 2.4) + '</button><div class="titles"><span class="lbl acc">Focus</span><span style="font-size:13px;color:var(--soft)">' + (pos >= 0 ? 'Task ' + (pos + 1) + ' of ' + todayOpen.length + ' today' : 'One thing at a time') + '</span></div></header>' +
      '<div class="fring' + (f.end ? '' : ' paused') + '" id="fring"><svg width="280" height="280" viewBox="0 0 280 280" aria-hidden="true"><circle cx="140" cy="140" r="130" fill="none" stroke="var(--chipb)" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round"></circle><circle cx="140" cy="140" r="104" fill="none" stroke="var(--chipb)" stroke-width="8"></circle><circle class="arc" id="farc" cx="140" cy="140" r="104" fill="none" stroke="var(--acc)" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (circ * frac).toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 140 140)"></circle></svg>' +
      '<div class="mid" role="timer"><b id="fleft">' + mmss(left) + '</b><span>' + (left <= 0 ? "Time's up" : f.end ? 'left of ' + mmss(f.total) : 'Paused') + '</span></div></div>' +
      '<div class="center" style="margin-top:18px"><h2>' + esc(t.title) + '</h2><span style="font-size:13px;color:var(--soft)">' + esc(metaOf(t, 'all').text) + '</span></div>' +
      (steps.length ? '<div class="card" style="margin-top:20px">' + steps.map((s, i) => '<div class="step' + (s.done ? ' on' : '') + '"><button type="button" class="chk' + (s.done ? ' on' : '') + '" data-act="step" data-i="' + i + '" aria-label="' + esc(s.t) + '"><i>' + svg('check', 11, 4) + '</i></button><span class="st"' + (i === cur ? ' style="font-weight:600"' : '') + '>' + esc(s.t) + '</span>' + (i === cur ? '<span class="lbl acc" style="flex:none;padding-right:2px">Now</span>' : '') + '</div>').join('') + '</div>' : '') + '</div>' +
      '<div class="corner"><button type="button" class="bub" data-act="fskip" aria-label="Skip to the next task">' + svg('skip', 20, 2.2) + '</button><button type="button" class="bub rnd" data-act="fmore" aria-label="Add five minutes" style="font-weight:700;font-size:14px">+5</button><button type="button" class="bub" data-act="fpause" aria-label="' + (f.end ? 'Pause' : 'Start') + ' the timer">' + svg(f.end ? 'pause' : 'play', 20, 2.6) + '</button>' +
      '<button type="button" class="go" data-act="fdone" aria-label="Mark this task done">' + svg('check', 28, 3) + '</button></div></div>';
  }
  function startFocus(id) { db.focus = { id: id, total: FOCUS_MS, end: Date.now() + FOCUS_MS, left: FOCUS_MS }; save(); buzz('click'); go('focus'); }
  setInterval(() => {
    const f = db.focus; if (!f || !f.end) return;
    const left = focusLeft();
    if (ui.screen === 'focus' && $('#fleft')) { $('#fleft').textContent = mmss(left); const circ = 2 * Math.PI * 104; $('#farc').setAttribute('stroke-dasharray', (circ * (1 - left / f.total)).toFixed(1) + ' ' + circ.toFixed(1)); }
    if (left <= 0) { f.end = null; f.left = 0; save(); buzz('success'); toast("Time's up. Nice work."); if (ui.screen === 'focus') render(); }
  }, 1000);

  // ---------- can't-miss screen ----------
  function nagHtml() {
    const t = taskOf(ui.task); if (!t || t.done) { ui.screen = 'home'; return homeHtml(); }
    const m = metaOf(t, 'all');
    return '<div class="screen ' + ui.anim + '"><div class="page scroll"><div class="center" style="margin-top:6px"><span class="lbl acc">Can\'t-miss reminder</span><span style="font-size:13px;color:var(--soft)">Buzzing every ' + db.prefs.nagEvery + ' minutes until you act</span></div>' +
      '<div class="pulse"><i></i><i></i><b>' + svg('bell', 34, 2.2) + '</b></div><div class="center" style="margin-top:12px"><h2 style="font-size:26px">' + esc(t.title) + '</h2><span style="font-size:13px;color:var(--acctext)">' + esc(m.text) + '</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:14px;margin-top:28px"><button type="button" class="big" data-act="nagdone">' + svg('check', 22, 3) + 'Done</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="big ghost" data-act="nagsnooze" data-m="10">Snooze 10 min</button><button type="button" class="big ghost" data-act="nagsnooze" data-m="60">Quiet for 1 hour</button></div>' +
      '<button type="button" class="big ghost" data-act="open" data-id="' + t.id + '">Open the task</button></div></div></div>';
  }

  // ---------- search ----------
  const SAVED = [['high', 'High priority'], ['nodate', 'No date yet'], ['late', 'Overdue']];
  function searchResults() {
    const n = now(), today = C.ymd(n), words = ui.q.toLowerCase().split(/\s+/).filter(Boolean), f = ui.sf;
    return db.tasks.filter((t) => {
      if (f === 'done') { if (!t.done) return false; } else if (t.done) return false;
      if (f === 'week' && !(t.due && t.due <= C.addDays(today, 7))) return false;
      if (f === 'high' && !t.prio) return false;
      if (f === 'nodate' && t.due) return false;
      if (f === 'late' && !C.isLate(t, n)) return false;
      if (listOf(f) && t.list !== f) return false;
      const hay = (t.title + ' ' + (t.note || '') + ' ' + (t.steps || []).map((s) => s.t).join(' ')).toLowerCase();
      return words.every((w) => hay.indexOf(w) >= 0);
    }).sort(f === 'done' ? (a, b) => b.done - a.done : C.sortTasks).slice(0, 60);
  }
  function hilite(title) {
    const words = ui.q.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return esc(title);
    const re = new RegExp('(' + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
    return title.split(re).map((part, i) => (i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part))).join('');
  }
  function searchBody() {
    const n = now(), active = ui.q.trim() || ui.sf !== 'all';
    const chips = [['all', 'All']].concat(db.lists.map((l) => [l.id, l.name]), [['week', 'This week'], ['done', 'Done']]);
    let h = '<div class="pills" style="margin-top:14px">' + chips.map((c) => '<button type="button" class="pill' + (ui.sf === c[0] ? ' hot' : '') + '" data-act="sf" data-v="' + c[0] + '">' + esc(c[1]) + '</button>').join('') + '</div>';
    if (active) {
      const res = searchResults(), sv = SAVED.find((s) => s[0] === ui.sf);
      h += '<span class="lbl sec acc">' + (sv ? sv[1] + ' · ' : '') + res.length + (res.length === 1 ? ' result' : ' results') + '</span>' + (res.length ? '<div class="tasks noanim">' + res.map((t, i) => rowHtml(t, 'all', i, hilite(t.title))).join('') + '</div>' : emptyHtml('Nothing found', 'Try fewer words, or another filter.'));
    } else {
      h += '<span class="lbl sec">Quick filters</span><div class="card">' + SAVED.map((s) => {
        const c = db.tasks.filter((t) => !t.done && (s[0] === 'high' ? t.prio : s[0] === 'nodate' ? !t.due : C.isLate(t, n))).length;
        return '<div class="line"><button type="button" class="ex" data-act="sf" data-v="' + s[0] + '"><span style="font:500 14px/1 Inter,sans-serif">' + s[1] + '</span><span class="rnd" style="font-weight:600;font-size:14px">' + c + '</span></button></div>';
      }).join('') + '</div>';
      if (db.recent.length) h += '<span class="lbl sec">Recent</span><div class="chips">' + db.recent.map((r) => '<button type="button" class="chip sm" data-act="recent" data-t="' + esc(r) + '">' + esc(r) + '</button>').join('') + '</div>';
    }
    return h;
  }
  function searchHtml() {
    return '<div class="screen ' + ui.anim + '"><div class="page scroll" style="padding-bottom:110px"><header class="top"><button type="button" class="round" data-act="home" aria-label="Back">' + svg('back', 20, 2.4) + '</button><div class="titles"><h1 class="sm">Search</h1></div></header><div id="sbody">' + searchBody() + '</div></div>' +
      '<div class="sbar"><div class="sfield"><input id="sq" type="text" inputmode="search" aria-label="Search your tasks" placeholder="Search your tasks" value="' + esc(ui.q) + '" enterkeyhint="search" autocomplete="off"><button type="button" class="round" style="border:0;background:none" data-act="sclear" aria-label="Clear the search">' + svg('x', 18) + '</button></div><button type="button" class="go" data-act="sgo" aria-label="Search">' + svg('search', 26, 2.6) + '</button></div></div>';
  }
  function remember() { const q = ui.q.trim(); if (!q) return; db.recent = [q].concat(db.recent.filter((r) => r.toLowerCase() !== q.toLowerCase())).slice(0, 5); save(); }

  // ---------- your week ----------
  function statsHtml() {
    const n = now(), w = C.weekStats(db.log, n), late = db.tasks.filter((t) => C.isLate(t, n)).length;
    const cols = ['var(--acc)', 'var(--text)', 'var(--muted)'], radii = [112, 90, 68];
    const rows = db.lists.map((l) => { const d = w.byList[l.id] || 0, o = db.tasks.filter((t) => !t.done && t.list === l.id && t.due && t.due <= w.end).length; return { name: l.name, d: d, tot: d + o }; }).filter((r) => r.tot).sort((a, b) => b.tot - a.tot).slice(0, 3);
    const fmt = (d) => cap(C.MON[C.fromYmd(d).getMonth()]).slice(0, 3) + ' ' + C.fromYmd(d).getDate(), max = Math.max.apply(null, w.per.map((p) => p.n).concat([1]));
    let rings = '';
    radii.forEach((r, i) => { const row = rows[i], c = 2 * Math.PI * r; rings += '<circle cx="125" cy="125" r="' + r + '" stroke="var(--chipb)"></circle>' + (row ? '<circle class="p" cx="125" cy="125" r="' + r + '" stroke="' + cols[i] + '" stroke-linecap="round" stroke-dasharray="' + (c * row.d / row.tot).toFixed(1) + ' ' + c.toFixed(1) + '"></circle>' : ''); });
    return '<div class="screen ' + ui.anim + '"><div class="page scroll"><header class="top"><button type="button" class="round" data-act="home" aria-label="Back">' + svg('back', 20, 2.4) + '</button><div class="titles"><span class="lbl acc">' + fmt(w.start) + ' – ' + fmt(w.end) + '</span><h1 class="sm">Your week</h1></div></header>' +
      '<div class="orbits"><svg width="250" height="250" viewBox="0 0 250 250" role="img" aria-label="' + esc(rows.map((r) => r.name + ' ' + r.d + ' of ' + r.tot + ' done').join(', ') || 'No tasks finished yet this week') + '"><g fill="none" stroke-width="10" transform="rotate(-90 125 125)">' + rings + '</g></svg><div class="mid"><b>' + w.done + '</b><span>' + (w.done === 1 ? 'task done' : 'tasks done') + '</span></div></div>' +
      (rows.length ? '<div class="legend">' + rows.map((r, i) => '<span><i style="background:' + cols[i] + '"></i>' + esc(r.name) + ' ' + r.d + '/' + r.tot + '</span>').join('') + '</div>' : '') +
      '<div class="tiles"><div class="tile"><b style="color:var(--acctext)">' + w.streak + (w.streak === 1 ? ' day' : ' days') + '</b><span>Streak</span></div><div class="tile"><b>' + (w.onTime == null ? '–' : w.onTime + '%') + '</b><span>Done on time</span></div><div class="tile"><b>' + (w.best ? cap(C.DOW[C.fromYmd(w.best.d).getDay()]).slice(0, 3) : '–') + '</b><span>Best day</span></div></div>' +
      '<div class="card" style="margin-top:16px;padding:16px 14px 14px;gap:12px"><span class="lbl">Done each day</span><div class="bars">' + w.per.map((p, i) => '<div class="' + (w.best && p.d === w.best.d ? 'top1' : '') + '"><b>' + p.n + '</b><i style="height:' + Math.round(p.n / max * 80) + 'px;animation-delay:' + i * 50 + 'ms"></i><span>' + C.DOW[C.fromYmd(p.d).getDay()].slice(0, 3) + '</span></div>').join('') + '</div></div>' +
      (late ? '<div class="card lit" style="margin-top:22px;flex-direction:row;align-items:center;gap:12px;padding:10px 8px 10px 14px"><div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600">' + late + (late === 1 ? ' task is overdue' : ' tasks are overdue') + '</div><div style="font-size:12px;color:var(--soft);margin-top:4px">Finish, move or drop each one</div></div><button type="button" class="chip" style="background:var(--acc);color:var(--on);border:0;animation:none" data-act="review">Review</button></div>' : '') + '</div></div>';
  }

  // ---------- sheets ----------
  const seg = (act, opts, cur) => '<div class="seg">' + opts.map((o) => '<button type="button" class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" data-act="' + act + '" data-v="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur)) + '">' + o[1] + '</button>').join('') + '</div>';
  function sheetHtml() {
    const s = ui.sheet; if (!s) return '';
    let b = '';
    if (s.kind === 'settings') {
      const p = db.prefs, canN = !Native || !Native.canNotify || Native.canNotify();
      b = '<h2>Settings</h2><div class="card">' +
        '<div class="line"><span class="k">Vibration</span><span class="v">' + seg('haptics', [['off', 'Off'], ['light', 'Light'], ['strong', 'Strong']], p.haptics) + '</span></div>' +
        '<div class="line"><span class="k">Wheel side</span><span class="v">' + seg('side', [['left', 'Left'], ['right', 'Right']], p.side) + '</span></div>' +
        '<div class="line"><button type="button" class="ex" data-act="colors"><span style="font:400 14px/1 Inter,sans-serif;color:var(--soft)">Colors</span><span style="color:var(--text);font-weight:600;font-size:14px">' + (p.theme.auto ? 'Follow the month' : theme().month + ' kept') + '</span></button></div></div>' +
        '<span class="lbl">Reminders</span><div class="card">' +
        (canN ? '' : '<div class="line"><span class="k" style="color:var(--acctext)">Notifications are off</span><span class="v"><button type="button" class="chip sm on" data-act="asknotif">Turn on</button></span></div>') +
        '<div class="line"><span class="k">Remind me</span><span class="v">' + C.remindLabel(p.lead) + '</span><select id="plead" aria-label="Remind me">' + [0, 5, 15, 30, 60].map((r) => '<option value="' + r + '"' + (r === p.lead ? ' selected' : '') + '>' + C.remindLabel(r) + '</option>').join('') + '</select></div>' +
        '<div class="line"><span class="k">Can\'t-miss buzzes every</span><span class="v">' + p.nagEvery + ' min</span><select id="pnag" aria-label="Can\'t-miss buzzes every">' + [2, 5, 10, 15, 30].map((r) => '<option value="' + r + '"' + (r === p.nagEvery ? ' selected' : '') + '>' + r + ' minutes</option>').join('') + '</select></div>' +
        '<div class="line"><span class="k">and stops for the night at</span><span class="v">' + C.timeLabel(p.quietAt) + '</span><input type="time" id="pquiet" aria-label="Stops for the night at" value="' + p.quietAt + '"></div></div>' +
        '<div class="card" style="margin-top:8px"><div class="line"><span class="k"><span>Sound even on silent<span class="sub">For can\'t-miss reminders only</span></span></span><span class="v">' + sw(p.nagLoud, 'nagloud', 'Sound even on silent') + '</span></div></div>' +
        '<span class="lbl">Backup</span><div class="card"><div class="line"><button type="button" class="ex" data-act="export"><span style="font:500 14px/1 Inter,sans-serif">Save a backup file</span><span>Everything, in one file</span></button></div><div class="line"><button type="button" class="ex" data-act="import"><span style="font:500 14px/1 Inter,sans-serif">Bring a backup back</span><span>Replaces what is here</span></button></div></div>' +
        '<p style="font-size:12px;color:var(--muted);margin:16px 4px 0;line-height:1.5">Everything stays on this phone. Orbit To-Do ' + (BUILD.indexOf('BUILD') >= 0 ? 'test' : 'build ' + BUILD) + '.</p>';
    } else if (s.kind === 'colors') {
      const p = db.prefs.theme, cur = theme();
      b = '<h2>Colors</h2><div class="card"><div class="line"><span class="k"><span>Follow the month<span class="sub">The same colors as your Orbit launcher</span></span></span><span class="v">' + sw(p.auto, 'tauto', 'Follow the month') + '</span></div><div class="line"><span class="k">Seasonal pattern</span><span class="v">' + sw(p.pattern, 'tpattern', 'Seasonal pattern') + '</span></div></div>' +
        '<span class="lbl">' + (p.auto ? 'Or keep one month' : 'Kept month') + '</span><div class="months">' + P.THEMES.map((t, i) => '<button type="button" class="' + (cur.key === t.key ? 'on' : '') + '" data-act="tmonth" data-m="' + (i + 1) + '" style="background:' + t.bg + ';color:' + t.soft + '" aria-label="' + t.month + '" aria-pressed="' + (cur.key === t.key) + '"><i style="background:' + t.acc + '"></i>' + t.key + '</button>').join('') + '</div>' +
        '<button type="button" class="big ghost" style="margin-top:18px" data-act="settings">Back to settings</button>';
    } else if (s.kind === 'picklist') {
      const t = taskOf(s.id);
      b = '<h2>Move to</h2><div class="card">' + [{ id: '', name: 'Inbox', icon: 'inbox' }].concat(db.lists).map((l) => '<div class="line"><button type="button" class="ex" data-act="setlist" data-v="' + l.id + '"><span style="display:flex;align-items:center;gap:10px;font:500 14px/1 Inter,sans-serif">' + svg(l.icon || 'tag', 18) + esc(l.name) + '</span><span style="color:var(--acctext)">' + (t && (t.list || '') === l.id ? svg('check', 18, 3) : '') + '</span></button></div>').join('') + '</div>';
    } else if (s.kind === 'list') {
      const l = s.id ? listOf(s.id) : null;
      b = '<h2>' + (l ? 'Change list' : 'New list') + '</h2><div class="card"><div class="line"><input id="lname" aria-label="List name" placeholder="List name" maxlength="24" value="' + esc(s.name != null ? s.name : l ? l.name : '') + '" style="flex:1;height:48px;border:0;background:none;font-size:16px;font-weight:500" enterkeyhint="done"></div></div>' +
        '<span class="lbl">Icon</span><div class="chips">' + LIST_ICONS.map((ic) => '<button type="button" class="round' + (s.icon === ic ? ' bub on' : '') + '" style="position:static;margin:0;animation:none" data-act="licon" data-v="' + ic + '" aria-label="' + ic + ' icon" aria-pressed="' + (s.icon === ic) + '">' + svg(ic) + '</button>').join('') + '</div>' +
        '<button type="button" class="big" style="margin-top:22px" data-act="lsave">Save</button>' + (l ? '<button type="button" class="big ghost" style="margin-top:10px;color:var(--red)" data-act="ldelete">Delete this list. Its tasks go to Inbox.</button>' : '');
    } else if (s.kind === 'confirm') {
      b = '<h2>' + esc(s.title) + '</h2><p style="font-size:14px;line-height:1.5;color:var(--soft);margin:0 4px 20px">' + esc(s.text) + '</p><button type="button" class="big" data-act="confirmyes">' + esc(s.yes) + '</button><button type="button" class="big ghost" style="margin-top:10px" data-act="closesheet">Cancel</button>';
    } else if (SHEETS[s.kind]) b = SHEETS[s.kind](s);
    return '<div class="shade" data-act="closesheet"></div><div class="sheet scroll" id="sheet" role="dialog" aria-modal="true">' + b + '</div>';
  }
  function openSheet(s) { ui.sheet = s; renderSheet(true); }
  function renderSheet(fresh) {
    let host = $('#sheethost'); const keep = $('#sheet') ? $('#sheet').scrollTop : 0;
    if (!host) { host = document.createElement('div'); host.id = 'sheethost'; $('#app').appendChild(host); }
    host.innerHTML = sheetHtml();
    if (!fresh && $('#sheet')) { $('#sheet').style.animation = 'none'; $('.shade').style.animation = 'none'; $('#sheet').scrollTop = keep; }
  }
  function closeSheet() { ui.sheet = null; const h = $('#sheethost'); if (h) h.innerHTML = ''; }

  // ---------- drawing ----------
  const SCREENS = { home: homeHtml, add: addHtml, detail: detailHtml, focus: focusHtml, nag: nagHtml, search: searchHtml, stats: statsHtml }, SHEETS = {};
  function render() {
    closePetals(); document.body.classList.toggle('left', db.prefs.side === 'left');
    const hs = $('#hs'), keep = hs && ui.screen === 'home' && ui.anim === '' ? hs.scrollTop : 0;
    const html = (SCREENS[ui.screen] || homeHtml)();
    $('#app').innerHTML = html + '<div id="sheethost">' + sheetHtml() + '</div>';
    if (ui.anim === '') { const sc = $('.screen'); if (sc) sc.classList.add('noanim'); if ($('#sheet')) { $('#sheet').style.animation = 'none'; $('.shade').style.animation = 'none'; } }
    if (keep && $('#hs')) $('#hs').scrollTop = keep;
    grow($('#dtitle')); grow($('#dnote'));
    if (ui.screen === 'add') { const ta = $('#addta'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    if (ui.screen === 'search' && !ui.q && ui.sf === 'all' && ui.anim === 'enter') $('#sq').focus();
    $('#toast').classList.toggle('up', ui.screen !== 'home');
    if (H.after) H.after();
    ui.anim = '';
  }
  function go(screen, anim) { if (screen !== 'home') { clearTimeout(toastT); $('#toast').hidden = true; } ui.screen = screen; ui.anim = anim || 'enter'; ui.sheet = null; render(); }

  // ---------- petals: hold a task ----------
  let pet = null;
  const PETALS = [['done', 'Done', 'check'], ['tomorrow', 'Tomorrow', 'tomorrow'], ['snooze', '+1 hour', 'clock'], ['move', 'Move', 'folder'], ['focus', 'Focus', 'focus']];
  function openPetals(id, x, y) {
    const src = $('.row[data-id="' + id + '"]'); if (!src) return;
    const r = src.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const cx = Math.max(140, Math.min(W - 140, x)), below = r.top < 250, cy = r.top + r.height / 2;
    const box = document.createElement('div'); box.id = 'pets';
    let h = '<div class="veil" data-act="closepets"></div>';
    const clone = src.cloneNode(true); clone.classList.add('held'); clone.style.cssText = 'position:absolute;margin:0;animation:none;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    const pts = PETALS.map((p, i) => { const a = (below ? 28 + i * 31 : 208 + i * 31) * Math.PI / 180; return { act: p[0], x: Math.round(cx + 124 * Math.cos(a)), y: Math.round(cy + 124 * Math.sin(a)) }; });
    h += '<svg class="petarc" width="' + W + '" height="' + H + '" aria-hidden="true"><path d="M' + pts[0].x + ' ' + pts[0].y + 'A124 124 0 0 ' + (below ? 0 : 1) + ' ' + pts[4].x + ' ' + pts[4].y + '" fill="none" stroke="var(--chipb)" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"></path></svg>';
    PETALS.forEach((p, i) => { h += '<button type="button" class="pet" data-act="pet" data-p="' + p[0] + '" style="left:' + pts[i].x + 'px;top:' + pts[i].y + 'px;--fx:' + (cx - pts[i].x) + 'px;--fy:' + (cy - pts[i].y) + 'px;animation-delay:' + i * 28 + 'ms">' + svg(p[2], 20, 2.2) + p[1] + '</button>'; });
    h += '<div class="pethint" style="top:' + (below ? cy + 170 : Math.max(40, cy - 190)) + 'px">Slide to one, then let go</div><div class="dropdel" id="dropdel">' + svg('trash', 18) + 'Drag down here to delete</div>';
    box.innerHTML = h; box.insertBefore(clone, box.children[1]);
    const strip = $('.daystrip');
    if (strip && strip.getBoundingClientRect().top > 60) { const sr = strip.getBoundingClientRect(), sc = strip.cloneNode(true); sc.id = 'petdays'; sc.style.cssText = 'position:absolute;z-index:40;margin:0;left:' + sr.left + 'px;top:' + sr.top + 'px;width:' + sr.width + 'px'; box.appendChild(sc); }
    $('#app').appendChild(box);
    pet = { id: id, pts: pts, hot: null };
    buzz('heavy');
  }
  function petalAt(x, y) {
    if (!pet) return null;
    const d = $('#dropdel').getBoundingClientRect();
    if (y >= d.top - 12) return 'delete';
    const pd = $('#petdays'); if (pd) { const r = pd.getBoundingClientRect(); if (y >= r.top - 8 && y <= r.bottom + 8) { const c = $$('.dayc', pd).find((b) => { const q = b.getBoundingClientRect(); return x >= q.left - 3 && x <= q.right + 3; }); if (c) return 'day:' + c.dataset.d; } }
    let best = null, bd = 46 * 46;
    pet.pts.forEach((p) => { const q = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (q < bd) { bd = q; best = p.act; } });
    return best;
  }
  function hoverPetal(x, y) {
    const a = petalAt(x, y); if (!pet || a === pet.hot) return;
    pet.hot = a; buzz('tick');
    $$('.pet').forEach((b) => b.classList.toggle('hot', b.dataset.p === a));
    $('#dropdel').classList.toggle('hot', a === 'delete');
    $$('#petdays .dayc').forEach((b) => b.classList.toggle('on', 'day:' + b.dataset.d === a));
  }
  function closePetals() { const b = $('#pets'); if (b) b.remove(); pet = null; }
  function runPetal(a) {
    const id = pet && pet.id; closePetals(); if (!id || !a) return;
    buzz(a === 'delete' ? 'heavy' : 'click');
    if (a === 'done') { complete(id); render(); }
    else if (a === 'tomorrow') { tomorrow(id); render(); }
    else if (a === 'snooze') { snooze(id, 60); render(); }
    else if (a === 'delete') { remove(id); render(); }
    else if (a === 'move') openSheet({ kind: 'picklist', id: id });
    else if (a === 'focus') startFocus(id);
    else if (a.indexOf('day:') === 0) { const t = taskOf(id), s = snap(); t.due = a.slice(4); save(); render(); toast('Moved to ' + C.dayLabel(t.due, now()), () => restore(s)); }
  }

  // ---------- touches: tap, hold, swipe, spin ----------
  let touch = null, eat = 0;
  document.addEventListener('pointerdown', (e) => {
    if (pet) return;
    const b2 = e.target.closest('.bub.l2');
    if (b2 && maxRot() > 0) { const g = geo(); touch = { kind: 'spin', x: e.clientX, y: e.clientY, a0: Math.atan2(e.clientY - g.cy, g.right ? e.clientX - g.cx : g.cx - e.clientX) * 180 / Math.PI, rot0: ui.rot, moved: false, slot: Math.round(ui.rot / SLOT) }; return; }
    const row = e.target.closest('.row'); if (!row || e.target.closest('.chk') || ui.screen === 'focus') return;
    const t = taskOf(row.dataset.id); if (!t) return;
    touch = { kind: 'row', id: t.id, row: row, x: e.clientX, y: e.clientY, mode: '', done: !!t.done };
    touch.timer = setTimeout(() => { if (touch && touch.kind === 'row' && !touch.mode && !touch.done) { touch.mode = 'hold'; eat = Date.now(); openPetals(touch.id, touch.x, touch.y); } }, 430);
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (!touch) return;
    const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
    if (touch.kind === 'spin') {
      if (!touch.moved && Math.hypot(dx, dy) < 8) return;
      touch.moved = true;
      const g = geo(); let a = Math.atan2(e.clientY - g.cy, g.right ? e.clientX - g.cx : g.cx - e.clientX) * 180 / Math.PI;
      let d = a - touch.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      ui.rot = Math.max(-12, Math.min(maxRot() + 12, touch.rot0 + d)); placeRing2(false);
      const s = Math.round(ui.rot / SLOT); if (s !== touch.slot) { touch.slot = s; buzz('tick'); }
      return;
    }
    if (touch.mode === 'hold') { hoverPetal(e.clientX, e.clientY); return; }
    if (!touch.mode) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { clearTimeout(touch.timer); touch = null; return; }
      if (Math.abs(dx) > 12 && !touch.done) { clearTimeout(touch.timer); touch.mode = 'swipe'; touch.row.classList.add('drag'); }
    }
    if (touch && touch.mode === 'swipe') {
      const w = touch.row.parentNode, far = Math.abs(dx) > 96;
      touch.row.style.transform = 'translateX(' + dx + 'px)';
      w.classList.toggle('dr', dx > 0); w.classList.toggle('dl', dx < 0);
      if (far !== touch.far) { touch.far = far; if (far) buzz('click'); }
    }
  }, { passive: true });
  function endTouch(e, cancel) {
    const t = touch; touch = null; if (!t) return;
    clearTimeout(t.timer);
    if (t.kind === 'spin') { if (t.moved) { eat = Date.now(); ui.rot = Math.max(0, Math.min(maxRot(), Math.round(ui.rot / SLOT) * SLOT)); placeRing2(true); } return; }
    if (t.mode === 'hold') { eat = Date.now(); if (!cancel && pet && pet.hot) runPetal(pet.hot); return; }
    if (t.mode === 'swipe') {
      eat = Date.now();
      const dx = e.clientX - t.x, w = t.row.parentNode;
      t.row.classList.remove('drag');
      if (!cancel && Math.abs(dx) > 96) {
        t.row.style.transform = 'translateX(' + (dx > 0 ? innerWidth : -innerWidth) + 'px)';
        w.style.height = w.offsetHeight + 'px'; requestAnimationFrame(() => w.classList.add('gone'));
        setTimeout(() => { if (dx > 0) complete(t.id); else tomorrow(t.id); render(); }, 260);
      } else { t.row.style.transform = ''; w.classList.remove('dr', 'dl'); }
    }
  }
  document.addEventListener('pointerup', (e) => endTouch(e, false));
  document.addEventListener('pointercancel', (e) => endTouch(e, true));
  // Once a hold, a swipe or a drag has started, the page must not scroll under the finger.
  document.addEventListener('touchmove', (e) => { if ((pet || window.ORBIT.lock || (touch && (touch.mode === 'hold' || touch.mode === 'swipe' || touch.moved))) && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('.row, .bub, .pet')) e.preventDefault(); });

  // ---------- what each tap does ----------
  const A = {
    undo() { const u = toast.undo; toast.undo = null; $('#toast').hidden = true; if (u) { buzz('click'); u(); } },
    view(d) { if (ui.view === d.v && ui.screen === 'home') return; buzz('click'); ui.view = d.v; ui.day = null; go('home'); },
    home() { buzz('tick'); go('home', 'back'); },
    add() { buzz('click'); go('add'); },
    search() { buzz('click'); ui.q = ''; ui.sf = 'all'; go('search'); },
    stats() { buzz('click'); go('stats'); },
    settings() { buzz('tick'); openSheet({ kind: 'settings' }); },
    closesheet() { closeSheet(); },
    closepets() { closePetals(); },
    pet(d) { runPetal(d.p); },
    boardon(d) { const l = listOf(d.id); l.board = true; save(); buzz('click'); go('home'); },
    day(d) { buzz('tick'); ui.day = ui.day === d.d ? null : d.d; render(); },
    open(d) { buzz('tick'); if (ui.screen === 'search') remember(); ui.task = d.id; go('detail'); },
    toggle(d, el) {
      const t = taskOf(d.id); if (!t) return;
      if (t.done) { const s = snap(); t.done = null; const i = db.log.map((l) => l.d).lastIndexOf(C.ymd(now())); if (i >= 0) db.log.splice(i, 1); save(); buzz('tick'); render(); toast('Back on the list', () => restore(s)); return; }
      const row = el.closest('.row'), w = row.parentNode; buzz('click');
      row.classList.add('going'); el.disabled = true;
      setTimeout(() => { w.style.height = w.offsetHeight + 'px'; requestAnimationFrame(() => w.classList.add('gone')); }, 300);
      setTimeout(() => { complete(d.id); render(); }, 560);
    },
    example(d) { ui.add = 'Take out the bins ' + d.t; if (d.t.indexOf(',') > 0) ui.add = d.t; if (d.t === '!!!') ui.add = 'Pay the electric bill today 6pm !!!'; const ta = $('#addta'); ta.value = ui.add; updateAdd(); ta.focus(); buzz('tick'); },
    addgo() { commitAdd(false); },
    addopen() { commitAdd(true); },
    // details
    picklist() { openSheet({ kind: 'picklist', id: ui.task }); },
    setlist(d) { const t = taskOf(ui.sheet.id); if (t) { t.list = d.v || null; save(); buzz('click'); } closeSheet(); render(); },
    prio() { const t = taskOf(ui.task); t.prio = t.prio ? 0 : 1; save(); buzz('click'); render(); },
    nag() { const t = taskOf(ui.task); t.nag = !t.nag; if (t.nag && t.time && t.remind == null) t.remind = 0; save(); buzz('click'); render(); if (t.nag && !t.time) toast("Give it a time and it will keep buzzing"); askNotif(t.nag); },
    cleardate() { const t = taskOf(ui.task); if (t.time) { t.time = null; t.remind = null; } else { t.due = null; t.repeat = null; } save(); buzz('tick'); render(); },
    step(d) { const t = taskOf(ui.screen === 'focus' ? db.focus.id : ui.task), s = t.steps[+d.i]; s.done = !s.done; save(); buzz('click'); render(); },
    stepdel(d) { const t = taskOf(ui.task); t.steps.splice(+d.i, 1); save(); buzz('tick'); render(); },
    delete(d) { buzz('heavy'); remove(d.id); go('home', 'back'); },
    donedetail(d) { buzz('click'); complete(d.id); go('home', 'back'); },
    undone(d) { A.toggle({ id: d.id }); },
    focus(d) { startFocus(d.id); },
    // focus
    fpause() { const f = db.focus; if (f.end) { f.left = focusLeft(); f.end = null; } else { if (f.left <= 0) { f.left = 5 * 60000; f.total += f.left; } f.end = Date.now() + f.left; } save(); buzz('click'); render(); },
    fmore() { const f = db.focus; f.total += 5 * 60000; if (f.end) f.end += 5 * 60000; else f.left += 5 * 60000; save(); buzz('tick'); render(); },
    fskip() { const open = db.tasks.filter((x) => !x.done && C.inView(x, 'today', now())).sort(C.sortTasks), i = open.findIndex((x) => x.id === db.focus.id), nx = open[(i + 1) % Math.max(open.length, 1)]; if (nx && nx.id !== db.focus.id) startFocus(nx.id); else toast('Nothing else for today'); },
    fdone() { const id = db.focus.id; buzz('click'); complete(id); const nx = db.tasks.filter((x) => !x.done && C.inView(x, 'today', now())).sort(C.sortTasks)[0]; if (nx) startFocus(nx.id); else go('home', 'back'); },
    // can't-miss
    nagdone() { buzz('success'); complete(ui.task); go('home', 'back'); },
    nagsnooze(d) { buzz('click'); snooze(ui.task, +d.m); go('home', 'back'); },
    // search
    sf(d) { buzz('tick'); ui.sf = ui.sf === d.v && d.v !== 'all' ? 'all' : d.v; $('#sbody').innerHTML = searchBody(); },
    sclear() { ui.q = ''; ui.sf = 'all'; $('#sq').value = ''; $('#sbody').innerHTML = searchBody(); $('#sq').focus(); },
    sgo() { remember(); $('#sq').blur(); },
    recent(d) { ui.q = d.t; $('#sq').value = d.t; $('#sbody').innerHTML = searchBody(); },
    review() { ui.q = ''; ui.sf = 'late'; go('search'); },
    // settings
    haptics(d) { db.prefs.haptics = d.v; save(); buzz('click'); renderSheet(); },
    side(d) { db.prefs.side = d.v; save(); buzz('click'); render(); },
    nagloud() { db.prefs.nagLoud = !db.prefs.nagLoud; save(); buzz('click'); renderSheet(); },
    colors() { openSheet({ kind: 'colors' }); },
    tauto() { const p = db.prefs.theme; p.auto = !p.auto; if (!p.auto) p.month = now().getMonth() + 1; save(); applyTheme(); buzz('click'); render(); },
    tpattern() { db.prefs.theme.pattern = !db.prefs.theme.pattern; save(); buzz('click'); render(); },
    tmonth(d) { db.prefs.theme.auto = false; db.prefs.theme.month = +d.m; save(); applyTheme(); buzz('click'); render(); },
    asknotif() { try { Native.askNotif(); } catch (e) { /* ignore */ } closeSheet(); },
    export() {
      const name = 'orbit-todo-backup-' + C.ymd(now()) + '.json', s = JSON.stringify(db);
      if (Native && Native.exportFile) { try { Native.exportFile(name, s); } catch (e) { toast('Could not save the backup'); } }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = name; a.click(); }
      closeSheet();
    },
    import() { if (Native && Native.importFile) { try { Native.importFile(); } catch (e) { toast('Could not open the file picker'); } } else toast('Open the backup from the phone app'); closeSheet(); },
    // lists
    newlist() { buzz('click'); openSheet({ kind: 'list', id: null, icon: 'tag' }); setTimeout(() => $('#lname') && $('#lname').focus(), 300); },
    editlist(d) { const l = listOf(d.id); openSheet({ kind: 'list', id: l.id, icon: l.icon || 'tag' }); },
    licon(d) { ui.sheet.name = $('#lname').value; ui.sheet.icon = d.v; buzz('tick'); renderSheet(); },
    lsave() {
      const name = $('#lname').value.trim(), s = ui.sheet; if (!name) { toast('Give the list a name'); return; }
      if (s.id) { const l = listOf(s.id); l.name = name; l.icon = s.icon; } else { const l = { id: uid(), name: name, icon: s.icon }; db.lists.push(l); ui.view = l.id; ui.rot = maxRot(); }
      save(); buzz('click'); closeSheet(); go('home');
    },
    ldelete() { const l = listOf(ui.sheet.id); openSheet({ kind: 'confirm', title: 'Delete ' + l.name + '?', text: 'The list goes away. Its tasks move to Inbox, so nothing is lost.', yes: 'Delete the list', run: () => { const s = snap(); db.tasks.forEach((t) => { if (t.list === l.id) t.list = null; }); db.lists = db.lists.filter((x) => x.id !== l.id); ui.view = 'inbox'; save(); go('home'); toast('List deleted', () => restore(s)); } }); },
    confirmyes() { const r = ui.sheet.run; closeSheet(); buzz('heavy'); r(); }
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (Date.now() - eat < 350 && !el.closest('#pets')) { e.preventDefault(); return; }
    const f = A[el.dataset.act]; if (f) f(el.dataset, el, e);
  });
  document.addEventListener('input', (e) => {
    const id = e.target.id, t = taskOf(ui.task);
    if (id === 'addta') { ui.add = e.target.value.replace(/\n/g, ' '); if (ui.add !== e.target.value) { e.target.value = ui.add; commitAdd(false); return; } updateAdd(); }
    else if (id === 'dtitle' && t) { t.title = e.target.value.replace(/\n/g, ' '); grow(e.target); }
    else if (id === 'dnote' && t) { t.note = e.target.value; grow(e.target); }
    else if (id === 'sq') { ui.q = e.target.value; $('#sbody').innerHTML = searchBody(); }
  });
  document.addEventListener('change', (e) => {
    const id = e.target.id, v = e.target.value, t = taskOf(ui.task);
    if (id === 'dtitle' && t) { if (!t.title.trim()) t.title = 'Untitled'; save(); }
    else if (id === 'dnote' && t) save();
    else if (id === 'ddate' && t) { t.due = v || null; if (!v) { t.time = null; t.remind = null; t.repeat = null; } save(); render(); }
    else if (id === 'dtime' && t) { t.time = v || null; if (v && !t.due) { const p = C.parse('x at ' + v, now(), []); t.due = p.due || C.ymd(now()); } t.remind = v ? (t.remind != null ? t.remind : t.nag ? 0 : db.prefs.lead) : null; save(); render(); askNotif(!!v); }
    else if (id === 'dremind' && t) { t.remind = v === 'off' ? null : +v; save(); render(); askNotif(t.remind != null); }
    else if (id === 'drepeat' && t) {
      t.repeat = v === 'never' ? null : v === 'week2' ? { unit: 'week', n: 2 } : { unit: v, n: 1 };
      if (t.repeat && !t.due) t.due = C.ymd(now());
      if (t.repeat && t.repeat.unit === 'week') t.repeat.dow = C.fromYmd(t.due).getDay();
      save(); render();
    }
    else if (id === 'stepin' && t && v.trim()) { t.steps.push({ t: v.trim(), done: false }); save(); buzz('tick'); render(); const el = $('#stepin'); el.focus(); el.scrollIntoView({ block: 'center' }); }
    else if (id === 'plead') { db.prefs.lead = +v; save(); renderSheet(); }
    else if (id === 'pnag') { db.prefs.nagEvery = +v; save(); renderSheet(); }
    else if (id === 'pquiet' && v) { db.prefs.quietAt = v; save(); renderSheet(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const id = e.target.id;
    if (id === 'addta') { e.preventDefault(); commitAdd(false); }
    else if (id === 'dtitle' || id === 'stepin' || id === 'lname') { e.preventDefault(); if (id === 'lname') A.lsave(); else e.target.blur(); }
    else if (id === 'sq') { remember(); e.target.blur(); }
  });
  window.addEventListener('resize', () => { if (ui.screen === 'home' && !pet) { ui.anim = ''; render(); } });

  // ---------- what the phone side calls ----------
  window.App = {
    back() {
      if (pet) { closePetals(); return true; }
      if (ui.sheet) { closeSheet(); return true; }
      if (ui.screen !== 'home') { go('home', 'back'); return true; }
      if (ui.view !== 'today') { ui.view = 'today'; go('home', 'back'); return true; }
      return false;
    },
    resume() { applyActions(); if (H.tick) H.tick(); applyTheme(); ui.anim = ''; if (ui.screen === 'home' || ui.screen === 'stats') render(); sync(); },
    open(json) {
      let o = {}; try { o = JSON.parse(json || '{}'); } catch (e) { o = {}; }
      applyActions();
      if (o.add) go('add');
      else if (o.task && taskOf(o.task)) { ui.task = o.task; go(o.nag && !taskOf(o.task).done ? 'nag' : 'detail'); }
    },
    imported(text) {
      let got = null; try { got = JSON.parse(text); } catch (e) { got = null; }
      if (!got || !Array.isArray(got.tasks) || !Array.isArray(got.lists)) { toast("That file isn't an Orbit To-Do backup"); return; }
      openSheet({ kind: 'confirm', title: 'Bring this backup back?', text: 'It has ' + got.tasks.length + ' tasks in ' + got.lists.length + ' lists. Everything in the app now is replaced by it.', yes: 'Replace with the backup', run: () => {
        db = Object.assign(blank(), got); db.prefs = Object.assign(blank().prefs, got.prefs || {}); db.prefs.theme = Object.assign(blank().prefs.theme, (got.prefs && got.prefs.theme) || {});
        save(); applyTheme(); ui.view = 'today'; go('home'); toast('Backup brought back');
      } });
    },
    notifResult(ok) { toast(ok ? 'Reminders are on' : 'Reminders stay off until notifications are allowed'); },
    said(msg) { toast(msg); }
  };

  // What more.js builds on.
  window.ORBIT = { get db() { return db; }, set db(v) { db = v; }, ui: ui, H: H, A: A, SCREENS: SCREENS, SHEETS: SHEETS, IC: IC, Native: Native, $: $, $$: $$, esc: esc, now: now, uid: uid, cap: cap, svg: svg,
    save: save, render: render, go: go, toast: toast, buzz: buzz, snap: snap, restore: restore, taskOf: taskOf, listOf: listOf, newTask: newTask, finish: finish, complete: complete,
    rowHtml: rowHtml, emptyHtml: emptyHtml, metaOf: metaOf, wheelHtml: wheelHtml, patternHtml: patternHtml, openSheet: openSheet, closeSheet: closeSheet, renderSheet: renderSheet, seg: seg, sw: sw, theme: theme, leftToday: leftToday, party: party,
    lock: false, eat() { eat = Date.now(); }, busy() { return !!(pet || touch); },
    boot() { load(); applyActions(); if (H.tick) H.tick(); applyTheme(); render(); sync(); midnight(); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !Native) window.App.resume(); });
})();
