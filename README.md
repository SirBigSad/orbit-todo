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
- **Backup.** Save everything to one file and bring it back later.

Still to come: the calendar with Google Calendar events, time blocks, habits, board view, routines, scanning a handwritten list, reminders by place, and attachments.

## How it's put together

- `src/` is the app's screens (plain HTML, CSS and JavaScript). `core.js` is the part with no screen: reading a typed task, dates, repeats and the week's numbers.
- `android/` is the phone side: reminders, the widget, vibration and the app's data file.
- `tests/check.js` checks the logic (`node tests/check.js`). `tests/shots.py` takes screenshots of every screen with sample tasks.
- `.github/workflows/build.yml` builds the APK on every push and posts it under Releases.
