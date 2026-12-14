/* Opera Pastry & Cafe. The engine (window.Prime) gives machinery; the choreography, copy and the box are this site's own. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const TEAL = '#279EAD', PINK = '#CA1E64';

/* 1. the opening: the teal script writes itself, the caps pop in magenta, powdered sugar dusts down, a light sweeps it,
   then the cut-cake curtain splits like a stage and the logo flies into the hero badge (about 2.4 s) */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeWidth: 3.2 },
  exit: 'split',
  handoff: { at: 1.95, dur: .6 },
  beats: [
    { type: 'trace', target: 'O', at: 0, dur: .5, ease: 'cubic-bezier(.5,0,.4,1)' },
    { type: 'trace', target: 'pera', at: .32, dur: .72, ease: 'cubic-bezier(.45,0,.4,1)' },
    { type: 'custom', at: .2, run: (ctx, b) => {          // the ink follows the pen: the fill wipes in left to right behind the trace
      const vb = ctx.vb, svg = ctx.svg, NS = 'http://www.w3.org/2000/svg';
      let defs = svg.querySelector('defs'); if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.prepend(defs); }
      const cp = document.createElementNS(NS, 'clipPath'); cp.id = 'opwrite';
      const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', vb[0]); r.setAttribute('y', vb[1] - 20); r.setAttribute('height', vb[3] + 40); r.setAttribute('width', vb[2] + 10);
      cp.appendChild(r); defs.appendChild(cp); ctx.temp(cp);
      ['O', 'pera'].forEach(id => { const p = ctx.S.parts[id]; if (p && p.lit) p.lit.setAttribute('clip-path', 'url(#opwrite)'); });
      ctx.animate(r, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { at: b.at, dur: .95, ease: 'cubic-bezier(.4,0,.3,1)' });
      r.style.transformOrigin = vb[0] + 'px 0px'; r.style.transformBox = 'view-box';
      ['O', 'pera'].forEach(id => { const p = ctx.S.parts[id]; if (p && p.lit) ctx.animate(p.lit, [{ opacity: 0 }, { opacity: 1 }], { at: b.at, dur: .2 }); });
      return b.at + .95;
    } },
    { type: 'pop', target: 'pastry', at: .95, dur: .42, stagger: .055, from: .2, over: 1.16 },
    { type: 'pop', target: 'cafe', at: 1.28, dur: .4, stagger: .05, from: .2, over: 1.14 },
    { type: 'particles', from: 'script', shape: 'crumb', count: 22, color: ['#C28F5F', '#453225', '#EECEA8'], at: 1.0, dur: .5, angle: 90, spread: 160, speed: 90, gravity: 220, size: 7, life: .9 },
    { type: 'particles', from: 'pastry', shape: 'star', count: 9, color: [TEAL, PINK], at: 1.35, dur: .25, spread: 360, speed: 170, size: 9, life: .6 },
    { type: 'sweep', at: 1.5, dur: .55 }
  ],
  onDone: () => { document.documentElement.classList.add('opened'); }
});

/* 2. hero reel: four cuts from their reels, progress ticks and a caption that follows the cut */
const reel = $('#reel'), ticks = $$('.film-ticks li'), cap = $('#filmcap');
const CUTS = ['Chocolate dome at the marble tables', 'Napoleon, dusted', 'At the counter', 'Our window on Middlebelt'];
if (reel) {
  const SEG = 2.4; let last = -1;
  const tick = () => {
    const t = reel.currentTime || 0, i = Math.min(3, Math.floor(t / SEG));
    ticks.forEach((li, k) => li.style.setProperty('--p', (k < i ? 100 : k > i ? 0 : ((t - i * SEG) / SEG) * 100) + '%'));
    if (i !== last) { last = i; cap.classList.add('swap'); setTimeout(() => { cap.textContent = CUTS[i]; cap.classList.remove('swap'); }, 220); }
  };
  reel.addEventListener('timeupdate', tick);
  if (RM()) { reel.removeAttribute('autoplay'); reel.pause(); reel.controls = true; }
  else new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? reel.play().catch(() => {}) : reel.pause())).observe(reel);
}

/* 3. the pastry box: every pastry is drawn (SVG), never a cut-out photo */
const ART = {
  croissant: `<path d="M14 52C10 40 22 30 34 34L50 24L66 34C78 30 90 40 86 52C80 46 72 46 66 50L50 56L34 50C28 46 20 46 14 52Z" fill="#D9973F"/><path d="M34 34L50 24L66 34L60 50L50 56L40 50Z" fill="#E8AE55"/><path d="M40 30L44 52M50 25V56M60 30L56 52M27 36L32 50M73 36L68 50" stroke="#A8651F" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M36 33L50 26L64 33" stroke="#F6CF84" stroke-width="2" fill="none" opacity=".8"/>`,
  cannoli: `<rect x="16" y="32" width="68" height="22" rx="11" fill="#C98B47"/><path d="M24 34H76M22 44H78M24 52H76" stroke="#E3AE6A" stroke-width="2.2" opacity=".8"/><ellipse cx="16" cy="43" rx="7" ry="11" fill="#FFF8EC"/><ellipse cx="84" cy="43" rx="7" ry="11" fill="#FFF8EC"/><circle cx="12" cy="40" r="1.8" fill="#3B2015"/><circle cx="15" cy="47" r="1.6" fill="#3B2015"/><circle cx="87" cy="39" r="1.8" fill="#3B2015"/><circle cx="84" cy="47" r="1.6" fill="#3B2015"/><path d="M30 30Q50 26 70 30" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>`,
  tart: `<path d="M16 42H84L78 58H22Z" fill="#D9A15A"/><path d="M16 42H84" stroke="#B9783A" stroke-width="3" stroke-linecap="round"/><path d="M19 47H81M21 52H79" stroke="#C48745" stroke-width="1.5" opacity=".6"/><ellipse cx="50" cy="41" rx="33" ry="5" fill="#FFF3DA"/><path d="M28 40C28 32 38 30 40 38Z" fill="#D7263D"/><path d="M44 39C44 29 56 29 56 39Z" fill="#E0303F"/><path d="M60 40C62 32 72 32 72 40Z" fill="#D7263D"/><circle cx="36" cy="40" r="3.5" fill="#3E3F8F"/><circle cx="66" cy="38" r="3.2" fill="#3E3F8F"/><path d="M48 30L50 26L53 30" stroke="#3E8E3E" stroke-width="2" fill="none"/>`,
  cookie: `<ellipse cx="50" cy="48" rx="34" ry="12" fill="#B87835"/><ellipse cx="50" cy="45" rx="34" ry="12" fill="#D69A52"/><g fill="#3B2015"><ellipse cx="38" cy="42" rx="3" ry="2"/><ellipse cx="54" cy="40" rx="3.4" ry="2.2"/><ellipse cx="64" cy="47" rx="3" ry="2"/><ellipse cx="46" cy="49" rx="3.2" ry="2"/><ellipse cx="28" cy="46" rx="2.4" ry="1.6"/><ellipse cx="72" cy="42" rx="2.4" ry="1.6"/></g>`,
  puff: `<path d="M20 52C16 36 30 24 50 24C70 24 84 36 80 52Z" fill="#D49449"/><path d="M24 40C34 36 66 36 76 40" stroke="#FFF7EA" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M28 33C36 28 46 27 54 28" stroke="#E7B06A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M20 52H80" stroke="#B37431" stroke-width="3" stroke-linecap="round"/><g fill="#fff" opacity=".95"><circle cx="40" cy="28" r="1.6"/><circle cx="50" cy="26" r="1.4"/><circle cx="60" cy="29" r="1.6"/><circle cx="46" cy="31" r="1.2"/><circle cx="56" cy="27" r="1.2"/></g>`,
  macaron: `<g><path d="M24 54Q24 46 38 46Q52 46 52 54Z" fill="#E8A3BF"/><rect x="25" y="40" width="26" height="6" rx="3" fill="#FFF3E3"/><path d="M24 40Q24 30 38 30Q52 30 52 40Z" fill="#F0B4CB"/><path d="M25 41H51" stroke="#D987A8" stroke-width="2" stroke-dasharray="2 2"/></g><g><path d="M50 56Q50 48 64 48Q78 48 78 56Z" fill="#7FC8D1"/><rect x="51" y="42" width="26" height="6" rx="3" fill="#FBEAD0"/><path d="M50 42Q50 32 64 32Q78 32 78 42Z" fill="#9AD6DD"/><path d="M51 43H77" stroke="#5DAEB9" stroke-width="2" stroke-dasharray="2 2"/></g>`,
  dome: `<path d="M22 56C22 34 34 24 50 24C66 24 78 34 78 56Z" fill="#3A1C12"/><path d="M30 46C30 34 38 28 46 28" stroke="#7A4A35" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".8"/><path d="M20 56H80" stroke="#2A140C" stroke-width="4" stroke-linecap="round"/><g fill="#4A2618"><circle cx="30" cy="51" r="1.4"/><circle cx="40" cy="44" r="1.2"/><circle cx="62" cy="40" r="1.3"/><circle cx="70" cy="50" r="1.4"/></g><path d="M38 24C38 16 48 12 52 18C56 12 64 16 62 24Z" fill="#FFFDF8"/><path d="M50 22L58 6L62 20Z" fill="#2A140C"/>`,
  napoleon: `<rect x="14" y="26" width="72" height="30" rx="2" fill="#E3B46F"/><rect x="14" y="31" width="72" height="5" fill="#FFF1D4"/><rect x="14" y="41" width="72" height="5" fill="#FFF1D4"/><path d="M14 36H86M14 46H86" stroke="#C88E46" stroke-width="1.5"/><path d="M14 26H86" stroke="#fff" stroke-width="5"/><g fill="#fff"><circle cx="24" cy="24" r="1.5"/><circle cx="40" cy="23" r="1.3"/><circle cx="56" cy="24" r="1.5"/><circle cx="72" cy="23" r="1.3"/></g><path d="M14 56H86" stroke="#B87A35" stroke-width="2"/>`,
  cakebar: `<rect x="14" y="28" width="72" height="28" rx="2" fill="#2E140C"/><rect x="14" y="34" width="72" height="7" fill="#5A2E1C"/><rect x="14" y="41" width="72" height="5" fill="#8B5236"/><rect x="14" y="46" width="72" height="10" fill="#4A2416"/><path d="M14 28H86" stroke="#1E0B06" stroke-width="4"/><path d="M20 27Q24 31 28 27Q32 31 36 27" stroke="#6B3A26" stroke-width="2" fill="none"/><g fill="#C8A27A"><rect x="44" y="21" width="8" height="5" rx="1" transform="rotate(-12 48 23)"/><rect x="62" y="22" width="7" height="4" rx="1" transform="rotate(10 65 24)"/></g>`,
  fruit: `<ellipse cx="50" cy="57" rx="26" ry="4" fill="#E9E2DA"/><circle cx="50" cy="40" r="18" fill="#E58A1F"/><path d="M36 34C38 28 44 25 50 25" stroke="#F8C06A" stroke-width="4" stroke-linecap="round" fill="none"/><g fill="#C96F12" opacity=".5"><circle cx="58" cy="44" r="1.1"/><circle cx="44" cy="48" r="1.1"/><circle cx="62" cy="36" r="1"/><circle cx="52" cy="52" r="1"/></g><path d="M50 23V17" stroke="#5A3A1C" stroke-width="2.5" stroke-linecap="round"/><path d="M50 19C55 11 64 12 66 15C60 18 55 19 50 19Z" fill="#3F8F3A"/>`
};
const NS = 'http://www.w3.org/2000/svg';
const boxsvg = $('#boxsvg'), picker = $('#picker'), MAX = 6;
const byId = Object.fromEntries(C.case.map(x => [x.id, x]));
let box = [];                 // ids in slot order
/* back row sits higher and a touch smaller, front row lower and bigger: a box seen from the counter */
const SLOTS = [[40, 118, 1.04], [146, 118, 1.04], [252, 118, 1.04], [22, 168, 1.18], [140, 168, 1.18], [258, 168, 1.18]].map(([x, y, s]) => ({ x, y, s }));

boxsvg.insertAdjacentHTML('beforeend', `
  <defs>
    <linearGradient id="bxIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1ECE6"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
    <linearGradient id="bxLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F2EEEA"/></linearGradient>
    <filter id="bxSh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#22282B" flood-opacity=".22"/></filter>
  </defs>
  <ellipse cx="200" cy="282" rx="170" ry="9" fill="#22282B" opacity=".12"/>
  <g id="lidBack">
    <path d="M44 120L64 30H336L356 120Z" fill="url(#bxLid)" stroke="#E2DCD5" stroke-width="1.5"/>
    <g transform="translate(200 74)">
      <ellipse rx="84" ry="30" fill="#fff" stroke="${TEAL}" stroke-width="3"/>
      <text y="-1" text-anchor="middle" font-family="Damion,cursive" font-size="34" fill="${TEAL}">Opera</text>
      <text y="19" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="13" letter-spacing="1" fill="${PINK}">PASTRY &amp; CAFE</text>
    </g>
  </g>
  <path d="M44 120H356L344 272H56Z" fill="url(#bxIn)" stroke="#E2DCD5" stroke-width="1.5" filter="url(#bxSh)"/>
  <path d="M58 132H342M62 184H338" stroke="#E7E1DA" stroke-width="1.2"/>
  <g id="slots"></g>
  <path d="M34 238H366L352 278H48Z" fill="#fff" stroke="#E2DCD5" stroke-width="1.5"/>
  <path d="M34 238H366" stroke="${PINK}" stroke-width="3"/>
  <g id="lidFront" opacity="0">
    <path d="M34 238L56 128H344L366 238Z" fill="url(#bxLid)" stroke="#E2DCD5" stroke-width="1.5"/>
    <g transform="translate(186 172)">
      <ellipse rx="92" ry="32" fill="#fff" stroke="${TEAL}" stroke-width="3"/>
      <text y="0" text-anchor="middle" font-family="Damion,cursive" font-size="38" fill="${TEAL}">Opera</text>
      <text y="22" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="14" letter-spacing="1" fill="${PINK}">PASTRY &amp; CAFE</text>
    </g>
    <path id="ribbonV" d="M318 129V238" stroke="${PINK}" stroke-width="9" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    <path id="ribbonH" d="M40 220H360" stroke="${PINK}" stroke-width="9" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity=".92"/>
    <g id="bow" transform="translate(318 220) scale(0)"><path d="M0 0C-26 -22 -34 6 0 0C26 -22 34 6 0 0Z" fill="${PINK}"/><path d="M0 0L-12 26M0 0L12 26" stroke="${PINK}" stroke-width="6" stroke-linecap="round"/><circle r="6" fill="#A3164F"/></g>
  </g>
  <text id="boxhint" x="200" y="196" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="700" font-size="14" fill="#9AA1A4">Tap a pastry to drop it in</text>
`);
const slotsG = $('#slots'), lidFront = $('#lidFront'), lidBack = $('#lidBack'), hint = $('#boxhint');

picker.innerHTML = C.case.map(x => `<li><button class="pick" type="button" data-id="${esc(x.id)}" aria-label="Add ${esc(x.name)}"><svg viewBox="8 8 84 56" aria-hidden="true">${ART[x.id]}</svg><span>${esc(x.short || x.name)}</span></button></li>`).join('');

let closed = false;
function drawBox(newIdx = -1) {
  slotsG.innerHTML = box.map((id, i) => {
    const s = SLOTS[i], sc = s.s;
    return `<g class="slot-item" data-i="${i}" tabindex="0" role="button" aria-label="Take the ${esc(byId[id].name)} out" transform="translate(${s.x} ${s.y}) scale(${sc})">
      <g class="drop${i === newIdx ? ' new' : ''}"><ellipse cx="50" cy="60" rx="38" ry="6" fill="#22282B" opacity=".12"/><rect class="hit" x="8" y="10" width="84" height="56" rx="10" fill="transparent" stroke="none"/>${ART[id]}</g></g>`;
  }).join('');
  hint.style.display = box.length ? 'none' : '';
  const n = $('#boxn'); n.textContent = box.length;
  $('#closebox').disabled = !box.length || closed; $('#emptybox').disabled = !box.length;
  if (newIdx >= 0 && !RM()) {
    const g = slotsG.querySelector('.drop.new');
    g.animate([{ transform: 'translate(0,-150px) rotate(-8deg)', opacity: 0 }, { transform: 'translate(0,6px) rotate(2deg)', opacity: 1, offset: .7 }, { transform: 'translate(0,-3px)', offset: .85 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.6,.3,1)' });
  }
  slotsG.querySelectorAll('.slot-item').forEach(el => {
    const out = () => { if (closed) return; const i = +el.dataset.i; const gone = box.splice(i, 1)[0];
      const anim = RM() ? null : el.firstElementChild.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(0,-60px) scale(.6)', opacity: 0 }], { duration: 260, easing: 'ease-in' });
      const done = () => { drawBox(); UI.toast(byId[gone].name + ' taken out'); };
      anim ? anim.onfinish = done : done(); };
    el.addEventListener('click', out); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); out(); } });
  });
}
function add(id, quiet) {
  if (closed) reopen();
  if (box.length >= MAX) { UI.toast('Your box is full. Close it or take one out.'); return; }
  box.push(id); drawBox(box.length - 1);
  if (!quiet) UI.toast(byId[id].name + ' in your box');
}
picker.addEventListener('click', e => { const b = e.target.closest('.pick'); if (!b) return; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); add(b.dataset.id); });

function summary() {
  const counts = {}; box.forEach(id => counts[id] = (counts[id] || 0) + 1);
  return Object.entries(counts).map(([id, n]) => n + ' ' + byId[id].name.toLowerCase() + (n > 1 && !/s$/.test(byId[id].name) ? 's' : ''));
}
const smsLink = body => 'sms:' + C.phone + '?&body=' + encodeURIComponent(body);
function closeBox() {
  if (!box.length) return; closed = true;
  const list = summary();
  $('#boxlist').textContent = 'In your box: ' + list.join(', ') + '.';
  $('#boxsms').href = smsLink(`Hi Opera! I'd like to pick up a box from your website: ${list.join(', ')}. Is that all in the case today?`);
  $('#boxdone').hidden = false; $('#closebox').disabled = true;
  lidFront.setAttribute('opacity', '1');
  if (RM()) { $('#ribbonV').style.strokeDashoffset = 0; $('#ribbonH').style.strokeDashoffset = 0; $('#bow').setAttribute('transform', 'translate(318 220) scale(1)'); lidBack.style.opacity = 0; return; }
  lidBack.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  lidFront.animate([{ transform: 'translateY(-96px) scaleY(-.6)', opacity: 0 }, { transform: 'translateY(-30px) scaleY(.3)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).onfinish = () => {
    $('#ribbonV').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 360, easing: 'ease-out', fill: 'forwards' });
    $('#ribbonH').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, delay: 200, easing: 'ease-out', fill: 'forwards' });
    $('#bow').animate([{ transform: 'translate(318px,220px) scale(0) rotate(-40deg)' }, { transform: 'translate(318px,220px) scale(1.25) rotate(6deg)', offset: .7 }, { transform: 'translate(318px,220px) scale(1)' }], { duration: 520, delay: 560, easing: 'cubic-bezier(.3,.7,.3,1.2)', fill: 'forwards' });
    boxsvg.animate([{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 400, delay: 1000 });
  };
  lidFront.style.transformOrigin = '200px 238px';
}
function reopen() {
  closed = false; $('#boxdone').hidden = true;
  lidFront.getAnimations().forEach(a => a.cancel()); lidBack.getAnimations().forEach(a => a.cancel());
  ['#ribbonV', '#ribbonH', '#bow'].forEach(s => $(s).getAnimations().forEach(a => a.cancel()));
  lidFront.setAttribute('opacity', '0'); lidBack.style.opacity = '';
}
$('#closebox').addEventListener('click', closeBox);
$('#emptybox').addEventListener('click', () => { reopen(); box = []; drawBox(); });
drawBox();

/* the box shows itself once: three pastries drop in when it first comes into view, so nobody has to guess what to do */
let demoed = false;
new IntersectionObserver((es, io) => es.forEach(e => {
  if (!e.isIntersecting || demoed) return; demoed = true; io.disconnect();
  if (box.length) return;
  ['cannoli', 'napoleon', 'macaron'].forEach((id, k) => setTimeout(() => { if (box.length === k) add(id, true); }, RM() ? 0 : 500 + k * 420));
}), { threshold: .45 }).observe(boxsvg);

/* 4. the rail */
UI.rail($('#rail'), $('#raildots'));

/* 5. christmas log text */
$('#logsms').href = smsLink("Hi Opera! I'd like to pre order a Christmas log. Name: , pick up date: ");

/* 6. celebration cake request with photos (photos stay on the phone) */
const form = $('#cakeform'), input = $('#photos'), thumbs = $('#thumbs');
let files = [];
const paintThumbs = () => {
  thumbs.innerHTML = files.map((f, i) => `<li><img src="${f.url}" alt="Inspiration photo ${i + 1}"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">&times;</button></li>`).join('');
  const sh = form.querySelector('[data-via=share]');
  sh.hidden = !(files.length && navigator.canShare && navigator.canShare({ files: files.map(f => f.file) }));
};
input.addEventListener('change', () => {
  [...input.files].forEach(file => { if (file.type.startsWith('image/') && files.length < 8) files.push({ file, url: URL.createObjectURL(file) }); });
  input.value = ''; paintThumbs(); if (files.length) UI.toast(files.length + (files.length > 1 ? ' photos' : ' photo') + ' attached');
});
thumbs.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; const [f] = files.splice(+b.dataset.rm, 1); URL.revokeObjectURL(f.url); paintThumbs(); });
function message() {
  const d = Object.fromEntries(new FormData(form));
  const date = d.date ? new Date(d.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  return [`Hi Opera! Celebration cake request from your website.`, `Name: ${d.name}`, `Date: ${date}`, `People: ${d.servings}`,
    d.flavour && `Flavour: ${d.flavour}`, d.writing && `Writing: ${d.writing}`, d.notes && `Notes: ${d.notes}`,
    files.length ? `I have ${files.length} inspiration photo${files.length > 1 ? 's' : ''} to send you.` : ''].filter(Boolean).join('\n');
}
function valid() {
  const bad = ['date', 'servings', 'name'].filter(n => !form.elements[n].value.trim());
  ['date', 'servings', 'name'].forEach(n => form.elements[n].classList.toggle('bad', bad.includes(n)));
  $('#formerr').textContent = bad.length ? 'Add the date, how many people and your name so we can get back to you.' : '';
  if (bad.length) form.elements[bad[0]].focus();
  return !bad.length;
}
async function send(via) {
  if (!valid()) return;
  const msg = message();
  if (via === 'share') { try { await navigator.share({ text: msg, files: files.map(f => f.file) }); } catch (e) {} return; }
  if (via === 'ig') { try { navigator.clipboard && navigator.clipboard.writeText(msg); } catch (e) {} UI.toast('Message copied. Paste it in the chat and attach your photos.', 3600); window.open('https://ig.me/m/' + C.ig, '_blank', 'noopener'); return; }
  if (files.length) UI.toast('Attach your photos in the text that opens', 3200);
  setTimeout(() => { location.href = smsLink(msg); }, files.length ? 500 : 0);
}
form.addEventListener('submit', e => { e.preventDefault(); send('sms'); });
form.querySelectorAll('button[data-via]').forEach(b => { if (b.type !== 'submit') b.addEventListener('click', () => send(b.dataset.via)); });
const today = new Date(); form.elements.date.min = today.toISOString().slice(0, 10);

/* 7. links + page machinery */
$$('[data-tel]').forEach(a => a.href = 'tel:' + C.phone);
['#addr', '#dir'].forEach(s => $(s).href = C.maps); $$('[data-dir]').forEach(a => { a.href = C.maps; a.target = '_blank'; a.rel = 'noopener'; });
$$('.strata').forEach(s => s.setAttribute('data-reveal', ''));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
UI.reveal('.strata');
