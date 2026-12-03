import json, base64, io, pathlib
from PIL import Image
import cairosvg
here = pathlib.Path(__file__).parent; site = here.parent
p = json.loads((here/'parts.json').read_text())
def uri(path, w, h, pos=(0.5,0.4)):
    im = Image.open(path).convert('RGB'); sw, sh = im.size; r = max(w/sw, h/sh)
    im = im.resize((round(sw*r), round(sh*r)), Image.LANCZOS)
    x = round((im.width-w)*pos[0]); y = round((im.height-h)*pos[1]); im = im.crop((x,y,x+w,y+h))
    b = io.BytesIO(); im.save(b,'JPEG',quality=90); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
font = base64.b64encode((site/'media/montserrat.woff2').read_bytes()).decode()
sign = uri(site/'media/sign.webp', 520, 300, (0.5,0.3)); team = uri(site/'media/team.webp', 520, 230, (0.5,0.4))
logo = f'<path d="{p["tooth"]["d"]}" fill="none" stroke="#fff" stroke-width="{p["tooth"]["sw"]}" stroke-linecap="round" stroke-linejoin="round"/>' + ''.join(f'<path d="{x["d"]}" fill="#fff" fill-rule="evenodd"/>' for x in p['big']+p['small'])
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
<style>@font-face{{font-family:M;src:url(data:font/woff2;base64,{font})}} text{{font-family:MontW700}}</style>
<defs><clipPath id="a"><rect x="640" y="40" width="520" height="300" rx="22"/></clipPath><clipPath id="b"><rect x="640" y="360" width="520" height="230" rx="22"/></clipPath></defs>
<rect width="1200" height="630" fill="#013936"/>
<g transform="translate(56,58) scale(0.62)">{logo}</g>
<text x="56" y="250" fill="#fff" font-size="50" font-family="MontW700">Family dentist</text>
<text x="56" y="310" fill="#fff" font-size="50" font-family="MontW700">on Ford Road</text>
<text x="56" y="370" fill="#7FD3CD" font-size="50" font-family="MontW700">since the 1970s</text>
<rect x="56" y="420" width="540" height="96" rx="16" fill="#0042B0"/>
<text x="82" y="460" fill="#fff" font-size="24" font-family="MontW600">New patient visit</text>
<text x="82" y="494" fill="#DCE6FA" font-size="21" font-family="MontW500">Exam, full X-rays &amp; cleaning</text>
<text x="570" y="485" fill="#fff" font-size="46" font-family="MontW800" text-anchor="end">$179</text>
<text x="56" y="574" fill="#BFD8D6" font-size="24" font-family="MontW600">23919 Ford Rd, Dearborn, MI</text>
<image x="640" y="40" width="520" height="300" xlink:href="{sign}" clip-path="url(#a)"/>
<image x="640" y="360" width="520" height="230" xlink:href="{team}" clip-path="url(#b)"/>
</svg>'''
(here/'og.svg').write_text(svg)
png = cairosvg.svg2png(bytestring=svg.encode(), output_width=1200, output_height=630)
Image.open(io.BytesIO(png)).convert('RGB').save(site/'media/og.jpg', 'JPEG', quality=86, optimize=True)
# apple touch icon from favicon
ic = cairosvg.svg2png(url=str(site/'favicon.svg'), output_width=180, output_height=180)
Image.open(io.BytesIO(ic)).convert('RGB').save(site/'apple-touch-icon.png')
print('ok')
