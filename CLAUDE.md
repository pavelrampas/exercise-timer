# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run build       # format + minify JS + minify CSS (run before deploying)
npm run format      # prettier --write . (formats everything except JSON)
npm run minify-js   # uglifyjs index.js > index.min.js
npm run minify-css  # cleancss -o index.min.css index.css
```

There are no tests.

## Architecture

This is a single-page, no-framework exercise timer app. All source code is in three files at the root:

- [index.html](index.html) — loads `index.min.css` and `index.min.js` (the built artifacts, not the sources)
- [index.js](index.js) — all application logic
- [index.css](index.css) — all styles

**After any change to `index.js` or `index.css`, run `npm run build`** to regenerate the minified files that `index.html` actually loads. The minified files are not in Git.

**Before deploying a changed `index.js` or `index.css`, increase its `?v=` number in [index.html](index.html).** [.htaccess](.htaccess) lets browsers cache JS and CSS for a year, so returning visitors would otherwise keep the old version.

### Exercise data format

There are three exercise lists, one per tab. Each is entered in its own textarea and stored in `localStorage` under `exercises1`, `exercises2` or `exercises3`. SAVE and START store the active tab only. Each line: `<prefix><name>;<seconds>`

- `+` prefix → exercise (green highlight, `exercise-color`)
- `-` prefix → pause (yellow highlight, `pause-color`)

Example: `+kliky;30` means exercise "kliky" for 30 seconds.

The name must not be empty or contain `;`. Seconds must be a whole number greater than 0. Blank lines are ignored.

On START, `isInvalidLine()` checks every line. If one is invalid, the timer does not start and the number of the first invalid line is shown. `parseTextarea()` then converts the lines into `{type, value, time}` objects.

## Naming conventions

Variable and function names must be full words, not abbreviations. Use `textarea`, not `ta`; use `exercise`, not `ex`.

### Timer state

Module-level variables control state: `stoptime`, `pause`, `sec`, `index` and `timeout`.

| State   | `stoptime` | `pause` |
| ------- | ---------- | ------- |
| Stopped | `true`     | `false` |
| Running | `false`    | `false` |
| Paused  | `true`     | `true`  |

`timerCycle()` schedules itself with `setTimeout(timerCycle, 1000)` and keeps the identifier in `timeout`. Pausing and stopping must call `clearTimeout(timeout)`, otherwise a quick restart runs two timers at once.

The countdown shows every value from the entered time down to 0, so an item lasts one second longer than entered. A whistle sound (`whistle.mp3`) plays when 0 appears, one second before the next item. After the last item the list starts again.

### Screen Wake Lock

The app requests a [Screen Wake Lock](https://developer.mozilla.org/en-US/docs/Web/API/WakeLock) on start to prevent the screen from sleeping during a workout. It keeps the lock while paused and releases it on stop. The browser releases the lock when the page is hidden, so the app requests it again when the page becomes visible.
