/* The Hungry Besties. The page is one table split down the middle: two besties, one order, never agreeing. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const [VX, VY, VW, VH] = LOGO.viewBox, CX = VX + VW / 2, CY = VY + VH / 2;
const DROP = 210, GX = 780;

/* 1. the opening. Their title-sticker look: white brush letters, ink outline, on a yellow halftone burst.
   "The Hungry" slides in from the left, "Besties" from the right pressed up against it, then drops into place and
   pulls a string of cheese between the two lines that snaps and drips. The curtain splits down the middle. */
function burst(c) {
  const S = c.S, defs = S.svg.querySelector('defs'), first = S.svg.querySelector('.pr-part');
  const pat = mk('pattern', { id: S.id + 'dots', width: 24, height: 24, patternUnits: 'userSpaceOnUse' }, defs);
  mk('circle', { cx: 12, cy: 12, r: 6.5, fill: '#F5BF05' }, pat);
  const g = mk('g', {}); S.svg.insertBefore(g, first);
  g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%';
  const n = 17, pts = [];
  for (let k = 0; k < n * 2; k++) {
    const a = k / (n * 2) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? .74 + (k % 3) * .04 : 1;
    pts.push((CX + Math.cos(a) * VW * .6 * r).toFixed(1) + ',' + (CY + Math.sin(a) * VH * .98 * r).toFixed(1));
  }
  mk('polygon', { points: pts.join(' '), fill: '#FCD107', stroke: '#111', 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
  mk('polygon', { points: pts.join(' '), fill: `url(#${S.id}dots)`, opacity: .55 }, g);
  mk('ellipse', { cx: CX, cy: CY, rx: VW * .42, ry: VH * .58, fill: '#FCD107' }, g);
  c.temp(g); c.temp(pat);
  c.animate(g, [{ transform: 'scale(0) rotate(-40deg)', opacity: 1 }, { transform: 'scale(1.08) rotate(5deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { at: 0, dur: .48, ease: 'cubic-bezier(.2,.9,.3,1.2)' });
  c.animate(g, [{ transform: 'scale(1) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.3) rotate(10deg)', opacity: 0 }], { at: 1.62, dur: .3, ease: 'cubic-bezier(.5,0,.75,0)' });
  return .5;
}
function slide(c) {
  const top = c.pick('line0').slice().reverse(), bot = c.pick('line1');
  const inE = 'cubic-bezier(.2,.9,.25,1.1)', dropE = 'cubic-bezier(.45,0,.3,1.45)';
  top.forEach((x, k) => c.animate(x.g, [{ translate: `${-VW * .6}px 0px`, opacity: 0 }, { translate: '0px 0px', opacity: 1 }], { at: .08 + k * .035, dur: .55, ease: inE }));
  bot.forEach((x, k) => c.animate(x.g, [
    { translate: `${VW * .6}px ${-DROP}px`, opacity: 0, easing: inE },
    { translate: `0px ${-DROP}px`, opacity: 1, offset: .5 },
    { translate: `0px ${-DROP}px`, opacity: 1, offset: .7, easing: dropE },
    { translate: '0px 0px', opacity: 1 }
  ], { at: .14 + k * .03, dur: 1.15, ease: 'linear' }));
  return 1.5;
}
function cheese(c) {
  const S = c.S, t = 200, b = 410;
  const g = mk('g', {}); S.fx.appendChild(g);
  g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 0%';
  mk('path', { d: `M${GX - 72} ${t} C${GX - 22} ${t + 60} ${GX - 15} ${t + 110} ${GX - 26} ${b} L${GX + 26} ${b} C${GX + 15} ${t + 110} ${GX + 22} ${t + 60} ${GX + 72} ${t} Z`, fill: '#FFF3C4', stroke: '#111', 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
  mk('path', { d: `M${GX - 4} ${t + 30} C${GX - 2} ${t + 90} ${GX - 1} ${t + 130} ${GX - 3} ${b - 20}`, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .8 }, g);
  c.temp(g);
  c.animate(g, [{ transform: 'scale(1,0)', opacity: 1 }, { transform: 'scale(1,1)', opacity: 1, offset: .62 }, { transform: 'scale(.55,1.06)', opacity: 1, offset: .8 }, { transform: 'scale(.08,1.1)', opacity: 0 }], { at: .96, dur: .62, ease: 'cubic-bezier(.3,.6,.4,1)' });
  return 1.6;
}
function shake(c) {
  c.animate(c.S.svg, [{ translate: '0px 0px' }, { translate: '-6px 5px' }, { translate: '6px -4px' }, { translate: '-3px 2px' }, { translate: '0px 0px' }], { at: 1.22, dur: .28, ease: 'linear' });
  return 1.5;
}
const drip = (s, col) => mk('path', { d: `M0 ${-s} C${s * .5} ${-s * .2} ${s * .7} ${s * .3} 0 ${s * .8} C${-s * .7} ${s * .3} ${-s * .5} ${-s * .2} 0 ${-s} Z`, fill: col, stroke: '#111', 'stroke-width': s * .18 });

const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, colors: { line0: '#fff', line1: '#fff' }, strokeColor: '#111', strokeWidth: 9 },
  exit: 'split',
  handoff: { at: 1.78, dur: .55 },
  beats: [
    { type: 'custom', at: 0, run: burst },
    { type: 'custom', at: .08, run: slide },
    { type: 'trace', target: '*', at: .1, dur: .55, stagger: .025, order: 'x' },
    { type: 'fill', target: '*', at: .62, dur: .3, stagger: .022, order: 'x' },
    { type: 'custom', at: .96, run: cheese },
    { type: 'custom', at: 1.22, run: shake },
    { type: 'particles', from: [CX, CY], shape: 'dot', count: 22, color: ['#FCD107', '#fff', '#F5BF05'], at: 1.24, dur: .1, speed: VW * .85, spread: 360, gravity: VW * .5, size: VW * .02, life: .75 },
    { type: 'particles', from: [GX, 400], shape: drip, count: 5, color: '#FFF3C4', at: 1.4, dur: .15, angle: 90, spread: 40, speed: VW * .08, gravity: VW * 1.3, size: VW * .018, life: .6 },
    { type: 'sweep', at: 1.44, dur: .5 }
  ],
  stageWidth: Math.min(innerWidth * .8, 640),
  onDone: () => { setTimeout(playVisible, 0); }
});

/* tap the wordmark: the two lines pull apart and snap back, like the cheese pull in their profile photo */
sign.addEventListener('click', () => {
  if (RM() || document.documentElement.classList.contains('pr-intro') || !sign.__sign) return;
  const P = sign.__sign.parts;
  Object.values(P).forEach(x => {
    const d = x.p.group === 'line0' ? -1 : 1;
    x.g.animate([{ translate: '0px 0px' }, { translate: `${d * 60}px ${d * 22}px`, offset: .35 }, { translate: '0px 0px' }], { duration: 650, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  });
});

/* 2. clips play only while on screen */
const vids = new Map();
const vio = new IntersectionObserver(es => es.forEach(e => { vids.set(e.target, e.isIntersecting); toggle(e.target); }), { threshold: .2 });
function toggle(v) {
  const introOn = document.documentElement.classList.contains('pr-intro');
  if (vids.get(v) && !document.hidden && !introOn && v.getAttribute('src')) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
}
function playVisible() { vids.forEach((_, v) => toggle(v)); }
$$('.half video').forEach(v => { if (RM()) { v.removeAttribute('autoplay'); v.pause(); } vio.observe(v); });
document.addEventListener('visibilitychange', playVisible);

/* 3. Bestie's reviews: the split stage */
const SP = C.spots, tabs = $('#rvTabs'), dots = $('#rvDots'), rv = $('#rv'), L = $('.rv-l'), R = $('.rv-r');
const vid = $('.rv-media video'), img = $('.rv-media img'), sub = $('.rv-sub'), ticket = $('#ticket'), goo = $('.rv-goo');
tabs.innerHTML = SP.map((s, i) => `<button class="chip" type="button" role="tab" aria-selected="${i === 0}" aria-controls="ticket" data-i="${i}">${esc(s.name)}</button>`).join('');
dots.innerHTML = SP.map((s, i) => `<button type="button" aria-label="${esc(s.name)}" data-i="${i}"></button>`).join('');
let cur = -1, busy = false, pending = null, stageOn = false;
function ticketHTML(s) {
  const reel = `https://www.instagram.com/reel/${s.code}/`;
  return `<p class="tk-place">${esc([s.place, '@' + s.handle].filter(Boolean).join(' · '))}</p>
<h3 class="tk-name">${esc(s.name)}</h3>
${s.intro ? `<p class="tk-intro">${esc(s.intro)}</p>` : ''}
${s.quote ? `<p class="tk-quote">&ldquo;${esc(s.quote)}&rdquo;</p>` : ''}
${s.lines.length ? `<p class="tk-label">${esc(s.label)}</p><ul class="tk-list">${s.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
<p class="tk-meta"><a class="tk-watch" href="${reel}" target="_blank" rel="noopener">Watch us argue it out</a>${s.views ? `<span class="tk-views">${esc(s.views)} views</span>` : ''}</p>`;
}
function paint(i) {
  const s = SP[i];
  if (s.clip) {
    img.hidden = true; vid.hidden = false;
    vid.poster = `media/clips/${s.clip}.jpg`; vid.src = `media/clips/${s.clip}.mp4`;
    vid.setAttribute('aria-label', `Clip from our ${s.name} review`);
    vids.set(vid, stageOn); toggle(vid);
  } else {
    vid.pause(); vid.removeAttribute('src'); vid.load(); vid.hidden = true;
    img.hidden = false; img.src = 'media/' + s.cover; img.alt = `Our ${s.name} review cover`;
  }
  sub.textContent = s.sub || s.name.toUpperCase();
  ticket.innerHTML = ticketHTML(s);
  $$('.chip', tabs).forEach((b, j) => b.setAttribute('aria-selected', j === i));
  $$('button', dots).forEach((b, j) => b.setAttribute('aria-current', j === i));
  const chip = tabs.children[i];
  tabs.scrollTo({ left: chip.offsetLeft - tabs.clientWidth / 2 + chip.clientWidth / 2, behavior: RM() ? 'auto' : 'smooth' });
  rv.setAttribute('aria-label', `${s.name}, ${i + 1} of ${SP.length}`);
  $('#rvCount').textContent = `${i + 1} / ${SP.length}`;
}
function go(i, dir) {
  i = (i + SP.length) % SP.length;
  if (i === cur) return;
  if (busy) { pending = [i, dir]; return; }
  dir = dir || (i > cur ? 1 : -1);
  const first = cur < 0; cur = i;
  if (first || RM()) { paint(i); return; }
  busy = true;
  const dy = 20 * dir, ease = 'cubic-bezier(.5,0,.75,0)', back = 'cubic-bezier(.2,.9,.25,1.15)';
  const a1 = L.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-dy}px)` }], { duration: 190, easing: ease, fill: 'forwards' });
  const a2 = R.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${dy}px)` }], { duration: 190, easing: ease, fill: 'forwards' });
  goo.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.12) scaleX(.5)', offset: .35 }, { transform: 'scaleY(1.06)', offset: .8 }, { transform: 'scaleY(1)' }], { duration: 700, easing: 'ease-out' });
  Promise.all([a1.finished, a2.finished]).then(() => {
    paint(i);
    const b1 = L.animate([{ opacity: 0, transform: `translateY(${dy * 1.6}px) rotate(${-dir * 2}deg)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: back });
    const b2 = R.animate([{ opacity: 0, transform: `translateY(${-dy * 1.6}px) rotate(${dir * 2}deg)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: back });
    a1.cancel(); a2.cancel();
    $$('.tk-quote, .tk-list li', ticket).forEach((li, k) => li.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 160 + k * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    Promise.all([b1.finished, b2.finished]).then(() => { busy = false; if (pending) { const p = pending; pending = null; go(p[0], p[1]); } });
  });
}
go(0);
tabs.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) go(+b.dataset.i); });
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
$('#rvPrev').addEventListener('click', () => go(cur - 1, -1));
$('#rvNext').addEventListener('click', () => go(cur + 1, 1));
rv.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, -1); } });
let px = null, py = 0;
rv.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; });
rv.addEventListener('pointerup', e => {
  if (px == null) return;
  const dx = e.clientX - px, dyy = e.clientY - py; px = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dyy) * 1.2) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
});
rv.addEventListener('pointercancel', () => { px = null; });
new IntersectionObserver(es => { stageOn = es[0].isIntersecting; vids.set(vid, stageOn); toggle(vid); }, { threshold: .25 }).observe(rv);

/* 4. Lebanon and Italy, split; a row jumps the stage to that spot */
const row = (s, i) => `<li><button class="spot" type="button" data-i="${i}"><b>${esc(s.name)}</b><small>${esc(s.place || '@' + s.handle)}</small></button></li>`;
const extra = x => `<li><a class="spot" href="https://www.instagram.com/reel/${x.code}/" target="_blank" rel="noopener"><b>${esc(x.name)}</b><small>${esc(x.note)}</small></a></li>`;
$('#listLb').innerHTML = SP.map((s, i) => s.region === 'lb' ? row(s, i) : '').join('') + C.extra.filter(x => x.region === 'lb').map(extra).join('');
$('#listIt').innerHTML = SP.map((s, i) => s.region === 'it' ? row(s, i) : '').join('');
$('#where').addEventListener('click', e => {
  const b = e.target.closest('button.spot'); if (!b) return;
  go(+b.dataset.i);
  $('#reviews').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
});
$('#hlChips').innerHTML = C.highlights.map(h => `<li>${esc(h)}</li>`).join('');

/* split reveals: the two halves come in from opposite sides and meet */
(function () {
  const els = $$('[data-split]');
  if (RM() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  els.forEach(e => io.observe(e));
})();

/* 5. collab: four short steps, then the message is copied and our DMs open */
const F = $('#cform'), panes = $$('.cpane', F), N = panes.length, nextB = $('#cNext'), backB = $('#cBack');
let step = 0;
const v = n => { const el = F.elements[n]; return el ? String(el.value || '').trim() : ''; };
const NEED = [['who', 'Pick one'], ['place', 'What should we call you?']], NEED1 = [['what', 'Pick one']], NEED2 = [['name', 'Your name, so we know who to reply to']];
const needs = [NEED, NEED1, NEED2, []];
function check(i) {
  let bad = null;
  needs[i].forEach(([n, msg]) => {
    const ok = !!v(n), out = $(`[data-err="${n}"]`, F), el = F.elements[n];
    if (out) out.textContent = ok ? '' : msg;
    if (el && el.setAttribute) el.setAttribute('aria-invalid', !ok);
    if (!ok && !bad) bad = el && el.length && !el.tagName ? el[0] : el;
  });
  if (bad && bad.focus) bad.focus();
  return !bad;
}
function message() {
  let when = v('when');
  if (when) { const d = new Date(when + 'T12:00'); if (!isNaN(d)) when = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); }
  const h = v('handle'), handle = h ? (h.startsWith('@') ? h : '@' + h) : '';
  const out = ['Hi Hungry Besties! Collab request from your website.', '', 'Who: ' + v('who') + ', ' + v('place'), 'What: ' + v('what')];
  if (v('where')) out.push('Where: ' + v('where'));
  if (when) out.push('When: ' + when);
  out.push('From: ' + v('name') + (handle ? ' (' + handle + ')' : ''));
  if (v('note')) out.push('Note: ' + v('note'));
  return out.join('\n');
}
function show(n, dir) {
  const from = panes[step], to = panes[n];
  const swap = () => {
    from.hidden = true; to.hidden = false; step = n;
    $('#cbarFill').style.width = ((n + 1) / N * 100) + '%';
    $('#cstepN').textContent = `Step ${n + 1} of ${N}`;
    backB.hidden = n === 0; nextB.hidden = n === N - 1;
    if (n === N - 1) $('#cmsg').textContent = message();
    if (!RM()) to.animate([{ opacity: 0, transform: `translateX(${28 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1.1)' });
    const f = to.querySelector('input:not([type=radio]),textarea') || to.querySelector('input,a,button');
    if (f && n !== N - 1) setTimeout(() => f.focus({ preventScroll: true }), 50);
  };
  if (RM()) return swap();
  from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-24 * dir}px)` }], { duration: 160, easing: 'ease-in' }).finished.then(swap);
}
nextB.addEventListener('click', () => { if (check(step)) show(step + 1, 1); });
backB.addEventListener('click', () => show(step - 1, -1));
F.addEventListener('submit', e => { e.preventDefault(); if (step < N - 1 && check(step)) show(step + 1, 1); });
F.addEventListener('change', e => { if (e.target.type === 'radio') { const out = $(`[data-err="${e.target.name}"]`, F); if (out) out.textContent = ''; } });
function copy(text) {
  let ok = false;
  try { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove(); } catch (e) { }
  try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {}); ok = ok || !!navigator.clipboard; } catch (e) { }
  return ok;
}
$('#sendIg').addEventListener('click', () => { const m = message(); window.__collabMsg = m; UI.toast(copy(m) ? 'Copied. Paste it in our DMs.' : 'Opening our DMs. Paste your message there.', 3200); });
$('#copyOnly').addEventListener('click', () => { const m = message(); window.__collabMsg = m; UI.toast(copy(m) ? 'Copied. Paste it in our DMs on Instagram.' : 'Select the message above and copy it.'); });

/* 6. page machinery */
UI.bar($('.bar'), '#closer, footer, #collab');
UI.reveal();
