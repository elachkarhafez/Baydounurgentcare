#!/bin/bash
# Build bakerstable/media/* from their own posts and their cart reel (all public, all theirs).
#   srcimg/post3.jpg  instagram.com/p/DenDxO4BASv  chocolate chip cookies
#   srcimg/post4.jpg  instagram.com/p/DcJ3pfKBbP3  clear favour boxes with an "M&N" sticker
#   srcimg/post5.jpg  instagram.com/p/DcJ18DoJ3AT  Biscoff fingers with piped cream and cookie crumbs
#   srcimg/post6.jpg  instagram.com/p/DbdZvKLOEE5  brownies with Biscoff piping, nuts and a Lotus biscuit, in parchment
#   srcimg/post7.jpg  instagram.com/p/DbcBDtWjBFb  cinnamon rolls
#   cart reel         instagram.com/p/DgWZyr6g4eB  (collab with @_coffeetalks): the cart, Brownie Bites cups (Sea Salt,
#                     Cookie Butter), the pistachio cup, Cookies n' Cream and Cookie Butter cookie bags. The reel itself is
#                     not kept in the repo (6 MB); pass its path as $1 to rebuild the frames and the clip.
# Usage: bash render/media.sh /path/to/cart-reel.mp4   (ffmpeg + ImageMagick)
set -e
R="$(cd "$(dirname "$0")" && pwd)"; M="$R/../media"; I="$R/srcimg"; V="$1"
T="$(mktemp -d)"
q() { local out="${@: -1}"; convert "${@:1:$#-1}" -strip -quality 80 "$out"; }
fr() { ffmpeg -v error -y -ss "$1" -i "$V" -frames:v 1 -q:v 1 "$T/$2.jpg"; }
fr 5.2 cnc; fr 19.3 cbutter; fr 2.8 bites; fr 8.2 bitescb; fr 9.7 bitespist; fr 3.5 cartlace; fr 20.8 cartclip
# desserts (1:1, 600)
q "$T/cnc.jpg" -crop 600x600+40+640 +repage -resize 600x600 "$M/d-cnc.webp"
q "$T/cbutter.jpg" -crop 640x640+20+380 +repage -resize 600x600 "$M/d-cbutter.webp"
q "$I/post3.jpg" -resize 600x600 "$M/d-choc.webp"
q "$T/bites.jpg" -crop 640x640+0+260 +repage -resize 600x600 "$M/d-bites.webp"
q "$T/bitescb.jpg" -crop 560x560+90+360 +repage -resize 600x600 "$M/d-bitescb.webp"
q "$T/bitespist.jpg" -crop 560x560+80+400 +repage -resize 600x600 "$M/d-bitespist.webp"
q "$I/post6.jpg" -crop 760x760+200+200 +repage -resize 600x600 "$M/d-bisbrownie.webp"
q "$I/post5.jpg" -crop 800x800+140+180 +repage -resize 600x600 "$M/d-fingers.webp"
q "$I/post7.jpg" -crop 720x720+0+120 +repage -resize 600x600 "$M/d-rolls.webp"
# events / cart (4:3 and 3:4)
q "$I/post4.jpg" -crop 1080x810+0+300 +repage -resize 800x600 -modulate 112,100 "$M/e-favours.webp"
q "$T/cartlace.jpg" -crop 720x960+0+120 +repage -resize 600x800 "$M/e-cart.webp"
# a short muted loop of the cart (the lace and the sign), 3.2 s, 480 px wide
ffmpeg -v error -y -ss 20.8 -t 3.2 -i "$V" -an -vf "crop=720:960:0:120,scale=480:640,fps=30" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 27 -movflags +faststart "$M/cart.mp4"
q "$T/cartclip.jpg" -crop 720x960+0+120 +repage -resize 480x640 "$M/cart-poster.webp"
rm -r "$T"
ls -la "$M"
