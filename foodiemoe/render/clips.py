"""Cut the chapter clips and the hero montage from his public reels (downloaded from the post embeds' video URLs).
Run: /usr/bin/python3 -I clips.py <dir with <code>.mp4 and brief/img covers> <site>/media
Each chapter clip: 5.5 s, 3:4 centre crop, 480x640, muted, H.264 + a poster frame (webp)."""
import os, subprocess, sys

src, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(os.path.join(out, 'ch'), exist_ok=True)
CH = {
    'crunchyz': ('Dgkm8e2ORxX', 9.5),
    'papasmia': ('DgiF5b4OEog', 12.0),
    'chicas': ('Df99if2x9wT', 6.5),
    'marvellous': ('Dfzmf2BRL_Y', 0.2),
    'jads': ('Dfr7vxLxOcP', 22.0),
    'fooddistrict': ('DfpfLPHR39t', 2.0),
    'sama': ('DfkHK6-O8lr', 10.0),
    'tamour': ('DfhlI9mt2kh', 0.5),
    'blaze': ('DfXL6kluiuj', 12.0),
    'crispycloud': ('DfPuidUBMx6', 24.0),
}
VF = 'crop=iw:iw*4/3:0:(ih-iw*4/3)/2,scale=480:640:flags=lanczos,fps=24'
ENC = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '31', '-pix_fmt', 'yuv420p', '-profile:v', 'main', '-movflags', '+faststart', '-an']


def run(a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + a, check=True)


for name, (code, t) in CH.items():
    v = os.path.join(src, 'vids', code + '.mp4')
    run(['-ss', str(t), '-i', v, '-t', '5.5', '-vf', VF] + ENC + [os.path.join(out, 'ch', name + '.mp4')])
    run(['-ss', str(t + .4), '-i', v, '-frames:v', '1', '-vf', VF.replace(',fps=24', ''), '-c:v', 'libwebp', '-quality', '72', os.path.join(out, 'ch', name + '.webp')])

# the corn dog reel has no public video file: its cover only
run(['-i', os.path.join(src, 'brief/img/post-05-DfzZeMhoS3O.jpg'), '-vf', VF.replace(',fps=24', ''), '-c:v', 'libwebp', '-quality', '74', os.path.join(out, 'ch', 'corndog.webp')])

# hero montage: five 1.4 s cuts, back to back (cut times are multiples of 1.4 s; site.js pixelates around them)
CUTS = [('Dgkm8e2ORxX', 10.2), ('DgiF5b4OEog', 12.6), ('Dfzmf2BRL_Y', 0.4), ('Df99if2x9wT', 7.4), ('DfXL6kluiuj', 13.0)]
parts = []
for k, (code, t) in enumerate(CUTS):
    f = os.path.join(out, '_cut%d.mp4' % k)
    run(['-ss', str(t), '-i', os.path.join(src, 'vids', code + '.mp4'), '-t', '1.4', '-vf', VF] + ENC + [f])
    parts.append(f)
lst = os.path.join(out, '_list.txt')
open(lst, 'w').write(''.join("file '%s'\n" % p for p in parts))
run(['-f', 'concat', '-safe', '0', '-i', lst] + ['-vf', 'fps=24'] + ENC + [os.path.join(out, 'hero.mp4')])
run(['-ss', '0.3', '-i', os.path.join(out, 'hero.mp4'), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '74', os.path.join(out, 'hero.webp')])
for p in parts + [lst]:
    os.remove(p)
print('done')
