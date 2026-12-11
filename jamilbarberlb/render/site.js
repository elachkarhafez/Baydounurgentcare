/* Jamil Barber. The opening lights the wordmark like the warm LED line lights in the shop ceiling; the page's one idea is the two chairs. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const RM = UI.RM();

/* 2. the arched mirror: photos from his reels change like looking into the shop's arch mirrors */
let mirrorOn = false;
function startMirror() {
  if (mirrorOn || RM) return; mirrorOn = true;
  const imgs = $$('.mirror-glass img'); let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    imgs[i].classList.remove('on'); i = (i + 1) % imgs.length;
    if (imgs[i].loading === 'lazy') imgs[i].loading = 'eager';
    imgs[i].classList.add('on');
  }, 4200);
}
setTimeout(startMirror, 3000);

/* 1. the opening: JAMIL draws in like an LED tube being bent, buzzes on, BARBER rises in his sunset orange, a light sweep, the curtain splits */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: true, glass: true, glowColors: { word: '#e6e0bf', sub: '#f69132' }, strokeColor: '#e6e0bf', strokeWidth: 2.2 },
  exit: 'split',
  handoff: { at: 2.0, dur: .5 },
  beats: [
    { type: 'trace', target: 'word', at: 0, dur: .75, stagger: .09, order: 'x' },
    { type: 'ignite', target: 'word', at: .7, stagger: .07, order: 'x' },
    { type: 'particles', from: 'word', shape: 'spark', count: 18, color: ['#e6e0bf', '#ffffff', '#f69132'], at: .78, dur: .35, spread: 160, speed: 120, gravity: 260, size: 6, life: .7, seed: 4 },
    { type: 'stutter', target: 'M', at: 1.05 },
    { type: 'rise', target: 'sub', at: 1.1, dur: .4, stagger: .05, dy: 24 },
    { type: 'fill', target: 'sub', at: 1.15, stagger: .05 },
    { type: 'sweep', at: 1.55, dur: .45 }
  ],
  onDone: () => { Sign.live(sign, { flickerParts: 'word', toggle: false, every: 6 }); startMirror(); }
});


/* 3. the two chairs: pick a barber, a cut and a day; the WhatsApp message builds itself */
const st = { chair: 'jamil', cut: C.cuts[0], day: C.days[0], name: '' };
const chips = (el, list, key) => {
  el.innerHTML = list.map(v => `<button type="button" class="chip" aria-pressed="${v === st[key]}">${UI.esc(v)}</button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    st[key] = b.textContent; $$('.chip', el).forEach(c => c.setAttribute('aria-pressed', c === b)); render();
  });
};
chips($('#cuts'), C.cuts, 'cut');
chips($('#days'), C.days, 'day');
$$('.seat').forEach(s => s.addEventListener('click', () => {
  st.chair = s.dataset.chair;
  $$('.seat').forEach(x => { const on = x === s; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
  render();
}));
$('.seats').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault(); const next = $$('.seat').find(x => !x.classList.contains('is-on')); next.click(); next.focus();
});
$('#nm').addEventListener('input', e => { st.name = e.target.value.trim(); render(); });
function render() {
  const ch = C.chairs[st.chair];
  const cut = st.cut === 'Something from a reel' ? 'a cut I saw in one of your reels' : st.cut.toLowerCase();
  const day = st.day === 'This week' ? 'sometime this week' : st.day.toLowerCase();
  const msg = `Hi ${ch.name}${st.name ? ', it\'s ' + st.name : ''}. I'd like to book ${cut === 'cut + beard' ? 'a cut and beard' : cut === 'fade' ? 'a fade' : cut === 'italian beard' ? 'an Italian beard' : cut === 'modern mullet' ? 'a modern mullet' : cut} ${day}. What times do you have?`;
  $('#msg').textContent = msg;
  $('#toName').textContent = ch.name;
  const a = $('#send'); a.href = 'https://wa.me/' + ch.wa + '?text=' + encodeURIComponent(msg); a.textContent = 'Send to ' + ch.name;
}
render();

/* 4. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer, #chairs .btn-wide');
UI.reveal();
