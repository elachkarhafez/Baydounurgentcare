/* Padel Town: the site's behaviour. The concept: the page is the club's front desk, because everything they post is
   about getting you on court (the hours, the prices, tonight's free slot). The booking engine is the shared kit
   (kit/booking: ClubKit store, ClubMail emails, ClubAssistant chat) with render/club.json; the look is theirs. */
const { Sign, Hours, UI } = Prime, C = CONFIG, $ = UI.$, $$ = UI.$$, esc = UI.esc;
const LOGO = /*PARTS*/;
const K = window.CLUB, S = ClubKit.create(K), A = ClubAssistant.create(S, K);
const RM = UI.RM(), money = S.prices.money, COURTS = S.COURTS;

/* ---------- 1. the opening: their logo, traced. Swoosh sweeps in, Padel writes itself, the player swings, the ball arcs in ---------- */
const sign = $('#sign');
const ballArc = (c, b) => {
  const x = c.S.parts.ball; if (!x) return b.at;
  const dx = -1330, dy = -170, h = 430, N = 9, kf = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, X = dx * (1 - t), Y = dy * (1 - t) - 4 * h * t * (1 - t);
    kf.push({ translate: `${X.toFixed(1)}px ${Y.toFixed(1)}px`, rotate: `${(-540 * (1 - t)).toFixed(0)}deg`, scale: (.45 + .55 * t).toFixed(2), opacity: i === 0 ? 0 : 1, offset: t });
  }
  c.animate(x.g, kf, { at: b.at, dur: b.dur, ease: 'cubic-bezier(.25,.1,.35,1)' });
  c.animate(x.lit, [{ opacity: 1 }, { opacity: 1 }], { at: 0, dur: .01 });
  c.animate(x.g, [{ scale: 1.18 }, { scale: .94, offset: .5 }, { scale: 1 }], { at: b.at + b.dur, dur: .28, ease: 'ease-out' });
  return b.at + b.dur + .28;
};
const swing = (c, b) => {
  const x = c.S.parts.player; if (!x) return b.at;
  c.animate(x.g, [{ opacity: 0, rotate: '-16deg', translate: '-30px 60px' }, { opacity: 1, rotate: '-14deg', translate: '0px 0px', offset: .35 }, { opacity: 1, rotate: '9deg', offset: .72 }, { opacity: 1, rotate: '0deg' }], { at: b.at, dur: b.dur, ease: 'cubic-bezier(.3,.7,.2,1)' });
  c.animate(x.lit, [{ opacity: 1 }, { opacity: 1 }], { at: 0, dur: .01 });
  return b.at + b.dur;
};
Sign.intro(sign, LOGO, {
  mount: { label: 'Padel Town', glow: false },
  exit: 'lift',
  handoff: { at: 1.8, dur: .5 },
  stageWidth: Math.min(innerWidth * .74, 420),
  beats: [
    { type: 'trace', target: 'swoosh', at: 0, dur: .5, stagger: .05 },
    { type: 'fill', target: 'swoosh', at: .4, dur: .3 },
    { type: 'trace', target: 'padel', at: .1, dur: .55, stagger: .07 },
    { type: 'fill', target: 'padel', at: .55, dur: .32, stagger: .05 },
    { type: 'custom', at: .5, dur: .7, run: swing },
    { type: 'custom', at: .92, dur: .58, run: ballArc },
    { type: 'rise', target: 'town', at: .95, dur: .45, stagger: .06 },
    { type: 'fill', target: 'town', at: .95, dur: .28, stagger: .06 },
    { type: 'particles', from: 'ball', shape: 'dot', count: 14, color: ['#CDEB2E', '#ffffff', '#8FB21A'], at: 1.5, dur: .12, speed: 520, gravity: 900, size: 16, life: .55 },
    { type: 'pop', target: 'seam', at: 1.48, dur: .28 },
    { type: 'sweep', at: 1.55, dur: .42 }
  ]
});

/* ---------- helpers ---------- */
const durShort = m => (m / 60) + (m === 60 ? ' hour' : ' hours');
const hm24 = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const cname = id => S.court(id).name;
const wa = text => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
const freeCourts = (date, min, dur) => COURTS.filter(c => S.free(c.id, date, min, dur)).map(c => c.id);
const T0 = () => S.now();

/* ---------- 2. the booking picker (their own look, the kit's engine) ---------- */
const st = { date: null, dur: 60, court: 'any', min: null, players: 4, coupon: '', couponOk: false };
const sheets = { auth: UI.sheet($('#sh-auth')), done: UI.sheet($('#sh-done')), form: UI.sheet($('#sh-form')), chat: UI.sheet($('#sh-chat'), { focus: '#say-in' }) };

function renderDays() {
  const t = T0().date; if (!st.date) st.date = t;
  const out = [];
  for (let i = 0; i < S.HORIZON; i++) {
    const d = S.addDays(t, i), dt = new Date(d + 'T12:00:00Z');
    const top = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : dt.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
    out.push(`<button class="chip" type="button" data-day="${d}" aria-pressed="${d === st.date}"><span>${top}</span><b>${dt.getUTCDate()}</b><span>${dt.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}</span></button>`);
  }
  $('#days').innerHTML = out.join('');
}
function renderDurs() {
  $('#durs').innerHTML = S.DURATIONS.map(m => { const q = S.prices.quote({ court: COURTS[0].id, date: st.date, min: 18 * 60, dur: m }); return `<button type="button" data-dur="${m}" aria-pressed="${m === st.dur}"><small>${durShort(m)}</small><b>${money(q.total)}</b></button>`; }).join('');
}
function renderCourts() {
  const opts = [['any', 'Any']].concat(COURTS.map(c => [c.id, c.name]));
  $('#courts').innerHTML = opts.map(([v, l]) => `<button type="button" data-court="${v}" aria-pressed="${v === st.court}">${l}</button>`).join('');
}
function renderPlayers() { $('#players').innerHTML = [2, 3, 4].map(n => `<button type="button" data-players="${n}" aria-pressed="${n === st.players}"><b>${n}</b><small>players</small></button>`).join(''); }
function freeAt(min) { const f = freeCourts(st.date, min, st.dur); return st.court === 'any' ? f : f.filter(c => c === st.court); }
function renderTimes() {
  const rows = [];
  for (let m = 0; m < 1440; m += S.STEP) {
    const ids = st.court === 'any' ? COURTS.map(c => c.id) : [st.court], why = ids.map(c => S.why(c, st.date, m, st.dur));
    if (why.every(w => w === 'past' || w === 'closed' || w === 'far')) continue;
    const free = ids.filter((c, i) => !why[i]);
    const sub = free.length ? (st.court === 'any' ? (free.length > 1 ? 'both courts' : cname(free[0])) : 'free') : why.includes('blocked') && !why.includes('booked') ? 'blocked' : 'taken';
    rows.push(`<button class="t" type="button" data-min="${m}" ${free.length ? '' : 'aria-disabled="true" data-full="1"'} aria-pressed="${m === st.min}" aria-label="${S.fmtTime(m)}, ${sub}">${hm24(m)}<small>${sub}</small></button>`);
  }
  $('#times').innerHTML = rows.join('') || `<p class="times-empty">We're closed for the rest of today. Pick tomorrow, we open at 9 AM.</p>`;
  if (st.min != null && !freeAt(st.min).length) st.min = null;
  const dc = $('[data-demo-clock]'); if (S.clock.speed !== 1 || S.clock.shifted) { dc.hidden = false; dc.textContent = 'Demo clock: ' + S.fmtTime(T0().min); } else dc.hidden = true;
}
function quote(court) { const me = S.auth.me(); return S.prices.quote({ court: court || COURTS[0].id, date: st.date, min: st.min != null ? st.min : 18 * 60, dur: st.dur, players: st.players, coupon: st.couponOk ? st.coupon : '', memberId: me && me.id }); }
function renderSum() {
  const slot = st.min != null ? freeAt(st.min) : [], court = slot.length ? slot[0] : null, q = quote(court), off = q.lines.filter(l => l.coupon)[0], base = q.lines.filter(l => !l.coupon && !l.error).reduce((a, l) => a + l.amount, 0);
  $('#sum-list').innerHTML = [
    ['Day', S.rel(st.date) + (S.rel(st.date) === 'Today' || S.rel(st.date) === 'Tomorrow' ? ', ' + S.fmtDate(st.date) : '')], ['Time', st.min != null ? S.fmtTime(st.min) + ' to ' + S.fmtTime(st.min + st.dur) : 'Pick a time'],
    ['Court', court ? cname(court) + ' (covered)' : (st.court === 'any' ? 'Any free court' : cname(st.court))],
    ['Length', durShort(st.dur)], ['Players', st.players], ['Price', money(base)]
  ].concat(off ? [['Code ' + off.coupon, '-' + money(-off.amount)]] : []).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  $('#sum-total').innerHTML = (off ? `<s>${money(base)}</s>` : '') + money(q.total);
  renderWho(); renderWallet();
  $('#reserve').disabled = st.min == null;
  $('#reserve').textContent = st.min == null ? 'Pick a time' : 'Reserve ' + S.fmtTime(st.min);
}
function renderWho() {
  const me = S.auth.me(), el = $('#who');
  if (me) { el.innerHTML = `<div class="who-me"><span>Booking as <b>${esc(me.name)}</b><br><small>${esc(me.phone || me.email)}</small></span><a class="linkish" href="account/">My account</a></div>`; return; }
  if (el.dataset.mode === 'guest') {
    if (!$('#g-name')) el.innerHTML = `<div class="row2"><label class="field"><span>Your name</span><input id="g-name" autocomplete="name"></label><label class="field"><span>Phone</span><input id="g-phone" type="tel" inputmode="tel" autocomplete="tel"></label></div><button type="button" class="linkish" data-signup>Make an account instead</button>`;
    return;
  }
  el.innerHTML = `<div class="who-nudge"><b>Save your bookings, get rewards.</b> An account keeps your bookings in one place and stamps your loyalty card every game you play.<div class="row2" style="margin-top:8px"><button type="button" class="btn btn-white btn-sm" data-signup>Create account</button><button type="button" class="btn btn-ghost btn-sm" data-login>Log in</button></div></div><button type="button" class="linkish" data-guest>Continue as guest</button>`;
}
function renderWallet() {
  const me = S.auth.me(), w = $('#wallet');
  const list = me ? S.coupons.wallet(me.id).filter(c => !c.usedAt && !c.expired) : [];
  w.hidden = !list.length;
  w.innerHTML = list.map(c => `<button type="button" data-use="${esc(c.code)}" aria-pressed="${st.couponOk && st.coupon === c.code}">${esc(c.label)} · ${esc(c.code)}</button>`).join('');
}
function applyCoupon(code) {
  const me = S.auth.me(); code = String(code || '').trim().toUpperCase();
  $('#coupon-err').textContent = '';
  if (!code) { st.coupon = ''; st.couponOk = false; renderSum(); return; }
  const r = S.coupons.check(code, me && me.id);
  if (r.error) { st.couponOk = false; st.coupon = ''; $('#coupon-err').textContent = r.error; }
  else { st.coupon = r.coupon.code; st.couponOk = true; $('#coupon-in').value = r.coupon.code; UI.toast(r.coupon.label + ' applied'); }
  renderSum();
}
function renderAll() { renderDays(); renderDurs(); renderCourts(); renderPlayers(); renderTimes(); renderSum(); }

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.dataset.day) { st.date = t.dataset.day; st.min = null; renderDays(); renderTimes(); renderSum(); }
  else if (t.dataset.dur) { st.dur = +t.dataset.dur; renderDurs(); renderTimes(); renderSum(); }
  else if (t.dataset.court) { st.court = t.dataset.court; renderCourts(); renderTimes(); renderSum(); }
  else if (t.dataset.full) {
    // a tap on a full slot is demand the club lost: the owner dashboard counts it (kit missed.log)
    const m = +t.dataset.min, alt = S.slots.nearest(st.court, st.date, m, st.dur, 2);
    S.missed.log({ kind: 'full', court: st.court === 'any' ? null : st.court, date: st.date, min: m, dur: st.dur, players: st.players, source: 'picker' });
    $('#reserve-err').textContent = '';
    UI.toast(S.fmtTime(m) + ' is taken.' + (alt.length ? ' Free nearby: ' + alt.map(a => (a.date === st.date ? '' : S.rel(a.date) + ' ') + S.fmtTime(a.min) + ' (' + cname(a.court) + ')').join(', ') + '.' : ''), 3600);
  }
  else if (t.dataset.min) { st.min = +t.dataset.min; $$('#times .t').forEach(b => b.setAttribute('aria-pressed', b === t)); renderSum(); if (innerWidth < 900) setTimeout(() => $('#sum').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), 120); }
  else if (t.dataset.players) { st.players = +t.dataset.players; renderPlayers(); renderSum(); }
  else if (t.dataset.use) { if (st.couponOk && st.coupon === t.dataset.use) { st.coupon = ''; st.couponOk = false; $('#coupon-in').value = ''; renderSum(); } else applyCoupon(t.dataset.use); }
  else if (t.hasAttribute('data-signup')) { e.preventDefault(); openAuth('signup', t); }
  else if (t.hasAttribute('data-login')) { e.preventDefault(); openAuth('login', t); }
  else if (t.hasAttribute('data-guest')) { $('#who').dataset.mode = 'guest'; renderWho(); $('#g-name').focus(); }
  else if (t.dataset.open) openForm(t.dataset.open, t);
  else if (t.dataset.pick) { const [d, m, c] = t.dataset.pick.split('|'); st.date = d; st.min = +m; st.court = c; renderAll(); $('#book').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
});
$('#coupon-apply').addEventListener('click', () => applyCoupon($('#coupon-in').value));
$('#coupon-in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(e.target.value); } });

$('#reserve').addEventListener('click', () => {
  const me = S.auth.me(), err = $('#reserve-err'); err.textContent = '';
  const slot = freeAt(st.min); if (!slot.length) { err.textContent = 'Someone just took that time. Pick another one.'; renderTimes(); return; }
  let name = me && me.name, phone = me && me.phone;
  if (!me) {
    if ($('#who').dataset.mode !== 'guest') { $('#who').dataset.mode = 'guest'; renderWho(); err.textContent = 'Add your name and phone, or make an account.'; $('#g-name').focus(); return; }
    name = $('#g-name').value.trim(); phone = $('#g-phone').value.trim();
    if (!name || phone.replace(/\D/g, '').length < 7) { err.textContent = 'We need your name and a phone number to hold the court.'; (!name ? $('#g-name') : $('#g-phone')).focus(); return; }
  }
  const total = quote(slot[0]).total;
  const r = S.reserve({ court: slot[0], date: st.date, min: st.min, dur: st.dur, players: st.players, name, phone, memberId: me && me.id, coupon: st.couponOk ? st.coupon : '', via: 'picker' });
  if (r.error) { err.textContent = r.error; renderTimes(); return; }
  st.min = null; st.coupon = ''; st.couponOk = false; $('#coupon-in').value = '';
  renderTimes(); renderSum(); showDone(r.booking, total);
});

function showDone(b, total, from) {
  const me = S.auth.me(), pr = me ? S.loyalty.progress(me.id) : null;
  $('#done-body').innerHTML = `
    <svg class="court-anim" viewBox="0 0 320 130" aria-hidden="true">
      <rect x="10" y="60" width="300" height="64" rx="8" fill="#2261B4"/><path d="M160 60v64M10 92h300" stroke="#fff" stroke-width="2" opacity=".8"/>
      <rect x="156" y="40" width="8" height="24" fill="#0B1B3A"/><path d="M14 60h292" stroke="#0B1B3A" stroke-width="3"/>
      <g class="ball-fly"><circle r="9" fill="#CDEB2E"/><path d="M-6 -6c4 3 4 9 0 12" stroke="#fff" stroke-width="1.6" fill="none"/></g>
    </svg>
    <h3>You're on court</h3>
    <div class="code" aria-label="Booking code">${esc(b.code)}</div>
    <dl><dt>When</dt><dd>${S.rel(b.date)}, ${S.fmtTime(b.min)}</dd><dt>Court</dt><dd>${cname(b.court)}</dd><dt>Length</dt><dd>${durShort(b.dur)}</dd><dt>Players</dt><dd>${b.players}</dd>
    ${b.coupon ? `<dt>Code</dt><dd>${esc(b.coupon)}</dd>` : ''}<dt>Pay at the club</dt><dd>${money(total)}</dd></dl>
    <p class="incl-mini" style="background:var(--mist)"><span style="color:var(--royal)">Included</span> water, towels, racket, balls</p>
    ${pr ? `<p class="reward">Your loyalty card gets a stamp when you check in at the club. ${pr.next ? pr.toNext + ' more to ' + esc(pr.next.label.toLowerCase()) + '.' : ''}</p>` : ''}
    <div class="done-act">
      <button class="btn" type="button" data-ics>Add to calendar</button>
      <a class="btn btn-ghost" href="${S.wa(S.waText(b))}" target="_blank" rel="noopener" style="color:var(--navy)">Send it to the club on WhatsApp</a>
      ${me ? `<a class="btn btn-lime" href="account/">See my bookings</a>` : `<button class="btn btn-lime" type="button" data-signup>Save it to an account</button>`}
    </div>
    <p class="demo-note"><b>Status:</b> ${esc(S.STATUS.reserved)}. Held ${K.holdMinutes} minutes past the start. ${me ? 'Your confirmation email is in your account inbox (demo).' : ''}</p>`;
  $('[data-ics]', $('#done-body')).addEventListener('click', () => S.downloadIcs(b));
  sheets.done.open(from);
}

/* ---------- 3. accounts ---------- */
function openAuth(tab, from) { setTab(tab); sheets.auth.open(from); }
function setTab(tab) {
  $$('.tabs2 button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  $('#f-signup').hidden = tab !== 'signup'; $('#f-login').hidden = tab !== 'login';
  $('#auth-h').textContent = tab === 'signup' ? 'Save your bookings' : 'Welcome back';
}
$$('.tabs2 button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
$('#f-signup').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, err = $('[data-err]', f);
  S.auth.signup({ name: f.name.value, phone: f.phone.value, email: f.email.value, password: f.password.value, optIn: f.optIn.checked })
    .then(r => { if (r.error) { err.textContent = r.error; return; } sheets.auth.close(); UI.toast('Welcome, ' + r.member.name.split(' ')[0] + '. Your welcome email is in your inbox.'); afterAuth(); });
});
$('#f-login').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, err = $('[data-err]', f);
  S.auth.login({ email: f.email.value, password: f.password.value }).then(r => { if (r.error) { err.textContent = r.error; return; } sheets.auth.close(); UI.toast('Logged in as ' + r.member.name); afterAuth(); });
});
function afterAuth() { $('#who').dataset.mode = ''; renderSum(); renderAcct(); renderLoyal(); renderMem(); }
function renderAcct() { const me = S.auth.me(); $('[data-acct-label]').textContent = me ? me.name.split(' ')[0] : 'Log in'; }

/* ---------- 4. their loyalty card ---------- */
let shown = -1;
function renderLoyal() {
  const me = S.auth.me(), L = K.loyalty, pr = me ? S.loyalty.progress(me.id) : null, n = pr ? pr.inCard : 0;
  $('#stamps').innerHTML = Array.from({ length: L.every }, (_, i) => {
    const r = L.tiers.find(x => x.at === i + 1), got = i < n;
    return `<div class="stamp${r ? ' prize' : ''}${got ? ' got' : ''}" style="animation-delay:${i * .07}s" aria-label="Stamp ${i + 1}${r ? ', ' + r.label : ''}${got ? ', stamped' : ''}">${r ? r.short.replace(' ', '<br>') : '<svg><use href="#i-ball"/></svg>'}</div>`;
  }).join('');
  if (n !== shown && pr) { $$('#stamps .stamp.got').forEach(s => s.classList.add('pop')); shown = n; }
  $('[data-loy-me]').textContent = me ? `${me.name.split(' ')[0]}, you have ${n} of ${L.every} stamps${pr.next ? '. ' + pr.toNext + ' more to ' + pr.next.label.toLowerCase() + '.' : '.'}` : '';
  const btn = $('[data-loy-btn]'); btn.textContent = me ? 'See my rewards' : 'Make an account';
  btn.onclick = me ? null : e => { e.preventDefault(); openAuth('signup', btn); };
}

/* ---------- 5. membership, Kids Academy and tournament: saved for the desk (Requests), then handed to WhatsApp ---------- */
function renderMem() {
  const me = S.auth.me(), s = me && me.membership && me.membership.status, el = $('[data-mem-status]');
  el.innerHTML = s === 'active' ? '<span class="badge-member"><i>✓</i>Member</span> Your membership is active.' : s === 'requested' ? '<span class="badge-member pending"><i>…</i>Requested</span> We\'ll call you to set it up.' : '';
}
const FORMS = {
  mem: { title: 'Monthly membership', intro: '$80 a month at Ain Anoub. Leave your details and the club calls you to set it up.', type: 'membership',
    fields: [['name', 'Name', 'text', 'name'], ['phone', 'Phone', 'tel', 'tel'], ['start', 'When do you want to start?', 'select', ['This month', 'Next month']], ['note', 'Anything we should know? (optional)', 'textarea']],
    msg: d => `Hi Padel Town! I'd like the monthly membership at Ain Anoub ($80/month). Name: ${d.name}. Phone: ${d.phone}. Start: ${d.start}.${d.note ? ' ' + d.note : ''}` },
  kids: { title: 'Kids Academy', intro: 'Monday and Friday, 5:00 to 6:00 PM. Ages 8 to 14, all levels welcome.', type: 'academy',
    fields: [['parent', 'Parent\'s name', 'text', 'name'], ['phone', 'Parent\'s phone', 'tel', 'tel'], ['child', 'Child\'s name', 'text'], ['age', 'Child\'s age', 'select', ['8', '9', '10', '11', '12', '13', '14']],
      ['plan', 'Plan', 'radio', [['1x per week, $60 / month', '1x per week, $60 / month'], ['2x per week, $100 / month', '2x per week, $100 / month']]], ['day', 'Which day? (for 1x per week)', 'select', ['Monday', 'Friday']]],
    msg: d => `Hi Padel Town! I'd like to register my child for the Kids Academy (Ain Anoub). Child: ${d.child}, age ${d.age}. Plan: ${/^2x/.test(d.plan) ? d.plan + ', Monday and Friday' : d.plan + ', ' + d.day}. Parent: ${d.parent}, ${d.phone}.` },
  tour: { title: 'Last Tournament of the Year', intro: '18/12/2026 at Ain Anoub. Category E. Entrance $25 per player. 1st prize: 2 rackets.', type: 'tournament',
    fields: [['team', 'Team name (optional)', 'text'], ['p1', 'Player 1', 'text', 'name'], ['phone', 'Player 1 phone', 'tel', 'tel'], ['p2', 'Player 2', 'text'], ['level', 'Your level', 'select', ['Category E', 'Not sure, check with us']]],
    msg: d => `Hi Padel Town! We want a spot in the Last Tournament of the Year (18/12/2026, Category E). Team: ${d.team || '-'}. Players: ${d.p1} and ${d.p2}. Phone: ${d.phone}. Level: ${d.level}. Entrance $25 per player.` }
};
function openForm(key, from) {
  const F = FORMS[key], me = S.auth.me(); $('#form-h').textContent = F.title;
  const pre = { name: me && me.name, parent: me && me.name, p1: me && me.name, phone: me && me.phone };
  $('#form-body').innerHTML = `<p class="form-intro">${esc(F.intro)}</p><form id="f-req" novalidate>${F.fields.map(([n, l, t, x]) => {
    if (t === 'select') return `<label class="field"><span>${l}</span><select name="${n}">${x.map(o => `<option>${o}</option>`).join('')}</select></label>`;
    if (t === 'textarea') return `<label class="field"><span>${l}</span><textarea name="${n}"></textarea></label>`;
    if (t === 'radio') return `<fieldset class="field"><legend>${l}</legend>${x.map(([v, lab], i) => `<label class="check"><input type="radio" name="${n}" value="${v}" ${i ? '' : 'checked'}> <span>${lab}</span></label>`).join('')}</fieldset>`;
    return `<label class="field"><span>${l}</span><input name="${n}" type="${t}" ${x ? `autocomplete="${x}"` : ''} value="${esc(pre[n] || '')}"></label>`;
  }).join('')}<p class="err" data-err></p><button class="btn btn-block" type="submit">Send</button><p class="demo-note"><b>Demo:</b> the club sees this in its dashboard, and WhatsApp opens with your details filled in.</p></form>`;
  const form = $('#f-req');
  form.addEventListener('submit', e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(form)), err = $('[data-err]', form);
    if (key === 'kids' && /^2x/.test(d.plan)) delete d.day;
    const need = F.fields.filter(f => !/optional/.test(f[1]) && f[2] !== 'select' && f[2] !== 'radio').map(f => f[0]);
    const miss = need.find(n => !String(d[n] || '').trim()); if (miss) { err.textContent = 'Please fill in ' + F.fields.find(f => f[0] === miss)[1].toLowerCase() + '.'; form[miss].focus(); return; }
    if (String(d.phone).replace(/\D/g, '').length < 7) { err.textContent = 'Check the phone number.'; form.phone.focus(); return; }
    S.requests.create(F.type, d);
    $('#form-body').innerHTML = `<div class="form-done"><svg class="tickmark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg><h3>Sent to the club</h3><p>We'll call you on ${esc(d.phone)}. Want an answer faster? Send it on WhatsApp too.</p><a class="btn btn-lime btn-block" href="${wa(F.msg(d))}" target="_blank" rel="noopener">Open WhatsApp</a><button class="btn btn-ghost btn-block" type="button" data-close style="margin-top:8px">Done</button></div>`;
    renderMem();
  });
  sheets.form.open(from);
}

/* ---------- 6. the hero desk board: each court, right now ---------- */
function renderBoard() {
  const n = T0();
  $('[data-board-time]').textContent = '· ' + S.fmtTime(n.min);
  $('[data-hero-board]').innerHTML = COURTS.map(c => {
    const o = S.sessions.board(c.id), nx = S.slots.nextFree(c.id, 60, 1)[0];
    const nxt = nx ? (nx.date === n.date ? '' : S.rel(nx.date) + ' ') + S.fmtTime(nx.min) : '';
    const pick = nx ? `data-pick="${nx.date}|${nx.min}|${c.id}"` : '';
    if (['playing', 'soon', 'over'].includes(o.state) && o.booking) return `<li><button type="button" ${pick}><b>${esc(c.name)}</b><span>${o.state === 'over' ? 'Finishing up now' : 'Playing till ' + S.fmtTime(S.fromAbs(Math.round(n.abs + o.leftMs / 6e4)).min)}${nx ? '<br>Next free ' + nxt : ''}</span></button></li>`;
    const freeNow = nx && nx.date === n.date && S.abs(nx.date, nx.min) - n.abs <= 30;
    return `<li class="${freeNow ? 'is-free' : ''}"><button type="button" ${pick}><b>${esc(c.name)}</b><span>${nx ? (freeNow ? 'Free from ' + S.fmtTime(nx.min) : 'Next free ' + nxt) : 'Full this week'}<br>Tap to book</span></button></li>`;
  }).join('');
}

/* ---------- 7. book by chat: the kit's assistant (respond() is the seam for a real model) ---------- */
let actx = A.fresh();
function say(text, who) { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text; $('#msgs').appendChild(m); $('#msgs').scrollTop = 1e6; return m; }
function reply(out) {
  const lines = out.say || [], last = lines.length ? null : say('…', 'bot');
  let m = last; lines.forEach(l => { m = say(l, 'bot'); });
  if (out.chips && out.chips.length) {
    const box = document.createElement('div'); box.className = 'opts';
    out.chips.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; if (i === 0 && /book it|yes|reserve/i.test(c.label)) b.className = 'main'; b.onclick = () => handle(c.say, c.label); box.appendChild(b); });
    m.appendChild(box);
  }
  if (out.booking) {
    const b = out.booking, cal = document.createElement('button'); cal.type = 'button'; cal.className = 'main'; cal.textContent = 'Add to calendar'; cal.onclick = () => S.downloadIcs(b);
    let box = $('.opts', m); if (!box) { box = document.createElement('div'); box.className = 'opts'; m.appendChild(box); } box.prepend(cal);
    renderTimes(); renderSum(); renderBoard();
  }
  $('#msgs').scrollTop = 1e6;
}
function handle(text, label) {
  if (!String(text || '').trim()) return;
  if (/^__form:/.test(text)) { sheets.chat.close(true); openForm({ kids: 'kids', tour: 'tour', coach: 'kids' }[text.slice(7)] || 'kids'); return; }
  say(label || text, 'me');
  const out = A.respond(text, actx); if (out.ctx) actx = out.ctx;
  reply(out);
}
$('#say').addEventListener('submit', e => { e.preventDefault(); const i = $('#say-in'); handle(i.value); i.value = ''; });
$$('[data-ask]').forEach(x => x.addEventListener('click', e => {
  if (!$('#msgs').children.length) {
    const me = S.auth.me();
    say((me ? `Hi ${me.name.split(' ')[0]}! ` : 'Hi! ') + 'Tell me when you want to play and I\'ll find you a court. We\'re open 9 AM till midnight.', 'bot');
    $('#sugg').innerHTML = ['Tonight at 9pm', 'Tomorrow 8pm for 90 min', 'Saturday morning, court 2', 'How much is it?'].concat(me ? ['Use my reward code'] : []).map(s => `<button type="button">${s}</button>`).join('');
    $$('#sugg button').forEach(b => b.onclick = () => handle(b.textContent === 'Use my reward code' ? 'use my reward' : b.textContent));
  }
  sheets.chat.open(e.currentTarget);
}));

/* ---------- 8. tournament countdown, rail, hours, bar, reveals ---------- */
function renderCount() {
  const el = $('[data-countdown]'); if (!el) return;
  const left = Math.max(0, (S.abs(el.dataset.countdown, 17 * 60) - T0().abs) * 6e4);
  const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60;
  el.innerHTML = left ? [[d, 'days'], [h, 'hours'], [m, 'min']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('') : '<div><b>Today</b><span>at Ain Anoub</span></div>';
}
UI.rail($('#rail'), $('#rail-dots'));
Hours.live(s => $$('[data-open-now]').forEach(el => { el.textContent = s.text.replace('12 AM', 'midnight'); el.classList.toggle('is-open', s.open); }), C.hours, C.tz, C.holidays);
UI.bar($('.bar'), '#closer, .foot');
// reveals: fade/rise once, triggered a little before the element arrives so fast scrolling never shows empty space
(function reveal() {
  const els = $$('[data-reveal]');
  if (RM || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px', threshold: 0 });
  els.forEach(e => io.observe(e));
})();

/* ---------- boot: links from /account (?coupon=, ?book=) ---------- */
renderAll(); renderAcct(); renderLoyal(); renderMem(); renderBoard(); renderCount();
const qs = new URLSearchParams(location.search);
if (qs.get('book')) { const [c, d, m, du, p] = qs.get('book').split(','); Object.assign(st, { court: c, date: d, min: +m, dur: +du, players: +p || 4 }); renderAll(); }
if (qs.get('coupon')) applyCoupon(qs.get('coupon'));
setInterval(() => { renderBoard(); renderCount(); S.tick(); }, 15000);
S.on((s, info) => { if (info && (info.remote || info.auth || info.clock)) { renderTimes(); renderSum(); renderBoard(); renderAcct(); renderLoyal(); renderMem(); } });
window.__pt = { st, S, A };
