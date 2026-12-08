/* BDW Films: the page is Hasan's camera monitor. Everything here is declared before the intro runs, because the
   intro's onDone fires straight away when the intro is skipped (second visit, ?nointro, reduced motion). */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0');

/* ---------- the monitor ---------- */
function Monitor(fig, o = {}) {
  const screen = fig.querySelector('.mon-screen');
  const layers = C.takes.map(t => {
    const d = document.createElement('div');
    d.className = 'vf-layer' + (t.fit ? ' fit' : '');
    const pos = t.pos ? ` style="object-position:${t.pos}"` : '';
    d.innerHTML = '<div class="kb">' + (t.fit ? `<img class="bg" src="${t.src}" alt="">` : '') +
      `<img class="sharp" src="${t.src}" alt=""${pos}><img class="haze" src="${t.src}" alt=""${pos}></div>`;
    return d;
  });
  screen.textContent = '';
  layers.forEach(l => screen.appendChild(l));
  const hud = document.createElement('div');
  hud.className = 'hud'; hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<div class="tl"><span class="rec">REC</span><span>24P</span></div><div class="tr"><span class="tc">00:00:00:00</span></div>' +
    '<i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i><i class="cross"></i>' +
    '<i class="guide" style="top:33.3%"></i><i class="guide" style="top:66.7%"></i><div class="meters"><i></i><i></i></div>' +
    '<div class="bl"><span>ISO 800</span></div><div class="br"><span>' + (o.tag || 'BDW') + '</span></div>';
  screen.appendChild(hud);
  ['t', 'b'].forEach(k => { const s = document.createElement('i'); s.className = 'shut ' + k; screen.appendChild(s); });
  let label = null;
  if (o.label) { label = document.createElement('p'); label.className = 'mon-label'; screen.appendChild(label); }
  const tc = hud.querySelector('.tc');
  let cur = -1, t0 = performance.now(), vis = false, tick = 0, busy = 0;

  function show(i, cut) {
    if (i === cur) return;
    const go = () => {
      layers.forEach((l, j) => { l.classList.toggle('on', j === i); if (j !== i) l.classList.remove('focus'); });
      const L = layers[i];
      if (RM) L.classList.add('focus'); else requestAnimationFrame(() => requestAnimationFrame(() => L.classList.add('focus')));
      if (label) { const t = C.takes[i]; label.innerHTML = `<b>${esc(t.title)}</b>${esc(t.views)}`; }
      cur = i; t0 = performance.now();
      o.onShow && o.onShow(i);
    };
    if (cut && !RM && cur >= 0) {
      fig.classList.add('blink'); clearTimeout(busy);
      busy = setTimeout(() => { go(); fig.classList.remove('blink'); }, 170);
    } else go();
  }
  function frame() {
    const e = (performance.now() - t0) / 1000, f = Math.floor(e * 24);
    tc.textContent = `00:00:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
  }
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting; clearInterval(tick);
    if (vis && !RM) tick = setInterval(frame, 1000 / 24);
  }).observe(fig);
  show(0);
  return { show, get cur() { return cur; }, get visible() { return vis; } };
}

/* hero: cycles through the takes on its own */
const heroMon = Monitor($('#vf-hero'), { label: true, tag: 'A CAM' });
let heroTimer = 0;
function heroCycle() {
  clearInterval(heroTimer);
  if (RM) return;
  heroTimer = setInterval(() => { if (heroMon.visible && !document.hidden) heroMon.show((heroMon.cur + 1) % C.takes.length, true); }, 4200);
}

/* ---------- pick a take ---------- */
const cap = $('#cap'), strip = $('#strip'), filters = $('#filters');
let filter = 'all';
strip.innerHTML = C.takes.map((t, i) =>
  `<button class="frame" type="button" data-i="${i}" aria-label="Take ${pad(i + 1)}: ${esc(t.title)}"><img src="${t.src}" alt="" loading="lazy" style="object-position:${t.pos || '50% 50%'}"><span>T${pad(i + 1)} · ${esc(t.views)}</span></button>`).join('');
const frames = $$('.frame', strip);
const workMon = Monitor($('#vf-work'), {
  tag: 'B CAM',
  onShow: i => {
    const t = C.takes[i];
    cap.innerHTML = `<p class="cap-take">TAKE ${pad(i + 1)}${t.note ? ' · ' + esc(t.note.toUpperCase()) : ''}</p><h3>${esc(t.title)}</h3><p class="cap-line">${esc(t.line)}</p><p class="cap-views">${esc(t.views)}</p>`;
    frames.forEach((f, j) => f.setAttribute('aria-current', j === i ? 'true' : 'false'));
  }
});
const visibleIdx = () => C.takes.map((t, i) => i).filter(i => filter === 'all' || C.takes[i].tags.includes(filter));
frames.forEach(f => f.addEventListener('click', () => workMon.show(+f.dataset.i, true)));
filters.innerHTML = C.filters.map(([k, n]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join('');
$$('.chip', filters).forEach(b => b.addEventListener('click', () => {
  filter = b.dataset.f;
  $$('.chip', filters).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  const v = visibleIdx();
  frames.forEach((f, j) => { f.hidden = !v.includes(j); });
  if (!v.includes(workMon.cur)) workMon.show(v[0], true);
}));
function step(d) {
  const v = visibleIdx(), k = v.indexOf(workMon.cur);
  workMon.show(v[(k + d + v.length) % v.length], true);
}
(() => {
  const s = $('#vf-work .mon-screen'); let x0 = null, y0 = 0;
  s.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  s.addEventListener('pointerup', e => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) step(1);
  });
  s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-label', 'Next take (arrow keys switch takes)');
  s.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
})();

/* ---------- 1.1M count ---------- */
(() => {
  const el = $('#count'); if (RM || !el) return;
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return; io.disconnect();
    const t0 = performance.now();
    const run = n => { const p = Math.min(1, (n - t0) / 1100), e = 1 - Math.pow(1 - p, 3); el.textContent = (1.1 * e).toFixed(1); if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  }, { threshold: .6 });
  io.observe(el);
})();

/* ---------- the slate ---------- */
const form = $('#slate'), state = { type: '', city: '', pack: '' };
const OPTS = {
  type: ['Wedding', 'Engagement', 'Event', 'Commercial', 'Brand reels', 'Something else'],
  city: C.cities.map(c => c.id),
  pack: ['Highlight film', 'Full film', 'Reels for social', 'Commercial spot', 'Not sure yet']
};
$$('.opts', form).forEach(g => {
  const k = g.dataset.field;
  g.innerHTML = OPTS[k].map(v => `<button class="opt" type="button" role="radio" aria-checked="false" data-v="${esc(v)}">${esc(v)}</button>`).join('');
  g.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b) pick(k, b.dataset.v); });
});
function pick(k, v) {
  state[k] = v;
  $$(`[data-field="${k}"] .opt`, form).forEach(b => b.setAttribute('aria-checked', b.dataset.v === v ? 'true' : 'false'));
}

/* cities rail feeds the slate */
const TX = '<svg viewBox="0 0 120 80" aria-hidden="true"><defs><linearGradient id="txg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A4A6B"/><stop offset=".55" stop-color="#EEB756"/><stop offset="1" stop-color="#EE9B50"/></linearGradient></defs><text x="60" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="78" fill="url(#txg)" stroke="#fff" stroke-width="1">TX</text></svg>';
$('#city-rail').innerHTML = C.cities.map(c => `<article class="city">
  <div class="city-badge${c.img ? '' : ' tx'}">${c.img ? `<img src="${c.img}" alt="${esc(c.name)} highlight cover from @bdw.films" loading="lazy">` : TX}</div>
  <div><h3>${esc(c.name)}</h3><p>${c.id === 'TX' ? 'In my bio with NYC and MI' : 'One of my highlight covers'}</p><a class="btn btn-line" href="#book" data-city="${c.id}">Book in ${c.id}</a></div></article>`).join('');
UI.rail($('#city-rail'), $('#city-dots'));
$$('[data-city]').forEach(a => a.addEventListener('click', () => pick('city', a.dataset.city)));

function fmtDate(v) {
  if (!v) return '';
  const d = new Date(v + 'T12:00:00');
  return isNaN(d) ? v : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function message() {
  const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
  return ['Hi BDW Films! Booking inquiry from your website:',
    'Production: ' + state.type, 'Date: ' + fmtDate(g('date')), 'City: ' + state.city,
    g('venue') && 'Venue: ' + g('venue'), g('guests') && 'Guests: ' + g('guests'),
    state.pack && "What I'm after: " + state.pack, 'Name: ' + g('name'), 'Contact: ' + g('contact')].filter(Boolean).join('\n');
}
function copy(t) {
  try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, () => legacy(t)); } catch (e) { }
  return Promise.resolve(legacy(t));
}
function legacy(t) {
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); return ok;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form), miss = [];
  if (!state.type) miss.push('what we\'re filming');
  if (!state.city) miss.push('the city');
  if (!f.get('date')) miss.push('the date');
  if (!String(f.get('name') || '').trim()) miss.push('your name');
  if (!String(f.get('contact') || '').trim()) miss.push('a phone or email');
  $('#err').textContent = miss.length ? 'Add ' + miss.join(', ') + '.' : '';
  if (miss.length) return;
  const m = message();
  $('#msg').textContent = m;
  copy(m).then(ok => UI.toast(ok ? 'Message copied' : 'Copy the message below'));
  form.classList.remove('clapped'); void form.offsetWidth; form.classList.add('clapped');
  const sent = $('#sent'); sent.hidden = false;
  window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
  setTimeout(() => sent.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }), 250);
});
$('#copy').addEventListener('click', () => copy($('#msg').textContent).then(ok => UI.toast(ok ? 'Copied again' : 'Select the text and copy it')));

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '#book, footer');
UI.reveal();
heroCycle();

/* ---------- the opening: iris, gate flicker, flare, focus pull, timecode, glide into the nav ---------- */
function el(tag, cls, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, stroke: false, colors: { bdw: '#EFEEEA', films: '#EFEEEA' } },
  exit: 'fade',
  handoff: { at: 1.92, dur: .55 },
  stageWidth: Math.min(innerWidth * .74, 420),
  beats: [{
    type: 'custom', at: 0, dur: 1.9,
    run(c) {
      const A = (n, kf, at, dur, ease) => c.animate(n, kf, { at, dur, ease });
      const root = el('div', 'bi'); root.setAttribute('aria-hidden', 'true');
      const glow = el('div', 'bi-glow'), gate = el('div', 'bi-gate');
      let lines = ''; for (let i = 0; i < 48; i++) lines += `00:00:${pad(Math.floor(i / 24))}:${pad(i % 24)}\n`;
      const tcw = el('div', 'bi-tc', '<span class="rec">REC</span><span class="bi-win"><span class="bi-strip"></span></span>');
      tcw.querySelector('.bi-strip').textContent = lines.trim();
      root.append(glow, gate, tcw);
      const iris = el('div', 'bi-iris'); iris.setAttribute('aria-hidden', 'true');
      const blades = []; for (let k = 0; k < 6; k++) { const b = el('i'); iris.appendChild(b); blades.push(b); }
      const flare = el('div', 'bi-flare', '<b></b><i></i><u style="left:-150px;top:40px"></u><u style="left:120px;top:-60px;width:16px;height:16px"></u>');
      flare.setAttribute('aria-hidden', 'true');
      document.body.append(root, iris, flare); [root, iris, flare].forEach(n => c.temp(n));
      /* blur copy of the wordmark for the focus pull (opacity only) */
      const NS = 'http://www.w3.org/2000/svg', svg = c.S.svg, fid = c.S.id + 'fp';
      const flt = document.createElementNS(NS, 'filter'); flt.id = fid; flt.setAttribute('x', '-20%'); flt.setAttribute('y', '-60%'); flt.setAttribute('width', '140%'); flt.setAttribute('height', '220%');
      const gb = document.createElementNS(NS, 'feGaussianBlur'); gb.setAttribute('stdDeviation', '26'); flt.appendChild(gb);
      svg.querySelector('defs').appendChild(flt);
      const soft = document.createElementNS(NS, 'g'); soft.setAttribute('filter', `url(#${fid})`);
      Object.keys(c.S.parts).forEach(id => { const u = document.createElementNS(NS, 'use'); u.setAttribute('href', `#${c.S.id}-${id}`); u.setAttribute('fill', '#EFEEEA'); soft.appendChild(u); });
      svg.appendChild(soft); c.temp(soft); c.temp(flt);
      const E = 'cubic-bezier(.2,.7,.2,1)', IO = 'cubic-bezier(.65,0,.25,1)';
      /* 1. iris opens: six blades slide out and twist */
      blades.forEach((b, k) => A(b, [{ transform: `rotate(${k * 60}deg) translateX(0)` }, { transform: `rotate(${k * 60 + 28}deg) translateX(80vmax)` }], .08, .8, IO));
      /* 2. the film gate flickers on */
      A(glow, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: .4, offset: .3 }, { opacity: 1, offset: .45 }, { opacity: .7, offset: .6 }, { opacity: 1 }], .25, .7, 'linear');
      A(gate, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: .9, offset: .15 }, { opacity: .2, offset: .25 }, { opacity: 1, offset: .4 }, { opacity: .45, offset: .5 }, { opacity: 1, transform: 'scale(1)' }], .3, .75, 'linear');
      /* 3. the wordmark focus-pulls from soft to sharp */
      A(svg, [{ scale: '1.12' }, { scale: '1' }], .35, 1.1, E);
      A(soft, [{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 0 }], .35, 1.0, 'ease-in-out');
      c.pick('*').forEach((x, k) => A(x.g, [{ opacity: 0 }, { opacity: 1 }], .72 + k * .025, .45, E));
      /* 4. timecode ticks */
      A(tcw, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], .55, .35, E);
      A(tcw.querySelector('.bi-strip'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-752px)' }], .55, 1.97, 'steps(48, jump-none)');
      /* 5. anamorphic flare sweeps across */
      A(flare, [{ opacity: 0, transform: 'translateX(-60vw)' }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .7 }, { opacity: 0, transform: 'translateX(60vw)' }], 1.1, .7, 'cubic-bezier(.45,0,.3,1)');
      /* 6. gate and glow clear for the glide into the nav */
      A(root, [{ opacity: 1 }, { opacity: 0 }], 1.8, .4, 'ease-in');
      return 1.9;
    }
  }],
  onDone: () => { document.documentElement.classList.add('ready'); }
});
