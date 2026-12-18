#!/bin/sh
# Media for the site, cut from his public reels. Sources are NOT committed (about 200 MB):
#   TT=<dir with his public TikToks, named <video id>.mp4, fetched with yt-dlp from tiktok.com/@bighamzzzreviews>
#   IG=<dir with the public Instagram /embed/ downloads, named <shortcode>.mp4>
# Hero: tight 4:5 montage of money shots and his own BIG HAMZZZ APPROVED stamps. Flash: 2.4 s of hard cuts for the intro.
# Spots: one 5 s vertical clip + poster per pinned place.
set -e
cd "$(dirname "$0")"; TT=${TT:?set TT}; IG=${IG:?set IG}; M=../media; T=$(mktemp -d)
mkdir -p $M/spots; rm -f $M/spots/*
n=0
cut(){ n=$((n+1)); ffmpeg -v error -y -ss $2 -t $3 -i $1 -an -vf "crop=720:900:0:$4,scale=540:676,fps=30,setsar=1" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p $T/h$(printf %02d $n).mp4; }
LZ=$TT/7529274132752616717.mp4; HB=$TT/7481326322976034094.mp4; CB=$TT/7534533670426676535.mp4; KK=$TT/7532161495090744631.mp4
NA=$TT/7445792363252829483.mp4; CC=$TT/7486250775950282027.mp4; DM=$TT/7718265217737592077.mp4; PP=$TT/7580416353241173262.mp4
GC=$TT/7357869523908726059.mp4; FA=$TT/7385017850076859679.mp4
cut $HB 2.4 1.0 190;  cut $CB 2.0 0.9 220;  cut $KK 0.5 0.8 260;  cut $CB 63.5 0.9 60
cut $DM 7.6 0.9 190;   cut $KK 2.2 1.1 150; cut $NA 2.2 0.9 250;  cut $CC 1.5 0.9 250
cut $LZ 12.0 0.9 220;  cut $PP 5.6 1.0 190; cut $GC 4.2 0.9 230;  cut $HB 89.4 1.0 60
cut $FA 61.0 1.2 200; cut $LZ 73.0 1.4 40
ls $T/h*.mp4 | sed "s/^/file '/;s/$/'/" > $T/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/list.txt -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart $M/hero.mp4
ffmpeg -v error -y -ss 0.3 -i $M/hero.mp4 -frames:v 1 -q:v 4 $M/hero.jpg
# intro flashes: 8 hard cuts, 0.3 s each, full vertical frame
n=0
fl(){ n=$((n+1)); ffmpeg -v error -y -ss $2 -t 0.3 -i $1 -an -vf "scale=360:640,fps=30,setsar=1" -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p $T/f$n.mp4; }
fl $HB 2.6; fl $CB 2.2; fl $KK 0.8; fl $DM 8.0; fl $NA 2.4; fl $CC 1.8; fl $LZ 12.2; fl $PP 6.0
ls $T/f*.mp4 | sed "s/^/file '/;s/$/'/" > $T/flist.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/flist.txt -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -movflags +faststart $M/flash.mp4
ffmpeg -v error -y -ss 0.1 -i $M/flash.mp4 -frames:v 1 -q:v 5 $M/flash.jpg
# pin clips: key src start [poster offset]
pin(){ ffmpeg -v error -y -ss $3 -t 5 -i $2 -an -vf "scale=360:640,fps=30,setsar=1" -c:v libx264 -crf 31 -preset slow -pix_fmt yuv420p -movflags +faststart $M/spots/$1.mp4
       ffmpeg -v error -y -ss ${4:-0.4} -i $M/spots/$1.mp4 -frames:v 1 -vf scale=360:640 -q:v 5 $M/spots/$1.jpg; }
pin levelzero $LZ 5.5 2.2;      pin habibs $HB 1.0 1.5;          pin matis $TT/7481697979020184875.mp4 0 1.0
pin potatopit $PP 2.5 3.2;      pin cedarbowls $CB 2.0 0.5;        pin kingkone $KK 0 0.6
pin corn $TT/7530286441381842190.mp4 1.5 1.2;                    pin canteen $TT/7481137104874065198.mp4 0 1.5
pin nami $NA 0 2.4;             pin commoner $GC 3.5 1.0;        pin terrymelt $TT/7357826942273424683.mp4 0 0.3
pin jabal $TT/7347468915942935851.mp4 0 1.5;                     pin booza $TT/7250311824254520622.mp4 0 1.0
pin burgeratti $TT/7308553508855221535.mp4 0 0.5;                pin basha $TT/7718101280496913678.mp4 6 1.0
pin chaikhana $TT/7716960876539940110.mp4 0 2.5;                 pin dmm $DM 5 2.6
pin kings $TT/7719688218098158861.mp4 0 1.0;                     pin wiards $TT/7562421623748447502.mp4 0 0.5
pin joes $TT/7253619231315692846.mp4 0 0.5;                      pin farhat $FA 60 1.5
pin paisanos $IG/DhDuA2Rh-LX.mp4 2.5 1.0
# caption-builder still: him greeting at Paisano's (frame 4.6 s), square, captions out of frame
ffmpeg -v error -y -ss 4.6 -i $IG/DhDuA2Rh-LX.mp4 -frames:v 1 -vf "crop=720:720:0:150,scale=600:600" -q:v 4 $M/hey.jpg
rm -rf $T; du -sh $M $M/spots; ls -la $M
