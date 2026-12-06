"""Cuts the page media from her public reels (downloaded from the public post embeds) and their covers.
  covers  media/covers/<code>.jpg   her real reel covers, whole, 540x960
  clips   media/clips/<code>.mp4    4 s silent 3:4 loops for the hero deck (480x640), poster media/clips/<code>.jpg
  reels   media/reels/<code>.mp4    the first 20 s with sound for the reel viewer (540x960)
Run: /usr/bin/python3 -I render/src/media.py <dir with the reel mp4s> <dir with post-NN-<code>.jpg covers>"""
import os, subprocess, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
vids, covers = sys.argv[1], sys.argv[2]
# code: clip start (s)
CLIPS = {'DgcZ2m_NHPR': 0.3, 'DgUsFp1NKOj': 9.0, 'DgaCdP9Ntge': 0.2, 'Dge5wmGtMzT': 0.5, 'DgQcMRzNJrK': 0.2, 'Dgj9igoqPEP': 0.2}
M = lambda *p: os.path.join(SITE, 'media', *p)
for d in ('covers', 'clips', 'reels'):
    os.makedirs(M(d), exist_ok=True)
run = lambda a: subprocess.run(['ffmpeg', '-v', 'error', '-y'] + a, check=True)
for code, ss in CLIPS.items():
    src = os.path.join(vids, code + '.mp4')
    cov = glob.glob(os.path.join(covers, '*' + code + '.jpg'))[0]
    run(['-i', cov, '-vf', 'scale=540:960:force_original_aspect_ratio=increase,crop=540:960', '-q:v', '4', M('covers', code + '.jpg')])
    run(['-ss', str(ss), '-t', '4', '-i', src, '-an', '-vf', 'crop=iw:iw*4/3:0:ih*0.25,scale=480:640,fps=30', '-c:v', 'libx264',
         '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-profile:v', 'main', '-movflags', '+faststart', M('clips', code + '.mp4')])
    run(['-ss', str(ss + 0.05), '-i', src, '-frames:v', '1', '-vf', 'crop=iw:iw*4/3:0:ih*0.25,scale=480:640', '-q:v', '5', M('clips', code + '.jpg')])
    run(['-t', '20', '-i', src, '-vf', 'scale=540:960', '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-pix_fmt', 'yuv420p',
         '-profile:v', 'main', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', M('reels', code + '.mp4')])
    print(code, 'ok')
