/* JD Elites: the page is Coach Jawad's training board, because what he sells is a session plan built around the player's
   age, the skills on his list and where they train. One drill engine draws every board on the page. */
const { Sign, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', RM = UI.RM;
const svgEl = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* --- the six drills, one per focus on their "We are back" flyer. Pitch is 400 x 250, attacking the goal on the right. --- */
const DRILLS = [
  { id: 'tech', n: '01', name: 'Dribbling & first touch', short: 'Technical skills',
    line: 'Dribbling, passing, shooting and first touch, with lots of touches on the ball.',
    cones: [[110, 125], [160, 95], [210, 155], [260, 95], [310, 155]], players: [{ p: [46, 125], n: 'J', carry: true }], defs: [],
    legs: [{ to: [[90, 128], [135, 108], [185, 142], [235, 108], [285, 142], [330, 126]], kind: 'dribble' }, { to: [[396, 122]], kind: 'shot' }] },
  { id: 'speed', n: '02', name: 'Game-speed drills', short: 'Game speed',
    line: 'Work at the speed of a real match: quick feet, sharp cuts, the ball close.',
    cones: [[120, 200], [130, 182], [160, 64], [170, 82], [250, 196], [262, 178]], players: [{ p: [36, 196], n: 'J', carry: true }], defs: [],
    legs: [{ to: [[126, 194], [164, 72], [256, 186]], kind: 'sprint' }, { to: [[330, 150]], kind: 'dribble' }, { to: [[396, 128]], kind: 'shot' }] },
  { id: 'game', n: '03', name: 'Real-game scenarios', short: 'Match situations',
    line: 'Two against one, overlaps, when to pass and when to go. Decisions under pressure.',
    cones: [], players: [{ p: [80, 80], n: '1' }, { p: [80, 180], n: '2' }], defs: [[230, 126]],
    legs: [{ to: [[150, 175]], kind: 'pass', runner: 1 }, { to: [[250, 182]], kind: 'dribble', runner: 1 }, { to: [[300, 90]], kind: 'pass', runner: 0 }, { to: [[396, 116]], kind: 'shot' }] },
  { id: 'iq', n: '04', name: 'Soccer IQ', short: 'Reading the game',
    line: 'Scanning, angles and the next pass before the ball arrives. Rondos and keep-away.',
    cones: [[110, 50], [290, 50], [290, 200], [110, 200]], players: [{ p: [120, 60], n: '1' }, { p: [280, 60], n: '2' }, { p: [280, 190], n: '3' }, { p: [120, 190], n: '4' }], defs: [[200, 125]],
    legs: [{ to: [[280, 60]], kind: 'pass' }, { to: [[120, 190]], kind: 'pass' }, { to: [[280, 190]], kind: 'pass' }, { to: [[280, 60]], kind: 'pass' }, { to: [[120, 60]], kind: 'pass' }] },
  { id: 'conf', n: '05', name: 'Confidence & discipline', short: '1 v 1',
    line: 'Take the defender on, finish, reset, go again. Confidence comes from reps.',
    cones: [[330, 60], [330, 190]], players: [{ p: [56, 125], n: 'J', carry: true }], defs: [[232, 125]],
    legs: [{ to: [[190, 125], [220, 168]], kind: 'dribble' }, { to: [[300, 160]], kind: 'sprint' }, { to: [[396, 134]], kind: 'shot' }] },
  { id: 'pos', n: '06', name: 'Position-specific training', short: 'Your position',
    line: 'Work for the spot they play: a winger crossing, a striker attacking the near post, a defender stepping.',
    cones: [[180, 232], [260, 232]], players: [{ p: [100, 228], n: '7', carry: true }, { p: [250, 120], n: '9' }], defs: [[330, 150]],
    legs: [{ to: [[200, 228], [300, 229], [360, 226]], kind: 'dribble' }, { to: [[338, 112]], kind: 'pass', runner: 1 }, { to: [[396, 122]], kind: 'shot' }] }
];

/* --- path helpers --- */
const smooth = pts => { let d = 'M' + pts[0].join(' '); for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]; d += ` C${c1.map(v => v.toFixed(1))} ${c2.map(v => v.toFixed(1))} ${p2.join(' ')}`; } return d; };
const straight = pts => 'M' + pts.map(p => p.join(' ')).join(' L');
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function drawPitch(svg) {
  svg.textContent = '';
  svgEl('rect', { class: 'turf', x: 0, y: 0, width: 400, height: 250 }, svg);
  for (let i = 0; i < 8; i += 2) svgEl('rect', { class: 'stripe', x: i * 50, y: 0, width: 50, height: 250 }, svg);
  const g = svgEl('g', { class: 'chalk' }, svg);
  svgEl('rect', { x: 8, y: 8, width: 384, height: 234, rx: 2 }, g);
  svgEl('path', { d: 'M8 8v234M392 60h-62v130h62M392 95h-24v60h24M8 85a40 40 0 0 1 0 80' }, g);
  svgEl('path', { d: 'M330 98a26 26 0 0 0 0 54' }, g);
  svgEl('circle', { cx: 350, cy: 125, r: 1.8, fill: 'rgba(246,244,236,.6)', stroke: 'none' }, g);
  svgEl('path', { class: 'net', d: 'M392 104h7v42h-7' }, svg);
  return { marks: svgEl('g', {}, svg), cones: svgEl('g', {}, svg), trail: svgEl('g', {}, svg), people: svgEl('g', {}, svg), ball: ballEl(svg), label: svgEl('text', { class: 'label', x: 16, y: 236 }, svg) };
}
function ballEl(svg) {
  const g = svgEl('g', { class: 'ball' }, svg);
  svgEl('circle', { r: 6.5 }, g);
  svgEl('path', { d: 'M0-2.6l2.5 1.8-1 3H-1.5l-1-3z' }, g);
  return g;
}

/* one board: plays a list of drills in a loop while it is on screen */
function Board(svg, o = {}) {
  const L = drawPitch(svg);
  let list = [DRILLS[0]], idx = 0, raf = 0, visible = false, token = 0, pending = null, runTok = -1;
  const io = new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible && !raf) loop(); }), { threshold: .2 });
  io.observe(svg);

  function build(dr) {
    [L.marks, L.cones, L.trail, L.people].forEach(g => g.textContent = '');
    dr.cones.forEach(([x, y]) => svgEl('path', { class: 'cone', d: `M${x - 6} ${y + 5}l6-12 6 12z` }, L.cones));
    dr.defs.forEach(([x, y]) => { const g = svgEl('g', { class: 'df', transform: `translate(${x} ${y})` }, L.people); svgEl('path', { d: 'M-6-6L6 6M6-6L-6 6' }, g); });
    const people = dr.players.map(pl => { const g = svgEl('g', { class: 'pl', transform: `translate(${pl.p[0]} ${pl.p[1]})` }, L.people); svgEl('circle', { r: 9 }, g); svgEl('text', {}, g).textContent = pl.n; return { g, at: pl.p.slice(), home: pl.p.slice() }; });
    let from = dr.players[0].p.slice(), carrier = 0;
    const legs = dr.legs.map(l => {
      const pts = [from].concat(l.to), d = l.kind === 'pass' || l.kind === 'shot' ? straight(pts) : smooth(pts);
      const mark = svgEl('path', { class: 'mark' + (l.kind === 'pass' || l.kind === 'shot' ? ' pass' : ''), d }, L.marks);
      const len = mark.getTotalLength();
      if (l.kind === 'shot' || l.kind === 'pass') { const end = pts[pts.length - 1], pre = mark.getPointAtLength(Math.max(0, len - 9)); const a = Math.atan2(end[1] - pre.y, end[0] - pre.x); svgEl('path', { class: 'mark', d: `M${end[0] - 8 * Math.cos(a - .5)} ${end[1] - 8 * Math.sin(a - .5)}L${end[0]} ${end[1]}L${end[0] - 8 * Math.cos(a + .5)} ${end[1] - 8 * Math.sin(a + .5)}` }, L.marks); }
      mark.style.strokeDasharray = l.kind === 'pass' || l.kind === 'shot' ? '' : len + ' ' + len;
      const leg = { l, mark, len, from: carrier, carry: l.kind === 'dribble' || l.kind === 'sprint', dur: l.kind === 'shot' ? .55 : l.kind === 'pass' ? .7 : Math.max(.9, len / 150) };
      if (l.runner != null) carrier = l.runner;
      from = pts[pts.length - 1];
      return leg;
    });
    return { people, legs };
  }

  function setBall(x, y, spin) { L.ball.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${spin.toFixed(0)})`); }

  async function playOne(dr, my) {
    const S = build(dr);
    o.onDrill && o.onDrill(dr, idx, list.length);
    L.label.textContent = dr.short;
    const start = dr.players[0].p; setBall(start[0] + 8, start[1] + 4, 0);
    if (RM()) { S.legs.forEach(g => { g.mark.style.strokeDashoffset = 0; }); const last = S.legs[S.legs.length - 1].mark, p = last.getPointAtLength(last.getTotalLength()); setBall(p.x, p.y, 0); return; }
    S.legs.forEach(g => { if (g.mark.style.strokeDasharray) g.mark.style.strokeDashoffset = g.len; else g.mark.style.opacity = 0; });
    await tween(.5, () => {}, my);
    let carrier = 0, spin = 0;
    for (const g of S.legs) {
      if (my !== token) return;
      if (!g.mark.style.strokeDasharray) g.mark.style.opacity = 1;
      const trail = svgEl('path', { class: 'trail', d: g.mark.getAttribute('d') }, L.trail); trail.style.strokeDasharray = g.len + ' ' + g.len; trail.style.strokeDashoffset = g.len;
      const who = S.people[carrier];
      await tween(g.dur, t => {
        const k = g.l.kind === 'shot' ? t * t : ease(t), p = g.mark.getPointAtLength(g.len * k);
        if (g.mark.style.strokeDasharray) g.mark.style.strokeDashoffset = g.len * (1 - Math.min(1, t * 1.4));
        trail.style.strokeDashoffset = g.len * (1 - k);
        spin += g.l.kind === 'shot' ? 26 : 9; setBall(p.x, p.y, spin);
        if (g.carry && who) who.g.setAttribute('transform', `translate(${(p.x - 9).toFixed(1)} ${(p.y - 5).toFixed(1)})`);
        if (g.l.runner != null && S.people[g.l.runner]) { const r = S.people[g.l.runner], end = g.l.to[g.l.to.length - 1]; r.g.setAttribute('transform', `translate(${(r.at[0] + (end[0] - 10 - r.at[0]) * ease(t)).toFixed(1)} ${(r.at[1] + (end[1] - 6 - r.at[1]) * ease(t)).toFixed(1)})`); }
      }, my);
      if (g.l.runner != null) { const end = g.l.to[g.l.to.length - 1]; S.people[g.l.runner].at = [end[0] - 10, end[1] - 6]; carrier = g.l.runner; }
      trail.style.opacity = .35;
    }
    if (my === token && dr.legs[dr.legs.length - 1].kind === 'shot') netFlash();
    await tween(1.1, () => {}, my);
  }
  function netFlash() { const n = svg.querySelector('.net'); n && n.animate && n.animate([{ stroke: '#F6F4EC', strokeWidth: 5 }, { stroke: '#D6B06C', strokeWidth: 2.4 }], { duration: 600, easing: 'ease-out' }); }
  function tween(s, fn, my) {
    return new Promise(res => {
      const t0 = performance.now();
      const f = now => {
        if (my !== token) return res();
        if (!visible) { raf = 0; pending = () => { raf = requestAnimationFrame(f); }; return; }
        const t = Math.min(1, (now - t0) / (s * 1000)); fn(t);
        t < 1 ? raf = requestAnimationFrame(f) : (raf = 0, res());
      };
      raf = requestAnimationFrame(f);
    });
  }
  async function loop() {
    if (pending) { const p = pending; pending = null; p(); return; }
    if (runTok === token) return;
    const my = runTok = token;
    while (my === token) {
      await playOne(list[idx % list.length], my);
      if (RM() || my !== token) break;
      idx = (idx + 1) % list.length;
    }
    if (runTok === my) runTok = -1;
  }
  return {
    set(drills) { token++; cancelAnimationFrame(raf); raf = 0; pending = null; list = drills.length ? drills : [DRILLS[0]]; idx = 0; if (visible || RM()) loop(); },
    start() { if (visible) loop(); }
  };
}

/* --- hero board: every drill on their list, in turn --- */
const heroBoard = Board($('#heroPitch'), { onDrill: (d, i, n) => { $('#heroDrill').textContent = d.name; $('#heroStep').textContent = `Drill ${i + 1} of ${n}`; } });
heroBoard.set(DRILLS);

/* --- focus cards, each with its own small board --- */
const rail = $('#focusRail');
DRILLS.forEach(d => {
  const a = document.createElement('article'); a.className = 'fcard rv';
  a.innerHTML = `<figure class="board"><svg class="pitch" viewBox="0 0 400 250" role="img" aria-label="Drill diagram: ${d.name}"></svg></figure><div class="fcard-b"><span class="fcard-n">${d.n}</span><h3>${d.name}</h3><p>${d.line}</p></div>`;
  rail.appendChild(a);
  Board(a.querySelector('svg')).set([d]);
});
UI.rail(rail, $('#focusDots'));
UI.rail($('#whereRail'), $('#whereDots'));
UI.rail($('#flyerRail'), $('#flyerDots'));

/* --- the builder --- */
const OPTS = {
  age: [['3-8', 'Ages 3 to 8'], ['9-12', 'Ages 9 to 12'], ['13-18', 'Ages 13 to 18']],
  focus: DRILLS.map(d => [d.id, d.name]),
  type: [['private', 'Private 1-on-1'], ['group', 'Small group'], ['public', 'Public group session']],
  place: [['home', 'Our backyard'], ['park', 'A park or field near us'], ['indoor', 'Indoors at Just Play Dearborn']]
};
const pick = { age: '9-12', focus: ['tech'], type: 'private', place: 'home' };
const buildBoard = Board($('#buildPitch'), { onDrill: (d, i, n) => { $('#buildDrill').textContent = d.name; $('#buildStep').textContent = `Block ${i + 1} of ${n}`; } });
const label = (g, v) => (OPTS[g].find(o => o[0] === v) || [, ''])[1];
$$('.chips').forEach(box => {
  const g = box.dataset.group;
  box.innerHTML = OPTS[g].map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="false">${t}</button>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const v = b.dataset.v;
    if (g === 'focus') {
      const has = pick.focus.includes(v);
      if (has && pick.focus.length > 1) pick.focus = pick.focus.filter(x => x !== v);
      else if (!has) { pick.focus.push(v); if (pick.focus.length > 3) pick.focus.shift(); }
    } else pick[g] = v;
    if (g === 'place' && v === 'indoor' && pick.type === 'private') pick.type = 'public';
    if (g === 'type' && v === 'public' && pick.place !== 'indoor') pick.place = 'indoor';
    render(g === 'focus');
  });
});
function message() {
  return ['Hi Coach Jawad! I found JD Elites online and want to set up a session.',
    'Player age: ' + label('age', pick.age).replace('Ages ', ''),
    'Work on: ' + pick.focus.map(f => label('focus', f)).join(', '),
    'Type: ' + label('type', pick.type),
    'Where: ' + label('place', pick.place),
    "Player's name: ",
    'Best days and times: '].join('\n');
}
function render(redraw) {
  $$('.chips').forEach(box => { const g = box.dataset.group; box.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(g === 'focus' ? pick.focus.includes(c.dataset.v) : pick[g] === c.dataset.v))); });
  const msg = message();
  $('#planMsg').textContent = msg;
  const indoorPublic = pick.place === 'indoor' && pick.type === 'public';
  $('#planPrice').textContent = indoorPublic ? '$30 per hour' : 'Text for prices';
  let note = '';
  if (indoorPublic && pick.age !== '9-12') note = 'The indoor public session at Just Play is for ages 9 to 12. Winter groups for 5 to 8 and 13 and up are forming at Adjust Play Dearborn, so ask Coach Jawad about those.';
  else if (pick.place !== 'indoor') note = 'Home training: Coach Jawad comes to you with the equipment. Flexible scheduling.';
  else if (!indoorPublic) note = 'Ask Coach Jawad about private time indoors.';
  $('#planNote').textContent = note;
  $('#goSms').href = 'sms:' + C.phone + '?&body=' + encodeURIComponent(msg);
  if (redraw !== false) buildBoard.set(pick.focus.map(f => DRILLS.find(d => d.id === f)));
}
render(true);
$('#goIg').addEventListener('click', () => {
  try { navigator.clipboard && navigator.clipboard.writeText(message()); UI.toast('Plan copied. Paste it in the DM.'); } catch (e) { }
});
$$('[data-sms]').forEach(a => { if (a.id !== 'goSms') a.href = 'sms:' + C.phone + (a.dataset.body ? '?&body=' + encodeURIComponent(a.dataset.body) : ''); });

/* --- reveals: content is visible by default, entering only adds the rise --- */
(function () {
  const els = $$('.rv');
  if (RM() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return; io.observe(e); });
  $$('.spot').forEach(s => { if (!s.classList.contains('in')) { const r = s.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) s.classList.add('in'); } });
})();
UI.bar($('.bar'), '#closer, footer');

/* --- the opening, last, so nothing it calls back into is still undeclared: the shield traces, the ball spins in and drops
   into it, the laurels unfurl from the bottom up, JD ELITES stamps in gold, the ribbon and star land, a shine crosses,
   then the badge flies into the header. --- */
const sign = $('#sign');
const BALL_C = [589, 305];
Sign.intro(sign, LOGO, {
  key: 'jdelites',
  mount: { label: 'JD Elites', glow: false, strokeWidth: 5 },
  exit: 'split',
  handoff: { at: 2.0, dur: .55 },
  beats: [
    { type: 'trace', target: 'shield', at: 0, dur: .6, stagger: .08 },
    { type: 'fill', target: 'shield', at: .45, dur: .3 },
    { type: 'custom', at: .35, dur: .75, run(c, b) {
      const parts = c.pick('ball');
      parts.forEach(x => {
        const bx = (x.p.bbox[0] + x.p.bbox[2]) / 2 - BALL_C[0], by = (x.p.bbox[1] + x.p.bbox[3]) / 2 - BALL_C[1];
        const kf = [0, .25, .5, .7, .85, 1].map((t, i) => {
          const ang = (1 - ease(Math.min(1, t * 1.05))) * -540 * Math.PI / 180;
          const rx = bx * Math.cos(ang) - by * Math.sin(ang), ry = bx * Math.sin(ang) + by * Math.cos(ang);
          const drop = [-520, -300, -90, 0, -26, 0][i], sc = [.5, .7, .9, 1.06, .98, 1][i];
          return { opacity: i === 0 ? 0 : 1, translate: `${(rx * sc - bx).toFixed(1)}px ${(ry * sc - by + drop).toFixed(1)}px`, rotate: `${(ang * 180 / Math.PI).toFixed(1)}deg`, scale: String(sc) };
        });
        c.animate(x.g, kf, { at: b.at, dur: b.dur, ease: 'linear' });
      });
      return b.at + b.dur;
    } },
    { type: 'particles', from: [589, 420], shape: 'dot', count: 14, color: ['#F6F4EC', '#D6B06C'], at: .98, speed: 260, gravity: 600, angle: -90, spread: 150, life: .55 },
    { type: 'pop', target: 'laurelL', at: .95, stagger: .06, order: 'reverse', from: 0, over: 1.25, dur: .35 },
    { type: 'pop', target: 'laurelR', at: .95, stagger: .06, order: 'reverse', from: 0, over: 1.25, dur: .35 },
    { type: 'pop', target: 'crown', at: 1.35, from: 0, over: 1.6, dur: .4 },
    { type: 'pop', target: 'word', at: 1.25, stagger: .05, order: 'x', from: 2.2, over: .92, dur: .32, ease: 'cubic-bezier(.5,0,.75,0)' },
    { type: 'particles', from: 'word', shape: 'spark', count: 18, color: ['#E2BC72', '#F6F4EC', '#056FDD'], at: 1.42, dur: .3 },
    { type: 'rise', target: ['band', 'tag'], at: 1.55, stagger: .02, dy: 40, dur: .35 },
    { type: 'sweep', at: 1.75, dur: .5 }
  ],
  onDone: () => { heroBoard.start(); }
});
