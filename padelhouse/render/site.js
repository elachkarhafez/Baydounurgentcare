/* Padel House site behaviour. Store: js/store.js (window.PH). Engine: kit/prime (Sign intro, UI reveal/bar). */
const { Sign, UI } = Prime, PHC = PH_CONFIG, U = PHUI, $ = U.$, $$ = U.$$, esc = U.esc, T = PH.time;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const vids = $$('.reel video');

/* ---------- 1. the opening: the ball-H draws, the seams curve in, it bounces, lands, the name rises, then it flies into the hero ---------- */
const sign = $('#sign');
/* The ball is drawn big in the middle of the stage: the ring traces, the two seams curve in from opposite sides and the
   bar joins them into the H. It drops onto a lime court line and bounces twice (squash on each landing, a puff of
   court dust), then shrinks and slides into its place in the lockup as "Padel House" rises letter by letter, a light
   sweep crosses, and the whole sign flies into the hero while the curtain splits like two court halves. */
const K = 2.9, DX = 1610, BOT = 640, TY = (K - 1) * 300, LINE_Y = BOT + TY + 12, CX = 340 + DX;
const ballMove = {
  type: 'custom', at: 0, run(c) {
    const big = (dy = 0, sx = K, sy = K) => `translate(${DX}px, ${TY + dy}px) scale(${sx}, ${sy})`;
    const T0 = 1.86, o = t => +(t / T0).toFixed(4);
    const kf = [
      { transform: big(), offset: 0 }, { transform: big(), offset: o(.78) },
      { transform: big(-330, K * .97, K * 1.04), offset: o(.98), easing: 'cubic-bezier(.3,0,1,1)' },          // lifted, then drops
      { transform: big(0, K * 1.14, K * .84), offset: o(1.17), easing: 'cubic-bezier(0,0,.3,1)' },            // first landing, squash
      { transform: big(-120, K * .98, K * 1.03), offset: o(1.33), easing: 'cubic-bezier(.4,0,1,1)' },
      { transform: big(0, K * 1.06, K * .93), offset: o(1.46), easing: 'cubic-bezier(0,0,.4,1)' },            // second landing
      { transform: big(), offset: o(1.54), easing: 'cubic-bezier(.7,0,.2,1)' },
      { transform: 'translate(0px, 0px) scale(1, 1)', offset: 1 }                                             // into the lockup
    ];
    c.pick(['ring', 'seamL', 'seamR', 'bar']).forEach(x => { x.g.style.transformBox = 'view-box'; x.g.style.transformOrigin = `340px ${BOT}px`; c.animate(x.g, kf, { at: 0, dur: T0, ease: 'linear' }); });
    // the ball spins a little in the air
    c.pick(['seamL', 'seamR', 'bar']).forEach(x => { x.lit.style.transformBox = 'view-box'; x.lit.style.transformOrigin = '340px 340px'; c.animate(x.lit, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-24deg)', offset: .4 }, { transform: 'rotate(8deg)', offset: .7 }, { transform: 'rotate(0deg)' }], { at: .8, dur: .75 }); });
    const NS = 'http://www.w3.org/2000/svg';
    const line = document.createElementNS(NS, 'path'); line.setAttribute('d', `M${CX - 1100} ${LINE_Y} L ${CX + 1100} ${LINE_Y}`); line.setAttribute('stroke', '#C9DF48'); line.setAttribute('stroke-width', '40'); line.setAttribute('stroke-linecap', 'round'); line.setAttribute('pathLength', '1'); line.setAttribute('stroke-dasharray', '1'); line.setAttribute('fill', 'none');
    const sh = document.createElementNS(NS, 'ellipse'); sh.setAttribute('cx', CX); sh.setAttribute('cy', LINE_Y + 20); sh.setAttribute('rx', 300 * K * .8); sh.setAttribute('ry', 40); sh.setAttribute('fill', 'rgba(0,0,0,.45)');
    sh.style.transformBox = 'fill-box'; sh.style.transformOrigin = '50% 50%';
    c.S.fx.prepend(sh); c.S.fx.append(line); c.temp(line); c.temp(sh);
    c.animate(line, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .4 }, { strokeDashoffset: 0, opacity: 1, offset: .75 }, { strokeDashoffset: 0, opacity: 0 }], { at: .55, dur: 1.15, ease: 'cubic-bezier(.2,.7,.2,1)' });
    c.animate(sh, [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'scale(1)', opacity: .8, offset: .15 }, { transform: 'scale(.45)', opacity: .25, offset: .32 }, { transform: 'scale(1.12)', opacity: 1, offset: .5 }, { transform: 'scale(.75)', opacity: .5, offset: .68 }, { transform: 'scale(1.04)', opacity: .9, offset: .8 }, { transform: 'scale(.6)', opacity: 0 }], { at: .62, dur: 1.0, ease: 'linear' });
    return T0;
  }
};
Sign.intro(sign, LOGO, {
  mount: { label: 'Padel House', glow: false, strokeWidth: 10 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .9, 620),
  handoff: { at: 1.98, dur: .5 },
  beats: [
    ballMove,
    { type: 'trace', target: 'ring', at: 0, dur: .45 },
    { type: 'fill', target: 'ring', at: .34 },
    { type: 'trace', target: ['seamL', 'seamR'], at: .2, dur: .42, order: 'x', stagger: .06 },
    { type: 'trace', target: 'bar', at: .5, dur: .16 },
    { type: 'fill', target: ['seamL', 'seamR', 'bar'], at: .55, stagger: .04 },
    { type: 'particles', from: [CX, LINE_Y], shape: 'dot', count: 22, color: ['#C9DF48', '#ffffff', '#D2DA9F'], at: 1.17, dur: .08, angle: -90, spread: 160, speed: 1300, gravity: 3800, life: .55, size: 52 },
    { type: 'particles', from: [CX, LINE_Y], shape: 'dot', count: 10, color: ['#C9DF48', '#D2DA9F'], at: 1.46, dur: .06, angle: -90, spread: 140, speed: 800, gravity: 3800, life: .4, size: 40 },
    { type: 'rise', target: 'word', at: 1.5, stagger: .035, dy: 120 },
    { type: 'sweep', at: 1.8 }
  ],
  onDone: () => { document.querySelector('.hero').classList.add('on'); playReels(); }
});

/* ---------- 2. hero reels: play only while on screen ---------- */
function playReels() {
  vids.forEach(v => { if (!v.src) v.src = v.dataset.src; });
  if (RM) return;
  const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .15 });
  vids.forEach(v => io.observe(v));
}
if (document.documentElement.classList.contains('pr-intro')) { setTimeout(() => vids.forEach(v => { if (!v.src) { v.src = v.dataset.src; v.load(); } }), 300); } else playReels();
document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); });

/* ---------- 3. live line: free courts across the houses right now ---------- */
function live() {
  const now = T.now(); let free = 0, all = 0;
  PHC.branches.forEach(b => { const n = PH.settings.courts(b.id); for (let c = 1; c <= n; c++) { all++; if (PH.slots.isFree(b.id, c, now, 30)) free++; } });
  const el = $('[data-livefree]'); if (el) el.textContent = `Right now: ${free} of ${all} courts free across the houses`;
}

/* ---------- 4. houses ---------- */
let pick = PHC.branches[0].id;
function houses() {
  $('[data-hrail]').innerHTML = PHC.branches.map((b, i) => {
    const line = PHC.lines[b.line], n = PH.settings.courts(b.id);
    return `<article class="hcard" role="listitem" data-reveal style="--d:${(i % 4) * .07}s">
<figure><img src="media/${b.photo}.jpg" alt="Padel House ${esc(b.name)}" width="720" height="960" loading="lazy">${b.note ? `<span class="tag pill lime">${esc(b.note.split(' and ')[0])}</span>` : ''}</figure>
<div class="hb"><h3>${U.mark('mark', '#191D26')}${esc(b.name)}</h3><p>${esc(b.area)}</p>
<div class="meta"><span class="pill">${n} ${n === 1 ? 'court' : 'courts'}${b.example ? '*' : ''}</span><span class="pill">${b.indoor ? 'Indoor' : 'Outdoor'}</span><span class="pill">${esc(line.show)}</span></div>
<div class="acts"><button class="btn dark" type="button" data-bookat="${b.id}">Book here</button><a class="btn ghost" href="${esc(b.maps)}" target="_blank" rel="noopener" aria-label="Map to Padel House ${esc(b.name)}">Map</a></div></div></article>`;
  }).join('');
  dots($('[data-hrail]'), $('[data-hdots]'));
}
function dots(rail, box) {
  if (!rail || !box) return;
  const n = rail.children.length; box.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  rail.addEventListener('scroll', () => { const w = rail.children[0].getBoundingClientRect().width + 12; const i = Math.round(rail.scrollLeft / w); [...box.children].forEach((d, k) => d.classList.toggle('on', k === Math.min(i, n - 1))); }, { passive: true });
}
$('[data-stats]').innerHTML = PHC.stats.map(([v, l]) => `<li><b data-count="${esc(v)}">${esc(v)}</b><span>${esc(l)}</span></li>`).join('');
function countUp(el) {
  const raw = el.dataset.count, m = raw.match(/^([\d.]+)(.*)$/); if (!m || RM) return;
  const to = parseFloat(m[1]), dec = (m[1].split('.')[1] || '').length, t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec) + m[2]; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { $$('[data-count]', e.target).forEach(countUp); o.unobserve(e.target); } }), { threshold: .5 }).observe($('[data-stats]'));

/* ---------- 5. booking + the house panel beside it ---------- */
const booker = PHBook.mount($('#booker'), { branch: pick });
function side(id) {
  const b = PH.branch(id), line = PH.lineOf(id), n = PH.settings.courts(id);
  const img = $('[data-sidephoto]'); if (img.getAttribute('src') !== 'media/' + b.photo + '.jpg') { img.style.opacity = 0; setTimeout(() => { img.src = 'media/' + b.photo + '.jpg'; img.alt = 'Padel House ' + b.name; img.onload = () => img.style.opacity = 1; }, 160); }
  $('[data-sidename]').textContent = 'Padel House ' + b.name;
  $('[data-sidearea]').textContent = b.area + ' · ' + n + (n === 1 ? ' court' : ' courts');
  $('[data-sidecall]').href = 'tel:' + line.tel; $('[data-sidecall]').textContent = 'Call ' + line.show;
  $('[data-sidewa]').href = U.wa(line.tel, `Hi Padel House ${b.name}! `);
  $('[data-sidemap]').href = b.maps;
  $('[data-sidenote]').textContent = b.example ? '* Court count is an example until the club confirms it.' : (b.note || '');
  $('[data-barwa]').href = U.wa(line.tel, `Hi Padel House ${b.name}! I'd like to book a court.`);
}
$('[data-sidephoto]').style.transition = 'opacity .3s';
$('#booker').addEventListener('house', e => { pick = e.detail; side(pick); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-bookat]'); if (b) { pick = b.dataset.bookat; booker.set('branch', pick); side(pick); $('#book').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
  if (e.target.closest('[data-chat]')) PHBook.Assistant.open();
});

/* ---------- 6. rewards ladder, with the member's own points when logged in ---------- */
function rewards() {
  const me = PH.auth.me(), pts = me ? PH.members.get(me.id).points : 0;
  $('[data-ladder]').innerHTML = PHC.loyalty.rewards.map((r, i) => `<article class="rung${me && pts >= r.pts ? ' got' : ''}" role="listitem" data-reveal style="--d:${i * .08}s">
<figure><img src="media/${r.photo}.jpg" alt="" width="600" height="600" loading="lazy"><span class="pts">${r.pts} pts</span></figure>
<div class="rb"><h3>${esc(r.name)}</h3><div class="bar-t"><i data-w="${me ? Math.min(100, pts / r.pts * 100) : 0}"></i></div>
<small>${me ? (pts >= r.pts ? 'Unlocked. Claim it at the desk.' : (r.pts - pts) + ' points to go') : 'Log in to see your progress'}</small></div></article>`).join('');
  $('[data-rwme]').innerHTML = me
    ? `<p>Hello, ${esc(me.name)}. You have <b>${pts} points</b> on your ${esc((PHC.loyalty.tiers.find(t => t.id === me.tier) || {}).name || 'Gold')} card.</p><a class="btn" href="account/#rewards">My rewards</a>`
    : `<p><b>Members collect points</b> each time they pay at the club.</p><button class="btn" type="button" data-join>Create a free account</button>`;
  requestAnimationFrame(() => setTimeout(() => $$('.rung .bar-t i').forEach(i => i.style.width = i.dataset.w + '%'), 300));
  reveal();
}
document.addEventListener('click', e => { if (e.target.closest('[data-join]')) PHBook.Auth.open('up', () => { rewards(); acct(); }); });

/* ---------- 7. academy: programmes, coaches, interest form ---------- */
const A = PHC.academy;
$('[data-programs]').innerHTML = A.programs.map((p, i) => `<article class="prog" data-reveal style="--d:${i * .1}s"><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><button class="btn" type="button" data-acad="${p.id}">I’m interested</button></article>`).join('');
$('[data-crail]').innerHTML = A.coaches.map(c => `<figure class="coach" role="listitem"><img src="media/c-${c.id}.jpg" alt="Coach ${esc(c.name)}" width="480" height="600" loading="lazy"><figcaption>${esc(c.name)}<span>${esc(c.from)}</span></figcaption></figure>`).join('');
dots($('[data-crail]'), $('[data-cdots]'));
function formSheet(id, title, inner, onSubmit) {
  let el = document.getElementById(id);
  if (!el) { el = document.createElement('div'); el.className = 'sheet'; el.id = id; document.body.appendChild(el); }
  el.setAttribute('aria-labelledby', id + '-h');
  el.innerHTML = `<div class="sheet-top"><h2 id="${id}-h">${esc(title)}</h2><button class="x" type="button" data-close aria-label="Close">×</button></div><form novalidate>${inner}<p class="err" data-err></p></form>`;
  const sh = U.sheet(el), f = $('form', el);
  f.addEventListener('submit', e => { e.preventDefault(); const r = onSubmit(f); if (r && r.error) $('[data-err]', f).textContent = r.error; else if (r && r.url) { window.open(r.url, '_blank', 'noopener'); sh.close(); U.toast(r.toast || 'Sent. WhatsApp is opening.'); } });
  sh.open(); return sh;
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-acad]'); if (!a) return;
  const me = PH.auth.me(), prog = A.programs.find(p => p.id === a.dataset.acad);
  formSheet('acad-form', 'Join the academy', `
<p class="form-note">${esc(prog.name)}. Tell us who’s playing and we’ll get back to you with times at your house.</p>
<label class="field"><span>Programme</span><select name="program">${A.programs.map(p => `<option ${p.id === prog.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
<div class="row2"><label class="field"><span>Player’s name</span><input name="player" required></label><label class="field"><span>Age</span><input name="age" inputmode="numeric" maxlength="2"></label></div>
<label class="field"><span>Level</span><select name="level"><option>New to padel</option><option>Plays a bit</option><option>Plays tournaments</option></select></label>
<label class="field"><span>Nearest house</span><select name="branch">${PHC.branches.map(b => `<option value="${b.id}" ${b.id === pick ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
<div class="row2"><label class="field"><span>Your name</span><input name="name" value="${esc(me ? me.name : '')}" required autocomplete="name"></label><label class="field"><span>Phone</span><input name="phone" type="tel" value="${esc(me ? me.phone : '')}" required autocomplete="tel"></label></div>
<button class="btn block dark" type="submit">Send to the academy on WhatsApp</button>
<p class="form-note" style="margin-top:10px">Goes to the academy line, ${esc(A.show)}.</p>`, f => {
    if (!f.player.value.trim() || !f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 7) return { error: 'Add the player’s name, your name and a phone number.' };
    const br = PH.branch(f.branch.value);
    PH.leads.academy({ program: f.program.value, player: f.player.value.trim(), age: f.age.value, level: f.level.value, branch: br.id, name: f.name.value.trim(), phone: f.phone.value.trim(), memberId: me && me.id });
    const msg = `Hi Padel House Academy! I'm interested in the ${f.program.value}.\nPlayer: ${f.player.value.trim()}${f.age.value ? ', ' + f.age.value : ''}\nLevel: ${f.level.value}\nNearest house: ${br.name}\nMe: ${f.name.value.trim()}, ${f.phone.value.trim()}`;
    return { url: U.wa(A.tel, msg), toast: 'Saved. WhatsApp is opening with your message.' };
  });
});

/* ---------- 8. events ---------- */
const EVP = { santa: 'ev-santa', fc19: 'ev-fc', cause: 'ev-cause' };
$('[data-erail]').innerHTML = PHC.events.map(ev => {
  const on = ev.dates.includes(T.today());
  return `<article class="ev" role="listitem" data-reveal><figure><img src="media/${EVP[ev.id]}.jpg" alt="${esc(ev.title)} poster" width="800" height="1000" loading="lazy"></figure>
<div class="eb">${on ? '<span class="pill now" style="justify-self:start">On now</span>' : ''}<h3>${esc(ev.title)}</h3><p class="hook">${esc(ev.hook)}</p>
<dl><dt>When</dt><dd>${esc(ev.when)}</dd><dt>Where</dt><dd>${esc(ev.where)}</dd>${ev.entry ? `<dt>Entry</dt><dd>${esc(ev.entry)}</dd>` : ''}${ev.prize ? `<dt>Prize</dt><dd>${esc(ev.prize)}</dd>` : ''}${ev.cats ? `<dt>Levels</dt><dd>${esc(ev.cats.join(', '))}</dd>` : ''}</dl>
<p style="font-size:13.5px;color:rgba(255,255,255,.75)">${esc(ev.text)}</p>
${ev.info ? `<a class="btn ghost" href="#book" data-bookat="${ev.branch}">Book a court at ${esc(PH.branch(ev.branch).name)}</a>` : `<button class="btn" type="button" data-signup="${ev.id}">Sign up</button>`}</div></article>`;
}).join('');
document.addEventListener('click', e => {
  const s = e.target.closest('[data-signup]'); if (!s) return;
  const ev = PHC.events.find(x => x.id === s.dataset.signup), me = PH.auth.me();
  formSheet('ev-form', ev.title, `
<p class="form-note">${esc(ev.when)} at ${esc(ev.where)}. ${esc(ev.entry || '')}. We save your sign-up and open WhatsApp to the organiser (${esc(ev.show)}) with everything filled in.</p>
<div class="row2"><label class="field"><span>Your name</span><input name="name" value="${esc(me ? me.name : '')}" required autocomplete="name"></label><label class="field"><span>Phone</span><input name="phone" type="tel" value="${esc(me ? me.phone : '')}" required autocomplete="tel"></label></div>
<label class="field"><span>Partner’s name</span><input name="partner" placeholder="Leave empty if you need a partner"></label>
<label class="field"><span>Category</span><select name="cat">${ev.cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
<button class="btn block dark" type="submit">Sign up on WhatsApp</button>`, f => {
    if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 7) return { error: 'Add your name and phone number.' };
    PH.leads.tournament({ event: ev.title, name: f.name.value.trim(), phone: f.phone.value.trim(), partner: f.partner.value.trim(), cat: f.cat.value, branch: ev.branch, memberId: me && me.id });
    const msg = `Hi! I'd like to sign up for the ${ev.title} (${ev.when}, ${ev.where}).\nName: ${f.name.value.trim()}\nPartner: ${f.partner.value.trim() || 'need a partner'}\nCategory: ${f.cat.value}\nPhone: ${f.phone.value.trim()}`;
    return { url: U.wa(ev.wa, msg), toast: 'Saved. WhatsApp is opening to the organiser.' };
  });
});

/* ---------- 9. closer + footer lines ---------- */
$('[data-clmark]').innerHTML = U.mark('mark', '#fff');
$('[data-fabmark]').innerHTML = U.mark('mark', '#fff', '#191D26');
$('[data-lines]').innerHTML = Object.values(PHC.lines).map(l => `<li><span>${esc(l.label)}</span><a href="tel:${l.tel}">${esc(l.show)}</a></li>`).join('');
if (!RM && $('.cl-mark svg')) {
  const m = $('.cl-mark svg');
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { m.animate([{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'translateY(0) scale(1.12,.86)', opacity: 1, offset: .45 }, { transform: 'translateY(-22px) scale(.98,1.02)', offset: .68 }, { transform: 'translateY(0) scale(1.04,.96)', offset: .86 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' }); o.disconnect(); } }), { threshold: .6 }).observe(m);
}

/* ---------- 10. account label, bar, chat button ---------- */
function acct() {
  const me = PH.auth.me(), a = $('[data-acct]');
  a.classList.toggle('in', !!me); $('[data-acct-label]').textContent = me ? me.name : 'Log in'; a.setAttribute('aria-label', me ? 'My account, ' + me.name : 'Log in or create an account');
}
UI.bar($('.bar'), '#closer, footer');
const fab = $('.ast-fab');
new IntersectionObserver(es => es.forEach(e => fab.classList.toggle('hide', e.isIntersecting))).observe($('#closer'));

function refresh(w) { live(); if (['auth', 'members', 'seed', 'remote'].includes(w)) { acct(); rewards(); } if (w === 'settings' || w === 'seed') { houses(); side(pick); } }
PH.ready.then(() => { houses(); side(pick); rewards(); acct(); live(); reveal(); setInterval(live, 30000); });
PH.on(refresh);
/* reveals: content is visible by default (no JS, print, screenshots); on first entering the screen it fades and rises in */
function reveal() {
  if (RM || !('IntersectionObserver' in window)) return;
  const io = reveal.io || (reveal.io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; reveal.io.unobserve(e.target); e.target.classList.add('in');
    const d = parseFloat(getComputedStyle(e.target).getPropertyValue('--d')) || 0;
    if (e.boundingClientRect.top > innerHeight * .2) e.target.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: d * 1000, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }), { threshold: .12 }));
  document.querySelectorAll('[data-reveal]:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('in'); else io.observe(el); });
}
/* a coupon link from the member wallet (?coupon=CODE#book) pre-fills checkout */
PH.ready.then(() => { try { const cp = new URLSearchParams(location.search).get('coupon'); if (cp) { booker.set('coupon', cp.toUpperCase().replace(/[^A-Z0-9]/g, '')); setTimeout(() => $('#book').scrollIntoView(), 400); } } catch (e) {} });
