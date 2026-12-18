#!/bin/bash
# Downloads Raouche Cafe's own photos from the Owner.com CDN that raouchecafe.com serves them from
# (raouchecafe.com/pluto-images/<id> is the same file as static-content.owner.com/<id>; the site itself sits
# behind a Cloudflare challenge, the CDN does not). Stores them at 1400px JPEG q90 in srcimg/.
# usage: bash fetch.sh   (needs curl + ImageMagick)
cd "$(dirname "$0")"
mkdir -p srcimg/menu srcimg/site dl-tmp
while IFS='|' read -r dir slug path; do
  [ -z "$slug" ] && continue
  curl -s -A "Mozilla/5.0" -o "dl-tmp/$slug" "https://static-content.owner.com/$path"
  convert "dl-tmp/$slug" -resize '1200x1200>' -quality 85 "srcimg/$dir/$slug.jpg"
done < sources.txt
rm -r dl-tmp
