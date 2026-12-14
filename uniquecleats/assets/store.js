/* Unique Cleats shop data: one storage module shared by the storefront (/) and the admin (/admin).
   Everything lives in localStorage under one key (try/catch, in-memory fallback if storage is blocked or full).
   Other tabs hear changes through the storage event. This is the demo backend: in the live version the same calls
   go to a real database and payments. */
(function () {
  'use strict';
  var KEY = 'uc-shop-v1', BAGKEY = 'uc-bag-v1';
  var mem = {}, listeners = [];

  function rawGet(k) { try { var v = localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : null) : v; } catch (e) { return k in mem ? mem[k] : null; } }
  function rawSet(k, v) { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function rawDel(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} }

  /* a drawn placeholder for the demo listings (no stock photos): a plain cleat outline on grey, labelled DEMO */
  function demoArt(fill, accent) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><rect width="900" height="900" fill="#F2F2F2"/>' +
      '<g transform="translate(110 300)"><path d="M18 250c-14-40 4-92 50-118 70-40 150-52 214-96 30-20 62-30 96-26l72 8c26 4 40 22 56 40l60 64c40 44 92 62 150 70 50 8 86 40 88 80 2 18-10 30-28 32L60 320c-26 2-38-30-42-70z" fill="' + fill + '"/>' +
      '<path d="M120 220c120-6 300-14 470 30" stroke="' + accent + '" stroke-width="22" fill="none" stroke-linecap="round"/>' +
      '<g fill="#1a1a1a"><rect x="80" y="318" width="38" height="44" rx="8"/><rect x="200" y="320" width="38" height="44" rx="8"/><rect x="330" y="322" width="38" height="44" rx="8"/><rect x="520" y="324" width="38" height="44" rx="8"/><rect x="660" y="322" width="38" height="44" rx="8"/></g></g>' +
      '<text x="450" y="160" text-anchor="middle" font-family="Michroma, Arial, sans-serif" font-size="44" letter-spacing="14" fill="#9A9A9A">DEMO</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }

  /* real pairs: from their own posts, captions quoted. Prices and sizes aren't public, so no price and one "size not set" row of qty 1. */
  function seed() {
    var now = Date.now();
    return {
      v: 1,
      settings: {
        shopName: 'Unique Cleats',
        zelleRecipient: '', zelleName: '',
        inquiryEmail: '',
        countries: ['US', 'EU', 'UK', 'CA'],
        shipFee: { US: '', EU: '', UK: '', CA: '' },
        finalText: 'All sales are final.',
        intlNote: "Int'l customers: only WISE or PayPal F&F."
      },
      products: [
        { id: 'sf11', real: true, name: 'Mercurial Superfly 11 SG-Pro', brand: 'Nike', silo: 'Mercurial', colorway: 'Pink / White', condition: 'ask', condNotes: '',
          price: null, sizes: [{ us: '', eu: '', qty: 1 }], photos: ['media/pairs/sf11-a.webp'],
          desc: 'Player edition. "We have multiple sizes available and ready to ship." DM us for your size.', post: 'https://www.instagram.com/p/Df3cJ4CSY5h/', featured: true, hidden: false, added: now - 3000 },
        { id: 'sf5', real: true, name: 'Mercurial Superfly V Special Edition', brand: 'Nike', silo: 'Mercurial', colorway: 'Red / Gold', condition: 'ask', condNotes: 'Comes with its unique box.',
          price: null, sizes: [{ us: '', eu: '', qty: 1 }], photos: ['media/pairs/sf5-a.webp'],
          desc: '"No. 1 pair out of 75 in existence. Superfly V special edition cleats with a unique box!"', post: 'https://www.instagram.com/p/Df5YHUslghC/', featured: true, hidden: false, added: now - 2000 },
        { id: 'sf3', real: true, name: 'Mercurial Superfly III CR', brand: 'Nike', silo: 'Mercurial', colorway: 'Grey / Pink', condition: 'ask', condNotes: 'No flaws, original box and bag.',
          price: null, sizes: [{ us: '', eu: '', qty: 1 }], photos: ['media/pairs/sf3-a.webp', 'media/pairs/sf3-b.webp'],
          desc: '"Holy grail for sure. Absolutely no flaws, they come in original box and with bag."', post: 'https://www.instagram.com/p/DgGVjBuFiLo/', featured: true, hidden: false, added: now - 1000 },
        { id: 'demo1', demo: true, name: 'Demo listing, FG cleat', brand: 'Demo brand', silo: 'Speed', colorway: 'White / Red', condition: 'new', condNotes: 'Sample item for the demo.',
          price: 180, sizes: [{ us: '9', eu: '42.5', qty: 2 }, { us: '10.5', eu: '44.5', qty: 1 }, { us: '11', eu: '45', qty: 0 }], photos: [demoArt('#FFFFFF', '#CE1E28')],
          desc: 'A demo item with a demo price, so the bag, Zelle checkout and admin can be shown end to end.', featured: false, hidden: false, added: now - 500 },
        { id: 'demo2', demo: true, name: 'Demo listing, SG-Pro cleat', brand: 'Demo brand', silo: 'Control', colorway: 'Black / Red', condition: 'used', condNotes: 'Worn twice (demo).',
          price: 95, sizes: [{ us: '8.5', eu: '42', qty: 1 }, { us: '9.5', eu: '43', qty: 1 }], photos: [demoArt('#1A1A1A', '#CE1E28')],
          desc: 'A demo item with a demo price.', featured: false, hidden: false, added: now - 400 },
        { id: 'demo3', demo: true, name: 'Demo listing, AG cleat', brand: 'Demo brand', silo: 'Touch', colorway: 'Red / Black', condition: 'new', condNotes: '',
          price: 140, sizes: [{ us: '9', eu: '42.5', qty: 1 }, { us: '10.5', eu: '44.5', qty: 3 }], photos: [demoArt('#CE1E28', '#1A1A1A')],
          desc: 'A demo item with a demo price.', featured: false, hidden: false, added: now - 300 }
      ],
      orders: [],
      inquiries: []
    };
  }

  var state = null;
  function load() {
    var raw = rawGet(KEY), s = null;
    if (raw) { try { s = JSON.parse(raw); } catch (e) { s = null; } }
    if (!s || s.v !== 1) { s = seed(); rawSet(KEY, JSON.stringify(s)); }
    state = s; return s;
  }
  function save() {
    var ok = rawSet(KEY, JSON.stringify(state));
    emit('local');
    return ok;
  }
  function emit(src) { listeners.forEach(function (fn) { try { fn(state, src); } catch (e) {} }); }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) { load(); emit('remote'); } });

  function uid(p) { return p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function code() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = 'UC-'; for (var i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function qtyOf(p) { return (p.sizes || []).reduce(function (n, z) { return n + (+z.qty || 0); }, 0); }
  function money(n) { return n == null || n === '' || isNaN(+n) ? '' : '$' + (+n).toFixed(2).replace(/\.00$/, ''); }
  function sizeKey(z) { return (z.us || '') + '|' + (z.eu || ''); }

  var Store = {
    get: function () { return state || load(); },
    save: save,
    on: function (fn) { listeners.push(fn); },
    reset: function () { state = seed(); save(); rawDel(BAGKEY); return state; },
    uid: uid, code: code, qtyOf: qtyOf, money: money, sizeKey: sizeKey,
    product: function (id) { return Store.get().products.filter(function (p) { return p.id === id; })[0]; },
    visible: function () { return Store.get().products.filter(function (p) { return !p.hidden; }); },
    shipFee: function (country) { var f = Store.get().settings.shipFee || {}; var v = f[country]; return v === '' || v == null || isNaN(+v) ? null : +v; },

    /* bag: per visitor, kept apart from the shop data */
    bag: function () { try { return JSON.parse(rawGet(BAGKEY) || '[]'); } catch (e) { return []; } },
    setBag: function (b) { rawSet(BAGKEY, JSON.stringify(b)); emit('bag'); },
    bagLines: function () {
      return Store.bag().map(function (l) {
        var p = Store.product(l.id); if (!p || p.price == null || p.hidden) return null;
        var z = (p.sizes || []).filter(function (s) { return sizeKey(s) === l.size; })[0]; if (!z) return null;
        return { id: l.id, size: l.size, qty: Math.max(1, Math.min(+l.qty || 1, +z.qty || 0)), p: p, z: z, line: p.price * Math.max(1, Math.min(+l.qty || 1, +z.qty || 0)), out: !(+z.qty > 0) };
      }).filter(Boolean);
    },

    /* orders: created when the buyer says the Zelle payment is sent. Stock moves only when he marks it paid. */
    placeOrder: function (o) {
      var s = Store.get();
      var order = { id: uid('o'), code: o.code || code(), created: Date.now(), status: 'awaiting', stockApplied: false,
        customer: o.customer, items: o.items, subtotal: o.subtotal, shipping: o.shipping, total: o.total, tracking: '', history: [{ s: 'awaiting', t: Date.now() }] };
      s.orders.unshift(order); save(); return order;
    },
    setOrderStatus: function (id, status, extra) {
      var s = Store.get(), o = s.orders.filter(function (x) { return x.id === id; })[0]; if (!o) return null;
      var paidLike = { paid: 1, shipped: 1, delivered: 1 };
      if (paidLike[status] && !o.stockApplied) { Store.applyStock(o, -1); o.stockApplied = true; }
      if (status === 'cancelled' && o.stockApplied) { Store.applyStock(o, +1); o.stockApplied = false; }
      if (status === 'awaiting' && o.stockApplied) { Store.applyStock(o, +1); o.stockApplied = false; }
      o.status = status; if (extra && 'tracking' in extra) o.tracking = extra.tracking;
      o.history.push({ s: status, t: Date.now() }); save(); return o;
    },
    applyStock: function (o, dir) {
      o.items.forEach(function (it) {
        var p = Store.product(it.id); if (!p) return;
        var z = p.sizes.filter(function (s) { return sizeKey(s) === it.size; })[0]; if (!z) return;
        z.qty = Math.max(0, (+z.qty || 0) + dir * it.qty);
      });
    },

    addInquiry: function (q) { var s = Store.get(); q.id = uid('q'); q.created = Date.now(); q.status = 'new'; s.inquiries.unshift(q); var ok = save(); return { q: q, ok: ok }; },

    /* photos from the device: resized on a canvas to a JPEG data URL, so they fit in local storage */
    resize: function (file, max, quality) {
      max = max || 900; quality = quality || .8;
      return new Promise(function (res, rej) {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
          var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', quality));
        };
        img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Could not read that image')); };
        img.src = url;
      });
    },
    COUNTRIES: { US: 'United States', EU: 'European Union', UK: 'United Kingdom', CA: 'Canada' },
    STATUS: { awaiting: 'Awaiting Zelle confirmation', paid: 'Paid (confirmed)', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' },
    COND: { 'new': 'New', used: 'Used', ask: 'Ask us' }
  };
  load();
  window.UCStore = Store;
})();
