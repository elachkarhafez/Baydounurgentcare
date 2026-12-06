/* Steve Stephan. The page is his white caption box: the opening types "رفيقك يلي..." into it and then his name, the hero is his
   reels as a feed with the box set live on top, and every friend type opens into a sheet that sends the reel to that friend. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const IG = 'https://www.instagram.com/' + C.ig + '/';
const D = document, H = D.documentElement;

/* 1. the opening: the caption box pops open, "رفيقك يلي..." draws itself in ink and fills, swipes up out of the box,
   his name rises letter by letter, likes float off the box, a shine crosses it, then the box flies into the nav and the
   curtain lifts away like swiping to the next reel. About 2.5 s. */
const heart = (s, col) => {
  const NS = 'http://www.w3.org/2000/svg', p = D.createElementNS(NS, 'path');
  p.setAttribute('fill', col);
  p.setAttribute('d', `M0 ${s * .35}C${-s * 1.1} ${-s * .35} ${-s * .55} ${-s * 1.05} 0 ${-s * .45}C${s * .55} ${-s * 1.05} ${s * 1.1} ${-s * .35} 0 ${s * .35}Z`);
  return p;
};
const sign = $('#sign');
const runIntro = () => Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#17181F', strokeWidth: 2.2 },
  exit: 'lift',
  handoff: { at: 1.9, dur: .55 },
  stageWidth: Math.min(innerWidth * .84, 520),
  beats: [
    { type: 'custom', at: 0, run: c => {
      const g = c.S.parts.box.g;
      c.animate(g, [{ opacity: 0, scale: '.18 .5' }, { opacity: 1, scale: '1.06 1.08', offset: .65 }, { opacity: 1, scale: '1 1' }], { at: .02, dur: .42, ease: 'cubic-bezier(.3,.8,.3,1)' });
      return .44;
    } },
    { type: 'custom', at: .3, run: c => {
      const g = c.S.parts.ar.g;
      c.animate(g, [{ opacity: 1, translate: '0px 0px' }, { opacity: 1, translate: '0px 0px' }], { at: 0, dur: 1.02 });
      c.animate(g, [{ opacity: 1, translate: '0px 0px' }, { opacity: 0, translate: '0px -46px' }], { at: 1.02, dur: .26, ease: 'cubic-bezier(.6,0,.4,1)' });
      return 1.3;
    } },
    { type: 'trace', target: 'ar', at: .32, dur: .5 },
    { type: 'fill', target: 'ar', at: .66, dur: .28 },
    { type: 'rise', target: 'name', order: 'x', at: 1.08, dur: .42, stagger: .042, dy: 44 },
    { type: 'particles', from: 'box', shape: heart, count: 22, color: ['#E57C21', '#FFFFFF', '#E7C493', '#D42743'], at: 1.28, dur: .45, angle: -90, spread: 80, speed: 300, gravity: -110, size: 19, life: 1.05 },
    { type: 'sweep', at: 1.62, dur: .5 },
    { type: 'custom', at: 0, run: c => {
      const bar = D.createElement('div');
      bar.className = 'intro-bar';
      bar.innerHTML = '<i></i>';
      D.body.appendChild(bar); c.temp(bar);
      c.animate(bar.firstChild, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { at: 0, dur: 1.9, ease: 'linear' });
      c.animate(bar, [{ opacity: 1 }, { opacity: 0 }], { at: 1.9, dur: .2 });
      return 2.15;
    } }
  ],
  onDone: () => startHero()
});

/* 2. hero feed: his three friend reels, each with its caption box set in live type. Auto-advances like a reel feed. */
const FR = C.friends, withMedia = FR.filter(f => f.media);
const feed = $('#feed'), ticks = $('#ticks');
const cap = (ar, cls = '') => `<span class="cap ${cls}" dir="rtl" lang="ar"><span class="cap-t">${esc(ar)} :</span></span>`;
feed.innerHTML = withMedia.map((f, i) => `<div class="slide ${i === 0 ? 'is-cur' : i === 1 ? 'is-next' : i === withMedia.length - 1 ? 'is-prev' : ''}" data-id="${f.id}" role="group" aria-roledescription="slide" aria-label="${esc(f.en)}" tabindex="-1" style="background-image:url(media/loop-${f.media}.webp)">
<video muted playsinline preload="${i ? 'none' : 'auto'}" poster="media/loop-${f.media}.webp" aria-hidden="true"><source src="media/loop-${f.media}.mp4" type="video/mp4"></video>
${cap(f.ar)}<span class="chip">${esc(f.stat)}</span></div>`).join('');
const gloss = D.createElement('p'); gloss.className = 'gloss'; gloss.setAttribute('aria-live', 'polite');
feed.after(gloss);
ticks.innerHTML = withMedia.map((f, i) => `<button type="button" aria-label="Show reel ${i + 1}"><i></i></button>`).join('');
ticks.removeAttribute('aria-hidden');
const slides = $$('.slide', feed), tickB = [...ticks.children];
let cur = -1, timer = null, tickAnim = null, heroOn = true, started = false;
const SPAN = 4600;
function show(i, instant) {
  const n = slides.length; i = (i + n) % n;
  const prev = cur; cur = i;
  slides.forEach((s, k) => {
    const rel = (k - i + n) % n;
    if (instant) s.classList.add('no-anim');
    s.classList.toggle('is-cur', rel === 0); s.classList.toggle('is-next', rel === 1); s.classList.toggle('is-prev', rel === n - 1);
    s.setAttribute('aria-hidden', rel === 0 ? 'false' : 'true');
    const v = $('video', s);
    if (rel === 0) { v.preload = 'auto'; v.currentTime = 0; heroOn && v.play().catch(() => { }); }
    else setTimeout(() => v.pause(), 600);
  });
  if (instant) requestAnimationFrame(() => slides.forEach(s => s.classList.remove('no-anim')));
  const nx = $('video', slides[(i + 1) % n]); nx.preload = 'auto';
  const t = $('.cap-t', slides[i]), box = $('.cap', slides[i]);
  if (!RM()) {
    box.animate([{ scale: '.82', opacity: 0 }, { scale: '1.04', opacity: 1, offset: .6 }, { scale: '1', opacity: 1 }], { duration: 480, delay: 260, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' });
    t.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, delay: 420, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
  }
  gloss.classList.add('swap');
  setTimeout(() => { gloss.textContent = withMedia[i].en; gloss.classList.remove('swap'); }, prev === -1 ? 0 : 280);
  tickB.forEach((b, k) => { b.classList.toggle('done', k < i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
  if (tickAnim) tickAnim.cancel();
  const bar = $('i', tickB[i]);
  tickAnim = bar.animate([{ width: '0%' }, { width: '100%' }], { duration: SPAN, easing: 'linear', fill: 'forwards' });
  if (!heroOn || RM()) tickAnim.pause();
  clearTimeout(timer);
  if (!RM()) timer = setTimeout(() => heroOn && show(cur + 1), SPAN);
}
function startHero() {
  if (started) return; started = true;
  show(0, true);
}
tickB.forEach((b, k) => b.addEventListener('click', () => show(k)));
slides.forEach(s => s.addEventListener('click', () => openFriend(FR.find(f => f.id === s.dataset.id), s)));
new IntersectionObserver(es => es.forEach(e => {
  heroOn = e.isIntersecting && !D.hidden;
  const v = cur >= 0 && $('video', slides[cur]);
  if (!v) return;
  if (heroOn) { v.play().catch(() => { }); tickAnim && tickAnim.play(); clearTimeout(timer); if (!RM()) timer = setTimeout(() => show(cur + 1), SPAN * (1 - (tickAnim ? (tickAnim.currentTime || 0) / SPAN : 0))); }
  else { v.pause(); tickAnim && tickAnim.pause(); clearTimeout(timer); }
}), { threshold: .35 }).observe(feed);
let sx = null;
feed.addEventListener('touchstart', e => { sx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
feed.addEventListener('touchend', e => {
  if (!sx) return;
  const dx = e.changedTouches[0].clientX - sx[0], dy = e.changedTouches[0].clientY - sx[1]; sx = null;
  if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) show(cur + (dy < 0 ? 1 : -1));
  else if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
}, { passive: true });

/* 3. the cast: every friend type as a card. Tapping one flies the reel open into the send-to-a-friend sheet. */
const rail = $('#castRail');
rail.innerHTML = FR.map((f, i) => `<button class="card" type="button" role="listitem" data-id="${f.id}" style="--d:${(i * .08).toFixed(2)}s" aria-label="${esc(f.en)}. Open and send to a friend">
<span class="card-m${f.media ? '' : ' grid'}">${f.media ? `<img src="media/reel-${f.media}.webp" alt="" width="480" height="640" loading="lazy">` : ''}${cap(f.ar, f.media ? '' : 'cap-lg')}<span class="chip">${esc(f.stat)}</span></span>
<span class="card-b"><span class="card-h">${esc(f.en)}</span><span class="card-p"><span>${esc(f.where)}</span><span>Send it →</span></span></span></button>`).join('');
$$('.card', rail).forEach(b => b.addEventListener('click', () => openFriend(FR.find(f => f.id === b.dataset.id), $('.card-m', b))));
UI.rail(rail, $('#castDots'));

/* 4. brand work + trips */
$('#brandCap').textContent = C.brand.ar;
$('#brandStat').textContent = C.brand.stat;
$('#brandGloss').textContent = C.brand.en + '. Reel on his grid with ' + C.brand.stat + '.';
$('#brandWatch').href = C.brand.url;
const flags = {
  DOH: 'linear-gradient(90deg,#fff 0 30%,#8A1538 30%)',
  ITA: 'linear-gradient(90deg,#009246 0 33.3%,#fff 33.3% 66.6%,#CE2B37 66.6%)',
  SMR: 'linear-gradient(180deg,#fff 0 50%,#5EB6E4 50%)'
};
$('#passes').innerHTML = C.trips.map((t, i) => `<div class="pass" role="listitem" style="--d:${(i * .12).toFixed(2)}s"><small>STORY HIGHLIGHT</small><b>${esc(t.code)}</b>
<i class="flag" style="background:${flags[t.code]}" aria-hidden="true"></i><span>${esc(t.name)}</span><em>${esc(t.note)}</em>${/GP/.test(t.name) ? '<i class="stamp" aria-hidden="true">GP</i>' : ''}</div>`).join('');
UI.rail($('#photoRail'), $('#photoDots'));

/* 5. reveals: cards, passes and caption boxes play in when they reach the screen */
const io = 'IntersectionObserver' in window && !RM() ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .2, rootMargin: '0px 0px -6% 0px' }) : null;
$$('.card, .pass, .cap[data-cap]').forEach(el => io ? io.observe(el) : el.classList.add('in'));
UI.reveal();
const storeVid = $('#storeVid');
new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && !RM()) { storeVid.preload = 'auto'; storeVid.play().catch(() => { }); } else storeVid.pause();
}), { threshold: .3 }).observe(storeVid);
D.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = a.getAttribute('href') === '#top' ? D.body : $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
});
const nav = $('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });

/* 6. the friend sheet: the reel flies open from its card, his sound is one tap away, and you send it with their name on it */
const sheet = $('#sheet'), card = $('#sheetCard'), media = $('#sheetMedia'), tagIn = $('#tagName'), tagLine = $('#tagLine'), tagBox = tagLine.parentNode;
let open = null, lastFocus = null;
const reelUrl = f => f.url || IG;
const shareText = f => {
  const n = tagIn.value.trim();
  return (n ? n + ', this is you 😂' : 'This is so you 😂') + '\n' + f.ar + '\n' + reelUrl(f);
};
function setTag(instant) {
  const n = tagIn.value.trim(), txt = n ? n + ', this is you' : 'This is so you';
  if (tagLine.textContent === txt) return;
  const w0 = tagBox.getBoundingClientRect().width;
  tagLine.textContent = txt;
  if (open) $('#waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(open));
  if (instant || RM()) return;
  const w1 = tagBox.getBoundingClientRect().width;
  tagBox.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  tagBox.classList.remove('bump'); void tagBox.offsetWidth; tagBox.classList.add('bump');
}
function openFriend(f, from) {
  if (!f) return;
  open = f; lastFocus = D.activeElement;
  $('#sheetH').textContent = f.en;
  $('#sheetMeta').innerHTML = esc(f.stat) + ' · ' + (f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">Watch on Instagram</a>` : `<a href="${IG}" target="_blank" rel="noopener">Find it on his profile</a>`);
  media.className = 'sheet-media' + (f.media ? '' : ' grid');
  media.style.backgroundImage = f.media ? `url(media/reel-${f.media}.webp)` : '';
  media.innerHTML = (f.media ? `<video playsinline loop muted preload="auto" poster="media/reel-${f.media}.webp"><source src="media/reel-${f.media}.mp4" type="video/mp4"></video><button class="snd" type="button" aria-pressed="false">Sound on</button>` : '') + cap(f.ar);
  tagIn.value = ''; tagLine.textContent = ''; setTag(true);
  $('#waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(f));
  const v = $('video', media), snd = $('.snd', media);
  if (snd) snd.addEventListener('click', () => { v.muted = !v.muted; snd.textContent = v.muted ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', String(!v.muted)); if (!v.muted) v.play().catch(() => { }); });
  sheet.hidden = false; H.classList.add('pr-modal');
  const fly = from && !RM() && from.getBoundingClientRect().width > 0;
  if (fly) {
    card.style.transition = 'none'; card.style.transform = 'none'; card.style.opacity = '1';
    sheet.classList.add('open');
    const a = from.getBoundingClientRect(), b = media.getBoundingClientRect();
    card.style.transform = 'translateY(28px)'; card.style.opacity = '0';
    void card.offsetWidth;
    card.style.transition = 'transform .45s cubic-bezier(.2,.75,.2,1), opacity .3s';
    card.style.transform = ''; card.style.opacity = '';
    const ghost = D.createElement('div');
    ghost.className = 'ghost';
    ghost.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;background-image:${f.media ? `url(media/reel-${f.media}.webp)` : 'linear-gradient(160deg,#E7C493,#5C4132)'}`;
    D.body.appendChild(ghost);
    media.style.visibility = 'hidden';
    const sx = a.width / b.width, sy = a.height / b.height;
    ghost.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${sx},${sy})`, borderRadius: '18px' }, { transform: 'none', borderRadius: '16px' }],
      { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(() => { media.style.visibility = ''; ghost.remove(); v && v.play().catch(() => { }); });
    setTimeout(() => card.style.transition = '', 500);
  } else {
    void sheet.offsetWidth; sheet.classList.add('open'); v && v.play().catch(() => { });
  }
  const c = $('.cap', media), t = $('.cap-t', media);
  if (!RM()) {
    c.animate([{ scale: '.8', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 420, delay: 380, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' });
    t.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], { duration: 650, delay: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
  }
  setTimeout(() => $('.x', card).focus({ preventScroll: true }), 80);
  D.addEventListener('keydown', trap);
}
function closeFriend() {
  if (!open) return;
  open = null;
  const v = $('video', media); if (v) v.pause();
  sheet.classList.remove('open'); H.classList.remove('pr-modal');
  D.removeEventListener('keydown', trap);
  setTimeout(() => { if (!sheet.classList.contains('open')) { sheet.hidden = true; media.innerHTML = ''; } }, RM() ? 0 : 420);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
function trap(e) {
  if (e.key === 'Escape') { e.preventDefault(); closeFriend(); return; }
  if (e.key !== 'Tab') return;
  const f = $$('a[href],button,input', card).filter(x => x.offsetParent !== null);
  const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
}
sheet.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeFriend(); });
tagIn.addEventListener('input', () => setTag());
$('#shareBtn').addEventListener('click', () => {
  if (!open) return;
  const text = shareText(open);
  if (navigator.share) navigator.share({ text }).catch(() => { });
  else UI.toast(Order.copy(text) ? 'Copied. Paste it in your chat with them.' : 'Long-press to copy it');
});
$('#copyBtn').addEventListener('click', () => { if (open) UI.toast(Order.copy(shareText(open)) ? 'Copied with the reel link' : 'Could not copy here'); });

/* 7. business inquiry: five steps, then one message copied and handed to his Instagram DMs */
const S = [
  { q: 'Which brand is this for?', fields: [['brand', 'Brand or business', 'text', 1, 'Name'], ['handle', 'Instagram or website (optional)', 'text', 0, '@yourbrand']] },
  { q: 'What kind of reel?', chips: ['type', 1, 1, ['A skit with our product', 'A skit at our store or venue', 'An event or launch', 'Story mentions', 'Something else']], fields: [['idea', 'Anything he should know (optional)', 'textarea', 0, 'The product, the idea, the vibe']] },
  { q: 'When should it go up?', chips: ['when', 0, 1, ['As soon as possible', 'This month', 'Next month', 'Flexible']], fields: [['date', 'A specific date (optional)', 'date', 0, '']] },
  { q: 'Is there a budget? (optional)', chips: ['budget', 0, 0, ['Prefer to discuss', 'We have a set budget']], fields: [['amount', 'Roughly how much (optional)', 'text', 0, 'e.g. $800', 'budget', 'We have a set budget']] },
  { q: 'How does Steve reach you?', fields: [['name', 'Your name', 'text', 1, ''], ['contact', 'Phone, WhatsApp or email', 'text', 1, '']] }
];
const V = {}, flowBody = $('#flowBody'), flowQ = $('#flowQ'), flowErr = $('#flowErr'), back = $('#flowBack'), next = $('#flowNext');
let step = 0;
const message = () => {
  const L = ['Hi Steve! Business inquiry from your website.', '', 'Brand: ' + V.brand + (V.handle ? ' (' + V.handle + ')' : ''), 'Reel: ' + (V.type || []).join(', ')];
  if (V.idea) L.push('Idea: ' + V.idea);
  L.push('When: ' + (V.when || 'Flexible') + (V.date ? ', ' + V.date : ''));
  if (V.budget) L.push('Budget: ' + (V.budget === 'We have a set budget' && V.amount ? V.amount : V.budget));
  L.push('From: ' + V.name + ', ' + V.contact);
  return L.join('\n');
};
function render() {
  flowErr.textContent = '';
  const last = step === S.length;
  $('#flowStep').textContent = last ? 'Ready to send' : (step + 1) + ' of ' + S.length;
  $('#flowBar').style.width = ((Math.min(step, S.length) + 1) / (S.length + 1) * 100) + '%';
  flowQ.textContent = last ? 'Here’s your message' : S[step].q;
  if (!RM()) flowQ.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' });
  back.style.visibility = step ? 'visible' : 'hidden';
  if (last) {
    flowBody.innerHTML = `<div class="msg">${esc(message())}</div><a class="btn btn-ink" id="sendDm" href="https://ig.me/m/${C.ig}" target="_blank" rel="noopener">Copy it and DM @${C.ig}</a><button type="button" class="btn btn-line" id="copyMsg">Just copy the message</button><p class="fine">Instagram doesn’t let a website fill in a DM, so the message is copied first. Paste it when the chat opens.</p>`;
    $('#sendDm').addEventListener('click', e => { e.preventDefault(); Order.copy(message()); UI.toast('Copied. Paste it in the DM.'); Order.open('https://ig.me/m/' + C.ig, true); });
    $('#copyMsg').addEventListener('click', () => UI.toast(Order.copy(message()) ? 'Message copied' : 'Could not copy here'));
    next.textContent = 'Start over';
  } else {
    const s = S[step];
    let h = '';
    if (s.chips) {
      const [name, multi, , opts] = s.chips;
      h += `<div class="chips" role="group" aria-label="${esc(s.q)}">${opts.map(o => `<button type="button" data-chip="${esc(name)}" data-v="${esc(o)}" aria-pressed="${multi ? (V[name] || []).includes(o) : V[name] === o}">${esc(o)}</button>`).join('')}</div>`;
    }
    (s.fields || []).forEach(([name, label, type, , ph, ifName, ifVal]) => {
      if (ifName && V[ifName] !== ifVal) return;
      const val = esc(V[name] || '');
      h += `<label class="fld">${esc(label)}${type === 'textarea' ? `<textarea name="${name}" placeholder="${esc(ph)}">${val}</textarea>` : `<input name="${name}" type="${type}" value="${val}" placeholder="${esc(ph)}"${name === 'contact' ? ' autocomplete="email"' : name === 'name' ? ' autocomplete="name"' : ''}>`}</label>`;
    });
    flowBody.innerHTML = h;
    next.textContent = step === S.length - 1 ? 'See the message' : 'Next';
  }
  flowBody.classList.remove('enter'); void flowBody.offsetWidth; flowBody.classList.add('enter');
}
flowBody.addEventListener('click', e => {
  const b = e.target.closest('[data-chip]'); if (!b) return;
  const s = S[step], [name, multi] = s.chips, v = b.dataset.v;
  if (multi) { const a = V[name] || (V[name] = []); const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); b.setAttribute('aria-pressed', String(i < 0)); }
  else { V[name] = V[name] === v ? '' : v; $$('[data-chip]', flowBody).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === V[name]))); if (s.fields.some(f => f[5] === name)) { keep(); render(); } }
});
flowBody.addEventListener('input', e => { if (e.target.name) V[e.target.name] = e.target.value.trim(); });
function keep() { $$('input,textarea', flowBody).forEach(i => V[i.name] = i.value.trim()); }
function check() {
  const s = S[step];
  if (s.chips && s.chips[2] && !(s.chips[1] ? (V[s.chips[0]] || []).length : V[s.chips[0]])) return 'Pick one to keep going';
  for (const [name, label, , req] of s.fields || []) if (req && !V[name]) return label + ' is needed';
  return '';
}
next.addEventListener('click', () => {
  if (step === S.length) { step = 0; render(); return; }
  keep();
  const err = check();
  if (err) { flowErr.textContent = err; const bad = $$('input,textarea', flowBody).find(i => !i.value.trim()); bad && bad.focus(); return; }
  step++; render();
});
back.addEventListener('click', () => { keep(); step = Math.max(0, step - 1); render(); });
render();

/* 8. page machinery, then the opening (its onDone starts the hero feed) */
UI.bar($('.bar'), '#closer, footer');
runIntro();
setTimeout(() => { if (!started && !H.classList.contains('pr-intro')) startHero(); }, 300);
