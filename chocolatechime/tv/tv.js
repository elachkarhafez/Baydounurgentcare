/* Chocolate Chime TV boards: one fixed stage scaled to the screen, a CSS logo intro, boards that stagger in, a featured
   photo or clip that cross-fades every 9 s, and the loop. Built to run all day on a cheap TV browser:
   - every board render replaces the stage's children (no DOM or listener build-up), one timer chain, one live <video> at a time
     (the old one is emptied with removeAttribute('src') + load() so the decoder is released);
   - transform/opacity animations only, no canvas;
   - a full reload every 6 hours, at the start of a loop, as a safety net. */
(function () {
  'use strict';
  const B = window.TV_BOARDS, ORDER = window.TV_ORDER, Q = new URLSearchParams(location.search);
  const stage = document.getElementById('stage');
  const portrait = Q.get('o') === 'portrait' || (Q.get('o') !== 'landscape' && innerHeight > innerWidth * 1.2);
  if (portrait) stage.classList.add('portrait');
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  const FEATURE_MS = 9000, BOARD_MS = 3 * FEATURE_MS, INTRO_MS = 2900, RELOAD_MS = 6 * 3600 * 1000, T0 = Date.now();
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${-W * s / 2}px, ${-H * s / 2}px) scale(${s})`;
  }
  fit(); addEventListener('resize', fit);

  // one tap: full screen (TV remotes send Enter, which counts as a click on the body)
  const fs = () => { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen().catch(() => {}); };
  addEventListener('click', fs); addEventListener('keydown', e => { if (e.key === 'Enter') fs(); });

  let timer = 0, video = null;
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  function dropVideo() { if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; } }

  const DRIPS = (() => {
    // fully drawn chocolate drips for the top edge, in the dip colour from the logo
    let d = 'M0 0H1920V34', x = 1920, k = 0;
    const L = [];
    while (x > 0) { const w = 70 + (k * 53) % 90, h = 30 + (k * 37) % 70; L.push([x - w / 2, h, w]); x -= w + 30 + (k * 29) % 60; k++; }
    L.forEach(([cx, h, w]) => { d += `L${cx + w / 2} 34C${cx + w / 2 - 6} 34 ${cx + 12} ${34 + h * .4} ${cx + 12} ${34 + h - 12}A12 12 0 0 1 ${cx - 12} ${34 + h - 12}C${cx - 12} ${34 + h * .4} ${cx - w / 2 + 6} 34 ${cx - w / 2} 34`; });
    d += 'L0 34Z';
    const drops = L.filter((_, i) => i % 3 === 1).map(([cx, h], i) => `<ellipse class="d" style="animation-delay:${-i * 1.7}s" cx="${cx}" cy="${34 + h + 14}" rx="9" ry="12" fill="#6B3613"/>`).join('');
    return `<div class="drip"><svg viewBox="0 0 1920 120" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="#6B3613"/><path d="M0 0H1920V10H0Z" fill="#351A05"/>${drops}</svg></div>`;
  })();
  const BERRIES = '<div class="berries" aria-hidden="true">' + [[6, 46, 0], [22, 58, -18], [41, 52, -33], [63, 64, -9], [80, 50, -41], [93, 60, -26]]
    .map(([l, dur, del], i) => `<i style="left:${l}%;--h:${H + 320}px;animation-duration:${dur}s;animation-delay:${del}s;width:${90 + (i % 3) * 22}px">${window.TV_BERRY}</i>`).join('') + '</div>';

  function boardHTML(key) {
    const b = B[key], dense = b.items.length > 4;
    const items = b.items.map((it, i) => `<div class="item in-a" style="--d:${(.25 + i * .09).toFixed(2)}s"><div><b>${esc(it.name)}${it.tag ? `<span class="tag">${esc(it.tag)}</span>` : ''}</b>${it.note ? `<small>${esc(it.note)}</small>` : ''}</div>${typeof it.price === 'number' ? `<span class="price">${it.price.toFixed(2)}</span>` : ''}</div>`).join('');
    const promo = b.promo ? `<div class="promo in-a" style="--d:${(.3 + b.items.length * .09).toFixed(2)}s"><b>${esc(b.promo.title)}</b><span>${esc(b.promo.text)}</span></div>` : '';
    return `${BERRIES}${DRIPS}
      <div class="board${dense ? ' dense' : ''}">
        <div class="menu">
          <div class="head in-a"><div class="brandlogo"><img src="../media/logo.svg" alt="Chocolate Chime"></div>
            <div class="title"><h1>${esc(b.title)}</h1><p>${esc(b.sub)}</p></div></div>
          <div class="items">${items}</div>${promo}
        </div>
        <div class="feat in-a" style="--d:.35s"><div class="frame"><div class="slot"></div><div class="slot"></div></div>
          <p class="cap"></p><div class="pips">${b.feature.map(() => '<i></i>').join('')}</div></div>
      </div>
      <div class="foot"><span>${esc(window.TV_PLACE)}</span><span class="sep"></span><span>${esc(window.TV_HOURS)}</span>
        <span class="mark"><i></i>Menu by ElaSystems</span></div>`;
  }

  function feature(b, i, slots, cap, pips, first) {
    const f = b.feature[i % b.feature.length], next = slots[i % 2], prev = slots[(i + 1) % 2];
    if (f.video) {
      dropVideo();
      next.innerHTML = `<video muted loop playsinline preload="auto" poster="${esc(f.poster)}"></video>`;
      video = next.firstChild; video.src = f.video; video.play().catch(() => {});
    } else next.innerHTML = `<img src="${esc(f.img)}" alt=""${f.fit === 'contain' ? ' class="contain"' : ''}>`;
    const show = () => {
      next.classList.add('on'); prev.classList.remove('on');
      // empty the slot that faded out, once the fade is done (keeps one decoder and a small DOM)
      setTimeout(() => { if (!prev.classList.contains('on')) { const v = prev.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } prev.innerHTML = ''; } }, 1300);
      cap.classList.add('fade');
      setTimeout(() => { cap.textContent = f.cap; cap.classList.remove('fade'); }, first ? 0 : 450);
      [...pips.children].forEach((p, k) => p.classList.toggle('on', k === i % b.feature.length));
    };
    first ? show() : requestAnimationFrame(show);
  }

  function showBoard(key, onEnd) {
    dropVideo();
    stage.innerHTML = boardHTML(key);
    const b = B[key], slots = stage.querySelectorAll('.slot'), cap = stage.querySelector('.cap'), pips = stage.querySelector('.pips');
    let i = 0;
    feature(b, i, slots, cap, pips, true);
    const tick = () => {
      i++;
      if (onEnd && i >= b.feature.length) return onEnd();
      feature(b, i, slots, cap, pips, false);
      later(tick, FEATURE_MS);
    };
    later(tick, FEATURE_MS);
  }

  function intro(then) {
    dropVideo();
    stage.innerHTML = `${DRIPS}<div class="intro">${window.TV_LOGO}<span class="ring" style="animation-delay:1.25s"></span><span class="ring" style="animation-delay:1.4s"></span></div>`;
    later(() => {
      const el = stage.querySelector('.intro'); if (el) el.classList.add('out');
      later(then, 600);
    }, INTRO_MS);
  }

  const single = document.body.dataset.board;
  if (single && B[single]) {
    intro(() => showBoard(single, null));
  } else if (document.body.hasAttribute('data-loop')) {
    let n = 0;
    const cycle = () => {
      if (Date.now() - T0 > RELOAD_MS) { location.reload(); return; }
      intro(() => { n = 0; next(); });
    };
    const next = () => { if (n >= ORDER.length) return cycle(); showBoard(ORDER[n++], next); };
    cycle();
  }
  // a single board also reloads every 6 hours
  if (single) setTimeout(() => location.reload(), RELOAD_MS);
  window.__tv = { showBoard, intro, BOARD_MS };
})();
