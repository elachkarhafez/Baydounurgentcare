/* Babylon Jewelry. The opening: the BABYLON letters draw in gold and fill, the diamond drops onto the ring O and throws
   sparkles, JEWELRY tracks out from the centre with its gold rules, a light sweep crosses, and the box lid lifts. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, RM = UI.RM;
const LOGO = /*PARTS*/;

const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#F0DA9B', strokeWidth: 1.6 },
  exit: 'lift',
  handoff: { at: 1.9, dur: .5 },
  stageWidth: Math.min(innerWidth * .8, 600),
  beats: [
    { type: 'trace', target: 'word', at: 0, dur: .75, stagger: .06, order: 'x' },
    { type: 'fill', target: 'word', at: .6, dur: .4, stagger: .05, order: 'x' },
    { type: 'custom', at: .95, run: c => {
      const g = c.S.parts.gem.g;
      c.animate(g, [{ opacity: 0, translate: '0px -90px', rotate: '-14deg' }, { opacity: 1, translate: '0px 6px', rotate: '3deg', offset: .7 }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { at: .95, dur: .5, ease: 'cubic-bezier(.3,.6,.3,1)' });
      return 1.45;
    } },
    { type: 'particles', from: 'gem', at: 1.32, dur: .2, shape: 'star', count: 14, color: ['#FFFFFF', '#F0DA9B', '#E2B862'], size: 11, speed: 210, gravity: 60, life: .75 },
    { type: 'custom', at: 1.05, run: c => {
      const L = c.pick('sub'), mid = 433;
      L.forEach((x, k) => {
        const cx = (x.p.bbox[0] + x.p.bbox[2]) / 2, dx = (mid - cx) * .75;
        c.animate(x.g, [{ opacity: 0, translate: `${dx.toFixed(1)}px 0px` }, { opacity: 1, translate: '0px 0px' }], { at: 1.05 + k * .02, dur: .6, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      c.pick('rules').forEach(x => c.animate(x.g, [{ opacity: 0, scale: '0 1' }, { opacity: 1, scale: '1 1' }], { at: 1.3, dur: .45, ease: 'cubic-bezier(.2,.8,.2,1)' }));
      return 1.75;
    } },
    { type: 'sweep', at: 1.5, dur: .6 },
    { type: 'particles', from: [433, 120], at: 1.55, dur: .4, shape: 'star', count: 10, color: ['#FFFFFF', '#F0DA9B'], size: 7, speed: 260, gravity: 0, spread: 360, life: .6, opacity: .9 }
  ],
  onDone: glintLoop
});

/* after the intro: a quiet glint crosses the logo now and then while it's on screen */
function glintLoop() {
  const S = sign.__sign; if (!S || RM()) return;
  let vis = true;
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(sign);
  const run = () => {
    if (vis && !document.hidden) S.shine.animate([{ opacity: 1, translate: '0px 0px' }, { opacity: 1, translate: S.travel + 'px 0px' }], { duration: 900, easing: 'cubic-bezier(.45,0,.3,1)' });
    setTimeout(run, 5200 + Math.random() * 3000);
  };
  setTimeout(run, 3500);
}

/* nav: the small logo appears once the big one has scrolled away */
const nav = $('.nav');
new IntersectionObserver(e => nav.classList.toggle('scrolled', !e[0].isIntersecting), { rootMargin: '-56px 0px 0px 0px' }).observe(sign);

/* the case: their real photos in a velvet rail; tap opens the piece */
const rail = $('#rail'), dots = $('#dots');
rail.innerHTML = C.pieces.map((p, i) => `<button class="piece" type="button" data-i="${i}">
  <figure><img src="${p.src}" width="${p.w}" height="${p.h}" alt="${UI.esc(p.title)} from Babylon Jewelry" loading="lazy"></figure>
  <b>${UI.esc(p.title)}</b><small>${UI.esc(p.line)}</small></button>`).join('');
dots.innerHTML = C.pieces.map((p, i) => `<button type="button" aria-label="${UI.esc(p.title)}"></button>`).join('');
UI.rail(rail, dots);
const pieceEl = $('#piece'), pieceSheet = UI.sheet(pieceEl);
const sms = body => 'sms:' + C.phone + '?&body=' + encodeURIComponent(body);
rail.addEventListener('click', e => {
  const b = e.target.closest('.piece'); if (!b) return;
  const p = C.pieces[+b.dataset.i];
  $('#piece-h').textContent = p.title;
  const img = $('.piece-img', pieceEl); img.src = p.src; img.alt = p.title;
  $('.piece-line', pieceEl).textContent = p.line;
  $('[data-ask]', pieceEl).href = sms(`Hi Babylon Jewelry, I saw the ${p.title.toLowerCase()} on your website. Is it still available, and what's the price?`);
  $('[data-post]', pieceEl).href = 'https://www.instagram.com/p/' + p.post + '/';
  pieceSheet.open(b);
});

/* the photo trays: a real picker (camera or library), thumbnails dropped into velvet slots, remove buttons.
   Photos are object URLs on this device only; nothing is uploaded. */
function Picker(root, onChange) {
  const tray = $('[data-tray]', root), add = $('.tray-add', tray), count = $('[data-count]', root), max = +root.dataset.max || 8;
  const items = [];
  const slotsFree = () => Math.max(0, max - items.length);
  function paintEmpty() {
    $$('.slot:not(.has)', tray).forEach(s => s.remove());
    const n = Math.max(0, (innerWidth >= 900 ? (tray.classList.contains('tray-sm') ? 6 : 8) : 4) - items.length);
    for (let i = 0; i < n && items.length + i < max; i++) { const s = document.createElement('span'); s.className = 'slot'; s.setAttribute('aria-hidden', 'true'); tray.appendChild(s); }
    count.textContent = items.length ? `${items.length} photo${items.length > 1 ? 's' : ''} in the tray` + (slotsFree() ? '' : ' (that\'s the max)') : '';
    add.hidden = !slotsFree();
    onChange(items);
  }
  function addFiles(list) {
    const files = [...list].filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)).slice(0, slotsFree());
    files.forEach((f, k) => {
      const url = URL.createObjectURL(f), slot = document.createElement('span');
      slot.className = 'slot has';
      slot.innerHTML = `<img alt="Your photo ${items.length + 1}"><i class="glint"></i><button class="x" type="button" aria-label="Remove photo">&times;</button>`;
      $('img', slot).src = url;
      const it = { file: f, url, slot }; items.push(it);
      const firstEmpty = $('.slot:not(.has)', tray);
      firstEmpty ? tray.insertBefore(slot, firstEmpty) : tray.appendChild(slot);
      $('.x', slot).addEventListener('click', () => remove(it));
      if (!RM()) {
        slot.animate([{ opacity: 0, transform: 'translateY(-46px) rotate(-8deg) scale(1.15)' }, { opacity: 1, transform: 'translateY(4px) rotate(1deg) scale(.98)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 90, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
        $('.glint', slot).animate([{ opacity: 0, transform: 'translateX(-80%)' }, { opacity: 1, offset: .4 }, { opacity: 0, transform: 'translateX(80%)' }], { duration: 700, delay: 380 + k * 90, easing: 'ease-out' });
      }
    });
    paintEmpty();
  }
  function remove(it) {
    const i = items.indexOf(it); if (i < 0) return;
    items.splice(i, 1);
    const done = () => { it.slot.remove(); URL.revokeObjectURL(it.url); paintEmpty(); (add.hidden ? $('[data-files]', root) : add).focus?.(); };
    if (RM()) done();
    else it.slot.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px) scale(.8)' }], { duration: 220, easing: 'ease-in' }).finished.then(done);
  }
  $$('[data-files]', root).forEach(inp => inp.addEventListener('change', () => { addFiles(inp.files); inp.value = ''; }));
  // drag and drop on desktop
  tray.addEventListener('dragover', e => { e.preventDefault(); tray.classList.add('drag'); });
  tray.addEventListener('dragleave', () => tray.classList.remove('drag'));
  tray.addEventListener('drop', e => { e.preventDefault(); tray.classList.remove('drag'); addFiles(e.dataTransfer.files); });
  addEventListener('resize', () => paintEmpty());
  paintEmpty();
  return { get files() { return items.map(x => x.file); }, addFiles, remove: i => remove(items[i]) };
}

/* a form -> one prefilled text. SMS link always; the share sheet (with the photos) where the phone supports it. */
function Hand(form, build) {
  let pick = null; pick = Picker($('[data-picker]', form), () => pick && paint());
  const msgEl = $('[data-msg]', form), smsA = $('[data-sms]', form), shareB = $('[data-share]', form), err = $('[data-err]', form), hint = $('[data-hint]', form);
  const name = $('[name=name]', form);
  const val = n => { const els = $$(`[name="${n}"]`, form); if (!els.length) return ''; if (els[0].type === 'checkbox') return els.filter(e => e.checked).map(e => e.value).join(', '); if (els[0].type === 'radio') return (els.find(e => e.checked) || {}).value || ''; return els[0].value.trim(); };
  const canShareFiles = f => { try { return !!(navigator.canShare && f.length && navigator.canShare({ files: f })); } catch (e) { return false; } };
  function text() {
    const n = pick.files.length;
    return build(val) + `\n\nName: ${val('name') || '(your name)'}` + (val('phone') ? `\nPhone: ${val('phone')}` : '') +
      (n ? `\nPhotos: ${n} (attaching ${n > 1 ? "them" : "it"} here)` : '');
  }
  function paint() {
    const t = text(); msgEl.textContent = t; smsA.href = sms(t);
    const share = canShareFiles(pick.files);
    shareB.hidden = !share;
    smsA.classList.toggle('btn-gold', !share); smsA.classList.toggle('btn-line', share);
    hint.textContent = !pick.files.length ? 'Add a few photos first if you can. They help us give you a real number.'
      : share ? `"Send photos and details" opens your share sheet with the ${pick.files.length} photo${pick.files.length > 1 ? 's' : ''} and the text. Pick Messages and send it to 248-569-1916.`
      : 'When the text opens, attach the photos you picked. They never leave your phone until you send them.';
  }
  const ok = () => { const good = !!val('name'); err.hidden = good; name.setAttribute('aria-invalid', String(!good)); if (!good) name.focus(); return good; };
  form.addEventListener('input', () => { if (val('name')) { err.hidden = true; name.removeAttribute('aria-invalid'); } paint(); }); form.addEventListener('change', paint);
  form.addEventListener('submit', e => e.preventDefault());
  smsA.addEventListener('click', e => { if (!ok()) { e.preventDefault(); return; } smsA.href = sms(text()); UI.toast('Opening your texts. Attach the photos there.'); });
  shareB.addEventListener('click', async () => {
    if (!ok()) return;
    const files = pick.files, t = 'To Babylon Jewelry, 248-569-1916\n\n' + text();
    try { await navigator.share({ files, text: t, title: 'Babylon Jewelry' }); UI.toast('Sent. We\'ll text you back.'); }
    catch (e) { if (e.name !== 'AbortError') { UI.toast('Sharing didn\'t work here. Opening a text instead.'); location.href = sms(text()); } }
  });
  paint();
  return { pick, text };
}
window.__quote = Hand($('#qform'), v => {
  let t = `Hi Babylon Jewelry, I'd like a quote from your website.\nLooking to: ${v('need') || 'Sell it'}`;
  if (v('item')) t += `\nItem: ${v('item')}`;
  if (v('karat')) t += `\nKarat: ${v('karat')}`;
  if (v('weight')) t += `\nApprox. weight: ${v('weight')} g`;
  if (v('note')) t += `\nNotes: ${v('note')}`;
  return t;
});
window.__custom = Hand($('#cform'), v => {
  let t = 'Hi Babylon Jewelry, I\'d like to talk about a custom piece.';
  if (v('piece')) t += `\nPiece: ${v('piece')}`;
  if (v('metal')) t += `\nMetal: ${v('metal')}`;
  if (v('size')) t += `\nSize or length: ${v('size')}`;
  if (v('by')) t += `\nNeed it by: ${new Date(v('by') + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
  if (v('note')) t += `\nAbout it: ${v('note')}`;
  return t;
});

/* open now, in Detroit time; before Monday, December 7 it counts down to the opening */
const OPEN_AT = Date.parse(C.openingAt);
function opening() {
  const now = Date.now(); if (now >= OPEN_AT) return null;
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz }).format(new Date(now));
  const when = d === '2026-12-07' ? 'today' : d === '2026-12-06' ? 'tomorrow, December 7' : 'Monday, December 7';
  return { open: false, soon: true, text: `Opening ${when} at 10 AM` };
}
Hours.live(s => {
  const o = opening() || s;
  $$('[data-status]').forEach(el => { el.textContent = o.text; el.closest('.status').classList.toggle('is-closed', !o.open && !o.soon); });
  const h = $('[data-closer]'); if (h) h.textContent = opening() ? 'Opening Monday, December 7' : 'Now open on Northland Drive';
}, C.hours, C.tz, C.holidays);
$('#hours').innerHTML = Hours.week(C.hours, C.tz, C.holidays).map(d => `<li${d.today ? ' aria-current="date"' : ''}><span>${d.day}</span><span>${d.text}</span></li>`).join('');
$('#phones').innerHTML = C.phones.map(([n, l]) => `<a href="tel:${n}">${l}</a>`).join(' &middot; ');

/* ring the bell: the bell swings, a two-note door chime plays (Web Audio, made on the spot), sparks fly */
let ac;
function chime() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime, out = ac.createGain(); out.gain.value = .22; out.connect(ac.destination);
    [[659.25, 0], [523.25, .42]].forEach(([f, at]) => [1, 2.76, 5.4].forEach((m, k) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime([1, .32, .12][k], t0 + at + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + at + [1.8, .9, .4][k]);
      o.connect(g); g.connect(out); o.start(t0 + at); o.stop(t0 + at + 2);
    }));
  } catch (e) { }
}
const bell = $('#bell'), bellT = $('#bell-t'), lines = ['Ding dong! See you at Suite South 710.', 'We heard you. Come on in.', 'Make sure to ring the bell when stopping by!'];
let rings = 0;
bell.addEventListener('click', () => {
  chime();
  bellT.textContent = lines[rings++ % lines.length];
  if (RM()) return;
  $('.bell-body', bell).animate([{ rotate: '0deg' }, { rotate: '18deg' }, { rotate: '-15deg' }, { rotate: '10deg' }, { rotate: '-6deg' }, { rotate: '2deg' }, { rotate: '0deg' }], { duration: 1100, easing: 'ease-out' });
  $('.clap', bell).animate([{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], { duration: 900, easing: 'ease-out' });
  $('.waves', bell).animate([{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1, offset: .2 }, { opacity: 0, scale: 1.25 }], { duration: 900, easing: 'ease-out' });
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('i'); s.className = 'spark'; bell.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 60, z = .6 + Math.random() * .9;
    s.animate([{ transform: `translate(0,0) scale(${z})`, opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0) rotate(90deg)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => s.remove());
  }
});

/* page machinery */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
