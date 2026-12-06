/* Bakeaholic by Nora. The engine (window.Prime) gives the machinery; the piping, the switch and the copy are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM();
const LOGO = /*PARTS*/;
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
const hello = 'Hi Nora! ';

/* ---------- 1. who decorates: one switch for the whole page ---------- */
let who = 'nora', touched = false, demo = [];
function paintWho() {
  document.documentElement.dataset.who = who;
  $$('[data-pair]').forEach(sec => {
    const p = C.pairs[sec.dataset.pair][who];
    $$('[data-who]', sec).forEach(b => b.setAttribute('aria-checked', String(b.dataset.who === who)));
    $('[data-name]', sec).textContent = p.name;
    $('[data-line]', sec).textContent = p.line;
    const a = $('[data-cta]', sec); a.textContent = p.cta; a.href = wa(hello + 'I’d like to pre-order ' + p.ask + '.');
  });
}
function setWho(w, byUser) {
  if (byUser) { touched = true; demo.forEach(clearTimeout); }
  if (w === who) return; who = w; paintWho();
}
$$('.switch').forEach(sw => {
  sw.addEventListener('click', e => { const b = e.target.closest('[data-who]'); if (b) setWho(b.dataset.who, true); });
  sw.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault(); setWho(who === 'nora' ? 'you' : 'nora', true); $('[data-who="' + who + '"]', sw).focus();
  });
});
$$('.win').forEach(w => w.addEventListener('click', () => setWho(who === 'nora' ? 'you' : 'nora', true)));
paintWho();
/* show the idea once after the opening: flip to the kit and back, unless the visitor has already touched it */
const showOff = () => {
  const st = $('#sticker');
  if (!window.__intro) st.classList.add('draw');            // no opening this visit: the ring draws itself once instead
  requestAnimationFrame(() => st.classList.add('ready'));
  if (RM) return;
  demo = [setTimeout(() => { if (!touched && scrollY < 200) setWho('you'); }, 1900), setTimeout(() => { if (!touched) setWho('nora'); }, 4300)];
};

/* ---------- 2. the opening: her script is piped on like royal icing, sprinkles fall, the lid lifts ---------- */
const sign = $('#sign');
const pipe = (id, at, dur) => ({ type: 'custom', at, run(c) {
  const x = c.S.parts[id];
  c.animate(x.g, [{ clipPath: 'inset(-40% 100% -40% -6%)' }, { clipPath: 'inset(-40% -6% -40% -6%)' }], { at, dur, ease: 'cubic-bezier(.45,.05,.3,1)' });
  return at + dur;
} });
/* the rest of her sticker (disc, ring, the two arcs of caps) rides along with the script on the curtain */
const NS = 'http://www.w3.org/2000/svg';
const mk = (n, a, par) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); par && par.appendChild(e); return e; };
const stickerBeat = { type: 'custom', at: 0, run(c) {
  const [vx, vy, vw, vh] = c.vb, cx = vx + vw / 2, cy = vy + vh / 2, D = vw / .84, u = D / 300, svg = c.svg;
  const g = mk('g', { class: 'st-tmp' }); svg.insertBefore(g, svg.firstChild); c.temp(g);
  mk('circle', { cx, cy, r: 150 * u, fill: '#8EA08A' }, g);
  const ring = mk('circle', { cx, cy, r: 142 * u, fill: 'none', stroke: '#FCEDDF', 'stroke-width': 1.6 * u, pathLength: 1, 'stroke-dasharray': 1, transform: `rotate(-90 ${cx} ${cy})` }, g);
  const arc = (id, r, sweep) => mk('path', { id, d: `M ${cx - r * u} ${cy} A ${r * u} ${r * u} 0 0 ${sweep} ${cx + r * u} ${cy}`, fill: 'none' }, g);
  arc('stA', 100, 1); arc('stB', 122, 0);
  const txt = (href, s, size, ls) => { const t = mk('text', { fill: '#FCEDDF', 'font-family': "'Bodoni Moda',serif", 'font-weight': 700, 'font-size': size * u, 'letter-spacing': ls + 'em' }, g); const tp = mk('textPath', { href, startOffset: '50%', 'text-anchor': 'middle' }, t); tp.textContent = s; return t; };
  const t1 = txt('#stA', 'BY NORA', 21, .2), t2 = txt('#stB', 'FOOD & CO.', 16.5, .24);
  c.animate(ring, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at: .05, dur: 1.2, ease: 'cubic-bezier(.5,0,.2,1)' });
  c.animate(t1, [{ opacity: 0 }, { opacity: 1 }], { at: 1.0, dur: .35, ease: 'ease-out' });
  c.animate(t2, [{ opacity: 0 }, { opacity: 1 }], { at: 1.12, dur: .35, ease: 'ease-out' });
  return 1.5;
} };
const SPR = ['#D01410', '#58B304', '#FFFFFF', '#F6D6CC'];
Sign.intro(sign, LOGO, {
  mount: { label: 'Bakeaholic', glow: false, stroke: false },
  exit: 'lift', handoff: { at: 1.55, dur: .5 },
  beats: [
    stickerBeat,
    pipe('bake', .08, .52),
    { type: 'particles', from: 'bake', shape: 'dot', count: 9, color: SPR, at: .2, dur: .4, angle: 90, spread: 70, speed: 120, gravity: 900, size: 13, life: .7 },
    pipe('a', .58, .2),
    pipe('holic', .76, .56),
    { type: 'particles', from: 'holic', shape: 'dot', count: 11, color: SPR, at: .86, dur: .44, angle: 90, spread: 70, speed: 120, gravity: 900, size: 13, life: .7 },
    /* the icing settles: a soft squeeze through the whole word */
    { type: 'custom', at: 1.3, run(c) {
      c.pick('word').forEach((x, k) => c.animate(x.lit, [{ scale: '1 1' }, { scale: '1.03 .95', offset: .4 }, { scale: '1 1' }], { at: 1.3 + k * .04, dur: .26, ease: 'ease-out' }));
      return 1.6;
    } },
    { type: 'sweep', at: 1.22, dur: .45 }
  ],
  onDone: showOff
});

/* ---------- 3. the Christmas list ---------- */
$('#rail').innerHTML = C.list.map(it => `<article class="card">
  <img src="media/p/${it.id}.webp" width="${it.w}" height="${it.h}" style="aspect-ratio:${it.w}/${it.h}" alt="${esc(it.alt)}" loading="lazy">
  <h3>${esc(it.name)}</h3>
  <p>“${esc(it.quote)}”</p>
  <a href="${wa(hello + 'I’d like to ask about ' + it.ask + '.')}" target="_blank" rel="noopener">Ask for these on WhatsApp</a>
</article>`).join('');
UI.rail($('#rail'), $('#dots'));
$('#chips').innerHTML = C.year.map((n, i) => `<li data-reveal style="--d:${(i * .05).toFixed(2)}s">${esc(n)}</li>`).join('');
$$('[data-wa]').forEach(a => { a.href = wa(hello + 'I’d like to place a pre-order.'); });

/* ---------- 4. the season line, on Beirut time ---------- */
(function season() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: C.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
  const days = Math.round((Date.UTC(p[0], 11, 25) - Date.UTC(p[0], p[1] - 1, p[2])) / 864e5);
  const on = days >= 0 && days <= 45;
  $$('[data-season]').forEach(e => { e.textContent = on ? 'Christmas orders are open' : 'Pre-orders only'; });
  $$('[data-days]').forEach(e => { e.textContent = !on ? '' : days === 0 ? 'It’s Christmas Day.' : days === 1 ? 'One day to Christmas.' : days + ' days to Christmas.'; });
})();

/* ---------- 5. page machinery ---------- */
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
