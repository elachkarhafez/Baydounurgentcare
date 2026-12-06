/* Au Jùs: a page that is half-dunked. Cream paper above the jus line, jus below it, and an order you write as a
   WhatsApp message, because every Au Jùs order starts as a message to 78 962 657. */
const { Sign, Order, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc, RM = UI.RM;
const LOGO = /*PARTS*/;
const NS = 'http://www.w3.org/2000/svg', JUS = '#804216', JUS2 = '#953E0A';
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

/* 1. the sign: their traced brush lettering, plain (no neon), plus a "wet" layer for the dunk */
const sign = $('#sign');
const S = Sign.mount(sign, LOGO, { label: C.name, glow: false });
const [vx, vy, vw, vh] = S.vb, WAVE_Y = vy + vh * .625, DIP = vh * .1;
const wetG = mk('linearGradient', { id: 'ajwet', gradientUnits: 'userSpaceOnUse', x1: 0, y1: vy, x2: 0, y2: vy + vh }, $('defs', S.svg));
[[0, 0], [.5, 0], [.56, .94], [1, 1]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': JUS, 'stop-opacity': a }, wetG));
const wet = mk('g', { class: 'wet' }); S.svg.insertBefore(wet, S.fx);
LOGO.parts.forEach(p => mk('use', { href: '#' + S.id + '-' + p.id, fill: 'url(#ajwet)' }, wet));
const letters = () => Object.values(S.parts).map(x => x.g).concat(wet);
// a drop of jus, pointed at the top
const drop = (s, col) => mk('path', { fill: col, d: `M0 ${-s * 1.5}C${s * .25} ${-s * .6} ${s * .8} ${-s * .1} ${s * .8} ${s * .45}A${s * .8} ${s * .8} 0 1 1 ${-s * .8} ${s * .45}C${-s * .8} ${-s * .1} ${-s * .25} ${-s * .6} 0 ${-s * 1.5}Z` });
// where the jus runs off: the low points of J, U and S
const DRIPS = [[300, 1370], [370, 1330], [560, 1262], [690, 1205], [930, 1140], [1010, 1085]];

/* 2. the opening, about 2.6 s on their cream card: the letters rise while the brush outline draws, they fill red,
   jus comes up from the bottom of the screen, the logo dunks into it and lifts out wet, the jus drains, it drips,
   a shine crosses it, then the card drops away like the sandwich going in and the logo lands in the hero. */
Sign.intro(sign, LOGO, {
  mount: { label: C.name, glow: false },
  handoff: { at: 1.8, dur: .5 },
  beats: [
    { type: 'rise', target: '*', at: 0, stagger: .07, dur: .45, dy: 170 },
    { type: 'trace', target: '*', at: .04, stagger: .07, dur: .5 },
    { type: 'fill', target: '*', at: .42, stagger: .06, dur: .3 },
    { type: 'custom', at: .78, run(ctx, b) {
      const W = vw * 14, x0 = vx + vw / 2 - W / 2, per = vw * .42, amp = vh * .011, off = vh * 1.35;
      const wave = (y, col, op, shift) => {
        let d = `M${x0} ${y}Q${x0 + per / 4} ${y - amp * 2} ${x0 + per / 2} ${y}`;
        for (let x = x0 + per; x <= x0 + W; x += per / 2) d += `T${x.toFixed(0)} ${y}`;
        const n = mk('path', { d: d + `V${y + vh * 3}H${x0}Z`, fill: col, opacity: op }, S.fx); ctx.temp(n);
        ctx.animate(n, [
          { translate: `${shift}px ${off}px`, offset: 0 },
          { translate: `${shift * .4}px 0px`, offset: .3, easing: 'ease-in-out' },
          { translate: `${-shift * .5}px ${amp * 3}px`, offset: .52, easing: 'ease-in-out' },
          { translate: `${-shift * .2}px ${-amp}px`, offset: .7, easing: 'cubic-bezier(.6,0,.9,.4)' },
          { translate: `${-shift}px ${off}px`, offset: 1 }], { at: b.at, dur: 1.05, ease: 'cubic-bezier(.2,.8,.3,1)' });
        // gone for good once it has drained: the sign shrinks into the hero afterwards and would drag the pool back into view
        ctx.animate(n, [{ opacity: op }, { opacity: op, offset: .96 }, { opacity: 0 }], { at: b.at, dur: 1.07, ease: 'linear' });
      };
      wave(WAVE_Y - amp * 2.4, JUS2, .8, per * .5); wave(WAVE_Y, JUS, 1, -per * .35);
      return b.at + 1.05;
    } },
    { type: 'custom', at: 1.0, run(ctx, b) {
      letters().forEach(g => ctx.animate(g, [
        { translate: '0px 0px', offset: 0, easing: 'cubic-bezier(.5,0,.7,.4)' },
        { translate: `0px ${DIP}px`, offset: .3, easing: 'ease-in-out' },
        { translate: `0px ${DIP * .92}px`, offset: .55, easing: 'cubic-bezier(.3,.6,.3,1)' },
        { translate: `0px ${-DIP * .16}px`, offset: .85, easing: 'ease-in-out' },
        { translate: '0px 0px', offset: 1 }], { at: b.at, dur: .72, ease: 'linear' }));
      ctx.animate(wet, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .62 }, { opacity: 0, offset: 1 }], { at: b.at + .16, dur: 1.2, ease: 'linear' });
      return b.at + 1.36;
    } },
    ...DRIPS.map((p, k) => ({ type: 'particles', from: p, shape: (s, col) => drop(s, col), count: 1, color: k % 2 ? JUS2 : JUS, at: 1.5 + k * .035, dur: .05, angle: 90, spread: 6, speed: 60, gravity: 2600, size: 26, life: .5, seed: 11 + k })),
    { type: 'sweep', at: 1.42, dur: .5 },
    { type: 'custom', at: 1.84, run(ctx, b) {
      const ov = $('.pr-ov'); if (!ov) return b.at;
      ctx.animate(ov, [{ translate: '0 0' }, { translate: '0 102%' }], { at: b.at, dur: .55, ease: 'cubic-bezier(.6,0,.75,.3)' });
      return b.at + .55;
    } }
  ],
  onDone: liveSign
});

/* on the page the logo can be dunked again: tap it and it dips, comes up wet and drips */
function liveSign() {
  if (sign.dataset.live || RM()) return;
  sign.dataset.live = '1';
  sign.setAttribute('role', 'button'); sign.tabIndex = 0;
  sign.setAttribute('aria-label', 'Au Jùs logo. Tap to dunk it');
  let busy = false;
  const dunk = () => {
    if (busy || document.documentElement.classList.contains('pr-intro')) return;
    busy = true; setTimeout(() => busy = false, 1500);
    letters().forEach(g => g.animate([
      { translate: '0px 0px', offset: 0, easing: 'cubic-bezier(.5,0,.7,.4)' },
      { translate: `0px ${DIP * .8}px`, offset: .32, easing: 'cubic-bezier(.3,.6,.3,1)' },
      { translate: `0px ${-DIP * .14}px`, offset: .8, easing: 'ease-in-out' },
      { translate: '0px 0px', offset: 1 }], { duration: 620 }));
    wet.animate([{ opacity: 0, offset: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .6 }, { opacity: 0, offset: 1 }], { duration: 1400, delay: 160 });
    DRIPS.forEach(([x, y], k) => {
      const n = mk('g', {}, S.fx); n.appendChild(drop(22, k % 2 ? JUS2 : JUS));
      n.animate([{ transform: `translate(${x}px,${y}px)`, opacity: 0 }, { transform: `translate(${x}px,${y + 20}px)`, opacity: 1, offset: .15, easing: 'cubic-bezier(.6,0,1,.7)' }, { transform: `translate(${x}px,${y + 520}px)`, opacity: 0 }],
        { duration: 520, delay: 430 + k * 45, fill: 'backwards' }).onfinish = () => n.remove();
    });
  };
  sign.addEventListener('click', dunk);
  sign.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dunk(); } });
}

/* 3. the order: a WhatsApp message they'd otherwise type by hand. No totals: only the box price is public. */
const order = Order.create({
  key: 'aujuslb', name: C.name, currency: C.currency, items: C.menu,
  channels: { whatsapp: C.whatsapp, tel: C.phone },
  format(o) {
    const L = o.lines, v = o.values, fries = v.side && v.side !== C.sides[0];
    if (!L.length) return `Hi ${C.name}! I'd like to order a French dip.` + (v.area ? `\nDeliver to: ${v.area}` : '');
    const out = [`Hi ${C.name}! I'd like to order:`];
    L.forEach(l => out.push(`- ${l.qty} x ${l.name}` + (l.id === 'dip' && fries ? `, with ${v.side.toLowerCase()} instead of chips` : '')));
    if (v.area) out.push('Deliver to: ' + v.area);
    out.push('Can you confirm the total and how long it will take?');
    return out.join('\n');
  }
});
const price = it => it.price != null ? '$' + it.price + ' the box' : 'price on WhatsApp';
const T = $('#ticket');
T.innerHTML = `<h3>Your order</h3>` + C.menu.map(it => `
  <div class="t-row" data-id="${esc(it.id)}">
    <div><b>${esc(it.name)}</b><small>${esc(it.line)}. <em>${esc(price(it))}</em></small></div>
    <div class="qty"><button type="button" data-d="-1" aria-label="One less ${esc(it.name)}">&minus;</button><output aria-live="polite">0</output><button type="button" data-d="1" aria-label="One more ${esc(it.name)}">+</button></div>
  </div>`).join('') + `
  <div class="t-side" role="radiogroup" aria-labelledby="side-l" hidden><p class="lab" id="side-l">Side for the box</p>
    <div class="pills">${C.sides.map(s => `<label class="pill"><input type="radio" name="side" value="${esc(s)}"><span>${esc(s)}</span></label>`).join('')}</div>
    <small>Fries are an upgrade. We'll tell you the price on WhatsApp.</small></div>
  <div class="t-area"><label for="area">Where is it going? (optional)</label><input id="area" name="area" type="text" autocomplete="street-address" placeholder="Area and street" maxlength="120"></div>
  <div class="t-msg"><p>Your message</p><div class="bubble" id="bubble"></div></div>
  <div class="t-send"><a class="cta" id="send" data-wa target="_blank" rel="noopener">Send on WhatsApp</a><a class="cta ghost" data-call>Call ${esc(C.phoneLabel)}</a></div>
  <p class="fine t-note">Opens WhatsApp with this message typed in. You press send.</p>`;
const lineOf = id => order.lines.find(l => l.id === id);
if (!order.values.side) order.set('side', C.sides[0]);
function paint() {
  $$('.t-row', T).forEach(r => {
    const l = lineOf(r.dataset.id), q = l ? l.qty : 0;
    $('output', r).textContent = q; $('[data-d="-1"]', r).disabled = !q;
  });
  $('.t-side', T).hidden = !lineOf('dip');
  $$('[name=side]', T).forEach(i => i.checked = i.value === order.values.side);
  $('#bubble').textContent = order.message();
  const wa = order.link('wa'); $$('[data-wa]').forEach(a => a.href = wa);
}
T.addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  const id = b.closest('.t-row').dataset.id, l = lineOf(id), d = +b.dataset.d;
  if (!l && d > 0) order.add(id, { qty: 1 }); else if (l) order.qty(l.key, Math.min(20, l.qty + d));
});
T.addEventListener('change', e => { if (e.target.name === 'side') order.set('side', e.target.value); });
$('#area').value = order.values.area || '';
$('#area').addEventListener('input', e => order.set('area', e.target.value.trim()));
order.on('change', paint); paint();
$$('[data-wa]').forEach(a => a.addEventListener('click', () => order.send('wa', true)));

/* 4. real facts wired from CONFIG: phone, Toters, hours in Beirut time */
$$('[data-call]').forEach(a => { a.href = 'tel:' + C.phone; });
if (C.toters) $('#toters').outerHTML = `<a href="${esc(C.toters)}" target="_blank" rel="noopener">Open ${esc(C.name)} on Toters</a>`;
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
const wk = Hours.week(C.hours, C.tz, C.holidays, 2), rows = [];   // from Tuesday, same hours grouped into one row
wk.forEach(d => { const r = rows[rows.length - 1]; if (r && r.text === d.text) { r.to = d.day; r.today = r.today || d.today; } else rows.push({ from: d.day, to: d.day, text: d.text, today: d.today }); });
$('#hours').innerHTML = rows.map(r => `<li${r.today ? ' aria-current="date"' : ''}><span>${r.from === r.to ? r.from : r.from + ' to ' + r.to}</span><span>${r.text}</span></li>`).join('');

/* 5. the count, the way their own reel counts it up */
const cnt = $('#count'), nf = n => Math.round(n).toLocaleString('en-US');
if (cnt && !RM() && 'IntersectionObserver' in window) {
  cnt.textContent = '0';
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return; io.disconnect();
    const t0 = performance.now(), dur = 1500;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); cnt.textContent = nf(C.sold * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: .6 });
  io.observe(cnt);
}

/* 6. page machinery */
UI.rail($('#rail'), $('#dots'));
UI.bar($('.bar'), '#send, #closer, footer');
UI.reveal();
/* in-page links glide; plain scrolling stays native */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
  const t = a.getAttribute('href').length > 1 && document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
