# robicacaci-sketch.github.io

Personal portfolio site for Roberto Cacaci. Plain HTML + CSS + a little JS — no build step. Edit the files, refresh the browser.

## Editing content

Everything visible lives in `index.html`. Placeholder slots are marked `[PLACEHOLDER: …]` — search for `PLACEHOLDER` to find anything unfinished. The site must never ship with a placeholder remaining.

## Changing the look (two-line edits)

Design tokens live at the top of `styles.css`:

- **Accent color** — `--accent: #1b2a4a;` (deep navy). Alternative: muted gold `#B08D57`.
- **Headline font** — `--font-heading: "Fraunces", Georgia, serif;`. For an all-sans look set it to the value of `--font-body`.

## Ready-made content slots

Fully styled, waiting for files — search `index.html` for `SLOT:` and uncomment:

- **Coach pull-quote** (story section) — type the coach's exact line into the blockquote.
- **Pathfinder screenshot** (hackathon card) — drop `assets/img/pathfinder-screenshot.png`.
- **Bakery CRM sneak peek** (Currently → Building) — drop `assets/img/bakery-crm-peek.png` once the client approves.
- **Trading chart/setup photo** (Currently → Trading) — drop `assets/img/trading-setup.jpg`; no account numbers or balances.

After any CSS/JS change, bump the `?v=` cache-busters on `styles.css` and `main.js` in `index.html`.

## Publishing

Pushed to `main` on `github.com/robicacaci/robicacaci-sketch.github.io`; GitHub Pages serves it at https://robicacaci-sketch.github.io. The `docs/` folder (planning notes) is gitignored on purpose — never commit or push it.
