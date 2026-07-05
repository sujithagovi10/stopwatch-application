# Chronograph — Real-Time Stopwatch

A clean, precision-styled stopwatch built with plain HTML, CSS, and JavaScript — no frameworks, no build step. Just open it in a browser.

![status](https://img.shields.io/badge/build-passing-46c2b0) ![license](https://img.shields.io/badge/license-MIT-ffb31a)

## Features

- **Live clock** — real-time hour:minute:second display, always ticking
- **Precise stopwatch** — centisecond accuracy, smoothed with `requestAnimationFrame`
- **Sweep ring** — an analog-style arc around the readout that completes one turn per minute
- **Start / Pause / Resume**
- **Lap tracking** — records split time and cumulative total per lap
- **Fastest / slowest lap highlighting** — once you have 2+ laps
- **Copy laps to clipboard** — exports all laps as plain text
- **Reset** — only enabled while stopped, to prevent accidental data loss
- **Keyboard shortcuts**:
  | Key | Action |
  |-----|--------|
  | `Space` | Start / Pause |
  | `L` | Record lap |
  | `R` | Reset |
- Fully responsive, keyboard-accessible, and respects `prefers-reduced-motion`

## File structure

```
.
├── index.html   # markup
├── style.css    # styling and theme
├── script.js    # stopwatch logic
└── README.md
```

## Usage

### Run locally
Just open `index.html` in any modern browser — no server or build step required.

### Host on GitHub Pages
1. Push these files to a repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
4. Choose the `main` branch and `/ (root)` folder, then save.
5. Your stopwatch will be live at `https://<your-username>.github.io/<repo-name>/`.

## Tech notes

- Timing is calculated from `performance.now()` deltas rather than accumulating interval ticks, so it stays accurate even if the tab is backgrounded or the browser throttles timers.
- Fonts: [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) for numerals, [Inter](https://fonts.google.com/specimen/Inter) for UI text, loaded via Google Fonts.
- No external JS dependencies.

## License

MIT — free to use, modify, and distribute.
