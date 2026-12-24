// Movement of the home page. The page works without this file: it only adds light, rain and time.
(() => {
  'use strict';
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const seen = (node, fn, o) => new IntersectionObserver(l => fn(l[l.length - 1].isIntersecting), o).observe(node);

  // the time: 2:13 AM at the top, 6:47 AM at the end of the page
  const label = $('clock').lastElementChild; let last = '', asked = 0;
  const tick = () => {
    asked = 0; const p = Math.min(1, Math.max(0, scrollY / (document.documentElement.scrollHeight - innerHeight || 1))), m = 133 + Math.round(p * 274), t = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' AM';
    if (t !== last) label.textContent = last = t; $('clock').classList.toggle('wait', scrollY < innerHeight * .9);
  };
  addEventListener('scroll', () => { if (!asked) asked = requestAnimationFrame(tick); }, { passive: true }); tick();
  seen($('play'), on => $('clock').classList.toggle('off', on));   // on a phone it would lie over the answers

  // headings rise word by word, blocks come up once
  if (!still) {
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    const below = e => e.getBoundingClientRect().top > innerHeight;
    document.querySelectorAll('main h2,.dawn h2').forEach(h => {
      if (!below(h)) return; let i = 0;
      const lines = h.textContent.split('\n'); h.replaceChildren(); h.classList.add('up');
      lines.forEach((line, n) => { if (n) h.append('\n'); line.split(' ').forEach((w, k) => { if (k) h.append(' '); const o = document.createElement('span'), s = document.createElement('span'); o.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; o.append(s); h.append(o); }); });
      io.observe(h);
    });
    const soft = (q, each) => document.querySelectorAll(q).forEach((e, i) => { if (!below(e)) return; e.classList.add('soft'); if (each) e.style.setProperty('--n', i % each); io.observe(e); });
    soft('.txt>p,.recall>*,.app .langs,.series>div,.price .wrap>div,.dawn p,.dawn .cta'); soft('.series ul', 0); soft('.faq details', 8); soft('.finds li', 3);
  }

  // light follows the pointer on everything that can be pressed or looked at
  document.querySelectorAll('.series li,.price .sub,.faq details').forEach(e => e.classList.add('beam'));
  if (fine) document.addEventListener('pointermove', e => { const b = e.target.closest?.('.btn,.beam'); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }, { passive: true });

  // the window: rain on the glass, and the view shifts a little with the pointer
  const pic = $('pic'), rain = $('rain');
  if (!still) {
    const c = rain.getContext('2d'); let w = 0, h = 0, on = false, id = 0, before = 0, tx = 0, ty = 0, x = 0, y = 0;
    const R = (a, b) => a + Math.random() * (b - a), fall = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: R(.9, 1.7), l: R(.03, .08), a: R(.06, .2) }));
    const drops = Array.from({ length: 26 }, () => ({ x: Math.random() * .6, y: Math.random(), r: R(1, 2.4), v: 0, wait: R(0, 5), tail: 0 }));
    const size = () => { w = rain.width = Math.round(rain.clientWidth); h = rain.height = Math.round(rain.clientHeight); };
    const draw = now => {
      if (!on) return; id = requestAnimationFrame(draw); const d = Math.min(.05, (now - before) / 1000); if (d < .015) return; before = now;
      c.clearRect(0, 0, w, h); c.strokeStyle = '#cfe6ff'; c.lineWidth = 1;
      for (const f of fall) { f.y += f.v * d; if (f.y > 1.05) { f.y = -.1; f.x = Math.random() * .66; } c.globalAlpha = f.a; c.beginPath(); c.moveTo(f.x * w, f.y * h); c.lineTo(f.x * w - f.l * h * .12, (f.y + f.l) * h); c.stroke(); }
      c.fillStyle = '#dff0ff';
      for (const p of drops) {
        if ((p.wait -= d) < 0) { p.v = p.v ? 0 : R(.05, .3); p.wait = p.v ? R(.3, 1.2) : R(.6, 4); }
        p.y += p.v * d; p.tail += ((p.v ? p.v * .35 : 0) - p.tail) * d * 3; if (p.y > 1.02) { p.y = -.02; p.x = Math.random() * .6; p.tail = 0; }
        c.globalAlpha = .16; c.fillRect(p.x * w - p.r * .4, (p.y - p.tail) * h, p.r * .8, p.tail * h); c.globalAlpha = .6; c.beginPath(); c.ellipse(p.x * w, p.y * h, p.r * .8, p.r * 1.25, 0, 0, 7); c.fill();
      }
      if (fine) { x += (tx - x) * .06; y += (ty - y) * .06; pic.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(1.02)`; }
    };
    const go = v => { v = v && !document.hidden; if (v === on) return; on = v; cancelAnimationFrame(id); if (on) { before = performance.now(); id = requestAnimationFrame(draw); } };
    let near = true; size(); addEventListener('resize', size); seen(pic, v => go(near = v)); document.addEventListener('visibilitychange', () => go(near));
    if (fine) addEventListener('pointermove', e => { tx = (.5 - e.clientX / innerWidth) * 22; ty = (.5 - e.clientY / innerHeight) * 12; }, { passive: true });
  }

  // one phrase, five messages: they change by themselves while in view, or by a press; the scroll is never held
  const box = $('scenes'), list = [...box.querySelectorAll('.stage li')], segs = [...$('segs').children], pause = $('pause'); let at = -1;
  const show = n => { at = (n + list.length) % list.length; list.forEach((x, i) => { x.classList.toggle('on', i === at); x.setAttribute('aria-hidden', i !== at); }); segs.forEach((b, i) => { b.classList.toggle('past', i < at); b.classList.remove('now'); if (i === at) { void b.offsetWidth; b.classList.add('now'); b.setAttribute('aria-current', 'true'); } else b.removeAttribute('aria-current'); }); };
  const hold = v => { box.classList.toggle('held', v); box.classList.toggle('run', !v && inView); pause.setAttribute('aria-label', v ? pause.dataset.resume : pause.dataset.pause); }; let inView = false;
  segs.forEach((b, i) => { b.onclick = () => show(i); b.firstElementChild.addEventListener('animationend', () => show(at + 1)); });
  pause.onclick = () => hold(!box.classList.contains('held')); if (still) pause.hidden = true;
  show(0); seen(box, v => { inView = v; box.classList.toggle('run', v && !box.classList.contains('held')); }, { threshold: .35 });
  seen(box, v => { if (v) list.forEach(x => { x.querySelector('img').loading = 'eager'; }); }, { rootMargin: '900px' });

  // the dark room: the light follows the finger or the pointer, and looks around by itself when nobody moves it
  const room = $('dark'), torch = $('torch'), words = [...room.querySelectorAll('button')], finds = [...$('finds').children], found = $('found');
  let rw = 1, rh = 1, X = .36, Y = .56, gx = X, gy = Y, run = false, rid = 0, touched = -1e9; const measure = () => { rw = room.clientWidth; rh = room.clientHeight; place(); };
  const place = () => { torch.style.transform = `translate3d(${((X - .5) * rw).toFixed(1)}px,${((Y - .5) * rh).toFixed(1)}px,0)`; };
  const step = now => {
    if (!run) return; rid = requestAnimationFrame(step);
    if (now - touched > 3500 && !still) { const t = now / 1000; gx = .5 + .4 * Math.sin(t * .42); gy = .5 + .33 * Math.sin(t * .67 + 1); }
    const k = now - touched > 3500 ? .03 : still ? 1 : .16; if (Math.abs(gx - X) + Math.abs(gy - Y) < .0004) return; X += (gx - X) * k; Y += (gy - Y) * k; place();
  };
  const aim = e => { const r = room.getBoundingClientRect(); gx = (e.clientX - r.left) / r.width; gy = (e.clientY - r.top) / r.height; touched = performance.now(); };
  room.addEventListener('pointermove', aim, { passive: true }); room.addEventListener('pointerdown', aim, { passive: true });
  const get = b => { b.classList.add('got'); finds[b.dataset.w].classList.add('open'); if (words.every(x => x.classList.contains('got'))) { room.classList.add('lit'); found.textContent = found.dataset.done; } };
  words.forEach(b => { b.onclick = () => get(b); b.onfocus = () => { gx = (b.offsetLeft + b.offsetWidth / 2) / rw; gy = (b.offsetTop + b.offsetHeight / 2) / rh; touched = performance.now() + 4000; }; });
  $('lights').onclick = () => { room.classList.add('lit'); $('lights').hidden = true; };
  measure(); addEventListener('resize', measure); seen(room, v => { run = v; cancelAnimationFrame(rid); if (v) { measure(); rid = requestAnimationFrame(step); } });
})();
