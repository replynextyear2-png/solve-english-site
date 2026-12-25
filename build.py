#!/usr/bin/env python3
"""Builds the site from src/ and i18n/<lang>.json.   python3 build.py

en.json becomes index.html; any other language, for example ja.json, becomes ja/index.html.
"""
import html, json, pathlib, re, sys

# Paste the App Store link here when the app is out, then run this file again.
# While it is empty, the page says "Coming soon to iPhone" and its buttons lead to the playable demo.
APP_STORE_URL = 'https://apps.apple.com/app/id6851100341'
# Paste the support address here. While it is empty, all pages show a pink mark in its place.
SUPPORT_EMAIL = "support@solveenglish.com"
DEVELOPER, COUNTRY = 'Vadym Liashchevskyi', 'Türkiye'
# Both the address below and the support email change when the site moves to its own domain.
SITE_URL = "https://solveenglish.com/"

ROOT = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT
esc = lambda s: html.escape(s, quote=True)


def cta(t, kind):
    """hero | end | price | last: one main action, never a dead button."""
    play = f'<a class="btn" href="#play" data-play>{esc(t["play"])}</a>'
    if APP_STORE_URL:
        get = f'<a class="btn" href="{esc(APP_STORE_URL)}">{esc(t["get"])}</a>'
        return get if kind == 'end' else get + play.replace('"btn"', '"btn quiet"')
    soon = f'<span class="soon">{esc(t["soon"])}</span>'
    return soon if kind == 'end' else play + soon


def facts(s):
    mail = f'<a href="mailto:{esc(SUPPORT_EMAIL)}">{esc(SUPPORT_EMAIL)}</a>' if SUPPORT_EMAIL else '<span class="todo">support email</span>'
    return s.replace('{{mail}}', mail).replace('{{dev}}', esc(DEVELOPER)).replace('{{country}}', esc(COUNTRY))


def page(t):
    s = facts((ROOT / 'src/home.html').read_text(encoding='utf-8')); lang = t['lang']; root = '' if lang == 'en' else '../'; used = {'lang', 'dir', 'faq'}
    s = re.sub(r'\{\{cta:(\w+)\}\}', lambda m: cta(t, m[1]), s)
    s = s.replace('{{faq}}', '\n'.join(f'<details><summary>{esc(q[0])}</summary><p>{esc(q[1])}</p></details>' for q in t['faq'] if not (APP_STORE_URL and q[2:] == ['soon'])))
    s = s.replace('{{stick}}', f'<div class="stick" hidden><span>{esc(t["freeNote"])}</span><a class="btn" href="{esc(APP_STORE_URL)}">{esc(t["get"])}</a></div>' if APP_STORE_URL else '')
    demo = {k: v for k, v in t.items() if re.match(r't[A-Z]|end|play|stop|again|gloss|contact|unknown', k)}
    s = s.replace('{{demo}}', json.dumps(demo, ensure_ascii=False).replace('</', '<\\/'))
    s = s.replace('{{root}}', root).replace('{{site}}', SITE_URL).replace('{{url}}', SITE_URL + ('' if lang == 'en' else lang + '/'))

    def word(m): used.add(m[1]); return esc(t[m[1]])
    s = re.sub(r'\{\{(\w+)\}\}', word, s)
    # each word of the headline rises on its own; words stay whole for screen readers and search
    s = re.sub(r'(<h1>)(.*?)(</h1>)', lambda m: m[1] + ' '.join(f'<span class="w"><span style="--i:{i}">{w}</span></span>' for i, w in enumerate(m[2].split())) + m[3], s)
    left = set(t) - used - set(demo) - {'get', 'soon', 'freeNote'}
    if left: print(lang, 'strings nobody uses:', sorted(left))
    return s


OUT.mkdir(parents=True, exist_ok=True)
for f in ('support', 'privacy', 'terms'):
    (OUT / f'{f}.html').write_text(facts((ROOT / f'src/{f}.html').read_text(encoding='utf-8')), encoding='utf-8')
en = json.loads((ROOT / 'i18n/en.json').read_text(encoding='utf-8'))
for f in sorted((ROOT / 'i18n').glob('*.json')):
    t = json.loads(f.read_text(encoding='utf-8')); gaps = sorted(set(en) - set(t))
    if gaps: sys.exit(f'{f.name}: missing {gaps}')
    d = OUT if t['lang'] == 'en' else OUT / t['lang']; d.mkdir(parents=True, exist_ok=True)
    (d / 'index.html').write_text(page(t), encoding='utf-8'); print(d / 'index.html')
