#!/bin/sh
# Re-download the Medyar photos these posts use (from medyar.com's own public media API) into img/.
# Images are kept out of git. Run from medyar-posts/.
set -e
mkdir -p img
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128 Safari/537.36"
while read name file; do
  [ -s "img/$name.jpg" ] || curl -sL -A "$UA" "https://medyar.com/api/public/media/$file" -o "img/$name.src" && sleep 0.3
done <<'LIST'
aerial 1755089549.1778.JPG
ruby-terrace 1750664797.8493.jpg
bella-living 1750668625.6705.jpeg
vista-room 1750669795.9715.jpeg
liles-balcony 1750665698.4001.jpg
road-sea 1689696274.4487.jpg
road-hills 1687781210.2108.jpg
gazebo 1689696561.9208.jpg
capri 1713429894.6305.jpg
sorrento 1713427538.7755.jpg
amalfi 1713430839.8556.jpg
calabria 1713431381.9879.jpg
scilla 1713426824.8672.jpg
eono 1694610943.4145.jpg
lilas2-found 1748596178.6711.jpg
lilas1-frame 1748591931.8489.jpg
moderna-site-wide 1748868801.5737.jpeg
moderna-render 1748865759.9599.jpeg
saad 1690183591.2227.jpg
LIST
# convert each *.src to a <=2600px JPEG (needs Pillow)
python3 - <<'PY'
import glob, os
from PIL import Image, ImageOps
for f in glob.glob('img/*.src'):
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB'); im.thumbnail((2600, 2600))
    im.save(f[:-4] + '.jpg', quality=92); os.remove(f)
PY
