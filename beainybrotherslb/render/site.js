/* Beainy Brothers. Opening: "back to back". The two white B's draw from opposite sides and slide in to meet,
   the red B is cut in between them top to bottom like a clipper pass, hair clippings fall from the seam,
   a light sweep, then the curtain splits down the middle (the seam) and the mark lands in the hero. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;

const sign = $('#sign');
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#ffffff', strokeWidth: 1.6 },
  exit: 'split',
  handoff: { at: 2.0, dur: .55 },
  beats: [
    { type: 'trace', target: 'outer', at: 0, dur: .8, stagger: 0 },
    { type: 'custom', at: 0, run(ctx) {
      const w = ctx.vb[2] * .22;
      ctx.animate(ctx.S.parts.bl.g, [{ translate: `${-w}px 0px`, opacity: .2 }, { translate: '0px 0px', opacity: 1 }], { at: 0, dur: .95, ease: 'cubic-bezier(.2,.8,.2,1)' });
      ctx.animate(ctx.S.parts.br.g, [{ translate: `${w}px 0px`, opacity: .2 }, { translate: '0px 0px', opacity: 1 }], { at: 0, dur: .95, ease: 'cubic-bezier(.2,.8,.2,1)' });
      return .95;
    } },
    { type: 'fill', target: 'outer', at: .7, dur: .4 },
    { type: 'custom', at: .95, run(ctx) {
      const g = ctx.S.parts.mid.g;
      ctx.animate(g, [{ opacity: 1, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0% 0)' }], { at: .95, dur: .5, ease: 'cubic-bezier(.6,0,.2,1)' });
      ctx.animate(ctx.S.parts.mid.lit, [{ opacity: 1 }, { opacity: 1 }], { at: .95, dur: .5 });
      return 1.45;
    } },
    { type: 'particles', from: 'mid', shape: 'spark', count: 26, color: ['#928F8E', '#B9B6B5', '#FFFFFF'], angle: 90, spread: 80, speed: 120, gravity: 260, size: 5, life: .9, dur: .5, at: 1.0 },
    { type: 'sweep', at: 1.5, dur: .5 }
  ]
});

/* reels rail */
const play = '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z"/></svg>';
const eye = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/></svg>';
$('#rail').innerHTML = C.reels.map((r, i) => `<button type="button" class="reel" data-i="${i}" aria-label="Play reel: ${UI.esc(r.en)}, ${r.views} views">
  <img src="media/reels/${r.id}.jpg" alt="" width="432" height="768" loading="lazy">
  <span class="play">${play}</span>
  <span class="meta"><span class="v">${eye}${r.views} views</span><span class="c">${UI.esc(r.cap)}</span><span class="e">${UI.esc(r.en)}</span></span>
</button>`).join('');
UI.rail($('#rail'), $('#dots'));
$('#dots').insertAdjacentHTML('afterend', '<p class="views-note">View counts as shown on Instagram, December 2026.</p>');

/* player */
const P = UI.sheet($('#player'), { onClose: () => { vid.pause(); } });
const vid = $('[data-pl-video]'), prog = $('[data-pl-prog]');
let cur = 0;
function load(i) {
  cur = (i + C.reels.length) % C.reels.length; const r = C.reels[cur];
  $('[data-pl-cap]').textContent = r.cap; $('[data-pl-en]').textContent = r.en;
  $('[data-pl-views]').textContent = `${cur + 1} / ${C.reels.length} · ${r.views} views`;
  vid.poster = `media/reels/${r.id}.jpg`; vid.src = `media/reels/${r.id}.mp4`;
  vid.muted = false; const p = vid.play(); if (p) p.catch(() => { vid.muted = true; vid.play().catch(() => {}); });
}
vid.addEventListener('timeupdate', () => { prog.style.width = (vid.duration ? vid.currentTime / vid.duration * 100 : 0) + '%'; });
vid.addEventListener('ended', () => load(cur + 1));
vid.addEventListener('click', () => vid.paused ? vid.play() : vid.pause());
$$('.reel').forEach(b => b.addEventListener('click', () => { P.open(b); load(+b.dataset.i); }));
$('[data-pl-prev]').addEventListener('click', () => load(cur - 1));
$('[data-pl-next]').addEventListener('click', () => load(cur + 1));

/* hero clips: pause when off screen, none under reduced motion */
const clips = $$('.clip video');
if (UI.RM()) clips.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
else { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())); clips.forEach(v => io.observe(v)); }

/* the hours slides play in order, like their own three-slide reel */
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: .35 }).observe($('#slides'));

/* open now, Beirut time. Only the hours are posted, not the days off, so the text says so */
function now() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: C.tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const h = +parts.find(p => p.type === 'hour').value % 24, m = +parts.find(p => p.type === 'minute').value, t = h + m / 60;
  const open = t >= C.open[0] && t < C.open[1];
  const el = $('[data-now]');
  el.textContent = open ? 'Inside our hours now, till 8 PM' : (t < C.open[0] ? 'Doors open at 9 AM today' : 'Closed for tonight, back at 9 AM');
  el.parentElement.classList.toggle('open', open);
}
now(); setInterval(now, 60000);

UI.bar($('.bar'), '#closer, footer');
UI.reveal();
