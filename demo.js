// The playable minute on the home page. The story lines below stay in English in every language;
// everything else comes from i18n/<lang>.json. Without this script the page still reads fine.
(() => {
  const $ = id => document.getElementById(id), T = JSON.parse($('ui').textContent), ROOT = document.currentScript.dataset.root;
  const chat = $('play'), feed = $('feed'), tray = $('tray'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FIRST = feed.innerHTML, STRANGER = $('av').innerHTML;
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };

  // phrases with a meaning: the same words the app shows
  const LANGS = [['ja', '日本語'], ['ko', '한국어'], ['ar', 'العربية'], ['es', 'Español'], ['pt', 'Português'], ['tr', 'Türkçe'], ['ru', 'Русский'], ['en', 'English']];
  const PHRASES = {
    'get in touch': { en: 'to contact someone', ja: '連絡を取る', ko: '연락하다', ar: 'تواصل', es: 'ponerse en contacto', pt: 'entrar em contato', tr: 'ulaşmak, iletişime geçmek', ru: 'связаться' },
    'pick up': { en: 'to answer the phone', ja: '電話に出る', ko: '전화를 받다', ar: 'يردّ على الهاتف', es: 'contestar (el teléfono)', pt: 'atender (o telefone)', tr: 'telefonu açmak', ru: 'взять трубку' },
    'it’s not like her': { en: 'she doesn’t usually do this', ja: '彼女らしくない', ko: '그 애답지 않아요', ar: 'هذا ليس من عادتها', es: 'no es propio de ella', pt: 'isso não é a cara dela', tr: 'bu ona hiç benzemiyor', ru: 'это на неё не похоже' }
  };
  const wanted = [document.documentElement.lang].filter(l => l !== 'en').concat(navigator.languages || []).map(l => l.slice(0, 2));
  let mine = wanted.find(l => LANGS.some(x => x[0] === l)) || 'en';

  const REPLIES = [
    ['Sorry, wrong number.', [['in', 'Very funny, Mia'], ['in', 'Wait. Is this really not Mia?'], ['me', 'It’s not. I just got this number.']]],
    ['Hang on. Who is this?', [['in', 'Seriously? It’s Hannah. Your sister'], ['me', 'I’m not Mia. I just got this number.']]],
    ['I’m not Mia. I just got this number.', [['in', 'What? No. This has been Mia’s number for six years'], ['in', 'Wait. You’re serious?']]]
  ];
  const VOICE = {
    text: 'Sorry. I’m just worried sick. I’m trying not to freak out. I went to her apartment tonight and nobody answered the door. Her car wasn’t there either. I don’t know what to do.',
    sec: 9.8, wave: '3634665068664067677876715887128660'
  };
  const CLUE = [['Mia’s car was there, but nobody answered the door.', T.tWrongCar], ['Nobody answered the door, and Mia’s car wasn’t there.', ''], ['Mia opened the door but wouldn’t let Hannah in.', T.tWrongDoor]];

  // ---------- small parts ----------
  let run = 0, hurry = null, last = '';
  // on a desktop the chat grows with the talk and never jumps back
  const wide = matchMedia('(min-width: 960px)'), hold = () => { chat.style.minHeight = wide.matches ? chat.offsetHeight + 'px' : ''; }; wide.addEventListener('change', () => { chat.style.minHeight = ''; });
  const down = () => { hold(); feed.scrollTop = feed.scrollHeight; };
  const wait = ms => new Promise(r => { const t = setTimeout(r, still ? Math.min(ms, 250) : ms); hurry = () => { clearTimeout(t); r(); }; });
  feed.addEventListener('click', e => { if (!e.target.closest('button') && hurry) hurry(); });

  function marked(text) {   // the phrases in a line become buttons
    const f = document.createDocumentFragment(); let rest = text;
    for (;;) {
      let at = -1, key = ''; for (const k in PHRASES) { const i = rest.toLowerCase().indexOf(k); if (i >= 0 && (at < 0 || i < at)) { at = i; key = k; } }
      if (at < 0) break;
      const b = el('button', 'ph', rest.slice(at, at + key.length)); b.type = 'button'; b.onclick = () => gloss(key);
      f.append(rest.slice(0, at), b); rest = rest.slice(at + key.length);
    }
    f.append(rest); return f;
  }
  function put(kind, text) { const p = el('p', kind === 'sys' ? 'sys' : 'm ' + kind); if (kind === 'in') p.append(marked(text)); else p.textContent = text; if (kind !== 'sys' && last !== kind) p.classList.add('turn'); last = kind; feed.append(p); down(); return p; }
  async function say(lines) {
    const id = run;
    for (const [kind, text] of lines) {
      if (kind === 'in') { const d = el('p', 'm in dots'); d.setAttribute('aria-hidden', 'true'); d.append(el('i'), el('i'), el('i')); feed.append(d); down(); await wait(Math.min(1500, 450 + text.length * 17)); d.remove(); if (id !== run) return false; }
      put(kind, text); await wait(kind === 'in' ? 380 : 700); if (id !== run) return false;
    }
    return true;
  }
  // the task under the chat; a phrase card can cover it for a moment
  let back = null;
  function task(prompt, ...nodes) {
    const had = chat.contains(document.activeElement); tray.replaceChildren(); if (prompt) { const p = el('p', 'ask', prompt); tray.append(p); } tray.append(...nodes); back = null;
    if (had) tray.focus({ preventScroll: true }); requestAnimationFrame(down);
  }
  const btn = (text, cls, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const idle = () => task('');

  let onPhrase = null;
  function gloss(key) {
    const keep = back || [...tray.childNodes], next = onPhrase && key === 'get in touch' ? onPhrase : null;
    const box = el('div', 'gloss'), h = el('p', 'word', key), m = el('p', 'mean'), ls = el('div', 'langs'); h.lang = 'en'; h.dir = 'ltr'; ls.setAttribute('role', 'group'); ls.setAttribute('aria-label', T.glossIn);
    const show = () => { m.textContent = PHRASES[key][mine]; m.lang = mine; m.dir = mine === 'ar' ? 'rtl' : 'ltr'; [...ls.children].forEach(b => b.setAttribute('aria-pressed', b.lang === mine)); };
    LANGS.forEach(([c, n]) => { const b = btn(n, '', () => { mine = c; show(); }); b.lang = c; ls.append(b); });
    show(); box.append(h, m, ls, btn(next ? T.tContinue : T.tBack, 'btn', () => { if (next) { onPhrase = null; next(); } else { tray.replaceChildren(...keep); back = null; tray.focus({ preventScroll: true }); } }));
    tray.replaceChildren(box); back = keep; tray.focus({ preventScroll: true }); requestAnimationFrame(down);
  }

  // ---------- Hannah's voice message ----------
  const au = new Audio(); au.preload = 'none'; let raf = 0;
  function voice() {
    const p = el('div', 'm in voice'), b = btn('', 'vp', () => au.paused ? start() : au.pause()), w = el('span', 'wave'), t = el('span', 'dur', '0:10'); let done = null;
    const ICON = ['<path d="M8 5l12 7-12 7z"/>', '<path d="M7 5h4v14H7zM14 5h4v14h-4z"/>'];
    const look = on => { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[+on] + '</svg>'; b.setAttribute('aria-label', on ? T.stopLabel : T.playLabel); };
    [...VOICE.wave].forEach(c => { const i = el('i'); i.style.height = 4 + c * 2.6 + 'px'; w.append(i); });
    const bars = [...w.children], tick = () => { const f = au.currentTime / (au.duration || VOICE.sec); bars.forEach((x, i) => x.classList.toggle('lit', i / bars.length < f)); raf = requestAnimationFrame(tick); };
    const end = ok => { cancelAnimationFrame(raf); look(false); if (done) { const d = done; if (ok) done = null; d(ok); } };
    function start() { if (!au.src) au.src = ROOT + 'audio/hannah.m4a'; const q = au.play(); if (q) q.catch(e => { if (e.name !== 'AbortError') end(false); }); }
    au.onplay = () => { look(true); cancelAnimationFrame(raf); tick(); }; au.onpause = () => { if (!au.ended) { cancelAnimationFrame(raf); look(false); if (done) done(null); } }; au.onended = () => end(true); au.onerror = () => end(false);
    look(false); const row = el('div', 'vrow'); row.append(b, w, t); p.append(row); if (last !== 'in') p.classList.add('turn'); last = 'in'; feed.append(p); down();
    return { start, text() { if (!p.querySelector('.vt')) { p.append(el('p', 'vt', VOICE.text)); down(); } }, heard: fn => { done = fn; } };
  }

  // ---------- the minute ----------
  function replies() {
    task(T.tReply, ...REPLIES.map(([text, then]) => { const b = btn(text, 'opt', () => talk(text, then)); b.lang = 'en'; b.dir = 'ltr'; return b; }));
  }
  async function talk(text, then) {
    idle(); last = 'in';
    if (!await say([['me', text], ...then, ['in', 'Oh no. So it’s not her number anymore. I’m so sorry'], ['in', 'My little sister hasn’t answered in two days. It’s not like her'], ['in', 'Nobody can get in touch with her. Not her friends, not me']])) return;
    onPhrase = listen; feed.querySelectorAll('.ph').forEach(b => b.classList.toggle('now', b.textContent === 'get in touch'));
    task(T.tPhrase, btn(T.tPhraseSkip, 'opt mid', () => { onPhrase = null; listen(); }));
  }
  async function listen() {
    feed.querySelectorAll('.now').forEach(b => b.classList.remove('now')); idle();
    if (!await say([['in', 'We had a fight on Sunday. And now this']])) return;
    const v = voice(), text = btn(T.tVoiceSkip, 'opt mid', () => { v.heard(null); au.pause(); v.text(); clue(v); });
    const go = btn(T.tVoicePlay, 'btn', () => { v.start(); go.textContent = T.tVoiceBusy; });
    v.heard(ok => { if (ok) clue(v); else { go.textContent = T.tVoicePlay; if (ok === false) { v.heard(null); v.text(); clue(v); } } });
    task(T.tVoice, go, text);
  }
  function clue(v) {
    const why = el('p', 'why'); why.setAttribute('role', 'status');
    const opts = CLUE.map(([text, wrong]) => {
      const b = btn(text, 'opt', () => {
        if (wrong) { b.disabled = true; b.classList.add('no'); why.className = 'why no'; why.textContent = wrong; b.after(why); requestAnimationFrame(down); return; }
        opts.forEach(x => { x.disabled = true; if (x !== b) x.hidden = true; }); b.classList.add('yes'); why.className = 'why yes'; why.textContent = T.tRight; again.remove(); v.text();
        const c = btn(T.tContinue, 'btn', night); b.after(why, c); tray.focus({ preventScroll: true }); requestAnimationFrame(down);
      });
      b.lang = 'en'; b.dir = 'ltr'; return b;
    });
    const again = btn(T.tVoiceAgain, 'link', () => v.start());
    task(T.tClue, ...opts, again); tray.firstChild.dir = 'auto';
  }
  async function night() {
    au.pause(); idle();
    if (!await say([['in', 'I’m Hannah, by the way. Hannah Cole']])) return;
    $('av').replaceChildren($('face').content.cloneNode(true)); $('av').className = 'av known'; $('who').textContent = 'Hannah'; $('sub').textContent = T.contactSaved;
    if (!await say([['in', 'I’ll try to sleep. Text me if anything happens. Anything']])) return;
    await wait(500);
    const b = btn('', 'banner', other), i = el('span', 'av'), x = el('span'); i.innerHTML = STRANGER; const s = el('span', '', 'is it done? did you tell her?'); s.lang = 'en'; x.append(el('b', '', 'J'), s); b.append(i, x); chat.append(b);
    task(T.tNew, btn(T.tOpen, 'btn', other));
  }
  async function other() {
    const b = chat.querySelector('.banner'); if (!b) return; idle(); tray.focus({ preventScroll: true }); b.remove();
    feed.replaceChildren(); last = ''; $('av').innerHTML = STRANGER; $('av').className = 'av'; $('who').textContent = 'J'; $('sub').textContent = T.unknownNumber;
    put('sys', 'Wednesday, 3:02 AM');
    if (!await say([['in', 'is it done? did you tell her?'], ['in', 'dont freak out. and delete these messages after you read them. j']])) return;
    await wait(900);
    const h = el('p', 'endt', T.endTitle), d = el('p', 'endp', T.endText), c = el('div', 'cta'); c.append(document.querySelector('.hero .cta .btn[href^=http]')?.cloneNode(true) || el('span', 'soon', document.querySelector('.soon')?.textContent || ''), btn(T.again, 'link', restart));
    task('', h, d, c); tray.classList.add('end');
  }
  function restart() {
    run++; au.pause(); try { au.currentTime = 0; } catch (e) {} onPhrase = null; tray.classList.remove('end'); chat.querySelector('.banner')?.remove(); chat.style.minHeight = ''; feed.innerHTML = FIRST; feed.classList.add('calm'); fresh();
    $('av').innerHTML = STRANGER; $('av').className = 'av'; $('who').textContent = '+1 (555) 014-2271'; $('sub').textContent = T.unknownNumber; feed.scrollTop = 0;
  }
  function fresh() { feed.querySelectorAll('.m').forEach(p => p.replaceChildren(marked(p.textContent))); last = 'in'; replies(); }
  fresh();

  document.querySelectorAll('[data-play]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (tray.classList.contains('end')) restart(); chat.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: innerWidth < 900 ? 'start' : 'center' }); chat.focus({ preventScroll: true }); }));
  addEventListener('visibilitychange', () => { if (document.hidden) au.pause(); });

  // one phrase, five scenes: scrolling changes the scene, the phrase stays in its place
  const part = $('back'), scenes = [...part.querySelectorAll('.stage li')], rail = part.querySelector('.scenes');
  if (!still) {
    part.classList.add('live'); let on = -1, asked = 0;
    const look = () => {
      asked = 0; const r = rail.getBoundingClientRect(), n = scenes.length, at = Math.max(0, Math.min(n - 1, Math.floor(-r.top / (r.height - innerHeight) * n)));
      if (at === on) return; scenes.forEach((x, i) => { x.classList.toggle('was', i === on); x.classList.toggle('on', i === at); }); on = at;
    };
    addEventListener('scroll', () => { if (!asked) asked = requestAnimationFrame(look); }, { passive: true }); addEventListener('resize', look); look();
    // the pictures of all scenes are ready before the first change
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { scenes.forEach(x => { x.querySelector('img').loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '1200px' }).observe(rail);
  }

  // the hidden phrase under the scenes
  const gap = $('gap'); gap.onclick = () => { gap.classList.add('open'); gap.removeAttribute('aria-label'); };
  // the install bar on phones, only when the app is out
  const stick = document.querySelector('.stick'); if (stick) new IntersectionObserver(([e]) => { stick.hidden = e.isIntersecting || e.boundingClientRect.top > 0; }).observe(document.querySelector('.hero'));
})();
