# kit/research: brand.mjs

One command, one brief. Run it first, in the background, while you read the rules.

```
node .claude/skills/ela-studio/kit/research/brand.mjs --ig <handle> [--site <url>] [--shot <screenshot.png>] --out <dir>
     [--fresh]        ignore the cache in <dir>/cache/
     [--budget 80]    seconds before slow sources are cut off (a hard stop writes whatever is in hand)
     [--pages 10]     extra website pages to crawl besides the homepage
```

Typical run: 5 to 25 s (6 s with no website, about 20 s with a 10-page site). A re-run with the same `--out` takes about 4 s from the cache.
Every source runs in parallel with its own timeout. If one fails, the run carries on and the failure is listed in `status` and the gaps.

## Output

| file | what |
|---|---|
| `brief.md` | the one-pager: name, handle, category, website, bio, contact (phone, WhatsApp, email, address, location hints), hours, ordering and booking links plus "how they take orders" lines, menu or services with prices, fonts with where each was found, palettes, ranked logo candidates, photos, captions, hints (opening dates, mentions, hashtags, social), gaps |
| `brief.json` | the same data, structured. **Every fact is `{ value, source, also? }`**: the source is a URL, "caption of post X (url)", "Instagram bio", "JSON-LD Restaurant on <url>", "tel: link on <url>", "OCR of the screenshot". Cite it. |
| `img/` | `avatar.jpg`, `post-NN-<code>.jpg` (largest size the embed offers, carousel slides as `-2`, `-3`; reels give their cover), `logo-site-N.*` (+ `.png` rasters of svg/webp/ico), `site-NN.*` (largest site photos), `shot.png`, `logo-from-shot.png`, `shot-bio.png` |
| `sheet.jpg` | contact sheet: ranked logos, then Instagram photos, then site photos. **Look at it.** |
| `cache/` | raw page extracts as JSON, so a re-run is instant |

## Sources

1. **Instagram public profile page** (`instagram.com/<handle>/`, rendered as a logged-out visitor in a normal desktop Chrome): full bio, bio links, follower/following counts, highlight titles, 12 grid posts with shortcodes. Instagram sometimes answers with a login wall instead. That is recorded and **not retried or worked around**; the embed and `--shot` cover it.
2. **Instagram profile embed** (`/<handle>/embed/`): name, counts, profile picture (150 px is all Instagram serves publicly), 6 posts with captions.
3. **Post embeds** (`/p/<code>/embed/captioned/`, 6 at a time, up to 12 posts): full caption, largest image, carousel slides, reel cover + video URL, likes/views, date, location tag.
4. **Captions and bio are parsed** for phones, WhatsApp numbers, emails, street addresses, 📍 location lines, hours lines, `$` prices with the item next to them, @mentions, hashtags, "DM / WhatsApp / call / text / order / book" lines, opening-date lines, and written links (`sushizey.com`).
5. **Website**: `--site`, else the first non-social, non-ordering link from the bio, a link-in-bio page (Linktree, Beacons and similar, which get rendered), the captions, or `<handle>.com` if that page mentions the handle. The homepage plus up to 10 pages chosen by keyword (menu, order, services, pricing, contact, locations, hours, about, book…) from its links and `sitemap.xml`. From these it takes:
   - fonts: Google Fonts / Typekit links, `document.fonts` (loaded), `@font-face` rules, and the computed `font-family` of h1, h2, h3, body, p, button, nav;
   - colours: `:root` custom properties (Bootstrap/WordPress defaults filtered out), meta theme-color, the most-used computed background, text and button colours;
   - logos: header `<img>`/inline `<svg>` (saved as .svg and rasterised), images named logo, JSON-LD logo, apple-touch-icon, favicons, og:image. Third-party marks (Google, Yelp, payment badges) are dropped;
   - JSON-LD (LocalBusiness, Restaurant, Menu, Product, Offer): name, type, phone, email, address, hours, priceRange, sameAs, menu items with prices;
   - `tel:`, `sms:`, `mailto:`, `wa.me` links, ordering and booking links (DoorDash, Uber Eats, Grubhub, Toast, Square, Clover, ChowNow, Toters, Booksy, Vagaro, forms.app, Calendly, Jane, healow, LeadConnector, OpenTable, Resy, Fresha, GlossGenius, Acuity and more, plus iframes), menu PDFs, Google Maps embeds, social links;
   - visible text, which gets the same parser as the captions (prices, hours, addresses).
6. **Palettes**: k-means (k-means++ seeding, alpha-aware, near-duplicates merged) on the top 2 logos, the profile picture, 6 post photos and 2 site photos. 5 to 8 swatches each, as hex + share, with the file each came from.
7. **`--shot`** (a phone screenshot of their profile): copied to `img/shot.png`. The avatar is found as the first round blob at the top left, the story ring is stripped, and it is saved as a circle-masked `logo-from-shot.png` (usually sharper than the 150 px public avatar). If `tesseract` is installed, the bio area is OCR'd and parsed (source "OCR of the screenshot (check it)"). If it isn't, that is noted (`apt-get install -y tesseract-ocr` takes about 20 s).

## Logo ranking

Score = kind (inline svg > img named logo > JSON-LD logo > header img > apple-touch-icon > profile picture / screenshot crop > og:image > favicon) + size + transparency + flatness (few colours), minus tiny (< 100 px), extreme aspect ratios and photo-like og:images. Treat the top pick as a candidate, not an answer: look at the sheet.

## Limits

- **Public data only, by rule.** No login, no private API (`i.instagram.com`), no crawler user agents, no retrying past a login wall or bot check. Story highlights (often the menu, prices or hours) need a login, so the gaps list names them. Ask the owner or use a screenshot.
- The profile embed caps at 6 posts. The other 6 of 12 come from the profile page, which is intermittent. Older posts aren't reachable.
- The public profile picture is 150 px, so the real logo comes from the website or gets traced.
- The Instagram category ("Health Food Restaurant") isn't public when logged out. The category comes from JSON-LD or the first part of the Instagram name.
- Site prices are parsed from visible text ("Item ... $12"). A menu that is only an image or a PDF shows up as `menuFiles` or a site photo, not as items. Menus split across many product pages are only read if the menu page lists the prices.
- Text parsing is regex: addresses need a street suffix, hours need a day word plus a time, and caption lines can pick up a hashtag-adjacent price. Read the sources before quoting a fact on a site.
- Fonts come from the website only. When there is no site, match the lettering from the logo and posts as `CLAUDE.md` describes.
- Websites behind Cloudflare or other bot checks fail cleanly (status `website FAILED`).

`ig.mjs` is the old tool and is deprecated: it used a crawler UA and the private API.
