# kit/prime: the shared site engine

Machinery every build used to hand-write again: the logo trace, the once-per-visit intro, the live sign, the bag and
its hand-offs, menu tabs and item sheets, open-now, the phone bar, toasts, reveals, rails, bot blocking, OG wiring and
the build. It gives **no look**: no fonts, no palette, no layout beyond what a sheet or a row needs. Every colour it uses
is a `--pr-*` variable the site sets from the brand.

```
trace.py      logo image -> parts.json (+ preview.png with every part outlined and labelled)
sign.js       Sign.mount / Sign.intro (beats as data) / Sign.live
order.js      Order.create (bag, checkout, message, hand-offs) / Order.ui (optional plain default) / Order.fly
menu.js       Menu.create: tabs + rows + item sheet with options and quantity
hours.js      Hours.openNow / Hours.week / Hours.live, in the business's timezone
ui.js         UI.bar, UI.toast, UI.reveal, UI.rail, UI.sheet (focus trap, Esc), UI.esc
prime.css     layering + layout + states only
sitebuild.py  the build each site's render/build.py calls
new-site.mjs  the scaffolder        starter/  what it copies        demo/  a fake brand that proves it all
```
Setup (already in this container): `apt-get install -y potrace` and `pip install pillow numpy scipy` for `/usr/bin/python3`.
The JS needs nothing: plain modules inlined by the build into the one `index.html`, WAAPI only (no GSAP needed).

## Quick start (about 10 minutes)

```bash
K=.claude/skills/ela-studio/kit/prime
node $K/new-site.mjs tacoloco --name "Taco Loco" --project tacoloco          # 1. scaffold
#    save their real logo to tacoloco/render/srcimg/ (largest clean copy: site PNG/SVG, Square/Toast asset, IG avatar)
/usr/bin/python3 -I $K/trace.py tacoloco/render/srcimg/logo.png tacoloco/render   # 2. trace, then LOOK at preview.png
#    write tacoloco/render/trace-spec.json (rename/groups/fills/merge/split), run trace.py again with --spec
#    3. CONFIG (top of render/tpl.html): real facts only.  4. the concept in tpl.html + site.css.  5. beats in site.js
/usr/bin/python3 -I tacoloco/render/build.py                                   # 6. build -> index.html, favicon, media/logo.svg, media/icon.png
python3 -m http.server 8765 &                                                   # 7. quick QA: 390x844 + 360x740 first
#    fresh visit (no sessionStorage, no hooks), second visit, reduced motion, tap-skip; demo/render/qa.mjs is the pattern
node .claude/skills/ela-studio/kit/og/card.mjs tacoloco https://tacoloco.vercel.app   # 8. link preview (design render/og.html first)
#    9. commit, push, deploy (rootDirectory "tacoloco"), curl the og:image for 200, GPTBot gets 403
```
Rebuilds keep the og/twitter tags `card.mjs` wrote, so run `card.mjs` again only when the card changes.

## trace.py

`trace.py <image> <outdir> [--spec spec.json] [--mode both|components|colors] [--k N] [--scale N] [--min-area PX] [--crop x0,y0,x1,y1] [--bg auto|#hex]`

- Upscales small sources 2-8x (Lanczos, premultiplied alpha). Ink from alpha, or distance from the border colour.
- Colours by k-means (near-duplicates merged, specks dropped; `--k` fixes the count). `both` (default) = one part per
  connected shape within each colour; `colors` = one part per colour layer; `components` = shapes regardless of colour.
- Dots join the letter under them (i, j, umlauts). Parts are sorted into lines, then left to right: ids `p0, p1…`, groups `line0, line1…`.
- Spec, applied in order: `split [{from, bbox, id}]`, `merge [{ids, id}]`, `drop [ids]`, `rename {old: new}`,
  `fills {id: '#hex'}` (exact brand colours beat sampled ones), `groups {name: [ids]}`, `order [ids]`.
- Coordinates are source pixels, so a split bbox can be read straight off the image. Output:
  `{viewBox:[x,y,w,h], parts:[{id, d, fill, bbox, group, area}]}`.

## The opening: Sign

```js
const { Sign, Order, Menu, Hours, UI } = Prime;
Sign.intro(document.querySelector('#sign'), LOGO, {
  mount: { label: 'Taco Loco', glowColors: { word: '#ffb36b' } },
  exit: 'split',                       // curtain: 'fade' (default) | 'split' | 'lift'
  handoff: { at: 1.95, dur: .55 },     // when the sign flies from centre stage into #sign (default: after the last beat)
  beats: [
    { type: 'trace', target: 'mark', at: 0, dur: .7 },
    { type: 'fill', target: 'mark', at: .55 },
    { type: 'ignite', target: 'word', at: .85, stagger: .08 },
    { type: 'rise', target: 'sub', at: 1.05, stagger: .06 },
    { type: 'particles', from: 'mark', shape: 'spark', count: 16, color: ['#ffc531', '#fff'], at: .7 },
    { type: 'sweep', at: 1.6 }
  ],
  onDone: () => Sign.live(document.querySelector('#sign'), { flickerParts: 'word' })
});
```

`Sign.mount(el, parts, opts)` renders each part as `<g class="pr-part">` with layers: `.pr-glass` (dim unlit tube),
`.pr-lit` > `.pr-halo` (blurred) + `.pr-core` + `.pr-hot` (white hot line), and `.pr-stroke` (draw-on), plus a clipped
shine and an fx layer. `glow: false` gives a plain logo (core + stroke only) for non-sign brands. The host's children
are replaced, so keep a no-JS fallback inside it (`<img src="media/logo.svg">`). Options: `label, glow, glass, hot,
stroke, colors, glowColors, hotColor, strokeColor, strokeWidth, blur`. Tune with `--pr-glow`, `--pr-glass`, `--pr-hot`.

**Beats.** Every beat: `{ type, target, at, dur, stagger, order, ease, seed }`. `target` is `'*'`, an id, a group,
`'prefix*'` or an array of those. `order`: `list` (parts.json order), `x`, `y`, `center`, `random`, `reverse`. Times in seconds.

| type | does | own options |
|---|---|---|
| `trace` | the outline draws itself | |
| `fill` | the face fills, the drawn stroke fades | |
| `ignite` | the lit layers flicker on | `values` (opacity keyframes) |
| `stutter` | a lit part buzzes off and back | `values` |
| `rise` | parts rise into place one by one | `dy` (viewBox units) |
| `pop` | parts scale in with overshoot | `from`, `over` |
| `sweep` | a light bar crosses, clipped to the logo | |
| `particles` | sparks, steam, crumbs, seeds… | `shape` (`dot spark seed crumb steam bubble star petal` or `fn(size, color, rnd)`), `count`, `color` (one or a list), `from` (target or `[x, y]`), `angle` (-90 = up), `spread`, `speed`, `gravity`, `size`, `life`, `dur` (emit window), `opacity`, `seed` |
| `custom` | your own beat | `run(ctx, beat)`; `ctx.animate(node, keyframes, {at, dur, ease})`, `ctx.temp(node)`, `ctx.S.parts[id].g/lit/core/stroke/halo`, `ctx.pick(target)`, `ctx.vb`; return the end time |

What `intro()` owns, so no site writes it again:
- once per visit (`sessionStorage`, key `pr:<folder>` set by the build's head gate, which covers the page before first paint);
- tap or any key skips (the skipping tap is swallowed, so it can't press a link underneath), plus a Skip button;
- reduced motion: no intro at all; `?nointro` skips it for QA;
- scroll lock while it plays; elements marked `data-intro-after` fade/rise in at the hand-off;
- `window.__intro` = `{ duration, time, play(), pause(), seek(s), progress(p), finish() }`; set `window.__qaPause = true`
  before load to start paused and seek frames;
- the end is `cancel()` on its own WAAPI animations. Nothing is written to inline styles, so a site's inline positioning
  can't be wiped (the Cinco `clearProps: 'all'` bug can't happen). Particles are removed. A 4 s watchdog lifts the cover if the engine never starts.
- Rules for the host: the sign must not sit inside an element that makes its own stacking context (sticky nav, transformed
  card) or the curtain covers it; and don't put `data-intro-after` on an ancestor of the sign.

`Sign.live(el, { toggle: true, pointerGlow: true, flicker: true, flickerParts, every: 4.5, reach: 520, label, area })`:
tap/Enter/Space switches the sign off and on (dying flicker, re-ignite; fires a `sign` event with `{on}`), a fine pointer
brightens the halo as it nears, and a random part flickers every 4.5-11 s while on screen. Returns `{ set(on), toggle(), on, stop() }`.

## Order and hand-offs

```js
const order = Order.create({
  key: 'tacoloco', name: 'Taco Loco', currency: 'USD', items: CONFIG.menu,
  channels: { whatsapp: '13135550100', sms: '+13135550100', tel: '+13135550100', ig: 'tacoloco', email: 'hi@x.com', url: 'https://order.toasttab.com/...' },
  steps: Order.STEPS,                  // default: details (name, phone) -> when (pickup/delivery, address, time, note) -> review
  greeting: 'Hi Taco Loco! Order from your website:', signoff: '', subject: '', format: null
});
order.add(item, { qty: 2, opts: [{ group: 'Size', label: 'Large', price: 2 }], note: '' });
order.lines / order.count / order.subtotal / order.qty(key, n) / order.inc(key, d) / order.remove(key) / order.clear()
order.set('name', 'Sam'); order.validate(stepIndexOrId)   // -> { field: message }
order.message(); order.link('wa'|'sms'|'tel'|'ig'|'email'|'url'); order.send(channel)
order.on('add' | 'change' | 'send' | 'field', fn); order.fly(fromEl, bagEl)
const bag = Order.ui(order, { open: '[data-bag]', count: '[data-bag-count]', channels, primary: 'wa', labels });  // optional
```
- Bag in `localStorage` (`pr-bag:<key>`), re-priced from today's menu on load; items that left the menu drop out.
- Fields: `{ name, label, type: text|tel|email|textarea|choice|multi|date|time, options, required, showIf: {field: value} | fn, pattern, error, msg: false, msgLabel, autocomplete, placeholder }`.
- Hand-offs: `https://wa.me/<digits>?text=`, `sms:<n>?&body=` (prefilled on iOS and Android), `tel:`, Instagram = copy then
  `https://ig.me/m/<handle>`, `mailto:` with subject and a CRLF body, the order page = copy then open. `send()` must run inside
  the tap (the copy is synchronous so iOS allows it, and the tap still opens the tab). `Order.open` can be overridden in QA.
- `Order.ui` is plain: a sheet with the bag, each step, the message preview and every configured channel as a real `<a href>`.
  Style it with `--pr-bg --pr-fg --pr-accent --pr-on-accent --pr-line --pr-soft --pr-err --pr-radius` or build your own from the events.

## Menu, hours, page bits

```js
Menu.create(el, { items, cats: [['plates', 'Plates']], money: order.money, onAdd: (item, o, btn) => { order.add(item, o); order.fly(btn, bagBtn); } });
// item: { id, name, desc, price, cat, photo, alt, options: [{ name, choices: [['Regular', 0], ['Large', 2]], multi }] }
Hours.openNow(hours, 'America/Detroit', holidays)   // { open, soon, text }: 'Open now until 9 PM' | 'Closed now, opens at 11 AM' | 'Closed today, opens Tuesday at 12 PM'
// hours: { mon: null, fri: ['07:00', '02:00'] /* past midnight */, sat: [['11:00','15:00'], ['17:00','23:00']] }, holidays: { '2026-12-25': null }
Hours.week(hours, tz, holidays) / Hours.live(fn, hours, tz, holidays)
UI.bar(barEl, '#closer, footer'); UI.reveal(); UI.rail(railEl, dotsEl); UI.toast('Added'); UI.sheet(el).open()
```
Reveals are fade/rise once on enter (`data-reveal`, delay with `style="--d:.1s"`), never scroll-linked.

## What stays per-site (this is what keeps sites from looking like templates)

The engine is plumbing. If two prime sites look alike, the per-site part wasn't done. Every site still writes by hand:
- **The concept** (one line: "the page is X because they do Y") and the layout that follows it. The starter's sections are
  a skeleton marked REPLACE, not a layout to keep. No shared section order.
- **The choreography**: which parts trace, which ignite, what the brand-specific motion is (their steam, their sparks, their
  petals), the timing and the exit. Same beat list on two clients = not done.
- **Type and colour**: only the brand's own fonts and sampled colours (CLAUDE.md), set as the site's tokens and the `--pr-*` variables.
- **The one interactive idea** that only fits this business, and the copy, in the owner's words.
- **The link-preview card** (`render/og.html`).

**Photos and drawings (standing rule from the user: "Either make it or don't. It makes it look cheap").** Real photos are
shown whole: full frame, or a clean rectangle or arch crop. Never mask or cut a photo out and composite it into a drawn
scene, and never use a cut-out photo as a placeholder. Drawn elements (signs, illustrations, scenes) are fully drawn. The
engine has no helper that cuts or masks photos, and none should be added. (The demo's menu pictures are fully drawn SVG
illustrations, labelled as such.)

## Demo

`demo/` is a fake brand, "Demo Diner", labelled as not a real business on the page (555 numbers, example.com). Its logo is
drawn from text by `demo/render/make-logo.py`, then traced like a real one. It plays every beat type, the live sign, a
3-item menu with options, the bag and every hand-off. Not deployed. QA: `python3 -m http.server 8796 --directory <demo>`
then `node demo/render/qa.mjs http://127.0.0.1:8796/ <outDir>`.
