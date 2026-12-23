# Solve English: website

Static pages: home, support, privacy policy, terms of use. No framework, no trackers, no cookies.

**Home page.** `index.html` is made by a script, don't edit it by hand:

- `i18n/en.json`: every text of the page. A new language is a copy with the same keys (`"lang": "ar", "dir": "rtl"`); it becomes `ar/index.html`.
- `src/home.html`: the layout. `home.css`: its look, the same "film still" look as the app (rules at the top of `docs/design-next.md` in the app repository). `demo.js`: the playable minute (its story lines stay in English).
- `python3 build.py` puts them together. `python3 build.py /some/folder` writes trial pages there instead.

**When the app is out:** paste the App Store link into `APP_STORE_URL` in `build.py` and run it. The install buttons, and an install bar on phones, appear by themselves; "Coming soon to iPhone" goes away.

`support.html`, `privacy.html` and `terms.html` are made by the same script from `src/`. Their look is `style.css`. The developer name and country are constants in `build.py`. So are the support email and the site address; `CNAME` holds the domain for GitHub Pages.

Screenshots, covers, the objects that stand for people and the voice message come from the app. The wide stills in `img/film/` (night, morning, door, car, room, station) were made for this site with the same kind of prompt as the stills of the app; night and morning show the same window. The picture for link previews, `img/og.jpg`, is a screenshot of `src/og.html` at 1200x630.

**The five scenes.** Scrolling changes the picture and the words around "get in touch", the phrase stays in place (`.stage` in `home.css`, the end of `demo.js`). Without JavaScript, or with Reduce Motion on, the scenes are a plain list.

Fonts: Libre Caslon Condensed for headings, SIL Open Font License (text in `fonts/`); everything else in the font of the visitor's device.
