#!/bin/bash
# TV masters: records the three boards at 2160x3840, 60 fps, then writes 10-minute files (the 60 s loop x10).
# Same outputs as furonbayroot-tv/render/make-tv-videos.sh, but encoded with ffmpeg so it runs on Linux or macOS.
# ./render/make-tv-videos.sh [repeats]  ->  render/video/tv/alrayes-tv{1,2,3}-*-{4k,1080}.mp4  (10-minute masters)
#                                          render/video/alrayes-tv{1,2,3}-*.mp4                  (60 s 1080p loops)
#   -4k    2160x3840 HEVC Main 30 Mbps   for 4K TVs (tagged hvc1 so Apple and TV players open it)
#   -1080  1080x1920 H.264 High 20 Mbps  plays on any TV, Fire Stick or USB player (downscaled from 4K, extra sharp)
# No B-frames and a keyframe every second, so the x10 joins (stream copy, no re-encode) are seamless.
set -e
cd "$(dirname "$0")/.."
REPEATS=${1:-10}
TMP=$(mktemp -d)
mkdir -p render/video/tv
names=(x manaeesh mixed-manaeesh titanic-specials)
for tv in 1 2 3; do SCALE=2 Q=95 node render/frames.cjs "$PWD/index.html" "$TMP/tv$tv" $tv & done; wait
COLOR=(-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv)
for tv in 1 2 3; do
  base=alrayes-tv$tv-${names[$tv]}
  ffmpeg -y -loglevel error -framerate 60 -i "$TMP/tv$tv/%05d.jpg" \
    -map 0:v -vf "scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p" -c:v libx265 -preset medium -tag:v hvc1 \
      -b:v 30M -maxrate 36M -bufsize 60M -x265-params "bframes=0:keyint=60:min-keyint=60:scenecut=0:log-level=error" "${COLOR[@]}" -movflags +faststart "$TMP/$base-4k.mp4" \
    -map 0:v -vf "scale=1080:1920:out_color_matrix=bt709:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -profile:v high -level 4.2 \
      -b:v 20M -maxrate 24M -bufsize 40M -bf 0 -g 60 -keyint_min 60 -sc_threshold 0 "${COLOR[@]}" -movflags +faststart "$TMP/$base-1080.mp4"
  cp "$TMP/$base-1080.mp4" render/video/$base.mp4
  for q in 4k 1080; do
    : > "$TMP/list.txt"; for i in $(seq $REPEATS); do echo "file '$TMP/$base-$q.mp4'" >> "$TMP/list.txt"; done
    ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/list.txt" -c copy -movflags +faststart render/video/tv/$base-$q.mp4
  done
done
rm -rf "$TMP"
ls -la render/video render/video/tv
