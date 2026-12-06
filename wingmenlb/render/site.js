/* Wingmen: the page is their front page, because every sauce they run is announced like news and fans vote sauces back by DM. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

/* 1. the opening: the two drumsticks draw in red, fill with glaze and drip, the ring of letters rises around them,
   WINGMEN pops in, a shine crosses, then the badge flies to its spot on the masthead */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: 'Wingmen, sauced to perfection', glow: false, strokeColor: '#DF031D', strokeWidth: 1.2 },
  exit: 'lift',
  handoff: { at: 1.85, dur: .5 },
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .65, stagger: .12 },
    { type: 'fill', target: 'mark', at: .5, stagger: .1 },
    { type: 'particles', from: 'mark', shape: 'dot', count: 14, color: ['#DF031D', '#D57A20', '#F8BE1C'], angle: 90, spread: 30, speed: 40, gravity: 260, size: 3, life: .9, at: .7, dur: .5, seed: 7 },
    { type: 'rise', target: 'ring', at: .7, stagger: .025, dy: 8 },
    { type: 'pop', target: 'word', at: 1.0, stagger: .06 },
    { type: 'pop', target: 'dots', at: 1.35 },
    { type: 'particles', from: 'word', shape: 'spark', count: 12, color: ['#F8BE1C', '#DF031D'], angle: -90, spread: 120, speed: 90, at: 1.3, dur: .25, seed: 3 },
    { type: 'sweep', at: 1.45 }
  ]
});

/* 2. small page bits drawn from the brand */
const star = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1;
  return (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1);
}).join('') + 'Z';
$$('.burst-p').forEach(p => p.setAttribute('d', star(18, 50, 41)));
$$('.liner span').forEach(s => { s.textContent = Array(14).fill('Wingmen').join('  '); });

/* 3. the press: pick a sauce, the old page slides off and the new one is printed */
const E = C.editions, tabs = $('.tabs'), paper = $('#paper');
let cur = 0;
tabs.innerHTML = E.map((e, i) => `<button class="tab${e.live ? '' : ' gone'}" role="tab" type="button" aria-selected="${i === 0}" aria-controls="paper" data-i="${i}">${UI.esc(e.name)}${i === 0 ? '<span class="dot" aria-hidden="true"></span>' : ''}</button>`).join('');
const chars = s => [...s].map((c, i) => c === ' ' ? ' ' : `<span class="ch" style="--i:${i}">${UI.esc(c)}</span>`).join('');
function render(e) {
  paper.innerHTML = `
    <div class="p-mast"><b>Wingmen</b><span>Edition 12/26 · Metn</span></div>
    <p class="p-status${e.live ? '' : ' gone'}">${UI.esc(e.status)}</p>
    <h3 class="p-head" aria-label="${UI.esc(e.name)}"><span aria-hidden="true">${chars(e.name)}</span></h3>
    <div class="p-grid">
      <div class="p-photo"><img src="${e.photo}" alt="${UI.esc(e.alt)}" width="720" height="900"></div>
      <p class="p-deck">${UI.esc(e.deck)}</p>
      <blockquote class="p-quote">${UI.esc(e.quote)}<small>${UI.esc(e.who)}</small></blockquote>
      <div class="p-acts"><a class="btn btn-red" href="#slip">${e.live ? 'Put it on my order' : 'Ask for the comeback'}</a>
      <a class="btn btn-line" href="https://www.instagram.com/p/${e.src}/" target="_blank" rel="noopener">See the post</a></div>
    </div>`;
}
function print(i, first) {
  cur = i;
  $$('.tab', tabs).forEach((t, j) => t.setAttribute('aria-selected', i === j));
  const go = () => {
    render(E[i]);
    paper.classList.remove('out', 'printing', 'in');
    void paper.offsetWidth;
    if (!first) paper.classList.add('in', 'printing');
    slipUpdate();
  };
  if (first || UI.RM()) return go();
  paper.classList.add('out');
  setTimeout(go, 300);
}
tabs.addEventListener('click', ev => { const b = ev.target.closest('.tab'); if (b && +b.dataset.i !== cur) print(+b.dataset.i); });
tabs.addEventListener('keydown', ev => {
  if (!/Arrow(Left|Right)/.test(ev.key)) return;
  const n = (cur + (ev.key === 'ArrowRight' ? 1 : -1) + E.length) % E.length; print(n); $$('.tab', tabs)[n].focus();
});

/* 4. the order slip: becomes a classified, copied on send, then Instagram DM opens */
const S = { what: new Set(['Wings']), sides: new Set() }, form = $('#slip'), msgEl = $('#msg'), send = $('#send');
const chipRow = (el, list, set) => {
  el.innerHTML = list.map(x => `<button type="button" class="chip" aria-pressed="${set.has(x)}">${UI.esc(x)}</button>`).join('');
  el.addEventListener('click', ev => {
    const b = ev.target.closest('.chip'); if (!b) return;
    const v = b.textContent; set.has(v) ? set.delete(v) : set.add(v);
    b.setAttribute('aria-pressed', set.has(v)); slipUpdate();
  });
};
chipRow($('#what'), C.what, S.what);
chipRow($('#sides'), C.sides, S.sides);
function message() {
  const e = E[cur], name = form.name.value.trim(), area = form.area.value.trim(), L = [];
  if (e.live) {
    L.push('Hi Wingmen! Order from your website:');
    const w = [...S.what];
    L.push((w.length ? w.join(' + ') : 'Wings') + ' in ' + e.name);
    if (S.sides.size) L.push('On the side: ' + [...S.sides].join(', '));
  } else {
    L.push('Hi Wingmen! Please bring back ' + e.name + '.');
    L.push('Count me in the comeback vote.');
  }
  if (name) L.push('Name: ' + name);
  if (area) L.push((e.live ? 'Deliver to: ' : 'From: ') + area);
  return L.join('\n');
}
function slipUpdate() {
  const e = E[cur];
  $('#slip-sauce').textContent = e.live ? e.name : 'Comeback request';
  $$('fieldset', form).forEach(f => { f.hidden = !e.live; });
  send.textContent = e.live ? 'Send it to @wingmen.lb' : 'Send the request';
  msgEl.textContent = message();
  $('.classified').classList.remove('sent');
}
form.addEventListener('input', slipUpdate);
form.addEventListener('submit', ev => ev.preventDefault());
function copy(t) {
  try { navigator.clipboard.writeText(t); } catch (e) { /* fall back below */ }
  try {
    const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove();
  } catch (e) { /* the message is still on screen */ }
}
send.addEventListener('click', () => {
  copy(message());
  $('.classified').classList.add('sent');
  UI.toast('Copied. Paste it in the chat with @wingmen.lb');
});

print(0, true);

/* 5. kitchen clips play only while on screen */
const io = new IntersectionObserver(es => es.forEach(x => {
  const v = x.target;
  if (x.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: .5 });
$$('.clip video').forEach(v => io.observe(v));
UI.rail($('#rail'), $('#dots'));

UI.bar($('.bar'), '#closer, footer');
UI.reveal();
