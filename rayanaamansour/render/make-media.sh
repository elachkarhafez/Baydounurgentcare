#!/bin/bash
# make-media.sh <research dir>: builds ../media from her public post embeds (reel files in <dir>/vid, photos in <dir>/brief/img)
set -e
SRC="$1"
OUT="$(cd "$(dirname "$0")/.." && pwd)/media"
mkdir -p "$OUT/hooks" "$OUT/photos"
V="$SRC/vid"; I="$SRC/brief/img"

# hook clips: id code start duration
while read -r id code ss t; do
  [ -z "$id" ] && continue
  ffmpeg -nostdin -v error -y -ss "$ss" -t "$t" -i "$V/$code.mp4" -vf "scale=432:768:flags=lanczos,fps=30" -c:v libx264 -profile:v main -crf 29 -preset slow -pix_fmt yuv420p -c:a aac -b:a 72k -ac 1 -movflags +faststart "$OUT/hooks/$id.mp4"
  ffmpeg -nostdin -v error -y -ss 0.15 -i "$OUT/hooks/$id.mp4" -frames:v 1 -vf "scale=432:768" -q:v 80 "$OUT/hooks/$id.webp"
done <<'EOF'
thesis DgaW4CUo1cK 0 4.6
blocks DgiTHnehcq- 0 5.4
toters DgPf0IBM4my 0 4.6
klea DgXyOlxhnHe 19.6 4.4
amari DgIcSm9BhHk 0 4.8
superbowl DgLBJfFBIcd 0 5.4
salon DgNFedFR7ax 0 5
glam DMf3jfAMC4R 0 5
saleh DLxQhV0Nb92 0 5
EOF

# hero montage: one muted file, 1.1 s per cut
L="$SRC/hero-list.txt"; : > "$L"; k=0
while read -r code ss; do
  [ -z "$code" ] && continue
  ffmpeg -nostdin -v error -y -ss "$ss" -t 1.1 -i "$V/$code.mp4" -an -vf "scale=360:640:flags=lanczos,fps=30" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p "$SRC/cut$k.mp4"
  echo "file '$SRC/cut$k.mp4'" >> "$L"; k=$((k+1))
done <<'EOF'
DgaW4CUo1cK 0.4
DgiTHnehcq- 0.6
DgPf0IBM4my 1.6
DgXyOlxhnHe 22.2
DgIcSm9BhHk 2.3
DgLBJfFBIcd 4.3
DgNFedFR7ax 1.2
DMf3jfAMC4R 2.6
DLxQhV0Nb92 1.0
EOF
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$L" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart "$OUT/hero.mp4"
ffmpeg -nostdin -v error -y -ss 0.3 -i "$OUT/hero.mp4" -frames:v 1 -q:v 80 "$OUT/hero.webp"

# editorial photos, shown whole
ffmpeg -nostdin -v error -y -i "$I/post-03-DL9-5zFoWJE.jpg" -vf "scale=900:-2:flags=lanczos" -c:v libwebp -quality 80 "$OUT/photos/pearls.webp"
ffmpeg -nostdin -v error -y -i "$I/post-03-DL9-5zFoWJE-3.jpg" -vf "scale=900:-2:flags=lanczos" -c:v libwebp -quality 80 "$OUT/photos/eye.webp"
ffmpeg -nostdin -v error -y -i "$I/post-07-DgUkU90EWkl.jpg" -vf "scale=900:-2:flags=lanczos" -c:v libwebp -quality 80 "$OUT/photos/bows.webp"
ffmpeg -nostdin -v error -y -i "$I/post-10-DgM-MqWx2IQ.jpg" -vf "scale=432:-2:flags=lanczos" -c:v libwebp -quality 80 "$OUT/hooks/youmi.webp"
ls -la "$OUT" "$OUT/hooks" "$OUT/photos"
