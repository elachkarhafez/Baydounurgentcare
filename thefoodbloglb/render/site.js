/* thefoodblog.lb: the page is Sandra's menu card, because she eats her way through Lebanon one reel at a time.
   Every course is a spot she filmed or pinned, the prices are views, and her own reels play the specials. */
const { Sign, UI, Order } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const PIN = 'M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0Z';
const pinSvg = (cls = '') => `<svg class="${cls}" viewBox="0 0 24 32" aria-hidden="true"><path d="${PIN}"/><circle cx="12" cy="11.5" r="4.4" fill="#fff"/></svg>`;
const post = code => 'https://www.instagram.com/p/' + code + '/';
const fmt = n => n.toLocaleString('en-US');
const inview = (els, fn, th = .25) => {
  if (RM() || !('IntersectionObserver' in window)) { els.forEach(fn); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: th });
  els.forEach(e => io.observe(e));
};

/* 1. nav: her wordmark joins the nav once the hero's own one scrolls away */
const nav = $('.nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 150);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* in-page links glide (in JS, so programmatic scrolls stay instant) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = a.getAttribute('href') === '#top' ? document.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  scrollTo({ top: t === document.body ? 0 : t.getBoundingClientRect().top + scrollY - 60, behavior: RM() ? 'auto' : 'smooth' });
});

/* 2. counters */
function count(el) {
  const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
  const out = v => (dec ? v.toFixed(dec) : fmt(Math.round(v))) + suf;
  if (RM()) { el.textContent = out(to); return; }
  const t0 = performance.now(), dur = 1300;
  const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = out(to * e); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* 3. the reel flow: her latest covers on a turntable. The one in front plays its clip (or drifts if it's a still),
   story bars run along the top, then the next one comes round. Swipe, tap a side reel or use the arrows. */
const track = $('#flowTrack'), flow = $('#flow'), N = C.reels.length;
track.innerHTML = C.reels.map((r, i) => `<button class="reel" type="button" data-i="${i}" aria-label="${esc(r.spot)}, ${esc(r.where)}">
  <img class="kb" src="media/covers/${r.id}.webp" alt="" width="540" height="960" ${i > 1 && i < N - 1 ? 'loading="lazy"' : ''} decoding="async">
  ${r.video ? `<video muted playsinline loop preload="none" data-src="${r.video}"></video>` : ''}
  <span class="bars">${C.reels.map(() => '<i><b></b></i>').join('')}</span>
  <span class="tag">${pinSvg()}<span>${esc(r.spot)}<small>${esc(r.where)}</small></span></span>
</button>`).join('');
const reels = $$('.reel', track);
let cur = 0, dwell = null, heroOn = true, started = false;
function layout() {
  const w = reels[0].offsetWidth, gap = w * (innerWidth >= 700 ? .78 : .6);
  reels.forEach((el, i) => {
    let k = (i - cur + N) % N; if (k > N / 2) k -= N;
    const a = Math.abs(k), far = a > 2;
    el.style.transform = `translateX(calc(-50% + ${(k * gap).toFixed(1)}px)) translateZ(${-a * 140}px) rotateY(${-k * 16}deg) scale(${1 - a * .1})`;
    el.style.opacity = far ? 0 : (1 - a * .22).toFixed(2);
    el.style.filter = a ? `saturate(${1 - a * .25}) brightness(${1 - a * .08})` : '';
    el.style.zIndex = 20 - a;
    el.style.pointerEvents = far ? 'none' : '';
    el.classList.toggle('front', k === 0);
    el.tabIndex = a > 1 ? -1 : 0;
  });
}
function stopFront() {
  reels.forEach(el => { const v = $('video', el); if (v && !v.paused) v.pause(); el.classList.remove('playing'); });
  if (dwell) { dwell.cancel(); dwell = null; }
}
function playFront() {
  stopFront();
  const el = reels[cur], v = $('video', el), bars = $$('.bars b', el);
  bars.forEach((b, j) => { b.style.transform = j < cur ? 'scaleX(1)' : 'scaleX(0)'; });
  if (RM() || !heroOn || document.hidden) return;
  const ms = v ? 9000 : 5200;
  if (v) {
    if (!v.src) v.src = v.dataset.src;
    v.currentTime = 0;
    const p = v.play(); if (p) p.then(() => el.classList.add('playing')).catch(() => {});
  }
  dwell = bars[cur].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms, easing: 'linear', fill: 'forwards' });
  dwell.onfinish = () => go(cur + 1);
}
function go(i) { cur = (i + N) % N; layout(); playFront(); }
reels.forEach((el, i) => el.addEventListener('click', () => {
  if (moved) return;
  if (i !== cur) { go(i); return; }
  window.open(post(C.reels[i].code), '_blank', 'noopener');
}));
$('.flow-nav.prev').addEventListener('click', () => go(cur - 1));
$('.flow-nav.next').addEventListener('click', () => go(cur + 1));
let x0 = null, moved = false;
flow.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
flow.addEventListener('pointermove', e => { if (x0 != null && Math.abs(e.clientX - x0) > 12) moved = true; });
flow.addEventListener('pointerup', e => {
  if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
  if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
  setTimeout(() => { moved = false; }, 0);
});
flow.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
addEventListener('resize', layout);
layout();
new IntersectionObserver(es => es.forEach(e => {
  heroOn = e.isIntersecting;
  if (!started) return;
  heroOn ? playFront() : stopFront();
}), { threshold: .2 }).observe(flow);
document.addEventListener('visibilitychange', () => { if (!started) return; document.hidden ? stopFront() : heroOn && playFront(); });

function startHero() {
  if (started) return; started = true;
  if (!RM()) $$('.hero h1 .w').forEach((w, i) => w.animate([{ opacity: 0, transform: 'translateY(.5em) rotate(4deg)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 80 + i * 55, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  if (!RM()) reels.forEach((el, i) => el.animate([{ opacity: 0, transform: el.style.transform + ' translateY(60px)' }, { opacity: el.style.opacity, transform: el.style.transform }], { duration: 620, delay: 40 + Math.abs(i - cur) * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  $$('.hero [data-count]').forEach(count);
  setTimeout(playFront, RM() ? 0 : 600);
}

/* 4. the pinned three: drawn plates and odometers that roll up to the real view counts */
const ART = {
  sushi: `<svg viewBox="0 0 160 100" fill="none" stroke="#462A1D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="58" width="132" height="16" rx="4" fill="#E5C9A0"/><path d="M22 74v8M138 74v8"/>${[40, 80, 120].map(x => `<circle cx="${x}" cy="44" r="17" fill="#2B1A12"/><circle cx="${x}" cy="44" r="11" fill="#FBF6EE"/><circle cx="${x}" cy="44" r="5" fill="#E8603C" stroke="none"/>`).join('')}<path d="M30 22l110-14M34 30l108-12" stroke="#B5700A" stroke-width="4"/></svg>`,
  brunch: `<svg viewBox="0 0 160 100" fill="none" stroke="#462A1D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="66" cy="66" rx="56" ry="20" fill="#FBF6EE"/><ellipse cx="66" cy="64" rx="40" ry="12"/><path d="M38 60c6-20 50-22 58 0-8 6-16-4-20 2-6-8-14-4-18 2-6-6-14 2-20-4z" fill="#D9A15A"/><path d="M52 50l4 10M66 46v12M80 50l-4 10"/><path d="M116 40h30v22a15 15 0 0 1-30 0z" fill="#FBF6EE"/><path d="M146 46h6a6 6 0 0 1 0 12h-7"/><path d="M124 30c-3-5 3-8 0-13M136 30c-3-5 3-8 0-13" stroke-opacity=".5"/></svg>`,
  box: `<svg viewBox="0 0 160 100" fill="none" stroke="#462A1D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M16 62h128l-10 30H26z" fill="#C79A5E"/><path d="M16 62l14-46h100l14 46" fill="#D9B07A"/><path d="M42 58c0-18 36-18 36 0z" fill="#D9A15A"/><path d="M40 58h40" stroke="#4B6B62" stroke-width="5"/><rect x="40" y="58" width="40" height="7" rx="3" fill="#5A2E1C"/>${[96, 104, 112, 120].map((x, i) => `<path d="M${x} 60l${i % 2 ? 3 : -2}-${22 + i * 3}" stroke="#E9B53F" stroke-width="5"/>`).join('')}<path d="M90 60h36l-3 6H93z" fill="#BD1E36"/></svg>`
};
function odo(label) {
  const m = label.match(/^([\d.]+)(\D*)$/), num = m[1], unit = m[2];
  return `<span class="odo" aria-label="${esc(label)} views">${[...num].map((ch, i) => ch === '.' ? '<span aria-hidden="true">.</span>'
    : `<span class="d" aria-hidden="true"><span style="--dl:${(i * .12).toFixed(2)}s" data-to="${ch}">${'0123456789'.split('').map(n => `<i>${n}</i>`).join('')}</span></span>`).join('')}${unit ? `<span aria-hidden="true">${unit}</span>` : ''}<span class="u" aria-hidden="true">views</span></span>`;
}
$('#pinRail').innerHTML = C.pinned.map((p, i) => `<article class="pcard" style="--d:${(i * .12).toFixed(2)}s">
  <span class="rank">${i + 1}</span>
  <div class="art">${ART[p.art]}</div>
  ${odo(p.label)}
  <h3>${esc(p.title)}</h3>
  <p>Pinned on her Instagram grid</p>
</article>`).join('');
UI.rail($('#pinRail'), $('#pinDots'));
const roll = card => { card.classList.add('in'); $$('.d span', card).forEach(s => { s.style.transform = `translateY(-${s.dataset.to}em)`; }); };
inview([$('#pinRail')], r => $$('.pcard', r).forEach(roll), .3);

/* 5. Sandra's menu: courses, dotted leaders that draw in, and each line opens onto her photo and her own words */
$('#courses').innerHTML = C.menu.map(c => `<div class="course"><h3>${esc(c.course)}</h3>${c.items.map((d, j) => `<div class="dish" style="--d:${(j * .08).toFixed(2)}s">
  <button class="drow" type="button" aria-expanded="false"><span class="nm">${d.pin ? pinSvg() : ''}${esc(d.spot)}</span><span class="lead" aria-hidden="true"></span><span class="pr">${esc(d.note)}</span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
  <div class="plate"><div><div class="in">
    ${d.img ? `<a class="ph" href="${post(d.code)}" target="_blank" rel="noopener" aria-label="Open her ${esc(d.spot)} reel on Instagram"><img src="media/covers/${d.img}.webp" alt="Sandra's reel at ${esc(d.spot)}" loading="lazy" width="540" height="960"></a>` : `<span class="art2">${pinSvg()}</span>`}
    <div class="tx"><q>${esc(d.said)}</q>${d.code ? `<a href="${post(d.code)}" target="_blank" rel="noopener">Watch the reel</a>` : `<a href="https://www.instagram.com/${C.ig}/" target="_blank" rel="noopener">See it on her Instagram</a>`}</div>
  </div></div></div>
</div>`).join('')}</div>`).join('');
const dishes = $$('.dish');
dishes.forEach(d => $('.drow', d).addEventListener('click', () => {
  const open = !d.classList.contains('open');
  dishes.forEach(o => { if (o !== d && o.classList.contains('open')) { o.classList.remove('open'); $('.drow', o).setAttribute('aria-expanded', 'false'); } });
  d.classList.toggle('open', open); $('.drow', d).setAttribute('aria-expanded', String(open));
  if (open && !RM()) setTimeout(() => { const r = d.getBoundingClientRect(); if (r.bottom > innerHeight - 80) scrollBy({ top: r.bottom - innerHeight + 100, behavior: 'smooth' }); }, 460);
}));
inview($$('.course'), c => $$('.dish', c).forEach(d => d.classList.add('in')), .15);

/* 6. what a reel with her looks like: two real reels cut into her moments, with a jump-cut between them */
const vid = $('#takeVid'), segs = $('#takeSegs'), moments = $('#moments'), tabs = $('#takeTabs'), flash = $('.screen .flash');
const SEG = 3;
let take = 0, takeOn = false, raf = 0, lastCh = -1;
tabs.innerHTML = '<span class="blob" aria-hidden="true"></span>' + C.takes.map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(t.tab)}</button>`).join('');
const blob = $('.blob', tabs);
function moveBlob() { const b = $$('[role=tab]', tabs)[take]; blob.style.width = b.offsetWidth + 'px'; blob.style.transform = `translateX(${b.offsetLeft}px)`; }
function loadTake(i, first) {
  take = i; const t = C.takes[i];
  $$('[role=tab]', tabs).forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
  moveBlob();
  const swap = () => {
    vid.poster = t.poster; vid.src = t.src; vid.loop = true; lastCh = -1;
    segs.innerHTML = t.ch.map(() => '<i><b></b></i>').join('');
    moments.innerHTML = t.ch.map((c, j) => `<li><button type="button" data-j="${j}"><img src="media/ch/${t.id === 'car' ? 'crunchyz' : 'xndoughs'}-${j}.webp" alt="" width="160" height="284" loading="lazy"><span>${esc(c)}<small>Moment ${j + 1}</small></span><i class="pg"></i></button></li>`).join('');
    if (!RM() && !first) $$('#moments li').forEach((li, j) => li.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: j * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    $('#takeSaid').innerHTML = `Her caption: “${esc(t.said)}” <a href="${post(t.code)}" target="_blank" rel="noopener">Watch the full reel</a>`;
    paint(0);
    if (takeOn) vid.play().catch(() => {});
  };
  if (first || RM()) swap();
  else flash.animate([{ opacity: 0 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 480, easing: 'ease-in-out' }), setTimeout(swap, 210);
}
function paint(t) {
  const n = C.takes[take].ch.length, ch = Math.min(n - 1, Math.floor(t / SEG)), p = (t - ch * SEG) / SEG;
  $$('b', segs).forEach((b, j) => { b.style.transform = `scaleX(${j < ch ? 1 : j === ch ? p : 0})`; });
  const btns = $$('button', moments);
  btns.forEach((b, j) => { $('.pg', b).style.transform = `scaleX(${j === ch ? p : 0})`; });
  if (ch !== lastCh) { lastCh = ch; btns.forEach((b, j) => { b.classList.toggle('on', j === ch); b.setAttribute('aria-current', j === ch ? 'step' : 'false'); }); $('#takeCap').textContent = C.takes[take].spot + ': ' + C.takes[take].ch[ch]; }
}
function tick() { raf = 0; if (!takeOn) return; paint(vid.currentTime || 0); raf = requestAnimationFrame(tick); }
tabs.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b && +b.dataset.i !== take) loadTake(+b.dataset.i); });
tabs.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = (take + (e.key === 'ArrowRight' ? 1 : -1) + C.takes.length) % C.takes.length; loadTake(i); $$('[role=tab]', tabs)[i].focus(); } });
moments.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const j = +b.dataset.j, to = j * SEG + .05;
  if (RM()) { vid.currentTime = to; paint(to); return; }
  flash.animate([{ opacity: 0 }, { opacity: .9, offset: .4 }, { opacity: 0 }], { duration: 380, easing: 'ease-in-out' });
  vid.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 520, delay: 150, easing: 'cubic-bezier(.2,.8,.2,1)' });
  setTimeout(() => { vid.currentTime = to; paint(to); if (takeOn) vid.play().catch(() => {}); }, 150);
});
loadTake(0, true);
addEventListener('resize', moveBlob);
document.fonts && document.fonts.ready.then(moveBlob);
new IntersectionObserver(es => es.forEach(e => {
  takeOn = e.isIntersecting && !RM();
  if (takeOn) { vid.play().catch(() => {}); if (!raf) raf = requestAnimationFrame(tick); }
  else vid.pause();
}), { threshold: .35 }).observe($('.studio'));

/* 7. work with Sandra: three short steps and a note that hops along a route of pins, then her DMs */
const ask = $('#ask'), steps = $$('.step', ask), stops = $$('.route .stop', ask), hop = $('.route .hop', ask), fill = $('.route .fill', ask);
let at = 0;
const val = n => (ask.elements[n] && ask.elements[n].value || '').trim();
const picked = n => (ask.querySelector(`[name="${n}"]:checked`) || {}).value || '';
const many = n => $$(`[name="${n}"]:checked`, ask).map(x => x.value);
function data() { return { kind: picked('kind'), biz: val('biz'), area: val('area'), why: picked('why'), where: many('where'), when: val('when'), who: val('who'), reach: val('reach'), notes: val('notes') }; }
function message(d) {
  return [`Hi Sandra! I found you through your website.`,
    `I'm ${d.who} from ${d.biz}${d.area ? ' in ' + d.area : ''} (${d.kind.toLowerCase()}).`,
    `It's about ${d.why.toLowerCase()}.`,
    d.where.length ? `We'd love: ${d.where.join(', ')}.` : '',
    d.when ? `When: ${d.when}` : '',
    d.notes ? `Good to know: ${d.notes}` : '',
    `You can reach me at ${d.reach}.`].filter(Boolean).join('\n');
}
function check(i) {
  let ok = true;
  $$('[required]', steps[i]).forEach(inp => {
    const bad = !inp.value.trim(), em = inp.parentElement.querySelector('.err');
    inp.setAttribute('aria-invalid', String(bad)); if (em) em.hidden = !bad;
    if (bad && ok) { ok = false; inp.focus(); }
  });
  return ok;
}
$$('[required]', ask).forEach(inp => inp.addEventListener('input', () => { if (inp.value.trim()) { inp.setAttribute('aria-invalid', 'false'); const em = inp.parentElement.querySelector('.err'); if (em) em.hidden = true; } }));
function show(i) {
  const dir = i > at ? 1 : -1, from = steps[at], to = steps[i];
  if (i === 3) {
    const d = data();
    $('#slip').innerHTML = `<div class="top"><img src="media/logo.svg" alt="thefoodblog.lb" width="120" height="19"><span>to @${esc(C.ig)}</span></div>
      <dl><dt>From</dt><dd>${esc(d.biz)}${d.area ? ', ' + esc(d.area) : ''}</dd><dt>About</dt><dd>${esc(d.why)}</dd>${d.where.length ? `<dt>For</dt><dd>${esc(d.where.join(', '))}</dd>` : ''}${d.when ? `<dt>When</dt><dd>${esc(d.when)}</dd>` : ''}<dt>Reply to</dt><dd>${esc(d.reach)}</dd></dl>
      <pre>${esc(message(d))}</pre>${pinSvg('stamp')}`;
  }
  at = i;
  steps.forEach(s => s.classList.toggle('on', s === to));
  if (!RM() && from !== to) to.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  if (!RM() && i === 3) { const st = $('#slip .stamp'); st && st.animate([{ opacity: 0, transform: 'translateY(-50px) rotate(-8deg) scale(1.4)' }, { opacity: 1, transform: 'translateY(4px) rotate(-8deg) scale(.95)', offset: .7 }, { opacity: .9, transform: 'rotate(-8deg)' }], { duration: 600, delay: 220, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' }); }
  stops.forEach((s, j) => s.classList.toggle('done', j <= i));
  hop.style.left = (i / 3 * 100) + '%'; fill.style.transform = `scaleX(${i / 3})`;
  if (!RM()) hop.animate([{ transform: 'none' }, { transform: 'translateY(-14px)', offset: .4 }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
  $('#stepNo').textContent = `Step ${i + 1} of 4`;
  $('#back').hidden = i === 0;
  $('#next').textContent = i === 3 ? 'Copy and open her DMs' : i === 2 ? 'See my note' : 'Next';
}
$('#back').addEventListener('click', () => show(Math.max(0, at - 1)));
ask.addEventListener('submit', e => {
  e.preventDefault();
  if (at < 3) { if (check(at)) show(at + 1); return; }
  const body = message(data());
  const ok = Order.copy(body);
  UI.toast(ok ? 'Copied. Paste it in her DMs and hit send.' : 'Opening her DMs now', 3600);
  Order.open('https://ig.me/m/' + C.ig, true);
});
stops.forEach((s, j) => s.classList.toggle('done', j === 0));

/* 8. reveals, counters in the kit, the closer's pin, the phone bar */
inview($$('.kit [data-count]'), count, .6);
inview([$('#closer')], el => el.classList.add('in'), .3);
UI.reveal();
UI.bar($('.bar'), '#closer, footer');
window.__site = { go, loadTake, show, get cur() { return cur; } };

/* 9. the opening, last so a skipped intro can call back into everything above.
   On the cream stage a street grid draws itself, three red pins drop onto it with a ripple each, the letters of
   thefoodblog rise one by one, the pin of .lb falls last and bounces into
   place, a shine crosses, the grid and the spare pins clear, and the wordmark flies into the hero as the curtain splits. */
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };
const pinPart = LOGO.parts.find(p => p.id === 'pin');
const WORD = LOGO.parts.filter(p => p.id !== 'pin').map(p => p.id);
function grid(c, b) {
  const defs = mk('defs', {}), rg = mk('radialGradient', { id: 'igfade' }), m = mk('mask', { id: 'igm' });
  rg.append(mk('stop', { offset: '.45', 'stop-color': '#fff' }), mk('stop', { offset: '1', 'stop-color': '#000' }));
  m.appendChild(mk('rect', { x: -900, y: -900, width: 4900, height: 2300, fill: 'url(#igfade)' })); defs.append(rg, m);
  c.svg.insertBefore(defs, c.svg.firstChild); c.temp(defs);
  const g = mk('g', { class: 'ig-grid', mask: 'url(#igm)' }), lines = [];
  for (let x = -760; x <= 3840; x += 260) lines.push(mk('line', { x1: x, y1: -900, x2: x, y2: 1400, 'stroke-width': 7, pathLength: 1 }));
  for (let y = -880; y <= 1380; y += 260) lines.push(mk('line', { x1: -900, y1: y, x2: 4000, y2: y, 'stroke-width': 7, pathLength: 1 }));
  lines.forEach(l => { l.style.strokeDasharray = '1 1'; g.appendChild(l); });
  c.svg.insertBefore(g, c.svg.firstChild); c.temp(g);
  lines.forEach((l, i) => c.animate(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: b.at + (i % 9) * .03, dur: .55, ease: 'cubic-bezier(.4,0,.2,1)' }));
  c.animate(g, [{ opacity: 1 }, { opacity: 0 }], { at: 1.55, dur: .3 });
  return 1.85;
}
function spare(c, b) {
  const [x, y, s] = b.pos, pb = pinPart.bbox, w = pb[2] - pb[0];
  const g = mk('g', {}), p = mk('path', { d: pinPart.d, fill: b.color || '#BD1E36' });
  const k = s * 1, tx = x - (pb[0] + w / 2) * k, ty = y - pb[3] * k;
  p.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k})`);
  const ring = mk('ellipse', { cx: x, cy: y, rx: 90 * s, ry: 26 * s, fill: 'none', stroke: '#BD1E36', 'stroke-width': 8 });
  ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
  const sh = mk('ellipse', { cx: x, cy: y, rx: 50 * s, ry: 12 * s, fill: '#462A1D', 'fill-opacity': .22 });
  sh.style.transformBox = 'fill-box'; sh.style.transformOrigin = 'center';
  g.append(sh, ring, p); c.svg.insertBefore(g, c.svg.querySelector('.ig-grid') ? c.svg.querySelector('.ig-grid').nextSibling : c.svg.firstChild); c.temp(g);
  c.animate(p, [{ translate: '0px -900px', opacity: 0 }, { translate: '0px -900px', opacity: 1, offset: .02 }, { translate: '0px 0px', offset: .55, easing: 'cubic-bezier(.3,0,.6,1)' }, { translate: '0px -80px', offset: .75, easing: 'cubic-bezier(.2,0,.4,1)' }, { translate: '0px 0px', opacity: 1 }], { at: b.at, dur: .6, ease: 'cubic-bezier(.5,0,.9,.6)' });
  c.animate(sh, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { at: b.at + .1, dur: .25 });
  c.animate(ring, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.4)', opacity: .9, offset: .1 }, { transform: 'scale(2.2)', opacity: 0 }], { at: b.at + .32, dur: .6 });
  c.animate(g, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-30px)' }], { at: 1.5 + b.at * .2, dur: .3 });
  return b.at + 1;
}
function mainPin(c, b) {
  const part = c.S.parts.pin; if (!part) return b.at;
  const g = part.g;
  c.animate(g, [{ translate: '0px -760px', scale: '1 1', opacity: 0 }, { translate: '0px -760px', opacity: 1, offset: .02 }, { translate: '0px 0px', scale: '1.12 .82', offset: .5, easing: 'cubic-bezier(.2,.9,.3,1)' }, { translate: '0px -110px', scale: '.94 1.08', offset: .72, easing: 'cubic-bezier(.4,0,.8,.4)' }, { translate: '0px 0px', scale: '1.04 .95', offset: .88 }, { translate: '0px 0px', scale: '1 1', opacity: 1 }], { at: b.at, dur: .62, ease: 'cubic-bezier(.55,0,.95,.5)' });
  const pb = pinPart.bbox, ring = mk('ellipse', { cx: (pb[0] + pb[2]) / 2, cy: pb[3], rx: 120, ry: 30, fill: 'none', stroke: '#BD1E36', 'stroke-width': 9 });
  ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
  c.svg.appendChild(ring); c.temp(ring);
  c.animate(ring, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.4)', opacity: 1, offset: .1 }, { transform: 'scale(2.4)', opacity: 0 }], { at: b.at + .3, dur: .6 });
  return b.at + .9;
}
Sign.intro($('#sign'), LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#462A1D', strokeWidth: 6 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .74, 640),
  handoff: { at: 1.8, dur: .5 },
  onDone: startHero,
  beats: [
    { type: 'custom', at: 0, run: grid },
    { type: 'custom', at: .12, pos: [180, -330, 1], run: spare },
    { type: 'custom', at: .26, pos: [2760, 860, .85], run: spare },
    { type: 'custom', at: .4, pos: [1240, -470, .7], color: '#4B6B62', run: spare },
    { type: 'rise', target: WORD, at: .42, dur: .5, stagger: .045, order: 'x', dy: 260 },
    { type: 'custom', at: 1.0, run: mainPin },
    { type: 'sweep', at: 1.42, dur: .42 },
    { type: 'particles', from: 'pin', shape: 'star', count: 7, color: ['#BD1E36', '#B5700A'], at: 1.3, dur: .12, spread: 360, speed: 40, gravity: 0, life: .55 }
  ]
});
