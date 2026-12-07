/* Ego by Mirna: the page is Mirna's swatch ring. Every EGO post is a shade on someone's head, so you pick a strand,
   watch her reel of it, look through the results, then book that shade (or video call her about it first). */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = UI.RM;

/* ---------- data: every shade and result is one of their reels (post code kept for the owner) ---------- */
const SHADES = [
  { id: 'ash', name: '3D Ash Brown', ar: '', line: 'Soft brown with cool ash running through it. The name is on our reel.', svc: 'colour', clip: 'media/s-ash', c: ['#3c2424', '#6c5454', '#b7a993'], src: 'DgkAWmluCjd' },
  { id: 'caramel', name: 'Caramel blonde', ar: 'ألوان شتاء 2026 · كرميل بلوند', line: 'One of our winter 2026 colours: caramel blonde.', svc: 'highlights', clip: 'media/s-caramel', c: ['#5a2f1f', '#a97b5d', '#e1b39e'], src: 'DgioPi2ulgg' },
  { id: 'plum', name: 'Deep wine', ar: '', line: 'One deep colour from root to end, glossy all the way.', svc: 'single', clip: 'media/s-plum', c: ['#240c24', '#4e262e', '#7f5448'], src: 'DgkAgjkuJ_K' },
  { id: 'burgundy', name: 'Burgundy extensions', ar: 'تركيب اكستنشن برغندي', line: 'Burgundy extensions, fitted strand by strand.', svc: 'extensions', clip: 'media/s-burgundy', c: ['#240c24', '#54243c', '#8a3a55'], src: 'DgdA7HruSKA' },
  { id: 'golden', name: 'Golden waves', ar: 'نتيجة وااو رائعه', line: 'A wow result. Her face says it.', svc: 'colour', clip: 'media/s-golden', c: ['#543c24', '#925a41', '#d1a181'], src: 'Dgat7BsOEuS' },
  { id: 'curls', name: 'Lit curls', ar: '', line: 'Highlights through curls, so every ringlet catches light.', svc: 'highlights', clip: 'media/s-curls', c: ['#543c24', '#8b705b', '#e4b49c'], src: 'Dgk11SzO7y5' },
  { id: 'highlight', name: 'Ash highlights', ar: 'هايلايت مطبّق فعليًا في الدورة التدريبيه مع مدام ميرنا', line: 'Highlights done for real in Madame Mirna’s training course.', svc: 'highlights', clip: 'media/s-highlight', c: ['#3c3c3c', '#9c846c', '#dfdee2'], src: 'DSp-eleCELy' },
  { id: 'ashext', name: 'Ash brown extensions', ar: '', line: 'Our EGO extensions in, then waved. That’s our comb in the reel.', svc: 'extensions', clip: 'media/s-ashext', c: ['#2d1a14', '#615152', '#b7a993'], src: 'DgHtEzaIqHC' }
];
const SERVICES = [
  { id: 'colour', name: 'Colour change', ar: 'صبغة', line: 'A new shade, worked out with you first.', pic: 'media/g-golden.jpg', alt: 'Golden waves after a colour at Ego' },
  { id: 'single', name: 'Single-colour dye', ar: 'صبغة لون واحد', line: 'One colour, root to end. It has its own highlight on our Instagram.', pic: 'media/g-plum.jpg', alt: 'Deep wine hair, one colour all over' },
  { id: 'highlights', name: 'Highlights & balayage', ar: 'هايلايت', line: 'Ash, caramel, golden. Placed by hand.', pic: 'media/g-caramel.jpg', alt: 'Caramel blonde balayage on long waves' },
  { id: 'extensions', name: 'Extensions', ar: 'اكستنشن', line: 'Our own EGO extensions, matched to your colour.', pic: 'media/g-tags.jpg', alt: 'Dark and blonde EGO extension samples on their tags' },
  { id: 'keratin', name: 'Nano keratin', ar: 'نانو كيراتين', line: 'Smooth, frizz-free hair. See the highlight on our Instagram.', draw: 'comb' },
  { id: 'waterfall', name: 'Waterfall head spa', ar: 'شلال مائي', line: 'Our water cascade wash. Lie back and switch off.', draw: 'water' },
  { id: 'hairloss', name: 'Thinning hair cover', ar: 'تغطية الصلع', line: 'We cover thinning and bald patches so nobody can tell.', draw: 'strands' }
];
const SVC_LABEL = Object.fromEntries(SERVICES.map(s => [s.id, s.name]));
const RESULTS = [
  { id: 'golden', pics: ['g-golden-before', 'g-golden'], t: 'Golden waves', ar: 'نتيجة وااو رائعه', l: 'Before and after, same chair, same day.', svc: 'colour', tags: ['colour', 'ba'] },
  { id: 'burgundy', pics: ['g-wefts', 'g-burgundy'], t: 'Burgundy extensions', ar: 'تركيب اكستنشن برغندي', l: 'The wefts, then the finished length.', svc: 'extensions', tags: ['extensions', 'ba'] },
  { id: 'ash', pics: ['g-ash'], t: '3D Ash Brown', ar: '', l: 'Soft brown with cool ash through it.', svc: 'colour', tags: ['colour'] },
  { id: 'caramel', pics: ['g-caramel'], t: 'Caramel blonde', ar: 'ألوان شتاء 2026 · كرميل بلوند', l: 'One of our winter 2026 colours.', svc: 'highlights', tags: ['highlights'] },
  { id: 'plum', pics: ['g-plum'], t: 'Deep wine', ar: '', l: 'One colour, root to end.', svc: 'single', tags: ['colour'] },
  { id: 'curls', pics: ['g-curls'], t: 'Lit curls', ar: '', l: 'Highlights through curls.', svc: 'highlights', tags: ['highlights'] },
  { id: 'highlight', pics: ['g-highlight'], t: 'Ash highlights', ar: 'هايلايت مطبّق فعليًا في الدورة التدريبيه مع مدام ميرنا', l: 'Done for real in Madame Mirna’s course.', svc: 'highlights', tags: ['highlights'] },
  { id: 'ashext', pics: ['g-ashext'], t: 'Ash brown extensions', ar: '', l: 'EGO extensions in, then waved.', svc: 'extensions', tags: ['extensions'] },
  { id: 'tags', pics: ['g-tags'], t: 'Our EGO extensions', ar: '', l: 'Every shade comes on its own EGO tag.', svc: 'extensions', tags: ['extensions'] },
  { id: 'studio', pics: ['g-studio'], t: 'The extension wall', ar: 'الاكستنشن في ايجو غير', l: 'Extensions at Ego are something else.', svc: 'extensions', tags: ['extensions'] }
];
const FILTERS = [['all', 'All'], ['ba', 'Before & after'], ['colour', 'Colour'], ['highlights', 'Highlights'], ['extensions', 'Extensions']];

/* ---------- reveal: content is always visible; things that enter later just rise in ---------- */
function rise(els, step = .06) {
  if (RM() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const r = e.target.getBoundingClientRect();
    if (r.top < innerHeight * .9 && r.bottom > 0) { e.target.classList.remove('rv-in'); void e.target.offsetWidth; e.target.classList.add('rv-in'); }
  }), { threshold: .01 });
  els.forEach((el, i) => { el.style.setProperty('--d', ((i % 4) * step).toFixed(2) + 's'); io.observe(el); });
}

/* ---------- the swatch ring ---------- */
const ring = $('#ring'), vid = $('#shadevid'), frame = $('.frame');
const strandSVG = (s, i) => {
  const g = 'sg' + i, wave = `M17 18 C ${10 + (i % 3)} 44, ${24 - (i % 2) * 4} 70, ${15 + (i % 3)} 112`;
  return `<svg viewBox="0 0 34 118" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${s.c[0]}"/><stop offset=".45" stop-color="${s.c[1]}"/><stop offset="1" stop-color="${s.c[2]}"/></linearGradient></defs>
<path d="M11 17 C 9 46, 13 78, 12 104 Q 16 118 17 116 Q 19 118 23 104 C 22 78, 26 46, 23 17 Z" fill="url(#${g})"/>
<path d="${wave}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".7"/>
<path d="M14 20 C 12 50, 16 80, 14 106" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".6"/>
<path d="M20 20 C 22 52, 19 82, 21 104" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".6"/>
<g class="tag"><rect x="6" y="5" width="22" height="13" rx="1"/><text x="17" y="14.2" text-anchor="middle">EGO</text></g>
<circle cx="17" cy="4" r="2.2" fill="none" stroke="#0a0a0a" stroke-width="1.1"/></svg>`;
};
ring.innerHTML = SHADES.map((s, i) => `<button type="button" class="strand" role="radio" aria-checked="false" aria-label="${esc(s.name)}" data-i="${i}" style="--i:${i}">${strandSVG(s, i)}</button>`).join('');
const shadeState = { i: -1, held: false, timer: null };
function showShade(i, user) {
  const s = SHADES[i]; shadeState.i = i;
  $$('.strand', ring).forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
  ring.classList.add('picked');
  $('#shadename').textContent = s.name;
  const ar = $('#shadear'); ar.textContent = s.ar; ar.hidden = !s.ar;
  $('#shadeline').textContent = s.line;
  $('#shadecount').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(SHADES.length).padStart(2, '0');
  $('#shadebook').dataset.svc = s.svc;
  vid.setAttribute('aria-label', s.name + ', from our Instagram reel');
  if (!RM()) { frame.classList.add('swap'); requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.remove('swap'))); }
  vid.poster = s.clip + '.jpg';
  vid.src = s.clip + '.mp4';
  if (!RM()) { const p = vid.play(); if (p) p.catch(() => {}); }
  if (user) hold();
}
function hold() { shadeState.held = true; clearInterval(shadeState.timer); }
ring.addEventListener('click', e => { const b = e.target.closest('.strand'); if (b) showShade(+b.dataset.i, true); });
ring.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
  e.preventDefault(); const n = (shadeState.i + d + SHADES.length) % SHADES.length; showShade(n, true); $$('.strand', ring)[n].focus();
});
$('#player').addEventListener('click', e => { if (e.target.closest('.frame')) showShade((shadeState.i + 1) % SHADES.length, true); });
showShade(0);
vid.removeAttribute('autoplay');
if (!RM() && 'IntersectionObserver' in window) {
  /* plays and turns to the next strand on its own while on screen, until someone touches it */
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      const p = vid.play(); if (p) p.catch(() => {});
      if (!shadeState.held && !shadeState.timer) shadeState.timer = setInterval(() => { if (!shadeState.held && !document.hidden) showShade((shadeState.i + 1) % SHADES.length); }, 5600);
    } else { vid.pause(); clearInterval(shadeState.timer); shadeState.timer = null; }
  }), { threshold: .3 }).observe(frame);
}

/* ---------- results collage ---------- */
const collage = $('#collage');
collage.innerHTML = RESULTS.map((r, i) => {
  const pair = r.pics.length > 1;
  const imgs = r.pics.map((p, k) => `<img src="media/${p}.jpg" width="540" height="720" loading="lazy" alt="${esc(r.t)}${pair ? (k ? ', after' : ', before') : ''}">`).join('');
  return `<button type="button" class="tile${pair ? ' pair' : ''}" data-r="${i}" data-tags="${r.tags.join(' ')}">${imgs}${pair ? '<span class="ba b">Before</span><span class="ba a">After</span>' : ''}<span class="t">${esc(r.t)}</span></button>`;
}).join('');
$('#filters').innerHTML = FILTERS.map(([id, l], i) => `<button type="button" role="tab" aria-selected="${!i}" data-f="${id}">${l}</button>`).join('');
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  $$('#filters [data-f]').forEach(x => x.setAttribute('aria-selected', x === b));
  const f = b.dataset.f, shown = [];
  $$('.tile', collage).forEach(t => { const on = f === 'all' || t.dataset.tags.split(' ').includes(f); t.hidden = !on; if (on) shown.push(t); });
  if (!RM()) shown.forEach((t, k) => t.animate([{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
});
rise($$('.tile', collage));

/* lightbox */
const lb = $('#lb'); let lbLast = null;
function openLB(i) {
  const r = RESULTS[i]; lbLast = document.activeElement;
  $('#lb-imgs').className = 'lb-imgs' + (r.pics.length > 1 ? ' two' : '');
  $('#lb-imgs').innerHTML = r.pics.map((p, k) => `<img src="media/${p}-full.jpg" width="720" height="1280" alt="${esc(r.t)}${r.pics.length > 1 ? (k ? ', after' : ', before') : ''}, the whole frame from our reel">`).join('');
  $('#lb-t').textContent = r.t; const ar = $('#lb-ar'); ar.textContent = r.ar; ar.hidden = !r.ar;
  $('#lb-l').textContent = r.l; $('#lb-book').dataset.svc = r.svc;
  lb.hidden = false; document.documentElement.classList.add('pr-modal'); $('#lb-x').focus();
}
function closeLB() { lb.hidden = true; document.documentElement.classList.remove('pr-modal'); if (lbLast) lbLast.focus(); }
collage.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openLB(+t.dataset.r); });
$('#lb-x').addEventListener('click', closeLB);
lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });
$('#lb-book').addEventListener('click', () => closeLB());

/* ---------- services rail ---------- */
const DRAW = {
  comb: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#0a0a0a"/><g fill="none" stroke="#fff" stroke-width="1.2"><rect x="30" y="40" width="100" height="16" rx="2"/>${Array.from({ length: 19 }, (_, k) => `<path d="M${36 + k * 5} 56 V82"/>`).join('')}</g><text x="80" y="52" text-anchor="middle" fill="#fff" font-family="Cormorant,serif" font-size="11" letter-spacing="1">EGO</text></svg>`,
  water: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#0a0a0a"/><g fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round">${Array.from({ length: 9 }, (_, k) => `<path d="M${44 + k * 9} 22 C ${40 + k * 9} 50, ${50 + k * 9} 70, ${44 + k * 9} 100" opacity="${.35 + (k % 3) * .2}"/>`).join('')}<path d="M34 22 H126"/></g></svg>`,
  strands: `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#0a0a0a"/><g fill="none" stroke-width="1" stroke-linecap="round">${Array.from({ length: 14 }, (_, k) => `<path d="M${40 + k * 6} 26 C ${34 + k * 6} 56, ${48 + k * 6} 78, ${40 + k * 6} 100" stroke="${['#b7a993', '#cfa08a', '#fff'][k % 3]}"/>`).join('')}</g></svg>`
};
$('#rail').innerHTML = SERVICES.map(s => `<article class="svc"><div class="pic">${s.pic ? `<img src="${s.pic}" width="540" height="720" loading="lazy" alt="${esc(s.alt)}">` : DRAW[s.draw]}</div>
<div class="body"><h3>${esc(s.name)}</h3><span class="ar" lang="ar" dir="rtl">${s.ar}</span><p>${esc(s.line)}</p><a class="cta small ghost" href="#book" data-svc="${s.id}">Book this</a></div></article>`).join('');
UI.rail($('#rail'), $('#dots'));

/* ---------- reviews: the real Google rating, drawn as stars ---------- */
$('#rating').textContent = C.rating.toFixed(1);
$('#stars').innerHTML = Array.from({ length: 5 }, (_, k) => {
  const f = Math.max(0, Math.min(1, C.rating - k)), id = 'st' + k;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}"><stop offset="${f}" stop-color="#fff"/><stop offset="${f}" stop-color="rgba(255,255,255,.2)"/></linearGradient></defs><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="url(#${id})"/></svg>`;
}).join('');

/* ---------- Jeddah time and the week ---------- */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function jeddahToday() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const g = t => +p.find(x => x.type === t).value;
  return new Date(Date.UTC(g('year'), g('month') - 1, g('day')));
}
const TODAY = jeddahToday();
$('#addr').textContent = C.address + '. Open every day except Sunday.';
$('#week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === C.closed ? 'off' : ''}"${d === TODAY.getUTCDay() ? ' aria-current="date"' : ''}>${DAYS[d]}<small>${d === C.closed ? 'Closed' : 'Open'}</small></li>`).join('');
$('#opens2').textContent = C.opensNote + '. Call to check before you come.';
$('#opensnote').textContent = C.opensNote + ', so pick the part of the day that suits you and we’ll give you an exact time.';

/* ---------- links ---------- */
const WA = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });
$$('[data-rate]').forEach(a => { a.href = C.rate; });
$$('[data-wa]').forEach(a => { a.href = WA('Hi Ego by Mirna! I’d like to book an appointment.'); });

/* ---------- booking and the video consultation ---------- */
const form = $('#bookform');
const B = { mode: 'visit', svc: '', day: null, slot: '', how: 'room', photos: [], room: '', month: 0 };
const SLOTS = { visit: [['afternoon', 'Afternoon'], ['evening', 'Evening'], ['any', 'Any time']], consult: [['afternoon', 'Afternoon'], ['evening', 'Evening']] };
const HOW = [['room', 'Video link (no app)'], ['wa', 'WhatsApp video call']];
const SLOT_T = { afternoon: 'afternoon', evening: 'evening', any: 'any time that day' };
const rid = () => { const a = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint8Array(10); crypto.getRandomValues(r); return Array.from(r, x => a[x % a.length]).join(''); };
B.room = C.room + rid();

function chips(el, list, val, key) {
  el.innerHTML = list.map(([id, l]) => `<button type="button" class="chip" role="radio" data-v="${id}" aria-checked="${id === val}">${esc(l)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; B[key] = B[key] === b.dataset.v && key === 'svc' && B.mode === 'consult' ? '' : b.dataset.v; paint(); };
}
const SVC_CHIPS = SERVICES.map(s => [s.id, s.name]).concat([['unsure', 'Not sure yet']]);
SVC_LABEL.unsure = 'Not sure yet';

function cal() {
  const base = new Date(Date.UTC(TODAY.getUTCFullYear(), TODAY.getUTCMonth() + B.month, 1));
  const last = new Date(TODAY.getTime() + 90 * 864e5), y = base.getUTCFullYear(), m = base.getUTCMonth();
  const n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), lead = base.getUTCDay();
  const name = base.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let cells = DAYS.map(d => `<span>${d.slice(0, 2)}</span>`).join('') + '<i></i>'.repeat(lead);
  for (let d = 1; d <= n; d++) {
    const dt = new Date(Date.UTC(y, m, d)), sun = dt.getUTCDay() === C.closed, past = dt < TODAY, far = dt > last;
    const iso = dt.toISOString().slice(0, 10), on = B.day === iso;
    const lab = dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) + (sun ? ', closed' : '');
    cells += `<button type="button" data-d="${iso}" class="${sun ? 'sun' : ''}${+dt === +TODAY ? ' today' : ''}" aria-pressed="${on}" aria-label="${lab}"${sun || past || far ? ' disabled' : ''}>${d}</button>`;
  }
  $('#cal').innerHTML = `<div class="cal-h"><button type="button" data-m="-1" aria-label="Previous month"${B.month <= 0 ? ' disabled' : ''}>‹</button><b>${name}</b><button type="button" data-m="1" aria-label="Next month"${B.month >= 2 ? ' disabled' : ''}>›</button></div><div class="cal-g">${cells}</div>`;
}
$('#cal').addEventListener('click', e => {
  const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]');
  if (m && !m.disabled) { B.month += +m.dataset.m; cal(); return; }
  if (d && !d.disabled) { B.day = d.dataset.d; paint(); }
});
const dayText = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

function message() {
  const name = $('#fname').value.trim(), phone = $('#fphone').value.trim(), note = $('#fnote').value.trim();
  const when = (B.day ? dayText(B.day) : '(day)') + ', ' + (B.slot ? SLOT_T[B.slot] : '(time)');
  const L = [];
  if (B.mode === 'visit') {
    L.push('Hi Ego by Mirna! I’d like to book a visit.', '', 'Service: ' + (SVC_LABEL[B.svc] || '(service)'), 'Day: ' + when);
  } else {
    L.push('Hi Ego by Mirna! I’d like a free video consultation about my hair before I book (or please tell me if there’s a fee).', '');
    if (B.svc) L.push('About: ' + SVC_LABEL[B.svc]);
    L.push('When: ' + when);
    if (B.how === 'room') L.push('Video link: ' + B.room, '(it opens in any browser, no app or account needed. Please join at our time.)');
    else L.push('Please video call me on WhatsApp at that time.');
  }
  L.push('Name: ' + (name || '(name)'), 'Phone: ' + (phone || '(phone)'));
  if (note) L.push('Note: ' + note);
  if (B.photos.length) L.push('', 'I have ' + B.photos.length + ' photo' + (B.photos.length > 1 ? 's' : '') + ' to send you' + (B.mode === 'visit' ? ' for inspiration.' : ' of my hair now.'));
  L.push('', 'Please confirm the time. Thank you!');
  return L.join('\n');
}
function errors() {
  const e = [];
  if (B.mode === 'visit' && !B.svc) e.push('Pick a service.');
  if (!B.day) e.push('Pick a day.');
  if (!B.slot) e.push('Pick a time of day.');
  if (!$('#fname').value.trim()) e.push('Add your name.');
  if ($('#fphone').value.replace(/\D/g, '').length < 9) e.push('Add your phone number.');
  return e;
}
function paint() {
  form.classList.toggle('consult', B.mode === 'consult');
  $$('.tabs [role=tab]').forEach(t => t.setAttribute('aria-selected', t.dataset.mode === B.mode));
  chips($('#svc'), SVC_CHIPS, B.svc, 'svc');
  if (!SLOTS[B.mode].some(s => s[0] === B.slot)) B.slot = '';
  chips($('#slots'), SLOTS[B.mode], B.slot, 'slot');
  chips($('#how'), HOW, B.how, 'how');
  cal();
  $('#msg').textContent = message();
  $('#send').href = WA(message());
  $('#send').textContent = B.mode === 'visit' ? 'Send on WhatsApp' : 'Request on WhatsApp';
}
form.addEventListener('input', () => { $('#msg').textContent = message(); $('#send').href = WA(message()); });
function setMode(m) { B.mode = m; $('#after').hidden = true; paint(); }
$$('.tabs [role=tab]').forEach(t => t.addEventListener('click', () => setMode(t.dataset.mode)));
/* every "book" link elsewhere on the page can preselect a service or the tab */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#book"]'); if (!a) return;
  if (a.dataset.tab) setMode(a.dataset.tab);
  if (a.dataset.svc) { B.svc = a.dataset.svc; paint(); }
});

/* photos: thumbnails, remove, and they never leave the phone */
const pickIn = $('#fphotos');
function thumbs() {
  $('#thumbs').innerHTML = B.photos.map((f, i) => `<li><img src="${f.url}" alt="Your photo ${i + 1}"><button type="button" data-x="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
  $('#msg').textContent = message(); $('#send').href = WA(message());
}
pickIn.addEventListener('change', () => {
  [...pickIn.files].forEach(f => { if (/^image\//.test(f.type) && B.photos.length < 8) B.photos.push({ file: f, url: URL.createObjectURL(f) }); });
  pickIn.value = ''; thumbs();
});
$('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const [x] = B.photos.splice(+b.dataset.x, 1); URL.revokeObjectURL(x.url); thumbs(); });

/* the .ics for the consultation: the part of the day becomes a 30 minute hold (Jeddah is UTC+3 all year) */
function ics() {
  const h = B.slot === 'evening' ? 18 : 15, d = B.day.replace(/-/g, '');
  const pad = n => String(n).padStart(2, '0'), st = `${d}T${pad(h - 3)}0000Z`, en = `${d}T${pad(h - 3)}3000Z`;
  const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const desc = (B.how === 'room' ? 'Join: ' + B.room + '\\n' : 'Ego will video call you on WhatsApp.\\n') + 'Ego by Mirna confirms the exact time by message.';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ego by Mirna//Consultation//EN', 'BEGIN:VEVENT', 'UID:' + B.room.split('-').pop() + '@egobymirna', 'DTSTAMP:' + now,
    'DTSTART:' + st, 'DTEND:' + en, 'SUMMARY:Hair consultation with Ego by Mirna (time to be confirmed)', 'DESCRIPTION:' + desc,
    'LOCATION:' + (B.how === 'room' ? B.room : 'WhatsApp video call'), 'URL:' + (B.how === 'room' ? B.room : 'https://wa.me/' + C.whatsapp), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
$('#send').addEventListener('click', e => {
  const errs = errors();
  $('#fname').setAttribute('aria-invalid', !$('#fname').value.trim());
  $('#fphone').setAttribute('aria-invalid', $('#fphone').value.replace(/\D/g, '').length < 9);
  if (errs.length) { e.preventDefault(); $('#errs').innerHTML = errs.map(esc).join(' '); $('#errs').scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); return; }
  $('#errs').textContent = '';
  $('#send').href = WA(message());
  setTimeout(after, 300);
});
function after() {
  const box = $('#after'), acts = $('#after-acts'), files = B.photos.map(p => p.file), consult = B.mode === 'consult';
  const canShare = files.length && navigator.canShare && navigator.canShare({ files });
  $('#after-h').textContent = consult ? 'Your consultation request is in' : 'Your booking request is in';
  let p = 'WhatsApp opened with your message. Hit send there and we’ll confirm your slot by message.';
  if (consult && B.how === 'room') p += ' At our confirmed time, open your link and we’ll join you.';
  if (consult && B.how === 'wa') p += ' We’ll video call you on WhatsApp at the time we confirm.';
  if (files.length) p += canShare ? ' Tap “Send the photos” to share them into the same chat.' : ' Attach your photos in the WhatsApp chat that opened.';
  $('#after-p').textContent = p;
  let h = '';
  if (consult && B.how === 'room') h += `<a class="cta" href="${B.room}" target="_blank" rel="noopener">Join your consultation</a>`;
  if (consult) h += `<a class="cta ghost" id="icsdl" href="#" download="ego-consultation.ics">Add to calendar</a>`;
  if (canShare) h += `<button type="button" class="cta ghost" id="sharep">Send the photos</button>`;
  h += `<a class="cta ghost" href="${$('#send').href}" target="_blank" rel="noopener">Open WhatsApp again</a>`;
  acts.innerHTML = h; box.hidden = false;
  const dl = $('#icsdl'); if (dl) dl.href = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar' }));
  const sp = $('#sharep'); if (sp) sp.addEventListener('click', () => navigator.share({ files, text: 'Photos for my Ego by Mirna ' + (consult ? 'consultation' : 'booking') + ', ' + $('#fname').value.trim() }).catch(() => {}));
}
paint();

/* ---------- page machinery ---------- */
UI.bar($('.bar'), '.hero .acts, #book, #closer, footer');
rise($$('.svc, .score, .joy, .duo > *, #closer .wrap > *, .week'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
});
const hv = $('#herovid'); if (RM()) { hv.removeAttribute('autoplay'); hv.pause(); }

/* ---------- the opening (last, so nothing it calls is undeclared when it finishes at once) ----------
   On white, like the logo: EGO draws in hairline strokes, then fills black; "by Mirna" writes itself left to right in
   italic; our EGO comb slides across with fine strands of their shades trailing behind it; a gloss crosses the ink;
   then the logo flies into the nav as the white curtain splits. */
const sign = $('#sign');
const comb = (c, b) => {
  const [vx, vy, vw, vh] = c.vb, NS = 'http://www.w3.org/2000/svg', mk = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };
  const g = mk('g', {}, c.S.fx), cy = vy + vh * .5, w = vw * .16, h = vh * .56;
  const tones = ['#b7a993', '#cfa08a', '#925a41', '#4e262e', '#e1b39e', '#897265'];
  const strands = [];
  for (let k = 0; k < 6; k++) {
    const y = cy - h * .3 + k * h * .12;
    const s = mk('path', { d: `M${vx - vw * .1} ${y} C ${vx + vw * .3} ${y - vh * .08}, ${vx + vw * .6} ${y + vh * .08}, ${vx + vw * 1.1} ${y}`, fill: 'none', stroke: tones[k], 'stroke-width': vh * .014, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, g);
    strands.push(s); c.temp(s);
    c.animate(s, [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: .9, offset: .55 }, { strokeDashoffset: -1, opacity: 0 }], { at: b.at + k * .025, dur: .62, ease: 'cubic-bezier(.5,0,.3,1)' });
  }
  const cg = mk('g', {}, g);
  mk('rect', { x: -w / 2, y: -h / 2, width: w * .3, height: h, rx: w * .04, fill: '#0a0a0a' }, cg);
  for (let k = 0; k < 12; k++) mk('rect', { x: -w / 2 + w * .3, y: -h / 2 + k * h / 12 + h * .015, width: w * .55, height: h / 24, fill: '#0a0a0a' }, cg);
  const tx = mk('text', { x: -w / 2 + w * .15, y: 0, fill: '#fff', 'font-size': w * .17, 'font-family': 'Cormorant, serif', 'text-anchor': 'middle', 'dominant-baseline': 'middle', transform: 'rotate(-90)' }, cg);
  tx.textContent = 'EGO';
  c.temp(g);
  c.animate(cg, [{ transform: `translate(${vx - w}px, ${cy}px) rotate(-14deg)`, opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { transform: `translate(${vx + vw + w * .6}px, ${cy}px) rotate(10deg)`, opacity: 0 }], { at: b.at, dur: .62, ease: 'cubic-bezier(.55,0,.35,1)' });
  return b.at + .66;
};
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#0a0a0a', strokeWidth: .32 },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .7, 420),
  handoff: { at: 2.0, dur: .5 },
  beats: [
    { type: 'trace', target: 'ego', order: 'x', at: 0, dur: .62, stagger: .1 },
    { type: 'fill', target: 'ego', order: 'x', at: .58, dur: .3, stagger: .07 },
    { type: 'trace', target: ['by', 'mirna'], order: 'x', at: .5, dur: .26, stagger: .07 },
    { type: 'rise', target: ['by', 'mirna'], order: 'x', at: .5, dur: .4, stagger: .07, dy: 2 },
    { type: 'fill', target: ['by', 'mirna'], order: 'x', at: .78, dur: .22, stagger: .06 },
    { type: 'custom', at: 1.2, run: comb },
    { type: 'sweep', at: 1.6, dur: .42 }
  ]
});
