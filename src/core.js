// Orbit To-Do: the parts with no screen. Dates, reading a typed task ("call Jamie tomorrow 9am #work !high"),
// repeats, reminders and the week's numbers. Kept apart from the screens so it can be tested on its own (tests/check.js).
(function () {
  'use strict';
  const DOW = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromYmd = (s) => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const addDays = (s, n) => { const d = fromYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const hm = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const dayDiff = (a, b) => Math.round((fromYmd(a) - fromYmd(b)) / 86400000);
  function addMonths(s, n) {
    const d = fromYmd(s), day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return ymd(d);
  }
  // When a task is due, as a time in milliseconds. A task with a date and no time counts as due at the end of that day.
  function dueMs(t) {
    if (!t.due) return null;
    const d = fromYmd(t.due);
    if (t.time) { const p = t.time.split(':').map(Number); d.setHours(p[0], p[1], 0, 0); } else d.setHours(23, 59, 59, 0);
    return d.getTime();
  }
  const isLate = (t, now) => !t.done && !!t.due && dueMs(t) < now.getTime();

  // ---------- words for dates and times ----------
  function timeLabel(s) {
    if (!s) return '';
    const p = s.split(':').map(Number), h = p[0] % 12 || 12;
    return h + ':' + pad(p[1]) + (p[0] < 12 ? ' AM' : ' PM');
  }
  function dayLabel(s, now, short) {
    const n = dayDiff(s, ymd(now));
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n === -1) return 'Yesterday';
    const d = fromYmd(s), w = DOW[d.getDay()], m = MON[d.getMonth()];
    const cap = (x, k) => x[0].toUpperCase() + x.slice(1, k);
    if (n > 1 && n < 7) return cap(w, short ? 3 : 99);
    return cap(w, 3) + ', ' + cap(m, 3) + ' ' + d.getDate() + (d.getFullYear() !== now.getFullYear() ? ', ' + d.getFullYear() : '');
  }
  function whenLabel(t, now) {
    if (!t.due) return '';
    return dayLabel(t.due, now) + (t.time ? ' · ' + timeLabel(t.time) : '');
  }
  function repeatLabel(r) {
    if (!r) return 'Never';
    const n = r.n || 1;
    if (r.unit === 'weekday') return 'Every weekday';
    if (r.unit === 'day') return n === 1 ? 'Every day' : 'Every ' + n + ' days';
    if (r.unit === 'week') {
      const d = r.dow != null ? DOW[r.dow][0].toUpperCase() + DOW[r.dow].slice(1) : '';
      return n === 1 ? (d ? 'Every ' + d : 'Every week') : 'Every ' + n + ' weeks';
    }
    return n === 1 ? 'Every month' : 'Every ' + n + ' months';
  }
  function remindLabel(m) {
    if (m == null) return 'Off';
    if (m === 0) return 'At the time';
    if (m < 60) return m + ' min before';
    if (m % 1440 === 0) return m / 1440 === 1 ? '1 day before' : m / 1440 + ' days before';
    return m / 60 === 1 ? '1 hour before' : m / 60 + ' hours before';
  }

  // ---------- reading a typed task ----------
  // Returns what was understood plus "found": the pieces of the text that were read as a date, time, list and so on,
  // so the screen can light them up as you type.
  function parse(text, now, lists) {
    now = now || new Date();
    const src = String(text || '');
    let work = src;
    const found = [];
    const out = { title: '', due: null, time: null, prio: 0, list: null, newList: null, repeat: null, nag: false, found: found, many: null };
    const take = (re, kind, fn) => {
      const m = re.exec(work);
      if (!m) return false;
      if (fn(m) === false) return false;
      found.push({ s: m.index, e: m.index + m[0].length, kind: kind });
      work = work.slice(0, m.index) + ' '.repeat(m[0].length) + work.slice(m.index + m[0].length);
      return true;
    };
    const today = ymd(now);
    let rel = null; // a time set by "in 2 hours"

    take(/(^|\s)(!cant-?miss|!nag|!!!)(?=\s|$)/i, 'nag', () => { out.nag = true; out.prio = 1; });
    take(/(^|\s)(!!+|!high|!urgent|!important|!1)(?=\s|$)/i, 'prio', () => { out.prio = 1; });
    take(/(^|\s)#([\w-]+)/, 'list', (m) => {
      const want = m[2].toLowerCase().replace(/-/g, ' ');
      const hit = (lists || []).find((l) => l.name.toLowerCase() === want) || (lists || []).find((l) => l.name.toLowerCase().indexOf(want) === 0);
      if (hit) out.list = hit.id; else out.newList = m[2][0].toUpperCase() + m[2].slice(1).replace(/-/g, ' ');
    });

    const dowRe = '(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)';
    const dowOf = (w) => DOW.findIndex((d) => d.indexOf(w.toLowerCase().slice(0, 3)) === 0);
    const nextDow = (k, from, strict) => { let n = (k - fromYmd(from).getDay() + 7) % 7; if (n === 0 && strict) n = 7; return addDays(from, n); };

    // repeats
    take(new RegExp('\\b(?:every|each)\\s+(\\d+)\\s+(day|week|month)s?\\b', 'i'), 'repeat', (m) => { out.repeat = { unit: m[2].toLowerCase(), n: Math.max(1, +m[1]) }; });
    if (!out.repeat) take(new RegExp('\\b(?:every|each)\\s+' + dowRe + '\\b', 'i'), 'repeat', (m) => {
      const k = dowOf(m[1]); out.repeat = { unit: 'week', n: 1, dow: k }; out.due = nextDow(k, today, false);
    });
    if (!out.repeat) take(/\b(?:every\s+weekday|weekdays)\b/i, 'repeat', () => { out.repeat = { unit: 'weekday', n: 1 }; });
    if (!out.repeat) take(/\b(?:every\s*day|daily|every\s+(?:morning|night|evening))\b/i, 'repeat', () => { out.repeat = { unit: 'day', n: 1 }; });
    if (!out.repeat) take(/\b(?:every\s+week|weekly)\b/i, 'repeat', () => { out.repeat = { unit: 'week', n: 1 }; });
    if (!out.repeat) take(/\b(?:every\s+month|monthly)\b/i, 'repeat', () => { out.repeat = { unit: 'month', n: 1 }; });

    // dates
    const setDue = (d) => { out.due = d; };
    take(/\bin\s+(\d+|an?|a\s+couple\s+of|a\s+few)\s*(min(?:ute)?s?|h(?:ou)?rs?|days?|weeks?|months?)\b/i, 'date', (m) => {
      const q = /^\d+$/.test(m[1]) ? +m[1] : /couple/.test(m[1]) ? 2 : /few/.test(m[1]) ? 3 : 1, u = m[2].toLowerCase();
      if (u[0] === 'm' && u.indexOf('mo') !== 0) rel = new Date(now.getTime() + q * 60000);
      else if (u[0] === 'h') rel = new Date(now.getTime() + q * 3600000);
      else if (u[0] === 'd') setDue(addDays(today, q));
      else if (u[0] === 'w') setDue(addDays(today, q * 7));
      else setDue(addMonths(today, q));
      if (rel) { setDue(ymd(rel)); out.time = hm(rel); }
    });
    const dated = () => found.some((f) => f.kind === 'date');
    if (!dated()) take(/\b(?:(?:by|on|due)\s+)?(today|tonight|tomorrow|tmrw|tmw|tom)\b/i, 'date', (m) => {
      const w = m[1].toLowerCase();
      setDue(w === 'today' || w === 'tonight' ? today : addDays(today, 1));
      if (w === 'tonight') out.time = '20:00';
    });
    if (!dated()) take(/\bnext\s+week\b/i, 'date', () => setDue(addDays(today, 7)));
    if (!dated()) take(/\bnext\s+month\b/i, 'date', () => setDue(addMonths(today, 1)));
    if (!dated()) take(/\b(?:this\s+)?weekend\b/i, 'date', () => setDue(nextDow(6, today, false)));
    if (!dated()) take(new RegExp('\\b(?:(?:by|on|due)\\s+)?(next\\s+|this\\s+)?' + dowRe + '\\b', 'i'), 'date', (m) => {
      const k = dowOf(m[2]); let d = nextDow(k, today, true);
      if (m[1] && /next/i.test(m[1]) && dayDiff(d, today) < 7 - ((now.getDay() + 6) % 7)) d = addDays(d, 7);
      setDue(d);
    });
    const monRe = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
    const onMonth = (mi, day) => {
      if (day < 1 || day > 31) return false;
      let y = now.getFullYear();
      if (ymd(new Date(y, mi, day)) < today) y += 1;
      setDue(ymd(new Date(y, mi, day)));
    };
    if (!dated()) take(new RegExp('\\b(?:(?:by|on|due)\\s+)?' + monRe + '\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b', 'i'), 'date', (m) => onMonth(MON.findIndex((x) => x.indexOf(m[1].toLowerCase().slice(0, 3)) === 0), +m[2]));
    if (!dated()) take(new RegExp('\\b(?:(?:by|on|due)\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + monRe + '\\b', 'i'), 'date', (m) => onMonth(MON.findIndex((x) => x.indexOf(m[2].toLowerCase().slice(0, 3)) === 0), +m[1]));
    if (!dated()) take(/\b(?:(?:by|on|due)\s+)?(\d{1,2})\/(\d{1,2})\b/, 'date', (m) => (+m[1] >= 1 && +m[1] <= 12 ? onMonth(+m[1] - 1, +m[2]) : false));
    if (!dated()) take(/\b(?:by|on|due)?\s*the\s+(\d{1,2})(?:st|nd|rd|th)\b/i, 'date', (m) => {
      const day = +m[1]; if (day < 1 || day > 31) return false;
      let d = new Date(now.getFullYear(), now.getMonth(), day);
      if (ymd(d) < today) d = new Date(now.getFullYear(), now.getMonth() + 1, day);
      setDue(ymd(d));
    });

    // times
    if (!rel) {
      const timed = () => found.some((f) => f.kind === 'time');
      take(/\b(?:at\s+)?(noon|midnight)\b/i, 'time', (m) => { out.time = m[1].toLowerCase() === 'noon' ? '12:00' : '23:59'; });
      if (!timed()) take(/\b(?:at\s+|@\s*)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?|a|p)(?=\s|$|[,.])/i, 'time', (m) => {
        let h = +m[1]; const mi = +(m[2] || 0), pm = /p/i.test(m[3]);
        if (h > 12 || mi > 59 || h < 1) return false;
        if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0;
        out.time = pad(h) + ':' + pad(mi);
      });
      if (!timed()) take(/\b(?:at\s+|@\s*)?(\d{1,2}):(\d{2})\b/, 'time', (m) => { if (+m[1] > 23 || +m[2] > 59) return false; out.time = pad(+m[1]) + ':' + pad(+m[2]); });
      if (!timed()) take(/\b(?:at|@)\s*(\d{1,2})\b(?!\s*(?:%|st|nd|rd|th))/i, 'time', (m) => {
        let h = +m[1]; if (h > 23) return false;
        if (h >= 1 && h <= 6) h += 12; // "at 3" means the afternoon
        out.time = pad(h) + ':00';
      });
      if (!timed()) take(/\b(?:in\s+the\s+|this\s+)?(morning|afternoon|evening)\b/i, 'time', (m) => { out.time = { morning: '09:00', afternoon: '14:00', evening: '19:00' }[m[1].toLowerCase()]; });
      if (out.time && !out.due) {
        const p = out.time.split(':').map(Number), at = new Date(now); at.setHours(p[0], p[1], 0, 0);
        out.due = at > now ? today : addDays(today, 1);
      }
    }
    if (out.repeat && !out.due) {
      out.due = out.repeat.unit === 'weekday' ? nextWeekday(today, false) : today;
      if (out.time && out.due === today) { const p = out.time.split(':').map(Number), at = new Date(now); at.setHours(p[0], p[1], 0, 0); if (at <= now) out.due = nextDue({ due: today, repeat: out.repeat }, today); }
    }
    if (out.repeat && out.repeat.unit === 'week' && out.repeat.dow == null && out.due) out.repeat.dow = fromYmd(out.due).getDay();

    out.title = work.replace(/\s+/g, ' ').replace(/\s+(at|on|by|due|@)\s*$/i, '').replace(/^[\s,.-]+|[\s,-]+$/g, '').trim();
    if (out.title) out.title = out.title[0].toUpperCase() + out.title.slice(1);
    // "milk, eggs, bread" with no date is three tasks at once.
    if (!out.due && !out.repeat) {
      const parts = out.title.split(/\s*,\s*/).filter(Boolean);
      if (parts.length >= 3 && parts.every((p) => p.split(' ').length <= 4)) out.many = parts.map((p) => p[0].toUpperCase() + p.slice(1));
    }
    found.sort((a, b) => a.s - b.s);
    return out;
  }

  // ---------- repeats ----------
  function nextWeekday(from, strict) {
    let d = strict ? addDays(from, 1) : from;
    while ([0, 6].indexOf(fromYmd(d).getDay()) >= 0) d = addDays(d, 1);
    return d;
  }
  // The next date for a repeating task, after it was done on "doneOn". It never lands in the past.
  function nextDue(t, doneOn) {
    const r = t.repeat, n = (r && r.n) || 1;
    let d = t.due || doneOn;
    const step = (x) => (r.unit === 'weekday' ? nextWeekday(x, true) : r.unit === 'day' ? addDays(x, n) : r.unit === 'week' ? addDays(x, 7 * n) : addMonths(x, n));
    d = step(d);
    let guard = 0;
    while (d <= doneOn && guard++ < 800) d = step(d);
    return d;
  }

  // ---------- which tasks go where ----------
  function inView(t, view, now) {
    const today = ymd(now);
    if (view === 'today') return !!t.due && t.due <= today;
    if (view === 'inbox') return !t.list;
    if (view === 'upcoming') return !!t.due && t.due > today;
    if (view === 'all') return true;
    return t.list === view;
  }
  function sortTasks(a, b) {
    const da = a.due || '9999', db = b.due || '9999';
    if (da !== db) return da < db ? -1 : 1;
    const ta = a.time || '99:99', tb = b.time || '99:99';
    if (ta !== tb) return ta < tb ? -1 : 1;
    if ((b.prio || 0) !== (a.prio || 0)) return (b.prio || 0) - (a.prio || 0);
    return (a.made || 0) - (b.made || 0);
  }

  // ---------- reminders handed to the phone ----------
  // One entry per open task that has a time. "at" is when to buzz; a can't-miss task that is already late buzzes in a minute.
  function reminders(tasks, now, prefs) {
    const out = [], t0 = now.getTime();
    tasks.forEach((t) => {
      if (t.done || !t.due || !t.time || t.remind == null) return;
      const due = dueMs(t);
      let at = due - t.remind * 60000;
      if (at <= t0) {
        if (due > t0) at = due; // inside the lead time: remind at the time itself
        else if (t.nag) at = t0 + 60000;
        else return;
      }
      out.push({ id: t.id, title: t.title, sub: timeLabel(t.time), at: at, due: due, nag: !!t.nag, every: (prefs && prefs.nagEvery) || 5, quiet: (prefs && prefs.quietAt) || '22:00', loud: !!(t.nag && prefs && prefs.nagLoud) });
    });
    return out.sort((a, b) => a.at - b.at);
  }

  // ---------- the week's numbers ----------
  // log: [{ d: 'YYYY-MM-DD', list, late }] with one line per task finished.
  function streak(log, now) {
    const days = {}; log.forEach((l) => { days[l.d] = 1; });
    let d = ymd(now), n = 0;
    if (!days[d]) d = addDays(d, -1);
    while (days[d]) { n++; d = addDays(d, -1); }
    return n;
  }
  function weekStats(log, now) {
    const today = ymd(now), start = addDays(today, -6), per = [];
    for (let i = 0; i < 7; i++) { const d = addDays(start, i); per.push({ d: d, n: 0 }); }
    let done = 0, onTime = 0; const byList = {};
    log.forEach((l) => {
      if (l.d < start || l.d > today) return;
      done++; if (!l.late) onTime++;
      per[dayDiff(l.d, start)].n++;
      byList[l.list || ''] = (byList[l.list || ''] || 0) + 1;
    });
    let best = null; per.forEach((p) => { if (p.n && (!best || p.n > best.n)) best = p; });
    return { start: start, end: today, per: per, done: done, onTime: done ? Math.round(onTime * 100 / done) : null, best: best, byList: byList, streak: streak(log, now) };
  }

  // ---------- habits ----------
  // A habit: { goal: times a day, log: { 'YYYY-MM-DD': times done } }.
  const habitKept = (h, d) => ((h.log && h.log[d]) || 0) >= (h.goal || 1);
  function habitStreak(h, today) {
    let d = today, n = 0;
    if (!habitKept(h, d)) d = addDays(d, -1);
    while (habitKept(h, d)) { n++; d = addDays(d, -1); }
    return n;
  }
  // For the month so far: each day is 2 (every habit kept), 1 (some) or 0 (none), plus the share kept overall.
  function habitMonth(habits, today) {
    const first = today.slice(0, 8) + '01', days = [], hs = habits.filter((h) => h.made == null || ymd(new Date(h.made)) <= today);
    let kept = 0, poss = 0;
    for (let d = first; d <= today; d = addDays(d, 1)) {
      const live = hs.filter((h) => h.made == null || ymd(new Date(h.made)) <= d), k = live.filter((h) => habitKept(h, d)).length;
      days.push(!live.length || k === 0 ? 0 : k === live.length ? 2 : 1); kept += k; poss += live.length;
    }
    return { days: days, pct: poss ? Math.round(kept * 100 / poss) : null, total: new Date(fromYmd(first).getFullYear(), fromYmd(first).getMonth() + 1, 0).getDate() };
  }

  // ---------- routines ----------
  // when: null (only when tapped) or { unit: 'day' | 'weekday' | 'week' | 'month', dow }. Is it due to add itself on this date?
  function routineDue(r, d) {
    const w = r.when; if (!w || r.last === d) return false;
    const dt = fromYmd(d), day = dt.getDay();
    if (w.unit === 'day') return true;
    if (w.unit === 'weekday') return day >= 1 && day <= 5;
    if (w.unit === 'week') return day === (w.dow == null ? 1 : w.dow);
    return dt.getDate() === 1;
  }
  function routineLabel(r) {
    const w = r.when; if (!w) return 'Only when you tap';
    if (w.unit === 'day') return 'Every day';
    if (w.unit === 'weekday') return 'Every weekday';
    if (w.unit === 'week') return 'Every ' + DOW[w.dow == null ? 1 : w.dow][0].toUpperCase() + DOW[w.dow == null ? 1 : w.dow].slice(1);
    return 'The 1st of each month';
  }

  // ---------- spreading out a packed day ----------
  // Over the next 7 days: if one day has 6 or more tasks and at least 3 more than the lightest day, suggest moving the
  // loose ones (no set time, not repeating, not high priority) to the lightest days until things are even.
  function spread(tasks, today) {
    const days = []; for (let i = 1; i <= 7; i++) days.push(addDays(today, i));
    const count = {}; days.forEach((d) => { count[d] = 0; });
    const open = tasks.filter((t) => !t.done && t.due && count[t.due] != null);
    open.forEach((t) => { count[t.due]++; });
    const heavy = days.slice().sort((a, b) => count[b] - count[a])[0], light0 = days.slice().sort((a, b) => count[a] - count[b])[0];
    if (count[heavy] < 6 || count[heavy] - count[light0] < 3) return null;
    const before = count[heavy], lightBefore = count[light0], moves = [];
    const loose = open.filter((t) => t.due === heavy && !t.time && !t.repeat && !t.prio);
    for (let i = loose.length - 1; i >= 0; i--) {
      const light = days.slice().sort((a, b) => count[a] - count[b] || (a < b ? -1 : 1))[0];
      if (count[heavy] - count[light] < 2) break;
      moves.push({ id: loose[i].id, to: light }); count[heavy]--; count[light]++;
    }
    return moves.length ? { heavy: heavy, n: before, light: light0, lightN: lightBefore, moves: moves } : null;
  }

  // ---------- a scanned list ----------
  // Tidies the lines read from a photo: drops bullets, boxes and numbering, and anything too short to be a task.
  function cleanLines(lines) {
    const out = [];
    (lines || []).forEach((l) => {
      let s = String(l || '').replace(/^\s*(?:[-–—•·*○●▪□☐☑✓✔]+|\[[ xX]?\]|\(?\d{1,2}[.)]|[a-zA-Z][.)])\s*/, '').replace(/\s+/g, ' ').trim();
      if (s.replace(/[^A-Za-z0-9]/g, '').length < 2) return;
      s = s[0].toUpperCase() + s.slice(1);
      if (out.indexOf(s) < 0) out.push(s);
    });
    return out.slice(0, 40);
  }

  // ---------- the day plan ----------
  const mins = (hm2) => { const p = String(hm2).split(':').map(Number); return p[0] * 60 + p[1]; };
  const fromMins = (m) => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
  function durLabel(m) { const h = Math.floor(m / 60), r = m % 60; return (h ? h + 'h' : '') + (h && r ? ' ' : '') + (r || !h ? r + 'm' : ''); }

  const C = { DOW: DOW, MON: MON, pad: pad, ymd: ymd, fromYmd: fromYmd, addDays: addDays, addMonths: addMonths, dayDiff: dayDiff, hm: hm, dueMs: dueMs, isLate: isLate,
    timeLabel: timeLabel, dayLabel: dayLabel, whenLabel: whenLabel, repeatLabel: repeatLabel, remindLabel: remindLabel,
    parse: parse, nextDue: nextDue, nextWeekday: nextWeekday, inView: inView, sortTasks: sortTasks, reminders: reminders, streak: streak, weekStats: weekStats,
    habitKept: habitKept, habitStreak: habitStreak, habitMonth: habitMonth, routineDue: routineDue, routineLabel: routineLabel, spread: spread, cleanLines: cleanLines, mins: mins, fromMins: fromMins, durLabel: durLabel };
  if (typeof window !== 'undefined') window.CORE = C;
  if (typeof module !== 'undefined') module.exports = C;
})();
