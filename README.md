# Orbit To-Do

A to-do app for Android in the Orbit style: the thumb wheel, petals when you hold a task, and colors that change with the month, the same as the Ticker launcher and Orbit Messages. Everything stays on the phone.

## Get the app

Open **Releases** on this page, tap the newest **OrbitTodo.apk**, then open it to install. A newer build installs over the old one and keeps your tasks.

## What's in it

- **Today and the wheel.** Your lists sit on the wheel. Spin the outer ring when there are more than fit. The + in the corner adds a task.
- **Type it like you'd say it.** "Call Jamie tomorrow 9am #work !high" becomes a date, a time, a list, a priority and a reminder. Also: "every Friday 5pm", "in 2 hours", "by the 20th", "milk, eggs, bread" (three tasks) and "!!!" (can't-miss).
- **Hold a task** for petals: Done, Tomorrow, +1 hour, Move, Focus, or drag down to delete. **Swipe** right to finish, left for tomorrow.
- **Task details.** Date, time, reminder, repeat, steps and a note.
- **Reminders** with Done, +1 hour and Tomorrow buttons. **Can't-miss** tasks keep buzzing every few minutes until you act.
- **Home screen widget.** What's left today, with circles you can tap to finish a task.
- **Focus timer**, the **week ahead**, **search** by the thumb, and **your week** in numbers.
- **Monthly colors** that follow the calendar by themselves, with a setting to keep one month.
- **Backup.** Save everything to one file and bring it back later. (Attached files stay where they are on the phone; the backup keeps their names.)
- **Upcoming as a week, a month or a day.** The month shows your phone's calendar events beside your tasks. The day is a timeline: drag a task onto it to give it a time, hold a block to move it, pull its bottom edge to make it longer.
- **Spread out.** When one day in the week ahead is packed, one tap moves its loose tasks to lighter days. Hold a task in the week view and drop it on a day to move just that one.
- **Board view.** Any list can show as columns. Hold a card and carry it across. Dropping it on Done finishes it.
- **Habits.** Daily check-ins with their own streaks, apart from your tasks.
- **Routines.** A set of tasks added with one tap, or by itself on its day (the first time you open the app that day).
- **Scan a list.** A photo of a list becomes tasks. It is read on the phone. Printed and neat writing read best.
- **Places.** Save a spot, and a task can remind you when you get there. This needs location allowed all the time.
- **Attachments.** Attach files and photos to a task.
- **Sound on silent** for can't-miss reminders, if you turn it on in Settings.

Still to come: a "next task" pill on the Orbit launcher, which needs a change in the launcher itself.

## How it's put together

- `src/` is the app's screens (plain HTML, CSS and JavaScript). `core.js` is the part with no screen: reading a typed task, dates, repeats and the week's numbers. `app.js` is the first set of screens and `more.js` the second.
- `android/` is the phone side: reminders, the widget, vibration, calendar events, reading photos, places and the app's data file.
- `tests/check.js` checks the logic (`node tests/check.js`). `tests/shots.py` takes screenshots of every screen with sample tasks.
- `.github/workflows/build.yml` builds the APK on every push and posts it under Releases.
