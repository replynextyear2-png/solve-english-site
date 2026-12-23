# Solve English: website

Static pages: home, support, privacy policy, terms of use. No framework, no trackers, no cookies.

**Home page.** `index.html` is made by a script, don't edit it by hand:

- `i18n/en.json`: every text of the page. A new language is a copy with the same keys (`"lang": "ar", "dir": "rtl"`); it becomes `ar/index.html`.
- `src/home.html`: the layout. `home.css`: its look. `demo.js`: the playable minute (its story lines stay in English).
- `python3 build.py` puts them together. `python3 build.py /some/folder` writes trial pages there instead.

**When the app is out:** paste the App Store link into `APP_STORE_URL` in `build.py` and run it. The install buttons, and an install bar on phones, appear by themselves; "Coming soon to iPhone" goes away.

`support.html`, `privacy.html` and `terms.html` are made by the same script from `src/`. Their look is `style.css`. The developer name and country are constants in `build.py`. **Still open:** `SUPPORT_EMAIL` there; until it is filled in, the pages show a pink mark in its place.

Screenshots, covers, portraits and the voice message come from the app. The picture for link previews, `img/og.png`, is a screenshot of `src/og.html` at 1200x630.

Fonts: Figtree and Young Serif, SIL Open Font License (texts in `fonts/`).
