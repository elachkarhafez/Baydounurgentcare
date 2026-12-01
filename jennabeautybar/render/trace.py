"""Trace the JENNA Beauty Bar logo into SVG parts.
Source: render/srcimg/logo-vagaro.png, a 2.78x close-up screenshot of the logo on
https://www.vagaro.com/jennabeautybar (the business's own Vagaro header image), 1543x778.
Parts: stem+leaves (purple-black), buds (lavender purple, 3 tones merged), J E N N A,
Beauty Bar letters, the two rules. Writes render/parts.json and render/debug.png.
"""
import cv2, numpy as np, subprocess, json, re, os, tempfile
here=os.path.dirname(os.path.abspath(__file__))
im=cv2.imread(os.path.join(here,'srcimg/logo-vagaro.png'))
S=2
im=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4)
im=cv2.bilateralFilter(im,7,40,7)
H,W=im.shape[:2]
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
ink=(im.min(axis=2)<150)
purple=ink&(hsv[...,1]>70)&(im[...,0].astype(int)>im[...,1].astype(int)+18)
dark=ink&~purple
k=np.ones((3,3),np.uint8)
def clean(m,op=1):
    m=m.astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,k,iterations=op)
    return m
purple=clean(purple); dark=clean(dark)
# split: sprig region is x < 300*S (source px) ; letters to the right
xs=300*S
sprig_dark=dark.copy(); sprig_dark[:,xs:]=0
letters=dark.copy(); letters[:,:xs]=0
# buds: close small gaps so each bud is a blob
buds=cv2.morphologyEx(purple,cv2.MORPH_CLOSE,k,iterations=1)
def trace(mask):
    with tempfile.TemporaryDirectory() as d:
        p=os.path.join(d,'m.pbm')
        cv2.imwrite(p,255-mask)
        out=subprocess.run(['potrace',p,'-s','--flat','-t','6','-a','1.0','-O','0.4','-o','-'],capture_output=True,text=True).stdout
    ds=re.findall(r'<path d="([^"]+)"',out,re.S)
    tr=re.search(r'<g transform="([^"]+)"',out).group(1)
    return ' '.join(x.replace('\n',' ') for x in ds), tr
parts={}
def comps(mask,minA=60):
    n,lab,st,cen=cv2.connectedComponentsWithStats(mask)
    return [(i,st[i]) for i in range(1,n) if st[i][4]>=minA]
# letters: big band y ~ 280..560 source, small band 560..720
big=letters.copy(); big[int(570*S):,:]=0
small=letters.copy(); small[:int(570*S),:]=0
bigc=sorted(comps(big,2000),key=lambda t:t[1][0])
print('big comps',len(bigc))
names=['J','E','N1','N2','A']
n,lab,st,_=cv2.connectedComponentsWithStats(big)
for nm,(i,s) in zip(names,bigc):
    parts[nm]=trace(((lab==i)*255).astype(np.uint8))+(tuple(int(v) for v in s[:4]),)
n,lab,st,_=cv2.connectedComponentsWithStats(small)
sc=sorted(comps(small,40),key=lambda t:t[1][0])
rules=[(i,s) for i,s in sc if s[2]>150*S and s[3]<12*S]
glyphs=[(i,s) for i,s in sc if not (s[2]>150*S and s[3]<12*S)]
print('rules',len(rules),'glyph comps',len(glyphs))
for j,(i,s) in enumerate(rules):
    parts['rule%d'%j]=trace(((lab==i)*255).astype(np.uint8))+(tuple(int(v) for v in s[:4]),)
# group glyph comps into letters by x overlap (i dots etc. none here)
for j,(i,s) in enumerate(glyphs):
    parts['bb%02d'%j]=trace(((lab==i)*255).astype(np.uint8))+(tuple(int(v) for v in s[:4]),)
parts['stem']=trace(sprig_dark)+((0,0,xs,H),)
# buds individually, bottom to top for the bloom
n,lab,st,_=cv2.connectedComponentsWithStats(buds)
bc=sorted(comps(buds,30),key=lambda t:-(t[1][1]+t[1][3]))
print('buds',len(bc))
for j,(i,s) in enumerate(bc):
    parts['bud%02d'%j]=trace(((lab==i)*255).astype(np.uint8))+(tuple(int(v) for v in s[:4]),)
# bud highlight tones: light lavender pixels
light=purple.copy()*0
hl=(hsv[...,2]>150)&(purple>0)
parts['budlight']=trace(clean(hl,0))+((0,0,W,H),)
json.dump({'W':W,'H':H,'parts':parts},open(os.path.join(here,'parts.json'),'w'))
dbg=np.full((H,W,3),255,np.uint8)
dbg[sprig_dark>0]=(60,20,40); dbg[buds>0]=(140,60,110); dbg[letters>0]=(30,30,30)
cv2.imwrite(os.path.join(here,'debug.png'),cv2.resize(dbg,None,fx=.4,fy=.4))
print({k:len(v[0]) for k,v in parts.items()})
