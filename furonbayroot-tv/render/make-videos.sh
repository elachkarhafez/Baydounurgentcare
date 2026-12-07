#!/bin/zsh
# Records the three boards at 60 fps and encodes them with macOS's own H.264 encoder (no ffmpeg needed).
# ./render/make-videos.sh  ->  render/video/tv{1,2,3}-*.mp4 (1080x1920 for the TVs) and *-phone.mp4 (720x1280)
set -e
cd "${0:A:h}/.."
TMP=$(mktemp -d)
swiftc -O render/encode.swift -o $TMP/encode
mkdir -p render/video
names=(pies manakish wraps-kaak)
for tv in 1 2 3; do node render/frames.cjs $PWD/index.html $TMP/tv$tv $tv & done; wait
for tv in 1 2 3; do
  n=${names[$tv]}
  $TMP/encode $TMP/tv$tv render/video/tv$tv-$n.mp4 1080 1920 60 16000000
  $TMP/encode $TMP/tv$tv render/video/tv$tv-$n-phone.mp4 720 1280 60 5000000
done
rm -rf $TMP
ls -la render/video
