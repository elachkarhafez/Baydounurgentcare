/* Pizzarté. The engine (window.Prime) gives the machinery; the choreography, the copy and the one idea are this site's. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. the opening: their oven sign catches. On the black tile the letters are drawn as cold outlines, then light up one by
   one from the P while embers rise from under them; the accent on the E pops on last like a flick of flame, a warm
   sweep crosses, the tile wall lifts and the lit sign settles on the oven in the hero. Tap the sign to switch it off. */
const sign = $('#sign'), vb = LOGO.viewBox, base = vb[1] + vb[3] + 30;
const ember = x => ({ type: 'particles', from: [vb[0] + vb[2] * x, base], shape: 'spark', count: 9, color: ['#EE7B28', '#FFC66B', '#F6F1E1'], at: .34 + x * .42, dur: .7, angle: -90, spread: 50, speed: 760, gravity: -160, size: 30, life: .9, seed: 3 + Math.round(x * 10) });
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glowColors: { pizz: '#FFE2B0', arte: '#FFE2B0', accent: '#EE7B28' } },
  exit: 'lift',
  handoff: { at: 1.52, dur: .5 },
  beats: [
    { type: 'trace', target: ['pizz', 'arte'], at: 0, dur: .5, stagger: .05 },
    { type: 'ignite', target: ['pizz', 'arte'], at: .38, stagger: .068 },
    ember(.12), ember(.38), ember(.64), ember(.9),
    { type: 'pop', target: 'acc', at: 1.0, from: .1, over: 1.35 },
    { type: 'ignite', target: 'acc', at: 1.02 },
    { type: 'stutter', target: 'E', at: 1.12 },
    { type: 'sweep', at: 1.18 }
  ],
  onDone: () => Sign.live(sign, { toggle: true, pointerGlow: true, flicker: !still, flickerParts: 'accent', label: 'Pizzarté sign. Tap to switch it off and on' })
});

/* 2. the hero sequence: six frames from their own reels, dough to slice, crossfading with a slow push in */
(() => {
  const F = $('#seq-f'), T = $('#seq-t'), cap = $('#seq-c'), num = $('#seq-n');
  F.innerHTML = C.seq.map((s, i) => `<img src="${s[0]}" alt="${UI.esc ? UI.esc(s[2]) : s[2]}" width="720" height="540" decoding="async">`).join('');
  T.innerHTML = C.seq.map((s, i) => `<button type="button" aria-label="Step ${i + 1}: ${s[1]}"></button>`).join('');
  const imgs = $$('img', F), ticks = $$('button', T);
  let i = -1, timer = 0, seen = false;
  const show = n => {
    i = (n + C.seq.length) % C.seq.length;
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    ticks.forEach((b, k) => b.setAttribute('aria-current', k === i));
    cap.textContent = C.seq[i][1]; num.textContent = i + 1;
  };
  const play = () => { clearInterval(timer); if (!still && seen && !document.hidden) timer = setInterval(() => show(i + 1), 2600); };
  ticks.forEach((b, k) => b.addEventListener('click', () => { show(k); play(); }));
  new IntersectionObserver(e => { seen = e[0].isIntersecting; play(); }, { threshold: .35 }).observe(F);
  document.addEventListener('visibilitychange', play);
  show(0);
})();

/* 3. Thursday, on Beirut time */
(() => {
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: C.tz, weekday: 'short' }).format(new Date()));
  const n = (C.deal.weekday - wd + 7) % 7, st = $('#thu-state'), w = $('#thu-when');
  if (n === 0) { st.textContent = 'It\'s Thursday'; st.classList.add('today'); w.textContent = 'That\'s today, at all three counters.'; }
  else w.textContent = n === 1 ? 'That\'s tomorrow.' : 'Next one is in ' + n + ' days.';
})();

/* 4. the pinsa names, straight off their poster */
$('#pinsa-names').innerHTML = C.pinsa.map(n => `<li>${n}</li>`).join('') + '<li class="more">and more</li>';

/* 5. find your counter: pick one, the slab and the map link follow, and the choice is remembered */
(() => {
  const tabs = $('#tabs'), name = $('#slab-n'), go = $('#slab-go'), KEY = 'pizzarte:counter';
  $('#slab-pin').href = C.bioPin;
  tabs.innerHTML = C.counters.map(c => `<button type="button" role="tab" id="tab-${c.id}" aria-controls="slab" aria-selected="false" tabindex="-1"><small>${c.where}</small>${c.name.replace(/^the /, 'The ')}</button>`).join('');
  const B = $$('button', tabs);
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  const pick = (k, user) => {
    const c = C.counters[k];
    B.forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; });
    name.textContent = c.name.replace(/^the /, 'The ');
    go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.q);
    go.setAttribute('aria-label', 'Open ' + c.name + ' in Google Maps');
    $('#slab').setAttribute('aria-labelledby', 'tab-' + c.id);
    if (user) { name.classList.remove('swap'); void name.offsetWidth; name.classList.add('swap'); try { localStorage.setItem(KEY, c.id); } catch (e) {} }
  };
  B.forEach((b, k) => {
    b.addEventListener('click', () => pick(k, true));
    b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (k + d + B.length) % B.length; pick(n, true); B[n].focus(); e.preventDefault(); } });
  });
  pick(Math.max(0, C.counters.findIndex(c => c.id === saved)));
})();

/* 6. links from CONFIG, smooth in-page jumps (in JS only: CSS scroll-behavior confuses the intro QA), page machinery */
$$('[data-toters]').forEach(a => a.href = C.toters);
$$('[data-noknok]').forEach(a => a.href = C.noknok);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: still ? 'auto' : 'smooth' });
}));
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
