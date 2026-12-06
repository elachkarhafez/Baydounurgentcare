#!/bin/bash
# Builds stevestephan/media from his own public posts (reel video + photos from the post embeds, saved by brand.mjs and curl).
# Usage: bash stevestephan/render/src/media.sh <brief img dir> <reel mp4 dir> <site media dir>
# Reels are 720x1280. The burned-in caption box sits at y 190-245, so friend clips are cut 3:4 from y 260 down and the
# page sets the caption box itself in live type.
set -e
IMG="$1"; VID="$2"; OUT="$3"
mkdir -p "$OUT"
F="ffmpeg -nostdin -v error -y"
# photos (1080x1440, 3:4) -> 720x960
$F -i "$IMG/post-02-DgU9hnKM5CR.jpg" -vf "scale=720:960" -q:v 80 "$OUT/photo-norush.webp"
$F -i "$IMG/post-03-DgLaBMxMnXu.jpg" -vf "scale=720:960" -q:v 80 "$OUT/photo-comfort.webp"
# short muted loops for the hero: name code start len y
while read n v t l y; do
  [ -z "$n" ] && continue
  $F -ss "$t" -t "$l" -i "$VID/$v.mp4" -an -vf "crop=720:960:0:$y,scale=480:640,fps=30" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 29 -preset slow -movflags +faststart "$OUT/loop-$n.mp4"
  $F -ss "$t" -i "$VID/$v.mp4" -frames:v 1 -vf "crop=720:960:0:$y,scale=480:640" -q:v 80 "$OUT/loop-$n.webp"
done <<'EOF'
dog DgistWOMa7V 8.6 4.6 274
plane DgF-kDQux4T 1.2 4.6 274
date DfvPlRdsXxP 5.0 4.6 274
store Df_-SNFsnqG 33.5 4.6 140
EOF
# longer clips with his sound for the friend sheets: name code start len y
while read n v t l y; do
  [ -z "$n" ] && continue
  $F -ss "$t" -t "$l" -i "$VID/$v.mp4" -vf "crop=720:960:0:$y,scale=480:640,fps=30" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 30 -preset slow -c:a aac -b:a 64k -ac 1 -movflags +faststart "$OUT/reel-$n.mp4"
  $F -ss "$t" -i "$VID/$v.mp4" -frames:v 1 -vf "crop=720:960:0:$y,scale=480:640" -q:v 80 "$OUT/reel-$n.webp"
done <<'EOF'
dog DgistWOMa7V 0 16 274
plane DgF-kDQux4T 0 15 274
date DfvPlRdsXxP 3.5 16 274
store Df_-SNFsnqG 33 16 140
EOF
ls -la "$OUT"
