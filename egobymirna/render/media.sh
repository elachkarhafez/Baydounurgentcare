#!/bin/bash
# Cuts the site's clips and stills from their own Instagram reels (downloaded from the public post embeds).
# Usage: bash egobymirna/render/media.sh <dir with CODE.mp4 files> <site media dir>
set -e
V="$1"; M="$2"; mkdir -p "$M"
clip() { # name code start dur
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$V/$2.mp4" -an -vf "${5:-null},scale=540:960:force_original_aspect_ratio=increase,crop=540:960,fps=30" \
    -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 29 -preset slow -movflags +faststart "$M/$1.mp4"
  ffmpeg -v error -y -ss "$3" -i "$V/$2.mp4" -frames:v 1 -vf "${5:-null},scale=540:960:force_original_aspect_ratio=increase,crop=540:960" -q:v 4 "$M/$1.jpg"
}
still() { # name code t  -> 3:4 crop (720x960 from the 720x1280 frame, offset y) and the whole 9:16 frame
  ffmpeg -v error -y -ss "$3" -i "$V/$2.mp4" -frames:v 1 -vf "scale=720:1280,crop=720:960:0:${4:-160},scale=540:720" -q:v 4 "$M/$1.jpg"
  ffmpeg -v error -y -ss "$3" -i "$V/$2.mp4" -frames:v 1 -vf "${5:-null},scale=720:1280" -q:v 4 "$M/$1-full.jpg"
}
clip hero DgHtEzaIqHC 9.6 8 crop=iw*.86:ih*.86:iw*.14:ih*.1
clip s-ash DgkAWmluCjd 0.3 5.5
clip s-caramel DgioPi2ulgg 0.2 6
clip s-plum DgkAgjkuJ_K 0 4.1
clip s-burgundy DgdA7HruSKA 19.5 7
clip s-golden Dgat7BsOEuS 38 6.5
clip s-curls Dgk11SzO7y5 52 6
clip s-highlight DSp-eleCELy 25 6
clip s-ashext DgHtEzaIqHC 22 6 crop=iw*.86:ih*.86:iw*.14:ih*.1
still g-ash DgkAWmluCjd 3 200
still g-caramel DgioPi2ulgg 4 200
still g-plum DgkAgjkuJ_K 2 180
still g-burgundy DgdA7HruSKA 25 180
still g-golden Dgat7BsOEuS 44 120
still g-golden-before Dgat7BsOEuS 1 120
still g-curls Dgk11SzO7y5 58 120
still g-highlight DSp-eleCELy 30 120
still g-ashext DgHtEzaIqHC 26 200 crop=iw*.86:ih*.86:iw*.14:ih*.1
still g-wefts DgdA7HruSKA 1 200
still g-tags DgHtEzaIqHC 11 120 crop=iw*.86:ih*.86:iw*.14:ih*.1
still g-studio Df5BC67IMmC 33 160
still g-joy Dgfn_2TOgMh 20 160
still g-mirna DgZ5B6PopJp 5 120
