/* Horizon Health: the logo opening, live open status, the services rail, reveals. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const SVGNS = 'http://www.w3.org/2000/svg';

/* 1. the opening, about 2.3 s: the stethoscope draws itself, the sun rises over its arc and throws its rays,
   HORIZON then HEALTH rise letter by letter, a heartbeat line runs through the wordmark, a light sweep, and the
   logo glides into the header. Plays once per visit; tap or any key skips; reduced motion skips it. */
const sign = $('#sign');
const ecg = {
  type: 'custom', at: 1.12, dur: .62,
  run(ctx, b) {
    // a heartbeat trace in the gap between HORIZON and HEALTH, drawn as a moving comet with a faint trail
    const d = 'M560 323 H880 L902 300 L924 340 L950 232 L978 408 L1004 323 H1040 L1056 312 L1072 323 H1585';
    const mkp = (a) => { const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); p.setAttribute('fill', 'none');
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); for (const k in a) p.setAttribute(k, a[k]); ctx.S.fx.appendChild(p); ctx.temp(p); return p; };
    const trail = mkp({ stroke: '#CD2130', 'stroke-width': 8, 'stroke-dasharray': '1 1', opacity: 0 });
    const head = mkp({ stroke: '#CD2130', 'stroke-width': 15, 'stroke-dasharray': '.16 1.2', opacity: 0 });
    ctx.animate(trail, [{ opacity: .35, strokeDashoffset: 1 }, { opacity: .35, strokeDashoffset: 0, offset: .8 }, { opacity: 0, strokeDashoffset: 0 }], { at: b.at, dur: b.dur + .2, ease: 'cubic-bezier(.45,.05,.35,1)' });
    ctx.animate(head, [{ opacity: 1, strokeDashoffset: .16 }, { opacity: 1, strokeDashoffset: -.86, offset: .85 }, { opacity: 0, strokeDashoffset: -1 }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.45,.05,.35,1)' });
    return b.at + b.dur + .2;
  }
};
Sign.intro(sign, LOGO, {
  mount: { label: 'Horizon Health', glow: false },
  exit: 'lift',
  stageWidth: Math.min(innerWidth * .8, 640),
  handoff: { at: 1.78, dur: .52 },
  beats: [
    { type: 'trace', target: 'steth', at: 0, dur: .62 },
    { type: 'trace', target: 'arc', at: .32, dur: .4 },
    { type: 'fill', target: 'steth', at: .52, dur: .3 },
    { type: 'fill', target: 'arc', at: .62, dur: .25 },
    { type: 'rise', target: 'sun', at: .3, dur: .7, dy: 150, ease: 'cubic-bezier(.2,.8,.2,1)' },
    { type: 'pop', target: 'rays', at: .72, dur: .42, stagger: .05, from: .2, over: 1.12 },
    { type: 'particles', from: 'sun', shape: 'dot', count: 10, color: ['#FDCD1A', '#FFE680'], at: .8, dur: .3, speed: 260, gravity: -60, size: 9, life: .8, spread: 140, opacity: .8 },
    { type: 'rise', target: 'horizon', at: .62, dur: .48, stagger: .045, dy: 70, ease: 'cubic-bezier(.2,.8,.25,1)' },
    { type: 'rise', target: 'health', at: .84, dur: .48, stagger: .045, dy: 70, ease: 'cubic-bezier(.2,.8,.25,1)' },
    ecg,
    { type: 'sweep', at: 1.5, dur: .5 }
  ],
  onDone: () => { document.documentElement.classList.add('intro-done'); }
});

/* 2. walk-in status, live, in Dearborn time */
const walkinText = s => s.open ? 'Open now until ' + s.text.replace('Open now until ', '') + '. Walk-ins welcome.' : s.text + '. Book online anytime.';
Hours.live(s => {
  $$('[data-dot]').forEach(d => d.classList.toggle('is-open', s.open));
  $$('[data-walkin]').forEach(el => { el.textContent = walkinText(s); });
  $$('[data-open-now]').forEach(el => { el.textContent = s.text; });
}, C.hours, C.tz, C.holidays);
const wk = Hours.week(C.hours, C.tz, C.holidays);
$('#hours').innerHTML = wk.map(d => `<tr${d.today ? ' class="today"' : ''}><td>${d.day}${d.today ? ' (today)' : ''}</td><td>${d.text}</td></tr>`).join('');

/* 3. services rail with dots on phones */
UI.rail($('#svc-rail'), $('#svc-dots'));

/* 4. phone bar hides at the closing CTA and footer */
UI.bar($('.bar'), '#closer, footer');

/* 5. reveals: everything is visible by default; entering adds a short rise (never starts from empty) */
(() => {
  if (UI.RM() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const i = +getComputedStyle(e.target).getPropertyValue('--i') || 0;
    e.target.animate([{ opacity: .5, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }), { threshold: .08 });
  // only below the first screen, so nothing in view at load jumps
  $$('[data-rise]').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
})();

document.getElementById('year').textContent = new Date().getFullYear();
