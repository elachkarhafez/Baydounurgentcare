#!/bin/bash
# Final 360 renders for the site (CPU, ~30-60 min each). Run from the repo root.
set -e
B=.claude/skills/blender-performance-engine/bpe
for v in ${@:-ext foyer great kitchen}; do
  $B run vividdesign/render/house.py -m final -- $v vividdesign/render/out/pano-$v.png 4096 ${SAMPLES:-256}
done
