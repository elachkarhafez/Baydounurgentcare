# Builds index.html from tpl.html: inlines the MATOK letters traced from their logo (render/wordmark.json, kit/prime/trace.py).
# Keeps the absolute og/twitter/canonical tags that kit/og/card.mjs wrote into index.html. Also writes render/wordmark.svg for og.html.
import json, os, re
H=os.path.dirname(os.path.abspath(__file__)); IDX=os.path.join(H,'..','index.html')
d=json.load(open(os.path.join(H,'wordmark.json')))
def _r(m):
  v=('%.1f'%float(m.group(0))).rstrip('0').rstrip('.')
  v=v.replace('0.','.',1) if v.startswith('0.') else (v.replace('-0.','-.',1) if v.startswith('-0.') else v)
  return v if v not in ('-0','') else '0'
for p in d['parts']: p['d']=re.sub(r'-?\d+\.\d+',_r,p['d'])
defs=''.join('<path id="wm%d" pathLength="1" d="%s"/>'%(i,p['d']) for i,p in enumerate(d['parts']))
uses=''.join('<use href="#wm%d"/>'%i for i in range(len(d['parts'])))
t=open(os.path.join(H,'tpl.html')).read()
t=t.replace('<!--WORDMARK-->',defs).replace('<!--USES-->',uses).replace('VIEWBOX','16 10 978 176')
if os.path.exists(IDX):
  old=open(IDX).read()
  keep=re.findall(r'<meta (?:property|name)="(?:og|twitter):[^"]+" content="[^"]*">|<link rel="(?:canonical|apple-touch-icon)"[^>]*>',old)
  if any('og:url' in k for k in keep):
    t=re.sub(r'\n?<meta (property|name)="(og:[a-z:_]+|twitter:[a-z:_]+)" content="[^"]*">','',t)
    t=t.replace('<meta name="theme-color"','\n'.join(keep)+'\n<meta name="theme-color"',1)
open(IDX,'w').write(t)
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 10 978 176"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe0bb"/><stop offset=".35" stop-color="#efb673"/><stop offset=".75" stop-color="#e09a4a"/><stop offset="1" stop-color="#f4c98f"/></linearGradient></defs><g fill="url(#g)">'+''.join('<path d="%s"/>'%p['d'] for p in d['parts'])+'</g></svg>'
open(os.path.join(H,'wordmark.svg'),'w').write(svg)
print('index.html',len(t))
