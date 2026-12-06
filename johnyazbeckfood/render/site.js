/* John Yazbeck: the page is his reel frame. He films at a black desk against a grey wall and puts one white caption
   across the shot, so the hero plays his clips with his own caption lines popping word by word, and his reels sit on the
   desk: the one in the middle gets picked up, the way he lifts the food to the camera. Collabs go to his DMs. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = () => UI.RM();
const fmt = n => n.toLocaleString('en-US');
const reelUrl = code => 'https://www.instagram.com/reel/' + code + '/';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const TEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.4v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const state = { introDone: false, k: 0 };
let frameVis = true, cur = -1, started = false;
const frame = $('.frame'), vid = $('.frame-v'), clips = C.reels.filter(r => r.clip), bars = $$('.frame-bar i');

/* caption pop: each word pops in like the auto captions on his reels */
function popCaption(el, text, step = .085) {
  el.innerHTML = text.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="w">${esc(w)}</span>`).join('');
  if (RM()) return;
  $$('.w', el).forEach((w, i) => w.animate(
    [{ opacity: 0, transform: 'scale(.55) translateY(6px)' }, { opacity: 1, transform: 'scale(1.12)', offset: .65 }, { opacity: 1, transform: 'none' }],
    { duration: 300, delay: i * step * 1000, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}

/* 1. the opening: his name in his caption lettering. The black outline draws, the words pop in one at a time like his
   captions, they fill white, brownie and cookie crumbs (Crumble & Fudge) fall off the name, a light sweeps, and the name
   settles into the hero */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'John Yazbeck', glow: false, strokeColor: '#000', strokeWidth: 16 },
  exit: 'fade',
  handoff: { at: 1.68, dur: .44 },
  beats: [
    { type: 'trace', target: 'john', order: 'x', at: 0, dur: .5, stagger: .05 },
    { type: 'pop', target: 'john', order: 'x', at: .12, dur: .34, stagger: .05, from: .4, over: 1.18 },
    { type: 'fill', target: 'john', at: .44, dur: .22 },
    { type: 'trace', target: 'yazbeck', order: 'x', at: .5, dur: .5, stagger: .04 },
    { type: 'pop', target: 'yazbeck', order: 'x', at: .6, dur: .34, stagger: .045, from: .4, over: 1.18 },
    { type: 'fill', target: 'yazbeck', at: .92, dur: .2 },
    { type: 'particles', from: 'yazbeck', shape: 'crumb', count: 22, color: ['#2E1910', '#8B5E3C', '#EFD6A3', '#D2A94F'], angle: 90, spread: 70, speed: 700, gravity: 2400, size: 26, life: .9, at: 1.0, dur: .28, seed: 11 },
    { type: 'sweep', at: 1.24, dur: .38 }
  ],
  onDone: () => { state.introDone = true; startFrame(); }
});

/* 2. the hero frame: three of his clips loop, each with his caption line and the place */
function showClip(i) {
  cur = (i + clips.length) % clips.length;
  const r = clips[cur];
  $('.frame-tag').textContent = '@' + r.tag + (r.where ? ' · ' + r.where : '');
  $('.frame-views').textContent = fmt(r.views) + ' views';
  bars.forEach((b, k) => b.style.setProperty('--p', k < cur ? 1 : 0));
  if (RM()) { vid.poster = 'media/clips/' + r.code + '.jpg'; popCaption($('.frame-cap'), r.line); return; }
  vid.src = 'media/clips/' + r.code + '.mp4';
  vid.poster = 'media/clips/' + r.code + '.jpg';
  vid.play().catch(() => {});
  popCaption($('.frame-cap'), r.line);
}
function startFrame() {
  if (started) return; started = true;
  $('.frame-bar').style.opacity = 1;
  showClip(0);
}
vid.addEventListener('ended', () => showClip(cur + 1));
vid.addEventListener('timeupdate', () => { if (vid.duration) bars[cur] && bars[cur].style.setProperty('--p', vid.currentTime / vid.duration); });
frame.addEventListener('click', () => { if (!started) return startFrame(); window.open(reelUrl(clips[cur].code), '_blank', 'noopener'); });
new IntersectionObserver(es => {
  frameVis = es[0].isIntersecting;
  if (!started || RM()) return;
  if (frameVis && !document.hidden) vid.play().catch(() => {}); else vid.pause();
}).observe(frame);
document.addEventListener('visibilitychange', () => { if (!started || RM()) return; if (document.hidden) vid.pause(); else if (frameVis) vid.play().catch(() => {}); });
if (state.introDone) startFrame();

/* 3. the desk: every reel on the desk, the middle one gets picked up and its caption pops */
const rail = $('.rail'), chipsEl = $('.chips');
const count = k => k === 'all' ? C.reels.length : C.reels.filter(r => r.kind === k).length;
chipsEl.innerHTML = C.kinds.map(([k, l], i) => `<button class="chip" role="tab" type="button" data-k="${k}" aria-selected="${i === 0}">${esc(l)}<b>${count(k)}</b></button>`).join('');
rail.innerHTML = C.reels.map((r, i) => `<button class="reel" type="button" data-i="${i}" data-kind="${r.kind}" aria-label="${esc(r.line)}">
  <img src="media/r/${r.code}.jpg" alt="Cover of John's reel: ${esc(r.cover || r.line)}" width="540" height="960" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async">
  ${r.kind === 'vs' ? '<span class="vs">VS</span>' : ''}</button>`).join('');
const cards = $$('.reel', rail);
let upI = -1;
function readout(i) {
  const r = C.reels[i];
  popCaption($('.readout-cap'), r.line, .06);
  const bits = [];
  if (r.tag) bits.push(`<a class="m" href="https://www.instagram.com/${r.tag}/" target="_blank" rel="noopener">@${esc(r.tag)}</a>`);
  if (r.where) bits.push(`<span class="m">${PIN}${esc(r.where)}</span>`);
  if (r.phones) bits.push(`<span class="m">${TEL}${r.phones.map(p => `<a href="tel:+961${p.replace(/^0/, '')}">${p}</a>`).join(' · ')}</span>`);
  bits.push(`<span class="m">${EYE}${fmt(r.views)} views</span>`);
  bits.push(`<a class="watch" href="${reelUrl(r.code)}" target="_blank" rel="noopener">Watch the reel</a>`);
  if (r.from) bits.push(`<span class="from">Caption from ${esc(r.from)}</span>`);
  $('.readout-meta').innerHTML = bits.join('');
}
function pickUp(i) {
  if (i === upI) return;
  upI = i;
  cards.forEach(c => c.classList.toggle('up', +c.dataset.i === i));
  readout(i);
}
function nearest() {
  const mid = rail.getBoundingClientRect().left + rail.clientWidth / 2;
  let best = null, bd = 1e9;
  cards.forEach(c => { if (c.hidden) return; const b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = c; } });
  return best;
}
let rafS = 0;
rail.addEventListener('scroll', () => { cancelAnimationFrame(rafS); rafS = requestAnimationFrame(() => { const c = nearest(); if (c) pickUp(+c.dataset.i); }); }, { passive: true });
const center = (c, smooth = true) => rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: smooth && !RM() ? 'smooth' : 'auto' });
rail.addEventListener('click', e => {
  const c = e.target.closest('.reel'); if (!c) return;
  if (c.classList.contains('up')) window.open(reelUrl(C.reels[+c.dataset.i].code), '_blank', 'noopener');
  else { center(c); pickUp(+c.dataset.i); }
});
rail.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const vis = cards.filter(c => !c.hidden), at = vis.findIndex(c => +c.dataset.i === upI);
  const nx = vis[Math.max(0, Math.min(vis.length - 1, at + (e.key === 'ArrowRight' ? 1 : -1)))];
  if (nx) { e.preventDefault(); center(nx); pickUp(+nx.dataset.i); }
});
chipsEl.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip', chipsEl).forEach(x => x.setAttribute('aria-selected', x === b));
  const k = b.dataset.k;
  cards.forEach(c => { c.hidden = !(k === 'all' || c.dataset.kind === k); });
  const first = cards.find(c => !c.hidden);
  upI = -1;
  if (first) { center(first, false); pickUp(+first.dataset.i); }
});
requestAnimationFrame(() => { const s = cards[matchMedia('(min-width:900px)').matches ? 3 : 0]; center(s, false); pickUp(+s.dataset.i); });

/* 4. numbers count up once when they come on screen */
const numIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; numIO.unobserve(e.target);
  const el = e.target, to = +el.dataset.count;
  if (RM()) return;
  const t0 = performance.now(), D = 1100;
  const tick = t => { const p = Math.min(1, (t - t0) / D), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = fmt(v); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .6 });
$$('[data-count]').forEach(el => numIO.observe(el));

/* 5. Crumble & Fudge WhatsApp, prefilled */
$('#cf-wa').href = 'https://wa.me/' + C.cf.whatsapp + '?text=' + encodeURIComponent('Hi Crumble & Fudge! I saw you on John\'s website and I\'d like to order: ');

/* 6. the collab form: builds the DM, copies it and opens his Instagram chat */
const form = $('.cform'), pick = $('.pick', form), msgEl = $('.msg', form), errEl = $('.err', form);
pick.innerHTML = C.collabTypes.map(t => `<button type="button" aria-pressed="false">${esc(t)}</button>`).join('');
let ctype = '';
pick.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ctype = b.getAttribute('aria-pressed') === 'true' ? '' : b.textContent;
  $$('button', pick).forEach(x => x.setAttribute('aria-pressed', x.textContent === ctype));
  pick.classList.remove('bad'); render();
});
const val = n => (form.elements[n].value || '').trim();
const niceDate = v => { if (!v) return ''; const d = new Date(v + 'T12:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
function message() {
  const when = [niceDate(val('date')), form.elements.flex.checked ? 'flexible' : ''].filter(Boolean).join(', ');
  const lines = ['Hi John! Collab inquiry from your website.', ''];
  const add = (l, v) => { if (v) lines.push(l + ': ' + v); };
  add('Brand or place', val('brand')); add('Collab', ctype); add('Where', val('where')); add('When', when);
  add('Budget', val('budget')); add('Name', val('name')); add('Contact', val('contact')); add('Note', val('note'));
  return lines.join('\n');
}
function render() { msgEl.textContent = message(); }
form.addEventListener('input', e => { if (e.target.name) e.target.removeAttribute('aria-invalid'); render(); });
form.addEventListener('change', render);
render();
function copy(text) {
  const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  ta.remove();
  if (!ok && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
  return true;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const missing = [];
  ['brand', 'name', 'contact'].forEach(n => { if (!val(n)) { form.elements[n].setAttribute('aria-invalid', 'true'); missing.push(n); } });
  if (!ctype) { pick.classList.add('bad'); missing.push('type'); }
  if (missing.length) {
    errEl.textContent = 'Fill in your brand, the kind of collab, your name and how to reach you.';
    const first = missing[0] === 'type' ? $('button', pick) : form.elements[missing[0]];
    first.focus(); return;
  }
  errEl.textContent = '';
  copy(message());
  UI.toast('Copied. Paste it in the chat that opens.');
  window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener');
});

/* 7. in-page links scroll smoothly (done here, not with CSS scroll-behavior) */
$$('a[data-jump]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', a.getAttribute('href'));
}));

/* 8. page machinery */
UI.bar($('.bar'), '#closer, #collab, footer');
UI.reveal();
