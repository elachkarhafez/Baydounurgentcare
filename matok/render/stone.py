# Flagstone wall tile from the Matok facade (irregular grey stone, dark joints). Periodic Voronoi, 320x320.
import random, numpy as np
from scipy.spatial import Voronoi
random.seed(11); W=320; N=52
pts=[(random.uniform(0,W),random.uniform(0,W)) for _ in range(N)]
allp=[];own=[]
for dx in (-W,0,W):
  for dy in (-W,0,W):
    for i,(x,y) in enumerate(pts): allp.append((x+dx,y+dy)); own.append((dx,dy))
vor=Voronoi(np.array(allp))
cols=['#5e636a','#54595f','#676b71','#5a5f66','#62666c','#4f5359','#6b6f74']
out=[]
for k,(dx,dy) in enumerate(own):
  if (dx,dy)!=(0,0): continue
  reg=vor.regions[vor.point_region[k]]
  if -1 in reg or not reg: continue
  poly=np.array([vor.vertices[v] for v in reg]); c=poly.mean(0)
  poly=c+(poly-c)*0.93  # joint gap
  # jitter corners slightly so stones are not perfect polygons
  poly=poly+np.array([[random.uniform(-1.2,1.2),random.uniform(-1.2,1.2)] for _ in poly])
  col=random.choice(cols)
  for sx in (-W,0,W):
    for sy in (-W,0,W):
      q=poly+np.array([sx,sy])
      if q[:,0].max()<0 or q[:,0].min()>W or q[:,1].max()<0 or q[:,1].min()>W: continue
      d='M'+' '.join('%d %d'%(round(x),round(y)) for x,y in q)+'Z'
      out.append('<path fill="%s" d="%s"/>'%(col,d))
svg='<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"><rect width="%d" height="%d" fill="#2c2f35"/>%s</svg>'%(W,W,W,W,W,W,''.join(out))
open('/Users/hafezelachkar/client-sites/Baydounurgentcare/matok/media/stone.svg','w').write(svg)
print(len(svg))
