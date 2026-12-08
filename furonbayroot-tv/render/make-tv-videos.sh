#!/bin/zsh
# TV masters: records the three boards at 2160x3840, 60 fps, then writes 10-minute files (the 60 s loop x10).
# ./render/make-tv-videos.sh [repeats]  ->  render/video/tv/furon-tv{1,2,3}-*-{4k,1080}.mp4
#   -4k    2160x3840 HEVC 30 Mbps   for 4K TVs
#   -1080  1080x1920 H.264 20 Mbps  plays on any TV, Fire Stick or USB player
set -e
cd "${0:A:h}/.."
REPEATS=${1:-10}
TMP=$(mktemp -d)
swiftc -O render/encode-tv.swift -o $TMP/encode-tv
mkdir -p render/video/tv
names=(pies manakish wraps-kaak)
for tv in 1 2 3; do SCALE=2 Q=95 node render/frames.cjs $PWD/index.html $TMP/tv$tv $tv & done; wait
for tv in 1 2 3; do $TMP/encode-tv $TMP/tv$tv render/video/tv/furon-tv$tv-${names[$tv]} 60 $REPEATS; done
rm -rf $TMP
ls -la render/video/tv
