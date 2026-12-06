"""Cuts her public reels into the clips and stills the page uses. Sources: the public post embeds that kit/research/brand.mjs
read (video files from Instagram's public embed, covers from the same). Run with the scratch folder that holds vid/ and brief/:
/usr/bin/python3 -I joeweemaroun/render/src/media.py <scratch>"""
import os, subprocess, sys, concurrent.futures as cf
S = sys.argv[1]
SITE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = os.path.join(SITE, 'media'); os.makedirs(os.path.join(M, 'r'), exist_ok=True)
ff = lambda *a: subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
V = lambda c: os.path.join(S, 'vid', c + '.mp4')
CROP = 'crop=720:960:0:{y},scale={w}:-2'
# code: (clip start s, crop y offset in the 720x1280 frame)
REELS = {
  'DgkWNxyNaS9': (1.5, 120), 'DgPb53exWdI': (2, 80), 'DgK2HgoNLG2': (1, 140), 'DgYMZ8RxNOy': (6, 140),
  'DgQaRwboElV': (1, 60), 'DgXCf_cxPHT': (1.5, 160), 'DgXouGQxkn0': (1, 150), 'DgYFEvdxgPh': (1, 120),
  'DgM4eaxRf3K': (1, 120), 'DgMtn9vRTCi': (1, 60), 'DgLMsXaRdoU': (1, 120),
}


def reel(code):
    st, y = REELS[code]
    out = os.path.join(M, 'r', code)
    ff('-ss', str(st), '-t', '8', '-i', V(code), '-vf', CROP.format(y=y, w=360) + ',fps=30', '-c:v', 'libx264', '-crf', '30',
       '-preset', 'veryfast', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', out + '.mp4')
    ff('-ss', str(st + .4), '-i', V(code), '-frames:v', '1', '-vf', CROP.format(y=y, w=480), '-q:v', '4', out + '.jpg')
    return code


with cf.ThreadPoolExecutor(6) as ex:
    for c in ex.map(reel, REELS):
        print('reel', c)

# hero: four cuts of her own reels in one silent loop (curls, cheese pull, brows, towel), 3:4
cuts = [('DgkWNxyNaS9', 2.2, 120), ('DgQaRwboElV', 1.2, 60), ('DgK2HgoNLG2', 1.4, 140), ('DgPb53exWdI', 2.4, 80)]
args, fl = [], []
for i, (c, st, y) in enumerate(cuts):
    args += ['-ss', str(st), '-t', '2.6', '-i', V(c)]
    fl.append(f'[{i}:v]crop=720:960:0:{y},scale=540:720,fps=30,setsar=1,setpts=PTS-STARTPTS[v{i}]')
fl.append(''.join(f'[v{i}]' for i in range(len(cuts))) + f'concat=n={len(cuts)}:v=1:a=0[o]')
ff(*args, '-filter_complex', ';'.join(fl), '-map', '[o]', '-c:v', 'libx264', '-crf', '29', '-preset', 'veryfast', '-profile:v', 'main',
   '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', os.path.join(M, 'hero.mp4'))
ff('-ss', '2.4', '-i', V('DgkWNxyNaS9'), '-frames:v', '1', '-vf', 'crop=720:960:0:120,scale=540:-2', '-q:v', '4', os.path.join(M, 'hero.jpg'))
# the POV cover has no public video: its cover image, whole, 9:16
ff('-i', os.path.join(S, 'brief/img/post-01-DglMzjdR-zv.jpg'), '-vf', 'scale=540:-2', '-q:v', '4', os.path.join(M, 'pov.jpg'))
print('hero + pov done')
