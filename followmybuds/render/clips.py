"""Cut the square hero clips, their posters, the 3:4 covers and the 'how he shoots' stills from his public reels.
Run: /usr/bin/python3 -I render/clips.py <dir with the reel mp4s + cover jpgs>   (from followmybuds/)
Reels come from his public post embeds (video URL + cover image), saved as <code>.mp4 and post-NN-<code>.jpg."""
import os, sys, subprocess, glob
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1]
OUT = os.path.join(HERE, '..', 'media')
os.makedirs(os.path.join(OUT, 'clips'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'covers'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'stills'), exist_ok=True)

# id, shortcode, start s, length s, slow-down, crop top (px of 1280), cover crop top (px of 960)
CLIPS = [
    ('wittybun', 'DgaLTSjOFGc', 0, 2.2, 1.35, 300, 60),
    ('olivera', 'DgNRiv7uwyF', 8.3, 2.6, 1.1, 280, 120),
    ('dipndip', 'DgKoAn2OP9k', 0, 2.6, 1.15, 300, 140),
    ('sashimi', 'Df94bvUu2U8', 0, 3.0, 1.0, 260, 160),
    ('kahwet60', 'Df4syfXO2V0', 0, 1.9, 1.55, 280, 120),
    ('alabdallah', 'DfpPXt9Orpy', 0, 3.2, 1.0, 280, 160),
]
STILLS = [('spread', 'DfpPXt9Orpy', 2.2), ('hand', 'Df94bvUu2U8', 1.6), ('watch', 'DgaLTSjOFGc', 1.15)]


def run(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


for cid, code, ss, t, slow, top, ctop in CLIPS:
    mp4 = os.path.join(SRC, code + '.mp4')
    out = os.path.join(OUT, 'clips', cid + '.mp4')
    run('-ss', str(ss), '-t', str(t), '-i', mp4, '-an', '-vf', f'setpts={slow}*PTS,crop=720:720:0:{top},scale=540:540,fps=30',
        '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '29', '-preset', 'slow', '-movflags', '+faststart', out)
    run('-i', out, '-frames:v', '1', '-q:v', '4', os.path.join(OUT, 'clips', cid + '.jpg'))
    cover = glob.glob(os.path.join(SRC, f'post-*-{code}.jpg'))[0]
    run('-i', cover, '-vf', f'crop=540:720:0:{ctop}', '-q:v', '4', os.path.join(OUT, 'covers', cid + '.jpg'))
for sid, code, at in STILLS:
    run('-ss', str(at), '-i', os.path.join(SRC, code + '.mp4'), '-frames:v', '1', '-vf', 'crop=720:960:0:160,scale=540:720', '-q:v', '4',
        os.path.join(OUT, 'stills', sid + '.jpg'))
for f in sorted(glob.glob(os.path.join(OUT, '*', '*'))):
    print(os.path.relpath(f, OUT), os.path.getsize(f) // 1024, 'KB')
