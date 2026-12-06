"""Builds ../media from the research downloads (scratch dir passed as argv[1]).
Reels: their own Instagram reels Dd9CPetqEBE (charcoal, boneless thighs) and DgksrL5i7mX (new Dora branch).
Branch photos: alabdalla.org homepage branch cards (abdallahcorporate.koeinbeta.com/content/uploads/images/...)."""
import os, sys, subprocess
S = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(os.path.dirname(HERE), 'media')
os.makedirs(os.path.join(M, 'br'), exist_ok=True)

def run(*a):
    subprocess.run(a, check=True)

# hero: coals catching and flames, no text overlay (2.6 s to 11.2 s of the reel)
run('ffmpeg', '-v', 'error', '-y', '-ss', '2.6', '-t', '8.4', '-i', f'{S}/dl/Dd9CPetqEBE.mp4', '-an', '-vf', 'scale=540:-2,fps=30',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{M}/fire.mp4')
run('ffmpeg', '-v', 'error', '-y', '-ss', '4.4', '-i', f'{S}/dl/Dd9CPetqEBE.mp4', '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '4', f'{M}/fire.jpg')
# grill clip: chicken over the coals at the new Dora branch
run('ffmpeg', '-v', 'error', '-y', '-ss', '17.2', '-t', '5', '-i', f'{S}/dl/DgksrL5i7mX.mp4', '-an', '-vf', 'scale=480:-2,fps=30',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{M}/grill.mp4')
run('ffmpeg', '-v', 'error', '-y', '-ss', '18.5', '-i', f'{S}/dl/DgksrL5i7mX.mp4', '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '4', f'{M}/grill.jpg')
# thighs: the boneless thighs headline frame from the same reel (their type, whole frame)
run('ffmpeg', '-v', 'error', '-y', '-ss', '19.6', '-i', f'{S}/dl/Dd9CPetqEBE.mp4', '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '4', f'{M}/thighs.jpg')

photos = {
    'toum.jpg': f'{S}/brief2/img/post-05-DgXotlVAcV_.jpg',
    'salad.jpg': f'{S}/brief2/img/post-03-DgfNCgyCQkg.jpg',
    'platter.png': f'{S}/brief2/img/site-03.png',
}
for out, src in photos.items():
    run('convert', src, '-resize', '720x720>', '-strip', '-quality', '78', os.path.join(M, os.path.splitext(out)[0] + '.webp'))

branches = {
    'ghazir': '2.jpg', 'batroun': '791~1.jpg', 'zalka': 'DSC02460-copy-(1).jpg', 'hamra': '870~1.jpg',
    'centro': '86aa16a0-9423-43b1-bdb5-6078e6bbf660.jpg', 'riak': 'Riak1.jpeg', 'chtaura': 'Chtoura.jpg',
    'ghaziyeh': 'b377bc51-9448-4956-ac58-d41e0c87ea88.jpg', 'tyre': 'Tyre-new.jpg', 'zebdine': 'Zebdeen.jpg',
    'furn': '013~2.jpg', 'zouk': '681~1.jpg',
}
for key, f in branches.items():
    run('convert', f'{S}/dl/br-{f}', '-auto-orient', '-resize', '720x480^', '-gravity', 'center', '-extent', '720x480', '-strip', '-quality', '74', f'{M}/br/{key}.webp')
# the Arabic sign from their Monty Pay post, cropped to the sign only
run('convert', f'{S}/brief2/img/post-12-DfZzCI3qkXs.jpg', '-crop', '344x430+84+210', '+repage', '-strip', '-quality', '80', f'{M}/sign.webp')
# Batroun: cropped to the sign above the counter so no customers (children were in the full frame) are shown
run('convert', f'{S}/dl/br-791~1.jpg', '-crop', '1470x980+900+0', '+repage', '-resize', '720x480', '-strip', '-quality', '74', f'{M}/br/batroun.webp')
run('convert', f'{S}/brief2/img/post-04-DgaKbXwg1d-.jpg', '-resize', '512x', '-strip', '-quality', '78', f'{M}/truck.webp')
run('convert', f'{M}/thighs.jpg', '-strip', '-quality', '80', f'{M}/thighs.webp'); os.remove(f'{M}/thighs.jpg')
print('ok')
