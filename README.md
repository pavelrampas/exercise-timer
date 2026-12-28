# Exercise Timer

A simple exercise timer that runs in the browser. It counts down exercises and pauses from a list, whistles before each change and keeps the screen on during the workout.

## Usage

Write one exercise or pause per line and press START:

```
-příprava;10
+kliky;30
-pauza;20
+dřepy;30
```

- `+` is an exercise, `-` is a pause.
- The number after `;` is the time in whole seconds.

The list repeats until you press STOP. There are three tabs for three different lists. SAVE and START store the list of the open tab in your browser.

## Development

Requires Node.js and npm.

```bash
npm ci
npm run build
```

Edit `index.js` and `index.css`, not the `.min` files. The page loads the minified files, so run the build after every change. They are not in Git, so a fresh clone needs the build too.

The page loads its files from the root of the domain (`/index.min.js`), so serve it from a web server root.

## Deployment

1. If `index.js` or `index.css` changed, increase its `?v=` number in `index.html`. Browsers cache both files for a year.
2. Run `npm run build`.
3. Upload only `index.html`, `index.min.js`, `index.min.css`, `whistle.mp3` and `.htaccess`.
