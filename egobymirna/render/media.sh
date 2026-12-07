#!/bin/bash
# Cuts the site's clips and stills from their own Instagram reels (downloaded from the public post embeds).
# Usage: bash egobymirna/render/media.sh <dir with CODE.mp4 files> <site media dir>
# v2: everything at the reels' native resolution (720x1280; DgioPi2ulgg is 576x1024), never scaled up.
# Every frame with a face was scrubbed frame by frame and picked with eyes open and a natural expression
# (no mid-blink, no mid-word): see the notes next to each line.
set -e
V="$1"; M="$2"; mkdir -p "$M"
enc() { ffmpeg -v error -y "$@"; }
clip() { # name code start dur [crop filter]  -> 9:16 clip + its first frame as the poster
  local f="${5:-null}"
  enc -ss "$3" -t "$4" -i "$V/$2.mp4" -an -vf "$f,crop=trunc(iw/2)*2:trunc(ih/2)*2,fps=30" \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "$M/$1.mp4"
  enc -ss "$3" -i "$V/$2.mp4" -frames:v 1 -vf "$f" -q:v 3 "$M/$1.jpg"
}
still() { # name code t [y offset of the 3:4 crop] [pre-filter] -> 3:4 crop at native width, and the whole frame
  enc -ss "$3" -i "$V/$2.mp4" -frames:v 1 -vf "${5:-null},crop=iw:trunc(iw*4/3):0:${4:-160}" -q:v 3 "$M/$1.jpg"
  enc -ss "$3" -i "$V/$2.mp4" -frames:v 1 -vf "${5:-null}" -q:v 3 "$M/$1-full.jpg"
}
TAGCROP='crop=620:1102:100:128'          # DgHtEzaIqHC: trims the reel's side UI, native pixels
PLUM='crop=536:952:92:164'               # DgkAgjkuJ_K is letterboxed inside blurred bands (y 164..1116)

clip hero DgHtEzaIqHC 9.6 8 "$TAGCROP"   # the EGO tags and wefts, no faces
clip s-ash DgkAWmluCjd 0.3 5.5           # back of the head; only the stylist's chin shows at the top
clip s-caramel DgioPi2ulgg 9.9 6.1       # stylist's eyes open on the first frame (v1 started at 0.2 with her eyes lowered)
clip s-plum DgkAgjkuJ_K 0 4.1 "$PLUM"    # v1 kept the blurred letterbox bands; now the real frame only
clip s-burgundy DgdA7HruSKA 19.5 7
clip s-golden Dgat7BsOEuS 24.0 2.6       # client and stylist both smiling, eyes open (v1's first frame caught the stylist mid-word)
clip s-curls Dgk11SzO7y5 51.2 2.8        # looking at the camera, eyes open (v1 opened on downcast eyes)
clip s-highlight DSp-eleCELy 25 6
clip s-ashext DgHtEzaIqHC 22 6 "$TAGCROP"
still g-ash DgkAWmluCjd 3 200
still g-caramel DgioPi2ulgg 14.5 140     # stylist's eyes open (v1 at 4 s had them lowered, reading as shut)
still g-plum DgkAgjkuJ_K 2 0 "crop=714:952:3:164"
still g-burgundy DgdA7HruSKA 25 180
still g-golden Dgat7BsOEuS 24.0 0        # closed-mouth smile (v1 at 44 s was mid-word, mouth open)
still g-golden-before Dgat7BsOEuS 1 120
still g-curls Dgk11SzO7y5 51.3 120       # eyes open to camera (v1 at 58 s had them cast down, looking closed)
still g-highlight DSp-eleCELy 27 120
still g-ashext DgHtEzaIqHC 26 120 "$TAGCROP"
still g-wefts DgdA7HruSKA 1 200
still g-tags DgHtEzaIqHC 11 60 "$TAGCROP"
still g-studio Df5BC67IMmC 33 160
still g-joy Dgfn_2TOgMh 20 160           # the hug: faces turned away, nobody caught mid-blink
# Mirna under her MIRNA sign, from the Ramadan 2027 reel: eyes open, closed-mouth smile (52.40 s, scrubbed at 30 fps).
# v1 used 5 s, where her eyes were shut mid-blink. The crop stops above the reel's burned-in caption.
enc -ss 52.40 -i "$V/DgZ5B6PopJp.mp4" -frames:v 1 -vf "crop=630:840:20:28" -q:v 2 "$M/g-mirna.jpg"
rm -f "$M/g-mirna-full.jpg" "$M/g-joy-full.jpg"
