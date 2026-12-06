/* SNACK'D: the page is their bag being pack'd for someone. The engine (window.Prime) gives the machinery. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const INK = '#181818', TICK = '#C4161C';
const NS = 'http://www.w3.org/2000/svg';

/* the dry-brush strokes printed on their bag, drawn here once and used as a background on the paper sections */
(() => {
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='r' x='-30%' y='-30%' width='160%' height='160%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='.03 .7' numOctaves='2' seed='11'/><feDisplacementMap in='SourceGraphic' scale='16' xChannelSelector='R' yChannelSelector='G'/></filter>" +
    "<g filter='url(#r)' stroke='" + INK + "' fill='none'><path d='M78 -30L150 138' stroke-width='27'/><path d='M138 -30L230 62' stroke-width='42'/>" +
    "<path d='M104 6L140 108' stroke-width='4' stroke-dasharray='22 7 40 5' transform='translate(-22 6)'/><path d='M168 96L196 190' stroke-width='11' stroke-dasharray='40 6 30 4'/></g></svg>";
  document.documentElement.style.setProperty('--brush', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
})();

/* 1. the opening, on bag paper: a brush stroke swipes across like the print on their bag, the stencil letters are
   stamped on one by one with ink specks, the D lands, then the red apostrophe drops in, knocks the D and splats.
   A shine, then the paper lifts away like a bag being picked up and the logo settles on the bag front. */
const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, stroke: false },
  exit: 'lift',
  handoff: { at: 1.62, dur: .5 },
  beats: [
    { type: 'custom', at: 0, run(c) {
      const [x, y, w, h] = c.vb, g = document.createElementNS(NS, 'g');
      const mk = (d, sw, at, dur) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.setAttribute('pathLength', 1); p.setAttribute('fill', 'none'); p.setAttribute('stroke', INK);
        p.setAttribute('stroke-width', sw); p.setAttribute('stroke-dasharray', '1 1'); g.appendChild(p);
        c.animate(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { at, dur, ease: 'cubic-bezier(.5,0,.2,1)' });
      };
      const y0 = y + h * .78, y1 = y + h * .2;
      mk(`M${x - w * .08} ${y0}C${x + w * .3} ${y0 - h * .1} ${x + w * .7} ${y1 + h * .25} ${x + w * 1.08} ${y1}`, h * .5, 0, .5);
      mk(`M${x - w * .05} ${y0 + h * .34}C${x + w * .3} ${y0 + h * .2} ${x + w * .7} ${y1 + h * .58} ${x + w * 1.05} ${y1 + h * .36}`, h * .05, .08, .5);
      mk(`M${x - w * .02} ${y0 - h * .4}C${x + w * .3} ${y0 - h * .5} ${x + w * .6} ${y1 - h * .06} ${x + w * 1.02} ${y1 - h * .32}`, h * .035, .12, .45);
      c.svg.insertBefore(g, c.svg.firstChild); c.temp(g);
      c.animate(g, [{ opacity: .13 }, { opacity: .13, offset: .7 }, { opacity: 0 }], { at: 0, dur: 1.66, ease: 'linear' });
      return .6;
    } },
    { type: 'pop', target: 'word', at: .2, dur: .3, stagger: .09, from: 1.5, over: .94 },
    { type: 'particles', from: 'word', shape: 'dot', count: 30, color: INK, at: .22, dur: .55, size: 13, speed: 110, gravity: 0, spread: 360, life: .45, opacity: .55 },
    { type: 'pop', target: 'd', at: .72, dur: .3, from: 1.5, over: .94 },
    { type: 'rise', target: 'tick', at: .98, dur: .34, dy: -LOGO.viewBox[3] * .9, ease: 'cubic-bezier(.5,0,.6,1.5)' },
    { type: 'custom', at: 1.24, run(c) {
      c.animate(c.S.parts.D.g, [{ translate: '0px 0px', rotate: '0deg' }, { translate: '34px 0px', rotate: '4deg', offset: .35 }, { translate: '0px 0px', rotate: '0deg' }], { at: 1.24, dur: .34, ease: 'ease-out' });
      c.animate(c.S.parts.K.g, [{ translate: '0px 0px' }, { translate: '-14px 0px', offset: .35 }, { translate: '0px 0px' }], { at: 1.24, dur: .3, ease: 'ease-out' });
      return 1.58;
    } },
    { type: 'particles', from: 'tick', shape: 'dot', count: 12, color: [TICK, '#E33A2E'], at: 1.24, dur: .05, size: 30, speed: 620, gravity: 2600, angle: -90, spread: 170, life: .5 },
    { type: 'sweep', at: 1.3, dur: .42 }
  ]
});

/* 2. every hand-off is a real link: WhatsApp with a prefilled line, a call, Toters, the map */
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
$$('[data-wa]').forEach(a => { a.href = wa(C.hello); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
$$('[data-toters]').forEach(a => { a.href = C.orderUrl; });
$$('[data-maps]').forEach(a => { a.href = C.maps; });

/* 3. what I would feed...: their carousel as a picker. The slide swaps and the WhatsApp line is rewritten for that bag. */
(() => {
  const who = $('#who'), spread = $('#spread'), name = $('#who-name'), line = $('#feed-line'), link = $('#feed-wa');
  who.innerHTML = C.feed.map((f, i) => `<button type="button" data-i="${i}" aria-pressed="false">${UI.esc(f.who)}</button>`).join('');
  spread.innerHTML = C.feed.map((f, i) => `<img src="${f.img}" width="1080" height="902" alt="${UI.esc(f.alt)}"${i ? ' loading="lazy"' : ''}>`).join('');
  const imgs = [...spread.children], btns = [...who.children];
  link.target = '_blank'; link.rel = 'noopener';
  function pick(i) {
    const f = C.feed[i];
    btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    imgs.forEach((im, j) => { im.classList.toggle('is-on', j === i); im.setAttribute('aria-hidden', j !== i); });
    name.textContent = f.who; line.textContent = f.line;
    link.href = wa(`Hi SNACK'D! I'm feeding ${f.who}. I'd like the bag from your post: ${f.ask}.`);
  }
  who.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  pick(0);
})();

/* 4. what goes in the bag */
$('#inside-rail').innerHTML = C.inside.map(m => `<article class="card"><img src="${m.img}" alt="${UI.esc(m.alt)}" width="640" height="480" loading="lazy"><div><h3>${UI.esc(m.name)}</h3><p>${UI.esc(m.line)}</p></div></article>`).join('');
UI.rail($('#inside-rail'), $('#inside-dots'));
UI.rail($('#sauce-rail'), $('#sauce-dots'));

/* 5. open now, in Beirut time */
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.parentElement.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);

/* 6. page machinery: smooth scroll only on in-page link clicks, the phone bar, reveals */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
