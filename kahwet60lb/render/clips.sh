#!/bin/bash
# Cut the hero loop and rail clips from their public reels (post embeds, Dec 6 2026).
# usage: clips.sh <dir with DgXXXX.mp4 reels> <site media dir>
set -e
R="$1"; M="$2"
mkdir -p "$M/clips"
CROP="crop=iw:iw*4/3:0:(ih-iw*4/3)/2"
# hero: sunset room, the coffee pour, the red phone corner, the teal door
ffmpeg -v error -y \
  -ss 0 -t 4.5 -i "$R/Dghyu8Toxlw.mp4" \
  -ss 5.6 -t 4.4 -i "$R/DgclsoZNkx7.mp4" \
  -ss 6 -t 4.2 -i "$R/DgkM0tcIOwt.mp4" \
  -ss 15 -t 4 -i "$R/Dghyu8Toxlw.mp4" \
  -filter_complex "[0:v]$CROP,scale=540:720,setsar=1,fps=30[a];[1:v]$CROP,scale=540:720,setsar=1,fps=30[b];[2:v]$CROP,scale=540:720,setsar=1,fps=30[c];[3:v]$CROP,scale=540:720,setsar=1,fps=30[d];[a][b][c][d]concat=n=4:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -preset slow -crf 27 -movflags +faststart -an "$M/clips/hero.mp4"
ffmpeg -v error -y -ss 1 -i "$R/Dghyu8Toxlw.mp4" -vf "$CROP,scale=540:720" -frames:v 1 -q:v 4 "$M/clips/hero.jpg"
cut() { # name src start dur
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$R/$2.mp4" -vf "$CROP,scale=360:480,fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 28 -movflags +faststart -an "$M/clips/$1.mp4"
  ffmpeg -v error -y -ss "$(python3 -c "print($3+0.6)")" -i "$R/$2.mp4" -vf "$CROP,scale=360:480" -frames:v 1 -q:v 5 "$M/clips/$1.jpg"
}
cut sunset Dghyu8Toxlw 0 5
cut pour DgclsoZNkx7 4 7
cut phone DgkM0tcIOwt 5.5 5
cut jars DgkM0tcIOwt 10 4.5
cut sevenam DgXSvKVxMfl 0 6
cut mural DgSJLYmxPQi 1.5 4.5
cut library Dghyu8Toxlw 7.5 5
ls -la "$M/clips"
