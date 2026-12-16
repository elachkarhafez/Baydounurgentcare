#!/bin/bash
# Final panoramas -> web: 4096x2048 for the immersive view, 2048x1024 for the hero window and first paint.
cd "$(dirname "$0")/.."
for f in render/out/pano-*.png; do
  id=$(basename "$f" .png); id=${id#pano-}
  ffmpeg -loglevel error -y -i "$f" -c:v libwebp -quality 82 -compression_level 6 media/pano/$id-4k.webp
  ffmpeg -loglevel error -y -i "$f" -vf scale=2048:1024:flags=lanczos -c:v libwebp -quality 80 media/pano/$id-2k.webp
done
ls -la media/pano
