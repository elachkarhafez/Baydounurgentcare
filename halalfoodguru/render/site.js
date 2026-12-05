/* Halal Food Guru: the page is his highlight shelf, because he sorts Detroit's halal food into lists (Best of MI,
   Cheap Eats, Best Food) and every spot is a reel. Pick a list like a highlight bubble, flip the reel covers like a deck. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;

/* 1. the opening: the yellow disc pops, the Guru draws in ink then fills, HALAL FOOD GURU ticks round the curve one
   letter at a time, steam lifts off the top like a fresh plate, a shine crosses, a few sparkles, then the badge flies
   into the nav as the cream stage lifts away. */
const sign = $('#sign');
let introEnd = 0;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#14110E', strokeWidth: 1.6 },
  exit: 'lift',
  stageWidth: Math.min(innerWidth * .66, 320),
  handoff: { at: 1.68, dur: .42 },
  onDone: () => { introEnd = performance.now(); },
  beats: [
    { type: 'pop', target: 'rim', at: 0, dur: .4, from: .3, over: 1.06 },
    { type: 'pop', target: 'disc', at: .04, dur: .46, from: .2, over: 1.1 },
    { type: 'trace', target: 'figure', at: .22, dur: .55, stagger: .003, order: 'center' },
    { type: 'fill', target: 'figure', at: .66, dur: .35, stagger: .002, order: 'y' },
    { type: 'custom', at: 0, dur: .95, run: (c, b) => { c.pick('word').forEach(x => c.animate(x.g, [{ opacity: 0 }, { opacity: 0 }], { at: 0, dur: .95 })); return b.dur; } },
    { type: 'pop', target: 'word', at: .95, dur: .2, stagger: .045, order: 'list', from: .1, over: 1.3 },
    { type: 'particles', from: 'disc', shape: 'steam', count: 7, color: ['#ffffff', '#FBF1C9'], at: .9, dur: .5, angle: -90, spread: 40, speed: 60, gravity: -8, life: 1.1, opacity: .7 },
    { type: 'sweep', at: 1.38, dur: .4 },
    { type: 'particles', from: 'word', shape: 'star', count: 8, color: ['#F6C938', '#ffffff', '#D5A06E'], at: 1.5, dur: .2, spread: 360, speed: 46, gravity: 0, life: .6 }
  ]
});

/* 2. numbers (public only: his IG profile, and the 40K+ TikTok he states in his bio) */
$$('[data-stat]').forEach(el => el.textContent = C.stats[el.dataset.stat]);

/* 3. the Guru's lists: highlight bubbles pick a list, the deck flips through its reels */
const bubbles = $('#bubbles'), deck = $('#deck'), dots = $('#dots');
const reel = code => 'https://www.instagram.com/p/' + code + '/';
let list = C.lists[0].id, order = [], busy = false;
bubbles.innerHTML = C.lists.map((l, i) => `<button class="bubble" role="tab" type="button" id="tab-${l.id}" aria-selected="${i === 0}" aria-controls="deck" data-list="${l.id}"><span class="ring"><img src="media/reels/${l.cover}.webp" alt="" width="68" height="68" loading="lazy"></span>${esc(l.name)}</button>`).join('');

const SLOTS = [
  'translate(0,0) rotate(0deg) scale(1)',
  'translate(9%,3%) rotate(4deg) scale(.95)',
  'translate(-9%,5%) rotate(-4deg) scale(.9)'
];
function layout() {
  order.forEach((card, i) => {
    card.style.zIndex = String(order.length - i);
    card.style.transform = SLOTS[Math.min(i, 2)];
    card.style.opacity = i < 3 ? '1' : '0';
    card.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
  });
  const s = C.spots[+order[0].dataset.i], n = order.length, at = +order[0].dataset.k;
  dots.innerHTML = Array.from({ length: n }, (_, k) => `<li${k === at ? ' class="on"' : ''}></li>`).join('');
  showInfo(s, at, n);
}
function showInfo(s, at, n) {
  const info = $('#info'), fill = () => {
    $('#i-tag').textContent = s.tag;
    $('#i-name').textContent = s.name;
    $('#i-where').textContent = s.where;
    $('#i-said').textContent = '“' + s.said + '”';
    $('#i-fact').textContent = s.fact;
    $('#i-watch').href = reel(s.code);
    $('#i-watch').setAttribute('aria-label', 'Watch the ' + s.name + ' reel on Instagram');
    $('#i-count').textContent = (at + 1) + ' of ' + n + ' in ' + C.lists.find(l => l.id === list).name;
    info.classList.remove('swap');
  };
  if (RM() || !info.dataset.ready) { info.dataset.ready = 1; fill(); return; }
  info.classList.add('swap'); setTimeout(fill, 170);
}
function openList(id, animate = true) {
  list = id;
  $$('.bubble', bubbles).forEach(b => b.setAttribute('aria-selected', String(b.dataset.list === id)));
  const items = C.spots.map((s, i) => ({ s, i })).filter(o => o.s.list === id);
  deck.innerHTML = items.map((o, k) => `<figure class="card" data-i="${o.i}" data-k="${k}"><img src="media/reels/${o.s.img}.webp" alt="${esc(o.s.alt)}" width="540" height="960" ${k ? 'loading="lazy"' : ''} decoding="async"><figcaption class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Reel</figcaption></figure>`).join('');
  order = [...deck.children];
  layout();
  if (animate && !RM()) order.forEach((c, i) => c.animate([{ translate: '0 60px', opacity: 0 }, { translate: '0 0', opacity: i < 3 ? 1 : 0 }], { duration: 420, delay: 60 * (order.length - 1 - Math.min(i, 2)), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
/* next: the top card flies off to the side, then slides in at the back. prev: the back card flies in on top. */
function step(dir) {
  if (busy || order.length < 2) return;
  const fast = RM();
  if (dir > 0) {
    const top = order[0];
    if (fast) { order.push(order.shift()); layout(); return; }
    busy = true;
    top.style.transform = 'translate(112%,-4%) rotate(14deg)';
    setTimeout(() => { order.push(order.shift()); top.style.zIndex = '0'; layout(); busy = false; }, 260);
  } else {
    const back = order[order.length - 1];
    if (fast) { order.unshift(order.pop()); layout(); return; }
    busy = true;
    back.classList.add('drag'); back.style.zIndex = String(order.length + 1); back.style.opacity = '1';
    back.style.transform = 'translate(-112%,-4%) rotate(-14deg)';
    back.offsetWidth;
    back.classList.remove('drag');
    order.unshift(order.pop()); layout();
    setTimeout(() => { busy = false; }, 300);
  }
}
bubbles.addEventListener('click', e => { const b = e.target.closest('.bubble'); if (b && b.dataset.list !== list) openList(b.dataset.list); });
bubbles.addEventListener('keydown', e => {
  if (!/Arrow(Left|Right)/.test(e.key)) return;
  const tabs = $$('.bubble', bubbles), i = tabs.findIndex(t => t.dataset.list === list), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  tabs[j].focus(); openList(tabs[j].dataset.list);
});
$('#next').addEventListener('click', () => step(1));
$('#prev').addEventListener('click', () => step(-1));
deck.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });

/* swipe the top card: drag sideways past 60px to flip, a plain tap flips forward */
let drag = null;
deck.addEventListener('pointerdown', e => {
  const card = e.target.closest('.card'); if (!card || card !== order[0] || busy) return;
  if (document.documentElement.classList.contains('pr-intro') || performance.now() - introEnd < 400) return;
  drag = { card, x: e.clientX, y: e.clientY, dx: 0, moved: false, id: e.pointerId };
});
deck.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(drag.dx) > 8 && Math.abs(drag.dx) > Math.abs(e.clientY - drag.y)) { drag.moved = true; drag.card.classList.add('drag'); try { deck.setPointerCapture(e.pointerId); } catch (_) {} }
  if (drag.moved) drag.card.style.transform = `translate(${drag.dx}px,0) rotate(${drag.dx / 18}deg)`;
});
const endDrag = e => {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const d = drag; drag = null; d.card.classList.remove('drag');
  if (!d.moved) { if (e && e.type === 'pointerup') step(1); return; }
  if (d.dx > 60) step(1);
  else if (d.dx < -60) { const top = order[0]; top.style.transform = 'translate(-112%,-4%) rotate(-14deg)'; busy = true; setTimeout(() => { order.push(order.shift()); top.style.zIndex = '0'; layout(); busy = false; }, 260); }
  else layout();
};
deck.addEventListener('pointerup', endDrag);
deck.addEventListener('pointercancel', endDrag);
openList(list, false);

/* 4. Book a collab: the form, the photo attach and the hand-off to his Instagram DMs (his Book now button lives inside
   the Instagram app, so the DM is the public channel we can open from a link) */
const ask = $('#ask'), thumbs = $('#thumbs'), files = [];
const coarse = () => matchMedia('(pointer: coarse)').matches;
const canShareFiles = () => { try { return coarse() && !!navigator.canShare && navigator.canShare({ files: files.map(f => f.file) }); } catch (e) { return false; } };
function paintThumbs() {
  thumbs.innerHTML = '';
  files.forEach((f, i) => {
    const li = document.createElement('li'), img = document.createElement('img'), x = document.createElement('button');
    img.src = f.url; img.alt = 'Photo ' + (i + 1) + ': ' + f.file.name;
    x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1));
    x.addEventListener('click', () => { URL.revokeObjectURL(f.url); files.splice(i, 1); paintThumbs(); });
    li.append(img, x); thumbs.appendChild(li);
  });
  $('#send').textContent = files.length && canShareFiles() ? 'Send with photos' : 'Send to my DMs';
}
$('#files').addEventListener('change', e => {
  [...e.target.files].filter(f => /^image\//.test(f.type)).slice(0, 10 - files.length).forEach(file => files.push({ file, url: URL.createObjectURL(file) }));
  e.target.value = ''; paintThumbs();
});
ask.elements.biz.addEventListener('input', e => { if (e.target.value.trim()) { e.target.removeAttribute('aria-invalid'); $('#askerr').hidden = true; } });
function readAsk() {
  const v = n => (ask.elements[n].value || '').trim();
  return { biz: v('biz'), city: v('city'), notes: v('notes'), kind: (ask.querySelector('[name=kind]:checked') || {}).value || '' };
}
function askText(d) {
  return [`Hi Halal Food Guru! Collab request from ${d.biz}${d.city ? ' in ' + d.city : ''}.`, `Type: ${d.kind}`,
    d.notes ? `Notes: ${d.notes}` : '',
    files.length ? `I have ${files.length} photo${files.length > 1 ? 's' : ''} of the food to send you.` : '',
    'Sent from your website'].filter(Boolean).join('\n');
}
ask.addEventListener('submit', e => {
  e.preventDefault();
  const d = readAsk(), err = $('#askerr'), el = ask.elements.biz;
  el.setAttribute('aria-invalid', String(!d.biz));
  if (!d.biz) { err.hidden = false; err.textContent = 'Add the restaurant or brand name so I know who you are.'; el.focus(); return; }
  err.hidden = true;
  const body = askText(d);
  if (files.length && canShareFiles()) {
    navigator.share({ files: files.map(f => f.file), title: 'Collab: ' + d.biz, text: body }).catch(er => {
      if (er && er.name === 'AbortError') return;
      Order.copy(body); UI.toast('Copied. Paste it in the DM and attach your photos there.', 3600); Order.open('https://ig.me/m/' + C.ig, true);
    });
    return;
  }
  Order.copy(body);
  UI.toast(files.length ? 'Copied. Paste it in the DM and attach your photos there.' : 'Copied. Paste it in the DM that opens.', 3600);
  Order.open('https://ig.me/m/' + C.ig, true);
});

/* 5. page machinery */
UI.bar($('.bar'), '#closer, footer');
window.__site = { openList, step, files, get order() { return order.map(c => C.spots[+c.dataset.i].name); } };
