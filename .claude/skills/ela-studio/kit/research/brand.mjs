#!/usr/bin/env node
// brand.mjs: one command, one brand brief from public sources (Instagram's public pages + the business website).
//
//   node .claude/skills/ela-studio/kit/research/brand.mjs --ig <handle> [--site <url>] [--shot <screenshot.png>] --out <dir>
//        [--fresh] (ignore the cache)  [--budget 80] (seconds)  [--pages 10] (site pages to crawl)
//
// Writes <out>/brief.json (every fact carries its source), <out>/brief.md, <out>/img/ and <out>/sheet.jpg.
// Raw fetches are cached in <out>/cache/, so a re-run is instant.
// Rules: public pages only, a normal desktop browser, no login, no private API, no crawler user agent.
// See README.md next to this file for sources, output and limits.
import { createRequire } from 'module';
import { execFile, execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const require = createRequire(import.meta.url);
function loadPlaywright() {
  const tries = ['playwright'];
  try { tries.push(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')); } catch {}
  tries.push('/opt/node22/lib/node_modules/playwright');
  for (const t of tries) { try { return require(t); } catch {} }
  throw new Error('playwright not found');
}
const { chromium } = loadPlaywright();

// ---------- args ----------
const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const flag = k => argv.includes('--' + k);
const HANDLE = (arg('ig') || '').replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '');
const OUT = arg('out');
const SITE_ARG = arg('site');
const SHOT = arg('shot');
const FRESH = flag('fresh');
const BUDGET = +(arg('budget') || 80) * 1000;
const MAX_PAGES = +(arg('pages') || 10);
if ((!HANDLE && !SITE_ARG) || !OUT) {
  console.error('usage: node brand.mjs --ig <handle> [--site <url>] [--shot <screenshot.png>] --out <dir> [--fresh] [--budget 80] [--pages 10]');
  process.exit(1);
}
const T0 = Date.now();
const left = () => Math.max(1000, BUDGET - (Date.now() - T0));
const IMG = path.join(OUT, 'img'), CACHE = path.join(OUT, 'cache');
fs.mkdirSync(IMG, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const log = (...a) => console.error(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, ...a);
const has = bin => { try { execFileSync('which', [bin], { stdio: 'ignore' }); return true; } catch { return false; } };

// ---------- small helpers ----------
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const cacheFile = (kind, key) => path.join(CACHE, `${kind}-${sha(key)}.json`);
const MEM = new Map(); // this run's fetches (also under --fresh)
const cacheGet = (kind, key) => { const f = cacheFile(kind, key); if (MEM.has(f)) return MEM.get(f); if (FRESH) return null; try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const cacheSet = (kind, key, v) => { const f = cacheFile(kind, key); MEM.set(f, v); try { fs.writeFileSync(f, JSON.stringify(v)); } catch {} return v; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} timed out after ${Math.round(ms / 1000)} s`)), ms))]);
const run = (cmd, args, opts = {}) => new Promise(res => execFile(cmd, args, { maxBuffer: 1 << 26, encoding: opts.encoding || 'utf8', timeout: opts.timeout || 30000 }, (err, stdout) => res(err ? null : stdout)));
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; try { out[k] = await fn(items[k], k); } catch (e) { out[k] = { error: String(e.message || e) }; } } }));
  return out;
}
const uniqBy = (arr, key) => { const seen = new Set(); return arr.filter(x => { const k = key(x); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const absUrl = (u, base) => { try { return new URL(u, base).href; } catch { return null; } };

// ---------- the brief ----------
const brief = {
  handle: HANDLE || null, generatedAt: new Date().toISOString(), seconds: null,
  status: {}, // per source: { ok, ms, note }
  name: null, names: [], category: [], followers: null, postsCount: null, following: null, bio: null, highlights: [],
  website: null, links: [],
  phones: [], whatsapp: [], emails: [], addresses: [], locationHints: [], hours: [],
  ordering: [], social: [], menu: [], menuFiles: [],
  fonts: [], cssColors: [], computedColors: {}, palettes: [],
  logos: [], photos: [], sitePhotos: [], captions: [],
  hints: { ordering: [], opening: [], mentions: [], hashtags: [] },
  jsonld: [], shot: null, gaps: [],
};
const status = (k, ok, ms, note) => { brief.status[k] = { ok, ms, ...(note ? { note } : {}) }; };
async function source(k, ms, fn) {
  const t = Date.now();
  try { const v = await withTimeout(fn(), Math.min(ms, left()), k); status(k, true, Date.now() - t, v && v.__note); return v; }
  catch (e) { status(k, false, Date.now() - t, String(e.message || e).split('\n')[0].slice(0, 200)); log(`${k} failed: ${String(e.message || e).split('\n')[0]}`); return null; }
}
function addFact(list, value, src, extra = {}, keyFn) {
  if (value == null || value === '') return;
  const key = keyFn ? keyFn(value) : String(value).toLowerCase().replace(/\s+/g, ' ').trim();
  const hit = list.find(f => (keyFn ? keyFn(f.value) : String(f.value).toLowerCase().replace(/\s+/g, ' ').trim()) === key);
  if (hit) { if (hit.source !== src && !(hit.also || []).includes(src) && (hit.also || []).length < 6) (hit.also ||= []).push(src); return hit; }
  const f = { value, source: src, ...extra }; list.push(f); return f;
}

// ---------- text parsing (captions, bio, site text, OCR) ----------
const US_PHONE = /(?<![\d\w/=.])(?:\+?1[\s.-]?)?\(?([2-9]\d{2})\)?[\s.-]?([2-9]\d{2})[\s.-]?(\d{4})(?![\d])/g;
const INTL_PHONE = /(?<![\d\w])\+(?!1[\s.-]?\(?\d{3})\d{1,3}[\s.-]?\d{1,4}[\s.-]?\d{2,4}[\s.-]?\d{2,4}(?:[\s.-]?\d{2,4})?(?!\d)/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,10}/g;
const STREET = /\b\d{1,6}\s+(?:[NSEW]\.?\s+)?(?:[A-Za-z0-9][\w'.-]*\s+){0,4}?(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Highway|Hwy|Lane|Ln|Way|Court|Ct|Parkway|Pkwy|Place|Pl|Terrace|Ter|Circle|Cir|Trail|Trl|Square|Sq|Pike|Plaza|Loop|Expressway|Expy|Freeway|Fwy|Turnpike|Tpke)\b\.?(?:\s*,?\s*(?:Suite|Ste\.?|Unit|#)\s*[\w-]+)?(?:\s*,\s*[A-Z][A-Za-z.]+(?:\s+[A-Z][A-Za-z.]+){0,2}(?:\s*,?\s*[A-Z]{2}\b)?(?:\s*\d{5}(?:-\d{4})?)?)?/g;
const DAY = '(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?';
const HOURS_LINE = new RegExp(`(?:${DAY}|daily|every ?day|weekdays|weekends|open 24)`, 'i');
const TIME = /\b\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.)|\b\d{1,2}:\d{2}\b|\bnoon\b|\bmidnight\b|\bclosed\b|24\s*(?:hours|hrs|\/7)/i;
const PRICE = /\$\s?(\d{1,4}(?:[.,]\d{2})?)(?!\d)/g;
const ORDER_HINT = /\b(DM|direct message|whats ?app|text (?:us|me|to order)|call (?:us|to order|or text)|order (?:online|now|via|through|at|on|here|today)|link in (?:our )?bio|pre-?orders?|book (?:now|online|via|your)|reservations?|walk-?ins? welcome|free delivery|catering)\b/i;
const OPEN_HINT = /\b(grand opening|soft opening|opening (?:day|soon|on|this|next)|now open|coming soon|opens? (?:on|this|next|in)|officially open|re-?open(?:ing|s)?)\b/i;

function normPhone(a, b, c) { return `(${a}) ${b}-${c}`; }
function parseText(text, src, { site = false } = {}) {
  if (!text) return;
  const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
  for (const m of text.matchAll(US_PHONE)) {
    const line = lines.find(l => l.includes(m[0])) || '';
    if (/\b(id|order\s*#|invoice|sku|ref)\b/i.test(line) && !/(call|text|phone|tel)/i.test(line)) continue;
    const f = addFact(brief.phones, normPhone(m[1], m[2], m[3]), src);
    if (/whats ?app/i.test(line)) addFact(brief.whatsapp, normPhone(m[1], m[2], m[3]), src);
    if (f && /\btext\b|sms/i.test(line)) f.textOk = true;
  }
  for (const m of text.matchAll(INTL_PHONE)) {
    const digits = m[0].replace(/\D/g, ''); if (digits.length < 9 || digits.length > 15) continue;
    const line = lines.find(l => l.includes(m[0])) || '';
    addFact(brief.phones, m[0].trim(), src);
    if (/whats ?app/i.test(line)) addFact(brief.whatsapp, m[0].trim(), src);
  }
  for (const m of text.matchAll(EMAIL)) {
    const e = m[0].replace(/\.$/, '');
    if (/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(e) || /(sentry|wixpress|example\.com|domain\.com|email\.com|yourname|u003e)/i.test(e)) continue;
    addFact(brief.emails, e.toLowerCase(), src);
  }
  for (const m of text.matchAll(STREET)) {
    const a = m[0].replace(/\s+/g, ' ').replace(/[,\s]+$/, '');
    if (/^\d{4}\s/.test(a) && /\b(19|20)\d\d\b/.test(a.slice(0, 4)) && !/,/.test(a)) continue; // a year, not an address
    addFact(brief.addresses, a, src);
  }
  for (const l of lines) {
    if (l.length < 120 && HOURS_LINE.test(l) && TIME.test(l)) addFact(brief.hours, l.replace(/\s+/g, ' '), src);
    if (!site && l.length < 200 && ORDER_HINT.test(l)) addFact(brief.hints.ordering, l, src);
    if (l.length < 220 && OPEN_HINT.test(l)) addFact(brief.hints.opening, l, src);
    if (!site && /📍/.test(l)) addFact(brief.locationHints, l.replace(/📍\s*/, '').trim(), src);
  }
  // prices: "Item ... $12" or "Item" on one line and "$12" on the next
  let n = 0;
  lines.forEach((l, i) => {
    if (n > (site ? 150 : 40)) return;
    const ms = [...l.matchAll(PRICE)]; if (!ms.length) return;
    let item = l.slice(0, ms[0].index).replace(/[\s.·:|–—-]+$/, '').trim();
    if (!/[A-Za-z]{3}/.test(item)) { const prev = lines[i - 1] || ''; item = prev.length <= 80 && !/\$\s?\d/.test(prev) ? prev : ''; }
    const after = l.slice(ms[0].index + ms[0][0].length).replace(/^[\s.·:|–—-]+/, '').trim();
    if (!item && /[A-Za-z]{3}/.test(after) && after.length < 80) item = after;
    if (!item || item.length > 90) item = (item || l).slice(0, 90);
    addFact(brief.menu, `${item} | $${ms.map(m => m[1]).join(' / $')}`, src, { item, price: ms.map(m => '$' + m[1]).join(' / ') });
    n++;
  });
  if (!site) {
    for (const m of text.matchAll(/(?:^|[^\w.@])@([A-Za-z0-9._]{2,30}[A-Za-z0-9_])/g)) if (m[1].toLowerCase() !== (HANDLE || '').toLowerCase()) addFact(brief.hints.mentions, '@' + m[1], src);
    for (const m of text.matchAll(/#([\p{L}\p{N}_]{2,40})/gu)) addFact(brief.hints.hashtags, '#' + m[1], src);
  }
  // links written in text (sushizey.com, www.x.com/menu, https://...)
  for (const m of text.matchAll(/\b(?:https?:\/\/)?(?:www\.)?[a-z0-9][a-z0-9-]{1,62}\.(?:com|net|org|co|us|shop|store|cafe|restaurant|menu|site|biz|info|io|app|ca|uk|com\.au|me|bar|pizza|kitchen|coffee|salon|studio|fitness|health|care|clinic|dental)(?:\/[^\s)"'<>]*)?/gi)) {
    if (site) continue;
    const u = /^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0];
    if (/@/.test(text.slice(Math.max(0, m.index - 1), m.index))) continue; // part of an email
    addLink(u, src);
  }
}

// ---------- link classification ----------
const ORDER_HOSTS = [
  ['doordash', /doordash\.com|drd\.sh/], ['ubereats', /ubereats\.com|uber\.com\/.*eats/], ['grubhub', /grubhub\.com|seamless\.com/], ['postmates', /postmates\.com/],
  ['toast', /toasttab\.com|toast\.site|order\.toasttab/], ['square', /square\.site|squareup\.com|square\.online|checkout\.square|book\.squareup/], ['clover', /clover\.com/],
  ['chownow', /chownow\.com|ordering\.chownow/], ['toters', /toters/], ['booksy', /booksy\.com/], ['square appointments', /squareup\.com\/appointments/], ['vagaro', /vagaro\.com/],
  ['forms.app', /forms\.app/], ['calendly', /calendly\.com/], ['jane', /janeapp\.com/], ['healow', /healow\.com/], ['leadconnector', /leadconnectorhq\.com|msgsndr\.com|link\.gohighlevel/],
  ['opentable', /opentable\.com/], ['resy', /resy\.com/], ['tock', /exploretock\.com/], ['yelp reservations', /yelp\.com\/reservations/], ['mindbody', /mindbodyonline\.com|mindbody\.io/],
  ['glossgenius', /glossgenius\.com/], ['fresha', /fresha\.com/], ['acuity', /acuityscheduling\.com|as\.me\b/], ['setmore', /setmore\.com/], ['styleseat', /styleseat\.com/],
  ['schedulicity', /schedulicity\.com/], ['ezcater', /ezcater\.com/], ['menufy', /menufy\.com/], ['slice', /slicelife\.com/], ['beyondmenu', /beyondmenu\.com/], ['order.online', /order\.online/],
  ['popmenu', /popmenu\.com/], ['owner.com', /owner\.com/], ['bentobox', /getbento\.com/], ['spoton', /spoton\.com/], ['heartland', /heartlandpaymentsystems|heartland\.us/],
  ['shopify', /myshopify\.com|shop\.app/], ['etsy', /etsy\.com/], ['google forms', /forms\.gle|docs\.google\.com\/forms/], ['jotform', /jotform\.com/], ['typeform', /typeform\.com/],
  ['zocdoc', /zocdoc\.com/], ['tebra', /tebra\.com|kareo\.com/], ['simplepractice', /simplepractice\.com/], ['housecall pro', /housecallpro\.com/], ['jobber', /getjobber\.com|clienthub\.getjobber/],
  ['urable', /urable\.com/], ['mobiletech', /mobile-tech\.app/], ['gift up', /giftup\.app/], ['venmo', /venmo\.com/], ['cash app', /cash\.app/], ['paypal', /paypal\.(com|me)/],
  ['hotplate', /hotplate\.com/], ['castiron', /castiron\.me/], ['wix bookings', /\/book-online|\/booking-calendar/], ['ordering link', /\/order(-online)?\b|\/online-ordering/],
];
const SOCIAL_HOSTS = [['instagram', /instagram\.com/], ['facebook', /facebook\.com|fb\.me|fb\.com/], ['tiktok', /tiktok\.com/], ['x', /(?:^|\.)x\.com|twitter\.com/], ['youtube', /youtube\.com|youtu\.be/],
  ['threads', /threads\.(net|com)/], ['snapchat', /snapchat\.com/], ['pinterest', /pinterest\./], ['linkedin', /linkedin\.com/], ['yelp', /yelp\.com/], ['google maps', /maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app\.goo\.gl|g\.page/],
  ['tripadvisor', /tripadvisor\./], ['spotify', /spotify\.com/], ['nextdoor', /nextdoor\.com/], ['google reviews', /g\.co\/kgs|search\.google\.com\/local/]];
const AGG_HOSTS = /linktr\.ee|beacons\.ai|linkin\.bio|lnk\.bio|taplink\.(cc|at)|bio\.link|campsite\.bio|solo\.to|stan\.store|hoo\.be|msha\.ke|linkbio|allmylinks|komi\.io|tap\.bio|later\.com\/|milkshake\.app|flowcode\.com|direct\.me|bio\.site|liinks\.co|carrd\.co\/?$|linkpop\.com|snipfeed/;
function classify(u) {
  const h = host(u), full = u.toLowerCase();
  if (!h) return { kind: 'bad' };
  if (/wa\.me|whatsapp\.com/.test(h)) return { kind: 'whatsapp' };
  for (const [label, re] of SOCIAL_HOSTS) if (re.test(full)) return { kind: 'social', label };
  if (AGG_HOSTS.test(full)) return { kind: 'aggregator', label: h };
  for (const [label, re] of ORDER_HOSTS) if (re.test(full)) return { kind: 'order', label };
  if (/cdninstagram|fbcdn|scontent|l\.instagram\.com|cdn\.|googleusercontent|gstatic|googleapis|cloudfront|wixstatic|squarespace-cdn|schema\.org|w3\.org|apple\.com|play\.google|bit\.ly$/.test(full)) return { kind: 'other' };
  return { kind: 'site' };
}
function waNumber(u) {
  const m = u.match(/wa\.me\/\+?(\d{6,15})|phone=\+?(\d{6,15})/); if (!m) return null;
  const d = (m[1] || m[2]).replace(/^1(?=\d{10}$)/, ''); const us = d.match(/^(\d{3})(\d{3})(\d{4})$/);
  return us ? normPhone(us[1], us[2], us[3]) : '+' + d;
}
function addLink(u, src, text = '') {
  if (!u || !/^https?:/i.test(u)) return;
  u = u.replace(/[).,;]+$/, '');
  const c = classify(u);
  addFact(brief.links, u, src, { kind: c.kind, ...(c.label ? { label: c.label } : {}), ...(text ? { text: text.slice(0, 60) } : {}) }, v => v.toLowerCase().replace(/\/$/, '').replace(/^https?:\/\/(www\.)?/, ''));
  if (c.kind === 'order') addFact(brief.ordering, u, src, { label: c.label, ...(text ? { text: text.slice(0, 60) } : {}) }, v => v.toLowerCase().replace(/[?#].*$/, '').replace(/\/$/, ''));
  if (c.kind === 'social') addFact(brief.social, u, src, { label: c.label }, v => v.toLowerCase().replace(/[?#].*$/, '').replace(/\/$/, '').replace(/^https?:\/\/(www\.)?/, ''));
  if (c.kind === 'whatsapp') { const n = waNumber(u); addFact(brief.whatsapp, n || u, src); }
}

// ---------- browser ----------
let browser;
async function newCtx(opts = {}) {
  const ctx = await browser.newContext({ userAgent: UA, viewport: { width: 1280, height: 900 }, locale: 'en-US', ...opts });
  return ctx;
}
async function blockHeavy(ctx, types = ['media', 'font', 'image']) {
  await ctx.route('**/*', r => types.includes(r.request().resourceType()) ? r.abort() : r.continue());
}
function scriptJsonBlobs(html) {
  return [...html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch { return null; } }).filter(Boolean);
}
function contextJSON(html) {
  const m = html.match(/"contextJSON":"((?:[^"\\]|\\.)*)"/);
  if (!m) return null;
  try { return JSON.parse(JSON.parse('"' + m[1] + '"')); } catch { return null; }
}

// Instagram public profile page (as a logged-out visitor): bio, bio links, counts, highlights, 12 grid posts.
async function igProfile() {
  const key = `https://www.instagram.com/${HANDLE}/`;
  const c = cacheGet('igprofile', key); if (c) return { ...c, __note: 'cache' };
  const ctx = await newCtx(); await blockHeavy(ctx);
  try {
    const p = await ctx.newPage();
    const r = await p.goto(key, { waitUntil: 'domcontentloaded', timeout: 20000 });
    if (/accounts\/login/.test(p.url())) throw new Error('login wall (Instagram redirected to /accounts/login; not retried by design, the embed and --shot cover it)');
    await p.waitForFunction(() => [...document.scripts].some(s => s.textContent.includes('"biography"')), null, { timeout: 9000 }).catch(() => {});
    const html = await p.content();
    const meta = await p.evaluate(() => ({ desc: document.querySelector('meta[name=description]')?.content || '', og: document.querySelector('meta[property="og:description"]')?.content || '', title: document.title }));
    let user = null; const posts = [];
    const walk = o => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) return o.forEach(walk);
      if (!user && 'biography' in o && 'full_name' in o && (o.username || '').toLowerCase() === HANDLE.toLowerCase()) user = o;
      if (typeof o.code === 'string' && o.code.length > 6 && ('display_uri' in o || 'image_versions2' in o || 'caption' in o)) posts.push(o);
      for (const k in o) walk(o[k]);
    };
    scriptJsonBlobs(html).forEach(walk);
    if (!user && !meta.desc) throw new Error(`no profile data (HTTP ${r?.status()})`);
    const res = {
      meta,
      user: user && {
        full_name: user.full_name, biography: user.biography, follower_count: user.follower_count, following_count: user.following_count, is_verified: user.is_verified,
        category: user.category_name || user.business_category_name || user.category || null, profile_pic_url: user.hd_profile_pic_url_info?.url || user.profile_pic_url,
        external_url: user.external_url || null,
        bio_links: (user.bio_links || []).map(l => ({ url: l.url, title: l.title })),
        highlights: (user.lox_highlights_connection?.edges || user.edge_highlight_reels?.edges || []).map(e => e.node?.title).filter(Boolean),
        address: user.business_address_json || null, phone: user.business_phone_number || user.public_phone_number || null, email: user.business_email || user.public_email || null,
      },
      posts: uniqBy(posts, x => x.code).map(x => ({ code: x.code, owner: x.user?.username || x.owner?.username || null, caption: x.caption?.text || '', img: x.display_uri || x.image_versions2?.candidates?.[0]?.url || null, video: x.media_type === 2 || x.product_type === 'clips', carousel: x.media_type === 8, alt: x.accessibility_caption || '' })),
    };
    return cacheSet('igprofile', key, res);
  } finally { await ctx.close().catch(() => {}); }
}

// Instagram public profile embed: name, counts, profile picture, 6 posts with full captions.
async function igEmbed() {
  const key = `https://www.instagram.com/${HANDLE}/embed/`;
  const c = cacheGet('igembed', key); if (c) return { ...c, __note: 'cache' };
  const ctx = await newCtx({ viewport: { width: 540, height: 1200 } }); await blockHeavy(ctx);
  try {
    const p = await ctx.newPage();
    await p.goto(key, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await p.waitForFunction(() => [...document.scripts].some(s => s.textContent.includes('contextJSON')), null, { timeout: 9000 }).catch(() => {});
    const j = contextJSON(await p.content());
    const cx = j?.context;
    if (!cx || !cx.username) throw new Error('embed has no profile data (the account may block embeds)');
    const res = {
      full_name: cx.full_name, followers: cx.followers_count, posts_count: cx.posts_count, profile_pic_url: cx.profile_pic_url,
      posts: (cx.graphql_media || []).map(g => g.shortcode_media).filter(Boolean).map(m => ({ code: m.shortcode, owner: m.owner?.username, caption: m.edge_media_to_caption?.edges?.[0]?.node?.text || '', img: m.display_url, video: !!m.is_video, location: m.location?.name || null, likes: m.edge_liked_by?.count ?? null, takenAt: m.taken_at_timestamp || null })),
    };
    return cacheSet('igembed', key, res);
  } finally { await ctx.close().catch(() => {}); }
}

// Instagram public post embed (/p/<code>/embed/captioned/): full caption, largest image, carousel children, reel cover, location.
async function igPosts(codes) {
  const todo = codes.filter(c => !cacheGet('igpost', c));
  if (todo.length) {
    const ctx = await newCtx({ viewport: { width: 540, height: 1000 } }); await blockHeavy(ctx);
    try {
      await pool(todo, 6, async code => {
        const p = await ctx.newPage();
        try {
          await p.goto(`https://www.instagram.com/p/${code}/embed/captioned/`, { waitUntil: 'domcontentloaded', timeout: 15000 });
          await p.waitForFunction(() => [...document.scripts].some(s => s.textContent.includes('contextJSON')), null, { timeout: 8000 }).catch(() => {});
          const j = contextJSON(await p.content());
          const m = j?.gql_data?.shortcode_media;
          if (!m) { const cap = await p.evaluate(() => (document.querySelector('.Caption') || {}).innerText || '').catch(() => ''); if (cap) cacheSet('igpost', code, { code, caption: cap.replace(/^\S+\s/, '').replace(/View all \d+ comments?$/, '').trim(), partial: true }); return; }
          const big = rs => (rs || []).slice().sort((a, b) => b.config_width - a.config_width)[0];
          const loc = m.location ? { name: m.location.name, address: (() => { try { const a = JSON.parse(m.location.address_json || 'null'); return a && [a.street_address, a.city_name, a.zip_code].filter(Boolean).join(', '); } catch { return null; } })() } : null;
          cacheSet('igpost', code, {
            code, owner: m.owner?.username, caption: m.edge_media_to_caption?.edges?.[0]?.node?.text || '', video: !!m.is_video, reel: m.product_type === 'clips',
            img: big(m.display_resources)?.src || m.display_url, w: big(m.display_resources)?.config_width || m.dimensions?.width, h: big(m.display_resources)?.config_height || m.dimensions?.height,
            videoUrl: m.video_url || null, duration: m.video_duration || null, likes: m.edge_liked_by?.count ?? m.edge_media_preview_like?.count ?? null, views: m.video_view_count ?? null,
            takenAt: m.taken_at_timestamp || null, location: loc, alt: m.accessibility_caption || null,
            children: (m.edge_sidecar_to_children?.edges || []).map(e => e.node).filter(n => n && n.shortcode !== m.shortcode).map(n => ({ img: big(n.display_resources)?.src || n.display_url, video: !!n.is_video, videoUrl: n.video_url || null })),
            coauthors: (m.coauthor_producers || []).map(c => c.username),
          });
        } finally { await p.close().catch(() => {}); }
      });
    } finally { await ctx.close().catch(() => {}); }
  }
  return codes.map(c => cacheGet('igpost', c)).filter(Boolean);
}

// A link-in-bio page (Linktree, Beacons, ...): collect every outbound link.
async function aggregatorLinks(u) {
  const c = cacheGet('agg', u); if (c) return c;
  const ctx = await newCtx({ viewport: { width: 430, height: 900 } }); await blockHeavy(ctx, ['media', 'font']);
  try {
    const p = await ctx.newPage();
    await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await p.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    const links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => ({ href: a.href, text: (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 80) })));
    return cacheSet('agg', u, links);
  } finally { await ctx.close().catch(() => {}); }
}

// ---------- website ----------
// Runs inside the page. Keep it self-contained.
function pageExtract(full) {
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true }); const memo = {};
  const hex = c => {
    if (!c || c === 'transparent' || /rgba?\([^)]*,\s*0\)$/.test(c) || / \/ 0\)$/.test(c)) return null;
    if (c in memo) return memo[c];
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; if (d[3] < 200) return memo[c] = null;
    return memo[c] = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const metas = {}; document.querySelectorAll('meta[property],meta[name]').forEach(m => { const k = m.getAttribute('property') || m.getAttribute('name'); if (/^(og:|twitter:|description$|theme-color$|msapplication-TileImage$|application-name$)/.test(k)) metas[k] = m.content; });
  const icons = [...document.querySelectorAll('link[rel*=icon],link[rel*=apple-touch],link[rel=mask-icon]')].map(l => ({ rel: l.rel, href: l.href, sizes: l.getAttribute('sizes') || '' }));
  const jsonld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent); } catch { return null; } }).filter(Boolean);
  const links = [...document.querySelectorAll('a[href]')].map(a => ({ href: a.href, text: (a.innerText || a.getAttribute('aria-label') || a.title || '').trim().replace(/\s+/g, ' ').slice(0, 80) }));
  const iframes = [...document.querySelectorAll('iframe[src]')].map(f => f.src).filter(s => /maps|calendly|toast|square|booking|order|form/i.test(s));
  const imgSrc = i => { const ss = i.getAttribute('srcset') || i.getAttribute('data-srcset') || ''; let best = i.currentSrc || i.src || i.getAttribute('data-src') || ''; let bw = 0; ss.split(',').forEach(p => { const [u, w] = p.trim().split(/\s+/); const n = parseInt(w) || 0; if (u && n > bw) { bw = n; best = u; } }); try { return new URL(best, location.href).href; } catch { return best; } };
  const imgs = [...document.images].map(i => { const r = i.getBoundingClientRect(); return { src: imgSrc(i), w: i.naturalWidth, h: i.naturalHeight, dw: Math.round(r.width), dh: Math.round(r.height), alt: (i.alt || '').slice(0, 80), cls: (i.className && i.className.baseVal === undefined ? i.className : '').slice(0, 80) }; }).filter(i => i.src && !i.src.startsWith('data:'));
  const out = { url: location.href, title: document.title, metas, icons, jsonld, links, iframes, imgs, text: document.body ? document.body.innerText.slice(0, 60000) : '' };
  if (!full) return out;
  // fonts
  out.fontLinks = [...document.querySelectorAll('link[rel~=stylesheet][href], link[as=style][href], script[src*=typekit]')].map(l => l.href || l.src).filter(h => /fonts\.googleapis|fonts\.bunny|use\.typekit|typekit\.net|fonts\.adobe|fast\.fonts|cloud\.typography|fonts\.com|fontawesome|myfonts/.test(h));
  out.fontFaces = []; try { document.fonts.forEach(f => out.fontFaces.push({ family: f.family.replace(/["']/g, ''), weight: f.weight, style: f.style, status: f.status })); } catch {}
  out.faceRules = []; out.cssVars = [];
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    const walk = rs => { for (const r of rs) {
      if (r.type === 5) out.faceRules.push({ family: r.style.getPropertyValue('font-family').replace(/["']/g, '').trim(), src: (r.style.getPropertyValue('src') || '').slice(0, 200), sheet: sh.href || 'inline <style>' });
      else if (r.cssRules && r.type !== 1) walk(r.cssRules);
      else if (r.type === 1 && /^(:root|html|body|\*|:host|\.(?:theme|site|page)[\w-]*)\b/.test(r.selectorText || '')) for (const p of r.style) if (p.startsWith('--')) out.cssVars.push({ name: p, value: r.style.getPropertyValue(p).trim().slice(0, 80), sheet: sh.href || 'inline <style>' });
    } };
    try { walk(rules); } catch {}
  }
  out.cssVars = out.cssVars.map(v => ({ ...v, hex: /^(#|rgb|hsl|oklch|lab|lch|color\()/i.test(v.value) ? hex(v.value) : null })).filter(v => v.hex).slice(0, 60);
  const ff = el => el ? getComputedStyle(el).fontFamily : null;
  const firstVis = sel => [...document.querySelectorAll(sel)].find(vis) || document.querySelector(sel);
  out.computedFonts = { h1: ff(firstVis('h1')), h2: ff(firstVis('h2')), h3: ff(firstVis('h3')), body: ff(document.body), p: ff(firstVis('p')), button: ff(firstVis('button, .btn, [class*=button], a[class*=btn], input[type=submit]')), nav: ff(firstVis('nav a, header a')) };
  // colours by use
  const bg = {}, fg = {}, btn = {};
  const els = [...document.body.querySelectorAll('*')].slice(0, 4000);
  for (const el of [document.body, ...els]) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    const b = hex(s.backgroundColor); if (b) bg[b] = (bg[b] || 0) + Math.min(r.width, innerWidth) * Math.min(r.height, 2500);
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('').length;
    if (own) { const t = hex(s.color); if (t) fg[t] = (fg[t] || 0) + own; }
    if (el.matches('button, .btn, [class*=button], [class*=btn], input[type=submit], a[class*=cta]')) { const k = b || hex(s.borderTopColor); if (k) btn[k] = (btn[k] || 0) + 1; }
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  const totalBg = Object.values(bg).reduce((a, b) => a + b, 0) || 1, totalFg = Object.values(fg).reduce((a, b) => a + b, 0) || 1;
  out.colors = { background: top(bg, 8).map(([h, v]) => [h, Math.round(v / totalBg * 100)]), text: top(fg, 8).map(([h, v]) => [h, Math.round(v / totalFg * 100)]), buttons: top(btn, 6) };
  // logo candidates
  const logos = [];
  const add = (src, where, extra = {}) => { if (src && !src.startsWith('data:')) logos.push({ src, where, ...extra }); };
  const header = document.querySelector('header, [role=banner], .header, #header, nav, .navbar, .site-header') || document.body;
  document.querySelectorAll('img').forEach(i => {
    const hay = (i.src + ' ' + i.alt + ' ' + i.className + ' ' + i.id + ' ' + (i.closest('a')?.className || '') + ' ' + (i.parentElement?.className || '')).toLowerCase();
    const inHeader = header.contains(i) && i.getBoundingClientRect().top < 300;
    const home = i.closest('a') && /^\/?$|^https?:\/\/[^/]+\/?$/.test(i.closest('a').getAttribute('href') || '');
    if (/logo|brand|wordmark/.test(hay) || (inHeader && (home || i === header.querySelector('img')))) add(imgSrc(i), /logo|brand|wordmark/.test(hay) ? 'img named logo' : 'header img', { w: i.naturalWidth, h: i.naturalHeight, alt: i.alt.slice(0, 60) });
  });
  [...document.querySelectorAll('svg')].filter(s => { const r = s.getBoundingClientRect(); const a = s.closest('a'); const hay = (s.getAttribute('class') || '') + ' ' + (s.id || '') + ' ' + (s.getAttribute('aria-label') || '') + ' ' + (a?.className || '') + ' ' + (s.parentElement?.className?.baseVal ?? s.parentElement?.className ?? ''); return r.width >= 40 && r.height >= 14 && r.top < 400 && (/logo|brand/i.test(hay) || (header.contains(s) && a && /^\/?$|^https?:\/\/[^/]+\/?$/.test(a.getAttribute('href') || ''))); }).slice(0, 3).forEach(s => {
    const c = s.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); const r = s.getBoundingClientRect();
    if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`);
    c.setAttribute('width', Math.round(r.width)); c.setAttribute('height', Math.round(r.height));
    const fill = getComputedStyle(s).color; if (fill) c.setAttribute('color', fill);
    logos.push({ svg: c.outerHTML.slice(0, 300000), where: 'inline svg in header', w: Math.round(r.width), h: Math.round(r.height) });
  });
  document.querySelectorAll('[class*=logo i], [id*=logo i]').forEach(el => { const b = getComputedStyle(el).backgroundImage; const m = b && b.match(/url\(["']?([^"')]+)/); if (m) add(new URL(m[1], location.href).href, 'css background on .logo'); });
  out.logos = logos;
  return out;
}

const PAGE_WORDS = [[/menu/, 10], [/order/, 8], [/service/, 8], [/pric/, 8], [/contact/, 7], [/locat|find-us|visit|directions/, 7], [/hour/, 6], [/about|story|our-/, 6], [/book|appoint|reserv/, 5], [/product|shop|catalog/, 5], [/cater|event|party/, 4], [/faq/, 3], [/team|staff|doctor|provider|barber/, 3], [/gallery|work|portfolio/, 2], [/special|deal|promo/, 3]];
const SKIP_PAGE = /\.(pdf|jpe?g|png|webp|gif|svg|zip|mp4|mov)(\?|$)|\/(cart|checkout|account|login|signin|register|wp-admin|wp-login|privacy|terms|legal|cookie|accessibility|feed|tag|author|category\/|blog\/.+)|[?&](replytocom|add-to-cart)=|#/i;
async function crawlSite(siteUrl) {
  const ctx = await newCtx(); await blockHeavy(ctx, ['media']);
  const pages = [];
  try {
    const visit = async (u, full) => {
      const c = cacheGet(full ? 'sitefull' : 'sitepage', u); if (c) return c;
      const p = await ctx.newPage();
      try {
        const r = await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await p.waitForLoadState('networkidle', { timeout: full ? 6000 : 4000 }).catch(() => {});
        await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight && y < 12000; y += 900) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); }).catch(() => {});
        await p.waitForTimeout(400);
        const d = await p.evaluate(pageExtract, full);
        d.status = r?.status() ?? null;
        return cacheSet(full ? 'sitefull' : 'sitepage', u, d);
      } finally { await p.close().catch(() => {}); }
    };
    const home = await visit(siteUrl, true);
    pages.push(home);
    const origin = host(home.url || siteUrl);
    // candidate pages: homepage links + sitemap.xml
    const cand = new Map();
    const score = (u, text = '') => { const s = (new URL(u).pathname + ' ' + text).toLowerCase(); let n = 0; for (const [re, w] of PAGE_WORDS) if (re.test(s)) n += w; return n; };
    for (const l of home.links) { if (host(l.href) !== origin || SKIP_PAGE.test(l.href)) continue; const u = l.href.split('#')[0].replace(/\/$/, ''); if (u === (home.url || '').replace(/\/$/, '')) continue; const sc = score(u, l.text); if (sc > 0) cand.set(u, Math.max(cand.get(u) || 0, sc)); }
    if (cand.size < MAX_PAGES) {
      const sm = cacheGet('sitemap', origin) || cacheSet('sitemap', origin, await run('curl', ['-sL', '--max-time', '8', '-A', UA, `https://${origin}/sitemap.xml`]) || '');
      let locs = [...sm.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1]);
      const child = locs.filter(l => /sitemap.*\.xml/i.test(l)).filter(l => /page|post_type_page|pages/i.test(l))[0] || (locs.every(l => /\.xml/i.test(l)) ? locs[0] : null);
      if (child) { const s2 = cacheGet('sitemap', child) || cacheSet('sitemap', child, await run('curl', ['-sL', '--max-time', '8', '-A', UA, child]) || ''); locs = [...s2.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1]); }
      for (const u of locs) { if (host(u) !== origin || SKIP_PAGE.test(u) || /\.xml/i.test(u)) continue; const sc = score(u); if (sc > 0 && !cand.has(u.replace(/\/$/, ''))) cand.set(u.replace(/\/$/, ''), sc - 1); }
    }
    const pick = [...cand.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_PAGES).map(e => e[0]);
    const sub = await pool(pick, 4, u => withTimeout(visit(u, false), Math.min(20000, left()), 'page ' + u).catch(e => ({ url: u, error: e.message })));
    pages.push(...sub.filter(Boolean));
    return { pages, __note: `${pages.filter(p => !p.error).length} page(s)` };
  } finally { await ctx.close().catch(() => {}); }
}

function harvestSite(res) {
  if (!res) return;
  const home = res.pages[0];
  for (const pg of res.pages) {
    if (!pg || pg.error) continue;
    const src = pg.url;
    parseText(pg.text, src, { site: true });
    for (const l of pg.links || []) {
      if (/^tel:/i.test(l.href)) { const d = decodeURIComponent(l.href.slice(4)).replace(/[^\d+]/g, ''); const m = d.replace(/^\+?1(?=\d{10}$)/, '').match(/^(\d{3})(\d{3})(\d{4})$/); addFact(brief.phones, m ? normPhone(m[1], m[2], m[3]) : d, `tel: link on ${src}`); }
      else if (/^sms:/i.test(l.href)) { const d = decodeURIComponent(l.href.slice(4)).split(/[?&]/)[0].replace(/[^\d+]/g, ''); const m = d.replace(/^\+?1(?=\d{10}$)/, '').match(/^(\d{3})(\d{3})(\d{4})$/); const f = addFact(brief.phones, m ? normPhone(m[1], m[2], m[3]) : d, `sms: link on ${src}`); if (f) f.textOk = true; }
      else if (/^mailto:/i.test(l.href)) addFact(brief.emails, decodeURIComponent(l.href.slice(7).split('?')[0]).toLowerCase(), `mailto: link on ${src}`);
      else if (/^https?:/i.test(l.href) && host(l.href) !== host(home.url)) addLink(l.href, src, l.text);
      if (/\.pdf(\?|$)/i.test(l.href) && /menu|price|service|catering/i.test(l.href + ' ' + l.text)) addFact(brief.menuFiles, l.href, src, { text: l.text });
    }
    for (const f of pg.iframes || []) { addLink(f, `iframe on ${src}`); const q = f.match(/[?&](?:q|query)=([^&]+)/); if (/maps/.test(f) && q) addFact(brief.locationHints, decodeURIComponent(q[1].replace(/\+/g, ' ')), `Google Maps embed on ${src}`); }
    for (const j of pg.jsonld || []) harvestJsonLd(j, src);
  }
  if (!home || home.error) return;
  // fonts
  const where = {};
  for (const [k, v] of Object.entries(home.computedFonts || {})) if (v) { const fam = v.split(',')[0].replace(/["']/g, '').trim(); (where[fam] ||= []).push(k); }
  for (const [fam, els] of Object.entries(where)) addFact(brief.fonts, fam, home.url, { where: `computed font-family of ${els.join(', ')}`, stack: home.computedFonts[els[0]] });
  for (const l of home.fontLinks || []) {
    const fams = [...l.matchAll(/family=([^&:]+)/g)].map(m => decodeURIComponent(m[1]).replace(/\+/g, ' '));
    if (fams.length) fams.forEach(f => addFact(brief.fonts, f, l, { where: /googleapis/.test(l) ? 'Google Fonts link' : 'font service link' }));
    else addFact(brief.fonts, `(${host(l)} kit)`, l, { where: /typekit|adobe/.test(l) ? 'Adobe Fonts / Typekit kit (families below from document.fonts)' : 'font service link' });
  }
  const loaded = uniqBy((home.fontFaces || []).filter(f => f.status === 'loaded'), f => f.family);
  for (const f of loaded) addFact(brief.fonts, f.family, home.url, { where: 'document.fonts (loaded on the homepage)' });
  for (const r of uniqBy(home.faceRules || [], r => r.family)) addFact(brief.fonts, r.family, r.sheet, { where: '@font-face rule', src: r.src });
  brief.fonts.forEach(f => { f.used = /computed/.test(f.where) || (f.also || []).length > 0 || loaded.some(l => l.family === f.value); f.icon = /awesome|icon|glyph|eicons|dashicons|swiper|slick|revicons|fontello|material (icons|symbols)/i.test(f.value); f.generic = /^(serif|sans-serif|monospace|system-ui|-apple-system|blinkmacsystemfont|arial|helvetica|times new roman|georgia)$/i.test(f.value); });
  brief.fonts.sort((a, b) => (a.icon - b.icon) || (a.generic - b.generic) || (b.used - a.used));
  const FRAMEWORK_SHEET = /bootstrap|font-?awesome|swiper|slick|animate|jquery|wp-includes|elementor\/assets\/lib|tailwind|bulma|foundation|materialize|uikit/i;
  const FRAMEWORK_VAR = /^--(bs-|wp--preset--color--(black|cyan-bluish-gray|white|pale-pink|vivid-red|luminous-vivid-orange|luminous-vivid-amber|light-green-cyan|vivid-green-cyan|pale-cyan-blue|vivid-cyan-blue|vivid-purple)$|(blue|indigo|purple|pink|red|orange|yellow|green|teal|cyan|white|gray|gray-dark|primary|secondary|success|info|warning|danger|light|dark)$|tw-)/;
  brief.cssColors = uniqBy((home.cssVars || []).filter(v => !FRAMEWORK_SHEET.test(v.sheet) && !FRAMEWORK_VAR.test(v.name)), v => v.name).slice(0, 40).map(v => ({ name: v.name, hex: v.hex, value: v.value, source: v.sheet }));
  if (home.colors) brief.computedColors = { ...home.colors, source: home.url };
  if (home.metas?.['theme-color']) brief.cssColors.unshift({ name: 'meta theme-color', hex: home.metas['theme-color'], source: home.url });
  if (home.metas?.['og:site_name']) addFact(brief.names, home.metas['og:site_name'], `og:site_name on ${home.url}`);
  if (home.title) addFact(brief.names, home.title.split(/\s[|–—-]\s/)[0].trim(), `<title> of ${home.url}`);
}
function harvestJsonLd(j, src) {
  const list = []; const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (o['@graph']) walk(o['@graph']); if (o['@type']) list.push(o); for (const k of ['mainEntity', 'publisher', 'author', 'provider', 'location', 'department']) if (o[k] && typeof o[k] === 'object') walk(o[k]); };
  walk(j);
  for (const o of list) {
    const type = [].concat(o['@type']).join(',');
    if (/^(WebSite|WebPage|BreadcrumbList|ImageObject|SiteNavigationElement|SearchAction|ReadAction|ListItem|Person|CollectionPage|ItemList|Article|BlogPosting|FAQPage|Question|Answer)$/.test(type)) continue;
    const s = `JSON-LD ${type} on ${src}`;
    brief.jsonld.push({ type, name: o.name || null, source: src });
    if (o.name && /Business|Restaurant|Store|Cafe|Bakery|Shop|Organization|Salon|Gym|Clinic|Physician|Dentist|Service|Bar|Food|Place|Center|Contractor|Dealer|Repair|Care|Spa/i.test(type)) { addFact(brief.names, o.name, s); addFact(brief.category, type, s); }
    if (o.servesCuisine) addFact(brief.category, [].concat(o.servesCuisine).join(', '), s);
    if (o.telephone) { const d = String(o.telephone).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); const m = d.match(/^(\d{3})(\d{3})(\d{4})$/); addFact(brief.phones, m ? normPhone(m[1], m[2], m[3]) : o.telephone, s); }
    if (o.email) addFact(brief.emails, String(o.email).replace(/^mailto:/, '').toLowerCase(), s);
    for (const a of [].concat(o.address || [])) { if (typeof a === 'string') addFact(brief.addresses, a, s); else if (a && a.streetAddress) addFact(brief.addresses, [a.streetAddress, a.addressLocality, [a.addressRegion, a.postalCode].filter(Boolean).join(' ')].filter(Boolean).join(', '), s); }
    for (const h of [].concat(o.openingHours || [])) addFact(brief.hours, h, s);
    for (const h of [].concat(o.openingHoursSpecification || [])) if (h && h.dayOfWeek) addFact(brief.hours, `${[].concat(h.dayOfWeek).map(d => String(d).replace(/^https?:\/\/schema\.org\//, '').slice(0, 3)).join(', ')} ${h.opens || ''}-${h.closes || ''}`, s);
    if (o.priceRange) addFact(brief.hints.ordering, `priceRange ${o.priceRange}`, s);
    for (const u of [].concat(o.sameAs || [])) addLink(u, s);
    for (const u of [].concat(o.menu || o.hasMenu || [])) if (typeof u === 'string') addLink(u, s);
    if (o.logo) brief._jsonldLogos = [...(brief._jsonldLogos || []), { src: typeof o.logo === 'string' ? o.logo : o.logo.url, page: src }];
    const items = []; const mw = m => { if (!m || typeof m !== 'object') return; if (Array.isArray(m)) return m.forEach(mw); if (/MenuItem|Product|Offer|Service/.test([].concat(m['@type']).join()) && m.name) items.push(m); ['hasMenu', 'hasMenuSection', 'hasMenuItem', 'hasOfferCatalog', 'itemListElement', 'makesOffer', 'itemOffered'].forEach(k => mw(m[k])); };
    mw(o);
    for (const it of items.slice(0, 150)) { const off = [].concat(it.offers || it.priceSpecification || it)[0] || {}; const p = off.price ?? off.lowPrice; if (p != null) addFact(brief.menu, `${it.name} | $${p}`, s, { item: it.name, price: '$' + p }); }
  }
}

// ---------- images ----------
async function download(url, base) {
  const exist = fs.readdirSync(IMG).find(f => f.startsWith(base + '.') && !f.endsWith('.part'));
  if (exist && !FRESH) return path.join(IMG, exist);
  const tmp = path.join(IMG, base + '.part');
  const ct = await run('curl', ['-sL', '--max-time', '20', '-A', UA, '-o', tmp, '-w', '%{http_code} %{content_type}', url], { timeout: 25000 });
  if (!ct || !/^2/.test(ct) || !fs.existsSync(tmp) || fs.statSync(tmp).size < 200) { try { fs.unlinkSync(tmp); } catch {} return null; }
  const t = ct.split(' ')[1] || '';
  let ext = /svg/.test(t) ? 'svg' : /png/.test(t) ? 'png' : /webp/.test(t) ? 'webp' : /avif/.test(t) ? 'avif' : /gif/.test(t) ? 'gif' : /icon|ico/.test(t) ? 'ico' : /jpe?g/.test(t) ? 'jpg' : (url.match(/\.(svg|png|webp|avif|gif|ico|jpe?g)(\?|$)/i)?.[1] || 'jpg').toLowerCase().replace('jpeg', 'jpg');
  const f = path.join(IMG, `${base}.${ext}`); fs.renameSync(tmp, f); return f;
}
async function svgToPng(svgFile, pngFile) {
  if (fs.existsSync(pngFile) && !FRESH) return pngFile;
  const svg = fs.readFileSync(svgFile, 'utf8');
  const p = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  try {
    await p.setContent(`<html><body style="margin:0;background:transparent"><div id=w style="display:inline-block">${svg}</div></body></html>`);
    const el = await p.$('#w svg') || await p.$('#w');
    await p.evaluate(() => { const s = document.querySelector('#w svg'); if (!s) return; const r = s.getBoundingClientRect(); const k = Math.min(8, 800 / Math.max(r.width, r.height, 1)); s.style.width = r.width * k + 'px'; s.style.height = r.height * k + 'px'; });
    await el.screenshot({ path: pngFile, omitBackground: true });
    return pngFile;
  } catch { return null; } finally { await p.close().catch(() => {}); }
}
async function rasterFor(f) { // a png/jpg version that ImageMagick + montage can read
  if (!f) return null;
  if (/\.svg$/.test(f)) return svgToPng(f, f.replace(/\.svg$/, '.svg.png'));
  if (/\.(webp|avif|gif|ico)$/.test(f)) { const o = f + '.png'; if (!fs.existsSync(o)) await run('convert', [f + '[0]', o]); return fs.existsSync(o) ? o : null; }
  return f;
}
async function identify(f) {
  const o = await run('identify', ['-format', '%w %h %[opaque] %k\n', f + '[0]']);
  if (!o) return null; const [w, h, opaque] = o.trim().split('\n')[0].split(' ');
  const k = await run('convert', [f + '[0]', '-resize', '64x64', '-format', '%k', 'info:']);
  return { w: +w, h: +h, alpha: /false/i.test(opaque), colors64: +(k || 0) };
}

// k-means palette (k-means++ seeding, RGB, alpha-aware), 5 to 8 swatches.
async function palette(f, k = 8) {
  const buf = await run('convert', [f + '[0]', '-resize', '96x96>', '-depth', '8', 'rgba:-'], { encoding: 'buffer' });
  if (!buf || buf.length < 16) return null;
  const px = []; for (let i = 0; i + 3 < buf.length; i += 4) if (buf[i + 3] > 160) px.push([buf[i], buf[i + 1], buf[i + 2]]);
  if (px.length < 20) return null;
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const C = [px[Math.floor(rnd() * px.length)].slice()];
  while (C.length < k) { const ds = px.map(p => Math.min(...C.map(c => d2(p, c)))); const tot = ds.reduce((a, b) => a + b, 0); if (!tot) break; let r = rnd() * tot, i = 0; while ((r -= ds[i]) > 0 && i < ds.length - 1) i++; C.push(px[i].slice()); }
  let asg = new Array(px.length).fill(0);
  for (let it = 0; it < 14; it++) {
    asg = px.map(p => { let bi = 0, bd = Infinity; C.forEach((c, j) => { const d = d2(p, c); if (d < bd) { bd = d; bi = j; } }); return bi; });
    const S = C.map(() => [0, 0, 0, 0]); px.forEach((p, i) => { const s = S[asg[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    S.forEach((s, j) => { if (s[3]) C[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  const cnt = C.map(() => 0); asg.forEach(a => cnt[a]++);
  let sw = C.map((c, j) => ({ c, n: cnt[j] })).filter(s => s.n > 0).sort((a, b) => b.n - a.n);
  const merged = []; for (const s of sw) { const m = merged.find(x => d2(x.c, s.c) < 22 * 22); if (m) { m.c = m.c.map((v, i) => (v * m.n + s.c[i] * s.n) / (m.n + s.n)); m.n += s.n; } else merged.push({ ...s }); }
  const hx = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  return merged.slice(0, 8).map(s => ({ hex: hx(s.c), share: Math.round(s.n / px.length * 100) }));
}

// ---------- screenshot (--shot) ----------
async function doShot(shot) {
  const ext = path.extname(shot) || '.png';
  const dst = path.join(IMG, 'shot' + ext); fs.copyFileSync(shot, dst);
  const id = await identify(dst); if (!id) throw new Error('cannot read screenshot');
  const W = id.w, H = id.h;
  // look for the avatar: largest roughly round blob in the top-left area that differs from the page background
  const sw = 300, sc = W / sw, wh = Math.min(Math.round(H / sc), Math.round(sw * 1.4));
  const raw = await run('convert', [dst + '[0]', '-resize', `${sw}x`, '-crop', `${sw}x${wh}+0+0`, '+repage', '-depth', '8', 'rgb:-'], { encoding: 'buffer' });
  let box = null;
  if (raw) {
    const ww = sw, hh = Math.floor(raw.length / 3 / ww);
    const at = (x, y) => { const i = (y * ww + x) * 3; return [raw[i], raw[i + 1], raw[i + 2]]; };
    const freq = {}; for (let y = 0; y < hh; y += 2) for (const x of [1, 2, ww - 2]) { const c = at(x, y).map(v => v >> 4).join(','); freq[c] = (freq[c] || 0) + 1; }
    const bgc = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0].split(',').map(v => (+v << 4) + 8);
    const mask = new Uint8Array(ww * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) { const c = at(x, y); if (Math.abs(c[0] - bgc[0]) + Math.abs(c[1] - bgc[1]) + Math.abs(c[2] - bgc[2]) > 60) mask[y * ww + x] = 1; }
    const seen = new Uint8Array(ww * hh); const comps = [];
    for (let s = 0; s < ww * hh; s++) {
      if (!mask[s] || seen[s]) continue;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0; const st = [s]; seen[s] = 1;
      while (st.length) { const q = st.pop(), x = q % ww, y = (q / ww) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const nb of [q - 1, q + 1, q - ww, q + ww]) if (nb >= 0 && nb < ww * hh && !seen[nb] && mask[nb] && Math.abs((nb % ww) - x) <= 1) { seen[nb] = 1; st.push(nb); } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      if (bw > ww * 0.12 && bw < ww * 0.5 && bh / bw > 0.8 && bh / bw < 1.25 && x0 < ww * 0.3) comps.push({ x0, y0, bw, bh, fill: n / (bw * bh) });
    }
    comps.sort((a, b) => (a.y0 - b.y0) || (b.bw - a.bw));
    const c = comps.find(c => c.fill > 0.45) || comps[0];
    if (c) {
      const side = Math.round(Math.max(c.bw, c.bh) * sc), cxp = (c.x0 + c.bw / 2) * sc, cyp = (c.y0 + c.bh / 2) * sc;
      box = { x: Math.max(0, Math.round(cxp - side / 2)), y: Math.max(0, Math.round(cyp - side / 2)), w: side, h: side, how: 'detected' };
      // a story ring: walk the full-res centre row; ring pixels, then a background gap, then the picture
      const row = await run('convert', [dst + '[0]', '-crop', `${side}x1+${box.x}+${Math.round(cyp)}`, '+repage', '-depth', '8', 'rgb:-'], { encoding: 'buffer' });
      if (row) {
        const isBg = i => Math.abs(row[i * 3] - bgc[0]) + Math.abs(row[i * 3 + 1] - bgc[1]) + Math.abs(row[i * 3 + 2] - bgc[2]) < 60;
        let i = 0; while (i < side * 0.15 && isBg(i)) i++;
        const ringStart = i; while (i < side * 0.15 && !isBg(i)) i++;
        const gapStart = i; while (i < side * 0.15 && isBg(i)) i++;
        if (gapStart > ringStart && i > gapStart && i < side * 0.15) { const k = i + 1; box = { x: box.x + k, y: box.y + k, w: side - 2 * k, h: side - 2 * k, how: 'detected, story ring removed' }; }
      }
    }
  }
  if (!box) box = { x: Math.round(W * 0.03), y: Math.round(W * 0.2), w: Math.round(W * 0.27), h: Math.round(W * 0.27), how: 'guessed (no round blob found)' };
  const logo = path.join(IMG, 'logo-from-shot.png');
  const r = Math.floor(Math.min(box.w, box.h) / 2);
  await run('convert', [dst + '[0]', '-crop', `${box.w}x${box.h}+${box.x}+${box.y}`, '+repage', '(', '+clone', '-alpha', 'off', '-fill', 'black', '-colorize', '100', '-fill', 'white', '-draw', `circle ${r},${r} ${r},0`, ')', '-alpha', 'off', '-compose', 'copy_opacity', '-composite', logo]);
  const res = { file: path.relative(OUT, dst), avatar: { file: path.relative(OUT, logo), ...box }, ocr: null };
  if (has('tesseract')) {
    const crop = path.join(IMG, 'shot-bio.png');
    const y0 = Math.max(0, box.y - Math.round(W * 0.05)), hh = Math.min(H - y0, box.h + Math.round(W * 0.9));
    await run('convert', [dst + '[0]', '-crop', `${W}x${hh}+0+${y0}`, '+repage', '-resize', '200%', '-colorspace', 'Gray', crop]);
    const txt = await run('tesseract', [crop, '-', '--psm', '6'], { timeout: 30000 });
    res.ocr = (txt || '').trim();
    if (res.ocr) parseText(res.ocr, 'OCR of the screenshot (check it)');
  } else res.ocrNote = 'tesseract not installed: OCR skipped (apt-get install -y tesseract-ocr takes ~20 s)';
  return res;
}

// ---------- main ----------
async function main() {
  browser = await chromium.launch();
  const jobs = {};
  if (HANDLE) { jobs.prof = source('ig_profile', 30000, igProfile); jobs.emb = source('ig_embed', 25000, igEmbed); }
  if (SITE_ARG) jobs.site = source('website', 60000, () => crawlSite(/^https?:/.test(SITE_ARG) ? SITE_ARG : 'https://' + SITE_ARG));
  if (SHOT) jobs.shot = source('screenshot', 40000, () => doShot(SHOT));

  // --- Instagram ---
  const [prof, emb] = await Promise.all([jobs.prof, jobs.emb]);
  const igSrc = `https://www.instagram.com/${HANDLE}/`;
  if (prof?.user) {
    const u = prof.user;
    addFact(brief.names, u.full_name, `Instagram profile ${igSrc}`);
    brief.bio = { value: u.biography || '', source: `Instagram profile ${igSrc}` };
    brief.followers = { value: u.follower_count, source: igSrc }; brief.following = { value: u.following_count, source: igSrc };
    if (u.category) addFact(brief.category, u.category, `Instagram profile ${igSrc}`);
    brief.highlights = u.highlights.map(t => ({ value: t, source: igSrc }));
    if (u.external_url) addLink(u.external_url, `Instagram bio link ${igSrc}`);
    for (const l of u.bio_links) addLink(l.url, `Instagram bio link ${igSrc}`, l.title || '');
    if (u.phone) addFact(brief.phones, u.phone, `Instagram contact button ${igSrc}`);
    if (u.email) addFact(brief.emails, u.email, `Instagram contact button ${igSrc}`);
    if (u.address) addFact(brief.addresses, typeof u.address === 'string' ? u.address : JSON.stringify(u.address), `Instagram contact button ${igSrc}`);
    parseText(u.biography, 'Instagram bio');
  } else if (prof?.meta?.desc) {
    const m = prof.meta.desc.match(/on Instagram: "([\s\S]*)"$/); if (m) { brief.bio = { value: m[1], source: `meta description of ${igSrc}` }; parseText(m[1], 'Instagram bio'); }
  }
  if (prof?.meta?.og) { const m = prof.meta.og.match(/([\d,.]+[KM]?) Followers, ([\d,.]+[KM]?) Following, ([\d,.]+[KM]?) Posts/i); if (m) { brief.followers ||= { value: m[1], source: `og:description of ${igSrc}` }; brief.postsCount = { value: m[3], source: `og:description of ${igSrc}` }; } }
  if (emb) {
    addFact(brief.names, emb.full_name, `Instagram embed ${igSrc}embed/`);
    brief.followers ||= { value: emb.followers, source: `${igSrc}embed/` };
    brief.postsCount = { value: emb.posts_count, source: `${igSrc}embed/` };
  }
  // posts: grid (12) + embed (6), max 12
  const grid = uniqBy([...(prof?.posts || []), ...(emb?.posts || [])], p => p.code).slice(0, 12);
  const postsP = grid.length ? source('ig_posts', 40000, async () => { const r = await igPosts(grid.map(p => p.code)); return Object.assign(r, { __note: `${r.length}/${grid.length} post embeds` }); }) : Promise.resolve([]);

  // --- find the website if not given ---
  let siteRes = await (async () => {
    if (jobs.site) return null;
    // bio links, then link-in-bio pages, then caption links, then a guess from the handle
    const fromBio = () => brief.links.filter(l => l.kind === 'site');
    for (const agg of brief.links.filter(l => l.kind === 'aggregator').slice(0, 2)) {
      const links = await source('link_in_bio', 15000, () => aggregatorLinks(agg.value));
      for (const l of links || []) if (host(l.href) !== host(agg.value)) addLink(l.href, `link-in-bio page ${agg.value}`, l.text);
    }
    let cand = fromBio()[0];
    if (!cand) {
      for (const p of grid) if (p.caption) parseText(p.caption, `caption of post ${p.code} (https://www.instagram.com/p/${p.code}/)`);
      cand = fromBio()[0];
    }
    if (!cand && HANDLE) {
      const core = HANDLE.toLowerCase().replace(/[^a-z0-9]/g, '');
      const nameCore = (brief.names[0]?.value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      for (const g of [`https://${core}.com`, `https://www.${core}.com`]) {
        const html = cacheGet('guess', g) ?? cacheSet('guess', g, await run('curl', ['-sL', '--max-time', '8', '-A', UA, g]) || '');
        const flat = html.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (html.length > 500 && (html.toLowerCase().includes(`instagram.com/${HANDLE.toLowerCase()}`) || flat.includes(core) || (nameCore.length > 5 && flat.includes(nameCore)))) {
          cand = addFact(brief.links, g, `guessed from the handle (${g} mentions "${core}" or links the Instagram)`, { kind: 'site' }); break;
        }
      }
    }
    if (!cand) return null;
    brief.website = { value: cand.value, source: cand.source };
    return source('website', Math.min(60000, left() - 8000), () => crawlSite(cand.value));
  })();
  if (jobs.site) { siteRes = await jobs.site; brief.website = { value: SITE_ARG, source: '--site' }; }
  harvestSite(siteRes);

  // --- post details ---
  const posts = await postsP || [];
  const byCode = Object.fromEntries((posts || []).map(p => [p.code, p]));
  const merged = grid.map(g => ({ ...g, ...(byCode[g.code] || {}), caption: (byCode[g.code]?.caption || g.caption || '') }));
  for (const p of merged) {
    const src = `caption of post ${p.code} (https://www.instagram.com/p/${p.code}/)`;
    if (p.caption) { brief.captions.push({ code: p.code, url: `https://www.instagram.com/p/${p.code}/`, text: p.caption, likes: p.likes ?? null, source: src }); parseText(p.caption, src); }
    if (p.location?.name) addFact(brief.locationHints, p.location.name + (p.location.address ? ` (${p.location.address})` : ''), `location tag on post ${p.code}`);
    if (p.location?.address) addFact(brief.addresses, p.location.address, `location tag on post ${p.code}`);
  }

  // --- downloads ---
  await source('images', Math.min(35000, left()), async () => {
    const jobsDl = [];
    const avatar = prof?.user?.profile_pic_url || emb?.profile_pic_url;
    if (avatar) jobsDl.push(['avatar', avatar, f => brief.logos.push({ file: f, kind: 'instagram profile picture', source: igSrc })]);
    merged.forEach((p, i) => {
      const n = String(i + 1).padStart(2, '0');
      if (p.img) jobsDl.push([`post-${n}-${p.code}`, p.img, f => brief.photos.push({ order: i * 10, file: f, code: p.code, url: `https://www.instagram.com/p/${p.code}/`, owner: p.owner || HANDLE, video: !!p.video, reelCover: !!(p.video || p.reel), videoUrl: p.videoUrl || null, likes: p.likes ?? null, views: p.views ?? null, takenAt: p.takenAt ? new Date(p.takenAt * 1000).toISOString().slice(0, 10) : null, caption: (p.caption || '').slice(0, 160), source: `post ${p.code}` })]);
      (p.children || []).slice(0, 3).forEach((c, j) => c.img && jobsDl.push([`post-${n}-${p.code}-${j + 2}`, c.img, f => brief.photos.push({ order: i * 10 + j + 1, file: f, code: p.code, url: `https://www.instagram.com/p/${p.code}/`, carouselItem: j + 2, video: c.video, videoUrl: c.videoUrl, source: `post ${p.code}, slide ${j + 2}` })]));
    });
    // site logos + big photos
    const home = siteRes?.pages?.[0];
    if (home && !home.error) {
      const L = [];
      for (const l of home.logos || []) L.push(l);
      for (const j of brief._jsonldLogos || []) L.push({ src: j.src, where: 'JSON-LD logo' });
      const icons = (home.icons || []).slice().sort((a, b) => (parseInt(b.sizes) || 0) - (parseInt(a.sizes) || 0));
      for (const ic of icons) L.push({ src: ic.href, where: /apple/.test(ic.rel) ? 'apple-touch-icon' : 'favicon' + (ic.sizes ? ` ${ic.sizes}` : '') });
      if (!icons.length) L.push({ src: new URL('/favicon.ico', home.url).href, where: 'favicon' });
      if (home.metas?.['og:image']) L.push({ src: absUrl(home.metas['og:image'], home.url), where: 'og:image' });
      uniqBy(L, l => l.src || (l.svg && sha(l.svg))).slice(0, 9).forEach((l, i) => {
        const base = `logo-site-${i + 1}`;
        if (l.svg) { const f = path.join(IMG, base + '.svg'); fs.writeFileSync(f, l.svg); brief.logos.push({ file: f, kind: l.where, source: home.url }); }
        else jobsDl.push([base, l.src, f => brief.logos.push({ file: f, kind: l.where, url: l.src, source: home.url })]);
      });
      const seen = new Set(L.map(l => l.src));
      const big = uniqBy(siteRes.pages.filter(p => p && !p.error).flatMap(p => (p.imgs || []).map(i => ({ ...i, page: p.url }))), i => i.src.replace(/[?#].*$/, ''))
        .filter(i => !seen.has(i.src) && Math.max(i.w, i.dw) >= 500 && !/logo|icon|sprite|badge|payment|avatar/i.test(i.src + i.alt + i.cls))
        .sort((a, b) => (b.w * b.h || b.dw * b.dh) - (a.w * a.h || a.dw * a.dh)).slice(0, 10);
      big.forEach((im, i) => jobsDl.push([`site-${String(i + 1).padStart(2, '0')}`, im.src, f => brief.sitePhotos.push({ order: i, file: f, url: im.src, alt: im.alt, page: im.page, source: im.page })]));
    }
    await pool(jobsDl, 10, async ([base, url, cb]) => { const f = await download(url, base); if (f) cb(f); });
    return { __note: `${jobsDl.length} files` };
  });
  const shotRes = await jobs.shot;
  if (shotRes) { brief.shot = shotRes; brief.logos.push({ file: path.join(OUT, shotRes.avatar.file), kind: `crop of the screenshot avatar (${shotRes.avatar.how})`, source: SHOT }); }

  // --- logo ranking ---
  const BASE = { 'inline svg in header': 58, 'img named logo': 50, 'JSON-LD logo': 46, 'header img': 44, 'css background on .logo': 40, 'apple-touch-icon': 30, 'instagram profile picture': 28, 'og:image': 18 };
  for (const l of brief.logos) {
    l.raster = await rasterFor(l.file);
    const id = l.raster ? await identify(l.raster) : null;
    Object.assign(l, id ? { w: id.w, h: id.h, alpha: id.alpha, colors64: id.colors64 } : {});
    if (/\.svg$/.test(l.file)) { const s = fs.readFileSync(l.file, 'utf8'); const vb = s.match(/viewBox="[\d.\s-]+\s([\d.]+)\s([\d.]+)"/); if (vb) { l.svgW = +vb[1]; l.svgH = +vb[2]; } }
    let s = BASE[l.kind] ?? (/favicon/.test(l.kind) ? 12 : /screenshot/.test(l.kind) ? 18 : 20);
    if (/\.svg$/.test(l.file)) s += 14;
    if (id) { s += Math.min(24, Math.log2(Math.max(id.w, id.h, 2)) * 2.4); if (id.alpha) s += 12; if (id.colors64 && id.colors64 < 700) s += 6; if (Math.max(id.w, id.h) < 100) s -= 14; const ar = id.w / id.h; if (ar > 7 || ar < 1 / 7) s -= 8; if (/og:image/.test(l.kind) && !id.alpha && id.colors64 > 1500) s -= 15; }
    else s -= 30;
    l.score = Math.round(s);
  }
  const THIRD_PARTY = /google|facebook|yelp|instagram|tiktok|twitter|youtube|apple|android|app-?store|play-?store|visa|mastercard|amex|paypal|stripe|doordash|uber|grubhub|trustpilot|bbb|payment|wix|squarespace|godaddy|shopify|powered|badge|award|tripadvisor|houzz|angi|thumbtack|nextdoor|whatsapp/i;
  brief.logos = uniqBy(brief.logos.filter(l => (l.raster || /\.svg$/.test(l.file)) && !(l.url && THIRD_PARTY.test(l.url.split('/').pop()))), l => l.file).sort((a, b) => b.score - a.score);
  brief.logos.forEach(l => { l.file = path.relative(OUT, l.file); if (l.raster) l.raster = path.relative(OUT, l.raster); });
  brief.photos.sort((a, b) => a.order - b.order); brief.sitePhotos.sort((a, b) => a.order - b.order);
  [...brief.photos, ...brief.sitePhotos].forEach(p => { p.file = path.relative(OUT, p.file); delete p.order; });
  for (const p of [...brief.photos, ...brief.sitePhotos]) { const r = await rasterFor(path.join(OUT, p.file)); const id = r && await identify(r); if (id) { p.w = id.w; p.h = id.h; } if (r && r !== path.join(OUT, p.file)) p.raster = path.relative(OUT, r); }

  // --- palettes ---
  await source('palette', Math.min(20000, left()), async () => {
    const targets = [];
    const lg = brief.logos.filter(l => l.raster && (l.w || 0) >= 48);
    lg.slice(0, 2).forEach(l => targets.push({ file: l.raster, what: `logo (${l.kind})` }));
    const av = brief.logos.find(l => /instagram profile/.test(l.kind)); if (av && !targets.some(t => t.file === av.raster)) targets.push({ file: av.raster, what: 'Instagram profile picture' });
    [...brief.photos.filter(p => !p.carouselItem).slice(0, 6), ...brief.sitePhotos.slice(0, 2)].forEach(p => targets.push({ file: p.raster || p.file, what: p.code ? `photo, post ${p.code}` : `site photo ${p.url}` }));
    for (const t of targets) { const sw = await palette(path.join(OUT, t.file)); if (sw) brief.palettes.push({ source: t.file, what: t.what, swatches: sw }); }
    return { __note: `${brief.palettes.length} images` };
  });

  // --- contact sheet ---
  await source('sheet', Math.min(20000, left()), async () => {
    const files = [...brief.logos.slice(0, 6).map(l => l.raster), ...brief.photos.map(p => p.raster || p.file), ...brief.sitePhotos.map(p => p.raster || p.file)].filter(Boolean).slice(0, 36).map(f => path.join(OUT, f)).filter(f => fs.existsSync(f));
    if (!files.length) throw new Error('no images');
    const args = ['-background', '#e9e9e9', '-fill', '#222', '-pointsize', '11'];
    for (const f of files) args.push('-label', path.basename(f).replace(/\.(svg|webp|avif|gif|ico)\.png$/, '.$1').slice(0, 34), f + '[0]');
    args.push('-geometry', '220x220+4+4', '-tile', '6x', '-quality', '82', path.join(OUT, 'sheet.jpg'));
    const r = await run('montage', args, { timeout: 30000 }); if (r == null) throw new Error('montage failed');
    return { __note: `${files.length} tiles` };
  });

  // --- name, gaps ---
  brief.name = (() => { const by = re => brief.names.find(n => re.test(n.source)); const n = by(/JSON-LD/) || by(/og:site_name/) || by(/Instagram/) || by(/<title>/) || brief.names[0]; return n ? { value: n.value, source: n.source } : (HANDLE ? { value: HANDLE, source: 'handle' } : null); })();
  if (!brief.category.length && brief.names.some(n => /\|/.test(n.value))) addFact(brief.category, brief.names.find(n => /\|/.test(n.value)).value.split('|')[0].trim(), 'first part of the Instagram name');
  for (const h of brief.hints.hashtags) h.count = brief.captions.filter(c => c.text.toLowerCase().includes(h.value.toLowerCase())).length || 1;
  brief.hints.hashtags.sort((a, b) => b.count - a.count); brief.hints.hashtags = brief.hints.hashtags.slice(0, 25); brief.hints.mentions = brief.hints.mentions.slice(0, 25);
  const gap = (cond, msg) => { if (cond) brief.gaps.push(msg); };
  gap(!brief.status.ig_profile?.ok && HANDLE, `Instagram profile page: ${brief.status.ig_profile?.note || 'not read'} (bio and bio links missing unless the embed or --shot covered them)`);
  gap(!brief.bio?.value && HANDLE, 'bio: not found (pass --shot <profile screenshot> to OCR it)');
  gap(!brief.website, 'website: none found in the bio, link-in-bio, captions or <handle>.com (pass --site if they have one)');
  gap(!brief.phones.length, 'phone: none found');
  gap(!brief.addresses.length, `street address: none found${brief.locationHints.length ? ' (see location hints)' : ''}`);
  gap(!brief.hours.length, 'hours: none found');
  gap(!brief.emails.length, 'email: none found');
  for (const h of brief.highlights.filter(h => /menu|price|services|order|book|hours|catering|pricing/i.test(h.value))) gap(true, `the "${h.value}" story highlight probably holds ${/menu|price|pricing/i.test(h.value) ? 'the menu / prices' : h.value.toLowerCase()}: highlights need a login, so screenshot it or ask the owner`);
  gap(!brief.ordering.length, 'ordering / booking link: none found (check the hints: DM / WhatsApp / call)');
  gap(brief.menu.length < 3, `menu / services with prices: ${brief.menu.length ? 'only ' + brief.menu.length + ' price(s)' : 'none'} found${brief.menuFiles.length ? ' (a menu PDF is linked, see menuFiles)' : ''}`);
  gap(!brief.fonts.filter(f => !f.icon && !f.generic).length, 'fonts: no website fonts (match the lettering from the logo and posts instead)');
  gap(!brief.logos.some(l => (/\.svg$/.test(l.file)) || (l.alpha && Math.max(l.w || 0, l.h || 0) >= 300) || Math.max(l.w || 0, l.h || 0) >= 600), `logo: no clean large file (best is ${brief.logos[0] ? brief.logos[0].file + ' ' + (brief.logos[0].w || '?') + 'x' + (brief.logos[0].h || '?') : 'nothing'}); trace it or ask the owner`);
  gap(brief.photos.length + brief.sitePhotos.length < 6, `photos: only ${brief.photos.length + brief.sitePhotos.length}`);
  delete brief._jsonldLogos;
  brief.seconds = +((Date.now() - T0) / 1000).toFixed(1);
  fs.writeFileSync(path.join(OUT, 'brief.json'), JSON.stringify(brief, null, 1));
  fs.writeFileSync(path.join(OUT, 'brief.md'), renderMd(brief));
}

function renderMd(b) {
  const L = [];
  const src = f => f.source + (f.also?.length ? ` (+${f.also.length} more: ${f.also.slice(0, 2).join('; ')})` : '');
  const list = (title, arr, fmt = f => `- ${f.value}  _[${src(f)}]_`) => { L.push(`## ${title}`); L.push(arr.length ? arr.map(fmt).join('\n') : '- (none found)'); L.push(''); };
  L.push(`# ${b.name?.value || b.handle}${b.handle ? ` (@${b.handle})` : ''}`);
  L.push(`_Generated ${b.generatedAt.slice(0, 16).replace('T', ' ')} UTC in ${b.seconds} s. Sources: ${Object.entries(b.status).map(([k, v]) => `${k} ${v.ok ? 'ok' : 'FAILED'} ${(v.ms / 1000).toFixed(1)}s${v.note ? ' (' + v.note + ')' : ''}`).join(' · ')}_`);
  L.push('');
  L.push(`- **Name:** ${b.name?.value || '?'} _[${b.name?.source || ''}]_${b.names.length > 1 ? `; also seen: ${b.names.filter(n => n.value !== b.name?.value).map(n => `"${n.value}"`).join(', ')}` : ''}`);
  L.push(`- **Handle:** ${b.handle ? `@${b.handle} https://www.instagram.com/${b.handle}/` : '-'}${b.followers ? ` · ${b.followers.value} followers` : ''}${b.postsCount ? ` · ${b.postsCount.value} posts` : ''}`);
  L.push(`- **Category:** ${b.category.map(c => `${c.value} _[${c.source}]_`).join('; ') || '?'}`);
  L.push(`- **Website:** ${b.website ? `${b.website.value} _[${b.website.source}]_` : 'none found'}`);
  if (b.bio?.value) L.push(`- **Bio:**\n${b.bio.value.split('\n').map(l => '  > ' + l).join('\n')}`);
  if (b.highlights.length) L.push(`- **Highlights:** ${b.highlights.map(h => h.value).join(' · ')}`);
  L.push('');
  L.push('## Contact');
  const c = (label, arr) => L.push(`- **${label}:** ${arr.length ? arr.map(f => `${f.value}${f.textOk ? ' (text ok)' : ''} _[${src(f)}]_`).join('; ') : '-'}`);
  c('Phone', b.phones); c('WhatsApp', b.whatsapp); c('Email', b.emails); c('Address', b.addresses); c('Location hints', b.locationHints.slice(0, 8));
  L.push('');
  list('Hours', b.hours.slice(0, 16));
  list('Ordering and booking', b.ordering, f => `- ${f.label}: ${f.value}${f.text ? ` ("${f.text}")` : ''}  _[${src(f)}]_`);
  if (b.hints.ordering.length) { L.push('How they take orders (from bio/captions):'); L.push(b.hints.ordering.slice(0, 8).map(f => `- "${f.value}"  _[${f.source}]_`).join('\n')); L.push(''); }
  list(`Menu / services with prices (${b.menu.length})`, b.menu.slice(0, 80), f => `- ${f.item} | ${f.price}  _[${f.source}]_`);
  if (b.menuFiles.length) { L.push('Menu files: ' + b.menuFiles.map(f => f.value).join(' · ')); L.push(''); }
  L.push('## Fonts');
  const fonts = b.fonts.filter(f => !f.icon);
  L.push(fonts.length ? ['| family | where | used | source |', '|---|---|---|---|', ...fonts.slice(0, 16).map(f => `| ${f.value}${f.generic ? ' (generic)' : ''} | ${f.where} | ${f.used ? 'yes' : '?'} | ${f.source} |`)].join('\n') : '- (no website fonts found: match the logo / post lettering by eye)');
  L.push('');
  L.push('## Palette');
  for (const p of b.palettes) L.push(`- **${p.what}** \`${p.source}\`: ${p.swatches.map(s => `${s.hex} ${s.share}%`).join(' · ')}`);
  if (b.cssColors.length) L.push(`- **CSS custom properties** (${b.cssColors[0].source}): ${b.cssColors.slice(0, 16).map(v => `${v.name} ${v.hex}`).join(' · ')}`);
  if (b.computedColors.background) L.push(`- **Most-used on the site** (${b.computedColors.source}): backgrounds ${b.computedColors.background.map(x => `${x[0]} ${x[1]}%`).join(', ')}; text ${b.computedColors.text.map(x => `${x[0]} ${x[1]}%`).join(', ')}; buttons ${b.computedColors.buttons.map(x => x[0]).join(', ') || '-'}`);
  L.push('');
  L.push('## Logo candidates (best first)');
  L.push(b.logos.length ? ['| # | file | size | kind | alpha | score | source |', '|---|---|---|---|---|---|---|', ...b.logos.map((l, i) => `| ${i + 1} | ${l.file} | ${l.w || '?'}x${l.h || '?'}${l.svgW ? ` (svg ${l.svgW}x${l.svgH})` : ''} | ${l.kind} | ${l.alpha ? 'yes' : 'no'} | ${l.score} | ${l.url || l.source} |`)].join('\n') : '- (none)');
  L.push('');
  L.push(`## Photos (${b.photos.length} from Instagram, ${b.sitePhotos.length} from the site)`);
  for (const p of b.photos) L.push(`- ${p.file} ${p.w || '?'}x${p.h || '?'}${p.reelCover ? ' reel cover' : ''}${p.carouselItem ? ` slide ${p.carouselItem}` : ''}${p.likes != null ? ` · ${p.likes} likes` : ''}${p.takenAt ? ` · ${p.takenAt}` : ''} ${p.url}${p.caption ? ` "${p.caption.replace(/\s+/g, ' ').slice(0, 90)}"` : ''}`);
  for (const p of b.sitePhotos) L.push(`- ${p.file} ${p.w || '?'}x${p.h || '?'} ${p.alt ? `"${p.alt}" ` : ''}from ${p.page}`);
  L.push('');
  L.push('## Captions');
  for (const cp of b.captions.slice(0, 12)) L.push(`- **${cp.code}**${cp.likes != null ? ` (${cp.likes} likes)` : ''}: ${cp.text.replace(/\s*\n+\s*/g, ' / ').slice(0, 320)}`);
  L.push('');
  L.push('## Hints');
  L.push(`- **Opening / dates:** ${b.hints.opening.slice(0, 6).map(f => `"${f.value}" _[${f.source}]_`).join('; ') || '-'}`);
  L.push(`- **Mentions:** ${b.hints.mentions.slice(0, 15).map(f => f.value).join(' ') || '-'}`);
  L.push(`- **Hashtags:** ${b.hints.hashtags.slice(0, 15).map(f => f.value + (f.count > 1 ? `×${f.count}` : '')).join(' ') || '-'}`);
  L.push(`- **Social:** ${b.social.map(s => `${s.label} ${s.value}`).join(' · ') || '-'}`);
  L.push(`- **Other links:** ${b.links.filter(l => l.kind === 'site' || l.kind === 'other').slice(0, 10).map(l => l.value).join(' · ') || '-'}`);
  if (b.shot) L.push(`- **Screenshot:** avatar crop ${b.shot.avatar.file} (${b.shot.avatar.how}); OCR: ${b.shot.ocr ? '\n' + b.shot.ocr.split('\n').map(l => '  > ' + l).join('\n') : (b.shot.ocrNote || 'empty')}`);
  L.push('');
  L.push('## Gaps');
  L.push(b.gaps.length ? b.gaps.map(g => `- ${g}`).join('\n') : '- none');
  L.push('');
  L.push(`Contact sheet: sheet.jpg · images: img/ · raw: brief.json`);
  return L.join('\n');
}

const hard = setTimeout(() => { log('hard budget hit, writing what we have'); try { brief.seconds = +((Date.now() - T0) / 1000).toFixed(1); brief.gaps.push('run hit the hard time budget: some sources did not finish'); fs.writeFileSync(path.join(OUT, 'brief.json'), JSON.stringify(brief, null, 1)); fs.writeFileSync(path.join(OUT, 'brief.md'), renderMd(brief)); } catch {} process.exit(2); }, BUDGET + 20000);
main().then(async () => {
  clearTimeout(hard);
  await withTimeout(browser.close(), 5000, 'close').catch(() => {});
  const md = fs.readFileSync(path.join(OUT, 'brief.md'), 'utf8');
  console.log(md);
  console.log(`\n${brief.seconds} s · brief: ${path.join(OUT, 'brief.md')} · sheet: ${path.join(OUT, 'sheet.jpg')}`);
  process.exit(0);
}).catch(async e => { console.error(e); try { await browser?.close(); } catch {} process.exit(1); });
