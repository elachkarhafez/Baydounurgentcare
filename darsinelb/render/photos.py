"""Their own photos, resized whole (no cut-outs). Sources: the item photos and banner on their menu page
(godigital.stepone.live/darsine) and their public Instagram posts. Run with the scratch dir as argv[1]."""
import sys, os, json
from PIL import Image
S = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(os.path.dirname(HERE), 'media')
menu = json.load(open(os.path.join(S, 'web/menu.json')))[0]
for sec in menu:
    for c in sec['categories']:
        for it in c['items']:
            src = os.path.join(S, 'items/%d.webp' % it['id'])
            if not os.path.exists(src): continue
            im = Image.open(src).convert('RGB')
            if sec['name'] == 'Plat du Jour':
                im.resize((720, 720), Image.LANCZOS).save(os.path.join(M, 'plat/%d.webp' % it['id']), quality=80, method=6)
            im.resize((360, 360), Image.LANCZOS).save(os.path.join(M, 'menu/%d.webp' % it['id']), quality=74, method=6)
def save(src, out, box=None, w=None, q=80):
    im = Image.open(os.path.join(S, src)).convert('RGB')
    if box: im = im.crop(box)
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(M, out), quality=q, method=6); print(out, im.size)
save('items/_hero.webp', 'table.webp', w=1290, q=78)                           # their menu-page banner, whole
save('brief/img/post-03-DdYjEvcMkCg.jpg', 'combo.webp')                        # family combo post, whole 4:5
save('brief/img/post-01-DcgTiQiMrBu.jpg', 'preorder.webp')                     # Toters pre-order post, whole 4:5
save('brief/img/post-09-DgcV_tTsvhW.jpg', 'joe.webp', box=(0, 300, 720, 1260), w=720)   # reel cover, 3:4 rectangle crop
save('brief/img/post-12-DgCRzArsckT.jpg', 'terrace.webp', box=(0, 1320, 1284, 2283), w=1100) # reel cover, 4:3 rectangle crop
