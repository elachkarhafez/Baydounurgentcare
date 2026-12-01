"""Assemble parts.json into media/logo.svg (full lockup) and render/logo-inline.svg (ids for the intro)."""
import json,os
here=os.path.dirname(os.path.abspath(__file__))
P=json.load(open(os.path.join(here,'parts.json')))
W,H=P['W'],P['H']; parts=P['parts']
# content bbox
xs=[];ys=[]
for k,(d,tr,bb) in parts.items():
    if k in('stem','budlight'): continue
    x,y,w,h=bb; xs+=[x,x+w]; ys+=[y,y+h]
stem=parts['stem']
x0=min(xs)-60; y0=min(ys)-30; x1=max(xs)+20; y1=max(ys)+30
x0=max(0,min(x0,40)); 
vb=f"{x0} {y0} {x1-x0} {y1-y0}"
tr=stem[1]
INK='#151116'; STEM='#1d1322'; BUD='#5a3577'; HL='#9d78b4'
def g(cls,keys,fill,wrap=False):
    if wrap:
        return ''.join(f'<g class="p {cls}" data-k="{k}"><path transform="{tr}" pathLength="1" d="{parts[k][0]}" fill="{fill}"/></g>' for k in keys)
    return ''.join(f'<path class="{cls}" data-k="{k}" d="{parts[k][0]}" fill="{fill}"/>' for k in keys)
buds=sorted(k for k in parts if k.startswith('bud') and k!='budlight')
bb=sorted(k for k in parts if k.startswith('bb'))
inner=(f'<g transform="{tr}">'
 f'<g class="lg-stem">{g("stem",["stem"],STEM)}</g>'
 f'<g class="lg-buds">{g("bud",buds,BUD)}</g>'
 f'<g class="lg-hl">{g("hl",["budlight"],HL)}</g>'
 f'<g class="lg-big">{g("big",["J","E","N1","N2","A"],INK)}</g>'
 f'<g class="lg-rules">{g("rule",["rule0","rule1"],INK)}</g>'
 f'<g class="lg-bb">{g("bb",bb,INK)}</g>'
 '</g>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{inner}</svg>'
open(os.path.join(here,'..','media','logo.svg'),'w').write(svg)
inl=(f'<svg class="lg" viewBox="{vb}" aria-hidden="true">'
 + g("stem",["stem"],STEM,1) + g("bud",buds,BUD,1) + g("hl",["budlight"],HL,1)
 + g("big",["J","E","N1","N2","A"],INK,1) + g("rule",["rule0","rule1"],INK,1) + g("bb",bb,INK,1) + '</svg>')
open(os.path.join(here,'logo-inline.svg'),'w').write(inl)
# mark only (sprig) for favicon / nav
sx=[];sy=[]
for k in ['stem']+buds:
    pass
fav=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {y0-40} {620} {y1-y0+80}"><rect x="-200" y="{y0-400}" width="1200" height="2400" fill="#f7f3ef"/><g transform="{tr}">{g("stem",["stem"],STEM)}{g("bud",buds,BUD)}{g("hl",["budlight"],HL)}</g></svg>'
open(os.path.join(here,'..','favicon.svg'),'w').write(fav)
print(vb, len(svg))
# index.html = render/page.html with the inline logo dropped in
pg=open(os.path.join(here,'page.html')).read()
open(os.path.join(here,'..','index.html'),'w').write(pg.replace('<!--LOGO-->',open(os.path.join(here,'logo-inline.svg')).read()))
