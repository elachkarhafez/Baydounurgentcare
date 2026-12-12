/* Padel House front desk (/admin). PIN 0000 (demo). Reads and writes only through window.PH.
   Board states: green playing (>10 min) / amber ending (<=10) / red time's up (+overtime) / blue up next (<=30 min) /
   grey free / purple blocked / dashed red no-show (>15 min late, not checked in). One clock: PH.time.now(). */
(function () {
  'use strict';
  const PH = window.PH, C = PH.config, T = PH.time, U = window.PHUI, { $, $$, esc } = U, MIN = 60000;
  const H = document.documentElement;
  const LS = { get(k, d) { try { const v = localStorage.getItem('ph:desk:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ph:desk:' + k, JSON.stringify(v)); } catch (e) {} } };
  const money = U.money;
  const ICON = {
    green: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    amber: '<svg viewBox="0 0 24 24"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    red: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l2 2M4 5l3-2M20 5l-3-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    blue: '<svg viewBox="0 0 24 24"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ready: '<svg viewBox="0 0 24 24"><path d="M5 12l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    free: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
    purple: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    noshow: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 20c1-4 4-6 6.5-6M15 14l5 5M20 14l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    paused: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  const LABEL = { green: 'Playing', amber: 'Ending soon', red: 'Time’s up', blue: 'Up next', ready: 'Checked in', free: 'Free', purple: 'Blocked', noshow: 'No-show?', paused: 'Paused' };

  /* ================= PIN ================= */
  function pin() {
    const el = $('#pin'), dots = $$('.pin-dots i', el), keys = $('.keys', el); let v = '', who = null;
    el.hidden = false; $('#desk').hidden = true;
    const box = $('[data-staff]', el);
    box.innerHTML = PH.staff.list().map(n => `<button type="button" class="chip" data-who="${esc(n)}" aria-pressed="false">${esc(n)}</button>`).join('');
    box.onclick = e => { const b = e.target.closest('[data-who]'); if (!b) return; who = b.dataset.who; $$('[data-who]', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('[data-pinmsg]', el).textContent = 'Hi ' + who + '. Enter the PIN.'; };
    keys.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('');
    const press = k => {
      if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k;
      dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
      if (v.length === 4) setTimeout(() => {
        if (v === '0000' && !who) { $('[data-pinmsg]', el).textContent = 'Tap your name first, so your actions are logged under it.'; v = ''; dots.forEach(d => d.classList.remove('on')); return; }
        if (v === '0000') { try { sessionStorage.setItem('ph:staff', '1'); } catch (e) {} PH.staff.set(who); el.hidden = true; start(); }
        else { $('.pin-dots', el).classList.add('bad'); setTimeout(() => $('.pin-dots', el).classList.remove('bad'), 450); v = ''; dots.forEach(d => d.classList.remove('on')); }
      }, 120);
    };
    keys.onclick = e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
    document.onkeydown = e => { if (!el.hidden && /^[0-9]$/.test(e.key)) press(e.key); if (!el.hidden && e.key === 'Backspace') press('⌫'); };
  }

  /* ================= state of a court right now ================= */
  let cache = { bookings: [], blocks: [] };
  function recache() { const d = T.today(); cache.bookings = PH.bookings.list({}).filter(b => Math.abs(b.startMs - T.now()) < 2 * PH.DAY); cache.blocks = PH.blocks.list(); }
  const TH = () => Object.assign({ amber: 10, noshow: 15, upnext: 30 }, PH.settings.get().thresholds || {});
  function courtState(br, court, now) {
    const blk = cache.blocks.find(k => k.branch === br && (k.court === court || k.court === 0) && k.startMs <= now && now < k.startMs + k.dur * MIN);
    const bs = cache.bookings.filter(b => b.branch === br && b.court === court && b.status !== 'cancelled');
    const running = bs.find(b => b.session.startedAt && !b.session.endedAt && b.session.startedAt <= now);
    const later = bs.filter(b => !b.noShow && !b.session.endedAt && !(running && b.id === running.id)).sort((a, c) => a.startMs - c.startMs);
    const next = later.find(b => b.startMs > now - 15 * MIN && !b.session.startedAt) || later.find(b => b.session.startedAt > now);
    if (blk) return { kind: 'purple', block: blk, next };
    if (running) {
      const end = PH.bookings.endMs(running), left = end - now, paused = !!running.session.pausedAt;
      const kind = left <= 0 ? 'red' : left <= TH().amber * MIN ? 'amber' : 'green';
      const total = (running.dur + (running.extra || 0)) * MIN;
      return { kind, paused, b: running, left, end, total, next: later.find(b => b.startMs >= now - 30 * MIN && b.id !== running.id && !b.session.startedAt) };
    }
    const scheduled = bs.find(b => !b.noShow && !b.session.endedAt && !b.session.startedAt && b.startMs <= now && now < b.startMs + b.dur * MIN);
    const sched2 = bs.find(b => b.session.startedAt && b.session.startedAt > now && !b.session.endedAt);   // "start at" set for later
    if (sched2) return { kind: 'ready', b: sched2, startsAt: sched2.session.startedAt };
    if (scheduled) {
      if (scheduled.checkedIn) return { kind: 'ready', b: scheduled };
      if (now > scheduled.startMs + TH().noshow * MIN) return { kind: 'noshow', b: scheduled, late: now - scheduled.startMs };
      return { kind: 'blue', b: scheduled, late: now - scheduled.startMs };
    }
    const soon = bs.find(b => !b.noShow && !b.session.startedAt && !b.session.endedAt && b.startMs > now && b.startMs - now <= TH().upnext * MIN);
    if (soon) return { kind: soon.checkedIn ? 'ready' : 'blue', b: soon, inMs: soon.startMs - now };
    const fu = PH.slots.freeUntil(br, court, now);
    return { kind: 'free', until: fu.until, who: fu.who };
  }
  const mmss = ms => { const s = Math.max(0, Math.round(Math.abs(ms) / 1000)), m = Math.floor(s / 60); return m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : m + ':' + String(s % 60).padStart(2, '0'); };
  const mins = ms => Math.max(0, Math.ceil(ms / MIN));

  /* ================= app ================= */
  let view = LS.get('view', 'board'), branch = LS.get('branch', 'zalka'), sound = LS.get('sound', false), notif = LS.get('notif', false), theme = LS.get('theme', 'auto');
  const VIEWS = [['board', 'Board'], ['timeline', 'Timeline'], ['upcoming', 'Upcoming'], ['search', 'Bookings'], ['members', 'Members'], ['offers', 'Offers'], ['emails', 'Emails'], ['summary', 'Day summary'], ['leads', 'Sign-ups'], ['settings', 'Settings']];
  function start() {
    const D = $('#desk'); D.hidden = false; document.onkeydown = null;
    D.innerHTML = `<header class="hd">
  <img class="logo" src="../media/logo.svg" alt="Padel House" width="114" height="22">
  <select data-branch aria-label="Branch"><option value="all">All branches</option>${C.branches.map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select>
  <span class="sp"></span><span class="hide-s" style="font-size:12.5px;opacity:.75">On shift: <b>${esc(PH.staff.current())}</b></span>
  <div class="clock" title="Demo clock: speed up time to see tiles change"><span class="hide-s demo-clock-note">Demo clock</span><time data-clock></time><div class="seg" role="radiogroup" aria-label="Demo clock speed"><button type="button" role="radio" data-speed="1">Real</button><button type="button" role="radio" data-speed="10">10×</button><button type="button" role="radio" data-speed="60">60×</button></div></div>
  <button class="ib" type="button" data-alerts aria-label="Alerts"><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><b data-acount></b></button>
  <button class="ib hide-s" type="button" data-sound aria-label="Sound for alerts"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
  <button class="ib hide-s" type="button" data-notif aria-label="Browser notifications"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 21h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="8" r="2.5" fill="currentColor"/></svg></button>
  <button class="ib" type="button" data-theme-t aria-label="Night mode"><svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="currentColor"/></svg></button>
  <button class="ib hide-s" type="button" data-kiosk aria-label="Front-desk tablet mode"><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="17.5" r="1.2" fill="currentColor"/></svg></button>
  <button class="btn sm kiosk-keep" type="button" data-kiosk>Exit tablet mode</button>
</header>
<nav class="tabs" role="tablist" aria-label="Views">${VIEWS.map(([k, l]) => `<button type="button" role="tab" data-view="${k}" aria-selected="${k === view}">${l}</button>`).join('')}</nav>
<div class="wrapA"><div class="mainA">${VIEWS.map(([k]) => `<section class="view" data-v="${k}"></section>`).join('')}</div>
<aside class="side" aria-label="Alerts"><div class="vh2"><h1 style="font-size:16px">Alerts</h1><button class="btn sm soft" type="button" data-testalert>Test chime</button></div><div class="alerts" data-alist></div></aside></div>
<button class="btn dark fabw" type="button" data-walkin>+ Walk-in</button>
<nav class="bottomtabs" role="tablist" aria-label="Views">
  ${[['board', 'Board', '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>'], ['timeline', 'Timeline', '<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/><rect x="6" y="4" width="6" height="4" rx="1"/><rect x="11" y="10" width="7" height="4" rx="1"/>'], ['alerts', 'Alerts', '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'], ['search', 'Bookings', '<circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2"/>'], ['more', 'More', '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>']].map(([k, l, p]) => `<button type="button" role="tab" data-btab="${k}" aria-selected="${k === view}"><svg viewBox="0 0 24 24" fill="currentColor">${p}</svg>${l}</button>`).join('')}
</nav>
<div class="sheet" id="s-sess" aria-labelledby="s-sess-h"></div>
<div class="sheet wide" id="s-walk" aria-labelledby="s-walk-h"></div>
<div class="sheet" id="s-misc" aria-labelledby="s-misc-h"></div>`;
    $('[data-branch]').value = branch;
    // alerts older than 2 minutes count as already seen; the live ones toast on open so the desk sees what needs doing
    seenAlerts = new Set(PH.alerts.list().filter(a => T.now() - a.at > 2 * MIN).map(a => a.id));
    wire(); recache(); applyTheme(); renderAll(); tick(); setInterval(tick, 1000); pollAlerts();
    PH.on(w => { recache(); if (w === 'clock') { renderAll(); return; } scheduleRender(); pollAlerts(); });
  }
  let rt; function scheduleRender() { clearTimeout(rt); rt = setTimeout(renderAll, 60); }

  function wire() {
    document.addEventListener('click', e => {
      const t = e.target;
      const v = t.closest('[data-view]'); if (v) return go(v.dataset.view);
      const bt = t.closest('[data-btab]'); if (bt) { const k = bt.dataset.btab; if (k === 'alerts') return alertsSheet(); if (k === 'more') return moreSheet(); return go(k); }
      const sp = t.closest('[data-speed]'); if (sp) { const s = +sp.dataset.speed; s === 1 ? T.real() : T.setSpeed(s); return; }
      if (t.closest('[data-alerts]')) return innerWidth >= 1100 ? $('.side').scrollIntoView() : alertsSheet();
      if (t.closest('[data-sound]')) { sound = !sound; LS.set('sound', sound); syncToggles(); if (sound) chime(); return; }
      if (t.closest('[data-notif]')) { if (!notif && 'Notification' in window) Notification.requestPermission().then(p => { notif = p === 'granted'; LS.set('notif', notif); syncToggles(); if (!notif) U.toast('Notifications are blocked in this browser.'); }); else { notif = false; LS.set('notif', false); syncToggles(); } return; }
      if (t.closest('[data-theme-t]')) { theme = theme === 'auto' ? (H.dataset.theme === 'dark' ? 'light' : 'dark') : theme === 'dark' ? 'light' : 'auto'; LS.set('theme', theme); applyTheme(); U.toast(theme === 'auto' ? 'Night mode: automatic (dark from 7 PM to 6 AM)' : theme === 'dark' ? 'Night mode on' : 'Day mode on'); return; }
      if (t.closest('[data-kiosk]')) { H.classList.toggle('kiosk'); if (H.classList.contains('kiosk')) go('board'); return; }
      if (t.closest('[data-testalert]')) { chime(); U.toast('Test: alerts sound like this.'); return; }
      if (t.closest('[data-walkin]')) return walkin({});
      const tile = t.closest('[data-tile]'); if (tile && !t.closest('button')) return tileOpen(tile.dataset.tile);
      const act = t.closest('[data-act]'); if (act) return doAct(act.dataset.act, act.dataset.id, act);
    });
    $('[data-branch]').addEventListener('change', e => { branch = e.target.value; LS.set('branch', branch); renderAll(); });
    syncToggles();
  }
  function go(k) { view = k; LS.set('view', k); $$('[data-view]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === k))); $$('[data-btab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.btab === k))); renderAll(); scrollTo(0, 0); }
  function syncToggles() { const s = $('[data-sound]'), n = $('[data-notif]'); if (s) s.setAttribute('aria-pressed', String(sound)); if (n) n.setAttribute('aria-pressed', String(notif)); }
  function applyTheme() { const h = T.wall(T.now()).min / 60, night = h >= 19 || h < 6; H.dataset.theme = theme === 'auto' ? (night ? 'dark' : 'light') : theme; }

  function renderAll() {
    $$('.view').forEach(s => s.classList.toggle('on', s.dataset.v === view));
    const fn = { board, timeline: () => timeline($('[data-v=timeline]'), true), upcoming, search, members, offers, emails, summary, leads, settings }[view];
    fn && fn(); alertsList(); speedSync();
  }
  function speedSync() { const s = T.speed(); $$('[data-speed]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.speed === s))); }
  const brs = () => branch === 'all' ? C.branches : [PH.branch(branch)];

  /* ================= board ================= */
  let lastKinds = {};
  function board() {
    const el = $('[data-v=board]'), now = T.now();
    el.innerHTML = `<div class="vh2"><h1>Courts now</h1><div style="display:flex;gap:8px"><button class="btn sm soft" type="button" data-act="block">Block a slot</button><button class="btn sm soft" type="button" data-act="turned">Turned away</button><button class="btn sm dark" type="button" data-walkin>+ Walk-in</button></div></div>
<div class="legend">${['green', 'amber', 'red', 'blue', 'ready', 'free', 'purple', 'noshow'].map(k => `<span><i style="background:var(--s-${k === 'ready' ? 'blue' : k === 'noshow' ? 'red' : k});${k === 'noshow' ? 'background:transparent;border:2px dashed var(--s-red)' : ''}"></i>${LABEL[k]}${{ green: ' (10+ min)', amber: ' (10 min or less)', blue: ' (within 30 min)' }[k] || ''}</span>`).join('')}</div>
${brs().map(b => { const n = PH.settings.courts(b.id); return `<div class="bgroup">${branch === 'all' ? `<h2>${U.mark('mark', 'currentColor')}${esc(b.name)} <small>${n} courts · ${esc(PH.lineOf(b.id).show)}</small></h2>` : ''}<div class="board">${Array.from({ length: n }, (_, i) => tileHTML(b.id, i + 1, now)).join('')}</div></div>`; }).join('')}
<div class="board-tl" style="display:none"><div class="vh2"><h1 style="font-size:16px">Today</h1></div><div data-btl></div></div>`;
    if (innerWidth >= 1100 && !H.classList.contains('kiosk')) timeline($('[data-btl]'), false);
  }
  function tileHTML(br, court, now) {
    const s = courtState(br, court, now), k = s.paused ? 'paused' : s.kind, b = s.b, key = br + ':' + court;
    lastKinds[key] = s.kind + (s.paused ? 'p' : '');
    const bn = PH.branch(br).name;
    let big = '', sub = '', prog = '', who = '', acts = '', next = '';
    if (b) {
      const paid = b.pay.status === 'paid';
      who = `<div class="who"><b>${esc(b.name)}</b><span>${b.players} players</span><span>${esc(b.code)}</span></div>
<div class="meta"><span class="tag2 ${paid ? 'paid' : 'unpaid'}">${paid ? 'Paid · ' + esc(b.pay.method) : 'Unpaid'}</span>${b.source === 'walkin' ? '<span class="tag2">Walk-in</span>' : b.source === 'assistant' ? '<span class="tag2">Chat booking</span>' : '<span class="tag2">Online</span>'}${b.memberId ? '<span class="tag2">Member</span>' : ''}${b.phone && (PH.settings.get().flagged || []).includes(b.phone) ? '<span class="tag2 unpaid">⚠ Flagged: no-shows</span>' : ''}</div>${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}`;
    }
    if (s.kind === 'green' || s.kind === 'amber') {
      big = `<div class="big"><b data-tick="left">${mins(s.left)}</b><span>min left · ends ${esc(T.clockOf(s.end))}</span></div>`;
      prog = `<div class="prog"><i data-tick="prog" style="width:${Math.max(0, Math.min(100, s.left / s.total * 100))}%"></i></div>`;
      acts = `<button class="btn sm dark" type="button" data-act="extend" data-id="${b.id}">+ Time</button><button class="btn sm soft" type="button" data-act="end" data-id="${b.id}">End</button>${b.pay.status !== 'paid' ? `<button class="btn sm" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}`;
    } else if (s.kind === 'red') {
      big = `<div class="big"><b data-tick="over">+${mins(-s.left)} min</b><span>over · ended ${esc(T.clockOf(s.end))}</span></div>`;
      acts = `<button class="btn sm dark" type="button" data-act="end" data-id="${b.id}">End session</button><button class="btn sm soft" type="button" data-act="extend" data-id="${b.id}">Extend</button>${b.pay.status !== 'paid' ? `<button class="btn sm" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}`;
    } else if (s.kind === 'blue') {
      big = `<div class="big"><b data-tick="in">${s.inMs != null ? 'in ' + mins(s.inMs) + ' min' : 'Now'}</b><span>${esc(T.clockOf(b.startMs))} · ${T.dur(b.dur)}</span></div>`;
      acts = `<button class="btn sm dark" type="button" data-act="checkin" data-id="${b.id}">Check in</button>${b.pay.status !== 'paid' ? `<button class="btn sm soft" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}`;
    } else if (s.kind === 'ready') {
      big = `<div class="big"><b>${s.startsAt ? esc(T.clockOf(s.startsAt)) : 'Ready'}</b><span>${s.startsAt ? 'timer starts then' : 'checked in · ' + esc(T.clockOf(b.startMs)) + ', ' + T.dur(b.dur)}</span></div>`;
      acts = `<button class="btn sm" type="button" data-act="start" data-id="${b.id}" style="background:var(--s-green);color:#fff">Start timer</button>${b.pay.status !== 'paid' ? `<button class="btn sm soft" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}`;
    } else if (s.kind === 'noshow') {
      big = `<div class="big"><b data-tick="late">${mins(s.late)} min late</b><span>was due ${esc(T.clockOf(b.startMs))}</span></div>`;
      acts = `<button class="btn sm dark" type="button" data-act="checkin" data-id="${b.id}">They’re here</button><button class="btn sm soft" type="button" data-act="noshow" data-id="${b.id}" style="color:var(--s-red)">Mark no-show</button>`;
    } else if (s.kind === 'purple') {
      big = `<div class="big"><b>${esc(s.block.reason.split(':')[0])}</b><span>until ${esc(T.clockOf(s.block.startMs + s.block.dur * MIN))}</span></div><p class="note">${esc(s.block.reason)}</p>`;
      acts = `<button class="btn sm soft" type="button" data-act="unblock" data-id="${s.block.id}">Unblock</button>`;
    } else {
      big = `<div class="big"><b>Free</b><span>${s.until === Infinity ? 'for the rest of the day' : 'until ' + esc(T.clockOf(s.until))}</span></div>`;
      if (s.who && s.who.name) next = `<div class="next">Next: ${esc(s.who.name)}, ${s.who.players} players at ${esc(T.clockOf(s.who.startMs))}</div>`;
      acts = `<button class="btn sm dark" type="button" data-act="walkin" data-id="${key}">+ Walk-in</button>`;
    }
    if (s.next && s.kind !== 'free') { const n = s.next; next = `<div class="next">Next: <b>${esc(n.name)}</b>, ${n.players} players at ${esc(T.clockOf(n.startMs))}${n.checkedIn ? ' · waiting' : ''}</div>`; }
    const band = s.kind === 'red' ? `<span>${ICON.red} TIME’S UP</span>` : `<span>${ICON[k]} ${LABEL[k]}</span>`;
    return `<article class="tile t-${s.kind}${s.paused ? ' t-paused' : ''}" data-tile="${key}" ${b ? `data-bid="${b.id}"` : ''} tabindex="0" aria-label="${esc(bn)} court ${court}: ${LABEL[s.kind]}">
<div class="band">${band}<span class="court-n">${branch === 'all' ? esc(bn) + ' · ' : ''}Court ${court}</span></div>${big}${prog}${who}${next}<div class="acts">${acts}</div></article>`;
  }
  /* every second: update numbers in place; re-render when a tile changes colour */
  function tick() {
    const now = T.now(), c = $('[data-clock]');
    if (c) c.textContent = T.hm(T.wall(now).min).replace(' ', ' ') + (T.speed() > 1 ? ' · ' + T.speed() + '×' : '');
    applyTheme();
    if (view === 'board') {
      let changed = false;
      $$('[data-tile]').forEach(el => {
        const [br, court] = el.dataset.tile.split(':'), s = courtState(br, +court, now);
        if (lastKinds[el.dataset.tile] !== s.kind + (s.paused ? 'p' : '')) { changed = true; return; }
        const l = $('[data-tick=left]', el); if (l) l.textContent = mins(s.left);
        const o = $('[data-tick=over]', el); if (o) o.textContent = '+' + mins(-s.left) + ' min';
        const p = $('[data-tick=prog]', el); if (p) p.style.width = Math.max(0, Math.min(100, s.left / s.total * 100)) + '%';
        const i = $('[data-tick=in]', el); if (i && s.inMs != null) i.textContent = 'in ' + mins(s.inMs) + ' min';
        const lt = $('[data-tick=late]', el); if (lt) lt.textContent = mins(s.late) + ' min late';
      });
      if (changed) board();
      const nl = $('.tl-now'); if (nl) placeNow();
    }
    if (view === 'timeline') placeNow();
    const sv = $('#s-sess.open'); if (sv) sessTick();
    watch(now);
  }
  /* alerts: transitions become alert-feed entries (deduped by key in the store) */
  function watch(now) {
    C.branches.forEach(b => { const n = PH.settings.courts(b.id); for (let c = 1; c <= n; c++) {
      const s = courtState(b.id, c, now), x = s.b;
      if (s.kind === 'amber') PH.alerts.push('amber', `${b.name} court ${c} has ${mins(s.left)} minutes left (${x.name})`, b.id, `amber:${x.id}:${x.extra || 0}`);
      if (s.kind === 'red') { const nx = s.next; PH.alerts.push('red', `${b.name} court ${c} time’s up${nx ? `, next group (${nx.name}, ${nx.players} players) is ${nx.checkedIn ? 'waiting' : 'due at ' + T.clockOf(nx.startMs)}` : ''}`, b.id, `red:${x.id}:${x.extra || 0}`); }
      if (s.kind === 'noshow') PH.alerts.push('noshow', `No-show? ${b.name} court ${c}, ${T.clockOf(x.startMs)} booking (${x.name}) not checked in`, b.id, `noshow:${x.id}`);
    } });
  }
  let seenAlerts = new Set(), audio;
  function pollAlerts() {
    let fresh = PH.alerts.list().filter(a => !seenAlerts.has(a.id)).reverse();
    if (fresh.length > 2) {   // a burst (first open, or the demo clock at 60x): one toast, one chime, the feed has the rest
      fresh.forEach(a => seenAlerts.add(a.id));
      const urgent = fresh.filter(a => a.kind === 'red' || a.kind === 'noshow');
      U.toast(`${fresh.length} alerts need you: ${(urgent[0] || fresh[fresh.length - 1]).text}`, 6000);
      if (sound) chime(!!urgent.length);
      if (notif && 'Notification' in window && Notification.permission === 'granted') { try { new Notification('Padel House front desk', { body: fresh.length + ' alerts: ' + (urgent[0] || fresh[0]).text }); } catch (e) {} }
      if (navigator.vibrate && urgent.length) navigator.vibrate([120, 80, 120]);
      fresh = [];
    }
    fresh.forEach(a => {
      seenAlerts.add(a.id);
      if (branch !== 'all' && a.branch && a.branch !== branch && !['new', 'member', 'lead'].includes(a.kind)) return;
      U.toast(a.text, 5200);
      if (sound) chime(a.kind === 'red' || a.kind === 'noshow');
      if (notif && 'Notification' in window && Notification.permission === 'granted') { try { new Notification('Padel House front desk', { body: a.text, tag: a.id, icon: '../media/icon.png' }); } catch (e) {} }
      if (navigator.vibrate && ['red', 'noshow', 'amber'].includes(a.kind)) navigator.vibrate(a.kind === 'red' ? [120, 80, 120] : 90);
    });
    alertsList(); const ac = $('[data-acount]'); if (ac) { const n = PH.alerts.list(branch).filter(a => T.now() - a.at < 30 * MIN).length; ac.textContent = n ? Math.min(n, 99) : ''; }
  }
  function chime(urgent) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      (urgent ? [784, 659, 784] : [659, 880]).forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .18); g.gain.linearRampToValueAtTime(.18, t + i * .18 + .02); g.gain.exponentialRampToValueAtTime(.001, t + i * .18 + .5); o.connect(g).connect(audio.destination); o.start(t + i * .18); o.stop(t + i * .18 + .55); });
    } catch (e) {}
  }
  function alertsHTML() {
    const L = PH.alerts.list(branch).slice(0, 40);
    return L.length ? L.map(a => `<div class="al k-${a.kind}"><i></i><span>${esc(a.text)}<time>${esc(T.clockOf(a.at))}${a.branch && branch === 'all' ? ' · ' + esc(PH.branch(a.branch).name) : ''}</time></span></div>`).join('') : '<p style="color:var(--tx-2);font-size:13px">Quiet for now. Alerts for ending sessions, no-shows, new bookings and unpaid sessions land here.</p>';
  }
  function alertsList() { const l = $('[data-alist]'); if (l) l.innerHTML = alertsHTML(); }
  function alertsSheet() { misc('Alerts', `<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap"><button class="btn sm soft" type="button" data-sound>Sound ${sound ? 'on' : 'off'}</button><button class="btn sm soft" type="button" data-notif>Notifications ${notif ? 'on' : 'off'}</button><button class="btn sm soft" type="button" data-testalert>Test chime</button></div><div class="alerts" style="max-height:none">${alertsHTML()}</div>`); }
  function moreSheet() { misc('More', `<div class="list">${VIEWS.filter(([k]) => !['board', 'timeline', 'search'].includes(k)).map(([k, l]) => `<button class="lrow" type="button" data-view="${k}" data-close style="border:0;text-align:left;cursor:pointer;color:var(--tx)"><b>${l}</b><span>›</span></button>`).join('')}<button class="lrow" type="button" data-kiosk data-close style="border:0;text-align:left;cursor:pointer;color:var(--tx)"><b>Front-desk tablet mode</b><span>›</span></button></div>`); }
  function misc(title, html) { const el = $('#s-misc'); el.innerHTML = `<div class="sheet-top"><h2 id="s-misc-h">${esc(title)}</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>${html}`; return U.sheet(el).open(); }

  /* ================= tile actions + session screen ================= */
  function tileOpen(key) {
    const [br, court] = key.split(':'), s = courtState(br, +court, T.now());
    if (s.b) return session(s.b.id);
    if (s.kind === 'purple') return;
    walkin({ branch: br, court: +court });
  }
  function doAct(a, id, btn) {
    try {
      if (a === 'checkin') { PH.bookings.checkIn(id); U.toast('Checked in. Press Start timer when they walk on court.'); return session(id); }
      if (a === 'start') { PH.bookings.start(id); U.toast('Timer started.'); return; }
      if (a === 'end') { const b = PH.bookings.end(id); U.toast('Session ended' + (b.pay.status !== 'paid' ? '. Still unpaid.' : '.')); closeSess(); return; }
      if (a === 'noshow') { PH.bookings.noShow(id); U.toast('Marked as no-show. The court is free.'); closeSess(); return; }
      if (a === 'pay') return payFlow(id);
      if (a === 'extend') return session(id, 'extend');
      if (a === 'unblock') { PH.blocks.remove(id); U.toast('Unblocked.'); return; }
      if (a === 'walkin') { const [br, c] = id.split(':'); return walkin({ branch: br, court: +c }); }
      if (a === 'block') return blockFlow();
      if (a === 'turned') return turnedFlow();
      if (a === 'close') return closeFlow();
      if (a === 'pause') { PH.bookings.pause(id); U.toast('Paused. It’s logged.'); return session(id); }
      if (a === 'resume') { PH.bookings.resume(id); return session(id); }
      if (a === 'move') return moveFlow(id);
      if (a === 'open') return session(id);
      if (a === 'cancel') { if (confirm('Cancel this booking?')) { PH.bookings.cancel(id, 'staff'); U.toast('Cancelled.'); } return; }
    } catch (x) { U.toast(x.message); }
  }
  let sessId = null;
  function closeSess() { const el = $('#s-sess'); if (el.classList.contains('open')) U.sheet(el).close(); }
  function session(id, mode) {
    const el = $('#s-sess'), b = PH.bookings.get(id); if (!b) return; sessId = id;
    const br = PH.branch(b.branch), s = b.session || {}, started = s.startedAt && s.startedAt <= T.now() && !s.endedAt, line = PH.lineOf(b.branch);
    el.className = 'sheet sess';
    el.innerHTML = `<div class="sheet-top"><h2 id="s-sess-h">${esc(br.name)} · Court ${b.court}</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>
<div class="who" style="display:grid;gap:4px"><b style="font-size:18px">${esc(b.name)}${b.names && b.names.length > 1 ? ' + ' + esc(b.names.slice(1).join(', ')) : ''}</b><span style="color:var(--tx-2)">${b.players} players · ${esc(b.code)} · ${esc(T.clockOf(b.startMs))}, ${T.dur(b.dur)}${b.extra ? ' + ' + b.extra + ' min' : ''}${b.phone ? ' · ' + esc(b.phone) : ''}</span>
<div class="meta" style="display:flex;gap:6px;flex-wrap:wrap"><span class="tag2 ${b.pay.status === 'paid' ? 'paid' : 'unpaid'}">${b.pay.status === 'paid' ? 'Paid ' + money(b.pay.amount || 0) + ' · ' + esc(b.pay.method) : 'Unpaid · est. ' + money(b.price || 0)}</span>${b.checkedIn ? '<span class="tag2">Checked in</span>' : ''}${s.pausedAt ? '<span class="tag2">Paused</span>' : ''}${s.endedAt ? '<span class="tag2">Ended ' + esc(T.clockOf(s.endedAt)) + '</span>' : ''}</div></div>
<div class="timer" data-stimer></div>
<div data-sbody></div>`;
    const body = $('[data-sbody]', el);
    if (mode === 'extend') extendUI(body, b);
    else if (s.endedAt) body.innerHTML = `<div class="acts">${b.pay.status !== 'paid' ? `<button class="btn dark" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}<button class="btn soft" type="button" data-close>Close</button></div>`;
    else if (!started) body.innerHTML = `${!b.checkedIn ? `<button class="btn soft block" type="button" data-act="checkin" data-id="${b.id}" style="margin-bottom:8px">Check in</button>` : ''}
<button class="btn block startbig" type="button" data-act="start" data-id="${b.id}" style="background:var(--s-green);color:#fff">Start timer now</button>
<div style="display:flex;gap:8px;align-items:end;margin-top:10px"><label class="field" style="margin:0;flex:1"><span>Or start at</span><input type="time" data-startat value="${T.hm24(Math.ceil(T.wall(T.now()).min / 5) * 5 + 5)}"></label><button class="btn soft" type="button" data-startatgo>Set</button></div>
<div class="acts">${b.pay.status !== 'paid' ? `<button class="btn" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}<button class="btn soft" type="button" data-act="move" data-id="${b.id}">Move court</button>${T.now() > b.startMs ? `<button class="btn soft" type="button" data-act="noshow" data-id="${b.id}" style="color:var(--s-red)">No-show</button>` : `<button class="btn soft" type="button" data-act="cancel" data-id="${b.id}">Cancel booking</button>`}</div>`;
    else body.innerHTML = `<div class="acts"><button class="btn dark" type="button" data-act="extend" data-id="${b.id}">+ Add time</button><button class="btn soft" type="button" data-act="${s.pausedAt ? 'resume' : 'pause'}" data-id="${b.id}">${s.pausedAt ? 'Resume' : 'Pause (emergency)'}</button>${b.pay.status !== 'paid' ? `<button class="btn" type="button" data-act="pay" data-id="${b.id}">Mark paid</button>` : ''}<button class="btn soft" type="button" data-act="move" data-id="${b.id}">Move court</button><button class="btn" type="button" data-act="end" data-id="${b.id}" style="background:var(--s-red);color:#fff;grid-column:1/-1">End session</button></div>
${(s.log || []).length ? `<p style="font-size:12px;color:var(--tx-2);margin-top:10px">Log: ${s.log.map(l => esc(l.ev + ' ' + T.clockOf(l.at))).join(', ')}</p>` : ''}`;
    const sa = $('[data-startatgo]', el); if (sa) sa.onclick = () => { const [h, m] = $('[data-startat]', el).value.split(':').map(Number); let ms = T.at(T.today(), h * 60 + m); PH.bookings.start(b.id, ms); U.toast('Timer will start at ' + T.clockOf(ms) + '.'); session(b.id); };
    sessTick(); U.sheet(el).open();
    if (!el.__wired) { el.__wired = true; el.addEventListener('sheet:close', () => { sessId = null; }); }
  }
  function sessTick() {
    const el = $('#s-sess'), b = sessId && PH.bookings.get(sessId), box = $('[data-stimer]', el); if (!b || !box) return;
    const s = b.session || {}, now = T.now();
    if (s.endedAt) { box.innerHTML = `<b>Done</b><span>played ${mins(s.endedAt - s.startedAt - (s.pausedMs || 0))} min</span>`; return; }
    if (!s.startedAt) { box.innerHTML = `<b style="font-size:40px">Not started</b><span>The countdown starts when you press Start.</span>`; return; }
    if (s.startedAt > now) { box.innerHTML = `<b style="font-size:40px">${esc(T.clockOf(s.startedAt))}</b><span>starts in ${mmss(s.startedAt - now)}</span>`; return; }
    const left = PH.bookings.endMs(b) - now;
    box.innerHTML = left >= 0 ? `<b style="color:${left <= 10 * MIN ? 'var(--s-amber)' : 'var(--s-green)'}">${mmss(left)}</b><span>${s.pausedAt ? 'paused' : 'left · ends ' + esc(T.clockOf(PH.bookings.endMs(b)))}</span>` : `<b style="color:var(--s-red)">+${mmss(-left)}</b><span>TIME’S UP · over by ${mins(-left)} min</span>`;
  }
  function extendUI(body, b) {
    let m = 30, method = 'cash', got = false;
    const draw = () => {
      const chk = PH.bookings.canExtend(b.id, m), end = PH.bookings.endMs(b);
      const q = PH.prices.quote({ branch: b.branch, startMs: end, dur: m });
      body.innerHTML = `<div class="seg" role="radiogroup" aria-label="Extra time" style="width:100%;display:grid;grid-template-columns:1fr 1fr">${[30, 60].map(x => `<button type="button" role="radio" aria-checked="${x === m}" data-em="${x}">+${x} min</button>`).join('')}</div>
${chk.ok ? `<div class="pbreak" style="margin-top:10px">${q.lines.map(l => `<div><span>${esc(l.label)}</span><span>${money(l.amount)}</span></div>`).join('')}<div class="tot"><span>Extra</span><span>${money(q.total)}</span></div>${q.example ? '<span class="ex">EXAMPLE PRICES</span>' : ''}</div>
<div class="collect" style="margin-top:10px"><span>Collect for the extra time</span><b>${money(q.total)}</b><div class="seg" role="radiogroup" aria-label="Payment method">${['cash', 'card', 'whish'].map(x => `<button type="button" role="radio" aria-checked="${x === method}" data-em2="${x}" style="color:${x === method ? 'var(--ink)' : '#fff'}">${x === 'whish' ? 'Whish' : x[0].toUpperCase() + x.slice(1)}</button>`).join('')}</div>
<label class="check" style="color:#fff;margin:0"><input type="checkbox" data-got ${got ? 'checked' : ''}> <span>I received ${money(q.total)}</span></label></div>
<button class="btn block dark" type="button" data-doext style="margin-top:10px" ${got ? '' : 'disabled'}>Add ${m} min</button>`
        : `<p class="warn" style="margin-top:10px">Can’t add ${m} min: ${esc(chk.next.type === 'block' ? 'the court is blocked from ' + T.clockOf(chk.next.k.startMs) : chk.next.b.name + ' (' + chk.next.b.players + ' players) has the court from ' + T.clockOf(chk.next.b.startMs))}.</p>${m === 60 && PH.bookings.canExtend(b.id, 30).ok ? '<p style="font-size:13px">+30 min still fits.</p>' : ''}`}
<button class="btn soft block" type="button" data-back style="margin-top:8px">Back</button>`;
      $$('[data-em]', body).forEach(x => x.onclick = () => { m = +x.dataset.em; got = false; draw(); });
      $$('[data-em2]', body).forEach(x => x.onclick = () => { method = x.dataset.em2; draw(); });
      const g = $('[data-got]', body); if (g) g.onchange = () => { got = g.checked; $('[data-doext]', body).disabled = !got; };
      const d = $('[data-doext]', body); if (d) d.onclick = () => { try { PH.bookings.extend(b.id, m, { amount: q.total, method }); U.toast(`Added ${m} min. ${money(q.total)} by ${method}.`); session(b.id); } catch (x) { U.toast(x.message); } };
      $('[data-back]', body).onclick = () => session(b.id);
    };
    draw();
  }
  function payFlow(id) {
    const b = PH.bookings.get(id); let method = 'cash';
    const el = $('#s-misc');
    const draw = () => {
      el.innerHTML = `<div class="sheet-top"><h2 id="s-misc-h">Mark paid · ${esc(b.name)}</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>
<div class="collect"><span>Collect</span><b>${money(b.price || 0)}</b><span style="font-size:12px;opacity:.7">${esc(PH.branch(b.branch).name)} court ${b.court} · ${T.dur(b.dur)}${b.coupon ? ' · coupon ' + esc(b.coupon) : ''}${PH.settings.get().pricesConfirmed ? '' : ' · example prices'}</span>
<div class="seg" role="radiogroup" aria-label="Payment method">${['cash', 'card', 'whish'].map(x => `<button type="button" role="radio" aria-checked="${x === method}" data-pm="${x}" style="color:${x === method ? 'var(--ink)' : '#fff'}">${x === 'whish' ? 'Whish' : x[0].toUpperCase() + x.slice(1)}</button>`).join('')}</div>
<label class="field" style="margin:0;width:100%"><span style="color:rgba(255,255,255,.7)">Amount received</span><input type="number" inputmode="decimal" step="0.5" min="0" data-amt value="${b.price || 0}"></label>
<label class="check" style="color:#fff;margin:0"><input type="checkbox" data-got> <span>I received the money</span></label></div>
<button class="btn block dark" type="button" data-dopay style="margin-top:10px" disabled>Mark paid</button>${b.memberId ? '<p style="font-size:12.5px;color:var(--tx-2);margin-top:8px">The member gets points for this.</p>' : ''}`;
      $$('[data-pm]', el).forEach(x => x.onclick = () => { method = x.dataset.pm; draw(); });
      $('[data-got]', el).onchange = e => { $('[data-dopay]', el).disabled = !e.target.checked; };
      $('[data-dopay]', el).onclick = () => { const r = PH.members && b.memberId; PH.bookings.pay(b.id, { method, amount: +$('[data-amt]', el).value || 0 }); U.sheet(el).close(); U.toast('Paid by ' + method + '.'); if (sessId === b.id) session(b.id); };
    };
    draw(); U.sheet(el).open();
  }
  function moveFlow(id) {
    const b = PH.bookings.get(id), n = PH.settings.courts(b.branch);
    misc('Move ' + b.name + ' to another court', `<div class="list">${Array.from({ length: n }, (_, i) => i + 1).filter(c => c !== b.court).map(c => { const from = b.session.startedAt && !b.session.endedAt ? T.now() : b.startMs; const ok = !PH.slots.conflicts(b.branch, c, from, Math.ceil((PH.bookings.endMs(b) - from) / MIN), b.id).length; return `<button class="lrow" type="button" data-mv="${c}" ${ok ? '' : 'disabled'} style="border:0;text-align:left;cursor:pointer;color:var(--tx);${ok ? '' : 'opacity:.5'}"><b>Court ${c}</b><small>${ok ? 'Free for the whole session' : 'Not free'}</small></button>`; }).join('') || '<p>This house has one court.</p>'}</div>`);
    $$('[data-mv]').forEach(x => x.onclick = () => { try { PH.bookings.move(b.id, +x.dataset.mv); U.sheet($('#s-misc')).close(); U.toast('Moved to court ' + x.dataset.mv + '.'); if (sessId === b.id) session(b.id); } catch (e) { U.toast(e.message); } });
  }
  function blockFlow(pre = {}) {
    const brId = pre.branch || (branch === 'all' ? C.branches[0].id : branch), now = T.wall(T.now());
    misc('Block a slot', `<form data-bf novalidate>
<div class="row2"><label class="field"><span>House</span><select name="branch">${C.branches.map(b => `<option value="${b.id}" ${b.id === brId ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
<label class="field"><span>Court</span><select name="court"><option value="0">All courts</option>${Array.from({ length: 6 }, (_, i) => `<option value="${i + 1}" ${pre.court === i + 1 ? 'selected' : ''}>Court ${i + 1}</option>`).join('')}</select></label></div>
<div class="row2"><label class="field"><span>Day</span><input name="date" type="date" value="${pre.date || now.date}"></label><label class="field"><span>From</span><input name="time" type="time" value="${pre.time || T.hm24(Math.ceil(now.min / 30) * 30)}"></label></div>
<div class="row2"><label class="field"><span>For</span><select name="dur"><option value="60">1 hour</option><option value="90">1 h 30</option><option value="120" selected>2 hours</option><option value="240">4 hours</option><option value="720">All day</option></select></label>
<label class="field"><span>Why</span><select name="reason"><option>Maintenance</option><option>Private event</option><option>Academy session</option><option>Tournament</option></select></label></div>
<p class="err" data-err></p><button class="btn block dark" type="submit">Block it</button></form>`);
    $('[data-bf]').onsubmit = e => { e.preventDefault(); const f = e.target; const [h, m] = f.time.value.split(':').map(Number); const ms = T.at(f.date.value, h * 60 + m);
      const n = PH.settings.courts(f.branch.value); if (+f.court.value > n) { $('[data-err]', f).textContent = 'That house has ' + n + ' courts.'; return; }
      PH.blocks.create({ branch: f.branch.value, court: +f.court.value, startMs: ms, dur: +f.dur.value, reason: f.reason.value }); U.sheet($('#s-misc')).close(); U.toast('Blocked. The public booking grid hides it now.'); };
  }

  function turnedFlow() {
    const brId = branch === 'all' ? C.branches[0].id : branch;
    misc('Turned away', `<p style="font-size:13px;color:var(--tx-2);margin-bottom:10px">Someone walked in or called and there was no court. Logging it shows the owner the demand you couldn\u2019t serve.</p><form data-tf novalidate>
<div class="row2"><label class="field"><span>House</span><select name="branch">${C.branches.map(b => `<option value="${b.id}" ${b.id === brId ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label><label class="field"><span>Players</span><select name="players"><option>2</option><option selected>4</option></select></label></div>
<div class="row2"><label class="field"><span>Wanted</span><select name="dur">${C.durations.map(d => `<option value="${d}" ${d === 90 ? 'selected' : ''}>${T.dur(d)}</option>`).join('')}</select></label><label class="field"><span>How</span><select name="how"><option>Walked in</option><option>Phone call</option><option>WhatsApp</option></select></label></div>
<button class="btn block dark" type="submit">Log it</button></form>`);
    $('[data-tf]').onsubmit = e => { e.preventDefault(); const f = e.target; PH.missed.add({ type: 'turned', branch: f.branch.value, startMs: T.now(), dur: +f.dur.value, players: +f.players.value, note: f.how.value }); U.sheet($('#s-misc')).close(); U.toast('Logged as turned away.'); };
  }
  function closeFlow() {
    const name = PH.staff.current(), exp = PH.shifts.expected(name, T.today(), branch === 'all' ? null : branch);
    misc('Close my shift', `<p style="font-size:14px;margin-bottom:10px">${esc(name)}, the cash you took today adds up to <b>${money(exp)}</b>${branch === 'all' ? '' : ' at ' + esc(PH.branch(branch).name)}. Count the drawer and type what\u2019s there.</p><form data-cf novalidate><label class="field"><span>Counted cash ($)</span><input name="counted" type="number" step="0.5" inputmode="decimal" required></label><label class="field"><span>Note (optional)</span><input name="note" placeholder="e.g. paid the ball supplier $20"></label><button class="btn block dark" type="submit">Close shift</button></form>`);
    $('[data-cf]').onsubmit = e => { e.preventDefault(); const f = e.target; if (f.counted.value === '') return; const r = PH.shifts.close({ name, branch: branch === 'all' ? null : branch, counted: +f.counted.value, note: f.note.value }); U.sheet($('#s-misc')).close(); U.toast(r.diff ? `Closed. ${r.diff > 0 ? 'Over' : 'Short'} by ${money(Math.abs(r.diff))}, flagged for the owner.` : 'Closed. The drawer matches.'); };
  }

  /* ================= walk-in: court -> players -> time -> extras -> price -> confirm (collect) -> book -> session ================= */
  function walkin(pre) {
    const el = $('#s-walk'), st = { step: 0, branch: pre.branch || (branch === 'all' ? C.branches[0].id : branch), court: pre.court || null, names: [''], phone: '', base: 90, extra: 0, extras: {}, coupon: '', method: 'cash', got: false };
    const STEPS = ['Court', 'Players', 'Time', 'Extras', 'Price', 'Collect'];
    const freeCourts = () => { const n = PH.settings.courts(st.branch), now = T.now(), out = []; for (let c = 1; c <= n; c++) { const s = courtState(st.branch, c, now); const fu = PH.slots.freeUntil(st.branch, c, now); out.push({ c, ok: s.kind === 'free', until: fu.until, who: fu.who, kind: s.kind }); } return out; };
    const fit = () => { const f = freeCourts().find(x => x.c === st.court); return f ? (f.until === Infinity ? 24 * 60 : Math.floor((f.until - T.now()) / MIN)) : 0; };
    const quote = () => PH.prices.quote({ branch: st.branch, startMs: T.now(), dur: st.base, extra: st.extra, extras: st.extras, coupon: st.coupon || null });
    const priceBox = q => `<div class="pbreak">${q.lines.map(l => `<div><span>${esc(l.label)}</span><span>${l.amount < 0 ? '−' : ''}${money(Math.abs(l.amount))}</span></div>`).join('')}${q.coupon && q.coupon.error ? `<div style="color:var(--s-red)">${esc(q.coupon.error)}</div>` : ''}<div class="tot"><span>Total</span><span data-total>${money(q.total)}</span></div>${q.example ? '<span class="ex">EXAMPLE PRICES · set real ones in Settings</span>' : ''}</div>`;
    function draw() {
      const q = quote(), br = PH.branch(st.branch);
      let body = '';
      if (st.step === 0) {
        const fc = freeCourts(); if (!st.court || !fc.find(x => x.c === st.court && x.ok)) st.court = (fc.find(x => x.ok) || {}).c || null;
        body = `<label class="field"><span>House</span><select data-wbr>${C.branches.map(b => `<option value="${b.id}" ${b.id === st.branch ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
<div class="list">${fc.map(x => `<button class="lrow" type="button" data-wc="${x.c}" ${x.ok ? '' : 'disabled'} style="border:2px solid ${x.c === st.court ? 'var(--lime-2)' : 'transparent'};text-align:left;cursor:pointer;color:var(--tx);${x.ok ? '' : 'opacity:.5'}"><span><b>Court ${x.c}</b><small>${x.ok ? (x.until === Infinity ? 'Free for the rest of the day' : 'Free until ' + esc(T.clockOf(x.until)) + (x.who && x.who.name ? ' (' + esc(x.who.name) + ')' : '')) : LABEL[x.kind]}</small></span><span>${x.c === st.court ? '✓' : ''}</span></button>`).join('')}</div>`;
      }
      if (st.step === 1) body = `<div class="players-l">${st.names.map((n, i) => `<div class="pl"><label class="field" style="margin:0"><span>Player ${i + 1}${i === 0 ? ' (booking name)' : ''}</span><input data-pn="${i}" value="${esc(n)}" autocomplete="off"></label>${i ? `<button class="x" type="button" data-prm="${i}" aria-label="Remove player ${i + 1}" style="align-self:end">×</button>` : '<span></span>'}</div>`).join('')}</div>
${st.names.length < 4 ? '<button class="btn soft sm" type="button" data-padd style="margin-top:8px">+ Add player</button>' : '<p style="font-size:12.5px;color:var(--tx-2);margin-top:8px">4 players is a full court.</p>'}
<label class="field" style="margin-top:12px"><span>Phone for player 1 (optional, to invite them to sign up)</span><input data-pphone type="tel" value="${esc(st.phone)}"></label>`;
      if (st.step === 2) {
        const max = fit(), tot = st.base + st.extra;
        body = `<p style="font-size:13px;color:var(--tx-2);margin-bottom:8px">Court ${st.court} is free ${max >= 24 * 60 ? 'for the rest of the day' : 'for ' + T.dur(max)}.</p>
<div class="seg" role="radiogroup" aria-label="Length" style="display:grid;grid-template-columns:repeat(3,1fr);width:100%">${C.durations.map(d => `<button type="button" role="radio" aria-checked="${d === st.base}" data-wd="${d}">${T.dur(d)}</button>`).join('')}</div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--surf-2)"><span><b>Extra time</b><br><small style="color:var(--tx-2)">30-minute steps</small></span><span style="display:flex;align-items:center;gap:8px"><button class="x" type="button" data-wx="-30" aria-label="Less extra time">−</button><b style="min-width:56px;text-align:center">+${st.extra} min</b><button class="x" type="button" data-wx="30" aria-label="More extra time">+</button></span></div>
<p style="margin-top:10px;font-size:14px">Total: <b>${T.dur(tot)}</b>, until ${esc(T.clockOf(T.now() + tot * MIN))}</p>
${tot > max ? `<p class="warn" style="margin-top:8px">That runs past the next booking. The most that fits is ${T.dur(Math.max(0, max))}. <button class="btn sm soft" type="button" data-wfit>Use ${T.dur(Math.max(0, Math.floor(max / 30) * 30))}</button></p>` : ''}`;
      }
      if (st.step === 3) body = `${(PH.prices.get(st.branch).extras || []).map(x => `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;background:var(--surf-2);margin-bottom:8px"><span><b>${esc(x.name)}</b><br><small style="color:var(--tx-2)">${money(x.price)} each ${x.example !== false ? '<span class="ex">EXAMPLE</span>' : ''}</small></span><span style="display:flex;align-items:center;gap:8px"><button class="x" type="button" data-xq="${x.id}" data-d="-1" aria-label="Fewer">−</button><b style="min-width:24px;text-align:center">${st.extras[x.id] || 0}</b><button class="x" type="button" data-xq="${x.id}" data-d="1" aria-label="More">+</button></span></div>`).join('')}<p style="font-size:12.5px;color:var(--tx-2)">Only extras the club charges for. Edit them in Settings.</p>`;
      if (st.step === 4) body = `${priceBox(q)}<label class="field" style="margin-top:12px"><span>Coupon or member code</span><div class="coupon-row"><input data-wcp value="${esc(st.coupon)}" autocomplete="off"><button class="btn soft sm" type="button" data-wcpgo>Apply</button></div></label>`;
      if (st.step === 5) body = `<div class="collect"><span>Total: ${money(q.total)}. Collect payment</span><b>${money(q.total)}</b>
<div class="seg" role="radiogroup" aria-label="Payment method">${['cash', 'card', 'whish'].map(x => `<button type="button" role="radio" aria-checked="${x === st.method}" data-wm="${x}" style="color:${x === st.method ? 'var(--ink)' : '#fff'}">${x === 'whish' ? 'Whish' : x[0].toUpperCase() + x.slice(1)}</button>`).join('')}</div>
<label class="check" style="color:#fff;margin:0;font-size:15px"><input type="checkbox" data-wgot ${st.got ? 'checked' : ''}> <span>I received ${money(q.total)}</span></label></div>
<button class="btn block dark startbig" type="button" data-wbook style="margin-top:12px" ${st.got ? '' : 'disabled'}>Book</button>
<p style="font-size:12.5px;color:var(--tx-2);margin-top:8px;text-align:center">The timer doesn’t start yet. You start it on the next screen.</p>`;
      const canNext = st.step === 0 ? !!st.court : st.step === 1 ? !!st.names[0].trim() : st.step === 2 ? st.base + st.extra <= fit() : true;
      el.innerHTML = `<div class="sheet-top"><h2 id="s-walk-h">Walk-in · ${esc(br.name)}${st.court ? ' · Court ' + st.court : ''}</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>
<div class="steps" aria-hidden="true">${STEPS.map((s, i) => `<i class="${i <= st.step ? 'on' : ''}"></i>`).join('')}</div>
<p style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-2);margin-bottom:8px">${st.step + 1}. ${STEPS[st.step]}</p>
<div data-wbody>${body}</div>
${st.step >= 2 && st.step < 4 ? `<div style="margin-top:12px">${priceBox(q)}</div>` : ''}
${st.step < 5 ? `<div class="row2" style="margin-top:14px"><button class="btn soft" type="button" data-wprev ${st.step ? '' : 'disabled'}>Back</button><button class="btn dark" type="button" data-wnext ${canNext ? '' : 'disabled'}>${st.step === 4 ? 'Confirm' : 'Next'}</button></div>` : `<button class="btn soft block" type="button" data-wprev style="margin-top:8px">Back</button>`}`;
    }
    el.oninput = e => { const t = e.target; if (t.matches('[data-pn]')) { st.names[+t.dataset.pn] = t.value; const nx = $('[data-wnext]', el); if (nx) nx.disabled = !st.names[0].trim(); } if (t.matches('[data-pphone]')) st.phone = t.value; if (t.matches('[data-wcp]')) st.coupon = t.value.trim().toUpperCase(); };
    el.onchange = e => { const t = e.target; if (t.matches('[data-wbr]')) { st.branch = t.value; st.court = null; draw(); } if (t.matches('[data-wgot]')) { st.got = t.checked; $('[data-wbook]', el).disabled = !st.got; } };
    el.onclick = e => {
      const t = e.target, g = s => t.closest(s);
      if (g('[data-wc]') && !g('[data-wc]').disabled) { st.court = +g('[data-wc]').dataset.wc; draw(); }
      else if (g('[data-padd]')) { st.names.push(''); draw(); setTimeout(() => $(`[data-pn="${st.names.length - 1}"]`, el).focus(), 20); }
      else if (g('[data-prm]')) { st.names.splice(+g('[data-prm]').dataset.prm, 1); draw(); }
      else if (g('[data-wd]')) { st.base = +g('[data-wd]').dataset.wd; draw(); }
      else if (g('[data-wx]')) { st.extra = Math.max(0, st.extra + +g('[data-wx]').dataset.wx); draw(); }
      else if (g('[data-wfit]')) { const m = Math.floor(fit() / 30) * 30; const d = C.durations.filter(x => x <= m).pop() || 60; st.base = d; st.extra = Math.max(0, m - d); draw(); }
      else if (g('[data-xq]')) { const x = g('[data-xq]'); st.extras[x.dataset.xq] = Math.max(0, (st.extras[x.dataset.xq] || 0) + +x.dataset.d); draw(); }
      else if (g('[data-wcpgo]')) { draw(); }
      else if (g('[data-wm]')) { st.method = g('[data-wm]').dataset.wm; draw(); }
      else if (g('[data-wprev]')) { st.step = Math.max(0, st.step - 1); st.got = false; draw(); }
      else if (g('[data-wnext]') && !g('[data-wnext]').disabled) { if (st.step === 4) { const q = quote(); if (q.coupon && q.coupon.error) { U.toast(q.coupon.error); return; } } st.step++; draw(); }
      else if (g('[data-wbook]') && !g('[data-wbook]').disabled) {
        try {
          const q = quote(), names = st.names.map(x => x.trim()).filter(Boolean);
          const b = PH.bookings.create({ branch: st.branch, court: st.court, startMs: T.now(), dur: st.base, players: Math.max(names.length, 1), names, name: names[0], phone: st.phone, coupon: st.coupon || null, extras: st.extras, source: 'walkin', checkedIn: true, pay: { status: 'paid', method: st.method, amount: q.total, at: T.now() }, note: 'Walk-in' });
          if (st.extra) PH.bookings.patch(b.id, x => { x.extra = st.extra; x.price = q.total; });
          PH.ledger.add({ bookingId: b.id, amount: q.total, method: st.method, kind: 'walkin', branch: st.branch });
          U.sheet(el).close(); U.toast(`Booked ${names[0]} on court ${st.court}. ${money(q.total)} by ${st.method}.`); session(b.id);
        } catch (x) { U.toast(x.message); }
      }
    };
    draw(); U.sheet(el).open();
  }

  /* ================= timeline ================= */
  let tlDate = null;
  function timeline(el, full) {
    if (!el) return;
    const date = tlDate || T.today(), list = brs();
    const open = Math.min(...list.map(b => PH.settings.hours(b.id).open)), close = Math.max(...list.map(b => PH.settings.hours(b.id).close));
    const span = close - open, pct = m => ((m - open) / span * 100);
    const hrs = []; for (let m = open; m < close; m += 60) hrs.push(m);
    const rows = list.map(b => {
      const n = PH.settings.courts(b.id), bks = PH.bookings.list({ branch: b.id, date }), blks = PH.blocks.list(b.id, date);
      return `${list.length > 1 ? `<p class="tl-branch">${esc(b.name)}</p>` : ''}${Array.from({ length: n }, (_, i) => i + 1).map(c => `<div class="tl-row" data-row="${b.id}:${c}"><label>Court ${c}</label><div class="slotbg" data-slot="${b.id}:${c}" title="Tap to add a walk-in or block"></div>
${bks.filter(x => x.court === c && !x.noShow).map(x => { const w = T.wall(x.startMs), st = x.branch && courtStateColor(x); const len = x.session.endedAt ? (x.session.endedAt - (x.session.startedAt || x.startMs)) / MIN : x.dur + (x.extra || 0); const from = x.session.startedAt ? T.wall(x.session.startedAt).min : w.min; return `<button type="button" class="tl-b" data-act="open" data-id="${x.id}" style="left:${pct(from)}%;width:${Math.max(1.2, len / span * 100)}%;background:${st}">${esc(x.name)}<small>${esc(T.hm(from))} · ${x.players}p${x.pay.status === 'paid' ? ' · paid' : ''}</small></button>`; }).join('')}
${blks.filter(k => k.court === c || k.court === 0).map(k => `<div class="tl-b" style="left:${pct(T.wall(k.startMs).min)}%;width:${k.dur / span * 100}%;background:var(--s-purple)">${esc(k.reason)}</div>`).join('')}</div>`).join('')}`;
    }).join('');
    el.innerHTML = `${full ? `<div class="vh2"><h1>Timeline</h1><div style="display:flex;gap:6px;align-items:center"><button class="btn sm soft" type="button" data-tld="-1" aria-label="Previous day">‹</button><b>${esc(T.rel(date))}</b><button class="btn sm soft" type="button" data-tld="1" aria-label="Next day">›</button><button class="btn sm soft" type="button" data-act="block">Block a slot</button></div></div>` : ''}
<div class="tl"><div class="tl-in"><div class="tl-hrs" style="grid-template-columns:repeat(${hrs.length},1fr)">${hrs.map(m => `<span>${T.hm(m).replace(':00', '')}</span>`).join('')}</div>${rows}${date === T.today() ? '<div class="tl-now"></div>' : ''}</div></div>`;
    el.querySelectorAll('[data-tld]').forEach(b => b.onclick = () => { tlDate = T.addDays(date, +b.dataset.tld); timeline(el, full); });
    el.querySelectorAll('[data-slot]').forEach(s => s.onclick = e => { const r = s.getBoundingClientRect(), m = open + Math.floor(((e.clientX - r.left) / r.width * span) / 30) * 30, [br, c] = s.dataset.slot.split(':');
      const ms = T.at(date, m); if (date === T.today() && Math.abs(ms - T.now()) < 30 * MIN) return walkin({ branch: br, court: +c }); blockFlow({ branch: br, court: +c, date, time: T.hm24(m) }); });
    el.__tl = { open, span, date }; placeNow();
  }
  function courtStateColor(x) { if (x.session.endedAt) return '#8C929B'; if (x.session.startedAt) { const l = PH.bookings.endMs(x) - T.now(); return l <= 0 ? 'var(--s-red)' : l <= 10 * MIN ? 'var(--s-amber)' : 'var(--s-green)'; } return x.checkedIn ? 'var(--s-blue)' : x.source === 'walkin' ? '#2E4C34' : '#3E5BA9'; }
  function placeNow() { $$('.tl-in').forEach(inr => { const n = $('.tl-now', inr), host = inr.parentElement.parentElement; const tl = host.__tl; if (!n || !tl) return; const m = T.wall(T.now()).min; const p = (m - tl.open) / tl.span; n.style.left = `calc(92px + 12px + (100% - 92px - 24px) * ${Math.max(0, Math.min(1, p))})`; }); }

  /* ================= lists ================= */
  function bookingRow(b, withDate) {
    const br = PH.branch(b.branch), w = T.wall(b.startMs);
    return `<div class="lrow"><span><b>${esc(b.name)} · ${esc(br.name)} court ${b.court}</b><small>${withDate ? esc(T.rel(w.date)) + ', ' : ''}${esc(T.hm(w.min))}, ${T.dur(b.dur)}, ${b.players} players · ${esc(b.code)} · ${b.status === 'cancelled' ? 'cancelled' : b.noShow ? 'no-show' : b.pay.status === 'paid' ? 'paid ' + esc(b.pay.method) : 'unpaid'}${b.checkedIn ? ' · checked in' : ''}${b.phone ? ' · ' + esc(b.phone) : ''}</small></span>
<span class="acts">${b.status !== 'cancelled' && !b.checkedIn && !b.noShow ? `<button class="btn sm dark" type="button" data-act="checkin" data-id="${b.id}">Check in</button>` : ''}<button class="btn sm soft" type="button" data-act="open" data-id="${b.id}">Open</button></span></div>`;
  }
  function upcoming() {
    const now = T.now(), L = PH.bookings.list({ branch }).filter(b => b.startMs > now - 15 * MIN && b.startMs < now + 36 * 3600000 && !b.session.startedAt && !b.noShow);
    $('[data-v=upcoming]').innerHTML = `<div class="vh2"><h1>Upcoming</h1><span style="color:var(--tx-2);font-size:13px">Next 36 hours</span></div><div class="list">${L.map(b => bookingRow(b, true)).join('') || '<p>Nothing booked yet.</p>'}</div>`;
  }
  let q0 = '';
  function search() {
    const el = $('[data-v=search]');
    if (!el.__w) { el.__w = 1; el.innerHTML = `<div class="vh2"><h1>Bookings</h1></div><label class="field"><span>Search name, code or phone</span><input data-q placeholder="e.g. Maya or PH-7K2D" value="${esc(q0)}"></label><div class="list" data-qres></div>`; $('[data-q]', el).oninput = e => { q0 = e.target.value; res(); }; }
    function res() { const L = PH.bookings.list({ branch, q: q0, cancelled: true }).reverse().slice(0, 60); $('[data-qres]', el).innerHTML = L.map(b => bookingRow(b, true)).join('') || '<p>No bookings match.</p>'; }
    res();
  }
  let mq = '';
  function members() {
    const el = $('[data-v=members]'), L = PH.members.list(mq);
    el.innerHTML = `<div class="vh2"><h1>Members</h1><span style="color:var(--tx-2);font-size:13px">${PH.members.list().length} accounts · ${PH.members.list().filter(m => m.optIn).length} opted in</span></div>
<label class="field"><span>Search</span><input data-mq value="${esc(mq)}" placeholder="Name, email or phone"></label>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Bookings</th><th>Last visit</th><th>Points</th><th>Tier</th><th>Offers</th><th>No-shows</th><th>Phone</th><th>Email</th></tr></thead><tbody>
${L.map(m => `<tr><td><b>${esc(m.name)}</b>${m.academy ? ' <span class="tag2">Academy</span>' : ''}</td><td>${m.bookings}</td><td>${m.lastVisit ? esc(T.dateLabel(T.wall(m.lastVisit).date)) : '—'}</td><td>${m.points}</td><td><select data-tier="${m.id}" aria-label="Tier for ${esc(m.name)}">${C.loyalty.tiers.map(t => `<option value="${t.id}" ${t.id === m.tier ? 'selected' : ''}>${t.name}</option>`).join('')}</select></td><td>${m.optIn ? '✓ yes' : 'no'}</td><td>${m.noShows || 0}</td><td>${esc(m.phone)}</td><td>${esc(m.email)}</td></tr>`).join('')}</tbody></table></div>`;
    const i = $('[data-mq]', el); i.oninput = e => { mq = e.target.value; members(); const j = $('[data-mq]', el); j.focus(); j.setSelectionRange(mq.length, mq.length); };
    $$('[data-tier]', el).forEach(s => s.onchange = () => { PH.members.update(s.dataset.tier, { tier: s.value }); U.toast('Tier updated.'); });
  }
  /* offers: coupon + compose + segment + live preview */
  let draft = { subject: 'Mornings are on us this week', body: 'Weekdays 9 AM to 2 PM are already 50% off at every house. Book a morning court this week and use the code below for a little more off.', segment: 'all', coupon: { on: true, code: 'MORNING15', kind: 'percent', value: 15, days: 14, multi: true } };
  function offers() {
    const el = $('[data-v=offers]'), SEG = [['all', 'All opted-in members'], ['new', 'New members (30 days)'], ['regulars', 'Regulars (5+ bookings)'], ['inactive', 'Inactive 30 days'], ['academy', 'Academy parents']];
    const rec = PH.members.segment(draft.segment), opted = rec.filter(m => m.optIn);
    el.innerHTML = `<div class="vh2"><h1>Offers and emails</h1></div><div class="grid2"><form class="card" data-of novalidate>
<h2 style="font-size:16px;margin-bottom:10px">1. The offer</h2>
<label class="check"><input type="checkbox" name="con" ${draft.coupon.on ? 'checked' : ''}> <span>Attach a coupon</span></label>
<div ${draft.coupon.on ? '' : 'hidden'}><div class="row2"><label class="field"><span>Code</span><input name="code" value="${esc(draft.coupon.code)}" style="text-transform:uppercase"></label><label class="field"><span>Type</span><select name="kind"><option value="percent" ${draft.coupon.kind === 'percent' ? 'selected' : ''}>% off</option><option value="fixed" ${draft.coupon.kind === 'fixed' ? 'selected' : ''}>$ off</option><option value="freehour" ${draft.coupon.kind === 'freehour' ? 'selected' : ''}>1 free hour</option></select></label></div>
<div class="row2"><label class="field"><span>Value</span><input name="value" type="number" value="${draft.coupon.value}" ${draft.coupon.kind === 'freehour' ? 'disabled' : ''}></label><label class="field"><span>Expires in (days)</span><input name="days" type="number" value="${draft.coupon.days}"></label></div>
<label class="field"><span>Use</span><select name="multi"><option value="1" ${draft.coupon.multi ? 'selected' : ''}>Once per member</option><option value="0" ${draft.coupon.multi ? '' : 'selected'}>One use in total</option></select></label></div>
<h2 style="font-size:16px;margin:8px 0 10px">2. The email</h2>
<label class="field"><span>Subject</span><input name="subject" value="${esc(draft.subject)}"></label>
<label class="field"><span>Message</span><textarea name="body">${esc(draft.body)}</textarea></label>
<label class="field"><span>Send to</span><select name="segment">${SEG.map(([k, l]) => `<option value="${k}" ${k === draft.segment ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
<p style="font-size:13px;margin-bottom:10px"><b>${opted.length}</b> will get it. ${rec.length - opted.length ? `${rec.length - opted.length} in this group opted out and won’t.` : ''}</p>
<button class="btn block dark" type="submit" ${opted.length ? '' : 'disabled'}>Send to ${opted.length} ${opted.length === 1 ? 'member' : 'members'}</button>
<p class="demo-note" style="margin-top:10px"><span><b>Demo.</b> Emails land in each member’s account inbox. The live version sends the same HTML through Resend.</span></p>
</form>
<div class="card"><h2 style="font-size:16px;margin-bottom:10px">Live preview</h2><iframe class="preview" title="Email preview" data-prev sandbox></iframe></div></div>
<h2 style="font-size:16px;margin:16px 0 8px">Coupons</h2><div class="list">${PH.coupons.list().filter(c => !c.auto).slice(0, 20).map(c => `<div class="lrow"><span><b>${esc(c.code)}</b><small>${esc(c.title)} · until ${esc(T.dateLabel(c.expires))} · ${c.multi ? 'once per member' : 'one use'} · used ${c.uses}×</small></span></div>`).join('') || '<p>No coupons yet.</p>'}</div>
<h2 style="font-size:16px;margin:16px 0 8px">Sent</h2><div class="list">${PH.mail.campaigns().map(c => `<div class="lrow"><span><b>${esc(c.subject)}</b><small>${esc(T.dateLabel(T.wall(c.at).date))} ${esc(T.clockOf(c.at))} · ${c.sent} sent · ${esc(c.segment)}${c.coupon ? ' · ' + esc(c.coupon) : ''}</small></span></div>`).join('') || '<p>Nothing sent yet.</p>'}</div>`;
    const f = $('[data-of]', el);
    const prev = () => { const cp = draft.coupon.on ? { code: draft.coupon.code.toUpperCase(), title: draft.coupon.kind === 'percent' ? draft.coupon.value + '% off a court' : draft.coupon.kind === 'fixed' ? '$' + draft.coupon.value + ' off' : '1 free hour', expires: T.addDays(T.today(), +draft.coupon.days || 14) } : null;
      $('[data-prev]', el).srcdoc = PH_MAIL.render('offer', { member: { name: 'Maya' }, subject: draft.subject, body: draft.body, coupon: cp }).html; };
    f.oninput = f.onchange = e => {
      draft.subject = f.subject.value; draft.body = f.body.value;
      Object.assign(draft.coupon, { on: f.con.checked, code: f.code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), kind: f.kind.value, value: +f.value.value || 0, days: +f.days.value || 14, multi: f.multi.value === '1' });
      if (e.type === 'change' && (e.target.name === 'segment' || e.target.name === 'con' || e.target.name === 'kind')) { draft.segment = f.segment.value; offers(); return; }
      prev();
    };
    f.onsubmit = e => { e.preventDefault();
      let cp = null; if (draft.coupon.on) { if (!draft.coupon.code) return U.toast('Give the coupon a code.'); cp = PH.coupons.create({ code: draft.coupon.code, kind: draft.coupon.kind, value: draft.coupon.value, days: draft.coupon.days, multi: draft.coupon.multi, title: draft.coupon.kind === 'percent' ? draft.coupon.value + '% off a court' : draft.coupon.kind === 'fixed' ? '$' + draft.coupon.value + ' off' : '1 free hour' }); }
      const r = PH.mail.campaign({ subject: draft.subject, body: draft.body, segment: draft.segment, coupon: cp });
      U.toast(`Sent to ${r.sent} members${r.skipped ? `, ${r.skipped} opted out skipped` : ''}.`); offers(); };
    prev();
  }
  let pk = 'welcome';
  function emails() {
    const el = $('[data-v=emails]'), s = PH.settings.get(), K = PH_MAIL.kinds, auto = ['welcome', 'confirm', 'reminder', 'reward', 'missyou', 'birthday'];
    el.innerHTML = `<div class="vh2"><h1>Automatic emails</h1><button class="btn sm soft" type="button" data-tickmail>Run the daily emails now</button></div><div class="grid2"><div class="list">
${auto.map(k => `<label class="toggle"><span><b>${esc(K[k])}</b><br><small style="color:var(--tx-2)">${{ welcome: 'On signup' + (s.welcomeCoupon ? ', with a 10% welcome coupon' : ''), confirm: 'Every online booking', reminder: 'The day before the game', reward: 'At 200, 300, 350 and 400 points', missyou: '30 days without a visit', birthday: 'On their birthday, with a free hour' }[k]}</small></span><span style="display:flex;gap:8px;align-items:center"><button class="btn sm soft" type="button" data-pk="${k}">Preview</button><input type="checkbox" data-auto="${k}" ${s.auto[k] ? 'checked' : ''} aria-label="${esc(K[k])} on"></span></label>`).join('')}
<label class="toggle"><span><b>Welcome coupon</b><br><small style="color:var(--tx-2)">10% off the first court</small></span><input type="checkbox" data-wcoupon ${s.welcomeCoupon ? 'checked' : ''} aria-label="Welcome coupon on"></label></div>
<div class="card"><h2 style="font-size:16px;margin-bottom:10px">${esc(K[pk])}</h2><iframe class="preview" title="Email preview" data-eprev sandbox></iframe></div></div>`;
    const sample = PH.bookings.list({}).find(b => b.startMs > T.now()) || { code: 'PH-DEMO', branch: 'zalka', court: 1, startMs: T.now() + PH.DAY, dur: 90, players: 4 };
    $('[data-eprev]', el).srcdoc = PH_MAIL.render(pk, { member: { name: 'Maya' }, booking: sample, rewards: [C.loyalty.rewards[0]], points: 205, coupon: { code: 'WELCOME1A2B', title: 'Welcome: 10% off your next court', expires: T.addDays(T.today(), 30) } }).html;
    $$('[data-auto]', el).forEach(x => x.onchange = () => { PH.settings.set({ auto: { [x.dataset.auto]: x.checked } }); U.toast(K[x.dataset.auto] + (x.checked ? ' on' : ' off')); });
    $('[data-wcoupon]', el).onchange = e => PH.settings.set({ welcomeCoupon: e.target.checked });
    $$('[data-pk]', el).forEach(x => x.onclick = () => { pk = x.dataset.pk; emails(); });
    $('[data-tickmail]', el).onclick = () => { const n = PH.mail.tick(); U.toast(n ? `${n} emails sent (reminders, we miss you, birthdays).` : 'Nothing due right now.'); };
  }
  let sumDate = null;
  function summary() {
    const el = $('[data-v=summary]'), date = sumDate || T.today(), now = T.now();
    const bks = PH.bookings.list({ branch, date }).filter(b => b.status !== 'cancelled');
    const played = bks.filter(b => b.session.startedAt && b.session.startedAt <= now);
    const mins0 = played.reduce((a, b) => a + ((b.session.endedAt || Math.min(now, PH.bookings.endMs(b))) - b.session.startedAt - (b.session.pausedMs || 0)) / MIN, 0);
    const led = PH.ledger.list(date, branch), by = m => led.filter(e => e.method === m).reduce((a, e) => a + e.amount, 0);
    const unpaid = bks.filter(b => b.pay.status !== 'paid' && (b.session.endedAt || (b.session.startedAt && b.session.startedAt <= now)));
    const ns = bks.filter(b => b.noShow);
    const week = []; for (let i = 0; i < 7; i++) week.push(PH.bookings.list({ branch, date: T.addDays(T.today(), -i) }).length);
    const courts = brs().reduce((a, b) => a + PH.settings.courts(b.id), 0), hours = brs().reduce((a, b) => { const h = PH.settings.hours(b.id); return a + (h.close - h.open) / 60 * PH.settings.courts(b.id); }, 0);
    const booked = bks.reduce((a, b) => a + (b.dur + (b.extra || 0)) / 60, 0);
    const newM = PH.members.list().filter(m => T.wall(m.createdAt).date >= T.addDays(T.today(), -7)).length;
    const red = PH.coupons.list().reduce((a, c) => a + c.uses, 0);
    el.innerHTML = `<div class="vh2"><h1>Day summary</h1><div style="display:flex;gap:6px;align-items:center"><button class="btn sm soft" type="button" data-sd="-1" aria-label="Previous day">‹</button><b>${esc(T.dateLabel(date))}</b><button class="btn sm soft" type="button" data-sd="1" aria-label="Next day">›</button><button class="btn sm soft" type="button" onclick="print()">Print</button><button class="btn sm dark" type="button" data-act="close">Close my shift</button></div></div>
<div class="kpis"><div class="kpi"><b>${(mins0 / 60).toFixed(1)}</b><span>hours played</span></div><div class="kpi"><b>${played.length}</b><span>sessions</span></div><div class="kpi"><b>${money(led.reduce((a, e) => a + e.amount, 0))}</b><span>collected</span></div><div class="kpi"><b>${hours ? Math.round(booked / hours * 100) : 0}%</b><span>court-hours booked (${courts} courts)</span></div></div>
<div class="kpis"><div class="kpi"><b>${money(by('cash'))}</b><span>cash</span></div><div class="kpi"><b>${money(by('card'))}</b><span>card</span></div><div class="kpi"><b>${money(by('whish'))}</b><span>Whish</span></div><div class="kpi"><b>${unpaid.length}</b><span>unpaid sessions</span></div></div>
<div class="kpis"><div class="kpi"><b>${week[0]}</b><span>bookings today</span></div><div class="kpi"><b>${week.reduce((a, b) => a + b, 0)}</b><span>bookings, last 7 days</span></div><div class="kpi"><b>${newM}</b><span>new members this week</span></div><div class="kpi"><b>${red}</b><span>coupon redemptions</span></div></div>
<p style="font-size:12px;color:var(--tx-2);margin-bottom:12px">${PH.settings.get().pricesConfirmed ? '' : 'Amounts use the example price table until real prices are set in Settings.'}</p>
<h2 style="font-size:16px;margin:8px 0">Unpaid</h2><div class="list">${unpaid.map(b => bookingRow(b)).join('') || '<p>All paid.</p>'}</div>
<h2 style="font-size:16px;margin:14px 0 8px">No-shows</h2><div class="list">${ns.map(b => bookingRow(b)).join('') || '<p>None.</p>'}</div>`;
    $$('[data-sd]', el).forEach(b => b.onclick = () => { sumDate = T.addDays(date, +b.dataset.sd); summary(); });
  }
  function leads() {
    const L = PH.leads.list();
    $('[data-v=leads]').innerHTML = `<div class="vh2"><h1>Academy and tournament sign-ups</h1></div><div class="list">${L.map(l => `<div class="lrow"><span><b>${esc(l.type === 'academy' ? l.player + ' · ' + l.program : l.name + ' + ' + (l.partner || 'needs a partner') + ' · ' + l.event)}</b><small>${esc(T.dateLabel(T.wall(l.at).date))} ${esc(T.clockOf(l.at))} · ${esc(l.name)} ${esc(l.phone)}${l.branch ? ' · ' + esc(PH.branch(l.branch).name) : ''}${l.level ? ' · ' + esc(l.level) : ''}${l.cat ? ' · ' + esc(l.cat) : ''}</small></span><a class="btn sm soft" href="${U.wa(l.phone.replace(/^0/, '961'), 'Hi ' + l.name + ', this is Padel House.')}" target="_blank" rel="noopener">WhatsApp</a></div>`).join('') || '<p>No sign-ups yet. They arrive from the academy and tournament forms on the site.</p>'}</div>`;
  }
  function settings() {
    const el = $('[data-v=settings]'), s = PH.settings.get();
    el.innerHTML = `<div class="vh2"><h1>Settings</h1></div>
<div class="card" style="margin-bottom:12px"><h2 style="font-size:16px;margin-bottom:4px">Prices per house <span class="ex">${s.pricesConfirmed ? 'CONFIRMED' : 'EXAMPLE NUMBERS'}</span></h2><p style="font-size:13px;color:var(--tx-2);margin-bottom:10px">Padel House prices aren’t public, so these are examples for the demo. Set them once and the walk-in calculator, payments and points use them. The 50% weekday-morning discount is applied automatically. The public site never shows prices.</p>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>House</th><th>Court, per hour ($)</th>${C.prices.extras.map(x => `<th>${esc(x.name)} ($)</th>`).join('')}<th>Courts</th><th>Opens</th><th>Closes</th></tr></thead><tbody>
${C.branches.map(b => { const p = PH.prices.get(b.id), h = PH.settings.hours(b.id); return `<tr><td><b>${esc(b.name)}</b><br><small style="color:var(--tx-2)">${esc(b.courtsSource)}</small></td><td><input type="number" min="0" step="1" value="${p.perHour}" data-ph="${b.id}" style="width:80px" aria-label="${esc(b.name)} price per hour"></td>${(p.extras || []).map(x => `<td><input type="number" min="0" step="0.5" value="${x.price}" data-px="${b.id}:${x.id}" style="width:70px" aria-label="${esc(b.name)} ${esc(x.name)}"></td>`).join('')}<td><input type="number" min="1" max="8" value="${PH.settings.courts(b.id)}" data-pc="${b.id}" style="width:60px" aria-label="${esc(b.name)} courts"></td><td><input type="time" value="${T.hm24(h.open)}" data-ho="${b.id}" aria-label="${esc(b.name)} opens"></td><td><input type="time" value="${T.hm24(h.close % 1440)}" data-hc="${b.id}" aria-label="${esc(b.name)} closes"></td></tr>`; }).join('')}</tbody></table></div>
<label class="check" style="margin-top:12px"><input type="checkbox" data-pconf ${s.pricesConfirmed ? 'checked' : ''}> <span>These are our real prices (removes the example labels)</span></label></div>
<div class="card" style="margin-bottom:12px"><h2 style="font-size:16px;margin-bottom:8px">Blocked slots</h2><div class="list">${PH.blocks.list().filter(k => k.startMs + k.dur * MIN > T.now()).map(k => `<div class="lrow"><span><b>${esc(PH.branch(k.branch).name)} · ${k.court ? 'court ' + k.court : 'all courts'}</b><small>${esc(T.rel(T.wall(k.startMs).date))}, ${esc(T.clockOf(k.startMs))} for ${T.dur(k.dur)} · ${esc(k.reason)}</small></span><button class="btn sm soft" type="button" data-act="unblock" data-id="${k.id}">Unblock</button></div>`).join('') || '<p>None.</p>'}</div><button class="btn sm dark" type="button" data-act="block" style="margin-top:10px">Block a slot</button></div>
<div class="card"><h2 style="font-size:16px;margin-bottom:8px">Demo</h2><p style="font-size:13px;color:var(--tx-2);margin-bottom:10px">Resetting puts back the demo members and today’s live board, relative to the current time. Demo PIN: 0000. Member logins: maya@example.com / padel123, karim@example.com / padel123.</p><button class="btn" type="button" data-reset style="background:var(--s-red);color:#fff">Reset demo</button> <button class="btn soft" type="button" data-lock>Lock</button> <a class="btn soft" href="../owner/">Owner dashboard</a></div>`;
    $$('[data-ph]', el).forEach(i => i.onchange = () => { PH.prices.set(i.dataset.ph, { perHour: +i.value || 0 }); U.toast('Saved.'); });
    $$('[data-px]', el).forEach(i => i.onchange = () => { const [b, x] = i.dataset.px.split(':'); const ex = PH.prices.get(b).extras.map(e => e.id === x ? Object.assign({}, e, { price: +i.value || 0, example: false }) : e); PH.prices.set(b, { extras: ex }); U.toast('Saved.'); });
    $$('[data-pc]', el).forEach(i => i.onchange = () => { PH.settings.set({ courts: { [i.dataset.pc]: Math.max(1, Math.min(8, +i.value || 1)) } }); U.toast('Saved. The booking grid uses ' + i.value + ' courts.'); });
    const hm = v => { const [h, m] = v.split(':').map(Number); return h * 60 + m; };
    $$('[data-ho]', el).forEach(i => i.onchange = () => PH.settings.set({ hours: { [i.dataset.ho]: Object.assign({}, PH.settings.hours(i.dataset.ho), { open: hm(i.value) }) } }));
    $$('[data-hc]', el).forEach(i => i.onchange = () => { let c = hm(i.value); if (c <= PH.settings.hours(i.dataset.hc).open) c += 1440; PH.settings.set({ hours: { [i.dataset.hc]: Object.assign({}, PH.settings.hours(i.dataset.hc), { close: Math.min(c, 1440) }) } }); });
    $('[data-pconf]', el).onchange = e => PH.settings.set({ pricesConfirmed: e.target.checked });
    $('[data-reset]', el).onclick = async () => { if (!confirm('Reset all demo data?')) return; await PH.demo.reset(); seenAlerts = new Set(PH.alerts.list().map(a => a.id)); recache(); U.toast('Demo reset.'); go('board'); };
    $('[data-lock]', el).onclick = () => { try { sessionStorage.removeItem('ph:staff'); sessionStorage.removeItem('ph:staffname'); } catch (e) {} location.reload(); };
  }

  PH.ready.then(() => { let ok = false; try { ok = sessionStorage.getItem('ph:staff') === '1'; } catch (e) {} ok ? start() : pin(); });
})();
