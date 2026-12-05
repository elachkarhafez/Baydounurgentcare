/* Sip & Savor Events. The page is one of their backlit arch welcome signs, because every event they set opens with a lit
   arch at the door carrying the couple's names, and the dessert table, mocktails and tea cart are built around it. */
const { Sign, Order, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

/* ---------- the arch: their Mughal-style onion arch (white acrylic board, lit inner panel), in a unit box ---------- */
const ARCH = [['M', 0, 1], ['L', 0, .45], ['Q', 0, .375, .1, .355], ['Q', .165, .34, .165, .285], ['C', .165, .19, .41, .15, .5, 0],
  ['C', .59, .15, .835, .19, .835, .285], ['Q', .835, .34, .9, .355], ['Q', 1, .375, 1, .45], ['L', 1, 1], ['Z']];
const arch = (x, y, w, h) => ARCH.map(([c, ...p]) => c + p.map((v, i) => +(i % 2 ? y + v * h : x + v * w).toFixed(2)).join(' ')).join(' ');

const archDefs = id => `
  <radialGradient id="${id}p" cx="50%" cy="58%" r="62%"><stop offset="0" stop-color="#FFF9EE"/><stop offset=".62" stop-color="#FBEBCF"/><stop offset="1" stop-color="#EFCF9C"/></radialGradient>
  <filter id="${id}b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`;

/* hero arch: the live sign around the logo */
(function heroArch() {
  const svg = $('#hero-arch'), id = 'ha';
  svg.innerHTML = `<defs>${archDefs(id)}</defs>
    <path class="a-glow" d="${arch(4, 4, 232, 318)}" fill="#E6BC87" opacity=".75" filter="url(#${id}b)"/>
    <path d="${arch(8, 6, 224, 316)}" fill="#FFFDF9" stroke="#D9D0C5" stroke-width="1.2"/>
    <path class="a-panel" d="${arch(24, 26, 192, 284)}" fill="url(#${id}p)"/>
    <path class="a-glow" d="${arch(24, 26, 192, 284)}" fill="none" stroke="#FFF4DD" stroke-width="5" filter="url(#${id}s)"/>
    <path d="${arch(24, 26, 192, 284)}" fill="none" stroke="#E4CFAE" stroke-width=".8"/>
    <rect x="34" y="322" width="26" height="6" rx="2" fill="#CFC5B9"/><rect x="180" y="322" width="26" height="6" rx="2" fill="#CFC5B9"/>`;
})();
const heroSign = $('.hero-sign'), archBtn = $('.arch-btn');
const FLICK = [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .15, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: .45, offset: .62 }, { opacity: 1 }];
function setLight(host, on, btn) {
  host.classList.toggle('is-off', !on);
  if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (on && !RM) $$('.a-glow', host).forEach(g => g.animate(FLICK, { duration: 520, easing: 'linear' }));
  $$('.a-panel', host).forEach(p => p.setAttribute('fill', on ? p.dataset.on || p.getAttribute('fill') : '#E9E2D8'));
}
$$('.a-panel').forEach(p => p.dataset.on = p.getAttribute('fill'));
archBtn.addEventListener('click', () => setLight(heroSign, heroSign.classList.contains('is-off'), archBtn));

/* ---------- the opening: their logo, about 2.4 s ---------- */
const sign = $('#sign');
const VB = LOGO.viewBox;
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false, strokeColor: '#181411' },
  exit: 'split',
  handoff: { at: 1.8, dur: .5 },
  beats: [
    // the arch lights up from behind before anything is drawn
    { type: 'custom', at: 0, run(c) {
      const d = document.createElementNS(NS, 'defs'), f = document.createElementNS(NS, 'filter'), b = document.createElementNS(NS, 'feGaussianBlur');
      f.id = 'introGlow'; f.setAttribute('x', '-50%'); f.setAttribute('y', '-50%'); f.setAttribute('width', '200%'); f.setAttribute('height', '200%');
      b.setAttribute('stdDeviation', '120'); f.appendChild(b); d.appendChild(f);
      const g = document.createElementNS(NS, 'path');
      g.setAttribute('d', arch(VB[0] + 60, VB[1] - 200, VB[2] - 120, VB[3] + 260)); g.setAttribute('fill', '#F3D3A0'); g.setAttribute('filter', 'url(#introGlow)');
      c.svg.insertBefore(d, c.svg.firstChild); c.svg.insertBefore(g, c.svg.children[2]); c.temp(d); c.temp(g);
      c.animate(g, [{ opacity: 0 }, { opacity: .2, offset: .18 }, { opacity: .05, offset: .26 }, { opacity: .85, offset: .42 }, { opacity: .85, offset: .82 }, { opacity: 0 }], { at: .05, dur: 2.05, ease: 'linear' });
      return 2.1;
    } },
    // the S and its oval are one stroke in their logo: it draws in one go, then fills
    { type: 'trace', target: 'mark', at: .1, dur: .8, ease: 'cubic-bezier(.5,.05,.3,1)' },
    { type: 'fill', target: 'mark', at: .82, dur: .4 },
    { type: 'rise', target: 'sip', at: .88, stagger: .07, dur: .5, dy: 60 },
    { type: 'rise', target: 'savor', at: 1.0, stagger: .06, dur: .5, dy: 60 },
    // EVENTS tracks out from the middle
    { type: 'custom', at: 1.2, run(c) {
      const L = c.pick('events'), mid = L.reduce((a, x) => a + (x.p.bbox[0] + x.p.bbox[2]) / 2, 0) / L.length;
      L.forEach(x => {
        const dx = (mid - (x.p.bbox[0] + x.p.bbox[2]) / 2) * .72;
        c.animate(x.g, [{ opacity: 0, translate: `${dx.toFixed(1)}px 0px` }, { opacity: 1, translate: '0px 0px' }], { at: 1.2, dur: .6, ease: 'cubic-bezier(.2,.8,.2,1)' });
      });
      return 1.8;
    } },
    // petals drift down past the arch
    { type: 'particles', shape: 'petal', from: [VB[0] + VB[2] * .45, VB[1] - 120], angle: 90, spread: 170, speed: 480, gravity: 160, size: 42, life: 1.6, count: 24, dur: .9, at: .45, opacity: .9, color: ['#FFFDF9', '#F1E3D6', '#E6BC87', '#FFFFFF'] },
    { type: 'sweep', at: 1.45, dur: .55 }
  ]
});

/* ---------- the stage: their sign standing behind a dressed table ---------- */
const st = { event: 'wedding', names: '', style: 'script', extras: new Set(), date: '', guests: '', venue: '', you: '', demo: '' };
const stage = $('#stage');
const cup = (x, y, k) => {
  const tops = ['#FFF9EE', '#E8E1D5', '#C6A17E'], mids = ['#8D6D5F', '#C6A17E', '#755646', '#E6BC87'];
  return `<g class="cup" style="--d:${(k * .035).toFixed(3)}s"><rect x="${x}" y="${y}" width="7" height="9" rx="1" fill="#FFFDF9" opacity=".55" stroke="#D8CFC4" stroke-width=".4"/>
    <rect x="${x + .6}" y="${y + 5}" width="5.8" height="3.4" fill="${mids[k % 4]}"/><rect x="${x + .6}" y="${y + 2.4}" width="5.8" height="2.6" fill="${tops[k % 3]}"/>
    <circle cx="${x + 3.5}" cy="${y + 1.8}" r="1.3" fill="${k % 3 ? '#8D6D5F' : '#E6BC87'}"/></g>`;
};
function riser(x0, w, k0) {
  let s = `<rect x="${x0}" y="196" width="${w}" height="10" fill="#FFFDF9" opacity=".5" stroke="#C6A17E" stroke-width="1"/>
    <rect x="${x0 + 10}" y="180" width="${w - 20}" height="5" fill="#FFFDF9" opacity=".6" stroke="#C6A17E" stroke-width="1"/>
    <line x1="${x0 + 13}" y1="185" x2="${x0 + 13}" y2="196" stroke="#C6A17E" stroke-width="1"/><line x1="${x0 + w - 13}" y1="185" x2="${x0 + w - 13}" y2="196" stroke="#C6A17E" stroke-width="1"/>`;
  let k = k0;
  for (let x = x0 + 3; x <= x0 + w - 10; x += 9) s += cup(x, 187, k++);
  for (let x = x0 + 13; x <= x0 + w - 20; x += 9) s += cup(x, 171, k++);
  return s;
}
const coupe = (x, y, k) => `<g class="cup" style="--d:${(k * .05).toFixed(2)}s"><path d="M${x - 7} ${y} Q${x} ${y + 7} ${x + 7} ${y} Z" fill="${k % 2 ? '#E6BC87' : '#EBC3B5'}" opacity=".9"/>
  <path d="M${x - 7.5} ${y} Q${x} ${y + 7.5} ${x + 7.5} ${y}" fill="none" stroke="#FFFDF9" stroke-width=".8"/><line x1="${x}" y1="${y + 4}" x2="${x}" y2="${y + 9.5}" stroke="#F3EEE6" stroke-width="1"/>
  <ellipse cx="${x}" cy="${y + 10}" rx="3.5" ry="1" fill="#F3EEE6"/>${k === 5 ? `<circle cx="${x + 4}" cy="${y - 1}" r="1.6" fill="#8D6D5F"/>` : ''}</g>`;

function wreath(cx, cy, r) {
  let s = '';
  [-1, 1].forEach(side => {
    for (let i = 0; i < 9; i++) {
      const a = (100 + i * 17) * Math.PI / 180, x = cx + side * Math.cos(a) * -r, y = cy + Math.sin(a) * r, rot = side * (i * 17 + 10);
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2" ry="4.6" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="#8D6D5F" stroke-width=".7"/>`;
    }
    s += `<path d="M${cx + side * 6} ${cy + r + 2} Q${cx + side * (r + 8)} ${cy + 4} ${cx + side * r * .55} ${cy - r}" fill="none" stroke="#8D6D5F" stroke-width=".7"/>`;
  });
  // three small roses at the top and a bow at the bottom
  [[0, -r - 3, 3.6], [-7, -r + 1, 2.6], [7, -r + 1, 2.6]].forEach(([dx, dy, rr]) => s += `<circle cx="${cx + dx}" cy="${cy + dy}" r="${rr}" fill="#FFFDF9" stroke="#8D6D5F" stroke-width=".7"/><path d="M${cx + dx - rr * .5} ${cy + dy} q${rr * .5} ${-rr * .6} ${rr} 0" fill="none" stroke="#8D6D5F" stroke-width=".55"/>`);
  s += `<path d="M${cx - 6} ${cy + r + 4} q6 -5 6 0 q0 -5 6 0 M${cx} ${cy + r + 4} l-4 6 M${cx} ${cy + r + 4} l4 6" fill="none" stroke="#8D6D5F" stroke-width=".7"/>`;
  return s;
}

stage.innerHTML = `<defs>${archDefs('st')}
  <linearGradient id="folds" x1="0" x2="1"><stop offset="0" stop-color="#E9E0D5"/><stop offset=".5" stop-color="#F6F0E8"/><stop offset="1" stop-color="#DED3C7"/></linearGradient>
  <pattern id="drape" width="22" height="300" patternUnits="userSpaceOnUse"><rect width="22" height="300" fill="url(#folds)"/></pattern>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCD3C8"/><stop offset="1" stop-color="#EEE8E0"/></linearGradient>
  <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF9"/><stop offset="1" stop-color="#ECE4DA"/></linearGradient>
  <radialGradient id="pool" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F3D3A0" stop-opacity=".75"/><stop offset="1" stop-color="#F3D3A0" stop-opacity="0"/></radialGradient>
  <clipPath id="frontClip"><rect x="156" y="214" width="48" height="38" rx="2"/></clipPath>
</defs>
<rect width="360" height="300" fill="#E6DCD2"/>
<rect width="360" height="258" fill="url(#drape)"/>
<path d="M0 0 H360 V14 Q315 34 270 14 Q225 34 180 14 Q135 34 90 14 Q45 34 0 14 Z" fill="#F4EEE6"/>
<path d="M0 14 Q45 34 90 14 Q135 34 180 14 Q225 34 270 14 Q315 34 360 14" fill="none" stroke="#D9CEC1" stroke-width="1"/>
<rect y="258" width="360" height="42" fill="url(#floor)"/>
<line x1="0" y1="258" x2="360" y2="258" stroke="#CFC5B9" stroke-width=".8"/>
<ellipse class="a-glow" cx="180" cy="262" rx="120" ry="16" fill="url(#pool)"/>

<g class="s-sign" role="button" tabindex="0" aria-label="Switch the sign light off and on">
  <path class="a-glow" d="${arch(118, 10, 124, 234)}" fill="#E6BC87" opacity=".8" filter="url(#stb)"/>
  <path d="${arch(124, 16, 112, 226)}" fill="#FFFDF9" stroke="#D9D0C5" stroke-width=".9"/>
  <path class="a-panel" d="${arch(132, 26, 96, 214)}" fill="url(#stp)"/>
  <path class="a-glow" d="${arch(132, 26, 96, 214)}" fill="none" stroke="#FFF4DD" stroke-width="3.2" filter="url(#sts)"/>
  <path d="${arch(132, 26, 96, 214)}" fill="none" stroke="#E4CFAE" stroke-width=".6"/>
  <g id="sg-script" class="sg">
    <text x="180" y="110" text-anchor="middle" class="t-caps" id="sx-top">WELCOME</text>
    <text x="180" y="122" text-anchor="middle" class="t-sub" id="sx-sub">TO THE WEDDING OF</text>
    <text x="180" y="153" text-anchor="middle" class="t-script" id="sx-names">Layla &amp; Adam</text>
    <text x="180" y="176" text-anchor="middle" class="t-sub" id="sx-foot"></text>
    <text x="180" y="190" text-anchor="middle" class="t-sub" id="sx-date"></text>
  </g>
  <g id="sg-crest" class="sg" style="display:none">
    <g>${wreath(180, 146, 30)}</g>
    <text x="180" y="159" text-anchor="middle" class="t-mono" id="cx-mono">LA</text>
    <text x="180" y="196" text-anchor="middle" class="t-sub" id="cx-date"></text>
  </g>
</g>

<g id="o-tea" class="opt">
  <circle cx="16" cy="252" r="6" fill="none" stroke="#C6A17E" stroke-width="1.6"/><circle cx="50" cy="252" r="6" fill="none" stroke="#C6A17E" stroke-width="1.6"/>
  <rect x="6" y="196" width="54" height="4" rx="1" fill="#FFFDF9" stroke="#C6A17E" stroke-width="1"/>
  <rect x="6" y="232" width="54" height="4" rx="1" fill="#FFFDF9" stroke="#C6A17E" stroke-width="1"/>
  <line x1="8" y1="200" x2="8" y2="246" stroke="#C6A17E" stroke-width="1.4"/><line x1="58" y1="200" x2="58" y2="246" stroke="#C6A17E" stroke-width="1.4"/>
  <path d="M58 200 q8 -2 8 -12" fill="none" stroke="#C6A17E" stroke-width="1.4"/>
  <path d="M20 196 q-2 -12 4 -16 h8 q6 4 4 16 Z" fill="#C6A17E"/><path d="M36 186 q6 -1 9 -6" fill="none" stroke="#C6A17E" stroke-width="1.6"/>
  <rect x="25" y="176" width="6" height="4" rx="1" fill="#755646"/><path d="M20 186 q-5 0 -5 5 q0 4 5 4" fill="none" stroke="#C6A17E" stroke-width="1.2"/>
  ${[44, 51].map((x, k) => `<g class="cup" style="--d:${.1 + k * .06}s"><path d="M${x - 3} 188 h7 l-1 8 h-5 Z" fill="#FFFDF9" stroke="#B7B1A9" stroke-width=".5"/><text x="${x + .5}" y="194.4" text-anchor="middle" class="t-cupS">S</text></g>`).join('')}
  ${[14, 22, 30, 38, 46].map((x, k) => `<g class="cup" style="--d:${.2 + k * .05}s"><path d="M${x - 3} 223 h7 l-1 9 h-5 Z" fill="#FFFDF9" stroke="#B7B1A9" stroke-width=".5"/><text x="${x + .5}" y="230" text-anchor="middle" class="t-cupS">S</text></g>`).join('')}
</g>

<g id="table">
  <rect x="64" y="204" width="232" height="5" fill="#FFFDF9" stroke="#DDD3C7" stroke-width=".6"/>
  <rect x="66" y="209" width="228" height="49" fill="url(#cloth)"/>
  <path d="M66 209 Q104 236 142 209 Q180 236 218 209 Q256 236 294 209" fill="none" stroke="#DCD2C6" stroke-width="1.2"/>
  <path d="M66 209 Q104 230 142 209 Q180 230 218 209 Q256 230 294 209 V214 Q256 236 218 214 Q180 236 142 214 Q104 236 66 214 Z" fill="#F6F0E8"/>
  ${[66, 142, 218, 294].map(x => `<path d="M${x} 209 q-3 22 0 49" fill="none" stroke="#E2D9CE" stroke-width="1"/>`).join('')}
</g>

<g id="o-front" class="opt">
  <rect x="152" y="210" width="56" height="46" rx="3" fill="#E6BC87" opacity=".55" filter="url(#stb)" class="a-glow"/>
  <rect x="155" y="213" width="50" height="40" rx="2" fill="#FFFDF9" stroke="#C6A17E" stroke-width="1.2"/>
  <rect class="a-panel" x="158" y="216" width="44" height="34" rx="1" fill="#FFF6E6" data-on="#FFF6E6"/>
  <text x="180" y="240" text-anchor="middle" class="t-front" id="fx-mono">LA</text>
</g>

<g id="o-desserts" class="opt">${riser(70, 70, 0)}${riser(220, 70, 12)}</g>

<g id="o-mocktails" class="opt">
  <rect x="308" y="214" width="36" height="44" fill="#FFFDF9" stroke="#DDD3C7" stroke-width=".7"/>
  <rect x="304" y="210" width="44" height="5" fill="#FFFDF9" stroke="#C6A17E" stroke-width=".8"/>
  ${coupe(311, 199, 0)}${coupe(326, 199, 1)}${coupe(341, 199, 2)}${coupe(318.5, 188, 3)}${coupe(333.5, 188, 4)}${coupe(326, 177, 5)}
</g>`;

/* sign text by event, in the way their signs read */
const LINES = {
  wedding: ['WELCOME', 'TO THE WEDDING OF', ''], henna: ['WELCOME TO', '', 'HENNA NIGHT'], engagement: ['WELCOME', 'TO THE ENGAGEMENT OF', ''],
  bridal: ['WELCOME TO', '', 'BRIDAL SHOWER'], birthday: ['CELEBRATING', '', 'BIRTHDAY'], baby: ['WELCOME TO', '', 'BABY SHOWER'],
  grad: ['CONGRATULATIONS', '', 'CLASS OF ' + new Date().getFullYear()], other: ['WELCOME', '', '']
};
const sampleNames = () => ({ wedding: 'Layla & Adam', engagement: 'Layla & Adam', henna: 'Layla', bridal: "Layla's", birthday: "Layla's", baby: 'Baby Layla', grad: 'Layla', other: 'Layla & Adam' }[st.event]);
const shownNames = () => st.names.trim() || st.demo || '';
const initials = n => {
  const w = n.replace(/['’]s\b/g, '').split(/\s*(?:&|and|\+|\|)\s*|\s+/i).filter(x => /[A-Za-z]/.test(x) && !/^baby$/i.test(x));
  return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || 'S')[0]).toUpperCase();
};
const fmtDate = d => { if (!d) return ''; const [y, m, dd] = d.split('-'); return `${m}|${dd}|${y}`; };
function fit(el, max, size) {
  el.style.fontSize = size + 'px';
  try { const w = el.getComputedTextLength(); if (w > max) el.style.fontSize = (size * max / w).toFixed(2) + 'px'; } catch (e) { }
}
function render() {
  const L = LINES[st.event], n = shownNames() || sampleNames(), mono = initials(n);
  $('#sx-top').textContent = L[0];
  $('#sx-sub').textContent = L[1];
  $('#sx-names').textContent = n;
  $('#sx-foot').textContent = L[2];
  $('#sx-date').textContent = fmtDate(st.date);
  fit($('#sx-top'), 62, L[0].length > 10 ? 6.4 : 8.5);
  fit($('#sx-names'), 84, 25);
  // a single initial sits in their serif like the C on their henna sign; two read as a pair
  const m = $('#cx-mono'); m.textContent = mono; m.classList.toggle('pair', mono.length > 1);
  $('#cx-date').textContent = fmtDate(st.date) || L[2] || '';
  $('#fx-mono').textContent = mono; $('#fx-mono').classList.toggle('pair', mono.length > 1);
  $('#sg-script').style.display = st.style === 'script' ? '' : 'none';
  $('#sg-crest').style.display = st.style === 'crest' ? '' : 'none';
  C.extras.forEach(x => $('#o-' + x.id).classList.toggle('on', st.extras.has(x.id)));
  $$('.ex').forEach(b => b.setAttribute('aria-pressed', st.extras.has(b.dataset.id) ? 'true' : 'false'));
  $$('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.ev === st.event ? 'true' : 'false'));
  $('#msg').textContent = message();
}
// the names write on from left to right, like a pen across the acrylic
function writeOn(el) {
  if (RM || !el.animate) return;
  el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'cubic-bezier(.4,.1,.3,1)' });
}

/* ---------- controls ---------- */
$('#events').innerHTML = C.events.map(([id, label]) => `<button class="chip" type="button" data-ev="${id}" aria-pressed="false">${esc(label)}</button>`).join('');
$('#events').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  st.event = b.dataset.ev; stopDemo(); render(); writeOn($(st.style === 'script' ? '#sg-script' : '#sg-crest'));
});
$('#names').addEventListener('input', e => { st.names = e.target.value; stopDemo(); render(); });
$$('#style input').forEach(r => r.addEventListener('change', () => { st.style = r.value; render(); writeOn($(st.style === 'script' ? '#sg-script' : '#sg-crest')); }));
$('#extras').innerHTML = C.extras.map(x => `<button class="ex" type="button" data-id="${x.id}" aria-pressed="false"><i aria-hidden="true">✓</i><span><b>${esc(x.name)}</b><small>${esc(x.line)}</small></span></button>`).join('');
$('#extras').addEventListener('click', e => {
  const b = e.target.closest('.ex'); if (!b) return;
  const id = b.dataset.id; st.extras.has(id) ? st.extras.delete(id) : st.extras.add(id); render();
});
[['date', 'date'], ['guests', 'guests'], ['venue', 'venue'], ['you', 'you']].forEach(([el, k]) => $('#' + el).addEventListener('input', e => { st[k] = e.target.value; render(); }));
const stageSign = $('.s-sign', stage), stageHost = $('.stage-wrap');
const toggleStage = () => setLight(stageHost, stageHost.classList.contains('is-off'));
stageSign.addEventListener('click', toggleStage);
stageSign.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleStage(); } });

/* tabs */
const tabs = $$('[role=tab]');
function selectTab(t, focus) {
  tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  if (focus) t.focus();
  if (innerWidth < 900) { const top = $('.panel').getBoundingClientRect().top; if (top < 56 || top > innerHeight * .7) scrollBy({ top: top - innerHeight * .45, behavior: RM ? 'auto' : 'smooth' }); }
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) selectTab(tabs[(i + d + tabs.length) % tabs.length], true); });
});
$$('[data-go]').forEach(b => b.addEventListener('click', () => selectTab($('#' + b.dataset.go))));

/* ---------- the hand-off: WhatsApp with everything filled in, Instagram DM as the fallback ---------- */
function message() {
  const ev = C.events.find(e => e[0] === st.event)[1], ex = C.extras.filter(x => st.extras.has(x.id)).map(x => x.name);
  const out = ['Hi Sip & Savor! I set up my table on your website:', 'Event: ' + ev];
  out.push('Names on the sign: ' + (st.names.trim() || '(to add)'));
  out.push('Sign: ' + (st.style === 'script' ? 'names in script' : 'monogram crest (' + initials(st.names.trim() || sampleNames()) + ')'));
  out.push('On the table: ' + (ex.length ? ex.join(', ') : 'not sure yet, what do you suggest?'));
  if (st.date) out.push('Date: ' + fmtDate(st.date));
  if (st.guests) out.push('Guests: about ' + st.guests);
  if (st.venue.trim()) out.push('Venue / city: ' + st.venue.trim());
  if (st.you.trim()) out.push('From: ' + st.you.trim());
  out.push('Is my date open, and what would this look like for us?');
  return out.join('\n');
}
const order = Order.create({ key: 'sipandsavorevents', name: C.name, items: [], channels: { whatsapp: C.whatsapp, ig: C.ig }, format: message });
$('#send-wa').addEventListener('click', () => order.send('wa'));
$('#send-ig').addEventListener('click', () => order.send('ig'));

/* ---------- the stage teaches itself: names write on, then the table fills ---------- */
let demoT = [], demoDone = false;
function stopDemo() { demoT.forEach(clearTimeout); demoT = []; demoDone = true; st.demo = ''; }
function demo() {
  if (demoDone) return; demoDone = true;
  const full = 'Layla & Adam';
  if (RM) { st.demo = full; st.extras.add('desserts'); st.extras.add('mocktails'); render(); return; }
  st.demo = ' '; render();
  [...full].forEach((ch, i) => demoT.push(setTimeout(() => { st.demo = full.slice(0, i + 1); render(); }, 250 + i * 70)));
  demoT.push(setTimeout(() => { st.extras.add('desserts'); render(); }, 1300));
  demoT.push(setTimeout(() => { st.extras.add('mocktails'); render(); }, 1900));
  demoT.push(setTimeout(() => { st.extras.add('front'); render(); }, 2500));
}
render();
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); demo(); } }, { threshold: .45 });
  io.observe(stage);
} else demo();
document.fonts && document.fonts.ready.then(render);

/* ---------- page machinery ---------- */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#closer, footer');
UI.reveal();
