#!/bin/bash
# Builds media/ from her public post embeds (covers) and the two public reel files.
# Usage: bash make-media.sh <brief/img dir> <video dir>
set -e
IMG="$1"; VID="$2"
OUT="$(cd "$(dirname "$0")/.." && pwd)/media"
mkdir -p "$OUT/covers" "$OUT/reels" "$OUT/ch" "$OUT/tmp"
cv() { convert "$IMG/$1" -resize 540x960^ -gravity center -extent 540x960 -quality 80 "$OUT/covers/$2.webp"; }
cv post-01-DgkugBUAVIx.jpg crunchyz
cv post-02-DgXKA-pORP3.jpg angelina
cv post-03-DgSMos4Ou6u.jpg xndoughs
cv post-04-DgP59TEuaPD.jpg wittybun
cv post-05-DgKm35XOcul.jpg coffeepod
cv post-06-DgIMK9gulIe.jpg ohmygelato
# a reel cut into 3-second chapters: name src start1 start2 ...
cut() {
  name=$1; src=$2; shift 2; i=0; list="$OUT/tmp/$name.txt"; : > "$list"
  for s in "$@"; do
    ffmpeg -v error -y -ss "$s" -i "$src" -t 3 -an -vf "scale=480:854:force_original_aspect_ratio=increase,crop=480:854,fps=30" \
      -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p "$OUT/tmp/$name-$i.mp4"
    ffmpeg -v error -y -ss "$s" -i "$src" -frames:v 1 -vf "scale=160:284:force_original_aspect_ratio=increase,crop=160:284" -q:v 3 "$OUT/tmp/$name-$i.png"
    convert "$OUT/tmp/$name-$i.png" -quality 72 "$OUT/ch/$name-$i.webp"
    echo "file '$OUT/tmp/$name-$i.mp4'" >> "$list"; i=$((i+1))
  done
  ffmpeg -v error -y -f concat -safe 0 -i "$list" -c copy -movflags +faststart "$OUT/reels/$name.mp4"
  ffmpeg -v error -y -ss 0.2 -i "$OUT/reels/$name.mp4" -frames:v 1 -q:v 4 "$OUT/reels/$name.jpg"
}
cut crunchyz "$VID/DgkugBUAVIx.mp4" 0.4 5.6 13.2 19.6 22.0 39.0
cut xndoughs "$VID/DgSMos4Ou6u.mp4" 0.5 33 9.5 103.5 124 139
rm -rf "$OUT/tmp"
ls -la "$OUT/reels" "$OUT/covers"
