// Sample tasks and a fixed clock for the browser test page (tests/view.html), so screenshots always look the same.
// Add #fresh to the address to see the app as it first opens instead.
(function () {
  window.__now = new Date(2026, 11, 13, 8, 40).getTime(); // Sunday Dec 13 2026, 8:40 AM
  if (location.hash === '#fresh' || localStorage.getItem('orbit-todo')) return;
  let k = 0;
  const T = (title, list, due, time, x) => Object.assign({ id: 't' + (++k), title: title, list: list, due: due, time: time || null, prio: 0, remind: time ? 15 : null, repeat: null, nag: false, steps: [], note: '', done: null, made: k }, x || {});
  const lists = [['work', 'Work', 'work'], ['home', 'Home', 'home'], ['errands', 'Errands', 'cart'], ['someday', 'Someday', 'moon'], ['truck', 'Truck', 'truck'], ['money', 'Money', 'money']].map((l) => ({ id: l[0], name: l[1], icon: l[2] }));
  const tasks = [
    T('Call Jamie about the parts order', 'work', '2026-12-13', '09:00', { prio: 1, steps: [{ t: 'Find the quote number', done: true }, { t: 'Ask about the back-ordered fender', done: false }, { t: 'Get a delivery date', done: false }], note: 'Quote 1182 from Dec 9. Jamie said the fender ships from Denver.' }),
    T('Pay the electric bill', 'home', '2026-12-11', null, { nag: true }),
    T('Pick up the dry cleaning', 'errands', '2026-12-13', '12:30'),
    T('Send the weekly quote follow-ups', 'work', '2026-12-13', '15:00'),
    T('Order shop towels', 'work', '2026-12-13'),
    T('Water the plants', 'home', '2026-12-13', null, { repeat: { unit: 'week', n: 1, dow: 0 } }),
    T('Drop the truck off for an oil change', 'errands', '2026-12-14', '11:00'),
    T('Take out the recycling', 'home', '2026-12-14', null, { repeat: { unit: 'week', n: 1, dow: 1 } }),
    T('Renew the truck registration', 'errands', '2026-12-15'),
    T('Re-quote the brake job for Dana', 'work', '2026-12-17', null, { prio: 1 }),
    T('Update the price sheet for January', 'work', '2026-12-28'),
    T('Look into a new shop vac', null, null),
    T('Read the new parts catalog', 'someday', null)
  ];
  ['2026-12-16', '2026-12-16', '2026-12-16', '2026-12-16', '2026-12-16', '2026-12-16', '2026-12-16', '2026-12-18', '2026-12-18'].forEach((d, i) => tasks.push(T('Follow up with customer ' + (i + 1), 'work', d)));
  const log = [];
  [['2026-12-07', 5], ['2026-12-08', 4], ['2026-12-09', 8], ['2026-12-10', 3], ['2026-12-11', 6], ['2026-12-12', 2], ['2026-12-13', 1]].forEach((d) => { for (let i = 0; i < d[1]; i++) log.push({ d: d[0], list: ['work', 'work', 'home', 'errands'][i % 4], late: i === 3 ? 1 : 0 }); });
  for (let i = 1; i <= 6; i++) log.unshift({ d: '2026-12-0' + (7 - i), list: 'work', late: 0 });
  const done = T('Stretch for ten minutes', 'home', '2026-12-13'); done.done = window.__now - 3600000; tasks.push(done);
  const dl = (n) => { const o = {}; for (let i = 0; i < 13; i++) if (n[i] !== '0') o['2026-12-' + String(i + 1).padStart(2, '0')] = +n[i]; return o; };
  const habits = [{ id: 'h1', name: 'Stretch for 10 minutes', goal: 1, log: dl('1111111111111'), remind: null, made: 1 }, { id: 'h2', name: 'Walk 20 minutes', goal: 1, log: dl('1101011011111'), remind: null, made: 1 },
    { id: 'h3', name: 'Six glasses of water', goal: 6, log: dl('6660666666064'), remind: null, made: 1 }, { id: 'h4', name: 'Read 20 pages', goal: 1, log: dl('1011010101100'), remind: '21:00', made: 1 }];
  const routines = [{ id: 'r1', name: 'Monday open', items: ['Unlock the shop', 'Check the voicemail', 'Print the day sheet', 'Count the till', 'Check the parts shelf', 'Post the week\'s jobs'], list: 'work', when: { unit: 'week', dow: 1 }, last: '2026-12-07' },
    { id: 'r2', name: 'Truck stock check', items: ['Oil filters', 'Brake pads', 'Shop towels', 'Wiper blades', 'Fuses', 'Coolant', 'Zip ties', 'Gloves', 'Bulbs'], list: 'truck', when: { unit: 'month' }, last: '2026-12-01' },
    { id: 'r3', name: 'Packing for a trip', items: ['Charger', 'Toothbrush', 'Socks'], list: null, when: null, last: null }];
  const at = (d, h, m) => new Date(2026, 11, d, h, m).getTime();
  window.__events = [{ t: 'Lunch with Dana', s: at(13, 12, 0), e: at(13, 13, 0), all: false }, { t: 'Dentist', s: at(15, 14, 0), e: at(15, 15, 0), all: false }, { t: 'Parts show', s: Date.UTC(2026, 11, 18), e: Date.UTC(2026, 11, 20), all: true }, { t: 'Christmas', s: Date.UTC(2026, 11, 25), e: Date.UTC(2026, 11, 26), all: true }];
  tasks[2].dur = 30; tasks[3].dur = 90; tasks[0].files = [{ uri: 'x', name: 'Quote 1182.pdf', mime: 'application/pdf' }];
  lists[0].cols = ['To do', 'Doing']; tasks[0].col = 1;
  localStorage.setItem('orbit-todo', JSON.stringify({ v: 1, tasks: tasks, lists: lists, log: log, recent: ['Jamie', 'towels'], focus: null, habits: habits, routines: routines, places: [{ id: 'p1', name: 'The shop', lat: 39.7, lng: -86.1 }], prefs: { haptics: 'light', side: 'right', theme: { auto: true, month: 0, pattern: true }, lead: 15, nagEvery: 5, quietAt: '22:00' } }));
})();
