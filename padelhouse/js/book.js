/* Booking widget, account sheet, confirmation and the booking assistant for the public site.
   Everything goes through window.PH (store.js). */
(function () {
  'use strict';
  const PH = window.PH, C = PH.config, T = PH.time, U = window.PHUI, { $, $$, esc } = U;

  /* ================= account sheet (log in / create account / guest) ================= */
  const Auth = (() => {
    let el, sh, then = null;
    function build() {
      el = document.createElement('div'); el.className = 'sheet'; el.id = 'auth'; el.setAttribute('aria-labelledby', 'auth-h');
      el.innerHTML = `<div class="sheet-top"><h2 id="auth-h">Your Padel House account</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>
<div class="auth-perks"><span><b>Save your bookings</b> and book again in one tap.</span><span><b>Collect points</b> every time you pay: 200 points = a set of balls.</span></div>
<div class="auth-tabs" role="tablist"><button type="button" role="tab" id="t-in" aria-selected="true" data-tab="in">Log in</button><button type="button" role="tab" id="t-up" aria-selected="false" data-tab="up">Create account</button></div>
<form id="f-in" novalidate>
  <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
  <label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
  <p class="err" data-err></p>
  <button class="btn block dark" type="submit">Log in</button>
  <p class="demo-logins">Demo login: <button type="button" data-demo="maya@example.com">maya@example.com</button> / padel123</p>
</form>
<form id="f-up" novalidate hidden>
  <label class="field"><span>Full name</span><input name="name" autocomplete="name" required></label>
  <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
  <div class="row2"><label class="field"><span>Phone</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="70 123 456"></label>
  <label class="field"><span>Birthday (optional)</span><input name="birthday" type="date"></label></div>
  <label class="field"><span>Password</span><input name="password" type="password" autocomplete="new-password" minlength="6" required></label>
  <label class="check"><input type="checkbox" name="optIn"> <span>Send me offers, rewards and tournament news</span></label>
  <p class="err" data-err></p>
  <button class="btn block dark" type="submit">Create my account</button>
</form>
<p class="demo-note" style="margin-top:14px"><span><b>Demo.</b> Accounts live in this browser only. Passwords are stored as salted hashes, never as text.</span></p>`;
      document.body.appendChild(el); sh = U.sheet(el);
      el.addEventListener('click', e => {
        const t = e.target.closest('[data-tab]'); if (t) tab(t.dataset.tab);
        const d = e.target.closest('[data-demo]'); if (d) { const f = $('#f-in', el); f.email.value = d.dataset.demo; f.password.value = 'padel123'; }
      });
      $('#f-in', el).addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target, er = $('[data-err]', f); er.textContent = '';
        try { const m = await PH.auth.login(f.email.value, f.password.value); U.toast('Welcome back, ' + m.name + '.'); done(m); } catch (x) { er.textContent = x.message; }
      });
      $('#f-up', el).addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target, er = $('[data-err]', f); er.textContent = '';
        try { const m = await PH.auth.signup({ name: f.name.value, email: f.email.value, phone: f.phone.value, password: f.password.value, optIn: f.optIn.checked, birthday: f.birthday.value });
          U.toast('You’re in, ' + m.name + '. Check your inbox in your account.'); done(m); } catch (x) { er.textContent = x.message; }
      });
    }
    function tab(t) { $$('[data-tab]', el).forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t))); $('#f-in', el).hidden = t !== 'in'; $('#f-up', el).hidden = t !== 'up'; const f = $(t === 'in' ? '#f-in' : '#f-up', el); setTimeout(() => f.querySelector('input').focus(), 30); }
    function done(m) { sh.close(); const fn = then; then = null; fn && fn(m); }
    return { open(which = 'in', cb) { if (!el) build(); then = cb || null; tab(which); sh.open(); } };
  })();

  /* ================= confirmation ================= */
  const Done = (() => {
    let el, sh;
    function show(b) {
      if (!el) { el = document.createElement('div'); el.className = 'sheet'; el.id = 'booked'; el.setAttribute('aria-labelledby', 'bk-done-h'); document.body.appendChild(el); sh = U.sheet(el); }
      const br = PH.branch(b.branch), w = T.wall(b.startMs), me = PH.auth.me(), line = PH.lineOf(b.branch);
      el.innerHTML = `<div class="sheet-top"><span></span><button class="x" type="button" data-close aria-label="Close">×</button></div>
<div class="done">
  <div class="ballstage" aria-hidden="true">${U.mark('ball', '#fff', '#191D26')}<div class="shadow"></div></div>
  <h3 id="bk-done-h">Reserved. Pay at the club.</h3>
  <div class="code" aria-label="Booking code">${esc(b.code)}</div>
  <p>${esc(T.dateLabel(w.date, { weekday: 'long', month: 'long', day: 'numeric' }))}, ${esc(T.hm(w.min))} to ${esc(T.hm(w.min + b.dur))}<br>Padel House ${esc(br.name)}, court ${b.court}, ${b.players} players</p>
  <div class="acts"><button class="btn dark" type="button" data-ics>Add to calendar</button>${me ? '<a class="btn ghost" href="account/">My bookings</a>' : '<button class="btn ghost" type="button" data-signup>Save it to an account</button>'}</div>
  <p style="font-size:13px;color:var(--muted)">Running late or need to change it? Call or WhatsApp ${esc(line.show)}.${me ? ' The confirmation email is in your account inbox.' : ''}</p>
</div>`;
      $('[data-ics]', el).onclick = () => U.ics(b);
      const su = $('[data-signup]', el); if (su) su.onclick = () => { sh.close(); Auth.open('up', m => { PH.bookings.patch(b.id, x => { x.memberId = m.id; x.name = m.name; x.email = m.email; }); U.toast('Saved to your account.'); }); };
      sh.open();
      const ball = $('.ball', el), shadow = $('.shadow', el);
      if (ball.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ball.animate([{ transform: 'translateY(-90px) scale(.9)', opacity: 0 }, { transform: 'translateY(56px) scale(1.08,.88)', opacity: 1, offset: .35 }, { transform: 'translateY(10px) scale(.97,1.03)', offset: .55 }, { transform: 'translateY(56px) scale(1.04,.94)', offset: .72 }, { transform: 'translateY(38px)', offset: .86 }, { transform: 'translateY(56px)' }], { duration: 1100, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' });
        ball.animate([{ rotate: '-200deg' }, { rotate: '0deg' }], { duration: 1100, easing: 'ease-out', fill: 'both' });
        shadow.animate([{ transform: 'scale(.3)', opacity: .2 }, { transform: 'scale(1.1)', opacity: 1, offset: .35 }, { transform: 'scale(.7)', offset: .55 }, { transform: 'scale(1)' }], { duration: 1100, fill: 'both' });
      } else ball.style.transform = 'translateY(56px)';
    }
    return { show };
  })();

  /* ================= booking widget ================= */
  function mount(root, opts = {}) {
    const st = { branch: opts.branch || C.branches[0].id, date: T.today(), dur: 90, min: null, court: null, players: 4, coupon: '', guest: false, name: '', phone: '' };
    const todayTimes = () => PH.slots.available({ branch: st.branch, date: st.date, dur: st.dur });
    root.innerHTML = `<div class="bk">
  <div class="bk-step"><div class="bk-h"><h3><b>1</b> Pick your house</h3><small data-courtsrc></small></div><div class="chips" role="radiogroup" aria-label="House" data-houses></div></div>
  <div class="bk-step"><div class="bk-h"><h3><b>2</b> Day</h3><small data-tzn>Times are Lebanon time</small></div><div class="chips days" role="radiogroup" aria-label="Day" data-days></div></div>
  <div class="bk-step"><div class="bk-h"><h3><b>3</b> How long, and when</h3></div><div class="seg" role="radiogroup" aria-label="Length" data-durs></div><div data-times></div></div>
  <div class="bk-step"><div class="bk-h"><h3><b>4</b> Court</h3><small data-courtnote></small></div><div class="courts" role="radiogroup" aria-label="Court" data-courts></div></div>
  <div class="bk-step"><div class="bk-h"><h3><b>5</b> Players</h3></div><div class="seg" role="radiogroup" aria-label="Players" data-players></div></div>
  <div class="bk-sum" data-sum></div>
</div>`;
    const R = {}; ['houses', 'days', 'durs', 'times', 'courts', 'players', 'sum', 'courtsrc', 'courtnote'].forEach(k => R[k] = $('[data-' + k + ']', root));

    function houses() {
      R.houses.innerHTML = C.branches.map(b => `<button type="button" class="chip" role="radio" aria-checked="${b.id === st.branch}" data-b="${b.id}">${esc(b.name)}</button>`).join('');
      const b = PH.branch(st.branch), n = PH.settings.courts(st.branch);
      R.courtsrc.textContent = n + (n === 1 ? ' court' : ' courts') + ' · ' + PH.lineOf(st.branch).show;
    }
    function days() {
      const out = [];
      for (let i = 0; i < 14; i++) { const d = T.addDays(T.today(), i), dow = T.dow(d); out.push(`<button type="button" class="chip" role="radio" aria-checked="${d === st.date}" data-d="${d}"><small>${i === 0 ? 'Today' : i === 1 ? 'Tmrw' : T.dayName(d)}</small><b>${+d.slice(8)}</b>${C.discount.days.includes(dow) ? '' : ''}</button>`); }
      R.days.innerHTML = out.join('');
    }
    function durs() { R.durs.innerHTML = C.durations.map(m => `<button type="button" role="radio" aria-checked="${m === st.dur}" data-m="${m}">${T.dur(m)}</button>`).join(''); }
    function players() { R.players.innerHTML = C.players.map(p => `<button type="button" role="radio" aria-checked="${p === st.players}" data-p="${p}">${p}</button>`).join(''); }
    function times() {
      const list = todayTimes().filter(s => !s.past);
      if (st.min != null && !list.some(s => s.min === st.min && s.free.length)) { st.min = null; st.court = null; }
      if (!list.length) { R.times.innerHTML = `<p class="tgroup">No more start times today. Pick another day.</p>`; return; }
      const groups = [['Morning', 0, 12 * 60], ['Afternoon', 12 * 60, 17 * 60], ['Evening', 17 * 60, 24 * 60 + 1]].map(([g, a, b]) => ({ g, a, b, s: list.filter(x => x.min >= a && x.min < b) })).filter(x => x.s.length);
      if (st.min != null) { const gi = groups.findIndex(x => st.min >= x.a && st.min < x.b); if (gi >= 0) st.period = groups[gi].g; }
      if (!st.period || !groups.some(x => x.g === st.period)) st.period = (groups.find(x => x.s.some(y => y.free.length)) || groups[0]).g;
      const tabs = `<div class="seg tseg" role="tablist" aria-label="Time of day" style="display:grid;grid-template-columns:repeat(${groups.length},1fr)">${groups.map(x => `<button type="button" role="tab" aria-checked="${x.g === st.period}" aria-selected="${x.g === st.period}" data-period="${x.g}">${x.g} <small style="opacity:.6;font-weight:600">${x.s.filter(y => y.free.length).length}</small></button>`).join('')}</div>`;
      R.times.innerHTML = tabs + groups.filter(x => x.g === st.period).map(({ g, s }) => {
        return `<p class="tgroup vh">${g}</p><div class="times" style="margin-top:10px">${s.map(x => `<button type="button" class="chip" role="radio" aria-checked="${x.min === st.min}" data-t="${x.min}" ${x.free.length ? '' : 'data-full="1" aria-disabled="true"'} aria-label="${T.hm(x.min)}${x.free.length ? ', ' + x.free.length + ' free' : ', full'}${x.discount ? ', 50% off' : ''}">${T.hm(x.min)}${x.discount && x.free.length ? '<span class="tag">50%</span>' : ''}</button>`).join('')}</div>`;
      }).join('');
    }
    function courts() {
      const n = PH.settings.courts(st.branch), b = PH.branch(st.branch);
      if (st.min == null) { R.courts.innerHTML = `<p style="grid-column:1/-1;font-size:14px;color:var(--muted)">Pick a time and we’ll show which courts are free.</p>`; R.courtnote.textContent = ''; return; }
      const slot = todayTimes().find(s => s.min === st.min) || { free: [] };
      if (!st.court || !slot.free.includes(st.court)) st.court = slot.free[0] || null;
      const out = [];
      for (let c = 1; c <= n; c++) { const free = slot.free.includes(c), picked = c === st.court; out.push(`<button type="button" class="court" role="radio" aria-checked="${picked}" data-c="${c}" ${free ? '' : 'disabled'}>${U.courtSVG(c, picked ? 'picked' : free ? 'free' : 'taken', b.indoor)}<span><b>Court ${c}</b><br><small>${free ? (b.indoor ? 'Indoor' : 'Outdoor') + ', free' : 'Taken'}</small></span></button>`); }
      R.courts.innerHTML = out.join('');
      R.courtnote.textContent = b.example ? 'Court count: example until the club confirms' : '';
    }
    function summary() {
      const me = PH.auth.me(), b = PH.branch(st.branch), line = PH.lineOf(st.branch);
      const slot = st.min != null ? todayTimes().find(s => s.min === st.min) : null;
      const disc = slot && slot.discount;
      const ok = st.min != null && st.court;
      const wallet = me ? PH.wallet.usable(me.id) : [];
      const cv = st.coupon ? PH.coupons.validate(st.coupon, me && me.id) : null;
      R.sum.innerHTML = `<div class="ticket" aria-live="polite">
  <div class="t-h"><strong>Padel House ${esc(b.name)}</strong>${U.mark('mark')}</div>
  <dl><dt>Day</dt><dd>${esc(T.dateLabel(st.date, { weekday: 'long', month: 'short', day: 'numeric' }))}</dd>
  <dt>Time</dt><dd>${st.min != null ? esc(T.hm(st.min) + ' to ' + T.hm(st.min + st.dur)) : '<span style="opacity:.6">pick a time</span>'}</dd>
  <dt>Court</dt><dd>${st.court ? 'Court ' + st.court : '—'}</dd><dt>Players</dt><dd>${st.players}</dd>
  <dt>Price</dt><dd>${disc ? '<span class="pill lime">50% weekday morning</span>' : 'Club rate, pay at the club'}</dd></dl>
  <p class="t-d">${disc ? 'Your slot is inside Mon to Fri, 9 AM to 2 PM, so the 50% discount applies at the desk. ' : ''}Questions? ${esc(line.show)} (call or WhatsApp).</p>
</div>
<div class="card" style="display:grid;gap:10px">
  <label class="field" style="margin:0"><span>Coupon or member code</span><div class="coupon-row"><input data-coupon value="${esc(st.coupon)}" placeholder="e.g. MORNING10" autocomplete="off" aria-label="Coupon code"><button class="btn soft sm" type="button" data-applyc>Apply</button></div></label>
  ${cv ? (cv.ok ? `<p class="pill green" style="justify-self:start">${esc(cv.coupon.code)}: ${esc(cv.coupon.title)}, taken off at the desk</p>` : `<p class="err">${esc(cv.error)}</p>`) : ''}
  ${wallet.length ? `<div><p style="font-size:12.5px;font-weight:700;color:var(--muted);margin-bottom:6px">In your wallet</p><div class="wallet-chips">${wallet.map(w => `<button type="button" data-wc="${esc(w.code)}">${esc(w.code)} · ${esc(w.coupon.title)}</button>`).join('')}</div></div>` : ''}
</div>
<div class="card" style="display:grid;gap:10px">
  ${me ? `<p style="font-size:14px">Booking as <b>${esc(me.name)}</b>${me.phone ? ' · ' + esc(me.phone) : ''}. <a href="account/" style="font-weight:700">My account</a></p>`
        : st.guest ? `<div class="row2"><label class="field" style="margin:0"><span>Your name</span><input data-gname value="${esc(st.name)}" autocomplete="name"></label><label class="field" style="margin:0"><span>Phone</span><input data-gphone value="${esc(st.phone)}" type="tel" inputmode="tel" autocomplete="tel"></label></div>
             <p style="font-size:12.5px;color:var(--muted)">Booking as a guest. <button type="button" data-login class="linkish" style="border:0;background:none;color:var(--green);font-weight:700;text-decoration:underline;cursor:pointer;padding:0">Create an account</button> to save bookings and get points.</p>`
        : `<p style="font-size:14px"><b>Save your bookings, get rewards.</b> Members collect points every time they pay.</p><div class="row2"><button class="btn green" type="button" data-login>Log in or sign up</button><button class="btn ghost" type="button" data-guest style="color:var(--ink)">Continue as guest</button></div>`}
  <p class="err" data-bkerr></p>
  <button class="btn block dark" type="button" data-reserve ${ok && (me || st.guest) ? '' : 'disabled'}>Reserve${st.min != null ? ', ' + esc(T.hm(st.min)) : ''}</button>
  <p style="font-size:12px;color:var(--muted);text-align:center">No payment now. Your court is held and you pay at the club.</p>
</div>`;
    }
    function all() { houses(); days(); durs(); times(); courts(); players(); summary(); }
    function soft() { times(); courts(); summary(); }

    root.addEventListener('click', e => {
      const t = e.target;
      const h = t.closest('[data-b]'); if (h) { st.branch = h.dataset.b; st.court = null; houses(); soft(); root.dispatchEvent(new CustomEvent('house', { detail: st.branch, bubbles: true })); return; }
      const d = t.closest('[data-d]'); if (d) { st.date = d.dataset.d; days(); soft(); return; }
      const pe = t.closest('[data-period]'); if (pe) { st.period = pe.dataset.period; st.min = null; st.court = null; times(); courts(); summary(); return; }
      const m = t.closest('[data-m]'); if (m) { st.dur = +m.dataset.m; durs(); soft(); return; }
      const tm0 = t.closest('[data-t][data-full]'); if (tm0) { const m0 = +tm0.dataset.t; PH.missed.add({ type: 'full', branch: st.branch, startMs: T.at(st.date, m0), dur: st.dur, players: st.players, note: 'Asked on the website picker' }); const near = PH.slots.nearest({ branch: st.branch, date: st.date, min: m0, dur: st.dur, limit: 2 }); U.toast(T.hm(m0) + ' is full at ' + PH.branch(st.branch).name + (near.length ? '. Free near then: ' + near.map(x => T.hm(x.min)).join(', ') : '. Try another day') + '.'); return; }
      const tm = t.closest('[data-t]'); if (tm && !tm.disabled) { st.min = +tm.dataset.t; times(); courts(); summary(); if (innerWidth < 900) { const c = R.courts.closest('.bk-step'); setTimeout(() => c.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 40); } return; }
      const c = t.closest('[data-c]'); if (c && !c.disabled) { st.court = +c.dataset.c; courts(); summary(); return; }
      const p = t.closest('[data-p]'); if (p) { st.players = +p.dataset.p; players(); summary(); return; }
      if (t.closest('[data-applyc]')) { st.coupon = $('[data-coupon]', root).value.trim().toUpperCase(); summary(); return; }
      const wc = t.closest('[data-wc]'); if (wc) { st.coupon = wc.dataset.wc; summary(); return; }
      if (t.closest('[data-login]')) { Auth.open('up', () => summary()); return; }
      if (t.closest('[data-guest]')) { st.guest = true; summary(); setTimeout(() => $('[data-gname]', root).focus(), 30); return; }
      if (t.closest('[data-reserve]')) reserve();
    });
    root.addEventListener('input', e => { if (e.target.matches('[data-gname]')) st.name = e.target.value; if (e.target.matches('[data-gphone]')) st.phone = e.target.value; });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-coupon]')) { e.preventDefault(); st.coupon = e.target.value.trim().toUpperCase(); summary(); } });

    function reserve() {
      const me = PH.auth.me(), er = $('[data-bkerr]', root); er.textContent = '';
      if (!me && (!st.name.trim() || st.phone.replace(/\D/g, '').length < 7)) { er.textContent = 'Add your name and a phone number so the club can reach you.'; return; }
      if (st.coupon) { const v = PH.coupons.validate(st.coupon, me && me.id); if (!v.ok) { er.textContent = v.error; return; } }
      try {
        const b = PH.bookings.create({ branch: st.branch, date: st.date, min: st.min, dur: st.dur, court: st.court, players: st.players, coupon: st.coupon || null,
          memberId: me && me.id, name: me ? me.name : st.name.trim(), phone: me ? me.phone : st.phone.trim(), source: 'online' });
        st.coupon = ''; st.min = null; soft();
        Done.show(b);
      } catch (x) { er.textContent = x.message; soft(); }
    }
    PH.on(w => { if (['bookings', 'blocks', 'remote', 'settings', 'auth', 'wallet', 'coupons', 'seed', 'clock'].includes(w)) { if (w === 'settings' || w === 'seed') all(); else soft(); } });
    all();
    return { set(k, v) { st[k] = v; if (k === 'branch') st.court = null; all(); }, state: st };
  }

  /* ================= booking assistant =================
     respond(text, state) -> { reply, options, state }. A rule-based demo today; the live version calls a server
     function that sends the same context (houses, hours, free slots, the member) to Claude (claude-haiku-5-5) and books
     through the same PH.bookings.create(). Keep this seam: the UI only ever calls respond(). */
  const Assistant = (() => {
    const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const ALIAS = { 'sin el fil': 'sinelfil', 'sinelfil': 'sinelfil', 'sin': 'sinelfil', 'jisr': 'sinelfil', 'zalka': 'zalka', 'zalqa': 'zalka', 'country lodge': 'countrylodge', 'bsalim': 'countrylodge', 'kaslik': 'kaslik',
      'fouad chehab': 'fouadchehab', 'fouad': 'fouadchehab', 'chehab': 'fouadchehab', 'jounieh': 'fouadchehab', 'klayaat': 'klayaat', 'qlayaat': 'klayaat', 'zahle': 'zahle', 'zahleh': 'zahle', 'damour': 'damour' };
    function parse(text, s) {
      const t = ' ' + text.toLowerCase().replace(/[^\w:.\s]/g, ' ') + ' ', out = {};
      for (const k of Object.keys(ALIAS).sort((a, b) => b.length - a.length)) if (t.includes(' ' + k + ' ') || t.includes(' ' + k)) { out.branch = ALIAS[k]; break; }
      if (/\btoday|tonight|this evening\b/.test(t)) out.date = T.today();
      else if (/\btomorrow|tmrw|tmr\b/.test(t)) out.date = T.addDays(T.today(), 1);
      else { const i = DAYS.findIndex(d => t.includes(d) || t.includes(' ' + d.slice(0, 3) + ' ')); if (i >= 0) { let d = T.today(); for (let k = 0; k < 7; k++) { if (T.dow(d) === i && !(k === 0 && /next/.test(t))) break; d = T.addDays(d, 1); } out.date = d; } }
      const tm = t.match(/\b(\d{1,2})(?::|\.)?(\d{2})?\s*(am|pm|a\.m|p\.m)?\b/g);
      if (tm) for (const raw of tm) {
        const m = raw.match(/(\d{1,2})(?::|\.)?(\d{2})?\s*(am|pm|a\.m|p\.m)?/); let h = +m[1], mm = +(m[2] || 0); const ap = m[3];
        if (/players?|people|ppl|min|hour|hr/.test(t.slice(t.indexOf(raw) + raw.length, t.indexOf(raw) + raw.length + 9))) continue;
        if (h > 24 || mm > 59) continue;
        if (ap && ap.startsWith('p') && h < 12) h += 12; if (ap && ap.startsWith('a') && h === 12) h = 0;
        if (!ap && h >= 1 && h <= 7) h += 12;          // "at 6" in a padel chat means the evening
        else if (!ap && h >= 8 && h < 12 && /tonight|evening|night/.test(t)) h += 12;
        if (h === 24) h = 0;
        out.min = h * 60 + mm; break;
      }
      if (out.min == null) { if (/\bmorning\b/.test(t)) out.min = 10 * 60; else if (/\bafternoon\b/.test(t)) out.min = 15 * 60; else if (/\bevening|tonight\b/.test(t)) out.min = 20 * 60; }
      const du = t.match(/(\d+(?:\.\d)?)\s*(hours?|hrs?|h)\b/) || t.match(/(\d+)\s*(min|minutes|mins)\b/);
      if (du) out.dur = /min/.test(du[2]) ? +du[1] : Math.round(+du[1] * 60);
      if (/hour and a half|1\.5|one and a half/.test(t)) out.dur = 90;
      if (out.dur && !C.durations.includes(out.dur)) out.dur = C.durations.reduce((a, b) => Math.abs(b - out.dur) < Math.abs(a - out.dur) ? b : a);
      const pl = t.match(/(\d)\s*(players?|people|ppl|of us|persons?)/) || t.match(/for\s*(\d)\b(?!\s*(am|pm|:))/);
      if (pl) out.players = Math.min(4, Math.max(1, +pl[1]));
      if (/coupon|code|discount|voucher/.test(t)) out.useCoupon = true;
      const cc = text.toUpperCase().match(/\b([A-Z]{3,}[0-9]{1,4}[A-Z0-9]*)\b/); if (cc && PH.coupons.get(cc[1])) out.coupon = cc[1];
      if (/\b(yes|yeah|yep|book it|confirm|go ahead|sure|ok|okay|perfect|do it)\b/.test(t)) out.yes = true;
      if (/\b(no|nope|cancel|change|another|different)\b/.test(t)) out.no = true;
      if (/nearest|earliest|next free|soonest|asap|first free/.test(t)) out.nearest = true;
      return out;
    }
    function respond(text, s) {
      s = Object.assign({ step: 'start' }, s);
      const me = PH.auth.me(), p = parse(text, s);
      if (s.step === 'guest') {
        const ph = text.match(/(\+?\d[\d\s-]{6,})/);
        const nm = text.replace(ph ? ph[0] : '', '').replace(/[,;]/g, ' ').replace(/\b(my name is|i am|i'm|name|phone|number|is)\b/gi, '').trim();
        if (!ph || !nm) return { reply: 'Send me your name and phone number in one message, like: Sami 70 123 456', state: s };
        s.name = nm; s.phone = ph[0].trim(); s.step = 'confirm';
        return confirmMsg(s, me);
      }
      if (s.step === 'confirm' && p.yes && !p.no) return book(s, me);
      if (s.step === 'offer' && s.offers) {
        const pick = s.offers.find(o => text.includes(T.hm(o.min)) || (p.min != null && o.min === p.min && (!p.date || p.date === o.date) && (!p.branch || p.branch === o.branch)));
        if (pick) { Object.assign(s, pick); s.step = 'confirm'; return confirmMsg(s, me); }
      }
      Object.keys(p).forEach(k => { if (['branch', 'date', 'min', 'dur', 'players', 'coupon'].includes(k) && p[k] != null) s[k] = p[k]; });
      if (p.useCoupon && me && !s.coupon) { const w = PH.wallet.usable(me.id)[0]; if (w) s.coupon = w.code; }
      if (!s.branch) return { reply: 'Which house do you want to play at?', options: C.branches.map(b => b.name), state: Object.assign(s, { step: 'need' }) };
      if (!s.date) s.date = T.today();
      if (!s.dur) s.dur = 90; if (!s.players) s.players = 4;
      const b = PH.branch(s.branch);
      if (s.min == null && !p.nearest) return { reply: `What time at ${b.name}? I can also find the nearest free court.`, options: ['Nearest free', '6 PM', '8 PM', '9:30 PM'], state: Object.assign(s, { step: 'need' }) };
      const h = PH.settings.hours(s.branch);
      if (p.nearest || s.min == null) s.min = Math.max(h.open, s.date === T.today() ? Math.ceil((T.wall(T.now()).min + 5) / 30) * 30 : h.open);
      const list = PH.slots.available({ branch: s.branch, date: s.date, dur: s.dur });
      const exact = list.find(x => x.min === s.min && x.free.length && !x.past);
      if (exact && !p.nearest) { s.court = exact.free[0]; s.step = 'confirm'; return confirmMsg(s, me); }
      if (!p.nearest) PH.missed.add({ type: 'full', branch: s.branch, startMs: T.at(s.date, s.min), dur: s.dur, players: s.players, note: 'Asked the booking assistant' });
      let near = PH.slots.nearest({ branch: s.branch, date: s.date, min: s.min, dur: s.dur, limit: 3 }).map(x => ({ branch: s.branch, date: s.date, min: x.min, court: x.free[0] }));
      if (near.length < 3) { const d2 = T.addDays(s.date, 1); near = near.concat(PH.slots.nearest({ branch: s.branch, date: d2, min: s.min, dur: s.dur, limit: 3 - near.length }).map(x => ({ branch: s.branch, date: d2, min: x.min, court: x.free[0] }))); }
      // also look at the sister houses on the same phone line
      const sister = C.branches.filter(x => x.line === b.line && x.id !== b.id).map(x => { const f = PH.slots.available({ branch: x.id, date: s.date, dur: s.dur }).find(y => y.min === s.min && y.free.length && !y.past); return f ? { branch: x.id, date: s.date, min: f.min, court: f.free[0] } : null; }).filter(Boolean).slice(0, 1);
      const offers = (p.nearest ? [] : sister).concat(near).slice(0, 4);
      if (!offers.length) return { reply: `${b.name} is full around then. Try another day?`, options: ['Tomorrow', 'Saturday'], state: s };
      s.offers = offers; s.step = 'offer';
      const lead = p.nearest ? `The nearest free courts at ${b.name}:` : `${T.hm(s.min)} ${T.rel(s.date).toLowerCase()} is taken at ${b.name}. Free near then:`;
      return { reply: lead, options: offers.map(o => `${PH.branch(o.branch).name} ${T.rel(o.date)} ${T.hm(o.min)}`), state: s, offerMap: offers };
    }
    function confirmMsg(s, me) {
      const b = PH.branch(s.branch);
      if (!me && !s.name) { s.step = 'guest'; return { reply: `Court ${s.court} at ${b.name} is free ${T.rel(s.date).toLowerCase()} at ${T.hm(s.min)} for ${T.dur(s.dur)}. What name and phone should I put it under? (Or log in and I’ll use your saved details.)`, state: s, login: true }; }
      const who = me ? me.name : s.name;
      const disc = PH.slots.available({ branch: s.branch, date: s.date, dur: s.dur }).find(x => x.min === s.min);
      return { reply: `${b.name}, ${T.rel(s.date)} ${T.hm(s.min)} to ${T.hm(s.min + s.dur)}, court ${s.court}, ${s.players} players, under ${who}.${s.coupon ? ' Using ' + s.coupon + '.' : ''}${disc && disc.discount ? ' The 50% weekday morning price applies.' : ''} Book it?`, options: ['Yes, book it', 'Change time'], state: s };
    }
    function book(s, me) {
      try {
        const b = PH.bookings.create({ branch: s.branch, date: s.date, min: s.min, dur: s.dur, court: s.court, players: s.players, coupon: s.coupon || null, memberId: me && me.id, name: me ? me.name : s.name, phone: me ? me.phone : s.phone, source: 'assistant' });
        return { reply: `Done. Your code is ${b.code}. Pay at the club.${me ? ' It’s in your account, with a confirmation email.' : ''}`, state: { step: 'start' }, booked: b, options: ['Add to calendar'] };
      } catch (x) { s.step = 'need'; return { reply: x.message, state: s }; }
    }
    let el, sh, state = {}, log, lastBooked = null, offerMap = null;
    function say(who, text, opts) {
      const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text;
      if (opts && opts.length) { const o = document.createElement('div'); o.className = 'opts'; opts.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.onclick = () => send(x); o.appendChild(b); }); m.appendChild(o); }
      log.appendChild(m); log.scrollTop = log.scrollHeight;
    }
    function send(text) {
      text = String(text || '').trim(); if (!text) return;
      say('me', text);
      if (text === 'Add to calendar' && lastBooked) { U.ics(lastBooked); return; }
      if (offerMap) { const i = offerMap.findIndex(o => text === `${PH.branch(o.branch).name} ${T.rel(o.date)} ${T.hm(o.min)}`); if (i >= 0) { Object.assign(state, offerMap[i]); state.step = 'confirm'; offerMap = null; const r = confirmMsg(state, PH.auth.me()); state = r.state; setTimeout(() => say('bot', r.reply, r.options), 260); return; } }
      if (text === 'Nearest free') text = 'nearest free court';
      const r = respond(text, state); state = r.state; offerMap = r.offerMap || null;
      if (r.booked) lastBooked = r.booked;
      setTimeout(() => { say('bot', r.reply, r.options); if (r.login) { const b = document.createElement('button'); b.className = 'btn sm green'; b.type = 'button'; b.textContent = 'Log in instead'; b.style.alignSelf = 'flex-start'; b.onclick = () => Auth.open('in', m => { say('bot', `Hi ${m.name}. ` + confirmMsg(state, m).reply, ['Yes, book it', 'Change time']); state.step = 'confirm'; }); log.appendChild(b); } }, 260);
    }
    function open(prefill) {
      if (!el) {
        el = document.createElement('div'); el.className = 'sheet'; el.id = 'assistant'; el.setAttribute('aria-labelledby', 'ast-h');
        el.innerHTML = `<div class="sheet-top"><h2 id="ast-h">Book by chat</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>
<div class="ast"><div class="ast-log" aria-live="polite"></div>
<div class="ast-sugg"><button type="button">Zalka tonight at 9, 4 players</button><button type="button">Nearest free court in Kaslik</button><button type="button">Tomorrow 10am Sin el Fil, use my coupon</button></div>
<form class="ast-in"><input aria-label="Message" placeholder="e.g. Fouad Chehab Saturday 8 PM" autocomplete="off"><button class="btn dark" type="submit">Send</button></form></div>`;
        document.body.appendChild(el); sh = U.sheet(el); log = $('.ast-log', el);
        $('.ast-in', el).addEventListener('submit', e => { e.preventDefault(); const i = $('input', el); send(i.value); i.value = ''; });
        $$('.ast-sugg button', el).forEach(b => b.onclick = () => send(b.textContent));
        const me = PH.auth.me();
        say('bot', `Hi${me ? ' ' + me.name : ''}! Tell me the house, the day and the time and I’ll find you a court.${me ? ' I’ll use your saved name and phone.' : ''}`);
      }
      sh.open(); if (prefill) send(prefill);
    }
    return { open, respond, parse };
  })();

  window.PHBook = { mount, Auth, Done, Assistant };
})();
