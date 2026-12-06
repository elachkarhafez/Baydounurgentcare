#!/bin/bash
# Builds asfourkhoury/media from his own public reels (covers + video from the post embeds, saved by brand.mjs and curl).
# Usage: bash asfourkhoury/render/src/media.sh <brief img dir> <reel mp4 dir> <site media dir>
set -e
IMG="$1"; VID="$2"; OUT="$3"
mkdir -p "$OUT"
F="ffmpeg -nostdin -v error -y"
# reel covers (1125x2000 / 720x1280) -> clean 3:4 crops, 600x800
n=1
for f in "$IMG"/post-0*.jpg; do
  $F -i "$f" -vf "crop=iw:iw*4/3:0:(ih-iw*4/3)*0.42,scale=600:800" -q:v 80 "$OUT/cover-$n.webp"
  n=$((n+1))
done
# frames from the reels (720x1280) -> 3:4 crops, 600x800. name video time yfrac
while read name v t y; do
  [ -z "$name" ] && continue
  $F -ss "$t" -i "$VID/$v.mp4" -frames:v 1 -vf "crop=720:960:0:(1280-960)*$y,scale=600:800" -q:v 82 "$OUT/$name.webp"
done <<'EOF'
hero v2 24.4 0.25
step-1 v1 13 0.35
step-2 v1 17 0.35
step-3 v1 25 0.3
step-4 v1 30 0.3
step-5 v1 33 0.3
EOF
# 6 s muted clips for the scene player, 3:4, 480x640
while read n v t y; do
  [ -z "$n" ] && continue
  $F -ss "$t" -t 6 -i "$VID/$v.mp4" -an -vf "crop=720:960:0:(1280-960)*$y,scale=480:640,fps=30" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 30 -preset slow -movflags +faststart "$OUT/clip-$n.mp4"
  $F -ss "$t" -i "$VID/$v.mp4" -frames:v 1 -vf "crop=720:960:0:(1280-960)*$y,scale=480:640" -q:v 78 "$OUT/clip-$n.webp"
done <<'EOF'
1 v1 26 0.3
2 v2 18.5 0.25
3 v3 6 0.35
4 v4 21 0.12
5 v5 3 0.2
6 v6 30 0.35
EOF
ls -la "$OUT"
# his call (whistle, then "ASFOUR") from the top of reel v2, for the intro: media/asfour-call.mp3
# ffmpeg -ss 0.04 -t 1.68 -i "$VID/v2.mp4" -vn -af "afade=t=out:st=1.45:d=0.23,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 44100 -ac 1 -c:a libmp3lame -b:a 96k "$OUT/asfour-call.mp3"
