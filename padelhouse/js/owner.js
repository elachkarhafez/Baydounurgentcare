/* Padel House owner dashboard (/owner, demo PIN 0000). Read-mostly: money, demand, insights, staff accountability.
   Data = 90 days of generated DEMO history (js/history.js) + everything that really happened in this browser (js/store.js). */
(function () {
  'use strict';
  const PH = window.PH, C = PH.config, T = PH.time, U = window.PHUI, { $, $$, esc } = U, MIN = 60000, DAY = PH.DAY;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const pct = x => (isFinite(x) ? Math.round(x * 100) : 0) + '%';
  const DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DORDER = [1, 2, 3, 4, 5, 6, 0];
  const VIEWS = [['overview', 'Overview'], ['bookings', 'All bookings'], ['missed', 'Missed bookings'], ['improve', 'What to improve'], ['money', 'Money & staff'], ['customers', 'Customers'], ['marketing', 'Marketing'], ['settings', 'Settings'], ['reports', 'Reports']];
  let view = 'overview', range = '30', branch = 'all', from = null, to = null, H = null;

  /* ---------- PIN ---------- */
  function pin() {
    const el = $('#pin'), dots = $$('.pin-dots i', el), keys = $('.keys', el); let v = ''; el.hidden = false;
    keys.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('');
    const press = k => { if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k; dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
      if (v.length === 4) setTimeout(() => { if (v === '0000') { try { sessionStorage.setItem('ph:owner', '1'); } catch (e) {} el.hidden = true; start(); } else { $('.pin-dots', el).classList.add('bad'); setTimeout(() => $('.pin-dots', el).classList.remove('bad'), 450); v = ''; dots.forEach(d => d.classList.remove('on')); } }, 120); };
    keys.onclick = e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
    document.onkeydown = e => { if (!el.hidden && /^[0-9]$/.test(e.key)) press(e.key); };
  }

  /* ---------- data ---------- */
  function rows() {
    H = PH_HIST.generate(PH);
    const todayStart = T.at(T.today(), 0), now = T.now();
    const live = PH.bookings.list({ cancelled: true }).filter(b => !(b.seeded && b.startMs < todayStart)).map(b => {
      const w = T.wall(b.startMs), s = b.session || {};
      const status = b.status === 'cancelled' ? 'cancelled' : b.noShow ? 'noshow' : (s.startedAt && s.startedAt <= now) || b.startMs + b.dur * MIN < now ? 'played' : 'upcoming';
      return { id: b.id, branch: b.branch, court: b.court, startMs: b.startMs, date: w.date, min: w.min, dow: w.dow, dur: b.dur + (b.extra || 0), players: b.players, cust: b.memberId || b.phone || b.name, name: b.name, phone: b.phone,
        source: b.source === 'seed' ? 'online' : b.source, status, late: false, amount: b.pay.status === 'paid' ? (b.pay.amount || 0) : 0, list: b.price, method: b.pay.status === 'paid' ? b.pay.method : null, staff: b.pay.staff || b.by || '', coupon: b.coupon, disc: 0, over: 0, live: true };
    });
    return H.bookings.concat(live);
  }
  function missedAll() { return H.missed.concat(PH.missed.list()); }
  function period() {
    const t = T.today();
    if (range === 'custom' && from && to) return { a: from, b: to };
    const n = range === 'today' ? 1 : +range;
    return { a: T.addDays(t, -(n - 1)), b: t };
  }
  const days = (a, b) => Math.round((T.at(b, 720) - T.at(a, 720)) / DAY) + 1;
  function prevPeriod(p) { const n = days(p.a, p.b); return { a: T.addDays(p.a, -n), b: T.addDays(p.a, -1) }; }
  const inP = (r, p) => r.date >= p.a && r.date <= p.b;
  const inB = r => branch === 'all' || r.branch === branch;
  const brs = () => branch === 'all' ? C.branches : [PH.branch(branch)];
  function capacity(p, list = brs()) { const n = days(p.a, p.b); return list.reduce((s, b) => { const h = PH.settings.hours(b.id); return s + PH.settings.courts(b.id) * (h.close - h.open) / 60 * n; }, 0); }
  function stats(all, p, list) {
    const ids = new Set((list || brs()).map(b => b.id));
    const R = all.filter(r => inP(r, p) && ids.has(r.branch) && r.status !== 'upcoming');
    const played = R.filter(r => r.status === 'played'), ns = R.filter(r => r.status === 'noshow');
    const rev = played.reduce((s, r) => s + r.amount, 0), by = m => played.filter(r => r.method === m).reduce((s, r) => s + r.amount, 0);
    const hours = played.reduce((s, r) => s + r.dur / 60, 0), paid = played.filter(r => r.amount > 0);
    const firstSeen = firstVisits(all);
    const newM = new Set(played.filter(r => firstSeen[r.cust] === r.id).map(r => r.cust)).size + PH.members.list().filter(m => !m.seeded && T.wall(m.createdAt).date >= p.a && T.wall(m.createdAt).date <= p.b).length;
    return { R, played, rev, cash: by('cash'), card: by('card'), whish: by('whish'), bookings: R.filter(r => r.status !== 'cancelled').length, hours, occ: hours / (capacity(p, list) || 1), avg: paid.length ? rev / paid.length : 0, newM, noshow: ns.length / ((played.length + ns.length) || 1) };
  }
  let fsMemo = null;
  function firstVisits(all) { if (fsMemo && fsMemo.n === all.length) return fsMemo.m; const m = {}; all.filter(r => r.status === 'played').sort((a, b) => a.startMs - b.startMs).forEach(r => { if (!(r.cust in m)) m[r.cust] = r.id; }); fsMemo = { n: all.length, m }; return m; }
  function delta(cur, prev, invert) {
    if (!prev || !isFinite(prev) || prev === 0) return '<small class="flat">no earlier data</small>';
    const d = (cur - prev) / Math.abs(prev), good = invert ? d < 0 : d > 0;
    return `<small class="${Math.abs(d) < .005 ? 'flat' : good ? 'up' : 'down'}">${d > 0 ? '▲' : d < 0 ? '▼' : '–'} ${Math.abs(Math.round(d * 100))}% vs previous</small>`;
  }

  /* ---------- charts (inline SVG, hover tooltips, tables alongside) ---------- */
  const tip = $('#tip');
  document.addEventListener('pointerover', e => { const t = e.target.closest('[data-tip]'); if (!t) { tip.classList.remove('on'); return; } tip.innerHTML = t.dataset.tip; tip.classList.add('on'); });
  document.addEventListener('pointermove', e => { if (tip.classList.contains('on')) { tip.style.left = Math.min(innerWidth - 250, e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; } });
  function revChart(all, p) {
    const n = days(p.a, p.b), D = [];
    for (let i = 0; i < n; i++) { const d = T.addDays(p.a, i), R = all.filter(r => r.date === d && inB(r) && r.status === 'played'); D.push({ d, cash: R.filter(r => r.method === 'cash').reduce((s, r) => s + r.amount, 0), card: R.filter(r => r.method === 'card').reduce((s, r) => s + r.amount, 0), whish: R.filter(r => r.method === 'whish').reduce((s, r) => s + r.amount, 0) }); }
    const max = Math.max(1, ...D.map(x => x.cash + x.card + x.whish)), W = Math.max(560, n * 18), Hh = 220, L = 44, B = 26, bw = Math.max(4, (W - L - 8) / n - 2);
    const y = v => Hh - B - v / max * (Hh - B - 14), ticks = [0, .5, 1].map(k => Math.round(max * k / 10) * 10);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Revenue per day by payment method"><g font-size="11" fill="var(--text-secondary)">`;
    ticks.forEach(t => { s += `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="var(--grid)"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">$${t}</text>`; });
    D.forEach((x, i) => {
      const cx = L + 4 + i * ((W - L - 8) / n); let base = Hh - B;
      [['cash', 'var(--s-cash)'], ['card', 'var(--s-card)'], ['whish', 'var(--s-whish)']].forEach(([k, col]) => { const h = x[k] / max * (Hh - B - 14); if (h > 0) { s += `<rect x="${cx}" y="${base - h}" width="${bw}" height="${Math.max(0, h - (base < Hh - B ? 2 : 0))}" fill="${col}" rx="2"/>`; base -= h; } });
      s += `<rect x="${cx - 1}" y="8" width="${bw + 2}" height="${Hh - B - 8}" fill="transparent" data-tip="<b>${esc(T.dateLabel(x.d))}</b><br>Total ${money(x.cash + x.card + x.whish)}<br>Cash ${money(x.cash)} · Card ${money(x.card)} · Whish ${money(x.whish)}"/>`;
      if (n <= 14 || i % Math.ceil(n / 10) === 0) s += `<text x="${cx + bw / 2}" y="${Hh - 8}" text-anchor="middle">${esc(n <= 14 ? T.dayName(x.d) + ' ' + (+x.d.slice(8)) : (+x.d.slice(5, 7)) + '/' + (+x.d.slice(8)))}</text>`;
    });
    return s + '</g></svg>';
  }
  const SEQ = ['var(--seq-0)', 'var(--seq-1)', 'var(--seq-2)', 'var(--seq-3)', 'var(--seq-4)', 'var(--seq-5)'];
  function heat(cells, fmt, label) {
    // cells[dow][hour] = { v (0..1 or count), n, txt }
    const hrs = []; brs().forEach(b => { const h = PH.settings.hours(b.id); for (let m = h.open; m < h.close; m += 60) hrs.includes(m / 60) || hrs.push(m / 60); }); hrs.sort((a, b) => a - b);
    const max = Math.max(1e-9, ...DORDER.flatMap(d => hrs.map(h => (cells[d][h] || {}).v || 0)));
    return `<div class="heat" role="table" aria-label="${esc(label)}" style="grid-template-columns:38px repeat(${hrs.length},1fr)"><span></span>${hrs.map(h => `<span class="lab" style="justify-content:center">${h % 3 === 0 ? T.hm(h * 60).replace(':00', '').replace(' ', '') : ''}</span>`).join('')}
${DORDER.map(d => `<span class="lab">${DOWS[d]}</span>` + hrs.map(h => { const c = cells[d][h] || { v: 0 }; const k = Math.min(5, Math.floor(c.v / max * 5.999)); return `<span class="c" style="background:${SEQ[c.v ? Math.max(1, k) : 0]}" data-tip="<b>${DOWS[d]} ${esc(T.hm(h * 60))}</b><br>${esc(fmt(c))}"></span>`; }).join('')).join('')}</div>
<div class="legend2"><span>Less</span>${SEQ.map(c => `<i style="background:${c}"></i>`).join('')}<span>More</span></div>`;
  }
  function occCells(all, p) {
    const cells = {}; DORDER.forEach(d => cells[d] = {});
    const n = days(p.a, p.b), cnt = {}; for (let i = 0; i < n; i++) { const d = T.dow(T.addDays(p.a, i)); cnt[d] = (cnt[d] || 0) + 1; }
    const courts = brs().reduce((s, b) => s + PH.settings.courts(b.id), 0);
    all.forEach(r => { if (!inP(r, p) || !inB(r) || r.status !== 'played') return; for (let m = r.min; m < r.min + r.dur; m += 30) { const h = Math.floor(m / 60) % 24; const c = cells[r.dow][h] = cells[r.dow][h] || { v: 0, used: 0 }; c.used += .5; } });
    DORDER.forEach(d => Object.keys(cells[d]).forEach(h => { const c = cells[d][h]; c.v = c.used / ((cnt[d] || 1) * courts); }));
    return cells;
  }
  function hbars(list, fmt) { const max = Math.max(1e-9, ...list.map(x => x.v)); return `<div class="hbar">${list.map(x => `<div class="r" data-tip="<b>${esc(x.k)}</b><br>${esc(fmt(x.v))}${x.extra ? '<br>' + esc(x.extra) : ''}"><b>${esc(x.k)}</b><span class="t"><i style="width:${x.v / max * 100}%"></i></span><span class="v">${esc(fmt(x.v))}</span></div>`).join('')}</div>`; }
  function branchCompare(all, p, metric = 'rev') {
    const list = C.branches.map(b => { const s = stats(all, p, [b]); return { k: b.name, v: metric === 'occ' ? s.occ : s.rev, s }; }).sort((a, b) => b.v - a.v);
    return hbars(list, v => metric === 'occ' ? pct(v) : money(v));
  }

  /* ---------- shell ---------- */
  function start() {
    document.onkeydown = null; const app = $('#app'); app.hidden = false;
    app.innerHTML = `<header class="hd"><img src="../media/logo.svg" alt="Padel House" width="114" height="22"><b style="font-size:14px">Owner</b><span class="sp"></span><span class="demo-tag">DEMO DATA</span><a href="../admin/">Staff board</a></header>
<nav class="tabs" role="tablist">${VIEWS.map(([k, l]) => `<button type="button" role="tab" data-view="${k}" aria-selected="${k === view}">${l}</button>`).join('')}</nav>
<div class="filters"><select data-branch aria-label="Branch"><option value="all">All branches</option>${C.branches.map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select>
<div class="seg" role="radiogroup" aria-label="Date range">${[['today', 'Today'], ['7', '7 days'], ['30', '30 days'], ['90', '90 days'], ['custom', 'Custom']].map(([k, l]) => `<button type="button" role="radio" data-range="${k}" aria-checked="${k === range}">${l}</button>`).join('')}</div>
<span data-custom hidden><input type="date" data-from aria-label="From"> <input type="date" data-to aria-label="To"></span></div>
<main>${VIEWS.map(([k]) => `<section class="view viz" data-v="${k}"></section>`).join('')}</main>
<nav class="bottomtabs" role="tablist">${[['overview', 'Overview'], ['bookings', 'Bookings'], ['missed', 'Missed'], ['improve', 'Improve'], ['more', 'More']].map(([k, l]) => `<button type="button" role="tab" data-btab="${k}" aria-selected="${k === view}">${l}</button>`).join('')}</nav>
<div class="sheet" id="o-more" aria-labelledby="o-more-h"><div class="sheet-top"><h2 id="o-more-h">More</h2><button class="x" type="button" data-close aria-label="Close">×</button></div><div class="list">${VIEWS.slice(4).map(([k, l]) => `<button class="lrow" type="button" data-view="${k}" data-close style="border:0;text-align:left;cursor:pointer"><b>${l}</b><span>›</span></button>`).join('')}</div></div>`;
    app.addEventListener('click', e => {
      const v = e.target.closest('[data-view]'); if (v) return go(v.dataset.view);
      const bt = e.target.closest('[data-btab]'); if (bt) return bt.dataset.btab === 'more' ? U.sheet($('#o-more')).open() : go(bt.dataset.btab);
      const r = e.target.closest('[data-range]'); if (r) { range = r.dataset.range; $$('[data-range]').forEach(x => x.setAttribute('aria-checked', String(x === r))); $('[data-custom]').hidden = range !== 'custom'; if (range === 'custom') { from = from || T.addDays(T.today(), -13); to = to || T.today(); $('[data-from]').value = from; $('[data-to]').value = to; } render(); }
      const ac = e.target.closest('[data-do]'); if (ac) action(ac.dataset.do, ac.dataset);
    });
    $('[data-branch]').onchange = e => { branch = e.target.value; render(); };
    $('[data-from]').onchange = e => { from = e.target.value; render(); }; $('[data-to]').onchange = e => { to = e.target.value; render(); };
    render();
    PH.on(w => { if (['bookings', 'session', 'missed', 'audit', 'shifts', 'ledger', 'settings', 'remote', 'members', 'mail'].includes(w)) { clearTimeout(start.t); start.t = setTimeout(render, 150); } });
  }
  function go(k) { view = k; $$('[data-view]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === k))); $$('[data-btab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.btab === k))); render(); scrollTo(0, 0); }
  function render() {
    $$('.view').forEach(s => s.classList.toggle('on', s.dataset.v === view));
    const all = rows(), p = period();
    ({ overview, bookings, missed, improve, money: moneyV, customers, marketing, settings, reports })[view](all, p, $(`[data-v="${view}"]`));
  }
  const bname = () => branch === 'all' ? 'All branches' : PH.branch(branch).name;
  const plabel = p => p.a === p.b ? T.dateLabel(p.a) : T.dateLabel(p.a) + ' to ' + T.dateLabel(p.b);

  /* ---------- overview ---------- */
  function overview(all, p, el) {
    const s = stats(all, p), q = stats(all, prevPeriod(p)), hasPrev = prevPeriod(p).a >= T.addDays(T.today(), -90);
    const k = (lab, val, cur, prev, inv) => `<div class="kpi"><span>${lab}</span><b>${val}</b>${hasPrev ? delta(cur, prev, inv) : '<small class="flat">no earlier data</small>'}</div>`;
    el.innerHTML = `<h1 class="vt">${esc(bname())} · ${esc(plabel(p))}</h1>
<div class="kpis k8">${k('Revenue', money(s.rev), s.rev, q.rev)}${k('Bookings', s.bookings, s.bookings, q.bookings)}${k('Court-hours played', Math.round(s.hours), s.hours, q.hours)}${k('Occupancy', pct(s.occ), s.occ, q.occ)}${k('Avg booking', money(s.avg), s.avg, q.avg)}${k('New customers', s.newM, s.newM, q.newM)}${k('No-show rate', pct(s.noshow), s.noshow, q.noshow, true)}${k('Cash', money(s.cash), s.cash, q.cash)}</div>
<div class="kpis"><div class="kpi"><span>Card</span><b>${money(s.card)}</b></div><div class="kpi"><span>Whish</span><b>${money(s.whish)}</b></div><div class="kpi"><span>Cash share</span><b>${pct(s.cash / (s.rev || 1))}</b></div><div class="kpi"><span>Prices</span><b style="font-size:15px">${PH.settings.get().pricesConfirmed ? 'Confirmed' : 'Example table'}</b></div></div>
<div class="grid3"><div class="panel"><h2>Revenue per day <small>by payment method</small></h2><div class="legend2"><span><i style="background:var(--s-cash)"></i>Cash</span><span><i style="background:var(--s-card)"></i>Card</span><span><i style="background:var(--s-whish)"></i>Whish</span></div><div class="chartbox">${revChart(all, p)}</div></div>
<div class="panel"><h2>Branch vs branch <small>revenue</small></h2>${branchCompare(all, p, 'rev')}<h2 style="margin-top:6px">Occupancy</h2>${branchCompare(all, p, 'occ')}</div></div>
<div class="grid2"><div class="panel"><h2>When courts are busy <small>share of court-hours booked</small></h2><div class="chartbox">${heat(occCells(all, p), c => c.v ? pct(c.v) + ' of court-hours booked' : 'No bookings', 'Occupancy by weekday and hour')}</div></div>
<div class="panel"><h2>${branch === 'all' ? 'Per branch' : 'Per court'} <small>table</small></h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${branch === 'all' ? 'Branch' : 'Court'}</th><th class="n">Revenue</th><th class="n">Bookings</th><th class="n">Hours</th><th class="n">Occupancy</th><th class="n">No-shows</th></tr></thead><tbody>
${(branch === 'all' ? C.branches.map(b => ({ k: b.name, s: stats(all, p, [b]) })) : Array.from({ length: PH.settings.courts(branch) }, (_, i) => { const R = s.R.filter(r => r.court === i + 1), pl = R.filter(r => r.status === 'played'); const hrs = pl.reduce((a, r) => a + r.dur / 60, 0); const h = PH.settings.hours(branch); return { k: 'Court ' + (i + 1), s: { rev: pl.reduce((a, r) => a + r.amount, 0), bookings: R.filter(r => r.status !== 'cancelled').length, hours: hrs, occ: hrs / ((h.close - h.open) / 60 * days(p.a, p.b)), noshow: R.filter(r => r.status === 'noshow').length / ((pl.length + R.filter(r => r.status === 'noshow').length) || 1) } }; })).map(x => `<tr><td><b>${esc(x.k)}</b></td><td class="n">${money(x.s.rev)}</td><td class="n">${x.s.bookings}</td><td class="n">${Math.round(x.s.hours)}</td><td class="n">${pct(x.s.occ)}</td><td class="n">${pct(x.s.noshow)}</td></tr>`).join('')}</tbody></table></div></div></div>
<p style="font-size:12px;color:var(--muted)">Demo data: 90 days generated for the pitch plus everything done in this browser. Amounts use ${PH.settings.get().pricesConfirmed ? 'the club’s prices' : 'the example price table ($' + PH.prices.get('zalka').perHour + '/court/hour) until real prices are set'}, with the 50% weekday-morning discount applied.</p>`;
  }

  /* ---------- all bookings + CSV ---------- */
  let bf = { q: '', source: '', status: '', method: '', staff: '', court: '' }, bshow = 150;
  function filtB(all, p) { return all.filter(r => inP(r, p) && inB(r) && (!bf.source || r.source === bf.source) && (!bf.status || r.status === bf.status) && (!bf.method || (bf.method === 'unpaid' ? r.status === 'played' && !r.amount : r.method === bf.method)) && (!bf.staff || r.staff === bf.staff) && (!bf.court || r.court === +bf.court) && (!bf.q || (r.name + ' ' + r.phone).toLowerCase().includes(bf.q.toLowerCase()))).sort((a, b) => b.startMs - a.startMs); }
  function bookings(all, p, el) {
    const L = filtB(all, p), staffs = [...new Set(all.map(r => r.staff).filter(Boolean))].sort();
    const sel = (k, opts, lab) => `<label class="field" style="margin:0"><span>${lab}</span><select data-bf="${k}"><option value="">All</option>${opts.map(([v, l]) => `<option value="${v}" ${bf[k] == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    el.innerHTML = `<h1 class="vt">All bookings · ${esc(bname())} · ${esc(plabel(p))}</h1>
<div class="panel"><div class="kpis">${sel('source', [['online', 'Online'], ['walkin', 'Walk-in'], ['assistant', 'Chat']], 'Source')}${sel('status', [['played', 'Played'], ['upcoming', 'Upcoming'], ['noshow', 'No-show'], ['cancelled', 'Cancelled']], 'Status')}${sel('method', [['cash', 'Cash'], ['card', 'Card'], ['whish', 'Whish'], ['unpaid', 'Unpaid']], 'Payment')}${sel('staff', staffs.map(s => [s, s]), 'Staff')}${branch !== 'all' ? sel('court', Array.from({ length: PH.settings.courts(branch) }, (_, i) => [i + 1, 'Court ' + (i + 1)]), 'Court') : ''}
<label class="field" style="margin:0"><span>Search</span><input data-bq value="${esc(bf.q)}" placeholder="Name or phone"></label></div>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>${L.length.toLocaleString()} bookings</b><span style="color:var(--muted);font-size:13px">${money(L.reduce((s, r) => s + r.amount, 0))} collected</span><button class="btn sm dark" type="button" data-do="csv">Export CSV</button></div>
${branch === 'all' ? `<div class="hbar">${C.branches.map(b => ({ k: b.name, v: L.filter(r => r.branch === b.id).length })).sort((a, b) => b.v - a.v).map(x => `<div class="r"><b>${esc(x.k)}</b><span class="t"><i style="width:${x.v / Math.max(1, L.length) * 100 * 2.5}%;max-width:100%"></i></span><span class="v">${x.v}</span></div>`).join('')}</div>` : ''}
<div class="tbl-wrap" style="max-height:60vh"><table class="tbl"><thead><tr><th>When</th><th>Branch</th><th>Court</th><th>Name</th><th>Phone</th><th>Source</th><th>Status</th><th class="n">Paid</th><th>Method</th><th>Staff</th><th class="n">Length</th></tr></thead><tbody>
${L.slice(0, bshow).map(r => `<tr><td>${esc(T.dateLabel(r.date))} ${esc(T.hm(r.min))}</td><td>${esc(PH.branch(r.branch).name)}</td><td>${r.court}</td><td>${esc(r.name)}${r.live ? ' <span class="pill lime" style="font-size:10px">live</span>' : ''}</td><td>${esc(r.phone || '')}</td><td>${r.source === 'walkin' ? 'Walk-in' : r.source === 'assistant' ? 'Chat' : 'Online'}</td><td>${r.status}${r.late ? ' (late)' : ''}</td><td class="n">${r.amount ? money(r.amount) : r.status === 'played' ? '<span class="flag">unpaid</span>' : '—'}</td><td>${r.method || ''}</td><td>${esc(r.staff || '')}</td><td class="n">${r.dur} min</td></tr>`).join('')}</tbody></table></div>
${L.length > bshow ? `<button class="btn soft" type="button" data-do="more">Show 150 more</button>` : ''}</div>`;
    $$('[data-bf]', el).forEach(s => s.onchange = () => { bf[s.dataset.bf] = s.value; bshow = 150; render(); });
    const q = $('[data-bq]', el); q.oninput = () => { bf.q = q.value; clearTimeout(q.t); q.t = setTimeout(() => { render(); const n = $('[data-bq]'); n.focus(); n.setSelectionRange(bf.q.length, bf.q.length); }, 250); };
  }

  /* ---------- missed bookings ---------- */
  const MT = { full: 'Asked for a full slot', turned: 'Turned away', cancel: 'Cancelled', latecancel: 'Late cancellation (<24 h)', noshow: 'No-show', unpaid: 'Ended unpaid', overtime: 'Overtime not charged' };
  function missed(all, p, el) {
    const M = missedAll().filter(m => { const d = T.wall(m.startMs || m.at).date; return d >= p.a && d <= p.b && (branch === 'all' || m.branch === branch); });
    const by = Object.keys(MT).map(k => { const L = M.filter(m => m.type === k); return { k, n: L.length, est: L.reduce((s, m) => s + (m.est || 0), 0) }; });
    const cells = {}; DORDER.forEach(d => cells[d] = {}); M.filter(m => m.type === 'full' || m.type === 'turned').forEach(m => { const w = T.wall(m.startMs); const h = Math.floor(w.min / 60); const c = cells[w.dow][h] = cells[w.dow][h] || { v: 0 }; c.v++; });
    const total = by.reduce((s, x) => s + x.est, 0);
    el.innerHTML = `<h1 class="vt">Missed bookings · ${esc(bname())} · ${esc(plabel(p))}</h1>
<div class="kpis"><div class="kpi"><span>Estimated lost</span><b>${money(total)}</b><small class="flat">at ${PH.settings.get().pricesConfirmed ? 'club' : 'example'} prices</small></div>${by.filter(x => ['full', 'turned', 'noshow', 'latecancel'].includes(x.k)).map(x => `<div class="kpi"><span>${MT[x.k]}</span><b>${x.n}</b><small class="flat">≈ ${money(x.est)}</small></div>`).join('')}</div>
<div class="grid2"><div class="panel"><h2>Where the money goes</h2>${hbars(by.map(x => ({ k: MT[x.k], v: x.est, extra: x.n + ' times' })).sort((a, b) => b.v - a.v), money)}</div>
<div class="panel"><h2>Most-wanted full slots <small>asked for or turned away</small></h2><div class="chartbox">${heat(cells, c => c.v ? c.v + ' requests we couldn’t take' : 'None', 'Requests for full slots by weekday and hour')}</div></div></div>
<div class="grid2"><div class="panel"><h2>Branch vs branch <small>estimated lost</small></h2>${hbars(C.branches.map(b => { const L = missedAll().filter(m => m.branch === b.id && T.wall(m.startMs || m.at).date >= p.a && T.wall(m.startMs || m.at).date <= p.b); return { k: b.name, v: L.reduce((s, m) => s + (m.est || 0), 0), extra: L.length + ' events' }; }).sort((a, b) => b.v - a.v), money)}</div>
<div class="panel"><h2>Latest</h2><div class="list" style="max-height:420px;overflow:auto">${M.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 60).map(m => `<div class="lrow"><span><b>${MT[m.type]}${m.players ? ', ' + m.players + ' players' : ''}</b><small>${esc(PH.branch(m.branch).name)}${m.court ? ' court ' + m.court : ''} · ${esc(T.dateLabel(T.wall(m.startMs || m.at).date))} ${esc(T.clockOf(m.startMs || m.at))}${m.dur ? ', ' + m.dur + ' min' : ''}${m.note ? ' · ' + esc(m.note) : ''}${m.staff ? ' · ' + esc(m.staff) : ''}${m.id && String(m.id).startsWith('ms_') ? ' · live' : ''}</small></span><b>≈ ${money(m.est || 0)}</b></div>`).join('') || '<p>Nothing missed in this range.</p>'}</div></div></div>`;
  }

  /* ---------- what to improve: rules over the data, each with its evidence and an action ---------- */
  function insights(all, p) {
    const out = [], p30 = { a: T.addDays(T.today(), -29), b: T.today() }, P = days(p.a, p.b) >= 14 ? p : p30;
    const cells = occCells(all, P);
    // 1. quiet window
    const win = (ds, h0, h1) => { let v = 0, n = 0; ds.forEach(d => { for (let h = h0; h < h1; h++) { v += (cells[d][h] || { v: 0 }).v; n++; } }); return v / n; };
    const quiet = win([2, 3, 4], 14, 17);
    if (quiet < .3) out.push({ lvl: 'warn', title: `Tue–Thu 2–5 PM averages ${pct(quiet)} full → send a 30% off offer to regulars`, ev: [`${esc(bname())}, ${plabel(P)}`, `Mornings (with the 50% deal) run at ${pct(win([1, 2, 3, 4, 5], 9, 14))}, evenings at ${pct(win([1, 2, 3, 4, 5], 18, 23))}`], act: 'offer-quiet', btn: 'Prefill the offer' });
    // 2. full peak + people asking
    const M = missedAll().filter(m => (m.type === 'full' || m.type === 'turned') && T.wall(m.startMs).date >= p30.a && (branch === 'all' || m.branch === branch));
    const peak = win([5, 6], 20, 23), peakAsk = M.filter(m => { const w = T.wall(m.startMs); return (w.dow === 5 || w.dow === 6) && w.min >= 20 * 60 && w.min < 23 * 60; }).length;
    if (peak > .75 && peakAsk >= 5) out.push({ lvl: 'warn', title: `Fri–Sat 8–11 PM is ${pct(peak)} full and ${peakAsk} requests were turned away this month → consider a peak price or later hours`, ev: [`${M.filter(m => m.type === 'full').length} people asked online or in the chat for a full slot, ${M.filter(m => m.type === 'turned').length} were turned away at the desk (30 days)`, 'Estimated value: ' + money(M.reduce((s, m) => s + (m.est || 0), 0))], act: 'go-settings', btn: 'Open prices and hours' });
    // 3. no-show numbers
    const ns = {}; all.filter(r => r.status === 'noshow' && inB(r) && r.date >= T.addDays(T.today(), -89)).forEach(r => { if (r.phone) ns[r.phone] = (ns[r.phone] || []).concat(r); });
    const rep = Object.entries(ns).filter(([, L]) => L.length >= 2).sort((a, b) => b[1].length - a[1].length);
    if (rep.length) out.push({ lvl: 'bad', title: `${rep.length} ${rep.length === 1 ? 'number' : 'numbers'} caused ${rep.reduce((s, [, L]) => s + L.length, 0)} no-shows → ask them for a deposit, or block online booking`, ev: rep.slice(0, 4).map(([ph, L]) => `${esc(L[0].name)} (${esc(ph)}): ${L.length} no-shows, last ${esc(T.dateLabel(L[L.length - 1].date))}`), act: 'flag-noshow', btn: 'Flag these numbers', data: rep.map(([ph]) => ph).join(',') });
    // 4. overtime not charged this week
    const wk = missedAll().filter(m => m.type === 'overtime' && T.wall(m.startMs).date >= T.addDays(T.today(), -6) && (branch === 'all' || m.branch === branch));
    const om = wk.reduce((s, m) => s + m.dur, 0);
    if (om >= 30) out.push({ lvl: 'warn', title: `${om} overtime minutes weren’t charged this week (≈ ${money(wk.reduce((s, m) => s + m.est, 0))})`, ev: Object.entries(wk.reduce((a, m) => { a[m.staff || 'unknown'] = (a[m.staff || 'unknown'] || 0) + m.dur; return a; }, {})).map(([s, m]) => `${esc(s)}: ${m} min`), act: 'go-money', btn: 'See it by staff' });
    // 5. court used less than its neighbours
    brs().forEach(b => { const n = PH.settings.courts(b.id); if (n < 2) return; const use = Array.from({ length: n }, (_, i) => all.filter(r => r.branch === b.id && r.court === i + 1 && r.status === 'played' && inP(r, P)).reduce((s, r) => s + r.dur, 0)); const best = Math.max(...use), bi = use.indexOf(best); use.forEach((u, i) => { if (best && u < best * .8) out.push({ lvl: 'warn', title: `${b.name} court ${i + 1} is used ${Math.round((1 - u / best) * 100)}% less than court ${bi + 1} → check the court, the lights, or how it shows online`, ev: [`Court ${i + 1}: ${Math.round(u / 60)} h · court ${bi + 1}: ${Math.round(best / 60)} h (${plabel(P)})`, b.id === 'zalka' && i === 3 ? 'The directory lists one Zalka court as a singles court, which may explain it.' : 'Same house, same hours, so the court itself is the difference.'], act: 'go-overview', btn: 'Compare courts' }); }); });
    // 6. members to win back
    const last = {}; all.filter(r => r.status === 'played').forEach(r => { last[r.cust] = Math.max(last[r.cust] || 0, r.startMs); });
    const cnt = {}; all.filter(r => r.status === 'played').forEach(r => { cnt[r.cust] = (cnt[r.cust] || 0) + 1; });
    const risk = Object.keys(last).filter(k => cnt[k] >= 3 && T.now() - last[k] > 30 * DAY && T.now() - last[k] < 75 * DAY);
    if (risk.length >= 5) out.push({ lvl: 'warn', title: `${risk.length} regulars haven’t booked in 30 days → send We miss you`, ev: ['They played 3 or more times before going quiet', `${PH.members.segment('inactive').filter(m => m.optIn).length} of the members with accounts can get the email today`], act: 'offer-missyou', btn: 'Prefill We miss you' });
    // 7. cash short
    const cl = H.closes.concat(PH.shifts.list()).filter(c => c.diff < 0 && T.wall(c.at).date >= T.addDays(T.today(), -89) && (branch === 'all' || c.branch === branch));
    const per = cl.reduce((a, c) => { a[c.staff] = (a[c.staff] || []).concat(c); return a; }, {});
    Object.entries(per).filter(([, L]) => L.length >= 2).forEach(([s, L]) => out.push({ lvl: 'bad', title: `${s}’s drawer came up short ${L.length} times (${money(-L.reduce((a, c) => a + c.diff, 0))} in total)`, ev: L.map(c => `${T.dateLabel(T.wall(c.at).date)}: expected ${money(c.expected)}, counted ${money(c.counted)}`), act: 'go-money', btn: 'Open the cash log' }));
    // 8. discounts
    const disc = H.audit.concat(PH.audit.list()).filter(a => a.discount > 0 && T.wall(a.at).date >= T.addDays(T.today(), -29) && (branch === 'all' || a.branch === branch)).reduce((a, x) => { a[x.staff] = (a[x.staff] || 0) + x.discount; return a; }, {});
    const dl = Object.entries(disc).sort((a, b) => b[1] - a[1]); if (dl.length > 1 && dl[0][1] > 2 * dl[1][1] && dl[0][1] >= 30) out.push({ lvl: 'warn', title: `${dl[0][0]} gave ${money(dl[0][1])} in desk discounts this month, more than double anyone else`, ev: dl.map(([s, v]) => `${s}: ${money(v)}`), act: 'go-money', btn: 'See the discounts' });
    return out;
  }
  function improve(all, p, el) {
    const L = insights(all, p);
    el.innerHTML = `<h1 class="vt">What to improve · ${esc(bname())}</h1><p style="font-size:13px;color:var(--muted)">Worked out from the bookings by fixed rules. Each card shows its evidence. Nothing here is guessed.</p>
<div class="grid2">${L.map(x => `<article class="ins ${x.lvl}"><h3>${esc(x.title)}</h3><ul>${x.ev.map(e => `<li>${e}</li>`).join('')}</ul><button class="btn sm dark" type="button" data-do="${x.act}" data-arg="${esc(x.data || '')}">${x.btn}</button></article>`).join('') || '<p>No clear issues in this range.</p>'}</div>
<div class="panel"><h2>Branch vs branch <small>occupancy, ${esc(plabel(p))}</small></h2>${branchCompare(all, p, 'occ')}</div>`;
  }
  let prefill = null;
  function action(a, d) {
    const all = rows();
    if (a === 'csv') {
      const L = filtB(all, period()), head = ['date', 'time', 'branch', 'court', 'name', 'phone', 'source', 'status', 'paid', 'method', 'staff', 'minutes', 'coupon'];
      const csv = [head.join(',')].concat(L.map(r => [r.date, T.hm24(r.min), PH.branch(r.branch).name, r.court, r.name, r.phone || '', r.source, r.status, r.amount, r.method || '', r.staff || '', r.dur, r.coupon || ''].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(','))).join('\r\n');
      const aEl = document.createElement('a'); aEl.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); aEl.download = `padel-house-bookings-${period().a}-to-${period().b}.csv`; document.body.appendChild(aEl); aEl.click(); setTimeout(() => aEl.remove(), 300); U.toast(L.length + ' bookings exported.'); return;
    }
    if (a === 'more') { bshow += 150; return render(); }
    if (a === 'offer-quiet') { prefill = { subject: 'Afternoons are 30% off this week', body: 'Tuesday to Thursday, 2 to 5 PM, courts are 30% off at every house. Bring your partner, use the code below at booking or at the desk.', segment: 'regulars', code: 'AFTERNOON30', kind: 'percent', value: 30 }; return go('marketing'); }
    if (a === 'offer-missyou') { prefill = { subject: 'The court misses you', body: 'It’s been a while since your last game. Here’s 15% off your next court at any house.', segment: 'inactive', code: 'BACK15', kind: 'percent', value: 15 }; return go('marketing'); }
    if (a === 'flag-noshow') { PH.settings.set({ flagged: (d.arg || '').split(',').filter(Boolean) }); U.toast('Flagged. Staff see a warning on these numbers.'); return; }
    if (a === 'go-settings') return go('settings'); if (a === 'go-money') return go('money'); if (a === 'go-overview') { if (branch === 'all') { branch = 'zalka'; $('[data-branch]').value = 'zalka'; } return go('overview'); }
  }

  /* ---------- money & staff ---------- */
  function moneyV(all, p, el) {
    const R = all.filter(r => inP(r, p) && inB(r) && r.status === 'played');
    const staff = [...new Set(R.map(r => r.staff).filter(Boolean))].sort();
    const MS = missedAll().filter(m => T.wall(m.startMs || m.at).date >= p.a && T.wall(m.startMs || m.at).date <= p.b && (branch === 'all' || m.branch === branch));
    const AU = H.audit.concat(PH.audit.list()).filter(a => T.wall(a.at).date >= p.a && T.wall(a.at).date <= p.b && (branch === 'all' || !a.branch || a.branch === branch));
    const CL = H.closes.concat(PH.shifts.list()).filter(c => T.wall(c.at).date >= p.a && T.wall(c.at).date <= p.b && (branch === 'all' || c.branch === branch || c.branch === 'all'));
    const row = s => { const L = R.filter(r => r.staff === s), m = k => L.filter(r => r.method === k).reduce((a, r) => a + r.amount, 0); return `<tr><td><b>${esc(s)}</b></td><td class="n">${money(m('cash'))}</td><td class="n">${money(m('card'))}</td><td class="n">${money(m('whish'))}</td><td class="n">${money(AU.filter(a => a.staff === s && a.discount).reduce((a, x) => a + x.discount, 0))}</td><td class="n">${AU.filter(a => a.staff === s && a.late).length}</td><td class="n">${MS.filter(x => x.staff === s && x.type === 'unpaid').length}</td><td class="n">${MS.filter(x => x.staff === s && x.type === 'overtime').reduce((a, x) => a + x.dur, 0)} min</td><td class="n">${CL.filter(c => c.staff === s && c.diff).length ? `<span class="flag">${CL.filter(c => c.staff === s && c.diff).length}</span>` : 0}</td></tr>`; };
    el.innerHTML = `<h1 class="vt">Money and staff · ${esc(bname())} · ${esc(plabel(p))}</h1>
<div class="panel"><h2>By staff member</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Staff</th><th class="n">Cash</th><th class="n">Card</th><th class="n">Whish</th><th class="n">Discounts given</th><th class="n">Late timers</th><th class="n">Ended unpaid</th><th class="n">Overtime not charged</th><th class="n">Cash differences</th></tr></thead><tbody>${staff.map(row).join('')}</tbody></table></div></div>
<div class="grid2"><div class="panel"><h2>End-of-shift cash close <small>expected vs counted</small></h2><div class="tbl-wrap" style="max-height:420px"><table class="tbl"><thead><tr><th>When</th><th>Staff</th><th>Branch</th><th class="n">Expected</th><th class="n">Counted</th><th class="n">Diff</th></tr></thead><tbody>${CL.sort((a, b) => b.at - a.at).slice(0, 120).map(c => `<tr><td>${esc(T.dateLabel(T.wall(c.at).date))} ${esc(T.clockOf(c.at))}</td><td>${esc(c.staff)}</td><td>${c.branch === 'all' ? 'All' : esc(PH.branch(c.branch).name)}</td><td class="n">${money(c.expected)}</td><td class="n">${money(c.counted)}</td><td class="n">${c.diff ? `<span class="flag">${c.diff > 0 ? '+' : '−'}${money(Math.abs(c.diff))} ⚠</span>` : '0'}</td></tr>`).join('')}</tbody></table></div></div>
<div class="panel"><h2>Edits, voids, discounts and timers <small>who and when</small></h2><div class="list" style="max-height:420px;overflow:auto">${AU.sort((a, b) => b.at - a.at).slice(0, 120).map(a => `<div class="lrow"><span><b>${esc(a.text)}</b><small>${esc(a.staff)} · ${esc(T.dateLabel(T.wall(a.at).date))} ${esc(T.clockOf(a.at))}${a.branch ? ' · ' + esc(PH.branch(a.branch).name) : ''}</small></span><span class="pill">${esc(a.action)}</span></div>`).join('') || '<p>Nothing logged.</p>'}</div></div></div>
<div class="panel"><h2>Branch vs branch <small>cash collected</small></h2>${hbars(C.branches.map(b => ({ k: b.name, v: all.filter(r => inP(r, p) && r.branch === b.id && r.method === 'cash').reduce((s, r) => s + r.amount, 0) })).sort((a, b) => b.v - a.v), money)}</div>`;
  }

  /* ---------- customers ---------- */
  function customers(all, p, el) {
    const R = all.filter(r => inP(r, p) && inB(r) && r.status === 'played'), fv = firstVisits(all);
    const nw = new Set(R.filter(r => fv[r.cust] === r.id).map(r => r.cust)), ret = new Set(R.filter(r => !nw.has(r.cust)).map(r => r.cust));
    const tot = {}; R.forEach(r => { const t = tot[r.cust] = tot[r.cust] || { name: r.name, phone: r.phone, n: 0, spend: 0, last: 0 }; t.n++; t.spend += r.amount; t.last = Math.max(t.last, r.startMs); });
    const top = Object.values(tot).sort((a, b) => b.spend - a.spend).slice(0, 12);
    const last = {}, cnt = {}; all.filter(r => r.status === 'played' && inB(r)).forEach(r => { last[r.cust] = Math.max(last[r.cust] || 0, r.startMs); cnt[r.cust] = (cnt[r.cust] || 0) + 1; });
    const nm = {}; all.forEach(r => nm[r.cust] = r);
    const risk = Object.keys(last).filter(k => cnt[k] >= 3 && T.now() - last[k] > 30 * DAY).sort((a, b) => cnt[b] - cnt[a]).slice(0, 12);
    const spendAll = {}; all.filter(r => r.status === 'played').forEach(r => spendAll[r.cust] = (spendAll[r.cust] || 0) + r.amount);
    const earned = C.loyalty.rewards.map(rw => ({ rw, n: Object.values(spendAll).filter(v => v >= rw.pts).length }));
    const leads = H.leads.concat(PH.leads.list()).filter(l => T.wall(l.at).date >= p.a && T.wall(l.at).date <= p.b && (branch === 'all' || l.branch === branch));
    el.innerHTML = `<h1 class="vt">Customers · ${esc(bname())} · ${esc(plabel(p))}</h1>
<div class="kpis"><div class="kpi"><span>New customers</span><b>${nw.size}</b></div><div class="kpi"><span>Returning</span><b>${ret.size}</b></div><div class="kpi"><span>Accounts (live)</span><b>${PH.members.list().length}</b><small class="flat">${PH.members.list().filter(m => m.optIn).length} opted in to offers</small></div><div class="kpi"><span>Academy + tournament sign-ups</span><b>${leads.length}</b></div></div>
<div class="grid2"><div class="panel"><h2>Top customers</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th class="n">Games</th><th class="n">Spent</th><th>Last game</th></tr></thead><tbody>${top.map(t => `<tr><td><b>${esc(t.name)}</b></td><td class="n">${t.n}</td><td class="n">${money(t.spend)}</td><td>${esc(T.dateLabel(T.wall(t.last).date))}</td></tr>`).join('')}</tbody></table></div></div>
<div class="panel"><h2>At risk <small>3+ games, nothing in 30 days</small></h2><div class="list">${risk.map(k => `<div class="lrow"><span><b>${esc(nm[k].name)}</b><small>${cnt[k]} games · last ${esc(T.dateLabel(T.wall(last[k]).date))}</small></span><span>${esc(nm[k].phone || '')}</span></div>`).join('') || '<p>No one at risk.</p>'}</div><button class="btn sm dark" type="button" data-do="offer-missyou">Send We miss you</button></div></div>
<div class="grid2"><div class="panel"><h2>Loyalty rewards earned <small>90 days, Gold rate ($1 = 1 point)</small></h2>${hbars(earned.map(x => ({ k: x.rw.pts + ' pts · ' + x.rw.name, v: x.n })), v => v + ' customers')}<p style="font-size:12px;color:var(--muted)">Redeemed in this browser: ${PH.members.list().reduce((s, m) => s + (m.claims || []).length, 0)}. Reward costs depend on the club’s own cost per ball set, bottle and coaching hour.</p></div>
<div class="panel"><h2>Branch vs branch <small>customers who played</small></h2>${hbars(C.branches.map(b => ({ k: b.name, v: new Set(all.filter(r => inP(r, p) && r.branch === b.id && r.status === 'played').map(r => r.cust)).size })).sort((a, b) => b.v - a.v), v => v + ' people')}</div></div>
<div class="panel"><h2>Academy and tournament sign-ups</h2><div class="list" style="max-height:320px;overflow:auto">${leads.sort((a, b) => b.at - a.at).slice(0, 40).map(l => `<div class="lrow"><span><b>${esc(l.type === 'academy' ? (l.player || l.name) + ' · ' + l.program : (l.name) + ' · ' + (l.event || 'Tournament'))}</b><small>${esc(T.dateLabel(T.wall(l.at).date))}${l.branch ? ' · ' + esc(PH.branch(l.branch).name) : ''}</small></span></div>`).join('') || '<p>None in this range.</p>'}</div></div>`;
  }

  /* ---------- marketing ---------- */
  function marketing(all, p, el) {
    const camps = H.campaigns.concat(PH.mail.campaigns().map(c => ({ at: c.at, subject: c.subject, segment: c.segment, coupon: c.coupon, sent: c.sent, opens: null, live: true })));
    const red = c => all.filter(r => r.coupon && c.coupon && r.coupon === c.coupon && r.startMs >= c.at && r.startMs < c.at + 30 * DAY && inB(r));
    const pf = prefill || { subject: '', body: '', segment: 'all', code: '', kind: 'percent', value: 10 };
    el.innerHTML = `<h1 class="vt">Marketing · ${esc(bname())}</h1>
<div class="panel"><h2>Offers sent</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Sent</th><th>Subject</th><th>To</th><th class="n">Sent</th><th class="n">Opens (demo)</th><th>Coupon</th><th class="n">Redeemed</th><th class="n">Revenue from coupon</th></tr></thead><tbody>
${camps.sort((a, b) => b.at - a.at).map(c => { const R = red(c); return `<tr><td>${esc(T.dateLabel(T.wall(c.at).date))}</td><td><b>${esc(c.subject)}</b>${c.live ? ' <span class="pill lime" style="font-size:10px">live</span>' : ''}</td><td>${esc(c.segment)}</td><td class="n">${c.sent}</td><td class="n">${c.opens != null ? pct(c.opens) : 'n/a'}</td><td>${esc(c.coupon || '—')}</td><td class="n">${R.length}</td><td class="n">${money(R.reduce((s, r) => s + r.amount, 0))}</td></tr>`; }).join('')}</tbody></table></div>
<p style="font-size:12px;color:var(--muted)">Opens are demo numbers. The live version tracks them through Resend.</p></div>
<div class="grid2"><form class="panel" data-off novalidate><h2>Send an offer ${prefill ? '<small>prefilled from an insight</small>' : ''}</h2>
<div class="row2"><label class="field"><span>Coupon code</span><input name="code" value="${esc(pf.code)}" style="text-transform:uppercase"></label><label class="field"><span>% off</span><input name="value" type="number" value="${pf.value}"></label></div>
<label class="field"><span>Subject</span><input name="subject" value="${esc(pf.subject)}"></label><label class="field"><span>Message</span><textarea name="body">${esc(pf.body)}</textarea></label>
<label class="field"><span>Send to</span><select name="segment">${[['all', 'All opted-in members'], ['new', 'New members'], ['regulars', 'Regulars (5+ bookings)'], ['inactive', 'Inactive 30 days'], ['academy', 'Academy parents']].map(([k, l]) => `<option value="${k}" ${k === pf.segment ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
<p data-count style="font-size:13px"></p><button class="btn dark" type="submit">Send</button><p style="font-size:12px;color:var(--muted)">Goes to members with accounts who said yes to offers. Opted-out members never get it.</p></form>
<div class="panel"><h2>Preview</h2><iframe class="preview" title="Offer preview" data-oprev sandbox></iframe></div></div>
<div class="panel"><h2>Branch vs branch <small>coupon bookings, ${esc(plabel(p))}</small></h2>${hbars(C.branches.map(b => ({ k: b.name, v: all.filter(r => inP(r, p) && r.branch === b.id && r.coupon).length })).sort((a, b) => b.v - a.v), v => v + ' bookings')}</div>`;
    const f = $('[data-off]', el);
    const upd = () => { const n = PH.members.segment(f.segment.value).filter(m => m.optIn).length; $('[data-count]', el).innerHTML = `<b>${n}</b> ${n === 1 ? 'member' : 'members'} will get it.`; $('[data-oprev]', el).srcdoc = PH_MAIL.render('offer', { member: { name: 'Maya' }, subject: f.subject.value, body: f.body.value, coupon: f.code.value ? { code: f.code.value.toUpperCase(), title: f.value.value + '% off a court', expires: T.addDays(T.today(), 14) } : null }).html; };
    f.oninput = upd; upd();
    f.onsubmit = e => { e.preventDefault(); if (!f.subject.value.trim()) return U.toast('Add a subject.'); const cp = f.code.value ? PH.coupons.create({ code: f.code.value, kind: 'percent', value: +f.value.value || 10, days: 14, multi: true, title: (+f.value.value || 10) + '% off a court' }) : null; const r = PH.mail.campaign({ subject: f.subject.value, body: f.body.value, segment: f.segment.value, coupon: cp }); prefill = null; U.toast(`Sent to ${r.sent} members${r.skipped ? `, ${r.skipped} opted out skipped` : ''}.`); render(); };
  }

  /* ---------- settings (owner only) ---------- */
  function settings(all, p, el) {
    const s = PH.settings.get(), th = s.thresholds || { amber: 10, noshow: 15, upnext: 30 };
    el.innerHTML = `<h1 class="vt">Settings</h1>
<div class="panel"><h2>Prices, courts and hours per house <span class="demo-tag">${s.pricesConfirmed ? 'CONFIRMED' : 'EXAMPLE NUMBERS'}</span></h2><p style="font-size:13px;color:var(--muted)">Prices aren’t public, so these start as examples. The 50% Mon–Fri 9 AM–2 PM discount is applied automatically.</p>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>House</th><th>$ per court hour</th><th>Courts</th><th>Opens</th><th>Closes</th></tr></thead><tbody>${C.branches.map(b => { const h = PH.settings.hours(b.id); return `<tr><td><b>${esc(b.name)}</b><br><small style="color:var(--muted)">${esc(b.courtsSource)}</small></td><td><input type="number" value="${PH.prices.get(b.id).perHour}" data-ph="${b.id}" style="width:80px" aria-label="${esc(b.name)} price"></td><td><input type="number" min="1" max="8" value="${PH.settings.courts(b.id)}" data-pc="${b.id}" style="width:60px" aria-label="${esc(b.name)} courts"></td><td>${esc(T.hm(h.open))}</td><td>${esc(T.hm(h.close))}</td></tr>`; }).join('')}</tbody></table></div>
<label class="check"><input type="checkbox" data-pconf ${s.pricesConfirmed ? 'checked' : ''}> <span>These are our real prices</span></label></div>
<div class="grid2"><div class="panel"><h2>Staff names <small>shown at the front-desk PIN screen</small></h2><label class="field"><span>One per line</span><textarea data-staffnames>${esc((s.staff || []).join('\n'))}</textarea></label><button class="btn sm dark" type="button" data-savestaff>Save</button></div>
<div class="panel"><h2>Alert thresholds</h2><div class="row2"><label class="field"><span>Amber at (min left)</span><input type="number" data-th="amber" value="${th.amber}"></label><label class="field"><span>No-show after (min late)</span><input type="number" data-th="noshow" value="${th.noshow}"></label></div><label class="field"><span>Up next within (min)</span><input type="number" data-th="upnext" value="${th.upnext}"></label></div></div>
<div class="grid2"><div class="panel"><h2>Loyalty rule <small>their real programme</small></h2>${C.loyalty.tiers.map(t => `<div class="lrow"><b>${t.name}</b><span>$1 = ${t.rate} ${t.rate === 1 ? 'point' : 'points'}</span></div>`).join('')}${C.loyalty.rewards.map(r => `<div class="lrow"><b>${r.pts} points</b><span>${esc(r.name)}</span></div>`).join('')}</div>
<div class="panel"><h2>Automatic emails</h2>${Object.entries({ welcome: 'Welcome', confirm: 'Booking confirmation', reminder: 'Reminder', reward: 'Reward unlocked', missyou: 'We miss you', birthday: 'Birthday' }).map(([k, l]) => `<label class="lrow" style="cursor:pointer"><b>${l}</b><input type="checkbox" data-auto="${k}" ${s.auto[k] ? 'checked' : ''}></label>`).join('')}</div></div>
<div class="panel"><h2>Demo</h2><p style="font-size:13px;color:var(--muted)">Reset puts back the demo members and today’s board. The 90-day history is generated from the date.</p><div><button class="btn" type="button" data-reset style="background:#D63A2C;color:#fff">Reset demo</button></div></div>`;
    $$('[data-ph]', el).forEach(i => i.onchange = () => { PH.prices.set(i.dataset.ph, { perHour: +i.value || 0 }); U.toast('Saved.'); });
    $$('[data-pc]', el).forEach(i => i.onchange = () => { PH.settings.set({ courts: { [i.dataset.pc]: Math.max(1, Math.min(8, +i.value || 1)) } }); U.toast('Saved.'); });
    $('[data-pconf]', el).onchange = e => PH.settings.set({ pricesConfirmed: e.target.checked });
    $('[data-savestaff]', el).onclick = () => { PH.settings.set({ staff: $('[data-staffnames]', el).value.split('\n').map(x => x.trim()).filter(Boolean) }); U.toast('Staff list saved.'); };
    $$('[data-th]', el).forEach(i => i.onchange = () => { PH.settings.set({ thresholds: Object.assign({}, th, { [i.dataset.th]: +i.value || th[i.dataset.th] }) }); U.toast('Saved. The staff board uses it now.'); });
    $$('[data-auto]', el).forEach(x => x.onchange = () => PH.settings.set({ auto: { [x.dataset.auto]: x.checked } }));
    $('[data-reset]', el).onclick = async () => { if (confirm('Reset the demo?')) { await PH.demo.reset(); U.toast('Reset.'); render(); } };
  }

  /* ---------- reports: daily digest email + printable weekly report ---------- */
  function digestData(all) {
    const y = T.addDays(T.today(), -1), s = stats(all, { a: y, b: y }), M = missedAll().filter(m => T.wall(m.startMs || m.at).date === y && (branch === 'all' || m.branch === branch));
    return { date: y, rev: s.rev, cash: s.cash, card: s.card, whish: s.whish, bookings: s.bookings, hours: Math.round(s.hours), occ: s.occ, missedN: M.length, missedEst: M.reduce((a, m) => a + (m.est || 0), 0), insights: insights(all, { a: T.addDays(T.today(), -29), b: T.today() }).slice(0, 3).map(x => x.title.replace(/<[^>]+>/g, '')), branch: bname(), perBranch: C.branches.map(b => ({ name: b.name, rev: stats(all, { a: y, b: y }, [b]).rev })) };
  }
  function reports(all, p, el) {
    const d = digestData(all), wk = { a: T.addDays(T.today(), -7), b: T.addDays(T.today(), -1) }, s = stats(all, wk), q = stats(all, prevPeriod(wk));
    el.innerHTML = `<h1 class="vt">Reports</h1>
<div class="grid2"><div class="panel"><h2>Daily digest <small>emailed to the owner every morning</small></h2><p class="demo-note"><span><b>Demo inbox:</b> in the live version this goes to the owner’s email at 7 AM.</span></p><iframe class="preview" title="Daily digest" data-dprev sandbox></iframe></div>
<div class="panel" id="weekly"><h2>Weekly report <button class="btn sm dark" type="button" onclick="print()">Print</button></h2><p style="font-size:13px;color:var(--muted)">${esc(bname())} · ${esc(plabel(wk))}</p>
<div class="kpis"><div class="kpi"><span>Revenue</span><b>${money(s.rev)}</b>${delta(s.rev, q.rev)}</div><div class="kpi"><span>Bookings</span><b>${s.bookings}</b>${delta(s.bookings, q.bookings)}</div><div class="kpi"><span>Occupancy</span><b>${pct(s.occ)}</b>${delta(s.occ, q.occ)}</div><div class="kpi"><span>No-shows</span><b>${pct(s.noshow)}</b>${delta(s.noshow, q.noshow, true)}</div></div>
<h2>Branches</h2>${branchCompare(all, wk, 'rev')}<h2>Top things to fix</h2><ol style="font-size:14px;display:grid;gap:6px;padding-left:20px">${insights(all, wk).slice(0, 4).map(x => `<li>${esc(x.title)}</li>`).join('')}</ol></div></div>`;
    $('[data-dprev]', el).srcdoc = PH_MAIL.render('digest', d).html;
  }

  PH.ready.then(() => { let ok = false; try { ok = sessionStorage.getItem('ph:owner') === '1'; } catch (e) {} ok ? start() : pin(); });
})();
