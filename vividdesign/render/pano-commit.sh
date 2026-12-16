#!/bin/bash
# Render each final 360 view in turn and commit + push its PNG as soon as it lands (survives container restarts).
cd "$(dirname "$0")/../.."
for v in "$@"; do
  [ -f vividdesign/render/out/pano-$v.png ] && [ -f vividdesign/render/out/.done-$v ] && continue
  SAMPLES=${SAMPLES:-150} bash vividdesign/render/pano-all.sh $v || exit 1
  touch vividdesign/render/out/.done-$v
  git add vividdesign/render/out/pano-$v.png vividdesign/render/out/pano-$v.json
  git commit -qm "vividdesign: final 360 render, $v

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LLUpzQsT57yuc9pnTAzjB7"
  git push -q origin HEAD 2>&1 | tail -1
done
echo ALLDONE
