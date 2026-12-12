#!/bin/bash
# Builds media/ from render/src (their website images + public reels). Run from the site folder.
set -e
R=render/src/reels; V="-c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -an"
ffmpeg -v error -y -ss 7.0 -t 5.5 -i $R/DgqFxx7KiA0.mp4 -vf "scale=480:-2,fps=30" $V media/reel-a.mp4
ffmpeg -v error -y -ss 8.4 -t 4.0 -i $R/Dge9Dapq2RZ.mp4 -vf "scale=480:-2,fps=30" $V media/reel-b.mp4
ffmpeg -v error -y -ss 0.0 -t 4.5 -i $R/DgqFxx7KiA0.mp4 -vf "scale=480:-2,fps=30" $V media/reel-c.mp4
for x in a b c; do ffmpeg -v error -y -ss 0.4 -i media/reel-$x.mp4 -frames:v 1 -q:v 4 media/reel-$x.jpg; done
