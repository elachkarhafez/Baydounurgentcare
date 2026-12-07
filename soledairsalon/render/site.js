/* Soledair Salon & Spa: a lift ride through the house. The engine (window.Prime) gives machinery; the rest is theirs. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = (p, pre) => p == null ? 'Ask us' : (pre ? pre + ' ' : '') + '$' + p;
const fmtPrice = it => it[1] == null ? '<span class="pr">Ask us</span>' : `<span class="pr">${it[2] === 'from' ? '<small>from</small>' : ''}$${it[1]}${it[2] === 'per min' ? '<small> / min</small>' : ''}</span>`;
const waLink = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);

/* ---------- contact links ---------- */
$$('[data-wa]').forEach(a => { a.href = waLink("Hi Soledair! I'd like to book an appointment."); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-tel]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-landline]').forEach(a => { a.href = 'tel:' + C.landline; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });

/* ---------- the lift panel and the price lists ---------- */
$('#buttons').innerHTML = C.groups.map((g, i) => {
  const priced = g.items.filter(it => it[1] != null).map(it => it[1]);
  const low = priced.length ? Math.min(...priced) : null;
  return `<li><a href="#stop-${g.id}" data-go="${g.id}"><span class="knob">${i + 1}</span><span class="btxt">${g.name}<small>${low != null ? 'from $' + low : 'ask us'}</small></span></a></li>`;
}).join('') + `<li><a href="#book" data-go="book"><span class="knob">B</span><span class="btxt">Book<small>a chair</small></span></a></li>`;
$$('#buttons a').forEach(a => a.addEventListener('click', () => {
  $$('#buttons a').forEach(b => b.classList.remove('lit'));
  a.classList.add('lit');
  setTimeout(() => a.classList.remove('lit'), 1400);
}));

C.groups.forEach(g => {
  const ul = $(`.prices[data-group="${g.id}"]`);
  if (!ul) return;
  ul.innerHTML = g.items.map((it, j) => `<li data-reveal style="--d:${(j * .04).toFixed(2)}s"><span class="nm">${UI.esc(it[0])}</span>${fmtPrice(it)}<button class="add" type="button" data-pick="${g.id}|${j}" aria-label="Book ${UI.esc(it[0])}">Book</button></li>`).join('');
});

/* ---------- rails ---------- */
[['#rail-salon', '#dots-salon'], ['#rail-beauty', '#dots-beauty'], ['#rail-guests', '#dots-guests'], ['#rail-spa', '#dots-spa']].forEach(([r, d]) => { if ($(r)) UI.rail($(r), $(d)); });

/* ---------- the lift bar: which stop are we on ---------- */
const lift = $('.lift'), dialTxt = $('.dial-txt'), dial = $('.dial');
const stops = $$('[data-stop]');
let curStop = 0;
const setStop = i => {
  if (i === curStop) return;
  dial.classList.toggle('down', i > curStop);
  curStop = i;
  dialTxt.textContent = stops[i].dataset.stop;
  dialTxt.classList.remove('tick'); void dialTxt.offsetWidth; dialTxt.classList.add('tick');
};
const seen = new Map();
const stopIO = new IntersectionObserver(es => {
  es.forEach(e => { seen.set(e.target, e.isIntersecting ? e.intersectionRect.height : 0); if (e.isIntersecting && e.target.classList.contains('stop')) e.target.classList.add('open'); });
  let best = -1, bh = 0;
  stops.forEach((s, i) => { const h = seen.get(s) || 0; if (h > bh) { bh = h; best = i; } });
  if (best >= 0) setStop(best);
}, { threshold: [0, .15, .3, .5, .7, 1], rootMargin: '-52px 0px 0px 0px' });
stops.forEach(s => stopIO.observe(s));
const heroIO = new IntersectionObserver(([e]) => { lift.classList.toggle('on', !e.isIntersecting); lift.setAttribute('aria-hidden', e.isIntersecting ? 'true' : 'false'); $('.lift-book').tabIndex = e.isIntersecting ? -1 : 0; }, { rootMargin: '-60px 0px 0px 0px' });
heroIO.observe($('.hero'));

/* the hero film only plays while it is on screen, and not at all with reduced motion */
const film = $('.hero-film');
if (RM) { film.removeAttribute('autoplay'); film.pause(); }
else new IntersectionObserver(([e]) => { if (e.isIntersecting) film.play().catch(() => {}); else film.pause(); }).observe(film);

/* ---------- booking: service, day, time, who, photos, then a WhatsApp message ---------- */
const S = { g: 0, svc: null, day: null, tod: null, slot: null, chair: null, name: '', phone: '', photos: [], note: '' };
const TZ = 'Asia/Beirut';
const DAYS = [];
(() => {
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now.getTime() + i * 864e5);
    const p = k => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, k)).format(d);
    DAYS.push({ i, wd: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : p({ weekday: 'short' }), dd: p({ day: 'numeric' }), mo: p({ month: 'short' }), label: p({ weekday: 'long', day: 'numeric', month: 'long' }) });
  }
})();
const beirutMinutes = () => { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':').map(Number); return h * 60 + m; };
const TOD = [['Morning', 9 * 60, 12 * 60 - 1], ['Afternoon', 12 * 60, 17 * 60 - 1], ['Evening', 17 * 60, 21 * 60]];
const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

const steps = $('#steps'), N = 5;
steps.innerHTML = Array.from({ length: N }, (_, i) => `<li aria-label="Step ${i + 1}"></li>`).join('');
let step = 0;

/* the ticket stub at the top fills in as you choose; the chosen chip glides into it (FLIP, transform + opacity only) */
function stub(k, text, from) {
  const li = $(`#stub [data-k="${k}"]`); if (!li) return;
  const b = li.querySelector('b'); b.textContent = text || '-'; li.classList.toggle('set', !!text);
  if (!from || RM || !text) return;
  const a = from.getBoundingClientRect(), z = b.getBoundingClientRect();
  if (!a.width || !z.width) return;
  const ghost = from.cloneNode(true);
  ghost.className = from.className + ' ghost'; ghost.removeAttribute('data-j'); ghost.removeAttribute('data-d'); ghost.removeAttribute('data-s'); ghost.removeAttribute('data-c');
  Object.assign(ghost.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 60, pointerEvents: 'none' });
  document.body.appendChild(ghost);
  const dx = z.left - a.left, dy = z.top - a.top, s = Math.min(1, z.height / a.height + .25);
  const an = ghost.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)' });
  an.onfinish = () => ghost.remove();
  b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
}
function renderChair() {
  $('#chair').innerHTML = C.chairs.map((c, i) => `<button type="button" class="chip" aria-pressed="${S.chair === i}" data-c="${i}">${UI.esc(c)}</button>`).join('');
}
$('#chair').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; S.chair = +b.dataset.c; renderChair(); stub('chair', C.chairs[S.chair] === 'Whoever is free first' ? 'First free' : C.chairs[S.chair].split(' ')[0], $(`#chair [data-c="${S.chair}"]`)); });

function renderTabs() {
  $('#svc-tabs').innerHTML = C.groups.map((g, i) => `<button type="button" role="tab" aria-selected="${i === S.g}" data-g="${i}">${g.name}</button>`).join('');
  $('#svc').innerHTML = C.groups[S.g].items.map((it, j) => {
    const on = S.svc && S.svc.g === S.g && S.svc.j === j;
    return `<button type="button" class="chip" aria-pressed="${!!on}" data-j="${j}">${UI.esc(it[0])} <b>${money(it[1], it[2] === 'from' ? 'from' : '')}${it[2] === 'per min' ? '/min' : ''}</b></button>`;
  }).join('');
}
$('#svc-tabs').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; S.g = +b.dataset.g; renderTabs(); });
$('#svc').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (!b) return; S.svc = { g: S.g, j: +b.dataset.j }; renderTabs(); stub('svc', C.groups[S.g].items[S.svc.j][0], $(`#svc [data-j="${S.svc.j}"]`)); setTimeout(() => go(1), 420); });

function renderDays() {
  $('#days').innerHTML = DAYS.map(d => `<button type="button" class="day" aria-pressed="${S.day === d.i}" data-d="${d.i}"><small>${d.wd}</small><strong>${d.dd}</strong><span>${d.mo}</span></button>`).join('');
}
$('#days').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; S.day = +b.dataset.d; S.slot = null; S.tod = null; stub('time', ''); renderDays(); const d = DAYS[S.day]; stub('day', d.wd + ' ' + d.dd + ' ' + d.mo, $(`#days [data-d="${S.day}"]`)); setTimeout(() => go(2), 420); });

function availSlots(t) {
  const now = S.day === 0 ? beirutMinutes() + 30 : -1;
  return C.slots.filter(s => { const m = toMin(s); return m >= TOD[t][1] && m <= TOD[t][2] && m > now; });
}
function renderTimes() {
  $('#tod').innerHTML = TOD.map((t, i) => { const n = availSlots(i).length; return `<button type="button" class="chip" aria-pressed="${S.tod === i}" data-t="${i}"${n ? '' : ' disabled style="opacity:.4"'}>${t[0]} <b>${n ? fmtRange(i) : 'full today'}</b></button>`; }).join('');
  $('#slots').innerHTML = S.tod == null ? '' : availSlots(S.tod).map(s => `<button type="button" class="chip" aria-pressed="${S.slot === s}" data-s="${s}">${s}</button>`).join('');
}
const fmtRange = i => { const a = TOD[i][1] / 60, b = Math.ceil(TOD[i][2] / 60); return a + ':00 to ' + b + ':00'; };
$('#tod').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; S.tod = +b.dataset.t; S.slot = null; renderTimes(); stub('time', TOD[S.tod][0], $(`#tod [data-t="${S.tod}"]`)); });
$('#slots').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; S.slot = b.dataset.s; renderTimes(); stub('time', S.slot, $(`#slots [data-s="${S.slot}"]`)); setTimeout(() => go(3), 420); });

/* inspiration photos: stay on this device, previewed as thumbnails */
const photoIn = $('#f-photos');
function renderThumbs() {
  $('#thumbs').innerHTML = S.photos.map((p, i) => `<figure><img src="${p.url}" alt="Inspiration photo ${i + 1}"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">&times;</button></figure>`).join('');
}
photoIn.addEventListener('change', () => {
  [...photoIn.files].forEach(f => { if (f.type.startsWith('image/') && S.photos.length < 6) S.photos.push({ file: f, url: URL.createObjectURL(f) }); });
  photoIn.value = ''; renderThumbs();
});
$('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; const [p] = S.photos.splice(+b.dataset.rm, 1); URL.revokeObjectURL(p.url); renderThumbs(); });
const canShareFiles = () => { try { return !!(navigator.canShare && S.photos.length && navigator.canShare({ files: S.photos.map(p => p.file) })); } catch (e) { return false; } };
if (navigator.canShare) $('#share-note').textContent = ', or use Share to send them with the message';

function svcName() { if (!S.svc) return ''; const it = C.groups[S.svc.g].items[S.svc.j]; return it[0] + (it[1] != null ? ' (' + money(it[1], it[2] === 'from' ? 'from' : '') + (it[2] === 'per min' ? ' per minute' : '') + ')' : ''); }
function message() {
  const d = DAYS[S.day];
  const lines = ["Hi Soledair! I'd like to book a chair.", '', 'Service: ' + svcName(), 'Day: ' + (d ? d.label : ''), 'Time: ' + (S.tod != null ? TOD[S.tod][0] : '') + (S.slot ? ', around ' + S.slot : ''), 'Chair: ' + (S.chair != null ? C.chairs[S.chair] : 'whoever is free'), 'Name: ' + S.name, 'Phone: ' + S.phone];
  if (S.note) lines.push('Note: ' + S.note);
  if (S.photos.length) lines.push('', `I have ${S.photos.length} inspiration photo${S.photos.length > 1 ? 's' : ''}, sending ${S.photos.length > 1 ? 'them' : 'it'} here.`);
  lines.push('', '(sent from soledairsalon.vercel.app)');
  return lines.join('\n');
}
function renderSummary() {
  const d = DAYS[S.day];
  $('#sum-list').innerHTML = [['Service', svcName()], ['Day', d ? d.label : ''], ['Time', (TOD[S.tod] || [''])[0] + (S.slot ? ', ' + S.slot : '')], ['Chair', S.chair != null ? C.chairs[S.chair] : 'Whoever is free first'], ['Name', S.name], ['Phone', S.phone], ['Photos', S.photos.length ? S.photos.length + ' attached' : 'none']].map(([k, v]) => `<dt>${k}</dt><dd>${UI.esc(v)}</dd>`).join('');
  const msg = message();
  $('#msg').textContent = msg;
  $('#send-wa').href = waLink(msg);
  $('#send-call').href = 'tel:' + C.phone;
  $('#send-share').hidden = !canShareFiles();
}
$('#send-share').addEventListener('click', async () => {
  try { await navigator.share({ files: S.photos.map(p => p.file), text: message() }); UI.toast('Shared. Pick our WhatsApp chat if you haven\'t.'); }
  catch (e) { if (e && e.name !== 'AbortError') UI.toast('Sharing did not work here. Use WhatsApp and attach the photos in the chat.'); }
});
$('#send-wa').addEventListener('click', () => { if (S.photos.length) UI.toast('Attach your photos in the chat that opens'); });

function validate(i) {
  if (i === 0 && !S.svc) return 'Pick a service first';
  if (i === 1 && S.day == null) return 'Pick a day';
  if (i === 2 && S.tod == null) return 'Pick a time of day';
  if (i === 3) {
    S.name = $('#f-name').value.trim(); S.phone = $('#f-phone').value.trim();
    if (!S.name) return 'Tell us your name';
    if (S.phone.replace(/\D/g, '').length < 7) return 'We need a phone number to confirm';
  }
  return '';
}
function go(i) {
  if (i > step) { for (let k = step; k < i; k++) { const err = validate(k); if (err) { if (k === 3) $('#f-err').textContent = err; else UI.toast(err); return; } } }
  $('#f-err').textContent = '';
  step = Math.max(0, Math.min(N, i));
  $$('.step').forEach(f => { f.hidden = +f.dataset.step !== step; });
  $('#summary').hidden = step !== N;
  [...steps.children].forEach((li, k) => { li.className = k < step ? 'done' : k === step ? 'now' : ''; });
  $('#back').style.visibility = step === 0 ? 'hidden' : 'visible';
  $('#next').hidden = step === N;
  $('#next').textContent = step === N - 1 ? 'Review' : 'Next';
  if (step === 1) renderDays();
  if (step === 2) renderTimes();
  if (step === 3) renderChair();
  if (step === N) { S.note = $('#f-note').value.trim(); renderSummary(); }
}
$('#next').addEventListener('click', () => go(step + 1));
$('#back').addEventListener('click', () => go(step - 1));
$('#bk').addEventListener('submit', e => { e.preventDefault(); go(step + 1); });

/* "Book" on any price row jumps into the flow with that service picked */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const [gid, j] = b.dataset.pick.split('|'), g = C.groups.findIndex(x => x.id === gid);
  S.g = g; S.svc = { g, j: +j }; renderTabs(); stub('svc', C.groups[g].items[+j][0]); go(1);
  $('#book').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
renderTabs(); go(0);

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '#closer, footer, #book');
UI.reveal();
/* photos open like lift doors (a clip-path mask on the whole photo, never a cut-out) the first time they come into view */
const maskIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); maskIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rail figure, .vip-grid figure').forEach(f => { f.classList.add('mask'); maskIO.observe(f); });

/* ---------- the opening: SOLEDAIR draws in ivory, gold hair strands sweep across, the rule is combed in,
   clippings fall, a light sweeps, then the curtain parts like lift doors and the logo glides into the nav ---------- */
function strands(ctx, b) {
  /* long locks of hair, combed left to right through the wordmark: two-curve waves that converge on the letters */
  const [vx, vy, vw, vh] = ctx.vb, fx = ctx.S.fx, n = 11, cy = vy + vh * .3;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1) - .5, y0 = cy + k * vh * .9, y1 = cy + k * vh * .22, amp = vh * (.1 + (i % 4) * .035) * (i % 2 ? 1 : -1);
    const x0 = vx - vw * .08, xm = vx + vw * .45, x1 = vx + vw * 1.08;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${x0},${y0} C${x0 + vw * .18},${y0 + amp} ${xm - vw * .2},${y1 - amp} ${xm},${(y0 + y1) / 2} S${x1 - vw * .15},${y1 + amp * .6} ${x1},${y1}`);
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', ['#C69358', '#E2C08F', '#8E6537', '#CDBAAB'][i % 4]);
    p.setAttribute('stroke-width', (vh * (.006 + (i % 3) * .003)).toFixed(2)); p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('pathLength', '1'); p.setAttribute('stroke-dasharray', '.38 1.2'); p.setAttribute('stroke-dashoffset', '.38'); p.setAttribute('opacity', '0');
    fx.appendChild(p); ctx.temp(p);
    const at = b.at + Math.abs(k) * .22;
    ctx.animate(p, [{ strokeDashoffset: .38, opacity: 0 }, { opacity: .95, offset: .18 }, { opacity: .8, offset: .65 }, { strokeDashoffset: -1.02, opacity: 0 }], { at, dur: b.dur, ease: 'cubic-bezier(.45,.05,.25,1)' });
  }
  return b.at + .22 + b.dur;
}
function comb(ctx, b) {
  /* a gold comb rides along the rule as it draws, then lifts away */
  const L = ctx.pick('line')[0]; if (!L) return b.at;
  const [x0, y0, x1] = L.p.bbox, fx = ctx.S.fx, w = ctx.vb[2] * .14, h = ctx.vb[3] * .2, teeth = 22, sp = h * .26, tw = w / teeth;
  let d = `M${-w / 2 + sp / 2},${-h} h${w - sp} a${sp / 2},${sp / 2} 0 0 1 0,${sp} h${-(w - sp)} a${sp / 2},${sp / 2} 0 0 1 0,${-sp} z`;
  for (let i = 0; i < teeth; i++) { const x = -w / 2 + i * tw + tw * .22, len = (h - sp) * (i % 2 ? .78 : 1); d += ` M${x.toFixed(2)},${(-h + sp).toFixed(2)} h${(tw * .56).toFixed(2)} v${(len * .85).toFixed(2)} l${(-tw * .28).toFixed(2)},${(len * .15).toFixed(2)} l${(-tw * .28).toFixed(2)},${(-len * .15).toFixed(2)} z`; }
  const g = document.createElementNS(NS, 'g'), c = document.createElementNS(NS, 'path');
  c.setAttribute('d', d); c.setAttribute('fill', '#C69358');
  const hi = document.createElementNS(NS, 'rect');
  hi.setAttribute('x', (-w / 2 + sp / 2).toFixed(2)); hi.setAttribute('y', (-h + sp * .2).toFixed(2)); hi.setAttribute('width', (w - sp).toFixed(2)); hi.setAttribute('height', (sp * .22).toFixed(2)); hi.setAttribute('fill', '#F4F1EC'); hi.setAttribute('opacity', '.55');
  g.appendChild(c); g.appendChild(hi); g.setAttribute('opacity', '0'); fx.appendChild(g); ctx.temp(g);
  const yy = y0 - ctx.vb[3] * .005;
  ctx.animate(g, [
    { transform: `translate(${x0 - w * .2}px,${yy - h * .5}px) rotate(-14deg)`, opacity: 0 },
    { transform: `translate(${x0 + w * .2}px,${yy}px) rotate(-6deg)`, opacity: 1, offset: .18 },
    { transform: `translate(${x1 - w * .2}px,${yy}px) rotate(-4deg)`, opacity: 1, offset: .8 },
    { transform: `translate(${x1 + w * .3}px,${yy - h * .6}px) rotate(8deg)`, opacity: 0 }
  ], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.55,0,.35,1)' });
  return b.at + b.dur;
}
function clippings(size, color, rnd) {
  const p = document.createElementNS(NS, 'path'), l = size * (1.2 + rnd() * 1.4), c = size * (rnd() - .5);
  p.setAttribute('d', `M${-l / 2},0 Q0,${c} ${l / 2},${c * .4}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', Math.max(.8, size * .12)); p.setAttribute('stroke-linecap', 'round');
  return p;
}

const sign = $('#sign');
function afterIntro() { if (!RM && film.paused) film.play().catch(() => {}); }
Sign.intro(sign, LOGO, {
  mount: { label: 'Soledair Salon and Spa', glow: false, colors: { word: '#F4F1EC', sub: '#F4F1EC', since: '#CDBAAB', line: '#C69358' } },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .86, 620),
  handoff: { at: 2.0, dur: .5 },
  beats: [
    { type: 'custom', at: 0, dur: 1.05, run: strands },
    { type: 'trace', target: 'word', at: 0, dur: .75, stagger: .06, order: 'x', ease: 'cubic-bezier(.5,0,.2,1)' },
    { type: 'fill', target: 'word', at: .62, stagger: .045, order: 'x' },
    { type: 'trace', target: 'line', at: .98, dur: .5, ease: 'cubic-bezier(.55,0,.35,1)' },
    { type: 'custom', at: .9, dur: .7, run: comb },
    { type: 'fill', target: 'line', at: 1.3 },
    { type: 'rise', target: 'sub', at: 1.02, dur: .45, stagger: .035, dy: 14 },
    { type: 'rise', target: 'since', at: 1.28, dur: .4, stagger: .022, dy: 10 },
    { type: 'particles', shape: clippings, from: 'line', count: 18, color: ['#C69358', '#E2C08F', '#CDBAAB'], angle: 90, spread: 70, speed: 70, gravity: 260, size: 9, life: .9, at: 1.05, dur: .45 },
    { type: 'sweep', at: 1.5, dur: .55 }
  ],
  onDone: afterIntro
});
