// Checks the parts with no screen: node tests/check.js
const C = require('../src/core.js');
const P = require('../src/palettes.js');
let fails = 0, n = 0;
function eq(got, want, what) {
  n++;
  if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.log('FAIL ' + what + '\n  got  ' + JSON.stringify(got) + '\n  want ' + JSON.stringify(want)); }
}
const now = new Date(2026, 11, 13, 19, 0, 0); // Sunday Dec 13 2026, 7:00 PM
const lists = [{ id: 'work', name: 'Work' }, { id: 'home', name: 'Home' }, { id: 'err', name: 'Errands' }];
const p = (s) => C.parse(s, now, lists);

let r = p('Call Jamie about the parts order tomorrow 9am #work !high');
eq([r.title, r.due, r.time, r.list, r.prio], ['Call Jamie about the parts order', '2026-12-14', '09:00', 'work', 1], 'the mockup sentence');
eq(r.found.map((f) => f.kind), ['date', 'time', 'list', 'prio'], 'found pieces in order');
r = p('every Friday 5pm take out the bins');
eq([r.title, r.due, r.time, r.repeat], ['Take out the bins', '2026-12-18', '17:00', { unit: 'week', n: 1, dow: 5 }], 'every Friday 5pm');
r = p('stretch in 2 hours');
eq([r.title, r.due, r.time], ['Stretch', '2026-12-13', '21:00'], 'in 2 hours');
r = p('check email in 6 hours');
eq([r.due, r.time], ['2026-12-14', '01:00'], 'in 6 hours crosses midnight');
r = p('send the report by the 20th');
eq([r.title, r.due, r.time], ['Send the report', '2026-12-20', null], 'by the 20th');
r = p('pay rent on the 1st');
eq([r.title, r.due], ['Pay rent', '2027-01-01'], 'the 1st rolls to next month');
r = p('milk, eggs, bread');
eq(r.many, ['Milk', 'Eggs', 'Bread'], 'three tasks at once');
eq(p('milk, eggs, bread tomorrow').many, null, 'a dated line is one task');
r = p('lunch with Dana friday at noon');
eq([r.title, r.due, r.time], ['Lunch with Dana', '2026-12-18', '12:00'], 'friday at noon');
r = p('dentist at 3');
eq([r.due, r.time], ['2026-12-14', '15:00'], '"at 3" is the afternoon, and tomorrow once it has passed');
r = p('call mom at 8pm');
eq([r.due, r.time], ['2026-12-13', '20:00'], 'a time still ahead today stays today');
r = p('oil change dec 28');
eq([r.title, r.due], ['Oil change', '2026-12-28'], 'month and day');
r = p('taxes 4/15');
eq(r.due, '2027-04-15', 'm/d in the past rolls a year');
r = p('water plants every day');
eq([r.title, r.due, r.repeat], ['Water plants', '2026-12-13', { unit: 'day', n: 1 }], 'every day');
r = p('standup every weekday 9am');
eq([r.due, r.repeat.unit], ['2026-12-14', 'weekday'], 'weekdays start Monday');
r = p('buy 2 filters #garage');
eq([r.title, r.newList, r.due], ['Buy 2 filters', 'Garage', null], 'a new list from a tag; bare numbers are not times');
r = p('order 15 towels monday');
eq([r.title, r.due, r.time], ['Order 15 towels', '2026-12-14', null], 'numbers in the title are left alone');
r = p('pay electric bill !!!');
eq([r.title, r.nag, r.prio], ['Pay electric bill', true, 1], 'three bangs is can\'t-miss');
r = p('gym tonight');
eq([r.due, r.time], ['2026-12-13', '20:00'], 'tonight');
r = p('review quotes next week');
eq(r.due, '2026-12-20', 'next week');
r = p('Meeting at 14:30 tomorrow');
eq([r.title, r.due, r.time], ['Meeting', '2026-12-14', '14:30'], '24-hour time');
eq(p('').title, '', 'empty text');

// repeats
eq(C.nextDue({ due: '2026-12-13', repeat: { unit: 'day', n: 1 } }, '2026-12-13'), '2026-12-14', 'daily');
eq(C.nextDue({ due: '2026-12-10', repeat: { unit: 'day', n: 1 } }, '2026-12-13'), '2026-12-14', 'daily, done late, never lands in the past');
eq(C.nextDue({ due: '2026-12-18', repeat: { unit: 'weekday', n: 1 } }, '2026-12-18'), '2026-12-21', 'weekday skips the weekend');
eq(C.nextDue({ due: '2026-12-14', repeat: { unit: 'week', n: 2 } }, '2026-12-14'), '2026-12-28', 'every 2 weeks');
eq(C.nextDue({ due: '2027-01-31', repeat: { unit: 'month', n: 1 } }, '2027-01-31'), '2027-02-28', 'month end clamps');

// labels
eq(C.timeLabel('09:00'), '9:00 AM', 'time label');
eq(C.timeLabel('00:15'), '12:15 AM', 'midnight label');
eq(C.dayLabel('2026-12-14', now), 'Tomorrow', 'tomorrow label');
eq(C.dayLabel('2026-12-16', now), 'Wednesday', 'weekday label');
eq(C.dayLabel('2026-12-28', now), 'Mon, Dec 28', 'date label');
eq(C.repeatLabel({ unit: 'week', n: 1, dow: 1 }), 'Every Monday', 'repeat label');
eq(C.remindLabel(15), '15 min before', 'remind label');

// reminders
const tasks = [
  { id: 'a', title: 'A', due: '2026-12-14', time: '09:00', remind: 15 },
  { id: 'b', title: 'B', due: '2026-12-13', time: '19:10', remind: 15 },
  { id: 'c', title: 'C', due: '2026-12-13', time: '18:00', remind: 0 },
  { id: 'd', title: 'D', due: '2026-12-13', time: '18:00', remind: 0, nag: true },
  { id: 'e', title: 'E', due: '2026-12-14', time: '09:00', remind: null },
  { id: 'f', title: 'F', due: '2026-12-14', time: '09:00', remind: 0, done: 5 },
  { id: 'g', title: 'G', due: '2026-12-14', remind: 0 }
];
const rem = C.reminders(tasks, now, { nagEvery: 5, quietAt: '22:00' });
eq(rem.map((x) => x.id), ['d', 'b', 'a'], 'which tasks get a reminder, soonest first');
eq(rem[2].at, new Date(2026, 11, 14, 8, 45).getTime(), '15 minutes before');
eq(rem[1].at, new Date(2026, 11, 13, 19, 10).getTime(), 'inside the lead time it reminds at the time');
eq(rem[0].at, now.getTime() + 60000, 'a late can\'t-miss task buzzes in a minute');

// views
eq(C.inView({ due: '2026-12-11' }, 'today', now), true, 'overdue shows in Today');
eq(C.inView({ due: '2026-12-14' }, 'today', now), false, 'tomorrow is not Today');
eq(C.inView({ list: null }, 'inbox', now), true, 'no list is Inbox');
eq(C.isLate({ due: '2026-12-13', time: '18:00' }, now), true, 'late by time');
eq(C.isLate({ due: '2026-12-13' }, now), false, 'a date with no time is not late until the day ends');

// stats
const log = [{ d: '2026-12-13', list: 'work' }, { d: '2026-12-12', list: 'work', late: true }, { d: '2026-12-11', list: 'home' }, { d: '2026-12-09', list: 'home' }, { d: '2026-12-01', list: 'home' }];
eq(C.streak(log, now), 3, 'streak');
eq(C.streak(log.slice(1), now), 2, 'streak still counts if today has none yet');
const w = C.weekStats(log, now);
eq([w.done, w.onTime, w.per.map((x) => x.n), w.byList], [4, 75, [0, 0, 1, 0, 1, 1, 1], { work: 2, home: 2 }], 'week numbers');

// habits
const hb = { goal: 2, log: { '2026-12-13': 2, '2026-12-12': 2, '2026-12-11': 1, '2026-12-10': 2 } };
eq(C.habitKept(hb, '2026-12-13'), true, 'habit kept when the count reaches the goal');
eq(C.habitKept(hb, '2026-12-11'), false, 'habit not kept below the goal');
eq(C.habitStreak(hb, '2026-12-13'), 2, 'habit streak');
eq(C.habitStreak({ goal: 1, log: { '2026-12-12': 1, '2026-12-11': 1 } }, '2026-12-13'), 2, 'habit streak holds until today is over');
const hm = C.habitMonth([{ goal: 1, log: { '2026-12-01': 1, '2026-12-02': 1 } }, { goal: 1, log: { '2026-12-01': 1 } }], '2026-12-03');
eq([hm.days, hm.pct, hm.total], [[2, 1, 0], 50, 31], 'habit month squares and share kept');

// routines
eq(C.routineDue({ when: { unit: 'week', dow: 1 } }, '2026-12-14'), true, 'weekly routine on its day');
eq(C.routineDue({ when: { unit: 'week', dow: 1 }, last: '2026-12-14' }, '2026-12-14'), false, 'a routine adds itself once a day');
eq(C.routineDue({ when: { unit: 'weekday' } }, '2026-12-13'), false, 'weekday routine rests on Sunday');
eq(C.routineDue({ when: { unit: 'month' } }, '2027-01-01'), true, 'monthly routine on the 1st');
eq(C.routineDue({ when: null }, '2026-12-14'), false, 'a tap-only routine never adds itself');
eq(C.routineLabel({ when: { unit: 'week', dow: 1 } }), 'Every Monday', 'routine label');

// spreading out
const many = [];
for (let i = 0; i < 9; i++) many.push({ id: 'w' + i, due: '2026-12-16', time: i < 2 ? '09:00' : null });
many.push({ id: 'x1', due: '2026-12-17' }, { id: 'x2', due: '2026-12-17' }, { id: 'x3', due: '2026-12-14' });
const sp = C.spread(many, '2026-12-13');
eq([sp.heavy, sp.n, sp.moves.length], ['2026-12-16', 9, 7], 'spreads the loose tasks off the packed day');
eq(sp.moves.every((m) => m.id !== 'w0' && m.id !== 'w1'), true, 'tasks with a set time stay put');
eq(C.spread(many.slice(0, 4), '2026-12-13'), null, 'a light week is left alone');

// scanned lists
eq(C.cleanLines(['- brake pads x2', '2. call Dana re: quote', '[ ] shop towels', '•', 'oil filters (6)', 'shop towels']), ['Brake pads x2', 'Call Dana re: quote', 'Shop towels', 'Oil filters (6)'], 'tidies scanned lines');

// day plan
eq([C.mins('09:30'), C.fromMins(570), C.durLabel(90), C.durLabel(30), C.durLabel(120)], [570, '09:30', '1h 30m', '30m', '2h'], 'time helpers');
eq(C.reminders([{ id: 'n', title: 'N', due: '2026-12-14', time: '09:00', remind: 0, nag: true }], now, { nagLoud: true })[0].loud, true, 'sound on silent is passed along');

// colors
eq(P.THEMES.length, 12, 'twelve months of colors');
eq(P.themeFor({ auto: true }, new Date(2027, 0, 1)).key, 'Jan', 'colors follow the month');
eq(P.themeFor({ auto: false, month: 10 }, now).key, 'Oct', 'a kept month wins');

console.log(fails ? fails + ' of ' + n + ' checks failed' : 'all ' + n + ' checks passed');
process.exit(fails ? 1 : 0);
