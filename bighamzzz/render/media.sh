#!/bin/sh
# Media for the site, from his public reels (render/src/reels, from the public /embed/ pages) and reel covers.
set -e
cd "$(dirname "$0")"; S=${REELS:-src/reels}; M=../media   # REELS=<dir with the downloaded public reels> (not committed, 60 MB)
P=DhDuA2Rh-LX; U=Dg71fbQBaZJ; W=DgvosXIBplV
# hero montage: 540x540 square crops that keep his burned-in captions out of frame, 6 cuts, no audio
seg(){ ffmpeg -v error -y -ss $2 -t $3 -i $S/$1.mp4 -an -vf "crop=720:720:0:$4,scale=540:540,fps=30,setsar=1" -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p /tmp/bhseg$5.mp4; }
seg $P 3.0 3.0 150 1; seg $P 13.0 2.5 260 2; seg $U 1.0 3.0 340 3; seg $P 33.5 2.5 250 4; seg $W 4.0 3.0 140 5; seg $W 57.0 3.0 140 6
printf "file '/tmp/bhseg%s.mp4'\n" 1 2 3 4 5 6 > /tmp/bhlist.txt
ffmpeg -v error -y -f concat -safe 0 -i /tmp/bhlist.txt -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -movflags +faststart $M/hero.mp4
ffmpeg -v error -y -ss 0.5 -i $M/hero.mp4 -frames:v 1 -q:v 4 $M/hero.jpg
rm -f /tmp/bhseg*.mp4 /tmp/bhlist.txt
# sheet clips: 12 s of each reel at 360x640 with his own captions, no audio
clip(){ ffmpeg -v error -y -ss $2 -t 12 -i $S/$1.mp4 -an -vf "scale=360:640,fps=30" -c:v libx264 -crf 31 -preset slow -pix_fmt yuv420p -movflags +faststart $M/spots/$1.mp4; }
clip $P 2.5; clip $U 0; clip $W 3.5
# covers: 600 wide, whole frame
for f in src/post-*.jpg; do c=$(basename $f .jpg | sed 's/post-0[0-9]-//'); ffmpeg -v error -y -i $f -vf scale=600:-2 -q:v 5 $M/spots/$c.jpg; done
# caption-builder still: him greeting at Paisano's (frame 4.6 s), square, captions out of frame
ffmpeg -v error -y -ss 4.6 -i $S/$P.mp4 -frames:v 1 -vf "crop=720:720:0:150,scale=600:600" -q:v 4 $M/hey.jpg
ls -la $M $M/spots
