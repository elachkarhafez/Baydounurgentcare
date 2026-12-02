// Renders candidate free fonts for the two lettering styles in the CLV logo, for fontmatch.py to score
// against the traced masks.  usage: node fontmatch.mjs <outDir>
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
// [family, google css axis spec, css font-variation/style, skew if the family has no italic]
const C = [
  ['Montserrat', 'ital,wght@1,700;1,800;1,900', 'italic', 700], ['Montserrat', '', 'italic', 800], ['Montserrat', '', 'italic', 900],
  ['Poppins', 'ital,wght@1,700;1,800;1,900', 'italic', 700], ['Poppins', '', 'italic', 800],
  ['Exo 2', 'ital,wght@1,700;1,800;1,900', 'italic', 800], ['Exo 2', '', 'italic', 900],
  ['Saira', 'ital,wdth,wght@1,125,700;1,125,800;1,125,900', 'italic', 800, 125], ['Saira', '', 'italic', 900, 125],
  ['Archivo', 'ital,wdth,wght@1,125,700;1,125,800;1,125,900', 'italic', 800, 125], ['Archivo', '', 'italic', 900, 125],
  ['Kanit', 'ital,wght@1,700;1,800;1,900', 'italic', 700], ['Kanit', '', 'italic', 800],
  ['Chakra Petch', 'ital,wght@1,700', 'italic', 700],
  ['Rubik', 'ital,wght@1,700;1,800;1,900', 'italic', 800],
  ['Red Hat Display', 'ital,wght@1,700;1,800;1,900', 'italic', 800],
  ['Encode Sans Expanded', 'wght@700;800;900', 'skew', 800], ['Encode Sans Expanded', '', 'skew', 900],
  ['Michroma', '', 'skew', 400], ['Russo One', '', 'skew', 400], ['Orbitron', 'wght@700;800;900', 'skew', 900],
  ['Krona One', '', 'skew', 400], ['Goldman', 'wght@700', 'skew', 700], ['Audiowide', '', 'skew', 400],
  ['Lexend', 'wght@700;800;900', 'skew', 800], ['Sofia Sans', 'ital,wght@1,800;1,900', 'italic', 900],
  ['Bai Jamjuree', 'ital,wght@1,700', 'italic', 700], ['Titillium Web', 'ital,wght@1,700', 'italic', 700],
  ['Unbounded', 'wght@700;800;900', 'skew', 800], ['Syncopate', 'wght@700', 'skew', 700],
];
const fams = {}; for (const c of C) if (c[1]) fams[c[0]] = c[1];
const href = 'https://fonts.googleapis.com/css2?' + Object.entries(fams).map(([f, s]) => 'family=' + f.replace(/ /g, '+') + ':' + s).join('&') + '&' +
  C.filter(c => !fams[c[0]]).map(c => 'family=' + c[0].replace(/ /g, '+')).filter((v, i, a) => a.indexOf(v) === i).join('&') + '&display=block';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined, args: ['--ignore-certificate-errors'] });
const p = await b.newPage({ viewport: { width: 2400, height: 400 } });
const list = [];
for (const [i, c] of C.entries()) {
  const [fam, , st, w, wd] = c;
  for (const [tag, txt] of [['as', 'AUTO STYLING'], ['clv', 'CLV']]) {
    const css = `font-family:'${fam}';font-weight:${w};${st === 'italic' ? 'font-style:italic;' : 'transform:skewX(-14deg);'}${wd ? `font-variation-settings:'wdth' ${wd};font-stretch:${wd}%;` : ''}`;
    await p.setContent(`<link rel="stylesheet" href="${href}"><body style="margin:0;background:#fff"><div id="t" style="display:inline-block;padding:40px 80px;font-size:200px;line-height:1;white-space:nowrap;${css}">${txt}</div></body>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    const f = `${out}/${tag}-${i}.png`;
    await p.locator('#t').screenshot({ path: f });
    list.push({ f, tag, name: `${fam} ${w}${st === 'italic' ? 'i' : ' skew'}${wd ? ' wdth' + wd : ''}` });
  }
}
fs.writeFileSync(out + '/list.json', JSON.stringify(list, null, 1));
await b.close();
