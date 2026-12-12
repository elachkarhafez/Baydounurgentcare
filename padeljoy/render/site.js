/* PadelJoy: the club's 24-hour clock over two courts. Engine: Prime (Sign intro, UI sheets/rail/bar/reveal) + PJ store. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
/* the booking system: kit/booking (shared with the other clubs), PadelJoy's look on top */
const PJ = ClubKit.create(window.CLUB), PJAssistant = ClubAssistant.create(PJ, window.CLUB);
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } };

/* ---------------- 1. the opening: their ball breaks the net, like the end of their smash reel ---------------- */
const sign = $('#sign'), smash = $('#smash');
function heroVideo() {
  sign.classList.add('gone');
  if (!RM() && smash) { smash.play().catch(() => { }); }
}
const ballBeat = {
  type: 'custom', at: 1.02, run(c) {
    const fx = c.S.fx, g = svgEl('g', {}, fx); c.temp(g);
    // a drawn ball (lime felt, white seam) bounces once off the ring, then smashes into the net like the end of their reel
    const trail = svgEl('path', { d: 'M0 -40 L-320 -8 L-320 8 L0 40 Z', fill: '#A2FE05', opacity: 0, transform: 'rotate(-61)' }, g);
    const spin = svgEl('g', {}, g), ball = svgEl('g', {}, spin);
    svgEl('circle', { r: 58, fill: '#C8FF2E' }, ball);
    svgEl('circle', { r: 58, fill: 'none', stroke: '#86c900', 'stroke-width': 5 }, ball);
    svgEl('path', { d: 'M-46 -34 C-12 -12 -12 12 -46 34 M46 -34 C12 -12 12 12 46 34', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' }, ball);
    const P = (x, y, s, sx, sy, o) => ({ transform: `translate(${x}px,${y}px) scale(${sx || s},${sy || s})`, opacity: o == null ? 1 : o });
    c.animate(g, [P(-140, 560, .8, 0, 0, 0), P(160, 860, .85, .95, .75, 1), P(250, 820, .9), P(520, 330, 1.15)], { at: 1.02, dur: .44, ease: 'cubic-bezier(.45,0,.6,1)' });
    c.animate(spin, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(540deg)' }], { at: 1.02, dur: .7, ease: 'cubic-bezier(.2,.6,.3,1)' });
    c.animate(trail, [{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: .6 }], { at: 1.02, dur: .44 });
    c.animate(ball, [{ transform: 'scale(1)' }, { transform: 'scale(1.3,.72)', offset: .25 }, { transform: 'scale(.92,1.08)', offset: .55 }, { transform: 'scale(1)' }], { at: 1.46, dur: .3, ease: 'ease-out' });
    c.animate(trail, [{ opacity: .6 }, { opacity: 0 }], { at: 1.46, dur: .16 });
    c.animate(g, [{ opacity: 1 }, { opacity: 0 }], { at: 1.72, dur: .22 });
    c.pick(['netL', 'netR']).forEach(x => {
      const cx = (x.p.bbox[0] + x.p.bbox[2]) / 2, cy = (x.p.bbox[1] + x.p.bbox[3]) / 2, dx = (cx - 520) * .1, dy = (cy - 330) * .1 - 10;
      c.animate(x.g, [{ translate: '0px 0px' }, { translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, offset: .3 }, { translate: `${(-dx * .3).toFixed(1)}px ${(-dy * .3).toFixed(1)}px`, offset: .65 }, { translate: '0px 0px' }], { at: 1.46, dur: .48, ease: 'ease-out' });
    });
    return 1.95;
  }
};
const tagSpread = {
  type: 'custom', at: 1.0, run(c) {
    c.pick('tag').forEach((x, k) => {
      const cx = (x.p.bbox[0] + x.p.bbox[2]) / 2, dx = (500 - cx) * .55;
      c.animate(x.g, [{ opacity: 0, translate: `${dx.toFixed(1)}px 0px` }, { opacity: 1, translate: '0px 0px' }], { at: 1.0 + k * .012, dur: .6, ease: 'cubic-bezier(.16,1,.3,1)' });
    });
    return 1.75;
  }
};
Sign.intro(sign, LOGO, {
  mount: { label: 'PadelJoy, serving smiles', glass: false, hot: false, blur: 9, strokeWidth: 3.2, glowColors: { disc: '#0058E6', tag: '#0058E6' } },
  exit: 'split',
  stageWidth: Math.min(innerWidth * .8, 440),
  handoff: { at: 1.76, dur: .52 },
  beats: [
    { type: 'pop', target: 'disc', at: 0, dur: .45, from: .55, over: 1.04 },
    { type: 'fill', target: 'disc', at: 0, dur: .25 },
    { type: 'trace', target: 'ring', at: .08, dur: .55, stagger: .05 },
    { type: 'fill', target: 'ring', at: .55, dur: .22 },
    { type: 'trace', target: 'netL', at: .22, dur: .38, stagger: .014, order: 'x' },
    { type: 'trace', target: 'netR', at: .28, dur: .38, stagger: .014, order: 'reverse' },
    { type: 'fill', target: ['netL', 'netR'], at: .55, dur: .26, stagger: .006, order: 'center' },
    { type: 'ignite', target: 'padel', at: .6, stagger: .065, dur: .38 },
    { type: 'rise', target: 'padel', at: .6, stagger: .065, dur: .42, dy: 26 },
    { type: 'trace', target: 'joy', at: .8, dur: .4, stagger: .08 },
    { type: 'ignite', target: 'joy', at: 1.0, stagger: .07, dur: .34 },
    tagSpread,
    ballBeat,
    { type: 'particles', from: [520, 330], shape: 'dot', count: 24, color: ['#A2FE05', '#C8FF2E', '#ffffff'], at: 1.46, dur: .08, speed: 560, spread: 360, gravity: 260, size: 11, life: .55 },
    { type: 'particles', from: [520, 330], shape: 'spark', count: 12, color: ['#ffffff', '#A2FE05'], at: 1.46, dur: .05, speed: 680, spread: 360, gravity: 0, size: 12, life: .38 },
    { type: 'sweep', at: 1.56, dur: .45 }
  ],
  onDone: heroVideo
});

/* ---------------- 2. the live clock and sky (Beirut) ---------------- */
const hero = $('.hero');
function phaseOf(min) { return min < 330 || min >= 1140 ? 'night' : min < 450 ? 'dawn' : min >= 1050 ? 'dusk' : 'day'; }
function tick() {
  const n = PJ.now(), ph = phaseOf(n.min);
  hero.dataset.phase = ph;
  $$('[data-clock]').forEach(e => e.textContent = PJ.fmtTime(n.min));
  $$('[data-phase-text]').forEach(e => e.textContent = ph === 'night' ? 'Courts are lit and open.' : ph === 'day' ? 'Open now, like always.' : 'Open now, day or night.');
  const nowDot = $('.day24 .now'); if (nowDot) nowDot.style.setProperty('--now', (n.min / 1440 * 100).toFixed(2) + '%');
}
tick(); setInterval(tick, 20000);

/* ---------------- 3. booking state + the drawn court ---------------- */
const B = { step: 0, max: 0, court: null, date: PJ.now().date, dur: 90, min: null, band: null, players: 4, name: '', phone: '' };
let lastBooking = null;
const BANDS = [
  ['night', 'Night', '12–6 AM', 0, '<path d="M15 4a7 7 0 1 0 5 11A8 8 0 0 1 15 4z"/>'],
  ['morning', 'Morning', '6–12', 360, '<path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 6v3M5.6 9.6l2 2M18.4 9.6l-2 2"/>'],
  ['afternoon', 'Afternoon', '12–6 PM', 720, '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'],
  ['evening', 'Evening', '6–12 AM', 1080, '<path d="M15 4a7 7 0 1 0 5 11A8 8 0 0 1 15 4z"/><path d="M5 5l.5 1M19 3l.3.8"/>']
];
const bandOf = min => BANDS[Math.min(3, Math.floor(min / 360))][0];

// the court drawing (top-down, 20 m x 10 m at 20 units a metre)
const court = $('#court');
const ST = {};
(function buildCourt() {
  const defs = svgEl('defs', {}, court);
  const glow = svgEl('radialGradient', { id: 'lg' }, defs);
  svgEl('stop', { offset: '0', 'stop-color': '#f4ffd9', 'stop-opacity': '.55' }, glow); svgEl('stop', { offset: '1', 'stop-color': '#f4ffd9', 'stop-opacity': '0' }, glow);
  const sun = svgEl('linearGradient', { id: 'sunlg', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
  svgEl('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '.18' }, sun); svgEl('stop', { offset: '.6', 'stop-color': '#fff', 'stop-opacity': '0' }, sun);
  const bf = svgEl('filter', { id: 'bl', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); svgEl('feGaussianBlur', { stdDeviation: '3' }, bf);
  ST.surround = svgEl('rect', { x: 2, y: 2, width: 436, height: 236, rx: 18, class: 'c-sur' }, court);
  ST.dome = svgEl('g', { class: 'c-dome' }, court);
  [40, 90, 140, 190].forEach(y => svgEl('path', { d: `M6 ${y + 8} Q220 ${y - 18} 434 ${y + 8}` }, ST.dome));
  ST.beans = svgEl('g', { class: 'c-beans' }, court);
  [[40, 232], [70, 234], [370, 232], [404, 230]].forEach(([x, y], i) => svgEl('ellipse', { cx: x, cy: y - 4, rx: 9, ry: 6, fill: i % 2 ? '#ff7a2f' : '#b9c2cc' }, ST.beans));
  ST.surface = svgEl('rect', { x: 20, y: 20, width: 400, height: 200, rx: 3, class: 'c-surf' }, court);
  ST.sunlight = svgEl('rect', { x: 20, y: 20, width: 400, height: 200, rx: 3, fill: 'url(#sunlg)', class: 'c-sunl' }, court);
  ST.glows = svgEl('g', { class: 'c-glows' }, court);
  [[70, 40], [370, 40], [70, 200], [370, 200]].forEach(([x, y]) => svgEl('ellipse', { cx: x, cy: y, rx: 150, ry: 110, fill: 'url(#lg)' }, ST.glows));
  ST.lines = svgEl('g', { class: 'c-lines' }, court);
  ['M20 20H420V220H20Z', 'M81 20V220', 'M359 20V220', 'M81 120H359'].forEach(d => svgEl('path', { d, pathLength: 1 }, ST.lines));
  ST.walls = svgEl('g', { class: 'c-walls' }, court);
  ['M20 20V220', 'M420 20V220', 'M20 20H100', 'M20 220H100', 'M340 20H420', 'M340 220H420'].forEach(d => svgEl('path', { d }, ST.walls));
  ST.mesh = svgEl('g', { class: 'c-mesh' }, court);
  ['M100 20H340', 'M100 220H340'].forEach(d => svgEl('path', { d }, ST.mesh));
  ST.net = svgEl('g', { class: 'c-net' }, court);
  svgEl('path', { d: 'M220 14V226', class: 'c-net-l' }, ST.net);
  svgEl('circle', { cx: 220, cy: 14, r: 3.5 }, ST.net); svgEl('circle', { cx: 220, cy: 226, r: 3.5 }, ST.net);
  ST.poles = svgEl('g', { class: 'c-poles' }, court);
  [[60, 8], [380, 8], [60, 232], [380, 232]].forEach(([x, y]) => { svgEl('circle', { cx: x, cy: y, r: 5, class: 'c-lamp-g', filter: 'url(#bl)' }, ST.poles); svgEl('circle', { cx: x, cy: y, r: 3, class: 'c-lamp' }, ST.poles); });
  ST.players = svgEl('g', { class: 'c-players' }, court);
  ST.p = [0, 1, 2, 3].map(() => { const g = svgEl('g', { class: 'c-pl' }, ST.players); svgEl('circle', { r: 11, class: 'c-pl-h' }, g); svgEl('circle', { r: 6.5, class: 'c-pl-c' }, g); return g; });
  ST.ballSh = svgEl('ellipse', { rx: 5, ry: 2.5, class: 'c-ball-sh' }, court);
  ST.ball = svgEl('circle', { r: 5, class: 'c-ball' }, court);
  ST.label = svgEl('text', { x: 220, y: 128, 'text-anchor': 'middle', class: 'c-hint' }, court); ST.label.textContent = 'Pick a court';
})();
const courtCSS = document.createElement('style');
courtCSS.textContent = `
#court .c-sur{fill:rgba(228,236,255,.04);stroke:rgba(228,236,255,.12);transition:fill .6s}
#court.outdoor .c-sur{fill:#3b7d26}
#court.outdoor.night .c-sur{fill:#173a12}
#court .c-dome{opacity:0;transition:opacity .6s}#court .c-dome path{fill:none;stroke:rgba(255,255,255,.35);stroke-width:1.2}
#court.indoor .c-dome{opacity:1}#court.indoor .c-sur{fill:rgba(255,255,255,.12)}
#court .c-beans{opacity:0;transition:opacity .6s}#court.outdoor .c-beans{opacity:1}
#court .c-surf{fill:#16307a;transition:fill .8s}
#court.picked .c-surf{fill:#0058E6}#court.picked.night .c-surf{fill:#0A1F6D}
#court .c-sunl{opacity:0;transition:opacity .8s}#court.picked.day .c-sunl{opacity:1}
#court .c-glows{opacity:0;transition:opacity .8s}#court.picked.night .c-glows{opacity:1}
#court .c-lines path{fill:none;stroke:rgba(255,255,255,.35);stroke-width:2;stroke-dasharray:1 0}
#court.picked .c-lines path{stroke:#fff}
#court.drawing .c-lines path{stroke:#A2FE05;stroke-dasharray:1 1;animation:cdraw .9s cubic-bezier(.6,0,.2,1) forwards}
#court.drawing .c-lines path:nth-child(2){animation-delay:.15s}#court.drawing .c-lines path:nth-child(3){animation-delay:.2s}#court.drawing .c-lines path:nth-child(4){animation-delay:.3s}
@keyframes cdraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
#court .c-walls path{fill:none;stroke:rgba(200,225,255,.55);stroke-width:5;stroke-linecap:round}
#court .c-mesh path{fill:none;stroke:rgba(200,225,255,.4);stroke-width:2.5;stroke-dasharray:2 3}
#court .c-net-l{stroke:#fff;stroke-width:3}#court .c-net circle{fill:#fff}
#court .c-lamp{fill:#6d7fae}#court .c-lamp-g{fill:#fff;opacity:0;transition:opacity .6s}
#court.picked.night .c-lamp{fill:#fff}#court.picked.night .c-lamp-g{opacity:1}
#court .c-pl{transition:transform .6s cubic-bezier(.3,1.4,.5,1),opacity .4s;opacity:0}
#court.picked .c-pl.on{opacity:1}
#court .c-pl-h{fill:rgba(162,254,5,.2)}#court .c-pl-c{fill:#A2FE05;stroke:#02174E;stroke-width:2}
#court .c-ball{fill:#d7ff4a;opacity:0}#court .c-ball-sh{fill:rgba(0,0,0,.35);opacity:0}
#court.rally .c-ball,#court.rally .c-ball-sh{opacity:1}
#court .c-hint{font:600 16px Poppins,sans-serif;fill:rgba(228,236,255,.75);letter-spacing:.04em;transition:opacity .4s}
#court.picked .c-hint{opacity:0}`;
document.head.appendChild(courtCSS);

const PPOS = { 4: [[110, 72], [110, 168], [330, 72], [330, 168]], 2: [[110, 120], [-40, 120], [330, 120], [480, 120]] };
function paintCourt(drawLines) {
  const cl = court.classList, ph = B.min == null ? phaseOf(PJ.now().min) : phaseOf(B.min);
  cl.toggle('picked', !!B.court); cl.toggle('indoor', B.court === 'indoor'); cl.toggle('outdoor', B.court === 'outdoor');
  cl.toggle('night', ph === 'night' || ph === 'dusk'); cl.toggle('day', ph === 'day' || ph === 'dawn');
  if (drawLines && !RM()) { cl.remove('drawing'); void court.getBBox(); cl.add('drawing'); clearTimeout(paintCourt.t); paintCourt.t = setTimeout(() => cl.remove('drawing'), 1400); }
  const pos = PPOS[B.players] || PPOS[4];
  ST.p.forEach((g, i) => { g.style.transform = `translate(${pos[i][0]}px,${pos[i][1]}px)`; g.classList.toggle('on', B.players === 4 || i === 0 || i === 2); });
  $('[data-stage-court]').textContent = B.court ? PJ.court(B.court).name : 'Pick a court';
  $('[data-stage-time]').textContent = B.min != null ? `${PJ.rel(B.date)}, ${PJ.fmtTime(B.min)} to ${PJ.fmtTime(B.min + B.dur)}` : B.court ? `${PJ.rel(B.date)} · ${PJ.dur(B.dur)} · pick a time` : 'Any hour, day or night';
}
// a little rally between the players while the court is on screen
let rallyOn = false, rallyRaf = 0, rallyT0 = 0;
function rally(ts) {
  if (!rallyT0) rallyT0 = ts;
  const pos = PPOS[B.players] || PPOS[4], cyc = 1.3, t = ((ts - rallyT0) / 1000) / cyc, k = Math.floor(t), f = t - k;
  const a = B.players === 4 ? pos[[0, 2, 1, 3][k % 4]] : pos[[0, 2][k % 2]], b = B.players === 4 ? pos[[2, 1, 3, 0][k % 4]] : pos[[2, 0][k % 2]];
  const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, h = Math.sin(f * Math.PI) * 26;
  ST.ball.setAttribute('cx', x.toFixed(1)); ST.ball.setAttribute('cy', (y - h).toFixed(1)); ST.ball.setAttribute('r', (4.5 + h / 18).toFixed(2));
  ST.ballSh.setAttribute('cx', x.toFixed(1)); ST.ballSh.setAttribute('cy', (y + 4).toFixed(1));
  rallyRaf = requestAnimationFrame(rally);
}
function setRally(v) {
  v = v && !!B.court && !RM();
  court.classList.toggle('rally', v);
  if (v && !rallyOn) { rallyOn = true; rallyT0 = 0; rallyRaf = requestAnimationFrame(rally); }
  if (!v && rallyOn) { rallyOn = false; cancelAnimationFrame(rallyRaf); }
}
let stageVisible = false;
new IntersectionObserver(es => { stageVisible = es[0].isIntersecting; setRally(stageVisible && !document.hidden); }).observe(court);
document.addEventListener('visibilitychange', () => setRally(stageVisible && !document.hidden));

/* steps */
const steps = $$('.step'), nextBtn = $('#next'), backBtn = $('#back');
function renderDates() {
  const n = PJ.now(), wrap = $('#dates');
  wrap.innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = PJ.addDays(n.date, i), p = d.split('-');
    let free = 0;
    if (B.court) for (let m = 0; m < 1440; m += 30) if (PJ.free(B.court, d, m, B.dur)) free++;
    return `<label><input type="radio" name="date" value="${d}"${d === B.date ? ' checked' : ''}><span><small>${i === 0 ? 'Today' : i === 1 ? 'Tmrw' : PJ.fmtDate(d).slice(0, 3)}</small><b>${+p[2]}</b><em>${B.court ? free + ' free' : PJ.fmtDate(d).slice(-3)}</em></span></label>`;
  }).join('');
}
function renderBands() {
  if (!B.band) B.band = B.min != null ? bandOf(B.min) : B.date === PJ.now().date ? bandOf(PJ.now().min) : 'evening';
  $('#bands').innerHTML = BANDS.map(([id, name, sub, , ico]) => `<button type="button" role="tab" aria-selected="${id === B.band}" data-band="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${ico}</svg>${name}<small>${sub}</small></button>`).join('');
}
function renderSlots(anim) {
  const band = BANDS.find(b => b[0] === B.band), from = band[3], wrap = $('#slotsWrap'), box = $('#slots');
  wrap.dataset.band = B.band;
  let html = '', any = 0;
  for (let m = from; m < from + 360; m += 30) {
    const w = B.court ? PJ.why(B.court, B.date, m, B.dur) : null, s = w || 'free', sel = B.min === m;
    if (!w) any++;
    const lab = w === 'booked' ? 'Taken' : w === 'blocked' ? 'Blocked' : '';
    html += `<button type="button" class="slot" role="radio" aria-checked="${sel}" data-m="${m}" data-s="${s}"${w === 'past' || w === 'closed' ? ' disabled' : w ? ' aria-disabled="true"' : ''} aria-label="${PJ.fmtTime(m)}${lab ? ', ' + lab.toLowerCase() : w === 'past' ? ', already passed' : ''}">${PJ.fmtTime(m).replace(' ', ' ')}${lab ? `<small>${lab}</small>` : ''}</button>`;
  }
  box.innerHTML = html + (any ? '' : `<p class="slots-empty">Nothing free in this part of the day. Try another one, or a shorter game.</p>`);
  if (anim && !RM()) $$('.slot', box).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(6px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 18, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
function renderReview() {
  renderWallet();
  $('#review').innerHTML = B.min == null ? '' : `
    <h3>${esc(PJ.court(B.court).name)}</h3>
    <p class="tk-time">${esc(PJ.fmtDate(B.date, true))} · ${PJ.fmtTime(B.min)} to ${PJ.fmtTime(B.min + B.dur)}</p>
    <dl><div><dt>Length</dt><dd>${PJ.dur(B.dur)}</dd></div><div><dt>Players</dt><dd>${B.players}</dd></div>
    <div><dt>Name</dt><dd>${esc(B.name)}</dd></div><div><dt>Phone</dt><dd>${esc(B.phone)}</dd></div></dl>
    <span class="tk-status">Reserved, pay at the club</span>${B.coupon ? `<span class="tk-coupon">Coupon ${esc(B.coupon)} comes off when you pay</span>` : ''}`;
}
/* members: the kit's accounts. Signed in = name and phone filled, coupons in reach, confirmation in the inbox */
const authSheet = UI.sheet($('#auth'), { focus: '#authUp input' });
function renderMember() {
  const me = PJ.auth.me(), box = $('#memberBox');
  $$('[data-acct-label]').forEach(e => e.textContent = me ? me.name.split(' ')[0] : 'Sign in');
  if (me) {
    if (!B.name) { B.name = me.name; $('#fName').value = me.name; }
    if (!B.phone) { B.phone = me.phone; $('#fPhone').value = me.phone; }
    const pr = PJ.loyalty.progress(me.id);
    box.innerHTML = `Booking as <b>${esc(me.name)}</b>${pr.every ? ` · ${pr.points} points, ${pr.toNext} to your next reward` : ''}. <button type="button" class="linkbtn" data-signout>Not you?</button>`;
  } else box.innerHTML = `<b>Save your bookings, get rewards.</b> Sign in and we fill this in for you, or just carry on as a guest.<div class="row"><button type="button" class="btn lime" data-auth="up">Create account</button><button type="button" class="btn ghost" data-auth="in">Sign in</button></div>`;
  paintNav();
}
function renderWallet() {
  const me = PJ.auth.me(), w = me ? PJ.coupons.wallet(me.id).filter(c => !c.usedAt && !c.expired) : [];
  $('#walletChips').innerHTML = w.map(c => `<button type="button" data-cp="${esc(c.code)}">${esc(c.code)} · ${esc(c.label)}</button>`).join('');
  $('#fCoupon').value = B.coupon || $('#fCoupon').value;
}
function applyCoupon(code) {
  code = String(code || '').trim().toUpperCase(); const me = PJ.auth.me(), msg = $('#cpMsg');
  if (!code) { B.coupon = ''; msg.textContent = ''; renderReview(); return; }
  const r = PJ.coupons.check(code, me ? me.id : null);
  if (r.error) { B.coupon = ''; msg.textContent = r.error; msg.classList.add('bad'); }
  else { B.coupon = r.coupon.code; msg.textContent = `${r.coupon.label} applied. The club takes it off when you pay.`; msg.classList.remove('bad'); buzz(); }
  renderReview();
}
$('#applyCp').addEventListener('click', () => applyCoupon($('#fCoupon').value));
$('#fCoupon').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon($('#fCoupon').value); } });
$('#walletChips').addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (b) { $('#fCoupon').value = b.dataset.cp; applyCoupon(b.dataset.cp); } });
function authTab(v) { $('#authUp').hidden = v !== 'up'; $('#authIn').hidden = v !== 'in'; $$('input[name=authTab]').forEach(r => r.checked = r.value === v); }
$$('input[name=authTab]').forEach(r => r.addEventListener('change', () => authTab(r.value)));
document.addEventListener('click', e => {
  const a = e.target.closest('[data-auth]'); if (a) { authTab(a.dataset.auth); authSheet.open(a); if (a.dataset.auth === 'in') { const f = $('#authIn'); f.email.value = f.email.value || 'lea@padeljoy.demo'; f.password.value = f.password.value || 'demo1234'; } }
  if (e.target.closest('[data-signout]')) { PJ.auth.logout(); B.name = ''; B.phone = ''; $('#fName').value = ''; $('#fPhone').value = ''; renderMember(); UI.toast('Signed out'); }
});
function signedIn(m, how) { authSheet.close(); B.name = m.name; B.phone = m.phone; $('#fName').value = m.name; $('#fPhone').value = m.phone; renderMember(); renderWallet(); UI.toast(how === 'up' ? 'Account made. Your welcome email is in your inbox.' : `Welcome back, ${m.name.split(' ')[0]}`); }
$('#authUp').addEventListener('submit', e => { e.preventDefault(); const f = e.target; $('#authUpErr').textContent = '';
  PJ.auth.signup({ name: f.name.value, phone: f.phone.value, email: f.email.value, password: f.password.value, optIn: f.optIn.checked }).then(r => r.error ? ($('#authUpErr').textContent = r.error) : signedIn(r.member, 'up')); });
$('#authIn').addEventListener('submit', e => { e.preventDefault(); const f = e.target; $('#authInErr').textContent = '';
  PJ.auth.login({ email: f.email.value, password: f.password.value }).then(r => r.error ? ($('#authInErr').textContent = r.error) : signedIn(r.member, 'in')); });
const phoneOk = p => p.replace(/\D/g, '').length >= 7 && p.replace(/\D/g, '').length <= 13;
function valid(i) {
  if (i === 0) return !!B.court;
  if (i === 1) return B.min != null && PJ.free(B.court, B.date, B.min, B.dur);
  if (i === 2) return B.name.trim().length >= 2 && phoneOk(B.phone);
  return valid(0) && valid(1) && valid(2);
}
function paintNav() {
  backBtn.hidden = B.step === 0;
  nextBtn.textContent = B.step === 3 ? 'Reserve' : B.step === 1 && B.min != null ? `Next: ${PJ.fmtTime(B.min)}` : 'Next';
  nextBtn.disabled = !valid(B.step);
  $$('.progress li').forEach((li, i) => {
    li.classList.toggle('done', i < B.step); li.classList.toggle('on', i === B.step);
    const b = $('button', li); b.disabled = i > B.max; b.setAttribute('aria-current', i === B.step ? 'step' : 'false');
  });
  const wa = $('#waAsk');
  wa.href = PJ.wa('Hi PadelJoy! I\'d like to book a court' + (B.court ? ' (' + PJ.court(B.court).short.toLowerCase() + ')' : '') +
    (B.min != null ? ' on ' + PJ.fmtDate(B.date, true) + ' at ' + PJ.fmtTime(B.min) + ' for ' + PJ.dur(B.dur) : '') + (B.step >= 2 ? ', ' + B.players + ' players' : '') + '.');
}
function go(i, dir) {
  if (i === B.step) return;
  const from = steps[B.step], to = steps[i], d = dir || (i > B.step ? 1 : -1);
  B.step = i; B.max = Math.max(B.max, i);
  if (i === 1) { renderDates(); renderBands(); renderSlots(true); }
  if (i === 3) renderReview();
  if (RM()) { from.hidden = true; to.hidden = false; }
  else {
    from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-24 * d}px)` }], { duration: 180, easing: 'ease-in' }).onfinish = () => {
      from.hidden = true; to.hidden = false;
      to.animate([{ opacity: 0, transform: `translateX(${28 * d}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  }
  paintNav();
  const top = $('.flow').getBoundingClientRect().top;
  if (top < 60 || top > innerHeight * .6) $('#book .app').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
}
$$('input[name=court]').forEach(r => r.addEventListener('change', () => {
  B.court = r.value; buzz();
  if (B.min != null && !PJ.free(B.court, B.date, B.min, B.dur)) B.min = null;
  paintCourt(true); setRally(stageVisible); paintNav();
  setTimeout(() => B.step === 0 && go(1), RM() ? 0 : 420);
}));
$('#dates').addEventListener('change', e => {
  if (e.target.name !== 'date') return; B.date = e.target.value; buzz();
  if (B.min != null && !PJ.free(B.court, B.date, B.min, B.dur)) B.min = null;
  B.band = B.min != null ? bandOf(B.min) : B.date === PJ.now().date ? bandOf(PJ.now().min) : B.band || 'evening';
  renderBands(); renderSlots(true); paintCourt(); paintNav();
});
$$('input[name=dur]').forEach(r => r.addEventListener('change', () => {
  B.dur = +r.value; buzz();
  if (B.min != null && !PJ.free(B.court, B.date, B.min, B.dur)) B.min = null;
  renderDates(); renderSlots(); paintCourt(); paintNav();
}));
$('#bands').addEventListener('click', e => { const b = e.target.closest('[data-band]'); if (!b) return; B.band = b.dataset.band; buzz(); renderBands(); renderSlots(true); });
$('#slots').addEventListener('click', e => {
  const b = e.target.closest('.slot'); if (!b || b.disabled) return;
  if (b.getAttribute('aria-disabled') === 'true') {
    // a full slot someone wanted: the owner sees it under missed bookings
    const m = +b.dataset.m; try { PJ.missed.log({ kind: 'full', court: B.court, date: B.date, min: m, dur: B.dur, players: B.players, source: 'picker' }); } catch (err) { }
    const alt = PJ.nearest(B.court, B.date, m, B.dur, 1)[0];
    UI.toast(alt ? `${PJ.fmtTime(m)} is taken. Closest free: ${PJ.court(alt.court).short}, ${PJ.rel(alt.date)} ${PJ.fmtTime(alt.min)}` : `${PJ.fmtTime(m)} is taken`);
    if (!RM()) b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 260 });
    return;
  }
  B.min = +b.dataset.m; buzz();
  $$('.slot').forEach(x => x.setAttribute('aria-checked', x === b));
  if (!RM()) b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  paintCourt(); paintNav();
});
$$('input[name=players]').forEach(r => r.addEventListener('change', () => { B.players = +r.value; buzz(); paintCourt(); paintNav(); }));
$('#fName').addEventListener('input', e => { B.name = e.target.value; paintNav(); });
$('#fPhone').addEventListener('input', e => { B.phone = e.target.value; paintNav(); });
$$('[data-goto]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.goto; if (i <= B.max) go(i); }));
backBtn.addEventListener('click', () => go(Math.max(0, B.step - 1)));
nextBtn.addEventListener('click', () => {
  if (!valid(B.step)) {
    if (B.step === 2) { $('#youErr').textContent = B.name.trim().length < 2 ? 'Add your name.' : 'Add a phone number the club can reach.'; }
    return;
  }
  $('#youErr').textContent = '';
  if (B.step < 3) return go(B.step + 1);
  const me = PJ.auth.me();
  const res = PJ.reserve({ court: B.court, date: B.date, min: B.min, dur: B.dur, players: B.players, name: B.name.trim(), phone: B.phone.trim(), via: 'picker', memberId: me ? me.id : null, coupon: B.coupon || null });
  if (res.error && res.coupon) { B.coupon = ''; renderReview(); }
  if (res.error) {
    $('#reserveErr').textContent = res.error + (res.taken ? ' Pick another time.' : '');
    if (res.taken) { B.min = null; setTimeout(() => go(1, -1), 900); }
    return;
  }
  $('#reserveErr').textContent = '';
  showDone(res.booking);
});
['#fName', '#fPhone'].forEach(s => $(s).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nextBtn.click(); } }));

/* ---------------- 4. confirmation: lime ball bounces in, hits the net, the net ripples ---------------- */
const doneEl = $('#done'), art = $('#doneArt');
function showDone(b) {
  lastBooking = b;
  $('#doneCode').textContent = b.code;
  $('#doneWhen').textContent = `${PJ.court(b.court).name} · ${PJ.fmtDate(b.date, true)}, ${PJ.fmtTime(b.min)} to ${PJ.fmtTime(b.min + b.dur)} · ${b.players} players`;
  $('#doneWa').href = PJ.wa(PJ.waText(b));
  $('#doneMail').hidden = !b.memberId; $('#doneNudge').hidden = !!b.memberId;
  B.coupon = ''; $('#fCoupon').value = ''; $('#cpMsg').textContent = '';
  doneEl.hidden = false; buzz();
  $('#book .app').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' });
  if (!RM()) $('.done-card', doneEl).animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  playDone();
  refreshAll();
}
function playDone() {
  art.innerHTML = '';
  // court strip in perspective, net in the middle
  svgEl('path', { d: 'M20 150 L300 150 L262 96 L58 96 Z', fill: '#0058E6', stroke: 'rgba(255,255,255,.8)', 'stroke-width': 1.5 }, art);
  svgEl('path', { d: 'M39 123 H281 M160 150 V96', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 1.2, fill: 'none' }, art);
  const net = svgEl('path', { fill: 'none', stroke: '#E4ECFF', 'stroke-width': 1.4, opacity: .95 }, art);
  const mesh = svgEl('path', { fill: 'none', stroke: 'rgba(228,236,255,.55)', 'stroke-width': .8 }, art);
  svgEl('path', { d: 'M38 130 V84 M282 130 V84', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }, art);
  const sh = svgEl('ellipse', { rx: 9, ry: 3, fill: 'rgba(0,0,0,.4)' }, art);
  const ball = svgEl('g', {}, art);
  svgEl('circle', { r: 9, fill: '#C8FF2E', stroke: '#8fd400', 'stroke-width': 1.2 }, ball);
  svgEl('path', { d: 'M-7 -5 C-2 -2 -2 2 -7 5 M7 -5 C2 -2 2 2 7 5', fill: 'none', stroke: '#fff', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, ball);
  const sparks = svgEl('g', {}, art);
  const netAt = (amp, ph) => {
    let d = '', m = '';
    for (let i = 0; i <= 24; i++) {
      const x = 38 + i * 10, k = Math.sin(i / 24 * Math.PI), w = amp * k * Math.sin(ph - i * .55);
      d += (i ? 'L' : 'M') + x + ' ' + (86 + w * .4).toFixed(2);
      m += `M${x} ${(86 + w * .4).toFixed(2)} L${x + w * .3} ${(128 + w).toFixed(2)}`;
    }
    d += ' M38 128 L282 128';
    net.setAttribute('d', d); mesh.setAttribute('d', m);
  };
  netAt(0, 0);
  if (RM()) { ball.setAttribute('transform', 'translate(160 116)'); sh.setAttribute('cx', 160); sh.setAttribute('cy', 140); return; }
  // ball path: drop from top-left, three bounces, then into the net
  const bounces = [[24, -20, 70, 140, 1], [70, 140, 112, 140, .62], [112, 140, 146, 140, .38]];
  const T = performance.now(), hitAt = 1.05;
  const pts = []; for (let k = 0; k < 18; k++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; pts.push([a, v, svgEl('circle', { r: 1.5 + Math.random() * 2, fill: k % 3 ? '#A2FE05' : '#fff', opacity: 0 }, sparks)]); }
  function frame(now) {
    const t = (now - T) / 1000;
    let x, y, sq = 1;
    if (t < .9) {
      const seg = t < .42 ? 0 : t < .7 ? 1 : 2, s0 = [0, .42, .7][seg], s1 = [.42, .7, .9][seg], f = (t - s0) / (s1 - s0), [x0, y0, x1, y1, hh] = bounces[seg];
      x = x0 + (x1 - x0) * f;
      y = seg === 0 ? y0 + (y1 - y0) * f * f : y1 - Math.sin(f * Math.PI) * 60 * hh;
      if (f > .9 || f < .06) sq = .8;
    } else if (t < hitAt) { const f = (t - .9) / (hitAt - .9); x = 146 + 14 * f; y = 140 - 22 * f; }
    else { x = 160 + Math.min(1, (t - hitAt) * 4) * 4; y = 118; }
    ball.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1 / sq).toFixed(2)} ${sq})`);
    sh.setAttribute('cx', x.toFixed(1)); sh.setAttribute('cy', 146); sh.setAttribute('opacity', Math.max(.1, 1 - (146 - y) / 90).toFixed(2));
    if (t > hitAt) {
      const k = t - hitAt; netAt(9 * Math.exp(-k * 3.2), k * 18);
      pts.forEach(([a, v, el]) => { const r = v * Math.min(k, .6) * 1.6; el.setAttribute('cx', (160 + Math.cos(a) * r).toFixed(1)); el.setAttribute('cy', (110 + Math.sin(a) * r * .7 + 40 * k * k).toFixed(1)); el.setAttribute('opacity', Math.max(0, 1 - k * 1.6).toFixed(2)); });
    }
    if (t < 2.6 && !doneEl.hidden) requestAnimationFrame(frame); else netAt(0, 0);
  }
  requestAnimationFrame(frame);
}
$('#ics').addEventListener('click', () => { if (lastBooking) PJ.downloadIcs(lastBooking) ? UI.toast('Calendar file downloaded') : UI.toast('Couldn\'t make the calendar file here'); });
$('#again').addEventListener('click', () => {
  doneEl.hidden = true; Object.assign(B, { min: null, band: null }); B.max = 0;
  steps.forEach((s, i) => s.hidden = i !== 0); B.step = 0; paintCourt(); paintNav();
});

/* jump into the picker from anywhere, optionally preset */
function preset(p) {
  doneEl.hidden = true;
  if (p) {
    B.court = p.court; B.date = p.date; B.min = p.min; B.dur = p.dur || B.dur; B.band = bandOf(p.min);
    const r = $(`input[name=court][value=${p.court}]`); if (r) r.checked = true;
    const dr = $(`input[name=dur][value="${B.dur}"]`); if (dr) dr.checked = true;
    paintCourt(true);
    steps.forEach((s, i) => s.hidden = i !== 1); B.step = 1; B.max = Math.max(B.max, 1);
    renderDates(); renderBands(); renderSlots(true); paintNav();
  }
}

/* next free (hero) */
function renderNext() {
  const rows = [];
  ['indoor', 'outdoor'].forEach(c => { const f = PJ.nextFree(c, 90, 1)[0]; if (f) rows.push({ court: c, ...f, tag: PJ.court(c).short }); });
  // and the first free slot after midnight, because they really are open then
  const n = PJ.now(), late = (() => { for (let d = n.date === PJ.fromAbs(n.abs).date && n.min < 300 ? 0 : 1; d < 3; d++) { const day = PJ.addDays(n.date, d); for (let m = 0; m < 300; m += 30) for (const c of ['outdoor', 'indoor']) if (PJ.free(c, day, m, 90)) return { court: c, date: day, min: m }; } return null; })();
  if (late && !rows.some(r => r.date === late.date && r.min === late.min && r.court === late.court)) rows.push({ ...late, tag: 'After midnight' });
  $('#nextFree').innerHTML = rows.map((r, i) => `<li><button type="button" data-i="${i}"><span><b>${esc(r.tag)}</b> · ${esc(PJ.rel(r.date))} ${PJ.fmtTime(r.min)}</span><i>Book</i></button></li>`).join('');
  $$('#nextFree button').forEach(b => b.addEventListener('click', () => {
    const r = rows[+b.dataset.i]; preset({ court: r.court, date: r.date, min: r.min, dur: 90 });
    $('#book').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' });
  }));
}
function refreshAll() {
  renderNext();
  if (B.step === 1) { renderDates(); renderSlots(); }
  if (B.min != null && B.court && !PJ.free(B.court, B.date, B.min, B.dur) && doneEl.hidden) { B.min = null; if (B.step >= 1) renderSlots(); }
  paintNav();
}
PJ.on((st, info) => { refreshAll(); if (info && (info.auth || info.remote)) renderMember(); });
renderMember();
(function fromUrl() {
  const q = new URLSearchParams(location.search), bk = q.get('book'), cp = q.get('coupon');
  if (cp) { B.coupon = cp.toUpperCase(); $('#fCoupon').value = B.coupon; }
  if (bk) { const [court, date, min, dur, players] = bk.split(','); if (PJ.court(court).branch) { B.players = +players || 4; const pr = $(`input[name=players][value="${B.players}"]`); if (pr) pr.checked = true; preset({ court, date, min: +min, dur: +dur }); UI.toast('Same court and time, next free day'); } }
})();
PJ.tick(); setInterval(() => PJ.tick(), 30000);
renderNext(); paintCourt(); paintNav();
setInterval(() => { renderNext(); if (B.step === 1) renderSlots(); }, 60000);

/* ---------------- 5. the assistant (demo) ---------------- */
const chatEl = $('#chat'), chat = UI.sheet(chatEl, { focus: '#chatText' }), log = $('#chatLog'), chipsEl = $('#chatChips');
let actx = PJAssistant.fresh(), started = false, busy = false;
function addMsg(text, who, html) {
  const m = document.createElement('div'); m.className = 'msg ' + who;
  if (html) m.innerHTML = html; else m.textContent = text;
  log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
}
function setChips(chips) {
  chipsEl.innerHTML = '';
  (chips || []).forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; b.style.animationDelay = i * 40 + 'ms'; b.addEventListener('click', () => send(c.say, c.label)); chipsEl.appendChild(b); });
}
const wait = ms => new Promise(r => setTimeout(r, RM() ? 0 : ms));
async function send(text, shown) {
  if (busy || !String(text).trim()) return;
  if (String(text).startsWith('__form:')) { chat.close(true); openForm(text.slice(7)); return; }
  busy = true; addMsg(shown || text, 'me'); setChips([]);
  const typing = document.createElement('div'); typing.className = 'typing'; typing.innerHTML = '<i></i><i></i><i></i>';
  await wait(220); log.appendChild(typing); log.scrollTop = log.scrollHeight;
  const r = PJAssistant.respond(text, actx); actx = r.ctx;
  await wait(260 + Math.min(320, (r.say[0] || '').length * 3));
  typing.remove();
  for (let i = 0; i < r.say.length; i++) { addMsg(r.say[i], 'bot'); if (i < r.say.length - 1) await wait(240); }
  if (r.booking) {
    const b = r.booking;
    const card = addMsg('', 'bot card', `<b>${esc(b.code)}</b>${esc(PJ.court(b.court).name)}, ${esc(PJ.fmtDate(b.date, true))}, ${PJ.fmtTime(b.min)} to ${PJ.fmtTime(b.min + b.dur)}<br>Reserved, pay at the club<div class="row"><button type="button" class="btn lime" data-ics>Add to calendar</button><a class="btn ghost-dk" target="_blank" rel="noopener" href="${PJ.wa(PJ.waText(b))}">WhatsApp the club</a></div>`);
    $('[data-ics]', card).addEventListener('click', () => PJ.downloadIcs(b));
    lastBooking = b;
    setTimeout(() => { if (chat.isOpen) chat.close(true); showDone(b); }, RM() ? 300 : 1400);
  }
  setChips(r.chips); busy = false;
}
function openChat(from) {
  chat.open(from);
  if (!started) {
    started = true;
    addMsg('Hi! I can book you a court in plain words, like "outdoor tomorrow at 9pm for 4". We\'re open 24/7. When do you want to play?', 'bot');
    const r = PJAssistant.respond('book a court', actx); actx = r.ctx; setChips(r.chips);
  }
}
$$('[data-assist]').forEach(b => b.addEventListener('click', () => openChat(b)));
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const i = $('#chatText'); const v = i.value; i.value = ''; send(v); });

/* ---------------- 6. request forms -> WhatsApp ---------------- */
const FORMS = {
  coach: { title: 'Ask about coaching', intro: 'Tell us a bit about your game and the club will WhatsApp you back with a session.', send: 'Coaching request',
    fields: [['level', 'Your level', ['New to padel', 'Played a few times', 'Play every week']], ['who', 'Who\'s coming', ['Just me', 'Two of us', 'A group']], ['when', 'Best time', ['Mornings', 'Afternoons', 'Evenings', 'Late night']]] },
  kids: { title: 'Little Smashers', intro: 'Leave your details and the club will send you the kids academy groups and times.', send: 'Kids academy (Little Smashers)',
    fields: [['age', 'Child\'s age', 'number'], ['kids', 'How many kids', ['1', '2', '3+']], ['when', 'Best days', ['Weekdays', 'Weekends', 'Either']]] },
  tour: { title: 'Next tournament', intro: 'We\'ll message you when the next one opens. Partner not sorted yet? Say so and we\'ll help.', send: 'Tournament interest',
    fields: [['level', 'Level', ['Level D', 'Higher', 'Not sure']], ['partner', 'Partner\'s name (optional)', 'text']] },
  comm: { title: 'Find players', intro: 'Short a player for doubles, or want to hear about community events? Leave your name.', send: 'Community',
    fields: [['want', 'I\'m after', ['Players for a game', 'Community events', 'Both']], ['level', 'Your level', ['Beginner', 'Intermediate', 'Advanced']]] }
};
const formEl = $('#form'), formSheet = UI.sheet(formEl, { focus: '#rq_name' }), reqForm = $('#reqForm');
function openForm(kind, from) {
  const F = FORMS[kind]; if (!F) return;
  $('#form-h').textContent = F.title;
  reqForm.dataset.kind = kind;
  reqForm.innerHTML = `<p class="intro">${esc(F.intro)}</p>
    <label class="f"><span>${kind === 'kids' ? 'Parent\'s name' : 'Your name'}</span><input id="rq_name" name="name" autocomplete="name" maxlength="40" required></label>
    <label class="f"><span>Phone</span><input id="rq_phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="70 123 456" required></label>
    ${F.fields.map(([n, l, t]) => Array.isArray(t)
      ? `<fieldset class="f" style="border:0;padding:0;margin:0"><legend style="padding:0;margin-bottom:5px">${esc(l)}</legend><div class="chips">${t.map((o, i) => `<label><input type="radio" name="${n}" value="${esc(o)}"${i === 0 ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`
      : `<label class="f"><span>${esc(l)}</span><input name="${n}" type="${t}" ${t === 'number' ? 'min="3" max="17" inputmode="numeric"' : 'maxlength="40"'}></label>`).join('')}
    <label class="f"><span>Anything else (optional)</span><textarea name="note" maxlength="300"></textarea></label>
    <p class="err" id="rqErr" role="alert"></p>
    <button class="btn lime" type="submit">Send on WhatsApp</button>
    <p class="note">Opens WhatsApp to 81 506 056 with this filled in. You press send.</p>`;
  formSheet.open(from);
}
reqForm.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(reqForm), F = FORMS[reqForm.dataset.kind], name = (fd.get('name') || '').trim(), phone = (fd.get('phone') || '').trim();
  if (name.length < 2) { $('#rqErr').textContent = 'Add your name.'; $('#rq_name').setAttribute('aria-invalid', 'true'); return; }
  if (!phoneOk(phone)) { $('#rqErr').textContent = 'Add a phone number the club can reach.'; $('#rq_phone').setAttribute('aria-invalid', 'true'); return; }
  const lines = [`Hi PadelJoy! ${F.send} from your website.`, `Name: ${name}`, `Phone: ${phone}`];
  F.fields.forEach(([n, l]) => { const v = (fd.get(n) || '').toString().trim(); if (v) lines.push(`${l.replace(' (optional)', '')}: ${v}`); });
  const note = (fd.get('note') || '').toString().trim(); if (note) lines.push(`Note: ${note}`);
  const me = PJ.auth.me(); if (me && reqForm.dataset.kind === 'kids' && !(me.tags || []).includes('academy')) PJ.auth.update({ tags: (me.tags || []).concat('academy') });
  const url = PJ.wa(lines.join('\n'));
  window.__lastWa = url;
  const w = window.open(url, '_blank', 'noopener'); if (!w) location.href = url;
  formSheet.close(); UI.toast('WhatsApp opened with your request');
});
$$('[data-form]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.form, b)));

/* ---------------- 7. reels ---------------- */
const coachVid = $('#coachVid'), chs = $$('#coachCh span');
coachVid.addEventListener('timeupdate', () => { const t = coachVid.currentTime; let k = 0; chs.forEach((c, i) => { if (t >= +c.dataset.t) k = i; }); chs.forEach((c, i) => c.classList.toggle('on', i === k)); });
const auto = [coachVid, $('#tourVid')];
if (!RM()) new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => { }); else v.pause(); }), { threshold: .35 }).observe(coachVid);
if (!RM()) new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => { }); else v.pause(); }), { threshold: .35 }).observe($('#tourVid'));
new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && smash && !smash.paused) smash.pause(); else if (e.isIntersecting && sign.classList.contains('gone') && !RM()) smash.play().catch(() => { }); })).observe($('.hero-disc'));
$$('[data-play]').forEach(b => b.addEventListener('click', () => {
  const v = $('#' + b.dataset.play); $$('video').forEach(o => { if (o !== v && !o.muted) o.pause(); });
  v.muted = false; v.controls = true; v.play().catch(() => { }); b.classList.add('hide');
}));

/* ---------------- 8. page machinery ---------------- */
UI.rail($('#courtRail'), $('#courtDots'));
UI.bar($('#bar'), '#closer, .foot, #book .app');
UI.reveal();
window.__pj = { B, preset, showDone, openChat, openForm, go };
